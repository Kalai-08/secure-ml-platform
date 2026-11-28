# Secure ML Prediction Platform

A full-stack web app where authenticated users run ML predictions (breast tumor: benign vs malignant) behind a hardened API: password hashing, JWT auth, role-based access control, audit logging and login lockout.

> Built as a learning project: secure backend first, ML model second. The model is a simple baseline; the focus is the security of the platform around it.

## Features

- **Auth:** register / login with argon2 password hashing and short-lived JWT access tokens
- **RBAC:** `viewer`, `analyst`, `admin`. Only analyst/admin can call `/predict`; only admin can list users
- **Audit log:** register, login (success and failure), blocked logins, predictions and admin actions are recorded (event, user, email, IP, success)
- **Login lockout:** 5 failed logins per email (20 per IP) in 15 minutes returns HTTP 429
- **No user enumeration:** same error for unknown email and wrong password, dummy-hash timing equalisation
- **Input validation:** Pydantic schemas with range checks on prediction inputs
- **Frontend:** React (Vite) with login, register, prediction form and an admin users page
- **Tests:** 19 pytest tests (auth, RBAC, predict, lockout) on in-memory SQLite

## Tech stack

| Layer | Tech |
|---|---|
| Backend | FastAPI, SQLAlchemy 2, Pydantic v2, argon2-cffi, PyJWT |
| ML | scikit-learn (StandardScaler + LogisticRegression), joblib |
| Database | PostgreSQL 17 (Docker), SQLite for tests |
| Frontend | React + Vite |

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

### 1. Database

Create a `.env` in the repo root:

```
POSTGRES_PASSWORD=<generate a strong password>
```

Generate one with `python -c "import secrets; print(secrets.token_urlsafe(24