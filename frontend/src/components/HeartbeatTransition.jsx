import { HeartPulse } from "lucide-react";

export default function HeartbeatTransition({
  message = "Verifying your care profile...",
  subtext = "Preparing your live vitals monitor",
}) {
  return (
    <div className="heartbeat-overlay" role="status" aria-live="polite">
      <div className="heartbeat-card">
        <div className="heartbeat-icon-wrap">
          <HeartPulse size={44} strokeWidth={2.2} />
        </div>

        <svg
          className="ecg-svg"
          viewBox="0 0 320 72"
          fill="none"
          aria-hidden="true"
        >
          <path
            className="ecg-track"
            d="M0 40 H60 L75 40 L88 18 L102 58 L116 10 L132 62 L145 34 L158 40 H210 L224 22 L238 54 L252 14 L266 56 L278 40 H320"
          />
          <path
            className="ecg-pulse"
            d="M0 40 H60 L75 40 L88 18 L102 58 L116 10 L132 62 L145 34 L158 40 H210 L224 22 L238 54 L252 14 L266 56 L278 40 H320"
          />
        </svg>

        <h2 className="heartbeat-title">{message}</h2>
        <p className="heartbeat-subtext">{subtext}</p>
      </div>
    </div>
  );
}
