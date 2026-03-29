// Input validation utilities for SQUIRE X OPTIMIZER OS
import { logger } from './logger'

export interface ValidationResult {
  isValid: boolean
  errors: string[]
  sanitizedValue?: any
}

export class InputValidator {
  // Email validation
  static validateEmail(email: string): ValidationResult {
    const errors: string[] = []

    if (!email || typeof email !== 'string') {
      errors.push('Email is required')
      return { isValid: false, errors }
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      errors.push('Invalid email format')
    }

    if (email.length > 254) {
      errors.push('Email is too long')
    }

    return {
      isValid: errors.length === 0,
      errors,
      sanitizedValue: email.toLowerCase().trim()
    }
  }

  // Username validation
  static validateUsername(username: string): ValidationResult {
    const errors: string[] = []

    if (!username || typeof username !== 'string') {
      errors.push('Username is required')
      return { isValid: false, errors }
    }

    if (username.length < 3) {
      errors.push('Username must be at least 3 characters')
    }

    if (username.length > 30) {
      errors.push('Username must be less than 30 characters')
    }

    // Only allow alphanumeric, underscore, and hyphen
    const usernameRegex = /^[a-zA-Z0-9_-]+$/
    if (!usernameRegex.test(username)) {
      errors.push('Username can only contain letters, numbers, underscores, and hyphens')
    }

    return {
      isValid: errors.length === 0,
      errors,
      sanitizedValue: username.trim()
    }
  }

  // Password validation
  static validatePassword(password: string): ValidationResult {
    const errors: string[] = []

    if (!password || typeof password !== 'string') {
      errors.push('Password is required')
      return { isValid: false, errors }
    }

    if (password.length < 8) {
      errors.push('Password must be at least 8 characters')
    }

    if (password.length > 128) {
      errors.push('Password is too long')
    }

    // Check for at least one uppercase, lowercase, number, and special character
    if (!/[A-Z]/.test(password)) {
      errors.push('Password must contain at least one uppercase letter')
    }

    if (!/[a-z]/.test(password)) {
      errors.push('Password must contain at least one lowercase letter')
    }

    if (!/\d/.test(password)) {
      errors.push('Password must contain at least one number')
    }

    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
      errors.push('Password must contain at least one special character')
    }

    return {
      isValid: errors.length === 0,
      errors
    }
  }

  // URL validation
  static validateUrl(url: string): ValidationResult {
    const errors: string[] = []

    if (!url || typeof url !== 'string') {
      errors.push('URL is required')
      return { isValid: false, errors }
    }

    try {
      new URL(url)
    } catch {
      errors.push('Invalid URL format')
    }

    return {
      isValid: errors.length === 0,
      errors,
      sanitizedValue: url.trim()
    }
  }

  // Profile data validation
  static validateProfileData(data: any): ValidationResult {
    const errors: string[] = []

    if (!data || typeof data !== 'object') {
      errors.push('Profile data must be an object')
      return { isValid: false, errors }
    }

    // Validate name if provided
    if (data.name !== undefined) {
      if (typeof data.name !== 'string') {
        errors.push('Name must be a string')
      } else if (data.name.length > 100) {
        errors.push('Name is too long')
      }
    }

    // Validate bio if provided
    if (data.bio !== undefined) {
      if (typeof data.bio !== 'string') {
        errors.push('Bio must be a string')
      } else if (data.bio.length > 500) {
        errors.push('Bio is too long')
      }
    }

    // Validate avatar URL if provided
    if (data.avatar !== undefined && data.avatar !== null) {
      const avatarValidation = this.validateUrl(data.avatar)
      if (!avatarValidation.isValid) {
        errors.push(...avatarValidation.errors.map(err => `Avatar: ${err}`))
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
      sanitizedValue: data
    }
  }

  // Post content validation
  static validatePostContent(content: string): ValidationResult {
    const errors: string[] = []

    if (!content || typeof content !== 'string') {
      errors.push('Content is required')
      return { isValid: false, errors }
    }

    if (content.length < 10) {
      errors.push('Content must be at least 10 characters')
    }

    if (content.length > 2000) {
      errors.push('Content is too long (max 2000 characters)')
    }

    // Check for potentially harmful content
    const suspiciousPatterns = [
      /<script/i,
      /javascript:/i,
      /on\w+\s*=/i,
      /<iframe/i,
      /<object/i,
      /<embed/i
    ]

    for (const pattern of suspiciousPatterns) {
      if (pattern.test(content)) {
        errors.push('Content contains potentially unsafe HTML')
        break
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
      sanitizedValue: content.trim()
    }
  }

  // Generic sanitization function
  static sanitizeString(input: string, maxLength?: number): string {
    if (typeof input !== 'string') {
      return ''
    }

    let sanitized = input.trim()

    // Remove potentially dangerous characters
    sanitized = sanitized.replace(/[<>'"&]/g, '')

    // Apply length limit if specified
    if (maxLength && sanitized.length > maxLength) {
      sanitized = sanitized.substring(0, maxLength)
    }

    return sanitized
  }

  // Rate limiting check (basic implementation)
  static checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
    try {
      const rateLimitData = JSON.parse(localStorage.getItem('squire_rate_limits') || '{}')
      const now = Date.now()
      const windowStart = now - windowMs

      // Clean old entries
      Object.keys(rateLimitData).forEach(k => {
        if (rateLimitData[k].timestamp < windowStart) {
          delete rateLimitData[k]
        }
      })

      // Check current key
      if (!rateLimitData[key]) {
        rateLimitData[key] = { count: 1, timestamp: now }
      } else {
        rateLimitData[key].count++
      }

      // Check if rate limit exceeded
      const isExceeded = rateLimitData[key].count > maxRequests

      if (isExceeded) {
        logger.warn('Rate limit exceeded', 'RateLimit', { key, count: rateLimitData[key].count })
      }

      localStorage.setItem('squire_rate_limits', JSON.stringify(rateLimitData))

      return !isExceeded
    } catch (error) {
      logger.error('Rate limit check failed', 'RateLimit', error)
      return true // Allow on error to prevent blocking legitimate users
    }
  }
}

// API request wrapper with validation
export const validatedApiCall = async <T>(
  url: string,
  options: RequestInit = {},
  validator?: (data: any) => ValidationResult
): Promise<T> => {
  logger.debug('Making validated API call', 'API', { url, method: options.method || 'GET' })

  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    })

    if (!response.ok) {
      throw new Error(`API call failed: ${response.status} ${response.statusText}`)
    }

    const data = await response.json()

    // Validate response if validator provided
    if (validator) {
      const validation = validator(data)
      if (!validation.isValid) {
        logger.error('API response validation failed', 'API', { url, errors: validation.errors })
        throw new Error(`Validation failed: ${validation.errors.join(', ')}`)
      }
    }

    logger.debug('API call successful', 'API', { url, status: response.status })
    return data
  } catch (error) {
    logger.error('API call failed', 'API', { url, error: error instanceof Error ? error.message : String(error) })
    throw error
  }
}
