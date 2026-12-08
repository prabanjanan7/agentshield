---
name: AgentShield
description: Local KYA console for testing and governing autonomous payment intents.
colors:
  primary: "#c7f36b"
  primary-panel: "#1b2415"
  primary-border: "#49543a"
  primary-text: "#d0ef9b"
  primary-overlay-light: "#c7f36b12"
  primary-overlay-medium: "#c7f36b14"
  primary-overlay-strong: "#c7f36b1c"
  primary-deep: "#283617"
  secondary: "#e5ae59"
  secondary-panel: "#241c12"
  secondary-border: "#59472c"
  secondary-text: "#f0d39a"
  secondary-deep: "#362916"
  tertiary: "#e07a5f"
  tertiary-panel: "#281814"
  tertiary-border: "#59382e"
  tertiary-text: "#f0ad98"
  tertiary-deep: "#3a211b"
  success: "#81d99a"
  success-border: "#344b35"
  success-text: "#9bd5a2"
  neutral-bg: "#0a0c0b"
  neutral-deep: "#0d100e"
  neutral-surface: "#101310"
  neutral-raised: "#151915"
  neutral-soft: "#1b201a"
  neutral-hover: "#20251f"
  neutral-text: "#e8ebe4"
  neutral-text-strong: "#eff2e9"
  neutral-muted: "#8d9589"
  neutral-muted-strong: "#aeb5a8"
  neutral-dim: "#697066"
  neutral-border: "#282d27"
  neutral-border-strong: "#343a32"
  shadow-tooltip: "#0007"
  shadow-toast: "#0008"
  shadow-backdrop: "#0009"
typography:
  display:
    fontFamily: "Segoe UI, system-ui, sans-serif"
    fontSize: "clamp(22px, 2vw, 27px)"
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: "-0.8px"
  body:
    fontFamily: "Segoe UI, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "ui-monospace, Cascadia Code, monospace"
    fontSize: "9px"
    fontWeight: 400
    letterSpacing: "0.03em"
  scale:
    micro: "6px"
    2xs: "7px"
    xs: "8px"
    sm: "9px"
    ui: "10px"
    ui-plus: "10.5px"
    ui-large: "11px"
    ui-wide: "11.5px"
    title-sm: "12px"
    body: "13px"
    title-md: "14px"
    title-lg: "15px"
    brand: "17px"
    metric-sm: "20px"
    heading-sm: "22px"
    heading: "27px"
    score: "43px"
rounded:
  xs: "2px"
  2xs: "3px"
  sm: "4px"
  control: "5px"
  md: "6px"
  lg: "7px"
  xl: "8px"
  xxl: "10px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.neutral-surface}"
    rounded: "{rounded.control}"
    padding: "0 12px"
    height: "35px"
  button-subtle:
    backgroundColor: "{colors.neutral-raised}"
    textColor: "{colors.neutral-text}"
    rounded: "{rounded.control}"
    padding: "0 12px"
    height: "35px"
  panel:
    backgroundColor: "{colors.neutral-surface}"
    textColor: "{colors.neutral-text}"
    rounded: "{rounded.lg}"
    padding: "16px"
  input:
    backgroundColor: "{colors.neutral-bg}"
    textColor: "{colors.neutral-text}"
    rounded: "{rounded.sm}"
    padding: "0 10px"
    height: "34px"
---

# Design System: AgentShield

## Overview

**Creative North Star: "The Authorization Ledger"**

AgentShield is a compact operations console: every section should help someone trace a simulated money movement back to an identity, a mandate, and a risk signal. Information is dense but ordered; values and states are easy to scan, while explanatory copy stays close to the control it describes.

The built system uses a deep obsidian foundation with a sharp citron authorization color and separate amber and rust risk states. The requested visual constraint is explicit: no purple-blue gradients. Panels use tonal separation and fine rules rather than glow or decorative glass.

**Key Characteristics:**
- Transaction-first, tabular information hierarchy.
- Citron for active and allowed states; amber for review; rust for denial.
- Technical labels use mono; interface copy stays in a system sans stack.
- Example data and model metrics are identified as simulated.

## Colors

An obsidian neutral field carries one bright citron accent, with amber and rust reserved for risk and decision states.

