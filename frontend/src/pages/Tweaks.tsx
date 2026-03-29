import React from 'react';
import { motion } from 'framer-motion';
import TweaksManager from '../components/TweaksManager';

const Tweaks: React.FC = () => {
  return (
    <div className="space-y-6 p-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-green-400 bg-clip-text text-transparent">
            System Tweaks
          </h1>
          <p className="text-gray-400">Optimize every aspect of your system for maximum performance</p>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gray-800 rounded-2xl p-8 border border-gray-700"
      >
        <TweaksManager />
      </motion.div>
    </div>
  );
};

export default Tweaks;
