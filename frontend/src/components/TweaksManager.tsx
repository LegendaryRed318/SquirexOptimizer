import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Cpu,
  Monitor,
  HardDrive,
  Zap,
  Mouse,
  Keyboard,
  Cpu as Bios,
  Wifi,
  Battery,
  Settings
} from 'lucide-react';
import { SystemTweak, TweakCategory, OptimizationProfile } from '../types/tweaks';
import { ALL_TWEAKS, OPTIMIZATION_PROFILES } from '../core/tweaks/database';
import AIAssistant from './AIAssistant';
import { invoke as tauriInvoke } from '../core/tauri/tauri-wrapper';

// Augment Window for dev environments if needed
declare global {
  interface Window {
    __TAURI__?: {
      invoke?: (...args: any[]) => Promise<any>
    }
  }
}

const TweaksManager: React.FC = () => {
  const [tweaks, setTweaks] = useState<SystemTweak[]>(ALL_TWEAKS);
  const [selectedCategory, setSelectedCategory] = useState<TweakCategory>('fps-boost');
  const [applyingTweaks, setApplyingTweaks] = useState<string[]>([]);

  const categories: { id: TweakCategory; name: string; icon: any; color: string }[] = [
    { id: 'fps-boost', name: 'FPS Boost', icon: Zap, color: 'text-green-400' },
    { id: 'mouse', name: 'Mouse', icon: Mouse, color: 'text-blue-400' },
    { id: 'keyboard', name: 'Keyboard', icon: Keyboard, color: 'text-purple-400' },
    { id: 'bios', name: 'BIOS', icon: Bios, color: 'text-yellow-400' },
    { id: 'cpu', name: 'CPU', icon: Cpu, color: 'text-red-400' },
    { id: 'gpu', name: 'GPU', icon: Monitor, color: 'text-orange-400' },
    { id: 'ram', name: 'RAM', icon: HardDrive, color: 'text-cyan-400' },
    { id: 'storage', name: 'Storage', icon: HardDrive, color: 'text-lime-400' },
    { id: 'power', name: 'Power', icon: Battery, color: 'text-pink-400' },
    { id: 'network', name: 'Network', icon: Wifi, color: 'text-indigo-400' },
    { id: 'misc', name: 'Miscellaneous', icon: Settings, color: 'text-gray-400' },
  ];

  const filteredTweaks = tweaks.filter(tweak => tweak.category === selectedCategory);

  const applyTweak = async (tweakId: string) => {
    setApplyingTweaks(prev => [...prev, tweakId]);

    try {
      // Call the Tauri backend to apply the tweak
      const result = await tauriInvoke<{ success: boolean; message?: string }>('apply_tweak', {
        tweakId
      });

      if (result?.success) {
        // Update the tweak state to mark it as applied
        setTweaks(prev => prev.map(tweak =>
          tweak.id === tweakId ? { ...tweak, applied: true } : tweak
        ));

        // Show success feedback
        console.log(`Successfully applied tweak: ${tweakId}`);
      } else {
        throw new Error(result?.message || 'Failed to apply tweak');
      }
    } catch (error) {
      console.error(`Failed to apply tweak ${tweakId}:`, error);

      // Show error feedback to user
      // You could add toast notifications here
      alert(`Failed to apply tweak "${tweakId}": ${error}`);

      // Remove from applying list on error
      setApplyingTweaks(prev => prev.filter(id => id !== tweakId));
    } finally {
      // Remove from applying list when done (success or error)
      if (!applyingTweaks.includes(tweakId)) {
        setApplyingTweaks(prev => prev.filter(id => id !== tweakId));
      }
    }
  };

  const applyMultipleTweaks = async (tweakIds: string[]) => {
    for (const tweakId of tweakIds) {
      await applyTweak(tweakId);
    }
  };

  const toggleTweak = (tweakId: string) => {
    setTweaks(prev => prev.map(tweak =>
      tweak.id === tweakId ? { ...tweak, enabled: !tweak.enabled } : tweak
    ));
  };

  const applySelectedTweaks = () => {
    const selectedTweakIds = tweaks
      .filter(tweak => tweak.enabled && !tweak.applied)
      .map(tweak => tweak.id);

    applyMultipleTweaks(selectedTweakIds);
  };

  const getCategoryIcon = (categoryId: TweakCategory) => {
    const category = categories.find(c => c.id === categoryId);
    return category ? React.createElement(category.icon, { className: `w-5 h-5 ${category.color}` }) : null;
  };

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'high': return 'bg-red-500/20 text-red-400';
      case 'medium': return 'bg-yellow-500/20 text-yellow-400';
      case 'low': return 'bg-green-500/20 text-green-400';
      default: return 'bg-gray-500/20 text-gray-400';
    }
  };

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'high': return 'bg-green-500/20 text-green-400';
      case 'medium': return 'bg-blue-500/20 text-blue-400';
      case 'low': return 'bg-gray-500/20 text-gray-400';
      default: return 'bg-gray-500/20 text-gray-400';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-green-400 bg-clip-text text-transparent">
          System Tweaks
        </h1>
        <p className="text-gray-400">Optimize every aspect of your system for maximum performance</p>
      </div>

      {/* Category Navigation */}
      <div className="flex space-x-2 overflow-x-auto pb-2">
        {categories.map((category) => (
          <button
            key={category.id}
            onClick={() => setSelectedCategory(category.id)}
            className={`flex items-center space-x-2 py-3 px-4 rounded-xl whitespace-nowrap transition-all ${
              selectedCategory === category.id
                ? 'bg-gray-800 text-white border border-gray-600'
                : 'bg-gray-800/50 text-gray-400 hover:bg-gray-800 hover:text-white'
            }`}
          >
            <category.icon className={`w-4 h-4 ${category.color}`} />
            <span>{category.name}</span>
          </button>
        ))}
      </div>

      {/* AI Assistant Section */}
      {selectedCategory === 'fps-boost' && (
        <AIAssistant
          onApplyTweak={applyTweak}
          onAutoOptimize={applyMultipleTweaks}
        />
      )}

      {/* Tweaks Grid */}
      <div className="grid grid-cols-1 gap-4">
        {filteredTweaks.map((tweak, index) => (
          <motion.div
            key={tweak.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className={`bg-gray-800 rounded-2xl p-6 border transition-all ${
              tweak.applied
                ? 'border-green-500 bg-green-500/10'
                : tweak.enabled
                ? 'border-blue-500 bg-blue-500/10'
                : 'border-gray-700 hover:border-gray-600'
            }`}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-start space-x-4 flex-1">
                <div className="relative">
                  <input
                    id={`tweak-${tweak.id}`}
                    type="checkbox"
                    checked={tweak.enabled}
                    onChange={() => toggleTweak(tweak.id)}
                    disabled={tweak.applied}
                    className="w-5 h-5 rounded border-gray-600 bg-gray-700 text-blue-500 focus:ring-blue-500 focus:ring-offset-gray-800 mt-1"
                  />
                  <label htmlFor={`tweak-${tweak.id}`} className="sr-only">
                    Enable {tweak.name}
                  </label>
                </div>

                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h3 className="text-lg font-semibold text-white">{tweak.name}</h3>
                    <div className="flex space-x-2">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getImpactColor(tweak.impact)}`}>
                        {tweak.impact.toUpperCase()} IMPACT
                      </span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRiskColor(tweak.risk)}`}>
                        {tweak.risk.toUpperCase()} RISK
                      </span>
                      {tweak.requiresReboot && (
                        <span className="px-2 py-1 rounded-full text-xs font-medium bg-orange-500/20 text-orange-400">
                          REBOOT REQUIRED
                        </span>
                      )}
                    </div>
                  </div>

                  <p className="text-gray-400 mb-3">{tweak.description}</p>

                  <div className="flex items-center space-x-4 text-sm text-gray-500">
                    <span>Platform: {tweak.platform.join(', ')}</span>
                    {tweak.backupRequired && <span>• Backup Created</span>}
                  </div>
                </div>
              </div>

              <div className="flex flex-col space-y-2 ml-4">
                <button
                  onClick={() => applyTweak(tweak.id)}
                  disabled={applyingTweaks.includes(tweak.id) || tweak.applied}
                  className={`flex items-center space-x-2 py-2 px-4 rounded-xl font-semibold transition-all ${
                    tweak.applied
                      ? 'bg-green-500/20 text-green-400 cursor-not-allowed'
                      : applyingTweaks.includes(tweak.id)
                      ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
                      : 'bg-gradient-to-r from-blue-500 to-green-500 text-white hover:opacity-90'
                  }`}
                >
                  <Zap className="w-4 h-4" />
                  <span>
                    {tweak.applied ? 'Applied' :
                     applyingTweaks.includes(tweak.id) ? 'Applying...' : 'Apply'}
                  </span>
                </button>

                {tweak.applied && (
                  <div className="text-green-400 text-sm text-center">
                    ✓ Optimized
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Bulk Actions */}
      {selectedCategory !== 'fps-boost' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gray-800 rounded-2xl p-6 border border-gray-700"
        >
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-lg font-semibold text-white">Bulk Actions</h4>
              <p className="text-gray-400">
                Apply all selected tweaks in this category ({tweaks.filter(t => t.enabled && t.category === selectedCategory).length} selected)
              </p>
            </div>

            <button
              onClick={applySelectedTweaks}
              disabled={tweaks.filter(t => t.enabled && t.category === selectedCategory && !t.applied).length === 0}
              className="flex items-center space-x-2 bg-gradient-to-r from-blue-500 to-green-500 disabled:from-gray-600 disabled:to-gray-600 text-white py-3 px-6 rounded-xl font-semibold transition-all hover:opacity-90 disabled:opacity-50"
            >
              <Zap className="w-4 h-4" />
              <span>Apply Selected Tweaks</span>
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default TweaksManager;
