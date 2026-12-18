# PreSync Simulator — Testing Quick Reference

## Run All Tests

```bash
# Unit tests + property tests (Vitest)
npm run test

# Watch mode (re-run on changes)
npm run test:watch

# Interactive UI
npm run test:ui

# Coverage report
npm run coverage
```

## Test Commands

| Command | Purpose | Time |
|---------|---------|------|
| `npm run test` | Run all unit + property tests | ~13s |
| `npm run test:watch` | Watch mode | - |
| `npm run test:ui` | Interactive UI browser | - |
| `npm run coverage` | Coverage report | ~15s |
| `npm run e2e` | Playwright E2E (headless) | ~5-10m |
| `npm run e2e:ui` | Playwright UI mode | - |
| `npm run e2e:debug` | Playwright inspector | - |
| `npm run e2e:report` | View HTML report | - |

## Test Structure

### Unit Tests (105 tests)
**Location:** `src/engine/__tests__/`

```
prng.test.ts           → PRNG determinism
workload.test.ts       → Traffic generation
cluster.test.ts        → Pod lifecycle
reactive.test.ts       → Reactive HPA policy
predictive.test.ts     → Predictive HPA policy
metrics.test.ts        → Metric calculations
simulation.test.ts     → End-to-end simulation
scenarios/**/*.test.ts → Scenario variants
```

### Property-Based Tests (11 tests)
**Location:** `src/engine/__tests__/properties.test.ts`

Fast-check randomized tests verifying invariants:
- Determinism (same seed → identical output)
- Bounds (min ≤ N ≤ max replicas)
- Arithmetic (Total = Ready + Starting)
- Response time limits

### Component Tests (24 tests)
**Location:** `src/components/__tests__/`

React Testing Library for:
- ScenarioPicker: 8 tests
- PlaybackControls: 12 tests
- AdvancedSettings: 4 tests

### E2E Tests (18 tests)
**Location:** `e2e/simulation.spec.ts`

Playwright scenarios:
- Scenario selection → results flow
- Playback controls
- Advanced settings
- Results page actions
- Mobile responsiveness
- Keyboard navigation

### Visual Regression (10 tests)
**Location:** `e2e/visual.spec.ts`

Screenshots of:
- Light/dark themes
- Desktop/mobile/tablet viewports
- Key UI sections (controls, pods, results)

## Coverage Targets

| Target | Current | Status |
|--------|---------|--------|
| Engine line coverage | 95%+ | ✅ Achieved |
| Engine branch coverage | 80%+ | ✅ Achieved |
| Total tests passing | 100% | ✅ 158/158 |
| Property test runs | 430+ | ✅ All pass |

## Common Test Workflows

### Run specific test file
```bash
npm run test -- src/engine/__tests__/prng.test.ts
```

### Run tests matching pattern
```bash
npm run test -- determinism
npm run test -- reactive
```

### Watch specific file
```bash
npm run test:watch -- src/engine/__tests__/simulation.test.ts
```

### Run E2E with specific browser
```bash
npx playwright test e2e/simulation.spec.ts --project=chromium
```

### Debug E2E test
```bash
npm run e2e:debug
# Opens Playwright inspector, step through tests
```

## Troubleshooting

### "Cannot find module" errors
```bash
# Clean install
rm -rf node_modules package-lock.json
npm install
```

### Property tests fail on new machine
- Property-based tests use randomization
- If a test fails, the seed is logged
- Rerun to verify it's not flaky

### Visual snapshots don't match
```bash
# Update snapshots after verified visual changes
npm run e2e -- --update-snapshots
```

### E2E tests time out
- Ensure dev server is running: `npm run dev`
- Check network connection
- Increase timeout: `npm run e2e -- --timeout=60000`

## Writing New Tests

### Unit Test Template
```typescript
import { describe, it, expect } from 'vitest'

describe('MyFeature', () => {
  it('should do something', () => {
    const result = doSomething()
    expect(result).toBe(expected)
  })
})
```

### Property Test Template
```typescript
import fc from 'fast-check'

it('property: invariant always holds', () => {
  fc.assert(
    fc.property(fc.integer({ min: 0, max: 100 }), (seed) => {
      const result = runWith(seed)
      expect(result).toSatisfy(invariant)
    }),
    { numRuns: 50 }
  )
})
```

### Component Test Template
```typescript
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

it('button click triggers callback', async () => {
  const mockCallback = vi.fn()
  render(<Button onClick={mockCallback} />)
  
  await userEvent.click(screen.getByRole('button'))
  expect(mockCallback).toHaveBeenCalled()
})
```

## CI/CD Integration

### GitHub Actions Example
```yaml
name: Tests
on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - run: npm ci
      - run: npm run test
      - run: npm run build
      - run: npm run e2e
```

## Performance Tips

- Property tests: 50 runs is good for CI; use 100+ locally
- E2E tests: Run in parallel with `--workers=4`
- Vitest UI: Faster feedback loop than CLI
- Watch mode: Rerun only changed files

## Resources

- **Vitest:** https://vitest.dev/
- **fast-check:** https://github.com/dubzzz/fast-check
- **React Testing Library:** https://testing-library.com/react
- **Playwright:** https://playwright.dev/

## Test Metrics

**Last Run (Nov 24, 2026):**
- ✅ 158 tests passing
- ⏱️ ~13 seconds (unit + property)
- ⏱️ ~5-10 minutes (E2E)
- 📊 95%+ engine coverage
- 🔧 0 console errors

