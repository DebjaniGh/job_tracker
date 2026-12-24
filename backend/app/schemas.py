# this file describes what the API accepts and returns.
from typing import Literal
from pydantic import BaseModel, Field, ConfigDict

JobStatus = Literal["applied", "interview", "offer"]

class JobCreate(BaseModel):
    company: str = Field(min_length=1, max_length=100)
    role:str = Field(min_length=1)
    status: JobStatus = "applied"
    priority: int = Field(default=1, ge=1, le=5)
    notes: str | None = None

class JobStatusUpdate(BaseModel):
    status: JobStatus

class JobOut(JobCreate):
    model_config = ConfigDict(from_attributes=True)
    id: int



