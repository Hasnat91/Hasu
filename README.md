# ShareWardrobe BD

Next.js (App Router) version of the ShareWardrobe BD prototype. Hosted on Vercel.

## Step 1 (this version)
- All customer pages from the prototype: Home, Browse (search, filters, sort, **pagination**), Item, Wardrobe,
  Cart, Checkout, Orders, Rentals, Sell, Listings, Wallet, Profile, Seller dashboard, Following, Favorites,
  Notifications, Help & Support, Login / Register / Reset (demo OTP 1234), policy pages, English / বাংলা toggle.
- Product photos use `next/image` (lazy loading, AVIF/WebP, right size per screen).
- Data is demo data (`lib/data.ts`); cart, login and orders are saved only in the visitor's browser.
- Admin and delivery-partner screens are placeholders until step 2. The full original prototype is at `/prototype.html`.

## Step 2 (next)
Database, real login with SMS OTP (`lib/server/sms.js`, key in `.env` – see `.env.example`), payments, admin.

## Commands
```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
```
