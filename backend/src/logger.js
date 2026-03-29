// Simple backend logger with timestamp and levels
export const logger = {
  debug: (...args) => {
    if (process.env.NODE_ENV !== 'production') {
      console.debug(new Date().toISOString(), 'DEBUG', ...args)
    }
  },
  info: (...args) => {
    console.info(new Date().toISOString(), 'INFO', ...args)
  },
  warn: (...args) => {
    console.warn(new Date().toISOString(), 'WARN', ...args)
  },
  error: (...args) => {
    console.error(new Date().toISOString(), 'ERROR', ...args)
  }
}

export default logger
