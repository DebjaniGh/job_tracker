import React, { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { Job, JobStatus, BoardCol } from "./types";
import { createJob, updateJobStatus } from "./api/jobs";
import { BoardColumn } from "./BoardColumn";

const COLUMNS: BoardCol[] = [
  { id: "applied", title: "Applied" },
  { id: "interview", title: "Interview" },
  { id: "offer", title: "Offer" },
];

export function Board({ jobs }: { jobs: Job[] }) {
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");

  const queryClient = useQueryClient();

  /** invalidateQueries marks everything cached under ["jobs"] as stale and refetches it,
   * so the list updates by itself.
   */
  const refresh = () => {
    queryClient.invalidateQueries({
      queryKey: ["jobs"],
    });
  };

  /** onSuccess runs after server confirms */
  const addJob = useMutation({
    mutationFn: createJob,
    onSuccess: refresh,
  });

  const handleAddJob = () => {
    if (!company.trim() || !role.trim()) return;
    addJob.mutate({ company: company.trim(), role: role.trim() });
    setCompany("");
    setRole("");
  };

  // optimistic update
  const moveJob = useMutation({
    /** mutationFn only accepts a single variable argument, so multiple values are bundled into an object */
    mutationFn: ({ id, status }: { id: number; status: JobStatus }) => {
      return updateJobStatus(id, status);
    },

    onMutate: async ({ id, status }) => {
      // stops any refetch already in flight
      await queryClient.cancelQueries({ queryKey: ["jobs"] });

      /** getQueryData reads the current cache.
       * we keep it as previous, and return { previous } passes it on as context for onError. */
      const previous = queryClient.getQueryData<Job[]>(["jobs"]);

      // writes the cache directly. Every component using ["jobs"] re-renders at once,
      queryClient.setQueryData<Job[]>(["jobs"], (old) =>
        old?.map((j) => (j.id === id ? { ...j, status } : j)),
      );
      return { previous };
    },

    // put the saved copy back (the card jumps back)
    onError: (_err, _vars, context) => {
      queryClient.setQueryData(["jobs"], context?.previous);
    },

    // runs after success or failure; refetch from server
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
    },
  });

  // capture the id of the job being dragged
  const handleDragStart = (e: React.DragEvent, jobId: number) => {
    e.dataTransfer.setData("jobId", String(jobId));
  };

  // allow the column to accept the drop
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  // update the status of the job being dropped
  const handleDrop = (e: React.DragEvent, targetColId: JobStatus) => {
    const jobId = Number(e.dataTransfer.getData("jobId"));
    const job = jobs.find((job) => job.id === jobId);
    if (!job || job.status === targetColId) return; // dropped in same column
    moveJob.mutate({ id: jobId, status: targetColId });
  };

  return (
    <div className="kanban-board">
      {/* ask user input for new job applied */}
      <div className="task-inp">
        <input
          type="text"
          placeholder="Enter company name"
          value={company}
          onChange={(e) => setCompany(e.target.value)}
        />
        <input
          type="text"
          placeholder="Enter role name"
          value={role}
          onChange={(e) => setRole(e.target.value)}
        />
        <button onClick={handleAddJob}>Add Job</button>
      </div>

      {/* render the columns */}
      <div className="col-container">
        {COLUMNS.map((col) => {
          const jobsForCol = jobs.filter((job) => job.status === col.id);

          return (
            <BoardColumn
              key={col.id}
              column={col}
              jobs={jobsForCol}
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              onDragStart={handleDragStart}
            />
          );
        })}
      </div>
    </div>
  );
}
