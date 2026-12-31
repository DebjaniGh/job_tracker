import type { Job, JobInput, JobStatus } from "../types";

const API_URL = import.meta.env.VITE_API_URL;

export async function fetchJobs(): Promise<Job[]> {
  const res = await fetch(`${API_URL}/jobs`);
  // fetch doesn't fail on 404 or 500, it fails only on network failure, so check res.ok yourself
  if (!res.ok) throw new Error("Failed to load jobs.");
  return res.json();
}

export async function createJob(input: JobInput): Promise<Job> {
  const res = await fetch(`${API_URL}/jobs`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

  if (!res.ok) throw new Error("Failed to create job");
  return res.json();
}

export async function updateJobStatus(
  id: number,
  status: JobStatus,
): Promise<Job> {
  const res = await fetch(`${API_URL}/jobs/${id}/status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });

  if (!res.ok) throw new Error("Failed to update job");
  return res.json();
}

export async function deleteJob(id: number): Promise<void> {
  // res.json is not called here because delete gives 204 response which doesn't have any body
  const res = await fetch(`${API_URL}/jobs/${id}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error("Failed to delete job");
}
