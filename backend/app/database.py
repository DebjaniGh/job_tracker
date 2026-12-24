# this file sets up the connection to Postgres.
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.config import settings

# the engine manages the actual connections to the database (created once).
engine = create_engine(settings.database_url)

# a factory: calling SessionLocal() gives a new session (a "conversation"
# with the DB where you query, add and commit changes).
SessionLocal = sessionmaker(bind=engine)
