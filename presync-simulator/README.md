# PreSync Simulator

A web-based simulator demonstrating how **predictive autoscaling** outperforms **reactive autoscaling** when responding to traffic spikes in Kubernetes environments.

**🔗 Live:** [presync-simulator.vercel.app](https://presync-simulator.vercel.app)

---

## Overview

PreSync Simulator lets you see side-by-side how two different autoscaling strategies respond to the same traffic pattern:

- **Reactive (Standard HPA)**: Waits for load to increase, then scales up after the fact. Often too late.
- **Predictive (PreSync)**: Anticipates the spike and scales proactively. Faster response, fewer violations.

The simulation is **entirely client-side**—no backend, no API calls, no data collection. Just pure simulation logic in TypeScript.

---

## Quick Start

### Local Development

```bash
cd presync-simulator
npm install
npm run dev
```

Then open [http://localhost:5173](http://localhost:5173).

### Build for Production

```bash
npm run build
```

Output is in `dist/`. Deploy to Vercel, Netlify, or any static host.

### Run Tests

```bash
npm run test              # Run all tests
npm run test:coverage     # With coverage report
npm run e2e               # Playwright E2E tests
npm run lighthouse        # Lighthouse audit
```

---

## Architecture

### Folder Structure

```
src/
├── engine/                 # Pure TypeScript, zero React imports
│   ├── prng.ts            # Seeded PRNG (deterministic)
│   ├── workload.ts        # Traffic spike generator
│   ├── reactive.ts        # Standard HPA logic
│   ├── predictive.ts      # Predictive HPA (TFT surrogate)
│   ├── metrics.ts         # Lead time, SLA violations, pod count history
│   ├── index.ts           # Public API: runSimulation()
│   └── __tests__/         # Unit tests (95%+ coverage)
│
├── components/            # Stateless UI primitives
│   ├── Button.tsx
│   ├── Card.tsx
│   ├── ErrorBoundary.tsx  # React error boundary with fallback
│   └── ...
│
├── features/              # Page-level feature components
│   ├── Hero.tsx           # Hero banner
│   ├── ScenarioPicker.tsx # Scenario selection UI
│   ├── SimulationStage.tsx # Timeline visualization
│   ├── ResultsSummary.tsx # Outcome metrics
│   ├── HowItWorks.tsx     # Explanation panel
│   ├── Glossary.tsx       # Term definitions
│   ├── NotFound.tsx       # 404 page
│   └── ...
│
├── context/               # State management
│   └── SimulationContext.tsx
│
├── hooks/                 # Custom React hooks
│   ├── useKeyboardNavigation.ts
│   ├── usePrefersReducedMotion.ts
│   └── ...
│
├── content/               # User-facing strings (no hardcoding)
│   ├── glossary.json
│   ├── scenarios.json
│   └── ...
│
├── styles/                # Tailwind, design tokens
│   └── index.css
│
├── App.tsx                # Root component (wrapped with ErrorBoundary)
├── main.tsx               # Entry point
└── analytics.ts           # Plausible integration (env-gated)
```

### Key Design Decisions

1. **Engine is pure TypeScript**—no React, no side effects, fully testable.
2. **PRNG is seeded**—same seed → identical timeline every run, every browser.
3. **CSP headers are strict**—no `unsafe-inline`, self-hosted fonts, no external scripts except Plausible (opt-in).
4. **Components are presentational**—UI is a view of the engine state; all logic lives in `src/engine/`.
5. **No backend**—all simulation runs in the browser. If persistence is needed later, use localStorage only.

---

## How the Simulation Works

### The Core Algorithm

1. **Generate Traffic**: `workload.ts` creates a synthetic traffic pattern (baseline + spike).
2. **Run Reactive HPA**: `reactive.ts` simulates standard Kubernetes HPA.
   - Reacts to observed CPU/memory **after** load increases.
   - Scales up with a lag (e.g., 1–2 minutes).
   - Often overshoots or undershoots.
3. **Run Predictive HPA**: `predictive.ts` uses a TFT-inspired surrogate model.
   - Predicts the spike **before** it happens.
   - Scales proactively, well ahead of time.
   - Minimizes overshoot and violations.
4. **Compute Metrics**:
   - Lead time: how quickly each strategy scaled.
   - SLA violations: requests that exceeded the target latency.
   - Pod count over time.

### Example Flow

```
t=0s     Spike begins (traffic doubles)
         ↓
         [Reactive] – detecting load, still scaling up
         [Predictive] – already scaled; handling load smoothly
         ↓
t=30s    [Reactive] – still catching up
         [Predictive] – at steady state
         ↓
t=60s    [Reactive] – finally scaled; many SLA violations occurred
         [Predictive] – no violations; preemptive scaling paid off
```

### Simulation Parameters

You can customize:
- **Traffic pattern**: baseline requests/sec, spike magnitude, spike duration
- **Pod capacity**: how many requests each pod handles
- **Target latency**: SLA threshold (default 200ms)
- **Scale-up/down delays**: how fast autoscalers react

See `src/content/scenarios.json` for preset configurations.

---

## Adding a New Scenario

Scenarios are defined in `src/content/scenarios.json`. Each scenario specifies a traffic pattern and HPA settings.

### 1. Define the Scenario

Edit `src/content/scenarios.json`:

```json
{
  "id": "midnight-spike",
  "name": "Midnight Spike",
  "description": "Sudden 10x spike at midnight (e.g., batch job wake-up)",
  "workloadConfig": {
    "baselineRPS": 100,
    "spikeMagnitude": 10,
    "spikeDurationSec": 120,
    "spikeTriggerSec": 60
  },
  "hpaConfig": {
    "targetLatencyMs": 200,
    "maxPodsReactive": 50,
    "maxPodsPredictive": 50,
    "scaleUpDelayReactive": 60,
    "scaleUpDelay​Predictive": 15
  }
}
```

### 2. Update the Scenario Picker

The UI automatically loads scenarios from `scenarios.json`. No code changes needed—just add the JSON.

### 3. Test Your Scenario

Run the simulator locally:
```bash
npm run dev
```
Pick your scenario from the dropdown, hit Play, and observe the results.

### 4. Verify Metrics

Check the **Results Summary** panel:
- **Lead time**: time to reach steady state
- **SLA violations**: count + % of requests over latency budget
- **Peak pods**: max instance count during spike

If metrics don't match expectations, adjust `workloadConfig` and `hpaConfig`.

---

## Limitations & Disclaimers

### Simulation Model

This simulator uses a **synthetic traffic model** and **simplified HPA logic**. Real-world production systems are far more complex.

#### Known Simplifications

1. **Traffic Pattern**: Synthetic sine-wave spike, not real traffic (which is chaotic and bursty).
2. **Pod Capacity**: Assumes all pods have identical capacity. Real pods degrade under load.
3. **Latency Model**: Linear relationship between load and latency. Real systems have complex interaction effects.
4. **Predictive Model**: Uses a TFT-inspired surrogate, not an actual trained ML model. Production PreSync uses real LSTM forecasting on historical metrics.
5. **Kubernetes Overhead**: Does not model API server lag, scheduler queue, or image pull times.
6. **Network Variance**: Ignores network jitter, packet loss, and DNS resolution delays.

#### Not Measured Production Data

**All numbers in this simulator are computed outputs, not measured production metrics.**

- Do not use these numbers to make business decisions.
- Do not quote them in presentations as "proven performance gains."
- Use this simulator to **understand the concept**, not to validate the claims.

### Browser Compatibility

- **Requires ES2020+**. Modern browsers (Chrome 90+, Firefox 88+, Safari 14+, Edge 90+).
- **Requires JavaScript enabled**. The app is entirely client-side.

### Performance

- **Bundle Size**: ~63 KB gzipped (core JS + CSS). Recharts (lazy-loaded) adds ~40 KB.
- **Simulation Speed**: Runs in a few milliseconds on modern hardware.
- **Memory**: Minimal; simulation data is discarded after results display.

### Privacy & Analytics

- **No data collection by default** (Plausible opt-in via `VITE_PLAUSIBLE_ENABLED=true`).
- **No external API calls** except optional Plausible analytics.
- **No authentication or sign-up** required.
- **No localStorage** unless you explicitly add persistence features.

---

## Customization & Extension

### Adding a New Metric

1. Open `src/engine/metrics.ts`.
2. Add a function that computes your metric from the simulation state.
3. Export it from `src/engine/index.ts`.
4. Import and display in a React component (e.g., `src/features/ResultsSummary.tsx`).

Example:

```typescript
// src/engine/metrics.ts
export function computePodEfficiency(
  timeline: SimulationTimeline,
  totalRequests: number
): number {
  const totalCapacity = timeline.podCounts.reduce((sum, count) => sum + count * POD_CAPACITY, 0)
  return totalRequests / totalCapacity
}
```

### Changing the Predictive Model

The predictive HPA uses a simplified TFT surrogate in `src/engine/predictive.ts`. To experiment:

1. Modify the forecast function in `predictive.ts`.
2. Run tests to ensure coverage stays above 95%.
3. Observe changes in the UI.

**Note**: For production, train a real LSTM on your historical metrics.

### Styling & Theme

All colors use Tailwind utility classes and design tokens in `src/styles/index.css`. To change the theme:

1. Update color tokens in `tailwind.config.ts`.
2. Rebuild with `npm run build`.

Supports light and dark modes via the `dark` class on `<html>`.

---

## Deployment

### Vercel (Recommended)

1. Push to GitHub.
2. Connect repo to Vercel.
3. Set environment variables:
   - `VITE_PLAUSIBLE_ENABLED`: `true` or `false`
   - `VITE_PLAUSIBLE_DOMAIN`: your domain (e.g., `presync.example.com`)
4. Deploy.

Vercel handles:
- Automatic deployments on push.
- Preview URLs on pull requests.
- Edge caching and global CDN.
- Automatic CSP headers (from `vercel.json`).

### Netlify

1. Push to GitHub.
2. Connect repo to Netlify.
3. Build command: `npm run build`
4. Publish directory: `dist`
5. Set environment variables (same as Vercel).

Netlify handles:
- Automatic deployments.
- Preview URLs on PRs.
- Site analytics (optional).

### Manual / Self-Hosted

```bash
npm run build
# Output is in dist/
# Serve dist/ as a static site with:
# - CSP headers (see vercel.json or netlify.toml)
# - Gzip compression enabled
# - Cache-Control: immutable for /assets/
```

---

## Development

### Testing

```bash
# Unit tests (engine + components)
npm run test

# Coverage report
npm run test:coverage

# E2E tests (Playwright)
npm run e2e

# Lighthouse audit
npm run lighthouse
```

### Type Safety

```bash
npm run type-check
```

Strict TypeScript (`strict: true`) with zero `any` types.

### Linting

```bash
npm run lint
```

ESLint + Prettier, configured in `.eslintrc.cjs` and `.prettierrc`.

### CI/CD

GitHub Actions runs:
1. ESLint + type check
2. Unit tests + coverage
3. Build
4. E2E tests
5. Lighthouse audit
6. Deploy to Vercel (on main push) or preview (on PR)

See `.github/workflows/ci-cd.yml`.

---

## Stack

| Layer | Choice |
|-------|--------|
| **Language** | TypeScript (strict mode, no `any`) |
| **Framework** | React 18 |
| **Build** | Vite |
| **Styling** | Tailwind CSS |
| **Charts** | Recharts (lazy-loaded) |
| **Testing** | Vitest + React Testing Library + Playwright |
| **Runtime** | Browser only (no backend) |
| **Analytics** | Plausible (opt-in, privacy-first) |
| **Deployment** | Vercel / Netlify |

---

## License

MIT. See [LICENSE](../LICENSE).

---

## Contributing

Found a bug or have an idea? Open an issue or submit a PR. Please ensure:

- Tests pass: `npm run test`
- Coverage is maintained: `npm run test:coverage`
- Types are correct: `npm run type-check`
- Code is formatted: `npm run lint`

---

## FAQ

**Q: Is this a real Kubernetes HPA comparison?**
A: No. It's a simplified simulation for educational purposes. Real HPAs have many more factors (node limits, cluster autoscaling, custom metrics, etc.).

**Q: Can I use this in a presentation?**
A: Yes! Just include the disclaimer: "Simulated model for illustration. Not measured production data."

**Q: Can I modify the simulator for my company?**
A: Yes, it's MIT-licensed. Fork, customize, and deploy.

**Q: Why no backend?**
A: Pure simulation—no need for it. If you need to store results or accept user data, add a backend and use `localStorage` as a bridge.

**Q: How do I enable analytics?**
A: Set `VITE_PLAUSIBLE_ENABLED=true` and `VITE_PLAUSIBLE_DOMAIN=your-domain.com` during build.

**Q: Can I remove Recharts to shrink the bundle?**
A: Yes. The simulator works with static tables. See `src/features/ResultsSummary.tsx`.

---

## Support

- **Issue tracker**: [GitHub Issues](https://github.com/yourorg/presync-simulator/issues)
- **Email**: support@presync.io
- **Docs**: [presync-simulator.vercel.app](https://presync-simulator.vercel.app)

---

**Last Updated:** November 2026
