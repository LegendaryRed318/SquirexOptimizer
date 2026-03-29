import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { invoke } from '../core/tauri/tauri-wrapper'
import { Shield, Zap, Trash2, Settings } from 'lucide-react'
import toast from 'react-hot-toast'

interface OptimizationTweak {
  id: string
  name: string
  description: string
  impact: 'high' | 'medium' | 'low'
  category: 'startup' | 'performance' | 'cleanup' | 'visual'
  enabled: boolean
}

export default function SystemOptimizer() {
  const [tweaks, setTweaks] = useState<OptimizationTweak[]>([
    { id: 'disable-startup-apps', name: 'Disable Startup Applications', description: 'Reduce boot time by disabling unnecessary startup programs', impact: 'high', category: 'startup', enabled: false },
    { id: 'optimize-power-plan', name: 'Enable High Performance Power Plan', description: 'Switch to high performance power scheme for better gaming', impact: 'high', category: 'performance', enabled: false },
    { id: 'clean-temp-files', name: 'Clean Temporary Files', description: 'Remove temporary files and free up disk space', impact: 'medium', category: 'cleanup', enabled: false },
    { id: 'disable-visual-effects', name: 'Disable Visual Effects', description: 'Improve performance by reducing Windows visual effects', impact: 'medium', category: 'visual', enabled: false },
  ])
  const [applying, setApplying] = useState(false)

  const applyOptimizations = async () => {
    setApplying(true)
    try {
      const enabledTweaks = tweaks.filter(t => t.enabled).map(t => t.id)
      const result = await invoke<{ success: boolean; message: string; backup_id?: string }>('apply_system_tweaks', { tweaks: enabledTweaks })
      result.success ? toast.success('Optimizations applied successfully!') : toast.error('Failed to apply optimizations')
    } catch (error) {
      toast.error(`Error: ${error}`)
    } finally {
      setApplying(false)
    }
  }

  const toggleTweak = (id: string) => setTweaks(prev => prev.map(t => t.id === id ? { ...t, enabled: !t.enabled } : t))

  const createRestorePoint = async () => {
    try {
      const backupId = await invoke<string>('create_restore_point', { name: 'Pre-optimization backup' })
      toast.success(`Restore point created: ${backupId}`)
    } catch {
      toast.error('Failed to create restore point')
    }
  }

  const impactCls = (impact: string) => impact === 'high' ? 'text-red-400 bg-red-400/20' : impact === 'medium' ? 'text-yellow-400 bg-yellow-400/20' : 'text-green-400 bg-green-400/20'

  return (
    <div className="space-y-6 p-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-green-400 bg-clip-text text-transparent">System Optimizer</h1>
          <p className="text-gray-400">Boost performance with system tweaks</p>
        </div>
        <div className="flex space-x-3">
          <button onClick={createRestorePoint} className="flex items-center space-x-2 bg-gray-800 hover:bg-gray-700 text-white py-2 px-4 rounded-xl transition-colors">
            <Shield className="w-4 h-4" />
            <span>Create Restore Point</span>
          </button>
          <button onClick={applyOptimizations} disabled={applying || !tweaks.some(t => t.enabled)} className="flex items-center space-x-2 bg-gradient-to-r from-blue-500 to-green-500 disabled:from-gray-600 disabled:to-gray-600 text-white py-2 px-6 rounded-xl font-semibold transition-all hover:opacity-90 disabled:opacity-50">
            <Zap className="w-4 h-4" />
            <span>{applying ? 'Applying...' : 'Apply Optimizations'}</span>
          </button>
        </div>
      </div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-blue-500/20 border border-blue-500/50 rounded-2xl p-4">
        <div className="flex items-center space-x-3">
          <Shield className="w-5 h-5 text-blue-400" />
          <div>
            <h4 className="font-semibold text-blue-300">Safety First</h4>
            <p className="text-blue-200 text-sm">All changes are backed up automatically. You can revert any optimization at any time.</p>
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 gap-4">
        {tweaks.map((tweak, index) => (
          <motion.div key={tweak.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.1 }} className="bg-gray-800 rounded-2xl p-6 border border-gray-700 hover:border-gray-600 transition-colors">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <input type="checkbox" checked={tweak.enabled} onChange={() => toggleTweak(tweak.id)} className="w-5 h-5 rounded border-gray-600 bg-gray-700 text-blue-500 focus:ring-blue-500 focus:ring-offset-gray-800" />
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h3 className="text-lg font-semibold text-white">{tweak.name}</h3>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${impactCls(tweak.impact)}`}>{tweak.impact.toUpperCase()} IMPACT</span>
                  </div>
                  <p className="text-gray-400 text-sm">{tweak.description}</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                {tweak.category === 'cleanup' && <Trash2 className="w-4 h-4 text-red-400" />}
                {tweak.category === 'performance' && <Zap className="w-4 h-4 text-yellow-400" />}
                {tweak.category === 'visual' && <Settings className="w-4 h-4 text-blue-400" />}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
