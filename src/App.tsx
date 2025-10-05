import { useEffect, useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
import { WebMidi } from 'webmidi'

function App() {
  const [count, setCount] = useState(0)
  const [started, setStarted] = useState(false)
  const [notes, setNotes] = useState<number[]>([])

  useEffect(() => {
    const startMidi = async () => {
      await WebMidi.enable().catch((e) => {
        console.error('WebMidi error', e)
      })
      console.warn('WebMidi enabled')
      setStarted(true)
    }
    startMidi()

    console.log('count', count)
  }, [])

  useEffect(() => {
    if (started) {
      console.warn('started')
      WebMidi.inputs.forEach(input => {
        console.log('input', input)
        input.addListener('midimessage', (e) => {
          console.log('midimessage', e.data)
          // setNotes(prev => [...prev, e.data[1]])
        })
      })
    }
    return () => {
      WebMidi.inputs.forEach(input => {
        input.removeListener('midimessage')
      })
    }
  }, [started])

  return (
    <>
      <div>
        {started ? <p style={{ color: 'green' }}>Started</p> : <p style={{ color: 'red' }}>Not started</p>}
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
