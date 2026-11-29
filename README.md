# Pipal & Stamp — Counter 404 (The Pocket Dead-Letter Desk)

A warm, tactile **Pocket Post Office** built for the **haX.baby 404 Hackathon** — turning every dead-end route into an interactive, multilingual sorting desk powered by **real HTTP `404` status codes**.

### Live Production Links (Vercel)

- **Live Main Post Office:** [https://pipal-stamp-404.vercel.app](https://pipal-stamp-404.vercel.app)
- **Live Broken Link (Shallow HTTP 404 Test):** [https://pipal-stamp-404.vercel.app/this-does-not-exist](https://pipal-stamp-404.vercel.app/this-does-not-exist)
- **Live Fuzzy Route Guesser Test:** [https://pipal-stamp-404.vercel.app/archve](https://pipal-stamp-404.vercel.app/archve)
- **Live Nested Path Test:** [https://pipal-stamp-404.vercel.app/sector-9/chimney/lost-parcel](https://pipal-stamp-404.vercel.app/sector-9/chimney/lost-parcel)

---

## 1. Story & World

- **World Chosen:** *Cute — The Pocket Post Office* (`Pipal & Stamp — Counter 404` on **Pipal Lane**)
- **Visual Craft:** Warm butter-yellow paper (`#FFF8E1` / `#FDF3D0`), strawberry stamp ink (`#D93848`), deep pencil graphite (`#2B2623`), subtle ruled-paper textures, and pure-CSS `radial-gradient` scalloped stamp borders.
- **Meet Postmaster Chip:** A bespoke inline SVG night-shift sparrow behind Counter 404 whose eyes track the visitor's cursor (safely disabled under `prefers-reduced-motion`).
- **Visit 1 -> 2 -> 3+ Progression:**
  - **Visit 1:** Chip welcomes you to Counter 404 and invites you to inspect the returned envelope.
  - **Visit 2:** Chip recognizes your previous mistyped route (`"Didn't I just stamp your coat?!"`).
  - **Visit 3+:** You are promoted to **Honorary Deputy Postmaster**, unlocking the **Secret Midnight Brass Drawer** and a printable souvenir pass.

---

## 2. True HTTP 404 Verification (Zero SPA `200 OK` Trap)

All unknown shallow and nested paths resolve directly through Next.js App Router [`app/not-found.tsx`](app/not-found.tsx) while preserving genuine **`HTTP/2 404` / `HTTP/1.1 404 Not Found`** responses and root-relative assets (`/icon.svg`, `/sw.js`, `/_next/static/*`).

Verify directly against live Vercel production:

```bash
# Shallow unknown route -> real HTTP 404
curl -I https://pipal-stamp-404.vercel.app/this-does-not-exist

# Deep nested unknown route -> real HTTP 404
curl -I https://pipal-stamp-404.vercel.app/sector-9/chimney/lost-parcel

# Working post office counters -> HTTP 200
curl -I https://pipal-stamp-404.vercel.app/
curl -I https://pipal-stamp-404.vercel.app/archive
curl -I https://pipal-stamp-404.vercel.app/stamps
curl -I https://pipal-stamp-404.vercel.app/dispatch
```

---

## 3. All 6 Side-Quests Implemented

1. **Live Guestbook of the Lost (Supabase PostgreSQL):**
   - `GET` & `POST` `/api/postcards` connects to Supabase REST (`/rest/v1/postcards`) with HTML/URL stripping, length validation (`author` 1–32, `message` 1–140), basic tone moderation, and IP cooldown, plus graceful local fallback if env vars are missing.
   - Displayed interactively on the Corkboard Guestbook with Strawberry Ink, Brass Seal, and Pipal Mint pin styles.
2. **Levenshtein URL Guesser ("Pencilled Forwarding Suggestion"):**
   - Fuzzy-matches typos like `/archve`, `/stmp-collection`, or `/dispach` to valid Pipal Lane counters in [`lib/fuzzyMatch.ts`](lib/fuzzyMatch.ts).
3. **Zero-Asset Web Audio Foley + Visible Mute Toggle:**
   - Synthesizes wax seal crackles, rubber stamp thumps, brass chute chimes, drawer creaks, and postcard flips via Web Audio API in [`lib/soundEngine.ts`](lib/soundEngine.ts), paired with a persistent `[Sound: Off / On]` toggle in the top bar.
4. **Offline Service Worker Mode:**
   - [`public/sw.js`](public/sw.js) precaches `/`, `/archive`, `/stamps`, `/dispatch`, and `/icon.svg`, preserving live HTTP 404 responses online via Network-First document fetches while keeping the post office navigable offline.
5. **Secret Midnight Brass Drawer & Collectible Tickets:**
   - Unlockable on Visit 3+, by clicking Postmaster Chip's cap 3 times, or by typing `404` outside inputs; reveals 4 flippable dead-letter curiosities and a copy/print Deputy Postmaster Souvenir Pass. Punched cancellation tickets (`PPL-...`) are archived in `/stamps`.
6. **Full Trilingual Counter (`EN | हिंदी | ગુજરાતી`):**
   - Live switcher across the header, Inspector excuses, Postmaster Chip dialogue, 3-step envelope toy, Corkboard Guestbook, Secret Brass Drawer, Stamp Cabinet, and footer Colophon.

---

## 4. Local Setup & Run Instructions

### Prerequisites
- **Node.js** `20+`
- **pnpm** (recommended) or **bun**

### Environment Variables
Copy `.env.example` to `.env.local` and supply your Supabase project URL & publishable/anon key (optional — if omitted, `/api/postcards` cleanly uses the built-in local desk ledger fallback):

```bash
cp .env.example .env.local
```

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

> Supabase table schema expected at `/rest/v1/postcards`: `id`, `author (text, 1..32)`, `message (text, 1..140)`, `broken_path (text)`, `stamp_style ('strawberry' | 'brass' | 'clover')`, `created_at (timestamptz)`.

### Install, Build & Run

```bash
# 1. Install dependencies
pnpm install

# 2. Typecheck & production build
pnpm exec tsc --noEmit
pnpm build

# 3. Start production server (http://127.0.0.1:3000)
pnpm start
```

For local development with hot reload:

```bash
pnpm dev
```

*(Note for Windows environments where Application Control blocks `.cmd`/`.bin` shims: invoke TypeScript and Next.js directly via `node ./node_modules/typescript/bin/tsc --noEmit`, `node ./node_modules/next/dist/bin/next build`, and `node ./node_modules/next/dist/bin/next start -p 3000`.)*

---

## 5. Honest AI & Open-Source Disclosure

- **Open-Source & Platform Stack:** Next.js 15, React 19, Tailwind CSS, TypeScript, Lucide Icons (`lucide-react`), Google Fonts (`Fraunces`, `Caveat`, `JetBrains Mono`, `Outfit`), Supabase PostgreSQL REST API, Web Audio API synthesis, and custom hand-crafted inline SVGs.
- **Honest AI Disclosure:** Planned and architected with Gemini; code, interactive SVGs, trilingual copy, and UI crafted in Google Antigravity IDE during the 24h **haX.baby 404 Hackathon** sprint.
