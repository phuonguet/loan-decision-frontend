import axiosInstance from './axiosInstance';

/**
 * Tạo đơn vay mới (DRAFT)
 * @param {Object} data - Dữ liệu đơn vay
 * @returns {Promise} Response chứa thông tin đơn vay vừa tạo
 */
export const createLoan = (data) => {
  return axiosInstance.post('/api/loans', data);
};

/**
 * Nộp đơn vay (chuyển từ DRAFT → SUBMITTED)
 * @param {string|number} id - ID đơn vay
 * @returns {Promise}
 */
export const submitLoan = (id) => {
  return axiosInstance.post(`/api/loans/${id}/submit`);
};

/**
 * Lấy danh sách đơn vay của khách hàng đang đăng nhập
 * @param {Object} params - Query params (page, size, sort, ...)
 * @returns {Promise}
 */
export const getMyLoans = (params) => {
  return axiosInstance.get('/api/loans/my', { params });
};

/**
 * Lấy toàn bộ danh sách đơn vay (dành cho CREDIT_OFFICER và MANAGER)
 * @param {Object} params - Query params (status, page, size, sort, dateFrom, dateTo, ...)
 * @returns {Promise}
 */
export const getAllLoans = (params) => {
  return axiosInstance.get('/api/loans', { params });
};

/**
 * Lấy chi tiết một đơn vay theo ID
 * @param {string|number} id - ID đơn vay
 * @returns {Promise}
 */
export const getLoanById = (id) => {
  return axiosInstance.get(`/api/loans/${id}`);
};

/**
 * Cập nhật thông tin đơn vay (chỉ khi ở trạng thái DRAFT)
 * @param {string|number} id - ID đơn vay
 * @param {Object} data - Dữ liệu cập nhật
 * @returns {Promise}
 */
export const updateLoan = (id, data) => {
  return axiosInstance.put(`/api/loans/${id}`, data);
};

/**
 * Validate đơn vay (trigger credit scoring)
 * @param {string|number} id - ID đơn vay
 * @returns {Promise}
 */
export const validateLoan = (id) => {
  return axiosInstance.post(`/api/loans/${id}/validate`);
};

/**
 * Trả lại đơn vay cho khách hàng bổ sung thông tin
 * @param {string|number} id - ID đơn vay
 * @param {string} note - Ghi chú lý do trả lại
 * @returns {Promise}
 */
export const returnLoan = (id, note) => {
  return axiosInstance.post(`/api/loans/${id}/return`, { note });
};

/**
 * Phê duyệt đơn vay (MANAGER only, trạng thái PENDING_REVIEW)
 * @param {string|number} id - ID đơn vay
 * @returns {Promise}
 */
export const approveLoan = (id) => {
  return axiosInstance.post(`/api/loans/${id}/approve`);
};

/**
 * Từ chối đơn vay (MANAGER only, trạng thái PENDING_REVIEW)
 * @param {string|number} id - ID đơn vay
 * @param {string} reason - Lý do từ chối (tối thiểu 10 ký tự)
 * @returns {Promise}
 */
export const rejectLoan = (id, reason) => {
  return axiosInstance.post(`/api/loans/${id}/reject`, { rejectionReason: reason });
};

// ─── Document APIs ────────────────────────────────────────────────────────────

/**
 * Lấy danh sách tài liệu của đơn vay
 * @param {string|number} loanId
 * @returns {Promise<LoanDocumentResponse[]>}
 */
export const getLoanDocuments = (loanId) => {
  return axiosInstance.get(`/api/loans/${loanId}/documents`);
};

/**
 * Upload tài liệu đính kèm cho đơn vay
 * @param {string|number} loanId
 * @param {File} file
 * @param {string} documentType - ID_CARD | INCOME_PROOF | BANK_STATEMENT | COLLATERAL | OTHER
 * @returns {Promise<LoanDocumentResponse>}
 */
export const uploadLoanDocument = (loanId, file, documentType = 'OTHER') => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('documentType', documentType);
  return axiosInstance.post(`/api/loans/${loanId}/documents`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};

/**
 * Lấy URL download/view tài liệu
 * @param {string|number} loanId
 * @param {string|number} docId
 * @param {boolean} inline - true để hiển thị inline trong trình duyệt
 * @returns {string} URL
 */
export const getLoanDocumentUrl = (loanId, docId, inline = true) => {
  const base = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';
  const token = localStorage.getItem('token');
  return `${base}/api/loans/${loanId}/documents/${docId}?inline=${inline}&token=${token}`;
};

/**
 * Xóa tài liệu
 * @param {string|number} loanId
 * @param {string|number} docId
 * @returns {Promise}
 */
export const deleteLoanDocument = (loanId, docId) => {
  return axiosInstance.delete(`/api/loans/${loanId}/documents/${docId}`);
};
