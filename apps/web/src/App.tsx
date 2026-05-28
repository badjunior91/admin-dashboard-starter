import { Navigate, Route, Routes } from "react-router-dom";
import { ProtectedRoute } from "./features/routing/ProtectedRoute";
import { PublicRoute } from "./features/routing/PublicRoute";
import { DashboardPage } from "./pages/DashboardPage";
import { ForgotPasswordPage } from "./pages/ForgotPasswordPage";
import { LoginPage } from "./pages/LoginPage";
import { ResetPasswordPage } from "./pages/ResetPasswordPage";

export function App() {
  return (
    <Routes>
      <Route element={<PublicRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
      </Route>
      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<Navigate to="/home" replace />} />
        <Route path="/home" element={<DashboardPage />} />
        <Route path="/orders" element={<DashboardPage />} />
        <Route path="/orders/new" element={<DashboardPage />} />
        <Route path="/orders/calendar" element={<DashboardPage />} />
        <Route path="/customers" element={<DashboardPage />} />
        <Route path="/customers/list" element={<DashboardPage />} />
        <Route path="/customers/segments" element={<DashboardPage />} />
        <Route path="/products" element={<DashboardPage />} />
        <Route path="/payments" element={<DashboardPage />} />
        <Route path="/reports" element={<DashboardPage />} />
        <Route path="/reports/sales" element={<DashboardPage />} />
        <Route path="/reports/exports" element={<DashboardPage />} />
        <Route path="/settings" element={<DashboardPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/home" replace />} />
    </Routes>
  );
}
