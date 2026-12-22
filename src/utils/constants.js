// User roles
export const ROLES = {
  CUSTOMER: 'CUSTOMER',
  CREDIT_OFFICER: 'CREDIT_OFFICER',
  MANAGER: 'MANAGER',
};

// Loan application statuses
export const LOAN_STATUS = {
  DRAFT: 'DRAFT',
  SUBMITTED: 'SUBMITTED',
  PROCESSING: 'PROCESSING',
  SCORED: 'SCORED',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
  PENDING_REVIEW: 'PENDING_REVIEW',
  NOTIFIED: 'NOTIFIED',
  COMPLETED: 'COMPLETED',
};

// Ant Design Tag color for each loan status
export const LOAN_STATUS_COLOR = {
  [LOAN_STATUS.DRAFT]: 'default',
  [LOAN_STATUS.SUBMITTED]: 'blue',
  [LOAN_STATUS.PROCESSING]: 'cyan',
  [LOAN_STATUS.SCORED]: 'geekblue',
  [LOAN_STATUS.APPROVED]: 'green',
  [LOAN_STATUS.REJECTED]: 'red',
  [LOAN_STATUS.PENDING_REVIEW]: 'orange',
  [LOAN_STATUS.NOTIFIED]: 'purple',
  [LOAN_STATUS.COMPLETED]: 'success',
};

// Vietnamese label for each loan status
export const LOAN_STATUS_LABEL = {
  [LOAN_STATUS.DRAFT]: 'Nháp',
  [LOAN_STATUS.SUBMITTED]: 'Đã nộp',
  [LOAN_STATUS.PROCESSING]: 'Đang xử lý',
  [LOAN_STATUS.SCORED]: 'Đã chấm điểm',
  [LOAN_STATUS.APPROVED]: 'Đã phê duyệt',
  [LOAN_STATUS.REJECTED]: 'Đã từ chối',
  [LOAN_STATUS.PENDING_REVIEW]: 'Chờ xem xét',
  [LOAN_STATUS.NOTIFIED]: 'Đã thông báo',
  [LOAN_STATUS.COMPLETED]: 'Hoàn thành',
};

// Risk levels
export const RISK_LEVEL = {
  LOW: 'LOW',
  MEDIUM: 'MEDIUM',
  HIGH: 'HIGH',
};

// Ant Design Tag color for each risk level
export const RISK_LEVEL_COLOR = {
  [RISK_LEVEL.LOW]: 'green',
  [RISK_LEVEL.MEDIUM]: 'gold',
  [RISK_LEVEL.HIGH]: 'red',
};

// Vietnamese label for each risk level
export const RISK_LEVEL_LABEL = {
  [RISK_LEVEL.LOW]: 'Thấp',
  [RISK_LEVEL.MEDIUM]: 'Trung bình',
  [RISK_LEVEL.HIGH]: 'Cao',
};

// Employment types (matches backend EmploymentType enum)
export const EMPLOYMENT_TYPE = {
  FULL_TIME: 'FULL_TIME',
  PART_TIME: 'PART_TIME',
  SELF_EMPLOYED: 'SELF_EMPLOYED',
  UNEMPLOYED: 'UNEMPLOYED',
};

// Vietnamese label for each employment type
export const EMPLOYMENT_TYPE_LABEL = {
  [EMPLOYMENT_TYPE.FULL_TIME]: 'Toàn thời gian',
  [EMPLOYMENT_TYPE.PART_TIME]: 'Bán thời gian',
  [EMPLOYMENT_TYPE.SELF_EMPLOYED]: 'Tự kinh doanh',
  [EMPLOYMENT_TYPE.UNEMPLOYED]: 'Không có việc làm',
};

// Options array for Ant Design Select (employmentType field in Step2Financial)
export const EMPLOYMENT_TYPE_OPTIONS = Object.values(EMPLOYMENT_TYPE).map((value) => ({
  value,
  label: EMPLOYMENT_TYPE_LABEL[value],
}));
