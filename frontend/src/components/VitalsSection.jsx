import { Activity, AlertTriangle, Droplets, Footprints, Moon, RefreshCw } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const formatShortTime = (iso) => {
  const date = new Date(iso);
  return date.toLocaleString([], {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export default function VitalsSection({ vitals, syncing, onSimulateSync }) {
  const latest = vitals[0] || null;
  const chartData = [...vitals]
    .slice(0, 12)
    .reverse()
    .map((item) => ({
      ...item,
      label: formatShortTime(item.timestamp),
    }));

  const isHeartAbnormal = latest && latest.heartRateBpm > 100;
  const isSpo2Abnormal = latest && latest.spo2Percent < 94;
  const hasAbnormal = Boolean(isHeartAbnormal || isSpo2Abnormal);

  return (
    <section id="vitals" className="panel">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">Vitals Monitor</h2>
          <p className="panel-subtitle">
            {latest
              ? `Device: ${latest.device} • Last reading ${formatShortTime(latest.timestamp)}`
              : "No readings yet — click Simulate Sync to fetch a reading."}
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={onSimulateSync}
          disabled={syncing}
        >
          <RefreshCw size={20} className={syncing ? "spin" : ""} />
          {syncing ? "Syncing..." : "Simulate Sync"}
        </button>
      </div>

      {hasAbnormal && (
        <div className="alert-banner alert-danger" role="alert">
          <AlertTriangle size={22} />
          <div>
            <strong>Abnormal Vital Alert ({latest.status}):</strong>{" "}
            {isHeartAbnormal && `Heart Rate is ${latest.heartRateBpm} bpm (> 100 bpm). `}
            {isSpo2Abnormal && `Blood Oxygen is ${latest.spo2Percent}% (< 94%). `}
            Consider resting and triggering SOS if you feel unwell.
          </div>
        </div>
      )}

      <div className="metrics-grid">
        <article className={`metric-card ${isHeartAbnormal ? "metric-alert-red" : ""}`}>
          <div className="metric-top">
            <span className="metric-label">Heart Rate</span>
            <Activity size={24} />
          </div>
          <div className="metric-value">
            {latest ? `${latest.heartRateBpm}` : "--"}{" "}
            <span className="metric-unit">bpm</span>
          </div>
          <span
            className={`status-pill ${
              !latest ? "pill-neutral" : isHeartAbnormal ? "pill-red" : "pill-green"
            }`}
          >
            {!latest
              ? "Awaiting Sync"
              : isHeartAbnormal
              ? "HIGH (>100 bpm)"
              : "Normal (60–100 bpm)"}
          </span>
        </article>

        <article className={`metric-card ${isSpo2Abnormal ? "metric-alert-amber" : ""}`}>
          <div className="metric-top">
            <span className="metric-label">Blood Oxygen (SpO₂)</span>
            <Droplets size={24} />
          </div>
          <div className="metric-value">
            {latest ? `${latest.spo2Percent}` : "--"}{" "}
            <span className="metric-unit">%</span>
          </div>
          <span
            className={`status-pill ${
              !latest ? "pill-neutral" : isSpo2Abnormal ? "pill-amber" : "pill-green"
            }`}
          >
            {!latest
              ? "Awaiting Sync"
              : isSpo2Abnormal
              ? "LOW (<94%)"
              : "Normal (94–100%)"}
          </span>
        </article>

        <article className="metric-card">
          <div className="metric-top">
            <span className="metric-label">Step Count</span>
            <Footprints size={24} />
          </div>
          <div className="metric-value">
            {latest ? latest.steps.toLocaleString() : "--"}{" "}
            <span className="metric-unit">steps</span>
          </div>
          <span className="status-pill pill-neutral">Daily Activity</span>
        </article>

        <article className="metric-card">
          <div className="metric-top">
            <span className="metric-label">Sleep Hours</span>
            <Moon size={24} />
          </div>
          <div className="metric-value">
            {latest ? latest.sleepHours : "--"}{" "}
            <span className="metric-unit">hrs</span>
          </div>
          <span className="status-pill pill-neutral">Rest Duration</span>
        </article>
      </div>

      {chartData.length > 0 && (
        <div className="charts-grid">
          <div className="chart-box">
            <h3 className="chart-title">Heart Rate (bpm) & SpO₂ (%) Trend</h3>
            <div className="chart-canvas">
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={chartData} margin={{ top: 10, right: 16, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="label" tick={{ fontSize: 12, fill: "#334155" }} />
                  <YAxis domain={[50, 140]} tick={{ fontSize: 12, fill: "#334155" }} />
                  <Tooltip />
                  <Legend />
                  <ReferenceLine
                    y={100}
                    stroke="#dc2626"
                    strokeDasharray="4 4"
                    label={{ value: "HR Max (100)", fill: "#dc2626", fontSize: 11 }}
                  />
                  <ReferenceLine
                    y={94}
                    stroke="#d97706"
                    strokeDasharray="4 4"
                    label={{ value: "SpO₂ Min (94%)", fill: "#b45309", fontSize: 11 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="heartRateBpm"
                    name="Heart Rate (bpm)"
                    stroke="#dc2626"
                    strokeWidth={3}
                    dot={{ r: 4 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="spo2Percent"
                    name="SpO₂ (%)"
                    stroke="#0284c7"
                    strokeWidth={3}
                    dot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="chart-box">
            <h3 className="chart-title">Steps & Sleep History</h3>
            <div className="chart-canvas">
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={chartData} margin={{ top: 10, right: 16, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="label" tick={{ fontSize: 12, fill: "#334155" }} />
                  <YAxis yAxisId="left" tick={{ fontSize: 12, fill: "#334155" }} />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    domain={[0, 12]}
                    tick={{ fontSize: 12, fill: "#334155" }}
                  />
                  <Tooltip />
                  <Legend />
                  <Bar
                    yAxisId="left"
                    dataKey="steps"
                    name="Steps"
                    fill="#0f766e"
                    radius={[6, 6, 0, 0]}
                  />
                  <Bar
                    yAxisId="right"
                    dataKey="sleepHours"
                    name="Sleep (hrs)"
                    fill="#6366f1"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
