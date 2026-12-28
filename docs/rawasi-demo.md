# Rawasi Management Demo — Authoritative Handoff & Stage 01 Audit

> **Scope:** UI-only management demo for Rawasi Real Estate (`رواسي العقارية`). No database, API, CMS, backend, migrations, secrets, real form submissions, or deployment.
> **Constraint:** Zero raw hex/`rgb()`/`hsl()`/named CSS colors outside `:root` in `src/app/globals.css`. Preserve all 4 projects including **أبيان نورث**.

---

## 1. Git & Environment Baseline

| Item | Value |
| --- | --- |
| Repository | `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi` |
| Working branch | `feat/rawasi-management-demo` |
| Base commit (`main`) | `1de65d238439456f049d0bacef0b1a5cc65db0e2` — *Match the Next.js version verified for the Rawasi release* |
| Prep commit (`HEAD`) | `24fec27` — *chore: add bespoke aerial hero image and clean Palm Hills aerial crop* (`public/images/rawasi-hero-aerial.jpg`, `public/images/projects/palm-hills-aerial.jpg`) |
| Legacy read-only reference | `c:\Users\Musta\Desktop\temp\basheer\rawasi source` (read-only audit; Laravel not executed; no `.env`/secrets touched) |
| Framework & key packages | Next.js `16.5.3` (Turbopack), React `19.2.4`, TypeScript `5.9.3`, `lucide-react ^0.577.0`, `three ^0.187.0`, `maplibre-gl ^6.20.0`, `@playwright/test ^1.58.2`, `@axe-core/playwright ^4.11.1` |
| Environment note | Initial `node_modules` was stale (`next` 16.4.3, missing `three`/`maplibre-gl`) alongside a stale `.next/` cache referencing removed routes. Cleared `.next/` and ran `npm ci` to sync `node_modules` with `package-lock.json` cleanly before running baseline checks. |

---

## 2. Target Homepage Architecture (`/ar`)

Required section order for Stages 02–08 (baseline currently still renders the legacy `RtHero` villa tour + separate `Showcase` + 5-service list + 3-card press grid):

| # | Section | Target Spec |
| --- | --- | --- |
| **01** | **Continuous Company Hero & Projects Gallery** | Company-wide opening anchored by `public/images/rawasi-hero-aerial.jpg` transitioning continuously into the 4-project gallery (Plan A default + hidden `?reveal=b` Plan B). Replaces the single-villa `RtHero` door-zoom opening. |
| **02** | **About** | Company profile spread (`عن رواسي`, founded 2007 in Riyadh, link to `/ar/about`). Do not surface unverified template counters (`STATS`). |
| **03** | **Existing `ProjectAtlas`** | Preserve the existing Three.js orbital globe + Saudi province SVG + city switcher + MapLibre city modal (`#world`). |
| **04** | **Services** | 4 editorial columns displaying **all 10 services** from `SERVICES` (`s1`–`s10`), linking to `/ar/services#<slug>` (currently only `SERVICES.slice(0, 5)` is shown). |
| **05** | **Connected Media Carousel** | Editorial carousel wired to cleaned `ARTICLES` data (`src/lib/articles.ts`), linking to `/ar/media/[slug]` and `/ar/media`. |
| **06** | **Contact CTA** | Direct phone (`011 238 6090`, `tel:+966112386090`) and `/ar/contact` CTA (`#contact`). |
| **07** | **Footer** | Preserved `RtFooter` (`.base`) with company, project, contact, social, and legal links. |

---

## 3. Hero Asset Note

- **File:** `public/images/rawasi-hero-aerial.jpg`
- **Specs:** `1344×756` (16:9), `823,619 B`, SHA-256 prefix `5B93FD0EB21E`, added in prep commit `24fec27`.
- **Visual audit:** Bespoke conceptual twilight aerial photograph looking down a palm-lined boulevard flanked by contemporary sandstone mixed-use blocks toward a Riyadh-style twilight skyline. Clean, high-contrast sky gradient suited for white inverse typography + dark scrim, zero text or watermarks.
- **Provenance rule:** Because it is a bespoke conceptual aerial image rather than a documentary photo of a specific built Rawasi site, label/treat it transparently as company visual imagery (do not attribute it to a named project).

---

## 4. Per-Project Image Inventory

All 4 existing projects (`ajdal`, `north-industrial`, `palm-hills`, `abyan-north`) are preserved. Visual + SHA-256 inspection of `public/images/projects/*` and `public/images/rawasi/projects/*`:

| Project (`slug`, city) | Current Cover (`projects.ts`) | Distinct Verified Real Images | Logo Asset | Duplicates / Issues Found |
| --- | --- | --- | --- | --- |
| **أجدال جدة** (`ajdal`, Jeddah) | `/images/projects/ajdal.jpg` (`1600×900`, `281 KB`, 3D street render) | 1 real render: `/images/projects/ajdal.jpg`. *(Note: `/images/rawasi/articles/a8.jpg`, `1280×960`, is also an Ajdal Jeddah dusk LED tower campaign photo from legacy `Ajdal Jeddah/ajdal123.jpg`, but carries auction phone numbers.)* | `/images/rawasi/projects/p2-0.jpg` (`1600×900`, PNG bytes with `.jpg` ext; brown/white `AJDAL JEDDAH` mark) | `rawasi/projects/p2-1.jpg` (`1600×900`, `293 KB`) is visually **identical** to `projects/ajdal.jpg` (re-encoded JPEG of legacy `Ajdal Jeddah/43.jpeg`). Only 1 clean architectural image exists for gallery/hero. |
| **صناعية الشمال** (`north-industrial`, Riyadh) | `/images/projects/north-industrial.jpg` (`1600×1067`, `230 KB`, dusk warehouse & site hoarding) | **3 distinct real photos:**<br>1. `/images/projects/north-industrial.jpg` (dusk warehouse/bench/hoarding)<br>2. `/images/rawasi/projects/p3-1.jpg` (`1105×680`, PNG bytes with `.jpg` ext; main glass complex entrance + fountains + signage — **currently unused in `gallery`!**)<br>3. `/images/rawasi/projects/p3-3.jpg` (`1600×1200`; glass facade corner with Starbucks Drive-Thru & leasing signage) | `/images/rawasi/projects/p3-0.jpg` (`594×420`, PNG bytes with `.jpg` ext; `صناعية الشمال` mark) | **Gallery duplicate bug:** `projects.ts` sets `gallery: [north-industrial.jpg, p3-2.jpg, p3-3.jpg]`, but `p3-2.jpg` (`1600×1067`, `238 KB`) is visually **identical** to `north-industrial.jpg` (both from legacy `IMG_0084.jpeg`). Replace `p3-2.jpg` with `p3-1.jpg` in Stage 02/content cleanup (keeps gallery count = 3, preserving `scripts/qa.cjs` assertion `/2 من 3/`). |
| **بالم هيلز** (`palm-hills`, Al-Qassim) | `/images/projects/palm-hills.jpg` (`1600×1165`, `313 KB`, cropped CAD plot grid on white) | **2 clean visuals + 2 brochure/composite sheets:**<br>1. `/images/projects/palm-hills-aerial.jpg` (`791×365`, `128 KB`, prep commit `24fec27` — clean aerial satellite masterplan crop from `p4-2.jpg`, **currently unused**; note low native width `791px` / 2.17:1 aspect)<br>2. `/images/projects/palm-hills.jpg` (`1600×1165` CAD plot plan cropped from `p4-1.jpg`)<br>3. `/images/rawasi/projects/p4-1.jpg` (`1600×1131`, full brochure CAD sheet with legend & stats)<br>4. `/images/rawasi/projects/p4-2.jpg` (`1600×1135`, 3-panel promotional flyer with eagle wing & phone numbers `0533192233`/`0533182233`)<br>5. `/images/rawasi/projects/p4-3.jpg` (`1600×900`, PNG bytes with `.jpg` ext; 50/50 split: real site signboard photo on left, large logo on right) | `/images/rawasi/projects/p4-0.jpg` (`1600×1368`; `بالم هيلز` diamond mark) | `palm-hills.jpg` is a clean zoom crop of `p4-1.jpg`; `palm-hills-aerial.jpg` is a clean crop of `p4-2.jpg`. Current `gallery` includes `p4-2.jpg` (eagle brochure with old numbers) and `p4-3.jpg` (half-logo composite). For hero/gallery cards, `palm-hills-aerial.jpg` reads much better photographically than white-ground CAD `palm-hills.jpg`, though its `791×365` resolution requires careful framing so it does not appear soft on wide desktop displays. |
| **أبيان نورث** (`abyan-north`, Jeddah) | `/images/projects/abyan-north.jpg` (`1600×900`, `179 KB`, twilight villa architectural render) | 1 image: `/images/projects/abyan-north.jpg`. *(Note: `tour/facade.webp` & `tour/evening.webp` are lighting variants of the same villa elevation used by legacy `RtHero`.)* | None in repo | Single-image project; keep preserved with external `https://abyannorth.com` link intact. |

---

## 5. Articles & Media Audit (`src/lib/articles.ts`)

All 8 articles (`ARTICLES`, newest first) were inspected alongside `public/images/rawasi/articles/*` and the legacy `rawasi source` folder:

