
import { useState } from "react";
import axios from "axios";

type ScanResponse = {
  status: string;
  message: string;
  data: {
    url: string;
    prediction: "Phishing" | "Legitimate";
    predictedClass: number;
    riskScore: number;
    phishingProbability: number;
    legitimateProbability: number;
    features: Record<string, number>;
  };
};

function URLScanner() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [scanResult, setScanResult] =
    useState<ScanResponse["data"] | null>(null);
  const [error, setError] = useState("");

  async function handleScan() {
    const trimmedUrl = url.trim();

    if (!trimmedUrl) {
      setError("Please enter a URL to scan.");
      return;
    }

    try {
      const parsedUrl = new URL(trimmedUrl);

      if (
        !["http:", "https:"].includes(parsedUrl.protocol) ||
        !parsedUrl.hostname ||
        /\s/.test(trimmedUrl) ||
        parsedUrl.username ||
        parsedUrl.password
      ) {
        setError("Please enter a valid HTTP or HTTPS URL.");
        return;
      }
    } catch {
      setError("Invalid URL. Please check the address and try again.");
      return;
    }

    setLoading(true);
    setError("");
    setScanResult(null);

    try {
      const response = await axios.post<ScanResponse>(
        "http://localhost:5000/api/scans",
        { url: trimmedUrl }
      );

      setScanResult(response.data.data);
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message ||
          (err.code === "ERR_NETWORK"
            ? "Unable to connect to the server. Please try again."
            : "Scan failed. Please try again.")
        );
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  }

  const isPhishing = scanResult?.prediction === "Phishing";

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-7 mt-8 shadow-xl">

      {/* Header */}
      <div className="flex items-start gap-3 mb-6">
        <div className="bg-cyan-500/10 p-3 rounded-xl">
          <svg
            className="w-6 h-6 text-cyan-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M12 15v2m-6 4h12a2 2 0 002-2v-3a2 2 0 00-2-2H6a2 2 0 00-2 2v3a2 2 0 002 2zm10-9V7a4 4 0 00-8 0v5h8z"
            />
          </svg>
        </div>

        <div>
          <h2 className="text-xl font-bold text-white">
            URL Security Scanner
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            Analyze suspicious URLs using AI-powered phishing detection.
          </p>
        </div>
      </div>

      {/* URL Input */}
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          placeholder="https://example.com"
          value={url}
          disabled={loading}
          onChange={(e) => {
            setUrl(e.target.value);
            setError("");
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !loading) {
              handleScan();
            }
          }}
          className="flex-1 min-w-0 bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-500 outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20 disabled:opacity-50 transition"
        />

        <button
          onClick={handleScan}
          disabled={loading}
          className="flex items-center justify-center gap-2 bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 disabled:cursor-not-allowed text-slate-950 font-bold px-6 py-3 rounded-xl transition"
        >
          {loading ? (
            <>
              <svg
                className="w-5 h-5 animate-spin"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                />
              </svg>
              Scanning...
            </>
          ) : (
            "Scan URL"
          )}
        </button>
      </div>

      {/* Loading Message */}
      {loading && (
        <div className="mt-5 flex items-center gap-3 bg-cyan-500/5 border border-cyan-500/20 rounded-xl p-4">
          <div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse" />
          <p className="text-cyan-300 text-sm">
            Analyzing URL features and checking for phishing threats...
          </p>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div
          role="alert"
          className="mt-5 flex items-start gap-3 bg-red-500/10 border border-red-500/30 rounded-xl p-4"
        >
          <span className="text-red-400 text-lg">⚠</span>
          <p className="text-red-300 text-sm">{error}</p>
        </div>
      )}

      {/* Scan Result */}
      {scanResult && (
        <div className="mt-7 border border-slate-700 rounded-2xl overflow-hidden">

          <div className="bg-slate-800/70 px-5 py-4 border-b border-slate-700">
            <h3 className="text-lg font-bold text-white">
              Scan Result
            </h3>
            <p className="text-slate-400 text-sm mt-1 break-all">
              {scanResult.url}
            </p>
          </div>

          <div className="p-5 space-y-6">

            {/* Security Status */}
            <div
              className={`rounded-xl border p-5 ${
                isPhishing
                  ? "bg-red-500/10 border-red-500/40"
                  : "bg-green-500/10 border-green-500/40"
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="text-3xl">
                  {isPhishing ? "⚠" : "✓"}
                </span>

                <div>
                  <p className="text-slate-400 text-xs uppercase tracking-wider">
                    Security Status
                  </p>

                  <h4
                    className={`text-xl font-bold mt-1 ${
                      isPhishing ? "text-red-400" : "text-green-400"
                    }`}
                  >
                    {isPhishing
                      ? "Phishing Detected"
                      : "Legitimate URL"}
                  </h4>
                </div>
              </div>

              <p className="text-slate-300 text-sm mt-3">
                {isPhishing
                  ? "This URL has been classified as potentially dangerous. Avoid entering personal or financial information."
                  : "The model classified this URL as legitimate. Always remain cautious when visiting unfamiliar websites."}
              </p>
            </div>

            {/* Probability Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

              <div className="bg-slate-800 rounded-xl p-5 border border-slate-700">
                <p className="text-slate-400 text-sm">
                  Phishing Probability
                </p>
                <p className="text-3xl font-bold text-red-400 mt-2">
                  {scanResult.phishingProbability.toFixed(1)}%
                </p>
                <div className="w-full bg-slate-700 h-2 rounded-full mt-3 overflow-hidden">
                  <div
                    className="bg-red-500 h-full rounded-full transition-all duration-700"
                    style={{
                      width: `${Math.min(100, Math.max(0, scanResult.phishingProbability))}%`
                    }}
                  />
                </div>
              </div>

              <div className="bg-slate-800 rounded-xl p-5 border border-slate-700">
                <p className="text-slate-400 text-sm">
                  Legitimate Probability
                </p>
                <p className="text-3xl font-bold text-green-400 mt-2">
                  {scanResult.legitimateProbability.toFixed(1)}%
                </p>
                <div className="w-full bg-slate-700 h-2 rounded-full mt-3 overflow-hidden">
                  <div
                    className="bg-green-500 h-full rounded-full transition-all duration-700"
                    style={{
                      width: `${Math.min(100, Math.max(0, scanResult.legitimateProbability))}%`
                    }}
                  />
                </div>
              </div>

            </div>

            {/* Risk Score */}
            <div className="bg-slate-800 rounded-xl p-5 border border-slate-700">
              <div className="flex justify-between items-center mb-3">
                <p className="text-white font-semibold">
                  Phishing Risk Score
                </p>
                <p className={`font-bold text-lg ${
                  isPhishing ? "text-red-400" : "text-green-400"
                }`}>
                  {scanResult.riskScore.toFixed(1)}%
                </p>
              </div>

              <div className="w-full bg-slate-700 rounded-full h-3 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-1000 ${
                    isPhishing ? "bg-red-500" : "bg-green-500"
                  }`}
                  style={{
                    width: `${Math.min(100, Math.max(0, scanResult.riskScore))}%`
                  }}
                />
              </div>
            </div>

            {/* Disclaimer */}
            <p className="text-slate-500 text-xs leading-relaxed">
              Prediction generated using the PhishGuard Random Forest ML
              model. This is an automated prediction, not a guarantee of
              website safety.
            </p>

          </div>
        </div>
      )}

      {/* Footer */}
      <div className="mt-6 pt-4 border-t border-slate-800 flex flex-wrap items-center gap-2 text-slate-500 text-xs">
        <span className="w-2 h-2 bg-green-400 rounded-full" />
        Powered by PhishGuard Random Forest ML
      </div>

    </div>
  );
}

export default URLScanner;
