import type { ISODate } from './types';

const pad = (n: number) => String(n).padStart(2, '0');

/** Format a Date as local `YYYY-MM-DD` (never UTC, to avoid off-by-one days). */
export function toISODate(d: Date): ISODate {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** Strict `YYYY-MM-DD` check, rejecting impossible dates such as 2026-02-31. */
export function isISODate(value: unknown): value is ISODate {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number) as [number, number, number];
  const dt = new Date(y, m - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
}

export function parseISODate(value: ISODate): Date {
  const [y, m, d] = value.split('-').map(Number) as [number, number, number];
  return new Date(y, m - 1, d);
}

export function addDays(date: ISODate, days: number): ISODate {
  const d = parseISODate(date);
  d.setDate(d.getDate() + days);
  return toISODate(d);
}

export function addMonths(year: number, month: number, delta: number): { year: number; month: number } {
  const total = year * 12 + month + delta;
  return { year: Math.floor(total / 12), month: ((total % 12) + 12) % 12 };
}

export interface CalendarCell {
  date: ISODate;
  inMonth: boolean;
  isToday: boolean;
}

/**
 * Build the grid of weeks for a month. Weeks start on Monday (ES/EU default)
 * unless `weekStartsOn` is 0 (Sunday). `month` is 0-based like `Date`.
 */
export function buildMonthGrid(year: number, month: number, today: ISODate, weekStartsOn: 0 | 1 = 1): CalendarCell[][] {
  const first = new Date(year, month, 1);
  const offset = (first.getDay() - weekStartsOn + 7) % 7;
  const start = new Date(year, month, 1 - offset);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const weekCount = Math.ceil((offset + daysInMonth) / 7);
  const weeks: CalendarCell[][] = [];
  for (let w = 0; w < weekCount; w++) {
    const row: CalendarCell[] = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + w * 7 + i);
      const iso = toISODate(d);
      row.push({ date: iso, inMonth: d.getMonth() === month, isToday: iso === today });
    }
    weeks.push(row);
  }
  return weeks;
}
