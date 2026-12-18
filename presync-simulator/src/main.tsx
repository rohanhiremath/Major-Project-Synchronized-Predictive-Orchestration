import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import { SimulationProvider } from './context/SimulationContext'
import { initPlausible } from './analytics'
import './styles/index.css'

// Initialize analytics
initPlausible()

// Force dark mode
document.documentElement.classList.add('dark')

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <SimulationProvider>
      <App />
    </SimulationProvider>
  </React.StrictMode>,
)
