import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { invoke } from '../core/tauri/tauri-wrapper';
import { Download, Upload, History, Shield, CheckCircle, Clock, AlertTriangle } from 'lucide-react';

interface BackupPoint {
  id: string;
  name: string;
  date: string;
  size: string;
  type: 'full' | 'incremental';
  status: 'completed' | 'failed' | 'in-progress';
}

const BackupManager: React.FC = () => {
  const [backups, setBackups] = useState<BackupPoint[]>([]);
  const [isCreatingBackup, setIsCreatingBackup] = useState(false);
  const [selectedBackup, setSelectedBackup] = useState<string | null>(null);

  const createBackup = async (type: 'full' | 'incremental' = 'full') => {
    setIsCreatingBackup(true);
    try {
      const result = await invoke<{ success: boolean; backupId: string }>('create_system_backup', { type });
      
      if (result.success) {
        const newBackup: BackupPoint = {
          id: result.backupId,
          name: `${type === 'full' ? 'Full' : 'Incremental'} Backup ${new Date().toLocaleDateString()}`,
          date: new Date().toISOString(),
          size: type === 'full' ? '2.1 GB' : '450 MB',
          type,
          status: 'completed'
        };
        
        setBackups(prev => [newBackup, ...prev]);
      }
    } catch (error) {
      console.error('Backup creation failed:', error);
    } finally {
      setIsCreatingBackup(false);
    }
  };

  const restoreBackup = async (backupId: string) => {
    try {
      const result = await invoke<{ success: boolean }>('restore_system_backup', { backupId });
      if (result.success) {
        console.log('Backup restored successfully');
      }
    } catch (error) {
      console.error('Backup restoration failed:', error);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="w-4 h-4 text-green-400" />;
      case 'in-progress': return <Clock className="w-4 h-4 text-blue-400" />;
      case 'failed': return <AlertTriangle className="w-4 h-4 text-red-400" />;
      default: return <Clock className="w-4 h-4 text-gray-400" />;
    }
  };

  const getTypeColor = (type: string) => {
    return type === 'full' 
      ? 'bg-blue-500/20 text-blue-400' 
      : 'bg-purple-500/20 text-purple-400';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-green-400 bg-clip-text text-transparent">
            Backup & Recovery
          </h1>
          <p className="text-gray-400">Protect your system with automated backups</p>
        </div>
        
        <div className="flex space-x-3">
          <button
            onClick={() => createBackup('incremental')}
            disabled={isCreatingBackup}
            className="flex items-center space-x-2 bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 border border-blue-500/30 py-2 px-4 rounded-xl transition-colors disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            <span>Quick Backup</span>
          </button>
          
          <button
            onClick={() => createBackup('full')}
            disabled={isCreatingBackup}
            className="flex items-center space-x-2 bg-gradient-to-r from-green-500 to-blue-500 disabled:from-gray-600 disabled:to-gray-600 text-white py-2 px-6 rounded-xl font-semibold transition-all hover:opacity-90 disabled:opacity-50"
          >
            <Shield className="w-4 h-4" />
            <span>{isCreatingBackup ? 'Creating...' : 'Full Backup'}</span>
          </button>
        </div>
      </div>

      {/* Backup Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gray-800 rounded-2xl p-6 border border-gray-700"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Total Backups</p>
              <p className="text-2xl font-bold text-white">{backups.length}</p>
            </div>
            <div className="p-3 bg-blue-500/20 rounded-xl">
              <History className="w-6 h-6 text-blue-400" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gray-800 rounded-2xl p-6 border border-gray-700"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Last Backup</p>
              <p className="text-2xl font-bold text-white">
                {backups[0] ? new Date(backups[0].date).toLocaleDateString() : 'Never'}
              </p>
            </div>
            <div className="p-3 bg-green-500/20 rounded-xl">
              <CheckCircle className="w-6 h-6 text-green-400" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-gray-800 rounded-2xl p-6 border border-gray-700"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Total Size</p>
              <p className="text-2xl font-bold text-white">
                {backups.reduce((total, backup) => {
                  const size = parseFloat(backup.size);
                  return total + (isNaN(size) ? 0 : size);
                }, 0).toFixed(1)} GB
              </p>
            </div>
            <div className="p-3 bg-purple-500/20 rounded-xl">
              <Download className="w-6 h-6 text-purple-400" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-gray-800 rounded-2xl p-6 border border-gray-700"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">System Health</p>
              <p className="text-2xl font-bold text-green-400">Protected</p>
            </div>
            <div className="p-3 bg-green-500/20 rounded-xl">
              <Shield className="w-6 h-6 text-green-400" />
            </div>
          </div>
        </motion.div>
      </div>

      {/* Backup List */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gray-800 rounded-2xl p-6 border border-gray-700"
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-semibold text-white">Backup History</h3>
          <button
            onClick={() => createBackup('incremental')}
            className="text-blue-400 hover:text-blue-300 text-sm font-semibold"
          >
            + New Incremental Backup
          </button>
        </div>

        {backups.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <Download className="w-16 h-16 mx-auto mb-4 opacity-50" />
            <p className="text-lg mb-2">No backups yet</p>
            <p className="text-sm">Create your first backup to protect your system</p>
          </div>
        ) : (
          <div className="space-y-3">
            {backups.map((backup) => (
              <div
                key={backup.id}
                className="flex items-center justify-between p-4 bg-gray-700/50 rounded-xl border border-gray-600 hover:border-gray-500 transition-colors"
              >
                <div className="flex items-center space-x-4">
                  <div className="p-2 bg-gray-600 rounded-lg">
                    {backup.type === 'full' ? (
                      <Shield className="w-5 h-5 text-blue-400" />
                    ) : (
                      <Download className="w-5 h-5 text-purple-400" />
                    )}
                  </div>
                  
                  <div>
                    <div className="flex items-center space-x-3 mb-1">
                      <h4 className="font-semibold text-white">{backup.name}</h4>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getTypeColor(backup.type)}`}>
                        {backup.type.toUpperCase()}
                      </span>
                      <span className="flex items-center space-x-1 text-xs text-gray-400">
                        {getStatusIcon(backup.status)}
                        <span>{backup.status}</span>
                      </span>
                    </div>
                    <div className="flex items-center space-x-4 text-sm text-gray-400">
                      <span>{new Date(backup.date).toLocaleString()}</span>
                      <span>•</span>
                      <span>{backup.size}</span>
                    </div>
                  </div>
                </div>
                
                <button
                  onClick={() => restoreBackup(backup.id)}
                  disabled={backup.status !== 'completed'}
                  className="flex items-center space-x-2 bg-green-500/20 hover:bg-green-500/30 disabled:bg-gray-600 text-green-400 disabled:text-gray-400 py-2 px-4 rounded-xl transition-colors disabled:cursor-not-allowed"
                >
                  <Upload className="w-4 h-4" />
                  <span>Restore</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </motion.div>

      {/* Safety Notice */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-blue-500/20 border border-blue-500/50 rounded-2xl p-6"
      >
        <div className="flex items-center space-x-3">
          <Shield className="w-6 h-6 text-blue-400" />
          <div>
            <h4 className="font-semibold text-blue-300">Backup Safety</h4>
            <p className="text-blue-200 text-sm">
              Regular backups protect your system from unexpected issues. We recommend creating a backup 
              before applying any major optimizations. Backups are stored locally and can be restored 
              at any time.
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default BackupManager;
