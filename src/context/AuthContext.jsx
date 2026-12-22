import React, { createContext, useState, useCallback, useEffect } from 'react';
import * as authApi from '../api/authApi';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  const isAuthenticated = user !== null;

  /**
   * Lưu token vào localStorage và set user state.
   * @param {string} newToken
   * @param {{ username, role, email, fullName }} newUser
   */
  const login = useCallback((newToken, newUser) => {
    localStorage.setItem('token', newToken);
    setToken(newToken);
    setUser(newUser);
  }, []);

  /**
   * Xóa token khỏi localStorage và reset state về trạng thái chưa xác thực.
   */
  const logout = useCallback(() => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  }, []);

  /**
   * Đọc token từ localStorage → gọi authApi.getMe() → set user hoặc clear token.
   * Được gọi khi ứng dụng khởi động (page refresh) để khôi phục phiên làm việc.
   */
  const restoreSession = useCallback(async () => {
    const storedToken = localStorage.getItem('token');

    if (!storedToken) {
      // Không có token, không cần restore
      setLoading(false);
      return;
    }

    setToken(storedToken);

    try {
      const response = await authApi.getMe();
      const userData = response.data;
      setUser(userData);
    } catch (error) {
      // Token không hợp lệ hoặc hết hạn (401) → clear token
      localStorage.removeItem('token');
      setToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  // Khôi phục phiên khi ứng dụng mount
  useEffect(() => {
    restoreSession();
  }, [restoreSession]);

  const value = {
    user,
    token,
    loading,
    isAuthenticated,
    login,
    logout,
    restoreSession,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
