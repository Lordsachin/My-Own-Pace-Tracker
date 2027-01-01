# Time Since

A minimalist web app that tracks important life events and shows how much time has passed since each one.

This README covers **Phase 0 (Project Setup)**: a React + TypeScript page that calls a Flask health-check endpoint (`/api/health`) and displays whether the API is reachable.

## Structure

- `backend/` — Flask API with an app factory, `GET /api/health`, `index.py` Vercel entry point, `.python-version`, `requirements.txt`, and `tests/`.
- `frontend/` — Vite + React + TypeScript (strict) + Tailwind CSS app with a dev proxy forwarding `/api` requests to the local Flask server.

## Prerequisites

- **Node.js** (with `npm`)
- **Python 3.14**

> **Note (Windows PowerShell):** If `python` launches the Microsoft Store alias instead of Python 3.14, use the full path to your Python 3.14 executable (for example, `C:\Users\HP\AppData\Local\Python\bin\python.exe`) when creating the virtual environment.

## Running Locally (PowerShell)

Open two PowerShell terminals: one for the backend and one for the frontend.

### 1. Backend (Flask)

```powershell
cd backend

# Create the virtual environment (only needed once)
# Replace the path below if your Python 3.14 binary is installed elsewhere
& "C:\Users\HP\AppData\Local\Python\bin\python.exe" -m venv .venv

# Install dependencies
.\.venv\Scripts\python.exe -m pip install -r requirements.txt

# Run the Flask development server on http://127.0.0.1:5000
.\.venv\Scripts\flask.exe --app index:app run --debug --port 5000
```

You can verify the endpoint directly at `http://127.0.0.1:5000/api/health` — it should return `{"status":"ok"}`.

### 2. Frontend (Vite + React)

```powershell
cd frontend

# Install dependencies (only needed once)
npm install

# Start the Vite dev server on http://localhost:5173
npm run dev
```

Open `http://localhost:5173` in your browser. Vite proxies `/api/*` requests to `http://127.0.0.1:5000`.

## Testing & Building

### Backend test

```powershell
cd backend
.\.venv\Scripts\pytest.exe
```

### Frontend type check & production build

```powershell
cd frontend
npm run typecheck
npm run build
```
