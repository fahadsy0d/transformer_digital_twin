import { useEffect, useState } from "react";
import Cards from "./components/Cards";
import Graphs from "./components/Graphs";

// Define the shape of a single metric data point
interface TransformerMetrics {
  timestamp: string;
  top_oil_temp: number;
  hot_spot_temp: number;
  load_factor: number;
}

function App() {
  // Store the full historical array returned by /history
  const [history, setHistory] = useState<TransformerMetrics[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const response = await fetch("http://localhost:8000/history");
        if (!response.ok) throw new Error("Server communication issue");
        
        const data: TransformerMetrics[] = await response.json();
        setHistory(data);
        setError(null);
      } catch (err) {
        console.error("Error fetching history:", err);
        setError("Failed to stream data from Digital Twin.");
      }
    };

    // 1. Fetch immediately when the component mounts
    fetchHistory();

    // 2. Poll the history endpoint every 1000ms (1 second)
    const interval = setInterval(fetchHistory, 1000);

    // 3. Clean up the interval if the user navigates away or component unmounts
    return () => clearInterval(interval);
  }, []);

  // Get the absolute latest data point from the end of our history array
  const latestData = history.length > 0 ? history[history.length - 1] : null;

  return (
    <div className="p-4 bg-emerald-400  gap-4">
      <div className="p-4 bg-stone-900 rounded-xl shadow border border-stone-500 ">
        <p className="text-emerald-400 font-bold">Transformer Digital Twin</p>
        <p className="p-4 text-stone-100 font-semibold text-xs">transformer_1</p>
        
        <div className="p-4 bg-stone-200 rounded text-sm text-stone-800 ">
          <p className="p-4">// Automatically feeds the newest real-time tick to your cards</p>
          <p className="p-4 border border-stone-500  rounded-xl shadow font-bold text-center ">{latestData?.timestamp}</p>
          {error && (
            <p className="text-red-500 font-medium ">{error}</p>
          )}

          {latestData ? (<>
          <div className="grid grid-cols-12 gap-4">
            
            <Cards  dataName ={"top_oil_temp"} data={latestData.top_oil_temp} />
            <Cards  dataName ={"hot_spot_temp"} data={latestData.hot_spot_temp} />
            <Cards  dataName ={"load_factor"} data={latestData.load_factor} />
          </div> <div>
            <Graphs />
          </div>
          </>) : (
            <p className="text-stone-500 animate-pulse">
              Waiting for real-time simulation feed...
            </p>
            
          )}
        </div>
      </div>
    </div>
  );
}

export default App;