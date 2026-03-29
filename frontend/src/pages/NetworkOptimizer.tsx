import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { invoke } from '../core/tauri/tauri-wrapper'
import { Wifi, Server, Zap, Clock, Shield } from 'lucide-react'
import toast from 'react-hot-toast'

interface NetworkProfile { id: string; name: string; description: string; latency: number; download: number; upload: number; recommended: boolean }

export default function NetworkOptimizer() {
  const [selectedProfile, setSelectedProfile] = useState<string>('')
  const [applying, setApplying] = useState(false)
  const [currentPing] = useState<number>(24)

  const profiles: NetworkProfile[] = [
    { id: 'gaming', name: 'Gaming Profile', description: 'Optimized for low latency and stable connections', latency: 12, download: 95, upload: 90, recommended: true },
    { id: 'streaming', name: 'Streaming Profile', description: 'Balanced for upload and download speeds', latency: 18, download: 85, upload: 95, recommended: false },
    { id: 'competitive', name: 'Competitive Gaming', description: 'Maximum latency reduction for esports', latency: 8, download: 90, upload: 85, recommended: false },
  ]

  const applyNetworkProfile = async (profileId: string) => {
    setApplying(true)
    try {
      const result = await invoke<{ success: boolean; message: string }>('apply_network_optimization', { profile: profileId })
      if (result.success) { setSelectedProfile(profileId); toast.success('Network profile applied successfully!') } else { toast.error('Failed to apply network profile') }
    } catch (error) { toast.error(`Error: ${error}`) } finally { setApplying(false) }
  }

  const flushDNS = async () => { try { await invoke('flush_dns'); toast.success('DNS cache flushed successfully!') } catch { toast.error('Failed to flush DNS cache') } }
  const resetWinsock = async () => { try { await invoke('reset_winsock'); toast.success('Winsock reset successfully!') } catch { toast.error('Failed to reset Winsock') } }

  return (
    <div className="space-y-6 p-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-green-400 bg-clip-text text-transparent">Network Optimizer</h1>
          <p className="text-gray-400">Optimize your network for gaming and streaming</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-gray-800 rounded-2xl p-6 border border-gray-700">
          <div className="flex items-center justify-between"><div><p className="text-gray-400 text-sm">Current Latency</p><p className="text-2xl font-bold text-white">{currentPing}ms</p></div><div className="p-3 bg-green-500/20 rounded-xl"><Clock className="w-6 h-6 text-green-400" /></div></div>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-gray-800 rounded-2xl p-6 border border-gray-700">
          <div className="flex items-center justify-between"><div><p className="text-gray-400 text-sm">Download Speed</p><p className="text-2xl font-bold text-white">245 Mbps</p></div><div className="p-3 bg-blue-500/20 rounded-xl"><Wifi className="w-6 h-6 text-blue-400" /></div></div>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-gray-800 rounded-2xl p-6 border border-gray-700">
          <div className="flex items-center justify-between"><div><p className="text-gray-400 text-sm">Upload Speed</p><p className="text-2xl font-bold text-white">112 Mbps</p></div><div className="p-3 bg-purple-500/20 rounded-xl"><Server className="w-6 h-6 text-purple-400" /></div></div>
        </motion.div>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-gray-800 rounded-2xl p-6 border border-gray-700">
        <h3 className="text-lg font-semibold text-white mb-4">Quick Network Tools</h3>
        <div className="flex space-x-4">
          <button onClick={flushDNS} className="flex items-center space-x-2 bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 py-2 px-4 rounded-xl transition-colors"><Shield className="w-4 h-4" /><span>Flush DNS</span></button>
          <button onClick={resetWinsock} className="flex items-center space-x-2 bg-green-500/20 hover:bg-green-500/30 text-green-400 py-2 px-4 rounded-xl transition-colors"><Zap className="w-4 h-4" /><span>Reset Winsock</span></button>
        </div>
      </motion.div>

      <div className="space-y-4">
        <h3 className="text-xl font-semibold text-white">Optimization Profiles</h3>
        <div className="grid grid-cols-1 gap-4">
          {profiles.map((profile, index) => (
            <motion.div key={profile.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.1 }} className={`bg-gray-800 rounded-2xl p-6 border transition-all ${selectedProfile === profile.id ? 'border-green-500 bg-green-500/10' : 'border-gray-700 hover:border-gray-600'}`}>
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2"><h4 className="text-lg font-semibold text-white">{profile.name}</h4>{profile.recommended && (<span className="px-2 py-1 bg-blue-500/20 text-blue-400 rounded-full text-xs font-medium">RECOMMENDED</span>)}</div>
                  <p className="text-gray-400 text-sm mb-4">{profile.description}</p>
                  <div className="flex space-x-6 text-sm">
                    <div><span className="text-gray-400">Latency: </span><span className="text-green-400 font-semibold">{profile.latency}ms</span></div>
                    <div><span className="text-gray-400">Download: </span><span className="text-blue-400 font-semibold">{profile.download}%</span></div>
                    <div><span className="text-gray-400">Upload: </span><span className="text-purple-400 font-semibold">{profile.upload}%</span></div>
                  </div>
                </div>
                <button onClick={() => applyNetworkProfile(profile.id)} disabled={applying} className={`flex items-center space-x-2 py-2 px-6 rounded-xl font-semibold transition-all ${selectedProfile === profile.id ? 'bg-green-500 text-white' : 'bg-gradient-to-r from-blue-500 to-green-500 text-white hover:opacity-90'} disabled:opacity-50`}>
                  <Zap className="w-4 h-4" />
                  <span>{applying && selectedProfile === profile.id ? 'Applying...' : selectedProfile === profile.id ? 'Applied' : 'Apply'}</span>
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  )
}
