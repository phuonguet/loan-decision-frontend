import axios from 'axios';
import { notification } from 'antd';

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080',
  timeout: 30000,
});

// Request interceptor: đính kèm JWT token từ localStorage
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: xử lý các HTTP error codes tập trung
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    // Xử lý timeout
    if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
      notification.error({
        message: 'Lỗi kết nối',
        description: 'Không thể kết nối đến máy chủ, vui lòng thử lại',
      });
      return Promise.reject(error);
    }

    const status = error.response?.status;

    if (status === 401) {
      // Xóa token và redirect về trang đăng nhập
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    } else if (status === 403) {
      notification.error({
        message: 'Không có quyền truy cập',
        description: 'Bạn không có quyền thực hiện thao tác này',
      });
    } else if (status === 400) {
      const message =
        error.response?.data?.message ||
        error.response?.data?.error ||
        'Dữ liệu không hợp lệ, vui lòng kiểm tra lại';
      notification.error({
        message: 'Lỗi dữ liệu',
        description: message,
      });
    } else if (status === 409) {
      const message =
        error.response?.data?.message ||
        error.response?.data?.error ||
        'Xung đột dữ liệu, vui lòng thử lại';
      notification.error({
        message: 'Xung đột',
        description: message,
      });
    } else if (status === 500) {
      notification.error({
        message: 'Lỗi hệ thống',
        description: 'Đã xảy ra lỗi hệ thống, vui lòng thử lại sau',
      });
    }
    // 404: trả về error để component tự xử lý (hiển thị empty state)

    return Promise.reject(error);
  }
);

export default axiosInstance;
