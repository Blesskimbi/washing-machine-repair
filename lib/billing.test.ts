import { test } from "node:test";
import assert from "node:assert/strict";
import { clockParts, costOf, parseRate } from "./billing.ts";

test("costOf bills completed minutes only", () => {
  assert.equal(costOf(59_000, 500_000), 0);
  assert.equal(costOf(60_000, 500_000), 500_000 / 60);
  assert.equal(costOf(24 * 60_000 + 28_000, 500_000), 200_000);
});

test("costOf is zero for a zero rate or zero time", () => {
  assert.equal(costOf(0, 500_000), 0);
  assert.equal(costOf(3_600_000, 0), 0);
});

test("parseRate reads Persian and Latin digits and separators", () => {
  assert.equal(parseRate("۵۰۰,۰۰۰"), 500_000);
  assert.equal(parseRate("500000"), 500_000);
  assert.equal(parseRate("500,000"), 500_000);
  assert.equal(parseRate(""), 0);
  assert.equal(parseRate("abc"), 0);
});

test("clockParts pads and localises", () => {
  assert.equal(clockParts(0, "en").text, "00:00:00");
  assert.equal(clockParts(18_863_000, "en").text, "05:14:23");
  assert.equal(clockParts(18_863_000, "en").hasHours, true);
  assert.equal(clockParts(59_000, "en").hasHours, false);
  assert.equal(clockParts(18_863_000, "fa").text, "۰۵:۱۴:۲۳");
});
