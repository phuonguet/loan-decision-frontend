import React, { useImperativeHandle } from 'react';
import { Form, InputNumber, Select, Input, Row, Col, Typography } from 'antd';
import { EMPLOYMENT_TYPE_OPTIONS } from '../../../utils/constants';

const { Title } = Typography;

/**
 * Step2Financial — Bước 2: Thông tin tài chính
 *
 * Fields:
 *   monthlyIncome  — InputNumber, min: 1 VND, required (Req 3.9)
 *   employmentType — Select với EMPLOYMENT_TYPE enum (Req 3.4)
 *   companyName    — text input, required
 *   currentDebt    — InputNumber, min: 0 VND, default: 0, required
 *   monthlyExpense — InputNumber, min: 0 VND (optional)
 *
 * Exposes validateFields() via ref so LoanWizard can trigger validation before advancing.
 * Initialises form from formData prop so data is preserved when navigating back (Req 3.10).
 */
const Step2Financial = React.forwardRef(({ formData, onValuesChange }, ref) => {
  const [form] = Form.useForm();

  useImperativeHandle(ref, () => ({
    validateFields: async () => {
      const values = await form.validateFields();
      return values;
    },
  }));

  React.useEffect(() => {
    form.setFieldsValue({
      employmentType: formData.employmentType || undefined,
      companyName: formData.companyName || '',
      monthlyIncome: formData.monthlyIncome != null && formData.monthlyIncome !== '' ? Number(formData.monthlyIncome) : undefined,
      currentDebt: formData.currentDebt != null && formData.currentDebt !== '' ? Number(formData.currentDebt) : 0,
      monthlyExpense: formData.monthlyExpense != null && formData.monthlyExpense !== '' ? Number(formData.monthlyExpense) : undefined,
    });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleValuesChange = (_, allValues) => {
    if (onValuesChange) {
      onValuesChange(allValues);
    }
  };

  const sectionTitleStyle = {
    fontSize: 15,
    fontWeight: 600,
    color: '#1a1a2e',
    margin: '0 0 16px 0',
  };

  return (
    <Form
      form={form}
      layout="vertical"
      onValuesChange={handleValuesChange}
      requiredMark
    >
      <Title level={5} style={sectionTitleStyle}>
        Thông tin tài chính
      </Title>

      <Row gutter={16}>
        <Col xs={24} sm={12}>
          <Form.Item
            name="monthlyIncome"
            label="Thu nhập hàng tháng"
            rules={[
              { required: true, message: 'Vui lòng nhập thu nhập hàng tháng' },
              { type: 'number', min: 1, message: 'Thu nhập phải lớn hơn 0' },
            ]}
          >
            <InputNumber
              style={{ width: '100%' }}
              placeholder="5,000,000"
              min={1}
              formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
              parser={(value) => value.replace(/,/g, '')}
              addonAfter="₫"
            />
          </Form.Item>
        </Col>
        <Col xs={24} sm={12}>
          <Form.Item
            name="employmentType"
            label="Loại hình công việc"
            rules={[{ required: true, message: 'Vui lòng chọn loại hình công việc' }]}
          >
            <Select placeholder="Chọn loại hình công việc" options={EMPLOYMENT_TYPE_OPTIONS} />
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col xs={24}>
          <Form.Item
            name="companyName"
            label="Tên công ty/Đơn vị"
            rules={[{ required: true, message: 'Vui lòng nhập tên công ty hoặc đơn vị' }]}
          >
            <Input placeholder="Công ty TNHH ABC" maxLength={200} />
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col xs={24} sm={12}>
          <Form.Item
            name="currentDebt"
            label="Nợ hiện tại"
            initialValue={0}
            rules={[
              { required: true, message: 'Vui lòng nhập dư nợ hiện tại (nhập 0 nếu không có)' },
              { type: 'number', min: 0, message: 'Dư nợ không được âm' },
            ]}
          >
            <InputNumber
              style={{ width: '100%' }}
              placeholder="0"
              min={0}
              formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
              parser={(value) => value.replace(/,/g, '')}
              addonAfter="₫"
            />
          </Form.Item>
        </Col>
        <Col xs={24} sm={12}>
          <Form.Item
            name="monthlyExpense"
            label="Chi tiêu hàng tháng"
            rules={[
              { type: 'number', min: 0, message: 'Chi tiêu không được âm' },
            ]}
          >
            <InputNumber
              style={{ width: '100%' }}
              placeholder="0"
              min={0}
              formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
              parser={(value) => value.replace(/,/g, '')}
              addonAfter="₫"
            />
          </Form.Item>
        </Col>
      </Row>
    </Form>
  );
});

Step2Financial.displayName = 'Step2Financial';

export default Step2Financial;
