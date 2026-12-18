/**
 * Centralized content: All user-facing copy, definitions, and explanations.
 * Easy to edit and audit for accuracy and tone.
 */

// ── Glossary ───────────────────────────────────────────────────────────────
export const GLOSSARY = {
  hpa: {
    term: 'Auto-scaler (HPA)',
    definition:
      'Software that automatically adds or removes server instances based on how busy your app is. Kubernetes has a built-in auto-scaler called the Horizontal Pod Autoscaler.',
  },
  pod: {
    term: 'Server instance (pod)',
    definition:
      'A single copy of your application running on a server. When traffic increases, you typically add more instances. When it decreases, you remove them.',
  },
  sla: {
    term: 'SLA',
    definition:
      'Service Level Agreement. A promise to your users about how fast your app will respond. When your app violates the SLA (responds slower than promised), users have a bad experience.',
  },
  psi: {
    term: 'Disk pressure (PSI)',
    definition:
      'A measure of how busy your storage system is, expressed as a percentage from 0–100%. When this pressure is high, your app responds more slowly.',
  },
  forecast: {
    term: 'Forecast / Prediction',
    definition:
      'A statistical estimate of upcoming traffic based on recent patterns. PreSync uses a forecaster to look ahead and detect spikes before they hit your servers.',
  },
} as const

// ── How It Works: Restaurant Analogy ───────────────────────────────────────
export const HOW_IT_WORKS = {
  intro: 'PreSync uses a statistical forecaster to detect spikes before they hit your servers, then pre-scales your app so it\'s ready when the traffic arrives.',

  steps: [
    {
      title: 'The Old Way: Reactive (Like Calling Waiters After the Line Forms)',
      description:
        'Standard Kubernetes watches how busy your servers are right now. When traffic suddenly increases, the autoscaler notices the servers are slammed and says "We need more capacity!" — but new instances take 30 seconds to start. By then, your users already saw slow pages.',
      example: 'A restaurant manager sees the line of hungry customers growing at the door. So they call the break room and say "Send waiters!" But it takes 10 minutes for them to arrive. In the meantime, customers have been waiting and are frustrated.',
    },
    {
      title: 'Detecting the Signal: Watch for Patterns',
      description:
        'PreSync\'s forecaster monitors your server\'s resource usage (like disk pressure or CPU) looking for patterns that suggest a spike is coming — before the traffic actually arrives.',
      example: 'The restaurant manager looks outside and notices a large crowd gathering on the sidewalk before they enter. They recognize this pattern from past Friday nights.',
    },
    {
      title: 'The New Way: Predictive (Like Calling Waiters When the Crowd Appears)',
      description:
        'When PreSync detects a spike pattern, it pre-scales your app ahead of time — adding servers now so they\'re ready by the time traffic arrives. Your users never see slow pages.',
      example: 'The manager calls the break room proactively: "Big crowd is about to arrive — we need extra waiters now." By the time the customers enter, all the waiters are already in position, and service is smooth.',
    },
  ],

  comparison: {
    title: 'Reactive vs. Predictive',
    reactive: {
      title: 'Reactive (Standard Kubernetes)',
      points: ['Sees load after it arrives', 'Scales up after demand is high', 'Users already see slow pages'],
    },
    predictive: {
      title: 'Predictive (PreSync)',
      points: ['Detects load before it arrives', 'Scales up before demand hits', 'Users never see slow pages'],
    },
  },
}

// ── Limitations Note ───────────────────────────────────────────────────────
export const LIMITATIONS_NOTE =
  'The forecaster shown here is a simulated stand-in for a real machine-learning model. Results are illustrative and show what predictive scaling could achieve. For production validation, see the paper.'

// ── Results page: Why It Happened ──────────────────────────────────────────
export const WHY_IT_HAPPENED = {
  title: 'Why did this happen?',
  steps: [
    {
      step: '1. Traffic Spike Detected',
      description: 'Incoming requests jumped suddenly from baseline to peak.',
      icon: '01',
    },
    {
      step: '2. Autoscaler Responds',
      description_reactive: 'Reactive saw the spike and started new instances, but startup took 30 seconds.',
      description_predictive: 'Predictive saw the spike pattern coming and started instances in advance.',
      icon: '02',
    },
    {
      step: '3. User Impact',
      description_reactive: 'Users experienced slow pages while instances were starting.',
      description_predictive: 'PreSync instances were ready before traffic hit. Users saw fast pages.',
      icon: '03',
    },
  ],
}

// ── Metrics Labels ─────────────────────────────────────────────────────────
export const METRICS_LABELS = {
  slowSeconds: {
    label: 'Slow-Page Seconds',
    description: 'How many seconds users saw pages slower than the SLA threshold (200ms).',
  },
  peakWait: {
    label: 'Peak Response Time',
    description: 'The slowest response time experienced during the spike.',
  },
  cost: {
    label: 'Server Cost',
    description: 'Total server-seconds used. More capacity = higher cost.',
  },
}

// ── Verdict Guidance ───────────────────────────────────────────────────────
export const VERDICT = {
  predictiveWins:
    'PreSync reduced user-facing slowness by pre-scaling before the spike hit, while Reactive scaled after traffic arrived.',
  tradeoff:
    'Predictive added extra capacity early, increasing cost slightly, but users saw zero slow pages.',
  tieBreaker:
    'Both clusters behaved similarly in this run, but Predictive maintained more headroom throughout.',
}

// ── Disclaimer ─────────────────────────────────────────────────────────────
export const DISCLAIMER = 'Simulated model for illustration. Not measured production data.'

// ── Page metadata ──────────────────────────────────────────────────────────
export const PAGE_TITLE = 'PreSync Simulator'
export const PAGE_DESCRIPTION =
  'See how predictive auto-scaling prevents slow pages by pre-emptively adding capacity when traffic spikes are detected.'

export const PAPER_URL = 'https://arxiv.org/'
