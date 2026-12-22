import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { Empty } from 'antd';

/**
 * StatusBarChart — biểu đồ cột responsive sử dụng Recharts.
 *
 * Dùng trong:
 * - OfficerDashboard / ManagerDashboard: số đơn theo trạng thái trong 7 ngày gần nhất
 * - ReportPage: phân phối credit score theo 5 dải (300–499, 500–599, 600–699, 700–749, 750–850)
 *
 * @param {Array}  data    - Mảng dữ liệu, mỗi phần tử là một object chứa xKey và các dataKey của bars
 * @param {string} xKey    - Tên trường dùng làm trục X (mặc định: 'date')
 * @param {Array}  bars    - Mảng mô tả các cột: [{ dataKey, name, color }]
 * @param {number} height  - Chiều cao của chart (mặc định: 300)
 */
const StatusBarChart = ({ data, xKey = 'date', bars = [], height = 300 }) => {
  // Hiển thị Empty khi không có dữ liệu
  if (!data || data.length === 0) {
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

  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart
        data={data}
        margin={{ top: 8, right: 16, left: 0, bottom: 4 }}
        barCategoryGap="30%"
      >
        <CartesianGrid strokeDasharray="3 3" vertical={false} />
        <XAxis
          dataKey={xKey}
          tick={{ fontSize: 12 }}
          tickLine={false}
          axisLine={{ stroke: '#d9d9d9' }}
        />
        <YAxis
          allowDecimals={false}
          tick={{ fontSize: 12 }}
          tickLine={false}
          axisLine={false}
          width={36}
        />
        <Tooltip
          contentStyle={{ borderRadius: 6, fontSize: 13 }}
          cursor={{ fill: 'rgba(0, 0, 0, 0.04)' }}
        />
        <Legend
          wrapperStyle={{ fontSize: 13, paddingTop: 8 }}
          iconType="circle"
          iconSize={10}
        />
        {bars.map(({ dataKey, name, color }) => (
          <Bar
            key={dataKey}
            dataKey={dataKey}
            name={name}
            fill={color}
            radius={[3, 3, 0, 0]}
            maxBarSize={48}
          />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
};

export default StatusBarChart;
