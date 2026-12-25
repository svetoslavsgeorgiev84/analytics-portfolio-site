# B2B Analytics Portfolio Site (EN / BG)

Minimal static SPA built with React, TypeScript, Vite, and plain CSS. No backend, no cookies, no tracking.

## Quick start

1. Install dependencies (creates `package-lock.json` needed by `npm ci` in GitHub Actions):
   ```bash
   npm install
   ```
2. Run locally:
   ```bash
   npm run dev
   ```
3. Typecheck and build:
   ```bash
   npm run build
   ```

## Configure before publishing

- Edit `src/config.ts`: `siteUrl`, `email`, `linkedInUrl`, availability labels, optional `legalNote`, and future `DieCut Stats` screenshot paths (`./demo/...`).
- Edit `index.html`: replace `<your-username>.github.io/<repo-name>` in `og:url` and `og:image` with the final absolute URL.
- Add `public/og-preview.png` (`1200x630 px`) for LinkedIn previews.
- Add synthetic screenshots to `public/demo/` and set `imageSrc` in `src/config.ts` when ready (built-in placeholder mockups render while `imageSrc` is empty).

## Deploy to GitHub Pages

1. Push the project (including `package-lock.json`) to the `main` branch of a GitHub repository.
2. In **Settings → Pages → Build and deployment → Source**, select **GitHub Actions**.
3. The workflow in `.github/workflows/deploy.yml` builds and publishes `./dist`.

Note: On a free GitHub plan, a GitHub Pages repository is public — keep only site code, synthetic demo data, and public contact info in it.
