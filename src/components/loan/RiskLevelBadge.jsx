import React from 'react';
import { Tag } from 'antd';
import { RISK_LEVEL_COLOR, RISK_LEVEL_LABEL } from '../../utils/constants';

/**
 * RiskLevelBadge — hiển thị mức độ rủi ro đơn vay dưới dạng Ant Design Tag
 * với màu sắc phân biệt: xanh lá (LOW), vàng (MEDIUM), đỏ (HIGH).
 *
 * @param {string} riskLevel - Giá trị mức rủi ro từ RISK_LEVEL (LOW | MEDIUM | HIGH)
 */
const RiskLevelBadge = ({ riskLevel }) => {
  if (!riskLevel) return null;

  const color = RISK_LEVEL_COLOR[riskLevel] ?? 'default';
  const label = RISK_LEVEL_LABEL[riskLevel] ?? riskLevel;

  return <Tag color={color}>{label}</Tag>;
};

export default RiskLevelBadge;
