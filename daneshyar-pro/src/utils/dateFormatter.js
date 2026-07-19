/**
 * فرمت‌بندی تاریخ فارسی با ترتیب صحیح
 * @module utils/dateFormatter
 */

/**
 * قالب‌بندی تاریخ فارسی با فرمت: جمعه، ۱۹ تیر ۱۴۰۵
 * @param {Date} date - تاریخ
 * @returns {string} - تاریخ قالب‌بندی شده
 */
export function formatPersianDate(date) {
  const parts = new Intl.DateTimeFormat('fa-IR', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  }).formatToParts(date);
  
  const weekday = parts.find(p => p.type === 'weekday')?.value || '';
  const day = parts.find(p => p.type === 'day')?.value || '';
  const month = parts.find(p => p.type === 'month')?.value || '';
  const year = parts.find(p => p.type === 'year')?.value || '';
  
  return `${weekday}، ${day} ${month} ${year}`;
}

/**
 * قالب‌بندی تاریخ کوتاه: ۱۹ تیر
 * @param {Date} date
 * @returns {string}
 */
export function formatPersianDateShort(date) {
  const parts = new Intl.DateTimeFormat('fa-IR', {
    month: 'long',
    day: 'numeric'
  }).formatToParts(date);
  
  const day = parts.find(p => p.type === 'day')?.value || '';
  const month = parts.find(p => p.type === 'month')?.value || '';
  
  return `${day} ${month}`;
}

export default {
  formatPersianDate,
  formatPersianDateShort
};