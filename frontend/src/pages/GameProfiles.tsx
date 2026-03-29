import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { invoke } from '../core/tauri/tauri-wrapper'
import { Gamepad2, Plus, Play, Settings, Star, TrendingUp } from 'lucide-react'

interface GameProfile {
  id: string
  name: string
  icon: string
  status: 'active' | 'inactive'
  fps: number
  optimizations: string[]
}

const SAMPLE_GAMES: GameProfile[] = [
  {
    id: '1',
    name: 'Valorant',
    icon: '🎯',
    status: 'inactive',
    fps: 144,
    optimizations: ['Low latency', 'High FPS', 'Network priority']
  },
  {
    id: '2',
    name: 'Fortnite',
    icon: '🏗️',
    status: 'inactive',
    fps: 120,
    optimizations: ['Balanced', 'GPU priority', 'Texture streaming']
  },
  {
    id: '3',
    name: 'Apex Legends',
    icon: '⚔️',
    status: 'inactive',
    fps: 144,
    optimizations: ['Competitive', 'CPU priority', 'Low input lag']
  },
  {
    id: '4',
    name: 'League of Legends',
    icon: '🗡️',
    status: 'inactive',
    fps: 144,
    optimizations: ['High FPS', 'Network priority', 'Low latency']
  },
  {
    id: '5',
    name: 'CS2',
    icon: '🔫',
    status: 'inactive',
    fps: 240,
    optimizations: ['Ultra performance', 'Low latency', 'CPU priority']
  },
  {
    id: '6',
    name: 'Cyberpunk 2077',
    icon: '🌃',
    status: 'inactive',
    fps: 60,
    optimizations: ['Quality', 'Ray tracing', 'DLSS enabled']
  }
]

export default function GameProfiles() {
  const [games, setGames] = useState<GameProfile[]>(SAMPLE_GAMES)
  const [runningGames, setRunningGames] = useState<string[]>([])
  const [applying, setApplying] = useState<string | null>(null)

  useEffect(() => {
    detectRunningGames()
    const interval = setInterval(detectRunningGames, 5000)
    return () => clearInterval(interval)
  }, [])

  async function detectRunningGames() {
    try {
      const detected = await invoke<string[]>('detect_running_games')
      setRunningGames(Array.isArray(detected) ? detected : [])
    } catch (error) {
      console.error('Failed to detect running games:', error)
      setRunningGames([]) // Fallback to empty array
    }
  }

  async function applyProfile(gameName: string) {
    setApplying(gameName)
    try {
      const result = await invoke('apply_game_profile', { gameName })
      setGames(prev => prev.map(g => ({
        ...g,
        status: g.name === gameName ? 'active' : 'inactive'
      })))
      alert(`Profile applied for ${gameName}!`)
    } catch (error) {
      alert('Failed to apply profile: ' + error)
    } finally {
      setApplying(null)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-blue-950 to-gray-950 text-gray-100 p-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-7xl mx-auto"
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-500/20 rounded-xl">
              <Gamepad2 className="w-8 h-8 text-blue-400" />
            </div>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
                Game Profiles
              </h1>
              <p className="text-gray-400 mt-1">Optimize settings per game automatically</p>
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 px-6 rounded-xl transition-all"
          >
            <Plus className="w-5 h-5" />
            Add Game
          </motion.button>
        </div>

        {/* Running Games Alert */}
        {runningGames.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-green-500/20 border border-green-500/50 rounded-xl p-4 mb-6"
          >
            <div className="flex items-center gap-3">
              <Play className="w-5 h-5 text-green-400" />
              <div>
                <p className="font-semibold text-green-300">Games Detected</p>
                <p className="text-sm text-gray-400">{runningGames.join(', ')} is currently running</p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Game Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {games.map((game, index) => (
            <motion.div
              key={game.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.05 }}
              className={`bg-gray-900/50 backdrop-blur-xl border rounded-2xl p-6 hover:border-blue-500/50 transition-all ${
                game.status === 'active' ? 'border-blue-500' : 'border-gray-700'
              }`}
            >
              {/* Game Header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="text-4xl">{game.icon}</div>
                  <div>
                    <h3 className="text-xl font-bold">{game.name}</h3>
                    <p className="text-sm text-gray-400">{game.fps} FPS target</p>
                  </div>
                </div>
                {game.status === 'active' && (
                  <div className="flex items-center gap-1 text-green-400 text-sm">
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                    Active
                  </div>
                )}
              </div>

              {/* Optimizations */}
              <div className="mb-4">
                <p className="text-xs text-gray-500 mb-2 flex items-center gap-1">
                  <Star className="w-3 h-3" />
                  Optimizations
                </p>
                <div className="flex flex-wrap gap-2">
                  {game.optimizations.map((opt, i) => (
                    <span
                      key={i}
                      className="text-xs bg-blue-500/20 text-blue-300 px-2 py-1 rounded-lg"
                    >
                      {opt}
                    </span>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-2">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => applyProfile(game.name)}
                  disabled={applying === game.name || game.status === 'active'}
                  className={`flex-1 font-bold py-2 px-4 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                    game.status === 'active'
                      ? 'bg-green-600 text-white'
                      : 'bg-blue-600 hover:bg-blue-500 text-white'
                  }`}
                >
                  {applying === game.name ? (
                    'Applying...'
                  ) : game.status === 'active' ? (
                    'Applied'
                  ) : (
                    'Apply'
                  )}
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="p-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition-all"
                >
                  <Settings className="w-5 h-5" />
                </motion.button>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Stats Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-8 bg-gray-900/50 backdrop-blur-xl border border-blue-500/20 rounded-2xl p-6"
        >
          <div className="flex items-center gap-3 mb-4">
            <TrendingUp className="w-6 h-6 text-blue-400" />
            <h2 className="text-2xl font-bold">Performance Stats</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-gray-800/50 rounded-xl p-4">
              <p className="text-gray-400 text-sm">Total Games</p>
              <p className="text-3xl font-bold text-blue-300">{games.length}</p>
            </div>
            <div className="bg-gray-800/50 rounded-xl p-4">
              <p className="text-gray-400 text-sm">Active Profiles</p>
              <p className="text-3xl font-bold text-green-300">
                {games.filter(g => g.status === 'active').length}
              </p>
            </div>
            <div className="bg-gray-800/50 rounded-xl p-4">
              <p className="text-gray-400 text-sm">Avg FPS Boost</p>
              <p className="text-3xl font-bold text-purple-300">+23%</p>
            </div>
            <div className="bg-gray-800/50 rounded-xl p-4">
              <p className="text-gray-400 text-sm">Games Detected</p>
              <p className="text-3xl font-bold text-cyan-300">{runningGames.length}</p>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  )
}
