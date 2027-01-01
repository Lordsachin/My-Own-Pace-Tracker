# My Own Pace

A minimalist, calm personal pace tracker for recording activities you want to return to, logging sessions over time, and visualizing consistency with heatmaps, growth rings, and hand-drawn SVG doodles.

## Features

- **Account authentication** — email/password registration, login, logout, and session persistence using server-side sessions stored in `HttpOnly`, `SameSite=Lax` cookies (never `localStorage`).
- **Activities & session logs** — create, edit, and delete activities; log, edit, and remove dated sessions; view yearly/rolling activity heatmaps, weekly session counts, and `week` / `month` / `year` analytics.
- **Time-since events** — companion `/api/events` API for tracking elapsed time since key dates, resets, and event history heatmaps (with IANA time zones).
- **Minimal dark UI & subtle motion** — near-black canvas, soft off-white text, `Instrument Serif` + `Inter` typography, global `prefers-reduced-motion` support, and self-drawing SVG artwork:
  - `GrowthRingsBackground` (top-right, expands with active weeks)
  - `PlantDoodle` (bottom-left, grows through stages as active weeks accumulate)
  - `PlanetDoodles`, `ConsistencyDoodles`, and `HabitDoodles` (left margin)
  - `BottleWaveDoodle` (bottom-right)
  - Sign-in intro sequence and cursor aura

## Tech Stack

- **Frontend:** React 19, TypeScript (strict), Vite 6, Tailwind CSS 4, `@js-temporal/polyfill`, Vitest
- **Backend:** Python 3.14, Flask 3.1, SQLAlchemy 2.0, `psycopg[binary]`, `python-dotenv`, pytest
- **Database:** PostgreSQL (Neon) in production; SQLite supported locally
- **Hosting:** Frontend and backend deployed as separate Vercel projects (`backend/index.py` exposes `app`)

## Project Structure

```text
backend/
  app/
    activities/     # Activity CRUD, session logs, heatmaps & analytics
    auth/           # Register, login, logout, /me & session cookie auth
    core/           # Config loading & SQLAlchemy DB setup
    events/         # Companion event CRUD, resets & history heatmap
    health/         # GET /api/health
    models/         # User, Session, Activity, ActivityLog, Event, EventReset
  migrations/       # SQL migration scripts
  scripts/          # migrate.py helper
  tests/            # pytest test suite
  .env.example      # Environment variable template
  index.py          # Vercel & local Flask entry point
  requirements.txt

frontend/
  src/
    app/            # App shell & DashboardHeader
    components/ui/  # CursorAura, GrowthRingsBackground, hand-drawn doodles
    features/       # activities/, auth/ (including SignInIntro), events/
    lib/            # Motion constants, quotes, Temporal time helpers & tests
    styles/         # Tailwind theme tokens & animations (index.css)
    main.tsx
  index.html
  package.json
  vite.config.ts    # Proxies /api/* to http://127.0.0.1:5000
```

## Prerequisites

- **Node.js** (with `npm`)
- **Python 3.14**

> **Note (Windows PowerShell):** If `python` launches the Microsoft Store alias instead of Python 3.14, use the full path to your Python 3.14 executable (for example, `C:\Users\HP\AppData\Local\Python\bin\python.exe`) when creating the virtual environment.

## Environment Variables

Copy `backend/.env.example` to `backend/.env` and fill in your values (never commit `.env`):

```env
DATABASE_URL=postgresql+psycopg://USER:PASSWORD@HOST/DBNAME?sslmode=require
SECRET_KEY=replace-with-a-long-random-string
COOKIE_SECURE=false
```

- Set `COOKIE_SECURE=true` in production (HTTPS) so session cookies are marked `Secure`.
- For local PostgreSQL/Neon schema updates, see the SQL files in `backend/migrations/` and run `backend/scripts/migrate.py`.

## Running Locally (PowerShell)

Open two PowerShell terminals: one for the backend and one for the frontend.

### 1. Backend (Flask)

```powershell
Set-Location backend

# Create the virtual environment (only needed once)
& "C:\Users\HP\AppData\Local\Python\bin\python.exe" -m venv .venv

# Install dependencies
.\.venv\Scripts\python.exe -m pip install -r requirements.txt

# Run the Flask development server on http://127.0.0.1:5000
.\.venv\Scripts\python.exe -m flask --app index:app run --debug --port 5000
```

> Using `python.exe -m flask` avoids Windows `.exe` wrapper issues with `flask.exe`.

Verify the backend directly at `http://127.0.0.1:5000/api/health` — it should return `{"status":"ok"}`.

### 2. Frontend (Vite + React)

```powershell
Set-Location frontend

# Install dependencies (only needed once)
npm install

# Start the Vite dev server on http://localhost:5173
npm run dev
```

Open `http://localhost:5173`. The browser calls only relative `/api/...` URLs; Vite proxies them to `http://127.0.0.1:5000` in development.

## API Overview

| Prefix | Endpoints |
| --- | --- |
| `/api` | `GET /health` |
| `/api/auth` | `POST /register`, `POST /login`, `POST /logout`, `GET /me` |
| `/api/activities` | `GET ""`, `POST ""`, `PUT /<id>`, `DELETE /<id>`, `GET /<id>/logs?year=YYYY`, `POST /<id>/logs`, `PUT /<id>/logs/<log_id>`, `DELETE /<id>/logs/<log_id>`, `GET /<id>/analytics?range=week\|month\|year` |
| `/api/events` | `GET ""`, `POST ""`, `PUT /<id>`, `DELETE /<id>`, `POST /<id>/reset`, `DELETE /<id>/reset/latest`, `GET /<id>/history?year=YYYY`, `POST /<id>/resets`, `DELETE /<id>/resets/<date>` |

All activity and event queries are scoped to the authenticated user.

## Testing & Building

### Backend tests (pytest)

```powershell
Set-Location backend
.\.venv\Scripts\python.exe -m pytest
```

### Frontend type check, unit tests & production build

```powershell
Set-Location frontend
npm run typecheck
npm test
npm run build
```
