export type BIOSValue = string | number | boolean;

export type PriorityLevel = 'critical' | 'high' | 'medium' | 'low';

export type BIOSCategory =
  | 'memory'
  | 'cpu'
  | 'power'
  | 'peripherals'
  | 'boot'
  | 'gpu'
  | 'advanced'
  | 'security';

export enum HardwareTier {
  LOW = 'budget',
  MEDIUM = 'mainstream',
  HIGH = 'performance',
  EXTREME = 'enthusiast'
}

export enum SafetyLevel {
  LOW = 'advanced',
  MODERATE = 'moderate',
  HIGH = 'safe',
  MAXIMUM = 'expert'
}

export type PlatformType = 'intel' | 'amd' | 'both';

export interface BIOSSetting {
  id: string;
  name: string;
  description: string;
  category: BIOSCategory;
  impact: PriorityLevel;
  risk: 'high' | 'medium' | 'low';
  platform: PlatformType;
  recommendedValue: BIOSValue;
  currentValue?: BIOSValue;
  options?: BIOSValue[];
  requiresReboot: boolean;
  warning?: string;
  performanceBoost?: number;
  safetyLevel: SafetyLevel;
  hardwareTiers: HardwareTier[];
  dependencies?: string[];
  conflicts?: string[];
  validationRules?: {
    min?: number;
    max?: number;
    pattern?: string;
  };
  thermalImpact?: 'none' | 'low' | 'medium' | 'high';
  powerImpact?: 'none' | 'low' | 'medium' | 'high';
}

export interface BIOSRecommendation {
  id: string;
  settingId: string;
  reason: string;
  confidence: number;
  expectedFPSBoost: number;
  priority: PriorityLevel;
  hardwareCompatibility: string[];
  safetyLevel: SafetyLevel;
}

export interface SystemHealthCheck {
  temperature: number;
  voltageStability: number;
  powerDelivery: number;
  overallHealth: number;
  warnings: string[];
}

export interface BIOSProfile {
  id?: string;  // Made optional to maintain compatibility
  name: string;
  description: string;
  target: string;
  settings: Record<string, BIOSValue>;
  safetyLevel: SafetyLevel;
  hardwareTier: HardwareTier;
}

export interface SystemHardware {
  cpu: {
    vendor: string;
    model: string;
    cores: number;
  };
  memory: {
    type: string;
    speed: number;
    capacity: number;
  };
  gpu: {
    vendor: string;
    model: string;
    vram: number;
  };
  motherboard: {
    manufacturer: string;
    model: string;
    chipset: string;
  };
}