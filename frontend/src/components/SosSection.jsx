import { useState } from "react";
import { CheckCircle2, PhoneCall, ShieldAlert, XCircle } from "lucide-react";

export default function SosSection({ alerts, onTriggerSos, onUpdateStatus }) {
  const [location, setLocation] = useState("Home");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const activeAlert = alerts.find((a) => a.status === "ACTIVE");

  const handleTrigger = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await onTriggerSos({ location, notes });
      setNotes("");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="sos" className="panel sos-panel">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">Emergency SOS</h2>
          <p className="panel-subtitle">
            Alert caregivers immediately with your current location and latest vitals.
          </p>
        </div>
      </div>

      {activeAlert && (
        <div className="alert-banner alert-danger" role="alert">
          <ShieldAlert size={24} />
          <div className="sos-active-body">
            <div>
              <strong>ACTIVE SOS ALERT</strong> — Triggered at{" "}
              {new Date(activeAlert.triggeredAt).toLocaleString()} ({activeAlert.location})
              {activeAlert.vitalSnapshot?.heartRateBpm && (
                <span>
                  {" "}
                  • Snapshot: {activeAlert.vitalSnapshot.heartRateBpm} bpm /{" "}
                  {activeAlert.vitalSnapshot.spo2Percent}% SpO₂
                </span>
              )}
            </div>
            <div className="inline-actions">
              <button
                type="button"
                className="btn btn-success btn-sm"
                onClick={() => onUpdateStatus(activeAlert._id, "RESOLVED")}
              >
                <CheckCircle2 size={18} /> Mark Resolved
              </button>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => onUpdateStatus(activeAlert._id, "CANCELLED")}
              >
                <XCircle size={18} /> Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <form className="stack-form" onSubmit={handleTrigger}>
        <div className="form-row">
          <label className="field">
            <span>Current Location</span>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Home — Living Room"
              required
            />
          </label>
          <label className="field">
            <span>Note for Responder (Optional)</span>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Feeling dizzy"
            />
          </label>
        </div>

        <button type="submit" className="btn btn-danger btn-lg" disabled={submitting}>
          <PhoneCall size={22} />
          {submitting ? "Sending SOS Alert..." : "Trigger Emergency SOS"}
        </button>
      </form>

      {alerts.length > 0 && (
        <div className="list-block">
          <h3 className="list-heading">Recent SOS History</h3>
          <ul className="item-list">
            {alerts.slice(0, 4).map((alert) => (
              <li key={alert._id} className="item-row">
                <div>
                  <strong>{alert.location}</strong>
                  <div className="item-meta">
                    {new Date(alert.triggeredAt).toLocaleString()}
                    {alert.notes ? ` • ${alert.notes}` : ""}
                  </div>
                </div>
                <span
                  className={`status-pill ${
                    alert.status === "ACTIVE"
                      ? "pill-red"
                      : alert.status === "RESOLVED"
                      ? "pill-green"
                      : "pill-neutral"
                  }`}
                >
                  {alert.status}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
