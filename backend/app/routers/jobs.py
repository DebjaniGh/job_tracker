# this file holds all the /jobs routes (create, list, get, update, delete).
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.dependencies import get_db
from app.models import Job
from app.schemas import JobCreate, JobOut, JobStatusUpdate

# every route below gets the "/jobs" prefix; tags group them in /docs.
router = APIRouter(prefix="/jobs", tags=["jobs"])

# helper (not a route): fetch a job by id or stop with a 404.
# reused by get, update and delete so the check is written once.
def get_job_or_404(job_id: int, db: Session = Depends(get_db)) -> Job:
    job = db.get(Job, job_id)  # look up by primary key; None if not found
    if job is None:
        raise HTTPException(status_code=404, detail="Job Not Found")
    return job


# POST /jobs: `data` is validated by JobCreate before this code runs.
@router.post("", response_model=JobOut, status_code=201)
def create_job(data: JobCreate, db: Session = Depends(get_db)):
    job = Job(**data.model_dump())  # schema -> dict -> database model
    db.add(job)       # stage the new row
    db.commit()       # save it to Postgres
    db.refresh(job)   # reload it so the generated id is filled in
    return job        # response_model turns it into JobOut


# GET /jobs or GET /jobs?status=applied&min_priority=2
@router.get("", response_model=list[JobOut])
def list_jobs(
    status: str | None = None, 
    min_priority:int | None = Query(default=None, ge=1, le=5), 
    limit: int = Query(default=10, ge=1, le=100),
    offset:int = Query(default=0, ge=0),
    db: Session = Depends(get_db)):

    query = select(Job)                          # SELECT * FROM jobs
    if status:
        query = query.where(Job.status == status)
    if min_priority is not None:
        query = query.where(Job.priority >= min_priority)  # add WHERE only if given
    query = query.order_by(Job.id).offset(offset).limit(limit)
    return db.scalars(query).all()               # run it, return Job objects

#GET /jobs/stats
@router.get("/stats")
def get_stats(db: Session = Depends(get_db)):
    jobs = db.scalars(select(Job)).all()     # result of `SELECT * FROM jobs` returnned in a Python list
    res = {}
    for job in jobs:
        res[job.status] = res.get(job.status, 0) + 1
    return res


# GET /jobs/{job_id}
@router.get("/{job_id}", response_model=JobOut)
def get_job(job_id: int, db: Session = Depends(get_db)):
    return get_job_or_404(job_id, db)


# PUT /jobs/{job_id}: replaces all fields with the new values.
@router.put("/{job_id}", response_model=JobOut)
def update_job(job_id: int, data: JobCreate, db: Session = Depends(get_db)):
    job = get_job_or_404(job_id, db)
    job.company = data.company
    job.role = data.role
    job.status = data.status
    job.priority = data.priority
    job.notes = data.notes
    db.commit()      # SQLAlchemy notices the changed fields and updates the row
    db.refresh(job)
    return job


#PATCH /jobs/{job_id}: replace a field with new value
@router.patch("/{job_id}/status", response_model=JobOut)
def update_job_status(job_id: int, data: JobStatusUpdate, db: Session = Depends(get_db)):
    job = get_job_or_404(job_id, db)
    job.status = data.status
    db.commit()
    db.refresh(job)
    return job


# DELETE /jobs/{job_id}: 204 means success with no response body.
@router.delete("/{job_id}", status_code=204)
def delete_job(job_id: int, db: Session = Depends(get_db)):
    job = get_job_or_404(job_id, db)
    db.delete(job)
    db.commit()
