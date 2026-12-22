
import { useEffect, useState } from "react";

interface Scan {
  id: number;
  createdAt: string;
}

function ScanActivityChart() {
  const [dailyCounts, setDailyCounts] = useState<number[]>([]);
  const [dates, setDates] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchActivity = async () => {
      try {
        const response = await fetch(
          "http://localhost:5000/api/scans"
        );

        if (!response.ok) {
          throw new Error("Failed to load scan activity.");
        }

        const result = await response.json();
        const scans: Scan[] = result.data;

        const days = Array.from({ length: 7 }, (_, index) => {
          const date = new Date();
          date.setHours(0, 0, 0, 0);
          date.setDate(date.getDate() - (6 - index));
          return date;
        });

        const counts = days.map((date) =>
          scans.filter((scan) => {
            const scanDate = new Date(scan.createdAt);

            return (
              scanDate.getFullYear() === date.getFullYear() &&
              scanDate.getMonth() === date.getMonth() &&
              scanDate.getDate() === date.getDate()
            );
          }).length
        );

        setDailyCounts(counts);

        setDates(
          days.map((date) =>
            date.toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short"
            })
          )
        );
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Unable to load activity."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchActivity();
  }, []);

  const maxCount = Math.max(...dailyCounts, 1);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 mt-8">
      <h3 className="text-xl font-semibold text-white mb-2">
        Scan Activity
      </h3>

      <p className="text-slate-400 text-sm mb-6">
        Daily URL scans over the last 7 days.
      </p>

      {loading && (
        <p className="text-slate-400">Loading activity...</p>
      )}

      {error && (
        <p className="text-red-400">{error}</p>
      )}

      {!loading && !error && (
        <div className="flex items-end justify-between gap-3">
          {dailyCounts.map((count, index) => {
            const barHeight =
              count === 0 ? 4 : Math.max((count / maxCount) * 120, 12);

            return (
              <div
                key={dates[index]}
                className="flex-1 flex flex-col items-center gap-3"
              >
                <span className="text-sm text-white">
                  {count}
                </span>

                <div className="w-full h-[120px] flex items-end justify-center">
                  <div
                    className="w-full max-w-12 bg-blue-500 hover:bg-blue-400 rounded-t-md transition-all"
                    style={{ height: `${barHeight}px` }}
                  />
                </div>

                <span className="text-xs text-slate-400">
                  {dates[index]}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default ScanActivityChart;
