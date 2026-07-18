import { useEffect, useState  } from "react";
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

interface TransformerMetrics {
  Hour: number;
  Ambient_Temp: number;
  Load_Factor: number;
  P_values: number;
  Top_Oils: number;
  Top_Oils_actual: number;
  Hot_Spots: number;
  Hot_Spots_actual_calc: number;
  Hot_Spots_actual: number;
}


const Graphs = () => {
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
  return (
    <div className="p-4 border border-stone-500 col-span-12 rounded-xl">
      {error && (
            <p className="text-red-500 font-medium ">{error}</p>
          )}
      <ResponsiveContainer width="100%" height={400}>
            <LineChart data={history} margin={{ top: 10, right: 10, left: 0, bottom: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#8ae3b8" />
              <XAxis dataKey="timestamp" />
              <YAxis label={{ value: '°C', angle: -90, position: 'insideLeft' }} />
              <Tooltip />
              <Legend verticalAlign="top" height={36} />
              <Line 
                type="monotone" 
                dataKey="top_oil_temp" 
                name="Top Oil Temp" 
                stroke="#f97316" 
                strokeDasharray="5 5"
                dot={{
                fill: '#f97316',
                }}
              />
              <Line 
                type="monotone" 
                dataKey="hot_spot_temp" 
                name="Hot Spot Temp" 
                stroke="#9066fa" 
                strokeDasharray="5 5"
                dot={{
                fill: '#9066fa',
                }}
              />
              <Line 
                type="monotone" 
                dataKey="load_factor" 
                name="Load Factor" 
                stroke="#9066fa" 
                strokeDasharray="5 5"
                dot={{
                fill: '#9066fa',
                }}
              />
            </LineChart>
          </ResponsiveContainer>
    </div>
  )
}

export default Graphs
