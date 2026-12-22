import React from 'react';
import { Navigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';

/**
 * RoleRoute — bảo vệ các route theo vai trò (role).
 *
 * - Kiểm tra `user.role` từ AuthContext so với danh sách `allowedRoles`
 * - Nếu role không khớp: redirect về /403
 * - Nếu role hợp lệ: render children
 *
 * Phải được đặt bên trong ProtectedRoute (đã xác thực) để đảm bảo user không null.
 *
 * Sử dụng:
 * <ProtectedRoute>
 *   <RoleRoute allowedRoles={['MANAGER']}>
 *     <ReportPage />
 *   </RoleRoute>
 * </ProtectedRoute>
 *
 * @param {{ allowedRoles: string[], children: React.ReactNode }} props
 */
const RoleRoute = ({ allowedRoles, children }) => {
  const { user } = useAuth();

  if (!user || !allowedRoles.includes(user.role)) {
    return <Navigate to="/403" replace />;
  }

  return children;
};

export default RoleRoute;
