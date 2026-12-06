# Jay Ganesh Advertising — Website & Staff Admin CMS

Official website and self-serve Staff Admin Dashboard for **Jay Ganesh Advertising** (Kothrud, Pune) — covering Flex & Vinyl Printing, 3D LED & Glow Sign Boards, Shop Signboards, Graphics & Social Media Creatives, Festival Banners, Invitation Cards, and Business Essentials.

Live Deployment: [jay-ganesh.onrender.com](https://jay-ganesh.onrender.com)

---

## Tech Stack

- **Frontend:** React 18, TypeScript, Vite 5
- **Styling & UI:** Tailwind CSS, shadcn/ui (Radix Primitives), Lucide Icons
- **Routing & Page Transitions:** React Router v6 + Native `document.startViewTransition` + Per-route `document.title`
- **Multi-Language (`i18n`):** `i18next` + `react-i18next` with English (`en`), Hindi (`hi`), and Marathi (`mr`)
- **Backend & Storage:** Supabase (Postgres with strict RLS, `private.admin_security` bcrypt PIN hashing, `admin-ops` Deno Edge Function, and public `media` Storage bucket) with automatic `localStorage` fallback for offline/local previews
- **Dashboard Utilities:** `recharts` (7-day traffic & conversion chart), `qrcode.react` (printable Shop Counter QR cards)

---

## Key Features

### Public Website
- **Editorial Brand Theme:** Light high-contrast design (`#FFFFFF` / `#F9FAFB`, `#09090B` ink, `#F97415` accent) with layered neutral shadows, responsive navigation across desktop, tablet (`lg` drawer breakpoint), and mobile (`< 640px` sticky Call & WhatsApp bar), plus `prefers-reduced-motion` support.
- **5 Public Pages + 404:**
  - `/` — Fixed 3-slot Hero Showcase (`3:4` primary + two `4:3` secondary frames), Pauseable Client Logo Marquee, Featured Work Masonry Showcase, Services grid, Why Pune Businesses Choose Us, auto-hiding Customer Reviews (hidden automatically when 0 reviews exist), and Contact section.
  - `/about` — Tagline hero, studio story & mission cards, and trusted client marquee.
  - `/services` — Complete service catalog with sub-items, seasonal tags, and pre-filled quote links.
  - `/portfolio` — Auto-adapting masonry gallery (`Auto`, `Wide Signboard 16:9`, `Standard 4:3`, `Portrait Poster 3:4`), live category counts, multi-photo gallery preview with keyboard arrow navigation, project specs (`Size`, `Material`, `Location`), and direct WhatsApp / Quote actions.
  - `/contact` — Clickable Email, WhatsApp, Phone, Instagram, Google Maps, working hours, and a validated quote form with 1-click WhatsApp follow-up.
- **Multi-Language Support:** Instant switching between English (`en`), Hindi (`hi`), and Marathi (`mr`) (`src/locales/`).
- **Strict Quote Form Validation & Anti-Spam (`src/lib/validation.ts`):**
  - Enforces real English & Devanagari/Unicode names (`2–80` chars, no digits/HTML tags).
  - Validates Indian mobile numbers (`6–9` starting digits with optional `+91`/`0`) and Indian STD landlines while blocking repeated/sequential dummy numbers (`0000000000`, `1234567890`, etc.).
  - Enforces strict email format, `10–1500` character messages, link-flood protection, sanitized `?service=` / `?project=` URL params, honeypot spam trap, and submit cooldown.
- **Resilient Media & SEO:** Graceful `/placeholder.svg` image fallback handler, `LocalBusiness` JSON-LD schema, `sitemap.xml`, `robots.txt` (`Disallow: /admin`), Open Graph image (`/og-image.png`), and optional GA4 / Google Ads tag support (`G-...` / `AW-...`).

### Staff Admin Dashboard (`/admin`)
- **Frictionless PIN-Only Gate:** Clean shop passcode prompt with password visibility toggle, **Forgot PIN?** help modal, and zero technical jargon or exposed default passcode hints.
- **Insights:** Total page views, WhatsApp clicks, portfolio opens, inquiry counts, 7-day activity chart, top viewed portfolio items, and recent event log.
- **Inquiries Inbox:** Filter customer leads (`All`, `New`, `Quoted`, `In Progress`, `Done`), update statuses, delete entries, or reply directly via pre-filled WhatsApp.
- **Homepage Banner & Portfolio:**
  - Pick or upload the **Hero Top 3** showcase images independently from the portfolio grid.
  - Upload main + additional gallery photos (validated raster PNG/JPG/WebP/GIF/AVIF `<= 8 MB`), choose **Display Frame** (`Auto`, `16:9`, `4:3`, `3:4`), add size/material/location notes, reorder items, and toggle visibility.
- **Clients Strip Manager:** Upload, edit, reorder, or hide partner logos.
- **Reviews Manager:** Add, edit, or hide verified reviews (1–5 stars; `Google`, `WhatsApp`, `Direct`). Once a visible review is published, the Customer Reviews section appears automatically on the homepage.
- **Services Editor:** Manage services, included sub-items, Lucide icons, and seasonal badges.
- **Site Content, Contact & Settings:** Toggle the top Announcement Banner, edit Hero/About text, update validated studio phone numbers/links/hours, configure optional Google Analytics/Ads Tag ID, update the staff passcode (with **Confirm New Passcode** check), and download/restore `.json` backups.
- **Counter QR Generator:** Validate your live domain URL and print or download crisp QR codes for walk-in counter stands linking directly to your Portfolio and WhatsApp.

---

## Project Structure

```text
├── public/                     # Static icons, client logos, sample portfolio assets, sitemap & robots
├── src/
│   ├── components/             # Public sections (Hero, Navigation, PortfolioShowcase, ContactSection, etc.)
│   │   ├── admin/              # Admin panels (AdminLogin, Insights, Inquiries, Portfolio, Clients, Reviews, Services, Settings, Counter QR)
│   │   └── ui/                 # shadcn/ui primitives
│   ├── context/SiteDataContext.tsx
│   ├── data/defaultSiteData.ts
│   ├── lib/
│   │   ├── cmsStore.ts         # Supabase & localStorage persistence layer
│   │   ├── contactHelpers.ts   # Phone formatting, WhatsApp URLs, image fallback handler
│   │   ├── gtag.ts             # Optional Google Analytics / Ads loader
│   │   ├── supabase.ts         # Supabase client + session PIN header helper
│   │   └── validation.ts       # Shared client & store input/URL/image validators
│   ├── locales/{en,hi,mr}.json
│   └── pages/                  # Route pages (Index, About, Services, Portfolio, Contact, Admin, NotFound)
└── supabase/
    ├── schema.sql              # Full Postgres schema, CHECK constraints, bcrypt PIN helpers, Storage bucket & RLS
    └── functions/admin-ops/    # Edge Function for PIN verification, PIN updates & authenticated media uploads
```

---

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:8080` (and `http://localhost:8080/admin` for the Staff Dashboard).

### Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Vite dev server on port `8080` |
| `npm run build` | Build production bundle into `dist/` |
| `npm run preview` | Preview built `dist/` locally |
| `npm run lint` | Run ESLint across the codebase |
| `npx tsc --noEmit` | Run TypeScript type checking |

---

## Supabase Setup (Database, Security & Storage)

Without `.env` credentials, the site falls back to local browser `localStorage` preview mode. For multi-device cloud persistence:

1. Create a project at [supabase.com](https://supabase.com) and copy `.env.example` to `.env`:
   ```env
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=your-publishable-or-anon-key
   ```
2. Run [`supabase/schema.sql`](./supabase/schema.sql) in the **Supabase SQL Editor**:
   - Creates `private.admin_security` (bcrypt-hashed PIN, seeded default `'1717'`), `private.has_valid_pin()`, and `private.set_admin_pin(text)`.
   - Creates `public.admin_gate`, `site_settings`, `clients`, `portfolios`, `reviews`, `services`, `inquiries` (with strict `CHECK` constraints & `anon` insert validation), `analytics_events`, and the public `media` Storage bucket.
3. Deploy the Edge Function [`supabase/functions/admin-ops/index.ts`](./supabase/functions/admin-ops/index.ts) (`verify_jwt: false`) — handles PIN verification, PIN updates, and raster image uploads (`<= 8 MB`) into `media`.
4. Open `/admin`, sign in with default PIN **`1717`**, and update your PIN under **Site & Contact → Change Admin Passcode (PIN)**.

---

## Deploying to Render / Vercel

### Render (`vite preview`)
- **Build Command:** `npm install && npm run build`
- **Start Command:** `npx vite preview --host 0.0.0.0 --port $PORT` (configured in `vite.config.ts` with `preview.allowedHosts`)
- **Environment Variables:** Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` before building.

### Vercel
`vercel.json` is included with SPA route rewrites (`/(.*) → /index.html`):
1. Import the GitHub repository on [vercel.com](https://vercel.com) (**Framework:** Vite, **Build Command:** `npm run build`, **Output Directory:** `dist`).
2. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` under **Project Settings → Environment Variables**.
3. Update canonical URLs in `public/sitemap.xml` and `public/robots.txt` to match your custom domain.
