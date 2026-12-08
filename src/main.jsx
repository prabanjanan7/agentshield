import React, { useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Activity, ArrowDownRight, ArrowRight, ArrowUpRight, BadgeCheck, Bell,
  Check, CheckCircle2, ChevronDown, CircleAlert, CircleHelp, Clock3, Code2,
  Command, CreditCard, Fingerprint, Gauge, Landmark, LayoutDashboard, LockKeyhole,
  Menu, MoreHorizontal, Network, Plus, Radar, RefreshCw, Shield, ShieldAlert,
  ShieldCheck, SlidersHorizontal, Sparkles, TerminalSquare, UserRound, Wallet,
  X, Zap
} from 'lucide-react';
import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis,
  Bar, BarChart
} from 'recharts';
import './styles.css';

const inr = (value) => new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', maximumFractionDigits: 0
}).format(Number(value) || 0);

const navigation = [
  { id: 'overview', label: 'Security overview', icon: LayoutDashboard },
  { id: 'simulator', label: 'Attack simulator', icon: Radar },
  { id: 'mandates', label: 'Agent mandates', icon: Fingerprint },
  { id: 'approvals', label: 'Approval centre', icon: CreditCard },
  { id: 'models', label: 'Model benchmarks', icon: Gauge }
];

const initialAgents = [
  { id: 'atlas', name: 'Atlas Shopper', type: 'Commerce', initials: 'AS', hue: 'citron', active: true, trust: 96, lastSeen: 'Just now' },
  { id: 'nova', name: 'Nova Concierge', type: 'Travel & expense', initials: 'NC', hue: 'amber', active: true, trust: 88, lastSeen: '4 min ago' },
  { id: 'kepler', name: 'Kepler Finance', type: 'Payments', initials: 'KF', hue: 'rust', active: false, trust: 42, lastSeen: 'Revoked · 2h ago' }
];

const initialMandates = {
  atlas: { active: true, perTxn: 5000, daily: 25000, spent: 8420, from: 7, to: 22, merchants: ['Amazon Fresh', 'Swiggy', 'Uber', 'BigBasket'] },
  nova: { active: true, perTxn: 12000, daily: 45000, spent: 12600, from: 6, to: 23, merchants: ['Air India', 'IRCTC', 'Uber', 'MakeMyTrip'] },
  kepler: { active: false, perTxn: 3000, daily: 9000, spent: 0, from: 8, to: 20, merchants: ['Amazon Fresh', 'Swiggy'] }
};

const initialTransactions = [
  { id: 'AS-2048', agentId: 'atlas', agent: 'Atlas Shopper', merchant: 'Amazon Fresh', amount: 1840, hour: 14, decision: 'APPROVED', risk: 8, trust: 92, latency: 84, time: '10:42:18', reason: 'Known merchant · within mandate', synthetic: true },
  { id: 'NC-2047', agentId: 'nova', agent: 'Nova Concierge', merchant: 'Air India', amount: 9200, hour: 10, decision: 'HOLD', risk: 62, trust: 38, latency: 108, time: '10:39:51', reason: 'Elevated spend · step-up required', rules: [
    { name: 'Agent identity', detail: 'Nova Concierge · registered', state: 'pass' },
    { name: 'Merchant scope', detail: 'Air India', state: 'pass' },
    { name: 'Per-transaction cap', detail: '₹9,200 of ₹12,000', state: 'pass' },
    { name: 'Daily budget', detail: '₹32,400 remaining', state: 'pass' },
    { name: 'Time window', detail: '06:00–23:00 IST', state: 'pass' },
    { name: 'Behavioral risk', detail: 'Elevated spend · step-up required', state: 'review' }
  ], synthetic: true },
  { id: 'KF-2046', agentId: 'kepler', agent: 'Kepler Finance', merchant: 'Wallet Relay', amount: 7200, hour: 2, decision: 'REJECTED', risk: 100, trust: 0, latency: 71, time: '10:31:07', reason: 'Agent access revoked', synthetic: true },
  { id: 'AS-2045', agentId: 'atlas', agent: 'Atlas Shopper', merchant: 'Swiggy', amount: 680, hour: 13, decision: 'APPROVED', risk: 4, trust: 96, latency: 77, time: '10:26:34', reason: 'Verified agent · routine activity', synthetic: true }
];

const weeklyData = [
  { day: 'Mon', requests: 42, blocked: 4 },
  { day: 'Tue', requests: 56, blocked: 8 },
  { day: 'Wed', requests: 39, blocked: 3 },
  { day: 'Thu', requests: 72, blocked: 11 },
  { day: 'Fri', requests: 64, blocked: 7 },
  { day: 'Sat', requests: 51, blocked: 5 },
  { day: 'Sun', requests: 34, blocked: 4 }
];
const monthlyData = [
  { day: 'W1', requests: 238, blocked: 31 },
  { day: 'W2', requests: 276, blocked: 39 },
  { day: 'W3', requests: 251, blocked: 34 },
  { day: 'W4', requests: 302, blocked: 46 }
];

const benchmarkData = [
  { threshold: '0.2', precision: 96, recall: 42 },
  { threshold: '0.35', precision: 93, recall: 61 },
  { threshold: '0.5', precision: 89, recall: 78 },
  { threshold: '0.65', precision: 82, recall: 90 },
  { threshold: '0.8', precision: 74, recall: 96 }
];

const scenarios = [
  { id: 'routine', title: 'Routine purchase', caption: 'Known agent · within cap', icon: CheckCircle2, payload: { agentId: 'atlas', merchant: 'Amazon Fresh', amount: 2650, hour: 14, riskSignal: false } },
  { id: 'cap', title: 'Spend cap breach', caption: 'Amount exceeds mandate', icon: Wallet, payload: { agentId: 'atlas', merchant: 'Amazon Fresh', amount: 9400, hour: 14, riskSignal: false } },
  { id: 'merchant', title: 'Anomalous payload', caption: 'Signal plus spend near cap', icon: ShieldAlert, payload: { agentId: 'atlas', merchant: 'Amazon Fresh', amount: 4200, hour: 14, riskSignal: true } },
  { id: 'revoked', title: 'Revoked identity', caption: 'Access has been withdrawn', icon: Fingerprint, payload: { agentId: 'kepler', merchant: 'Wallet Relay', amount: 1200, hour: 2, riskSignal: false } }
];

const stages = [
  { title: 'Identity', note: 'Agent key & attestation', icon: Fingerprint },
  { title: 'Mandate', note: 'Scope & spending limits', icon: LockKeyhole },
  { title: 'Risk signal', note: 'Behavioral evaluation', icon: Activity },
  { title: 'Decision', note: 'Authorization response', icon: ShieldCheck }
];

const initialPayload = { agentId: 'atlas', merchant: 'Amazon Fresh', amount: 2650, hour: 14, riskSignal: false };

function Badge({ tone = 'neutral', children, dot = false }) {
  return <span className={`badge badge-${tone}`}>{dot && <i />}{children}</span>;
}

function ActionMenu({ label, items, buttonClassName = 'more-button', containerClassName = '', trigger }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={`action-menu ${containerClassName}`} onKeyDown={(event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setOpen(false);
        event.currentTarget.querySelector('button')?.focus();
      }
    }}>
      <button
        type="button"
        className={buttonClassName}
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
      >
        {trigger}
      </button>
      {open && <div className="action-menu-popover" role="menu">
        {items.map(({ label: itemLabel, icon: Icon, onSelect }) => (
          <button
            type="button"
            role="menuitem"
            key={itemLabel}
            onClick={() => {
              setOpen(false);
              onSelect();
            }}
          >
            {Icon && <Icon size={14} aria-hidden="true" />}
            <span>{itemLabel}</span>
          </button>
        ))}
      </div>}
    </div>
  );
}

