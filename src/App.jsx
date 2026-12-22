import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import { AuthProvider } from './context/AuthContext';
import useAuth from './hooks/useAuth';
import { ROLES } from './utils/constants';

import ProtectedRoute from './components/common/ProtectedRoute';
import RoleRoute from './components/common/RoleRoute';
import AppLayout from './components/layout/AppLayout';

import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import CustomerDashboard from './pages/customer/CustomerDashboard';
import LoanWizard from './pages/customer/wizard/LoanWizard';
import LoanDetailPage from './pages/loan/LoanDetailPage';
import OfficerDashboard from './pages/officer/OfficerDashboard';
import ManagerDashboard from './pages/manager/ManagerDashboard';
import ApprovalPage from './pages/manager/ApprovalPage';
import ReportPage from './pages/manager/ReportPage';
import ForbiddenPage from './pages/errors/ForbiddenPage';
import NotFoundPage from './pages/errors/NotFoundPage';

/**
 * DashboardRedirect — đọc role từ AuthContext và redirect đến đúng dashboard.
 * Phải được đặt bên trong ProtectedRoute (đã xác thực) để đảm bảo user không null.
 */
const DashboardRedirect = () => {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  switch (user.role) {
    case ROLES.CUSTOMER:
      return <Navigate to="/customer/dashboard" replace />;
    case ROLES.CREDIT_OFFICER:
      return <Navigate to="/officer/dashboard" replace />;
    case ROLES.MANAGER:
      return <Navigate to="/manager/dashboard" replace />;
    default:
      return <Navigate to="/403" replace />;
  }
};

/**
 * RootRedirect — redirect từ "/" dựa trên trạng thái xác thực.
 * Nếu đã xác thực → /dashboard, nếu chưa → /login.
 */
const RootRedirect = () => {
  const { isAuthenticated, loading } = useAuth();

  // Chờ restore session xong trước khi redirect
  if (loading) {
    return null;
  }

  return isAuthenticated
    ? <Navigate to="/dashboard" replace />
    : <Navigate to="/login" replace />;
};

/**
 * AppRoutes — cấu hình toàn bộ routing của ứng dụng.
 * Phải được đặt bên trong AuthProvider để useAuth() hoạt động.
 */
const AppRoutes = () => {
  return (
    <Routes>
      {/* Root redirect */}
      <Route path="/" element={<RootRedirect />} />

      {/* Public routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/403" element={<ForbiddenPage />} />

      {/* Protected routes — yêu cầu xác thực */}
      <Route element={<ProtectedRoute />}>
        {/* /dashboard → redirect theo role */}
        <Route path="/dashboard" element={<DashboardRedirect />} />

        {/* AppLayout bọc toàn bộ trang sau khi đăng nhập */}
        <Route element={<AppLayout />}>
          {/* CUSTOMER only */}
          <Route
            path="/customer/dashboard"
            element={
              <RoleRoute allowedRoles={[ROLES.CUSTOMER]}>
                <CustomerDashboard />
              </RoleRoute>
            }
          />
          <Route
            path="/loans/new"
            element={
              <RoleRoute allowedRoles={[ROLES.CUSTOMER]}>
                <LoanWizard />
              </RoleRoute>
            }
          />

          {/* All roles */}
          <Route path="/loans/:id" element={<LoanDetailPage />} />

          {/* MANAGER only */}
          <Route
            path="/loans/:id/review"
            element={
              <RoleRoute allowedRoles={[ROLES.MANAGER]}>
                <ApprovalPage />
              </RoleRoute>
            }
          />

          {/* CREDIT_OFFICER only */}
          <Route
            path="/officer/dashboard"
            element={
              <RoleRoute allowedRoles={[ROLES.CREDIT_OFFICER]}>
                <OfficerDashboard />
              </RoleRoute>
            }
          />

          {/* MANAGER only */}
          <Route
            path="/manager/dashboard"
            element={
              <RoleRoute allowedRoles={[ROLES.MANAGER]}>
                <ManagerDashboard />
              </RoleRoute>
            }
          />
          <Route
            path="/reports"
            element={
              <RoleRoute allowedRoles={[ROLES.MANAGER]}>
                <ReportPage />
              </RoleRoute>
            }
          />
        </Route>
      </Route>

      {/* Catch-all → 404 */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
};

/**
 * App — entry point của ứng dụng.
 *
 * Cấu trúc:
 * - AuthProvider: cung cấp AuthContext cho toàn bộ app
 * - BrowserRouter: cung cấp routing context
 * - AppRoutes: định nghĩa toàn bộ routes
 */
const App = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
