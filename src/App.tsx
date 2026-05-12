import "./App.css";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import Metrics from "./components/metrics";

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Metrics />
    </QueryClientProvider>
  );
}

export default App;
