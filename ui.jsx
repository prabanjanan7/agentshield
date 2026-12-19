import React, { useEffect, useState, useRef } from "react";
import { motion, animate, useReducedMotion } from "framer-motion";
import {
  Wallet,
  Bot,
  ArrowLeftRight,
  Clock3,
  ShoppingBag,
  Zap,
  ChevronRight,
  Plane,
  Store,
  X,
  Check,
  ShieldCheck,
} from "lucide-react";
import { money, holds, day } from "./engine";
export function Card({ children, className = "", index = 0 }) {
  const reduce = useReducedMotion();
  return (
    <motion.article
      initial={reduce ? false : { opacity: 0, y: 8 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "60px" }}
      transition={{ duration: 0.25, delay: Math.min(index, 6) * 0.05 }}
      className={className}
      onPointerMove={(e) => {
        const el = e.currentTarget,
          r = el.getBoundingClientRect();
        el.style.setProperty("--x", e.clientX - r.left + "px");
        el.style.setProperty("--y", e.clientY - r.top + "px");
      }}
    >
      {children}
    </motion.article>
  );
}
export function Badge({ s }) {
  return (
    <span className={"badge " + s}>
      <i />
      {s}
    </span>
  );
}
function Count({ value, currency }) {
  const [n, set] = useState(0),
    reduce = useReducedMotion();
  useEffect(() => {
    if (reduce) {
      set(value);
      return;
    }
    const ctrl = animate(n, value, {
      duration: 0.55,
      onUpdate: (v) => set(Math.round(v)),
    });
    return () => ctrl.stop();
  }, [value, reduce]);
  return currency ? money(n) : n;
}
export function week(ts) {
  return Array.from({ length: 7 }, (_, i) => {
    let d = new Date();
    d.setDate(d.getDate() - 6 + i);
    const list = ts.filter((t) => t.at && day(t.at) === day(d));
    return {
      date: d.toLocaleDateString("en", { weekday: "short" }),
      count: list.length,
      total: list.reduce(
        (s, t) => s + (t.status === "Allow" ? t.amount : 0),
        0,
      ),
      holds: list.filter((t) => t.status === "Hold").length,
    };
  });
}
function Spark({ values, color }) {
  const key = React.useId(),
    min = Math.min(...values),
    range = Math.max(...values) - min || 1;
  const path = values
    .map((v, i) => [i * 17, 31 - ((v - min) / range) * 26])
    .reduce(
      (s, [x, y], i, arr) =>
        i
          ? s +
            " C" +
            (x - 9) +
            " " +
            arr[i - 1][1] +
            " " +
            (x - 8) +
            " " +
            y +
            " " +
            x +
            " " +
            y
          : "M0 " + y,
      "",
    );
  return (
    <svg
      width="104"
      height="40"
      viewBox="-1 0 104 40"
      aria-label="Last seven days"
    >
      <defs>
        <linearGradient id={key} x2="0" y2="1">
          <stop stopColor={color} stopOpacity=".23" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={path + " V40 H0Z"} fill={"url(#" + key + ")"} />
      <path d={path} stroke={color} strokeWidth="2.3" fill="none" />
    </svg>
  );
}
export function Stats({ d }) {
  const w = week(d.transactions);
  return (
    <div className="stats">
      {[
        [
          "Account balance",
          d.balance,
          Wallet,
          "blue",
          "Paid this week",
          w.map((x) => x.total),
          "#2563eb",
        ],
        [
          "Active agents",
          d.agents.filter((a) => a.status === "Active").length,
          Bot,
          "purple",
          d.agents.length + " registered",
          null,
        ],
        [
          "Transactions",
          d.transactions.length,
          ArrowLeftRight,
          "green",
          "Last 7 days",
          w.map((x) => x.count),
          "#0eae88",
        ],
        [
          "Pending approvals",
          holds(d).length,
          Clock3,
          "orange",
          holds(d).length ? "Needs review" : "All clear",
          null,
        ],
      ].map(([label, n, Icon, c, hint, values, color], i) => (
        <Card key={label} index={i} className="stat">
          <div className="flex items-center gap-3">
            <span className={"tile " + c}>
              <Icon size={20} />
            </span>
            {label}
          </div>
          <strong>
            <Count value={n} currency={!i} />
          </strong>
          <small>
            {!i
              ? money(w.reduce((s, x) => s + x.total, 0)) + " paid this week"
              : i === 2
                ? w.reduce((s, x) => s + x.count, 0) + " in 7 days"
                : hint}
          </small>
          {values ? (
            <Spark values={values} color={color} />
          ) : (
            <div
              className={"meter " + c}
              style={{
                "--portion":
                  (100 * n) /
                    Math.max(
                      1,
                      i === 1 ? d.agents.length : d.transactions.length,
                    ) +
                  "%",
              }}
              title={
                n + " of " + (i === 1 ? d.agents.length : d.transactions.length)
              }
            />
          )}
        </Card>
      ))}
    </div>
  );
}
export function Agent({ a, ts, open, index }) {
  const pct = Math.round((a.spent / a.budget) * 100),
    Icon = a.id === "AG-001" ? ShoppingBag : a.id === "AG-002" ? Zap : Bot;
  return (
    <Card className="agent" index={index}>
      <button className="plain full" onClick={open}>
        <span className={"tile large " + (Icon === Zap ? "purple" : "blue")}>
          <Icon />
        </span>
        <span className="grow">
          <b>{a.name}</b>
          <small>{a.id}</small>
        </span>
        <Badge s={a.status} />
        <ChevronRight size={17} />
      </button>
      <div className="row">
        <span>Daily budget</span>
        <span>
          <b>{money(a.spent)}</b> / {money(a.budget)} · {pct}%
        </span>
      </div>
      <div className="track">
        <motion.div
          animate={{ width: Math.min(pct, 100) + "%" }}
          initial={useReducedMotion() ? false : { width: 0 }}
          className={pct >= 80 ? "warn" : Icon === Zap ? "violet" : ""}
        />
      </div>
      <div className="row">
        <small>
          <ShieldCheck size={15} />{" "}
          {a.status === "Frozen"
            ? "Suspended"
            : pct >= 80
              ? "High utilisation"
              : "Low budget risk"}
        </small>
        <small>
          7d activity{" "}
          <Spark
            values={week(ts.filter((t) => t.agentId === a.id)).map(
              (x) => x.count,
            )}
            color={Icon === Zap ? "#855cea" : "#2563eb"}
          />
        </small>
      </div>
    </Card>
  );
}
export function Feed({ ts, d, open }) {
  const reduce = useReducedMotion();
  return (
    <Card className="feed">
      {!ts.length && <p>No activity yet.</p>}
      {ts.map((t, index) => {
        const Icon =
          { Travel: Plane, Groceries: ShoppingBag, Utilities: Zap }[
            t.merchant
          ] || Store;
        return (
          <motion.button
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{
              duration: 0.24,
              delay: reduce ? 0 : Math.min(index, 5) * 0.035,
            }}
            className="plain full event"
            key={t.id + t.status}
            onClick={() => open(t)}
          >
            <span
              className={
                "tile " +
                (Icon === Zap
                  ? "purple"
                  : Icon === ShoppingBag
                    ? "blue"
                    : Icon === Plane
                      ? "green"
                      : "orange")
              }
            >
              <Icon size={19} />
            </span>
            <span className="grow">
              <b>{t.merchant}</b>
              <small>
                {d.agents.find((a) => a.id === t.agentId)?.name} · {t.time}
              </small>
              <small>{t.reason}</small>
            </span>
            <span className="text-right">
              <b>{money(t.amount)}</b>
              <Badge s={t.status} />
            </span>
          </motion.button>
        );
      })}
    </Card>
  );
}
export function Relay({ t }) {
  return (
    <div key={t?.id} className="relay">
      {[
        "Agent identity",
        "Mandate validation",
        "Budget check",
        "Merchant verification",
        "Risk evaluation",
        "Final decision",
      ].map((label, i) => {
        const pass = t?.checks?.find(([name]) => name === label)?.[1],
          last = i === 5;
        return (
          <div
            className="row"
            key={label}
            style={{ animationDelay: i * 0.13 + "s" }}
          >
            <span className="flex items-center gap-3">
              <span className="tile">{i + 1}</span>
              {label}
            </span>
            {t &&
              (last ? (
                <Badge s={t.status} />
              ) : pass === undefined ? (
                "—"
              ) : pass ? (
                <Check color="teal" />
              ) : (
                <X color="crimson" />
              ))}
          </div>
        );
      })}
      {t && (
        <p aria-live="polite">
          {money(t.amount)} · {t.merchant} · {t.reason}
        </p>
      )}
    </div>
  );
}
export function Dialog({ title, close, children }) {
  const ref = useRef();
  useEffect(() => {
    ref.current.showModal();
    return () => ref.current?.close();
  }, []);
  return (
    <dialog ref={ref} onCancel={close}>
      <div className="row mb-5">
        <h2>{title}</h2>
        <button className="secondary" aria-label="Close" onClick={close}>
          <X size={17} />
        </button>
      </div>
      {children}
    </dialog>
  );
}
