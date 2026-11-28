# ShareWardrobe BD

Next.js (App Router) version of the ShareWardrobe BD prototype. Hosted on Vercel.

## Step 1 (this version)
- All customer pages from the prototype: Home, Browse (search, filters, sort, **pagination**), Item, Wardrobe,
  Cart, Checkout, Orders, Rentals, Sell, Listings, Wallet, Profile, Seller dashboard, Following, Favorites,
  Notifications, Help & Support, Login / Register / Reset (demo OTP 1234), policy pages, English / বাংলা toggle.
- Product photos use `next/image` (lazy loading, AVIF/WebP, right size per screen).
- Data is demo data (`lib/data.ts`); cart, login and orders are saved only in the visitor's browser.
- Admin and delivery-partner screens are placeholders until step 2. The full original prototype is at `/prototype.html`.

## Step 2a: database (Supabase)
- `supabase/schema.sql` – tables, security rules (visitors can only read live items), photo bucket.
- `supabase/seed.sql` – the demo sellers and items. `npm run build:sql` regenerates it from `lib/data.ts`.
- `supabase/setup.sql` – schema + demo data in one file: paste into Supabase → SQL Editor → Run (once).
- `lib/catalog.ts` reads the catalogue. Without the two `NEXT_PUBLIC_SUPABASE_*` variables the site uses the demo data.

## Next
- 2b: real login with SMS OTP (`lib/server/sms.js`), photo upload for new listings.
- 2c: orders and SSLCommerz payment, then admin.

## Commands
```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
```
