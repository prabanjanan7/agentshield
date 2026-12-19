# AgentShield KYA

Frontend-only banking security simulation with Consumer, Bank Admin and Operator workspaces.

## Run
Requires Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev
```

Open the Vite URL printed in the terminal. Run `npm test` for decision engine tests and `npm run build` for a production build.

## Demo
1. In Consumer, inspect My AI Agents and edit a mandate.
2. Open Simulator and run Normal, Review and Violation presets. Select Shopping Assistant for the default presets.
3. Open Approvals to approve or reject a held payment.
4. Switch to Operator to investigate a rejected transaction and resolve the incident.
5. Switch to Bank Admin to inspect the registry, policy and decision history.
6. Freeze an agent in Consumer and submit another request to see rejection.
7. Reset restores the initial sample data.

## Limitations
All identities, payment processing and security checks are simulated in the browser. Local storage persists demo data on this browser. Role switching is for demonstration and provides no authentication or authorization boundary. No bank API or trained model is connected.
