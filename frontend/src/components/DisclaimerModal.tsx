import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, AlertTriangle, Download, CheckCircle, FileText } from 'lucide-react';

interface DisclaimerModalProps {
  isOpen: boolean;
  onAccept: () => void;
  onDecline: () => void;
}

const DisclaimerModal: React.FC<DisclaimerModalProps> = ({ isOpen, onAccept, onDecline }) => {
  const [hasRead, setHasRead] = useState(false);
  const [createBackup, setCreateBackup] = useState(true);

  const handleBackup = async () => {
    // Backup functionality would be implemented here
    console.log('Creating system backup...');
    return true;
  };

  const handleAccept = async () => {
    if (createBackup) {
      await handleBackup();
    }
    onAccept();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="bg-gray-900 rounded-3xl border border-gray-700 max-w-4xl w-full max-h-[90vh] overflow-hidden shadow-2xl"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-red-500/20 to-orange-500/20 border-b border-red-500/30 p-6">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-red-500/20 rounded-2xl">
                  <Shield className="w-8 h-8 text-red-400" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white">Important Safety Disclaimer</h2>
                  <p className="text-red-200">Please read this carefully before proceeding</p>
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="p-8 overflow-y-auto max-h-[60vh]">
              <div className="space-y-6">
                {/* Warning Section */}
                <div className="flex items-start space-x-4 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl">
                  <AlertTriangle className="w-6 h-6 text-red-400 mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="font-semibold text-red-300 mb-2">Critical Notice</h3>
                    <p className="text-red-200 text-sm">
                      System optimization involves modifying critical system settings that can affect stability, 
                      performance, and data integrity. Proceed with caution and ensure you understand the risks.
                    </p>
                  </div>
                </div>

                {/* Terms List */}
                <div className="space-y-4">
                  <h4 className="text-lg font-semibold text-white">Terms & Conditions</h4>
                  
                  <div className="space-y-3">
                    <div className="flex items-start space-x-3">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                      <div>
                        <p className="text-white font-medium">No Liability</p>
                        <p className="text-gray-400 text-sm">
                          By accepting this agreement, you acknowledge that the developers, contributors, 
                          and distributors of SQUIRE X OPTIMIZER OS are not liable for any damages, data loss, 
                          system instability, or hardware failure resulting from the use of this software.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start space-x-3">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                      <div>
                        <p className="text-white font-medium">User Responsibility</p>
                        <p className="text-gray-400 text-sm">
                          You are solely responsible for understanding the changes being made to your system 
                          and the potential consequences. Always verify that optimizations are appropriate 
                          for your specific hardware and software configuration.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start space-x-3">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                      <div>
                        <p className="text-white font-medium">Backup Recommendation</p>
                        <p className="text-gray-400 text-sm">
                          We strongly recommend creating a system restore point or full backup before applying 
                          any optimizations. This software includes backup tools, but ultimate responsibility 
                          for data protection lies with you.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start space-x-3">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                      <div>
                        <p className="text-white font-medium">Technical Knowledge</p>
                        <p className="text-gray-400 text-sm">
                          Some optimizations require technical understanding of computer systems. If you are 
                          unsure about any setting, consult with a qualified technician or avoid making changes.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start space-x-3">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                      <div>
                        <p className="text-white font-medium">Warranty Void</p>
                        <p className="text-gray-400 text-sm">
                          Certain optimizations may void hardware warranties or violate software license agreements. 
                          Check with your manufacturer and software providers before proceeding.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Backup Option */}
                <div className="bg-blue-500/10 border border-blue-500/20 rounded-2xl p-4">
                  <label className="flex items-start space-x-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={createBackup}
                      onChange={(e) => setCreateBackup(e.target.checked)}
                      className="w-5 h-5 rounded border-gray-600 bg-gray-700 text-blue-500 focus:ring-blue-500 focus:ring-offset-gray-800 mt-1"
                    />
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <Download className="w-4 h-4 text-blue-400" />
                        <span className="text-white font-semibold">Create System Backup</span>
                      </div>
                      <p className="text-blue-200 text-sm">
                        Highly recommended: Automatically create a system restore point before any optimizations.
                        This allows you to revert changes if anything goes wrong.
                      </p>
                    </div>
                  </label>
                </div>

                {/* Agreement Checkbox */}
                <div className="border-t border-gray-700 pt-6">
                  <label className="flex items-start space-x-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={hasRead}
                      onChange={(e) => setHasRead(e.target.checked)}
                      className="w-5 h-5 rounded border-gray-600 bg-gray-700 text-green-500 focus:ring-green-500 focus:ring-offset-gray-800 mt-1"
                    />
                    <div>
                      <p className="text-white font-semibold">
                        I have read, understood, and accept the terms and conditions
                      </p>
                      <p className="text-gray-400 text-sm">
                        I acknowledge that I am solely responsible for any changes made to my system 
                        and that the software developers bear no liability for any consequences.
                      </p>
                    </div>
                  </label>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="border-t border-gray-700 p-6 bg-gray-800/50">
              <div className="flex items-center justify-between">
                <button
                  onClick={onDecline}
                  className="px-8 py-3 border border-gray-600 text-gray-300 rounded-xl hover:bg-gray-700 transition-colors font-semibold"
                >
                  Decline & Exit
                </button>
                
                <div className="flex items-center space-x-4">
                  <span className="text-gray-400 text-sm">
                    Version 1.0.0
                  </span>
                  <button
                    onClick={handleAccept}
                    disabled={!hasRead}
                    className="flex items-center space-x-2 px-8 py-3 bg-gradient-to-r from-green-500 to-blue-500 disabled:from-gray-600 disabled:to-gray-600 text-white rounded-xl font-semibold transition-all hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <CheckCircle className="w-5 h-5" />
                    <span>Accept & Continue</span>
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default DisclaimerModal;