| Slug | Date | Current Image | Visual / Asset Audit | Copy & Data Issues Flagged |
| --- | --- | --- | --- | --- |
| `article-8` | 2024-12-01 | `/images/rawasi/articles/a8.jpg` (`1280×960`) | **Real Rawasi photo:** dusk drone shot of skyscraper LED facade running Ajdal Jeddah campaign. Usable as-is. | **Duplicated monetary unit** in both `excerpt` and `body[0]`: `"200.000.000 مليون ريال"` (writes both `200,000,000` and `مليون` — should be fixed to `"200 مليون ريال"` or `"200,000,000 ريال"`). Contains raw Twitter hashtags/handles & Unicode bidi isolates (`\u2067`/`\u2066`), plus appended footer contact line in `body[1]`. |
| `article-9` | 2024-12-01 | `/images/interior.jpg` (**generic Unsplash stock**) | `public/images/rawasi/articles/a9.jpg` (`1080×1080`, identical SHA-256 `61097888BD89` to `rawasi/site/whatsapp-number.jpg`) exists and is Rawasi's **real** WhatsApp announcement graphic (`0112386090`, QR code, `@rawasi_ksa`, `"صرنا اقربلك !"`). **Caveat:** 1:1 square Canva-style poster with heavy text/QR code — if used in wide `object-cover` cards it will crop text/QR awkwardly; needs `object-contain` or square/dedicated framing if swapped in. | Typo `"لآن"` (missing alif: `"الآن"`) in `excerpt` and `body[0]`. Appended footer line in `body[1]`. |
| `article-10` | 2024-12-01 | `/images/architecture.jpg` (**generic Unsplash stock**) | `public/images/rawasi/articles/a10.jpg` (`1080×1080`, PNG bytes with `.jpg` ext, identical SHA-256 `32D4776A3194` to `rawasi/site/extra-number.png`) exists and is Rawasi's **real** announcement graphic: clean photo of a black office desk telephone + headset with Rawasi logo top-right and `"0592521609"` text at bottom. **Usable**, much cleaner than `a9.jpg`, though 1:1 aspect means wide `object-cover` crops would clip the bottom number unless framed/positioned carefully. | `body[1]` is bare mobile number `"0592521609"`; `body[2]` is appended footer contact line. |
| `article-5` | 2024-09-22 | `/images/residence.jpg` (**generic Unsplash Western house**) | No `a5.jpg` in `public/images/rawasi/articles/`. Legacy repo (`rawasi source/public/public/images/saudi national day 94/`) has two real portrait graphics: `موقع رواسي 3.png` (clean green calligraphy `"اليوم الوطني / دام عزّك يا وطن"` + Saudi flag + AlUla) and `موقع رواسي 1.png` (94th National Day `"نحلم ونحقق"` + leadership portraits). | Very short body (`"دام عزك يا وطن"`) + appended footer contact line in `body[1]`. |
| `article-4` | 2024-01-23 | `/images/rawasi/articles/a4.jpg` (`1242×502`) | **Real Rawasi event photo:** group photo of launch ceremony with Rawasi & Rafea logos behind. Wide 2.47:1 panoramic crop (`1242×502`). | Raw hashtags (`#رافع`, `#أرتال_رزيدنس`, `#رواسي`), bracket syntax `[...]`, typos (`"الإستاذ"`, `"اليحي"`, `"وحده"`), appended footer line in `body[4]`. |
| `article-1` | 2023-10-23 | `/images/rawasi/articles/a1.jpg` (`1600×1066`) | **Real Rawasi signing photo:** Rawasi × Samaco Motors × Alinma / North Industrial Complex signing table. Clean 3:2 photo. | **Social-comment junk line** in `body[2]`: `"التعليق الأول ل محمود عبدالفتاح 🎊"`. Appended footer line in `body[3]`. Very short fragment `excerpt` (`"وقعت #شركة_رواسي العقارية ممثلة"`). |
| `article-2` | 2023-10-23 | `/images/rawasi/articles/a2.jpg` (`1600×900`) | **Real Rawasi infographic:** 16:9 infographic for NHC / Rawasi / Khuzam MoU (5 projects, >4.5M m², signing photo inset). | **Social-comment junk line** in `body[1]`: `"جميل جداا"`. **Truncated excerpt** ending mid-word (`"#ا"`). Appended footer line in `body[2]`. |
| `article-3` | 2023-10-23 | `/images/rawasi/articles/a3.jpg` (`1200×675`) | **Real Rawasi event photo:** Cityscape Global signing table with Rafea Development & Ajdal Jeddah branding. Clean 16:9 photo. | Body is only 1 generic comment-like sentence (`"خطوة جيدة في مجال المزادات العقارية في المملكة."`) + appended footer line in `body[1]`. |

**Cross-cutting article bug:** Every single article (`article-8` through `article-3`) ends with a scraped site-footer paragraph: `"الهاتف: 11 238 60 90 البريد الإلكتروني: info@rawasi-sa.com الرياض, المملكة العربية السعودية"`. Strip this appended footer line and both visitor comment lines (`article-1`, `article-2`) during content cleanup.

---

## 6. Font & Typography Audit

### Bundled Files (`public/fonts/`)
- `plex-arabic-light.woff2` (300, 75 KB), `plex-arabic-regular.woff2` (400, 68 KB), `plex-arabic-semibold.woff2` (600, 72 KB), `plex-arabic-bold.woff2` (700, 74 KB) + `OFL.txt`
- `Kufam.ttf` (variable `400 900`, 424 KB) + `Kufam-OFL.txt`
- `README.txt` (documents IBM Plex Sans Arabic; notes Thmanyah fonts are excluded due to web license restrictions)

### Wiring & Contradiction
1. `src/app/layout.tsx` declares `IBM Plex Sans Arabic` via `next/font/local` (`variable: "--font-arabic"`, `preload: false`) and attaches `plex.variable` to `<body>`. `AGENTS.md` (line 32) states: *"IBM Plex Sans Arabic is the only typeface. Load weights, never synthesize them."*
2. `src/app/experience.css` (lines 2261–2399) and `design/system.md` section 10 override `.rt` typography to:
   - `@font-face RawasiTitle`: `local("KORubbamaExpanded-BlackExpanded")`, `local("KO Rubbama Expanded Black Expanded")` (`900`)
   - `@font-face RawasiSans`: `local("KOSans-Medium")`, `local("KO Sans Medium")` (`500`)
   - `@font-face Kufam`: `url("/fonts/Kufam.ttf") format("truetype")` (`400 900`)
   - `--brand-type: RawasiTitle, Kufam, sans-serif` and `--copy: RawasiSans, Kufam, sans-serif`
3. Only the hero H1 (`"ثبات الجذور / واتساع الرؤية"`) renders KO Rubbama-shaped lettering everywhere via SVG masks (`/images/tour/roots.svg` and `/images/tour/vision.svg`, `experience.css:3399–3424`).

### Actual Rendered `document.fonts` on `/ar` (Playwright Chrome, 1440 & 390)
- `Kufam` (`400 900`): **`loaded`** — only typeface actually rendered across `/ar`!
- `RawasiTitle` (`900`): **`error`** (not installed on host/visitor OS)
- `RawasiSans` (`500`): **`error`** (not installed on host/visitor OS)
- `plex` (`300`, `400`, `600`, `700`) & `plex Fallback`: **`unloaded`** (zero elements inside `.rt` resolve to `var(--font-arabic)`!)

**Action for Stage 02+:** Decide and align typography with `AGENTS.md` / `design/system.md` (either switch `.rt` reading/UI copy cleanly onto bundled `IBM Plex Sans Arabic` (`var(--font-arabic)`) — loading weights 300/400/600/700 without `local()` errors — and update `design/system.md` section 10 accordingly, or explicitly retain `Kufam` for display while using IBM Plex Sans Arabic for UI/body so `document.fonts` never errors on missing local KO fonts).

---

## 7. Additional Verified Findings (Legacy Source & Codebase)

Flagged for Stages 02–08 (no UI edits made in Stage 01):

1. **Truncated project copy (`src/lib/projects.ts:54`):** `north-industrial` section 5 ends abruptly mid-word: `"...سواء كان الأمر عن صيانة دورية أو إصلاحات أو خدمات متخصصة، فإن ه"`. Needs clean completion or editorial trim without inventing facts.
2. **Unverified template counters (`src/lib/data/rawasi.ts:55–60`):** `STATS` (`232 عميل`, `521 مشروع`, `1463 ساعة دعم`, `15 موظف`) were copied verbatim from unmodified **BootstrapMade UpConstruction** placeholder counters in `rawasi source/resources/views/front/about.blade.php:62–93` (alongside a Costa Rica 4K stock YouTube link). Do **not** feature `STATS` on the homepage or claim them as verified Rawasi metrics.
3. **Partner names (`src/lib/data/rawasi.ts:132–138`):** Currently placeholder labels `"شريك 1"`..`"شريك 5"` and generic alt text in `/ar/partners`. Visually verified on `public/images/rawasi/partners/1.png`–`5.png`:
   - `1.png`: شركة مجموعة العمرو للاستشارات الهندسية (Al-Amr Group Company for Engineering Consultancy)
   - `2.png`: شركة سعد سعيد الصاعدي وأولاده للمقاولات والصيانة (Saad S. Al-Saedi & Sons)
   - `3.png`: awaj Branding builders
   - `4.png`: بلوم إنفست (BLOMINVEST)
   - `5.png`: الإنماء للاستثمار (alinma investment)
