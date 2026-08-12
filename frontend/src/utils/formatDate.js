// Robust date formatting for Firestore timestamps / ISO strings / millis
// Output format: "DD MMM YYYY, hh:mm A"  e.g. "11 Apr 2026, 7:48 PM"

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/**
 * Safely convert many possible date shapes into a JS Date.
 * Supports: Firestore Timestamp (.toDate()), {seconds}, millis number, ISO string, Date.
 */
export const toDateSafe = (value) => {
  if (!value) return null;
  try {
    // Firestore Timestamp instance
    if (typeof value.toDate === 'function') return value.toDate();
    // Firestore-like plain object { seconds, nanoseconds }
    if (typeof value === 'object' && typeof value.seconds === 'number') {
      return new Date(value.seconds * 1000);
    }
    // Already a Date
    if (value instanceof Date) return isNaN(value.getTime()) ? null : value;
    // Numeric millis / seconds
    if (typeof value === 'number') {
      const ms = value < 1e12 ? value * 1000 : value;
      const d = new Date(ms);
      return isNaN(d.getTime()) ? null : d;
    }
    // ISO string or other parseable string
    if (typeof value === 'string') {
      const d = new Date(value);
      return isNaN(d.getTime()) ? null : d;
    }
  } catch (e) {
    return null;
  }
  return null;
};

/**
 * Format a transaction date. Accepts a single value or a transaction object
 * (will look at createdAt, then submittedAt, then timestamp, then processedAt).
 */
export const formatTxnDate = (input) => {
  let value = input;
  if (input && typeof input === 'object' && !(input instanceof Date) && typeof input.toDate !== 'function' && typeof input.seconds !== 'number') {
    value = input.createdAt || input.submittedAt || input.timestamp || input.processedAt || null;
  }
  const d = toDateSafe(value);
  if (!d) return '—';

  const day = String(d.getDate()).padStart(2, '0');
  const month = MONTHS[d.getMonth()];
  const year = d.getFullYear();

  let hours = d.getHours();
  const minutes = String(d.getMinutes()).padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  if (hours === 0) hours = 12;

  return `${day} ${month} ${year}, ${hours}:${minutes} ${ampm}`;
};

export default formatTxnDate;
