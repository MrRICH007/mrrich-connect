# MR RICH CONNECT: message + campus feed push notifications

This project includes browser/PWA Web Push support. It sends notifications for incoming direct/group messages, message requests, and new campus feed posts (`user_statuses`). Notifications are sent to every registered device subscription belonging to the recipient; feed posts are broadcast to all subscribed users except the author.

## 1. Apply the Supabase SQL

Run `mrrich-push-subscriptions.sql` in the Supabase SQL Editor. It creates the private `push_subscriptions` table and the existing conversation unread/read-state helpers. Keep RLS enabled; the subscription table intentionally has no client-side policies.

## 2. Configure VAPID keys

Generate a VAPID key pair locally with `npx web-push generate-vapid-keys` (or another trusted VAPID generator). In Render environment variables set:

- `NEXT_PUBLIC_VAPID_PUBLIC_KEY` = the public key
- `SUPABASE_SERVICE_ROLE_KEY` = the Supabase service-role key (server-side only)

Never expose the VAPID private key or Supabase service-role key in a `NEXT_PUBLIC_` variable.

## 3. Deploy the Supabase Edge Function

Deploy `supabase/functions/send-message-push/index.ts` as a Supabase Edge Function named `send-message-push`. Set these Edge Function secrets:

- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `VAPID_PUBLIC_KEY`
- `VAPID_PRIVATE_KEY`
- `VAPID_SUBJECT` (for example, `mailto:admin@example.com`)
- `MESSAGE_PUSH_WEBHOOK_SECRET` (a long random secret)

## 4. Create three Supabase Database Webhooks

In Supabase Dashboard → Database → Webhooks, create one webhook for each table below. All three use the same deployed Edge Function URL and the same `x-webhook-secret` header:

| Table | Event |
|---|---|
| `public.messages` | INSERT |
| `public.message_requests` | INSERT |
| `public.user_statuses` | INSERT |

Set the request header `x-webhook-secret: <same MESSAGE_PUSH_WEBHOOK_SECRET>`. Use the standard Supabase Database Webhook JSON payload (including `type`, `table`, and `record`). The function ignores other event types.

## 5. Users enable notifications

Each user must sign in on each browser/PWA device, tap **Enable** on the notification prompt, and allow notifications. The device subscription is saved against that user's account. Web Push requires HTTPS, browser support, notification permission, a valid VAPID key pair, the deployed Edge Function, and all three Database Webhooks.

When a user taps a notification, the app opens the relevant tab: Messages, Requests, or Feed.

## Android APK limitation

The existing Capacitor Android build currently requests local-notification permission and can show realtime notifications while the app process remains alive. It does **not** yet register a Firebase Cloud Messaging (FCM) device token, so reliable notifications when the APK is fully closed require a Firebase project, Android app registration for `com.mrrich.connect`, `google-services.json`, and native Capacitor Push Notifications integration. Do not treat the Android local-notification permission as proof that closed-app remote push is configured.

## Notes

- Browser notification permission alone cannot deliver push while the browser/PWA is closed; the server-side webhook path is required.
- Feed notifications are broadcast to all users with at least one registered Web Push subscription, except the person who published the post.
- Expired Web Push subscriptions (HTTP 404/410) are automatically removed.
- Keep the VAPID private key and service-role key server-side only.
