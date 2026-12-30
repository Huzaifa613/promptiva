import React from 'react';
import { X, ArrowRight, Check } from 'lucide-react';
import { PromptVersion } from '../../types';
import { motion, AnimatePresence } from 'motion/react';

interface PromptCompareModalProps {
  currentContent: string;
  compareVersion: PromptVersion;
  onClose: () => void;
  onRestore: () => void;
}

export const PromptCompareModal: React.FC<PromptCompareModalProps> = ({
  currentContent,
  compareVersion,
  onClose,
  onRestore
}) => {
  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-neutral-900/60 backdrop-blur-sm"
          onClick={onClose}
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="relative w-full max-w-6xl bg-white dark:bg-neutral-900 rounded-2xl shadow-2xl border border-neutral-200 dark:border-neutral-800 overflow-hidden flex flex-col max-h-[90vh]"
        >
          {/* Header */}
          <div className="px-6 py-4 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between bg-neutral-50 dark:bg-neutral-800/50">
            <div>
              <h2 className="text-lg font-bold text-neutral-900 dark:text-neutral-100">
                Compare Versions
              </h2>
              <p className="text-sm text-neutral-500">
                Comparing current state with Version {compareVersion.versionNumber} ({compareVersion.changeSummary})
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-xl hover:bg-neutral-200 dark:hover:bg-neutral-800 transition-colors"
            >
              <X className="w-5 h-5 text-neutral-500" />
            </button>
          </div>

          {/* Diff Grid */}
          <div className="flex-1 overflow-hidden grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-neutral-200 dark:divide-neutral-800">
            {/* Version to Restore */}
            <div className="flex flex-col h-full bg-red-50/30 dark:bg-red-950/10">
              <div className="px-4 py-2 bg-neutral-100 dark:bg-neutral-800/80 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
                <span className="text-xs font-bold text-neutral-600 dark:text-neutral-300">
                  Version {compareVersion.versionNumber}
                </span>
                <span className="text-[10px] font-mono text-neutral-400">
                  {new Date(compareVersion.createdAt).toLocaleString()}
                </span>
              </div>
              <div className="flex-1 p-4 overflow-y-auto">
                <pre className="text-sm font-mono text-neutral-700 dark:text-neutral-300 whitespace-pre-wrap font-sans">
                  {compareVersion.content}
                </pre>
              </div>
            </div>

            {/* Current */}
            <div className="flex flex-col h-full bg-emerald-50/30 dark:bg-emerald-950/10">
              <div className="px-4 py-2 bg-neutral-100 dark:bg-neutral-800/80 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
                <span className="text-xs font-bold text-neutral-600 dark:text-neutral-300">
                  Current Workspace
                </span>
                <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 font-bold bg-emerald-100 dark:bg-emerald-900/50 px-2 py-0.5 rounded">
                  Active
                </span>
              </div>
              <div className="flex-1 p-4 overflow-y-auto">
                <pre className="text-sm font-mono text-neutral-700 dark:text-neutral-300 whitespace-pre-wrap font-sans">
                  {currentContent}
                </pre>
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="px-6 py-4 border-t border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-800/50 flex items-center justify-end gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm font-semibold text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                onRestore();
                onClose();
              }}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold shadow-md shadow-blue-500/25 flex items-center gap-2 transition-all"
            >
              <Check className="w-4 h-4" />
              Restore Version {compareVersion.versionNumber}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
