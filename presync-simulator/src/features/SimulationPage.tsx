/**
 * SimulationPage – dark kubesense-style wrapper, inline styles.
 */

import React, { useState } from 'react'
import { Hero } from './Hero'
import { ScenarioPicker } from './ScenarioPicker'
import { SimulationStage } from './SimulationStage'
import { ResultsSummary } from './ResultsSummary'

const BG = '#020617'
const CARD_BG = '#0f172a'
const BORDER = '#1e293b'
const TEXT_PRIMARY = '#f1f5f9'
const TEXT_SECONDARY = '#94a3b8'
const PURPLE_LIGHT = '#a78bfa'

type SimulationSection = 'hero' | 'scenarios' | 'simulator' | 'results'

export function SimulationPage(): React.ReactElement {
  const [currentSection, setCurrentSection] = useState<SimulationSection>('hero')
  const [selectedScenario, setSelectedScenario] = useState<string>('spike')
  const [showModeSelection, setShowModeSelection] = useState(false)
  const [scenarioForModeSelection, setScenarioForModeSelection] = useState<string | null>(null)

  const handleStartClick = () => setCurrentSection('scenarios')

  const handleScenarioSelect = (scenario: string) => {
    setSelectedScenario(scenario)
    setScenarioForModeSelection(scenario)
    setShowModeSelection(true)
  }

  const handleModeSelected = (scenario: string) => {
    setSelectedScenario(scenario)
    setShowModeSelection(false)
    setCurrentSection('simulator')
  }

  const handleSimulationComplete = () => setCurrentSection('results')
  const handlePlayAgain = () => setCurrentSection('simulator')

  const handleTryNewScenario = () => {
    setCurrentSection('hero')
    setShowModeSelection(false)
    setScenarioForModeSelection(null)
  }

  return (
    <div style={{ background: BG, minHeight: '100vh', color: TEXT_PRIMARY, position: 'relative', overflow: 'hidden' }}>
      {/* animated orbs */}
      <div className="anim-blob1" style={{ position: 'absolute', top: '0%', right: '10%', width: 450, height: 450, background: 'radial-gradient(circle, rgba(124,58,237,0.12) 0%, transparent 70%)', borderRadius: '50%', pointerEvents: 'none', zIndex: 0 }} />
      <div className="anim-blob3" style={{ position: 'absolute', bottom: '5%', left: '5%', width: 350, height: 350, background: 'radial-gradient(circle, rgba(34,211,238,0.1) 0%, transparent 70%)', borderRadius: '50%', pointerEvents: 'none', zIndex: 0 }} />

      {/* ── MODE SELECTION MODAL ── */}
      {showModeSelection && scenarioForModeSelection && (
        <div style={{
          position: 'fixed', inset: 0,
          background: 'rgba(0,0,0,0.75)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 50, padding: 16,
        }}>
          <div style={{
            background: CARD_BG,
            border: `1px solid ${BORDER}`,
            borderTop: `3px solid ${PURPLE_LIGHT}`,
            borderRadius: 16,
            padding: 40,
            maxWidth: 480,
            width: '100%',
            boxShadow: '0 25px 60px rgba(0,0,0,0.6)',
          }}>
            <h2 style={{ fontSize: 24, fontWeight: 700, color: TEXT_PRIMARY, margin: '0 0 12px 0' }}>
              Ready to compare?
            </h2>
            <p style={{ fontSize: 15, color: TEXT_SECONDARY, lineHeight: 1.6, margin: '0 0 28px 0' }}>
              You selected <strong style={{ color: TEXT_PRIMARY }}>{scenarioForModeSelection}</strong>. This will simulate both reactive and predictive auto-scalers with the same workload so you can see the difference.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <button
                onClick={() => handleModeSelected(scenarioForModeSelection)}
                style={{
                  background: 'linear-gradient(90deg, #7c3aed, #4f46e5)',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 8,
                  padding: '14px 24px',
                  fontSize: 15,
                  fontWeight: 600,
                  cursor: 'pointer',
                  width: '100%',
                }}
              >
                Start Simulation →
              </button>
              <button
                onClick={() => setShowModeSelection(false)}
                style={{
                  background: 'transparent',
                  color: TEXT_SECONDARY,
                  border: `1px solid ${BORDER}`,
                  borderRadius: 8,
                  padding: '14px 24px',
                  fontSize: 15,
                  fontWeight: 600,
                  cursor: 'pointer',
                  width: '100%',
                }}
              >
                Choose Different Scenario
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── SCENARIO SECTION HEADER ── */}
      {currentSection === 'scenarios' && (
        <div className="anim-fade-up" style={{ maxWidth: 1100, margin: '0 auto', padding: '80px 48px 0', position: 'relative', zIndex: 1 }}>
          <div style={{
            display: 'inline-block',
            background: 'rgba(167,139,250,0.1)',
            border: '1px solid rgba(167,139,250,0.3)',
            borderRadius: 999,
            padding: '6px 16px',
            fontSize: 12,
            fontWeight: 600,
            color: PURPLE_LIGHT,
            marginBottom: 24,
            letterSpacing: '0.05em',
            textTransform: 'uppercase' as const,
          }}>
            Step 1 of 2
          </div>
          <h2 style={{ fontSize: 40, fontWeight: 800, color: TEXT_PRIMARY, margin: '0 0 16px 0' }}>
            Choose a scenario
          </h2>
          <p style={{ fontSize: 16, color: TEXT_SECONDARY, lineHeight: 1.6, margin: '0 0 48px 0', maxWidth: 560 }}>
            Select a traffic pattern to see how reactive and predictive auto-scaling respond differently.
          </p>
        </div>
      )}

      {/* ── MAIN CONTENT ── */}
      <main>
        <section style={{ display: currentSection === 'hero' ? 'block' : 'none' }}>
          <Hero onStart={handleStartClick} />
        </section>

        <section style={{ display: currentSection === 'scenarios' ? 'block' : 'none' }}>
          <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 48px 80px' }}>
            <ScenarioPicker onSelect={handleScenarioSelect} />
          </div>
        </section>

        <section style={{ display: currentSection === 'simulator' ? 'block' : 'none' }}>
          <SimulationStage scenario={selectedScenario} onComplete={handleSimulationComplete} />
        </section>

        <section style={{ display: currentSection === 'results' ? 'block' : 'none' }}>
          <ResultsSummary
            scenario={selectedScenario}
            onPlayAgain={handlePlayAgain}
            onTryNewScenario={handleTryNewScenario}
          />
        </section>
      </main>
    </div>
  )
}
