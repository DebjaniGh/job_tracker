# this file loads settings (like the database URL) from the .env file.
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    # matched to the DATABASE_URL line in .env (case-insensitive).
    # if it's missing, the app fails at startup with a clear error.
    database_url: str

    # tells pydantic-settings where to read values from.
    # ".env" is relative to the folder you run uvicorn from (backend/).
    model_config = SettingsConfigDict(env_file=".env")

# one shared instance; other files do `from app.config import settings`.
settings = Settings()
