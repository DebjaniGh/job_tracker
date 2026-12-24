# this file holds helpers that FastAPI routes can ask for with Depends(...).
from app.database import SessionLocal

# gives each request its own DB session and always cleans it up.
def get_db():
    db = SessionLocal()   # open a session for this request
    try:
        yield db          # hand it to the route; the route runs here
    finally:
        db.close()        # runs after the response, even if an error happened
