import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { HeartPulse, LogIn, UserPlus } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import HeartbeatTransition from "../components/HeartbeatTransition.jsx";

const DEMO_USERS = [
  { label: "Eleanor (74)", email: "eleanor@jeevayacare.com" },
  { label: "Rajesh (68)", email: "rajesh@jeevayacare.com" },
  { label: "Margaret (79)", email: "margaret@jeevayacare.com" },
];

export default function AuthPage({ mode = "login" }) {
  const navigate = useNavigate();
  const { user, login, register } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [age, setAge] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");

  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const [showHeartbeat, setShowHeartbeat] = useState(false);

  const isLogin = mode === "login";

  useEffect(() => {
    if (user && !showHeartbeat) {
      navigate("/dashboard", { replace: true });
    }
  }, [user, showHeartbeat, navigate]);

  const switchMode = (target) => {
    setError("");
    setSuccessMsg("");
    navigate(target);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");
    setLoading(true);

    try {
      if (isLogin) {
        setShowHeartbeat(true);
        await Promise.all([
          login({ email, password }),
          new Promise((resolve) => setTimeout(resolve, 1300)),
        ]);
        navigate("/dashboard", { replace: true });
      } else {
        await register({
          fullName,
          email,
          password,
          age: Number(age),
          mobileNumber,
        });
        setSuccessMsg("Account created! Please sign in with your email and password.");
        setPassword("");
        navigate("/login");
      }
    } catch (err) {
      setShowHeartbeat(false);
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const fillDemoUser = (demoEmail) => {
    setEmail(demoEmail);
    setPassword("ElderCare@123");
    setError("");
  };

  if (showHeartbeat) {
    return (
      <HeartbeatTransition
        message="Signing you into Jeevaya Care..."
        subtext="Syncing your live vitals monitor and care tools"
      />
    );
  }

  return (
    <main className="auth-shell">
      <div className="auth-card">
        <div className="brand-header">
          <div className="brand-mark">
            <HeartPulse size={32} />
          </div>
          <div>
            <h1 className="brand-title">Jeevaya Care</h1>
            <p className="brand-subtitle">Simple & Reliable Elder Health Monitoring</p>
          </div>
        </div>

        <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
          <button
            type="button"
            role="tab"
            aria-selected={isLogin}
            className={`auth-tab ${isLogin ? "active" : ""}`}
            onClick={() => switchMode("/login")}
          >
            <LogIn size={18} /> Sign In
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={!isLogin}
            className={`auth-tab ${!isLogin ? "active" : ""}`}
            onClick={() => switchMode("/register")}
          >
            <UserPlus size={18} /> Register
          </button>
        </div>

        {error && (
          <div className="alert-banner alert-danger" role="alert">
            {error}
          </div>
        )}

        {successMsg && (
          <div className="alert-banner alert-success" role="status">
            {successMsg}
          </div>
        )}

        <form key={mode} className="stack-form auth-fade-in" onSubmit={handleSubmit}>
          {!isLogin && (
            <>
              <label className="field">
                <span>Full Name</span>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Eleanor Vance"
                  required
                />
              </label>

              <div className="form-row">
                <label className="field">
                  <span>Age</span>
                  <input
                    type="number"
                    min="1"
                    max="130"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    placeholder="e.g. 74"
                    required
                  />
                </label>
                <label className="field">
                  <span>Mobile Number</span>
                  <input
                    type="tel"
                    value={mobileNumber}
                    onChange={(e) => setMobileNumber(e.target.value)}
                    placeholder="e.g. 9876543210"
                    required
                  />
                </label>
              </div>
            </>
          )}

          <label className="field">
            <span>Email Address</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </label>

          <label className="field">
            <span>Password</span>
            <input
              type="password"
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              required
            />
          </label>

          <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
            {loading
              ? isLogin
                ? "Signing In..."
                : "Creating Account..."
              : isLogin
              ? "Sign In to Dashboard"
              : "Create Account"}
          </button>
        </form>

        {isLogin && (
          <div className="demo-box">
            <p className="demo-label">Quick Demo Elder Accounts (password: ElderCare@123):</p>
            <div className="demo-chips">
              {DEMO_USERS.map((demo) => (
                <button
                  key={demo.email}
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => fillDemoUser(demo.email)}
                >
                  {demo.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
