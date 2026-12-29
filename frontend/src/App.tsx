import { useQuery } from "@tanstack/react-query";
import { fetchJobs } from "./api/jobs";
import "./App.css";

function App() {
  const {
    data: jobs,
    isPending,
    isError,
    error,
  } = useQuery({
    queryKey: ["jobs"],
    queryFn: fetchJobs,
  });

  if (isPending) return <p>Loading ...</p>;
  if (isError) return <p>{error.message}</p>;

  return (
    <>
      <ul>
        {jobs.map((job) => (
          <li key={job.id}>
            {job.company} - {job.role} - {job.status}
          </li>
        ))}
      </ul>
    </>
  );
}

export default App;
