# Hidayah Academy — Paperless Management

Management system for Hidayah Education Academy: students, teachers, attendance,
daily logs, lesson plans, assessments, book reading, RO plant, teacher training,
project-based learning and admin (assets, cleaning, petty cash).

Built with React, TypeScript, Vite, Tailwind CSS and shadcn/ui. Data, sign-in and
file storage use the Supabase client library.

## Run it on this PC (no Docker)

From the project folder (`hidayah-frontend-backend-source-2026-12-07`), run:

```powershell
.\start-hidayah.ps1
```

It starts three things, each in its own window:

| Part | Address |
|---|---|
| PostgreSQL database | `localhost:54322` (user `postgres`) |
| Local backend (`local-backend/server.mjs`) | `http://127.0.0.1:54321` |
| Website | http://localhost:8080 |

## Work on the website only

```powershell
npm install
npm run dev
```

The backend address and key come from `.env` (`VITE_SUPABASE_URL`,
`VITE_SUPABASE_PUBLISHABLE_KEY`). To move to Supabase cloud later, point these at
the cloud project and load the database from `local-db`.