4. **Verified Palm Hills public facts on official project graphics (`p4-1.jpg` & `p4-3.jpg`):** Approved plan `ق/ب/6721` in حي النقيب (Al-Naqib), northeast Buraidah; `188` plots (`400–1375 m²`); total area `282,531.96 m²`; owner `صندوق بالم هيلز العقاري` managed by `شركة بلوم إنفست`.
5. **Legacy assets not copied into Next.js repo (FYI only):** Official brochure PDFs (`AJDAL A4 PRINT (1).pdf`, `Profile Without.pdf`, `بروشور مخطط القصيم (1) (1).pdf`), National Day 94 graphics (`موقع رواسي 1.png`, `موقع رواسي 3.png`), and `intro.mp4` (`51.7 MB`).
6. **Pre-existing raw color violations outside `:root`:**
   - `src/app/experience.css`: **0** raw color declarations (already token-clean!).
   - `src/app/globals.css` (after line 91): **63** legacy matches (`white`, `#0f2c59...`, `rgba(...)` from older unused/shared rules).
   - `src/app/(site)/retal.css`: **20** raw hex/`rgba()` values (mostly plot-map & city-map shadows/fills).
   - `src/components/masterplan.tsx`: **14** hardcoded SVG fills/strokes; `src/app/layout.tsx:76` has viewport `themeColor: "#0f2c59"`.
   - **Rule for Stages 02–08:** Every new/edited CSS rule and component MUST use semantic `--color-*` tokens from `:root` in `src/app/globals.css` only (0 new raw color values).
7. **Lint noise:** `npm run lint` (`eslint .`) exits `0` with `0` errors and `1,150` warnings: `1,149` from vendored `public/maplibre/maplibre-gl-worker.mjs` (because `public/**` is not in `eslint.config.mjs` `globalIgnores`) and `1` unused catch variable in tracked root script `live.mjs:19:86`. `npx eslint src` passes with **0 errors and 0 warnings**.
8. **Scroll-reveal CSS in full-page screenshots (`experience.css:1063–1085`):** `@supports (animation-timeline: view())` starts `.cut`, `.showcase-frame`, and `.media-image` at `opacity: 0.25` when off-screen at `scrollY = 0` under normal motion (which makes un-scrolled full-page captures appear pale). Use `reducedMotion: "reduce"` or scroll-through capture when taking full-page QA screenshots.
9. **Legacy/unused files present:** `src/lib/project-detail.ts` (mock stats/models using `ph1..ph12.jpg`) is unused by `/ar/projects/[slug]` (check whether `/[city]/[slug]` still imports it before cleaning anything).

---

## 8. Baseline Commands & Local Preview

Run from `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi` (Windows PowerShell 5.1 — use `;`, never `&&`):

```powershell
# Sync dependencies (if node_modules is stale)
npm ci

# Static checks & production build
npm run typecheck
npm run lint
npx eslint src
npm run build

# Local preview (production build)
npm run start -- --port 3101
# Open http://127.0.0.1:3101/ar

# Full automated QA suite (against running production server)
$env:QA_BASE_URL = 'http://127.0.0.1:3101'
npm run qa
```

---

## 9. Checkpoint 01 Summary

**Status:** Passed (baseline audited & documented; no redesign edits made).

### Checks Run & Exact Outcomes
| Check | Command | Outcome |
| --- | --- | --- |
| Dependency sync | `Remove-Item -Recurse -Force .next; npm ci --no-audit --no-fund --prefer-offline` | **EXIT 0** (`385` packages installed; synced `next@16.5.3`, `three`, `maplibre-gl`) |
| Production build | `npm run build` | **EXIT 0** (Next.js `16.5.3` Turbopack compiled in `4.0s`, TS `5.3s`, `34/34` static pages generated) |
| TypeScript | `npm run typecheck` | **EXIT 0** (`0` errors) |
| ESLint (full repo) | `npm run lint` | **EXIT 0** (`0` errors, `1150` warnings — `1149` vendored `public/maplibre/maplibre-gl-worker.mjs`, `1` `live.mjs`) |
| ESLint (`src/` only) | `npx eslint src` | **EXIT 0** (`0` errors, `0` warnings) |
| Playwright Chrome baseline | `http://127.0.0.1:3101` (`channel: "chrome"`) | **EXIT 0**; server terminated cleanly (`0` listeners remaining on port `3101`) |

### Route HTTP Statuses Verified (`127.0.0.1:3101`)
- Required routes: `/ar` (`200`), `/ar/projects` (`200`), `/ar/services` (`200`), `/ar/media` (`200`), `/ar/contact` (`200`)
- Additional verified routes: `/ar/about` (`200`), `/ar/partners` (`200`), `/ar/projects/ajdal` (`200`), `/ar/projects/north-industrial` (`200`), `/ar/projects/palm-hills` (`200`), `/ar/projects/abyan-north` (`200`)

### Rendered `/ar` Audit (1440×900 & 390×844)
- `dir="rtl"`, `lang="ar"`, `h1Count=1` at both viewports
- Horizontal overflow: **`0px`** at `1440×900` (`scrollWidth=1440`, `scrollHeight=7155`) and **`0px`** at `390×844` (`scrollWidth=390`, `scrollHeight=7929`)
- Images: `27` total, **`0` broken images** (`naturalWidth > 0` for all)
- Runtime errors: **`0` console errors**, **`0` console warnings**, **`0` hydration warnings**, **`0` pageerrors**, **`0` failed requests**
- Loaded fonts: `Kufam` (`loaded`); `RawasiTitle` (`error`); `RawasiSans` (`error`); `plex` 300/400/600/700 (`unloaded`)

### Baseline Artifacts Saved (`.qa/stage-01/`)
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-01\desktop-1440-above-fold.png`
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-01\desktop-1440-full.png`
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-01\mobile-390-above-fold.png`
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-01\mobile-390-full.png`
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-01\baseline-report.json`

---

## 10. Checkpoint 02 Summary — Design System, Data Hygiene, & Navigation

**Status:** Passed (zero font errors, harmonized radius/motion tokens, legible `mast.over` scrim & `mast.raised` transition, safe verified data hygiene; `RtHero` preserved for Stage 03).

### Changes Applied
- **Typography (`src/app/experience.css`, `design/system.md`):** Removed the two failing `local("KO...")` `@font-face` rules (`RawasiTitle`, `RawasiSans`) and pointed `--brand-type` and `--copy` directly at bundled `Kufam` (`url("/fonts/Kufam.ttf")`, variable `400 900`), preserving the exact approved visual look and `roots.svg`/`vision.svg` hero slogan masks with **0** `status: "error"` fonts in `document.fonts`. Updated `design/system.md` section 10 accordingly.
- **Design Tokens & Visual Polish (`src/app/globals.css`, `design/system.md`, `src/app/experience.css`):** Added harmonized border-radius tokens to `:root` (`--radius-none: 0px`, `--radius-photo: 4px`, `--radius-btn: 4px`, `--radius-input: 6px`, `--radius-card: 8px`, `--radius-pill: 999px`) and documented them in `design/system.md` section 4. Applied them across `.rt` controls, dropdowns, buttons, inputs, project photos, and media cards; capped image hover scale at `1.04`, harmonized `@media (hover: hover)` diagonal arrow shifts to `translate(-4px, -4px)`, and lightened `.quick` dropdown shadow. Zero raw color values added outside `:root`.
- **Header & Navigation (`src/components/retal/header.tsx`, `src/app/experience.css`):** Added a `pointer-events: none` top-edge dark gradient scrim (`::before`, `--color-bg-scrim` → `transparent`) to `.mast.over` that fades cleanly (`opacity: 0`) when `.mast.raised` transitions to solid navy (`--color-bg-inverse`), ensuring legibility over bright or dark photography with zero layout shift. Added explicit `type="button"` to non-submit header controls; verified Escape closes projects dropdown & restores focus to `قائمة المشاريع`, direct dropdown links navigate cleanly, and mobile `<dialog>` drawer locks/unlocks scroll properly.
- **Safe Data Hygiene (`src/lib/projects.ts`, `src/lib/articles.ts`):**
  - Replaced duplicate `p3-2.jpg` in `north-industrial.gallery` with unused exterior photo `/images/rawasi/projects/p3-1.jpg` (count remains 3) and trimmed the broken mid-word ending (`"...أو خدمات متخصصة، فإن ه"` → `"...أو خدمات متخصصة."`). Preserved all 4 projects including `أبيان نورث`.
  - Cleaned `ARTICLES`: fixed `article-8` duplicated monetary unit (`"200.000.000 مليون ريال"` → `"200 مليون ريال"`), stripped raw Unicode bidi control isolates (`article-8`, `article-2`), fixed `article-9` typo (`"لآن"` → `"الآن"`), completed `article-2` truncated excerpt (`"#ا"` → full verified sentence), removed visitor comment lines (`article-1`, `article-2`), and stripped the repeated scraped site footer line from all 8 articles.

### Checks Run & Exact Outcomes
| Check | Command | Outcome |
| --- | --- | --- |
| TypeScript | `npm run typecheck` | **EXIT 0** (`0` errors) |
| ESLint (`src/` only) | `npx eslint src` | **EXIT 0** (`0` errors, `0` warnings) |
| ESLint (full repo) | `npm run lint` | **EXIT 0** (`0` errors, `1150` pre-existing warnings in vendored MapLibre worker & `live.mjs`) |
| Production build | `npm run build` | **EXIT 0** (Next.js `16.5.3` Turbopack compiled in `3.0s`, TS `3.3s`, `34/34` static pages generated) |
| Playwright Chrome audit | `http://127.0.0.1:3102` (`channel: "chrome"`) | **EXIT 0** across `/ar`, `/ar/projects`, `/ar/projects/ajdal` at `1440×900`, `1024×768`, `390×844` + `/ar/projects/north-industrial`, `/ar/media/article-8`; `0` console/page/hydration errors, `0` broken images, `0px` horizontal overflow, `Kufam` loaded with `0` errored fonts; server terminated cleanly (`0` listeners on port `3102`) |

