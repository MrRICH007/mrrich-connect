import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function POST(request: Request) {
  try {
    const authorization = request.headers.get('authorization') || '';
    const token = authorization.startsWith('Bearer ') ? authorization.slice(7) : '';
    if (!token) return NextResponse.json({ error: 'Sign in required.' }, { status: 401 });

    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !anon || !serviceKey) {
      return NextResponse.json({ error: 'Server Supabase environment is incomplete.' }, { status: 500 });
    }

    const authClient = createClient(url, anon, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data: { user }, error: authError } = await authClient.auth.getUser(token);
    if (authError || !user) return NextResponse.json({ error: 'Invalid session.' }, { status: 401 });

    const body = await request.json();
    const fcmToken = typeof body?.token === 'string' ? body.token.trim() : '';
    if (fcmToken.length < 30 || fcmToken.length > 4096) {
      return NextResponse.json({ error: 'Invalid FCM registration token.' }, { status: 400 });
    }

    const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
    const { error } = await admin.from('fcm_push_tokens').upsert({
      user_id: user.id,
      token: fcmToken,
      platform: 'android',
      updated_at: new Date().toISOString(),
    }, { onConflict: 'token' });
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('FCM token registration failed:', error);
    return NextResponse.json({ error: 'Could not save this Android device token.' }, { status: 500 });
  }
}
