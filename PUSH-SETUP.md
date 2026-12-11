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

## Android APK status

The Android project includes native Capacitor FCM registration. A device must have the Firebase Android configuration installed in the APK, the FCM token table created in Supabase, and the server-side Firebase service-account secret configured before native remote push can work. Android notification permission by itself is not proof that FCM registration and server delivery are complete.

## Notes

- Browser notification permission alone cannot deliver push while the browser/PWA is closed; the server-side webhook path is required.
- Feed notifications are broadcast to all users with at least one registered Web Push subscription, except the person who published the post.
- Expired Web Push subscriptions (HTTP 404/410) are automatically removed.
- Keep the VAPID private key and service-role key server-side only.


## 6. Native Android APK notifications (Firebase Cloud Messaging)

The Capacitor APK uses native FCM in addition to the existing browser/PWA Web Push path.

1. In Firebase Console, create/select a Firebase project and add an Android app with package ID **`com.mrrich.connect`**.
2. Download that Android app's `google-services.json` file. In GitHub, open the repository's **Settings → Secrets and variables → Actions → New repository secret**. Name the secret `GOOGLE_SERVICES_JSON` and paste the complete file contents as its value. Do not commit this file to the repository.
3. In Firebase Console → Project settings → Service accounts, create/download a Firebase Admin SDK service-account JSON key. In Supabase → Edge Functions → Secrets, add `FIREBASE_SERVICE_ACCOUNT_JSON` with the complete JSON contents. Keep this private; never place it in Render or a `NEXT_PUBLIC_` variable.
4. Run `supabase/mrrich-fcm-push.sql` in the Supabase SQL Editor. This creates the private table used to store Android FCM registration tokens.
5. Deploy the updated `send-message-push` Edge Function. Keep the existing `MESSAGE_PUSH_WEBHOOK_SECRET`, `PROJECT_URL` and `SERVICE_ROLE_KEY` secrets. Keep the VAPID secrets too if browser/PWA notifications should continue working.
6. Rebuild the APK through the GitHub Actions workflow and install the new build. The workflow requires the `GOOGLE_SERVICES_JSON` GitHub Actions secret and validates that its Android package is `com.mrrich.connect`.
7. Sign in to the new APK and tap **Enable** in the notification prompt. Android permission is requested, FCM registers the device, and the app saves its token to Supabase. Repeat on each Android device/account that should receive notifications.

The Edge Function now sends to both registered Web Push subscriptions and registered FCM tokens. It supports incoming messages, message requests, and new `user_statuses` feed posts. FCM notifications are delivered by Firebase when the app is backgrounded or closed; foreground notifications are surfaced by the app. Tapping a notification opens the corresponding Messages, Requests, or Feed tab.

**Important:** The `GOOGLE_SERVICES_JSON` GitHub secret is the Android client configuration file. `FIREBASE_SERVICE_ACCOUNT_JSON` is a separate, highly sensitive server credential used only by the Supabase Edge Function. Never use one in place of the other, and never share either publicly.
