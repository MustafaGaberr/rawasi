# Rawasi Project Doors Prototype — بهو بوابات المشاريع

Standalone interactive UI prototype illustrating the **Villa → Grand Hall (3+ Project Doors) → Project Page** spatial flow for Rawasi Real Estate, without modifying any existing Next.js source files.

## Interactive Flow

1. **Abyan North Villa Exterior (أبيان نورث، جدة):** Photorealistic facade with a pixel-aligned SVG arch cutout and 3D wooden double doors, plus a 3-mode switcher (`الواجهة` · `الرسم` Blueprint · `البهو`).
2. **Scroll-driven Door Opening → Live Grand Hall:** Scrolling zooms into the arched doorway and swings both 3D leaves open inward, revealing the luxury foyer (`assets/hall-bg.jpg`) live through the cutout.
3. **3 Expandable Project Doors inside the Hall:**
   - `01` **أجدال جدة** — Najdi carved wooden double door (`najdi`)
   - `02` **صناعية الشمال** — Fluted dark steel pivot door (`pivot`)
   - `03` **بالم هيلز** — Brushed bronze & glass doors (`glass`)
   - Hover opens each door slightly ajar; clicking **any door** runs the same 3D zoom-and-open transition directly into that project's full page (with **العودة للبهو** reversing back out).
   - Use **معاينة التوسّع (5 أبواب)** in the bottom dock to preview horizontal carousel scaling beyond 3 doors.
4. **Continuous Homepage Scroll:** If the visitor does not pick a door, continuing to scroll transitions smoothly into the main homepage sections (`عن رواسي`, `مشاريعنا`, `خدماتنا`, `شركاؤنا`, `تواصل`).

## Live Preview

Open **`/doors-prototype/index.html`** on the Vercel PR preview deployment or locally with `next dev` (or serve `public/doors-prototype/` via any static HTTP server).

## Files

- `index.html` — Full standalone markup (header, villa cutout hero, grand hall, homepage sections, project view modal).
- `css/style.css` — Design tokens, 3D doors, architectural blueprint mode, hall & project view layouts, responsive styles.
- `js/app.js` — Shared `DoorScene` zoom-and-open engine, scroll orchestration, dynamic 3↔5 door gallery mode, project page renderer (`/* eslint-disable */` added for root ESLint compatibility).
- `js/projects.js` — Project definitions (`RAWASI_PROJECTS` & `RAWASI_EXTRA_PROJECTS`).
- `assets/*.jpg` — 8 architectural evening renders (villa, residence, business, foyer, interior).

## Adding a New Project Door

Append a new object to `window.RAWASI_PROJECTS` in `js/projects.js` with `slug`, `name`, `nameEn`, `type`, `location`, `door` (`najdi` | `pivot` | `glass`), `facts`, `features`, `units`, `nearby`, `milestones`, and `images` (`exterior` & `interior`). The hall door, navigation dropdown, project card, and detail view are generated automatically.
