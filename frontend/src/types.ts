export type JobStatus = "applied" | "interview" | "offer";

export type Job = {
  id: number;
  company: string;
  role: string;
  status: JobStatus;
  priority: number;
  notes: string | null;
};

export type JobInput = {
  company: string;
  role: string;
  status?: JobStatus;
  priority?: number;
  notes?: string | null;
};

export type BoardCol = {
  id: JobStatus;
  title: string;
};
