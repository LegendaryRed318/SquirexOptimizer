import { BIOSSetting, SafetyLevel, HardwareTier, BIOSProfile } from '../types/bios';

export const ADVANCED_BIOS_TWEAKS: BIOSSetting[] = [
  // Memory Optimization - Enhanced
  {
    id: 'xmp-expo',
    name: 'XMP/EXPO Memory Profile',
    description: 'Enable memory overclocking profile for rated speeds',
    category: 'memory',
    impact: 'critical',
    risk: 'low',
    platform: 'both',
    recommendedValue: 'Enabled',
    options: ['Disabled', 'Enabled', 'Profile 1', 'Profile 2'],
    requiresReboot: true,
    performanceBoost: 25,
    safetyLevel: SafetyLevel.HIGH,
    hardwareTiers: [HardwareTier.MEDIUM, HardwareTier.HIGH, HardwareTier.EXTREME],
    thermalImpact: 'low',
    powerImpact: 'low'
  },
  // CPU Optimization - Enhanced
  {
    id: 'core-performance-boost',
    name: 'Core Performance Boost',
    description: 'AMD CPU turbo boost technology',
    category: 'cpu',
    impact: 'critical',
    risk: 'low',
    platform: 'amd',
    recommendedValue: 'Enabled',
    options: ['Disabled', 'Enabled', 'Auto'],
    requiresReboot: true,
    performanceBoost: 20,
    safetyLevel: SafetyLevel.HIGH,
    hardwareTiers: [HardwareTier.MEDIUM, HardwareTier.HIGH, HardwareTier.EXTREME],
    thermalImpact: 'medium',
    powerImpact: 'medium'
  },
  // GPU Optimization - Enhanced
  {
    id: 're-size-bar',
    name: 'Re-Size BAR Support',
    description: 'Enable full GPU memory access for modern graphics cards',
    category: 'gpu',
    impact: 'high',
    risk: 'low',
    platform: 'both',
    recommendedValue: 'Enabled',
    options: ['Disabled', 'Enabled', 'Auto'],
    requiresReboot: true,
    performanceBoost: 12,
    safetyLevel: SafetyLevel.HIGH,
    hardwareTiers: [HardwareTier.MEDIUM, HardwareTier.HIGH, HardwareTier.EXTREME],
    dependencies: ['above-4g-decoding'],
    thermalImpact: 'none',
    powerImpact: 'none'
  }
];

export const BIOS_PROFILES: Record<string, BIOSProfile> = {
  gaming: {
    name: "Gaming Profile",
    description: "Maximum gaming performance with balanced safety",
    target: "gaming",
    safetyLevel: SafetyLevel.MODERATE,
    hardwareTier: HardwareTier.HIGH,
    settings: {
      'xmp-expo': 'Enabled',
      'core-performance-boost': 'Enabled',
      're-size-bar': 'Enabled',
      'c-states': 'Disabled',
      'fast-boot': 'Enabled',
      'pcie-aspm': 'Disabled'
    }
  },
  competitive: {
    name: "Competitive Gaming",
    description: "Ultra-low latency for competitive gaming",
    target: "gaming",
    safetyLevel: SafetyLevel.LOW,
    hardwareTier: HardwareTier.EXTREME,
    settings: {
      'xmp-expo': 'Enabled',
      'core-performance-boost': 'Enabled',
      're-size-bar': 'Enabled',
      'c-states': 'Disabled',
      'speedstep-coolnquiet': 'Disabled',
      'pcie-aspm': 'Disabled',
      'load-line-calibration': 'Level 4'
    }
  },
  balanced: {
    name: "Balanced Profile",
    description: "Good performance with power efficiency",
    target: "balanced",
    safetyLevel: SafetyLevel.HIGH,
    hardwareTier: HardwareTier.MEDIUM,
    settings: {
      'xmp-expo': 'Enabled',
      'core-performance-boost': 'Enabled',
      're-size-bar': 'Enabled',
      'c-states': 'Enabled',
      'speedstep-coolnquiet': 'Enabled'
    }
  }
};