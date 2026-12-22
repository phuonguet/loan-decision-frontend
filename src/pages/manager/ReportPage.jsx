import React, { useState } from 'react';
import {
  Alert,
  Button,
  Card,
  Col,
  DatePicker,
  Row,
  Skeleton,
  Space,
  Statistic,
  Typography,
} from 'antd';
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  DollarOutlined,
  DownloadOutlined,
  FileTextOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';

import * as reportApi from '../../api/reportApi';
import StatusBarChart from '../../components/charts/StatusBarChart';
import RiskPieChart from '../../components/charts/RiskPieChart';
import { formatCurrency, formatPercent } from '../../utils/formatters';

const { RangePicker } = DatePicker;
const { Title } = Typography;

// ─── Credit score bar chart config ──────────────────────────────────────────

/**
 * 5 credit-score bands as defined in requirements 7.4
 * Backend is expected to return an object keyed by band label.
 * We normalise the response into the shape StatusBarChart expects.
 */
const CREDIT_SCORE_BANDS = [
  { label: '300–499', dataKey: '300-499', color: '#ff4d4f' },
  { label: '500–599', dataKey: '500-599', color: '#fa8c16' },
  { label: '600–699', dataKey: '600-699', color: '#faad14' },
  { label: '700–749', dataKey: '700-749', color: '#52c41a' },
  { label: '750–850', dataKey: '750-850', color: '#1677ff' },
];

const CREDIT_SCORE_BARS = CREDIT_SCORE_BANDS.map(({ dataKey, label, color }) => ({
  dataKey,
  name: label,
  color,
}));

/**
 * Transform the credit-score-distribution API response into the single-row
 * array that StatusBarChart expects when used as a grouped bar chart.
 *
 * API response shape (example):
 *   { "300-499": 12, "500-599": 34, "600-699": 56, "700-749": 23, "750-850": 10 }
 *
 * StatusBarChart shape (one row per X-axis tick):
 *   [{ band: 'Phân phối', "300-499": 12, "500-599": 34, ... }]
 */
const buildCreditScoreChartData = (distribution) => {
  if (!distribution || typeof distribution !== 'object') return [];
  const row = { band: 'Phân phối' };
  CREDIT_SCORE_BANDS.forEach(({ dataKey }) => {
    row[dataKey] = distribution[dataKey] ?? 0;
  });
  return [row];
};

/**
 * Transform the risk-distribution API response into the shape RiskPieChart expects.
 *
 * API response shape (example):
 *   { "LOW": 45, "MEDIUM": 30, "HIGH": 10 }
 *
 * RiskPieChart shape:
 *   [{ name: 'LOW', value: 45 }, ...]
 */
const buildRiskChartData = (distribution) => {
  if (!distribution || typeof distribution !== 'object') return [];
  return Object.entries(distribution).map(([name, value]) => ({ name, value }));
};

// ─── Component ───────────────────────────────────────────────────────────────

