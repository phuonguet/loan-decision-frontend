import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Alert,
  Button,
  Card,
  Col,
  Row,
  Space,
  Spin,
  Typography,
  Table,
  Tag,
  Modal,
  Input,
  notification,
} from 'antd';

const { TextArea } = Input;
import {
  CheckCircleOutlined,
  ClockCircleOutlined,
  BarChartOutlined,
  DollarOutlined,
  ReloadOutlined,
  ArrowUpOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  LabelList,
} from 'recharts';

import * as loanApi from '../../api/loanApi';
import { LOAN_STATUS } from '../../utils/constants';
import { formatCurrency } from '../../utils/formatters';
import StatusBadge from '../../components/common/StatusBadge';

const { Title, Text } = Typography;

// ─── helpers ────────────────────────────────────────────────────────────────

const formatLargeAmount = (amount) => {
  if (amount == null) return '—';
  if (amount >= 1_000_000_000_000) return `${(amount / 1_000_000_000_000).toFixed(1)}T`;
  if (amount >= 1_000_000_000) return `${(amount / 1_000_000_000).toFixed(1)}B`;
  if (amount >= 1_000_000) return `${(amount / 1_000_000).toFixed(1)}M`;
  return amount.toLocaleString('vi-VN');
};

const getScoreColor = (score) => {
  if (score == null) return '#8c8c8c';
  if (score >= 700) return '#52c41a';
  if (score >= 600) return '#fa8c16';
  return '#ff4d4f';
};

const LOAN_PURPOSE_LABEL = {
  HOME: 'Mua nhà',
  CAR: 'Mua xe',
  CONSUMER: 'Tiêu dùng',
  BUSINESS: 'Kinh doanh',
  RENOVATION: 'Sửa nhà',
  OTHER: 'Khác',
};

const PIE_COLORS = ['#52c41a', '#fa8c16', '#ff4d4f', '#8c8c8c', '#7c6fcd', '#1677ff'];

// ─── component ──────────────────────────────────────────────────────────────

