import { describe, it, expect, vi } from 'vitest'
import * as wrapper from './tauri-wrapper'

describe('tauri-wrapper', () => {
  it('invoke returns null in mocked environment', async () => {
    const res = await wrapper.invoke('nonexistent')
    expect(res).toBeNull()
  })
})
