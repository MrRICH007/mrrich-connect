import { NextRequest } from 'next/server';
import { requireAdmin } from '@/lib/admin-server';


export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const auth = await requireAdmin(request);
    if ('response' in auth) return auth.response;
    const id = params.id;
    if (!id || !/^[0-9a-f-]{20,}$/i.test(id)) {
      return Response.json({ error: 'Invalid advert ID.' }, { status: 400 });
    }
    const { data: ad, error: readError } = await auth.db
      .from('ad_campaigns').select('id,expires_at,is_enabled').eq('id', id).maybeSingle();
    if (readError) return Response.json({ error: readError.message }, { status: 500 });
    if (!ad) return Response.json({ error: 'Advert not found.' }, { status: 404 });
    if (!ad.is_enabled || Date.parse(ad.expires_at) <= Date.now()) {
      return Response.json({ error: 'Only enabled adverts that have not expired can be redone. Update or republish this advert first.' }, { status: 400 });
    }
    const { error } = await auth.db.from('ad_campaign_views').delete().eq('ad_id', id);
    if (error) return Response.json({ error: `Could not reset advert views: ${error.message}` }, { status: 500 });
    return Response.json({ success: true, message: 'Advert queued to display again for all users on their next app entry.' });
  } catch (error: any) {
    return Response.json({ error: error?.message || 'Advert redo failed.' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const auth = await requireAdmin(request);
    if ('response' in auth) return auth.response;

    const id = params.id;
    if (!id || !/^[0-9a-f-]{20,}$/i.test(id)) {
      return Response.json({ error: 'Invalid advert ID.' }, { status: 400 });
    }

    const { data: ad, error: readError } = await auth.db
      .from('ad_campaigns')
      .select('id,media_path')
      .eq('id', id)
      .maybeSingle();

    if (readError) return Response.json({ error: readError.message }, { status: 500 });
    if (!ad) return Response.json({ error: 'Advert not found.' }, { status: 404 });

    // Delete the database record regardless of whether the campaign is active,
    // disabled, or expired. Admin GET intentionally returns the full history.
    const { error: deleteError } = await auth.db
      .from('ad_campaigns')
      .delete()
      .eq('id', id);

    if (deleteError) return Response.json({ error: deleteError.message }, { status: 500 });

    // Public URL shape: .../storage/v1/object/public/ad-images/<object path>
    let cleanupWarning: string | null = null;
    try {
      const parsed = new URL(ad.media_path);
      const marker = '/storage/v1/object/public/ad-images/';
      const markerIndex = parsed.pathname.indexOf(marker);
      if (markerIndex >= 0) {
        const objectPath = decodeURIComponent(parsed.pathname.slice(markerIndex + marker.length));
        if (objectPath) {
          const { error } = await auth.db.storage.from('ad-images').remove([objectPath]);
          if (error) cleanupWarning = `Advert deleted, but its stored image could not be removed: ${error.message}`;
        }
      }
    } catch {
      cleanupWarning = 'Advert deleted, but its stored image could not be located for cleanup.';
    }

    return Response.json({ success: true, cleanupWarning });
  } catch (error: any) {
    return Response.json({ error: error?.message || 'Advert deletion failed.' }, { status: 500 });
  }
}
