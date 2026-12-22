import React, { useImperativeHandle } from 'react';
import { Form, Input, DatePicker, Select, Typography, Divider, Row, Col, InputNumber } from 'antd';
import dayjs from 'dayjs';

const { Option } = Select;
const { Title, Text } = Typography;

const LOAN_PURPOSE_OPTIONS = [
  { value: 'HOME', label: 'Mua nhà/Căn hộ' },
  { value: 'CAR', label: 'Mua xe' },
  { value: 'CONSUMER', label: 'Tiêu dùng' },
  { value: 'BUSINESS', label: 'Kinh doanh' },
  { value: 'RENOVATION', label: 'Sửa nhà' },
  { value: 'OTHER', label: 'Khác' },
];

const LOAN_TERM_OPTIONS = [6, 12, 24, 36, 48, 60];

/**
 * Step1BasicInfo — Bước 1: Thông tin cơ bản về khoản vay
 *
 * Section 1: Thông tin khoản vay (loanAmount, loanTerm, loanPurpose, purposeDescription)
 * Section 2: Thông tin cá nhân (applicantName, idNumber, phone, email, address)
 *
 * Exposes validateFields() via ref so LoanWizard can trigger validation before advancing.
 * Initialises form from formData prop so data is preserved when navigating back (Req 3.10).
 */
