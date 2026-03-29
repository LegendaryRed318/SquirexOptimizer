import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { authUtils } from '../utils/auth'
import { useLogger } from '../utils/logger'

export default function AuthCallback() {
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading')
  const [message, setMessage] = useState('Processing authentication...')
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const logger = useLogger('AuthCallback')

  useEffect(() => {
    const handleAuthCallback = async () => {
      try {
        const urlParams = new URLSearchParams(window.location.search)
        const token = urlParams.get('token')
        const provider = urlParams.get('provider')

        logger.debug('Auth callback initiated', { hasToken: !!token, provider })

        if (!token || !provider) {
          throw new Error('Missing token or provider in callback URL')
        }

        // Store the token using the improved auth utilities
        authUtils.setAuthData(token, provider)

        // Verify the token with the backend
        const userData = await authUtils.verifyToken(token)

        if (userData.valid) {
          setStatus('success')
          setMessage(`Successfully authenticated with ${provider}!`)

          logger.info('Authentication successful', { provider, userId: userData.user_id })

          // Redirect to settings after 2 seconds
          setTimeout(() => {
            navigate('/settings')
          }, 2000)
        } else {
          throw new Error('Invalid token')
        }

      } catch (error) {
        logger.error('Auth callback failed', { error: error instanceof Error ? error.message : String(error) })
        setStatus('error')
        setMessage(error instanceof Error ? error.message : 'Authentication failed')

        // Redirect to settings after 3 seconds on error
        setTimeout(() => {
          navigate('/settings')
        }, 3000)
      }
    }

    handleAuthCallback()
  }, [navigate, logger])

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-slate-950 to-gray-950 flex items-center justify-center p-8">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md w-full bg-gray-900/80 backdrop-blur-xl border border-slate-500/20 rounded-2xl p-8 text-center"
      >
        <div className="mb-6">
          {status === 'loading' && (
            <div className="w-16 h-16 mx-auto bg-slate-600 rounded-full flex items-center justify-center">
              <div className="w-8 h-8 border-2 border-slate-400 border-t-transparent rounded-full animate-spin"></div>
            </div>
          )}

          {status === 'success' && (
            <div className="w-16 h-16 mx-auto bg-green-500/20 rounded-full flex items-center justify-center">
              <svg className="w-8 h-8 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
          )}

          {status === 'error' && (
            <div className="w-16 h-16 mx-auto bg-red-500/20 rounded-full flex items-center justify-center">
              <svg className="w-8 h-8 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
          )}
        </div>

        <h1 className="text-2xl font-bold mb-2">
          {status === 'loading' && 'Authenticating...'}
          {status === 'success' && 'Authentication Successful!'}
          {status === 'error' && 'Authentication Failed'}
        </h1>

        <p className={`text-sm ${status === 'success' ? 'text-green-400' : status === 'error' ? 'text-red-400' : 'text-gray-400'}`}>
          {message}
        </p>

        {status === 'success' && (
          <p className="text-xs text-gray-500 mt-2">
            Redirecting to settings...
          </p>
        )}

        {status === 'error' && (
          <p className="text-xs text-gray-500 mt-2">
            Redirecting to settings...
          </p>
        )}
      </motion.div>
    </div>
  )
}
