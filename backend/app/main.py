from fastapi import FastAPI, Depends
from sqlalchemy import text
from sqlalchemy.orm import Session
from app.dependencies import get_db

app = FastAPI()

from app.database import engine
from app.models import Base

Base.metadata.create_all(bind=engine)

@app.get("/")
def home():
    return {"status": "ok"}

@app.get("/health/db")
def db_chk(db: Session = Depends(get_db)):
    return {"db": db.execute(text("SELECT 1")).scalar()}