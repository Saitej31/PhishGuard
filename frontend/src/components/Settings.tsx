
import { useCallback, useEffect, useState } from "react";

type HealthStatus = {
  status: string;
  message?: string;
  model?: string;
};

type ServiceStatus = "Checking..." | "Connected" | "Unavailable";

function Settings() {
  const [backendStatus, setBackendStatus] =
    useState<ServiceStatus>("Checking...");
  const [mlStatus, setMlStatus] =
    useState<ServiceStatus>("Checking...");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastChecked, setLastChecked] = useState<string | null>(null);
  const [modelName, setModelName] = useState("Random Forest");

  const checkConnections = useCallback(async () => {
    setIsRefreshing(true);
    setBackendStatus("Checking...");
    setMlStatus("Checking...");

    const checkService = async (
      url: string
    ): Promise<HealthStatus | null> => {
      try {
        const response = await fetch(url);
        if (!response.ok) return null;

        const data: HealthStatus = await response.json();
        return data.status === "success" ? data : null;
      } catch {
        return null;
      }
    };

    const [backend, ml] = await Promise.all([
      checkService("http://localhost:5000/api/health"),
      checkService("http://localhost:8000/health"),
    ]);

    setBackendStatus(backend ? "Connected" : "Unavailable");
    setMlStatus(ml ? "Connected" : "Unavailable");

    if (ml?.model) {
      setModelName(ml.model);
    }

    setLastChecked(new Date().toLocaleTimeString());
    setIsRefreshing(false);
  }, []);

  useEffect(() => {
    checkConnections();
  }, [checkConnections]);

  const statusStyles = (status: ServiceStatus) => {
    switch (status) {
      case "Connected":
        return {
          text: "text-emerald-400",
          dot: "bg-emerald-400",
          background: "bg-emerald-400/10 border-emerald-400/20",
        };
      case "Unavailable":
        return {
          text: "text-red-400",
          dot: "bg-red-400",
          background: "bg-red-400/10 border-red-400/20",
        };
      default:
        return {
          text: "text-amber-400",
          dot: "bg-amber-400",
          background: "bg-amber-400/10 border-amber-400/20",
        };
    }
  };

  const StatusBadge = ({ status }: { status: ServiceStatus }) => {
    const styles = statusStyles(status);

    return (
      <span
        className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold ${styles.background} ${styles.text}`}
      >
        <span className={`h-2 w-2 rounded-full ${styles.dot}`} />
        {status}
      </span>
    );
  };

  const InfoRow = ({
    label,
    value,
  }: {
    label: string;
    value: string;
  }) => (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 py-3 last:border-0">
      <span className="text-sm text-slate-400">{label}</span>
      <span className="text-sm font-medium text-slate-200">{value}</span>
    </div>
  );

  const services = [
    {
      name: "Backend API",
      description: "Express server and REST API",
      endpoint: "localhost:5000",
      status: backendStatus,
      icon: "API",
    },
    {
      name: "Machine Learning Service",
      description: "FastAPI prediction service",
      endpoint: "localhost:8000",
      status: mlStatus,
      icon: "ML",
    },
  ];

  return (
    <div className="space-y-7">
      <div>
        <p className="mb-2 text-sm font-medium text-cyan-400">
          SYSTEM CONFIGURATION
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-white">
          Settings
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          Monitor application details, machine learning configuration, and
          service health.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <section className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/10 text-lg font-bold text-cyan-400">
              PG
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">
                Application Information
              </h2>
              <p className="text-xs text-slate-500">
                Platform and technology stack
              </p>
            </div>
          </div>

          <InfoRow label="Application" value="PhishGuard" />
          <InfoRow label="Platform" value="AI-Powered Phishing Detection" />
          <InfoRow label="Frontend" value="React + TypeScript + Vite" />
          <InfoRow label="Backend" value="Node.js + Express + Prisma" />
          <InfoRow label="Database" value="PostgreSQL" />
        </section>

        <section className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-500/10 text-xl text-purple-400">
              AI
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">
                Machine Learning Model
              </h2>
              <p className="text-xs text-slate-500">
                Phishing prediction configuration
              </p>
            </div>
          </div>

          <InfoRow label="Algorithm" value={modelName} />
          <InfoRow label="Framework" value="Scikit-learn" />
          <InfoRow label="Service" value="Python + FastAPI" />
          <InfoRow label="Input Features" value="16 URL Features" />
          <InfoRow label="Output" value="Phishing / Legitimate" />
        </section>
      </div>

      <section className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6">
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-semibold text-white">
              Service Connections
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Live health checks for application services.
            </p>
          </div>

          <button
            onClick={checkConnections}
            disabled={isRefreshing}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-cyan-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <span className={isRefreshing ? "animate-spin" : ""}>↻</span>
            {isRefreshing ? "Checking..." : "Refresh Status"}
          </button>
        </div>

        <div className="space-y-4">
          {services.map((service) => (
            <div
              key={service.name}
              className="flex flex-col justify-between gap-4 rounded-xl border border-slate-800 bg-slate-950/50 p-4 sm:flex-row sm:items-center"
            >
              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-800 text-sm font-bold text-cyan-400">
                  {service.icon}
                </div>
                <div>
                  <p className="font-medium text-white">{service.name}</p>
                  <p className="mt-1 text-xs text-slate-500">
                    {service.description}
                  </p>
                  <p className="mt-1 font-mono text-xs text-slate-400">
                    {service.endpoint}
                  </p>
                </div>
              </div>

              <StatusBadge status={service.status} />
            </div>
          ))}
        </div>

        <div className="mt-5 border-t border-slate-800 pt-4">
          <p className="text-xs text-slate-500">
            Last checked: {lastChecked ?? "Not checked yet"}
          </p>
        </div>
      </section>

      <div className="rounded-xl border border-cyan-500/20 bg-cyan-500/5 p-4">
        <p className="text-sm font-medium text-cyan-300">
          Security Platform
        </p>
        <p className="mt-1 text-xs leading-5 text-slate-400">
          PhishGuard analyzes URLs using machine learning and stores scan
          results for monitoring and review.
        </p>
      </div>

      <p className="pb-2 text-center text-xs text-slate-600">
        PhishGuard · AI-Powered Security Platform
      </p>
    </div>
  );
}

export default Settings;
