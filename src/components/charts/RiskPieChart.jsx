import React from 'react';
import {
  PieChart,
  Pie,
  Cell,
  Legend,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Empty } from 'antd';
import { RISK_LEVEL, RISK_LEVEL_LABEL } from '../../utils/constants';

/**
 * RiskPieChart — biểu đồ tròn responsive sử dụng Recharts.
 *
 * Dùng trong:
 * - OfficerDashboard / ManagerDashboard: phân phối risk level tháng hiện tại
 * - ReportPage: phân phối risk level theo khoảng thời gian
 *
 * @param {Array}  data    - Mảng dữ liệu: [{ name: 'LOW'|'MEDIUM'|'HIGH', value: number }]
 * @param {number} height  - Chiều cao của chart (mặc định: 300)
 */

// Màu sắc cho từng mức rủi ro (hex tương ứng với Ant Design tag colors)
const RISK_CHART_COLORS = {
  [RISK_LEVEL.LOW]: '#52c41a',    // xanh lá (Ant Design green)
  [RISK_LEVEL.MEDIUM]: '#faad14', // vàng (Ant Design gold)
  [RISK_LEVEL.HIGH]: '#ff4d4f',   // đỏ (Ant Design red)
};

const RiskPieChart = ({ data, height = 300 }) => {
  // Lọc bỏ các phần tử không có giá trị hoặc value = 0
  const validData = Array.isArray(data)
    ? data.filter((item) => item && item.value > 0)
    : [];

  // Hiển thị Empty khi không có dữ liệu
  if (validData.length === 0) {
    return (
      <div
        style={{
          height,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Empty
          description="Không có dữ liệu"
          image={Empty.PRESENTED_IMAGE_SIMPLE}
        />
      </div>
    );
  }

  // Gắn nhãn tiếng Việt cho legend
  const chartData = validData.map((item) => ({
    ...item,
    label: RISK_LEVEL_LABEL[item.name] || item.name,
  }));

  // Custom legend formatter: hiển thị nhãn tiếng Việt
  const renderLegend = (value, entry) => {
    const item = chartData.find((d) => d.name === entry.payload.name);
    return (
      <span style={{ fontSize: 13, color: '#595959' }}>
        {item ? item.label : value}
      </span>
    );
  };

  // Custom tooltip
  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const { name, value } = payload[0].payload;
      const label = RISK_LEVEL_LABEL[name] || name;
      const color = RISK_CHART_COLORS[name] || '#8884d8';
      return (
        <div
          style={{
            background: '#fff',
            border: '1px solid #d9d9d9',
            borderRadius: 6,
            padding: '8px 12px',
            fontSize: 13,
          }}
        >
          <span style={{ color, fontWeight: 600 }}>{label}</span>
          <span style={{ marginLeft: 8 }}>{value.toLocaleString('vi-VN')} đơn</span>
        </div>
      );
    }
    return null;
  };

  return (
    <ResponsiveContainer width="100%" height={height}>
      <PieChart>
        <Pie
          data={chartData}
          dataKey="value"
          nameKey="name"
          cx="50%"
          cy="50%"
          outerRadius={100}
          innerRadius={40}
          paddingAngle={3}
          label={({ label, percent }) =>
            percent > 0.05 ? `${(percent * 100).toFixed(0)}%` : ''
          }
          labelLine={false}
        >
          {chartData.map((entry) => (
            <Cell
              key={entry.name}
              fill={RISK_CHART_COLORS[entry.name] || '#8884d8'}
            />
          ))}
        </Pie>
        <Tooltip content={<CustomTooltip />} />
        <Legend
          formatter={renderLegend}
          iconType="circle"
          iconSize={10}
          wrapperStyle={{ fontSize: 13, paddingTop: 8 }}
        />
      </PieChart>
    </ResponsiveContainer>
  );
};

export default RiskPieChart;
