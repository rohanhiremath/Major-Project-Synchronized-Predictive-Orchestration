import { useState, useEffect } from 'react'
import {
  Button,
  Card, CardHeader, CardTitle, CardBody,
  Badge,
  Tooltip, InfoTooltip,
  Slider,
  SegmentedControl,
  Tabs, TabList, Tab, TabPanel,
  Disclosure,
  Stat,
} from '@components/ui'

// ── Theme toggle ──────────────────────────────────────────────────────────────
function useTheme() {
  const [dark, setDark] = useState(false)
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
  }, [dark])
  return { dark, toggle: () => setDark((d) => !d) }
}

// ── Layout helpers ────────────────────────────────────────────────────────────
function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-6">
      <h2 className="border-b border-gray-200 pb-2 text-h2 text-gray-950">
        {title}
      </h2>
      {children}
    </section>
  )
}

function Row({ label, children }: { label?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      {label && <p className="text-label text-gray-700">{label}</p>}
      <div className="flex flex-wrap items-center gap-3">{children}</div>
    </div>
  )
}

// ── Main page ─────────────────────────────────────────────────────────────────
export function StyleguidePage() {
  const { dark, toggle } = useTheme()
  const [sliderVal, setSliderVal] = useState(30)
  const [speed, setSpeed] = useState<1 | 2 | 4>(1)

  return (
    // bg-gray-50 and text-gray-950 resolve to CSS variables — they flip automatically
    <div className="min-h-screen bg-gray-50 text-gray-950 transition-colors duration-200">

      {/* ── Sticky header ─────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-10 border-b border-gray-200 bg-gray-50">
        <div className="mx-auto flex max-w-content items-center justify-between px-6 py-4 md:px-12">
          <div>
            <h1 className="text-h2 font-bold text-gray-950">
              PreSync Simulator — Styleguide
            </h1>
            <p className="text-label text-gray-700">
              Every component · every state · light &amp; dark
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={toggle}
            aria-label={`Switch to ${dark ? 'light' : 'dark'} mode`}
          >
            {dark ? 'Light' : 'Dark'}
          </Button>
        </div>
      </header>

      {/* ── Disclaimer banner (required on every screen per product.md) ────── */}
      <div className="border-b border-reactive-400 bg-reactive-100">
        <div className="mx-auto max-w-content px-6 py-2 md:px-12">
          <p className="text-label text-reactive-900">
            <strong>Simulated model for illustration. Not measured production data.</strong>
          </p>
        </div>
      </div>

      {/* ── Content ───────────────────────────────────────────────────────── */}
      <main className="mx-auto flex max-w-content flex-col gap-16 px-6 py-12 md:px-12">

        {/* 1. BUTTON ─────────────────────────────────────────────────────── */}
        <Section title="Button">
          <Row label="variant=primary — all sizes">
            <Button size="sm">Small</Button>
            <Button size="md">Medium</Button>
            <Button size="lg">Large</Button>
          </Row>
          <Row label="variant=secondary">
            <Button variant="secondary" size="sm">Small</Button>
            <Button variant="secondary">Medium</Button>
            <Button variant="secondary" size="lg">Large</Button>
          </Row>
          <Row label="variant=ghost">
            <Button variant="ghost" size="sm">Small</Button>
            <Button variant="ghost">Medium</Button>
          </Row>
          <Row label="states: loading / disabled">
            <Button loading>Loading…</Button>
            <Button disabled>Disabled primary</Button>
            <Button variant="secondary" disabled>Disabled secondary</Button>
          </Row>
        </Section>

        {/* 2. CARD ────────────────────────────────────────────────────────── */}
        <Section title="Card">
          <div className="grid gap-6 md:grid-cols-3">
            <Card>
              <CardHeader><CardTitle>Default Card</CardTitle></CardHeader>
              <CardBody>Padding 24 px · radius 12 px · 1 px border.</CardBody>
            </Card>
            <Card hoverable>
              <CardHeader><CardTitle>Hoverable Card</CardTitle></CardHeader>
              <CardBody>Hover to see elevated shadow.</CardBody>
            </Card>
            <Card noPadding>
              <div className="rounded-t-card bg-predictive-100 p-6">
                <CardTitle>No Padding</CardTitle>
              </div>
              <div className="p-6">
                <CardBody>Content touches card edges.</CardBody>
              </div>
            </Card>
          </div>
        </Section>

        {/* 3. BADGE ───────────────────────────────────────────────────────── */}
        <Section title="Badge">
          <Row label="all kinds — icon + label, never color alone">
            <Badge kind="reactive"   label="Reactive" />
            <Badge kind="predictive" label="Predictive" />
            <Badge kind="violation"  label="SLA violation" />
            <Badge kind="neutral"    label="Neutral" />
          </Row>
          <Row label="realistic labels">
            <Badge kind="reactive"   label="Catching up" />
            <Badge kind="predictive" label="Scaled early" />
            <Badge kind="violation"  label="Service too slow" />
          </Row>
        </Section>

        {/* 4. TOOLTIP ─────────────────────────────────────────────────────── */}
        <Section title="Tooltip">
          <Row label="hover (300 ms delay) or Tab-focus (instant)">
            <Tooltip content="Max width 240 px. 300 ms hover delay, instant on focus.">
              <Button variant="secondary" size="sm">Hover me</Button>
            </Tooltip>
            <Tooltip content="Preferred placement=bottom." placement="bottom">
              <Button variant="secondary" size="sm">Bottom tooltip</Button>
            </Tooltip>
            <span className="inline-flex items-center gap-1 text-body">
              Disk pressure
              <InfoTooltip content="How busy the disk is, measured 0–100 %" />
            </span>
            <span className="inline-flex items-center gap-1 text-body">
              Auto-scaler
              <InfoTooltip content="Software that adds or removes server instances based on load" />
            </span>
          </Row>
        </Section>

        {/* 5. SLIDER ──────────────────────────────────────────────────────── */}
        <Section title="Slider">
          <div className="grid gap-8 md:grid-cols-2">
            <Slider
              label="Pod startup delay"
              value={sliderVal}
              min={5}
              max={120}
              step={5}
              unit=" s"
              onChange={setSliderVal}
              hint="How long a new server instance takes to become ready"
            />
            <Slider
              label="Forecast reliability"
              value={80}
              min={0}
              max={100}
              unit=" %"
              onChange={() => undefined}
            />
            <Slider
              label="HPA sync period (disabled)"
              value={15}
              min={5}
              max={60}
              unit=" s"
              onChange={() => undefined}
              disabled
            />
          </div>
        </Section>

        {/* 6. SEGMENTED CONTROL ───────────────────────────────────────────── */}
        <Section title="SegmentedControl">
          <Row label="Playback speed">
            <SegmentedControl
              label="Playback speed"
              segments={[
                { value: 1, label: '1×' },
                { value: 2, label: '2×' },
                { value: 4, label: '4×' },
              ]}
              value={speed}
              onChange={(v) => setSpeed(v as 1 | 2 | 4)}
            />
          </Row>
          <Row label="Scenario selector (sm)">
            <SegmentedControl
              size="sm"
              label="Traffic pattern"
              segments={[
                { value: 'steady', label: 'Steady' },
                { value: 'spike',  label: 'Spike' },
                { value: 'ramp',   label: 'Ramp' },
              ]}
              value="spike"
              onChange={() => undefined}
            />
          </Row>
        </Section>

        {/* 7. TABS ────────────────────────────────────────────────────────── */}
        <Section title="Tabs">
          <Card>
            <Tabs defaultTab="overview">
              <TabList>
                <Tab id="overview">Overview</Tab>
                <Tab id="reactive">Reactive</Tab>
                <Tab id="predictive">Predictive</Tab>
                <Tab id="glossary">Glossary</Tab>
              </TabList>
              <TabPanel id="overview">
                <p className="text-body text-gray-700">
                  <strong className="text-gray-950">Overview panel.</strong>{' '}
                  Tab to reach a tab trigger, then Arrow keys to switch between tabs.
                </p>
              </TabPanel>
              <TabPanel id="reactive">
                <div className="flex items-center gap-3">
                  <Badge kind="reactive" label="Reactive auto-scaler" />
                  <p className="text-body text-gray-700">Reacts after the spike has already started.</p>
                </div>
              </TabPanel>
              <TabPanel id="predictive">
                <div className="flex items-center gap-3">
                  <Badge kind="predictive" label="PreSync" />
                  <p className="text-body text-gray-700">Scales up before the spike arrives.</p>
                </div>
              </TabPanel>
              <TabPanel id="glossary">
                <dl className="flex flex-col gap-4">
                  <div>
                    <dt className="font-semibold text-gray-950">Disk pressure (PSI)</dt>
                    <dd className="text-body text-gray-700">How busy the disk is, measured 0–100 %.</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-gray-950">Auto-scaler</dt>
                    <dd className="text-body text-gray-700">Software that adds or removes server instances based on load.</dd>
                  </div>
                </dl>
              </TabPanel>
            </Tabs>
          </Card>
        </Section>

        {/* 8. DISCLOSURE ──────────────────────────────────────────────────── */}
        <Section title="Disclosure">
          <div className="flex max-w-xl flex-col gap-4">
            <Disclosure summary="Advanced settings (collapsed by default)">
              <div className="flex flex-col gap-6">
                <Slider label="Scale-down stabilization" value={300} min={0} max={600} unit=" s" onChange={() => undefined} />
                <Slider label="Forecast lead time"       value={360} min={60} max={900} unit=" s" onChange={() => undefined} />
              </div>
            </Disclosure>
            <Disclosure summary="How it works (open by default)" defaultOpen>
              <p className="text-body text-gray-700">
                PreSync reads disk pressure every 15 seconds. When the forecast says
                pressure will spike, it tells the auto-scaler to add server instances
                early — before anyone notices slower responses.
              </p>
            </Disclosure>
          </div>
        </Section>

        {/* 9. STAT ────────────────────────────────────────────────────────── */}
        <Section title="Stat">
          <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
            <Stat label="Scaled earlier by" value={295} unit="s"           color="predictive" trend="down" description="simulated" />
            <Stat label="SLA violations"    value={0}                      color="predictive"               description="simulated" />
            <Stat label="SLA violations"    value={7}                      color="violation"  trend="up"   description="simulated (reactive)" />
            <Stat label="Peak pod count"    value={8}   unit=" instances"  color="neutral"                  description="simulated" />
          </div>
          <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
            <Stat label="Requests / s"      value="1,420" unit=" req/s"    color="reactive" />
            <Stat label="Response time"     value={342}   unit=" ms"       color="violation" trend="up" />
            <Stat label="Time to scale"     value={45}    unit=" s"        color="predictive" trend="down" description="simulated" />
            <Stat label="Forecast reliability" value="80" unit=" %"        color="neutral" />
          </div>
        </Section>

        {/* 10. TYPOGRAPHY ─────────────────────────────────────────────────── */}
        <Section title="Typography reference">
          <Card>
            <div className="flex flex-col gap-4">
              <h1 className="text-h1 text-gray-950">Heading 1 — 32 px / 700</h1>
              <h2 className="text-h2 text-gray-950">Heading 2 — 24 px / 700</h2>
              <h3 className="text-h3 text-gray-950">Heading 3 — 20 px / 600</h3>
              <p className="text-body text-gray-950">
                Body — 16 px / 400 / line-height 1.6. Hard minimum for any readable text.
              </p>
              <p className="text-label text-gray-700">
                Label / caption — 14 px / 500. Axes, control descriptions, card subtitles.
              </p>
              <p className="text-tooltip text-gray-400">
                Tooltip — 13 px / 400. Supplemental only; acceptable below the 16 px minimum.
              </p>
              <p className="font-mono text-body text-gray-950">
                Monospace — 1,420 req/s · 342 ms · 8 instances
              </p>
            </div>
          </Card>
        </Section>

        {/* 11. COLOR PALETTE ──────────────────────────────────────────────── */}
        <Section title="Color palette">
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader><CardTitle>Reactive — Amber</CardTitle></CardHeader>
              <div className="flex flex-col gap-2">
                <Swatch bg="bg-reactive-100" label="reactive-100" dark />
                <Swatch bg="bg-reactive-400" label="reactive-400" />
                <Swatch bg="bg-reactive-600" label="reactive-600" />
                <Swatch bg="bg-reactive-900" label="reactive-900" />
              </div>
            </Card>
            <Card>
              <CardHeader><CardTitle>Predictive — Teal</CardTitle></CardHeader>
              <div className="flex flex-col gap-2">
                <Swatch bg="bg-predictive-100" label="predictive-100" dark />
                <Swatch bg="bg-predictive-400" label="predictive-400" />
                <Swatch bg="bg-predictive-600" label="predictive-600" />
                <Swatch bg="bg-predictive-900" label="predictive-900" />
              </div>
            </Card>
            <Card>
              <CardHeader><CardTitle>Violation — Red (SLA only)</CardTitle></CardHeader>
              <div className="flex flex-col gap-2">
                <Swatch bg="bg-violation-100" label="violation-100" dark />
                <Swatch bg="bg-violation-500" label="violation-500" />
                <Swatch bg="bg-violation-700" label="violation-700" />
              </div>
            </Card>
          </div>
        </Section>

      </main>

      <footer className="mt-16 border-t border-gray-200">
        <div className="mx-auto max-w-content px-6 py-6 md:px-12">
          <p className="text-label text-gray-400">
            Simulated model for illustration. Not measured production data.
          </p>
        </div>
      </footer>
    </div>
  )
}

// ── Swatch helper ─────────────────────────────────────────────────────────────
function Swatch({ bg, label, dark = false }: { bg: string; label: string; dark?: boolean }) {
  return (
    <div className={`flex h-10 items-center rounded-btn px-3 ${bg}`}>
      <span className={`text-label ${dark ? 'text-gray-950' : 'text-white'}`}>{label}</span>
    </div>
  )
}
