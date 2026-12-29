# Job Tracker – Backend

A small FastAPI app that stores job applications in PostgreSQL.

## How the files fit together

```
.env ─► config.py ─► database.py ─┬─► dependencies.py ─► main.py (routes)
                                  │                          ▲
                                  └──────────────────────────┤
                         models.py ──────────────────────────┤
                         schemas.py  (used by routers/jobs.py)
```

| File | What it does (in one line) |
|---|---|
| `.env` | Holds secrets, e.g. `DATABASE_URL`. Never committed to git. |
| `app/config.py` | Reads `.env` and exposes it as `settings.database_url`. |
| `app/database.py` | Uses that URL to open the connection (`engine`) and create database sessions (`SessionLocal`). |
| `app/models.py` | Describes the **database table** (`Job` → `jobs` table: id, company, role, status, priority, notes). |
| `app/dependencies.py` | Defines `get_db()`: opens a database session for one request and always closes it afterwards. Routes ask for it with `Depends(get_db)`. |
| `app/schemas.py` | Describes the **API data**: what a request must contain (`JobCreate`), what a status-only update contains (`JobStatusUpdate`), and what a response looks like (`JobOut`). |
| `app/routers/jobs.py` | All the `/jobs` routes (create, list, stats, get, update, patch, delete). Uses `get_db` for the session and `get_job_or_404` to fetch a job or return 404. |
| `app/main.py` | The entry point. Creates the FastAPI app, creates any missing tables on startup, plugs in the jobs router, and defines `/` and `/health/db`. |

## The flow, step by step

1. **Start**: you run `uvicorn app.main:app --reload`. Python loads `main.py`.
2. **Config**: `main.py` imports `database.py`, which imports `config.py`. `config.py` reads `DATABASE_URL` from `.env`.
3. **Connect**: `database.py` builds the `engine` (the connection to Postgres) from that URL.
4. **Tables**: `main.py` calls `Base.metadata.create_all(engine)`. `Base` comes from `models.py`, so SQLAlchemy sees the `Job` class and creates the `jobs` table if it doesn't exist.
5. **A request arrives** (e.g. `GET /health/db`):
   - FastAPI sees the route has `Depends(get_db)`, so it runs `get_db()` from `dependencies.py` first.
   - `get_db()` creates a session with `SessionLocal()` and hands it to the route as `db`.
   - The route uses `db` (the health check runs `SELECT 1` and returns `{"db": 1}` if Postgres answers).
   - When the response is sent, the `finally` block in `get_db()` closes the session, even if an error happened.
6. **Saving jobs** (`POST /jobs`):
   - A client sends JSON → `schemas.JobCreate` **validates** it (e.g. priority must be 1–5, status must be applied/interview/offer).
   - The route turns it into a `models.Job` row and saves it using the `db` session from `get_db`.
   - The saved row is returned as `schemas.JobOut` (same fields plus `id`) with status `201`.
7. **Single-job routes** (`GET`/`PUT`/`PATCH`/`DELETE /jobs/{job_id}`): each calls the helper `get_job_or_404`, which looks the job up by primary key and raises a `404 "Job Not Found"` if it doesn't exist.

## Routes

| Route | Purpose |
|---|---|
| `GET /` | Simple check that the API is up → `{"status": "ok"}`. |
| `GET /health/db` | Checks the database connection → `{"db": 1}`. If this fails, the problem is the DB URL, driver or Postgres, not the API. |
| `POST /jobs` | Create a job from a `JobCreate` body. Returns the new `JobOut` with `201`. |
| `GET /jobs` | List jobs, ordered by id. Optional query params: `status` (exact match), `min_priority` (1–5, returns jobs with priority ≥ this), `limit` (1–100, default 10), `offset` (≥ 0, default 0). Example: `/jobs?status=applied&min_priority=2&limit=20`. |
| `GET /jobs/stats` | Count of jobs per status, e.g. `{"applied": 3, "interview": 1}`. Declared before `/jobs/{job_id}` so "stats" isn't mistaken for an id. |
| `GET /jobs/{job_id}` | Get one job, or `404`. |
| `PUT /jobs/{job_id}` | Replace all fields (company, role, status, priority, notes) using a `JobCreate` body. `404` if missing. |
| `PATCH /jobs/{job_id}` | Update only the status, using a `JobStatusUpdate` body. `404` if missing. |
| `DELETE /jobs/{job_id}` | Delete a job. Returns `204` with no body, or `404` if missing. |

## models vs schemas (the easy-to-mix-up part)

- **models.py** = how data is stored in the **database**.
- **schemas.py** = how data travels in and out of the **API**.

They look similar on purpose, but they have different jobs. Models talk to Postgres. Schemas talk to the client and check its input.

## Running it

```
pip install -r requirements.txt    # or install fastapi, uvicorn, sqlalchemy, pydantic-settings and a Postgres driver
uvicorn app.main:app --reload
```

Run the command from the `backend/` folder so `.env` and the `app` package are found. Then open http://127.0.0.1:8000/ (should return `{"status": "ok"}`), http://127.0.0.1:8000/health/db (should return `{"db": 1}`) or http://127.0.0.1:8000/docs.

## Notes

- `backend/.env` and `backend/.venv/` are listed in `.gitignore`.
- The `practice_*.py`, `fastapi_basics.py` and `try_pydantic.py` files are learning exercises, not part of the app flow.