const Step1BasicInfo = React.forwardRef(({ formData, onValuesChange }, ref) => {
  const [form] = Form.useForm();

  useImperativeHandle(ref, () => ({
    validateFields: async () => {
      const values = await form.validateFields();
      return values;
    },
  }));

  React.useEffect(() => {
    form.setFieldsValue({
      // Loan info
      loanAmount: formData.loanAmount != null && formData.loanAmount !== '' ? Number(formData.loanAmount) : undefined,
      loanTerm: formData.loanTerm || undefined,
      loanPurpose: formData.loanPurpose || undefined,
      purposeDescription: formData.purposeDescription || '',
      // Personal info
      applicantName: formData.applicantName || '',
      idNumber: formData.idNumber || '',
      phone: formData.phone || '',
      email: formData.email || '',
      address: formData.address || '',
      // Date fields — restore dayjs object từ chuỗi YYYY-MM-DD
      dateOfBirth: formData.dateOfBirth ? dayjs(formData.dateOfBirth, 'YYYY-MM-DD') : null,
      gender: formData.gender || undefined,
    });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleValuesChange = (_, allValues) => {
    if (onValuesChange) {
      onValuesChange({
        ...allValues,
        // Gửi dạng YYYY-MM-DD để Java LocalDate parse được
        dateOfBirth: allValues.dateOfBirth ? allValues.dateOfBirth.format('YYYY-MM-DD') : null,
      });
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
      {/* Section 1: Thông tin khoản vay */}
      <Title level={5} style={sectionTitleStyle}>
        Thông tin khoản vay
      </Title>

      <Row gutter={16}>
        <Col xs={24} sm={12}>
          <Form.Item
            name="loanAmount"
            label="Số tiền vay"
            rules={[
              { required: true, message: 'Vui lòng nhập số tiền vay' },
              { type: 'number', min: 1_000_000, message: 'Số tiền vay tối thiểu là 1.000.000 ₫' },
              { type: 'number', max: 5_000_000_000, message: 'Số tiền vay tối đa là 5.000.000.000 ₫' },
            ]}
          >
            <InputNumber
              style={{ width: '100%' }}
              placeholder="10,000,000"
              min={1_000_000}
              max={5_000_000_000}
              formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
              parser={(value) => value.replace(/,/g, '')}
              addonAfter="đ"
            />
          </Form.Item>
          <Text type="secondary" style={{ fontSize: 12, display: 'block', marginTop: -16, marginBottom: 16 }}>
            Tối thiểu 1.000.000đ - Tối đa 5.000.000.000đ
          </Text>
        </Col>
        <Col xs={24} sm={12}>
          <Form.Item
            name="loanTerm"
            label="Thời hạn vay"
            rules={[{ required: true, message: 'Vui lòng chọn thời hạn vay' }]}
          >
            <Select placeholder="Chọn thời hạn vay">
              {LOAN_TERM_OPTIONS.map((months) => (
                <Option key={months} value={months}>
                  {months} tháng
                </Option>
              ))}
            </Select>
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col xs={24}>
          <Form.Item
            name="loanPurpose"
            label="Mục đích vay"
            rules={[{ required: true, message: 'Vui lòng chọn mục đích vay' }]}
          >
            <Select placeholder="Chọn mục đích vay" options={LOAN_PURPOSE_OPTIONS} />
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col xs={24}>
          <Form.Item
            name="purposeDescription"
            label="Mô tả chi tiết mục đích vay"
          >
            <Input.TextArea
              placeholder="Mô tả chi tiết về mục đích sử dụng khoản vay..."
              rows={3}
              maxLength={500}
            />
          </Form.Item>
        </Col>
      </Row>

      <Divider style={{ margin: '8px 0 20px' }} />

      {/* Section 2: Thông tin cá nhân */}
      <Title level={5} style={sectionTitleStyle}>
        Thông tin cá nhân
      </Title>

      <Row gutter={16}>
        <Col xs={24} sm={12}>
          <Form.Item
            name="applicantName"
            label="Họ và tên"
            rules={[{ required: true, message: 'Vui lòng nhập họ và tên' }]}
          >
            <Input placeholder="Nguyễn Văn A" maxLength={100} />
          </Form.Item>
        </Col>
        <Col xs={24} sm={12}>
          <Form.Item
            name="idNumber"
            label="Số CMND/CCCD"
            rules={[
              { required: true, message: 'Vui lòng nhập số CMND/CCCD' },
              { pattern: /^\d{9,12}$/, message: 'Số CMND/CCCD phải có 9–12 chữ số' },
            ]}
          >
            <Input placeholder="012345678901" maxLength={12} />
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col xs={24} sm={12}>
          <Form.Item
            name="dateOfBirth"
            label="Ngày sinh"
            rules={[{ required: true, message: 'Vui lòng chọn ngày sinh' }]}
          >
            <DatePicker
              style={{ width: '100%' }}
              placeholder="Chọn ngày sinh"
              format="DD/MM/YYYY"
              disabledDate={(current) => current && current > dayjs().subtract(18, 'year')}
            />
          </Form.Item>
        </Col>
        <Col xs={24} sm={12}>
          <Form.Item
            name="gender"
            label="Giới tính"
          >
            <Select placeholder="Chọn giới tính">
              <Option value="MALE">Nam</Option>
              <Option value="FEMALE">Nữ</Option>
              <Option value="OTHER">Khác</Option>
            </Select>
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col xs={24} sm={12}>
          <Form.Item
            name="phone"
            label="Số điện thoại"
            rules={[
              { required: true, message: 'Vui lòng nhập số điện thoại' },
              {
                pattern: /^(0|\+84)[0-9]{8,10}$/,
                message: 'Số điện thoại không hợp lệ',
              },
            ]}
          >
            <Input placeholder="0901234567" maxLength={15} />
          </Form.Item>
        </Col>
        <Col xs={24} sm={12}>
          <Form.Item
            name="email"
            label="Email"
            rules={[
              { required: true, message: 'Vui lòng nhập email' },
              { type: 'email', message: 'Email không hợp lệ' },
            ]}
          >
            <Input placeholder="example@email.com" maxLength={100} />
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col xs={24}>
          <Form.Item
            name="address"
            label="Địa chỉ liên hệ"
            rules={[{ required: true, message: 'Vui lòng nhập địa chỉ' }]}
          >
            <Input.TextArea
              placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành phố"
              rows={2}
              maxLength={500}
            />
          </Form.Item>
        </Col>
      </Row>

      {/* end of form */}
    </Form>
  );
});

Step1BasicInfo.displayName = 'Step1BasicInfo';

export default Step1BasicInfo;
