# Rawasi

Arabic (RTL) website prototype for Rawasi Real Estate (رواسي العقارية). It is a UI prototype: a 3D globe that zooms into a Saudi Arabia map, project pages, an about section with live counters, and a footer with real contact details. There is no backend yet.

## Stack

- Next.js (App Router), React, TypeScript
- MapLibre GL JS and Three.js for the globe and map
- IBM Plex Sans Arabic, self-hosted (SIL OFL 1.1)
- Mock data behind a typed repository layer in `src/lib/data`, so a real API (planned: NestJS and SQL) can replace it without touching the UI

## Run

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:3000/.

```sh
npm run typecheck   # TypeScript check
npm run lint        # ESLint
npm run build       # production build
npm run start       # serve the build
npm run qa          # scripted browser checks
```

## Routes

| Route | Page |
| --- | --- |
| `/` | Home: hero slider, globe and map, projects rail, about, counters |
| `/<city>/<project>` | Project page, for example `/jeddah/ajdal` |
| `/credits` | Credits and licenses |
| `/privacy`, `/terms` | Draft legal pages |

## Structure

- `src/app/(site)` pages and the main stylesheet (`retal.css`)
- `src/components/retal` header, footer, hero, about, map and other sections
- `src/lib` content, project data and the typed data layer
- `public` fonts, images and globe assets

## Notes

- Colors: navy `#0f2c59`, teal `#00796b` / `#009688`, light theme.
- Search engines are told not to index the site (`robots: noindex`) while it is a prototype.
- Attributions for map data, imagery and fonts are on the `/credits` page.