### Stage 02 Artifacts Saved (`.qa/stage-02/`)
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-02\ar-1440-top.png`
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-02\ar-1440-scrolled.png`
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-02\ar-1440-dropdown.png`
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-02\ar-1024-top.png`
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-02\ar-390-top.png`
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-02\ar-390-menu.png`
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-02\projects-1440.png`
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-02\ajdal-1440.png`
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-02\stage-02-report.json`

---

## 11. Checkpoint 03 Summary — Unified Hero to Projects Reveal (Plan A + Hidden `?reveal=b` Plan B)

**Status:** Passed (company-wide aerial hero transitioning seamlessly into the 4-project gallery on one GSAP ScrollTrigger pin; zero raw color values outside `:root`; Stage 04 & 05 DOM/timeline slots reserved).

### Changes Applied
- **Dependency:** Installed `gsap` (`^3.15.1`) in `package.json` / `package-lock.json`; `ScrollTrigger` is registered strictly inside client `useEffect` with `gsap.matchMedia()` + `gsap.context()` full cleanup on unmount (zero Lenis, zero global wheel interception).
- **Unified Stage (`src/components/home-portfolio-stage.tsx`, `src/app/ar/page.tsx`, `src/app/experience.css`):**
  - Replaced `<RtHero />` and the separate homepage `<section id="portfolio">` + `<Showcase />` in `src/app/ar/page.tsx` with `<HomePortfolioStage projects={projects} cities={cities} />` (keeping server-side `getProjects()` / `getCities()` and preserving legacy files untouched for now).
  - Removed all door leaves, villa interior, pencil sketch, storyboard controls, residential-only copy, and Abyan North attribution from the homepage opening.
  - **Opening State (0% scroll):** Full-viewport (`100svh`, `0px` radius) `/images/rawasi-hero-aerial.jpg` (`priority`, `sizes="100vw"`) with semantic dark scrim (`--color-bg-scrim` / `--color-bg-scrim-strong`), centered company stack (`رواسي العقارية — منذ 2007`, single accessible `<h1>` using `roots.svg` / `vision.svg` masks over selectable Arabic text, 1-line company subtitle, crisp `--color-bg-surface` CTA `استكشف مشاريعنا ↖`, and `#portfolio` scroll cue).
  - **Plan A (Default — Codrops Demo 4 principle):** Pinned ScrollTrigger (`end: "+=260%"`, `scrub: 0.55`). During Phase 1 (`0.00 -> 0.42`), the hero aerial photo contracts symmetrically via `clip-path: inset(0% 40% 0% 40%)` into a 20% central vertical strip over the illuminated boulevard (`0.04 -> 0.22`) while the 4 real project panels (`<Link href="/ar/projects/{slug}">`) glide in edge-locked from both sides (`xPercent: ±200 -> ±40`, zero blank gap). Between `0.26 -> 0.40`, the temporary center strip closes cleanly to `inset(0% 50% 0% 50%)` + `autoAlpha: 0` while the 4 real projects settle edge-to-edge (`xPercent: 0`, 25% each) and the floating header bar (`.hps-gallery-bar`, `inset-block-start: calc(76px + 20px)`, `--color-bg-scrim-strong` + blur) reveals with `مشاريعنا`, `على الخريطة` (`#world`), and `كل المشاريع ↖` (`/ar/projects`). Reverses 100% seamlessly on scroll back to top. Uses `/images/projects/palm-hills-aerial.jpg` for the Palm Hills vertical panel so all 4 cards read photographically.
  - **Hidden Plan B (`?reveal=b`):** Read client-side inside `useEffect` (zero SSR hydration mismatch, zero public toggle UI). Swaps only Phase 1 to vertical center-line clip contraction (`inset(0% 0% 0% 0%) -> inset(50% 0% 50% 0%)`) into the exact same settled 4-project gallery at `t=0.42`.
  - **Reduced Motion, No-JS & Mobile (`<= 768px`):** SSR renders `data-hps-mode="flow"` with the hero image, `<h1>`, and all 4 project `<Link>` anchors before JS executes. Under `prefers-reduced-motion: reduce`, renders static hero + 4-column gallery with no pinning. On `<= 768px`, renders `82svh` hero + native horizontal scroll-snap rail (`82vw` cards with next-card peek, `0px` page overflow).
  - **Stage 04 / 05 Handoff Contract:** Phase 2 (`0.42 -> 1.00`, labels `"phase2-start"` to `"phase2-end"`) is cleanly reserved on the single ScrollTrigger timeline. 3-layer DOM structure preserved: `.hps-track` (Stage 04 horizontal travel) -> `.hps-item` (Stage 04 arc curve/rotation) -> `.hps-card` (Stage 05 elastic expansion `<Link>`).

### Checks Run & Exact Outcomes
| Check | Command | Outcome |
| --- | --- | --- |
| TypeScript | `npm run typecheck` | **EXIT 0** (`0` errors) |
| ESLint (`src/` only) | `npx eslint src` | **EXIT 0** (`0` errors, `0` warnings) |
| ESLint (full repo) | `npm run lint` | **EXIT 0** (`0` errors, `1150` pre-existing warnings in vendored MapLibre worker & `live.mjs`) |
| Production build | `npm run build` | **EXIT 0** (Next.js `16.5.3` Turbopack compiled in `3.0s`, TS `3.6s`, `34/34` static pages generated) |
| Playwright Chrome QA | `http://127.0.0.1:3103` (`channel: "chrome"`) | **EXIT 0** across Plan A (start/mid/settled/reverse + `#world` below pin), Plan B (`?reveal=b`), `prefers-reduced-motion: reduce`, and `390×844` mobile; `0` console/page/hydration errors, `0` broken images, `0px` horizontal overflow, `h1Count=1`, all 4 project routes `200`, `gapAfterPin=0px`; server terminated cleanly |

### Stage 03 Artifacts Saved (`.qa/stage-03/`)
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-03\plan-a-00-start.png`
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-03\plan-a-mid-reveal.png`
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-03\plan-a-settled.png`
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-03\plan-a-reverse.png`
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-03\plan-b-mid-reveal.png`
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-03\plan-b-settled.png`
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-03\reduced-motion-1440.png`
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-03\mobile-390-hero.png`
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-03\mobile-390-gallery.png`
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-03\stage-03-report.json`

---

## 12. Checkpoint 04 Summary — Curved Gallery Horizontal Scroll (Phase 2 of `HomePortfolioStage`)

**Status:** Passed (shallow concave smile arc + RTL lateral travel synced to the single Stage 03 ScrollTrigger pin; zero React re-renders per frame; zero raw color values outside `:root`; Stage 05 `.hps-card` hook untouched).

