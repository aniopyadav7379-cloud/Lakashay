# ATLAS — Airport Operations Control Center

A real-time, simulation-driven airport operations dashboard covering flights, gates, passengers,
baggage, security, engineering maintenance, staffing, and cross-dataset analytics for a
fictionalized Terminal 3 of Indira Gandhi International Airport.

Highlights: a 3D operational hero (React Three Fiber), a full incident-management workflow,
virtualized tables for large datasets, dark / light / high-contrast theming, and a fully
static, backend-free build that deploys to any static host in minutes.

Full project write-up (architecture, data approach, challenges, limitations, roadmap) is in
`ATLAS-Project-Documentation.pdf`, delivered alongside this source package.

---

## 1. Local development

Requires **Node.js 20+** and npm 10+.

```bash
cd airport-ops
npm install
npm run dev
```

Visit the URL Vite prints (default `http://localhost:5173`).

## 2. Production build

```bash
npm run build     # tsc -b && vite build → outputs to dist/
npm run preview   # serve the production build locally to sanity-check it
```

No environment variables are required — the app is 100% static and client-side, with no
backend, database, or API keys involved.

---

## 3. Push this project to your own GitHub repository

From inside the `airport-ops` folder:

```bash
git init
git add -A
git commit -m "ATLAS: production-ready airport operations control center"
git branch -M main

# Create the repo on GitHub first (via github.com or `gh repo create`), then:
git remote add origin https://github.com/<your-username>/<your-repo-name>.git
git push -u origin main
```

If you have the GitHub CLI installed, you can create + push in one step instead:

```bash
gh repo create <your-repo-name> --public --source=. --remote=origin --push
```

---

## 4. Deploy — Vercel

**Option A: Vercel CLI**

```bash
npm i -g vercel
cd airport-ops
vercel            # first run: link/create the project, deploy a preview
vercel --prod     # promote to production
```

**Option B: Vercel dashboard**

1. Import the GitHub repository at https://vercel.com/new.
2. Framework preset: **Vite**.
3. Build command: `npm run build`
4. Output directory: `dist`
5. Environment variables: **none required**.
6. Deploy.

---

## 5. Deploy — Netlify

**Option A: Netlify CLI**

```bash
npm i -g netlify-cli
cd airport-ops
netlify init      # or: netlify deploy --build --prod
```

**Option B: Netlify dashboard**

1. "Add new site" → "Import an existing project" → connect the GitHub repository.
2. Build command: `npm run build`
3. Publish directory: `dist`
4. Environment variables: **none required**.
5. Deploy site.

A `netlify.toml` is included in this package with these settings pre-filled, so Netlify should
auto-detect the correct build/publish configuration without manual entry.

---

## 6. Notes on routing

The app uses a **hash router** (`/#/flights`, `/#/maintenance`, etc.), specifically so that no
static-host rewrite/redirect rules are required for deep links to work — this keeps Vercel and
Netlify deploys a true zero-config drop-in with no `vercel.json` rewrite rules needed.

## 7. Project structure

```
airport-ops/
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
└── package.json
```
