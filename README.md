# Karim Abouelnour — Data & AI Portfolio

A serious, game-inspired portfolio for data analytics and AI automation work. It keeps the title-screen menu, side panels, case-file detail views, code tabs, sound, and keyboard navigation of the original concept, but replaces the 3D pond with a slowly drifting neural/knowledge graph built with Three.js.

## Stack

- Vite 6 + vanilla JavaScript
- Three.js for the graph centerpiece
- Plain CSS with custom properties
- highlight.js for code snippets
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
  panels.css               Panels, case detail, tabs, gallery
  components.css           Buttons, chips, cards, code blocks, forms
  animations.css           Shared motion and reduced-motion rules
js/
  app.js                   Routing, menu, panels, sound, keyboard, scene hooks
  main.js                  Entry point
  data/
    site.js                Name, role, contact links, resume URL
    projects.js            Case-study content and snippet imports
    snippets/              Source files shown in the code tabs
  pages/project.js         Case-detail rendering
  scene/graph.js           Three.js knowledge graph
  ui/                      Panels, audio, toast, code block helpers
public/                    favicon, robots.txt
.github/workflows/         GitHub Pages deployment
```

## Make it yours

### 1. Contact and resume

Edit `js/data/site.js`. These fields are `null` on purpose and render a "pending" state instead of a dead link:

```js
email: 'you@example.com',
github: 'https://github.com/your-handle',
linkedin: 'https://www.linkedin.com/in/your-handle',
kaggle: 'https://www.kaggle.com/your-handle',
resumeUrl: './resume.pdf',
```

Put the PDF in `public/` (for example `public/resume.pdf`). Because the site may be served from a repository subpath, use a relative URL such as `./resume.pdf` or a full URL.

### 2. Case studies

Edit `js/data/projects.js`. Each entry supports:

- `slug`, `title`, `tagline`, `description`
- `status`, `statusType`, `category`, `categoryLabel`
- `role`, `timeline`, `tech`, `tags`
- `metrics` (value + label)
- `demoUrl`, `githubUrl`
- `gallery` entries (`type: 'image'`, `url`, `label`)
- `tabs` with `text`, `list`, `code`, and `image` sections

Code sections import files from `js/data/snippets/` with Vite's `?raw` suffix, so the displayed code always matches the file.

Gallery images are currently empty placeholders. Add image URLs or local paths and they will render in the case-detail gallery.

### 3. SEO and metadata

Update the title, description, and Open Graph tags in `index.html`, plus `public/robots.txt` if you add a sitemap.

## Keyboard shortcuts

- `ArrowUp` / `ArrowDown` — move through the title menu
- `Home` / `End` — jump to the first or last menu item
- `Enter` — open the selected panel
- `Escape` — close the current panel or case detail
- `M` — toggle sound
- `Tab` — cycle focus inside an open panel (focus is trapped)

## Deployment

The included workflow (`.github/workflows/deploy-pages.yml`) builds and deploys to GitHub Pages on pushes to `main`.

1. Push the project to a GitHub repository.
2. In the repository, open **Settings → Pages** and set the source to **GitHub Actions**.
3. Push to `main`; the workflow publishes `dist/`.

`vite.config.js` uses `base: './'`, so the site works from a repository subpath as well as a custom domain.

## Notes

- All three case studies, their metrics, company context, and code are illustrative sample content. Replace them with real project facts before publishing.
- The site uses hash routing (`#/projects`, `#/project/slug`), so it works on static hosts without rewrite rules.
- Motion respects `prefers-reduced-motion`; the graph pauses when the tab is hidden and falls back gracefully if WebGL is unavailable.
