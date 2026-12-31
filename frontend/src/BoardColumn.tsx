import type { Job, JobStatus, BoardCol } from "./types";

interface BoardColumnProps {
  column: BoardCol;
  jobs: Job[];
  onDragOver: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent, targetColId: JobStatus) => void;
  onDragStart: (e: React.DragEvent, jobId: number) => void;
}

export function BoardColumn({
  column,
  jobs,
  onDragOver,
  onDrop,
  onDragStart,
}: BoardColumnProps) {
  return (
    <div
      className="board-col"
      onDragOver={onDragOver}
      onDrop={(e) => onDrop(e, column.id)}
    >
      <h3>
        {column.title} - {jobs.length}
      </h3>

      {/* render the jobs */}
      {jobs.map((job) => (
        <div
          key={job.id}
          className="task-card"
          draggable
          onDragStart={(e) => onDragStart(e, job.id)}
        >
          {job.company} - {job.role}
        </div>
      ))}
    </div>
  );
}
