import { test } from "node:test";
import assert from "node:assert/strict";
import {
  EW_BANK_HOLIDAYS,
  addCalendarDays,
  addMonths,
  addWorkingDays,
  isBankHoliday,
  isWorkingDay,
  nextWorkingDay,
  workingDaysBetween,
} from "../lib/calendar.ts";

test("England & Wales bank holidays are valid weekdays in the 2026-2030 window", () => {
  const entries = Object.entries(EW_BANK_HOLIDAYS);
  assert.ok(entries.length > 0);
  for (const [date, name] of entries) {
    assert.match(date, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(name.trim().length > 0, `${date} should have a name`);
    const day = new Date(date + "T00:00:00Z").getUTCDay();
    assert.ok(day >= 1 && day <= 5, `${date} must be a weekday`);
    const year = Number(date.slice(0, 4));
    assert.ok(year >= 2026 && year <= 2030, `${date} is outside 2026-2030`);
  }
  assert.equal(EW_BANK_HOLIDAYS["2026-12-25"], "Christmas Day");
  assert.equal(EW_BANK_HOLIDAYS["2026-12-28"], "Boxing Day");
  assert.equal(EW_BANK_HOLIDAYS["2027-01-01"], "New Year’s Day");
});

test("known bank holidays and working days", () => {
  assert.equal(isBankHoliday("2027-01-01"), true);
  assert.equal(isBankHoliday("2026-12-25"), true);
  assert.equal(isBankHoliday("2026-12-28"), true);
  assert.equal(isBankHoliday("2026-12-29"), false);
  assert.equal(isBankHoliday("2026-02-30"), false);
  assert.equal(isWorkingDay("2026-12-25"), false);
  assert.equal(isWorkingDay("2026-12-26"), false);
  assert.equal(isWorkingDay("2026-12-28"), false);
  assert.equal(isWorkingDay("2026-12-29"), true);
  assert.equal(isWorkingDay("2027-01-01"), false);
  assert.equal(isWorkingDay("2027-01-04"), true);
  assert.equal(isWorkingDay("2026-12-31"), true);
  assert.equal(isWorkingDay("not-a-date"), false);
});

test("addWorkingDays skips weekends and bank holidays", () => {
  assert.equal(addWorkingDays("2026-12-24", 1), "2026-12-29");
  assert.equal(addWorkingDays("2026-12-24", 2), "2026-12-30");
  assert.equal(addWorkingDays("2026-12-24", 3), "2026-12-31");
  assert.equal(addWorkingDays("2026-12-31", 1), "2027-01-04");
  assert.equal(addWorkingDays("2027-01-01", 1), "2027-01-04");
  assert.equal(addWorkingDays("2027-01-04", -1), "2026-12-31");
  assert.equal(addWorkingDays("2026-12-29", 0), "2026-12-29");
  assert.equal(addWorkingDays("2027-01-01", 0), "2027-01-01");
  assert.equal(addWorkingDays("2026-12-24", -2), "2026-12-22");
  assert.equal(addWorkingDays("2026-02-30", 1), "");
  assert.equal(addWorkingDays("2026-12-24", Number.NaN), "");
});

test("addCalendarDays moves across months, years and leap days", () => {
  assert.equal(addCalendarDays("2026-12-31", 1), "2027-01-01");
  assert.equal(addCalendarDays("2027-01-01", -1), "2026-12-31");
  assert.equal(addCalendarDays("2028-02-28", 1), "2028-02-29");
  assert.equal(addCalendarDays("2028-02-29", 1), "2028-03-01");
  assert.equal(addCalendarDays("2026-02-28", 1), "2026-03-01");
  assert.equal(addCalendarDays("2026-01-01", 0), "2026-01-01");
  assert.equal(addCalendarDays("2026-13-01", 1), "");
});

test("addMonths clamps to month end", () => {
  assert.equal(addMonths("2026-01-31", 1), "2026-02-28");
  assert.equal(addMonths("2028-01-31", 1), "2028-02-29");
  assert.equal(addMonths("2026-03-31", 1), "2026-04-30");
  assert.equal(addMonths("2026-08-31", 6), "2027-02-28");
  assert.equal(addMonths("2026-12-15", 1), "2027-01-15");
  assert.equal(addMonths("2026-01-31", -1), "2025-12-31");
  assert.equal(addMonths("2026-01-31", 13), "2027-02-28");
  assert.equal(addMonths("2026-01-15", 0), "2026-01-15");
  assert.equal(addMonths("2026-01-15", Number.POSITIVE_INFINITY), "");
});

test("nextWorkingDay returns the first working day on or after the date", () => {
  assert.equal(nextWorkingDay("2026-12-24"), "2026-12-24");
  assert.equal(nextWorkingDay("2026-12-25"), "2026-12-29");
  assert.equal(nextWorkingDay("2026-12-26"), "2026-12-29");
  assert.equal(nextWorkingDay("2026-12-28"), "2026-12-29");
  assert.equal(nextWorkingDay("2027-01-01"), "2027-01-04");
  assert.equal(nextWorkingDay("2026-02-30"), "");
});

test("workingDaysBetween counts half-open working days and is signed", () => {
  assert.equal(workingDaysBetween("2026-12-24", "2026-12-30"), 2);
  assert.equal(workingDaysBetween("2026-12-30", "2026-12-24"), -2);
  assert.equal(workingDaysBetween("2026-12-24", "2026-12-24"), 0);
  assert.equal(workingDaysBetween("2027-01-01", "2027-01-05"), 1);
  assert.equal(workingDaysBetween("2026-12-25", "2026-12-29"), 0);
  assert.equal(workingDaysBetween("2026-12-29", "2027-01-04"), 3);
  assert.equal(workingDaysBetween("bad", "2026-12-29"), 0);
});
