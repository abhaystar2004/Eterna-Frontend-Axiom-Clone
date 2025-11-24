# Technical Documentation

## Table of Contents
1. [Architecture Overview](#architecture-overview)
2. [Improved Mock API & Real-Time Simulation](#improved-mock-api--real-time-simulation)
3. [Column Update Logic & Animations](#column-update-logic--animations)
4. [Performance and UX Improvements](#performance-and-ux-improvements)
5. [Further Notes & Best Practices](#further-notes--best-practices)
6. [API Reference](#api-reference)
7. [Type System](#type-system)

---

## Architecture Overview

- **UI:** Next.js 16, TypeScript, Tailwind CSS.
- **State Management:** Redux Toolkit (UI state, price flashes), TanStack React Query v5 (server/paginated data).
- **Component Organization:**  
  - *features*: `TokenCardGrid`, `TokenColumn`, `TokenCard`  
  - *ui*: Custom atomic UI, extensible per design.
- **Live Simulation:** Custom `useWebSocketMock` simulates random price movement.
- **Infinite Offscreen Scroll:** Purpose-built for performant infinite paged rendering with per-column, per-status logic.

---

## Improved Mock API & Real-Time Simulation

**Motivation:**  
True live markets show _random_ token activity—not "all tokens at once" or fixed-number-per-tick updates. Our mock uses probability per token, per interval.

**Location:**  
- Mock data: `src/lib/mockData.ts`
- WebSocket update generator: `src/hooks/useWebSocketMock.ts`

**How it works:**
- On load, every token in any column gets a unique, persistent price (see the `tokenPriceHistory` DSL).
- Every 200ms (configurable), each token has a set probability (e.g. 15%) to update.
- Each update randomly bumps up or down by 0–10% for realistic volatility.
- All columns (`new`, `final-stretch`, `migrated`) participate, as status-matching bugs were fixed (e.g., `'final-stretch'` not `'finalstretch'`).

**Randomness, Warmup, and Burst-Smoothing:**
- On start, token updates are spread using interval scheduling and progressive activation, so animation frequency *ramps up to normal* to avoid early "flicker storms."
- The per-token random update probability is stable throughout use, giving ongoing organic market movement.

**Code logic (simplified):**
```ts
setInterval(() => {
  for (const column of ['new', 'final-stretch', 'migrated']) {
    const tokens = getTokensFromReactQuery(column);
    tokens.forEach(token => {
      if (Math.random() < dynamicProbability()) {
        updateMockTokenPrice(token);
        dispatchReduxFlash(token.id);
        updateReactQueryCache(token);
      }
    });
  }
}, 200ms);