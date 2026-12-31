import { useQuery } from "@tanstack/react-query";
import { fetchJobs } from "./api/jobs";
import "./App.css";
import { Board } from "./Board";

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

  return <Board jobs={jobs} />;
}

export default App;
