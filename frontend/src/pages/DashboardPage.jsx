import { useEffect, useState } from "react";
import { HeartPulse, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { nurseBookingApi, sosApi, vitalsApi } from "../api/client.js";
import VitalsSection from "../components/VitalsSection.jsx";
import SosSection from "../components/SosSection.jsx";
import NurseBookingSection from "../components/NurseBookingSection.jsx";

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const [vitals, setVitals] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    const loadDashboard = async () => {
      try {
        const [vData, sData, bData] = await Promise.all([
          vitalsApi.list(),
          sosApi.list(),
          nurseBookingApi.list(),
        ]);
        if (!active) return;
        setVitals(vData?.vitals || []);
        setAlerts(sData?.alerts || []);
        setBookings(bData?.bookings || []);
      } catch (err) {
        if (active) setError(err.message || "Failed to load dashboard data.");
      } finally {
        if (active) setLoading(false);
      }
    };
    loadDashboard();
    return () => {
      active = false;
    };
  }, []);

  const flashNotice = (msg) => {
    setNotice(msg);
    setTimeout(() => setNotice(""), 3500);
  };

  const handleSimulateSync = async () => {
    setError("");
    setSyncing(true);
    try {
      const data = await vitalsApi.simulateSync();
      if (data?.vital) {
        setVitals((prev) => [data.vital, ...prev]);
        flashNotice("New vitals reading synced.");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSyncing(false);
    }
  };

  const handleTriggerSos = async (body) => {
    setError("");
    try {
      const data = await sosApi.trigger(body);
      if (data?.alert) {
        setAlerts((prev) => [data.alert, ...prev]);
        flashNotice("Emergency SOS alert sent!");
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const handleUpdateSos = async (id, status) => {
    setError("");
    try {
      const data = await sosApi.updateStatus(id, status);
      if (data?.alert) {
        setAlerts((prev) => prev.map((a) => (a._id === id ? data.alert : a)));
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCreateBooking = async (body) => {
    setError("");
    try {
      const data = await nurseBookingApi.create(body);
      if (data?.booking) {
        setBookings((prev) => [data.booking, ...prev]);
        flashNotice("Home nurse visit scheduled.");
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCancelBooking = async (id) => {
    setError("");
    try {
      const data = await nurseBookingApi.updateStatus(id, "CANCELLED");
      if (data?.booking) {
        setBookings((prev) => prev.map((b) => (b._id === id ? data.booking : b)));
      }
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="dashboard-shell">
      <header className="topbar">
        <div className="topbar-left">
          <div className="brand-mark">
            <HeartPulse size={28} />
          </div>
          <div>
            <h1 className="welcome-heading">Welcome {user?.fullName}</h1>
            <p className="welcome-meta">
              Age {user?.age} • {user?.mobileNumber}
            </p>
          </div>
        </div>

        <nav className="topbar-nav" aria-label="Dashboard sections">
          <a href="#vitals" className="nav-pill">
            Vitals
          </a>
          <a href="#sos" className="nav-pill">
            SOS
          </a>
          <a href="#nurse-booking" className="nav-pill">
            Book Nurse
          </a>
          <button type="button" className="btn btn-outline" onClick={logout}>
            <LogOut size={18} /> Sign Out
          </button>
        </nav>
      </header>

      <main className="dashboard-content">
        {error && (
          <div className="alert-banner alert-danger" role="alert">
            {error}
          </div>
        )}
        {notice && (
          <div className="alert-banner alert-success" role="status">
            {notice}
          </div>
        )}

        {loading ? (
          <div className="panel loading-panel">Loading your health monitor...</div>
        ) : (
          <>
            <VitalsSection
              vitals={vitals}
              syncing={syncing}
              onSimulateSync={handleSimulateSync}
            />

            <div className="two-col-grid">
              <SosSection
                alerts={alerts}
                onTriggerSos={handleTriggerSos}
                onUpdateStatus={handleUpdateSos}
              />
              <NurseBookingSection
                user={user}
                bookings={bookings}
                onCreateBooking={handleCreateBooking}
                onCancelBooking={handleCancelBooking}
              />
            </div>
          </>
        )}
      </main>
    </div>
  );
}
