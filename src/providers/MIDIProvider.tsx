import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from "react"
import { WebMidi } from 'webmidi'

interface MIDIMessage {
  data: number[]
  timestamp: number
  inputName: string
}

interface MIDIContextType {
  isEnabled: boolean
  subscribeToMessages: (callback: (message: MIDIMessage) => void) => () => void
}

const MIDIContext = createContext<MIDIContextType | undefined>(undefined)

interface MIDIProviderProps {
  children: React.ReactNode
}

export function MIDIProvider({ children }: MIDIProviderProps) {
  const [isEnabled, setIsEnabled] = useState(false)
  const messageCallbacks = useRef<Set<(message: MIDIMessage) => void>>(new Set())

  useEffect(() => {
    const startMidi = async () => {
      try {
        await WebMidi.enable()
        console.log('WebMidi enabled')
        setIsEnabled(true)
      } catch (error) {
        console.error('WebMidi error', error)
        setIsEnabled(false)
      }
    }
    startMidi()

    return () => {
      // Cleanup on unmount
      WebMidi.inputs.forEach(input => {
        input.removeListener('midimessage')
      })
    }
  }, [])

  useEffect(() => {
    if (isEnabled && WebMidi.inputs.length > 0) {
      console.log('Setting up MIDI listeners')
      
      WebMidi.inputs.forEach(input => {
        console.log('Setting up listener for input:', input.name)
        
        input.addListener('midimessage', (e) => {
          const message: MIDIMessage = {
            data: Array.from(e.data),
            timestamp: Date.now(),
            inputName: input.name || 'Unknown'
          }
          
          // console.log('MIDI message from', input.name, e.data)
          
          // Notify all subscribers
          messageCallbacks.current.forEach(callback => {
            try {
              callback(message)
            } catch (error) {
              console.error('Error in MIDI message callback:', error)
            }
          })
        })
      })
    }

    return () => {
      if (isEnabled) {
        WebMidi.inputs.forEach(input => {
          input.removeListener('midimessage')
        })
      }
    }
  }, [isEnabled])

  const subscribeToMessages = useCallback((callback: (message: MIDIMessage) => void) => {
    messageCallbacks.current.add(callback)
    
    // Return unsubscribe function
    return () => {
      messageCallbacks.current.delete(callback)
    }
  }, [])

  const value: MIDIContextType = {
    isEnabled,
    subscribeToMessages,
  }

  return (
    <MIDIContext.Provider value={value}>
      {children}
    </MIDIContext.Provider>
  )
}

export function useMIDI() {
  const context = useContext(MIDIContext)
  if (context === undefined) {
    throw new Error('useMIDI must be used within a MIDIProvider')
  }
  return context
}
