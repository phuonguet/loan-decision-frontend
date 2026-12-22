import axiosInstance from './axiosInstance';

/**
 * Đăng nhập với username và password.
 * @param {string} username
 * @param {string} password
 * @returns {Promise<{ token: string, role: string, username: string }>}
 */
export const login = (username, password) => {
  return axiosInstance.post('/api/auth/login', { username, password });
};

/**
 * Lấy thông tin người dùng hiện tại từ JWT token.
 * @returns {Promise<{ username: string, role: string, email: string, fullName: string }>}
 */
export const getMe = () => {
  return axiosInstance.get('/api/auth/me');
};

/**
 * Đăng ký tài khoản khách hàng mới.
 * @param {{ username, password, email, fullName, phone }} data
 * @returns {Promise<{ userId, username, email, fullName, role, message }>}
 */
export const register = (data) => {
  return axiosInstance.post('/api/auth/register', data);
};
