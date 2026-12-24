# this file describes what's stored in the database.
from sqlalchemy import String
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column

# the parent class that every table class inherits from.
class Base(DeclarativeBase):
    pass

class Job(Base):
    __tablename__ = "jobs" # table's name in Postgres.

    id: Mapped[int] = mapped_column(primary_key=True) # an integer col
    company: Mapped[str] = mapped_column(String(100)) # a text col
    role: Mapped[str]
    status: Mapped[str] = mapped_column(default="applied")
    priority: Mapped[int] = mapped_column(default=1)
    notes: Mapped[str|None] = mapped_column(default=None)