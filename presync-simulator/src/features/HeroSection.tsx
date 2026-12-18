/**
 * HeroSection – heavily animated dark landing page.
 * Particles, meteors, animated grid, typing text, orbit rings,
 * waveform, shimmer cards, flare sweeps, counter roll-up.
 */

import React, { useEffect, useRef, useState } from 'react'

/* ─────────────────────────────────────────────
   PARTICLE CANVAS
   ───────────────────────────────────────────── */
function ParticleCanvas() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current; if (!c) return
    const ctx = c.getContext('2d'); if (!ctx) return
    let w = c.offsetWidth, h = c.offsetHeight
    c.width = w; c.height = h
    const cols = ['#a78bfa','#22d3ee','#818cf8','#6366f1','#4ade80']
    const pts = Array.from({ length: 100 }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      r: Math.random() * 1.6 + 0.3,
      dx: (Math.random() - 0.5) * 0.35,
      dy: (Math.random() - 0.5) * 0.35,
      a: Math.random() * 0.55 + 0.15,
      col: cols[Math.floor(Math.random() * cols.length)],
    }))
    let raf: number
    const draw = () => {
      ctx.clearRect(0, 0, w, h)
      for (const p of pts) {
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fillStyle = p.col; ctx.globalAlpha = p.a; ctx.fill()
        p.x += p.dx; p.y += p.dy
        if (p.x < 0) p.x = w; if (p.x > w) p.x = 0
        if (p.y < 0) p.y = h; if (p.y > h) p.y = 0
      }
      ctx.globalAlpha = 1
      raf = requestAnimationFrame(draw)
    }
    draw()
    const onResize = () => { w = c.offsetWidth; h = c.offsetHeight; c.width = w; c.height = h }
    window.addEventListener('resize', onResize)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', onResize) }
  }, [])
  return <canvas ref={ref} style={{ position:'absolute', inset:0, width:'100%', height:'100%', pointerEvents:'none', zIndex:1 }} />
}

/* ─────────────────────────────────────────────
   METEOR
   ───────────────────────────────────────────── */
function Meteor({ top, left, delay }: { top: string; left: string; delay: number }) {
  return (
    <div style={{
      position: 'absolute', top, left,
      width: 2, height: 120,
      background: 'linear-gradient(180deg, rgba(167,139,250,0) 0%, #a78bfa 50%, rgba(167,139,250,0) 100%)',
      borderRadius: 999,
      animation: `meteor ${2.5 + delay * 0.5}s linear infinite`,
      animationDelay: `${delay}s`,
      pointerEvents: 'none', zIndex: 1,
    }} />
  )
}

/* ─────────────────────────────────────────────
   TYPING BADGE
   ───────────────────────────────────────────── */
const WORDS = ['Kubernetes HPA', 'Traffic Spikes', 'SLA Violations', 'Cloud Costs', 'Latency']
function TypingBadge() {
  const [idx, setIdx] = useState(0)
  const [text, setText] = useState('')
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    const target = WORDS[idx]
    if (!deleting && text.length < target.length) {
      const t = setTimeout(() => setText(target.slice(0, text.length + 1)), 80)
      return () => clearTimeout(t)
    }
    if (!deleting && text.length === target.length) {
      const t = setTimeout(() => setDeleting(true), 1600)
      return () => clearTimeout(t)
    }
    if (deleting && text.length > 0) {
      const t = setTimeout(() => setText(text.slice(0, -1)), 45)
      return () => clearTimeout(t)
    }
    if (deleting && text.length === 0) {
      setDeleting(false)
      setIdx(i => (i + 1) % WORDS.length)
    }
  }, [text, deleting, idx])

  return (
    <span style={{ color: '#22d3ee', fontWeight: 700 }}>
      {text}<span style={{ borderRight: '2px solid #22d3ee', marginLeft: 1, animation: 'wave 0.8s step-end infinite' }}/>
    </span>
  )
}