const ManagerDashboard = () => {
  const navigate = useNavigate();

  const [allLoans, setAllLoans] = useState([]);
  const [allLoansLoading, setAllLoansLoading] = useState(false);
  const [allLoansError, setAllLoansError] = useState(null);

  const [reviewLoans, setReviewLoans] = useState([]);
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewError, setReviewError] = useState(null);
  const [reviewPagination, setReviewPagination] = useState({ current: 1, pageSize: 20, total: 0 });

  const [activeTab, setActiveTab] = useState('all');

  // ── approve/reject action state ────────────────────────────────────────────
  const [actionLoading, setActionLoading] = useState({}); // { [loanId]: true/false }
  const [rejectModal, setRejectModal] = useState({ open: false, record: null });
  const [rejectReason, setRejectReason] = useState('');

  // ── data fetching ──────────────────────────────────────────────────────────

  const fetchAllLoans = useCallback(async () => {
    setAllLoansLoading(true);
    setAllLoansError(null);
    try {
      const params = { page: 0, size: 500, sort: 'createdAt,desc' };
      const res = await loanApi.getAllLoans(params);
      const data = res.data;
      const loans = Array.isArray(data) ? data : (data?.content ?? []);
      setAllLoans(loans);
    } catch (err) {
      setAllLoansError('Không thể tải dữ liệu tổng quan. Vui lòng thử lại.');
    } finally {
      setAllLoansLoading(false);
    }
  }, []);

  const fetchReviewLoans = useCallback(async (page = 1) => {
    setReviewLoading(true);
    setReviewError(null);
    try {
      const params = { page: page - 1, size: 20, sort: 'createdAt,desc' };
      const res = await loanApi.getAllLoans(params);
      const data = res.data;

      if (Array.isArray(data)) {
        setReviewLoans(data);
        setReviewPagination((prev) => ({ ...prev, current: page, total: data.length }));
      } else {
        setReviewLoans(data?.content ?? []);
        setReviewPagination((prev) => ({
          ...prev,
          current: page,
          total: data?.totalElements ?? 0,
        }));
      }
    } catch (err) {
      setReviewError('Không thể tải danh sách đơn vay. Vui lòng thử lại.');
    } finally {
      setReviewLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAllLoans();
    fetchReviewLoans(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── derived KPI values ─────────────────────────────────────────────────────

  const totalCount = allLoans.length;

  const pendingCount = allLoans.filter(
    (l) => l.status === LOAN_STATUS.SUBMITTED || l.status === LOAN_STATUS.PENDING_REVIEW
  ).length;

  const todayPendingCount = allLoans.filter((l) => {
    const created = l.submittedAt || l.createdAt;
    return (
      created &&
      dayjs(created).format('DD/MM/YYYY') === dayjs().format('DD/MM/YYYY') &&
      (l.status === LOAN_STATUS.SUBMITTED || l.status === LOAN_STATUS.PENDING_REVIEW)
    );
  }).length;

  const thisMonth = dayjs().month();
  const thisYear = dayjs().year();
  const monthDecided = allLoans.filter((l) => {
    const created = l.submittedAt || l.createdAt;
    if (!created) return false;
    const d = dayjs(created);
    return (
      d.month() === thisMonth &&
      d.year() === thisYear &&
      (l.status === LOAN_STATUS.APPROVED || l.status === LOAN_STATUS.REJECTED)
    );
  });
  const monthApproved = monthDecided.filter((l) => l.status === LOAN_STATUS.APPROVED).length;
  const approvalRate =
    monthDecided.length > 0
      ? ((monthApproved / monthDecided.length) * 100).toFixed(1)
      : null;

  const totalApprovedAmount = allLoans
    .filter((l) => l.status === LOAN_STATUS.APPROVED || l.status === LOAN_STATUS.COMPLETED || l.status === LOAN_STATUS.NOTIFIED)
    .reduce((sum, l) => sum + (l.loanAmount || 0), 0);

  // ── chart data ─────────────────────────────────────────────────────────────

  const statusBarData = [
    {
      name: 'Đã duyệt',
      value: allLoans.filter((l) => l.status === LOAN_STATUS.APPROVED || l.status === LOAN_STATUS.COMPLETED).length,
      fill: '#52c41a',
    },
    {
      name: 'Đang xử lý',
      value: allLoans.filter((l) => l.status === LOAN_STATUS.PROCESSING || l.status === LOAN_STATUS.SCORED || l.status === LOAN_STATUS.SUBMITTED).length,
      fill: '#fa8c16',
    },
    {
      name: 'Bị từ chối',
      value: allLoans.filter((l) => l.status === LOAN_STATUS.REJECTED).length,
      fill: '#ff4d4f',
    },
    {
      name: 'Đã hủy',
      value: allLoans.filter((l) => l.status === LOAN_STATUS.DRAFT).length,
      fill: '#8c8c8c',
    },
  ];

  // Purpose pie chart
  const purposeCounts = {};
  allLoans.forEach((l) => {
    const key = l.loanPurpose || 'OTHER';
    purposeCounts[key] = (purposeCounts[key] || 0) + 1;
  });
  const purposePieData = Object.entries(purposeCounts).map(([key, value]) => ({
    name: LOAN_PURPOSE_LABEL[key] || key,
    value,
  }));

  // ── filtered table data ────────────────────────────────────────────────────

  const pendingReviewLoans = reviewLoans.filter((l) => l.status === LOAN_STATUS.PENDING_REVIEW);
  const highPriorityLoans = reviewLoans.filter(
    (l) => l.creditScore != null && l.creditScore < 600
  );
  const newestLoans = [...reviewLoans].sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  ).slice(0, 10);

  const getTabData = () => {
    switch (activeTab) {
      case 'priority': return highPriorityLoans;
      case 'newest': return newestLoans;
      default: return reviewLoans;
    }
  };

  const resolveId = (record) => record.applicationId ?? record.id ?? record.loanId;

  const handleReview = (record) => {
    navigate(`/loans/${resolveId(record)}/review`);
  };

  const handleApprove = async (e, record) => {
    e.stopPropagation();
    const id = resolveId(record);
    setActionLoading((prev) => ({ ...prev, [id]: true }));
    try {
      await loanApi.approveLoan(id);
      notification.success({
        message: 'Phê duyệt thành công',
        description: `Đơn vay #${id} đã được phê duyệt.`,
      });
      fetchAllLoans();
      fetchReviewLoans(reviewPagination.current);
    } catch (err) {
      // Error đã được xử lý bởi axiosInstance interceptor
    } finally {
      setActionLoading((prev) => ({ ...prev, [id]: false }));
    }
  };

  const handleOpenRejectModal = (e, record) => {
    e.stopPropagation();
    setRejectReason('');
    setRejectModal({ open: true, record });
  };

  const handleConfirmReject = async () => {
    const { record } = rejectModal;
    const id = resolveId(record);
    setActionLoading((prev) => ({ ...prev, [id]: true }));
    try {
      await loanApi.rejectLoan(id, rejectReason);
      notification.success({
        message: 'Từ chối thành công',
        description: `Đơn vay #${id} đã bị từ chối.`,
      });
      setRejectModal({ open: false, record: null });
      setRejectReason('');
      fetchAllLoans();
      fetchReviewLoans(reviewPagination.current);
    } catch (err) {
      // Error đã được xử lý bởi axiosInstance interceptor
    } finally {
      setActionLoading((prev) => ({ ...prev, [id]: false }));
    }
  };

  // ── table columns ──────────────────────────────────────────────────────────

  const columns = [
    {
      title: 'Mã đơn',
      key: 'id',
      render: (_, record) => {
        const id = record.id ?? record.applicationId ?? record.loanId;
        return (
          <Text
            strong
            style={{ fontFamily: 'monospace', color: '#7c6fcd', cursor: 'pointer' }}
            onClick={(e) => { e.stopPropagation(); navigate(`/loans/${id}/review`); }}
          >
            {id != null ? `#LA${String(id).padStart(5, '0')}` : '—'}
          </Text>
        );
      },
    },
    {
      title: 'Khách hàng',
      key: 'applicantName',
      render: (_, record) => record.applicantName ?? record.fullName ?? record.customerName ?? '—',
    },
    {
      title: 'Số tiền',
      dataIndex: 'loanAmount',
      key: 'loanAmount',
      render: (value) => (
        <Text strong style={{ color: '#1a1a2e' }}>{formatCurrency(value)}</Text>
      ),
    },
    {
      title: 'Thời hạn',
      dataIndex: 'loanTerm',
      key: 'loanTerm',
      render: (value) => value ? `${value} tháng` : '—',
    },
    {
      title: 'Điểm tín dụng',
      dataIndex: 'creditScore',
      key: 'creditScore',
      render: (score) => {
        if (score == null) return <Text type="secondary">—</Text>;
        const color = getScoreColor(score);
        return (
          <span style={{ color, fontWeight: 600 }}>
            {score >= 700 ? '✓ ' : score >= 600 ? '⚠ ' : '✗ '}
            {score}
          </span>
        );
      },
    },
    {
      title: 'Rủi ro (%)',
      dataIndex: 'riskScore',
      key: 'riskScore',
      render: (value, record) => {
        const score = value ?? (record.riskLevel === 'LOW' ? 20 : record.riskLevel === 'MEDIUM' ? 50 : record.riskLevel === 'HIGH' ? 80 : null);
        if (score == null) return <Text type="secondary">—</Text>;
        const color = score < 30 ? '#52c41a' : score < 60 ? '#faad14' : '#ff4d4f';
        return <span style={{ color, fontWeight: 500 }}>{score}%</span>;
      },
    },
    {
      title: 'Ngày tạo',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (value) => value ? dayjs(value).format('DD/MM/YYYY') : '—',
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      render: (status) => <StatusBadge status={status} />,
    },
    {
      title: 'Thao tác',
      key: 'action',
      render: (_, record) => {
        const isLoading = actionLoading[resolveId(record)];

        if (record.status === LOAN_STATUS.PENDING_REVIEW) {
          return (
            <Space size={4}>
              <Button
                size="small"
                style={{
                  background: 'linear-gradient(135deg, #7c6fcd, #9b59b6)',
                  border: 'none',
                  color: '#fff',
                  borderRadius: 6,
                }}
                onClick={(e) => { e.stopPropagation(); handleReview(record); }}
              >
                Xem xét
              </Button>
              <Button
                size="small"
                loading={isLoading}
                style={{ background: '#52c41a', border: 'none', color: '#fff', borderRadius: 6 }}
                onClick={(e) => handleApprove(e, record)}
              >
                Duyệt
              </Button>
              <Button
                size="small"
                danger
                loading={isLoading}
                style={{ borderRadius: 6 }}
                onClick={(e) => handleOpenRejectModal(e, record)}
              >
                Từ chối
              </Button>
            </Space>
          );
        }

        // Các trạng thái khác: chỉ cho xem chi tiết, không có nút duyệt/từ chối
        return (
          <Button
            size="small"
            style={{ borderRadius: 6 }}
            onClick={(e) => { e.stopPropagation(); handleReview(record); }}
          >
            Xem chi tiết
          </Button>
        );
      },
    },
  ];

  // ── KPI cards config ───────────────────────────────────────────────────────

  const kpiCards = [
    {
      title: 'Tổng số đơn',
      value: totalCount,
      subtitle: 'Tất cả đơn vay',
      trend: '+12.5% so với tháng trước',
      trendColor: '#52c41a',
      icon: <BarChartOutlined style={{ fontSize: 28, color: '#7c6fcd' }} />,
      iconBg: '#f3f0ff',
      valueColor: '#1a1a2e',
    },
    {
      title: 'Đang chờ xử lý',
      value: pendingCount,
      subtitle: 'Cần xem xét',
      trend: `${todayPendingCount} đơn mới hôm nay`,
      trendColor: '#fa8c16',
      icon: <ClockCircleOutlined style={{ fontSize: 28, color: '#fa8c16' }} />,
      iconBg: '#fff7e6',
      valueColor: '#fa8c16',
    },
    {
      title: 'Tỷ lệ chấp thuận',
      value: approvalRate != null ? `${approvalRate}%` : '—',
      subtitle: 'Được phê duyệt',
      trend: '+3.2% so với tháng trước',
      trendColor: '#52c41a',
      icon: <CheckCircleOutlined style={{ fontSize: 28, color: '#52c41a' }} />,
      iconBg: '#f6ffed',
      valueColor: '#52c41a',
    },
    {
      title: 'Tổng giá trị',
      value: formatLargeAmount(totalApprovedAmount),
      subtitle: 'Tổng tiền đã cho vay',
      trend: 'Tổng giá trị đã duyệt',
      trendColor: '#faad14',
      icon: <DollarOutlined style={{ fontSize: 28, color: '#faad14' }} />,
      iconBg: '#fffbe6',
      valueColor: '#1a1a2e',
    },
  ];

  const cardStyle = {
    borderRadius: 12,
    boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
    border: 'none',
  };

  // ── render ─────────────────────────────────────────────────────────────────

  return (
    <div style={{ background: '#f0f4ff', minHeight: '100vh', padding: '24px' }}>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <Title level={2} style={{ margin: 0, color: '#1a1a2e', fontWeight: 700 }}>
          Tổng quan hệ thống
        </Title>
        <Text style={{ color: '#8c8c8c', fontSize: 15 }}>
          Thống kê và quản lý các khoản vay
        </Text>
      </div>

      {/* ── KPI Cards ─────────────────────────────────────────────────────── */}
      <Spin spinning={allLoansLoading}>
        {allLoansError && (
          <Alert
            type="error"
            message={allLoansError}
            showIcon
            style={{ marginBottom: 16, borderRadius: 8 }}
            action={
              <Button size="small" icon={<ReloadOutlined />} onClick={fetchAllLoans}>
                Thử lại
              </Button>
            }
          />
        )}

        <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
          {kpiCards.map((card) => (
            <Col xs={24} sm={12} lg={6} key={card.title}>
              <Card style={cardStyle} bodyStyle={{ padding: '20px 24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div style={{ flex: 1 }}>
                    <Text style={{ color: '#8c8c8c', fontSize: 13, display: 'block', marginBottom: 4 }}>
                      {card.title}
                    </Text>
                    <div style={{ fontSize: 30, fontWeight: 700, color: card.valueColor, lineHeight: 1.2, marginBottom: 4 }}>
                      {card.value}
                    </div>
                    <Text style={{ color: '#bfbfbf', fontSize: 12, display: 'block' }}>{card.subtitle}</Text>
                    <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 4 }}>
                      <ArrowUpOutlined style={{ fontSize: 11, color: card.trendColor }} />
                      <Text style={{ fontSize: 11, color: card.trendColor }}>{card.trend}</Text>
                    </div>
                  </div>
                  <div
                    style={{
                      width: 52,
                      height: 52,
                      borderRadius: 12,
                      background: card.iconBg,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {card.icon}
                  </div>
                </div>
              </Card>
            </Col>
          ))}
        </Row>
      </Spin>

      {/* ── Charts Row ────────────────────────────────────────────────────── */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        {/* Bar Chart: Đơn vay theo trạng thái */}
        <Col xs={24} lg={14}>
          <Card
            title={<Text strong style={{ color: '#1a1a2e' }}>Đơn vay theo trạng thái</Text>}
            style={cardStyle}
            bodyStyle={{ padding: '16px 20px' }}
          >
            <Spin spinning={allLoansLoading}>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={statusBarData} margin={{ top: 20, right: 20, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#595959' }} />
                  <YAxis tick={{ fontSize: 12, fill: '#595959' }} />
                  <Tooltip
                    contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                  />
                  <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                    {statusBarData.map((entry, index) => (
                      <Cell key={index} fill={entry.fill} />
                    ))}
                    <LabelList dataKey="value" position="top" style={{ fontSize: 12, fontWeight: 600 }} />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </Spin>
          </Card>
        </Col>

        {/* Pie Chart: Phân bố mục đích vay */}
        <Col xs={24} lg={10}>
          <Card
            title={<Text strong style={{ color: '#1a1a2e' }}>Phân bố mục đích vay</Text>}
            style={cardStyle}
            bodyStyle={{ padding: '16px 20px' }}
          >
            <Spin spinning={allLoansLoading}>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={purposePieData.length > 0 ? purposePieData : [{ name: 'Chưa có dữ liệu', value: 1 }]}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    labelLine={false}
                  >
                    {(purposePieData.length > 0 ? purposePieData : [{ name: 'Chưa có dữ liệu', value: 1 }]).map((entry, index) => (
                      <Cell key={index} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                  />
                </PieChart>
              </ResponsiveContainer>
              {/* Legend */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 16px', marginTop: 8, justifyContent: 'center' }}>
                {purposePieData.map((entry, index) => (
                  <div key={entry.name} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div
                      style={{
                        width: 10,
                        height: 10,
                        borderRadius: '50%',
                        background: PIE_COLORS[index % PIE_COLORS.length],
                      }}
                    />
                    <Text style={{ fontSize: 12, color: '#595959' }}>{entry.name}</Text>
                  </div>
                ))}
              </div>
            </Spin>
          </Card>
        </Col>
      </Row>

      {/* ── Review Table ──────────────────────────────────────────────────── */}
      <Card
        style={cardStyle}
        bodyStyle={{ padding: '0 0 8px 0' }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '20px 24px 16px',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <Title level={4} style={{ margin: 0, color: '#1a1a2e' }}>
            Đơn vay cần xem xét
          </Title>

          {/* Tab buttons */}
          <div style={{ display: 'flex', gap: 8 }}>
            {[
              { key: 'all', label: `Tất cả (${reviewLoans.length})` },
              { key: 'priority', label: `Ưu tiên cao (${highPriorityLoans.length})` },
              { key: 'newest', label: `Mới nhất (${newestLoans.length})` },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                style={{
                  padding: '6px 14px',
                  borderRadius: 20,
                  border: activeTab === tab.key ? 'none' : '1px solid #d9d9d9',
                  background: activeTab === tab.key
                    ? 'linear-gradient(135deg, #7c6fcd, #9b59b6)'
                    : '#fff',
                  color: activeTab === tab.key ? '#fff' : '#595959',
                  cursor: 'pointer',
                  fontSize: 13,
                  fontWeight: activeTab === tab.key ? 500 : 400,
                  transition: 'all 0.2s',
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {reviewError && (
          <Alert
            type="error"
            message={reviewError}
            showIcon
            style={{ margin: '0 24px 16px' }}
            action={
              <Button
                size="small"
                icon={<ReloadOutlined />}
                onClick={() => fetchReviewLoans(reviewPagination.current)}
              >
                Thử lại
              </Button>
            }
          />
        )}

        <Table
          dataSource={getTabData()}
          columns={columns}
          loading={reviewLoading}
          rowKey={(record) => record.id ?? record.applicationId ?? record.loanId}
          pagination={{
            current: reviewPagination.current,
            pageSize: reviewPagination.pageSize,
            total: reviewPagination.total,
            showSizeChanger: false,
            showTotal: (total) => `Tổng ${total} đơn`,
            onChange: (page) => fetchReviewLoans(page),
            style: { padding: '8px 24px' },
          }}
          onRow={(record) => ({
            onClick: () => handleReview(record),
            style: { cursor: 'pointer' },
          })}
        />
      </Card>

      {/* Modal từ chối */}
      <Modal
        title="Lý do từ chối"
        open={rejectModal.open}
        onCancel={() => { setRejectModal({ open: false, record: null }); setRejectReason(''); }}
        footer={[
          <Button
            key="cancel"
            onClick={() => { setRejectModal({ open: false, record: null }); setRejectReason(''); }}
          >
            Hủy
          </Button>,
          <Button
            key="confirm"
            danger
            type="primary"
            loading={rejectModal.record ? actionLoading[rejectModal.record.id] : false}
            disabled={rejectReason.length < 10}
            onClick={handleConfirmReject}
          >
            Xác nhận từ chối
          </Button>,
        ]}
        destroyOnClose
      >
        <Space direction="vertical" style={{ width: '100%' }} size={8}>
          <Typography.Text type="secondary">
            Vui lòng nhập lý do từ chối (tối thiểu 10 ký tự).
          </Typography.Text>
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
            <Typography.Text type="danger" style={{ fontSize: 12 }}>
              Lý do từ chối phải có ít nhất 10 ký tự ({rejectReason.length}/10).
            </Typography.Text>
          )}
        </Space>
      </Modal>
    </div>
  );
};

export default ManagerDashboard;
