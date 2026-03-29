import { describe, it, expect } from 'vitest'
import { logger, LogLevel } from './logger'

describe('logger', () => {
  it('stores logs and returns recent logs', () => {
    logger.clearLogs()
    logger.info('test info')
    logger.error('test error')
    const recent = logger.getRecentLogs(5)
    expect(recent.length).toBeGreaterThanOrEqual(2)
    expect(recent.some(r => r.message.includes('test error'))).toBeTruthy()
  })
})