/* ─────────────────────────────────────────────
   ANIMATED COUNTER
   ───────────────────────────────────────────── */
function Counter({ target, suffix = '' }: { target: number; suffix?: string }) {
  const [val, setVal] = useState(0)
  useEffect(() => {
    let cur = 0
    const step = Math.ceil(target / 50)
    const t = setInterval(() => {
      cur += step
      if (cur >= target) { setVal(target); clearInterval(t) } else setVal(cur)
    }, 25)
    return () => clearInterval(t)
  }, [target])
  return <span style={{ animation: 'numberRoll 0.4s ease both' }}>{val}{suffix}</span>
}

/* ─────────────────────────────────────────────
   FLOATING CARDS
   ───────────────────────────────────────────── */
function BarCard() {
  const heights = [40,60,45,70,50,65,55,48,72,58]
  return (
    <div className="anim-float anim-glow neon-card flare-parent"
      style={{ position:'absolute', top:10, left:0, width:230, padding:22,
        background:'linear-gradient(135deg,rgba(124,58,237,0.92),rgba(76,29,149,0.97))',
        boxShadow:'0 24px 48px rgba(124,58,237,0.45)', backdropFilter:'blur(14px)' }}>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:4 }}>
        <span style={{ fontSize:11, fontWeight:600, color:'#c4b5fd' }}>Response Times</span>
        <div className="waveform"><span/><span/><span/><span/><span/><span/><span/></div>
      </div>
      <div style={{ fontSize:10, color:'#8b5cf6', marginBottom:14 }}>Live monitoring</div>
      <div style={{ display:'flex', gap:3, height:68, alignItems:'flex-end' }}>
        {heights.map((h, i) => (
          <div key={i} style={{
            flex:1, borderRadius:'3px 3px 0 0',
            background: i > 6 ? 'linear-gradient(180deg,#4ade80,#22d3ee)' : 'linear-gradient(180deg,#a78bfa,#7c3aed)',
            height:`${h}%`,
            animation:`fadeInUp 0.4s ease both`,
            animationDelay:`${i * 0.05}s`,
          }} />
        ))}
      </div>
    </div>
  )
}

function PodCard() {
  return (
    <div className="anim-float-rev neon-card flare-parent"
      style={{ position:'absolute', top:60, right:0, width:230, padding:22,
        background:'linear-gradient(135deg,rgba(14,116,144,0.92),rgba(22,78,99,0.97))',
        boxShadow:'0 24px 48px rgba(6,182,212,0.3)', backdropFilter:'blur(14px)' }}>
      <div style={{ fontSize:11, fontWeight:600, color:'#67e8f9', marginBottom:4 }}>Server Instances</div>
      <div style={{ fontSize:10, color:'#0e7490', marginBottom:16 }}>Auto-scaling active</div>
      {[['Reactive','#f87171',100],['Predictive','#4ade80',67]].map(([label, color, pct]) => (
        <div key={label as string} style={{ marginBottom:12 }}>
          <div style={{ display:'flex', justifyContent:'space-between', marginBottom:4 }}>
            <span style={{ fontSize:11, color:'#a5f3fc' }}>{label as string}</span>
            <span style={{ fontSize:11, color: color as string, fontWeight:700 }}>{label === 'Reactive' ? '12' : '8'} pods</span>
          </div>
          <div style={{ background:'rgba(255,255,255,0.1)', borderRadius:999, height:5 }}>
            <div style={{ background: color as string, borderRadius:999, height:5,
              width:`${pct}%`, animation:'fillBar 1.2s ease both',
              '--fill-w': `${pct}%` } as React.CSSProperties} />
          </div>
        </div>
      ))}
    </div>
  )
}

