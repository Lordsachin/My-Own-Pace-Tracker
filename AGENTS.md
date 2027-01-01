# Time Since

A minimalist web app that tracks important life events and shows how much time has passed since each one. The developer is a computer science student who is learning full-stack development.

## Stack

- Frontend: React, TypeScript (strict), Vite, Tailwind CSS, Motion, Lucide React
- Backend: Python 3.14, Flask
- Database: PostgreSQL (Neon)
- Hosting: two Vercel projects (`frontend/` and `backend/`)
- Development machine: Windows, PowerShell

## Structure

- `frontend/src/`: `app/`, `features/<name>/`, `components/ui/`, `lib/`, `styles/`
- `backend/app/`: one folder per feature (routes, service, schemas), plus `models/` and `core/`
- `backend/index.py` is the Vercel entry point and exposes `app`

## Architecture decisions

- The browser calls only relative `/api/...` URLs. Vite proxies them locally; a Vercel rewrite forwards them in production.
- Authentication uses server-side sessions in HttpOnly, Secure, SameSite cookies. Never store tokens in localStorage.
- Store each event's local date, optional time and IANA time zone.
- Calculate elapsed time in the browser with the Temporal API and a polyfill.
- Every event query is filtered by the logged-in user.

## How to work

- Act as a mentor. Explain the plan, the code and any errors in plain language.
- Build only the phase or feature asked for.
- Show a plan and wait for approval before creating or editing files.
- Never change unrelated files.
- Test each feature and report the real results before calling it done.
- Keep secrets in environment variables. Never commit `.env` files.
- Do not commit, push or deploy without approval.

## Design

Premium, minimal dark UI: warm near-black, off-white text, one amber accent, a serif display face for large numbers and a clean sans for the interface. Subtle motion that respects reduced-motion settings. Fully responsive. No purple gradients or heavy glass effects.

## Roadmap

0. Setup, health-check API, early deploy
1. Design tokens and time engine
2. Database and authentication
3. Event create, read, update, delete
4. Dashboard and motion
5. Time Rings and milestones
6. Password reset, accessibility, performance, security review
