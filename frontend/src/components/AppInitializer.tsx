import React, { useState, useEffect } from 'react';
import { invoke } from '../core/tauri/tauri-wrapper';
import ErrorBoundary from './ErrorBoundary';

interface AppInitializerProps {
  children: React.ReactNode;
}

type AppState = 'loading' | 'main';

interface SystemMetrics {
  cpu_usage: number;
  memory_usage: number;
  total_memory: number;
  disk_usage: Array<{
    name: string;
    total_space: number;
    available_space: number;
    used_space: number;
  }>;
  network_received: number;
  network_transmitted: number;
}

const AppInitializer: React.FC<AppInitializerProps> = ({ children }) => {
  const [appState, setAppState] = useState<AppState>('loading');
  const [systemMetrics, setSystemMetrics] = useState<SystemMetrics | null>(null);

  useEffect(() => {
    console.log('🔥 System Monitor Initializing...');

    // Check if we're in browser mode (no Tauri)
    const isTauri = typeof (window as any).__TAURI__ !== 'undefined';
    console.log('🌐 Tauri detected:', isTauri);

    if (!isTauri) {
      console.log('🌐 Browser mode - going straight to main app');
      // In browser mode, go straight to main
      setTimeout(() => {
        console.log('✅ Setting state to main (browser mode)');
        setAppState('main');
      }, 1000);
      return;
    }

    // In Tauri mode, load system metrics and go to main
    console.log('🖥️ Tauri mode - loading system metrics');
    setTimeout(() => {
      loadSystemMetrics();
    }, 1000);

    // Fallback timeout - always go to main app after 5 seconds
    setTimeout(() => {
      console.log('⏰ Fallback timeout reached - going to main app');
      setAppState('main');
    }, 5000);
  }, []);

  // Debug state changes
  useEffect(() => {
    console.log('📊 AppInitializer state changed to:', appState);

    // Make setAppState available globally for debugging
    if (typeof window !== 'undefined') {
      (window as any).setAppState = setAppState;
      (window as any).appState = appState;
    }
  }, [appState]);

  const loadSystemMetrics = async () => {
    const isTauri = typeof (window as any).__TAURI__ !== 'undefined';

    if (!isTauri) {
      console.log('🌐 Skipping Tauri system check - running in browser');
      setAppState('main');
      return;
    }

    try {
      console.log('📊 Loading system metrics...');
      const metrics = await invoke<SystemMetrics>('get_system_metrics');
      console.log('✅ System metrics loaded:', metrics);
      setSystemMetrics(metrics);
      setAppState('main');
    } catch (error) {
      console.error('❌ Failed to load system metrics:', error);
      // Continue to main app even if metrics fail
      setAppState('main');
    }
  };

  if (appState === 'loading') {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold text-white">Loading System Monitor</h2>
          <p className="text-gray-400">Initializing system monitoring...</p>
          <div className="mt-4 p-4 bg-gray-800 rounded-lg border border-gray-600">
            <p className="text-sm text-gray-300">Debug Info:</p>
            <p className="text-xs text-gray-400">Tauri: {typeof (window as any).__TAURI__ !== 'undefined' ? 'Yes' : 'No'}</p>
            <p className="text-xs text-gray-400">State: {appState}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-gray-950 text-gray-100">
        {/* Debug info in top-left corner */}
        <div className="fixed top-4 left-4 z-50 p-2 bg-gray-800 rounded-lg border border-gray-600 text-xs text-gray-300 font-mono">
          State: {appState} | System Monitor | Tauri: {typeof (window as any).__TAURI__ !== 'undefined' ? 'Yes' : 'No'}
        </div>

        {/* Main App */}
        {children}
      </div>
    </ErrorBoundary>
  );
};

export default AppInitializer;
