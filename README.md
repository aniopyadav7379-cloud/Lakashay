# ATLAS — Airport Operations Control Center

A real-time, simulation-driven airport operations dashboard covering flights, gates, passengers,
baggage, security, engineering maintenance, staffing, and cross-dataset analytics for a
fictionalized Terminal 3 of Indira Gandhi International Airport.

Highlights: a 3D operational hero (React Three Fiber), a full incident-management workflow,
virtualized tables for large datasets, dark / light / high-contrast theming, and a fully
static, backend-free build that deploys to any static host in minutes.

Full project write-up (architecture, data approach, challenges, limitations, roadmap) is in
`ATLAS-Project-Documentation.pdf`, delivered alongside this repository.

**This folder is already a git repository with one initial commit** — you only need to add
your own remote and push (step 2 below).

---

## 1. Local development

Requires **Node.js 20+** and npm 10+.

```bash
npm install
npm run dev
```

Visit the URL Vite prints (default `http://localhost:5173`).

## 2. Push to your own GitHub repository

The repo is already initialized and committed on branch `main`. Create an empty repository on
GitHub first (no README/license/gitignore — this project already has them), then:

```bash
git remote add origin https://github.com/<your-username>/<your-repo-name>.git
git push -u origin main
```

Or, with the GitHub CLI, skip creating the repo on the website first:

```bash
gh repo create <your-repo-name> --public --source=. --remote=origin --push
```

## 3. Production build

```bash
npm run build     # tsc -b && vite build → outputs to dist/
npm run preview   # serve the production build locally to sanity-check it
```

No environment variables are required — the app is 100% static and client-side, with no
backend, database, or API keys involved.

---

## 4. Deploy — Vercel

**Fastest — CLI, no GitHub needed first:**

```bash
npm i -g vercel
vercel            # first run: link/create the project, deploy a preview
vercel --prod     # promote to production
```

**Or via dashboard:** import the GitHub repo at https://vercel.com/new — Vercel auto-detects
the Vite framework preset, build command (`npm run build`), and output directory (`dist`) from
the included `vercel.json`. No environment variables needed. Click Deploy.

---

## 5. Deploy — Netlify

**Fastest — CLI, no GitHub needed first:**

```bash
npm i -g netlify-cli
netlify deploy --build --prod
```

**Or via dashboard:** "Add new site" → "Import an existing project" → connect the GitHub repo.
The included `netlify.toml` pre-fills the build command (`npm run build`) and publish directory
(`dist`), so Netlify should auto-detect everything with no manual entry. No environment
variables needed. Deploy site.

---

## 6. Notes on routing

The app uses a **hash router** (`/#/flights`, `/#/maintenance`, etc.), specifically so that no
static-host rewrite/redirect rules are required for deep links to work — this keeps Vercel and
Netlify deploys a true zero-config drop-in.

## 7. Project structure

```
├── src/
│   ├── components/     # Reusable UI: Panel, DataTable, VirtualTable, Hero3D, IncidentDrawer, ...
│   ├── pages/           # One file per route (Overview, Flights, Maintenance, ...)
│   ├── store/            # Zustand stores: ops simulation, theme, incidents
│   ├── lib/               # Data loading/indexing, types, incident domain logic, simulation helpers
│   ├── data/               # Static JSON datasets (~12,000 records across 8 domains)
│   ├── index.css            # Design tokens + dark/light/high-contrast theme variables
│   └── App.tsx                # Route table (lazy-loaded pages)
├── public/
├── index.html
├── vite.config.ts
├── vercel.json
├── netlify.toml
└── package.json
```
