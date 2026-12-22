import React from 'react';
import { RadialBarChart, RadialBar, PolarAngleAxis } from 'recharts';
import { Typography, Empty } from 'antd';

const { Text } = Typography;

/** Thang điểm FICO: 300–850 */
const SCORE_MIN = 300;
const SCORE_MAX = 850;

/**
 * Trả về màu sắc tương ứng với dải điểm tín dụng.
 * - Đỏ:    300–499
 * - Cam:   500–599
 * - Vàng:  600–699
 * - Xanh:  700–850
 */
const getScoreColor = (score) => {
  if (score >= 700) return '#52c41a'; // xanh lá
  if (score >= 600) return '#fadb14'; // vàng
  if (score >= 500) return '#fa8c16'; // cam
  return '#f5222d';                   // đỏ
};

/**
 * Trả về nhãn mô tả dải điểm tín dụng.
 */
const getScoreLabel = (score) => {
  if (score >= 700) return 'Tốt';
  if (score >= 600) return 'Khá';
  if (score >= 500) return 'Trung bình';
  return 'Kém';
};

/**
 * CreditScoreGauge — hiển thị điểm tín dụng dưới dạng gauge chart (đồng hồ đo)
 * sử dụng Recharts RadialBarChart với thang từ 300 đến 850.
 *
 * @param {number|null|undefined} score - Điểm tín dụng (300–850)
 * @param {number} [size=200] - Kích thước (width & height) của chart
 */
const CreditScoreGauge = ({ score, size = 200 }) => {
  // Xử lý trường hợp không có điểm
  if (score == null) {
    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          width: size,
          height: size,
        }}
      >
        <Empty
          description={
            <Text type="secondary" style={{ fontSize: 13 }}>
              Chưa có điểm tín dụng
            </Text>
          }
          image={Empty.PRESENTED_IMAGE_SIMPLE}
        />
      </div>
    );
  }

  // Clamp score vào khoảng hợp lệ
  const clampedScore = Math.max(SCORE_MIN, Math.min(SCORE_MAX, score));
  const color = getScoreColor(clampedScore);
  const label = getScoreLabel(clampedScore);

  // Tính phần trăm để fill RadialBar (0–100)
  const percentage = ((clampedScore - SCORE_MIN) / (SCORE_MAX - SCORE_MIN)) * 100;

  // Dữ liệu cho RadialBarChart: track nền + bar điểm thực tế
  const data = [{ value: percentage, fill: color }];

  const innerRadius = size * 0.28;
  const outerRadius = size * 0.46;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 4,
      }}
    >
      {/* Tiêu đề */}
      <Text strong style={{ fontSize: 13, color: '#595959' }}>
        Điểm tín dụng
      </Text>

      {/* Chart container với số điểm ở giữa */}
      <div style={{ position: 'relative', width: size, height: size }}>
        <RadialBarChart
          width={size}
          height={size}
          cx={size / 2}
          cy={size / 2}
          innerRadius={innerRadius}
          outerRadius={outerRadius}
          startAngle={225}
          endAngle={-45}
          data={data}
          barSize={size * 0.1}
        >
          {/* Track nền xám */}
          <RadialBar
            background={{ fill: '#f0f0f0' }}
            dataKey="value"
            cornerRadius={size * 0.05}
            isAnimationActive={true}
          />
          {/* Ẩn axis mặc định */}
          <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
        </RadialBarChart>

        {/* Số điểm hiển thị ở giữa */}
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            textAlign: 'center',
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              fontSize: size * 0.18,
              fontWeight: 700,
              color,
              lineHeight: 1.1,
            }}
          >
            {clampedScore}
          </div>
          <div
            style={{
              fontSize: size * 0.08,
              color: '#8c8c8c',
              marginTop: 2,
            }}
          >
            / {SCORE_MAX}
          </div>
        </div>
      </div>

      {/* Nhãn dải điểm */}
      <Text
        strong
        style={{
          fontSize: 13,
          color,
          marginTop: -8,
        }}
      >
        {label}
      </Text>

      {/* Chú thích thang điểm */}
      <Text type="secondary" style={{ fontSize: 11 }}>
        Thang {SCORE_MIN}–{SCORE_MAX}
      </Text>
    </div>
  );
};

export default CreditScoreGauge;
