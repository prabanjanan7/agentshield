# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Agent owners need to understand and control what an AI agent can do with money. Bank administrators and security operators need to review risky requests, inspect decision evidence, and understand model behavior.

## Product Purpose

AgentShield helps people evaluate and govern autonomous financial actions before they are trusted. Success means a user can see why a request is allowed, held, or rejected and can change the mandate that governs the next request.

## Positioning

The product evaluates agent identity, explicit spending mandates, and behavioral risk together, then presents the decision and its evidence in one reviewable workflow.

## Operating Context

Users manage agent mandates, submit example payment intents to a local simulator, review approval requests and activity, and inspect model benchmarks and architecture.

## Capabilities and Constraints

The prototype has five views: Security Overview, Live Attack Simulator, AI Agent Mandate Manager, Transaction Approval Centre with Agent Activity Timeline, and KYA Model Benchmarks & Architecture. The simulator includes four prepared scenarios and a custom payload builder, evaluates against the current mandate, shows a four-stage KYA pipeline, decision, trust score, latency, rule breakdown, and request/response JSON, and updates local activity and approvals. Mandate changes and access revocation affect later evaluations immediately. All state and benchmark examples are local and illustrative; no banking credentials, real accounts, or financial services are connected.

## Brand Commitments

The product is named AgentShield. The requested visual system is deep obsidian with no purple-blue gradients.

## Evidence on Hand

The repository's original standalone `index.html` demonstrates browser-side agent registration, mandate rules, transaction simulation, approvals, incident records, and audit evidence. It does not provide production service integrations or real-world benchmark data.

## Product Principles

- Make every simulated financial decision explainable.
- Keep identity and mandate controls distinct from model risk signals.
- Let users test a policy change before relying on it.
- Keep the prototype clearly separated from real banking services.

## Accessibility & Inclusion

The interface must work responsively on desktop and mobile, with visible keyboard focus and reduced-motion support.