### Changes Applied
- **Single-Pin Phase 2 Timeline (`src/components/home-portfolio-stage.tsx`):**
  - Extended the existing `.hps-stage` ScrollTrigger timeline across `"phase2-start"` (`0.42`) → `"phase2-end"` (`1.00`) via a scrubbed `phase2Proxy` tween so Phase 2 stays 100% locked to `scrub: 0.55` with zero seam at the `t = 0.42` flat handoff (for both Plan A default and hidden `?reveal=b` Plan B).
  - Kept the 3-layer DOM strictly separate: `.hps-track` (`x` horizontal travel), `.hps-item` (`x` spacing pull, `y` concave lift, `rotation` inward tilt, `scale` framing + center focus), and `.hps-card` (`<Link>` untouched for Stage 05 elastic expansion).
  - **Concave Arc & RTL Travel Math:**
    - Measures resting untransformed card centers via `el.offsetLeft + el.offsetWidth / 2` (recomputed on `ResizeObserver` via rAF + `ScrollTrigger.refresh()`).
    - `curveBlend = smoothstep(0, 0.16, p2)` eases seamlessly from the flat 4-column handoff (`p2 = 0`) into the framed concave arc (`baseScale = clamp((vh - 204) / vh, 0.70, 0.775)`, `transformOrigin: "50% 94%"`, `arcLift = min(38, vh * 0.04)`).
    - Early intro (`p2: 0 -> 0.14`) settles project `01` (`أجدال جدة`) into the `0.58vw` focal zone; main travel (`p2: 0.14 -> 0.98`) translates `.hps-track` monotonically rightward (`+x`, `-358px -> +346px` at 1440px), sweeping `01 -> 02 -> 03 -> 04` (`أبيان نورث` at `0.42vw`) through viewport center and reversing 100% accurately on upward scroll.
    - Per-card concave arc: `d = clamp((visualCenterX - vw/2) / (vw * 0.52), -1.6, 1.6)`, `y = -min(|d|, 1.15)^1.65 * arcLift * curveBlend`, `rot = d * -4.2 * curveBlend`, `scale = frameScale * (1 - min(|d|, 1.35) * 0.055 * curveBlend)`.
    - Dynamic scaling for any project count: `0` projects stays in static flow mode; `1` project skips Phase 2 (`end: "+=115%"`); `>= 2` projects bounds pin distance dynamically (`+=260%` to `+=320%`, `298%` for 4 projects) with `--hps-item-basis` set to `100 / min(count, 4)%`.
- **Progress Indicator & Curved Framing (`src/components/home-portfolio-stage.tsx`, `src/app/experience.css`):**
  - Added tabular `01 / 04` counter + RTL hairline progress bar (`transform: scaleX(p2)` from `100% 50%`) inside `.hps-gallery-bar`, updated directly via DOM refs (zero React re-renders).
  - Added `[data-hps-curved="true"]` framing (`--radius-photo`, `--color-border-on-dark`, and `--color-glass-edge` on `[data-active="true"]`) using semantic tokens only. Mobile `<= 768px` native horizontal snap rail and `prefers-reduced-motion: reduce` flat layout remain untouched.

### Checks Run & Exact Outcomes
| Check | Command | Outcome |
| --- | --- | --- |
| TypeScript | `npm run typecheck` | **EXIT 0** (`0` errors) |
| ESLint (`src/` only) | `npx eslint src` | **EXIT 0** (`0` errors, `0` warnings) |
| ESLint (full repo) | `npm run lint` | **EXIT 0** (`0` errors, `1150` pre-existing warnings in vendored MapLibre worker & `live.mjs`) |
| Production build | `npm run build` | **EXIT 0** (Next.js `16.5.3` Turbopack compiled in `2.8s`, TS `3.4s`, `34/34` static pages generated) |
| Playwright Chrome QA | `http://127.0.0.1:3104` (`channel: "chrome"`) | **EXIT 0** across Plan A (`t=0.42/0.50/0.72/0.98/reverse/release`), Plan B (`?reveal=b` at `t=0.72`), resize invariance (`1440 -> 1024 -> 1440`), `prefers-reduced-motion: reduce`, and `390×844` mobile; `0` console/page/hydration errors, `0` broken images, `0px` horizontal overflow (`1440/1024/390`), `barOverlaps=false` and `titleClips=false` across all curved states, `0` listeners left on port `3104` |

### Stage 04 Artifacts Saved (`.qa/stage-04/`)
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-04\curve-01-handoff-flat.png`
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-04\curve-02-arc-start.png`
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-04\curve-03-arc-mid.png`
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-04\curve-04-arc-end.png`
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-04\curve-05-reverse-handoff.png`
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-04\curve-06-after-release.png`
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-04\plan-b-arc-mid.png`
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-04\mobile-390-rail.png`
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-04\stage-04-report.json`

---

## 13. Checkpoint 05 Summary — Elastic Card Interaction & Project-to-Atlas City Sync

**Status:** Passed (Elastic Gallery card expansion & neighbor compression on `.hps-card` inside fixed-box `.hps-item`; zero `ResizeObserver` / pin-spacer jumps; scroll-pointer guard; strict provenance alternate-image crossfade; rich Arabic detail overlay; `rawasi:project-focus` city sync; zero raw color values outside `:root`).

### Changes Applied
- **Project Focus Event Contract (`src/lib/project-events.ts`):**
  - Exported `RAWASI_PROJECT_FOCUS_EVENT = "rawasi:project-focus"`, `RawasiProjectFocusDetail` (`{ citySlug, projectSlug }`), and `dispatchProjectFocus()`. Dispatched whenever a project card is hovered (past the scroll-pointer guard), keyboard-focused, clicked, or snapped active on mobile; also writes `data-last-city` on `.hps`. Stage 06 will wire `ProjectAtlas` to listen for this event.
- **Elastic Expansion & Neighbor Compression (`src/components/home-portfolio-stage.tsx`, `src/app/experience.css`):**
  - Applied on the existing Stage 03/04 curved gallery cards (`.hps-card` inside fixed-layout `.hps-item`), with **zero** mutation of `.hps-item` layout width (`offsetWidth` stays `360px` at 1440px, keeping `ScrollTrigger` pin-spacer height invariant at `3582px` with `0px` delta).
  - Middle cards expand symmetrically (`width: 140%`, `left: 50%`) while immediate RTL right (`k-1`: `width: 80%`, `left: 60%`) and left (`k+1`: `width: 80%`, `left: 40%`) neighbors compress smoothly. Edge cards expand strictly inward (`01`: `width: 136%`, `left: 32%`; `04`: `width: 136%`, `left: 68%`) so neither clips past the viewport edge.
  - Non-expanded cards recede subtly (`opacity: 0.72` on `.hps-card-media`), while the expanded card elevates (`z-index: 6`) with `--color-glass-edge` border and `--color-shadow` depth.
  - **Scroll-Pointer Guard:** Tracks intentional `pointermove` (`>= 4px`) vs `window` `scroll` and ScrollTrigger `onUpdate` progress deltas (`> 0.0015`), and ignores pointer hovers while `galleryBar.inert === true`, eliminating flicker when cards scroll under an idle cursor.
- **Verified Alternate-Image Crossfade & Rich Arabic Overlay (`src/components/home-portfolio-stage.tsx`, `src/app/experience.css`):**
  - `north-industrial`: `/images/projects/north-industrial.jpg` → `/images/rawasi/projects/p3-1.jpg` (main complex entrance + fountains + signage).
  - `palm-hills`: `/images/projects/palm-hills-aerial.jpg` → `/images/projects/palm-hills.jpg` (CAD plot grid under deepened `--color-bg-scrim-strong` active scrim).
  - `ajdal` & `abyan-north`: single verified architectural render each → subtle `scale(1.06)` reframe (zero cross-project substitution or logos).
  - Each card remains a single `<Link href="/ar/projects/{slug}">` (no nested anchors/buttons). On expand/focus, reveals category pill + city, bold title, concise 2-line verified `project.desc`, and `استكشف المشروع ↖`.
  - Mobile (`<= 768px`) keeps native `scroll-snap-type: x mandatory` untouched and uses an `IntersectionObserver` (`threshold: [0.55, 0.75]`) to reveal the active snapped card's summary & emit `rawasi:project-focus`. `prefers-reduced-motion: reduce` reveals the concise summary immediately without animation or expansion jumps.

### Checks Run & Exact Outcomes
| Check | Command | Outcome |
| --- | --- | --- |
| TypeScript | `npm run typecheck` | **EXIT 0** (`0` errors) |
| ESLint (`src/` only) | `npx eslint src` | **EXIT 0** (`0` errors, `0` warnings) |
| Production build | `npm run build` | **EXIT 0** (Next.js `16.5.3` Turbopack compiled in `941ms`, TS `2.1s`, `34/34` static pages generated) |
| Playwright Chrome QA | `http://127.0.0.1:3105` (`channel: "chrome"`) | **EXIT 0** across rest (`t=0.65`), all 4 hover states (`01..04`), keyboard Tab focus (`--color-focus-on-dark` visible ring), direct card click navigation (`/ar/projects/north-industrial` HTTP `200`), `prefers-reduced-motion: reduce`, `1024×768`, and `390×844` mobile; `pinSpacerInvariant=true` (`3582px` exact), `scrollPointerGuardBlocksIdleHover=true`, `clippedLeft=false` / `clippedRight=false` on all 4 cards, `rawasi:project-focus` verified for all 3 cities, `0` console/page/hydration errors, `0` broken images, `0px` horizontal overflow (`1440/1024/390`), `0` listeners left on port `3105` |

### Stage 05 Artifacts Saved (`.qa/stage-05/`)
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-05\elastic-rest-1440.png`
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-05\elastic-hover-01-ajdal.png`
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-05\elastic-hover-02-north-industrial.png`
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-05\elastic-hover-03-palm-hills.png`
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-05\elastic-hover-04-abyan.png`
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-05\elastic-focus-keyboard.png`
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-05\mobile-390-active.png`
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-05\stage-05-report.json`

---

## 14. Checkpoint 06 Summary — About Spread, Interactive `ProjectAtlas` Sync, & 4-Column Editorial Services

