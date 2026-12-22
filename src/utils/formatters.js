import dayjs from 'dayjs';

/**
 * Format a number as Vietnamese Dong (VND) currency.
 * @param {number|string} amount - The amount to format.
 * @returns {string} Formatted currency string, e.g. "1.500.000 ₫"
 */
export const formatCurrency = (amount) => {
  if (amount === null || amount === undefined || amount === '') return '—';
  const num = Number(amount);
  if (isNaN(num)) return '—';
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(num);
};

/**
 * Format a date value as DD/MM/YYYY.
 * Accepts a dayjs object, Date, ISO string, or timestamp.
 * @param {string|Date|dayjs.Dayjs|number} date - The date to format.
 * @returns {string} Formatted date string, e.g. "25/12/2024"
 */
export const formatDate = (date) => {
  if (!date) return '—';
  const d = dayjs(date);
  if (!d.isValid()) return '—';
  return d.format('DD/MM/YYYY');
};

/**
 * Format a datetime value as DD/MM/YYYY HH:mm.
 * Accepts a dayjs object, Date, ISO string, or timestamp.
 * @param {string|Date|dayjs.Dayjs|number} datetime - The datetime to format.
 * @returns {string} Formatted datetime string, e.g. "25/12/2024 14:30"
 */
export const formatDateTime = (datetime) => {
  if (!datetime) return '—';
  const d = dayjs(datetime);
  if (!d.isValid()) return '—';
  return d.format('DD/MM/YYYY HH:mm');
};

/**
 * Format a decimal value as a percentage string.
 * @param {number|string} value - The value to format (e.g. 0.75 → "75%" or 75 → "75%").
 * @param {number} [decimalPlaces=1] - Number of decimal places to show.
 * @returns {string} Formatted percentage string, e.g. "75.0%"
 */
export const formatPercent = (value, decimalPlaces = 1) => {
  if (value === null || value === undefined || value === '') return '—';
  const num = Number(value);
  if (isNaN(num)) return '—';
  // If value is between 0 and 1 (exclusive), treat as a ratio and multiply by 100
  const pct = num > 1 || num < 0 ? num : num * 100;
  return `${pct.toFixed(decimalPlaces)}%`;
};
