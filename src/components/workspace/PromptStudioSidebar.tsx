import React, { useState, useEffect } from 'react';
import { RefreshCw, Wand2, History, Check, AlertTriangle, Play, ChevronRight, SplitSquareHorizontal, Info } from 'lucide-react';
import { Prompt, PromptVersion } from '../../types';
import { PromptCompareModal } from './PromptCompareModal';
import { PromptLinterService, LinterResult } from '../../services/phase3/PromptLinterService';

interface PromptStudioSidebarProps {
  prompt: Prompt;
  currentVersion: PromptVersion | null;
  versions: PromptVersion[];
  onOptimize: (action: string) => Promise<void>;
  onRestoreVersion: (versionId: string) => void;
  isOptimizing: boolean;
}

export const PromptStudioSidebar: React.FC<PromptStudioSidebarProps> = ({
  prompt,
  currentVersion,
  versions,
  onOptimize,
  onRestoreVersion,
  isOptimizing
}) => {
  const [activeTab, setActiveTab] = useState<'optimize' | 'snippets' | 'versions'>('optimize');
  const [compareVersion, setCompareVersion] = useState<PromptVersion | null>(null);
  const [linterResult, setLinterResult] = useState<LinterResult | null>(null);

  useEffect(() => {
    if (prompt) {
      setLinterResult(PromptLinterService.lint(prompt));
    }
  }, [prompt, prompt.content]);

  const optimizeActions = [
    { id: 'Improve', label: 'Improve Overall Quality' },
    { id: 'Make More Detailed', label: 'Make More Detailed' },
    { id: 'Make Concise', label: 'Make Concise' },
    { id: 'Make Professional', label: 'Make Professional' },
    { id: 'Make Technical', label: 'Make Technical' },
    { id: 'Make Creative', label: 'Make Creative' },
  ];

  const commonSnippets = [
    { name: 'JSON Format', text: 'Output the final response strictly in JSON format.' },
    { name: 'No Yapping', text: 'Do not provide introductory filler. Output only the requested data.' },
    { name: 'Step-by-Step', text: 'Think step-by-step in a <scratchpad> before answering.' },
    { name: 'Expert Persona', text: 'Act as a world-class expert with decades of experience.' }
  ];

  const handleInjectSnippet = (text: string) => {
    onOptimize(`Inject this snippet seamlessly into the prompt: "${text}"`);
  };

  return (
    <div className="flex flex-col h-full space-y-4">
      {compareVersion && (
        <PromptCompareModal
          currentContent={prompt.content}
          compareVersion={compareVersion}
          onClose={() => setCompareVersion(null)}
          onRestore={() => onRestoreVersion(compareVersion.id)}
        />
      )}
      {/* Studio Header & Tabs */}
      <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-2 shadow-xs">
        <div className="flex bg-neutral-100 dark:bg-neutral-800 rounded-xl p-1 gap-1">
          <button
            className={`flex-1 py-1.5 text-[11px] font-bold rounded-lg transition-colors ${activeTab === 'optimize' ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white shadow-sm' : 'text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300'}`}
            onClick={() => setActiveTab('optimize')}
          >
            Optimize
          </button>
          <button
            className={`flex-1 py-1.5 text-[11px] font-bold rounded-lg transition-colors ${activeTab === 'snippets' ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white shadow-sm' : 'text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300'}`}
            onClick={() => setActiveTab('snippets')}
          >
            Snippets
          </button>
          <button
            className={`flex-1 py-1.5 text-[11px] font-bold rounded-lg transition-colors ${activeTab === 'versions' ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white shadow-sm' : 'text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300'}`}
            onClick={() => setActiveTab('versions')}
          >
            Versions
          </button>
        </div>
      </div>

      {activeTab === 'optimize' && (
        <div className="flex-1 space-y-4 overflow-y-auto">
          {/* Quality Analysis */}
          <div className="bg-white dark:bg-neutral-900 p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-xs">
            <h3 className="text-sm font-bold mb-3 flex items-center justify-between">
              <span>Prompt Health</span>
              {linterResult && (
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                  linterResult.score >= 90 ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' :
                  linterResult.score >= 70 ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' :
                  'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                }`}>
                  {linterResult.score}/100
                </span>
              )}
            </h3>
            
            <div className="flex items-center gap-4 mb-4">
              <div className="flex-1 space-y-1">
                {prompt.subScores && Object.entries(prompt.subScores).slice(0, 3).map(([key, val]) => (
                  <div key={key} className="flex justify-between text-[11px]">
                    <span className="text-neutral-500 capitalize">{key.replace('_', ' ')}</span>
                    <span className="font-semibold text-neutral-700 dark:text-neutral-300">{val}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* API Warnings */}
            {prompt.warnings && prompt.warnings.length > 0 && (
              <div className="p-3 bg-amber-50 dark:bg-amber-950/30 rounded-xl border border-amber-200 dark:border-amber-900/50 space-y-1 mb-3">
                <p className="text-[11px] font-bold text-amber-800 dark:text-amber-500 flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" /> AI Optimization Notes
                </p>
                <ul className="text-[10px] text-amber-700 dark:text-amber-400 list-disc ml-4 space-y-0.5">
                  {prompt.warnings.map((w, i) => <li key={i}>{w}</li>)}
                </ul>
              </div>
            )}

            {/* Client-side Linter Issues */}
            {linterResult && linterResult.issues.length > 0 && (
              <div className="space-y-2 mt-4 pt-4 border-t border-neutral-100 dark:border-neutral-800">
                <p className="text-xs font-bold text-neutral-700 dark:text-neutral-300">Linter Diagnostics</p>
                {linterResult.issues.map(issue => (
                  <div key={issue.id} className={`p-2.5 rounded-lg border text-[11px] ${
                    issue.type === 'error' ? 'bg-red-50 border-red-100 text-red-800 dark:bg-red-950/20 dark:border-red-900/30 dark:text-red-400' :
                    issue.type === 'warning' ? 'bg-amber-50 border-amber-100 text-amber-800 dark:bg-amber-950/20 dark:border-amber-900/30 dark:text-amber-400' :
                    'bg-blue-50 border-blue-100 text-blue-800 dark:bg-blue-950/20 dark:border-blue-900/30 dark:text-blue-400'
                  }`}>
                    <div className="flex gap-1.5 font-bold mb-1">
                      {issue.type === 'error' ? <AlertTriangle className="w-3.5 h-3.5 shrink-0" /> : 
                       issue.type === 'warning' ? <AlertTriangle className="w-3.5 h-3.5 shrink-0" /> : 
                       <Info className="w-3.5 h-3.5 shrink-0" />}
                      <span>{issue.message}</span>
                    </div>
                    {issue.suggestion && (
                      <div className="pl-5 opacity-90 text-[10px]">
                        Suggestion: {issue.suggestion}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <div className="bg-white dark:bg-neutral-900 p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-xs">
            <h3 className="text-sm font-bold mb-3 flex items-center gap-1.5">
              <Wand2 className="w-4 h-4 text-blue-500" />
              1-Click Optimizations
            </h3>
            <div className="grid grid-cols-1 gap-2">
              {optimizeActions.map(action => (
                <button
                  key={action.id}
                  onClick={() => onOptimize(action.id)}
                  disabled={isOptimizing}
                  className="px-3 py-2 text-left text-xs font-semibold bg-neutral-50 dark:bg-neutral-800 hover:bg-neutral-100 dark:hover:bg-neutral-700 rounded-xl transition-colors disabled:opacity-50 flex items-center justify-between"
                >
                  {action.label}
                  <ChevronRight className="w-3 h-3 text-neutral-400" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'snippets' && (
        <div className="flex-1 bg-white dark:bg-neutral-900 p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-xs overflow-y-auto">
          <h3 className="text-sm font-bold mb-3 flex items-center gap-1.5">
            <SplitSquareHorizontal className="w-4 h-4 text-purple-500" />
            Component Library
          </h3>
          <p className="text-xs text-neutral-500 mb-4">
            Inject reusable prompt blocks directly into your active prompt.
          </p>
          <div className="grid grid-cols-1 gap-3">
            {commonSnippets.map((snippet, idx) => (
              <div key={idx} className="p-3 bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-200 dark:border-neutral-800 rounded-xl">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-xs font-bold text-neutral-800 dark:text-neutral-200">{snippet.name}</h4>
                  <button
                    onClick={() => handleInjectSnippet(snippet.text)}
                    disabled={isOptimizing}
                    className="px-2.5 py-1 text-[10px] font-bold bg-blue-100 text-blue-700 hover:bg-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:hover:bg-blue-800/50 rounded-lg transition-colors disabled:opacity-50"
                  >
                    Inject
                  </button>
                </div>
                <p className="text-[10px] font-mono text-neutral-500 line-clamp-2">
                  {snippet.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'versions' && (
        <div className="flex-1 bg-white dark:bg-neutral-900 p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-xs overflow-y-auto">
          <h3 className="text-sm font-bold mb-3 flex items-center gap-1.5">
            <History className="w-4 h-4 text-indigo-500" />
            Version History
          </h3>
          <div className="space-y-3 relative before:absolute before:inset-0 before:ml-3 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-neutral-200 dark:before:via-neutral-700 before:to-transparent">
            {versions.slice().reverse().map(version => {
              const isActive = currentVersion?.id === version.id || (!currentVersion && version.versionNumber === versions.length);
              
              return (
                <div key={version.id} className="relative flex items-center justify-between group">
                  <div className="flex items-center gap-3">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 z-10 border-2 ${isActive ? 'bg-blue-600 border-white dark:border-neutral-900 text-white shadow-sm' : 'bg-neutral-100 dark:bg-neutral-800 border-white dark:border-neutral-900 text-neutral-500'}`}>
                      <span className="text-[9px] font-bold">v{version.versionNumber}</span>
                    </div>
                    <div>
                      <p className={`text-xs font-bold ${isActive ? 'text-neutral-900 dark:text-white' : 'text-neutral-600 dark:text-neutral-400'}`}>
                        {version.changeSummary || 'Initial Version'}
                      </p>
                      <p className="text-[10px] text-neutral-500">
                        {new Date(version.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • Score: {version.qualityScore || '-'}
                      </p>
                    </div>
                  </div>
                  {!isActive && (
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => setCompareVersion(version)}
                        className="px-2.5 py-1 text-[10px] font-bold bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-600 dark:text-neutral-300 rounded-lg transition-all"
                      >
                        Compare
                      </button>
                      <button
                        onClick={() => onRestoreVersion(version.id)}
                        className="px-2.5 py-1 text-[10px] font-bold bg-neutral-100 dark:bg-neutral-800 hover:bg-blue-50 dark:hover:bg-blue-900/30 hover:text-blue-600 dark:hover:text-blue-400 rounded-lg transition-all"
                      >
                        Restore
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
