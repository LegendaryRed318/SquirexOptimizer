import { useState, useEffect, useCallback } from 'react';
import { safeListen, invoke } from '../core/tauri/tauri-wrapper';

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

export const useFPSOverlay = () => {
  const [settings, setSettings] = useState<FPSOverlaySettings>({
    enabled: false,
    position: 'top-right' as const,
    customPosition: { x: 100, y: 100 },
    size: 'medium',
    opacity: 0.9,
    showFPS: true,
    showCPU: true,
    showGPU: true,
    showRAM: true,
    showLatency: true,
    theme: 'dark',
    alwaysOnTop: true,
    clickThrough: false,
    hotkey: 'F12'
  });

  const [metrics, setMetrics] = useState<SystemMetrics>({
    fps: 60,
    cpu: 25,
    gpu: 45,
    ram: 65,
    latency: 24
  });

  const [isOverlayVisible, setIsOverlayVisible] = useState(false);

  // Load settings from storage
  useEffect(() => {
    loadSettings();
    startMetricsCollection();
  }, []);

  // Toggle overlay visibility based on settings
  useEffect(() => {
    setIsOverlayVisible(settings.enabled);
  }, [settings.enabled]);

  const loadSettings = async () => {
    try {
      const saved = await invoke<FPSOverlaySettings>('get_overlay_settings');
      if (saved) setSettings(saved);
    } catch (error) {
      console.log('Using default overlay settings');
    }
  };

  const saveSettings = async (newSettings: FPSOverlaySettings) => {
    try {
      await invoke('save_overlay_settings', { settings: newSettings });
      setSettings(newSettings);
    } catch (error) {
      console.error('Failed to save overlay settings:', error);
    }
  };

  const startMetricsCollection = async () => {
    try {
      // Start FPS monitoring
      await invoke('start_fps_monitoring');
    } catch (error) {
      console.error('Failed to start FPS monitoring:', error);
      // Simulate metrics for development
      simulateMetrics();
    }
  };

  // Simulate metrics for development (remove in production)
  const simulateMetrics = () => {
    const interval = setInterval(() => {
      setMetrics(prev => ({
        fps: Math.max(30, Math.min(240, prev.fps + (Math.random() - 0.5) * 20)),
        cpu: Math.max(5, Math.min(95, prev.cpu + (Math.random() - 0.5) * 10)),
        gpu: Math.max(10, Math.min(90, prev.gpu + (Math.random() - 0.5) * 15)),
        ram: Math.max(20, Math.min(85, prev.ram + (Math.random() - 0.5) * 5)),
        latency: Math.max(10, Math.min(80, prev.latency + (Math.random() - 0.5) * 8))
      }));
    }, 1000);

    return () => clearInterval(interval);
  };

  // Listen for metrics updates from backend
  useEffect(() => {
    let unlisten: (() => void) | undefined;
    let simulationCleanup: (() => void) | undefined;

    const setupListener = async () => {
      try {
        unlisten = await safeListen<SystemMetrics>('metrics_update', (payload) => {
          setMetrics(payload);
        });
      } catch (error) {
        console.error('Failed to listen for metrics, using simulation:', error);
        simulationCleanup = simulateMetrics();
      }
    };

    setupListener();

    return () => {
      if (unlisten) {
        unlisten();
      }
      if (simulationCleanup) {
        simulationCleanup();
      }
    };
  }, []);

  const toggleOverlay = useCallback(() => {
    const newSettings = { ...settings, enabled: !settings.enabled };
    saveSettings(newSettings);
  }, [settings]);

  const updateSetting = useCallback((key: keyof FPSOverlaySettings, value: any) => {
    const newSettings = { ...settings, [key]: value };
    saveSettings(newSettings);
  }, [settings]);

  const updatePosition = useCallback((x: number, y: number) => {
    const newSettings = { 
      ...settings, 
      position: 'custom' as const,
      customPosition: { x, y }
    };
    saveSettings(newSettings);
  }, [settings]);

  return {
    settings,
    metrics,
    isOverlayVisible,
    toggleOverlay,
    updateSetting,
    updatePosition,
    saveSettings
  };
};
