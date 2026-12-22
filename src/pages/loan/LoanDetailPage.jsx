import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Row,
  Col,
  Card,
  Button,
  Spin,
  Result,
  Alert,
  Space,
  Typography,
  Timeline,
  Progress,
  notification,
  Breadcrumb,
  Tag,
  Modal,
  Input,
} from 'antd';

const { TextArea } = Input;
import {
  ArrowLeftOutlined,
  EditOutlined,
  SendOutlined,
  ReloadOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined,
  SyncOutlined,
  FileTextOutlined,
  BellOutlined,
  TrophyOutlined,
  AuditOutlined,
  StarOutlined,
} from '@ant-design/icons';
import {
  RadialBarChart,
  RadialBar,
  PolarAngleAxis,
} from 'recharts';

import * as loanApi from '../../api/loanApi';
import useAuth from '../../hooks/useAuth';
import StatusBadge from '../../components/common/StatusBadge';
import LoanDocumentPanel from '../../components/loan/LoanDocumentPanel';
import { LOAN_STATUS, ROLES, EMPLOYMENT_TYPE_LABEL } from '../../utils/constants';
import { formatCurrency, formatDate, formatDateTime } from '../../utils/formatters';

const { Title, Text } = Typography;

const SCORE_MIN = 300;
const SCORE_MAX = 850;

const getScoreColor = (score) => {
  if (score >= 700) return '#52c41a';
  if (score >= 600) return '#fadb14';
  if (score >= 500) return '#fa8c16';
  return '#f5222d';
};

const getScoreRating = (score) => {
  if (score >= 750) return 'Xuất sắc';
  if (score >= 700) return 'Tốt';
  if (score >= 600) return 'Trung bình';
  return 'Kém';
};

const getRiskInfo = (riskScore) => {
  if (riskScore == null) return { label: '—', color: '#8c8c8c', strokeColor: '#8c8c8c' };
  if (riskScore < 30) return { label: 'Rủi ro thấp', color: '#52c41a', strokeColor: '#52c41a' };
  if (riskScore < 60) return { label: 'Rủi ro trung bình', color: '#faad14', strokeColor: '#faad14' };
  return { label: 'Rủi ro cao', color: '#ff4d4f', strokeColor: '#ff4d4f' };
};

