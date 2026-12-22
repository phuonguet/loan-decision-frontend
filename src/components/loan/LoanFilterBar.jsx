import React from 'react';
import { Form, Select, DatePicker, InputNumber, Button, Space } from 'antd';
import { SearchOutlined, ClearOutlined } from '@ant-design/icons';
import { LOAN_STATUS, LOAN_STATUS_LABEL } from '../../utils/constants';

const { RangePicker } = DatePicker;

// Build Select options from LOAN_STATUS constants
const STATUS_OPTIONS = Object.values(LOAN_STATUS).map((value) => ({
  value,
  label: LOAN_STATUS_LABEL[value] ?? value,
}));

/**
 * LoanFilterBar — thanh lọc đơn vay với Ant Design Form inline.
 *
 * @param {Function} onFilter  - Callback nhận object filter khi nhấn "Tìm kiếm" hoặc "Xóa bộ lọc".
 *                               Shape: { status, dateRange, minAmount, maxAmount }
 * @param {boolean}  loading   - Trạng thái loading (disable các nút khi đang tải)
 */
const LoanFilterBar = ({ onFilter, loading = false }) => {
  const [form] = Form.useForm();

  /**
   * Xử lý submit form — thu thập giá trị và gọi onFilter.
   */
  const handleSearch = () => {
    const values = form.getFieldsValue();
    if (onFilter) {
      onFilter({
        status: values.status ?? null,
        dateRange: values.dateRange ?? null,
        minAmount: values.minAmount ?? null,
        maxAmount: values.maxAmount ?? null,
      });
    }
  };

  /**
   * Xóa toàn bộ bộ lọc và gọi onFilter với giá trị rỗng.
   */
  const handleClear = () => {
    form.resetFields();
    if (onFilter) {
      onFilter({
        status: null,
        dateRange: null,
        minAmount: null,
        maxAmount: null,
      });
    }
  };

  return (
    <Form
      form={form}
      layout="inline"
      onFinish={handleSearch}
      style={{ rowGap: 8 }}
    >
      {/* Lọc theo trạng thái */}
      <Form.Item name="status" label="Trạng thái">
        <Select
          allowClear
          placeholder="Tất cả trạng thái"
          options={STATUS_OPTIONS}
          style={{ minWidth: 180 }}
          disabled={loading}
        />
      </Form.Item>

      {/* Lọc theo khoảng ngày */}
      <Form.Item name="dateRange" label="Ngày nộp">
        <RangePicker
          format="DD/MM/YYYY"
          placeholder={['Từ ngày', 'Đến ngày']}
          disabled={loading}
          style={{ minWidth: 240 }}
        />
      </Form.Item>

      {/* Lọc theo khoảng số tiền */}
      <Form.Item name="minAmount" label="Số tiền từ">
        <InputNumber
          min={0}
          placeholder="0"
          formatter={(value) =>
            value ? `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, '.') : ''
          }
          parser={(value) => value?.replace(/\./g, '') ?? ''}
          addonAfter="₫"
          style={{ width: 160 }}
          disabled={loading}
        />
      </Form.Item>

      <Form.Item name="maxAmount" label="đến">
        <InputNumber
          min={0}
          placeholder="0"
          formatter={(value) =>
            value ? `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, '.') : ''
          }
          parser={(value) => value?.replace(/\./g, '') ?? ''}
          addonAfter="₫"
          style={{ width: 160 }}
          disabled={loading}
        />
      </Form.Item>

      {/* Nút hành động */}
      <Form.Item>
        <Space>
          <Button
            type="primary"
            htmlType="submit"
            icon={<SearchOutlined />}
            loading={loading}
          >
            Tìm kiếm
          </Button>
          <Button
            icon={<ClearOutlined />}
            onClick={handleClear}
            disabled={loading}
          >
            Xóa bộ lọc
          </Button>
        </Space>
      </Form.Item>
    </Form>
  );
};

export default LoanFilterBar;
