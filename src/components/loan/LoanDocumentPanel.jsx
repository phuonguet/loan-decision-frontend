import React, { useCallback, useEffect, useState } from 'react';
import {
  Button,
  Empty,
  List,
  Modal,
  notification,
  Popconfirm,
  Space,
  Spin,
  Tag,
  Typography,
  Upload,
  Select,
} from 'antd';
import {
  DeleteOutlined,
  DownloadOutlined,
  EyeOutlined,
  PaperClipOutlined,
  PlusOutlined,
  FilePdfOutlined,
  FileImageOutlined,
  FileTextOutlined,
  FileOutlined,
} from '@ant-design/icons';
import * as loanApi from '../../api/loanApi';
import useAuth from '../../hooks/useAuth';
import { ROLES } from '../../utils/constants';

const { Text } = Typography;
const { Option } = Select;

const DOC_TYPE_LABEL = {
  ID_CARD: 'CMND/CCCD',
  INCOME_PROOF: 'Giấy tờ thu nhập',
  BANK_STATEMENT: 'Sao kê ngân hàng',
  COLLATERAL: 'Tài sản thế chấp',
  OTHER: 'Khác',
};

const DOC_TYPE_COLOR = {
  ID_CARD: 'purple',
  INCOME_PROOF: 'green',
  BANK_STATEMENT: 'blue',
  COLLATERAL: 'orange',
  OTHER: 'default',
};

const getFileIcon = (contentType) => {
  if (!contentType) return <FileOutlined style={{ fontSize: 20, color: '#8c8c8c' }} />;
  if (contentType === 'application/pdf')
    return <FilePdfOutlined style={{ fontSize: 20, color: '#ff4d4f' }} />;
  if (contentType.startsWith('image/'))
    return <FileImageOutlined style={{ fontSize: 20, color: '#1677ff' }} />;
  return <FileTextOutlined style={{ fontSize: 20, color: '#52c41a' }} />;
};

