import React from 'react';
import { Table, Button, Typography, Empty } from 'antd';
import { EyeOutlined } from '@ant-design/icons';
import StatusBadge from '../common/StatusBadge';
import { formatCurrency, formatDate } from '../../utils/formatters';

const { Text } = Typography;

/**
 * LoanTable — bảng danh sách đơn vay tái sử dụng được với Ant Design Table.
 *
 * @param {Array}    dataSource    - Mảng dữ liệu đơn vay
 * @param {boolean}  loading       - Trạng thái loading
 * @param {object}   pagination    - Cấu hình phân trang (Ant Design pagination object)
 * @param {Function} onRow         - Callback onRow cho Table (nhận record, trả về event handlers)
 * @param {Function} onViewDetail  - Callback khi nhấn nút "Xem chi tiết", nhận record làm tham số
 * @param {Array}    extraColumns  - Các cột bổ sung chèn vào trước cột hành động
 * @param {string}   rowKey        - Tên trường dùng làm key cho mỗi hàng (mặc định: "id")
 */
const LoanTable = ({
  dataSource = [],
  loading = false,
  pagination,
  onRow,
  onViewDetail,
  extraColumns = [],
  rowKey = 'id',
}) => {
  const standardColumns = [
    {
      title: 'Mã đơn',
      key: 'applicationId',
      width: 160,
      render: (_, record) => {
        const id = record.applicationId ?? record.id;
        if (id == null) return <Text type="secondary">—</Text>;
        return (
          <Text strong style={{ fontFamily: 'monospace', color: '#7c6fcd', fontSize: 13 }}>
            {`#LA${String(id).padStart(5, '0')}`}
          </Text>
        );
      },
    },
    {
      title: 'Tên khách hàng',
      dataIndex: 'applicantName',
      key: 'applicantName',
      width: 180,
      render: (name) => name || '—',
    },
    {
      title: 'Số tiền vay',
      dataIndex: 'loanAmount',
      key: 'loanAmount',
      width: 160,
      align: 'right',
      render: (amount) => formatCurrency(amount),
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      width: 140,
      render: (status) => <StatusBadge status={status} />,
    },
    {
      title: 'Ngày nộp',
      key: 'submittedAt',
      width: 120,
      render: (_, record) => {
        const date = record.submittedAt || record.createdAt;
        return formatDate(date);
      },
    },
    ...extraColumns,
    {
      title: 'Hành động',
      key: 'action',
      width: 130,
      fixed: 'right',
      render: (_, record) => (
        <Button
          type="primary"
          size="small"
          icon={<EyeOutlined />}
          onClick={(e) => {
            e.stopPropagation();
            if (onViewDetail) onViewDetail(record);
          }}
        >
          Xem chi tiết
        </Button>
      ),
    },
  ];

  return (
    <Table
      rowKey={rowKey === 'id' ? (record) => record.applicationId ?? record.id : rowKey}
      dataSource={dataSource}
      columns={standardColumns}
      loading={loading}
      pagination={
        pagination !== undefined
          ? pagination
          : { pageSize: 20, showSizeChanger: false, showTotal: (total) => `Tổng ${total} đơn` }
      }
      onRow={onRow}
      scroll={{ x: 'max-content' }}
      size="middle"
      locale={{
        emptyText: <Empty description="Không có dữ liệu" />,
      }}
    />
  );
};

export default LoanTable;
