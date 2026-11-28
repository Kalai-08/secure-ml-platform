# Threat Model: Secure ML Prediction Platform

## 1. What we protect (assets)
- User accounts and password hashes
- JWT access tokens
- Prediction data and the ML model
- Audit logs (evidence of what happened)

## 2. Who might attack (actors)
- Anonymous internet user (no account)
- Registered low-privilege user (viewer) trying to do admin things
- Attacker with a stolen token or leaked database

## 3. Threats and mitigations

| # | Threat | Example | Mitigation (implemented) |
|---|--------|---------|--------------------------|
| 1 | Password theft from DB leak | Attacker reads the users table | Passwords hashed with **argon2**, never stored in plain text |
| 2 | Brute-force or credential guessing | Many login attempts | Lockout: 5 failed logins per email (or 20 per IP) in 15 minutes returns HTTP 429 with `Retry-After`. Counted from the audit log, blocks are logged as `login_blocked` |
| 3 | User enumeration | Timing or message difference reveals which emails exist | Dummy-hash verification when the user is not found, identical error message |
| 4 | Privilege escalation at signup | Sending `"role": "admin"` in register | Role is never read from the request, default is `viewer` |
| 5 | Accessing admin APIs as a normal user | viewer calls `/admin/users` | **RBAC**: `require_roles(Role.admin)`, role read from the DB on every request |
| 6 | Token forgery or tampering | Edit the JWT payload | HS256 signature check, algorithms pinned, `exp`, `sub`, `iat` required |
| 7 | Stolen token reuse | Token leaked from a log | Short expiry (`exp`), token never logged |
| 8 | Role change not taking effect | Demoted user keeps old role in token | Role is **not** in the token, loaded fresh from the DB |
| 9 | No evidence after an incident | Cannot tell who did what | **Audit log**: event, user, email, IP, success flag, detail |
| 10 | Cross-origin abuse | Unknown website calls the API from a browser | CORS allows only `CORS_ORIGINS` from settings |
| 11 | Invalid or malicious input | Bad email, short password | Pydantic validation (EmailStr, password 8 to 128 chars) |
| 12 | Malformed or extreme ML input | Negative or huge feature values | Pydantic range checks on `/predict`, role check (analyst/admin only), every prediction audit-logged |
| 13 | Database reachable from the network | Another device on the same WiFi connects to Postgres | Docker Compose binds Postgres to `127.0.0.1` only; password required |
| 14 | Secrets leaked through Git | `.env` or the dev database committed | `.env`, `*.db` and the model file are git-ignored; secrets generated with `secrets`; an exposed secret is rotated |
| 15 | Malicious model file | A tampered `model.joblib` runs code when loaded | Model is not committed or uploadable, it is generated locally by `train.py` |
| 16 | Excessive data in responses and logs | Password hash or tumor values leaked | `UserOut` never includes the hash; audit log stores only the prediction label, not the input values |
| 17 | Insecure startup defaults | Database started without a password | Compose refuses to start unless `POSTGRES_PASSWORD` is set |

## 4. Not yet covered (known gaps / future work)
- Login rate limiting or account lockout
- Token revocation and refresh tokens
- HTTPS enforcement (needed in deployment)
- Secrets in a proper secret manager (not a local `.env`)
- Input validation on the ML predict endpoint
- Dependency vulnerability scanning
- JWT is kept in `sessionStorage` (readable by injected scripts); an httpOnly cookie with CSRF protection would be safer
- `/auth/register` returns 409 for an existing email, which reveals registered emails; a generic response with email verification would avoid this
- No refresh tokens or token revocation
- No database migrations (Alembic); tables come from `create_all`
- No security headers (CSP, HSTS) and no HTTPS in local development
- An earlier `dev.db` (test data only) was tracked in Git and is still in the history

## 5. Assumptions
- The app is deployed behind HTTPS.
- `SECRET_KEY` is long, random and kept out of Git.