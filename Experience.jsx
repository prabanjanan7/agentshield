import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  Check,
  ShieldCheck,
  LockKeyhole,
  ScanLine,
  Clock3,
  Ban,
  ChevronRight,
  Activity,
} from "lucide-react";
import { money } from "./engine";

const descriptions = {
  Dashboard: "Monitor your AI agents, spending and security decisions.",
  "My AI Agents": "Inspect spending, permissions and activity for each agent.",
  Mandates: "Control where your agents can pay and how much they can spend.",
  Approvals: "Check the merchant, amount and remaining budget before deciding.",
  Transactions:
    "Trace each payment from identity checks to the final decision.",
  Notifications: "Review payment alerts and changes to your account.",
  "Bank Overview":
    "Track payment decisions and agent activity across the demo bank.",
  "Agent Registry": "Inspect identities, payment permissions and daily usage.",
  "Security Policies":
    "Set bank-wide limits for automatic holds and rejections.",
  "Decision History": "Inspect the checks behind each payment outcome.",
  "Audit Logs": "Trace changes across all three workspaces.",
  Analytics: "Explore approved spending over the last seven days.",
  "Incident Queue": "Track rejected requests from detection to resolution.",
  "Investigation Panel":
    "Inspect the checks that triggered each open incident.",
  "Incident Resolution": "Review open cases and record your findings.",
  "Case History": "Revisit closed cases and their resolution notes.",
  Simulator: "Test a payment against agent permissions and bank rules.",
};
function ShieldArt() {
  return (
    <svg className="shield-art" viewBox="0 0 420 200" aria-hidden="true">
      <defs>
        <linearGradient id="rim" x1="0" y1="0" x2=".6" y2="1">
          <stop stopColor="white" />
          <stop offset=".42" stopColor="#89c4ff" />
          <stop offset=".64" stopColor="#f5fcff" />
          <stop offset="1" stopColor="#5898fa" />
        </linearGradient>
        <linearGradient id="face" x1="0" y1="0" x2=".8" y2=".94">
          <stop stopColor="#92e1ff" />
          <stop offset=".44" stopColor="#418aff" />
          <stop offset="1" stopColor="#103bc1" />
        </linearGradient>
        <path
          id="plate"
          d="M0 -72 Q28 -54 60 -49 L60 -8 Q60 45 0 76 Q-60 45 -60 -8 L-60 -49 Q-28 -54 0 -72Z"
        />
      </defs>
      <g transform="translate(211 98)">
        {[90, 115, 146].map((r, i) => (
          <circle
            key={r}
            r={r}
            fill="none"
            stroke="white"
            strokeOpacity=".78"
            strokeDasharray={i === 1 ? "3 5" : "none"}
          />
        ))}
        <g className="orbit">
          {[
            [86, 26],
            [-98, 60],
            [-71, -55],
            [110, -33],
          ].map(([x, y]) => (
            <circle
              key={x}
              cx={x}
              cy={y}
              r="4"
              fill="#428eff"
              stroke="white"
              strokeWidth="2"
            />
          ))}
        </g>
        <g className="crest" transform="rotate(8)">
          <use
            href="#plate"
            transform="translate(5 6)"
            fill="#336fdf"
            stroke="#9bdcff"
            strokeWidth="3"
          />
          <use href="#plate" fill="url(#rim)" stroke="white" strokeWidth="2" />
          <use
            href="#plate"
            transform="scale(.89)"
            fill="url(#face)"
            stroke="#4385eb"
            strokeWidth="2"
          />
          <path
            d="M0 -63 Q24 -47 52 -43 V-6 Q52 38 0 66Z"
            fill="#1332b1"
            opacity=".19"
          />
          <path
            d="M-25 -3 L-7 15 L29 -22"
            stroke="white"
            strokeWidth="11"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </g>
      </g>
    </svg>
  );
}
export function Banner({ page, Icon, children, featured }) {
  return (
    <section className={"banner " + (featured ? "featured" : "")}>
      <div className="bloom" />
      <svg
        className="waves"
        viewBox="0 0 700 200"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {Array.from({ length: 39 }, (_, i) => (
          <path
            key={i}
            d={`M0 ${122 + i * 2} C260 ${295 - i * 5} 290 ${-60 + i * 4} 475 ${82 + i * 2} S670 ${170 - i * 6} 780 ${18 + i * 2}`}
            stroke="white"
            opacity=".56"
            fill="none"
          />
        ))}
      </svg>
      {featured ? (
        <ShieldArt />
      ) : (
        <span className="page-icon">
          <Icon size={25} />
        </span>
      )}
      <div className="copy">
        <h1>{page}</h1>
        <p>{descriptions[page]}</p>
      </div>
      <div className="actions">{children}</div>
    </section>
  );
}
export function StepRail({ step, steps }) {
  const reduce = useReducedMotion();
  return (
    <ol className="steps">
      {steps.map((s, i) => (
        <li
          key={s}
          aria-label={s}
          aria-current={step === i ? "step" : undefined}
          className={step >= i ? "done" : ""}
        >
          {step === i && (
            <motion.span
              className="cursor"
              layoutId={reduce ? undefined : "cursor"}
              transition={{ type: "spring", bounce: 0.15, duration: 0.38 }}
            />
          )}
          {step > i ? <Check size={15} /> : i + 1}
        </li>
      ))}
    </ol>
  );
}
export function Limits({ a, policy }) {
  const entries = a
    ? [
        [ShieldCheck, "Per payment", money(a.limit)],
        [Activity, "Remaining today", money(Math.max(0, a.budget - a.spent))],
        [LockKeyhole, "Blocked merchants", a.blocked.join(", ") || "None"],
      ]
    : [
        [Clock3, "Hold from", money(policy.review)],
        [Ban, "Reject above", money(policy.max)],
      ];
  return (
    <section className="limits">
      <div className="flex gap-3 items-center">
        <ScanLine />
        <h2>{a ? "Current mandate" : "Active rules"}</h2>
      </div>
      {entries.map(([Icon, k, v]) => (
        <div key={k}>
          <span>
            <Icon size={16} />
            {k}
          </span>
          <strong>{v}</strong>
        </div>
      ))}
      <p>
        {a
          ? "Saving updates future checks and clears temporary merchant approvals."
          : "The maximum takes priority. Customer approval cannot override a hard limit."}
      </p>
    </section>
  );
}
export function Summary({ items }) {
  return (
    <div className="summary">
      {items.map(([label, value]) => (
        <div key={label}>
          <small>{label}</small>
          <b>{value}</b>
        </div>
      ))}
    </div>
  );
}
