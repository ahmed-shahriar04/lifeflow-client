import assert from "node:assert/strict";
import { test } from "node:test";
import { amountInMinorUnits, formatFunding } from "../src/lib/funding.js";

test("checkout amounts use whole minor units and reject unsupported precision", () => {
  assert.equal(amountInMinorUnits("5.25"), 525);
  assert.equal(amountInMinorUnits("10"), 1000);
  assert.equal(amountInMinorUnits("1.1"), 110);
  for (const amount of ["1.001", "-5", "1e3", "1.", "", "1,50", 5]) {
    assert.equal(amountInMinorUnits(amount), null);
  }
  assert.match(formatFunding(525, "usd"), /^USD\s+5\.25$/);
});
