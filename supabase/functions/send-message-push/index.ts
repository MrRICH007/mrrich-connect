import webpush from 'npm:web-push@3.6.7';
import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-webhook-secret',
  'Content-Type': 'application/json',
};

function base64Url(input: Uint8Array | string): string {
  const bytes = typeof input === 'string' ? new TextEncoder().encode(input) : input;
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
}

function pemToBytes(pem: string): Uint8Array {
  const body = pem.replace(/-----BEGIN PRIVATE KEY-----|-----END PRIVATE KEY-----|\s/g, '');
  const binary = atob(body);
  return Uint8Array.from(binary, char => char.charCodeAt(0));
}

async function getFirebaseAccessToken(serviceAccount: { client_email: string; private_key: string; token_uri?: string }): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const header = base64Url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claims = base64Url(JSON.stringify({
    iss: serviceAccount.client_email,
    scope: 'https://www.googleapis.com/auth/firebase.messaging',
    aud: serviceAccount.token_uri || 'https://oauth2.googleapis.com/token',
    iat: now,
    exp: now + 3600,
  }));
  const unsigned = `${header}.${claims}`;
  const key = await crypto.subtle.importKey(
    'pkcs8', pemToBytes(serviceAccount.private_key),
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']
  );
  const signature = new Uint8Array(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(unsigned)));
  const assertion = `${unsigned}.${base64Url(signature)}`;
  const tokenResponse = await fetch(serviceAccount.token_uri || 'https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion }),
  });
  const tokenData = await tokenResponse.json();
  if (!tokenResponse.ok || !tokenData.access_token) {
    throw new Error(`Firebase OAuth token request failed (${tokenResponse.status}): ${JSON.stringify(tokenData)}`);
  }
  return tokenData.access_token as string;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return new Response('Method not allowed', { status: 405 });

  const expectedSecret = Deno.env.get('MESSAGE_PUSH_WEBHOOK_SECRET');
  if (!expectedSecret || req.headers.get('x-webhook-secret') !== expectedSecret) {
    return new Response('Unauthorized', { status: 401 });
  }

  const supabaseUrl = Deno.env.get('PROJECT_URL') || Deno.env.get('SUPABASE_URL');
  const serviceKey = Deno.env.get('SERVICE_ROLE_KEY') || Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!supabaseUrl || !serviceKey) return new Response('Supabase environment missing', { status: 500 });

  try {
    const payload = await req.json();
    const record = payload.record;
    const table = payload.table;
    if (payload.type !== 'INSERT' || !['messages', 'message_requests', 'user_statuses'].includes(table)) {
      return new Response('Ignored', { status: 200, headers: corsHeaders });
    }
    const isRequest = table === 'message_requests';
    const isFeed = table === 'user_statuses';
    const authorId = isFeed ? record?.user_id : record?.sender_id;
    if (!authorId || (table === 'messages' && !record?.conversation_id) || (isRequest && !record?.recipient_id)) {
      return new Response('Ignored: incomplete row', { status: 200, headers: corsHeaders });
    }

    const admin = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
    let recipientIds: string[];
    if (isRequest) {
      recipientIds = [record.recipient_id];
    } else if (isFeed) {
      const [{ data: webRows, error: webError }, { data: fcmRows, error: fcmError }] = await Promise.all([
        admin.from('push_subscriptions').select('user_id').neq('user_id', authorId),
        admin.from('fcm_push_tokens').select('user_id').neq('user_id', authorId),
      ]);
      if (webError) throw webError;
      if (fcmError) throw fcmError;
      recipientIds = [...new Set([...(webRows || []), ...(fcmRows || [])].map((row: { user_id: string }) => row.user_id))];
    } else {
      const { data: members, error } = await admin.from('conversation_members')
        .select('user_id').eq('conversation_id', record.conversation_id).neq('user_id', record.sender_id);
      if (error) throw error;
      recipientIds = [...new Set((members || []).map((member: { user_id: string }) => member.user_id))];
    }

    if (!recipientIds.length) {
      return new Response(JSON.stringify({ webSubscriptions: 0, fcmTokens: 0, delivered: 0, failed: 0, message: 'No recipients' }), { status: 200, headers: corsHeaders });
    }

    const [
      { data: webSubscriptions, error: webError },
      { data: fcmTokens, error: fcmError },
      { data: sender, error: senderError },
    ] = await Promise.all([
      admin.from('push_subscriptions').select('id, user_id, subscription').in('user_id', recipientIds),
      admin.from('fcm_push_tokens').select('id, user_id, token').in('user_id', recipientIds),
      admin.from('profiles').select('nickname').eq('id', authorId).maybeSingle(),
    ]);
    if (webError) throw webError;
    if (fcmError) throw fcmError;
    if (senderError) throw senderError;

    const senderName = sender?.nickname ? `@${sender.nickname}` : 'Someone';
    const rawBody = isFeed ? (typeof record.caption === 'string' ? record.caption : '') : (typeof record.body === 'string' ? record.body : '');
    const messagePreview = rawBody.replace(/^\[\[RC_REPLY\]\][\s\S]*?\n/, '').replace(/\s+/g, ' ').trim().slice(0, 140);
    const title = isRequest ? 'New message request' : isFeed ? 'New campus feed' : 'New message';
    const body = isRequest ? `${senderName} wants to connect with you.` : isFeed
      ? (messagePreview ? `${senderName}: ${messagePreview}` : `${senderName} shared a new feed post.`)
      : (messagePreview ? `${senderName}: ${messagePreview}` : `${senderName} sent you a new message.`);
    const targetTab = isRequest ? 'Requests' : isFeed ? 'Feed' : 'Messages';
    const tag = isRequest ? `request-${record.id || crypto.randomUUID()}` : isFeed ? `feed-${record.id || crypto.randomUUID()}` : `message-${record.id || crypto.randomUUID()}`;

    let delivered = 0;
    let failed = 0;
    let webDelivered = 0;
    let fcmDelivered = 0;

    const publicKey = Deno.env.get('VAPID_PUBLIC_KEY');
    const privateKey = Deno.env.get('VAPID_PRIVATE_KEY');
    if ((webSubscriptions || []).length && publicKey && privateKey) {
      const subject = Deno.env.get('VAPID_SUBJECT') || 'mailto:admin@mrrich-connect.example';
      webpush.setVapidDetails(subject, publicKey, privateKey);
      await Promise.all((webSubscriptions || []).map(async (sub: { id: string; subscription: webpush.PushSubscription }) => {
        try {
          await webpush.sendNotification(sub.subscription, JSON.stringify({
            title, body, icon: '/icon-192.png', badge: '/icon-192.png', tag,
            conversation_id: table === 'messages' ? record.conversation_id : null,
            status_id: isFeed ? record.id : null,
            url: isRequest ? '/?tab=Requests' : isFeed ? '/?tab=Feed' : '/?tab=Messages',
          }));
          delivered++; webDelivered++;
        } catch (error) {
          failed++;
          const status = (error as { statusCode?: number })?.statusCode;
          if (status === 404 || status === 410) {
            const { error: deleteError } = await admin.from('push_subscriptions').delete().eq('id', sub.id);
            if (deleteError) console.error('Failed to remove expired Web Push subscription:', deleteError);
          } else console.error('Web Push delivery failed:', status || error);
        }
      }));
    } else if ((webSubscriptions || []).length) {
      failed += webSubscriptions!.length;
      console.error('Web Push subscriptions exist, but VAPID keys are not configured.');
    }

    const firebaseSecret = Deno.env.get('FIREBASE_SERVICE_ACCOUNT_JSON');
    if ((fcmTokens || []).length && firebaseSecret) {
      try {
        const serviceAccount = JSON.parse(firebaseSecret) as { project_id: string; client_email: string; private_key: string; token_uri?: string };
        if (!serviceAccount.project_id || !serviceAccount.client_email || !serviceAccount.private_key) throw new Error('Firebase service account JSON is missing required fields.');
        const accessToken = await getFirebaseAccessToken(serviceAccount);
        await Promise.all((fcmTokens || []).map(async (device: { id: string; token: string }) => {
          try {
            const response = await fetch(`https://fcm.googleapis.com/v1/projects/${serviceAccount.project_id}/messages:send`, {
              method: 'POST',
              headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
              body: JSON.stringify({ message: {
                token: device.token,
                notification: { title, body },
                data: {
                  tab: targetTab,
                  url: `/?tab=${targetTab}`,
                  tag,
                  conversation_id: table === 'messages' ? String(record.conversation_id) : '',
                  status_id: isFeed ? String(record.id || '') : '',
                  event_type: isRequest ? 'message_request' : isFeed ? 'feed' : 'message',
                },
                android: { priority: 'HIGH', notification: { channel_id: 'mr-rich-connect', tag } },
              } }),
            });
            const responseBody = await response.json().catch(() => ({}));
            if (!response.ok) {
              const errorCode = responseBody?.error?.details?.find((item: { errorCode?: string }) => item.errorCode)?.errorCode;
              if (errorCode === 'UNREGISTERED' || responseBody?.error?.status === 'NOT_FOUND') {
                const { error: deleteError } = await admin.from('fcm_push_tokens').delete().eq('id', device.id);
                if (deleteError) console.error('Failed to remove expired FCM token:', deleteError);
              }
              throw new Error(`FCM send failed (${response.status}): ${JSON.stringify(responseBody)}`);
            }
            delivered++; fcmDelivered++;
          } catch (error) {
            failed++;
            console.error('FCM delivery failed:', error);
          }
        }));
      } catch (error) {
        failed += fcmTokens!.length;
        console.error('FCM configuration or authentication failed:', error);
      }
    } else if ((fcmTokens || []).length) {
      failed += fcmTokens!.length;
      console.error('FCM device tokens exist, but FIREBASE_SERVICE_ACCOUNT_JSON is not configured.');
    }

    const summary = { webSubscriptions: webSubscriptions?.length || 0, fcmTokens: fcmTokens?.length || 0, webDelivered, fcmDelivered, delivered, failed };
    console.log('Push delivery summary:', JSON.stringify(summary));
    return new Response(JSON.stringify(summary), { status: 200, headers: corsHeaders });
  } catch (error) {
    console.error('Push function error:', error);
    return new Response(JSON.stringify({ error: 'Push delivery failed' }), { status: 500, headers: corsHeaders });
  }
});