function AgentRegistrationDialog({ onClose, onRegister }) {
  const [name, setName] = useState('');
  const [type, setType] = useState('');
  const [error, setError] = useState('');

  const submit = (event) => {
    event.preventDefault();
    const message = onRegister(name, type);
    if (message) setError(message);
  };

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="agent-dialog" role="dialog" aria-modal="true" aria-labelledby="register-agent-title">
        <div className="dialog-heading">
          <div><h2 id="register-agent-title">Register an agent</h2><p>Create a local identity and editable mandate.</p></div>
          <button type="button" className="more-button" aria-label="Close registration" onClick={onClose}><X size={17} /></button>
        </div>
        <form className="dialog-form" onSubmit={submit}>
          <label className="field">Agent name
            <input autoFocus maxLength={60} required value={name} onChange={(event) => { setName(event.target.value); setError(''); }} placeholder="e.g. Atlas Shopper" />
          </label>
          <label className="field">Agent type
            <input maxLength={40} value={type} onChange={(event) => setType(event.target.value)} placeholder="e.g. Commerce" />
          </label>
          <p className="dialog-note">This creates a simulated identity only. No keys or credentials are issued.</p>
          {error && <p className="dialog-error" role="alert">{error}</p>}
          <div className="dialog-actions">
            <button type="button" className="button button-subtle" onClick={onClose}>Cancel</button>
            <button type="submit" className="button button-primary"><Plus size={14} />Register locally</button>
          </div>
        </form>
      </section>
    </div>
  );
}

function SectionTitle({ title, description, action }) {
  return (
    <div className="section-title">
      <div>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {action}
    </div>
  );
}

function Metric({ label, value, change, icon: Icon, tone = 'plain' }) {
  return (
    <div className="metric">
      <div className="metric-top">
        <span>{label}</span>
        {Icon && <Icon size={16} aria-hidden="true" />}
      </div>
      <div className="metric-bottom">
        <strong className={tone === 'citron' ? 'text-citron' : ''}>{value}</strong>
        {change && <span className="metric-change"><ArrowUpRight size={13} />{change}</span>}
      </div>
    </div>
  );
}

function AgentAvatar({ agent, size = 'normal' }) {
  return <span className={`agent-avatar avatar-${agent.hue} avatar-${size}`}>{agent.initials}</span>;
}

function DecisionBadge({ decision }) {
  const tone = decision === 'APPROVED' ? 'good' : decision === 'HOLD' ? 'warning' : 'danger';
  return <Badge tone={tone} dot>{decision}</Badge>;
}

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="chart-tooltip">
      <strong>{label}</strong>
      {payload.map((item) => <span key={item.dataKey}><i style={{ background: item.color }} />{item.name}: {item.value}</span>)}
    </div>
  );
}

