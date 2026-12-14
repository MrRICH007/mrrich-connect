# MR RICH CONNECT — One-time campus advert setup

1. In Supabase Dashboard → SQL Editor, run `supabase/MR_RICH_CONNECT_ad_view_tracking.sql`.
2. Deploy the updated Next.js project and build/install the updated Android APK.
3. In Admin → Adverts, publish an advert. Its destination URL is optional; when supplied, tapping the image opens it.
4. Each signed-in user sees each enabled, unexpired advert once, for five seconds, on app entry. The view is recorded against the user's account, so it remains one-time across devices and reinstalls.
5. **Redo advert** clears that advert's per-user view history. Users will see it again the next time they enter the app. Redo is available only while the advert is enabled and unexpired. **Delete advert** remains available and removes the campaign and its image.

The five-second advert cannot be dismissed by tapping outside it or pressing Android Back. It closes automatically when the timer completes. If several unseen adverts are active, they display sequentially for five seconds each.

No new environment variables or secrets are required for this feature.
