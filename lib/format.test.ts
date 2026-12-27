import { test } from "node:test";
import assert from "node:assert/strict";
import { durationPhrase, jalaliDate, timeOfDay, toman } from "./format.ts";

const AT = new Date(2026, 11, 17, 14, 30).getTime();
const MIN = 60_000;

test("toman renders per language", () => {
  assert.equal(toman(500_000, "fa"), "۵۰۰٬۰۰۰ تومان");
  assert.equal(toman(500_000, "en"), "500,000 toman");
  assert.equal(toman(0, "fa"), "۰ تومان");
});

test("toman rounds to whole toman", () => {
  assert.equal(toman(8333.333, "en"), "8,333 toman");
});

test("jalaliDate renders the Persian calendar", () => {
  assert.equal(jalaliDate(AT, "fa"), "۲۶ آذر ۱۴۰۵");
});

test("jalaliDate falls back to Gregorian in English", () => {
  assert.equal(jalaliDate(AT, "en"), "Dec 17, 2026");
});

test("timeOfDay is 24-hour", () => {
  assert.equal(timeOfDay(AT, "fa"), "۱۴:۳۰");
  assert.equal(timeOfDay(AT, "en"), "14:30");
});

test("durationPhrase drops empty units", () => {
  assert.equal(durationPhrase(129 * MIN, "fa"), "۲ ساعت و ۹ دقیقه");
  assert.equal(durationPhrase(129 * MIN, "en"), "2h 9m");
  assert.equal(durationPhrase(120 * MIN, "fa"), "۲ ساعت");
  assert.equal(durationPhrase(9 * MIN, "fa"), "۹ دقیقه");
  assert.equal(durationPhrase(0, "fa"), "۰ دقیقه");
  assert.equal(durationPhrase(0, "en"), "0m");
});
