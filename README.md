# Svetoslav Georgiev — B2B Analytics Systems

A personal professional portfolio showcasing a practical approach to
building web-based analytics systems for manufacturing, trade, and logistics.

[View the website](https://svetoslavsgeorgiev84.github.io/analytics-portfolio-site/)
· [Explore the interactive demo](https://svetoslavsgeorgiev84.github.io/analytics-portfolio-site/#demo)

## Interactive demonstration

The website includes a sample production analytics dashboard designed
to illustrate how operational data can support management decisions.

The demonstration features:

- Production volume, throughput, and setup-time indicators
- Comparisons between production periods
- Interactive filters and charts
- Production records with performance classifications
- Fullscreen viewing and keyboard navigation

The demonstration uses 144 deterministic synthetic records.
No real company, client, machine, or order data is used.

## Technology

- React
- TypeScript
- Vite
- HTML, CSS, and inline SVG
- GitHub Pages and GitHub Actions

The application is a bilingual English and Bulgarian static website.
It does not require an application backend.

## Project structure

| Path | Purpose |
| --- | --- |
| `src/App.tsx` | Page structure, navigation, language selection, and focus management |
| `src/components/DemoPanel.tsx` | Interactive production analytics demonstration |
| `src/components/Icons.tsx` | Inline SVG UI icon components |
| `src/components/PrivacyDialog.tsx` | Bilingual privacy notice and modal interaction |
| `src/content.ts` | English and Bulgarian website content |
| `src/config.ts` | Public site and contact values, including localized email subjects |
| `src/data/demoData.ts` | Synthetic data generation and analytical calculations |
| `src/demoFormat.ts` | Presentation formatting for the demonstration |
| `src/styles.css` | Visual design and responsive layout |
| `tests/` | Analytical regression tests |
| `public/` | Static assets, fonts, and applicable license information |
| `.github/workflows/deploy.yml` | Automated verification and deployment |

## Local development

Use a compatible version of Node.js and npm.

```bash
npm ci
npm run dev
```

## Verification and production build

```bash
npm test
npm run typecheck
npm run build
```

To preview the production build locally:

```bash
npm run preview
```

## Accessibility and language support

The website supports English and Bulgarian, keyboard navigation,
responsive layouts, visible focus indicators, reduced-motion preferences,
and native HTML dialogs.

The interactive demonstration requires JavaScript.
Basic professional and contact information remains available with
JavaScript disabled or when the application bundle fails to load.

## Privacy

The website does not include third-party analytics, advertising scripts,
or application-managed cookies.

A manually selected language preference is stored locally in the
visitor's browser.

The website is hosted on GitHub Pages. GitHub may process technical
information associated with visits to the website, including IP addresses
for security purposes.

See the [GitHub Privacy Statement](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement).

## Fonts

Onest is served locally and distributed under the SIL Open Font License.

The Cyrillic and Latin WOFF2 subsets identify themselves as Onest 2.001
and credit the Onest Project Authors at the Simpals repository.
The license from the recorded [Onest upstream revision](https://github.com/simpals/onest/blob/8739b1910618a15335e4cc48842052d0ee739ade/OFL.txt)
matches the [Google Fonts copy](https://github.com/google/fonts/blob/main/ofl/onest/OFL.txt).
Both copies credit the same authors and use the googlefonts/onest URL in
the notice. The original source of the individual WOFF2 downloads is
unrecorded.

See the [font license](public/fonts/OFL.txt).

## Deployment

A push to the `main` branch triggers the GitHub Actions workflow.

The workflow installs dependencies, runs analytical regression tests,
checks TypeScript, builds the application, and deploys the resulting
static files to GitHub Pages.
