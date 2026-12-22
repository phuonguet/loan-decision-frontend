import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { Spin } from 'antd';
import useAuth from '../../hooks/useAuth';

/**
 * ProtectedRoute — bảo vệ các route yêu cầu xác thực.
 *
 * - Nếu đang restore session (loading=true): hiển thị full-page spinner
 * - Nếu chưa xác thực (isAuthenticated=false): redirect về /login
 * - Nếu đã xác thực: render <Outlet /> (nội dung route con)
 *
 * Sử dụng như layout route trong React Router v6:
 * <Route element={<ProtectedRoute />}>
 *   <Route path="/dashboard" element={<Dashboard />} />
 * </Route>
 */
const ProtectedRoute = () => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '100vh',
        }}
      >
        <Spin size="large" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
