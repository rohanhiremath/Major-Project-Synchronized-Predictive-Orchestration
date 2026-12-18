module.exports = {
  ci: {
    collect: {
      url: ['http://localhost:3000'],
      numberOfRuns: 3,
      settings: {
        configPath: './lighthouserc-settings.json',
      },
    },
    upload: {
      target: 'temporary-public-storage',
    },
    assert: {
      preset: 'lighthouse:recommended',
      assertions: {
        'categories:performance': ['warn', { minScore: 0.9 }],
        'categories:accessibility': ['error', { minScore: 1.0 }],
        'categories:best-practices': ['error', { minScore: 1.0 }],
        'categories:seo': ['warn', { minScore: 0.9 }],
        'csp-xss-audit': 'off',
        'uses-http2': 'off',
        'modern-javascript-module-pattern': 'off',
      },
    },
  },
}
