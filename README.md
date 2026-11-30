# Pipal & Stamp — Counter 404

A small, tactile **Pocket Post Office** built for the **haX.baby 404 Hackathon**. Every missing URL lands on an interactive dead-letter counter backed by real server `HTTP 404` responses.

## Quick Judge Links

- **Live Site (Main Post Office):** https://pipal-stamp-404.vercel.app
- **Broken Link (Shallow HTTP 404 Test):** https://pipal-stamp-404.vercel.app/this-does-not-exist
- **Typo / Fuzzy Route Match Test:** https://pipal-stamp-404.vercel.app/archve
- **Deep Nested HTTP 404 Test:** https://pipal-stamp-404.vercel.app/sector-9/chimney/lost-parcel
- **60-Second Demo Video:** https://youtu.be/w-VlAyH8hcE?si=USdPE4NS6TafccSE

---

## World & Concept

- **World:** *Cute — The Pocket Post Office* (`Pipal & Stamp — Counter 404`, on Pipal Lane).
- **Postmaster Chip:** Inline SVG sparrow behind the counter whose eyes track cursor movement (disabled automatically when `prefers-reduced-motion` is set).
- **3-Step Envelope Desk Toy:** Open the wax seal, place the rubber cancellation stamp cleanly on the envelope mark, and send the punched ticket down the brass chute into the stamp cabinet (`/stamps`).
- **Visit `#1 -> #2 -> #3` Progression:**
  - **Visit #1:** Chip welcomes you to Counter 404 and hands over the misdirected letter.
  - **Visit #2:** Chip recalls your previous broken path from local visit history.
  - **Visit #3+:** Promotes you to **Honorary Deputy Postmaster**, unlocking the **Secret Midnight Brass Drawer** and souvenir pass.

---

## True Server HTTP 404 Verification

All missing routes — both shallow (`/this-does-not-exist`) and deeply nested (`/sector-9/chimney/lost-parcel`) — render directly through Next.js App Router [`app/not-found.tsx`](app/not-found.tsx) with real `404 Not Found` status headers (never an SPA `200 OK` fallback), while keeping root assets (`/icon.svg`, `/sw.js`, `/_next/static/*`) intact.

Quick header check:

```bash
curl -I https://pipal-stamp-404.vercel.app/this-does-not-exist
```

Valid working counters return `200 OK`: `/`, `/archive`, `/stamps`, and `/dispatch`.

---

## All 6 Bonus Side-Quests

1. **Live Corkboard Guestbook (`Supabase PostgreSQL`):** `GET` and `POST` `/api/postcards` persist lost-traveller notes via Supabase REST (`/rest/v1/postcards`) with HTML/URL sanitization, field bounds, moderation checks, and IP rate limiting, plus an automatic local fallback when env vars are absent.
2. **Levenshtein URL Guesser:** Fuzzy-matches typos like `/archve`, `/stmp-collection`, or `/dispach` to valid Pipal Lane destinations in [`lib/fuzzyMatch.ts`](lib/fuzzyMatch.ts).
3. **Zero-Asset Web Audio API Foley:** Synthesizes wax peels, rubber-stamp thuds, chute chimes, and card flips directly in [`lib/soundEngine.ts`](lib/soundEngine.ts) with a visible `[Sound: Off / On]` toggle in the header.
4. **Offline Service Worker (`/sw.js`):** Precaches core post office routes and assets in [`public/sw.js`](public/sw.js) while keeping document requests Network-First online so real `404` status codes are preserved.
5. **Secret Midnight Brass Drawer:** Opens at Visit #3+, after 3 clicks on Chip's cap, or by typing `404` outside inputs; holds 4 flippable dead-letter curiosities and a printable Deputy Postmaster souvenir pass.
6. **Instant Localization (`English | हिंदी | ગુજરાતી`):** Live language switch across counter labels, Chip's dialogue, envelope steps, corkboard guestbook, brass drawer, and stamp cabinet.

---

## Run Locally

1. **Install dependencies:**

   ```bash
   pnpm install
   ```

2. **Copy the environment template:**

   ```bash
   cp .env.example .env.local
   ```

3. **Configure Supabase (optional):** Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in `.env.local` for PostgreSQL persistence, or leave them blank to run with the built-in local desk fallback.

4. **Start the dev server:**

   ```bash
   pnpm dev
   ```

---

## Credits & Honest AI Disclosure

- **Author:** Priyam Prajapati
- **Stack:** Next.js 15, React 19, TypeScript, Tailwind CSS, Lucide Icons, Supabase REST, Web Audio API, and custom inline SVGs.
- **Honest AI Disclosure:** Planned and architected with Gemini; code, interactive SVGs, trilingual copy, and UI crafted in Google Antigravity IDE during the 24h **haX.baby 404 Hackathon** sprint.
