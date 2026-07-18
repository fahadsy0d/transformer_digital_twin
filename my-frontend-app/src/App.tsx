import { EmptyState } from "./components/EmptyState";
import { ChartSkeleton } from "./components/ChartSkeleton";
import { Header } from "./components/Header";
import { StaleBanner } from "./components/StaleBanner";
import { StatCard, StatCardSkeleton } from "./components/StatCard";
import { StatusFooter } from "./components/StatusFooter";
import { TrendCharts } from "./components/TrendCharts";
import { useTransformerFeed } from "./hooks/useTransformerFeed";
import { getTrend } from "./lib/format";

const TRANSFORMER_ID = "transformer_1";

function App() {
  const { history, latest, previous, connection, msSinceUpdate } = useTransformerFeed();

  const isLoading = connection === "loading";
  const hasReading = latest !== null;

  return (
    <div className="min-h-screen bg-canvas px-4 py-6 font-sans text-ink sm:px-6 sm:py-10">
      <div className="mx-auto flex max-w-5xl flex-col gap-5 rounded-2xl border border-divider bg-panel p-5 shadow-2xl sm:p-6">
        <Header transformerId={TRANSFORMER_ID} connection={connection} />

        {connection === "stale" && hasReading && <StaleBanner msSinceUpdate={msSinceUpdate} />}

        {isLoading ? (
          <>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <StatCardSkeleton />
              <StatCardSkeleton />
              <StatCardSkeleton />
            </div>
            <ChartSkeleton />
          </>
        ) : !hasReading || !latest ? (
          <EmptyState connection={connection} />
        ) : (
          <>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <StatCard
                metric="top_oil_temp"
                value={latest.top_oil_temp}
                trend={getTrend(latest.top_oil_temp, previous?.top_oil_temp)}
              />
              <StatCard
                metric="hot_spot_temp"
                value={latest.hot_spot_temp}
                trend={getTrend(latest.hot_spot_temp, previous?.hot_spot_temp)}
              />
              <StatCard
                metric="load_factor"
                value={latest.load_factor}
                trend={getTrend(latest.load_factor, previous?.load_factor)}
              />
            </div>

            <div className="p-4 border rounded-md border-stone-600">
              <TrendCharts history={history} />
            </div>
          </>
        )}

        <StatusFooter
          connection={connection}
          lastTimestamp={latest?.timestamp}
          msSinceUpdate={msSinceUpdate}
        />
      </div>
    </div>
  );
}

export default App;
