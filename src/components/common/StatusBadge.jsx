import React from 'react';
import { Tag } from 'antd';
import { LOAN_STATUS_COLOR, LOAN_STATUS_LABEL } from '../../utils/constants';

/**
 * StatusBadge — hiển thị trạng thái đơn vay dưới dạng Ant Design Tag
 * với màu sắc và nhãn tiếng Việt tương ứng.
 *
 * @param {string} status - Giá trị trạng thái từ LOAN_STATUS
 */
const StatusBadge = ({ status }) => {
  const color = LOAN_STATUS_COLOR[status] ?? 'default';
  const label = LOAN_STATUS_LABEL[status] ?? status;

  return <Tag color={color}>{label}</Tag>;
};

export default StatusBadge;
