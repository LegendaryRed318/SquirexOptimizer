import '@testing-library/jest-dom'

// You can set up global mocks here, for example window.__TAURI__ mock
Object.defineProperty(window, '__TAURI__', {
  configurable: true,
  writable: true,
  value: {
    invoke: async (cmd: string, args?: any) => null
  }
})

// Mock Tauri modules for the test environment so imports resolve
import { vi } from 'vitest'

vi.mock('@tauri-apps/api/tauri', () => ({
  invoke: async (cmd: string, args?: any) => null
}))

vi.mock('@tauri-apps/api/event', () => ({
  listen: async (event: string, handler: (e: any) => void) => {
    // return unlisten function
    return () => {}
  }
}))
