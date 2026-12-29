import type { Job } from "../types";

const API_URL = import.meta.env.VITE_API_URL;

export async function fetchJobs(): Promise<Job[]> {
  const res = await fetch(`${API_URL}/jobs`);
  // fetch doesn't fail on 404 or 500, it fails only on network failure, so check res.ok yourself
  if (!res.ok) throw new Error("Failed to load jobs.");
  return res.json();
}
