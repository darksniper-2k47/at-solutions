# AT Solutions — Website Context File

Client website for AT Solutions ("We Make IT Work"). Rebuilt 2026-07-25 on the REAL brand.
Read this before editing anything — do not re-introduce invented facts.

---

## 1. Client Profile (REAL facts only — from their own flyers/photos)
- **Name:** AT Solutions / AT Solutions Store
- **Taglines:** "We Make IT Work", "Your Trusted Laptop Partner", "Fast. Reliable. Affordable."
- **Offerings:**
  1. Refurbished laptop sales (Dell, HP, Lenovo, ASUS, Toshiba, Acer, Huawei, Apple)
  2. Laptop repairs — all brands (screen, keyboard, battery, charging port, overheating,
     no power, software, virus removal, HDD/SSD upgrade, checkup & cleaning)
  3. Laptop parts & PC parts (screens, batteries, RAM, GPUs, PSUs, monitors, etc.)
  4. Branded hoodies (deposits accepted, limited stock)
- **Contact (verified from flyers):**
  - WhatsApp/phone: 074 240 0053 → wa.me/27742400053
  - Email: atsolutionsstore@gmail.com (store) · amadytesolutionsat@gmail.com (parts flyer)
  - TikTok: @at_solutions_store (store flyers) · at.solutions7 (parts flyer)
  - Instagram: printed on parts flyer but transcription uncertain — CONFIRM before adding

## 2. HARD RULES — no invented facts
- **No fabricated prices, specs, addresses, hours, stats, or warranties.** The client never
  supplied them. Previous versions invented "12 Tech Avenue Cape Town", support@atsolutions.co.za,
  R-prices, battery-health %, "1.5k laptops repaired" — all removed. Do not bring them back.
- Every product/repair/part CTA opens a **prefilled WhatsApp chat** (that's how they sell).
- No cart / checkout / ticket tracker until the client asks and supplies real data.

## 3. Design Tokens (real purple brand, from their logo + flyers)
- Background: `#0B0614` (obsidian violet) / alt `#110A1F`
- Gradient: `#A78BFA → #8B5CF6 → #C026D3` (lilac → purple → magenta)
- Accents: purple `#8B5CF6`, magenta `#C026D3`, pink `#E879F9`
- WhatsApp CTAs: `#25D366` green (all conversion buttons)
- Text: `#F5F3FF` / `#B9B0D4` / `#837A9E`
- Fonts: Playfair Display (display — matches their serif Didot-style logo), Nunito Sans (body)
- Wordmark recreated in CSS (serif gradient "AT" + italic "Solutions" + WE MAKE IT WORK).
  Real logo (white bg) used in footer tile: `assets/real/logo-real.jpg`

## 4. Backend (added 2026-07-25)
Client self-service uploads with **no database**. GitHub repo IS the backend.
- `data/products.json` = the laptop list. `app.js` fetches it and builds the shop grid.
- `admin.html` + `admin.js` = client's password-gated upload page (resizes photos to 1400px
  client-side before upload, so the repo stays light and Vercel's 4.5MB body limit is safe).
- `api/login.js`, `api/products.js`, `api/_github.js` = Vercel serverless functions.
  Writes commit to GitHub via Contents API → Vercel auto-redeploys → live in ~1 min.
- Auth: `ADMIN_PASSWORD` env var, re-checked server-side on every write (client-side gate is
  UI only). Files in `api/` starting with `_` are helpers, not routes (Vercel convention).
- **Vercel env vars required:** `GITHUB_TOKEN` (fine-grained, Contents: read+write, that repo
  only), `GITHUB_REPO` (`user/repo`), `GITHUB_BRANCH` (`main`), `ADMIN_PASSWORD`.
  Changing any of them needs a redeploy.
- Full deploy walkthrough: `SETUP-GUIDE.html` (gitignored).

## 5. Files
```
AT Solutions\
├── CONTEXT.md            <- this file
├── SETUP-GUIDE.html      <- deploy walkthrough (gitignored)
├── index.html            <- single-page site (static, vanilla)
├── admin.html / admin.js <- client's password-gated upload page
├── styles.css            <- purple brand theme (both pages)
├── app.js                <- WhatsApp routing, mobile menu, builds shop from JSON
├── data\products.json    <- the laptop list (the "database")
├── api\                  <- Vercel functions: login.js, products.js, _github.js
├── assets\uploads\       <- client-uploaded photos (created on first save)
├── assets\real\          <- REAL photos (renamed from client's WhatsApp/FB files)
│     logo-real.jpg, hero-laptops.jpg, flyer-repair.jpg, flyer-parts.jpg,
│     flyer-hoodies.jpg, brand-street.jpg, parts-exploded.jpg,
│     laptop-{huawei,dell-latitude,dell-silver,lenovo-ideapad,hp-x360,acer-spin,macbook}.jpg
├── assets\               <- OLD AI-generated images (no longer referenced; keep or delete)
├── at solutions\         <- client's raw WhatsApp photo dump (source of truth)
├── _backup-2026-07-25\   <- pre-rebuild version (blue theme, invented facts)
└── 6*.jpg (x4)           <- client's real Facebook graphics (source of truth)
```

## 6. Open items to CONFIRM with the client
- Instagram handle (printed on parts flyer, unclear)
- Physical address / area served + trading hours (none published anywhere)
- Which laptops are currently in stock (client manages this himself via admin.html now)
- Prices: the admin page has a price field; leaving it empty shows "Ask price on WhatsApp"

## 7. Not built yet (say no unless asked)
- Editing an existing laptop (only add + remove). Edit `data/products.json` on GitHub by hand.
- Multiple photos per laptop, parts/hoodie stock management, order tracking, real checkout.

## v1.3 (2026-12-30) — LIVE (commit 5b8e604, pushed to master)
- **`git pull` before any future edit or `vercel --prod`.** The admin page commits stock to GitHub; deploying a stale local folder wipes it from the site.
- Admin now has Sold / Hide / Delete (`PATCH /api/products`, check: `_ats_tools\test_status.mjs`). Branch is `master`, git auto-deploy is connected.
- Still needed: `GITHUB_TOKEN` + `ADMIN_PASSWORD` on Vercel, then redeploy. Steps: `AT_Solutions_workshop_setup.html`.
- Brand logos in `assets/logos/` (Simple Icons). Technician approved the footage.
- Hero plays real bench footage (`assets/video/hero.mp4`); new "Inside the shop" section with 4 loops; brand marquee; tap a repair to pre-fill the quote; WhatsApp link preview image.
- Source clips: `reels/IMG_62xx.MOV` (iPhone HDR, tonemapped to SDR with ffmpeg).
- Rollback: `_backup-v1.2-2026-12-30/`. Local preview: `at-solutions` in the hub `.claude/launch.json` (port 3077).
- Waiting on: client's laptop photos (add via admin, no invented prices/specs).
