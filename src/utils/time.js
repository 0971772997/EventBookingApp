const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Chuyển mọi kiểu thời gian (Firestore Timestamp, Date, số, chuỗi) về Date
export function toDate(value) {
  if (!value) return null;
  if (typeof value.toDate === 'function') return value.toDate();
  if (value instanceof Date) return value;
  if (typeof value.seconds === 'number') return new Date(value.seconds * 1000);
  const parsed = new Date(value);
  return isNaN(parsed.getTime()) ? null : parsed;
}

export function toMillis(value) {
  const date = toDate(value);
  return date ? date.getTime() : 0;
}

function formatClock(date) {
  const hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const suffix = hours >= 12 ? 'pm' : 'am';
  return `${hours % 12 || 12}:${minutes} ${suffix}`;
}

// "Just now", "5 min ago", "9 hr ago", "Tue, 5:10 pm", "10 Feb"
export function timeAgo(value) {
  const date = toDate(value);
  if (!date) return 'Just now';
  const diffSeconds = (Date.now() - date.getTime()) / 1000;
  if (diffSeconds < 60) return 'Just now';
  if (diffSeconds < 3600) return `${Math.floor(diffSeconds / 60)} min ago`;
  if (diffSeconds < 86400) return `${Math.floor(diffSeconds / 3600)} hr ago`;
  if (diffSeconds < 7 * 86400) return `${WEEKDAYS[date.getDay()]}, ${formatClock(date)}`;
  return shortDate(date);
}

// "10 Feb"
export function shortDate(value) {
  const date = toDate(value);
  if (!date) return '';
  return `${date.getDate()} ${MONTHS[date.getMonth()]}`;
}

// Rút gọn số lượng: 2400 -> "2.4k"
export function formatCount(count) {
  const n = Number(count) || 0;
  if (n >= 1000000) return `${(n / 1000000).toFixed(1).replace(/\.0$/, '')}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  return String(n);
}
