# Secure ML Prediction Platform

A full-stack web app where authenticated users run ML predictions (breast tumor: benign vs malignant) behind a hardened API: password hashing, JWT auth, role-based access control, audit logging and login lockout.

> Built as a learning project: secure backend first, ML model second. The model is a simple baseline; the focus is the security of the platform around it. Not a medical tool.

## Live demo

**App:** https://secure-ml-platform-1.onrender.com

Demo account (analyst role, can run predictions):

| Email | Password |
|---|---|
| test@example.com | 11111111 |

> Hosted on free tiers: the first request after idle can take 30-60 seconds while the server wakes up. This is a public demo account; do not enter real data. Admin features are not available to it.

## Features

- **Auth:** register / login with argon2 password hashing and short-lived JWT access tokens (15 minutes)
- **RBAC:** `viewer`, `analyst`, `admin`. Only analyst/admin can call `/predict`; only admin can list users and change roles
- **First admin:** the first registered account becomes admin; every later account starts as `viewer`. Admins assign roles from the UI (they cannot change their own role)
- **Audit log:** register, login (success and failure), blocked logins, predictions, user listing and role changes are recorded (event, user, email, IP, detail)
- **Login lockout:** 5 failed logins per email (20 per IP) in 15 minutes returns HTTP 429 with `Retry-After`
- **No user enumeration:** same error for unknown email and wrong password, dummy-hash timing equalisation
- **Input validation:** Pydantic schemas with range checks on prediction inputs
- **Frontend:** React (Vite) with login, register, prediction form and an admin page with a per-user role selector
- **Tests:** pytest suite (auth, RBAC, role management, predict, lockout) on in-memory SQLite

## Tech stack

| Layer | Tech |
|---|---|
| Backend | FastAPI, SQLAlchemy 2, Pydantic v2, argon2-cffi, PyJWT |
| ML | scikit-learn (StandardScaler + LogisticRegression), joblib |
| Database | PostgreSQL 17 (Docker locally, Neon in production), SQLite for tests |
| Frontend | React + Vite |
| Hosting | Render (API and static site), Neon (database) |

## Project structure

```
backend/
  app/
    core/        config, database, security (argon2, JWT), audit, ratelimit
    models/      User, Role, AuditLog
    routes/      auth, admin, predict
    schemas/     Pydantic request/response models
    ml/          train.py, predictor.py (model.joblib is generated, not committed)
  tests/
frontend/        React app
docs/            threat-model.md
docker-compose.yml
```

## Getting started (Windows PowerShell)

Requirements: Python 3.12+, Node 20+, Docker.

### 1. Database

Create a `.env` in the repo root:

```
POSTGRES_PASSWORD=<generate a strong password>
```

Generate one with `python -c "import secrets; print(secrets.token_urlsafe(24))"`, then start PostgreSQL:

```powershell
docker compose up -d
docker compose ps
```

### 2. Backend

Create `backend/.env`:

```
SECRET_KEY=<generate with: python -c "import secrets; print(secrets.token_urlsafe(48))">
DATABASE_URL=postgresql+psycopg://secureml:<POSTGRES_PASSWORD>@127.0.0.1:5432/secureml
ACCESS_TOKEN_EXPIRE_MINUTES=15
```

Then:

```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python -m app.ml.train        # creates app/ml/model.joblib
uvicorn app.main:app --reload
```

The API runs on http://127.0.0.1:8000 and serves interactive Swagger docs at `/docs` locally. Check `http://127.0.0.1:8000/health`.

### 3. Frontend

Create `frontend/.env`:

```
VITE_API_URL=http://127.0.0.1:8000
```

Then:

```powershell
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 and register. **The first account you create becomes admin.**

### 4. Tests

```powershell
cd backend
pytest -v
```

## API overview

| Method and path | Role | Purpose |
|---|---|---|
| GET /health | none | Health check |
| POST /auth/register | none | Create a user (first user becomes admin, others viewer) |
| POST /auth/login | none | Get a JWT; 429 when locked out |
| POST /predict | analyst, admin | Validated prediction with label and probability |
| GET /admin/users | admin | List users |
| PATCH /admin/users/{id}/role | admin | Change a user's role |

Protected endpoints need `Authorization: Bearer <token>`.

## Security notes

- Passwords are hashed with argon2; plain passwords are never stored or logged.
- JWT (HS256) is signed with `SECRET_KEY` from the environment and expires after 15 minutes.
- Roles are enforced on the server by `require_roles(...)` and read from the database on every request, so role changes apply immediately. Hiding buttons in the UI is only convenience.
- Lockout and rate limits are computed from the audit log; the login route checks lockout before verifying the password.
- CORS allows only the configured frontend origin, with methods GET, POST, PATCH.
- `model.joblib` is generated during setup and never committed, because loading a pickle can execute code.
- `.env` files are git-ignored. Any secret that has been shown in a screenshot or chat must be rotated.
- A fuller analysis is in [docs/threat-model.md](docs/threat-model.md).

## Deployment (free tier)

| Part | Platform | Settings |
|---|---|---|
| Database | Neon (PostgreSQL) | Direct connection string: `postgresql+psycopg://...?sslmode=require` |
| API | Render Web Service | Root `backend`; build `pip install -r requirements.txt && python -m app.ml.train`; start `uvicorn app.main:app --host 0.0.0.0 --port $PORT` |
| Frontend | Render Static Site | Root `frontend`; build `npm install && npm run build`; publish `dist` |

**API environment variables:** `DATABASE_URL`, `SECRET_KEY` (new, never reused from local), `ACCESS_TOKEN_EXPIRE_MINUTES=15`, `CORS_ORIGIN` as a JSON list, e.g. `["https://your-frontend.onrender.com"]`.

**Frontend environment variable:** `VITE_API_URL` = the API URL, no trailing slash (baked in at build time, so changing it needs a rebuild).

Notes:

- `model.joblib` is not in Git, so it is trained during the build.
- Register the first account right after deploying: it becomes admin.
- Free tiers sleep when idle and Render's filesystem is ephemeral; the database lives on Neon.
- HTTPS is provided by Render; Neon requires `sslmode=require`.

## Limitations

- The model uses only 4 of the 30 breast-cancer features and is a learning demo, not a medical tool.
- Free hosting sleeps when idle, so the first request after a pause is slow.
- No refresh tokens, token revocation, email verification or password reset.
- The JWT is kept in `sessionStorage`, which scripts could read if an XSS bug ever existed.
- No rate limit on `/predict`; the audit log has no viewer in the UI; no CI pipeline yet.
