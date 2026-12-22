
import { useCallback, useEffect, useState } from "react";
import Sidebar from "./components/Sidebar";
import StatsCard from "./components/StatsCard";
import URLScanner from "./components/URLScanner";
import ScanHistory from "./components/ScanHistory";
import DistributionChart from "./components/DistributionChart";
import ScanActivityChart from "./components/ScanActivityChart";
import Settings from "./components/Settings";

interface Analytics {
  totalScans: number;
  safeUrls: number;
  threatsDetected: number;
}

function App() {
  const [activePage, setActivePage] = useState("Dashboard");

  const [analytics, setAnalytics] = useState<Analytics>({
    totalScans: 0,
    safeUrls: 0,
    threatsDetected: 0,
  });

  const [loading, setLoading] = useState(true);
  const [analyticsError, setAnalyticsError] = useState("");
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);

  const fetchAnalytics = useCallback(async () => {
    setLoading(true);
    setAnalyticsError("");

    try {
      const response = await fetch(
        "http://localhost:5000/api/analytics"
      );

      if (!response.ok) {
        throw new Error("Unable to load dashboard analytics.");
      }

      const result = await response.json();

      if (!result.data) {
        throw new Error("Invalid analytics response.");
      }

      setAnalytics(result.data);
      setLastUpdated(new Date().toLocaleTimeString());
    } catch (error) {
      console.error("Analytics error:", error);
      setAnalyticsError(
        error instanceof Error
          ? error.message
          : "Something went wrong while loading analytics."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (activePage === "Dashboard") {
      fetchAnalytics();
    }
  }, [activePage, fetchAnalytics]);

  const pageDescriptions: Record<string, string> = {
    "URL Scanner": "Analyze URLs and identify potential phishing threats.",
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="flex min-h-screen">
        <Sidebar
          activePage={activePage}
          setActivePage={setActivePage}
        />

        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8 xl:p-10">
          {activePage === "Dashboard" && (
            <div className="mx-auto max-w-7xl space-y-8">
              <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                <div>
                  <p className="mb-2 text-sm font-medium tracking-wider text-cyan-400">
                    SECURITY OVERVIEW
                  </p>

                  <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                    Dashboard
                  </h1>

                  <p className="mt-2 text-sm text-slate-400">
                    Welcome to PhishGuard Security Platform.
                    Monitor scans and phishing threats from one place.
                  </p>
                </div>

                <button
                  onClick={fetchAnalytics}
                  disabled={loading}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <span className={loading ? "animate-spin" : ""}>
                    ↻
                  </span>
                  {loading ? "Refreshing..." : "Refresh Data"}
                </button>
              </header>

              {analyticsError && (
                <div
                  role="alert"
                  className="flex flex-col justify-between gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="font-medium text-red-400">
                      Unable to load analytics
                    </p>
                    <p className="mt-1 text-sm text-slate-400">
                      {analyticsError}
                    </p>
                  </div>

                  <button
                    onClick={fetchAnalytics}
                    disabled={loading}
                    className="rounded-lg border border-red-500/30 px-4 py-2 text-sm font-medium text-red-400 transition hover:bg-red-500/10 disabled:opacity-50"
                  >
                    Try Again
                  </button>
                </div>
              )}

              {loading && (
                <div className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/50 p-4">
                  <div className="h-5 w-5 animate-spin rounded-full border-2 border-cyan-400 border-t-transparent" />
                  <p className="text-sm text-slate-400">
                    Loading dashboard analytics...
                  </p>
                </div>
              )}

              <section>
                <div className="mb-5 flex items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold text-white">
                      Security Statistics
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">
                      Overview of analyzed URLs
                    </p>
                  </div>

                  {lastUpdated && (
                    <span className="text-right text-xs text-slate-500">
                      Updated {lastUpdated}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                  <StatsCard
                    title="Total Scans"
                    value={analytics.totalScans.toString()}
                    description="URLs scanned so far"
                  />

                  <StatsCard
                    title="Safe URLs"
                    value={analytics.safeUrls.toString()}
                    description="Legitimate URLs detected"
                  />

                  <StatsCard
                    title="Threats Detected"
                    value={analytics.threatsDetected.toString()}
                    description="Potential phishing URLs"
                  />
                </div>
              </section>

              <section>
                <div className="mb-5">
                  <h2 className="text-lg font-semibold text-white">
                    Scan Analytics
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    URL classification and recent scanning activity
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                  <DistributionChart
                    safeUrls={analytics.safeUrls}
                    threatsDetected={analytics.threatsDetected}
                  />

                  <ScanActivityChart />
                </div>
              </section>

              <footer className="border-t border-slate-800 pt-5 text-center text-xs text-slate-600">
                PhishGuard · AI-Powered Security Platform
              </footer>
            </div>
          )}

          {activePage === "URL Scanner" && (
            <div className="mx-auto max-w-7xl space-y-6">
              <header>
                <p className="mb-2 text-sm font-medium tracking-wider text-cyan-400">
                  THREAT ANALYSIS
                </p>
                <h1 className="text-2xl font-bold text-white sm:text-3xl">
                  URL Scanner
                </h1>
                <p className="mt-2 text-sm text-slate-400">
                  {pageDescriptions["URL Scanner"]}
                </p>
              </header>

              <URLScanner />
            </div>
          )}

          {activePage === "Scan History" && (
            <div className="mx-auto max-w-7xl">
              <ScanHistory />
            </div>
          )}

          {activePage === "Settings" && (
            <div className="mx-auto max-w-7xl">
              <Settings />
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
