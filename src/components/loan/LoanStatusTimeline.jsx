import React from 'react';
import { Timeline, Typography, Empty } from 'antd';
import {
  ClockCircleOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  SyncOutlined,
  FileTextOutlined,
  BellOutlined,
  TrophyOutlined,
  AuditOutlined,
  StarOutlined,
} from '@ant-design/icons';
import { LOAN_STATUS_COLOR, LOAN_STATUS_LABEL } from '../../utils/constants';
import { formatDateTime } from '../../utils/formatters';

const { Text } = Typography;

/**
 * Trả về icon tương ứng với trạng thái đơn vay.
 * @param {string} status - Giá trị trạng thái từ LOAN_STATUS
 * @returns {React.ReactNode} Icon component
 */
const getStatusIcon = (status) => {
  switch (status) {
    case 'DRAFT':
      return <FileTextOutlined />;
    case 'SUBMITTED':
      return <ClockCircleOutlined />;
    case 'PROCESSING':
      return <SyncOutlined spin />;
    case 'SCORED':
      return <StarOutlined />;
    case 'APPROVED':
      return <CheckCircleOutlined />;
    case 'REJECTED':
      return <CloseCircleOutlined />;
    case 'PENDING_REVIEW':
      return <AuditOutlined />;
    case 'NOTIFIED':
      return <BellOutlined />;
    case 'COMPLETED':
      return <TrophyOutlined />;
    default:
      return <ClockCircleOutlined />;
  }
};

/**
 * Chuyển đổi màu Ant Design Tag sang màu dùng được trong Timeline dot.
 * Ant Design Timeline color chỉ nhận: 'blue' | 'red' | 'green' | 'gray' | hex string.
 * Các màu đặc biệt như 'geekblue', 'cyan', 'orange', 'purple', 'success' cần map sang hex.
 */
const TIMELINE_COLOR_MAP = {
  default: 'gray',
  blue: 'blue',
  cyan: '#13c2c2',
  geekblue: '#2f54eb',
  green: 'green',
  success: 'green',
  red: 'red',
  orange: '#fa8c16',
  purple: '#722ed1',
};

const getTimelineColor = (status) => {
  const antColor = LOAN_STATUS_COLOR[status] ?? 'default';
  return TIMELINE_COLOR_MAP[antColor] ?? antColor;
};

/**
 * LoanStatusTimeline — hiển thị lịch sử trạng thái đơn vay theo thứ tự thời gian
 * bằng Ant Design Timeline, mỗi item có icon và màu tương ứng với trạng thái.
 *
 * @param {Array} statusHistory - Mảng các bản ghi thay đổi trạng thái.
 *   Mỗi phần tử có thể có các trường:
 *     - status {string}       - Giá trị trạng thái (LOAN_STATUS)
 *     - changedAt | timestamp {string|Date} - Thời điểm thay đổi
 *     - note | comment {string} - Ghi chú tùy chọn
 */
const LoanStatusTimeline = ({ statusHistory }) => {
  if (!statusHistory || statusHistory.length === 0) {
    return <Empty description="Chưa có lịch sử trạng thái" image={Empty.PRESENTED_IMAGE_SIMPLE} />;
  }

  // Sắp xếp theo thứ tự thời gian tăng dần (cũ nhất trước)
  const sorted = [...statusHistory].sort((a, b) => {
    const timeA = new Date(a.changedAt ?? a.timestamp ?? 0).getTime();
    const timeB = new Date(b.changedAt ?? b.timestamp ?? 0).getTime();
    return timeA - timeB;
  });

  const items = sorted.map((entry, index) => {
    const { status, changedAt, timestamp, note, comment } = entry;
    const timeValue = changedAt ?? timestamp;
    const noteText = note ?? comment;
    const label = LOAN_STATUS_LABEL[status] ?? status;
    const color = getTimelineColor(status);
    const icon = getStatusIcon(status);
    const isLast = index === sorted.length - 1;

    return {
      key: index,
      color,
      dot: (
        <span
          style={{
            color: color === 'gray' ? '#8c8c8c' : color,
            fontSize: 16,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {icon}
        </span>
      ),
      children: (
        <div style={{ paddingBottom: isLast ? 0 : 4 }}>
          <Text strong style={{ fontSize: 14 }}>
            {label}
          </Text>
          {timeValue && (
            <div>
              <Text type="secondary" style={{ fontSize: 12 }}>
                {formatDateTime(timeValue)}
              </Text>
            </div>
          )}
          {noteText && (
            <div style={{ marginTop: 4 }}>
              <Text type="secondary" style={{ fontSize: 13 }}>
                {noteText}
              </Text>
            </div>
          )}
        </div>
      ),
    };
  });

  return <Timeline items={items} />;
};

export default LoanStatusTimeline;
