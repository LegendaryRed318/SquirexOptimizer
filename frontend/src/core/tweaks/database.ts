import { SystemTweak, OptimizationProfile } from '../../types/tweaks';

export const ALL_TWEAKS: SystemTweak[] = [
  // FPS Boost Tweaks
  {
    id: 'disable-fullscreen-optimizations',
    name: 'Disable Fullscreen Optimizations',
    description: 'Disables Windows fullscreen optimizations for better gaming performance',
    category: 'fps-boost',
    impact: 'high',
    risk: 'low',
    platform: ['windows'],
    enabled: false,
    applied: false,
    requiresReboot: false,
    backupRequired: true
  },
  {
    id: 'game-mode-enable',
    name: 'Enable Game Mode',
    description: 'Optimizes Windows for gaming by prioritizing game resources',
    category: 'fps-boost',
    impact: 'medium',
    risk: 'low',
    platform: ['windows'],
    enabled: false,
    applied: false,
    requiresReboot: false,
    backupRequired: false
  },
  {
    id: 'disable-game-bar',
    name: 'Disable Game Bar & DVR',
    description: 'Disables Windows Game Bar and DVR to free up resources',
    category: 'fps-boost',
    impact: 'medium',
    risk: 'low',
    platform: ['windows'],
    enabled: false,
    applied: false,
    requiresReboot: false,
    backupRequired: false
  },

  // Mouse Tweaks
  {
    id: 'mouse-polling-rate',
    name: 'Increase Polling Rate',
    description: 'Sets mouse polling rate to 1000Hz for lower input latency',
    category: 'mouse',
    impact: 'high',
    risk: 'low',
    platform: ['windows'],
    enabled: false,
    applied: false,
    requiresReboot: false,
    backupRequired: false,
    parameters: { pollingRate: 1000 }
  },
  {
    id: 'disable-mouse-acceleration',
    name: 'Disable Mouse Acceleration',
    description: 'Turns off mouse acceleration for consistent cursor movement',
    category: 'mouse',
    impact: 'medium',
    risk: 'low',
    platform: ['windows', 'linux'],
    enabled: false,
    applied: false,
    requiresReboot: false,
    backupRequired: false
  },

  // Keyboard Tweaks
  {
    id: 'keyboard-repeat-rate',
    name: 'Optimize Keyboard Repeat Rate',
    description: 'Increases keyboard repeat rate for faster key registration',
    category: 'keyboard',
    impact: 'low',
    risk: 'low',
    platform: ['windows'],
    enabled: false,
    applied: false,
    requiresReboot: false,
    backupRequired: false
  },
  {
    id: 'disable-keyboard-filters',
    name: 'Disable Keyboard Filters',
    description: 'Disables keyboard filters that can cause input lag',
    category: 'keyboard',
    impact: 'medium',
    risk: 'low',
    platform: ['windows'],
    enabled: false,
    applied: false,
    requiresReboot: false,
    backupRequired: true
  },

  // BIOS Tweaks (Advisory)
  {
    id: 'enable-xmp',
    name: 'Enable XMP/DOCP',
    description: 'Enable memory overclocking profile in BIOS for faster RAM',
    category: 'bios',
    impact: 'high',
    risk: 'medium',
    platform: ['windows', 'linux'],
    enabled: false,
    applied: false,
    requiresReboot: true,
    backupRequired: false
  },
  {
    id: 'resizable-bar',
    name: 'Enable Resizable BAR',
    description: 'Enable Resizable BAR in BIOS for GPU performance boost',
    category: 'bios',
    impact: 'medium',
    risk: 'low',
    platform: ['windows'],
    enabled: false,
    applied: false,
    requiresReboot: true,
    backupRequired: false
  },

  // CPU Tweaks
  {
    id: 'cpu-priority-boost',
    name: 'CPU Priority Boost',
    description: 'Sets high priority for games and critical applications',
    category: 'cpu',
    impact: 'high',
    risk: 'low',
    platform: ['windows'],
    enabled: false,
    applied: false,
    requiresReboot: false,
    backupRequired: false
  },
  {
    id: 'disable-core-parking',
    name: 'Disable Core Parking',
    description: 'Prevents Windows from parking CPU cores',
    category: 'cpu',
    impact: 'medium',
    risk: 'low',
    platform: ['windows'],
    enabled: false,
    applied: false,
    requiresReboot: true,
    backupRequired: true
  },
  {
    id: 'cpu-affinity-optimization',
    name: 'CPU Affinity Optimization',
    description: 'Optimizes CPU core allocation for running applications',
    category: 'cpu',
    impact: 'medium',
    risk: 'low',
    platform: ['windows'],
    enabled: false,
    applied: false,
    requiresReboot: false,
    backupRequired: false
  },

  // GPU Tweaks
  {
    id: 'gpu-performance-mode',
    name: 'GPU Performance Mode',
    description: 'Sets GPU to maximum performance mode',
    category: 'gpu',
    impact: 'high',
    risk: 'low',
    platform: ['windows'],
    enabled: false,
    applied: false,
    requiresReboot: false,
    backupRequired: false
  },
  {
    id: 'disable-mpo',
    name: 'Disable Multi-Plane Overlay',
    description: 'Fixes stuttering and performance issues in some games',
    category: 'gpu',
    impact: 'medium',
    risk: 'low',
    platform: ['windows'],
    enabled: false,
    applied: false,
    requiresReboot: true,
    backupRequired: true
  },

  // RAM Tweaks
  {
    id: 'memory-cleanup',
    name: 'Memory Cleanup',
    description: 'Clears standby memory and optimizes RAM usage',
    category: 'ram',
    impact: 'medium',
    risk: 'low',
    platform: ['windows'],
    enabled: false,
    applied: false,
    requiresReboot: false,
    backupRequired: false
  },
  {
    id: 'large-pages',
    name: 'Enable Large Pages',
    description: 'Enables large memory pages for better performance',
    category: 'ram',
    impact: 'low',
    risk: 'medium',
    platform: ['windows'],
    enabled: false,
    applied: false,
    requiresReboot: true,
    backupRequired: true
  },

  // Storage Tweaks
  {
    id: 'disable-indexing',
    name: 'Disable Search Indexing',
    description: 'Disables Windows search indexing on game drives',
    category: 'storage',
    impact: 'medium',
    risk: 'low',
    platform: ['windows'],
    enabled: false,
    applied: false,
    requiresReboot: false,
    backupRequired: false
  },
  {
    id: 'optimize-drives',
    name: 'Optimize Drives',
    description: 'Runs SSD/HDD optimization and TRIM',
    category: 'storage',
    impact: 'low',
    risk: 'low',
    platform: ['windows'],
    enabled: false,
    applied: false,
    requiresReboot: false,
    backupRequired: false
  },

  // Power Tweaks
  {
    id: 'high-performance-power',
    name: 'High Performance Power Plan',
    description: 'Switches to high performance power plan',
    category: 'power',
    impact: 'high',
    risk: 'low',
    platform: ['windows'],
    enabled: false,
    applied: false,
    requiresReboot: false,
    backupRequired: false
  },
  {
    id: 'usb-selective-suspend',
    name: 'Disable USB Selective Suspend',
    description: 'Prevents USB devices from entering sleep mode',
    category: 'power',
    impact: 'low',
    risk: 'low',
    platform: ['windows'],
    enabled: false,
    applied: false,
    requiresReboot: false,
    backupRequired: false
  },

  // Network Tweaks
  {
    id: 'tcp-optimization',
    name: 'TCP Optimizations',
    description: 'Optimizes TCP parameters for gaming and low latency',
    category: 'network',
    impact: 'medium',
    risk: 'low',
    platform: ['windows'],
    enabled: false,
    applied: false,
    requiresReboot: true,
    backupRequired: true
  },
  {
    id: 'dns-optimization',
    name: 'Fast DNS Servers',
    description: 'Switches to faster DNS servers for lower latency',
    category: 'network',
    impact: 'low',
    risk: 'low',
    platform: ['windows', 'linux'],
    enabled: false,
    applied: false,
    requiresReboot: false,
    backupRequired: false
  },

  // Miscellaneous Tweaks
  {
    id: 'disable-visual-effects',
    name: 'Disable Visual Effects',
    description: 'Turns off Windows visual effects for better performance',
    category: 'misc',
    impact: 'medium',
    risk: 'low',
    platform: ['windows'],
    enabled: false,
    applied: false,
    requiresReboot: false,
    backupRequired: false
  },
  {
    id: 'disable-services',
    name: 'Disable Background Services',
    description: 'Disables non-essential background services',
    category: 'misc',
    impact: 'medium',
    risk: 'medium',
    platform: ['windows'],
    enabled: false,
    applied: false,
    requiresReboot: true,
    backupRequired: true
  }
];

