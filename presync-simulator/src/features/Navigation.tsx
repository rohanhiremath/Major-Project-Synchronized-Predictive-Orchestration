/**
 * Navigation – dark kubesense-style, inline styles only.
 */

import React from 'react'

export type NavigationTab = 'home' | 'how-it-works' | 'book-demo' | 'simulation'

interface NavigationProps {
  currentTab: NavigationTab
  onTabChange: (tab: NavigationTab) => void
}

const HEADER_BG = 'linear-gradient(90deg, #3730a3, #4f46e5, #7c3aed)'
const TEXT_ACTIVE = '#ffffff'
const TEXT_INACTIVE = '#c7d2fe'
const UNDERLINE = '#a78bfa'

export function Navigation({ currentTab, onTabChange }: NavigationProps): React.ReactElement {
  const tabs: Array<{ id: NavigationTab; label: string }> = [
    { id: 'how-it-works', label: 'How it Works' },
    { id: 'simulation',   label: 'Simulation' },
    { id: 'book-demo',    label: 'Book a Demo' },
  ]

  return (
    <nav style={{
      background: HEADER_BG,
      borderBottom: '1px solid rgba(255,255,255,0.1)',
      position: 'sticky',
      top: 0,
      zIndex: 40,
    }}>
      <div style={{
        maxWidth: 1280,
        margin: '0 auto',
        padding: '0 48px',
        height: 64,
        display: 'flex',
        alignItems: 'center',
        gap: 32,
      }}>
        {/* Logo */}
        <button
          onClick={() => onTabChange('home')}
          style={{
            background: 'none',
            border: 'none',
            fontSize: 20,
            fontWeight: 700,
            color: '#ffffff',
            cursor: 'pointer',
            padding: 0,
            whiteSpace: 'nowrap',
          }}
        >
          PreSync
        </button>

        {/* Nav tabs */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginLeft: 'auto' }}>
          {tabs.map(tab => {
            const isActive = currentTab === tab.id
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                style={{
                  background: 'none',
                  border: 'none',
                  borderBottom: isActive ? `2px solid ${UNDERLINE}` : '2px solid transparent',
                  padding: '0 16px',
                  height: 64,
                  fontSize: 14,
                  fontWeight: isActive ? 600 : 400,
                  color: isActive ? TEXT_ACTIVE : TEXT_INACTIVE,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  transition: 'color 0.15s',
                }}
              >
                {tab.label}
              </button>
            )
          })}

          {/* Book a Demo CTA button */}
          <button
            onClick={() => onTabChange('book-demo')}
            style={{
              background: '#7c3aed',
              border: '1px solid rgba(255,255,255,0.25)',
              color: '#ffffff',
              padding: '8px 20px',
              borderRadius: 8,
              fontSize: 14,
              fontWeight: 600,
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              marginLeft: 16,
            }}
          >
            Book a Demo
          </button>
        </div>
      </div>
    </nav>
  )
}
