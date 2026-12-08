# AgentShield

AgentShield is a responsive, client-side KYA prototype for inspecting and governing autonomous payment intents. All example data is illustrative; the app does not connect to bank accounts or payment services.

## Run locally

```sh
npm install
npm run dev
```

Create a production bundle with `npm run build`.

## Prototype views

- **Security overview** — agent posture, sample request activity, and requests needing review.
- **Live attack simulator** — four prepared scenarios and a custom payload builder evaluated through identity, mandate, behavioral risk, and decision stages.
- **Agent mandate manager** — adjust spending caps, daily budgets, merchant scope, and authorized hours; revoke or restore access.
- **Transaction approval centre** — resolve held requests and inspect the agent activity timeline.
- **KYA model benchmarks & architecture** — illustrative benchmark charts, a configurable step-up threshold, and the decision flow.

The prototype uses React, Vite, Recharts, and Lucide icons. Decisions, approvals, and mandate state are held in browser memory and reset on reload.
