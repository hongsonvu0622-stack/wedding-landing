import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { apiPlugin } from './vite-api-plugin.ts'
import { calendarPlugin } from './vite-calendar-plugin.ts'

export default defineConfig({
  plugins: [react(), apiPlugin(), calendarPlugin()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}', 'server/**/*.test.ts', 'scripts/**/*.test.mjs'],
  },
})
