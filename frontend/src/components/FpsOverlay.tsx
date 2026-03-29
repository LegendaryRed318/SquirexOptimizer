import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Monitor, Cpu, HardDrive, Wifi, Zap, EyeOff, Eye, X, Move } from 'lucide-react';
import Countdown from './Countdown';
import { useFPSOverlay } from '../hooks/useFPSOverlay';

const FPSOverlay: React.FC = () => {
  const { settings, metrics, isOverlayVisible, updatePosition } = useFPSOverlay();
  const overlayRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);
  const dragStart = useRef({ x: 0, y: 0 });
  const [showStartupCountdown, setShowStartupCountdown] = useState(true);

  // Get position styles based on settings
  const getPositionStyles = () => {
    if (settings.position === 'custom') {
      return {
        position: 'fixed' as const,
        left: settings.customPosition.x,
        top: settings.customPosition.y,
        transform: 'none'
      };
    }

    const positions = {
      'top-left': { left: 20, top: 20 },
      'top-right': { right: 20, top: 20 },
      'bottom-left': { left: 20, bottom: 20 },
      'bottom-right': { right: 20, bottom: 20 }
    };

    return {
      position: 'fixed' as const,
      ...positions[settings.position]
    };
  };

  // Get size styles
  const getSizeStyles = () => {
    const sizes = {
      small: { padding: '8px 12px', fontSize: '12px', iconSize: 14 },
      medium: { padding: '12px 16px', fontSize: '14px', iconSize: 16 },
      large: { padding: '16px 20px', fontSize: '16px', iconSize: 18 }
    };
    return sizes[settings.size];
  };

  // Get theme styles
  const getThemeStyles = () => {
    const themes = {
      dark: {
        background: 'rgba(0, 0, 0, 0.8)',
        text: 'rgba(255, 255, 255, 0.9)',
        accent: 'rgba(59, 130, 246, 0.9)',
        border: 'rgba(255, 255, 255, 0.1)'
      },
      light: {
        background: 'rgba(255, 255, 255, 0.9)',
        text: 'rgba(0, 0, 0, 0.9)',
        accent: 'rgba(59, 130, 246, 0.9)',
        border: 'rgba(0, 0, 0, 0.1)'
      },
      transparent: {
        background: 'rgba(0, 0, 0, 0.3)',
        text: 'rgba(255, 255, 255, 0.9)',
        accent: 'rgba(59, 130, 246, 0.9)',
        border: 'rgba(255, 255, 255, 0.1)'
      },
      gaming: {
        background: 'rgba(17, 24, 39, 0.9)',
        text: 'rgba(255, 255, 255, 0.9)',
        accent: 'rgba(34, 197, 94, 0.9)',
        border: 'rgba(34, 197, 94, 0.3)'
      }
    };
    return themes[settings.theme];
  };

  // Handle drag start
  const handleDragStart = (e: React.MouseEvent) => {
    if (settings.position !== 'custom') return;

    isDragging.current = true;
    dragStart.current = {
      x: e.clientX - settings.customPosition.x,
      y: e.clientY - settings.customPosition.y
    };

    e.preventDefault();
  };

  // Handle drag move
  const handleDragMove = (e: MouseEvent) => {
    if (!isDragging.current) return;

    const newX = e.clientX - dragStart.current.x;
    const newY = e.clientY - dragStart.current.y;

    // Constrain to viewport
    const constrainedX = Math.max(0, Math.min(window.innerWidth - 200, newX));
    const constrainedY = Math.max(0, Math.min(window.innerHeight - 150, newY));

    updatePosition(constrainedX, constrainedY);
  };

  // Handle drag end
  const handleDragEnd = () => {
    isDragging.current = false;
  };

  // Add global event listeners for dragging
  useEffect(() => {
    if (isDragging.current) {
      document.addEventListener('mousemove', handleDragMove);
      document.addEventListener('mouseup', handleDragEnd);
    }

    return () => {
      document.removeEventListener('mousemove', handleDragMove);
      document.removeEventListener('mouseup', handleDragEnd);
    };
  }, [isDragging.current]);

  const sizeStyles = getSizeStyles();
  const themeStyles = getThemeStyles();
  const positionStyles = getPositionStyles();

  const getMetricColor = (value: number, type: 'fps' | 'usage' | 'latency' = 'usage') => {
    if (type === 'fps') {
      if (value >= 120) return '#10b981'; // green
      if (value >= 60) return '#f59e0b'; // yellow
      return '#ef4444'; // red
    }

    if (type === 'latency') {
      if (value < 30) return '#10b981'; // green
      if (value < 80) return '#f59e0b'; // yellow
      return '#ef4444'; // red
    }

    // usage
    if (value < 50) return '#10b981'; // green
    if (value < 80) return '#f59e0b'; // yellow
    return '#ef4444'; // red
  };

  if (!isOverlayVisible) return null;

  return (
    <AnimatePresence>
      <motion.div
        ref={overlayRef}
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: settings.opacity, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        style={{
          ...positionStyles,
          background: themeStyles.background,
          border: `1px solid ${themeStyles.border}`,
          borderRadius: '12px',
          backdropFilter: 'blur(10px)',
          WebkitBackdropFilter: 'blur(10px)',
          zIndex: 9999,
          cursor: settings.position === 'custom' ? 'move' : 'default',
          pointerEvents: settings.clickThrough ? 'none' : 'auto',
          userSelect: 'none'
        }}
        className="font-mono shadow-2xl"
        onMouseDown={handleDragStart}
      >
        <div
          style={{
            padding: sizeStyles.padding,
            fontSize: sizeStyles.fontSize,
            color: themeStyles.text
          }}
        >
          {/* Header with drag handle */}
          {settings.position === 'custom' && (
            <div className="flex items-center justify-between mb-2 pb-2 border-b"
              style={{ borderColor: themeStyles.border }}>
              <div className="flex items-center space-x-1 opacity-60">
                <Move size={sizeStyles.iconSize} />
                <span>Drag to move</span>
              </div>
            </div>
          )}

          {/* Metrics Grid */}
          <div className="space-y-2">
            {settings.showFPS && (
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Monitor size={sizeStyles.iconSize} style={{ color: themeStyles.accent }} />
                  <span>FPS</span>
                </div>
                <span style={{ color: getMetricColor(metrics.fps, 'fps') }}>
                  {metrics.fps}
                </span>
              </div>
            )}

            {settings.showCPU && (
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Cpu size={sizeStyles.iconSize} style={{ color: themeStyles.accent }} />
                  <span>CPU</span>
                </div>
                <span style={{ color: getMetricColor(metrics.cpu) }}>
                  {metrics.cpu}%
                </span>
              </div>
            )}

            {settings.showGPU && (
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Monitor size={sizeStyles.iconSize} style={{ color: themeStyles.accent }} />
                  <span>GPU</span>
                </div>
                <span style={{ color: getMetricColor(metrics.gpu) }}>
                  {metrics.gpu}%
                </span>
              </div>
            )}

            {settings.showRAM && (
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <HardDrive size={sizeStyles.iconSize} style={{ color: themeStyles.accent }} />
                  <span>RAM</span>
                </div>
                <span style={{ color: getMetricColor(metrics.ram) }}>
                  {metrics.ram}%
                </span>
              </div>
            )}

            {settings.showLatency && (
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Wifi size={sizeStyles.iconSize} style={{ color: themeStyles.accent }} />
                  <span>Ping</span>
                </div>
                <span style={{ color: getMetricColor(metrics.latency, 'latency') }}>
                  {metrics.latency}ms
                </span>
              </div>
            )}
          </div>
        </div>
      </motion.div>

      {/* Startup Countdown */}
      {showStartupCountdown && (
        <Countdown
          duration={3}
          onComplete={() => setShowStartupCountdown(false)}
          size="medium"
        />
      )}
    </AnimatePresence>
  );
};

export default FPSOverlay;