function App() {
  const [view, setView] = useState('overview');
  const [agents, setAgents] = useState(initialAgents);
  const [mandates, setMandates] = useState(initialMandates);
  const [transactions, setTransactions] = useState(initialTransactions);
  const [mandateSelection, setMandateSelection] = useState('atlas');
  const [payload, setPayload] = useState(initialPayload);
  const [pipeline, setPipeline] = useState({ step: -1, state: 'idle' });
  const [result, setResult] = useState(null);
  const [running, setRunning] = useState(false);
  const [activeTab, setActiveTab] = useState('request');
  const [selectedApproval, setSelectedApproval] = useState(null);
  const [threshold, setThreshold] = useState(55);
  const [toast, setToast] = useState('');
  const [mobileNav, setMobileNav] = useState(false);
  const [registrationOpen, setRegistrationOpen] = useState(false);
  const toastTimer = useRef(null);
  const txCounter = useRef(2049);

  const activeView = navigation.find((item) => item.id === view);
  const pending = transactions.filter((item) => item.decision === 'HOLD' && !item.final);
  const activeAgents = agents.filter((agent) => agent.active).length;
  const approvedToday = transactions.filter((item) => item.decision === 'APPROVED').length;
  const blockedToday = transactions.filter((item) => item.decision === 'REJECTED').length;
  const previewRequest = useMemo(() => ({
    request_id: 'req_' + String(txCounter.current).padStart(6, '0'),
    agent_id: payload.agentId,
    intent: 'payment.execute',
    merchant: payload.merchant,
    amount: { value: Number(payload.amount) || 0, currency: 'INR' },
    requested_at: `2026-12-08T${String(payload.hour).padStart(2, '0')}:00:00+05:30`,
    context: { anomaly_signal: payload.riskSignal, source: 'agentshield.local.simulator' }
  }), [payload, transactions.length]);
  const changePayload = (next) => {
    setPayload((current) => typeof next === 'function' ? next(current) : next);
    setResult(null);
  };

  const notify = (message) => {
    setToast(message);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(''), 2800);
  };

  const updateMandate = (agentId, field, value) => {
    setMandates((current) => ({
      ...current,
      [agentId]: {
        ...current[agentId],
        [field]: value
      }
    }));
  };

  const toggleAgentAccess = (agentId) => {
    const mandate = mandates[agentId];
    if (!mandate) return;
    const active = !mandate.active;
    updateMandate(agentId, 'active', active);
    setAgents((current) => current.map((agent) => agent.id === agentId
      ? { ...agent, active, lastSeen: active ? 'Just restored' : 'Revoked · just now' }
      : agent));
    const agent = agents.find((item) => item.id === agentId);
    notify(active ? `${agent?.name || 'Agent'} access restored.` : `${agent?.name || 'Agent'} access revoked.`);
  };

  const registerAgent = (nameInput, typeInput) => {
    const name = nameInput.trim();
    if (!name) return 'Enter an agent name to continue.';
    if (agents.some((agent) => agent.name.toLowerCase() === name.toLowerCase())) {
      return 'An agent with that name is already registered.';
    }
    const id = `agent-${Date.now().toString(36)}`;
    const initials = name.split(/\s+/).slice(0, 2).map((part) => part.charAt(0).toUpperCase()).join('');
    const hues = ['citron', 'amber', 'rust'];
    const agent = {
      id,
      name,
      type: typeInput.trim() || 'General',
      initials: initials || 'AG',
      hue: hues[agents.length % hues.length],
      active: true,
      trust: 100,
      lastSeen: 'Just registered'
    };
    setAgents((current) => [...current, agent]);
    setMandates((current) => ({
      ...current,
      [id]: { active: true, perTxn: 5000, daily: 25000, spent: 0, from: 7, to: 22, merchants: [] }
    }));
    setMandateSelection(id);
    setRegistrationOpen(false);
    notify(`${name} registered in the local sandbox.`);
    return '';
  };

  const evaluate = (intent) => {
    const agent = agents.find((item) => item.id === intent.agentId);
    const mandate = agent ? mandates[agent.id] : null;
    const spend = Number(intent.amount) || 0;
    const merchant = String(intent.merchant || '').trim();
    const hour = Number(intent.hour);
    const violations = [];
    const rules = [];
    const identityOk = Boolean(agent?.active && mandate?.active);
    rules.push({ name: 'Agent identity', detail: agent ? `${agent.name} · ${agent.active ? 'registered' : 'revoked'}` : 'Unknown agent key', state: identityOk ? 'pass' : 'fail' });
    if (!identityOk) violations.push(agent ? 'Agent access is revoked or inactive.' : 'Agent identity is not registered.');

    const merchantOk = Boolean(mandate?.merchants.some((item) => item.toLowerCase() === merchant.toLowerCase()));
    rules.push({ name: 'Merchant scope', detail: merchant || 'No merchant supplied', state: merchantOk ? 'pass' : 'fail' });
    if (identityOk && !merchantOk) violations.push(`${merchant || 'This merchant'} is not in the agent allowlist.`);

    const amountOk = Boolean(mandate && spend > 0 && spend <= mandate.perTxn);
    rules.push({ name: 'Per-transaction cap', detail: mandate ? `${inr(spend)} of ${inr(mandate.perTxn)}` : 'No active mandate', state: amountOk ? 'pass' : 'fail' });
    if (identityOk && !amountOk) violations.push(`Request exceeds the per-transaction cap of ${inr(mandate.perTxn)}.`);

    const dailyOk = Boolean(mandate && spend + mandate.spent <= mandate.daily);
    rules.push({ name: 'Daily budget', detail: mandate ? `${inr(Math.max(0, mandate.daily - mandate.spent))} remaining` : 'No active mandate', state: dailyOk ? 'pass' : 'fail' });
    if (identityOk && !dailyOk) violations.push('Request would exceed the remaining daily budget.');

    const hourOk = Boolean(mandate && hour >= mandate.from && hour < mandate.to);
    rules.push({ name: 'Time window', detail: mandate ? `${mandate.from}:00–${mandate.to}:00 IST` : 'No active mandate', state: hourOk ? 'pass' : 'fail' });
    if (identityOk && !hourOk) violations.push('Request is outside the permitted time window.');

    const knownMerchant = Boolean(mandate?.merchants.some((item) => item.toLowerCase() === merchant.toLowerCase()));
    let risk = 0;
    const signals = [];
    if (intent.riskSignal) { risk += 42; signals.push('Payload anomaly signal'); }
    if (mandate && spend > mandate.perTxn * 0.72) { risk += 16; signals.push('Spend near transaction cap'); }
    if (!knownMerchant) { risk += 24; signals.push('Unfamiliar merchant'); }
    if (hour < 6 || hour >= 22) { risk += 20; signals.push('Unusual request hour'); }
    risk = Math.min(100, risk);
    const riskOk = risk < threshold;
    rules.push({ name: 'Behavioral risk', detail: signals.length ? signals.join(' · ') : 'No unusual signals', state: riskOk ? 'pass' : 'review' });

    const decision = !identityOk || violations.length ? 'REJECTED' : risk >= threshold ? 'HOLD' : 'APPROVED';
    const trust = Math.max(0, 100 - risk);
    const reason = decision === 'REJECTED'
      ? violations[0] || 'Identity verification failed.'
      : decision === 'HOLD'
        ? `Trust score ${trust} is below the ${100 - threshold} step-up boundary. Customer approval is required.`
        : 'Identity verified; request fits the active mandate.';
    return { agent, mandate, rules, risk, trust, decision, reason, intent: { ...intent, amount: spend, merchant, hour } };
  };

  const simulate = async (nextPayload = payload) => {
    if (running) return;
    setRunning(true);
    setResult(null);
    setActiveTab('request');
    setPipeline({ step: 0, state: 'running' });
    for (let step = 0; step < stages.length; step += 1) {
      setPipeline({ step, state: 'running' });
      await new Promise((resolve) => window.setTimeout(resolve, 430));
    }

    const outcome = evaluate(nextPayload);
    const id = `AS-${txCounter.current++}`;
    const tx = {
      id,
      agentId: nextPayload.agentId,
      agent: outcome.agent?.name || 'Unknown agent',
      merchant: outcome.intent.merchant,
      amount: outcome.intent.amount,
      hour: outcome.intent.hour,
      decision: outcome.decision,
      risk: outcome.risk,
      trust: outcome.trust,
      latency: 74 + Math.floor(Math.random() * 62),
      time: new Date().toLocaleTimeString('en-IN', { hour12: false }),
      reason: outcome.reason,
      rules: outcome.rules,
      signals: outcome.rules.filter((rule) => rule.state !== 'pass').map((rule) => rule.name),
      payload: outcome.intent,
      synthetic: true
    };

    setTransactions((current) => [tx, ...current]);
    if (outcome.decision === 'APPROVED' && outcome.mandate) {
      updateMandate(outcome.agent.id, 'spent', outcome.mandate.spent + outcome.intent.amount);
    }
    setPipeline({ step: 3, state: 'done' });
    setResult(tx);
    setRunning(false);
    setActiveTab('response');
    goto('simulator');
    notify(`${tx.id} · ${tx.decision.toLowerCase()} by local policy`);
  };

  const resolveApproval = (tx, approve) => {
    const agent = agents.find((item) => item.id === tx.agentId);
    const mandate = tx.agentId ? mandates[tx.agentId] : null;
    if (approve && (!agent?.active || !mandate?.active)) {
      notify('Approval blocked: agent access is no longer active.');
      return;
    }
    if (approve && mandate && tx.amount + mandate.spent > mandate.daily) {
      notify('Approval blocked: the daily budget has changed.');
      return;
    }
    setTransactions((current) => current.map((item) => item.id === tx.id
      ? { ...item, final: approve ? 'APPROVED' : 'DECLINED', decision: approve ? 'APPROVED' : 'REJECTED' }
      : item));
    if (approve && mandate) updateMandate(tx.agentId, 'spent', mandate.spent + tx.amount);
    setSelectedApproval(null);
    notify(approve ? 'Request approved and added to today’s spend.' : 'Request declined.');
  };

  const chooseScenario = (scenario) => {
    setPayload({ ...scenario.payload });
    setResult(null);
  };

  const goto = (id) => {
    setView(id);
    setMobileNav(false);
  };

  const openApproval = (transaction) => {
    setSelectedApproval(transaction);
    goto('approvals');
  };

  const manageAgent = (agentId) => {
    setMandateSelection(agentId);
    goto('mandates');
  };

  const inspectTransaction = (transaction) => {
    setPayload(transaction.payload || {
      agentId: transaction.agentId,
      merchant: transaction.merchant,
      amount: transaction.amount,
      hour: transaction.hour ?? 14,
      riskSignal: false
    });
    setResult(transaction);
    setPipeline({ step: 3, state: 'done' });
    setActiveTab('response');
    goto('simulator');
  };

  const exportAuditLog = () => {
    const blob = new Blob([JSON.stringify({
      exported_at: new Date().toISOString(),
      source: 'agentshield.local.simulator',
      transactions
    }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'agentshield-audit-log.json';
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    notify('Audit log exported as JSON.');
  };

  const testMandate = (agentId) => {
    const mandate = mandates[agentId];
    if (!mandate) {
      notify('This agent has no mandate to test.');
      return;
    }
    const testPayload = {
      agentId,
      merchant: mandate.merchants[0] || 'Unlisted merchant',
      amount: Math.min(1000, mandate.perTxn),
      hour: mandate.from,
      riskSignal: false
    };
    setPayload(testPayload);
    goto('simulator');
    simulate(testPayload);
  };

  const renderView = () => {
    if (view === 'simulator') return <Simulator
      agents={agents} mandates={mandates} payload={payload} setPayload={changePayload}
      scenarios={scenarios} pipeline={pipeline} result={result} running={running}
      activeTab={activeTab} setActiveTab={setActiveTab} previewRequest={previewRequest}
      onScenario={chooseScenario} onRun={() => simulate(payload)}
    />;
    if (view === 'mandates') return <Mandates
      agents={agents} mandates={mandates} updateMandate={updateMandate}
      selected={mandateSelection} setSelected={setMandateSelection}
      onRegister={() => setRegistrationOpen(true)} onToggleAccess={toggleAgentAccess}
      onSimulate={testMandate} notify={notify}
    />;
    if (view === 'approvals') return <Approvals
      transactions={transactions} mandates={mandates} selected={selectedApproval} setSelected={setSelectedApproval}
      onResolve={resolveApproval} agents={agents} threshold={threshold}
      onInspect={inspectTransaction} onManageAgent={manageAgent} onExportAudit={exportAuditLog}
    />;
    if (view === 'models') return <Models threshold={threshold} setThreshold={setThreshold} notify={notify} />;
    return <Overview
      agents={agents} mandates={mandates} transactions={transactions} pending={pending}
      activeAgents={activeAgents} approvedToday={approvedToday} blockedToday={blockedToday}
      onNavigate={goto} onManageAgent={manageAgent} onOpenApproval={openApproval}
    />;
  };

  return (
    <div className="app-shell">
      {mobileNav && <button className="mobile-backdrop" aria-label="Close navigation" onClick={() => setMobileNav(false)} />}
      <aside className={`sidebar ${mobileNav ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark"><Shield size={19} strokeWidth={2.2} /></div>
          <span>agent<span className="brand-light">shield</span></span>
          <span className="brand-tag">KYA</span>
        </div>
        <ActionMenu
          label="Open workspace options"
          containerClassName="workspace-menu"
          buttonClassName="workspace-switch"
          trigger={<><span className="workspace-icon"><Landmark size={16} /></span><span className="workspace-text"><strong>Northstar Labs</strong><span>Personal workspace</span></span><ChevronDown size={14} /></>}
          items={[
            { label: 'Security overview', icon: LayoutDashboard, onSelect: () => goto('overview') },
            { label: 'Manage mandates', icon: Fingerprint, onSelect: () => goto('mandates') }
          ]}
        />
        <div className="nav-label">WORKSPACE</div>
        <nav className="side-nav" aria-label="Workspace navigation">
          {navigation.map(({ id, label, icon: Icon }) => (
            <button key={id} className={`nav-item ${view === id ? 'nav-active' : ''}`} onClick={() => goto(id)}>
              <Icon size={17} strokeWidth={1.8} /><span>{label}</span>
              {id === 'approvals' && pending.length > 0 && <span className="nav-count">{pending.length}</span>}
            </button>
          ))}
        </nav>
        <div className="nav-label nav-label-lower">MANAGE</div>
        <button className="nav-item" onClick={() => goto('mandates')}><SlidersHorizontal size={17} /><span>Policy settings</span></button>
        <div className="sidebar-bottom">
          <div className="workspace-health">
            <span className="pulse-dot" /><span>Local sandbox active</span>
            <ActionMenu
              label="Local sandbox options"
              buttonClassName="sidebar-more-button"
              trigger={<MoreHorizontal size={16} />}
              items={[
                { label: 'Model benchmarks', icon: Gauge, onSelect: () => goto('models') },
                { label: 'About local sandbox', icon: CircleHelp, onSelect: () => notify('All agent and payment activity is simulated in this browser.') }
              ]}
            />
          </div>
          <div className="user-profile">
            <div className="profile-avatar">PS</div>
            <div><strong>Priya Shah</strong><span>Agent owner</span></div>
            <ActionMenu
              label="Agent owner options"
              buttonClassName="sidebar-more-button"
              trigger={<MoreHorizontal size={17} />}
              items={[
                { label: 'Manage mandates', icon: Fingerprint, onSelect: () => goto('mandates') },
                { label: 'Open approval centre', icon: CreditCard, onSelect: () => goto('approvals') }
              ]}
            />
          </div>
        </div>
      </aside>

      <div className="app-main">
        <header className="topbar">
          <div className="topbar-leading">
            <button className="icon-button mobile-menu" aria-label="Open navigation" onClick={() => setMobileNav(true)}><Menu size={19} /></button>
            <div className="breadcrumbs"><span>Workspace</span><span className="crumb-slash">/</span><strong>{activeView?.label}</strong></div>
          </div>
          <div className="topbar-actions">
            <span className="environment-tag"><i /> SIMULATION</span>
            <button className="icon-button notification-button" aria-label={`${pending.length} pending notifications`} onClick={() => goto('approvals')}><Bell size={17} />{pending.length > 0 && <i />}</button>
            <span className="topbar-divider" />
            <ActionMenu
              label="Open profile"
              buttonClassName="avatar-button"
              trigger="PS"
              items={[
                { label: 'Manage mandates', icon: Fingerprint, onSelect: () => goto('mandates') },
                { label: 'Open approval centre', icon: CreditCard, onSelect: () => goto('approvals') },
                { label: 'About this prototype', icon: CircleHelp, onSelect: () => notify('AgentShield runs as a local-only simulation.') }
              ]}
            />
          </div>
        </header>
        <main className="view-content" key={view}>{renderView()}</main>
        <footer className="app-footer">
          <span><span className="pulse-dot" /> All systems operational</span>
          <span>Local prototype · No banking services connected</span>
          <span>Build 0.9.4 <Command size={12} /></span>
        </footer>
      </div>
      {toast && <div className="toast" role="status"><CheckCircle2 size={16} />{toast}<button aria-label="Dismiss notification" onClick={() => setToast('')}><X size={14} /></button></div>}
      {registrationOpen && <AgentRegistrationDialog onClose={() => setRegistrationOpen(false)} onRegister={registerAgent} />}
    </div>
  );
}

function Overview({ agents, mandates, transactions, pending, activeAgents, approvedToday, blockedToday, onNavigate, onManageAgent, onOpenApproval }) {
  const [period, setPeriod] = useState('7 days');
  const activityData = period === '7 days' ? weeklyData : monthlyData;
  return (
    <div className="page overview-page">
      <SectionTitle
        title="Security overview"
        description="A clear view of every agent, mandate, and money movement."
        action={<button className="button button-primary" onClick={() => onNavigate('simulator')}><Zap size={15} />Simulate an attack</button>}
      />
      <div className="overview-metrics">
        <Metric label="Active agents" value={`${activeAgents} / ${agents.length}`} change="Identity checks enforced" icon={Fingerprint} tone="citron" />
        <Metric label="Requests today" value="128" change="↑ 12% vs yesterday" icon={Activity} />
        <Metric label="Flagged for review" value={pending.length.toString().padStart(2, '0')} change={pending.length ? 'Needs your attention' : 'Queue is clear'} icon={CircleAlert} />
        <Metric label="Blocked today" value={blockedToday.toString().padStart(2, '0')} change="Policy enforced" icon={ShieldAlert} />
      </div>

      <div className="overview-grid">
        <section className="panel traffic-panel">
          <div className="panel-heading">
            <div><h2>Request activity</h2><p>Simulated agent intent decisions</p></div>
            <div className="chart-controls">
              <div className="chart-legend"><span><i className="legend-requests" />Requests</span><span><i className="legend-blocked" />Blocked</span></div>
              <select aria-label="Activity period" value={period} onChange={(event) => setPeriod(event.target.value)}><option>7 days</option><option>30 days</option></select>
            </div>
          </div>
          <div className="traffic-chart">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={activityData} margin={{ top: 10, right: 3, left: -22, bottom: 0 }}>
                <CartesianGrid stroke="#252b27" vertical={false} />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#8d9589', fontSize: 11 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#8d9589', fontSize: 11 }} />
                <Tooltip content={<ChartTooltip />} />
                <Area type="monotone" dataKey="requests" name="Requests" stroke="#c7f36b" strokeWidth={2} fill="#c7f36b" fillOpacity={0.09} />
                <Area type="monotone" dataKey="blocked" name="Blocked" stroke="#e07a5f" strokeWidth={1.7} fill="#e07a5f" fillOpacity={0.04} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="chart-footnote"><span><i className="pulse-dot" />Live simulation stream</span><span>Data shown is illustrative</span></div>
        </section>

        <section className="panel attention-panel">
          <div className="panel-heading">
            <div><h2>Needs attention</h2><p>Requests waiting for a decision</p></div>
            <button className="text-button" onClick={() => onNavigate('approvals')}>Open queue <ArrowRight size={14} /></button>
          </div>
          {pending.length ? (
            <div className="attention-list">
              {pending.slice(0, 3).map((tx) => (
                <button className="attention-item" key={tx.id} onClick={() => onOpenApproval(tx)}>
                  <span className="attention-icon"><Clock3 size={16} /></span>
                  <span className="attention-copy"><strong>{tx.agent}</strong><span>{tx.merchant} · {inr(tx.amount)}</span></span>
                  <ArrowUpRight size={15} className="attention-arrow" />
                </button>
              ))}
            </div>
          ) : <div className="empty-compact"><CheckCircle2 size={21} /><span>Nothing waiting for review.</span></div>}
          <div className="approval-summary">
            <span>Auto-approved within mandate</span><strong>{approvedToday} <small>today</small></strong>
          </div>
        </section>
      </div>

      <section className="panel agent-panel">
        <div className="panel-heading">
          <div><h2>Agent posture</h2><p>Access status, spending headroom, and recent activity</p></div>
          <button className="text-button" onClick={() => onNavigate('mandates')}>Manage mandates <ArrowRight size={14} /></button>
        </div>
        <div className="agent-table-wrap">
          <table className="agent-table">
            <thead><tr><th>Agent</th><th>Status</th><th>Today’s spend</th><th>Daily limit</th><th>Trust</th><th>Last activity</th><th aria-label="Actions" /></tr></thead>
            <tbody>{agents.map((agent) => {
              const mandate = mandates[agent.id];
              return <tr key={agent.id}>
                <td><span className="agent-cell"><AgentAvatar agent={agent} /><span><strong>{agent.name}</strong><small>{agent.type}</small></span></span></td>
                <td><Badge tone={agent.active ? 'good' : 'danger'} dot>{agent.active ? 'Active' : 'Revoked'}</Badge></td>
                <td className="table-amount">{inr(mandate.spent)}</td>
                <td className="table-muted">{inr(mandate.daily)}</td>
                <td><span className={`trust-inline ${agent.trust < 60 ? 'trust-low' : ''}`}>{agent.trust}<small>/100</small></span></td>
                <td className="table-muted">{agent.lastSeen}</td>
                <td><button className="table-more" aria-label={`Manage ${agent.name}`} onClick={() => onManageAgent(agent.id)}><ArrowRight size={15} /></button></td>
              </tr>;
            })}</tbody>
          </table>
        </div>
      </section>

      <section className="bottom-strip">
        <div><ShieldCheck size={17} /><span><strong>Identity checks</strong><small>ECDSA key verification · active</small></span><Badge tone="good">HEALTHY</Badge></div>
        <div><Network size={17} /><span><strong>Mandate engine</strong><small>Policy rules · {agents.filter((a) => a.active).length} active scopes</small></span><Badge tone="good">HEALTHY</Badge></div>
        <div><Sparkles size={17} /><span><strong>Behavioral model</strong><small>Isolation Forest v1.4 · local inference</small></span><Badge tone="warning">SIMULATED</Badge></div>
      </section>
    </div>
  );
}

function Simulator({ agents, mandates, payload, setPayload, scenarios, pipeline, result, running, activeTab, setActiveTab, previewRequest, onScenario, onRun }) {
  const selectedAgent = agents.find((item) => item.id === payload.agentId) || agents[0];
  const resultRules = result?.rules || [];
  const response = result ? {
    request_id: result.id.toLowerCase().replace('-', '_'),
    decision: result.decision,
    trust_score: result.trust,
    risk_score: result.risk,
    reason: result.reason,
    mandate: { agent_id: result.agentId, status: mandates[result.agentId]?.active ? 'active' : 'revoked' },
    latency_ms: result.latency
  } : { status: running ? 'evaluating' : 'awaiting_simulation' };
  const update = (key, value) => setPayload((current) => ({ ...current, [key]: value }));

  return (
    <div className="page simulator-page">
      <SectionTitle title="Live attack simulator" description="Send a synthetic payment intent through the four-stage KYA pipeline." action={<Badge tone="warning" dot>ISOLATED SANDBOX</Badge>} />

      <section className="scenario-section">
        <div className="scenario-heading"><h2>Choose a scenario</h2><span>Pre-wired · safe to run</span></div>
        <div className="scenario-list">
          {scenarios.map((scenario) => {
            const Icon = scenario.icon;
            const active = JSON.stringify(payload) === JSON.stringify(scenario.payload);
            return <button key={scenario.id} className={`scenario-option ${active ? 'scenario-active' : ''}`} onClick={() => onScenario(scenario)}>
              <span className={`scenario-icon scenario-${scenario.id}`}><Icon size={16} /></span>
              <span className="scenario-copy"><strong>{scenario.title}</strong><small>{scenario.caption}</small></span>
              {active && <Check size={14} className="scenario-check" />}
            </button>;
          })}
        </div>
      </section>

      <section className="pipeline-panel panel">
        <div className="pipeline-topline"><div><h2>Know Your Agent pipeline</h2><p>Each request passes through every control before a decision is returned.</p></div><span className={`pipeline-status ${pipeline.state === 'running' ? 'status-running' : pipeline.state === 'done' ? 'status-done' : ''}`}><i />{pipeline.state === 'running' ? 'EVALUATING' : pipeline.state === 'done' ? 'COMPLETE' : 'READY'}</span></div>
        <div className="pipeline-track">
          {stages.map((stage, index) => {
            const Icon = stage.icon;
            const complete = pipeline.state === 'done' || (pipeline.state === 'running' && index < pipeline.step);
            const current = pipeline.state === 'running' && index === pipeline.step;
            return <React.Fragment key={stage.title}>
              <div className={`pipeline-stage ${complete ? 'stage-complete' : ''} ${current ? 'stage-current' : ''}`}>
                <span className="stage-icon">{complete ? <Check size={16} /> : <Icon size={16} />}</span>
                <span className="stage-copy"><strong>{stage.title}</strong><small>{stage.note}</small></span>
                {current && <span className="stage-spinner" />}
              </div>
              {index < stages.length - 1 && <span className={`stage-connector ${complete ? 'connector-complete' : ''}`}><i /></span>}
            </React.Fragment>;
          })}
        </div>
      </section>

      <div className="simulator-grid">
        <section className="panel payload-panel">
          <div className="panel-heading">
            <div><h2>Custom payload builder</h2><p>Change any field to test your current mandate.</p></div>
            <span className="panel-step"><Code2 size={14} /> INTENT</span>
          </div>
          <div className="form-grid">
            <label className="field field-wide">Agent identity
              <select value={payload.agentId} onChange={(event) => update('agentId', event.target.value)}>
                {agents.map((agent) => <option value={agent.id} key={agent.id}>{agent.name}{agent.active ? '' : ' · revoked'}</option>)}
              </select>
            </label>
            <label className="field field-wide">Merchant / payee
              <input value={payload.merchant} onChange={(event) => update('merchant', event.target.value)} placeholder="Enter merchant name" />
            </label>
            <label className="field">Amount
              <span className="input-prefix"><i>₹</i><input type="number" min="1" value={payload.amount} onChange={(event) => update('amount', Number(event.target.value))} /></span>
            </label>
            <label className="field">Requested hour
              <span className="select-suffix"><select value={payload.hour} onChange={(event) => update('hour', Number(event.target.value))}>{Array.from({ length: 24 }, (_, hour) => <option key={hour} value={hour}>{String(hour).padStart(2, '0')}:00 IST</option>)}</select><ChevronDown size={14} /></span>
            </label>
          </div>
          <div className="risk-toggle-row">
            <span className="risk-toggle-icon"><ShieldAlert size={16} /></span>
            <span><strong>Inject anomaly signal</strong><small>Simulate suspicious payload metadata</small></span>
            <button className={`toggle ${payload.riskSignal ? 'toggle-on' : ''}`} role="switch" aria-checked={payload.riskSignal} aria-label="Inject anomaly signal" onClick={() => update('riskSignal', !payload.riskSignal)}><i /></button>
          </div>
          <div className="mandate-hint">
            <span><LockKeyhole size={14} />Current cap</span>
            <strong>{inr(mandates[selectedAgent.id]?.perTxn || 0)} <small>per transaction</small></strong>
            <span className="hint-separator" />
            <span>Daily remaining</span>
            <strong>{inr(Math.max(0, (mandates[selectedAgent.id]?.daily || 0) - (mandates[selectedAgent.id]?.spent || 0)))}</strong>
          </div>
          <button className="button button-primary run-button" onClick={onRun} disabled={running || !payload.merchant.trim() || Number(payload.amount) <= 0}>
            {running ? <><RefreshCw size={15} className="spin" />Evaluating intent…</> : <><Zap size={15} />Run KYA evaluation<ArrowRight size={15} /></>}
          </button>
        </section>

        <section className="panel outcome-panel">
          <div className="panel-heading">
            <div><h2>Decision output</h2><p>Request and response evidence</p></div>
            {result ? <DecisionBadge decision={result.decision} /> : <Badge tone="neutral">NO RESULT</Badge>}
          </div>
          {result ? (
            <>
              <div className={`result-banner result-${result.decision.toLowerCase()}`}>
                <span className="result-symbol">{result.decision === 'APPROVED' ? <ShieldCheck size={23} /> : result.decision === 'HOLD' ? <Clock3 size={23} /> : <ShieldAlert size={23} />}</span>
                <div><strong>{result.decision === 'APPROVED' ? 'Request authorized' : result.decision === 'HOLD' ? 'Step-up required' : 'Request denied'}</strong><span>{result.reason}</span></div>
                <span className="result-code">{result.id}</span>
              </div>
              <div className="trust-latency">
                <div className="trust-score"><span>Trust score</span><strong className={result.trust < 50 ? 'text-rust' : 'text-citron'}>{result.trust}<small> / 100</small></strong>                <div className="trust-meter"><i style={{ transform: `scaleX(${result.trust / 100})` }} /></div></div>
                <span className="score-divider" />
                <div className="latency-score"><span>Decision latency</span><strong>{result.latency}<small> ms</small></strong><span className="latency-note"><Zap size={12} />Local inference</span></div>
              </div>
              <div className="rule-list">
                <div className="rule-list-title"><span>RULE BREAKDOWN</span><span>{resultRules.filter((rule) => rule.state === 'pass').length}/{resultRules.length} passed</span></div>
                {resultRules.length ? resultRules.map((rule) => <div className="rule-row" key={rule.name}>
                  <span className={`rule-state rule-${rule.state}`}>{rule.state === 'pass' ? <Check size={12} /> : rule.state === 'fail' ? <X size={12} /> : <CircleAlert size={12} />}</span>
                  <span><strong>{rule.name}</strong><small>{rule.detail}</small></span>
                  <Badge tone={rule.state === 'pass' ? 'good' : rule.state === 'fail' ? 'danger' : 'warning'}>{rule.state.toUpperCase()}</Badge>
                </div>) : <p className="rule-empty">No rule breakdown was recorded for this earlier request.</p>}
              </div>
            </>
          ) : (
            <div className="result-empty">
              <div className="empty-shield"><Shield size={25} /></div>
              <strong>Waiting for a request</strong>
              <span>Run a scenario to see how identity, mandate and risk checks combine.</span>
              <div className="empty-rule"><i /><i /><i /><i /></div>
            </div>
          )}
          <div className="json-preview">
            <div className="json-tabs">
              <div><button className={activeTab === 'request' ? 'json-tab-active' : ''} onClick={() => setActiveTab('request')}>Request <span>JSON</span></button><button className={activeTab === 'response' ? 'json-tab-active' : ''} onClick={() => setActiveTab('response')}>Response <span>JSON</span></button></div>
              <span className="json-lock"><LockKeyhole size={12} />LOCAL ONLY</span>
            </div>
            <pre><code>{JSON.stringify(activeTab === 'request' ? previewRequest : response, null, 2)}</code></pre>
          </div>
        </section>
      </div>
      <p className="prototype-note"><CircleHelp size={13} />Every request is simulated locally. No payment is created or sent to a financial institution.</p>
    </div>
  );
}

function Mandates({ agents, mandates, updateMandate, selected, setSelected, onRegister, onToggleAccess, onSimulate, notify }) {
  const [merchantDraft, setMerchantDraft] = useState('');
  const agent = agents.find((item) => item.id === selected);
  const mandate = mandates[selected];
  const remaining = Math.max(0, mandate.daily - mandate.spent);
  const spendPercent = Math.min(100, Math.round((mandate.spent / Math.max(1, mandate.daily)) * 100));
  const change = (field, value) => updateMandate(selected, field, value);

  const addMerchant = () => {
    const name = merchantDraft.trim();
    if (!name) return;
    if (mandate.merchants.some((item) => item.toLowerCase() === name.toLowerCase())) {
      notify('That merchant is already on this allowlist.');
      return;
    }
    change('merchants', [...mandate.merchants, name]);
    setMerchantDraft('');
  };

  const revoke = () => {
    onToggleAccess(selected);
  };

  return (
    <div className="page mandate-page">
      <SectionTitle title="Agent mandate manager" description="Set exactly where each agent can spend—and make changes take effect immediately." action={<Badge tone="good" dot>POLICY ENGINE LIVE</Badge>} />
      <div className="mandate-layout">
        <section className="panel agent-directory">
          <div className="panel-heading"><div><h2>Registered agents</h2><p>Choose an identity to manage</p></div><span className="directory-count">{agents.length}</span></div>
          <div className="directory-list">
            {agents.map((item) => {
              const itemMandate = mandates[item.id];
              return <button key={item.id} className={`directory-agent ${selected === item.id ? 'directory-selected' : ''}`} onClick={() => setSelected(item.id)}>
                <AgentAvatar agent={item} />
                <span className="directory-copy"><strong>{item.name}</strong><small>{item.type}</small></span>
                <span className={`directory-status ${itemMandate.active && item.active ? 'status-active' : 'status-revoked'}`}><i /></span>
              </button>;
            })}
          </div>
          <button className="button button-subtle add-agent" onClick={onRegister}><Plus size={15} />Register an agent</button>
          <div className="directory-foot"><ShieldCheck size={15} /><span>Keys stay in this browser</span><Badge tone="neutral">P-256</Badge></div>
        </section>

        <div className="mandate-detail">
          <section className="panel mandate-identity">
            <div className="identity-main"><AgentAvatar agent={agent} size="large" /><div><h2>{agent.name}</h2><p>{agent.type} agent · Fingerprint <code>8a:f3:1c:7d:2e:91</code></p></div></div>
            <div className="identity-state">
              <Badge tone={agent.active && mandate.active ? 'good' : 'danger'} dot>{agent.active && mandate.active ? 'ACCESS ACTIVE' : 'ACCESS REVOKED'}</Badge>
              <ActionMenu
                label="More agent options"
                trigger={<MoreHorizontal size={18} />}
                items={[
                  { label: 'Test this mandate', icon: Zap, onSelect: () => onSimulate(selected) },
                  { label: mandate.active ? 'Revoke access' : 'Restore access', icon: ShieldAlert, onSelect: revoke }
                ]}
              />
            </div>
          </section>

          <section className="panel spending-panel">
            <div className="panel-heading"><div><h2>Spending guardrails</h2><p>Edits apply instantly to every new evaluation.</p></div><Badge tone="good">LIVE POLICY</Badge></div>
            <div className="spend-overview">
              <div><span>Used today</span><strong>{inr(mandate.spent)}</strong></div>
              <div className="spend-progress"><div className="spend-track"><i style={{ transform: `scaleX(${spendPercent / 100})` }} /></div><div><span>{spendPercent}% used</span><span>{inr(remaining)} remaining</span></div></div>
              <div><span>Daily budget</span><strong>{inr(mandate.daily)}</strong></div>
            </div>
            <div className="limit-grid">
              <label className="field">Per-transaction cap<span className="input-prefix"><i>₹</i><input type="number" min="1" value={mandate.perTxn} onChange={(event) => change('perTxn', Math.max(1, Number(event.target.value)))} /></span><small>Hard limit on any single request</small></label>
              <label className="field">Daily budget<span className="input-prefix"><i>₹</i><input type="number" min="1" value={mandate.daily} onChange={(event) => change('daily', Math.max(1, Number(event.target.value)))} /></span><small>Resets at midnight IST</small></label>
            </div>
          </section>

          <section className="panel merchant-panel">
            <div className="panel-heading"><div><h2>Merchant allowlist</h2><p>Requests outside this list are automatically rejected.</p></div><Badge tone="neutral">{mandate.merchants.length} APPROVED</Badge></div>
            <div className="merchant-chips">
              {mandate.merchants.map((merchant) => <span className="merchant-chip" key={merchant}><span className="merchant-dot">{merchant.slice(0, 1)}</span>{merchant}<button aria-label={`Remove ${merchant}`} onClick={() => change('merchants', mandate.merchants.filter((item) => item !== merchant))}><X size={12} /></button></span>)}
              <form className="merchant-add-form" onSubmit={(event) => { event.preventDefault(); addMerchant(); }}>
                <input aria-label="New allowed merchant" placeholder="Add merchant" value={merchantDraft} onChange={(event) => setMerchantDraft(event.target.value)} />
                <button className="merchant-add" type="submit" disabled={!merchantDraft.trim()}><Plus size={13} />Add</button>
              </form>
            </div>
          </section>

          <section className="panel time-panel">
            <div className="panel-heading"><div><h2>Authorized hours</h2><p>Agent requests outside this window are rejected.</p></div><Clock3 size={16} className="muted-icon" /></div>
            <div className="hours-control">
              <label className="field">Start time<select value={mandate.from} onChange={(event) => change('from', Number(event.target.value))}>{Array.from({ length: 24 }, (_, hour) => <option key={hour} value={hour}>{String(hour).padStart(2, '0')}:00 IST</option>)}</select></label>
              <span className="hours-separator">to</span>
              <label className="field">End time<select value={mandate.to} onChange={(event) => change('to', Number(event.target.value))}>{Array.from({ length: 25 }, (_, hour) => <option key={hour} value={hour}>{String(hour).padStart(2, '0')}:00 IST</option>)}</select></label>
              <div className="hours-visual"><span style={{ left: `${(mandate.from / 24) * 100}%`, right: `${Math.max(0, (1 - mandate.to / 24) * 100)}%` }} /></div>
              <div className="hours-labels"><span>00:00</span><span>06:00</span><span>12:00</span><span>18:00</span><span>24:00</span></div>
            </div>
          </section>

          <div className={`revoke-panel ${mandate.active ? '' : 'revoke-panel-off'}`}>
            <div className="revoke-copy"><span><ShieldAlert size={17} /></span><div><strong>{mandate.active ? 'Revoke agent access' : 'Agent access is revoked'}</strong><p>{mandate.active ? 'Immediately block all new requests from this identity. Existing approvals are preserved.' : 'New simulated requests from this agent will be rejected until access is restored.'}</p></div></div>
            <button className={`button ${mandate.active ? 'button-danger-outline' : 'button-subtle'}`} onClick={revoke}>{mandate.active ? 'Revoke access' : 'Restore access'}</button>
          </div>
          <div className="mandate-actions"><span><CheckCircle2 size={14} />Changes saved automatically</span><button className="button button-primary" onClick={() => onSimulate(selected)}>Test this mandate <ArrowRight size={14} /></button></div>
        </div>
      </div>
    </div>
  );
}

function Approvals({ transactions, mandates, selected, setSelected, onResolve, agents, threshold, onInspect, onManageAgent, onExportAudit }) {
  const [queueFilter, setQueueFilter] = useState('pending');
  const held = transactions.filter((item) => item.decision === 'HOLD' && !item.final);
  const queueItems = queueFilter === 'all'
    ? transactions
    : queueFilter === 'high'
      ? transactions.filter((item) => item.risk >= threshold)
      : held;
  const chosen = selected || queueItems[0] || null;
  const timelineItems = transactions.slice(0, 7);
  const filterLabel = queueFilter === 'all' ? 'All activity' : queueFilter === 'high' ? 'High risk' : 'Pending only';
  return (
    <div className="page approvals-page">
      <SectionTitle title="Transaction approval centre" description="Review step-up requests and follow every agent action in one place." action={<Badge tone="warning" dot>{held.length} PENDING REVIEW</Badge>} />
      <div className="approval-summary-bar">
        <div><span className="summary-icon summary-amber"><Clock3 size={17} /></span><span><small>Awaiting approval</small><strong>{held.length} <em>requests</em></strong></span></div>
        <div><span className="summary-icon summary-green"><CheckCircle2 size={17} /></span><span><small>Approved today</small><strong>{transactions.filter((item) => item.decision === 'APPROVED').length} <em>requests</em></strong></span></div>
        <div><span className="summary-icon summary-rust"><ShieldAlert size={17} /></span><span><small>Rejected by policy</small><strong>{transactions.filter((item) => item.decision === 'REJECTED').length} <em>requests</em></strong></span></div>
        <div className="summary-disclaimer"><LockKeyhole size={14} />Approval actions update local simulation only.</div>
      </div>

      <div className="approval-layout">
        <section className="panel queue-panel">
          <div className="panel-heading">
            <div><h2>{queueFilter === 'pending' ? 'Review queue' : filterLabel}</h2><p>{queueFilter === 'pending' ? 'Requests awaiting a decision' : 'Filter the local request history'}</p></div>
            <ActionMenu
              label={`Filter requests. Current filter: ${filterLabel}`}
              buttonClassName="filter-button"
              trigger={<><SlidersHorizontal size={14} />{filterLabel}</>}
              items={[
                { label: 'Pending only', icon: Clock3, onSelect: () => { setQueueFilter('pending'); setSelected(null); } },
                { label: 'High risk', icon: ShieldAlert, onSelect: () => { setQueueFilter('high'); setSelected(null); } },
                { label: 'All activity', icon: Activity, onSelect: () => { setQueueFilter('all'); setSelected(null); } }
              ]}
            />
          </div>
          {queueItems.length ? queueItems.map((tx) => {
            const status = tx.final || tx.decision;
            const tone = status === 'APPROVED' ? 'good' : status === 'HOLD' ? 'warning' : 'danger';
            return <button key={tx.id} onClick={() => setSelected(tx)} className={`queue-item ${chosen?.id === tx.id ? 'queue-selected' : ''}`}>
            <span className="queue-icon"><Clock3 size={16} /></span>
            <span className="queue-info"><strong>{tx.agent}</strong><small>{tx.merchant} · {tx.time}</small></span>
            <span className="queue-value">{inr(tx.amount)}<small>trust {tx.trust}/100</small></span>
            <Badge tone={tone}>{status === 'HOLD' ? 'REVIEW' : status}</Badge>
          </button>;
          }) : <div className="queue-empty"><CheckCircle2 size={23} /><strong>{queueFilter === 'pending' ? 'Queue is clear' : 'No matching requests'}</strong><span>{queueFilter === 'pending' ? 'Held requests will appear here for approval.' : 'Try a different filter to see more activity.'}</span></div>}
          <div className="queue-foot">{queueFilter === 'pending' ? `Showing ${queueItems.length} of ${held.length} pending requests` : `Showing ${queueItems.length} of ${transactions.length} activity items`}</div>
        </section>

        <section className="panel review-panel">
          {chosen ? (() => {
            const agent = agents.find((item) => item.id === chosen.agentId);
            const needsReview = chosen.decision === 'HOLD' && !chosen.final;
            const status = chosen.final || chosen.decision;
            const identityActive = Boolean(agent?.active && mandates[chosen.agentId]?.active);
            return <>
              <div className="review-top">
                <div><span className="review-id">{chosen.id} · {chosen.time} IST</span><h2>{needsReview ? 'Review request' : 'Request details'}</h2></div>
                <ActionMenu
                  label="More request options"
                  trigger={<MoreHorizontal size={18} />}
                  items={[
                    { label: 'Inspect in simulator', icon: Code2, onSelect: () => onInspect(chosen) },
                    { label: 'Manage this agent', icon: Fingerprint, onSelect: () => onManageAgent(chosen.agentId) }
                  ]}
                />
              </div>
              <div className="review-agent"><AgentAvatar agent={agent || { initials: '??', hue: 'rust' }} /><span><strong>{chosen.agent}</strong><small>{agent?.type || 'Unregistered'} agent · access {identityActive ? 'active' : 'inactive'}</small></span><Badge tone={needsReview ? 'warning' : status === 'APPROVED' ? 'good' : 'danger'} dot>{needsReview ? 'STEP-UP' : status}</Badge></div>
              <div className="review-amount"><span>Requested payment</span><strong>{inr(chosen.amount)}</strong><small>to {chosen.merchant}</small></div>
              <div className="review-evidence">
                <h3>{needsReview ? 'Why this needs review' : 'Decision evidence'}</h3>
                <div className="evidence-item"><span className="evidence-icon evidence-risk"><Activity size={14} /></span><span><strong>Trust score {chosen.trust} / 100</strong><small>{chosen.reason}</small></span></div>
                {(chosen.rules || []).filter((rule) => rule.state !== 'pass').map((rule) => <div className="evidence-item" key={rule.name}><span className="evidence-icon evidence-warning"><CircleAlert size={14} /></span><span><strong>{rule.name}</strong><small>{rule.detail}</small></span></div>)}
              </div>
              <div className="review-spend"><span>Agent daily budget remaining</span><strong>{inr(Math.max(0, (mandates[chosen.agentId]?.daily || 0) - (mandates[chosen.agentId]?.spent || 0)))}</strong></div>
              {chosen.decision === 'HOLD' && !chosen.final
                ? <div className="review-actions"><button className="button button-danger-outline" onClick={() => onResolve(chosen, false)}>Decline request</button><button className="button button-primary" onClick={() => onResolve(chosen, true)}><Check size={15} />Approve request</button></div>
                : <div className="review-resolved"><CheckCircle2 size={15} />Decision recorded as {(chosen.final || chosen.decision).toLowerCase()} in this simulation.</div>}
            </>;
          })() : <div className="review-placeholder"><CreditCard size={26} /><strong>Select a request</strong><span>Choose an item in the review queue to inspect its evidence.</span></div>}
        </section>
      </div>

      <section className="panel timeline-panel">
        <div className="panel-heading"><div><h2>Agent activity timeline</h2><p>Recent identity checks, policy decisions, and approvals</p></div><button className="text-button" onClick={onExportAudit}>Export audit log <ArrowRight size={14} /></button></div>
        <div className="timeline">
          {timelineItems.map((tx, index) => <div className="timeline-row" key={tx.id}>
            <div className="timeline-track"><span className={`timeline-marker marker-${tx.decision.toLowerCase()}`}>{tx.decision === 'APPROVED' ? <Check size={12} /> : tx.decision === 'HOLD' ? <Clock3 size={12} /> : <X size={12} />}</span>{index < timelineItems.length - 1 && <i />}</div>
            <span className="timeline-time">{tx.time}</span>
            <span className="timeline-description"><strong>{tx.agent}</strong> requested <b>{inr(tx.amount)}</b> at <b>{tx.merchant}</b><small>{tx.reason}</small></span>
            <DecisionBadge decision={tx.decision} />
            <code>{tx.id}</code>
          </div>)}
        </div>
      </section>
    </div>
  );
}

function Models({ threshold, setThreshold, notify }) {
  return (
    <div className="page models-page">
      <SectionTitle title="KYA model benchmarks & architecture" description="See how behavioral signals inform decisions—without replacing identity or mandate controls." action={<Badge tone="neutral">ILLUSTRATIVE DATA</Badge>} />
      <div className="model-note"><span><Sparkles size={15} /></span><p><strong>Synthetic evaluation set.</strong> The metrics and curves below are sample values for this local prototype—not production performance claims.</p><Badge tone="warning">NOT PRODUCTION DATA</Badge></div>
      <div className="benchmark-layout">
        <section className="panel benchmark-panel">
          <div className="panel-heading"><div><h2>Detection performance</h2><p>Precision and recall across score thresholds</p></div><span className="model-version">ISOLATION FOREST <b>v1.4</b></span></div>
          <div className="benchmark-chart">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={benchmarkData} margin={{ top: 16, right: 18, left: -15, bottom: 0 }}>
                <CartesianGrid stroke="#252b27" vertical={false} />
                <XAxis dataKey="threshold" axisLine={false} tickLine={false} tick={{ fill: '#8d9589', fontSize: 11 }} dy={9} label={{ value: 'RISK SCORE THRESHOLD', position: 'insideBottom', offset: -3, fill: '#697066', fontSize: 9 }} />
                <YAxis domain={[0, 100]} axisLine={false} tickLine={false} tick={{ fill: '#8d9589', fontSize: 11 }} />
                <Tooltip content={<ChartTooltip />} />
                <Area type="monotone" dataKey="precision" name="Precision" stroke="#c7f36b" strokeWidth={2} fill="#c7f36b" fillOpacity={0.08} />
                <Area type="monotone" dataKey="recall" name="Recall" stroke="#e5ae59" strokeWidth={2} fill="#e5ae59" fillOpacity={0.04} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="benchmark-stats"><div><span>Precision</span><strong>89.2<small>%</small></strong><small>Share of flags that are relevant</small></div><div><span>Recall</span><strong>78.4<small>%</small></strong><small>Share of anomalies detected</small></div><div><span>False positive rate</span><strong>6.8<small>%</small></strong><small>Illustrative validation set</small></div><div><span>Median latency</span><strong>84<small>ms</small></strong><small>Local simulation only</small></div></div>
        </section>

        <section className="panel threshold-panel">
          <div className="panel-heading"><div><h2>Step-up threshold</h2><p>Current local evaluation policy</p></div><SlidersHorizontal size={16} className="muted-icon" /></div>
          <div className="threshold-number"><strong>{threshold}</strong><span>/100 <small>risk score</small></span></div>
          <input className="threshold-range" aria-label="Step-up risk threshold" type="range" min="25" max="85" step="5" value={threshold} onChange={(event) => setThreshold(Number(event.target.value))} />
          <div className="range-labels"><span>More sensitive</span><span>Fewer reviews</span></div>
          <p className="threshold-help">Scores at or above this level require step-up review. Hard identity and mandate rules always apply first.</p>
          <button className="button button-subtle threshold-reset" onClick={() => { setThreshold(55); notify('Default step-up threshold restored to 55.'); }}><RefreshCw size={14} />Restore default</button>
        </section>
      </div>

      <section className="panel architecture-panel">
        <div className="panel-heading"><div><h2>Decision architecture</h2><p>Independent controls combine into one explainable outcome.</p></div><Badge tone="good" dot>DETERMINISTIC GUARDRAILS</Badge></div>
        <div className="architecture-flow">
          <div className="architecture-input"><span><Code2 size={16} /></span><strong>Payment intent</strong><small>Agent · merchant · amount</small></div>
          <ArrowRight size={17} className="architecture-arrow" />
          <div className="architecture-node"><span className="node-icon node-identity"><Fingerprint size={17} /></span><strong>Identity</strong><small>Signed agent key</small><Badge tone="good">VERIFY</Badge></div>
          <ArrowRight size={17} className="architecture-arrow" />
          <div className="architecture-node"><span className="node-icon node-mandate"><LockKeyhole size={17} /></span><strong>Mandate</strong><small>Hard policy rules</small><Badge tone="good">ENFORCE</Badge></div>
          <ArrowRight size={17} className="architecture-arrow" />
          <div className="architecture-node"><span className="node-icon node-risk"><Activity size={17} /></span><strong>Risk model</strong><small>Behavioral signal</small><Badge tone="warning">SCORE</Badge></div>
          <ArrowRight size={17} className="architecture-arrow" />
          <div className="architecture-output"><span><ShieldCheck size={18} /></span><strong>Decision</strong><small>Allow · hold · reject</small></div>
        </div>
        <div className="architecture-foot"><span><LockKeyhole size={13} />Risk scores cannot override a failed identity or mandate check.</span><button className="text-button" onClick={() => notify('Architecture is an illustrative client-side model. No external service is connected.')}>About this model <ArrowRight size={13} /></button></div>
      </section>

      <section className="panel signal-panel">
        <div className="panel-heading"><div><h2>Decision signal contribution</h2><p>Illustrative feature contributions from a synthetic validation sample</p></div><span className="chart-legend"><span><i className="legend-requests" />Normal</span><span><i className="legend-blocked" />Anomalous</span></span></div>
        <div className="signal-chart">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={[{ signal: 'Spend pattern', normal: 16, flagged: 73 }, { signal: 'Merchant novelty', normal: 10, flagged: 66 }, { signal: 'Time of day', normal: 8, flagged: 51 }, { signal: 'Mandate drift', normal: 5, flagged: 82 }]} margin={{ top: 10, right: 14, left: -18, bottom: 0 }}>
              <CartesianGrid stroke="#252b27" vertical={false} />
              <XAxis dataKey="signal" axisLine={false} tickLine={false} tick={{ fill: '#8d9589', fontSize: 11 }} dy={8} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: '#8d9589', fontSize: 11 }} />
              <Tooltip content={<ChartTooltip />} />
              <Bar dataKey="normal" name="Normal" fill="#8d9589" radius={[3, 3, 0, 0]} barSize={13} />
              <Bar dataKey="flagged" name="Anomalous" fill="#e5ae59" radius={[3, 3, 0, 0]} barSize={13} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
