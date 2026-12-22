
interface DistributionChartProps {
  safeUrls: number;
  threatsDetected: number;
}

function DistributionChart({
  safeUrls,
  threatsDetected
}: DistributionChartProps) {
  const total = safeUrls + threatsDetected;

  const safePercentage =
    total > 0 ? (safeUrls / total) * 100 : 0;

  const threatPercentage =
    total > 0 ? (threatsDetected / total) * 100 : 0;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 mt-8">
      <h3 className="text-xl font-semibold text-white mb-2">
        URL Classification Distribution
      </h3>

      <p className="text-slate-400 text-sm mb-6">
        Comparison of legitimate and phishing URLs.
      </p>

      {total === 0 ? (
        <p className="text-slate-400">
          No scan data available yet.
        </p>
      ) : (
        <div className="space-y-6">
          <div>
            <div className="flex justify-between mb-2">
              <span className="text-green-400">
                Legitimate URLs
              </span>
              <span className="text-white">
                {safeUrls} ({safePercentage.toFixed(1)}%)
              </span>
            </div>

            <div className="w-full bg-slate-800 rounded-full h-4">
              <div
                className="bg-green-500 h-4 rounded-full transition-all duration-500"
                style={{ width: `${safePercentage}%` }}
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between mb-2">
              <span className="text-red-400">
                Phishing URLs
              </span>
              <span className="text-white">
                {threatsDetected} ({threatPercentage.toFixed(1)}%)
              </span>
            </div>

            <div className="w-full bg-slate-800 rounded-full h-4">
              <div
                className="bg-red-500 h-4 rounded-full transition-all duration-500"
                style={{ width: `${threatPercentage}%` }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default DistributionChart;
