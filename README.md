# Yondo Experiences

Ticketing platform for yondo.global: public site, backend panel and partner (B2B) portal.

- `web/` Next.js 16 app (server-rendered, revalidates from the database every 60 seconds)
  - Public pages: `/`, `/experiences`, `/experiences/<slug>`, `/explore/<type>`, `/things-to-do/<emirate>`, `/groups`, `/partners`, `/track`, `/how-booking-works`, `/about`, `/contact`, `/guides`, `/legal/<slug>`, `/p/<partner>`
  - Languages: English (no prefix), Arabic (`/ar`), Russian (`/ru`)
  - Search and AI: per-page titles and descriptions, hreflang, schema.org data (TravelAgency, Product with offers, TouristAttraction, FAQPage, BreadcrumbList, HowTo, ItemList), `/sitemap.xml`, `/robots.txt`, `/llms.txt`
  - `/admin` backend panel (staff sign in; roles: owner, ops, marketing, finance)
  - `/partner` partner portal (net rates, bookings for guests)
- `tools/` one-off launch import of the supplier price list (the price list itself is never committed)
- Database: Supabase project "Yondo Experiences" (`rczrpoldspuzytppicom`). Schema, row level security and functions were applied as migrations 001 to 003; the Supabase migration history is the source of truth (`supabase db pull` writes it to this repo).

## Run locally
```
cd web
npm install
npm run dev
```

## Deploy
Import this repository in Vercel with the root directory set to `web`. No environment variables are required
(`NEXT_PUBLIC_SITE_URL` can override the public address). Then point yondo.global at Vercel.

Supplier costs live only in the database (`price_costs`), readable by owner and finance. They are never sent to the public site.
