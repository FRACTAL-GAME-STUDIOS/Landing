/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // Only variables starting with TEBEX_ reach the browser bundle (they are public by design).
  // Never widen this to '' : that would expose every variable of the environment, secrets included.
  envPrefix: 'TEBEX_',
  test: {
    environment: 'jsdom',
    globals: false,
  },
})
