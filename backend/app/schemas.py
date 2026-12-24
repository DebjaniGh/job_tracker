# this file describes what the API accepts and returns.
from typing import Literal
from pydantic import BaseModel, Field 

class JobCreate(BaseModel):
    company: str = Field(min_length=1, max_length=100)
    role:str = Field(min_length=1)
    status: Literal["applied", "interview", "offer"] = "applied"
    priority: int = Field(default=1, ge=1, le=5)

class JobOut(JobCreate):
    id: int



