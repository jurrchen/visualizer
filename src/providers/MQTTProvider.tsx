import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from "react"
import mqtt from "mqtt"

interface MQTTMessage {
  topic: string
  payload: string
  timestamp: number
}

interface MQTTContextType {
  isConnected: boolean
  subscribeToMessages: (callback: (message: MQTTMessage) => void) => () => void
}

const TOPIC = '/strudel'
const WS_URL = 'wss://localhost:5174/mqtt'

const MQTTContext = createContext<MQTTContextType | undefined>(undefined)

interface MQTTProviderProps {
  children: React.ReactNode
}

export function MQTTProvider({ children }: MQTTProviderProps) {
  const [isConnected, setIsConnected] = useState(false)
  const messageCallbacks = useRef<Set<(message: MQTTMessage) => void>>(new Set())

  useEffect(() => {
    const mqttClient = mqtt.connect(WS_URL) // HTTP dev

    mqttClient.on('connect', () => {
      console.log('MQTT connected')
      setIsConnected(true)
      mqttClient.subscribe(TOPIC)
    })

    mqttClient.on('message', (topic, payload) => {
      const message: MQTTMessage = {
        topic,
        payload: payload.toString(),
        timestamp: Date.now()
      }
      
      console.log('message', topic, payload.toString())
      
      // Notify all subscribers
      messageCallbacks.current.forEach(callback => {
        try {
          callback(message)
        } catch (error) {
          console.error('Error in message callback:', error)
        }
      })
    })

    mqttClient.on('error', (err) => {
      console.error('mqtt error', err)
      setIsConnected(false)
    })

    mqttClient.on('disconnect', () => {
      console.log('MQTT disconnected')
      setIsConnected(false)
    })

    return () => {
      mqttClient.end(true)
    }
  }, [])

  const subscribeToMessages = useCallback((callback: (message: MQTTMessage) => void) => {
    messageCallbacks.current.add(callback)
    
    // Return unsubscribe function
    return () => {
      messageCallbacks.current.delete(callback)
    }
  }, [])

  const value: MQTTContextType = {
    isConnected,
    subscribeToMessages,
  }

  return (
    <MQTTContext.Provider value={value}>
      {children}
    </MQTTContext.Provider>
  )
}

export function useMQTT() {
  const context = useContext(MQTTContext)
  if (context === undefined) {
    throw new Error('useMQTT must be used within a MQTTProvider')
  }
  return context
}
