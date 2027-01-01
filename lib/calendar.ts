// England & Wales bank holidays and working-day arithmetic.
//
// Source: https://www.gov.uk/bank-holidays.json (division: "england-and-wales").
// Fetched on 2027-01-01. The feed listed events from 2021 through 2029 only; no
// 2030 entries had been published on that date, so none are recorded here rather
// than being estimated. Re-fetch and extend the table when GOV.UK publishes 2030.
//
// All dates are ISO "YYYY-MM-DD" strings treated as UTC calendar days. Functions
// are pure; an invalid date or non-finite count returns "" (or 0 for counts).

export const EW_BANK_HOLIDAYS: Record<string, string> = {
  "2026-01-01": "New Year’s Day",
  "2026-04-03": "Good Friday",
  "2026-04-06": "Easter Monday",
  "2026-05-04": "Early May bank holiday",
  "2026-05-25": "Spring bank holiday",
  "2026-08-31": "Summer bank holiday",
  "2026-12-25": "Christmas Day",
  "2026-12-28": "Boxing Day",
  "2027-01-01": "New Year’s Day",
  "2027-03-26": "Good Friday",
  "2027-03-29": "Easter Monday",
  "2027-05-03": "Early May bank holiday",
  "2027-05-31": "Spring bank holiday",
  "2027-08-30": "Summer bank holiday",
  "2027-12-27": "Christmas Day",
  "2027-12-28": "Boxing Day",
  "2028-01-03": "New Year’s Day",
  "2028-04-14": "Good Friday",
  "2028-04-17": "Easter Monday",
  "2028-05-01": "Early May bank holiday",
  "2028-05-29": "Spring bank holiday",
  "2028-08-28": "Summer bank holiday",
  "2028-12-25": "Christmas Day",
  "2028-12-26": "Boxing Day",
  "2029-01-01": "New Year’s Day",
  "2029-03-30": "Good Friday",
  "2029-04-02": "Easter Monday",
  "2029-05-07": "Early May bank holiday",
  "2029-05-28": "Spring bank holiday",
  "2029-08-27": "Summer bank holiday",
  "2029-12-25": "Christmas Day",
  "2029-12-26": "Boxing Day",
};

const DAY_MS = 86_400_000;

function parseDay(date: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const year = Number(date.slice(0, 4));
  const month = Number(date.slice(5, 7));
  const day = Number(date.slice(8, 10));
  const time = Date.UTC(year, month - 1, day);
  const check = new Date(time);
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  )
    return null;
  return time;
}

function formatDay(time: number): string {
  return new Date(time).toISOString().slice(0, 10);
}

function pad(value: number, width: number): string {
  return String(value).padStart(width, "0");
}

function validCount(days: number): boolean {
  return Number.isFinite(days) && Math.abs(days) <= 1_000_000;
}

export function isBankHoliday(date: string): boolean {
  return Object.prototype.hasOwnProperty.call(EW_BANK_HOLIDAYS, date);
}

export function isWorkingDay(date: string): boolean {
  const time = parseDay(date);
  if (time === null) return false;
  const weekday = new Date(time).getUTCDay();
  return weekday !== 0 && weekday !== 6 && !isBankHoliday(date);
}

export function addCalendarDays(from: string, days: number): string {
  const time = parseDay(from);
  if (time === null || !validCount(days)) return "";
  return formatDay(time + Math.trunc(days) * DAY_MS);
}

export function addWorkingDays(from: string, days: number): string {
  const time = parseDay(from);
  if (time === null || !validCount(days)) return "";
  const count = Math.trunc(days);
  if (count === 0) return from;
  const step = count > 0 ? 1 : -1;
  let remaining = Math.abs(count);
  let cursor = time;
  while (remaining > 0) {
    cursor += step * DAY_MS;
    if (isWorkingDay(formatDay(cursor))) remaining -= 1;
  }
  return formatDay(cursor);
}

export function addMonths(from: string, months: number): string {
  const time = parseDay(from);
  if (time === null || !validCount(months)) return "";
  const date = new Date(time);
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth();
  const day = date.getUTCDate();
  const totalMonths = year * 12 + month + Math.trunc(months);
  const targetYear = Math.floor(totalMonths / 12);
  const targetMonth = ((totalMonths % 12) + 12) % 12;
  const lastDay = new Date(Date.UTC(targetYear, targetMonth + 1, 0)).getUTCDate();
  const clampedDay = Math.min(day, lastDay);
  return `${pad(targetYear, 4)}-${pad(targetMonth + 1, 2)}-${pad(clampedDay, 2)}`;
}

export function nextWorkingDay(date: string): string {
  const time = parseDay(date);
  if (time === null) return "";
  let cursor = time;
  while (!isWorkingDay(formatDay(cursor))) cursor += DAY_MS;
  return formatDay(cursor);
}

// Number of working days in the half-open interval [a, b) when b >= a; the
// negative of that count when b < a. Both endpoints are excluded at the end.
export function workingDaysBetween(a: string, b: string): number {
  const start = parseDay(a);
  const end = parseDay(b);
  if (start === null || end === null) return 0;
  if (start === end) return 0;
  const forward = end > start;
  const low = forward ? start : end;
  const high = forward ? end : start;
  let count = 0;
  for (let cursor = low; cursor < high; cursor += DAY_MS) {
    if (isWorkingDay(formatDay(cursor))) count += 1;
  }
  return forward ? count : -count;
}
