import { useEffect, useState, useRef } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
import { useMQTT } from './providers/MQTTProvider'
import { useMIDI } from './providers/MIDIProvider'
import { motion } from 'framer-motion'

function App() {
  const [count, setCount] = useState(0)
  const [beatCount, setBeatCount] = useState(0)
  const [isThrobbing, setIsThrobbing] = useState(false)
  const beatTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  const { isConnected, subscribeToMessages } = useMQTT()
  const { isEnabled: midiEnabled } = useMIDI()

  // Subscribe to MQTT messages for beat detection
  useEffect(() => {
    if (!subscribeToMessages) return

    const unsubscribe = subscribeToMessages((message) => {
      console.log('MQTT message received:', message)
      
      // Increment beat counter
      setBeatCount(prev => prev + 1)
      
      // Trigger throb animation
      setIsThrobbing(true)
      
      // Clear any existing timeout
      if (beatTimeoutRef.current) {
        clearTimeout(beatTimeoutRef.current)
      }
      
      // Reset throb state after animation
      beatTimeoutRef.current = setTimeout(() => {
        setIsThrobbing(false)
      }, 200)
    })

    return () => {
      unsubscribe()
      if (beatTimeoutRef.current) {
        clearTimeout(beatTimeoutRef.current)
      }
    }
  }, [subscribeToMessages])

  useEffect(() => {
    console.log('count', count)
  }, [count])

  return (
    <>
      <div>
        {midiEnabled ? <p style={{ color: 'green' }}>MIDI Enabled</p> : <p style={{ color: 'red' }}>MIDI Not Enabled</p>}
        {isConnected ? <p style={{ color: 'green' }}>MQTT Connected</p> : <p style={{ color: 'red' }}>MQTT Disconnected</p>}
        <p style={{ color: 'blue', fontSize: '18px', fontWeight: 'bold' }}>Beats received: {beatCount}</p>
        <motion.a 
          href="https://react.dev" 
          target="_blank"
          animate={{
            scale: isThrobbing ? 1.3 : 1,
            rotate: isThrobbing ? 360 : 0,
          }}
          transition={{
            duration: 0.2,
            ease: "easeOut"
          }}
        >
          <img src={reactLogo} className="logo react" alt="React logo" />
        </motion.a>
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
