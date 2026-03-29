import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, User, Eye, EyeOff, Globe, MessageSquare, Mail, Lock } from 'lucide-react';
import { invoke } from '../core/tauri/tauri-wrapper';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (user: any) => void;
}

type AuthMode = 'login' | 'signup' | 'oauth-username';

interface UserProfile {
  id: string;
  email: string;
  name: string;
  avatar_url?: string;
  provider: string;
}

const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [mode, setMode] = useState<AuthMode>('login');
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    username: ''
  });
  const resetForm = () => {
    setFormData({
      email: '',
      password: '',
      confirmPassword: '',
      username: ''
    });
    setOauthProfile(null);
    setCustomUsername('');
  };
  const [showPassword, setShowPassword] = useState(false);
  const [oauthProfile, setOauthProfile] = useState<UserProfile | null>(null);
  const [customUsername, setCustomUsername] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    console.log('Starting email/password authentication');

    // Add timeout to prevent getting stuck
    const timeoutId = setTimeout(() => {
      console.log('Email auth timeout, proceeding with mock data');
      setLoading(false);
      // Create mock user and proceed
      const user = {
        id: 'email_timeout_1',
        email: formData.email,
        username: formData.username || formData.email.split('@')[0],
        avatar: `https://ui-avatars.com/api/?name=${formData.username || formData.email}&background=6366f1&color=fff`,
        provider: 'email'
      };
      console.log('Using timeout mock user:', user);
      onSuccess(user);
    }, 3000); // 3 second timeout

    // Simulate API call
    try {
      clearTimeout(timeoutId); // Clear timeout if this completes first
      await new Promise(resolve => setTimeout(resolve, 1500));

      // Mock successful authentication
      const user = {
        id: 'email_1',
        email: formData.email,
        username: formData.username || formData.email.split('@')[0],
        avatar: `https://ui-avatars.com/api/?name=${formData.username || formData.email}&background=6366f1&color=fff`,
        provider: 'email'
      };

      console.log('Email authentication successful:', user);
      onSuccess(user);
    } catch (error) {
      clearTimeout(timeoutId); // Clear timeout on error too
      console.error('Auth error:', error);
      setLoading(false);
    } finally {
      setLoading(false);
    }
  };

  const handleOAuth = async (provider: string) => {
    try {
      setLoading(true);
      console.log(`Starting OAuth flow for ${provider}`);

      // Start OAuth flow with the backend
      const [authUrl, csrfToken] = await invoke<[string, string]>('oauth_login', { provider });
      console.log(`OAuth URL received for ${provider}:`, authUrl);

      // Open the OAuth URL in the user's browser
      if (typeof window !== 'undefined') {
        window.open(authUrl, '_blank', 'width=600,height=700,scrollbars=yes,resizable=yes');
      }

      // For development, simulate OAuth completion with timeout
      const timeoutId = setTimeout(() => {
        console.log(`OAuth timeout reached for ${provider}, using fallback`);
        // Fallback to mock profile for development
        const mockProfile: UserProfile = {
          id: `${provider}_timeout_1`,
          email: `user@${provider}.com`,
          name: `User ${provider}`,
          avatar_url: `https://ui-avatars.com/api/?name=User&background=6366f1&color=fff`,
          provider
        };
        setOauthProfile(mockProfile);
        setMode('oauth-username');
        setCustomUsername(mockProfile.name.split(' ')[0] || mockProfile.name);
        setLoading(false);
      }, 5000); // 5 second timeout

      // For development, simulate OAuth completion
      setTimeout(async () => {
        clearTimeout(timeoutId); // Clear the timeout if this completes first
        try {
          console.log(`Completing OAuth flow for ${provider}`);
          // Simulate OAuth completion by calling the backend
          const profile = await invoke<UserProfile>('complete_oauth', {
            provider,
            code: 'mock_code_123'
          });

          console.log(`OAuth profile received:`, profile);
          setOauthProfile(profile);
          setMode('oauth-username');
          setCustomUsername(profile.name.split(' ')[0] || profile.name);
        } catch (error) {
          console.error(`OAuth ${provider} completion failed:`, error);
          // Fallback to mock profile for development
          const mockProfile: UserProfile = {
            id: `${provider}_user_1`,
            email: `user@${provider}.com`,
            name: `User ${provider}`,
            avatar_url: `https://ui-avatars.com/api/?name=User&background=6366f1&color=fff`,
            provider
          };
          console.log(`Using mock profile:`, mockProfile);
          setOauthProfile(mockProfile);
          setMode('oauth-username');
          setCustomUsername(mockProfile.name.split(' ')[0] || mockProfile.name);
        }
        setLoading(false);
      }, 2000);

    } catch (error) {
      console.error(`OAuth ${provider} failed:`, error);
      setLoading(false);

      // Fallback: simulate successful OAuth for development
      console.log(`OAuth failed, using mock data for ${provider}`);
      const mockProfile: UserProfile = {
        id: `${provider}_fallback_1`,
        email: `demo@${provider}.com`,
        name: `Demo ${provider.charAt(0).toUpperCase() + provider.slice(1)} User`,
        avatar_url: `https://ui-avatars.com/api/?name=Demo+User&background=6366f1&color=fff`,
        provider
      };
      setOauthProfile(mockProfile);
      setMode('oauth-username');
      setCustomUsername(mockProfile.name.split(' ')[0] || mockProfile.name);
    }
  };

  const handleOAuthUsernameSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!oauthProfile) return;

    setLoading(true);
    try {
      const finalUser = {
        id: oauthProfile.id,
        email: oauthProfile.email,
        username: customUsername,
        avatar: oauthProfile.avatar_url || `https://ui-avatars.com/api/?name=${customUsername}&background=6366f1&color=fff`,
        provider: oauthProfile.provider
      };

      onSuccess(finalUser);
      setLoading(false);
    } catch (error) {
      console.error('OAuth completion failed:', error);
      setLoading(false);
    }
  };

  const handleBackToLogin = () => {
    resetForm();
    setMode('login');
  };

  const toggleMode = () => {
    setMode(mode === 'login' ? 'signup' : 'login');
    resetForm();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="bg-gray-900 rounded-3xl border border-gray-700 max-w-md w-full shadow-2xl"
          >
            {/* Header */}
            <div className="relative p-6 border-b border-gray-700">
              <button
                onClick={onClose}
                className="absolute right-6 top-6 p-2 text-gray-400 hover:text-white transition-colors"
                aria-label="Close authentication modal"
              >
                <X className="w-5 h-5" />
              </button>
              
              <div className="text-center">
                <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-green-400 bg-clip-text text-transparent">
                  {mode === 'login' ? 'Welcome Back' :
                   mode === 'signup' ? 'Create Account' :
                   mode === 'oauth-username' ? 'Complete Setup' : 'Welcome Back'}
                </h2>
                <p className="text-gray-400 mt-2">
                  {mode === 'login'
                    ? 'Sign in to access your optimization profiles'
                    : mode === 'signup'
                    ? 'Join SQUIRE to unlock advanced features'
                    : mode === 'oauth-username'
                    ? 'Choose a username for your account'
                    : 'Sign in to access your optimization profiles'
                  }
                </p>
              </div>
            </div>

            {/* OAuth Buttons */}
            <div className="p-6 border-b border-gray-700">
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => handleOAuth('google')}
                  className="flex items-center justify-center p-3 bg-gray-800 hover:bg-gray-700 rounded-xl transition-colors group"
                  aria-label="Sign in with Google"
                  title="Google"
                >
                  <Globe className="w-5 h-5 text-red-400 group-hover:scale-110 transition-transform" />
                </button>
                <button
                  onClick={() => handleOAuth('discord')}
                  className="flex items-center justify-center p-3 bg-gray-800 hover:bg-gray-700 rounded-xl transition-colors group"
                  aria-label="Sign in with Discord"
                  title="Discord"
                >
                  <MessageSquare className="w-5 h-5 text-purple-400 group-hover:scale-110 transition-transform" />
                </button>
              </div>

              <div className="relative mt-4">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-600"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-gray-900 text-gray-400">Or continue with email</span>
                </div>
              </div>

              {/* Skip authentication button for development */}
              <div className="mt-4 text-center">
                <button
                  onClick={() => {
                    console.log('Skipping authentication');
                    onSuccess({
                      id: 'skip_1',
                      email: 'demo@example.com',
                      username: 'Demo User',
                      avatar: 'https://ui-avatars.com/api/?name=Demo+User&background=6366f1&color=fff',
                      provider: 'skip'
                    });
                  }}
                  className="text-xs text-gray-500 hover:text-gray-300 underline"
                >
                  Skip Authentication (Demo)
                </button>
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {mode === 'signup' && (
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Username
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      value={formData.username}
                      onChange={(e) => setFormData(prev => ({ ...prev, username: e.target.value }))}
                      className="w-full bg-gray-800 border border-gray-600 rounded-xl pl-10 pr-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 transition-colors"
                      placeholder="Enter your username"
                      required
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                    className="w-full bg-gray-800 border border-gray-600 rounded-xl pl-10 pr-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 transition-colors"
                    placeholder="Enter your email"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={formData.password}
                    onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                    className="w-full bg-gray-800 border border-gray-600 rounded-xl pl-10 pr-12 py-3 text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 transition-colors"
                    placeholder="Enter your password"
                    required
                    minLength={6}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {mode === 'signup' && (
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={formData.confirmPassword}
                      onChange={(e) => setFormData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                      className="w-full bg-gray-800 border border-gray-600 rounded-xl pl-10 pr-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 transition-colors"
                      placeholder="Confirm your password"
                      required
                      minLength={6}
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={loading || (mode === 'signup' && formData.password !== formData.confirmPassword)}
                className="w-full bg-gradient-to-r from-blue-500 to-green-500 disabled:from-gray-600 disabled:to-gray-600 text-white py-3 rounded-xl font-semibold transition-all hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <div className="flex items-center justify-center space-x-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>{mode === 'login' ? 'Signing In...' : 'Creating Account...'}</span>
                  </div>
                ) : (
                  mode === 'login' ? 'Sign In' : 'Create Account'
                )}
              </button>
            </form>

            {/* OAuth Username Form */}
            {mode === 'oauth-username' && oauthProfile && (
              <form onSubmit={handleOAuthUsernameSubmit} className="p-6 space-y-4">
                <div className="text-center mb-6">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center mx-auto mb-4">
                    {oauthProfile.avatar_url ? (
                      <img
                        src={oauthProfile.avatar_url}
                        alt="Profile"
                        className="w-16 h-16 rounded-full"
                      />
                    ) : (
                      <User className="w-8 h-8 text-white" />
                    )}
                  </div>
                  <h3 className="text-lg font-semibold text-white">Welcome, {oauthProfile.name}!</h3>
                  <p className="text-gray-400 text-sm">Choose a username for your account</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Username
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      value={customUsername}
                      onChange={(e) => setCustomUsername(e.target.value)}
                      className="w-full bg-gray-800 border border-gray-600 rounded-xl pl-10 pr-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 transition-colors"
                      placeholder="Choose your username"
                      required
                      minLength={3}
                      maxLength={20}
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    This will be your display name in SQUIRE X OPTIMIZER OS
                  </p>
                </div>

                <div className="bg-gray-800 rounded-xl p-4 border border-gray-600">
                  <div className="flex items-center space-x-3">
                    <div className="text-sm text-gray-400">
                      Signed in with {oauthProfile.provider.charAt(0).toUpperCase() + oauthProfile.provider.slice(1)}
                    </div>
                    <div className="text-sm text-gray-500">{oauthProfile.email}</div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading || !customUsername.trim()}
                  className="w-full bg-gradient-to-r from-blue-500 to-green-500 disabled:from-gray-600 disabled:to-gray-600 text-white py-3 rounded-xl font-semibold transition-all hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <div className="flex items-center justify-center space-x-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Creating Account...</span>
                    </div>
                  ) : (
                    'Complete Setup'
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleBackToLogin}
                  className="w-full bg-gray-700 hover:bg-gray-600 text-white py-2 rounded-xl font-medium transition-colors"
                >
                  Back to Login
                </button>
              </form>
            )}

            {/* Footer */}
            {mode !== 'oauth-username' && (
              <div className="p-6 border-t border-gray-700 bg-gray-800/50 rounded-b-3xl">
                <div className="text-center">
                  <p className="text-gray-400">
                    {mode === 'login' ? "Don't have an account? " : "Already have an account? "}
                    <button
                      onClick={toggleMode}
                      className="text-blue-400 hover:text-blue-300 font-semibold transition-colors"
                    >
                      {mode === 'login' ? 'Sign up' : 'Sign in'}
                    </button>
                  </p>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default AuthModal;
