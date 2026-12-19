# MR RICH MARKET setup

1. Open the Supabase project used by MR RICH CONNECT.
2. Open **SQL Editor** and run `supabase/MR_RICH_CONNECT_marketplace.sql`.
3. Deploy the updated Next.js project.

The first release supports public browsing of active listings and authenticated listing creation. Sellers can add a title, description, price, category, product/service type, condition, location, negotiability and up to five images (5 MB each). An optional public image URL is also supported. Images are stored in the new `marketplace-images` Supabase Storage bucket.

Contact Seller uses the existing MR RICH CONNECT message-request / conversation flow.

Featured carousel behavior:
- The carousel advances every 2 seconds when there are at least two featured listings.
- If no listings have been explicitly featured, the latest active listings are used as the carousel fallback.
- To feature a listing, an administrator can set `is_featured = true` for that listing in the Supabase SQL Editor. Ordinary members cannot set this field through the app.
