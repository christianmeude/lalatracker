export function peso(n: number): string {
  const [int, frac] = Math.abs(n).toFixed(2).split('.');
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${n < 0 ? '-' : ''}₱${grouped}.${frac}`;
}

function dayStamp(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function nowStamp(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${dayStamp(d)} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}

export function daysAgoPrefix(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return dayStamp(d);
}

export function todayPrefix(): string {
  return dayStamp(new Date());
}

export function isDay(s: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(s);
}

const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

/** '2025-08-31' → 'Aug 31, 2025'. Passes through anything unexpected. */
export function dayLabel(isoDay: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDay);
  if (!m) return isoDay;
  const month = MONTHS[Number(m[2]) - 1] ?? m[2];
  return `${month} ${Number(m[3])}, ${m[1]}`;
}

export type Granularity = 'day' | 'week' | 'month';

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

function toDay(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function parseDay(isoDay: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDay);
  if (!m) return null;
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}

/**
 * Bucket key for a YYYY-MM-DD day under the given granularity.
 * Week buckets start Monday (PH default); key is the Monday's day stamp.
 * Month buckets key as 'YYYY-MM'.
 */
export function bucketKey(isoDay: string, granularity: Granularity): string {
  if (granularity === 'day') return isoDay;
  if (granularity === 'month') return isoDay.slice(0, 7);
  const d = parseDay(isoDay);
  if (!d) return isoDay;
  const dow = (d.getDay() + 6) % 7; // Mon=0 … Sun=6
  d.setDate(d.getDate() - dow);
  return toDay(d);
}

/** Short carousel-cell label for a bucket key. */
export function bucketLabel(key: string, granularity: Granularity): string {
  if (granularity === 'month') {
    const m = /^(\d{4})-(\d{2})$/.exec(key);
    if (!m) return key;
    return `${MONTHS[Number(m[2]) - 1] ?? m[2]} ’${m[1].slice(2)}`;
  }
  const d = parseDay(key);
  if (!d) return key;
  if (granularity === 'week') return `Wk ${MONTHS[d.getMonth()]} ${d.getDate()}`;
  return `${MONTHS[d.getMonth()]} ${d.getDate()}`;
}
