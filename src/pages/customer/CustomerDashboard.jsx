import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Row,
  Col,
  Card,
  Table,
  Button,
  Spin,
  Alert,
  Typography,
  Empty,
  Progress,
} from 'antd';
import {
  PlusOutlined,
  HourglassOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ReloadOutlined,
  FileTextOutlined,
} from '@ant-design/icons';
import {
  RadialBarChart,
  RadialBar,
  PolarAngleAxis,
} from 'recharts';
import * as loanApi from '../../api/loanApi';
import StatusBadge from '../../components/common/StatusBadge';
import useAuth from '../../hooks/useAuth';
import { LOAN_STATUS } from '../../utils/constants';
import { formatCurrency, formatDate } from '../../utils/formatters';

const { Title, Text } = Typography;

const PROCESSING_STATUSES = [
  LOAN_STATUS.SUBMITTED,
  LOAN_STATUS.PROCESSING,
  LOAN_STATUS.SCORED,
  LOAN_STATUS.PENDING_REVIEW,
];

const APPROVED_STATUSES = [
  LOAN_STATUS.APPROVED,
  LOAN_STATUS.NOTIFIED,
  LOAN_STATUS.COMPLETED,
];

const REJECTED_STATUSES = [LOAN_STATUS.REJECTED];

const SCORE_MIN = 300;
const SCORE_MAX = 850;

const getScoreColor = (score) => {
  if (score >= 700) return '#52c41a';
  if (score >= 600) return '#fadb14';
  if (score >= 500) return '#fa8c16';
  return '#f5222d';
};

const getScoreRating = (score) => {
  if (score >= 750) return { label: 'Xuất sắc', color: '#52c41a' };
  if (score >= 700) return { label: 'Tốt', color: '#52c41a' };
  if (score >= 600) return { label: 'Trung bình', color: '#fadb14' };
  return { label: 'Kém', color: '#f5222d' };
};

const LOAN_PURPOSE_OPTIONS = {
  HOME: 'Mua nhà/Căn hộ',
  CAR: 'Mua xe',
  CONSUMER: 'Tiêu dùng',
  BUSINESS: 'Kinh doanh',
  RENOVATION: 'Sửa nhà',
  OTHER: 'Khác',
};

const CustomerDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchLoans = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await loanApi.getMyLoans({
        page: 0,
        size: 5,
        sort: 'createdAt,desc',
      });
      const data = response.data;
      const items = Array.isArray(data) ? data : data?.content ?? [];
      setLoans(items);
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          'Không thể tải danh sách đơn vay. Vui lòng thử lại.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLoans();
  }, [fetchLoans]);

  const totalCount = loans.length;
  const processingCount = loans.filter((l) => PROCESSING_STATUSES.includes(l.status)).length;
  const approvedCount = loans.filter((l) => APPROVED_STATUSES.includes(l.status)).length;
  const rejectedCount = loans.filter((l) => REJECTED_STATUSES.includes(l.status)).length;

  // Get credit score from the most recent scored/approved loan
  const creditScore = loans.find((l) => l.creditScore != null)?.creditScore ?? null;

  const summaryCards = [
    {
      title: 'Tổng số đơn',
      value: totalCount,
      subtitle: 'Tất cả đơn vay',
      icon: <FileTextOutlined style={{ fontSize: 28, color: '#8c8c8c' }} />,
      iconBg: '#f5f5f5',
      valueColor: '#1a1a2e',
    },
    {
      title: 'Đang xử lý',
      value: processingCount,
      subtitle: 'Chờ phê duyệt',
      icon: <HourglassOutlined style={{ fontSize: 28, color: '#fa8c16' }} />,
      iconBg: '#fff7e6',
      valueColor: '#fa8c16',
    },
    {
      title: 'Đã duyệt',
      value: approvedCount,
      subtitle: 'Được chấp thuận',
      icon: <CheckCircleOutlined style={{ fontSize: 28, color: '#52c41a' }} />,
      iconBg: '#f6ffed',
      valueColor: '#52c41a',
    },
    {
      title: 'Bị từ chối',
      value: rejectedCount,
      subtitle: 'Không đủ điều kiện',
      icon: <CloseCircleOutlined style={{ fontSize: 28, color: '#ff4d4f' }} />,
      iconBg: '#fff1f0',
      valueColor: '#ff4d4f',
    },
  ];

  const columns = [
    {
      title: 'Mã đơn',
      dataIndex: 'applicationId',
      key: 'applicationId',
      render: (value) => (
        <Text strong style={{ fontFamily: 'monospace', color: '#7c6fcd' }}>
          #{String(value ?? '').padStart(5, '0')}
        </Text>
      ),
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
      title: 'Mục đích',
      dataIndex: 'loanPurpose',
      key: 'loanPurpose',
      render: (value) => LOAN_PURPOSE_OPTIONS[value] || value || '—',
    },
    {
      title: 'Ngày tạo',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (value) => formatDate(value),
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      render: (status) => <StatusBadge status={status} />,
    },
    {
      title: 'Action',
      key: 'action',
      render: (_, record) => (
        <Button
          size="small"
          style={{
            background: 'linear-gradient(135deg, #7c6fcd, #9b59b6)',
            border: 'none',
            color: '#fff',
            borderRadius: 6,
          }}
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/loans/${record.applicationId}`);
          }}
        >
          Chi tiết
        </Button>
      ),
    },
  ];

  // Credit score gauge data
  const scorePercentage = creditScore != null
    ? ((creditScore - SCORE_MIN) / (SCORE_MAX - SCORE_MIN)) * 100
    : 0;
  const scoreColor = creditScore != null ? getScoreColor(creditScore) : '#d9d9d9';
  const scoreRating = creditScore != null ? getScoreRating(creditScore) : null;
  const gaugeData = [{ value: scorePercentage, fill: scoreColor }];

  return (
    <div style={{ background: '#f0f4ff', minHeight: '100vh', padding: '24px' }}>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <Title level={2} style={{ margin: 0, color: '#1a1a2e', fontWeight: 700 }}>
          Xin chào, {user?.fullName || user?.username || 'Khách hàng'}! 👋
        </Title>
        <Text style={{ color: '#8c8c8c', fontSize: 15 }}>
          Đây là tổng quan về các khoản vay của bạn
        </Text>
      </div>

      {/* 4 Summary Cards */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        {summaryCards.map((card) => (
          <Col xs={24} sm={12} lg={6} key={card.title}>
            <Card
              style={{
                borderRadius: 12,
                boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                border: 'none',
              }}
              bodyStyle={{ padding: '20px 24px' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <Text style={{ color: '#8c8c8c', fontSize: 13, display: 'block', marginBottom: 4 }}>
                    {card.title}
                  </Text>
                  <div style={{ fontSize: 32, fontWeight: 700, color: card.valueColor, lineHeight: 1.2 }}>
                    {card.value}
                  </div>
                  <Text style={{ color: '#bfbfbf', fontSize: 12 }}>{card.subtitle}</Text>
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
                  }}
                >
                  {card.icon}
                </div>
              </div>
            </Card>
          </Col>
        ))}
      </Row>

      {/* Error state */}
      {error && (
        <Alert
          type="error"
          message="Lỗi tải dữ liệu"
          description={error}
          style={{ marginBottom: 16, borderRadius: 8 }}
          action={
            <Button size="small" danger icon={<ReloadOutlined />} onClick={fetchLoans}>
              Thử lại
            </Button>
          }
          showIcon
        />
      )}

      {/* Credit Score Section */}
      <Card
        style={{
          borderRadius: 12,
          boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
          border: 'none',
          marginBottom: 24,
        }}
        bodyStyle={{ padding: '24px 28px' }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <Title level={4} style={{ margin: 0, color: '#1a1a2e' }}>
            Điểm tín dụng của bạn
          </Title>
          <Button
            icon={<PlusOutlined />}
            size="middle"
            style={{
              background: 'linear-gradient(135deg, #7c6fcd, #9b59b6)',
              border: 'none',
              color: '#fff',
              borderRadius: 8,
              fontWeight: 500,
            }}
            onClick={() => navigate('/loans/new')}
          >
            Đăng ký khoản vay mới
          </Button>
        </div>

        <Row gutter={[32, 24]} align="middle">
          {/* Left: Gauge chart */}
          <Col xs={24} md={10} style={{ textAlign: 'center' }}>
            {creditScore != null ? (
              <div style={{ display: 'inline-block', position: 'relative' }}>
                <RadialBarChart
                  width={200}
                  height={200}
                  cx={100}
                  cy={100}
                  innerRadius={56}
                  outerRadius={90}
                  startAngle={225}
                  endAngle={-45}
                  data={gaugeData}
                  barSize={20}
                >
                  <RadialBar
                    background={{ fill: '#f0f0f0' }}
                    dataKey="value"
                    cornerRadius={10}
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
                  <div style={{ fontSize: 36, fontWeight: 700, color: scoreColor, lineHeight: 1 }}>
                    {creditScore}
                  </div>
                  <div style={{ fontSize: 13, color: '#8c8c8c' }}>/850</div>
                </div>
              </div>
            ) : (
              <div style={{ padding: '32px 0' }}>
                <Empty
                  description={
                    <div>
                      <Text strong style={{ display: 'block', color: '#595959', marginBottom: 4 }}>
                        Chưa có điểm tín dụng
                      </Text>
                      <Text type="secondary" style={{ fontSize: 13 }}>
                        Điểm tín dụng sẽ được tính sau khi đơn vay được xử lý
                      </Text>
                    </div>
                  }
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                />
              </div>
            )}
          </Col>

          {/* Right: Rating + Progress bars */}
          <Col xs={24} md={14}>
            {creditScore != null && scoreRating ? (
              <div>
                <div style={{ marginBottom: 16 }}>
                  <span
                    style={{
                      background: scoreRating.color + '20',
                      color: scoreRating.color,
                      padding: '4px 12px',
                      borderRadius: 20,
                      fontWeight: 600,
                      fontSize: 14,
                    }}
                  >
                    {scoreRating.label}
                  </span>
                  <Text style={{ color: '#8c8c8c', fontSize: 13, marginLeft: 10 }}>
                    Điểm tín dụng của bạn ở mức {scoreRating.label.toLowerCase()}
                  </Text>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {[
                    { label: 'Lịch sử thanh toán', percent: 35, color: '#52c41a' },
                    { label: 'Nợ hiện tại', percent: 30, color: '#7c6fcd' },
                    { label: 'Thời gian lịch sử', percent: 15, color: '#fa8c16' },
                    { label: 'Cơ cấu tín dụng', percent: 20, color: '#1677ff' },
                  ].map((item) => (
                    <div key={item.label}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                        <Text style={{ fontSize: 13, color: '#595959' }}>{item.label}</Text>
                        <Text style={{ fontSize: 13, color: '#595959', fontWeight: 500 }}>{item.percent}%</Text>
                      </div>
                      <Progress
                        percent={item.percent}
                        showInfo={false}
                        strokeColor={item.color}
                        trailColor="#f0f0f0"
                        size="small"
                      />
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div style={{ color: '#8c8c8c', fontSize: 14 }}>
                <Text type="secondary">
                  Hãy đăng ký khoản vay để bắt đầu xây dựng lịch sử tín dụng của bạn.
                </Text>
              </div>
            )}
          </Col>
        </Row>
      </Card>

      {/* Recent Loans Table */}
      <Card
        style={{
          borderRadius: 12,
          boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
          border: 'none',
        }}
        bodyStyle={{ padding: '0 0 8px 0' }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '20px 24px 16px',
          }}
        >
          <Title level={4} style={{ margin: 0, color: '#1a1a2e' }}>
            Đơn vay gần đây
          </Title>
          <Button
            onClick={() => navigate('/loans')}
            style={{ borderRadius: 8, borderColor: '#7c6fcd', color: '#7c6fcd' }}
          >
            Xem tất cả
          </Button>
        </div>

        <Spin spinning={loading}>
          <Table
            dataSource={loans}
            columns={columns}
            rowKey={(record) => record.applicationId}
            pagination={false}
            locale={{
              emptyText: loading ? null : (
                <Empty description="Bạn chưa có đơn vay nào" />
              ),
            }}
            onRow={(record) => ({
              onClick: () => navigate(`/loans/${record.applicationId}`),
              style: { cursor: 'pointer' },
            })}
            style={{ borderRadius: 0 }}
          />
        </Spin>
      </Card>
    </div>
  );
};

export default CustomerDashboard;
