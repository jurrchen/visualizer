import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { MQTTProvider } from './providers/MQTTProvider'
import { MIDIProvider } from './providers/MIDIProvider'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MQTTProvider>
      <MIDIProvider>
        <App />
      </MIDIProvider>
    </MQTTProvider>
  </StrictMode>,
)