**Status:** Passed (calm Saudi architectural editorial rhythm across About -> `ProjectAtlas` (`#world`) -> 4-column Services; Stage 05 `rawasi:project-focus` city sync wired cleanly with manual-override protection; all 10 `SERVICES` grouped and linked to `/ar/services#s1`..`#s10`; zero raw color values outside `:root`).

### Changes Applied
- **About Editorial Spread (`src/app/ar/page.tsx`, `src/app/experience.css`):**
  - Upgraded `.story-slice` on `/ar` into a text-first RTL architectural spread (`عن رواسي` eyebrow with thin teal rule, headline `بدأنا من الرياض، ونطوّر لمستقبل المملكة`, quiet hairline-framed founding-year strip `2007` + `عام التأسيس · الرياض` with tabular numerals, factual `INTRO` copy from `src/lib/data/rawasi.ts` capped at `58ch`, and `تعرّف على رواسي ↖` linking to `/ar/about`).
  - Paired on the left with `/images/hero.webp` framed at `4 / 3` with `--radius-photo` (`4px`) and hairline `--color-border` (zero heavy shadow, zero fabricated `STATS` counters). Stacks cleanly at `<= 768px`.
- **Interactive `ProjectAtlas` Sync (`src/components/project-atlas.tsx`):**
  - Preserved `ProjectAtlas`, `#world`, Three.js `OrbitalView`, Saudi province SVG, MapLibre `CityMap`, coordinates, city choices, project markers, and `.atlas-list` links 100% intact.
  - Subscribed to `RAWASI_PROJECT_FOCUS_EVENT` (`rawasi:project-focus`) from `@/lib/project-events` and synced initial `data-last-city` from `.hps` on mount via `requestAnimationFrame` (React 19 `react-hooks/set-state-in-effect` clean). Updates active city automatically until the user manually selects a city (`.city-choices`) or opens the street map modal (`mode === "city"`).
- **4-Column Editorial Services (`src/components/home-services.tsx`, `src/app/ar/page.tsx`, `src/app/experience.css`):**
  - Replaced the 5-item `.service-preview` on `/ar` with `<HomeServices services={SERVICES} />` on `--color-bg-page` cream surface (`خدماتنا` / `كيف نخدم مشروعك؟` / `جميع الخدمات ↖`).
  - Displays all 10 `SERVICES` once each in the exact verified 4-column RTL grouping (`01` دراسة الفرصة والاستثمار: `s6, s1, s5`; `02` التطوير والتنفيذ: `s2, s9`; `03` التسويق والوساطة: `s3, s10`; `04` إدارة الأصول: `s4, s7, s8`), preserving `/ar/services#<slug>` hash links, subtle teal `@media (hover: hover)` + `translate(-4px, -4px)` arrow shift, and clean multi-line wrapping for `s8` (`إنشاء وإدارة المحافظ العقارية والأوقاف الخاصة`).
  - Responsive layout: 4 columns (`>= 1080px`), 2×2 grid (`700px–1079px`), and native accessible `<details>` disclosures (`<= 699px`) with group `01` open by default and `+`/`−` indicators (zero duplicate DOM headings).

### Checks Run & Exact Outcomes
| Check | Command | Outcome |
| --- | --- | --- |
| TypeScript | `npm run typecheck` | **EXIT 0** (`0` errors) |
| ESLint (`src/` only) | `npx eslint src` | **EXIT 0** (`0` errors, `0` warnings) |
| Production build | `npm run build` | **EXIT 0** (Next.js `16.5.3` Turbopack compiled in `1084ms`, TS `2.8s`, `34/34` static pages generated) |
| Playwright Chrome QA | `http://127.0.0.1:3106` (`channel: "chrome"`) | **EXIT 0** across `1440×900`, `1024×768`, and `390×844`; section order verified (`HomePortfolioStage -> About -> #world -> Services`), `rawasi:project-focus` synced `riyadh` -> `/ar/projects/north-industrial`, manual `.city-choices` override held, `.geopin.riyadh` opened `dialog.map-modal[open]`, all 10 `/ar/services#s1`..`#s10` links verified, `/ar/services#s8` navigated and expanded cleanly, mobile `<details>` group `01` open by default and group `04` toggled cleanly with `0px` overflow; `0` console/page/hydration errors, `0` broken images, `0px` horizontal overflow, `0` listeners left on port `3106` |

### Stage 06 Artifacts Saved (`.qa/stage-06/`)
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-06\about-1440.png`
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-06\atlas-1440.png`
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-06\services-1440.png`
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-06\services-1024.png`
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-06\about-390.png`
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-06\services-390.png`
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-06\stage-06-report.json`

---

## 15. Checkpoint 07 Summary — Connected Media Carousel (`أخبار رواسي`)

**Status:** Passed (Connected Carousel silhouette with organic white concave curved bridges & synchronized expansion replacing `.press-grid` on `/ar`; up to 5 newest verified `media` entries; zero pinned scroll, zero wheel capture, zero autoplay, zero vertical layout shift; zero raw color values outside `:root`).

### Changes Applied
- **Connected Media Carousel Component (`src/components/home-media-carousel.tsx`, `src/app/ar/page.tsx`, `src/app/experience.css`):**
  - Replaced `.highlights` / `.press-grid` on `/ar` with `<HomeMediaCarousel items={media.slice(0, 5)} />` on `--color-bg-subtle` surface (preserving `/ar/media` and `/ar/media/[slug]` completely intact).
  - Section header renders `المركز الإعلامي` eyebrow, `أخبار رواسي` heading, and separate archive link `المركز الإعلامي ↖` → `/ar/media`.
  - Cleanly strips raw social `#` hashtag markers / `@` handles and double trailing dots from home carousel preview excerpts via a pure display helper without mutating `src/lib/articles.ts`.
  - **Desktop (`>= 960px`):** Fixed-height (`416px` at `>= 1200px`, `384px` at `960–1199px`) flex track displaying all up to 5 items in RTL chronological order with progressively stepped heights (`100%` active → `78%` flanking → `60%` outer → `48%` / `42%`) and synchronized `flex-grow` / `height` transitions (`420ms var(--ease)`), guaranteeing zero vertical layout jump.
  - **Active Card:** Pure white `--color-bg-surface` card (`1px solid var(--color-border)`, `--radius-card` `8px`) with RTL 2-column split: right editorial column (`--color-accent-subtle`/`--color-accent-border` category pill, date, bold `<h3>`, 2-line clamped excerpt, explicit `اقرأ المزيد ↖` link) and left edge-to-edge article photograph (max `1.04` hover scale inside `@media (hover: hover)`).
  - **Organic Curved Concave Bridges:** Adjacent cards are fused by `aria-hidden="true"` / `pointer-events: none` SVG concave bridges (`--color-bg-surface` fill + `1px` `--color-border` non-scaling concave top/bottom strokes) whose heights transition in lockstep with adjacent cards, paired with a `6px` white frame on preview cards for a continuous white architectural silhouette.
  - **Controls & Interactions:** Below-carousel `48px` circular prev/next buttons (`الخبر السابق` / `الخبر التالي` with clean wrap), synchronized segmented progress indicator pills (active pill expands smoothly in `--color-accent`), tabular counter (`01 / 05`), keyboard `ArrowLeft`/`ArrowRight`/`Home`/`End` navigation on the carousel region, horizontal pointer/touch swipe (`>= 40px`, `touch-action: pan-y`) cleanly distinguished from clicks, and instant switches under `prefers-reduced-motion: reduce`.
  - **Mobile (`<= 959px`):** Stacked active white card (`16 / 10` top photo, RTL editorial body & `اقرأ المزيد ↖`) + compact 5-item thumbnail selector strip + circular prev/next controls + progress pills + horizontal swipe (`0px` horizontal overflow).

### Checks Run & Exact Outcomes
| Check | Command | Outcome |
| --- | --- | --- |
| TypeScript | `npm run typecheck` | **EXIT 0** (`0` errors) |
| ESLint (`src/` only) | `npx eslint src` | **EXIT 0** (`0` errors, `0` warnings) |
| Production build | `npm run build` | **EXIT 0** (Next.js `16.5.3` Turbopack compiled in `1025ms`, TS `2.6s`, `34/34` static pages generated) |
| Playwright Chrome QA | `http://127.0.0.1:3107` (`channel: "chrome"`) | **EXIT 0** across `1440×900`, `1024×768`, and `390×844`; verified 5 slots + 4 `pointer-events: none` bridges, side-preview click expansion (`01 / 05` → `02 / 05` → `03 / 05`) with `trackHeight=416px` invariant (`0px` jump), rapid prev/next wrap, keyboard `ArrowLeft`/`ArrowRight`, `اقرأ المزيد` → `/ar/media/article-8` (`200`) → Back to `/ar`, mobile thumbnail selector; `0` console/page/hydration errors, `0` broken images, `0px` horizontal overflow (`1440/1024/390`), `0` listeners left on port `3107` |

### Stage 07 Artifacts Saved (`.qa/stage-07/`)
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-07\media-1440-slide1.png`
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-07\media-1440-slide2.png`
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-07\media-1440-slide3.png`
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-07\media-1024.png`
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-07\media-390.png`
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-07\stage-07-report.json`

---

## 16. Checkpoint 08 Summary — Contact CTA (`#contact`) & Refined Footer (`RtFooter`)

