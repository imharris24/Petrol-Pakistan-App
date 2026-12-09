const PAKISTAN_UTC_OFFSET_MS = 5 * 60 * 60 * 1000;

const MONTHS_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
] as const;

const MONTHS_LONG = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
] as const;

type DateParts = {
  year: number;
  month: number;
  day: number;
};

/**
 * Parse a date-only ISO string (`YYYY-MM-DD`) or an ISO timestamp that starts
 * with one. The date is treated as a calendar date, not a UTC instant, so it is
 * immune to timezone shifts. Returns `null` for malformed/impossible dates.
 */
function parseIsoDateParts(dateString: string): DateParts | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateString.trim());
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);

  if (month < 0 || month > 11 || day < 1 || day > 31) return null;

  const check = new Date(Date.UTC(year, month, day));
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month ||
    check.getUTCDate() !== day
  ) {
    return null;
  }

  return { year, month, day };
}

function getPakistanDateParts(date: Date): DateParts {
  const shifted = new Date(date.getTime() + PAKISTAN_UTC_OFFSET_MS);
  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth(),
    day: shifted.getUTCDate(),
  };
}

function resolveDateParts(dateString: string): DateParts | null {
  const iso = parseIsoDateParts(dateString);
  if (iso) return iso;

  const parsed = new Date(dateString);
  if (!Number.isFinite(parsed.getTime())) return null;
  return getPakistanDateParts(parsed);
}

/**
 * Whether a value is a valid `YYYY-MM-DD` date (or ISO timestamp).
 * Used at the API boundary before any date reaches the UI.
 */
export function isValidDateString(value: unknown): value is string {
  return typeof value === 'string' && resolveDateParts(value) !== null;
}

export function formatDate(dateString: string): string {
  const parts = resolveDateParts(dateString);
  if (!parts) return '—';
  return `${parts.day} ${MONTHS_SHORT[parts.month]} ${parts.year}`;
}

export function formatDateShort(dateString: string): string {
  const parts = resolveDateParts(dateString);
  if (!parts) return '—';
  return `${parts.day} ${MONTHS_SHORT[parts.month]}`;
}

export function formatDateLong(dateString: string): string {
  const parts = resolveDateParts(dateString);
  if (!parts) return '—';
  return `${parts.day} ${MONTHS_LONG[parts.month]} ${parts.year}`;
}

export function getRelativeTime(dateString: string): string {
  const date = new Date(dateString);
  if (!Number.isFinite(date.getTime())) return '';

  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays}d ago`;
  return formatDate(dateString);
}

export function getTodayString(): string {
  const parts = getPakistanDateParts(new Date());
  return `${parts.day} ${MONTHS_LONG[parts.month]} ${parts.year}`;
}
