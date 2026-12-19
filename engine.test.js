import test from "node:test";
import assert from "node:assert/strict";
import { evaluate } from "./engine.js";
const a = {
  status: "Active",
  limit: 5000,
  budget: 10000,
  spent: 1000,
  merchants: ["Groceries"],
  blocked: ["Gift cards"],
};
const p = { max: 20000, review: 6000 };
test("allows permitted payment", () =>
  assert.equal(
    evaluate(a, { amount: 2000, merchant: "Groceries" }, p).decision,
    "Allow",
  ));
test("holds new merchant", () =>
  assert.equal(
    evaluate(a, { amount: 2000, merchant: "New merchant" }, p).decision,
    "Hold",
  ));
test("rejects limits and frozen agents", () => {
  assert.equal(
    evaluate(a, { amount: 6000, merchant: "Groceries" }, p).decision,
    "Reject",
  );
  assert.equal(
    evaluate(
      { ...a, status: "Frozen" },
      { amount: 100, merchant: "Groceries" },
      p,
    ).decision,
    "Reject",
  );
});
test("rejects prohibited merchants", () =>
  assert.equal(
    evaluate(a, { amount: 100, merchant: "Gift cards" }, p).decision,
    "Reject",
  ));
import { seed, submit, review, holds } from "./engine.js";
test("replay cannot debit twice", () => {
  const d = seed(),
    r = {
      amount: 100,
      merchant: "Groceries",
      agentId: "AG-001",
      requestId: "repeat",
    };
  const next = submit(submit(d, r), r);
  assert.equal(next.balance, d.balance - 100);
  assert.equal(next.transactions[0].status, "Reject");
});
test("approval rechecks every hard rule and can settle only once", () => {
  for (const patch of [
    { status: "Frozen" },
    { blocked: ["new merchant"] },
    { limit: 1 },
    { budget: 1 },
    { pay: false },
    { balance: 1 },
    { max: 1 },
  ]) {
    const d = seed(),
      t = holds(d)[0];
    if (patch.balance) d.balance = patch.balance;
    else if (patch.max) d.policy.max = patch.max;
    else Object.assign(d.agents[0], patch);
    const next = review(d, t.id, "trust");
    assert.equal(next.transactions[0].status, "Reject");
    assert.equal(next.balance, d.balance);
    assert.equal(next.agents[0].permissions, undefined);
  }
  const d = seed(),
    t = holds(d)[0],
    approved = review(d, t.id, "once");
  assert.equal(review(approved, t.id, "once").balance, d.balance - t.amount);
  assert.equal(
    submit(approved, { ...t, requestId: "fresh" }).transactions[0].status,
    "Hold",
  );
});
test("temporary consent expires and cannot bypass policy", () => {
  const d = seed(),
    t = holds(d)[0],
    next = review(d, t.id, "trust"),
    a = next.agents[0];
  assert.equal(evaluate(a, t, p).decision, "Allow");
  assert.equal(
    evaluate(a, t, p, Infinity, Date.now() + 31 * 86400000).decision,
    "Hold",
  );
  assert.equal(evaluate(a, t, { ...p, review: 1 }).decision, "Hold");
  assert.equal(
    evaluate({ ...a, blocked: [t.merchant] }, t, p).decision,
    "Reject",
  );
});
test("reject and freeze blocks subsequent payments", () => {
  const d = seed(),
    next = review(d, holds(d)[0].id, "freeze");
  assert.equal(next.balance, d.balance);
  assert.equal(next.agents[0].status, "Frozen");
  assert.equal(
    submit(next, { agentId: "AG-001", merchant: "Groceries", amount: 10 })
      .transactions[0].status,
    "Reject",
  );
});