**Status:** Passed (monumental warm-cream Contact CTA replacing `.outreach` on `/ar`; conservative accessibility/spacing/RTL polish on shared `RtFooter` verified across `/ar` and `/ar/about`; SSR-visible & reduced-motion-safe entrance reveal; zero raw color values outside `:root`).

### Changes Applied
- **Home Contact CTA (`src/components/home-contact-cta.tsx`, `src/app/ar/page.tsx`, `src/app/experience.css`):**
  - Replaced legacy `.outreach` on `/ar` with `<HomeContactCta />` (`id="contact"`) on full-width `--color-bg-page` cream separated from `.home-media` (`--color-bg-subtle`) by `border-block-start: 1px solid var(--color-border)` and generous desktop padding (`padding-block: clamp(88px, 10.5vw, 156px)`).
  - Centered editorial stack (`max-width: 1000px`): teal hairline rule (`36px × 1.5px`, `--color-accent`) beside `تواصل معنا`, bold fluid 2-line Arabic `<h2>` (`clamp(34px, 5.4vw, 88px)`, `line-height: 1.24`, `--color-text-primary`, emphasizing `الخطوة التالية` via `--color-accent` + weight `900` with zero synthetic italics), supporting copy (`max-width: 58ch`, `--color-text-secondary`), primary navy pill CTA (`<Link href="/ar/contact">` `ناقش مشروعك معنا ↖`, `--radius-pill`, `--color-action-bg` → `--color-action-bg-hover` + diagonal arrow shift inside `@media (hover: hover)`), and 3 understated direct channels below (`البريد الإلكتروني`: `mailto:info@rawasi-sa.com`, `الهاتف`: `tel:+966112386090` rendered as `011 238 6090` without country code, `واتساب`: `https://api.whatsapp.com/send?phone=966112386090` + `ArrowUpLeft`), all wrapped in `<bdi dir="ltr">` with `>= 44px` tap targets.
  - Light `IntersectionObserver` reveal arms only when the section starts below the fold (`data-reveal="armed"` → `"shown"`), guaranteeing SSR-visible fallback and immediate full visibility under `prefers-reduced-motion: reduce`.
- **Conservative `RtFooter` Polish (`src/components/retal/footer.tsx`, `src/app/experience.css`):**
  - Preserved deep navy (`--color-bg-inverse`) surface, all navigation, project, contact, social, legal (`/privacy`, `/terms`, `/credits`), and `أعلى الصفحة` (`#main`) links.
  - Added `<bdi dir="ltr">` to both phone and email, `aria-hidden="true"` to decorative icons, crisp column alignment and `--color-border-on-dark` dividers, `@media (hover: hover)` teal-on-dark + underline hover states (with upward arrow shift on `أعلى الصفحة`), `--color-focus-on-dark` keyboard focus rings, and `>= 44px` tap targets across desktop and `390px` mobile.

### Checks Run & Exact Outcomes
| Check | Command | Outcome |
| --- | --- | --- |
| TypeScript | `npm run typecheck` | **EXIT 0** (`0` errors) |
| ESLint (`src/` only) | `npx eslint src` | **EXIT 0** (`0` errors, `0` warnings) |
| Production build | `npm run build` | **EXIT 0** (Next.js `16.5.3` Turbopack compiled in `1098ms`, TS `2.7s`, `34/34` static pages generated) |
| Playwright Chrome QA | `http://127.0.0.1:3108` (`channel: "chrome"`) | **EXIT 0** across `/ar` (`1440×900`, `1024×768`, `390×844`, `prefers-reduced-motion: reduce`) and `/ar/about` (`1440×900`); verified `#contact` headline/accent (`fontStyle: "normal"`, `fontWeight: "900"`), pill CTA (`/ar/contact`), email/phone/WhatsApp hrefs, light CTA & dark footer focus rings, `>= 44px` mobile tap targets, `0` console/page/hydration errors, `0` broken visible images, `0px` horizontal overflow, `0` listeners left on port `3108` |

### Stage 08 Artifacts Saved (`.qa/stage-08/`)
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-08\cta-1440.png`
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-08\footer-1440.png`
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-08\cta-footer-1024.png`
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-08\cta-390.png`
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-08\footer-390.png`
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-08\about-footer-1440.png`
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-08\stage-08-report.json`

---

## 17. Checkpoint 09 Summary — Full Release-Quality QA Rehearsal & Targeted Fixes

**Status:** Passed (zero failures across all 90 route/viewport checks, zero axe-core WCAG 2.1 AA violations across all sitemap routes + `/credits`, zero raw color additions outside `:root`, zero broken images, zero console/page errors, and full extended interactive rehearsal passed).

### Cumulative Diff & Hygiene Audit (vs `1de65d2`)
- Confirmed zero trace of door leaves, villa interior, pencil sketch, storyboard controls, redundant `Showcase`, or PR #58 artifacts on `/ar` (`src/app/ar/page.tsx` renders `HomePortfolioStage` → `.story-slice` → `ProjectAtlas` → `HomeServices` → `HomeMediaCarousel` → `HomeContactCta` → `RtFooter`).
- Confirmed **0** new raw hex/`rgb()`/`hsl()`/named CSS color declarations across all modified/added `src/` files outside `:root` in `src/app/globals.css` (`globals.css` diff adds only `--radius-*` tokens in `:root`).
- Updated **only** the 2 obsolete door-hero lines (`136–137`) in `scripts/qa.cjs` to assert the unified `#portfolio` stage (4 `.hps-card` links matching `/^\/ar\/projects\//`) alongside `.home-services`, `.home-media`, and `#contact`. All other assertions, sitemap routes, axe-core WCAG 2.1 AA checks, filters, Ajdal plot map, services accordion, lightbox, atlas, and touch tests remain 100% intact.

### Checks Run & Exact Outcomes
| Check | Command | Outcome |
| --- | --- | --- |
| TypeScript | `npm run typecheck` | **EXIT 0** (`0` errors) |
| ESLint (`src/` only) | `npx eslint src` | **EXIT 0** (`0` errors, `0` warnings) |
| Production build | `npm run build` | **EXIT 0** (Next.js `16.5.3` Turbopack compiled in `913ms`, TS `2.6s`, `34/34` static pages generated) |
| Full Repo QA + axe-core WCAG 2.1 AA | `$env:QA_BASE_URL='http://127.0.0.1:3109'; npm run qa` | **EXIT 0** — `Pages 90 links 22`, **`Problems 0 []`**, `0` axe-core WCAG 2.1 AA violations across all routes (`1440`, `1024`, `768`, `430`, `390`, `375`), all keyboard/touch/filter/map/plot/gallery/enquiry/reduced-motion assertions passed |
| Extended Playwright Chrome Rehearsal (`/ar`) | `http://127.0.0.1:3109` (`channel: "chrome"`) | **EXIT 0** across `1440×900`, `1366×768`, `1024×768`, `390×844`, `375×812`, `430×932`; verified Plan A mid-reveal (`inset(0% 38.256%)`) / settled / curved (`02 / 04`) / reverse scroll, hidden `?reveal=b` Plan B vertical clip (`inset(29.1331% 0%)`), elastic hover expansion on `01`, `02` (`p3-1.jpg` crossfade `opacity ≈ 1`), and `04` with exact pin-spacer invariance (`3582px`), repeated `/ar/projects/ajdal` → browser Back navigation (`pinSpacerCount=1`, `3582px`, `0px` overflow), `ProjectAtlas` Riyadh city sync + offline map-tile abort fallback (`modalLinks=1`, `0` uncaught `pageErrors`), all 10 `/ar/services#s1`..`#s10` links, Connected Media Carousel advance (`01/05` → `02/05`, invariant `416px` height), Contact CTA + Footer, and blocked `*rawasi-sa.com*` test (`0` legacy requests, `0` failed requests, `0` broken images); port `3109` stopped cleanly (`0` listeners remaining) |

