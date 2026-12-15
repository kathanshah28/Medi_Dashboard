import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import HeartbeatTransition from "./HeartbeatTransition.jsx";

export default function ProtectedRoute({ children }) {
  const { user, initializing } = useAuth();

  if (initializing) {
    return (
      <HeartbeatTransition
        message="Checking your session..."
        subtext="Restoring your Jeevaya Care dashboard"
      />
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
