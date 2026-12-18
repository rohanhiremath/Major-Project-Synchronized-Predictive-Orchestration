/**
 * HowItWorksPage – dark kubesense-style UI, all inline styles.
 */

import React from 'react'

const BG = '#020617'
const CARD_BG = '#0f172a'
const BORDER = '#1e293b'
const TEXT_PRIMARY = '#f1f5f9'
const TEXT_SECONDARY = '#94a3b8'
const CYAN = '#22d3ee'
const PURPLE = '#a78bfa'
const GREEN = '#4ade80'
const RED = '#f87171'
const ORANGE = '#fb923c'

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 style={{ fontSize: 32, fontWeight: 700, color: TEXT_PRIMARY, margin: '0 0 24px 0' }}>
      {children}
    </h2>
  )
}

function Card({ children, accent = CYAN }: { children: React.ReactNode; accent?: string }) {
  return (
    <div style={{
      background: CARD_BG,
      border: `1px solid ${BORDER}`,
      borderTop: `3px solid ${accent}`,
      borderRadius: 12,
      padding: 24,
    }}>
      {children}
    </div>
  )
}

export function HowItWorksPage(): React.ReactElement {
  return (
    <div style={{ background: BG, minHeight: '100vh', color: TEXT_PRIMARY, position: 'relative', overflow: 'hidden' }}>
      {/* animated orbs */}
      <div className="anim-blob1" style={{ position: 'absolute', top: '5%', right: '5%', width: 400, height: 400, background: 'radial-gradient(circle, rgba(34,211,238,0.1) 0%, transparent 70%)', borderRadius: '50%', pointerEvents: 'none' }} />
      <div className="anim-blob2" style={{ position: 'absolute', bottom: '10%', left: '0%', width: 350, height: 350, background: 'radial-gradient(circle, rgba(124,58,237,0.1) 0%, transparent 70%)', borderRadius: '50%', pointerEvents: 'none' }} />
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '80px 48px', position: 'relative', zIndex: 1 }}>

        {/* ── HERO ── */}
        <div className="anim-fade-up" style={{ marginBottom: 72 }}>
          <div style={{
            display: 'inline-block',
            background: 'rgba(34,211,238,0.1)',
            border: '1px solid rgba(34,211,238,0.3)',
            borderRadius: 999,
            padding: '6px 16px',
            fontSize: 12,
            fontWeight: 600,
            color: CYAN,
            marginBottom: 24,
            letterSpacing: '0.05em',
            textTransform: 'uppercase',
          }}>
            Documentation
          </div>
          <h1 style={{ fontSize: 56, fontWeight: 800, color: TEXT_PRIMARY, lineHeight: 1.1, margin: '0 0 20px 0' }}>
            How it works
          </h1>
          <p style={{ fontSize: 18, color: TEXT_SECONDARY, lineHeight: 1.7, maxWidth: 640, margin: 0 }}>
            PreSync predicts traffic spikes before they happen and scales servers early — so users never experience slowdowns.
          </p>
        </div>

        {/* ── PROBLEM ── */}
        <div style={{ marginBottom: 64 }}>
          <SectionTitle>The problem with reactive scaling</SectionTitle>
          <div style={{ background: 'rgba(248,113,113,0.07)', border: '1px solid rgba(248,113,113,0.25)', borderRadius: 12, padding: 32 }}>
            <p style={{ color: TEXT_SECONDARY, lineHeight: 1.7, marginBottom: 24 }}>
              Traditional auto-scalers respond to problems <strong style={{ color: TEXT_PRIMARY }}>after they happen</strong>. By the time new servers are ready, users already experienced slowness.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[
                'Traffic spike hits your servers',
                'Metrics show high CPU / memory usage',
                'Auto-scaler detects the problem (after 15–30 s)',
                'New servers start (3–30 s to become ready)',
                'Users already experienced degraded performance',
              ].map((step, i) => (
                <div key={i} style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
                  <span style={{ color: RED, fontWeight: 700, minWidth: 24, fontSize: 14 }}>{i + 1}.</span>
                  <span style={{ color: TEXT_SECONDARY, fontSize: 15 }}>{step}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── SOLUTION ── */}
        <div style={{ marginBottom: 64 }}>
          <SectionTitle>The solution: Predictive scaling</SectionTitle>
          <div style={{ background: 'rgba(74,222,128,0.07)', border: '1px solid rgba(74,222,128,0.25)', borderRadius: 12, padding: 32 }}>
            <p style={{ color: TEXT_SECONDARY, lineHeight: 1.7, marginBottom: 24 }}>
              PreSync looks ahead and scales <strong style={{ color: TEXT_PRIMARY }}>before the spike hits</strong>. New servers are ready when traffic arrives.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[
                'PreSync analyzes traffic patterns continuously',
                'It predicts a spike is coming (using pattern recognition)',
                'New servers start before the spike arrives',
                'When traffic hits, servers are already running',
                'Users experience consistent, fast performance',
              ].map((step, i) => (
                <div key={i} style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
                  <span style={{ color: GREEN, fontWeight: 700, minWidth: 24, fontSize: 14 }}>{i + 1}.</span>
                  <span style={{ color: TEXT_SECONDARY, fontSize: 15 }}>{step}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── HOW SCALING WORKS ── */}
        <div style={{ marginBottom: 64 }}>
          <SectionTitle>Scaling decisions</SectionTitle>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:20 }}>
            {[
              { n:1, title:'Measure traffic',       desc:'Every second, the system tracks requests and resource usage.',                                               accent:CYAN },
              { n:2, title:'Calculate capacity',    desc:'Based on response-time targets and SLA requirements, calculate how many servers are needed.',               accent:PURPLE },
              { n:3, title:'Scale smoothly',        desc:'New servers are added with realistic startup delays: scheduling, image pull, readiness check.',              accent:ORANGE },
            ].map(s => (
              <div key={s.n} className="neon-card hover-lift flare-parent"
                style={{ background:CARD_BG, padding:24 }}>
                <div style={{ width:36, height:36, borderRadius:'50%', background:s.accent, display:'flex', alignItems:'center', justifyContent:'center', fontWeight:700, fontSize:15, color:'#020617', marginBottom:16 }}>{s.n}</div>
                <h3 style={{ color:TEXT_PRIMARY, fontSize:16, fontWeight:600, margin:'0 0 10px 0' }}>{s.title}</h3>
                <p style={{ color:TEXT_SECONDARY, fontSize:14, lineHeight:1.6, margin:0 }}>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ── COMPARISON TABLE ── */}
        <div style={{ marginBottom: 64 }}>
          <SectionTitle>Reactive vs Predictive</SectionTitle>
          <div style={{ border: `1px solid ${BORDER}`, borderRadius: 12, overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#0f172a' }}>
                  {['Aspect', 'Reactive (Traditional)', 'Predictive (PreSync)'].map((h, i) => (
                    <th key={i} style={{ padding: '14px 20px', textAlign: 'left', fontSize: 13, fontWeight: 600, color: TEXT_PRIMARY, borderBottom: `1px solid ${BORDER}` }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  ['Detection',           'Waits for spike to hit',                    'Predicts spike before arrival'],
                  ['Response time',       'Slow during spike, recovers after scaling',  'Stays fast throughout spike'],
                  ['Resource efficiency', 'Over-scales to catch up',                   'Right-sized from the start'],
                  ['SLA violations',      'Users experience slowness',                 'Service stays within target'],
                  ['Cost',               'Expensive — spiky usage',                   'Optimized — smooth usage'],
                ].map(([label, reactive, predictive], i) => (
                  <tr key={i} style={{ background: i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.02)' }}>
                    <td style={{ padding: '14px 20px', fontSize: 14, fontWeight: 500, color: TEXT_PRIMARY, borderBottom: `1px solid ${BORDER}` }}>{label}</td>
                    <td style={{ padding: '14px 20px', fontSize: 14, color: TEXT_SECONDARY, borderBottom: `1px solid ${BORDER}` }}>{reactive}</td>
                    <td style={{ padding: '14px 20px', fontSize: 14, color: GREEN, borderBottom: `1px solid ${BORDER}` }}>{predictive}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* ── KEY PARAMETERS ── */}
        <div style={{ marginBottom: 64 }}>
          <SectionTitle>Key parameters</SectionTitle>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 20 }}>
            {[
              { title: 'Forecast lead time',   value: '90 seconds ahead',   desc: 'How far ahead the system looks. PreSync analyzes traffic 90 seconds into the future.', accent: CYAN },
              { title: 'SLA target',           value: 'p95 response < 500 ms', desc: 'Response time must stay under 500 ms. Exceeding this means users experience slowness.', accent: PURPLE },
              { title: 'Prediction accuracy',  value: '100 % detection rate', desc: 'How often spikes are correctly identified. At 100 %, every spike is detected and scaled early.', accent: ORANGE },
              { title: 'Server startup time',  value: '30 seconds average',  desc: 'Time for a new server to become ready, split across scheduling, image pull, and readiness.', accent: GREEN },
            ].map(p => (
              <div key={p.title} className="hover-lift flare-parent"
                style={{ background:CARD_BG, border:`1px solid ${BORDER}`, borderTop:`3px solid ${p.accent}`, borderRadius:12, padding:24, position:'relative', overflow:'hidden' }}>
                <h3 style={{ color: TEXT_PRIMARY, fontSize: 15, fontWeight: 600, margin: '0 0 8px 0' }}>{p.title}</h3>
                <p style={{ color: TEXT_SECONDARY, fontSize: 14, lineHeight: 1.6, margin: '0 0 16px 0' }}>{p.desc}</p>
                <div style={{ background: '#020617', border: `1px solid ${p.accent}40`, borderRadius: 8, padding: '8px 14px', fontFamily: 'monospace', fontSize: 13, color: p.accent }}>
                  {p.value}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── SIDE-BY-SIDE ALGO ── */}
        <div style={{ marginBottom: 64 }}>
          <SectionTitle>Under the hood</SectionTitle>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            <Card accent={RED}>
              <h3 style={{ color: TEXT_PRIMARY, fontSize: 16, fontWeight: 600, margin: '0 0 20px 0' }}>Reactive (Kubernetes HPA)</h3>
              {['Waits for CPU / memory to exceed threshold', 'Checks metrics every 15 seconds', 'Scales based on current load', 'Waits 300 s before scaling down'].map((item, i) => (
                <div key={i} style={{ display: 'flex', gap: 10, marginBottom: 12 }}>
                  <span style={{ color: RED, fontWeight: 700 }}>—</span>
                  <span style={{ color: TEXT_SECONDARY, fontSize: 14 }}>{item}</span>
                </div>
              ))}
            </Card>
            <Card accent={GREEN}>
              <h3 style={{ color: TEXT_PRIMARY, fontSize: 16, fontWeight: 600, margin: '0 0 20px 0' }}>Predictive (PreSync)</h3>
              {['Analyzes traffic 90 seconds ahead', 'Detects spikes before they arrive', 'Scales up proactively', 'Scales down when traffic normalizes'].map((item, i) => (
                <div key={i} style={{ display: 'flex', gap: 10, marginBottom: 12 }}>
                  <span style={{ color: GREEN, fontWeight: 700 }}>—</span>
                  <span style={{ color: TEXT_SECONDARY, fontSize: 14 }}>{item}</span>
                </div>
              ))}
            </Card>
          </div>
          <p style={{ color: '#475569', fontSize: 13, fontStyle: 'italic', marginTop: 16, paddingLeft: 16, borderLeft: `2px solid ${BORDER}` }}>
            Simplified model for illustration. See technical documentation for full algorithms and formulas.
          </p>
        </div>

        {/* ── CTA ── */}
        <div style={{
          background: 'linear-gradient(135deg, rgba(34,211,238,0.1), rgba(167,139,250,0.1))',
          border: `1px solid rgba(34,211,238,0.25)`,
          borderRadius: 16,
          padding: '48px 40px',
          textAlign: 'center',
        }}>
          <h2 style={{ fontSize: 28, fontWeight: 700, color: TEXT_PRIMARY, margin: '0 0 12px 0' }}>Ready to see it in action?</h2>
          <p style={{ color: TEXT_SECONDARY, fontSize: 16, margin: '0 0 28px 0' }}>
            Run an interactive simulation to watch reactive and predictive auto-scaling side by side.
          </p>
          <p style={{ color: '#475569', fontSize: 12, fontStyle: 'italic', margin: 0 }}>
            Simulated model for illustration. Not measured production data.
          </p>
        </div>

      </div>
    </div>
  )
}
