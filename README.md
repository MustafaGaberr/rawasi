# Rawasi phase 1 visual concept

Local Arabic RTL corporate website concept. No production deployment or backend.

## Run

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:3000/ar.

```sh
npm run check
npm run start
npm run qa
```

`check` runs the type check, ESLint, and production build in order.

The QA script uses a locally installed Chrome browser and checks five viewport widths, page responses, overflow, images, internal links, local filtering, plan interactions and automated accessibility. It saves stakeholder PNGs under `.qa/monthly-report-previews/` and results under `.qa/validation-results.json`.

Content: `src/lib/content.ts`. Purely illustrative geometry and statuses: `src/lib/plan-data.ts`. Shared layouts/components: `src/components/`. Arabic routes: `src/app/ar/`. Future CMS or plan adapters can replace local records without embedding content in interaction components. Locale metadata is defined in the content module; only Arabic is implemented.

See `docs/phase-1-visual-concept.md` for scope, evidence, screenshots, limitations and client dependencies.