function SlaCard() {
  const [n, setN] = useState(0)
  useEffect(() => {
    let cur = 0
    const t = setInterval(() => { cur += 2; if (cur >= 67) { setN(67); clearInterval(t) } else setN(cur) }, 28)
    return () => clearInterval(t)
  }, [])
  return (
    <div className="anim-wobble neon-card flare-parent"
      style={{ position:'absolute', bottom:0, right:30, width:230, padding:22,
        background:'linear-gradient(135deg,rgba(185,28,28,0.92),rgba(124,45,18,0.97))',
        boxShadow:'0 24px 48px rgba(239,68,68,0.3)', backdropFilter:'blur(14px)',
        animationDelay:'2s' }}>
      <div style={{ fontSize:11, fontWeight:600, color:'#fca5a5', marginBottom:4 }}>SLA Violations</div>
      <div style={{ fontSize:10, color:'#ef4444', marginBottom:12 }}>Reduction with PreSync</div>
      <div style={{ display:'flex', alignItems:'baseline', gap:4, marginBottom:14 }}>
        <span style={{ fontSize:38, fontWeight:800, color:'#4ade80', animation:'numberRoll 0.4s ease both' }}>-{n}</span>
        <span style={{ fontSize:22, fontWeight:700, color:'#4ade80' }}>%</span>
      </div>
      <div style={{ background:'rgba(255,255,255,0.1)', borderRadius:999, height:7 }}>
        <div style={{ background:'linear-gradient(90deg,#4ade80,#22d3ee)', borderRadius:999, height:7,
          width:`${n}%`, transition:'width 0.08s ease' }} />
      </div>
    </div>
  )
}

/* ─────────────────────────────────────────────
   RING PULSE DECORATION
   ───────────────────────────────────────────── */
function RingPulse({ color, size, style }: { color: string; size: number; style?: React.CSSProperties }) {
  return (
    <div style={{ position:'absolute', width:size, height:size, pointerEvents:'none', ...style }}>
      {[0,0.7,1.4].map((d,i) => (
        <div key={i} style={{ position:'absolute', inset:0, borderRadius:'50%',
          border:`1px solid ${color}`, animation:`ringPulse 2.8s ease-out infinite`, animationDelay:`${d}s` }} />
      ))}
    </div>
  )
}

/* ─────────────────────────────────────────────
   ORBIT DECORATION
   ───────────────────────────────────────────── */
function OrbitDot({ color, size, orbitR, duration }: { color: string; size: number; orbitR: number; duration: number }) {
  return (
    <div style={{ position:'absolute', width: orbitR*2, height: orbitR*2,
      top:'50%', left:'50%', transform:'translate(-50%,-50%)', pointerEvents:'none' }}>
      <div style={{ width: size, height: size, borderRadius:'50%', background: color,
        boxShadow:`0 0 8px ${color}`,
        animation:`orbit ${duration}s linear infinite` }} />
    </div>
  )
}

/* ─────────────────────────────────────────────
   MAIN COMPONENT
   ───────────────────────────────────────────── */
