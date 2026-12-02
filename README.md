# Karim Abouelnour — Data Analytics Portfolio

A game-inspired portfolio for data analytics and science work. It keeps the title-screen menu, side panels, project detail views, keyboard navigation, and Three.js knowledge graph of the original concept, without the audio layer.

The site is built from Karim's CV: three projects covering an Excel loan dashboard, an n8n/PostgreSQL analytics pipeline, and an R statistical analysis.

## Stack

- Vite 6 + vanilla JavaScript
- Three.js for the graph centerpiece
- Plain CSS with custom properties
- highlight.js for optional code snippets
- No framework, no backend

## Run locally

```bash
npm install
npm run dev
```

Vite prints a local URL (usually `http://localhost:5173/`).

## Build and preview

```bash
npm run build
npm run preview
```

`npm run build` writes the production bundle to `dist/`.

## Project structure

```
index.html                 Page shell, title screen, HUD, menu, fonts
css/
  index.css                Palette, scene layers, HUD, boot loader, layout
  title.css                Title screen and menu
  panels.css               Panels, project detail, tabs, gallery
  components.css           Buttons, chips, cards, code blocks, forms
  animations.css           Shared motion and reduced-motion rules
js/
  app.js                   Routing, menu, panels, keyboard, scene hooks
  main.js                  Entry point
  data/
    site.js                Name, role, contact links, resume URL
    projects.js            Project content
    snippets/              Optional source files for code tabs
  pages/project.js         Project detail rendering
  scene/graph.js           Three.js knowledge graph
  ui/                      Panels and toast helpers
public/                    Favicon, robots.txt, resume.pdf
.github/workflows/         GitHub Pages deployment
```

## Content

### 1. Contact and resume

Edit `js/data/site.js`. Values set to `null` render a "pending" state instead of a dead link:

```js
email: 'karim.abouelnour2006@gmail.com',
github: 'https://github.com/marvin5567',
linkedin: 'https://www.linkedin.com/in/karim-abouelnour',
kaggle: null,
resumeUrl: './resume.pdf',
```

The Resume panel links to `public/resume.pdf`. Because the site may be served from a repository subpath, keep the relative URL `./resume.pdf` unless you host the PDF elsewhere.

### 2. Projects

Edit `js/data/projects.js`. Each entry supports:

- `slug`, `title`, `tagline`, `description`
- `status`, `statusType`, `category`, `categoryLabel`
- `role`, `timeline`, `tech`, `tags`
- `metrics` (value + label)
- `demoUrl`, `githubUrl`
- `gallery` entries (`type: 'image'`, `url`, `label`)
- `tabs` with `text`, `list`, `code`, and `image` sections

The current entries come from the CV. Repository links and screenshots can be added when they are available. Projects without a gallery render a single-column detail layout.

### 3. SEO and metadata

Update the title, description, and Open Graph tags in `index.html`, plus `public/robots.txt` if you add a sitemap.

## Keyboard shortcuts

- `ArrowUp` / `ArrowDown` — move through the title menu
- `Home` / `End` — jump to the first or last menu item
- `Enter` — open the selected panel
- `Escape` — close the current panel or project detail
- `Tab` — cycle focus inside an open panel (focus is trapped)

## Deployment

The included workflow (`.github/workflows/deploy-pages.yml`) builds and deploys to GitHub Pages on pushes to `main`.

1. Push the project to a GitHub repository.
2. In the repository, open **Settings → Pages** and set the source to **GitHub Actions**.
3. Push to `main`; the workflow publishes `dist/`.

`vite.config.js` uses `base: './'`, so the site works from a repository subpath as well as a custom domain.

## Notes

- The three projects and their figures come from Karim's CV. The project copy describes the work performed; no source code was provided, so code tabs are omitted.
- The site uses hash routing (`#/projects`, `#/project/slug`), so it works on static hosts without rewrite rules.
- Motion respects `prefers-reduced-motion`; the graph pauses when the tab is hidden and falls back gracefully if WebGL is unavailable.
