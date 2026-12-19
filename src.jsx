import { Banner, Limits, Summary } from "./Experience";
import { motion, useReducedMotion } from "framer-motion";

import React, { useState, useEffect, lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { MotionConfig } from "framer-motion";
import {
  ShieldCheck,
  LayoutDashboard,
  Bot,
  SlidersHorizontal,
  ArrowLeftRight,
  ClipboardCheck,
  Landmark,
  ScanSearch,
  Menu,
  RotateCcw,
  Plus,
  ShieldAlert,
  ChevronRight,
  Search,
  Settings,
  History,
  FlaskConical,
  Bell,
  ChartColumn,
  ScrollText,
  UserRound,
  ArrowRight,
} from "lucide-react";
import { seed, today, holds, money, id, stamp, review } from "./engine";
import { Stats, Card, Agent, Feed, Badge, Dialog, Relay } from "./ui";
import { Picker, Editor, Amount, Simulator } from "./forms";
import "@fontsource-variable/inter/index.css";
import "./style.css";
import "./experience.css";
const Analytics = lazy(() => import("./Analytics"));
const nav = {
  Consumer: [
    ["Dashboard", LayoutDashboard],
    ["My AI Agents", Bot],
    ["Mandates", SlidersHorizontal],
    ["Approvals", ClipboardCheck],
    ["Transactions", ArrowLeftRight],
    ["Notifications", Bell],
  ],
  "Bank Admin": [
    ["Bank Overview", Landmark],
    ["Agent Registry", Bot],
    ["Security Policies", Settings],
    ["Decision History", History],
    ["Audit Logs", ScrollText],
    ["Analytics", ChartColumn],
  ],
  Operator: [
    ["Incident Queue", ShieldAlert],
    ["Investigation Panel", ScanSearch],
    ["Incident Resolution", ClipboardCheck],
    ["Case History", History],
  ],
};
const key = "agentshield-v1";
function App() {
  const reduce = useReducedMotion();
  const [d, save] = useState(() => {
    try {
      return today(JSON.parse(localStorage.getItem(key)) || seed());
    } catch {
      return seed();
    }
  });
  const [role, switchTo] = useState("Consumer"),
    [page, setPage] = useState("Dashboard"),
    [modal, show] = useState(null),
    [selected, select] = useState(d.agents[0].id),
    [query, search] = useState(""),
    [filter, setFilter] = useState("All"),
    [menu, toggle] = useState(false),
    [notice, say] = useState(""),
    [version, reset] = useState(0);
  useEffect(() => {
    try {
      const value = JSON.stringify(d);
      if (localStorage.getItem(key) !== value) localStorage.setItem(key, value);
    } catch {
      say("Storage unavailable · changes are temporary");
    }
  }, [d]);
  useEffect(() => {
    function sync(event) {
      if (
        event.key !== key ||
        !event.newValue ||
        event.newValue !== localStorage.getItem(key)
      )
        return;
      const next = today(JSON.parse(event.newValue));
      save(next);
      select((current) =>
        next.agents.some((a) => a.id === current) ? current : next.agents[0].id,
      );
      show(null);
      reset((v) => v + 1);
      say(next.audit[0]?.action || "Demo updated in another tab");
    }
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  useEffect(() => {
    const timer = setInterval(() => save(today), 30000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    const timer = setTimeout(() => say(""), 3000);
    return () => clearTimeout(timer);
  }, [notice]);
  const consumer = role === "Consumer",
    dashboard = page === nav[role][0][0] && role !== "Operator",
    registry = consumer ? "My AI Agents" : "Agent Registry",
    history = consumer ? "Transactions" : "Decision History";
  const agent = (x) => d.agents.find((a) => a.id === x),
    close = () => show(null);
  function go(p) {
    say("");
    setPage(p);
    search("");
    setFilter("All");
    toggle(false);
    close();
    window.scrollTo(0, 0);
  }
  function commit(next, action) {
    save({
      ...next,
      audit: [{ id: id(), time: stamp(), role, action }, ...next.audit],
    });
    close();
    say(action);
  }
  function confirm(title, description, run) {
    show({
      title,
      body: (
        <>
          <p>{description}</p>
          <div className="actions mt-5">
            <button className="secondary" onClick={close}>
              Cancel
            </button>
            <button onClick={run}>Confirm</button>
          </div>
        </>
      ),
    });
  }
  function update(a, action) {
    commit(
      { ...d, agents: d.agents.map((x) => (x.id === a.id ? a : x)) },
      action + " · " + a.name,
    );
  }
  function register() {
    show({
      title: "Register agent",
      body: (
        <Editor
          onSave={(a) => {
            select(a.id);
            commit({ ...d, agents: [...d.agents, a] }, "Registered " + a.name);
          }}
        />
      ),
    });
  }
  function details(a) {
    const status = a.status === "Active" ? "Frozen" : "Active";
    show({
      title: "Agent details",
      body: (
        <>
          <h3>
            {a.name} <Badge s={a.status} />
          </h3>
          <p>
            {a.id} · {a.pay === false ? "Read only" : "Payments enabled"}
          </p>
          <p>
            {money(a.limit)} per payment · {money(a.budget)} daily
          </p>
          <p>Approved · {a.merchants.join(", ")}</p>
          <p>Blocked · {a.blocked.join(", ") || "None"}</p>
          {Object.entries(a.permissions || {}).map(
            ([merchant, until]) =>
              until > Date.now() && (
                <p key={merchant}>
                  {merchant} trusted until {stamp(until)}
                </p>
              ),
          )}
          {consumer && (
            <div className="actions my-4">
              <button
                onClick={() => {
                  select(a.id);
                  go("Mandates");
                }}
              >
                Edit mandate
              </button>
              <button
                className="secondary"
                onClick={() =>
                  confirm("Change agent status?", a.name + " → " + status, () =>
                    update({ ...a, status }, status),
                  )
                }
              >
                {status === "Frozen" ? "Freeze" : "Resume"}
              </button>
            </div>
          )}
          <Feed
            d={d}
            ts={d.transactions.filter((t) => t.agentId === a.id)}
            open={inspect}
          />
        </>
      ),
    });
  }
  function inspect(t) {
    show({
      title: agent(t.agentId).name,
      body: (
        <>
          <p>{t.time}</p>
          <Relay t={t} />
          {consumer && t.status === "Hold" && (
            <button className="mt-4" onClick={() => go("Approvals")}>
              Review payment
            </button>
          )}
        </>
      ),
    });
  }
  const link = (p, label = "View all") => (
    <button className="link" onClick={() => go(p)}>
      {label}
      <ArrowRight size={15} />
    </button>
  );
  const heading = (title, action) => (
    <div className="row heading">
      <h2>{title}</h2>
      {action}
    </div>
  );
  const matches = (s, status) =>
    (filter === "All" || filter === status) &&
    s.toLowerCase().includes(query.trim().toLowerCase());
  const toolbar = (opts) => (
    <div className="actions mb-5 tools">
      <label className="search">
        <Search size={17} />
        <input
          aria-label="Search"
          placeholder="Search records"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
      </label>
      {opts.length > 0 && (
        <select
          aria-label="Filter"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          {["All", ...opts].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      )}
    </div>
  );
  const empty = (
    <Card>
      <p>No matching records.</p>
    </Card>
  );
  const cards = (list) =>
    list.length
      ? list.map((a, i) => (
          <Agent
            key={a.id}
            a={a}
            index={i}
            ts={d.transactions}
            open={() => details(a)}
          />
        ))
      : empty;
  const audit = () => {
    const list = d.audit.filter((a) => matches(a.time + a.role + a.action));
    return list.length ? (
      <Card className="timeline">
        {list.map((a) => (
          <div className="row log" key={a.id}>
            <div>
              <b>{a.action}</b>
              <small>{a.time}</small>
            </div>
            <span className="role-tag">{a.role}</span>
          </div>
        ))}
      </Card>
    ) : (
      empty
    );
  };
  function content() {
    if (dashboard)
      return (
        <>
          <Stats d={d} />
          <div className="grid2 overview">
            <div>
              {heading(
                "My AI agents".replace(
                  "My AI",
                  consumer ? "My AI" : "Registered",
                ),
                link(registry),
              )}
              <div className="stack">{cards(d.agents.slice(0, 3))}</div>
            </div>
            <div>
              {heading("Recent activity", link(history))}
              <Feed d={d} ts={d.transactions.slice(0, 5)} open={inspect} />
            </div>
          </div>
          {heading("Decision distribution")}
          <Card className="distribution">
            {["Allow", "Hold", "Reject"].map((s) => {
              const n = d.transactions.filter((t) => t.status === s).length;
              return (
                <div key={s}>
                  <div className="row">
                    <Badge s={s} />
                    <b>{n}</b>
                  </div>
                  <div className="track">
                    <div
                      className={s}
                      style={{
                        width:
                          (n / Math.max(1, d.transactions.length)) * 100 + "%",
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </Card>
        </>
      );
    if (page === "Simulator") return <Simulator d={d} commit={commit} />;
    if (page === registry)
      return (
        <>
          {toolbar(["Active", "Frozen"])}
          <div className="grid2">
            {cards(d.agents.filter((a) => matches(a.name + a.id, a.status)))}
          </div>
        </>
      );
    if (page === "Mandates")
      return (
        <div className="rule-layout">
          <Card className="editor">
            <h2>Payment permissions</h2>
            <Picker d={d} value={selected} onChange={select} />
            <Editor
              key={selected}
              agent={agent(selected)}
              onSave={(a) =>
                confirm(
                  "Save mandate?",
                  a.name +
                    " · " +
                    money(a.limit) +
                    " per payment · " +
                    money(a.budget) +
                    " daily",
                  () => update(a, "Mandate saved"),
                )
              }
            />
          </Card>
          <Limits a={agent(selected)} />
        </div>
      );
    if (page === "Approvals")
      return (
        <div className="stack">
          {!holds(d).length && <Card>No payments need review.</Card>}
          {holds(d).map((t, i) => (
            <Card key={t.id} index={i} className="gate">
              <div className="row">
                <h2>{t.merchant}</h2>
                <Badge s="Hold" />
              </div>
              <p>
                {agent(t.agentId).name} · {t.time}
              </p>
              <p>{t.reason}</p>
              <Summary
                items={[
                  ["Payment amount", money(t.amount)],
                  ["Per transaction", money(agent(t.agentId).limit)],
                  [
                    "Remaining today",
                    money(
                      Math.max(
                        0,
                        agent(t.agentId).budget - agent(t.agentId).spent,
                      ),
                    ),
                  ],
                ]}
              />
              <div className="actions mt-4">
                {Object.entries({
                  once: "Approve once",
                  trust: "Approve merchant for 30 days",
                  reject: "Reject transaction",
                  freeze: "Reject and freeze agent",
                }).map(([action, label]) => (
                  <button
                    key={action}
                    className={
                      action === "once"
                        ? ""
                        : action === "freeze"
                          ? "danger"
                          : "secondary"
                    }
                    onClick={() =>
                      confirm(
                        label + "?",
                        agent(t.agentId).name +
                          " · " +
                          t.merchant +
                          " · " +
                          money(t.amount) +
                          (action === "trust"
                            ? ". Future bank threshold reviews still apply."
                            : ""),
                        () => {
                          const next = review(d, t.id, action);
                          commit(
                            next,
                            next.transactions[0].reason +
                              " · " +
                              t.merchant +
                              " · " +
                              money(t.amount),
                          );
                        },
                      )
                    }
                  >
                    {label}
                  </button>
                ))}
              </div>
            </Card>
          ))}
        </div>
      );
    if (page === "Notifications") {
      const alerts = d.transactions.filter(
        (t) => t.status !== "Allow" && !d.dismissed?.includes(t.id),
      );
      return (
        <>
          {heading(
            "Payment alerts",
            alerts.length > 0 && (
              <button
                className="secondary"
                onClick={() =>
                  save({
                    ...d,
                    dismissed: [
                      ...(d.dismissed || []),
                      ...alerts.map((t) => t.id),
                    ],
                  })
                }
              >
                Mark all as read
              </button>
            ),
          )}
          {alerts.length ? (
            <Feed d={d} ts={alerts} open={inspect} />
          ) : (
            <Card>No unread alerts.</Card>
          )}
          {heading("Recent changes")}
          {audit()}
        </>
      );
    }
    if (page === history)
      return (
        <>
          {toolbar(["Allow", "Hold", "Reject"])}
          <Feed
            d={d}
            ts={d.transactions.filter((t) =>
              matches(agent(t.agentId).name + JSON.stringify(t), t.status),
            )}
            open={inspect}
          />
          {heading("Audit log")}
          {filter === "All" ? (
            audit()
          ) : (
            <p>Clear the decision filter to show all actions.</p>
          )}
        </>
      );
    if (page === "Audit Logs")
      return (
        <>
          {toolbar([])}
          {audit()}
        </>
      );
    if (page === "Analytics")
      return (
        <Suspense fallback="Loading chart…">
          <Analytics d={d} />
        </Suspense>
      );
    if (page === "Security Policies")
      return (
        <Policy
          policy={d.policy}
          save={(policy) =>
            confirm(
              "Update bank rules?",
              money(policy.max) +
                " maximum · review from " +
                money(policy.review),
              () => commit({ ...d, policy }, "Bank policy saved"),
            )
          }
        />
      );
    const cases = d.incidents.filter(
      (i) =>
        (page === "Incident Queue" ||
          i.status === (page === "Case History" ? "Resolved" : "Open")) &&
        matches(i.id + i.reason + (i.note || ""), i.status),
    );
    return (
      <>
        {toolbar(page === "Incident Queue" ? ["Open", "Resolved"] : [])}
        <div className="stack">
          {!cases.length && empty}
          {cases.map((i, index) => {
            const t = d.transactions.find((x) => x.id === i.id);
            return (
              <Card className="case" index={index} key={i.id}>
                <div className="row">
                  <h3>{i.reason}</h3>
                  <Badge s={i.status} />
                </div>
                <p>
                  #{i.id.slice(0, 8)} | {t.time}
                </p>
                <Summary
                  items={[
                    ["Agent", agent(t.agentId).name],
                    ["Merchant", t.merchant],
                    ["Amount", money(t.amount)],
                  ]}
                />
                {i.note && (
                  <p>
                    {i.note} · {i.resolved}
                  </p>
                )}
                <button
                  className="secondary mt-3"
                  onClick={() =>
                    show({
                      title: "Investigation panel",
                      body: (
                        <>
                          <p>
                            {agent(t.agentId).name} · {t.time}
                          </p>
                          <Relay t={t} />
                          {i.status === "Open" && (
                            <form
                              onSubmit={(e) => {
                                e.preventDefault();
                                const note =
                                  new FormData(e.target).get("note").trim() ||
                                  "Reviewed";
                                confirm("Resolve incident?", note, () =>
                                  commit(
                                    {
                                      ...d,
                                      incidents: d.incidents.map((x) =>
                                        x.id === i.id
                                          ? {
                                              ...x,
                                              status: "Resolved",
                                              resolved: stamp(),
                                              note,
                                            }
                                          : x,
                                      ),
                                    },
                                    "Resolved #" + i.id.slice(0, 8),
                                  ),
                                );
                              }}
                            >
                              <label>
                                Resolution note
                                <input name="note" maxLength={300} />
                              </label>
                              <button>Mark resolved</button>
                            </form>
                          )}
                        </>
                      ),
                    })
                  }
                >
                  {page === "Incident Resolution" ? "Resolve" : "Investigate"}
                </button>
              </Card>
            );
          })}
        </div>
      </>
    );
  }
  const navigation = ([p, Icon]) => (
    <button
      key={p}
      className={"nav " + (page === p ? "active" : "")}
      onClick={() => go(p)}
    >
      {p === page && (
        <motion.span
          layoutId={reduce ? undefined : "nav-active"}
          className="nav-pill"
          transition={{ duration: 0.23 }}
        />
      )}
      <Icon size={18} />
      {p}
      {p === "Approvals" && holds(d).length > 0 && <b>{holds(d).length}</b>}
    </button>
  );
  const actions = (
    <>
      {consumer && (dashboard || page === registry) && (
        <button onClick={register}>
          <Plus size={17} />
          Register agent
        </button>
      )}
      {page === "Simulator" && (
        <button
          className="secondary"
          onClick={() =>
            confirm(
              "Reset demo?",
              "Replace all changes across portals with sample data.",
              () => {
                save(seed());
                select("AG-001");
                reset(version + 1);
                close();
                say("Demo reset");
              },
            )
          }
        >
          <RotateCcw size={16} />
          Reset demo
        </button>
      )}
    </>
  );
  return (
    <MotionConfig reducedMotion="user">
      {menu && (
        <button
          className="scrim"
          aria-label="Close menu"
          onClick={() => toggle(false)}
        />
      )}
      <aside className={menu ? "open" : ""}>
        <div className="brand">
          <ShieldCheck size={35} />
          AgentShield<span>KYA</span>
        </div>
        <div className="caption">Workspace</div>
        <label className="roles">
          <UserRound size={18} />
          <select
            aria-label="Workspace"
            value={role}
            onChange={(e) => {
              switchTo(e.target.value);
              go(nav[e.target.value][0][0]);
            }}
          >
            {Object.keys(nav).map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
        </label>
        <div className="caption">Navigation</div>
        {nav[role].map(navigation)}
        <div className="caption">Tools</div>
        {navigation(["Simulator", FlaskConical])}
        <div className="foot">
          <ShieldCheck size={19} />
          Simulated environment
        </div>
      </aside>
      <main>
        <header>
          <button
            aria-label="Menu"
            className="hamb plain"
            onClick={() => toggle(true)}
          >
            <Menu />
          </button>
          <span className="crumb">
            {role}
            <ChevronRight size={15} />
            <b>{page}</b>
          </span>
          <span className="sim">
            <i />
            Demo mode
          </span>
          {consumer && (
            <button
              aria-label="Notifications"
              className="plain bell"
              onClick={() => go("Notifications")}
            >
              <Bell size={20} />
            </button>
          )}
          <span className="avatar">
            {consumer ? "PG" : role === "Operator" ? "OP" : "BA"}
          </span>
        </header>
        <div className="body" key={page + version}>
          <Banner
            page={page}
            featured={dashboard || page === "Simulator"}
            Icon={nav[role].find(([p]) => p === page)?.[1] || FlaskConical}
          >
            {actions}
          </Banner>
          {content()}
        </div>
      </main>
      {modal && (
        <Dialog key={modal.title} title={modal.title} close={close}>
          {modal.body}
        </Dialog>
      )}
      {notice && (
        <div className="toast" role="status">
          {notice}
        </div>
      )}
    </MotionConfig>
  );
}
function Policy({ policy, save }) {
  const [max, m] = useState(policy.max),
    [review, r] = useState(policy.review);
  return (
    <div className="rule-layout">
      <Card className="editor">
        <h2>Transaction thresholds</h2>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            save({ max: +max, review: +review });
          }}
        >
          <Amount label="Maximum transaction" value={max} onChange={m} />
          <Amount label="Hold for review from" value={review} onChange={r} />
          <button>Save policy</button>
        </form>
      </Card>
      <Limits policy={policy} />
    </div>
  );
}
createRoot(document.getElementById("root")).render(<App />);
