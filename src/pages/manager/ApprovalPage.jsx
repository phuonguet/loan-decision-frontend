import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Row,
  Col,
  Card,
  Descriptions,
  Button,
  Spin,
  Result,
  Alert,
  Space,
  Typography,
  Divider,
  Modal,
  Input,
  notification,
} from 'antd';
import {
  ArrowLeftOutlined,
  CheckOutlined,
  CloseOutlined,
  ReloadOutlined,
} from '@ant-design/icons';

import * as loanApi from '../../api/loanApi';
import StatusBadge from '../../components/common/StatusBadge';
import LoanStatusTimeline from '../../components/loan/LoanStatusTimeline';
import CreditScoreGauge from '../../components/loan/CreditScoreGauge';
import RiskLevelBadge from '../../components/loan/RiskLevelBadge';
import LoanDocumentPanel from '../../components/loan/LoanDocumentPanel';
import { LOAN_STATUS, EMPLOYMENT_TYPE_LABEL } from '../../utils/constants';
import { formatCurrency, formatDate, formatDateTime } from '../../utils/formatters';

const { Title, Text } = Typography;
const { TextArea } = Input;

/**
 * ApprovalPage — trang phê duyệt / từ chối đơn vay.
 * Route: /loans/:id/review — MANAGER only.
 *
 * Layout 2 cột (Col 14/10) giống LoanDetailPage, thêm action bar
 * với nút "Phê duyệt" và "Từ chối" khi status = PENDING_REVIEW.
 */
const ApprovalPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  // ── Data state ─────────────────────────────────────────────────────────────
  const [loan, setLoan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [is404, setIs404] = useState(false);

  // ── Action state ───────────────────────────────────────────────────────────
  const [approving, setApproving] = useState(false);
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [rejecting, setRejecting] = useState(false);

  // ── Fetch loan ─────────────────────────────────────────────────────────────
  const fetchLoan = useCallback(async () => {
    setLoading(true);
    setError(null);
    setIs404(false);
    try {
      const response = await loanApi.getLoanById(id);
      setLoan(response.data);
    } catch (err) {
      const status = err?.response?.status;
      if (status === 404) {
        setIs404(true);
      } else {
        setError(
          err?.response?.data?.message ||
            'Không thể tải thông tin đơn vay. Vui lòng thử lại.'
        );
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchLoan();
  }, [fetchLoan]);

  // ── Approve handler ────────────────────────────────────────────────────────
  const handleApprove = async () => {
    setApproving(true);
    try {
      await loanApi.approveLoan(id);
      notification.success({
        message: 'Phê duyệt thành công',
        description: 'Đơn vay đã được phê duyệt.',
      });
      await fetchLoan();
    } catch (err) {
      notification.error({
        message: 'Phê duyệt thất bại',
        description:
          err?.response?.data?.message ||
          'Không thể phê duyệt đơn vay. Vui lòng thử lại.',
      });
    } finally {
      setApproving(false);
    }
  };

  // ── Reject handler ─────────────────────────────────────────────────────────
  const handleOpenRejectModal = () => {
    setRejectReason('');
    setRejectModalOpen(true);
  };

  const handleCloseRejectModal = () => {
    setRejectModalOpen(false);
    setRejectReason('');
  };

  const handleReject = async () => {
    setRejecting(true);
    try {
      await loanApi.rejectLoan(id, rejectReason);
      notification.success({
        message: 'Từ chối thành công',
        description: 'Đơn vay đã bị từ chối.',
      });
      setRejectModalOpen(false);
      setRejectReason('');
      await fetchLoan();
    } catch (err) {
      notification.error({
        message: 'Từ chối thất bại',
        description:
          err?.response?.data?.message ||
          'Không thể từ chối đơn vay. Vui lòng thử lại.',
      });
    } finally {
      setRejecting(false);
    }
  };

  // ── Loading state ──────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: 400,
        }}
      >
        <Spin size="large" tip="Đang tải thông tin đơn vay..." />
      </div>
    );
  }

  // ── 404 state ──────────────────────────────────────────────────────────────
  if (is404) {
    return (
      <Result
        status="404"
        title="Không tìm thấy đơn vay"
        subTitle={`Đơn vay với mã #${id} không tồn tại hoặc bạn không có quyền truy cập.`}
        extra={
          <Button
            type="primary"
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate(-1)}
          >
            Quay lại
          </Button>
        }
      />
    );
  }

  // ── Error state ────────────────────────────────────────────────────────────
  if (error) {
    return (
      <div style={{ padding: 24 }}>
        <Alert
          type="error"
          message="Lỗi tải dữ liệu"
          description={error}
          showIcon
          action={
            <Button icon={<ReloadOutlined />} onClick={fetchLoan}>
              Thử lại
            </Button>
          }
        />
      </div>
    );
  }

  if (!loan) return null;

  // ── Derived values ─────────────────────────────────────────────────────────
  const isPendingReview = loan.status === LOAN_STATUS.PENDING_REVIEW;
  const isApproved = loan.status === LOAN_STATUS.APPROVED;
  const isRejected = loan.status === LOAN_STATUS.REJECTED;
  const hasDecision = isApproved || isRejected;

  // ── Descriptions items ─────────────────────────────────────────────────────
  const basicInfoItems = [
    {
      key: 'applicationId',
      label: 'Mã đơn vay',
      children: (
        <Text strong style={{ fontFamily: 'monospace' }}>
          {loan.applicationId ?? '—'}
        </Text>
      ),
    },
    {
      key: 'status',
      label: 'Trạng thái',
      children: <StatusBadge status={loan.status} />,
    },
    {
      key: 'createdAt',
      label: 'Ngày tạo',
      children: formatDateTime(loan.createdAt),
    },
    {
      key: 'updatedAt',
      label: 'Cập nhật lần cuối',
      children: formatDateTime(loan.updatedAt),
    },
  ];

  const borrowerInfoItems = [
    {
      key: 'fullName',
      label: 'Họ và tên',
      children: loan.fullName ?? '—',
    },
    {
      key: 'dateOfBirth',
      label: 'Ngày sinh',
      children: formatDate(loan.dateOfBirth),
    },
    {
      key: 'phone',
      label: 'Số điện thoại',
      children: loan.phone ?? '—',
    },
    {
      key: 'email',
      label: 'Email',
      children: loan.email ?? '—',
    },
    {
      key: 'address',
      label: 'Địa chỉ',
      children: loan.address ?? '—',
      span: 2,
    },
  ];

  const financialInfoItems = [
    {
      key: 'employmentType',
      label: 'Loại hình công việc',
      children:
        EMPLOYMENT_TYPE_LABEL[loan.employmentType] ?? loan.employmentType ?? '—',
    },
    {
      key: 'monthlyIncome',
      label: 'Thu nhập hàng tháng',
      children: formatCurrency(loan.monthlyIncome),
    },
    {
      key: 'monthlyExpenses',
      label: 'Chi tiêu hàng tháng',
      children: formatCurrency(loan.monthlyExpenses),
    },
    {
      key: 'existingDebt',
      label: 'Nợ hiện tại',
      children: formatCurrency(loan.existingDebt),
    },
  ];

  const loanInfoItems = [
    {
      key: 'loanAmount',
      label: 'Số tiền vay',
      children: formatCurrency(loan.loanAmount),
    },
    {
      key: 'loanTermMonths',
      label: 'Thời hạn vay',
      children: loan.loanTermMonths ? `${loan.loanTermMonths} tháng` : '—',
    },
    {
      key: 'purpose',
      label: 'Mục đích vay',
      children: loan.purpose ?? '—',
      span: 2,
    },
  ];

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div style={{ padding: 24 }}>
      {/* Page header */}
      <Row justify="space-between" align="middle" style={{ marginBottom: 24 }}>
        <Col>
          <Space>
            <Button
              icon={<ArrowLeftOutlined />}
              onClick={() => navigate(-1)}
            >
              Quay lại
            </Button>
            <Title level={3} style={{ margin: 0 }}>
              Xem xét đơn vay
              {loan.applicationId && (
                <Text
                  type="secondary"
                  style={{ fontSize: 16, fontWeight: 400, marginLeft: 8 }}
                >
                  #{loan.applicationId}
                </Text>
              )}
            </Title>
          </Space>
        </Col>
      </Row>

      {/* Action bar — chỉ hiển thị khi status = PENDING_REVIEW */}
      {isPendingReview && (
        <Card
          style={{ marginBottom: 24, background: '#fffbe6', borderColor: '#ffe58f' }}
        >
          <Row justify="space-between" align="middle">
            <Col>
              <Space direction="vertical" size={0}>
                <Text strong>Đơn vay đang chờ xem xét</Text>
                <Text type="secondary">
                  Vui lòng xem xét toàn bộ thông tin trước khi đưa ra quyết định.
                </Text>
              </Space>
            </Col>
            <Col>
              <Space>
                <Button
                  type="primary"
                  icon={<CheckOutlined />}
                  loading={approving}
                  onClick={handleApprove}
                >
                  Phê duyệt
                </Button>
                <Button
                  danger
                  icon={<CloseOutlined />}
                  onClick={handleOpenRejectModal}
                  disabled={approving}
                >
                  Từ chối
                </Button>
              </Space>
            </Col>
          </Row>
        </Card>
      )}

      {/* Main 2-column layout */}
      <Row gutter={[24, 24]}>
        {/* ── Cột trái (14) ── */}
        <Col xs={24} lg={14}>
          {/* Thông tin cơ bản */}
          <Card style={{ marginBottom: 16 }}>
            <Descriptions
              title="Thông tin đơn vay"
              bordered
              column={{ xs: 1, sm: 2 }}
              size="small"
              items={basicInfoItems}
            />
          </Card>

          {/* Thông tin người vay */}
          <Card style={{ marginBottom: 16 }}>
            <Descriptions
              title="Thông tin người vay"
              bordered
              column={{ xs: 1, sm: 2 }}
              size="small"
              items={borrowerInfoItems}
            />
          </Card>

          {/* Thông tin tài chính */}
          <Card style={{ marginBottom: 16 }}>
            <Descriptions
              title="Thông tin tài chính"
              bordered
              column={{ xs: 1, sm: 2 }}
              size="small"
              items={financialInfoItems}
            />
          </Card>

          {/* Thông tin khoản vay */}
          <Card style={{ marginBottom: 16 }}>
            <Descriptions
              title="Thông tin khoản vay"
              bordered
              column={{ xs: 1, sm: 2 }}
              size="small"
              items={loanInfoItems}
            />
          </Card>

          {/* Lý do chuyển sang PENDING_REVIEW (nếu có) */}
          {loan.reviewReason && (
            <Card title="Lý do chuyển sang chờ xem xét" style={{ marginBottom: 16 }}>
              <Text>{loan.reviewReason}</Text>
            </Card>
          )}

          {/* Lịch sử trạng thái */}
          <Card title="Lịch sử trạng thái" style={{ marginBottom: 16 }}>
            <LoanStatusTimeline statusHistory={loan.statusHistory} />
          </Card>

          {/* Tài liệu đính kèm */}
          <Card title="Tài liệu đính kèm" style={{ marginBottom: 16 }}>
            <LoanDocumentPanel loanId={loan.applicationId} readOnly={false} />
          </Card>
        </Col>

        {/* ── Cột phải (10) ── */}
        <Col xs={24} lg={10}>
          {/* Credit Score Gauge */}
          {loan.creditScore != null && (
            <Card style={{ marginBottom: 16, textAlign: 'center' }}>
              <CreditScoreGauge score={loan.creditScore} size={220} />
            </Card>
          )}

          {/* Risk Level Badge */}
          {loan.riskLevel && (
            <Card style={{ marginBottom: 16 }}>
              <Space direction="vertical" size={4}>
                <Text strong>Mức độ rủi ro</Text>
                <RiskLevelBadge riskLevel={loan.riskLevel} />
              </Space>
            </Card>
          )}

          {/* Quyết định cuối cùng */}
          {hasDecision && (
            <Card
              title="Quyết định"
              style={{ marginBottom: 16 }}
              headStyle={{
                color: isApproved ? '#52c41a' : '#f5222d',
              }}
            >
              <Space direction="vertical" size={8} style={{ width: '100%' }}>
                <div>
                  <Text type="secondary">Kết quả: </Text>
                  <StatusBadge status={loan.status} />
                </div>

                {loan.decisionReason && (
                  <>
                    <Divider style={{ margin: '8px 0' }} />
                    <div>
                      <Text
                        type="secondary"
                        style={{ display: 'block', marginBottom: 4 }}
                      >
                        Lý do quyết định:
                      </Text>
                      <Text>{loan.decisionReason}</Text>
                    </div>
                  </>
                )}

                {loan.decisionAt && (
                  <div>
                    <Text type="secondary">Thời gian quyết định: </Text>
                    <Text>{formatDateTime(loan.decisionAt)}</Text>
                  </div>
                )}

                {loan.decidedBy && (
                  <div>
                    <Text type="secondary">Người quyết định: </Text>
                    <Text>{loan.decidedBy}</Text>
                  </div>
                )}
              </Space>
            </Card>
          )}

          {/* Ghi chú của cán bộ (nếu có) */}
          {loan.officerNote && (
            <Card title="Ghi chú xử lý">
              <Text>{loan.officerNote}</Text>
            </Card>
          )}
        </Col>
      </Row>

      {/* Reject Modal */}
      <Modal
        title="Lý do từ chối"
        open={rejectModalOpen}
        onCancel={handleCloseRejectModal}
        footer={[
          <Button key="cancel" onClick={handleCloseRejectModal} disabled={rejecting}>
            Hủy
          </Button>,
          <Button
            key="confirm"
            danger
            type="primary"
            loading={rejecting}
            disabled={rejectReason.length < 10}
            onClick={handleReject}
          >
            Xác nhận từ chối
          </Button>,
        ]}
        destroyOnClose
      >
        <Space direction="vertical" style={{ width: '100%' }} size={8}>
          <Text type="secondary">
            Vui lòng nhập lý do từ chối đơn vay (tối thiểu 10 ký tự).
          </Text>
          <TextArea
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            placeholder="Nhập lý do từ chối..."
            rows={4}
            maxLength={500}
            showCount
            autoFocus
          />
          {rejectReason.length > 0 && rejectReason.length < 10 && (
            <Text type="danger" style={{ fontSize: 12 }}>
              Lý do từ chối phải có ít nhất 10 ký tự ({rejectReason.length}/10).
            </Text>
          )}
        </Space>
      </Modal>
    </div>
  );
};

export default ApprovalPage;
