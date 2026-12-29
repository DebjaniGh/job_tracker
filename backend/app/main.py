# entry point: uvicorn runs this file ("app.main:app").
from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.orm import Session
from app.dependencies import get_db
from app.routers import jobs

app = FastAPI()
app.add_middleware(CORSMiddleware, allow_origins=["http://localhost:5173"], allow_methods=["*"], allow_headers=["*"])

from app.database import engine
from app.models import Base

# creates any tables that don't exist yet (does nothing for existing ones,
# so it won't pick up column changes on an existing table).
Base.metadata.create_all(bind=engine)

# plugs in all the /jobs routes defined in routers/jobs.py.
app.include_router(jobs.router)

@app.get("/")
def home():
    return {"status": "ok"}

# checks the DB connection: returns {"db": 1} if Postgres answers.
@app.get("/health/db")
def db_chk(db: Session = Depends(get_db)):
    # text() marks a raw SQL string; scalar() returns the first value (1).
    return {"db": db.execute(text("SELECT 1")).scalar()}
