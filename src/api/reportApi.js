import axiosInstance from './axiosInstance';

/**
 * Lấy tổng quan báo cáo theo khoảng thời gian
 * @param {string} from - Ngày bắt đầu (ISO string hoặc YYYY-MM-DD)
 * @param {string} to - Ngày kết thúc (ISO string hoặc YYYY-MM-DD)
 */
export const getSummary = (from, to) => {
  return axiosInstance.get('/api/reports/summary', {
    params: { from, to },
  });
};

/**
 * Lấy phân phối điểm tín dụng theo khoảng thời gian
 * @param {string} from - Ngày bắt đầu
 * @param {string} to - Ngày kết thúc
 */
export const getCreditScoreDistribution = (from, to) => {
  return axiosInstance.get('/api/reports/credit-score-distribution', {
    params: { from, to },
  });
};

/**
 * Lấy phân phối mức độ rủi ro theo khoảng thời gian
 * @param {string} from - Ngày bắt đầu
 * @param {string} to - Ngày kết thúc
 */
export const getRiskDistribution = (from, to) => {
  return axiosInstance.get('/api/reports/risk-distribution', {
    params: { from, to },
  });
};

/**
 * Xuất báo cáo dạng CSV theo khoảng thời gian
 * @param {string} from - Ngày bắt đầu
 * @param {string} to - Ngày kết thúc
 * @returns {Promise} Response với responseType 'blob'
 */
export const exportCsv = (from, to) => {
  return axiosInstance.get('/api/reports/export/csv', {
    params: { from, to },
    responseType: 'blob',
  });
};
