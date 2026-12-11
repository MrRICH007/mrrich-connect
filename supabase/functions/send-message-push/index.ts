
import webpush from 'npm:web-push@3.6.7';
import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type, x-webhook-secret',
  'Content-Type': 'application/json',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return new Response('Method not allowed', { status: 405 });
  }

  const expectedSecret = Deno.env.get('MESSAGE_PUSH_WEBHOOK_SECRET');

  if (
    !expectedSecret ||
    req.headers.get('x-webhook-secret') !== expectedSecret
  ) {
    return new Response('Unauthorized', { status: 401 });
  }

  const supabaseUrl = Deno.env.get('PROJECT_URL') || Deno.env.get('SUPABASE_URL');
  const serviceKey = Deno.env.get('SERVICE_ROLE_KEY') || Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  const publicKey = Deno.env.get('VAPID_PUBLIC_KEY');
  const privateKey = Deno.env.get('VAPID_PRIVATE_KEY');
  const subject =
    Deno.env.get('VAPID_SUBJECT') ||
    'mailto:admin@mrrich-connect.example';

  if (!supabaseUrl || !serviceKey || !publicKey || !privateKey) {
    return new Response('Push environment missing', { status: 500 });
  }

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

    const admin = createClient(supabaseUrl, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    let recipientIds: string[];
    if (isRequest) {
      recipientIds = [record.recipient_id];
    } else if (isFeed) {
      // Campus feed posts are broadcast to every other account with at least one
      // registered push device. The author never receives a notification for
      // their own post.
      const { data: subscribers, error: subscribersError } = await admin
        .from('push_subscriptions')
        .select('user_id')
        .neq('user_id', authorId);
      if (subscribersError) throw subscribersError;
      recipientIds = [...new Set((subscribers || []).map((row: { user_id: string }) => row.user_id))];
    } else {
      const { data: members, error: membersError } = await admin
        .from('conversation_members')
        .select('user_id')
        .eq('conversation_id', record.conversation_id)
        .neq('user_id', record.sender_id);
      if (membersError) throw membersError;
      recipientIds = [...new Set((members || []).map((m: { user_id: string }) => m.user_id))];
    }

    if (!recipientIds.length) {
      return new Response(
        JSON.stringify({
          message: 'No recipients',
          delivered: 0,
          failed: 0,
        }),
        { status: 200, headers: corsHeaders }
      );
    }

    const [
      { data: subscriptions, error: subError },
      { data: sender, error: senderError },
    ] = await Promise.all([
      admin
        .from('push_subscriptions')
        .select('id, user_id, endpoint, subscription')
        .in('user_id', recipientIds),
      admin
        .from('profiles')
        .select('nickname')
        .eq('id', authorId)
        .maybeSingle(),
    ]);

    if (subError) throw subError;
    if (senderError) throw senderError;

    const validSubscriptions = subscriptions || [];

    if (!validSubscriptions.length) {
      return new Response(
        JSON.stringify({
          subscriptions: 0,
          delivered: 0,
          failed: 0,
          message: 'No push subscriptions found',
        }),
        { status: 200, headers: corsHeaders }
      );
    }

    webpush.setVapidDetails(subject, publicKey, privateKey);

    const senderName = sender?.nickname ? `@${sender.nickname}` : 'Someone';
    const rawBody = isFeed
      ? (typeof record.caption === 'string' ? record.caption : '')
      : (typeof record.body === 'string' ? record.body : '');
    const messagePreview = rawBody
      .replace(/^\[\[RC_REPLY\]\][\s\S]*?\n/, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 140);

    const notification = JSON.stringify({
      title: isRequest ? 'New message request' : isFeed ? 'New campus feed' : 'New message',
      body: isRequest
        ? `${senderName} wants to connect with you.`
        : isFeed
          ? (messagePreview ? `${senderName}: ${messagePreview}` : `${senderName} shared a new feed post.`)
          : messagePreview ? `${senderName}: ${messagePreview}` : `${senderName} sent you a new message.`,
      icon: '/icon-192.png',
      badge: '/icon-192.png',
      tag: isRequest ? `request-${record.id || crypto.randomUUID()}` : isFeed ? `feed-${record.id || crypto.randomUUID()}` : `message-${record.id || crypto.randomUUID()}`,
      conversation_id: table === 'messages' ? record.conversation_id : null,
      status_id: isFeed ? record.id : null,
      url: isRequest ? '/?tab=Requests' : isFeed ? '/?tab=Feed' : '/?tab=Messages',
    });

    let delivered = 0;
    let failed = 0;

    await Promise.all(
      validSubscriptions.map(
        async (sub: {
          id: string;
          subscription: webpush.PushSubscription;
        }) => {
          try {
            await webpush.sendNotification(
              sub.subscription,
              notification
            );

            delivered++;
          } catch (error) {
            failed++;

            const status = (
              error as { statusCode?: number }
            )?.statusCode;

            if (status === 404 || status === 410) {
              const { error: deleteError } = await admin
                .from('push_subscriptions')
                .delete()
                .eq('id', sub.id);

              if (deleteError) {
                console.error(
                  'Failed to remove expired subscription',
                  deleteError
                );
              }
            } else {
              console.error(
                'Push delivery failed:',
                status || error
              );
            }
          }
        }
      )
    );

    const summary = {
      subscriptions: validSubscriptions.length,
      delivered,
      failed,
    };

    console.log('Push delivery summary:', JSON.stringify(summary));

    return new Response(JSON.stringify(summary), {
      status: 200,
      headers: corsHeaders,
    });
  } catch (error) {
    console.error('Push function error:', error);

    return new Response(
      JSON.stringify({ error: 'Push delivery failed' }),
      {
        status: 500,
        headers: corsHeaders,
      }
    );
  }
});
        
