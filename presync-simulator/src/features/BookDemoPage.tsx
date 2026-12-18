/**
 * BookDemoPage – dark kubesense-style UI, all inline styles.
 */

import React, { useState } from 'react'

const BG = '#020617'
const CARD_BG = '#0f172a'
const BORDER = '#1e293b'
const TEXT_PRIMARY = '#f1f5f9'
const TEXT_SECONDARY = '#94a3b8'
const CYAN = '#22d3ee'
const PURPLE = '#a78bfa'
const GREEN = '#4ade80'
const INPUT_BG = '#0f172a'
const INPUT_BORDER = '#334155'

interface FormData {
  name: string
  email: string
  company: string
  message: string
}

type FormStatus = 'idle' | 'submitting' | 'success' | 'error'

export function BookDemoPage(): React.ReactElement {
  const [formData, setFormData] = useState<FormData>({ name: '', email: '', company: '', message: '' })
  const [status, setStatus] = useState<FormStatus>('idle')
  const [errorMessage, setErrorMessage] = useState('')

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.currentTarget
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!formData.name.trim() || !formData.email.trim() || !formData.company.trim()) {
      setErrorMessage('Please fill in all required fields.')
      setStatus('error')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setErrorMessage('Please enter a valid email address.')
      setStatus('error')
      return
    }
    setStatus('submitting')
    setErrorMessage('')
    await new Promise(r => setTimeout(r, 1000))
    setStatus('success')
    setFormData({ name: '', email: '', company: '', message: '' })
    setTimeout(() => setStatus('idle'), 5000)
  }

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '12px 16px',
    background: INPUT_BG,
    border: `1px solid ${INPUT_BORDER}`,
    borderRadius: 8,
    color: TEXT_PRIMARY,
    fontSize: 15,
    outline: 'none',
    boxSizing: 'border-box',
  }

  const labelStyle: React.CSSProperties = {
    display: 'block',
    fontSize: 13,
    fontWeight: 600,
    color: TEXT_SECONDARY,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  }

  return (
    <div style={{ background: BG, minHeight: '100vh', color: TEXT_PRIMARY, position: 'relative', overflow: 'hidden' }}>
      {/* animated orbs */}
      <div className="anim-blob2" style={{ position: 'absolute', top: '5%', right: '5%', width: 400, height: 400, background: 'radial-gradient(circle, rgba(167,139,250,0.1) 0%, transparent 70%)', borderRadius: '50%', pointerEvents: 'none' }} />
      <div className="anim-blob3" style={{ position: 'absolute', bottom: '20%', left: '-5%', width: 350, height: 350, background: 'radial-gradient(circle, rgba(34,211,238,0.08) 0%, transparent 70%)', borderRadius: '50%', pointerEvents: 'none' }} />
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '80px 48px', position: 'relative', zIndex: 1 }}>

        {/* ── HERO ── */}
        <div className="anim-fade-up" style={{ marginBottom: 64 }}>
          <div style={{
            display: 'inline-block',
            background: 'rgba(167,139,250,0.1)',
            border: '1px solid rgba(167,139,250,0.3)',
            borderRadius: 999,
            padding: '6px 16px',
            fontSize: 12,
            fontWeight: 600,
            color: PURPLE,
            marginBottom: 24,
            letterSpacing: '0.05em',
            textTransform: 'uppercase',
          }}>
            Get in touch
          </div>
          <h1 style={{ fontSize: 56, fontWeight: 800, color: TEXT_PRIMARY, lineHeight: 1.1, margin: '0 0 20px 0' }}>
            Book a Demo
          </h1>
          <p style={{ fontSize: 18, color: TEXT_SECONDARY, lineHeight: 1.7, maxWidth: 560, margin: 0 }}>
            Let our team show you how PreSync can reduce your cloud costs while improving reliability and user experience.
          </p>
        </div>

        {/* ── TWO COLUMNS ── */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 48, alignItems: 'start' }}>

          {/* LEFT – Form */}
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            {/* Name */}
            <div>
              <label style={labelStyle}>
                Your name <span style={{ color: CYAN }}>*</span>
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="John Doe"
                style={inputStyle}
                required
              />
            </div>

            {/* Email */}
            <div>
              <label style={labelStyle}>
                Email address <span style={{ color: CYAN }}>*</span>
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="john@company.com"
                style={inputStyle}
                required
              />
            </div>

            {/* Company */}
            <div>
              <label style={labelStyle}>
                Company name <span style={{ color: CYAN }}>*</span>
              </label>
              <input
                type="text"
                name="company"
                value={formData.company}
                onChange={handleChange}
                placeholder="Acme Corp"
                style={inputStyle}
                required
              />
            </div>

            {/* Message */}
            <div>
              <label style={labelStyle}>Tell us about your use case</label>
              <textarea
                name="message"
                value={formData.message}
                onChange={handleChange}
                placeholder="What are your biggest challenges with auto-scaling?"
                rows={4}
                style={{ ...inputStyle, resize: 'none' }}
              />
            </div>

            {/* Error */}
            {status === 'error' && (
              <div style={{ background: 'rgba(248,113,113,0.1)', border: '1px solid rgba(248,113,113,0.3)', borderRadius: 8, padding: '12px 16px' }}>
                <p style={{ color: '#fca5a5', fontSize: 14, margin: 0 }}>{errorMessage}</p>
              </div>
            )}

            {/* Success */}
            {status === 'success' && (
              <div style={{ background: 'rgba(74,222,128,0.1)', border: '1px solid rgba(74,222,128,0.3)', borderRadius: 8, padding: '12px 16px' }}>
                <p style={{ color: '#86efac', fontSize: 14, margin: 0 }}>Thank you! We'll be in touch soon.</p>
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={status === 'submitting'}
              style={{
                background: status === 'submitting' ? '#334155' : 'linear-gradient(90deg, #7c3aed, #4f46e5)',
                color: '#ffffff',
                border: 'none',
                borderRadius: 8,
                padding: '14px 24px',
                fontSize: 15,
                fontWeight: 600,
                cursor: status === 'submitting' ? 'not-allowed' : 'pointer',
                width: '100%',
              }}
            >
              {status === 'submitting' ? 'Sending…' : 'Request a Demo →'}
            </button>
          </form>

          {/* RIGHT – Info */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

            {/* What to expect */}
            <div className="hover-lift flare-parent" style={{ background: CARD_BG, border: `1px solid ${BORDER}`, borderTop: `3px solid ${CYAN}`, borderRadius: 12, padding: 28, position:'relative', overflow:'hidden' }}>
              <h3 style={{ fontSize: 16, fontWeight: 700, color: TEXT_PRIMARY, margin: '0 0 20px 0' }}>What to expect</h3>
              {[
                'Schedule a 30-minute call with our team',
                'Live walkthrough of PreSync capabilities',
                'Discuss cost savings and reliability gains',
                'Answer all your technical questions',
              ].map((step, i) => (
                <div key={i} style={{ display: 'flex', gap: 16, marginBottom: 14, alignItems: 'flex-start' }}>
                  <span style={{
                    minWidth: 24, height: 24, borderRadius: '50%',
                    background: 'rgba(34,211,238,0.15)',
                    border: '1px solid rgba(34,211,238,0.3)',
                    color: CYAN, fontSize: 12, fontWeight: 700,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>{i + 1}</span>
                  <span style={{ color: TEXT_SECONDARY, fontSize: 14, lineHeight: 1.5 }}>{step}</span>
                </div>
              ))}
            </div>

            {/* Stats */}
            <div className="hover-lift flare-parent" style={{ background: CARD_BG, border: `1px solid ${BORDER}`, borderTop: `3px solid ${PURPLE}`, borderRadius: 12, padding: 28, position:'relative', overflow:'hidden' }}>
              <h3 style={{ fontSize: 16, fontWeight: 700, color: TEXT_PRIMARY, margin: '0 0 20px 0' }}>At a glance</h3>
              {[
                ['Average cost savings', '40 %'],
                ['SLA violation reduction', '95 %'],
                ['Deployment time', '1 hour'],
                ['Kubernetes versions', '1.20+'],
              ].map(([label, value]) => (
                <div key={label} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14, paddingBottom: 14, borderBottom: `1px solid ${BORDER}` }}>
                  <span style={{ color: TEXT_SECONDARY, fontSize: 14 }}>{label}</span>
                  <span style={{ color: GREEN, fontSize: 14, fontWeight: 700 }}>{value}</span>
                </div>
              ))}
            </div>

            {/* Benefits */}
            <div style={{ background: CARD_BG, border: `1px solid ${BORDER}`, borderRadius: 12, padding: 28 }}>
              <h3 style={{ fontSize: 16, fontWeight: 700, color: TEXT_PRIMARY, margin: '0 0 20px 0' }}>Why PreSync</h3>
              {[
                'Reduce cloud costs by 30–50 %',
                'Eliminate SLA violations during traffic spikes',
                'Faster response times for users',
                'Works with existing Kubernetes infrastructure',
              ].map((item, i) => (
                <div key={i} style={{ display: 'flex', gap: 10, marginBottom: 12 }}>
                  <span style={{ color: GREEN, fontWeight: 700, fontSize: 14 }}>+</span>
                  <span style={{ color: TEXT_SECONDARY, fontSize: 14 }}>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── FAQ ── */}
        <div style={{ marginTop: 72 }}>
          <h2 style={{ fontSize: 32, fontWeight: 700, color: TEXT_PRIMARY, margin: '0 0 32px 0' }}>Common questions</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 720 }}>
            {[
              {
                q: 'How quickly can we deploy?',
                a: 'Deployment typically takes less than one hour. PreSync installs as a Kubernetes controller and integrates with your existing auto-scaler without disruption.',
              },
              {
                q: 'Does it work with our infrastructure?',
                a: 'PreSync works with any Kubernetes cluster running 1.20 or later. Compatible with EKS, GKE, AKS, and on-premises clusters.',
              },
              {
                q: 'What data does PreSync collect?',
                a: 'PreSync only uses metrics already collected by your Kubernetes cluster. It does not send data outside your cluster unless you explicitly configure it.',
              },
              {
                q: 'Can we try it before committing?',
                a: 'Absolutely. This simulator lets you understand the concept. For a production trial, our team can set up a free evaluation period.',
              },
            ].map(({ q, a }) => (
              <details
                key={q}
                style={{ background: CARD_BG, border: `1px solid ${BORDER}`, borderRadius: 10 }}
              >
                <summary style={{ padding: '18px 24px', cursor: 'pointer', fontSize: 15, fontWeight: 600, color: TEXT_PRIMARY, listStyle: 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  {q}
                  <span style={{ color: CYAN, fontSize: 18 }}>+</span>
                </summary>
                <p style={{ padding: '0 24px 20px', margin: 0, fontSize: 14, color: TEXT_SECONDARY, lineHeight: 1.7 }}>{a}</p>
              </details>
            ))}
          </div>
        </div>

      </div>
    </div>
  )
}
