import React, { useImperativeHandle, useState } from 'react';
import {
  Form,
  InputNumber,
  Select,
  Input,
  Typography,
  Upload,
  Row,
  Col,
  Button,
  List,
  Tag,
  Space,
} from 'antd';
import {
  InboxOutlined,
  FileTextOutlined,
  IdcardOutlined,
  BankOutlined,
  DeleteOutlined,
  FilePdfOutlined,
  FileImageOutlined,
  FileOutlined,
} from '@ant-design/icons';

const { Title, Text } = Typography;
const { Dragger } = Upload;
const { Option } = Select;

const DOC_TYPE_OPTIONS = [
  { value: 'ID_CARD', label: 'CMND/CCCD' },
  { value: 'INCOME_PROOF', label: 'Giấy tờ thu nhập' },
  { value: 'BANK_STATEMENT', label: 'Sao kê ngân hàng' },
  { value: 'COLLATERAL', label: 'Tài sản thế chấp' },
  { value: 'OTHER', label: 'Khác' },
];

const DOC_TYPE_COLOR = {
  ID_CARD: 'purple',
  INCOME_PROOF: 'green',
  BANK_STATEMENT: 'blue',
  COLLATERAL: 'orange',
  OTHER: 'default',
};

const getFileIcon = (file) => {
  const type = file.type || '';
  if (type === 'application/pdf')
    return <FilePdfOutlined style={{ fontSize: 18, color: '#ff4d4f' }} />;
  if (type.startsWith('image/'))
    return <FileImageOutlined style={{ fontSize: 18, color: '#1677ff' }} />;
  if (type.includes('word'))
    return <FileTextOutlined style={{ fontSize: 18, color: '#52c41a' }} />;
  return <FileOutlined style={{ fontSize: 18, color: '#8c8c8c' }} />;
};

