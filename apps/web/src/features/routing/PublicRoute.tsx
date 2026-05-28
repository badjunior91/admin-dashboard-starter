import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";

export function PublicRoute() {
  const { user, isChecking } = useAuth();

  if (isChecking) {
    return <div className="grid min-h-screen place-items-center text-sm text-graphite">Έλεγχος συνεδρίας...</div>;
  }

  if (user) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