const ReportPage = () => {
  // ── date filter state ──────────────────────────────────────────────────────
  const [dateRange, setDateRange] = useState([
    dayjs().subtract(30, 'day'),
    dayjs(),
  ]);

  // ── loading states (one per section) ──────────────────────────────────────
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [creditLoading, setCreditLoading] = useState(false);
  const [riskLoading, setRiskLoading] = useState(false);
  const [csvLoading, setCsvLoading] = useState(false);

  // ── error states (one per section) ────────────────────────────────────────
  const [summaryError, setSummaryError] = useState(null);
  const [creditError, setCreditError] = useState(null);
  const [riskError, setRiskError] = useState(null);

  // ── data states ────────────────────────────────────────────────────────────
  const [summary, setSummary] = useState(null);
  const [creditDistribution, setCreditDistribution] = useState(null);
  const [riskDistribution, setRiskDistribution] = useState(null);

  // ── helpers ────────────────────────────────────────────────────────────────

  /** Format dateRange to YYYY-MM-DD strings for API params */
  const getFromTo = () => {
    const from = dateRange?.[0]?.format('YYYY-MM-DD') ?? '';
    const to = dateRange?.[1]?.format('YYYY-MM-DD') ?? '';
    return { from, to };
  };

  // ── fetch handlers (individual, so each section can retry independently) ──

  const fetchSummary = async (from, to) => {
    setSummaryLoading(true);
    setSummaryError(null);
    try {
      const res = await reportApi.getSummary(from, to);
      setSummary(res.data);
    } catch {
      setSummaryError('Không thể tải dữ liệu tổng quan.');
    } finally {
      setSummaryLoading(false);
    }
  };

  const fetchCreditDistribution = async (from, to) => {
    setCreditLoading(true);
    setCreditError(null);
    try {
      const res = await reportApi.getCreditScoreDistribution(from, to);
      setCreditDistribution(res.data);
    } catch {
      setCreditError('Không thể tải phân phối credit score.');
    } finally {
      setCreditLoading(false);
    }
  };

  const fetchRiskDistribution = async (from, to) => {
    setRiskLoading(true);
    setRiskError(null);
    try {
      const res = await reportApi.getRiskDistribution(from, to);
      setRiskDistribution(res.data);
    } catch {
      setRiskError('Không thể tải phân phối rủi ro.');
    } finally {
      setRiskLoading(false);
    }
  };

  // ── "Áp dụng" — call all 3 APIs simultaneously ────────────────────────────

  const handleApply = () => {
    const { from, to } = getFromTo();
    // Fire all three requests concurrently (requirement 7.6)
    fetchSummary(from, to);
    fetchCreditDistribution(from, to);
    fetchRiskDistribution(from, to);
  };

  // ── "Xuất CSV" ─────────────────────────────────────────────────────────────

  const handleExportCsv = async () => {
    const { from, to } = getFromTo();
    setCsvLoading(true);
    try {
      const response = await reportApi.exportCsv(from, to);
      const blob = new Blob([response.data], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `bao-cao-${from}-${to}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      // Non-critical: show a brief inline message via Ant Design message API
      // We keep it simple — the button just re-enables
    } finally {
      setCsvLoading(false);
    }
  };

  // ── derived chart data ─────────────────────────────────────────────────────

  const creditChartData = buildCreditScoreChartData(creditDistribution);
  const riskChartData = buildRiskChartData(riskDistribution);

  // ── render ─────────────────────────────────────────────────────────────────

  return (
    <div style={{ padding: '24px' }}>
      <Title level={3} style={{ marginBottom: 24 }}>
        Báo Cáo
      </Title>

      {/* ── Date filter bar ──────────────────────────────────────────────── */}
      <Card
        bordered={false}
        style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.08)', marginBottom: 24 }}
      >
        <Space wrap>
          <RangePicker
            value={dateRange}
            onChange={(range) => setDateRange(range)}
            format="DD/MM/YYYY"
            allowClear={false}
            disabledDate={(current) => current && current.isAfter(dayjs(), 'day')}
          />
          <Button
            type="primary"
            onClick={handleApply}
            loading={summaryLoading || creditLoading || riskLoading}
          >
            Áp dụng
          </Button>
          <Button
            icon={<DownloadOutlined />}
            onClick={handleExportCsv}
            loading={csvLoading}
          >
            Xuất CSV
          </Button>
        </Space>
      </Card>

      {/* ── Summary cards ────────────────────────────────────────────────── */}
      {summaryError ? (
        <Alert
          type="error"
          message={summaryError}
          showIcon
          style={{ marginBottom: 24 }}
          action={
            <Button
              size="small"
              onClick={() => {
                const { from, to } = getFromTo();
                fetchSummary(from, to);
              }}
            >
              Thử lại
            </Button>
          }
        />
      ) : (
        <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
          {/* Card 1: Tổng số đơn */}
          <Col xs={24} sm={12} lg={6}>
            <Card bordered={false} style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
              <Skeleton loading={summaryLoading} active paragraph={{ rows: 1 }}>
                <Statistic
                  title="Tổng số đơn"
                  value={summary?.totalApplications ?? '—'}
                  prefix={<FileTextOutlined style={{ color: '#1677ff' }} />}
                  valueStyle={{ color: '#1677ff' }}
                />
              </Skeleton>
            </Card>
          </Col>

          {/* Card 2: Tổng tiền phê duyệt */}
          <Col xs={24} sm={12} lg={6}>
            <Card bordered={false} style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
              <Skeleton loading={summaryLoading} active paragraph={{ rows: 1 }}>
                <Statistic
                  title="Tổng tiền phê duyệt (VND)"
                  value={
                    summary?.totalApprovedAmount != null
                      ? formatCurrency(summary.totalApprovedAmount)
                      : '—'
                  }
                  prefix={<DollarOutlined style={{ color: '#52c41a' }} />}
                  valueStyle={{ color: '#52c41a', fontSize: 18 }}
                />
              </Skeleton>
            </Card>
          </Col>

          {/* Card 3: Tỷ lệ phê duyệt */}
          <Col xs={24} sm={12} lg={6}>
            <Card bordered={false} style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
              <Skeleton loading={summaryLoading} active paragraph={{ rows: 1 }}>
                <Statistic
                  title="Tỷ lệ phê duyệt"
                  value={
                    summary?.approvalRate != null
                      ? formatPercent(summary.approvalRate)
                      : '—'
                  }
                  prefix={<CheckCircleOutlined style={{ color: '#52c41a' }} />}
                  valueStyle={{ color: '#52c41a' }}
                />
              </Skeleton>
            </Card>
          </Col>

          {/* Card 4: Tỷ lệ từ chối */}
          <Col xs={24} sm={12} lg={6}>
            <Card bordered={false} style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
              <Skeleton loading={summaryLoading} active paragraph={{ rows: 1 }}>
                <Statistic
                  title="Tỷ lệ từ chối"
                  value={
                    summary?.rejectionRate != null
                      ? formatPercent(summary.rejectionRate)
                      : '—'
                  }
                  prefix={<CloseCircleOutlined style={{ color: '#ff4d4f' }} />}
                  valueStyle={{ color: '#ff4d4f' }}
                />
              </Skeleton>
            </Card>
          </Col>
        </Row>
      )}

      {/* ── Charts row ───────────────────────────────────────────────────── */}
      <Row gutter={[16, 16]}>
        {/* StatusBarChart: credit score distribution */}
        <Col xs={24} lg={14}>
          <Card
            title="Phân phối Credit Score"
            bordered={false}
            style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}
          >
            {creditError ? (
              <Alert
                type="error"
                message={creditError}
                showIcon
                action={
                  <Button
                    size="small"
                    onClick={() => {
                      const { from, to } = getFromTo();
                      fetchCreditDistribution(from, to);
                    }}
                  >
                    Thử lại
                  </Button>
                }
              />
            ) : creditLoading ? (
              <Skeleton active paragraph={{ rows: 6 }} />
            ) : (
              <StatusBarChart
                data={creditChartData}
                xKey="band"
                bars={CREDIT_SCORE_BARS}
                height={300}
              />
            )}
          </Card>
        </Col>

        {/* RiskPieChart: risk level distribution */}
        <Col xs={24} lg={10}>
          <Card
            title="Phân phối Risk Level"
            bordered={false}
            style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}
          >
            {riskError ? (
              <Alert
                type="error"
                message={riskError}
                showIcon
                action={
                  <Button
                    size="small"
                    onClick={() => {
                      const { from, to } = getFromTo();
                      fetchRiskDistribution(from, to);
                    }}
                  >
                    Thử lại
                  </Button>
                }
              />
            ) : riskLoading ? (
              <Skeleton active paragraph={{ rows: 6 }} />
            ) : (
              <RiskPieChart data={riskChartData} height={300} />
            )}
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default ReportPage;
