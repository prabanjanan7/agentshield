export const id = () => crypto.randomUUID();
export const day = (ms = Date.now()) => new Date(ms).toDateString();
export const stamp = (ms = Date.now()) =>
  new Date(ms).toLocaleString("en-IN", {
    dateStyle: "short",
    timeStyle: "short",
  });
export const money = (n) => "₹" + Number(n).toLocaleString("en-IN");
export const holds = (d) => d.transactions.filter((t) => t.status === "Hold");
const contains = (list, value) =>
  list.some((m) => m.toLowerCase() === value.trim().toLowerCase());
export function evaluate(a, r, p, balance = Infinity, now = Date.now()) {
  const novel = r.merchant === "New merchant";
  const trusted = a?.permissions?.[r.merchant] > now;
  const checks = [
    ["Agent identity", !!a && a.status === "Active"],
    [
      "Mandate validation",
      !!a &&
        a.pay !== false &&
        Number.isSafeInteger(r.amount) &&
        r.amount > 0 &&
        r.amount <= a.limit,
    ],
    [
      "Budget check",
      !!a && a.spent + r.amount <= a.budget && r.amount <= balance,
    ],
    [
      "Merchant verification",
      !!a &&
        !contains(a.blocked, r.merchant) &&
        (contains(a.merchants, r.merchant) || novel),
    ],
    ["Risk evaluation", r.amount <= p.max],
  ];
  const reasons = [
    a ? "Agent is frozen" : "Unknown agent",
    a?.pay === false ? "Payments disabled" : "Transaction limit exceeded",
    r.amount > balance ? "Insufficient balance" : "Daily budget exceeded",
    "Merchant outside mandate",
    "Bank maximum exceeded",
  ];
  const failed = checks.findIndex((c) => !c[1]);
  const decision =
    failed >= 0
      ? "Reject"
      : r.amount >= p.review || (novel && !trusted)
        ? "Hold"
        : "Allow";
  const reason =
    failed >= 0
      ? reasons[failed]
      : r.amount >= p.review
        ? "Bank review threshold reached"
        : novel && !trusted
          ? "New merchant needs approval"
          : trusted
            ? "Within 30-day permission"
            : "All security checks passed";
  return { checks, decision, reason };
}
export function today(d) {
  return !d.day
    ? { ...d, day: day() }
    : d.day === day()
      ? d
      : { ...d, day: day(), agents: d.agents.map((a) => ({ ...a, spent: 0 })) };
}
function record(d, t, review = false, action = "") {
  const debit = t.status === "Allow" ? t.amount : 0;
  return {
    ...d,
    balance: d.balance - debit,
    agents: d.agents.map((a) =>
      a.id !== t.agentId
        ? a
        : {
            ...a,
            spent: a.spent + debit,
            ...(action === "freeze" ? { status: "Frozen" } : {}),
            ...(action === "trust" && debit
              ? {
                  permissions: {
                    ...a.permissions,
                    [t.merchant]: Date.now() + 30 * 86400000,
                  },
                }
              : {}),
          },
    ),
    transactions: [
      t,
      ...(review
        ? d.transactions.filter((x) => x.id !== t.id)
        : d.transactions),
    ],
    incidents:
      t.status === "Reject"
        ? [{ id: t.id, status: "Open", reason: t.reason }, ...d.incidents]
        : d.incidents,
  };
}
export function submit(
  data,
  { amount, merchant, agentId, requestId = id(), frozen = false },
) {
  const d = today(data),
    a = d.agents.find((x) => x.id === agentId);
  const duplicate = d.transactions.some(
    (t) => (t.requestId || t.id) === requestId,
  );
  const result = duplicate
    ? {
        decision: "Reject",
        reason: "Duplicate request ID detected",
        checks: [["Agent identity", false]],
      }
    : evaluate(
        frozen && a ? { ...a, status: "Frozen" } : a,
        { amount, merchant },
        d.policy,
        d.balance,
      );
  return record(d, {
    amount,
    merchant,
    agentId,
    requestId,
    frozen,
    ...result,
    id: id(),
    status: result.decision,
    time: stamp(),
    at: Date.now(),
  });
}
export function review(data, txId, action) {
  const d = today(data),
    t = holds(d).find((x) => x.id === txId);
  if (!t || !["once", "trust", "reject", "freeze"].includes(action)) return d;
  const result = evaluate(
    d.agents.find((a) => a.id === t.agentId),
    t,
    d.policy,
    d.balance,
  );
  const accepted =
    ["once", "trust"].includes(action) && result.decision !== "Reject";
  const reason =
    result.decision === "Reject"
      ? result.reason
      : {
          once: "Approved once",
          trust: "Approved for 30 days",
          reject: "Customer rejected",
          freeze: "Rejected and agent frozen",
        }[action];
  return record(
    d,
    {
      ...t,
      checks: result.checks,
      status: accepted ? "Allow" : "Reject",
      reason,
      time: stamp(),
      at: Date.now(),
    },
    true,
    action,
  );
}
export function seed() {
  let d = {
    day: day(),
    agents: [
      {
        id: "AG-001",
        name: "Shopping Assistant",
        status: "Active",
        limit: 5000,
        budget: 15000,
        spent: 0,
        merchants: ["Groceries", "Travel"],
        blocked: ["Gift cards"],
      },
      {
        id: "AG-002",
        name: "Bill Payment Agent",
        status: "Active",
        limit: 8000,
        budget: 20000,
        spent: 0,
        merchants: ["Utilities"],
        blocked: ["Gift cards"],
      },
    ],
    transactions: [],
    audit: [],
    incidents: [],
    policy: { max: 20000, review: 6000 },
    balance: 90600,
  };
  for (let i = 6; i > 0; i--) {
    const date = new Date();
    date.setHours(12, 0, 0, 0);
    date.setDate(date.getDate() - i);
    for (let j = 0; j < [0, 6, 4, 8, 3, 5, 2][i]; j++) {
      const a = d.agents[j % 2],
        at = date.valueOf() - j * 60000;
      d.transactions.push({
        agentId: a.id,
        merchant: a.merchants[0],
        amount: 250 + i * 100 + j * 50,
        status: "Allow",
        decision: "Allow",
        reason: "All security checks passed",
        id: id(),
        at,
        time: stamp(at),
      });
    }
  }
  for (const [i, amount, merchant] of [
    [0, 900, "Travel"],
    [1, 3200, "Utilities"],
    [0, 7200, "Groceries"],
    [0, 1250, "New merchant"],
    [0, 1500, "Groceries"],
  ]) {
    d = submit(d, { amount, merchant, agentId: d.agents[i].id });
  }
  d.transactions.slice(0, 5).forEach((t, i) => {
    t.at = Math.max(
      new Date().setHours(0, 0, 0, 0),
      Date.now() - (2 + i * 9) * 60000,
    );
    t.time = stamp(t.at);
    d.audit.push({
      id: id(),
      time: t.time,
      role: "Consumer",
      action: t.status + " · " + t.merchant + " · " + money(t.amount),
    });
  });
  return d;
}