export function HeroSection(): React.ReactElement {
  return (
    <div style={{ minHeight:'100vh', background:'#020617', position:'relative', overflow:'hidden' }}>

      {/* animated grid */}
      <div className="animated-grid" style={{ position:'absolute', inset:0, zIndex:0, opacity:0.6 }} />

      {/* particle canvas */}
      <ParticleCanvas />

      {/* gradient orbs */}
      <div className="anim-blob1" style={{ position:'absolute', top:'5%', right:'8%', width:520, height:520, background:'radial-gradient(circle,rgba(124,58,237,0.22) 0%,transparent 70%)', borderRadius:'50%', pointerEvents:'none', zIndex:0 }} />
      <div className="anim-blob2" style={{ position:'absolute', bottom:'8%', left:'3%', width:460, height:460, background:'radial-gradient(circle,rgba(6,182,212,0.18) 0%,transparent 70%)', borderRadius:'50%', pointerEvents:'none', zIndex:0 }} />
      <div className="anim-blob3" style={{ position:'absolute', top:'45%', left:'38%', width:360, height:360, background:'radial-gradient(circle,rgba(79,70,229,0.14) 0%,transparent 70%)', borderRadius:'50%', pointerEvents:'none', zIndex:0 }} />

      {/* meteors */}
      <Meteor top="10%" left="80%" delay={0} />
      <Meteor top="5%"  left="60%" delay={1.2} />
      <Meteor top="20%" left="90%" delay={2.4} />
      <Meteor top="3%"  left="45%" delay={3.6} />
      <Meteor top="15%" left="70%" delay={0.8} />

      {/* ring pulses */}
      <RingPulse color="rgba(167,139,250,0.35)" size={140} style={{ top:'12%', left:'6%' }} />
      <RingPulse color="rgba(34,211,238,0.3)"  size={90}  style={{ top:'60%', left:'88%' }} />
      <RingPulse color="rgba(74,222,128,0.25)" size={70}  style={{ top:'80%', left:'15%' }} />

      {/* rotating rings */}
      <div className="anim-spin-slow" style={{ position:'absolute', top:'18%', right:'28%', width:320, height:320, border:'1px dashed rgba(99,102,241,0.18)', borderRadius:'50%', pointerEvents:'none', zIndex:0 }} />
      <div style={{ position:'absolute', top:'18%', right:'28%', width:320, height:320, animation:'rotateSlow 30s linear infinite reverse', pointerEvents:'none', zIndex:0 }}>
        <OrbitDot color="#a78bfa" size={8} orbitR={160} duration={8} />
      </div>
      <div style={{ position:'absolute', top:'40%', left:'2%', width:200, height:200, border:'1px dashed rgba(34,211,238,0.12)', borderRadius:'50%', animation:'rotateSlow 25s linear infinite', pointerEvents:'none', zIndex:0 }} />

      {/* content */}
      <div style={{ position:'relative', zIndex:2 }}>

        {/* ── NAV ── */}
        <nav style={{ background:'linear-gradient(90deg,#3730a3,#4f46e5,#7c3aed)', borderBottom:'1px solid rgba(255,255,255,0.1)', position:'sticky', top:0, zIndex:40 }}>
          <div style={{ maxWidth:1280, margin:'0 auto', padding:'0 48px', height:64, display:'flex', alignItems:'center', gap:32 }}>
            <span className="anim-neon" style={{ fontSize:20, fontWeight:700, color:'#fff' }}>PreSync</span>
            <div style={{ display:'flex', alignItems:'center', gap:32, marginLeft:'auto' }}>
              {['Product','Resources','Pricing','About'].map(l => (
                <a key={l} href="#" style={{ color:'#c7d2fe', fontSize:14, textDecoration:'none', transition:'color 0.15s' }}>{l}</a>
              ))}
              <button style={{ background:'#7c3aed', border:'1px solid rgba(255,255,255,0.3)', color:'#fff', padding:'8px 20px', borderRadius:8, fontSize:14, fontWeight:600, cursor:'pointer', whiteSpace:'nowrap', transition:'transform 0.15s, box-shadow 0.15s' }}>
                Book a Demo
              </button>
            </div>
          </div>
        </nav>

        {/* ── HERO BODY ── */}
        <div style={{ maxWidth:1280, margin:'0 auto', padding:'100px 48px 80px', display:'grid', gridTemplateColumns:'1fr 1fr', gap:64, alignItems:'center' }}>

          {/* Left */}
          <div className="anim-fade-left" style={{ display:'flex', flexDirection:'column', gap:28 }}>
            {/* live badge */}
            <div style={{ display:'inline-flex', alignItems:'center', gap:10, background:'rgba(167,139,250,0.12)', border:'1px solid rgba(167,139,250,0.35)', borderRadius:999, padding:'7px 18px', width:'fit-content' }}>
              <div style={{ display:'flex', gap:3 }}>
                <div className="dot-loader"><span/><span/><span/></div>
              </div>
              <span style={{ fontSize:12, fontWeight:600, color:'#c4b5fd', letterSpacing:'0.05em' }}>
                FIXING &nbsp;<TypingBadge />
              </span>
            </div>

            {/* headline */}
            <h1 style={{ fontSize:62, fontWeight:800, lineHeight:1.08, margin:0, color:'#f1f5f9' }}>
              Predictive<br />
              <span className="shimmer-text">Autoscaling</span><br />
              for Kubernetes
            </h1>

            <p style={{ fontSize:17, color:'#94a3b8', lineHeight:1.7, margin:0, maxWidth:480 }}>
              See how PreSync outperforms traditional reactive scaling. Run an interactive simulation and understand the power of prediction.
            </p>

            {/* CTAs */}
            <div style={{ display:'flex', gap:16, flexWrap:'wrap' }}>
              <button className="flare-parent" style={{ background:'linear-gradient(90deg,#7c3aed,#4f46e5)', color:'#fff', padding:'14px 36px', borderRadius:10, fontSize:15, fontWeight:700, border:'none', cursor:'pointer', boxShadow:'0 8px 28px rgba(124,58,237,0.5)', position:'relative', overflow:'hidden' }}>
                Start Simulation →
              </button>
              <button style={{ background:'transparent', color:'#94a3b8', padding:'14px 32px', borderRadius:10, fontSize:15, fontWeight:600, border:'1px solid #334155', cursor:'pointer', transition:'border-color 0.2s, color 0.2s' }}>
                Learn More
              </button>
            </div>

            {/* stat row with counter roll */}
            <div className="anim-fade-up anim-delay-4" style={{ display:'flex', gap:40, marginTop:8, paddingTop:24, borderTop:'1px solid #0f172a' }}>
              {[['67','%','SLA reduction'],['40','%','Cost savings'],['90','s','Look-ahead']].map(([v,s,l]) => (
                <div key={l}>
                  <div style={{ fontSize:28, fontWeight:800, color:'#a78bfa', display:'flex', alignItems:'baseline', gap:2 }}>
                    <Counter target={parseInt(v)} /><span style={{ fontSize:18 }}>{s}</span>
                  </div>
                  <div style={{ fontSize:12, color:'#475569', marginTop:2 }}>{l}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Right – floating cards */}
          <div className="anim-fade-right" style={{ position:'relative', height:440 }}>
            <BarCard />
            <PodCard />
            <SlaCard />
          </div>
        </div>

        {/* ── FEATURES ── */}
        <div style={{ maxWidth:1280, margin:'0 auto', padding:'48px 48px 80px', borderTop:'1px solid #0f172a' }}>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:24 }}>
            {[
              { title:'Interactive Simulation', body:'Run real-time simulations comparing reactive vs predictive autoscaling on the same traffic patterns.', icon:'01', col:'#a78bfa' },
              { title:'No Installation',         body:'Everything runs in your browser. No sign-up, no data collection. Start immediately.',               icon:'02', col:'#22d3ee' },
              { title:'Research-Backed',          body:'Based on peer-reviewed academic research. See methodology and production validation details.',       icon:'03', col:'#4ade80' },
            ].map((f, i) => (
              <div key={f.title}
                className={`hover-lift anim-fade-up anim-delay-${i + 3} flare-parent`}
                style={{ background:'#0f172a', border:'1px solid #1e293b', borderTop:`3px solid ${f.col}`, borderRadius:12, padding:28, position:'relative', overflow:'hidden' }}>
                <div style={{ fontSize:13, fontWeight:700, color: f.col, fontFamily:'monospace', marginBottom:14, letterSpacing:'0.1em' }}>{f.icon}</div>
                <h3 style={{ fontSize:16, fontWeight:700, color:'#f1f5f9', margin:'0 0 10px 0' }}>{f.title}</h3>
                <p style={{ fontSize:14, color:'#64748b', lineHeight:1.6, margin:0 }}>{f.body}</p>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  )
}
