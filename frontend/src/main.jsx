import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// In production (when VITE_API_BASE_URL is set), route relative /api/* requests to the deployed backend
const apiBase = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '')
if (apiBase) {
  const originalFetch = window.fetch.bind(window)
  window.fetch = (input, init) => {
    if (typeof input === 'string' && input.startsWith('/api')) {
      return originalFetch(`${apiBase}${input}`, init)
    }
    return originalFetch(input, init)
  }
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
