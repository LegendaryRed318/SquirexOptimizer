import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCountdown } from '../hooks/useCountdown';

interface CountdownProps {
  duration?: number;
  onComplete?: () => void;
  onTick?: (remaining: number) => void;
  className?: string;
  showNumbers?: boolean;
  size?: 'small' | 'medium' | 'large';
}

const Countdown: React.FC<CountdownProps> = ({
  duration = 3,
  onComplete,
  onTick,
  className = '',
  showNumbers = true,
  size = 'medium'
}) => {
  const { remaining, isActive, isComplete, start } = useCountdown({
    duration,
    onComplete,
    onTick,
    autoStart: false
  });

  const sizeStyles = {
    small: {
      container: 'w-16 h-16',
      text: 'text-2xl',
      circle: 'w-16 h-16'
    },
    medium: {
      container: 'w-24 h-24',
      text: 'text-4xl',
      circle: 'w-24 h-24'
    },
    large: {
      container: 'w-32 h-32',
      text: 'text-6xl',
      circle: 'w-32 h-32'
    }
  };

  React.useEffect(() => {
    // Auto-start when component mounts
    start();
  }, [start]);

  if (isComplete) {
    return null; // Hide when complete
  }

  return (
    <AnimatePresence>
      {isActive && (
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0, opacity: 0 }}
          className={`fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm ${className}`}
        >
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            className={`${sizeStyles[size].container} relative flex items-center justify-center`}
          >
            {/* Animated circle background */}
            <motion.div
              className={`${sizeStyles[size].circle} absolute rounded-full border-4 border-white/20`}
              animate={{
                scale: [1, 1.2, 1],
                opacity: [0.2, 0.5, 0.2]
              }}
              transition={{
                duration: 1,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            />

            {/* Countdown number */}
            {showNumbers && (
              <motion.span
                key={remaining}
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.5, opacity: 0 }}
                className={`${sizeStyles[size].text} font-bold text-white text-center`}
                style={{
                  textShadow: '0 0 20px rgba(255, 255, 255, 0.5)'
                }}
              >
                {remaining}
              </motion.span>
            )}

            {/* Pulsing dot for visual feedback */}
            <motion.div
              className="absolute -top-2 -right-2 w-4 h-4 bg-white rounded-full"
              animate={{
                scale: [0, 1.5, 0],
                opacity: [0, 1, 0]
              }}
              transition={{
                duration: 1,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default Countdown;