export const OPTIMIZATION_PROFILES: OptimizationProfile[] = [
  {
    id: 'competitive-gaming',
    name: 'Competitive Gaming',
    description: 'Maximum performance for competitive gaming',
    category: 'fps-boost',
    tweaks: [
      'disable-fullscreen-optimizations',
      'game-mode-enable',
      'disable-game-bar',
      'mouse-polling-rate',
      'disable-mouse-acceleration',
      'cpu-priority-boost',
      'gpu-performance-mode',
      'high-performance-power',
      'tcp-optimization'
    ],
    targetHardware: ['mid-range', 'high-end'],
    performanceBoost: 35,
    recommended: true
  },
  {
    id: 'streaming-optimized',
    name: 'Streaming Optimized',
    description: 'Balanced performance for streaming while gaming',
    category: 'misc',
    tweaks: [
      'game-mode-enable',
      'cpu-affinity-optimization',
      'memory-cleanup',
      'disable-indexing',
      'tcp-optimization'
    ],
    targetHardware: ['mid-range', 'high-end'],
    performanceBoost: 20,
    recommended: false
  },
  {
    id: 'battery-saver',
    name: 'Battery Saver',
    description: 'Optimizes for battery life on laptops',
    category: 'power',
    tweaks: [
      'disable-visual-effects',
      'disable-services',
      'optimize-drives'
    ],
    targetHardware: ['budget', 'mid-range'],
    performanceBoost: -10, // Negative because it reduces performance for battery
    recommended: false
  }
];