const formatFileSize = (bytes) => {
  if (!bytes) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

/**
 * LoanDocumentPanel — Hiển thị và quản lý tài liệu đính kèm của đơn vay.
 *
 * Props:
 *   loanId       — ID đơn vay
 *   readOnly     — nếu true, ẩn nút upload/xóa
 */
const LoanDocumentPanel = ({ loanId, readOnly = false }) => {
  const { user } = useAuth();
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [previewDoc, setPreviewDoc] = useState(null);
  const [uploadDocType, setUploadDocType] = useState('OTHER');

  const canDelete =
    !readOnly &&
    (user?.role === ROLES.MANAGER ||
      user?.role === ROLES.CREDIT_OFFICER ||
      user?.role === ROLES.CUSTOMER);

  const fetchDocuments = useCallback(async () => {
    if (!loanId) return;
    setLoading(true);
    try {
      const res = await loanApi.getLoanDocuments(loanId);
      setDocuments(res.data || []);
    } catch {
      // 404 → đơn chưa có tài liệu, không hiện lỗi
    } finally {
      setLoading(false);
    }
  }, [loanId]);

  useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments]);

  // ── Upload ────────────────────────────────────────────────────────────────

  const handleUpload = async ({ file }) => {
    setUploading(true);
    try {
      await loanApi.uploadLoanDocument(loanId, file, uploadDocType);
      notification.success({ message: 'Tải lên thành công', description: file.name });
      await fetchDocuments();
    } catch {
      notification.error({ message: 'Tải lên thất bại', description: 'Vui lòng thử lại' });
    } finally {
      setUploading(false);
    }
  };

  // ── Delete ────────────────────────────────────────────────────────────────

  const handleDelete = async (docId) => {
    try {
      await loanApi.deleteLoanDocument(loanId, docId);
      notification.success({ message: 'Đã xóa tài liệu' });
      setDocuments((prev) => prev.filter((d) => d.documentId !== docId));
    } catch {
      notification.error({ message: 'Xóa tài liệu thất bại' });
    }
  };

  // ── Preview / Download ────────────────────────────────────────────────────

  const getDocUrl = (doc, inline) => {
    const base = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';
    const token = localStorage.getItem('token');
    return `${base}/api/loans/${loanId}/documents/${doc.documentId}?inline=${inline}&token=${token}`;
  };

  const handleView = (doc) => {
    const isViewable =
      doc.contentType?.startsWith('image/') || doc.contentType === 'application/pdf';
    if (isViewable) {
      setPreviewDoc(doc);
    } else {
      // Tải về trực tiếp nếu không xem được inline
      window.open(getDocUrl(doc, false), '_blank');
    }
  };

  const handleDownload = (doc) => {
    const url = getDocUrl(doc, false);
    const a = document.createElement('a');
    a.href = url;
    a.download = doc.originalFilename || 'document';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div>
      {/* Upload section */}
      {!readOnly && (
        <div style={{ marginBottom: 16, display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <Select
            value={uploadDocType}
            onChange={setUploadDocType}
            style={{ width: 180 }}
            size="small"
          >
            {Object.entries(DOC_TYPE_LABEL).map(([value, label]) => (
              <Option key={value} value={value}>{label}</Option>
            ))}
          </Select>
          <Upload
            customRequest={handleUpload}
            showUploadList={false}
            accept=".pdf,.jpg,.jpeg,.png,.gif,.doc,.docx"
            disabled={uploading}
          >
            <Button
              size="small"
              icon={uploading ? <Spin size="small" /> : <PlusOutlined />}
              disabled={uploading}
              style={{
                background: 'linear-gradient(135deg, #7c6fcd, #9b59b6)',
                border: 'none',
                color: '#fff',
                borderRadius: 6,
              }}
            >
              {uploading ? 'Đang tải lên...' : 'Tải lên tài liệu'}
            </Button>
          </Upload>
          <Text type="secondary" style={{ fontSize: 12 }}>
            PDF, JPG, PNG (tối đa 10MB)
          </Text>
        </div>
      )}

      {/* Document list */}
      <Spin spinning={loading}>
        {documents.length === 0 ? (
          <Empty
            image={<PaperClipOutlined style={{ fontSize: 32, color: '#d9d9d9' }} />}
            description={
              <Text type="secondary" style={{ fontSize: 13 }}>
                {readOnly ? 'Không có tài liệu đính kèm' : 'Chưa có tài liệu — tải lên để bắt đầu'}
              </Text>
            }
          />
        ) : (
          <List
            size="small"
            dataSource={documents}
            renderItem={(doc) => (
              <List.Item
                key={doc.documentId}
                style={{
                  borderRadius: 8,
                  marginBottom: 6,
                  background: '#fafafa',
                  padding: '8px 12px',
                  border: '1px solid #f0f0f0',
                }}
                actions={[
                  <Button
                    key="view"
                    type="text"
                    size="small"
                    icon={<EyeOutlined />}
                    onClick={() => handleView(doc)}
                    title="Xem"
                  />,
                  <Button
                    key="download"
                    type="text"
                    size="small"
                    icon={<DownloadOutlined />}
                    onClick={() => handleDownload(doc)}
                    title="Tải về"
                  />,
                  canDelete && (
                    <Popconfirm
                      key="delete"
                      title="Xóa tài liệu này?"
                      onConfirm={() => handleDelete(doc.documentId)}
                      okText="Xóa"
                      cancelText="Hủy"
                      okButtonProps={{ danger: true }}
                    >
                      <Button
                        type="text"
                        size="small"
                        icon={<DeleteOutlined />}
                        danger
                        title="Xóa"
                      />
                    </Popconfirm>
                  ),
                ].filter(Boolean)}
              >
                <List.Item.Meta
                  avatar={getFileIcon(doc.contentType)}
                  title={
                    <Space size={6}>
                      <Text style={{ fontSize: 13, fontWeight: 500 }} ellipsis={{ tooltip: doc.originalFilename }}>
                        {doc.originalFilename || '—'}
                      </Text>
                      <Tag
                        color={DOC_TYPE_COLOR[doc.documentType] || 'default'}
                        style={{ fontSize: 11, lineHeight: '18px', padding: '0 6px' }}
                      >
                        {DOC_TYPE_LABEL[doc.documentType] || doc.documentType || 'Khác'}
                      </Tag>
                    </Space>
                  }
                  description={
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      {formatFileSize(doc.fileSize)}
                      {doc.uploadedBy && ` · ${doc.uploadedBy}`}
                    </Text>
                  }
                />
              </List.Item>
            )}
          />
        )}
      </Spin>

      {/* Preview Modal */}
      <Modal
        title={
          <Space>
            {previewDoc && getFileIcon(previewDoc.contentType)}
            <Text strong style={{ fontSize: 14 }}>{previewDoc?.originalFilename}</Text>
            <Button
              size="small"
              icon={<DownloadOutlined />}
              onClick={() => previewDoc && handleDownload(previewDoc)}
              style={{ marginLeft: 8 }}
            >
              Tải về
            </Button>
          </Space>
        }
        open={previewDoc !== null}
        onCancel={() => setPreviewDoc(null)}
        footer={null}
        width={900}
        destroyOnClose
        styles={{ body: { padding: 0, minHeight: 500, background: '#1a1a2e' } }}
      >
        {previewDoc && (
          <div style={{ textAlign: 'center', background: '#1a1a2e', padding: 16 }}>
            {previewDoc.contentType?.startsWith('image/') ? (
              <img
                src={getDocUrl(previewDoc, true)}
                alt={previewDoc.originalFilename}
                style={{ maxWidth: '100%', maxHeight: '70vh', objectFit: 'contain' }}
              />
            ) : previewDoc.contentType === 'application/pdf' ? (
              <iframe
                src={getDocUrl(previewDoc, true)}
                title={previewDoc.originalFilename}
                style={{ width: '100%', height: '70vh', border: 'none', borderRadius: 4 }}
              />
            ) : (
              <div style={{ padding: 40, color: '#fff', fontSize: 14 }}>
                Không thể xem trực tiếp. &nbsp;
                <Button onClick={() => handleDownload(previewDoc)}>Tải về để xem</Button>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default LoanDocumentPanel;
