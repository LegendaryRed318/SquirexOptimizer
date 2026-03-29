import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { invoke } from '../core/tauri/tauri-wrapper';
import { 
  Cpu, MemoryStick, MonitorPlay, Zap, Settings, Power, Monitor, HardDrive,
  AlertTriangle, CheckCircle, Clock, Shield, Thermometer,
  Battery, Download, Upload, Brain, TestTube
} from 'lucide-react';
import { 
  BIOSSetting, 
  BIOSCategory, 
  SafetyLevel, 
  SystemHealthCheck, 
  BIOSProfile,
  SystemHardware,
  BIOSRecommendation
} from '../core/types/bios';
import { AdvancedBIOSAnalyzer } from '../core/bios/advanced-analyzer';
import { ADVANCED_BIOS_TWEAKS, BIOS_PROFILES } from '../core/tweaks/advanced-bios';

interface CategoryItem {
  id: BIOSCategory;
  name: string;
  icon: React.FC<any>;
  color: string;
}

const EnhancedBIOSManager: React.FC = () => {
  const [settings, setSettings] = useState<BIOSSetting[]>([]);
  const [recommendations, setRecommendations] = useState<BIOSRecommendation[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<BIOSCategory>('memory');
  const [hardwareInfo, setHardwareInfo] = useState<SystemHardware | null>(null);
  const [healthCheck, setHealthCheck] = useState<SystemHealthCheck>({
    temperature: 45,
    voltageStability: 0.9,
    powerDelivery: 0.85,
    overallHealth: 0.88,
    warnings: []
  });
  const [applyingSettings, setApplyingSettings] = useState<string[]>([]);
  const [safetyLevel, setSafetyLevel] = useState<SafetyLevel>(SafetyLevel.HIGH);
  const [activeProfile, setActiveProfile] = useState<string>('balanced');

  const categories = [
    { id: 'memory' as BIOSCategory, name: 'Memory', icon: MemoryStick, color: 'text-purple-400' },
    { id: 'cpu' as BIOSCategory, name: 'CPU', icon: Cpu, color: 'text-red-400' },
    { id: 'gpu' as BIOSCategory, name: 'GPU', icon: MonitorPlay, color: 'text-green-400' },
    { id: 'power' as BIOSCategory, name: 'Power', icon: Power, color: 'text-yellow-400' },
    { id: 'boot' as BIOSCategory, name: 'Boot', icon: HardDrive, color: 'text-cyan-400' },
    { id: 'security' as BIOSCategory, name: 'Security', icon: Shield, color: 'text-blue-400' },
    { id: 'advanced' as BIOSCategory, name: 'Advanced', icon: TestTube, color: 'text-orange-400' },
  ];

  useEffect(() => {
    initializeSystem();
  }, []);

  const initializeSystem = async () => {
    await detectHardware();
    await performHealthCheck();
    await loadCurrentSettings();
  };

  const detectHardware = async () => {
    try {
      const simulatedHardware = {
        cpu: { vendor: 'amd', model: 'Ryzen 7 5800X', cores: 8 },
        memory: { type: 'ddr4', speed: 2133, capacity: 16 },
        gpu: { vendor: 'nvidia', model: 'RTX 3080', vram: 10 },
        motherboard: { manufacturer: 'ASUS', model: 'ROG Strix B550-F', chipset: 'B550' }
      };
      setHardwareInfo(simulatedHardware);
    } catch (error) {
      console.error('Hardware detection failed:', error);
    }
  };

  const performHealthCheck = async () => {
    try {
      const health = await invoke<SystemHealthCheck>('perform_health_check');
      setHealthCheck(health);
      
      if (health.overallHealth >= 0.9 && health.temperature < 60) {
        setSafetyLevel(SafetyLevel.LOW);
      } else if (health.overallHealth >= 0.8) {
        setSafetyLevel(SafetyLevel.MODERATE);
      } else {
        setSafetyLevel(SafetyLevel.HIGH);
      }
    } catch (error) {
      console.error('Health check failed:', error);
    }
  };

  const loadCurrentSettings = async () => {
    try {
      const currentSettings = await invoke<BIOSSetting[]>('get_bios_settings');
      setSettings(currentSettings);
      
      if (hardwareInfo) {
        const analyzer = new AdvancedBIOSAnalyzer(hardwareInfo, currentSettings, healthCheck);
        const recs = analyzer.analyzeSystemComprehensively();
        setRecommendations(recs);
        setSafetyLevel(analyzer.getOptimalSafetyLevel());
      }
    } catch (error) {
      console.error('Failed to load BIOS settings:', error);
    }
  };

  const applyBIOSSetting = async (settingId: string, value: any) => {
    setApplyingSettings(prev => [...prev, settingId]);
    try {
      const result = await invoke<{ success: boolean; message: string }>(
        'apply_bios_setting',
        { settingId, value }
      );
      if (result.success) {
        setSettings(prev => prev.map(setting => 
          setting.id === settingId ? { ...setting, currentValue: value } : setting
        ));
        setTimeout(() => loadCurrentSettings(), 1000);
      }
    } catch (error) {
      console.error(`Failed to apply BIOS setting ${settingId}:`, error);
    } finally {
      setApplyingSettings(prev => prev.filter(id => id !== settingId));
    }
  };

  const applyBIOSProfile = async (profile: BIOSProfile, key: string) => {
    setActiveProfile(key);
    
    for (const [settingId, value] of Object.entries(profile.settings)) {
      if (profile.safetyLevel <= safetyLevel) {
        await applyBIOSSetting(settingId, value);
        await new Promise(resolve => setTimeout(resolve, 500));
      }
    }
  };

  const runStabilityTest = async () => {
    try {
      await invoke('run_stability_test');
      await performHealthCheck();
    } catch (error) {
      console.error('Stability test failed:', error);
    }
  };

  const createBackup = async () => {
    try {
      await invoke('create_bios_backup');
    } catch (error) {
      console.error('Backup creation failed:', error);
    }
  };

  const getSafetyColor = (level: SafetyLevel) => {
    switch (level) {
      case 'safe': return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'moderate': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'advanced': return 'bg-orange-500/20 text-orange-400 border-orange-500/30';
      case 'expert': return 'bg-red-500/20 text-red-400 border-red-500/30';
      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  const getHealthColor = (value: number) => {
    if (value >= 0.9) return 'text-green-400';
    if (value >= 0.7) return 'text-yellow-400';
    return 'text-red-400';
  };

  if (!hardwareInfo) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with Safety Controls */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
            Advanced BIOS Optimizer
          </h1>
          <p className="text-gray-400">Intelligent hardware-level optimizations with safety monitoring</p>
        </div>
        
        <div className="flex items-center space-x-4">
          <label htmlFor="safety-level-select" className="text-white text-sm font-medium">
            Safety Level:
          </label>
          <select
            id="safety-level-select"
            value={safetyLevel}
            onChange={(e) => setSafetyLevel(e.target.value as SafetyLevel)}
            className="bg-gray-800 border border-gray-600 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-blue-500"
          >
            <option value="safe">Safe Mode</option>
            <option value="moderate">Moderate</option>
            <option value="advanced">Advanced</option>
            <option value="expert">Expert</option>
          </select>
        </div>
      </div>

      {/* System Health Dashboard */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="bg-gray-800 rounded-2xl p-6 border border-gray-700">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white flex items-center space-x-2">
            <Thermometer className="w-5 h-5 text-blue-400" />
            <span>System Health Monitor</span>
          </h3>
          <div className="flex space-x-2">
            <button onClick={runStabilityTest} className="flex items-center space-x-2 bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 py-2 px-4 rounded-xl transition-colors">
              <TestTube className="w-4 h-4" />
              <span>Stability Test</span>
            </button>
            <button onClick={createBackup} className="flex items-center space-x-2 bg-green-500/20 hover:bg-green-500/30 text-green-400 py-2 px-4 rounded-xl transition-colors">
              <Download className="w-4 h-4" />
              <span>Backup BIOS</span>
            </button>
          </div>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="text-center">
            <div className={`text-2xl font-bold ${getHealthColor(healthCheck.temperature/100)}`}>
              {healthCheck.temperature}°C
            </div>
            <div className="text-gray-400 text-sm">Temperature</div>
          </div>
          <div className="text-center">
            <div className={`text-2xl font-bold ${getHealthColor(healthCheck.voltageStability)}`}>
              {(healthCheck.voltageStability * 100).toFixed(0)}%
            </div>
            <div className="text-gray-400 text-sm">Voltage Stability</div>
          </div>
          <div className="text-center">
            <div className={`text-2xl font-bold ${getHealthColor(healthCheck.powerDelivery)}`}>
              {(healthCheck.powerDelivery * 100).toFixed(0)}%
            </div>
            <div className="text-gray-400 text-sm">Power Delivery</div>
          </div>
          <div className="text-center">
            <div className={`text-2xl font-bold ${getHealthColor(healthCheck.overallHealth)}`}>
              {(healthCheck.overallHealth * 100).toFixed(0)}%
            </div>
            <div className="text-gray-400 text-sm">Overall Health</div>
          </div>
          <div className="text-center">
            <div className={`text-2xl font-bold ${getSafetyColor(safetyLevel)}`}>
              {safetyLevel.toUpperCase()}
            </div>
            <div className="text-gray-400 text-sm">Safety Level</div>
          </div>
        </div>
      </motion.div>

      {/* Quick Profiles */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="bg-gray-800 rounded-2xl p-6 border border-gray-700">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center space-x-2">
          <Brain className="w-5 h-5 text-purple-400" />
          <span>Quick Optimization Profiles</span>
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {Object.entries(BIOS_PROFILES).map(([key, profile]) => (
            <button
              key={key}
              onClick={() => applyBIOSProfile(profile, key)}
              disabled={profile.safetyLevel > safetyLevel}
              className={`p-4 rounded-xl border text-left transition-all ${
                activeProfile === key
                  ? 'border-blue-500 bg-blue-500/20'
                  : 'border-gray-600 bg-gray-700/50 hover:border-gray-500'
              } ${profile.safetyLevel > safetyLevel ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="font-semibold text-white">{profile.name}</div>
                <span className={`px-2 py-1 rounded-full text-xs ${getSafetyColor(profile.safetyLevel)}`}>
                  {profile.safetyLevel}
                </span>
              </div>
              <div className="text-gray-400 text-sm">{profile.description}</div>
              {profile.safetyLevel > safetyLevel && (
                <div className="text-orange-400 text-xs mt-2">
                  Requires {profile.safetyLevel} safety level
                </div>
              )}
            </button>
          ))}
        </div>
      </motion.div>
    </div>
  );
};

export default EnhancedBIOSManager;