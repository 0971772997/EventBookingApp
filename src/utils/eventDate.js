// Phân tích trường `date` của sự kiện (người dùng nhập tay nhiều định dạng khác nhau)
// Hỗ trợ: Firestore Timestamp, Date, "14/12/2021", "14-12-2021", "2021-12-14",
//         "14 December, 2021", "December 14, 2021", "14 Dec 2021"

const MONTH_NAMES = [
  'january', 'february', 'march', 'april', 'may', 'june',
  'july', 'august', 'september', 'october', 'november', 'december',
];

function monthIndex(name) {
  const key = String(name).toLowerCase().slice(0, 3);
  return MONTH_NAMES.findIndex((m) => m.startsWith(key));
}

function makeDate(year, month, day) {
  const d = new Date(year, month, day);
  // Loại bỏ ngày không hợp lệ như 31/02
  if (d.getFullYear() !== year || d.getMonth() !== month || d.getDate() !== day) return null;
  return d;
}

export function parseEventDate(value) {
  if (!value) return null;
  if (typeof value.toDate === 'function') return value.toDate();
  if (value instanceof Date) return isNaN(value.getTime()) ? null : value;
  if (typeof value.seconds === 'number') return new Date(value.seconds * 1000);

  const s = String(value).trim();
  let m;

  // DD/MM/YYYY hoặc DD-MM-YYYY
  if ((m = s.match(/^(\d{1,2})[/\-.](\d{1,2})[/\-.](\d{4})$/))) {
    return makeDate(+m[3], +m[2] - 1, +m[1]);
  }
  // YYYY-MM-DD
  if ((m = s.match(/^(\d{4})[/\-.](\d{1,2})[/\-.](\d{1,2})/))) {
    return makeDate(+m[1], +m[2] - 1, +m[3]);
  }
  // 14 December, 2021 / 14th Dec 2021
  if ((m = s.match(/^(\d{1,2})(?:st|nd|rd|th)?\s+([A-Za-z]+),?\s+(\d{4})/))) {
    const month = monthIndex(m[2]);
    if (month >= 0) return makeDate(+m[3], month, +m[1]);
  }
  // December 14, 2021
  if ((m = s.match(/^([A-Za-z]+)\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})/))) {
    const month = monthIndex(m[1]);
    if (month >= 0) return makeDate(+m[3], month, +m[2]);
  }

  const parsed = new Date(s);
  return isNaN(parsed.getTime()) ? null : parsed;
}

export function isSameDay(a, b) {
  return (
    !!a &&
    !!b &&
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export const dayKey = (d) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
