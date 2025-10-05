import { useEffect, useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
import { useMQTT } from './providers/MQTTProvider'
import { useMIDI } from './providers/MIDIProvider'

function App() {
  const [count, setCount] = useState(0)
  // const [notes, setNotes] = useState<number[]>([])

  const { isConnected, subscribeToMessages } = useMQTT()
  const { isEnabled: midiEnabled, subscribeToMessages: subscribeToMIDIMessages } = useMIDI()

  useEffect(() => {
    console.log('count', count)
  }, [count])

  return (
    <>
      <div>
        {midiEnabled ? <p style={{ color: 'green' }}>MIDI Enabled</p> : <p style={{ color: 'red' }}>MIDI Not Enabled</p>}
        {isConnected ? <p style={{ color: 'green' }}>MQTT Connected</p> : <p style={{ color: 'red' }}>MQTT Disconnected</p>}
        <a href="https://vite.dev" target="_blank">
          <img src={viteLogo} className="logo" alt="Vite logo" />
        </a>
        <a href="https://react.dev" target="_blank">
          <img src={reactLogo} className="logo react" alt="React logo" />
        </a>
      </div>
      <h1>Vite + React</h1>
      <div className="card">
        <button onClick={() => setCount((count) => count + 1)}>
          count is {count}
        </button>
        <p>
          Edit <code>src/App.tsx</code> and save to test HMR
        </p>
      </div>
      <p className="read-the-docs">
        Click on the Vite and React logos to learn more
      </p>
    </>
  )
}

export default App
