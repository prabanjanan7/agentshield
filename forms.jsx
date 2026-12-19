import { StepRail } from "./Experience";
import React, { useState } from "react";
import { Play, ShieldCheck } from "lucide-react";
import { Card, Relay } from "./ui";
import { money, id, submit } from "./engine";
export function Amount({ label, value, onChange }) {
  return (
    <label>
      {label} (₹)
      <input
        required
        type="number"
        min="1"
        max="9007199254740991"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}
export function Picker({ d, value, onChange }) {
  return (
    <label>
      Agent
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {d.agents.map((a) => (
          <option key={a.id} value={a.id}>
            {a.name} · {a.status}
          </option>
        ))}
      </select>
    </label>
  );
}
export function Editor({ agent, onSave }) {
  const register = !agent,
    [step, setStep] = useState(0);
  const [form, set] = useState(() => ({
    name: agent?.name || "",
    pay: agent?.pay !== false,
    limit: agent?.limit || 5000,
    budget: agent?.budget || 15000,
    merchants: agent?.merchants.join(", ") ?? "Groceries",
    blocked: agent?.blocked.join(", ") ?? "Gift cards",
  }));
  const update = (k) => (v) => set({ ...form, [k]: v });
  const field = (label, k, required = true) => (
    <label>
      {label}
      <input
        required={required}
        pattern={required ? ".*\\S.*" : undefined}
        maxLength={k === "name" ? 60 : 300}
        value={form[k]}
        onChange={(e) => update(k)(e.target.value)}
      />
    </label>
  );
  const steps = [
    "Agent identity",
    "Capabilities",
    "Spending limits",
    "Merchant permissions",
    "Simulated verification",
    "Activation",
  ];
  const show = (i) => step === i || (!register && i >= 1 && i <= 3);
  const list = (v) => [
    ...new Set(
      v
        .split(",")
        .map((m) => m.trim())
        .filter(Boolean),
    ),
  ];
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (show(3) && !list(form.merchants).length) return;
        if (register && step < 5) return setStep(step + 1);
        onSave({
          ...agent,
          ...form,
          name: form.name.trim(),
          limit: +form.limit,
          budget: +form.budget,
          merchants: list(form.merchants),
          blocked: list(form.blocked),
          permissions: {},
          ...(register
            ? {
                id: "AG-" + id().slice(0, 6).toUpperCase(),
                status: "Active",
                spent: 0,
              }
            : {}),
        });
      }}
    >
      {register && (
        <>
          <StepRail step={step} steps={steps} />
          <h3>
            {step + 1} / 6 · {steps[step]}
          </h3>
        </>
      )}
      {show(0) && field("Agent name", "name")}
      {show(1) && (
        <>
          <p>View account activity</p>
          <label className="toggle">
            <input
              type="checkbox"
              checked={form.pay}
              onChange={(e) => update("pay")(e.target.checked)}
            />{" "}
            Submit payments
          </label>
        </>
      )}
      {show(2) && (
        <>
          <Amount
            label="Per transaction"
            value={form.limit}
            onChange={update("limit")}
          />
          <Amount
            label="Daily budget"
            value={form.budget}
            onChange={update("budget")}
          />
        </>
      )}
      {show(3) && (
        <>
          {field("Approved merchants (comma separated)", "merchants")}
          {!list(form.merchants).length && (
            <small>Enter at least one merchant.</small>
          )}
          {field("Blocked merchants", "blocked", false)}
          <small>
            Blocked merchants always take priority. Saving clears temporary
            permissions.
          </small>
        </>
      )}
      {show(4) && (
        <p>
          <ShieldCheck /> Demo identity verified for {form.name}. No bank
          connection required.
        </p>
      )}
      {show(5) && (
        <p>
          {form.name} · {form.pay ? "Payments enabled" : "Read only"}
          <br />
          {money(form.limit)} per transaction · {money(form.budget)} daily
          <br />
          {form.merchants}
        </p>
      )}
      <div className="actions">
        {step > 0 && (
          <button
            type="button"
            className="secondary"
            onClick={() => setStep(step - 1)}
          >
            Back
          </button>
        )}
        <button type="submit" key={step}>
          {register
            ? step === 5
              ? "Activate agent"
              : "Continue"
            : "Save mandate"}
        </button>
      </div>
    </form>
  );
}
export function Simulator({ d, commit }) {
  const [agent, set] = useState(d.agents[0].id),
    a = d.agents.find((x) => x.id === agent);
  const [amount, amt] = useState(2000),
    [merchant, shop] = useState(a.merchants[0] || "Groceries"),
    [scenario, choose] = useState(""),
    [result, setResult] = useState(null);
  const presets = ["Normal", "New merchant", "Limit violation", "Frozen agent"];
  function preset(s, x = a) {
    set(x.id);
    choose(s);
    setResult(null);
    amt(
      s === presets[2]
        ? x.limit + 1
        : Math.max(
            1,
            Math.min(
              2000,
              x.limit,
              x.budget - x.spent,
              d.policy.review - 1,
              d.policy.max,
              d.balance,
            ),
          ),
    );
    shop(s === presets[1] ? s : x.merchants[0] || "Groceries");
  }
  function run(replay) {
    const next = submit(
      d,
      replay
        ? result
        : {
            agentId: agent,
            amount: +amount,
            merchant,
            frozen: scenario === presets[3],
          },
    );
    const t = next.transactions[0];
    commit(next, t.status + " · " + t.merchant + " · " + money(t.amount));
    setResult(t);
  }
  return (
    <div className="grid2">
      <Card>
        <h2>Mock payment</h2>
        <div className="actions presets my-5">
          {presets.map((s) => (
            <button
              key={s}
              className={scenario === s ? "" : "secondary"}
              onClick={() => preset(s)}
            >
              {s}
            </button>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            run(false);
          }}
        >
          <Picker
            d={d}
            value={agent}
            onChange={(v) =>
              preset(
                "",
                d.agents.find((x) => x.id === v),
              )
            }
          />
          <Amount
            label="Amount"
            value={amount}
            onChange={(v) => {
              amt(v);
              setResult(null);
            }}
          />
          <label>
            Merchant
            <select
              value={merchant}
              onChange={(e) => {
                shop(e.target.value);
                setResult(null);
              }}
            >
              {[
                ...new Set([
                  ...a.merchants,
                  ...a.blocked,
                  "Groceries",
                  "Travel",
                  "Utilities",
                  "New merchant",
                  "Gift cards",
                ]),
              ].map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
          </label>
          <small>
            {scenario === presets[3]
              ? "Frozen for this request only"
              : money(a.limit) +
                " per payment · " +
                money(Math.max(0, a.budget - a.spent)) +
                " remaining today"}
          </small>
          <button>
            <Play size={16} />
            Run security checks
          </button>
        </form>
      </Card>
      <Card>
        <h2>Agent relay</h2>
        <p>
          {result
            ? "Payment checks complete"
            : "Run a payment to see each check."}
        </p>
        <Relay t={result} />
        {result && (
          <button className="secondary mt-4" onClick={() => run(true)}>
            Simulate duplicate request
          </button>
        )}
      </Card>
    </div>
  );
}
