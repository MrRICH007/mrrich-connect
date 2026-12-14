import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const BUCKET = 'rc-chat-media';
const RETENTION_MS = 24 * 60 * 60 * 1000;

export async function GET(request: Request) {
  const secret = process.env.MEDIA_CLEANUP_SECRET;
  const supplied = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '') || new URL(request.url).searchParams.get('key');
  if (!secret || supplied !== secret) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return NextResponse.json({ error: 'Supabase service configuration is missing' }, { status: 500 });

  const supabase = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const cutoff = Date.now() - RETENTION_MS;

  async function walk(prefix = ''): Promise<string[]> {
    const { data, error } = await supabase.storage.from(BUCKET).list(prefix, {
      limit: 1000,
      sortBy: { column: 'created_at', order: 'asc' }
    });
    if (error) throw new Error(error.message);
    const paths: string[] = [];
    for (const item of data || []) {
      const path = prefix ? `${prefix}/${item.name}` : item.name;
      if (item.id === null) paths.push(...await walk(path));
      else if (item.created_at && new Date(item.created_at).getTime() < cutoff) paths.push(path);
    }
    return paths;
  }

  try {
    const expiredPaths = await walk();
    let removed = 0;
    for (let index = 0; index < expiredPaths.length; index += 100) {
      const batch = expiredPaths.slice(index, index + 100);
      const { error } = await supabase.storage.from(BUCKET).remove(batch);
      if (error) throw new Error(error.message);
      removed += batch.length;
    }
    return NextResponse.json({ success: true, bucket: BUCKET, retentionHours: 24, removed });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Chat media cleanup failed' }, { status: 500 });
  }
}
