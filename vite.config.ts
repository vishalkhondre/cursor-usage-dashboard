import { defineConfig } from 'vitest/config'

export default defineConfig({
  base: '/cursor-usage-dashboard/',
  test: { include: ['src/**/*.test.{ts,tsx}'] },
})
