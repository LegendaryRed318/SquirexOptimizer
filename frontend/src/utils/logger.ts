// Logging utility for SQUIRE X OPTIMIZER OS
export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3,
  FATAL = 4
}

// Environment utility for frontend - simplified version
const getEnvVar = (key: string, defaultValue?: string): string | undefined => {
  // Use import.meta.env provided by Vite (typed in vite-env.d.ts)
  try {
    const env: any = (import.meta as any).env || ({} as any)

    // Vite exposes many variables as VITE_* or MODE; some code may use NODE_ENV
    if (key === 'NODE_ENV') {
      return env.MODE || env.NODE_ENV || defaultValue
    }

    return env[key] ?? defaultValue
  } catch (e) {
    return defaultValue
  }
}

const isDevelopment = (): boolean => {
  return getEnvVar('NODE_ENV', 'development') === 'development'
}

const isProduction = (): boolean => {
  return getEnvVar('NODE_ENV', 'development') === 'production'
}

interface LogEntry {
  level: LogLevel
  message: string
  timestamp: Date
  context?: string
  data?: any
  error?: Error
}

class Logger {
  private minLevel: LogLevel = LogLevel.INFO
  private logs: LogEntry[] = []
  private maxLogs: number = 1000

  constructor() {
    // Set log level based on environment
    if (isDevelopment()) {
      this.minLevel = LogLevel.DEBUG
    } else {
      this.minLevel = LogLevel.INFO
    }
  }

  private shouldLog(level: LogLevel): boolean {
    return level >= this.minLevel
  }

  private formatMessage(entry: LogEntry): string {
    const timestamp = entry.timestamp.toISOString()
    const levelName = LogLevel[entry.level].padEnd(5)
    const context = entry.context ? `[${entry.context}]` : ''
    return `${timestamp} ${levelName} ${context} ${entry.message}`
  }

  private log(level: LogLevel, message: string, context?: string, data?: any, error?: Error) {
    if (!this.shouldLog(level)) return

    const entry: LogEntry = {
      level,
      message,
      timestamp: new Date(),
      context,
      data,
      error
    }

    // Console output
    const formattedMessage = this.formatMessage(entry)

    switch (level) {
      case LogLevel.DEBUG:
        console.debug(formattedMessage, data || '')
        break
      case LogLevel.INFO:
        console.info(formattedMessage, data || '')
        break
      case LogLevel.WARN:
        console.warn(formattedMessage, data || '', error || '')
        break
      case LogLevel.ERROR:
      case LogLevel.FATAL:
        console.error(formattedMessage, data || '', error || '')
        break
    }

    // Store log entry
    this.logs.push(entry)

    // Keep only recent logs
    if (this.logs.length > this.maxLogs) {
      this.logs = this.logs.slice(-this.maxLogs)
    }

    // Send to external logging service in production
    if (isProduction() && level >= LogLevel.ERROR) {
      this.sendToExternalService(entry)
    }
  }

  private async sendToExternalService(entry: LogEntry) {
    try {
      // In a real app, you'd send to services like Sentry, LogRocket, etc.
      // For now, we'll just store in localStorage for debugging
      const errorLogs = JSON.parse(localStorage.getItem('squire_error_logs') || '[]')
      errorLogs.push({
        ...entry,
        stack: entry.error?.stack
      })

      // Keep only last 50 error logs
      if (errorLogs.length > 50) {
        errorLogs.splice(0, errorLogs.length - 50)
      }

      localStorage.setItem('squire_error_logs', JSON.stringify(errorLogs))
    } catch (error) {
      console.error('Failed to send log to external service:', error)
    }
  }

  debug(message: string, context?: string, data?: any) {
    this.log(LogLevel.DEBUG, message, context, data)
  }

  info(message: string, context?: string, data?: any) {
    this.log(LogLevel.INFO, message, context, data)
  }

  warn(message: string, context?: string, data?: any, error?: Error) {
    this.log(LogLevel.WARN, message, context, data, error)
  }

  error(message: string, context?: string, data?: any, error?: Error) {
    this.log(LogLevel.ERROR, message, context, data, error)
  }

  fatal(message: string, context?: string, data?: any, error?: Error) {
    this.log(LogLevel.FATAL, message, context, data, error)
  }

  // Get recent logs for debugging
  getRecentLogs(count: number = 50): LogEntry[] {
    return this.logs.slice(-count)
  }

  // Clear logs
  clearLogs() {
    this.logs = []
  }

  // Export logs for debugging
  exportLogs(): string {
    return JSON.stringify(this.logs, null, 2)
  }
}

// Create singleton logger instance
export const logger = new Logger()

// React hook for logging in components
export const useLogger = (context?: string) => {
  return {
    debug: (message: string, data?: any) => logger.debug(message, context, data),
    info: (message: string, data?: any) => logger.info(message, context, data),
    warn: (message: string, data?: any, error?: Error) => logger.warn(message, context, data, error),
    error: (message: string, data?: any, error?: Error) => logger.error(message, context, data, error),
    fatal: (message: string, data?: any, error?: Error) => logger.fatal(message, context, data, error),
  }
}

// API request/response logging middleware
export const logApiRequest = (method: string, url: string, data?: any) => {
  logger.debug(`API Request: ${method} ${url}`, 'API', data)
}

export const logApiResponse = (method: string, url: string, status: number, data?: any) => {
  if (status >= 400) {
    logger.error(`API Response: ${method} ${url} - ${status}`, 'API', { status, data })
  } else {
    logger.debug(`API Response: ${method} ${url} - ${status}`, 'API', { status, data })
  }
}

// Performance logging
export const logPerformance = (operation: string, duration: number, data?: any) => {
  if (duration > 1000) {
    logger.warn(`Slow operation: ${operation} took ${duration}ms`, 'Performance', { operation, duration, ...data })
  } else {
    logger.debug(`Performance: ${operation} took ${duration}ms`, 'Performance', { operation, duration, ...data })
  }
}
