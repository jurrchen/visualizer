import { useEffect, useState, useRef } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
import { useMQTT } from './providers/MQTTProvider'
import { useMIDI } from './providers/MIDIProvider'
import { animate, m, motion, useMotionValue, useTransform } from 'framer-motion'

function App() {
  const [beatCount, setBeatCount] = useState(0)
  const [isThrobbing, setIsThrobbing] = useState(false)
  const beatTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  const { isConnected, subscribeToMessages } = useMQTT()
  const { isEnabled: midiEnabled } = useMIDI()

  const v = useMotionValue(0)
  const animRef = useRef<ReturnType<typeof animate> | null>(null)

  const impulse = (amount = 100) => {
    animRef.current?.stop()

    v.set(amount)

    animRef.current = animate(v, 0, {
      type: "spring",
      stiffness: 800,   // higher = snappier
      damping: 40,      // higher = less bounce
      mass: 0.8,
      restDelta: 0.5
    })
  }  

  // Subscribe to MQTT messages for beat detection
  useEffect(() => {
    if (!subscribeToMessages) return

    const unsubscribe = subscribeToMessages((message) => {
      console.log('MQTT message received:', message)
      
      // Increment beat counter
      setBeatCount(prev => prev + 1)

      impulse(100)
    })

    return () => {
      unsubscribe()
      if (beatTimeoutRef.current) {
        clearTimeout(beatTimeoutRef.current)
      }
    }
  }, [subscribeToMessages])

  const clampedV = useTransform(v, (v) => (v / 100) + 1)

  return (
    <>
      <div>
        {midiEnabled ? <p style={{ color: 'green' }}>MIDI Enabled</p> : <p style={{ color: 'red' }}>MIDI Not Enabled</p>}
        {isConnected ? <p style={{ color: 'green' }}>MQTT Connected</p> : <p style={{ color: 'red' }}>MQTT Disconnected</p>}
        <p style={{ color: 'blue', fontSize: '18px', fontWeight: 'bold' }}>Beats received: {beatCount}</p>
        <motion.div
          style={{
            scale: clampedV,
          }}
          transition={{
            duration: 0.2,
            ease: "easeOut"
          }}
        >
          <img src={reactLogo} className="logo react" alt="React logo" />
        </motion.div>
      </div>
    </>
  )
}

export default App
