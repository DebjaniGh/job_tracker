import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { createJob, deleteJob, fetchJobs } from "./api/jobs";
import "./App.css";

function App() {
  const queryClient = useQueryClient();

  /** invalidateQueries marks everything cached under ["jobs"] as stale and refetches it,
   * so the list updates by itself.
   */
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["jobs"] });

  const {
    data: jobs,
    isPending,
    isError,
    error,
  } = useQuery({
    queryKey: ["jobs"],
    queryFn: fetchJobs,
  });

  /** onSuccess runs after server confirms; */
  const addJob = useMutation({
    mutationFn: createJob,
    onSuccess: refresh,
  });

  const delJob = useMutation({
    mutationFn: deleteJob,
    onSuccess: refresh,
  });

  if (isPending) return <p>Loading ...</p>;
  if (isError) return <p>{error.message}</p>;

  return (
    <div className="jobs-container">
      <button
        onClick={() => addJob.mutate({ company: "Rakuten", role: "SDE 2" })}
        disabled={addJob.isPending}
      >
        Add Test Job
      </button>
      <ul>
        {jobs.map((job) => (
          <li key={job.id} className="job-item">
            {job.company} - {job.role} - {job.status}
            <button
              className="delete-btn"
              onClick={() => delJob.mutate(job.id)}
            >
              {" "}
              Delete Job
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;
