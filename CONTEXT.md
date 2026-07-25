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

## 4. Files
```
AT Solutions\
├── CONTEXT.md            <- this file
├── index.html            <- single-page site (static, vanilla)
├── styles.css            <- purple brand theme
├── app.js                <- WhatsApp routing, mobile menu, safe scroll-reveal
├── assets\real\          <- REAL photos (renamed from client's WhatsApp/FB files)
│     logo-real.jpg, hero-laptops.jpg, flyer-repair.jpg, flyer-parts.jpg,
│     flyer-hoodies.jpg, brand-street.jpg, parts-exploded.jpg,
│     laptop-{huawei,dell-latitude,dell-silver,lenovo-ideapad,hp-x360,acer-spin,macbook}.jpg
├── assets\               <- OLD AI-generated images (no longer referenced; keep or delete)
├── at solutions\         <- client's raw WhatsApp photo dump (source of truth)
├── _backup-2026-07-25\   <- pre-rebuild version (blue theme, invented facts)
└── 6*.jpg (x4)           <- client's real Facebook graphics (source of truth)
```

## 5. Open items to CONFIRM with the client
- Instagram handle (printed on parts flyer, unclear)
- Physical address / area served + trading hours (none published anywhere)
- Real prices, if they ever want prices shown on-site
- Which laptops are currently in stock (site shows the photographed ones)
- Deployment target (Vercel/GitHub Pages/etc.)
