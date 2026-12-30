import React, { useState, useEffect } from 'react';
import { Settings, Shield, Trash2, Check, Sparkles, RefreshCw } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useToast } from '../../context/ToastContext';
import { AI_TARGETS } from '../../services/AIProviderService';
import { PromptStorageService } from '../../services/PromptStorageService';
import { ConfirmationModal } from '../common/ConfirmationModal';

export const SettingsPage: React.FC = () => {
  const { theme, setTheme } = useTheme();
  const { success, error } = useToast();

  const [activeTab, setActiveTab] = useState<'preferences' | 'data'>('preferences');

  // Preferences Form
  const [defaultTarget, setDefaultTarget] = useState('auto');
  const [defaultDetail, setDefaultDetail] = useState('Comprehensive');
  const [defaultTone, setDefaultTone] = useState('Professional');
  const [defaultStyle, setDefaultStyle] = useState('Structured');
  const [defaultPromptMode, setDefaultPromptMode] = useState('advanced');
  const [thinkingMode, setThinkingMode] = useState(true);

  // Clear Data Modals
  const [isClearHistoryOpen, setIsClearHistoryOpen] = useState(false);
  const [isClearPromptsOpen, setIsClearPromptsOpen] = useState(false);
  const [isClearProjectsOpen, setIsClearProjectsOpen] = useState(false);
  const [isClearAllOpen, setIsClearAllOpen] = useState(false);

  useEffect(() => {
    // Load local preferences if they exist
    const prefs = localStorage.getItem('promptiva_local_prefs');
    if (prefs) {
      try {
        const parsed = JSON.parse(prefs);
        setDefaultTarget(parsed.defaultAiTarget || 'auto');
        setDefaultDetail(parsed.defaultDetailLevel || 'Comprehensive');
        setDefaultTone(parsed.defaultTone || 'Professional');
        setDefaultStyle(parsed.defaultStyle || 'Structured');
        setDefaultPromptMode(parsed.defaultPromptMode || 'advanced');
        if (parsed.enableThinkingMode !== undefined) setThinkingMode(parsed.enableThinkingMode);
      } catch (e) {
        // ignore
      }
    }
  }, []);

  const handleSavePreferences = (e: React.FormEvent) => {
    e.preventDefault();
    const prefs = {
      defaultAiTarget: defaultTarget,
      defaultDetailLevel: defaultDetail,
      defaultTone: defaultTone,
      defaultStyle: defaultStyle,
      defaultPromptMode: defaultPromptMode,
      enableThinkingMode: thinkingMode,
    };
    localStorage.setItem('promptiva_local_prefs', JSON.stringify(prefs));
    success('Preferences Saved', 'Your generation preferences have been saved locally.');
  };

  const handleClearHistory = () => {
    PromptStorageService.clearHistory();
    success('History Cleared', 'Your prompt history has been deleted.');
  };

  const handleClearPrompts = () => {
    PromptStorageService.clearPrompts();
    success('Prompts Cleared', 'All saved prompts have been deleted.');
  };

  const handleClearProjects = () => {
    PromptStorageService.clearProjects();
    success('Projects Cleared', 'All projects have been deleted.');
  };

  const handleClearAll = () => {
    PromptStorageService.clearHistory();
    PromptStorageService.clearPrompts();
    PromptStorageService.clearProjects();
    localStorage.removeItem('promptiva_local_prefs');
    success('All Data Cleared', 'Your local workspace has been completely reset.');
  };

  return (
    <div id="settings-page" className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 dark:text-neutral-100 font-display tracking-tight">
          Settings
        </h1>
        <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
          Manage your local workspace and preferences
        </p>
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        {/* Settings Navigation */}
        <div className="w-full md:w-64 shrink-0 space-y-1">
          <button
            type="button"
            onClick={() => setActiveTab('preferences')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
              activeTab === 'preferences'
                ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300 font-semibold'
                : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800'
            }`}
          >
            <Settings className="w-4 h-4" />
            Generation Defaults
          </button>
          
          <button
            type="button"
            onClick={() => setActiveTab('data')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
              activeTab === 'data'
                ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300 font-semibold'
                : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800'
            }`}
          >
            <Shield className="w-4 h-4" />
            Local Data & Privacy
          </button>
        </div>

        {/* Tab Content */}
        <div className="flex-1 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl overflow-hidden shadow-xs">
          
          {/* Preferences Tab */}
          {activeTab === 'preferences' && (
            <form onSubmit={handleSavePreferences} className="p-5 sm:p-6 space-y-6">
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-neutral-900 dark:text-neutral-100 uppercase tracking-wider">
                  Appearance
                </h3>
                
                <div className="grid grid-cols-3 gap-3">
                  {(['light', 'dark', 'system'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTheme(t)}
                      className={`py-2 px-3 rounded-xl border text-sm font-medium capitalize cursor-pointer transition-colors ${
                        theme === t
                          ? 'border-blue-600 bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300'
                          : 'border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-400 hover:border-neutral-300 dark:hover:border-neutral-600'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div className="h-px bg-neutral-100 dark:bg-neutral-800" />

              <div className="space-y-4">
                <h3 className="text-sm font-bold text-neutral-900 dark:text-neutral-100 uppercase tracking-wider flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-blue-500" />
                  Default Prompt Settings
                </h3>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                      Default AI Target
                    </label>
                    <select
                      value={defaultTarget}
                      onChange={(e) => setDefaultTarget(e.target.value)}
                      className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-700 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                    >
                      {AI_TARGETS.map(t => (
                        <option key={t.id} value={t.id}>{t.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                      Prompt Detail Level
                    </label>
                    <select
                      value={defaultDetail}
                      onChange={(e) => setDefaultDetail(e.target.value)}
                      className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-700 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                    >
                      {['Concise', 'Standard', 'Comprehensive', 'Production-Grade'].map(d => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                      Default Tone
                    </label>
                    <select
                      value={defaultTone}
                      onChange={(e) => setDefaultTone(e.target.value)}
                      className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-700 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                    >
                      {['Professional', 'Creative', 'Technical', 'Persuasive', 'Academic', 'Casual'].map(t => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                      Prompt Structure Style
                    </label>
                    <select
                      value={defaultStyle}
                      onChange={(e) => setDefaultStyle(e.target.value)}
                      className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-700 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                    >
                      {['Structured', 'Step-by-Step', 'Minimalist', 'Master Prompt', 'Modular Architecture'].map(s => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="pt-2">
                  <label className="flex items-center gap-3 p-3 rounded-xl border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-800/50 cursor-pointer transition-colors">
                    <input
                      type="checkbox"
                      checked={thinkingMode}
                      onChange={(e) => setThinkingMode(e.target.checked)}
                      className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-neutral-300 dark:border-neutral-600 bg-transparent"
                    />
                    <div className="flex flex-col">
                      <span className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                        Enable High-Thinking Mode
                      </span>
                      <span className="text-xs text-neutral-500 dark:text-neutral-400">
                        Uses advanced multi-step reasoning for higher quality prompts.
                      </span>
                    </div>
                  </label>
                </div>
              </div>

              <div className="pt-4 flex justify-end">
                <button
                  type="submit"
                  className="flex items-center gap-2 px-4 py-2 bg-neutral-900 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-100 text-white dark:text-neutral-900 text-sm font-semibold rounded-xl transition-colors cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  Save Preferences
                </button>
              </div>
            </form>
          )}

          {/* Data Tab */}
          {activeTab === 'data' && (
            <div className="p-5 sm:p-6 space-y-6">
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-neutral-900 dark:text-neutral-100 uppercase tracking-wider flex items-center gap-2">
                  <Trash2 className="w-4 h-4 text-rose-500" />
                  Clear Local Data
                </h3>
                <p className="text-sm text-neutral-500 dark:text-neutral-400">
                  Because Promptiva is a free, account-less platform, all your data is stored securely in your browser's local storage.
                </p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 flex flex-col justify-between h-32">
                  <div>
                    <h4 className="font-semibold text-sm">Clear History</h4>
                    <p className="text-xs text-neutral-500 mt-1">Remove all previously generated prompts from your history.</p>
                  </div>
                  <button onClick={() => setIsClearHistoryOpen(true)} className="text-xs font-semibold text-rose-600 text-left mt-2 hover:underline cursor-pointer">Clear History...</button>
                </div>
                
                <div className="p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 flex flex-col justify-between h-32">
                  <div>
                    <h4 className="font-semibold text-sm">Clear Saved Prompts</h4>
                    <p className="text-xs text-neutral-500 mt-1">Remove all manually saved and favorited prompts.</p>
                  </div>
                  <button onClick={() => setIsClearPromptsOpen(true)} className="text-xs font-semibold text-rose-600 text-left mt-2 hover:underline cursor-pointer">Clear Prompts...</button>
                </div>
                
                <div className="p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 flex flex-col justify-between h-32">
                  <div>
                    <h4 className="font-semibold text-sm">Clear Projects</h4>
                    <p className="text-xs text-neutral-500 mt-1">Remove all projects and unassign any associated prompts.</p>
                  </div>
                  <button onClick={() => setIsClearProjectsOpen(true)} className="text-xs font-semibold text-rose-600 text-left mt-2 hover:underline cursor-pointer">Clear Projects...</button>
                </div>
                
                <div className="p-4 rounded-xl border border-rose-200 dark:border-rose-900/50 bg-rose-50/50 dark:bg-rose-950/20 flex flex-col justify-between h-32">
                  <div>
                    <h4 className="font-semibold text-sm text-rose-900 dark:text-rose-100">Clear All Local Data</h4>
                    <p className="text-xs text-rose-700/70 dark:text-rose-400/70 mt-1">Reset your entire workspace to a fresh state.</p>
                  </div>
                  <button onClick={() => setIsClearAllOpen(true)} className="text-xs font-semibold text-rose-600 text-left mt-2 hover:underline cursor-pointer flex items-center gap-1">
                    <Trash2 className="w-3 h-3" /> Factory Reset...
                  </button>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>

      <ConfirmationModal
        isOpen={isClearHistoryOpen}
        title="Clear Prompt History?"
        message="Are you sure you want to delete your generation history? This action cannot be undone."
        confirmText="Clear History"
        isDestructive={true}
        onConfirm={() => {
          handleClearHistory();
          setIsClearHistoryOpen(false);
        }}
        onCancel={() => setIsClearHistoryOpen(false)}
      />

      <ConfirmationModal
        isOpen={isClearPromptsOpen}
        title="Clear Saved Prompts?"
        message="Are you sure you want to delete all saved and favorited prompts? This action cannot be undone."
        confirmText="Clear Prompts"
        isDestructive={true}
        onConfirm={() => {
          handleClearPrompts();
          setIsClearPromptsOpen(false);
        }}
        onCancel={() => setIsClearPromptsOpen(false)}
      />

      <ConfirmationModal
        isOpen={isClearProjectsOpen}
        title="Clear Projects?"
        message="Are you sure you want to delete all projects? Your prompts will remain but will be unassigned."
        confirmText="Clear Projects"
        isDestructive={true}
        onConfirm={() => {
          handleClearProjects();
          setIsClearProjectsOpen(false);
        }}
        onCancel={() => setIsClearProjectsOpen(false)}
      />

      <ConfirmationModal
        isOpen={isClearAllOpen}
        title="Factory Reset Workspace?"
        message="Are you sure you want to delete ALL data? This will permanently remove your history, saved prompts, projects, and reset your preferences. This action cannot be undone."
        confirmText="Yes, Delete Everything"
        isDestructive={true}
        onConfirm={() => {
          handleClearAll();
          setIsClearAllOpen(false);
        }}
        onCancel={() => setIsClearAllOpen(false)}
      />

    </div>
  );
};