const formatFileSize = (bytes) => {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

/**
 * Step3LoanInfo — Bước 3: Upload tài liệu
 *
 * Quản lý danh sách file được chọn (pendingFiles) cục bộ.
 * File thực sự được upload sau khi createLoan() trả về applicationId.
 *
 * Props:
 *   formData         — dữ liệu form tích lũy từ các bước trước (không dùng ở bước này)
 *   onValuesChange   — callback cập nhật formData
 *   pendingFiles     — [{file, documentType}] từ LoanWizard
 *   onFilesChange    — callback cập nhật danh sách file pending trong LoanWizard
 */
const Step3LoanInfo = React.forwardRef(({ formData, onValuesChange, pendingFiles = [], onFilesChange }, ref) => {
  const [form] = Form.useForm();
  const [selectedDocType, setSelectedDocType] = useState('OTHER');

  useImperativeHandle(ref, () => ({
    validateFields: async () => {
      // Upload step không cần validate — bỏ qua
      return {};
    },
  }));

  React.useEffect(() => {
    // Preserve hidden fields for Step4Confirm compatibility
    form.setFieldsValue({
      loanAmount: formData.loanAmount != null && formData.loanAmount !== '' ? Number(formData.loanAmount) : undefined,
      loanTerm: formData.loanTerm || undefined,
      loanPurpose: formData.loanPurpose || '',
      phone: formData.phone || '',
      email: formData.email || '',
    });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleValuesChange = (_, allValues) => {
    if (onValuesChange) {
      onValuesChange(allValues);
    }
  };

  const handleAddFile = ({ file }) => {
    // Chỉ nhận, không upload ngay — sẽ upload sau khi submit
    const newEntry = { file, documentType: selectedDocType };
    onFilesChange?.([...pendingFiles, newEntry]);
    return false; // ngăn auto upload
  };

  const handleRemoveFile = (index) => {
    const updated = pendingFiles.filter((_, i) => i !== index);
    onFilesChange?.(updated);
  };

  const handleUpdateDocType = (index, newType) => {
    const updated = pendingFiles.map((entry, i) =>
      i === index ? { ...entry, documentType: newType } : entry
    );
    onFilesChange?.(updated);
  };

  const docGuides = [
    {
      icon: <IdcardOutlined style={{ fontSize: 22, color: '#7c6fcd' }} />,
      title: 'CMND/CCCD',
      desc: 'Mặt trước và mặt sau',
      required: true,
    },
    {
      icon: <FileTextOutlined style={{ fontSize: 22, color: '#52c41a' }} />,
      title: 'Giấy tờ thu nhập',
      desc: 'Sao kê lương, hợp đồng lao động',
      required: true,
    },
    {
      icon: <BankOutlined style={{ fontSize: 22, color: '#fa8c16' }} />,
      title: 'Sao kê ngân hàng',
      desc: '3 tháng gần nhất',
      required: false,
    },
  ];

  return (
    <Form
      form={form}
      layout="vertical"
      onValuesChange={handleValuesChange}
    >
      <Title level={5} style={{ fontSize: 15, fontWeight: 600, color: '#1a1a2e', marginBottom: 16 }}>
        Tài liệu cần thiết
      </Title>

      {/* Document guide cards */}
      <Row gutter={[12, 12]} style={{ marginBottom: 20 }}>
        {docGuides.map((doc) => (
          <Col xs={24} sm={8} key={doc.title}>
            <div
              style={{
                border: '1px solid #e8e8e8',
                borderRadius: 10,
                padding: '14px',
                textAlign: 'center',
                background: '#fafafa',
              }}
            >
              <div style={{ marginBottom: 6 }}>{doc.icon}</div>
              <Text strong style={{ display: 'block', fontSize: 13, color: '#1a1a2e' }}>
                {doc.title}
                {doc.required && <span style={{ color: '#ff4d4f', marginLeft: 4 }}>*</span>}
              </Text>
              <Text type="secondary" style={{ fontSize: 12 }}>{doc.desc}</Text>
            </div>
          </Col>
        ))}
      </Row>

      {/* Doc type selector + upload area */}
      <div style={{ marginBottom: 12, display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <Text style={{ fontSize: 13, fontWeight: 500 }}>Loại tài liệu:</Text>
        <Select
          value={selectedDocType}
          onChange={setSelectedDocType}
          style={{ width: 180 }}
          size="small"
          options={DOC_TYPE_OPTIONS}
        />
      </div>

      <Dragger
        name="file"
        multiple
        accept=".pdf,.jpg,.jpeg,.png,.gif,.doc,.docx"
        beforeUpload={(file) => {
          handleAddFile({ file });
          return false;
        }}
        showUploadList={false}
        style={{
          borderRadius: 10,
          borderColor: '#7c6fcd',
          background: '#f9f7ff',
          marginBottom: 16,
        }}
      >
        <p className="ant-upload-drag-icon">
          <InboxOutlined style={{ color: '#7c6fcd', fontSize: 36 }} />
        </p>
        <p style={{ fontSize: 14, fontWeight: 500, color: '#1a1a2e', margin: '6px 0 4px' }}>
          Kéo thả hoặc nhấn để chọn tài liệu
        </p>
        <p style={{ color: '#8c8c8c', fontSize: 12 }}>
          PDF, JPG, PNG, DOC (tối đa 10MB mỗi file)
        </p>
      </Dragger>

      {/* Pending file list */}
      {pendingFiles.length > 0 && (
        <div>
          <Text strong style={{ fontSize: 13, display: 'block', marginBottom: 8 }}>
            Tài liệu đã chọn ({pendingFiles.length})
          </Text>
          <List
            size="small"
            dataSource={pendingFiles}
            renderItem={(entry, index) => (
              <List.Item
                key={index}
                style={{
                  borderRadius: 8,
                  marginBottom: 6,
                  background: '#fafafa',
                  border: '1px solid #f0f0f0',
                  padding: '8px 12px',
                }}
                actions={[
                  <Button
                    key="remove"
                    type="text"
                    size="small"
                    danger
                    icon={<DeleteOutlined />}
                    onClick={() => handleRemoveFile(index)}
                  />,
                ]}
              >
                <Space size={8} style={{ width: '100%' }}>
                  {getFileIcon(entry.file)}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <Text style={{ fontSize: 13 }} ellipsis={{ tooltip: entry.file.name }}>
                      {entry.file.name}
                    </Text>
                    <Text type="secondary" style={{ fontSize: 12, display: 'block' }}>
                      {formatFileSize(entry.file.size)}
                    </Text>
                  </div>
                  <Select
                    value={entry.documentType}
                    onChange={(val) => handleUpdateDocType(index, val)}
                    size="small"
                    style={{ width: 150 }}
                    options={DOC_TYPE_OPTIONS}
                  />
                </Space>
              </List.Item>
            )}
          />
        </div>
      )}

      <Text type="secondary" style={{ fontSize: 12, display: 'block', marginTop: 8 }}>
        * Bạn có thể bỏ qua bước này và bổ sung tài liệu sau khi nộp đơn.
      </Text>

      {/* Hidden fields to preserve data for Step4Confirm */}
      <Form.Item name="loanAmount" hidden><InputNumber /></Form.Item>
      <Form.Item name="loanTerm" hidden><Select /></Form.Item>
      <Form.Item name="loanPurpose" hidden><Input /></Form.Item>
      <Form.Item name="phone" hidden><Input /></Form.Item>
      <Form.Item name="email" hidden><Input /></Form.Item>
    </Form>
  );
});

Step3LoanInfo.displayName = 'Step3LoanInfo';

export default Step3LoanInfo;
