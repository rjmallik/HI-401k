import { describe, test } from "node:test";
import assert from "node:assert";
import { computeProjection } from "../frontend/src/projection.js";

// Expected values below are hardcoded (not recomputed with the same
// formula) so the test actually checks the math, not a copy of it.
const BASE = {
  age: 30,
  retirementAge: 65,
  annualReturn: 0.05,
  currentBalance: 15000,
  salary: 120000
};

describe("computeProjection", () => {
  test("compounds balance and contributions to retirement", () => {
    // 15000 * 1.05^35 + 12000 * ((1.05^35 - 1) / 0.05)
    const result = computeProjection({ ...BASE, contributionPercent: 10 });
    assert.ok(Math.abs(result - 1166583.92) < 0.01, `got ${result}`);
  });

  test("zero contribution still compounds the existing balance", () => {
    // 15000 * 1.05^35
    const result = computeProjection({ ...BASE, contributionPercent: 0 });
    assert.ok(Math.abs(result - 82740.23) < 0.01, `got ${result}`);
  });

  test("zero return is a plain sum over the years", () => {
    // 15000 + 12000 * 35
    const result = computeProjection({
      ...BASE,
      annualReturn: 0,
      contributionPercent: 10
    });
    assert.strictEqual(result, 435000);
  });

  test("at or past retirement age returns balance plus one year of contributions", () => {
    assert.strictEqual(
      computeProjection({ ...BASE, age: 65, contributionPercent: 10 }),
      27000
    );
    assert.strictEqual(
      computeProjection({ ...BASE, age: 70, contributionPercent: 10 }),
      27000
    );
  });

  test("missing inputs return null", () => {
    assert.strictEqual(
      computeProjection({ ...BASE, age: null, contributionPercent: 10 }),
      null
    );
    assert.strictEqual(
      computeProjection({ ...BASE, salary: null, contributionPercent: 10 }),
      null
    );
    assert.strictEqual(
      computeProjection({
        ...BASE,
        currentBalance: null,
        contributionPercent: 10
      }),
      null
    );
  });
});
