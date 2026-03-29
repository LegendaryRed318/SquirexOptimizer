export interface FPSOverlaySettings {
  enabled: boolean;
  position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'custom';
  customPosition: { x: number; y: number };
  size: 'small' | 'medium' | 'large';
  opacity: number;
  showFPS: boolean;
  showCPU: boolean;
  showGPU: boolean;
  showRAM: boolean;
  showLatency: boolean;
  theme: 'dark' | 'light' | 'transparent' | 'gaming';
  alwaysOnTop: boolean;
  clickThrough: boolean;
  hotkey: string;
}

export interface SystemMetrics {
  fps: number;
  cpu: number;
  gpu: number;
  ram: number;
  latency: number;
}

export interface OverlayTheme {
  background: string;
  text: string;
  accent: string;
  border: string;
}
