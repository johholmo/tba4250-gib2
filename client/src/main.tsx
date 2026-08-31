import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

async function bootstrap() {
  // Demo build for GitHub Pages: answer /api/* from sample data (no backend).
  if (import.meta.env.VITE_DEMO_MODE === 'true') {
    await import('./demo/demoApi')
  }

  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}

bootstrap()