const getStatusIcon = (status) => {
  switch (status) {
    case 'DRAFT': return <FileTextOutlined />;
    case 'SUBMITTED': return <ClockCircleOutlined />;
    case 'PROCESSING': return <SyncOutlined spin />;
    case 'SCORED': return <StarOutlined />;
    case 'APPROVED': return <CheckCircleOutlined />;
    case 'REJECTED': return <CloseCircleOutlined />;
    case 'PENDING_REVIEW': return <AuditOutlined />;
    case 'NOTIFIED': return <BellOutlined />;
    case 'COMPLETED': return <TrophyOutlined />;
    default: return <ClockCircleOutlined />;
  }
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
 * LoanDetailPage — trang chi tiết đơn vay.
 * Route: /loans/:id — tất cả roles.
 */
const LoanDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [loan, setLoan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [is404, setIs404] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Officer action states
  const [validating, setValidating] = useState(false);
  const [returning, setReturning] = useState(false);
  const [returnModalOpen, setReturnModalOpen] = useState(false);
  const [returnNote, setReturnNote] = useState('');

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

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      await loanApi.submitLoan(id);
      notification.success({
        message: 'Nộp đơn thành công',
        description: 'Đơn vay của bạn đã được nộp và đang chờ xử lý.',
      });
      navigate('/customer/dashboard');
    } catch (err) {
      notification.error({
        message: 'Nộp đơn thất bại',
        description:
          err?.response?.data?.message ||
          'Không thể nộp đơn vay. Vui lòng thử lại.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  // ── Officer handlers ───────────────────────────────────────────────────────
  const handleValidate = async () => {
    setValidating(true);
    try {
      await loanApi.validateLoan(id);
      notification.success({
        message: 'Chấm điểm thành công',
        description: 'Hệ thống đã tính điểm tín dụng cho đơn vay.',
      });
      await fetchLoan();
    } catch (err) {
      notification.error({
        message: 'Chấm điểm thất bại',
        description: err?.response?.data?.message || 'Không thể chấm điểm. Vui lòng thử lại.',
      });
    } finally {
      setValidating(false);
    }
  };

  const handleOpenReturnModal = () => {
    setReturnNote('');
    setReturnModalOpen(true);
  };

  const handleConfirmReturn = async () => {
    setReturning(true);
    try {
      await loanApi.returnLoan(id, returnNote);
      notification.success({
        message: 'Trả hồ sơ thành công',
        description: 'Đơn vay đã được trả lại cho khách hàng bổ sung thông tin.',
      });
      setReturnModalOpen(false);
      await fetchLoan();
    } catch (err) {
      notification.error({
        message: 'Trả hồ sơ thất bại',
        description: err?.response?.data?.message || 'Không thể trả hồ sơ. Vui lòng thử lại.',
      });
    } finally {
      setReturning(false);
    }
  };

  // ── Loading state ──────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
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
          <Button type="primary" icon={<ArrowLeftOutlined />} onClick={() => navigate(-1)}>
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
  const isDraft = loan.status === LOAN_STATUS.DRAFT;
  const isCustomer = user?.role === ROLES.CUSTOMER;
  const isOfficer = user?.role === ROLES.CREDIT_OFFICER;
  const isApproved = loan.status === LOAN_STATUS.APPROVED;
  const isRejected = loan.status === LOAN_STATUS.REJECTED;
  const hasDecision = isApproved || isRejected;

  // Officer có thể chấm điểm khi loan đang SUBMITTED hoặc PROCESSING
  const canValidate = isOfficer && (
    loan.status === LOAN_STATUS.SUBMITTED ||
    loan.status === LOAN_STATUS.PROCESSING
  );
  // Officer có thể trả hồ sơ khi loan chưa có quyết định cuối
  const canReturn = isOfficer && (
    loan.status === LOAN_STATUS.SUBMITTED ||
    loan.status === LOAN_STATUS.PROCESSING ||
    loan.status === LOAN_STATUS.SCORED
  );

  const loanIdFormatted = `#LA${String(loan.id || id).padStart(5, '0')}`;

  // Credit score gauge
  const creditScore = loan.creditScore;
  const scoreColor = creditScore != null ? getScoreColor(creditScore) : '#d9d9d9';
  const scoreRating = creditScore != null ? getScoreRating(creditScore) : null;
  const scorePercentage = creditScore != null
    ? ((creditScore - SCORE_MIN) / (SCORE_MAX - SCORE_MIN)) * 100
    : 0;
  const gaugeData = [{ value: scorePercentage, fill: scoreColor }];

  // Risk score (0-100)
  const riskScore = loan.riskScore ?? (loan.riskLevel === 'LOW' ? 20 : loan.riskLevel === 'MEDIUM' ? 50 : loan.riskLevel === 'HIGH' ? 80 : null);
  const riskInfo = getRiskInfo(riskScore);

  // DTI ratio — dùng existingDebt (field backend trả về), fallback currentDebt
  const debt = loan.existingDebt ?? loan.currentDebt;
  const dtiRatio = loan.monthlyIncome && debt
    ? ((debt / loan.monthlyIncome) * 100).toFixed(1)
    : null;

  // Timeline items
  const timelineItems = loan.statusHistory
    ? [...loan.statusHistory]
        .sort((a, b) => new Date(a.changedAt ?? a.timestamp ?? 0) - new Date(b.changedAt ?? b.timestamp ?? 0))
        .map((entry, index) => ({
          key: index,
          dot: (
            <div
              style={{
                width: 24,
                height: 24,
                borderRadius: '50%',
                background: '#52c41a',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#fff',
                fontSize: 12,
              }}
            >
              {getStatusIcon(entry.status)}
            </div>
          ),
          children: (
            <div>
              <Text strong style={{ fontSize: 13 }}>
                {entry.status}
              </Text>
              {(entry.changedAt || entry.timestamp) && (
                <div>
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    {formatDateTime(entry.changedAt ?? entry.timestamp)}
                  </Text>
                </div>
              )}
              {(entry.note || entry.comment) && (
                <div>
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    {entry.note ?? entry.comment}
                  </Text>
                </div>
              )}
            </div>
          ),
        }))
    : [];

  // Info row component
  const InfoRow = ({ label, value, valueStyle }) => (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '10px 0',
        borderBottom: '1px solid #f5f5f5',
      }}
    >
      <Text style={{ color: '#8c8c8c', fontSize: 13 }}>{label}</Text>
      <Text style={{ color: '#1a1a2e', fontSize: 13, fontWeight: 500, textAlign: 'right', maxWidth: '60%', ...valueStyle }}>
        {value ?? '—'}
      </Text>
    </div>
  );

  const cardStyle = {
    borderRadius: 12,
    boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
    border: 'none',
    marginBottom: 16,
  };

  return (
    <div style={{ background: '#f0f4ff', minHeight: '100vh', padding: '24px' }}>
      {/* Breadcrumb */}
      <Breadcrumb
        style={{ marginBottom: 16 }}
        items={[
          { title: 'Dashboard', onClick: () => navigate('/customer/dashboard'), href: '#' },
          { title: 'Đơn vay của tôi' },
          { title: `Chi tiết đơn ${loanIdFormatted}` },
        ]}
      />

      {/* Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 24,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Title level={3} style={{ margin: 0, color: '#1a1a2e' }}>
            Đơn vay {loanIdFormatted}
          </Title>
          <StatusBadge status={loan.status} />
        </div>
        <Button
          icon={<ArrowLeftOutlined />}
          onClick={() => navigate(-1)}
          style={{ borderRadius: 8, borderColor: '#7c6fcd', color: '#7c6fcd' }}
        >
          Quay lại
        </Button>
      </div>

      {/* Main 2-column layout */}
      <Row gutter={[20, 20]}>
        {/* ── Cột trái (16) ── */}
        <Col xs={24} lg={16}>
          {/* Thông tin khoản vay */}
          <Card style={cardStyle} bodyStyle={{ padding: '20px 24px' }}>
            <Title level={5} style={{ margin: '0 0 16px', color: '#1a1a2e' }}>
              Thông tin khoản vay
            </Title>
            <InfoRow label="Mã đơn" value={loanIdFormatted} />
            <InfoRow label="Người đăng ký" value={loan.applicantName} />
            <InfoRow
              label="Số tiền vay"
              value={formatCurrency(loan.loanAmount)}
              valueStyle={{ color: '#7c6fcd', fontWeight: 700, fontSize: 15 }}
            />
            <InfoRow
              label="Thời hạn"
              value={loan.loanTerm ? `${loan.loanTerm} tháng` : '—'}
            />
            <InfoRow
              label="Mục đích"
              value={LOAN_PURPOSE_LABEL[loan.loanPurpose] || loan.loanPurpose}
            />
            <InfoRow
              label="Lãi suất dự kiến"
              value={loan.interestRate != null ? `${loan.interestRate}%/năm` : 'Chưa xác định'}
            />
            <InfoRow
              label="Trả hàng tháng (dự kiến)"
              value={
                loan.loanAmount && loan.loanTerm && loan.interestRate
                  ? formatCurrency(
                      (loan.loanAmount * (loan.interestRate / 100 / 12)) /
                        (1 - Math.pow(1 + loan.interestRate / 100 / 12, -loan.loanTerm))
                    )
                  : 'Chưa xác định'
              }
            />
          </Card>

          {/* Thông tin tài chính */}
          <Card style={cardStyle} bodyStyle={{ padding: '20px 24px' }}>
            <Title level={5} style={{ margin: '0 0 16px', color: '#1a1a2e' }}>
              Thông tin tài chính
            </Title>
            <InfoRow label="Thu nhập hàng tháng" value={formatCurrency(loan.monthlyIncome)} />
            <InfoRow label="Nợ hiện tại" value={formatCurrency(loan.currentDebt)} />
            <InfoRow
              label="DTI Ratio"
              value={dtiRatio != null ? `${dtiRatio}%` : '—'}
            />
            <InfoRow
              label="Nghề nghiệp"
              value={EMPLOYMENT_TYPE_LABEL[loan.employmentType] ?? loan.employmentType}
            />
            <InfoRow label="Nơi làm việc" value={loan.companyName} />
          </Card>

          {/* Timeline xử lý */}
          <Card style={cardStyle} bodyStyle={{ padding: '20px 24px' }}>
            <Title level={5} style={{ margin: '0 0 20px', color: '#1a1a2e' }}>
              Timeline xử lý
            </Title>
            {timelineItems.length > 0 ? (
              <Timeline items={timelineItems} />
            ) : (
              <Text type="secondary">Chưa có lịch sử trạng thái</Text>
            )}
          </Card>

          {/* Tài liệu đính kèm */}
          <Card style={cardStyle} bodyStyle={{ padding: '20px 24px' }}>
            <Title level={5} style={{ margin: '0 0 16px', color: '#1a1a2e' }}>
              Tài liệu đính kèm
            </Title>
            <LoanDocumentPanel
              loanId={loan.applicationId ?? loan.id ?? id}
              readOnly={false}
            />
          </Card>

          {/* Action buttons — chỉ hiển thị khi DRAFT + CUSTOMER */}
          {isDraft && isCustomer && (
            <Card style={cardStyle}>
              <Space>
                <Button
                  icon={<EditOutlined />}
                  onClick={() => navigate(`/loans/${id}/edit`)}
                  style={{ borderRadius: 8 }}
                >
                  Chỉnh sửa
                </Button>
                <Button
                  icon={<SendOutlined />}
                  loading={submitting}
                  onClick={handleSubmit}
                  style={{
                    background: 'linear-gradient(135deg, #7c6fcd, #9b59b6)',
                    border: 'none',
                    color: '#fff',
                    borderRadius: 8,
                  }}
                >
                  Nộp đơn
                </Button>
              </Space>
            </Card>
          )}

          {/* Action bar — CREDIT_OFFICER */}
          {isOfficer && (canValidate || canReturn) && (
            <Card
              style={{ ...cardStyle, background: '#e6f4ff', borderColor: '#91caff' }}
              bodyStyle={{ padding: '16px 20px' }}
            >
              <Space wrap>
                {canValidate && (
                  <Button
                    type="primary"
                    icon={<AuditOutlined />}
                    loading={validating}
                    onClick={handleValidate}
                    style={{ borderRadius: 8, background: '#1677ff' }}
                  >
                    Chấm điểm tín dụng
                  </Button>
                )}
                {canReturn && (
                  <Button
                    icon={<ReloadOutlined />}
                    danger
                    onClick={handleOpenReturnModal}
                    style={{ borderRadius: 8 }}
                  >
                    Trả hồ sơ cho khách hàng
                  </Button>
                )}
              </Space>
            </Card>
          )}
        </Col>

        {/* ── Cột phải (8) ── */}
        <Col xs={24} lg={8}>
          {/* Credit Score Card */}
          {creditScore != null ? (
            <Card
              style={{
                ...cardStyle,
                background: 'linear-gradient(135deg, #7c6fcd, #9b59b6)',
                border: 'none',
              }}
              bodyStyle={{ padding: '24px', textAlign: 'center' }}
            >
              <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 13, display: 'block', marginBottom: 12 }}>
                Điểm tín dụng
              </Text>
              <div style={{ position: 'relative', display: 'inline-block' }}>
                <RadialBarChart
                  width={160}
                  height={160}
                  cx={80}
                  cy={80}
                  innerRadius={44}
                  outerRadius={72}
                  startAngle={225}
                  endAngle={-45}
                  data={gaugeData}
                  barSize={16}
                >
                  <RadialBar
                    background={{ fill: 'rgba(255,255,255,0.2)' }}
                    dataKey="value"
                    cornerRadius={8}
                    isAnimationActive
                  />
                  <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
                </RadialBarChart>
                <div
                  style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    textAlign: 'center',
                  }}
                >
                  <div style={{ fontSize: 28, fontWeight: 700, color: '#fff', lineHeight: 1 }}>
                    {creditScore}
                  </div>
                  <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.7)' }}>/850</div>
                </div>
              </div>
              <div
                style={{
                  marginTop: 8,
                  background: 'rgba(255,255,255,0.2)',
                  borderRadius: 20,
                  padding: '4px 16px',
                  display: 'inline-block',
                }}
              >
                <Text style={{ color: '#fff', fontWeight: 600, fontSize: 14 }}>
                  {scoreRating}
                </Text>
              </div>
            </Card>
          ) : (
            <Card style={cardStyle} bodyStyle={{ padding: '20px 24px', textAlign: 'center' }}>
              <Text type="secondary">Đang chờ đánh giá điểm tín dụng</Text>
            </Card>
          )}

          {/* Risk Assessment */}
          {riskScore != null ? (
            <>
              <Card style={cardStyle} bodyStyle={{ padding: '20px 24px' }}>
                <Title level={5} style={{ margin: '0 0 16px', color: '#1a1a2e' }}>
                  Đánh giá rủi ro
                </Title>
                <div style={{ marginBottom: 12 }}>
                  <Text style={{ color: riskInfo.color, fontWeight: 600, fontSize: 15 }}>
                    {riskInfo.label}
                  </Text>
                </div>
                <Progress
                  percent={riskScore}
                  showInfo={false}
                  strokeColor={riskInfo.strokeColor}
                  trailColor="#f0f0f0"
                />
              </Card>
            </>
          ) : creditScore == null ? (
            <Card style={cardStyle} bodyStyle={{ padding: '20px 24px', textAlign: 'center' }}>
              <Text type="secondary">Đang chờ đánh giá rủi ro</Text>
            </Card>
          ) : null}

          {/* Decision Card */}
          {hasDecision && (
            <Card
              style={{
                ...cardStyle,
                background: isApproved ? '#f6ffed' : '#fff1f0',
                border: `1px solid ${isApproved ? '#b7eb8f' : '#ffa39e'}`,
              }}
              bodyStyle={{ padding: '20px 24px' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                {isApproved ? (
                  <CheckCircleOutlined style={{ fontSize: 24, color: '#52c41a' }} />
                ) : (
                  <CloseCircleOutlined style={{ fontSize: 24, color: '#ff4d4f' }} />
                )}
                <Text strong style={{ fontSize: 15, color: isApproved ? '#52c41a' : '#ff4d4f' }}>
                  {isApproved ? 'Đơn vay được phê duyệt' : 'Đơn vay bị từ chối'}
                </Text>
              </div>

              {loan.decisionReason && (
                <div style={{ marginBottom: 10 }}>
                  <Text type="secondary" style={{ fontSize: 12, display: 'block', marginBottom: 4 }}>
                    Lý do:
                  </Text>
                  <Text style={{ fontSize: 13 }}>{loan.decisionReason}</Text>
                </div>
              )}

              {loan.decidedBy && (
                <div style={{ marginBottom: 6 }}>
                  <Text type="secondary" style={{ fontSize: 12 }}>Người phê duyệt: </Text>
                  <Text style={{ fontSize: 12, fontWeight: 500 }}>{loan.decidedBy}</Text>
                </div>
              )}

              {loan.decisionAt && (
                <div>
                  <Text type="secondary" style={{ fontSize: 12 }}>Thời gian: </Text>
                  <Text style={{ fontSize: 12, fontWeight: 500 }}>{formatDateTime(loan.decisionAt)}</Text>
                </div>
              )}
            </Card>
          )}

          {/* Officer note */}
          {loan.officerNote && (
            <Card style={cardStyle} bodyStyle={{ padding: '20px 24px' }}>
              <Title level={5} style={{ margin: '0 0 8px', color: '#1a1a2e' }}>
                Ghi chú xử lý
              </Title>
              <Text style={{ fontSize: 13 }}>{loan.officerNote}</Text>
            </Card>
          )}
        </Col>
      </Row>

      {/* Modal trả hồ sơ — CREDIT_OFFICER */}
      <Modal
        title="Trả hồ sơ cho khách hàng"
        open={returnModalOpen}
        onCancel={() => setReturnModalOpen(false)}
        footer={[
          <Button key="cancel" onClick={() => setReturnModalOpen(false)} disabled={returning}>
            Hủy
          </Button>,
          <Button
            key="confirm"
            danger
            type="primary"
            loading={returning}
            disabled={returnNote.trim().length < 10}
            onClick={handleConfirmReturn}
          >
            Xác nhận trả hồ sơ
          </Button>,
        ]}
        destroyOnClose
      >
        <Space direction="vertical" style={{ width: '100%' }} size={8}>
          <Text type="secondary">
            Nhập lý do trả hồ sơ để khách hàng bổ sung thông tin (tối thiểu 10 ký tự).
          </Text>
          <TextArea
            value={returnNote}
            onChange={(e) => setReturnNote(e.target.value)}
            placeholder="Vd: Cần bổ sung giấy tờ chứng minh thu nhập..."
            rows={4}
            maxLength={500}
            showCount
            autoFocus
          />
          {returnNote.length > 0 && returnNote.length < 10 && (
            <Text type="danger" style={{ fontSize: 12 }}>
              Lý do phải có ít nhất 10 ký tự ({returnNote.length}/10).
            </Text>
          )}
        </Space>
      </Modal>
    </div>
  );
};

export default LoanDetailPage;