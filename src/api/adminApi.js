import axiosInstance from './axiosInstance';

/**
 * Lấy danh sách cấu hình hệ thống
 * @returns {Promise} Response chứa danh sách cấu hình
 */
export const getConfigs = () => {
  return axiosInstance.get('/api/admin/configs');
};

/**
 * Cập nhật giá trị một cấu hình theo key
 * @param {string} key - Khóa cấu hình
 * @param {*} value - Giá trị mới
 * @returns {Promise}
 */
export const updateConfig = (key, value) => {
  return axiosInstance.put(`/api/admin/configs/${key}`, { value });
};

/**
 * Lấy danh sách audit logs
 * @param {Object} params - Query params (page, size, sort, userId, action, dateFrom, dateTo, ...)
 * @returns {Promise}
 */
export const getAuditLogs = (params) => {
  return axiosInstance.get('/api/admin/audit-logs', { params });
};

/**
 * Lấy danh sách người dùng trong hệ thống
 * @returns {Promise} Response chứa danh sách users
 */
export const getUsers = () => {
  return axiosInstance.get('/api/admin/users');
};
