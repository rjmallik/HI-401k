import { describe, test, before, after } from "node:test";
import assert from "node:assert";
import { app } from "./index.js";

let server;
let base;

before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, resolve);
  });
  base = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
});

async function getContribution() {
  const res = await fetch(`${base}/api/contribution`);
  assert.strictEqual(res.status, 200);
  return res.json();
}

describe("GET /api/health", () => {
  test("returns { ok: true }", async () => {
    const res = await fetch(`${base}/api/health`);
    assert.strictEqual(res.status, 200);
    assert.deepStrictEqual(await res.json(), { ok: true });
  });
});

describe("GET /api/contribution", () => {
  test("returns mock state and assumptions", async () => {
    const data = await getContribution();
    assert.strictEqual(data.userId, "mock-user-123");
    assert.strictEqual(data.age, 30);
    assert.strictEqual(data.salary, 120000);
    assert.strictEqual(data.payPeriodsPerYear, 24);
    assert.strictEqual(data.ytdContribution, 8500);
    assert.strictEqual(data.currentBalance, 15000);
    assert.strictEqual(data.contributionType, "percent");
    assert.strictEqual(data.contributionValue, 10);
    assert.strictEqual(data.currentPercent, 10);
    assert.deepStrictEqual(data.assumptions, {
      retirementAge: 65,
      annualReturnPercent: 5
    });
  });
});

describe("POST /api/contribution validation", () => {
  test("bad contributionType -> 400", async () => {
    const res = await fetch(`${base}/api/contribution`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contributionType: "banana", contributionValue: 10 })
    });
    assert.strictEqual(res.status, 400);
  });

  test("negative value -> 400", async () => {
    const res = await fetch(`${base}/api/contribution`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contributionType: "percent", contributionValue: -1 })
    });
    assert.strictEqual(res.status, 400);
  });

  test("non-numeric value -> 400", async () => {
    const res = await fetch(`${base}/api/contribution`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contributionType: "percent", contributionValue: "abc" })
    });
    assert.strictEqual(res.status, 400);
  });

  test("percent > 50 -> 400", async () => {
    const res = await fetch(`${base}/api/contribution`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contributionType: "percent", contributionValue: 51 })
    });
    assert.strictEqual(res.status, 400);
  });

  test("dollar > 5000 -> 400", async () => {
    const res = await fetch(`${base}/api/contribution`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contributionType: "dollar", contributionValue: 5001 })
    });
    assert.strictEqual(res.status, 400);
  });
});

describe("POST /api/contribution persistence", () => {
  test("POST persists and GET reflects it", async () => {
    const res = await fetch(`${base}/api/contribution`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contributionType: "percent", contributionValue: 12 })
    });
    assert.strictEqual(res.status, 200);
    assert.strictEqual((await res.json()).ok, true);

    const data = await getContribution();
    assert.strictEqual(data.contributionType, "percent");
    assert.strictEqual(data.contributionValue, 12);
    assert.strictEqual(data.currentPercent, 12);
  });

  test("dollar contribution converts to a percent of salary", async () => {
    const res = await fetch(`${base}/api/contribution`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contributionType: "dollar", contributionValue: 500 })
    });
    assert.strictEqual(res.status, 200);

    const data = await getContribution();
    assert.strictEqual(data.contributionType, "dollar");
    assert.strictEqual(data.contributionValue, 500);
    // 500 * 24 pay periods = 12000 / 120000 salary = 10%
    assert.strictEqual(data.currentPercent, 10);
  });

  test("invalid optional snapshot fields are ignored, valid ones update", async () => {
    const before = await getContribution();
    const res = await fetch(`${base}/api/contribution`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contributionType: "percent",
        contributionValue: 10,
        age: -5, // invalid: ignored
        salary: "not-a-number", // invalid: ignored
        ytdContribution: -100, // invalid: ignored
        payPeriodsPerYear: 999, // invalid: ignored
        currentBalance: 20000 // valid: applied
      })
    });
    assert.strictEqual(res.status, 200);

    const after = await getContribution();
    assert.strictEqual(after.age, before.age);
    assert.strictEqual(after.salary, before.salary);
    assert.strictEqual(after.ytdContribution, before.ytdContribution);
    assert.strictEqual(after.payPeriodsPerYear, before.payPeriodsPerYear);
    assert.strictEqual(after.currentBalance, 20000);
  });

  test("valid optional snapshot fields update", async () => {
    const res = await fetch(`${base}/api/contribution`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contributionType: "percent",
        contributionValue: 10,
        age: 35,
        salary: 150000
      })
    });
    assert.strictEqual(res.status, 200);

    const data = await getContribution();
    assert.strictEqual(data.age, 35);
    assert.strictEqual(data.salary, 150000);
  });
});
