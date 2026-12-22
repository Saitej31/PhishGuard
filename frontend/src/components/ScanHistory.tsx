
import { useEffect, useMemo, useState } from "react";

interface Scan {
  id: number;
  url: string;
  prediction: "Phishing" | "Legitimate";
  predictedClass: number;
  riskScore: number;
  phishingProbability: number;
  legitimateProbability: number;
  features: Record<string, number> | null;
  createdAt: string;
}

type FilterType = "All" | "Phishing" | "Legitimate";

function ScanHistory() {
  const [scans, setScans] = useState<Scan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedScan, setSelectedScan] = useState<Scan | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<FilterType>("All");

  const fetchScans = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("http://localhost:5000/api/scans");
      const result = await response.json();

      if (!response.ok || result.status !== "success") {
        throw new Error(result.message || "Failed to load scan history.");
      }

      setScans(result.data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load scan history."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchScans();
  }, []);

  useEffect(() => {
    if (!selectedScan) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelectedScan(null);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedScan]);

  const formatScore = (score: number) => `${score.toFixed(1)}%`;

  const formatDate = (date: string) => {
    const parsed = new Date(date);
    return Number.isNaN(parsed.getTime())
      ? "Date unavailable"
      : parsed.toLocaleString();
  };

  const formatFeatureName = (name: string) =>
    name.replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());

  const formatFeatureValue = (value: number) =>
    Number.isInteger(value) ? value.toString() : value.toFixed(4);

  const phishingCount = scans.filter(
    (scan) => scan.prediction === "Phishing"
  ).length;

  const legitimateCount = scans.filter(
    (scan) => scan.prediction === "Legitimate"
  ).length;

  const filteredScans = useMemo(() => {
    return scans.filter((scan) => {
      const matchesSearch = scan.url
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesFilter =
        filter === "All" || scan.prediction === filter;

      return matchesSearch && matchesFilter;
    });
  }, [scans, search, filter]);

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-white">Scan History</h2>
          <p className="text-slate-400 mt-2">
            Monitor, search and review your previously scanned URLs.
          </p>
        </div>

        <button
          onClick={fetchScans}
          disabled={loading}
          className="flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 border border-slate-700 text-white px-5 py-3 rounded-xl transition"
        >
          <svg
            className={`w-4 h-4 ${loading ? "animate-spin" : ""}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M4 4v5h5M20 20v-5h-5M5 9a8 8 0 0113.5-3L20 9M4 15l1.5 3A8 8 0 0019 15"
            />
          </svg>
          Refresh History
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <p className="text-slate-400 text-sm">Total Scans</p>
          <h3 className="text-3xl font-bold text-white mt-2">
            {scans.length}
          </h3>
          <p className="text-slate-500 text-xs mt-2">
            URLs scanned
          </p>
        </div>

        <div className="bg-slate-900 border border-red-500/20 rounded-xl p-5">
          <p className="text-slate-400 text-sm">Phishing Detected</p>
          <h3 className="text-3xl font-bold text-red-400 mt-2">
            {phishingCount}
          </h3>
          <p className="text-slate-500 text-xs mt-2">
            Potential threats
          </p>
        </div>

        <div className="bg-slate-900 border border-green-500/20 rounded-xl p-5">
          <p className="text-slate-400 text-sm">Legitimate URLs</p>
          <h3 className="text-3xl font-bold text-green-400 mt-2">
            {legitimateCount}
          </h3>
          <p className="text-slate-500 text-xs mt-2">
            Classified as legitimate
          </p>
        </div>

      </div>

      {/* Search and Filters */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
        <div className="flex flex-col md:flex-row gap-4">

          <input
            type="text"
            placeholder="Search scanned URLs..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 min-w-0 bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-white placeholder-slate-500 outline-none focus:border-cyan-400"
          />

          <div className="flex flex-wrap gap-2">
            {(["All", "Phishing", "Legitimate"] as FilterType[]).map(
              (item) => (
                <button
                  key={item}
                  onClick={() => setFilter(item)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                    filter === item
                      ? "bg-cyan-500 text-slate-950"
                      : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                  }`}
                >
                  {item}
                </button>
              )
            )}
          </div>
        </div>

        <p className="text-slate-500 text-xs mt-3">
          Showing {filteredScans.length} of {scans.length} scans
        </p>
      </div>

      {/* Loading */}
      {loading && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-10 flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-4 border-slate-700 border-t-cyan-400 rounded-full animate-spin" />
          <p className="text-slate-400">Loading scan history...</p>
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div role="alert" className="bg-red-500/10 border border-red-500/30 text-red-300 p-5 rounded-xl">
          <p className="font-semibold">Unable to load scan history</p>
          <p className="text-sm mt-1">{error}</p>
          <button
            onClick={fetchScans}
            className="mt-3 text-sm font-semibold underline"
          >
            Try again
          </button>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && filteredScans.length === 0 && (
        <div className="bg-slate-900 border border-slate-800 p-10 rounded-xl text-center">
          <div className="text-4xl mb-3">🔍</div>
          <h3 className="text-white font-semibold text-lg">
            {scans.length === 0 ? "No scans yet" : "No matching scans"}
          </h3>
          <p className="text-slate-400 text-sm mt-2">
            {scans.length === 0
              ? "Scan a URL to see your results here."
              : "Try another search term or filter."}
          </p>
        </div>
      )}

      {/* History Table */}
      {!loading && !error && filteredScans.length > 0 && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">

          <div className="px-5 py-4 border-b border-slate-800">
            <h3 className="text-white font-semibold">
              Recent Scan Records
            </h3>
            <p className="text-slate-500 text-xs mt-1">
              Latest scans appear first.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-800/80 text-slate-400 text-xs uppercase tracking-wider">
                <tr>
                  <th className="px-5 py-4">ID</th>
                  <th className="px-5 py-4">Scanned URL</th>
                  <th className="px-5 py-4">Prediction</th>
                  <th className="px-5 py-4">Risk Score</th>
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4">Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredScans.map((scan) => (
                  <tr
                    key={scan.id}
                    className="border-t border-slate-800 hover:bg-slate-800/40 transition"
                  >
                    <td className="px-5 py-4 text-slate-500 text-sm">
                      #{scan.id}
                    </td>

                    <td className="px-5 py-4 max-w-xs">
                      <p className="text-slate-300 text-sm truncate" title={scan.url}>
                        {scan.url}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold ${
                          scan.prediction === "Phishing"
                            ? "bg-red-500/10 text-red-400 border border-red-500/20"
                            : "bg-green-500/10 text-green-400 border border-green-500/20"
                        }`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${
                          scan.prediction === "Phishing"
                            ? "bg-red-400"
                            : "bg-green-400"
                        }`} />
                        {scan.prediction}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span className={`text-sm font-semibold ${
                        scan.prediction === "Phishing"
                          ? "text-red-400"
                          : "text-green-400"
                      }`}>
                        {formatScore(scan.riskScore)}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-slate-400 text-xs whitespace-nowrap">
                      {formatDate(scan.createdAt)}
                    </td>

                    <td className="px-5 py-4">
                      <button
                        onClick={() => setSelectedScan(scan)}
                        className="text-cyan-400 hover:text-cyan-300 text-sm font-semibold whitespace-nowrap"
                      >
                        View Details →
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

        </div>
      )}

      {/* Details Modal */}
      {selectedScan && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-3 sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedScan(null);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="scan-details-title"
            className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto p-5 sm:p-7 shadow-2xl"
          >

            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 id="scan-details-title" className="text-2xl font-bold text-white">
                  Scan Details
                </h2>
                <p className="text-slate-400 text-sm mt-1">
                  Scan ID: #{selectedScan.id}
                </p>
              </div>

              <button
                onClick={() => setSelectedScan(null)}
                className="text-slate-400 hover:text-white text-3xl"
                aria-label="Close scan details"
              >
                &times;
              </button>
            </div>

            {/* URL */}
            <div className="bg-slate-800 rounded-xl p-4 mb-5">
              <p className="text-slate-400 text-xs mb-2 uppercase tracking-wider">
                Scanned URL
              </p>
              <p className="text-white text-sm break-all">
                {selectedScan.url}
              </p>
            </div>

            {/* Security Status */}
            <div className={`rounded-xl border p-5 mb-5 ${
              selectedScan.prediction === "Phishing"
                ? "bg-red-500/10 border-red-500/30"
                : "bg-green-500/10 border-green-500/30"
            }`}>
              <p className="text-slate-400 text-xs uppercase tracking-wider">
                Security Status
              </p>
              <h3 className={`text-2xl font-bold mt-2 ${
                selectedScan.prediction === "Phishing"
                  ? "text-red-400"
                  : "text-green-400"
              }`}>
                {selectedScan.prediction === "Phishing"
                  ? "⚠ Phishing Detected"
                  : "✓ Legitimate URL"}
              </h3>
            </div>

            {/* Probabilities */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">

              <div className="bg-slate-800 rounded-xl p-4">
                <p className="text-slate-400 text-sm">Phishing Risk Score</p>
                <p className="text-2xl font-bold text-white mt-2">
                  {formatScore(selectedScan.riskScore)}
                </p>
              </div>

              <div className="bg-slate-800 rounded-xl p-4">
                <p className="text-slate-400 text-sm">Phishing Probability</p>
                <p className="text-2xl font-bold text-red-400 mt-2">
                  {formatScore(selectedScan.phishingProbability)}
                </p>
                <div className="h-2 bg-slate-700 rounded-full mt-3 overflow-hidden">
                  <div
                    className="h-full bg-red-500 rounded-full"
                    style={{
                      width: `${Math.min(100, Math.max(0, selectedScan.phishingProbability))}%`
                    }}
                  />
                </div>
              </div>

              <div className="bg-slate-800 rounded-xl p-4 sm:col-span-2">
                <p className="text-slate-400 text-sm">Legitimate Probability</p>
                <p className="text-2xl font-bold text-green-400 mt-2">
                  {formatScore(selectedScan.legitimateProbability)}
                </p>
                <div className="h-2 bg-slate-700 rounded-full mt-3 overflow-hidden">
                  <div
                    className="h-full bg-green-500 rounded-full"
                    style={{
                      width: `${Math.min(100, Math.max(0, selectedScan.legitimateProbability))}%`
                    }}
                  />
                </div>
              </div>

            </div>

            {/* Features */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-white mb-3">
                Extracted URL Features
              </h3>

              {selectedScan.features &&
              Object.keys(selectedScan.features).length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {Object.entries(selectedScan.features).map(([name, value]) => (
                    <div
                      key={name}
                      className="bg-slate-800 rounded-lg p-3 flex justify-between gap-3"
                    >
                      <span className="text-slate-400 text-sm">
                        {formatFeatureName(name)}
                      </span>
                      <span className="text-white font-semibold text-sm">
                        {formatFeatureValue(value)}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-yellow-400 bg-yellow-900/20 border border-yellow-800/30 p-4 rounded-lg text-sm">
                  Feature details are unavailable for this older scan.
                </p>
              )}
            </div>

            {/* Date */}
            <div className="border-t border-slate-700 pt-4">
              <p className="text-slate-400 text-xs uppercase tracking-wider">
                Scan Date and Time
              </p>
              <p className="text-white mt-2">
                {formatDate(selectedScan.createdAt)}
              </p>
            </div>

            <button
              onClick={() => setSelectedScan(null)}
              className="mt-6 w-full bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold py-3 rounded-xl transition"
            >
              Close Details
            </button>

          </div>
        </div>
      )}

    </div>
  );
}

export default ScanHistory;