### Stage 09 Artifacts Saved (`.qa/stage-09/`)
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-09\desktop-1440-hero.png`
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-09\desktop-1440-mid-reveal.png`
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-09\desktop-1440-curve-hover.png`
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-09\desktop-1366-hero.png`
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-09\desktop-1440-full-reduced.png`
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-09\mobile-390-full-reduced.png`
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-09\stage-09-report.json`

---

## 18. Stage 10 — Senior Art Direction Audit (Rawasi vs Retal) & Final Verdict

### Final Verdict: **`READY WITH LIMITATIONS`** (Management Demo: **READY**; Production Media Upgrades Noted)

The UI, choreography, accessibility, RTL typography, and token discipline are **100% ready for Rawasi executive management review** (`npm run qa`: `Pages 90 links 22`, **`Problems 0 []`**, zero axe-core WCAG 2.1 AA violations, zero console/page/hydration errors, zero broken images, zero horizontal overflow across `1440` / `1366` / `1024` / `768` / `430` / `390` / `375`).

Two transparent, non-blocking media provenance limitations are documented for the post-approval production phase:
1. **`public/images/rawasi-hero-aerial.jpg` (`1344×756`):** Bespoke conceptual twilight Riyadh-style boulevard aerial (intentionally unattributed to any named project) used as company visual imagery until Rawasi commissions final client-owned aerial photography/drone stills.
2. **`public/images/projects/palm-hills-aerial.jpg` (`791×365`):** Clean masterplan aerial crop from Rawasi's own brochure (`p4-2.jpg`), framed conservatively inside the vertical gallery card so it reads photographically; upgrading to a native `>= 1600px` aerial photo when Rawasi supplies high-res source files will sharpen desktop zoom fidelity. Similarly, `article-9`, `article-10`, and `article-5` currently use clean architectural imagery pending high-res horizontal editorial photos.

### Surgical Polish Applied in Stage 10
- **`src/components/home-media-carousel.tsx` (`cleanCarouselExcerpt`):** Added a targeted Arabic punctuation refinement (`ريال\s+ملهمة` → `ريال، ملهمة`) so `article-8`'s cleaned carousel preview reads cleanly (`"بمبيعات تفوق الـ 200 مليون ريال، ملهمة العقارية تسدل الستار على مزاد أجدال جدة..."`) without mutating any verified fact in `src/lib/articles.ts`.

### Section-by-Section Benchmark: Rawasi Demo vs Retal (`retal.com.sa`)

| Section | Retal (`retal.com.sa`) Baseline | Rawasi Management Demo (`/ar`) | Senior Takeaway & Future Production Upgrade |
| --- | --- | --- | --- |
| **01. Hero & First Impression** | Full-bleed dark-overlaid hero with residential community focus and conventional fade/slide transitions. | Company-wide twilight aerial anchored by centered `roots.svg`/`vision.svg` wordmark over the illuminated boulevard axis, `--color-bg-scrim` header legibility, single primary CTA, and continuous GSAP ScrollTrigger transition (Plan A center-strip reveal + hidden `?reveal=b` comparison). | **Surpasses Retal** in architectural restraint, company-level authority (multi-sector: residential, commercial, industrial), and zero-seam hero-to-portfolio entry. *Upgrade:* swap in commissioned Rawasi drone photography when available. |
| **02. Projects Gallery** | Standard grid/slider cards with static thumbnails and uniform framing. | Single-pin continuous transition into a shallow concave smile arc (`01 -> 04` RTL travel), tabular `01 / 04` progress hairline, and elastic card expansion/neighbor compression with verified alternate-photo crossfade (`north-industrial` → `p3-1.jpg`, `palm-hills` → `palm-hills.jpg`) and scroll-pointer flicker guard. | **Surpasses Retal** in signature studio-grade interaction craft (Codrops/Locomotive caliber) while preserving native mobile snap-rail ergonomics and `prefers-reduced-motion` static clarity. *Upgrade:* high-res `>= 1600px` Palm Hills aerial + multi-angle photography for Ajdal & Abyan North. |
| **03. About Spread** | Corporate metrics + conventional split block. | Calm warm-cream (`--color-bg-page`) architectural spread with teal hairline eyebrow, founding year `2007` (`tabular-nums`), verified company profile (`58ch` cap), and 4:3 framed photograph — zero fabricated counters. | **Matches/Surpasses Retal** in editorial restraint and factual integrity. *Upgrade:* add audited corporate metrics only once approved by Rawasi leadership. |
| **04. Kingdom Presence (`ProjectAtlas`)** | Conventional project filter / embedded map view. | Deep dark orbital canvas (`#world`) with interactive Three.js globe / Saudi province SVG, live `rawasi:project-focus` city sync from hovered gallery cards, and MapLibre street-level city modal with resilient offline fallback. | **Surpasses Retal** in spatial storytelling and cross-section continuity (dark -> cream -> dark -> cream rhythm). |
| **05. Services** | Grouped service links / secondary pages. | Clean 4-column RTL editorial matrix on warm cream exposing all **10** verified Rawasi services (`s1`–`s10`) grouped into 4 lifecycle pillars (`01`–`04`) with direct `/ar/services#<slug>` deep links and native `<details>` mobile accordions. | **Surpasses Retal** in scannability and full-lifecycle clarity for institutional/landowner partners. |
| **06. Media Center** | Conventional 3-card news grid. | Connected Media Carousel (`أخبار رواسي`) with organic concave SVG white bridges, synchronized height/flex expansion (`416px` invariant height, zero jump), keyboard/swipe/dot navigation, and cleaned Arabic excerpts. | **Surpasses Retal** in bespoke editorial presentation. *Upgrade:* connect to headless CMS and supply horizontal editorial photography for all press items. |
| **07. Contact CTA & Footer** | Standard contact banner and multi-column footer. | Monumental warm-cream editorial CTA (`لديك أرض أو مشروع وتفكّر في الخطوة التالية؟`) with teal display emphasis, navy pill CTA, 3 direct LTR-safe channels (`info@rawasi-sa.com`, `011 238 6090`, WhatsApp), and refined deep-navy `RtFooter`. | **Surpasses Retal** in typographic confidence, contrast discipline, and mobile tap-target ergonomics (`>= 44px`). *Upgrade:* wire `/ar/contact` submission endpoint in backend phase. |

### 90-Second Management Presentation Walkthrough Script

Use this exact sequence at `1440×900` (or full-screen desktop browser) on `http://127.0.0.1:3105/ar`:

1. **0:00 – 0:15 | Opening Hero (`/ar`, top):** Pause at `scrollY = 0`. Highlight the company-wide Riyadh-style boulevard opening (`ثبات الجذور / واتساع الرؤية`), the `منذ 2007` credibility cue, and the clean top navigation (`مشاريعنا ⌄` dropdown ready if needed).
2. **0:15 – 0:30 | Plan A Continuous Scroll Reveal:** Scroll slowly downward. Show the aerial hero contracting cleanly into the illuminated central boulevard strip while all 4 Rawasi projects (`أجدال جدة`, `صناعية الشمال`, `بالم هيلز`, `أبيان نورث`) glide in edge-locked from both sides with zero gap.
3. **0:30 – 0:45 | Curved Arc & Elastic Hover:** Continue scrolling slightly until the gallery settles into the shallow concave arc (`02 / 04`). Hover over **صناعية الشمال (`02`)** to demonstrate elastic expansion, neighbor compression, the real main-entrance photo crossfade (`p3-1.jpg`), and the Arabic project summary + `استكشف المشروع ↖`. *(Hovering `صناعية الشمال` also syncs the Atlas below to Riyadh.)*
4. **0:45 – 1:00 | About & Synced Riyadh Atlas:** Scroll past the calm warm-cream **About (`2007`)** spread into the dark **Kingdom Atlas (`#world`)** — point out that it automatically focused **الرياض** from the hovered project, and click `استكشف خريطة الرياض` (optional) to preview the interactive street map modal.
5. **1:00 – 1:15 | 4-Column Services & Connected Media Carousel:** Scroll through the **4-column Services** grid (all 10 Rawasi capabilities cleanly grouped from feasibility to asset management) into the **Connected Media Carousel (`أخبار رواسي`)**; click slide `02` or the circular next button to demonstrate the smooth white-bridge expansion with zero layout jump.
6. **1:15 – 1:25 | Monumental Contact CTA & Footer:** Scroll to the **Contact CTA (`#contact`)** and deep-navy **Footer**, highlighting the direct phone (`011 238 6090`), WhatsApp, and `/ar/contact` pathway.
7. **1:25 – 1:30 | Optional Alternate Reveal (`?reveal=b`):** If leadership asks to compare a vertical curtain reveal against Plan A, open `http://127.0.0.1:3105/ar?reveal=b` and scroll once to show the hidden Plan B variant into the exact same curved gallery.

### Final Verification Gate (Stage 10)
| Check | Command | Outcome |
| --- | --- | --- |
| TypeScript | `npm run typecheck` | **EXIT 0** (`0` errors) |
| ESLint (`src/` only) | `npx eslint src` | **EXIT 0** (`0` errors, `0` warnings) |
| Production build | `npm run build` | **EXIT 0** (Next.js `16.5.3` Turbopack compiled in `986ms`, TS `2.5s`, `34/34` static pages generated) |
| Full Repo QA + axe-core WCAG 2.1 AA | `$env:QA_BASE_URL='http://127.0.0.1:3110'; npm run qa` | **EXIT 0** — `Pages 90 links 22`, **`Problems 0 []`**, zero axe-core violations, zero broken images, zero console/page errors; port `3110` stopped cleanly |

### Stage 10 Final Verified Screenshots (`.qa/stage-10/`)
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-10\final-1440-hero.png`
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-10\final-1440-curve-hover.png`
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-10\final-1440-media.png`
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-10\final-1440-cta.png`
- `c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi\.qa\stage-10\final-390-hero.png`

### Exact Local Restart & Live Preview Commands (Windows PowerShell 5.1)

```powershell
Set-Location 'c:\Users\Musta\Desktop\temp\basheer\Rawasi\Rawasi'

# Rebuild production bundle (only needed after code edits)
npm run build

# Start local production preview server on port 3105
npm run start -- --port 3105

# Open in browser:
#   Default (Plan A):  http://127.0.0.1:3105/ar
#   Optional Plan B:   http://127.0.0.1:3105/ar?reveal=b
```
