export interface SystemTweak {
  id: string;
  name: string;
  description: string;
  category: TweakCategory;
  impact: 'high' | 'medium' | 'low';
  risk: 'low' | 'medium' | 'high';
  platform: ('windows' | 'linux' | 'macos')[];
  enabled: boolean;
  applied: boolean;
  requiresReboot: boolean;
  backupRequired: boolean;
  parameters?: Record<string, any>;
}

export type TweakCategory = 
  | 'fps-boost'
  | 'mouse'
  | 'keyboard' 
  | 'bios'
  | 'monitoring'
  | 'cpu'
  | 'gpu'
  | 'ram'
  | 'storage'
  | 'power'
  | 'misc'
  | 'network';

export interface OptimizationProfile {
  id: string;
  name: string;
  description: string;
  category: TweakCategory;
  tweaks: string[]; // Tweak IDs
  targetHardware: string[];
  performanceBoost: number;
  recommended: boolean;
}

export interface AISuggestion {
  id: string;
  tweakId: string;
  reason: string;
  confidence: number;
  expectedImpact: number;
  priority: 'low' | 'medium' | 'high' | 'critical';
}
