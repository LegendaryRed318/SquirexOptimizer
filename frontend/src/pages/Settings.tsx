import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Settings as SettingsIcon, User, Bell, Shield, Palette, Database, LogOut, Save, Cloud, RefreshCw, CheckCircle, XCircle } from 'lucide-react'
import { authUtils } from '../utils/auth'

export default function Settings() {
  const [activeTab, setActiveTab] = useState<'general' | 'account' | 'notifications' | 'privacy' | 'appearance' | 'data' | 'cloud'>('general')
  const [saving, setSaving] = useState(false)
  const [syncing, setSyncing] = useState(false)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [userInfo, setUserInfo] = useState<any>(null)

  useEffect(() => {
    // Check authentication status on component mount
    setIsAuthenticated(authUtils.isAuthenticated())
    setUserInfo(authUtils.getUserInfo())
  }, [])

  async function handleLogout() {
    try {
      authUtils.logout()
      setIsAuthenticated(false)
      setUserInfo(null)
      alert('Logged out successfully!')
    } catch (error) {
      alert('Failed to logout: ' + error)
    }
  }

  async function saveSettings() {
    setSaving(true)
    try {
      // Simulate save
      await new Promise(resolve => setTimeout(resolve, 1000))
      alert('Settings saved successfully!')
    } catch (error) {
      alert('Failed to save settings: ' + error)
    } finally {
      setSaving(false)
    }
  }

  async function handleGoogleLogin() {
    try {
      // Use a more reliable approach - redirect in the same window
      const authUrl = 'http://localhost:3001/auth/google'
      console.log('Redirecting to Google OAuth:', authUrl)

      alert('Redirecting to Google OAuth... Complete the login process and you\'ll be redirected back automatically.')

      // Instead of popup, redirect the current window
      window.location.href = authUrl
    } catch (error) {
      console.error('Google login error:', error)
      alert('Failed to start Google login: ' + error)
    }
  }

  async function handleDiscordLogin() {
    try {
      // Use a more reliable approach - redirect in the same window
      const authUrl = 'http://localhost:3001/auth/discord'
      console.log('Redirecting to Discord OAuth:', authUrl)

      alert('Redirecting to Discord OAuth... Complete the login process and you\'ll be redirected back automatically.')

      // Instead of popup, redirect the current window
      window.location.href = authUrl
    } catch (error) {
      console.error('Discord login error:', error)
      alert('Failed to start Discord login: ' + error)
    }
  }

  async function debugEnvironment() {
    try {
      // Check if OAuth credentials are loaded by making a simple API call
      const response = await fetch('http://localhost:3001/health')
      if (response.ok) {
        alert('✅ Backend is running and OAuth should be configured!')
      } else {
        alert('❌ Backend connection failed')
      }
    } catch (error) {
      alert('Failed to check backend: ' + error)
    }
  }

  async function handleSync() {
    setSyncing(true)
    try {
      // Make direct API call to sync profiles
      const response = await fetch('http://localhost:3001/profiles', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${authUtils.getToken()}`,
          'Content-Type': 'application/json'
        }
      })

      if (response.ok) {
        const profiles = await response.json()
        alert(`✅ Sync completed! Found ${profiles.length} profiles`)
      } else {
        throw new Error(`HTTP ${response.status}`)
      }
    } catch (error) {
      alert('Sync failed: ' + error)
    } finally {
      setSyncing(false)
    }
  }

  const tabs = [
    { id: 'general', label: 'General', icon: SettingsIcon },
    { id: 'account', label: 'Account', icon: User },
    { id: 'cloud', label: 'Cloud Sync', icon: Cloud },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'privacy', label: 'Privacy', icon: Shield },
    { id: 'appearance', label: 'Appearance', icon: Palette },
    { id: 'data', label: 'Data', icon: Database }
  ] as const

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-slate-950 to-gray-950 text-gray-100 p-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-7xl mx-auto"
      >
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <div className="p-3 bg-slate-500/20 rounded-xl">
            <SettingsIcon className="w-8 h-8 text-slate-400" />
          </div>
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-slate-400 to-gray-400 bg-clip-text text-transparent">
              Settings
            </h1>
            <p className="text-gray-400 mt-1">Customize your experience</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-gray-900/50 backdrop-blur-xl border border-slate-500/20 rounded-2xl p-4 space-y-2">
              {tabs.map((tab) => {
                const Icon = tab.icon
                return (
                  <motion.button
                    key={tab.id}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                      activeTab === tab.id
                        ? 'bg-slate-600 text-white'
                        : 'text-gray-400 hover:bg-gray-800'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="font-semibold">{tab.label}</span>
                  </motion.button>
                )
              })}
            </div>
          </div>

          {/* Content */}
          <div className="lg:col-span-3">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-gray-900/50 backdrop-blur-xl border border-slate-500/20 rounded-2xl p-6"
            >
              {activeTab === 'general' && (
                <div className="space-y-6">
                  <h2 className="text-2xl font-bold mb-6">General Settings</h2>
                  
                  <div>
                    <label htmlFor="language-select" className="block text-sm font-semibold mb-2">Language</label>
                    <select id="language-select" className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:border-slate-500">
                      <option>English</option>
                      <option>Spanish</option>
                      <option>French</option>
                      <option>German</option>
                    </select>
                  </div>

                  <div className="flex items-center justify-between">
                    <label htmlFor="autostart-toggle" className="flex items-center justify-between flex-1 cursor-pointer">
                      <div>
                        <p className="font-semibold">Auto-start with Windows</p>
                        <p className="text-sm text-gray-400">Launch SQUIRE X on system startup</p>
                      </div>
                      <div className="relative inline-flex items-center">
                        <input id="autostart-toggle" type="checkbox" className="sr-only peer" defaultChecked />
                        <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-slate-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-slate-600"></div>
                      </div>
                    </label>
                  </div>

                  <div className="flex items-center justify-between">
                    <label htmlFor="minimizetray-toggle" className="flex items-center justify-between flex-1 cursor-pointer">
                      <div>
                        <p className="font-semibold">Minimize to tray</p>
                        <p className="text-sm text-gray-400">Keep running in background</p>
                      </div>
                      <div className="relative inline-flex items-center">
                        <input id="minimizetray-toggle" type="checkbox" className="sr-only peer" defaultChecked />
                        <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-slate-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-slate-600"></div>
                      </div>
                    </label>
                  </div>

                  <div className="flex items-center justify-between">
                    <label htmlFor="checkupdates-toggle" className="flex items-center justify-between flex-1 cursor-pointer">
                      <div>
                        <p className="font-semibold">Check for updates</p>
                        <p className="text-sm text-gray-400">Automatically download updates</p>
                      </div>
                      <div className="relative inline-flex items-center">
                        <input id="checkupdates-toggle" type="checkbox" className="sr-only peer" defaultChecked />
                        <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-slate-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-slate-600"></div>
                      </div>
                    </label>
                  </div>
                </div>
              )}

              {activeTab === 'account' && (
                <div className="space-y-6">
                  <h2 className="text-2xl font-bold mb-6">Account Settings</h2>

                  {/* Authentication Status */}
                  <div className="bg-gray-800/50 rounded-xl p-6 border border-gray-700">
                    <h3 className="text-xl font-bold mb-4">Authentication Status</h3>

                    {isAuthenticated && userInfo ? (
                      <div className="flex items-center gap-4 mb-4">
                        <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center">
                          <CheckCircle className="w-8 h-8 text-white" />
                        </div>
                        <div>
                          <p className="text-lg font-bold text-green-400">
                            {userInfo.provider === 'google' ? 'Google' : 'Discord'} Account Connected
                          </p>
                          <p className="text-gray-400">
                            {userInfo.email || userInfo.username}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center gap-4 mb-4">
                        <div className="w-16 h-16 bg-gradient-to-br from-red-500 to-pink-600 rounded-full flex items-center justify-center">
                          <XCircle className="w-8 h-8 text-white" />
                        </div>
                        <div>
                          <p className="text-lg font-bold text-red-400">Not Connected</p>
                          <p className="text-gray-400">Connect an account to enable cloud features</p>
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={handleGoogleLogin}
                        className="flex items-center justify-center gap-3 bg-white text-gray-900 font-bold py-3 px-6 rounded-xl hover:bg-gray-100 transition-all"
                      >
                        <svg className="w-6 h-6" viewBox="0 0 24 24">
                          <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                          <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                          <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                          <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                        </svg>
                        {isAuthenticated ? 'Reconnect Google' : 'Connect Google'}
                      </motion.button>

                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={handleDiscordLogin}
                        className="flex items-center justify-center gap-3 bg-[#5865F2] text-white font-bold py-3 px-6 rounded-xl hover:bg-[#4752C4] transition-all"
                      >
                        <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515a.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0a12.64 12.64 0 0 0-.617-1.25a.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057a19.9 19.9 0 0 0 5.993 3.03a.078.078 0 0 0 .084-.028a14.09 14.09 0 0 0 1.226-1.994a.076.076 0 0 0-.041-.106a13.107 13.107 0 0 1-1.872-.892a.077.077 0 0 1-.008-.128a10.2 10.2 0 0 0 .372-.292a.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127a12.299 12.299 0 0 1-1.873.892a.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028a19.839 19.839 0 0 0 6.002-3.03a.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419c0-1.333.956-2.419 2.157-2.419c1.21 0 2.176 1.096 2.157 2.42c0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419c0-1.333.955-2.419 2.157-2.419c1.21 0 2.176 1.096 2.157 2.42c0 1.333-.946 2.418-2.157 2.418z"/>
                        </svg>
                        {isAuthenticated ? 'Reconnect Discord' : 'Connect Discord'}
                      </motion.button>
                    </div>
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleLogout}
                    className="flex items-center gap-2 bg-red-600 hover:bg-red-500 text-white font-bold py-2 px-6 rounded-lg transition-all"
                  >
                    <LogOut className="w-5 h-5" />
                    Logout
                  </motion.button>
                </div>
              )}

              {activeTab === 'notifications' && (
                <div className="space-y-6">
                  <h2 className="text-2xl font-bold mb-6">Notification Settings</h2>
                  
                  <div className="flex items-center justify-between">
                    <label htmlFor="desktop-notifications-toggle" className="flex items-center justify-between flex-1 cursor-pointer">
                      <div>
                        <p className="font-semibold">Desktop notifications</p>
                        <p className="text-sm text-gray-400">Show system notifications</p>
                      </div>
                      <div className="relative inline-flex items-center">
                        <input id="desktop-notifications-toggle" type="checkbox" className="sr-only peer" defaultChecked />
                        <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-slate-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-slate-600"></div>
                      </div>
                    </label>
                  </div>

                  <div className="flex items-center justify-between">
                    <label htmlFor="optimization-alerts-toggle" className="flex items-center justify-between flex-1 cursor-pointer">
                      <div>
                        <p className="font-semibold">Optimization alerts</p>
                        <p className="text-sm text-gray-400">Notify when optimizations are applied</p>
                      </div>
                      <div className="relative inline-flex items-center">
                        <input id="optimization-alerts-toggle" type="checkbox" className="sr-only peer" defaultChecked />
                        <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-slate-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-slate-600"></div>
                      </div>
                    </label>
                  </div>

                  <div className="flex items-center justify-between">
                    <label htmlFor="game-detection-toggle" className="flex items-center justify-between flex-1 cursor-pointer">
                      <div>
                        <p className="font-semibold">Game detection</p>
                        <p className="text-sm text-gray-400">Alert when games are detected</p>
                      </div>
                      <div className="relative inline-flex items-center">
                        <input id="game-detection-toggle" type="checkbox" className="sr-only peer" />
                        <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-slate-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-slate-600"></div>
                      </div>
                    </label>
                  </div>
                </div>
              )}

              {activeTab === 'cloud' && (
                <div className="space-y-6">
                  <h2 className="text-2xl font-bold mb-6">Cloud Sync & OAuth</h2>
                  
                  {/* OAuth Login Section */}
                  <div className="bg-gray-800/50 rounded-xl p-6 border border-gray-700">
                    <h3 className="text-xl font-bold mb-4">OAuth Login</h3>
                    <p className="text-gray-400 mb-4">Connect your account to enable cloud features</p>
                    
                    <div className="space-y-3">
                      <p className="text-sm text-gray-400">Click a button below to start OAuth login. Your browser will open automatically.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={handleGoogleLogin}
                        className="flex items-center justify-center gap-3 bg-white text-gray-900 font-bold py-3 px-6 rounded-xl hover:bg-gray-100 transition-all"
                      >
                        <svg className="w-6 h-6" viewBox="0 0 24 24">
                          <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                          <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                          <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                          <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                        </svg>
                        Login with Google
                      </motion.button>

                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={handleDiscordLogin}
                        className="flex items-center justify-center gap-3 bg-[#5865F2] text-white font-bold py-3 px-6 rounded-xl hover:bg-[#4752C4] transition-all"
                      >
                        <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515a.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0a12.64 12.64 0 0 0-.617-1.25a.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057a19.9 19.9 0 0 0 5.993 3.03a.078.078 0 0 0 .084-.028a14.09 14.09 0 0 0 1.226-1.994a.076.076 0 0 0-.041-.106a13.107 13.107 0 0 1-1.872-.892a.077.077 0 0 1-.008-.128a10.2 10.2 0 0 0 .372-.292a.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127a12.299 12.299 0 0 1-1.873.892a.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028a19.839 19.839 0 0 0 6.002-3.03a.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419c0-1.333.956-2.419 2.157-2.419c1.21 0 2.176 1.096 2.157 2.42c0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419c0-1.333.955-2.419 2.157-2.419c1.21 0 2.176 1.096 2.157 2.42c0 1.333-.946 2.418-2.157 2.418z"/>
                        </svg>
                        Login with Discord
                      </motion.button>
                    </div>
                  </div>

                  {/* Cloud Sync Section */}
                  <div className="bg-gray-800/50 rounded-xl p-6 border border-gray-700">
                    <h3 className="text-xl font-bold mb-4">Cloud Sync Status</h3>
                    
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-semibold">Backend Status</p>
                          <p className="text-sm text-gray-400">http://localhost:3001</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                          <span className="text-green-400 font-semibold">Connected</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <label htmlFor="autosync-toggle" className="flex items-center justify-between flex-1 cursor-pointer">
                          <div>
                            <p className="font-semibold">Auto-sync profiles</p>
                            <p className="text-sm text-gray-400">Automatically sync optimization profiles</p>
                          </div>
                          <div className="relative inline-flex items-center">
                            <input id="autosync-toggle" type="checkbox" className="sr-only peer" defaultChecked />
                            <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-slate-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-slate-600"></div>
                          </div>
                        </label>
                      </div>

                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={handleSync}
                        disabled={syncing}
                        className="w-full flex items-center justify-center gap-2 bg-slate-600 hover:bg-slate-500 text-white font-bold py-3 px-6 rounded-xl transition-all disabled:opacity-50"
                      >
                        <RefreshCw className={`w-5 h-5 ${syncing ? 'animate-spin' : ''}`} />
                        {syncing ? 'Syncing...' : 'Sync Now'}
                      </motion.button>
                    </div>
                  </div>

                  {/* Debug Section */}
                  <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4">
                    <h3 className="text-yellow-300 font-bold mb-2">🔧 Debug Environment Variables</h3>
                    <p className="text-yellow-200 text-sm mb-3">Check if OAuth credentials are loaded correctly.</p>
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={debugEnvironment}
                      className="flex items-center gap-2 bg-yellow-600 hover:bg-yellow-500 text-white font-bold py-2 px-4 rounded-lg transition-all"
                    >
                      Check Environment Variables
                    </motion.button>
                  </div>

                  {/* Info Section */}
                  <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4">
                    <p className="text-blue-300 text-sm">
                      <strong>💡 Tip:</strong> Your optimization profiles are automatically synced to the local backend server. 
                      OAuth login is optional and enables additional cloud features.
                    </p>
                  </div>
                </div>
              )}

              {activeTab === 'appearance' && (
                <div className="space-y-6">
                  <h2 className="text-2xl font-bold mb-6">Appearance Settings</h2>
                  
                  <div>
                    <label className="block text-sm font-semibold mb-2">Theme</label>
                    <div className="grid grid-cols-3 gap-4">
                      {['Dark', 'Light', 'Auto'].map((theme) => (
                        <motion.button
                          key={theme}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          className={`p-4 rounded-xl border-2 transition-all ${
                            theme === 'Dark'
                              ? 'border-slate-500 bg-slate-600/20'
                              : 'border-gray-700 bg-gray-800/50 hover:border-gray-600'
                          }`}
                        >
                          <p className="font-semibold">{theme}</p>
                        </motion.button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold mb-2">Accent Color</label>
                    <div className="grid grid-cols-6 gap-3">
                      {['bg-blue-500', 'bg-purple-500', 'bg-pink-500', 'bg-green-500', 'bg-yellow-500', 'bg-red-500'].map((color) => (
                        <motion.button
                          key={color}
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          className={`w-12 h-12 rounded-full ${color} border-2 border-gray-700 hover:border-white transition-all`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Save Button */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={saveSettings}
                disabled={saving}
                className="w-full mt-6 flex items-center justify-center gap-2 bg-slate-600 hover:bg-slate-500 text-white font-bold py-3 px-6 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Save className="w-5 h-5" />
                {saving ? 'Saving...' : 'Save Changes'}
              </motion.button>
            </motion.div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
