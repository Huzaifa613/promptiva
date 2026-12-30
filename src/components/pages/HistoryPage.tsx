import React, { useState } from 'react';
import { History, Trash2, Copy, Check, ArrowRight, Clock, Sparkles } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { PromptStorageService } from '../../services/PromptStorageService';
import { PromptHistoryItem } from '../../types';
import { EmptyState } from '../common/EmptyState';
import { ConfirmationModal } from '../common/ConfirmationModal';

interface HistoryPageProps {
  onLoadIntoWorkspace: (requirement: string, category: string, target: string) => void;
}

export const HistoryPage: React.FC<HistoryPageProps> = ({ onLoadIntoWorkspace }) => {
  const { success, info } = useToast();
  const [historyItems, setHistoryItems] = useState<PromptHistoryItem[]>(() =>
    PromptStorageService.getHistory()
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isClearModalOpen, setIsClearModalOpen] = useState(false);

  const handleCopy = (item: PromptHistoryItem, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(item.generatedContent);
    setCopiedId(item.id);
    success('History prompt copied!');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDeleteItem = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    PromptStorageService.deleteHistoryItem(id);
    setHistoryItems(PromptStorageService.getHistory());
    info('Item removed from history');
  };

  const handleClearHistory = () => {
    PromptStorageService.clearHistory();
    setHistoryItems([]);
    setIsClearModalOpen(false);
    success('History cleared');
  };

  return (
    <div id="history-page" className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-neutral-900 dark:text-neutral-100 font-display">
            Generation History
          </h1>
          <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 mt-0.5">
            Audit log of all prompts synthesized by the Promptiva deep reasoning engine.
          </p>
        </div>

        {historyItems.length > 0 && (
          <button
            type="button"
            id="clear-history-btn"
            onClick={() => setIsClearModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 border border-rose-200 dark:border-rose-900 transition-colors cursor-pointer self-start sm:self-auto"
          >
            <Trash2 className="w-4 h-4" />
            <span>Clear History</span>
          </button>
        )}
      </div>

      {historyItems.length === 0 ? (
        <EmptyState
          icon={History}
          title="No generation history"
          description="Your generation history is currently empty. Generated prompts will automatically record here."
          actionLabel="Generate a Prompt"
          onAction={() => onLoadIntoWorkspace('', 'Website & Apps', 'Auto Detect')}
        />
      ) : (
        <div className="space-y-3">
          {historyItems.map((item) => (
            <div
              key={item.id}
              className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 group hover:border-neutral-300 dark:hover:border-neutral-700 transition-all"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap mb-1.5">
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300">
                    {item.category}
                  </span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300">
                    {item.aiTarget}
                  </span>
                  <span className="text-[11px] text-neutral-400 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {new Date(item.createdAt).toLocaleString()}
                  </span>
                </div>

                <h3 className="text-sm sm:text-base font-bold text-neutral-900 dark:text-neutral-100 mb-1">
                  {item.title}
                </h3>
                <p className="text-xs text-neutral-600 dark:text-neutral-400 line-clamp-1 italic">
                  &ldquo;{item.requirement}&rdquo;
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                <button
                  type="button"
                  onClick={() => onLoadIntoWorkspace(item.requirement, item.category, item.aiTarget)}
                  className="px-3 py-1.5 rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-100 dark:bg-blue-950/60 dark:text-blue-300 text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <span>Re-open</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  onClick={(e) => handleCopy(item, e)}
                  className="p-2 rounded-xl hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-500 hover:text-neutral-900 dark:hover:text-white transition-colors cursor-pointer"
                  title="Copy Prompt"
                >
                  {copiedId === item.id ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                </button>

                <button
                  type="button"
                  onClick={(e) => handleDeleteItem(item.id, e)}
                  className="p-2 rounded-xl hover:bg-rose-50 dark:hover:bg-rose-950/50 text-neutral-400 hover:text-rose-500 transition-colors cursor-pointer"
                  title="Delete from history"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Clear Confirmation Modal */}
      <ConfirmationModal
        isOpen={isClearModalOpen}
        title="Clear Generation History?"
        message="Are you sure you want to clear your generation logs? This will erase the history timeline from this device."
        confirmLabel="Clear All History"
        onConfirm={handleClearHistory}
        onClose={() => setIsClearModalOpen(false)}
      />
    </div>
  );
};
