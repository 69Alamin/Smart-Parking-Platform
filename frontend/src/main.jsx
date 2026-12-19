import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import '../../Admin/src/index.css'
import '../../driver/src/styles/globals.css'
import App from './App.jsx'

async function enableMocks() {
  if (import.meta.env.DEV) {
    const { worker } = await import('../../driver/src/mocks/browser')
    await worker.start({ onUnhandledRequest: 'bypass' })
  }
}

enableMocks().then(() => {
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </StrictMode>,
  )
})
