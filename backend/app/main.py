from fastapi import FastAPI

app = FastAPI()

from app.database import engine
from app.models import Base

Base.metadata.create_all(bind=engine)

@app.get("/")
def home():
    return {"status": "ok"}