### Primary
- **Authorization Citron** (#c7f36b): Primary actions, active navigation, and positive emphasis.

### Secondary
- **Signal Amber** (#e5ae59): Review states, step-up requests, and caution signals.

### Tertiary
- **Policy Rust** (#e07a5f): Rejected, revoked, or destructive states.

### Neutral
- **Obsidian** (#0a0c0b): Page background.
- **Console Surface** (#101310): Main panels and metric groups.
- **Raised Surface** (#151915): Inputs and secondary controls.
- **Paperless Text** (#e8ebe4): Primary copy on dark surfaces.
- **Muted Sage** (#8d9589): Supporting labels and descriptions.
- **Rule Line** (#282d27): Panel borders, separators, and table rules.

### Named Rules
**The Decision-State Rule.** Citron, amber, and rust have distinct meanings; never use them interchangeably for decoration.

**The Obsidian Rule.** Keep primary surfaces in the dark neutral family and retain high-contrast text. Do not introduce purple-blue gradients.

## Typography

**Display Font:** Segoe UI (with system-ui, sans-serif fallbacks)  
**Body Font:** Segoe UI (with system-ui, sans-serif fallbacks)  
**Label/Mono Font:** ui-monospace (with Cascadia Code, monospace fallbacks)

**Character:** System sans keeps dense controls familiar and compact. Monospaced type is reserved for measurements, identifiers, and technical labels.

### Hierarchy
- **Display** (600, clamp(22px, 2vw, 27px), 1.15): View titles.
- **Title** (600, 12–15px): Panel headings and prominent values.
- **Body** (400, 13px base): Interface copy and descriptions.
- **Label** (400–600, 7–10px): Table headers, statuses, code, and measurements; uppercase mono is for short technical labels only.

### Named Rules
**The Data-First Type Rule.** Use mono only for identifiers, measured values, and compact technical labels—not as a general “cyber” costume.

## Layout

The desktop shell uses a fixed 246px navigation rail and a fluid content region. The header remains sticky; content is capped at 1570px and uses a 35px page gutter, with a tighter 23px gutter below 1220px. Main work areas use two-column layouts where a review surface benefits from a persistent evidence area. At 980px, those areas stack; below 720px, the sidebar becomes a drawer and the content gutter contracts to 16px. At 460px, forms and approval summaries prioritize single-column reading.

The spacing rhythm clusters controls at 4–12px, separates panels by 14px, and uses 16–24px for panel and page-level breathing room. Tables remain horizontally scrollable when their columns cannot fit.

## Elevation & Depth

The interface is flat by default. Depth comes from changes between obsidian surface tones and thin borders, not card shadows. Soft, offset shadows are reserved for transient feedback such as the toast and data tooltip. Focus is communicated with a visible citron outline.

### Named Rules
**The Flat-By-Default Rule.** Keep panels flush to the page's tonal layers; do not add ambient shadows or colored halos to static content.

## Shapes

Controls and containers use compact, nearly square corners: 4px for fields and badges, 5–6px for controls, and 7px for panels. Borders are thin and low-contrast at rest, increasing contrast on hover or focus. Avatars and pipeline progress markers are the exceptions, using circles to signal identity and sequence.

## Components

### Buttons
- **Shape:** Compact 4–5px radius.
- **Primary:** Citron fill with near-black text; 35px minimum height and 12px horizontal padding.
- **Hover / Focus:** Slightly lighter fill on hover; visible 2px citron focus outline.
- **Secondary / Ghost / Tertiary:** Raised neutral fill or transparent text action; destructive actions use rust text and border.

### Chips
- **Style:** Short mono labels on dark tinted surfaces with a 1px semantic border.
- **State:** Green for allowed/active, amber for review, rust for rejected/revoked; selected scenarios gain a clearer citron border.

### Cards / Containers
- **Corner Style:** 7px panels with 1px neutral border.
- **Background:** `neutral-surface` on the page background; raised controls use `neutral-raised`.
- **Shadow Strategy:** Flat; see Elevation & Depth.
- **Border:** Neutral rule line, strengthened for selected or stateful items.
- **Internal Padding:** 12–18px according to content density.

### Inputs / Fields
- **Style:** 34px dark field with a thin neutral border and 4px radius.
- **Focus:** Border shifts toward citron with a subtle two-pixel focus ring.
- **Error / Disabled:** Destructive and disabled states retain their semantic color and clear affordance.

### Navigation
- **Style:** Fixed dark rail on desktop with small system icons and 11.5px labels.
- **Active:** Raised neutral tint, citron text/icon, and a restrained border.
- **Mobile:** Collapses into a left-side drawer opened by a visible menu control.

### Decision Pipeline
Four linked stages—identity, mandate, risk signal, decision—use circular state markers and a thin progress connector. Active and completed states are distinct; reduced-motion preference disables animation.

## Do's and Don'ts

### Do:
- **Do** keep data, controls, and decision evidence in the same visual context.
- **Do** label benchmark values as illustrative whenever they could be mistaken for production results.
- **Do** use the semantic status colors consistently.
- **Do** preserve keyboard focus and reduced-motion behavior.

### Don't:
- **Don't** use purple-blue gradients, gradients as text, or decorative glass.
- **Don't** let model risk override a failed identity or mandate rule.
- **Don't** present the local prototype as a connected banking service.
