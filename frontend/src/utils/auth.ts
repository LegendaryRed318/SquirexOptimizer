// Authentication utilities
import { logger } from './logger'

export const authUtils = {
  // Get stored auth token
  getToken: (): string | null => {
    try {
      return localStorage.getItem('auth_token')
    } catch (error) {
      logger.error('Failed to get auth token from localStorage', 'Auth', error)
      return null
    }
  },

  // Get stored auth provider
  getProvider: (): string | null => {
    try {
      return localStorage.getItem('auth_provider')
    } catch (error) {
      logger.error('Failed to get auth provider from localStorage', 'Auth', error)
      return null
    }
  },

  // Check if user is authenticated
  isAuthenticated: (): boolean => {
    const token = authUtils.getToken()
    const isAuth = !!token

    logger.debug('Authentication check', 'Auth', { isAuthenticated: isAuth, hasToken: !!token })

    return isAuth
  },

  // Store authentication data
  setAuthData: (token: string, provider: string): void => {
    try {
      localStorage.setItem('auth_token', token)
      localStorage.setItem('auth_provider', provider)
      logger.info('Authentication data stored successfully', 'Auth', { provider })
    } catch (error) {
      logger.error('Failed to store auth data in localStorage', 'Auth', error)
      throw new Error('Failed to save authentication data')
    }
  },

  // Logout user
  logout: (): void => {
    try {
      localStorage.removeItem('auth_token')
      localStorage.removeItem('auth_provider')
      logger.info('User logged out successfully', 'Auth')
    } catch (error) {
      logger.error('Failed to logout user', 'Auth', error)
    }
  },

  // Get user info from token (basic decoding)
  getUserInfo: (): any => {
    const token = authUtils.getToken()
    if (!token) {
      logger.debug('No auth token found for user info extraction', 'Auth')
      return null
    }

    try {
      const payload = JSON.parse(atob(token.split('.')[1]))
      logger.debug('User info extracted from token', 'Auth', { userId: payload.userId, provider: payload.provider })
      return {
        userId: payload.userId,
        provider: payload.provider,
        email: payload.email,
        username: payload.username
      }
    } catch (error) {
      logger.error('Failed to decode auth token', 'Auth', error)
      return null
    }
  },

  // Verify token with backend
  verifyToken: async (token?: string): Promise<any> => {
    const tokenToVerify = token || authUtils.getToken()

    if (!tokenToVerify) {
      throw new Error('No token to verify')
    }

    logger.debug('Verifying token with backend', 'Auth')

    try {
      const response = await fetch('http://localhost:3001/auth/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token: tokenToVerify })
      })

      if (!response.ok) {
        throw new Error(`Token verification failed: ${response.status}`)
      }

      const userData = await response.json()
      logger.info('Token verified successfully', 'Auth', { userId: userData.user_id, provider: userData.provider })

      return userData
    } catch (error) {
      logger.error('Token verification failed', 'Auth', error)
      throw error
    }
  }
}
