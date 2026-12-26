# Analytics Portfolio Site

Minimalist bilingual (EN / BG) static SPA built with React, TypeScript, Vite, and plain CSS. No backend, no cookies, and no tracking.

**Live site:** https://svetoslavsgeorgiev84.github.io/analytics-portfolio-site/

## Project Structure

- `src/config.ts` — contact links, availability text, `siteUrl`, and optional footer legal note
- `src/content.ts` — EN / BG UI copy and section content
- `src/components/DemoPanel.tsx` — interactive demo panel (filters, KPI cards, inline SVG + CSS charts, collapsible table up to 10 rows, CSS fullscreen mode)
- `src/data/demoData.ts` — deterministic generator for 144 synthetic records (no real company or client data)
- `src/styles.css` — light design system and responsive layout
- `public/favicon.svg`, `public/og-preview.png` (1200×630) — static assets
- `.github/workflows/deploy.yml` — automated GitHub Pages deployment

## Commands

```bash
npm install
npm run dev
npm run typecheck
npm run build
npm run preview
```

## Configuration

- Update availability, contact links, and `siteUrl` in `src/config.ts`.
- Edit English and Bulgarian copy in `src/content.ts`.
- Pushing to `main` builds and deploys automatically via GitHub Actions.
