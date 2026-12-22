import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { Empty } from 'antd';

/**
 * TrendLineChart — biểu đồ đường responsive sử dụng Recharts.
 *
 * Dùng trong:
 * - ManagerDashboard: xu hướng số đơn vay theo tuần trong 4 tuần gần nhất
 *
 * @param {Array}   data    - Mảng dữ liệu, mỗi phần tử là một object chứa xKey và các dataKey của lines
 *                            Ví dụ: [{ week: 'Tuần 1', total: 12, approved: 8, rejected: 2 }]
 * @param {string}  xKey    - Tên trường dùng làm trục X (mặc định: 'week')
 * @param {Array}   lines   - Mảng mô tả các đường: [{ dataKey, name, color }]
 *                            Mặc định: một đường "Tổng số đơn" màu xanh dương
 * @param {number}  height  - Chiều cao của chart (mặc định: 300)
 */

const DEFAULT_LINES = [
  { dataKey: 'total', name: 'Tổng số đơn', color: '#1677ff' },
];

const TrendLineChart = ({ data, xKey = 'week', lines = DEFAULT_LINES, height = 300 }) => {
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
      <LineChart
        data={data}
        margin={{ top: 8, right: 16, left: 0, bottom: 4 }}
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
          cursor={{ stroke: 'rgba(0, 0, 0, 0.08)', strokeWidth: 1 }}
        />
        <Legend
          wrapperStyle={{ fontSize: 13, paddingTop: 8 }}
          iconType="circle"
          iconSize={10}
        />
        {lines.map(({ dataKey, name, color }) => (
          <Line
            key={dataKey}
            type="monotone"
            dataKey={dataKey}
            name={name}
            stroke={color}
            strokeWidth={2}
            dot={{ r: 4, fill: color, strokeWidth: 0 }}
            activeDot={{ r: 6, strokeWidth: 0 }}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
};

export default TrendLineChart;
