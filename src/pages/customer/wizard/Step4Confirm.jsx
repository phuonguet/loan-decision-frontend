import React from 'react';
import { Descriptions, Button, Typography, Alert, Row, Col, Divider } from 'antd';
import { SendOutlined, CheckCircleOutlined } from '@ant-design/icons';
import { formatCurrency, formatDate } from '../../../utils/formatters';
import { EMPLOYMENT_TYPE_LABEL } from '../../../utils/constants';

const { Title, Text } = Typography;

const GENDER_LABEL = {
  MALE: 'Nam',
  FEMALE: 'Nữ',
  OTHER: 'Khác',
};

const LOAN_PURPOSE_LABEL = {
  HOME: 'Mua nhà/Căn hộ',
  CAR: 'Mua xe',
  CONSUMER: 'Tiêu dùng',
  BUSINESS: 'Kinh doanh',
  RENOVATION: 'Sửa nhà',
  OTHER: 'Khác',
};

/**
 * Step4Confirm — Bước 4: Xác nhận và gửi đơn
 *
 * Props:
 *   formData         — all collected form data from steps 1–3
 *   pendingFilesCount — số file đã chọn ở Step3
 *   onSubmit         — async function called when user confirms submission
 *   submitting       — boolean, true while API calls are in progress (Req 3.14)
 */
const Step4Confirm = ({ formData, pendingFilesCount = 0, onSubmit, submitting }) => {
  const sectionStyle = {
    background: '#fafafa',
    borderRadius: 10,
    padding: '16px 20px',
    marginBottom: 16,
  };

  const labelStyle = { color: '#8c8c8c', fontSize: 13 };
  const valueStyle = { color: '#1a1a2e', fontSize: 13, fontWeight: 500 };

  const InfoRow = ({ label, value }) => (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #f0f0f0' }}>
      <Text style={labelStyle}>{label}</Text>
      <Text style={valueStyle}>{value || '—'}</Text>
    </div>
  );

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <Title level={5} style={{ margin: '0 0 4px', color: '#1a1a2e' }}>
          Kiểm tra thông tin trước khi gửi đơn
        </Title>
        <Text type="secondary" style={{ fontSize: 13 }}>
          Vui lòng xem lại toàn bộ thông tin bên dưới. Sau khi gửi, đơn vay sẽ không thể chỉnh sửa.
        </Text>
      </div>

      <Row gutter={[16, 0]}>
        {/* Left column */}
        <Col xs={24} md={12}>
          {/* Thông tin khoản vay */}
          <div style={sectionStyle}>
            <Text strong style={{ fontSize: 13, color: '#7c6fcd', display: 'block', marginBottom: 10 }}>
              💰 Thông tin khoản vay
            </Text>
            <InfoRow
              label="Số tiền vay"
              value={
                formData.loanAmount !== '' && formData.loanAmount !== undefined
                  ? formatCurrency(formData.loanAmount)
                  : '—'
              }
            />
            <InfoRow
              label="Thời hạn vay"
              value={formData.loanTerm ? `${formData.loanTerm} tháng` : '—'}
            />
            <InfoRow
              label="Mục đích vay"
              value={LOAN_PURPOSE_LABEL[formData.loanPurpose] || formData.loanPurpose || '—'}
            />
            {formData.purposeDescription && (
              <InfoRow label="Mô tả" value={formData.purposeDescription} />
            )}
          </div>

          {/* Thông tin tài chính */}
          <div style={sectionStyle}>
            <Text strong style={{ fontSize: 13, color: '#52c41a', display: 'block', marginBottom: 10 }}>
              📊 Thông tin tài chính
            </Text>
            <InfoRow
              label="Loại hình công việc"
              value={EMPLOYMENT_TYPE_LABEL[formData.employmentType] || formData.employmentType || '—'}
            />
            <InfoRow label="Tên công ty/Đơn vị" value={formData.companyName} />
            <InfoRow
              label="Thu nhập hàng tháng"
              value={
                formData.monthlyIncome !== '' && formData.monthlyIncome !== undefined
                  ? formatCurrency(formData.monthlyIncome)
                  : '—'
              }
            />
            <InfoRow
              label="Dư nợ hiện tại"
              value={
                formData.currentDebt !== '' && formData.currentDebt !== undefined
                  ? formatCurrency(formData.currentDebt)
                  : '—'
              }
            />
          </div>
        </Col>

        {/* Right column */}
        <Col xs={24} md={12}>
          {/* Thông tin cá nhân */}
          <div style={sectionStyle}>
            <Text strong style={{ fontSize: 13, color: '#fa8c16', display: 'block', marginBottom: 10 }}>
              👤 Thông tin cá nhân
            </Text>
            <InfoRow label="Họ và tên" value={formData.applicantName} />
            <InfoRow label="Số CMND/CCCD" value={formData.idNumber} />
            <InfoRow label="Số điện thoại" value={formData.phone} />
            <InfoRow label="Email" value={formData.email} />
            <InfoRow label="Địa chỉ" value={formData.address} />
            {formData.dateOfBirth && (
              <InfoRow label="Ngày sinh" value={formatDate(formData.dateOfBirth)} />
            )}
            {formData.gender && (
              <InfoRow label="Giới tính" value={GENDER_LABEL[formData.gender] || formData.gender} />
            )}
          </div>
        </Col>
      </Row>

      {/* Files count */}
      {pendingFilesCount > 0 && (
        <div
          style={{
            marginBottom: 16,
            padding: '10px 16px',
            background: '#f6ffed',
            borderRadius: 8,
            border: '1px solid #b7eb8f',
          }}
        >
          <Text style={{ fontSize: 13, color: '#52c41a' }}>
            📎 {pendingFilesCount} tài liệu sẽ được tải lên cùng với đơn vay
          </Text>
        </div>
      )}

      {/* Warning notice */}
      <Alert
        type="warning"
        showIcon
        message="Lưu ý quan trọng"
        description='Sau khi nhấn "Gửi đơn", thông tin sẽ được gửi đến hệ thống để xử lý. Bạn sẽ không thể chỉnh sửa đơn vay sau khi đã nộp.'
        style={{ marginBottom: 24, borderRadius: 8 }}
      />

      <Divider />

      {/* Submit button — Req 3.14: loading state + disabled while submitting */}
      <div style={{ textAlign: 'right' }}>
        <Button
          size="large"
          icon={<SendOutlined />}
          loading={submitting}
          disabled={submitting}
          onClick={onSubmit}
          style={{
            background: submitting ? undefined : 'linear-gradient(135deg, #7c6fcd, #9b59b6)',
            border: 'none',
            color: '#fff',
            borderRadius: 8,
            fontWeight: 500,
            minWidth: 140,
          }}
        >
          {submitting ? 'Đang gửi đơn...' : 'Gửi đơn'}
        </Button>
      </div>
    </div>
  );
};

export default Step4Confirm;
