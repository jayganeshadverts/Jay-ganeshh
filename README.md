# Jay Ganesh Advertising — Website & Staff Admin CMS

Official website and self-serve Staff Admin Dashboard for **Jay Ganesh Advertising** (Kothrud, Pune) — covering Flex & Vinyl Printing, 3D LED & Glow Sign Boards, Shop Signboards, Graphics & Social Media Creatives, Festival Banners, Invitation Cards, and Business Essentials.

## Tech Stack

- **Frontend:** React 18, TypeScript, Vite 5
- **Styling & UI:** Tailwind CSS, shadcn/ui (Radix Primitives), Lucide Icons
- **Routing & Transitions:** React Router v6 + Native `document.startViewTransition`
- **Multi-Language (`i18n`):** `i18next` + `react-i18next` (English, Hindi, Marathi)
- **Backend / Cloud Sync (Optional):** Supabase (`@supabase/supabase-js` — Postgres DB, Storage bucket, PIN RPCs) with automatic `localStorage` fallback
- **Dashboard Utilities:** `recharts` (7-day insights chart), `qrcode.react` (printable Shop Counter QR codes)

---

## Key Features

### Public Website
- **Crisp Brand Theme:** Light editorial palette (`#FFFFFF` / `#F9FAFB`, `#09090B` ink, `#F97415` saffron-orange accent) with layered neutral shadows, hover states, and `prefers-reduced-motion` support.
- **5 Public Pages + 404:**
  - `/` — Split Hero showcase, Pauseable Client Logo Marquee, Featured Work Bento Grid, Services overview, Why Choose Us, Customer Reviews, and Contact section
  - `/about` — Studio story, mission, print preview, and trusted client strip
  - `/services` — Full catalog of printing, signage, and seasonal offerings
  - `/portfolio` — Orientation-aware Bento Grid (`Wide Signboard 16:9`, `Standard 4:3`, `Portrait Poster 3:4`), live category counts, multi-photo Lightbox gallery, project specs (`Size`, `Material`, `Location`), and **Enquire Similar on WhatsApp** / **Request Formal Quote** CTAs
  - `/contact` — Clickable Email, WhatsApp, Phone, Instagram, Google Maps link, hours, and a quote inquiry form that saves to the Admin Inbox with a 1-click WhatsApp follow-up
- **Multi-Language Support:** Full English (`en`), Hindi (`hi`), and Marathi (`mr`) UI translations (`src/locales/`).
- **Mobile Quick-Action Bar:** Floating bottom Call & WhatsApp dock on screens `< 640px`.
- **SEO & Analytics Ready:** `LocalBusiness` JSON-LD schema, `sitemap.xml`, `robots.txt` (`Disallow: /admin`), Open Graph preview (`/og-image.png`), and optional GA4 / Google Ads tag integration (`G-...` / `AW-...`).

### Staff Admin Dashboard (`/admin`)
- **Passcode Gate:** PIN login screen (default `1717`; changeable anytime under **Site & Contact**).
- **Insights:** Total page views, WhatsApp clicks, portfolio opens, inquiry counts, 7-day bar chart, top viewed work, and recent activity log.
- **Inquiries Inbox:** Filter quote requests (`New`, `Quoted`, `In Progress`, `Done`) and reply directly via 1-click pre-filled WhatsApp.
- **Portfolio Manager:** Upload main + multiple gallery photos, select Bento frame shape (`Standard`, `Wide Signboard`, `Portrait Poster`), add dimensions/material/location, reorder, and toggle visibility.
- **Clients Strip Manager:** Upload, edit, reorder, or hide client logos.
- **Reviews Manager:** Manually add, edit, or hide customer reviews with 1–5 star ratings and source tags (`Google`, `WhatsApp`, `Direct`).
- **Services Editor:** Add, edit, reorder, or hide services, sub-items, and seasonal badges.
- **Site & Contact Settings:** Toggle the top Seasonal/Festival Promo Banner, edit Hero/About copy, update contact numbers/links/hours, configure a Google Analytics/Ads Tag ID, change the Admin PIN, and export/restore JSON backups.
- **Counter QR Generator:** Generate, print, or download SVG QR codes for walk-in customers linking to your Portfolio and WhatsApp.

---

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:8080` (and `http://localhost:8080/admin` for the dashboard).

### Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Vite dev server on port `8080` |
| `npm run build` | Build production bundle into `dist/` |
| `npm run preview` | Preview built `dist/` locally |
| `npm run lint` | Run ESLint across the codebase |
| `npx tsc --noEmit` | Run TypeScript type checking |

---

## Supabase Cloud Sync Setup (Recommended for Production)

Without `.env` credentials, the site and `/admin` work in **Local Browser Mode** (`localStorage`). To persist edits and insights across all devices and visitors:

1. Create a free project at [supabase.com](https://supabase.com) (region `ap-south-1` Mumbai recommended).
2. Open **SQL Editor → New query**, paste the contents of [`supabase/schema.sql`](./supabase/schema.sql), and run it.
   - Creates `site_settings`, `clients`, `portfolios`, `reviews`, `services`, `inquiries`, `analytics_events`, `admin_security`, the `verify_admin_pin` / `update_admin_pin` RPCs, and the public `media` Storage bucket.
3. Copy `.env.example` to `.env` and fill in your credentials from **Project Settings → API**:
   ```env
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-public-key
   ```
4. Restart `npm run dev` (or redeploy on your host), visit `/`, then sign into `/admin` and change the default `1717` PIN.

---

## Deploying to Vercel

`vercel.json` is included with SPA route rewrites (`/(.*) → /index.html`) so refreshing `/admin`, `/portfolio`, or `/contact` works cleanly.

1. Import the GitHub repository on [vercel.com](https://vercel.com) (Framework: **Vite**, Build Command: `npm run build`, Output Directory: `dist`).
2. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` under **Project Settings → Environment Variables**.
3. Deploy and attach your custom domain under **Project Settings → Domains**.
4. Update the canonical domain inside `public/sitemap.xml` and `public/robots.txt` to match your final domain.
