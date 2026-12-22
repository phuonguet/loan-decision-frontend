import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Card,
  Col,
  Row,
  Spin,
  Statistic,
  Typography,
  Alert,
  Button,
  Space,
} from 'antd';
import {
  FileTextOutlined,
  ClockCircleOutlined,
  SyncOutlined,
  CheckCircleOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';

import * as loanApi from '../../api/loanApi';
import StatusBarChart from '../../components/charts/StatusBarChart';
import RiskPieChart from '../../components/charts/RiskPieChart';
import LoanFilterBar from '../../components/loan/LoanFilterBar';
import LoanTable from '../../components/loan/LoanTable';
import { LOAN_STATUS } from '../../utils/constants';

const { Title } = Typography;

// ─── helpers ────────────────────────────────────────────────────────────────

/**
 * Build the last-7-days bar-chart data from a flat list of loans.
 * Returns an array of 7 objects: { date: 'DD/MM', SUBMITTED: n, PROCESSING: n, SCORED: n, ... }
 */
const buildBarChartData = (loans) => {
  const days = [];
  for (let i = 6; i >= 0; i--) {
    days.push(dayjs().subtract(i, 'day'));
  }

  return days.map((d) => {
    const dateStr = d.format('DD/MM');
    const dayLoans = loans.filter((l) => {
      const created = l.submittedAt || l.createdAt;
      return created && dayjs(created).isSame(d, 'day');
    });

    const counts = {};
    dayLoans.forEach((l) => {
      counts[l.status] = (counts[l.status] || 0) + 1;
    });

    return { date: dateStr, ...counts };
  });
};

/**
 * Build risk pie-chart data from a flat list of loans for the current month.
 * Fallback: nếu không có riskLevel thì dùng creditScore để suy ra risk.
 */
const buildPieChartData = (loans) => {
  const thisMonth = dayjs().month();
  const thisYear = dayjs().year();

  const monthLoans = loans.filter((l) => {
    const created = l.submittedAt || l.createdAt;
    if (!created) return false;
    const d = dayjs(created);
    return d.month() === thisMonth && d.year() === thisYear;
  });

  const counts = {};
  monthLoans.forEach((l) => {
    // Dùng riskLevel nếu có, nếu không thì suy từ creditScore
    let risk = l.riskLevel;
    if (!risk && l.creditScore != null) {
      risk = l.creditScore >= 700 ? 'LOW' : l.creditScore >= 600 ? 'MEDIUM' : 'HIGH';
    }
    if (risk) {
      counts[risk] = (counts[risk] || 0) + 1;
    }
  });

  return Object.entries(counts).map(([name, value]) => ({ name, value }));
};

// Bar definitions for StatusBarChart
const STATUS_BARS = [
  { dataKey: LOAN_STATUS.SUBMITTED, name: 'Đã nộp', color: '#1677ff' },
  { dataKey: LOAN_STATUS.PROCESSING, name: 'Đang xử lý', color: '#13c2c2' },
  { dataKey: LOAN_STATUS.SCORED, name: 'Đã chấm điểm', color: '#597ef7' },
  { dataKey: LOAN_STATUS.APPROVED, name: 'Đã phê duyệt', color: '#52c41a' },
  { dataKey: LOAN_STATUS.REJECTED, name: 'Đã từ chối', color: '#ff4d4f' },
];

// ─── component ──────────────────────────────────────────────────────────────

const OfficerDashboard = () => {
  const navigate = useNavigate();

  // ── state ──────────────────────────────────────────────────────────────────
  // All loans fetched for KPI / charts (broad fetch, no status filter)
  const [allLoans, setAllLoans] = useState([]);
  const [allLoansLoading, setAllLoansLoading] = useState(false);
  const [allLoansError, setAllLoansError] = useState(null);

  // Submitted loans for the table (paginated)
  const [tableLoans, setTableLoans] = useState([]);
  const [tableLoading, setTableLoading] = useState(false);
  const [tableError, setTableError] = useState(null);
  const [tablePagination, setTablePagination] = useState({
    current: 1,
    pageSize: 20,
    total: 0,
  });

  // Active filters from LoanFilterBar
  const [filters, setFilters] = useState({
    status: null,
    dateRange: null,
    minAmount: null,
    maxAmount: null,
  });

  // ── data fetching ──────────────────────────────────────────────────────────

  /**
   * Fetch a broad set of loans (all statuses, last 30 days) for KPI + charts.
   * We request a large page so we get enough data for the 7-day bar chart.
   */
  const fetchAllLoans = useCallback(async () => {
    setAllLoansLoading(true);
    setAllLoansError(null);
    try {
      const params = {
        page: 0,
        size: 500,
        sort: 'createdAt,desc',
      };
      const res = await loanApi.getAllLoans(params);
      const data = res.data;
      // Support both paginated { content: [...] } and plain array responses
      const loans = Array.isArray(data) ? data : (data?.content ?? []);
      setAllLoans(loans);
    } catch (err) {
      setAllLoansError('Không thể tải dữ liệu tổng quan. Vui lòng thử lại.');
    } finally {
      setAllLoansLoading(false);
    }
  }, []);

  /**
   * Fetch the SUBMITTED loans for the table, applying active filters + pagination.
   */
  const fetchTableLoans = useCallback(
    async (page = 1, activeFilters = filters) => {
      setTableLoading(true);
      setTableError(null);
      try {
        const params = {
          // Chỉ filter status khi user chọn, không mặc định SUBMITTED
          ...(activeFilters.status ? { status: activeFilters.status } : {}),
          page: page - 1,
          size: 20,
          sort: 'createdAt,desc',
        };

        if (activeFilters.dateRange?.[0]) {
          params.dateFrom = activeFilters.dateRange[0].format('YYYY-MM-DD');
        }
        if (activeFilters.dateRange?.[1]) {
          params.dateTo = activeFilters.dateRange[1].format('YYYY-MM-DD');
        }
        if (activeFilters.minAmount != null) {
          params.minAmount = activeFilters.minAmount;
        }
        if (activeFilters.maxAmount != null) {
          params.maxAmount = activeFilters.maxAmount;
        }

        const res = await loanApi.getAllLoans(params);
        const data = res.data;

        if (Array.isArray(data)) {
          setTableLoans(data);
          setTablePagination((prev) => ({ ...prev, current: page, total: data.length }));
        } else {
          setTableLoans(data?.content ?? []);
          setTablePagination((prev) => ({
            ...prev,
            current: page,
            total: data?.totalElements ?? 0,
          }));
        }
      } catch (err) {
        setTableError('Không thể tải danh sách đơn vay. Vui lòng thử lại.');
      } finally {
        setTableLoading(false);
      }
    },
    [filters]
  );

  // Initial load
  useEffect(() => {
    fetchAllLoans();
    fetchTableLoans(1, filters);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── derived KPI values ─────────────────────────────────────────────────────

  const today = dayjs().format('DD/MM/YYYY');

  const todayTotal = allLoans.filter((l) => {
    const created = l.submittedAt || l.createdAt;
    return created && dayjs(created).format('DD/MM/YYYY') === today;
  }).length;

  const pendingCount = allLoans.filter(
    (l) => l.status === LOAN_STATUS.SUBMITTED
  ).length;

  const processingCount = allLoans.filter(
    (l) => l.status === LOAN_STATUS.PROCESSING || l.status === LOAN_STATUS.SCORED
  ).length;

  // Approval rate this month: APPROVED / (APPROVED + REJECTED) * 100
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
  const monthApproved = monthDecided.filter(
    (l) => l.status === LOAN_STATUS.APPROVED
  ).length;
  const approvalRate =
    monthDecided.length > 0
      ? ((monthApproved / monthDecided.length) * 100).toFixed(1)
      : null;

  // ── chart data ─────────────────────────────────────────────────────────────

  const barChartData = buildBarChartData(allLoans);
  const pieChartData = buildPieChartData(allLoans);

  // ── event handlers ─────────────────────────────────────────────────────────

  const handleFilter = (newFilters) => {
    setFilters(newFilters);
    fetchTableLoans(1, newFilters);
    setTablePagination((prev) => ({ ...prev, current: 1 }));
  };

  const handleViewDetail = (record) => {
    const id = record.applicationId ?? record.id;
    if (!id) return;
    navigate(`/loans/${id}`);
  };

  // ── render ─────────────────────────────────────────────────────────────────

  return (
    <div style={{ padding: '24px' }}>
      <Title level={3} style={{ marginBottom: 24 }}>
        Dashboard Nhân Viên Tín Dụng
      </Title>

      {/* ── KPI Cards ─────────────────────────────────────────────────────── */}
      <Spin spinning={allLoansLoading}>
        {allLoansError && (
          <Alert
            type="error"
            message={allLoansError}
            showIcon
            style={{ marginBottom: 16 }}
            action={
              <Button
                size="small"
                icon={<ReloadOutlined />}
                onClick={fetchAllLoans}
              >
                Thử lại
              </Button>
            }
          />
        )}

        <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
          {/* KPI 1: Tổng đơn hôm nay */}
          <Col xs={24} sm={12} lg={6}>
            <Card bordered={false} style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
              <Statistic
                title="Tổng đơn hôm nay"
                value={todayTotal}
                prefix={<FileTextOutlined style={{ color: '#1677ff' }} />}
                valueStyle={{ color: '#1677ff' }}
              />
            </Card>
          </Col>

          {/* KPI 2: Chờ xử lý (SUBMITTED) */}
          <Col xs={24} sm={12} lg={6}>
            <Card bordered={false} style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
              <Statistic
                title="Chờ xử lý (SUBMITTED)"
                value={pendingCount}
                prefix={<ClockCircleOutlined style={{ color: '#faad14' }} />}
                valueStyle={{ color: '#faad14' }}
              />
            </Card>
          </Col>

          {/* KPI 3: Đang xử lý (PROCESSING + SCORED) */}
          <Col xs={24} sm={12} lg={6}>
            <Card bordered={false} style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
              <Statistic
                title="Đang xử lý"
                value={processingCount}
                prefix={<SyncOutlined spin={processingCount > 0} style={{ color: '#13c2c2' }} />}
                valueStyle={{ color: '#13c2c2' }}
              />
            </Card>
          </Col>

          {/* KPI 4: Tỷ lệ phê duyệt tháng */}
          <Col xs={24} sm={12} lg={6}>
            <Card bordered={false} style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
              <Statistic
                title="Tỷ lệ phê duyệt tháng"
                value={approvalRate !== null ? approvalRate : '—'}
                suffix={approvalRate !== null ? '%' : ''}
                prefix={<CheckCircleOutlined style={{ color: '#52c41a' }} />}
                valueStyle={{ color: '#52c41a' }}
              />
            </Card>
          </Col>
        </Row>
      </Spin>

      {/* ── Charts ────────────────────────────────────────────────────────── */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        {/* StatusBarChart: số đơn theo trạng thái 7 ngày gần nhất */}
        <Col xs={24} lg={14}>
          <Card
            title="Số đơn theo trạng thái (7 ngày gần nhất)"
            bordered={false}
            style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}
          >
            <Spin spinning={allLoansLoading}>
              <StatusBarChart
                data={barChartData}
                xKey="date"
                bars={STATUS_BARS}
                height={280}
              />
            </Spin>
          </Card>
        </Col>

        {/* RiskPieChart: phân phối risk level tháng hiện tại */}
        <Col xs={24} lg={10}>
          <Card
            title="Phân phối Risk Level (tháng hiện tại)"
            bordered={false}
            style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}
          >
            <Spin spinning={allLoansLoading}>
              <RiskPieChart data={pieChartData} height={280} />
            </Spin>
          </Card>
        </Col>
      </Row>

      {/* ── Filter + Table ────────────────────────────────────────────────── */}
      <Card
        title="Danh sách đơn vay cần xử lý"
        bordered={false}
        style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}
      >
        {/* LoanFilterBar */}
        <Space direction="vertical" style={{ width: '100%' }} size={16}>
          <LoanFilterBar onFilter={handleFilter} loading={tableLoading} />

          {tableError && (
            <Alert
              type="error"
              message={tableError}
              showIcon
              action={
                <Button
                  size="small"
                  icon={<ReloadOutlined />}
                  onClick={() => fetchTableLoans(tablePagination.current, filters)}
                >
                  Thử lại
                </Button>
              }
            />
          )}

          {/* LoanTable: SUBMITTED loans, 20/page */}
          <LoanTable
            dataSource={tableLoans}
            loading={tableLoading}
            pagination={{
              current: tablePagination.current,
              pageSize: tablePagination.pageSize,
              total: tablePagination.total,
              showSizeChanger: false,
              showTotal: (total) => `Tổng ${total} đơn`,
              onChange: (page) => fetchTableLoans(page, filters),
            }}
            onViewDetail={handleViewDetail}
            onRow={(record) => ({
              onClick: () => handleViewDetail(record),
              style: { cursor: 'pointer' },
            })}
          />
        </Space>
      </Card>
    </div>
  );
};

export default OfficerDashboard;
