import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Brain, Zap, Clock, AlertTriangle, CheckCircle, Settings } from 'lucide-react';
import { AISuggestion } from '../types/tweaks';
import { useFPSOverlay } from '../hooks/useFPSOverlay';
import Countdown from './Countdown';
import { invoke } from '../core/tauri/tauri-wrapper';

interface AIAssistantProps {
  onApplyTweak: (tweakId: string) => void;
  onAutoOptimize: (tweakIds: string[]) => void;
}

const AIAssistant: React.FC<AIAssistantProps> = ({ onApplyTweak, onAutoOptimize }) => {
  const [suggestions, setSuggestions] = useState<AISuggestion[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [autoOptimizeProgress, setAutoOptimizeProgress] = useState(0);
  const [showCountdown, setShowCountdown] = useState(false);
  const { metrics } = useFPSOverlay();

  const analyzeSystem = async () => {
    setIsAnalyzing(true);
    try {
      // Call the Tauri backend for real AI analysis
      const result = await invoke<AISuggestion[]>('analyze_system', {
        systemMetrics: {
          fps: Math.round(metrics.fps),
          cpu: Math.round(metrics.cpu),
          gpu: Math.round(metrics.gpu),
          ram: Math.round(metrics.ram),
          latency: Math.round(metrics.latency)
        }
      });

      if (result && result.length > 0) {
        setSuggestions(result);
      } else {
        // Fallback to simulated suggestions if backend returns empty
        console.warn('Backend returned empty suggestions, using fallback');
        const fallbackSuggestions: AISuggestion[] = [
          {
            id: 'cpu-high-usage',
            tweakId: 'cpu-priority-boost',
            reason: `CPU usage is ${Math.round(metrics.cpu)}%. Boosting process priority can improve gaming performance.`,
            confidence: 0.85,
            expectedImpact: Math.max(10, Math.min(25, 30 - Math.round(metrics.cpu) * 0.3)),
            priority: metrics.cpu > 70 ? 'high' : metrics.cpu > 50 ? 'medium' : 'low'
          },
          {
            id: 'memory-optimization',
            tweakId: 'memory-cleanup',
            reason: `Memory usage is ${Math.round(metrics.ram)}%. Cleaning up standby memory can free up RAM.`,
            confidence: 0.92,
            expectedImpact: Math.max(15, Math.min(30, 80 - Math.round(metrics.ram))),
            priority: metrics.ram > 75 ? 'high' : metrics.ram > 60 ? 'medium' : 'low'
          },
          {
            id: 'gpu-optimization',
            tweakId: 'gpu-performance-mode',
            reason: `GPU usage is ${Math.round(metrics.gpu)}%. Setting performance mode can improve frame rates.`,
            confidence: 0.78,
            expectedImpact: Math.max(8, Math.min(20, 60 - Math.round(metrics.gpu) * 0.2)),
            priority: metrics.gpu > 80 ? 'high' : metrics.gpu > 60 ? 'medium' : 'low'
          }
        ];
        setSuggestions(fallbackSuggestions);
      }
    } catch (error) {
      console.error('AI analysis failed:', error);

      // Fallback to simulated suggestions with real metrics
      const fallbackSuggestions: AISuggestion[] = [
        {
          id: 'cpu-high-usage',
          tweakId: 'cpu-priority-boost',
          reason: `CPU usage is ${Math.round(metrics.cpu)}%. Boosting process priority can improve gaming performance.`,
          confidence: 0.85,
          expectedImpact: Math.max(10, Math.min(25, 30 - Math.round(metrics.cpu) * 0.3)),
          priority: metrics.cpu > 70 ? 'high' : metrics.cpu > 50 ? 'medium' : 'low'
        },
        {
          id: 'memory-optimization',
          tweakId: 'memory-cleanup',
          reason: `Memory usage is ${Math.round(metrics.ram)}%. Cleaning up standby memory can free up RAM.`,
          confidence: 0.92,
          expectedImpact: Math.max(15, Math.min(30, 80 - Math.round(metrics.ram))),
          priority: metrics.ram > 75 ? 'high' : metrics.ram > 60 ? 'medium' : 'low'
        },
        {
          id: 'gpu-optimization',
          tweakId: 'gpu-performance-mode',
          reason: `GPU usage is ${Math.round(metrics.gpu)}%. Setting performance mode can improve frame rates.`,
          confidence: 0.78,
          expectedImpact: Math.max(8, Math.min(20, 60 - Math.round(metrics.gpu) * 0.2)),
          priority: metrics.gpu > 80 ? 'high' : metrics.gpu > 60 ? 'medium' : 'low'
        }
      ];
      setSuggestions(fallbackSuggestions);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const performAutoOptimize = async () => {
    setAutoOptimizeProgress(0);
    setShowCountdown(true);
    const tweakIds = suggestions.map(s => s.tweakId).slice(0, 5); // Top 5 suggestions

    // Wait for countdown to complete before starting optimization
    setTimeout(() => {
      setShowCountdown(false);
      startOptimization(tweakIds);
    }, 3000); // 3 second countdown
  };

  const startOptimization = async (tweakIds: string[]) => {
    for (let i = 0; i < tweakIds.length; i++) {
      try {
        await onApplyTweak(tweakIds[i]);
        setAutoOptimizeProgress(((i + 1) / tweakIds.length) * 100);
        await new Promise(resolve => setTimeout(resolve, 1000)); // Delay between tweaks
      } catch (error) {
        console.error(`Failed to apply tweak ${tweakIds[i]}:`, error);
      }
    }

    onAutoOptimize(tweakIds);
  };

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'critical': return <AlertTriangle className="w-4 h-4 text-red-400" />;
      case 'high': return <AlertTriangle className="w-4 h-4 text-orange-400" />;
      case 'medium': return <Clock className="w-4 h-4 text-yellow-400" />;
      case 'low': return <CheckCircle className="w-4 h-4 text-green-400" />;
      default: return <Settings className="w-4 h-4 text-gray-400" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'bg-red-500/20 text-red-400 border-red-500/30';
      case 'high': return 'bg-orange-500/20 text-orange-400 border-orange-500/30';
      case 'medium': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'low': return 'bg-green-500/20 text-green-400 border-green-500/30';
      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  useEffect(() => {
    analyzeSystem();
  }, [metrics]);

  return (
    <>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl">
              <Brain className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-white">AI Optimization Assistant</h3>
              <p className="text-gray-400">Smart recommendations based on your system</p>
            </div>
          </div>

          <div className="flex space-x-3">
            <button
              onClick={analyzeSystem}
              disabled={isAnalyzing}
              className="flex items-center space-x-2 bg-gray-800 hover:bg-gray-700 disabled:bg-gray-800 text-white py-2 px-4 rounded-xl transition-colors"
            >
              <Brain className="w-4 h-4" />
              <span>{isAnalyzing ? 'Analyzing...' : 'Re-analyze'}</span>
            </button>

            <button
              onClick={performAutoOptimize}
              disabled={suggestions.length === 0 || autoOptimizeProgress > 0 || showCountdown}
              className="flex items-center space-x-2 bg-gradient-to-r from-green-500 to-blue-500 disabled:from-gray-600 disabled:to-gray-600 text-white py-2 px-6 rounded-xl font-semibold transition-all hover:opacity-90 disabled:opacity-50"
            >
              <Zap className="w-4 h-4" />
              <span>
                {showCountdown
                  ? 'Starting...'
                  : autoOptimizeProgress > 0
                  ? `Optimizing... ${Math.round(autoOptimizeProgress)}%`
                  : 'Auto Optimize'
                }
              </span>
            </button>
          </div>
        </div>

      {/* System Status */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="grid grid-cols-2 md:grid-cols-5 gap-4"
      >
        <div className="bg-gray-800 rounded-xl p-4 border border-gray-700">
          <div className="text-2xl font-bold text-white">{Math.round(metrics.fps)}</div>
          <div className="text-gray-400 text-sm">FPS</div>
        </div>
        <div className="bg-gray-800 rounded-xl p-4 border border-gray-700">
          <div className="text-2xl font-bold text-white">{Math.round(metrics.cpu)}%</div>
          <div className="text-gray-400 text-sm">CPU</div>
        </div>
        <div className="bg-gray-800 rounded-xl p-4 border border-gray-700">
          <div className="text-2xl font-bold text-white">{Math.round(metrics.gpu)}%</div>
          <div className="text-gray-400 text-sm">GPU</div>
        </div>
        <div className="bg-gray-800 rounded-xl p-4 border border-gray-700">
          <div className="text-2xl font-bold text-white">{Math.round(metrics.ram)}%</div>
          <div className="text-gray-400 text-sm">RAM</div>
        </div>
        <div className="bg-gray-800 rounded-xl p-4 border border-gray-700">
          <div className="text-2xl font-bold text-white">{Math.round(metrics.latency)}ms</div>
          <div className="text-gray-400 text-sm">Latency</div>
        </div>
      </motion.div>

      {/* AI Suggestions */}
      <div className="space-y-4">
        <h4 className="text-lg font-semibold text-white flex items-center space-x-2">
          <Brain className="w-5 h-5 text-blue-400" />
          <span>AI Recommendations</span>
          <span className="text-gray-400 text-sm">({suggestions.length} suggestions)</span>
        </h4>

        <AnimatePresence>
          {suggestions.length === 0 && !isAnalyzing && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-center py-8 text-gray-500"
            >
              <Brain className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No optimization suggestions at this time.</p>
            </motion.div>
          )}

          {suggestions.map((suggestion, index) => (
            <motion.div
              key={suggestion.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-gray-800 rounded-2xl p-6 border border-gray-700 hover:border-gray-600 transition-colors"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-3">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium border flex items-center space-x-1 ${getPriorityColor(suggestion.priority)}`}>
                      {getPriorityIcon(suggestion.priority)}
                      <span>{suggestion.priority.toUpperCase()}</span>
                    </span>
                    <span className="text-green-400 font-semibold">
                      +{suggestion.expectedImpact}% Performance
                    </span>
                    <span className="text-blue-400 text-sm">
                      {Math.round(suggestion.confidence * 100)}% Confidence
                    </span>
                  </div>

                  <h5 className="text-white font-semibold mb-2">{suggestion.tweakId}</h5>
                  <p className="text-gray-300 mb-4">{suggestion.reason}</p>
                </div>

                <button
                  onClick={() => onApplyTweak(suggestion.tweakId)}
                  className="ml-4 flex items-center space-x-2 bg-gradient-to-r from-blue-500 to-green-500 text-white py-2 px-4 rounded-xl font-semibold hover:opacity-90 transition-opacity"
                >
                  <Zap className="w-4 h-4" />
                  <span>Apply</span>
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="bg-gray-800 rounded-2xl p-6 border border-gray-700"
      >
        <h4 className="text-lg font-semibold text-white mb-4">Quick Optimization Profiles</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            onClick={() => onAutoOptimize(['game-mode-enable', 'cpu-priority-boost', 'memory-cleanup'])}
            className="p-4 bg-blue-500/20 hover:bg-blue-500/30 border border-blue-500/50 rounded-xl text-left transition-colors"
          >
            <div className="text-blue-400 font-semibold mb-2">Gaming Boost</div>
            <div className="text-gray-400 text-sm">Basic gaming optimizations</div>
          </button>

          <button
            onClick={() => onAutoOptimize(['disable-visual-effects', 'disable-services', 'optimize-drives'])}
            className="p-4 bg-green-500/20 hover:bg-green-500/30 border border-green-500/50 rounded-xl text-left transition-colors"
          >
            <div className="text-green-400 font-semibold mb-2">System Cleanup</div>
            <div className="text-gray-400 text-sm">Clean and optimize system</div>
          </button>

          <button
            onClick={() => onAutoOptimize(['tcp-optimization', 'dns-optimization'])}
            className="p-4 bg-purple-500/20 hover:bg-purple-500/30 border border-purple-500/50 rounded-xl text-left transition-colors"
          >
            <div className="text-purple-400 font-semibold mb-2">Network Boost</div>
            <div className="text-gray-400 text-sm">Optimize network for gaming</div>
          </button>
        </div>
      </motion.div>
    </div>

    {/* Countdown Overlay */}
    {showCountdown && (
      <Countdown
        duration={3}
        onComplete={() => setShowCountdown(false)}
        size="large"
      />
    )}
    </>
  );
};

export default AIAssistant;
