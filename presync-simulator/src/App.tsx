/**
 * PreSync Simulator – single dark theme throughout.
 */

import React, { useState } from 'react'
import { ErrorBoundary } from './components/ErrorBoundary'
import { Navigation, type NavigationTab } from './features/Navigation'
import { HeroSection } from './features/HeroSection'
import { HowItWorksPage } from './features/HowItWorksPage'
import { BookDemoPage } from './features/BookDemoPage'
import { SimulationPage } from './features/SimulationPage'

const BG      = '#020617'
const BORDER  = '#1e293b'
const TEXT_P  = '#f1f5f9'
const TEXT_S  = '#94a3b8'

const exploreCards = [
  { id: 'how-it-works' as NavigationTab, label: 'How it Works',   sub: 'Learn about reactive vs predictive autoscaling', accent: '#22d3ee' },
  { id: 'simulation'   as NavigationTab, label: 'Run Simulation',  sub: 'See the difference in real-time',               accent: '#a78bfa' },
  { id: 'book-demo'    as NavigationTab, label: 'Book a Demo',     sub: 'Talk to our team about production use',          accent: '#4ade80' },
]

function ExploreSection({ onNav }: { onNav: (t: NavigationTab) => void }) {
  return (
    <div style={{ background: BG, borderTop: `1px solid ${BORDER}` }}>
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '64px 48px 80px' }}>
        <h2 style={{ fontSize: 32, fontWeight: 700, color: TEXT_P, margin: '0 0 32px 0' }}>
          Explore PreSync
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 24 }}>
          {exploreCards.map(c => (
            <button
              key={c.id}
              onClick={() => onNav(c.id)}
              className="hover-lift"
              style={{
                background: '#0f172a',
                border: `1px solid ${BORDER}`,
                borderTop: `3px solid ${c.accent}`,
                borderRadius: 12,
                padding: '28px 24px',
                textAlign: 'left',
                cursor: 'pointer',
                transition: 'transform 0.2s, box-shadow 0.2s',
              }}
            >
              <div style={{ fontSize: 15, fontWeight: 700, color: TEXT_P, marginBottom: 8 }}>{c.label}</div>
              <div style={{ fontSize: 14, color: TEXT_S, lineHeight: 1.5 }}>{c.sub}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

function AppFooter() {
  return (
    <footer style={{ background: '#030712', borderTop: `1px solid ${BORDER}` }}>
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '56px 48px' }}>
        {/* Three columns */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 48, marginBottom: 48 }}>
          <div>
            <div style={{ fontSize: 16, fontWeight: 700, color: TEXT_P, marginBottom: 16 }}>About</div>
            <p style={{ fontSize: 14, color: TEXT_S, lineHeight: 1.7, margin: 0 }}>
              PreSync Simulator demonstrates how predictive auto-scaling can reduce latency and improve user
              experience by scaling before traffic spikes arrive.
            </p>
          </div>
          <div>
            <div style={{ fontSize: 16, fontWeight: 700, color: TEXT_P, marginBottom: 16 }}>Resources</div>
            {['How it works', 'Glossary', 'Read the paper'].map(l => (
              <div key={l} style={{ marginBottom: 10 }}>
                <a href="#" style={{ fontSize: 14, color: TEXT_S, textDecoration: 'none' }}>{l}</a>
              </div>
            ))}
          </div>
          <div>
            <div style={{ fontSize: 16, fontWeight: 700, color: TEXT_P, marginBottom: 16 }}>Research</div>
            <p style={{ fontSize: 14, color: TEXT_S, lineHeight: 1.7, margin: 0 }}>
              This simulator is based on academic research into predictive auto-scaling policies. See the paper
              for methodology and production results.
            </p>
          </div>
        </div>

        {/* Disclaimer box */}
        <div style={{
          background: '#0f172a',
          border: `1px solid ${BORDER}`,
          borderLeft: '3px solid #f59e0b',
          borderRadius: 10,
          padding: '20px 24px',
          marginBottom: 32,
        }}>
          <p style={{ fontSize: 13, color: '#cbd5e1', lineHeight: 1.7, margin: 0 }}>
            <strong style={{ color: TEXT_P }}>Simulated model for illustration.</strong> This simulator uses
            deterministic synthetic traffic and simplified pod provisioning models. It is not measured production data.
            Results are illustrative and may not reflect real-world behaviour. See the paper for production validation.
          </p>
        </div>

        {/* Bottom bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
          <p style={{ fontSize: 13, color: '#475569', margin: 0 }}>
            &copy; {new Date().getFullYear()} PreSync Research. All rights reserved.
          </p>
          <div style={{ display: 'flex', gap: 24 }}>
            {['Privacy', 'Terms', 'Paper'].map(l => (
              <a key={l} href="#" style={{ fontSize: 13, color: '#475569', textDecoration: 'none' }}>{l}</a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}

function AppContent(): React.ReactElement {
  const [currentTab, setCurrentTab] = useState<NavigationTab>('home')

  return (
    <div style={{ background: BG, minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Nav only on inner pages */}
      {currentTab !== 'home' && (
        <Navigation currentTab={currentTab} onTabChange={setCurrentTab} />
      )}

      <main style={{ flex: 1 }}>
        {currentTab === 'home' && (
          <>
            <HeroSection />
            <ExploreSection onNav={setCurrentTab} />
          </>
        )}
        {currentTab === 'how-it-works' && <HowItWorksPage />}
        {currentTab === 'book-demo'    && <BookDemoPage />}
        {currentTab === 'simulation'   && <SimulationPage />}
      </main>

      <AppFooter />
    </div>
  )
}

export default function App(): React.ReactElement {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  )
}
