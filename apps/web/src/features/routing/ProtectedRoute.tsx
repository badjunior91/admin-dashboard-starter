import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";

export function ProtectedRoute() {
  const { user, isChecking } = useAuth();
  const location = useLocation();

  if (isChecking) {
    return <div className="grid min-h-screen place-items-center text-sm text-graphite">Έλεγχος συνεδρίας...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}
