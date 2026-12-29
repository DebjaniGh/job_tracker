export type Job = {
  id: number;
  company: string;
  role: string;
  status: "applied" | "interview" | "offer";
  priority: number;
  notes: string | null;
};
