import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import type { WsBootstrap } from './types'

const raw = document.getElementById('ws-data')?.textContent
const rootEl = document.getElementById('root')

if (raw && rootEl) {
  const bootstrap = JSON.parse(raw) as WsBootstrap
  createRoot(rootEl).render(
    <StrictMode>
      <App bootstrap={bootstrap} />
    </StrictMode>
  )
}
