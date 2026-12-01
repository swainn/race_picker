import { configDefaults, defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: { port: 5174 },
  // Local git worktrees live under .worktrees/ (git-ignored); keep their
  // copies of the test files out of this checkout's test run.
  test: { exclude: [...configDefaults.exclude, '.worktrees/**'] },
})
