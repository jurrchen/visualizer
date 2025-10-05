import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import basicSsl from '@vitejs/plugin-basic-ssl'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), basicSsl()],

  server: {
    https: true as any,
    port: 5174,
    proxy: {
      // WebSocket (e.g., MQTT WS) → ws://localhost:9001
      "/mqtt": { target: "ws://localhost:9001", ws: true },
    },
  },  
})
