import React, { useState, useMemo } from 'react';
import {
  Sparkles,
  PlusCircle,
  FileText,
  Star,
  FolderKanban,
  Zap,
  ArrowRight,
  Copy,
  Check,
  Clock,
  Layout,
  Image,
  Code,
  Briefcase,
  ExternalLink,
} from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { PromptStorageService } from '../../services/PromptStorageService';
import { TemplateService } from '../../services/TemplateService';
import { Prompt, PromptTemplate } from '../../types';
import { AdsterraBanner, AdsterraResponsiveLeaderboard } from '../ads/AdsterraBanner';
import { AdsterraSmartlink } from '../ads/AdsterraSmartlink';

interface DashboardOverviewProps {
  onNavigate: (view: string, data?: any) => void;
  onSelectPrompt: (prompt: Prompt) => void;
  onSelectTemplate: (template: PromptTemplate) => void;
}

export const DashboardOverview: React.FC<DashboardOverviewProps> = ({
  onNavigate,
  onSelectPrompt,
  onSelectTemplate,
}) => {
  
  const { success } = useToast();
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const prompts = useMemo(() => PromptStorageService.getPrompts(), []);
  const favorites = useMemo(() => PromptStorageService.getPrompts().filter(p => p.isFavorite), []);
  const history = useMemo(() => PromptStorageService.getHistory(), []);
  const projects = useMemo(() => PromptStorageService.getProjects(), []);
  const starterTemplates = useMemo(() => TemplateService.getAll().slice(0, 4), []);

  const handleCopyPrompt = (prompt: Prompt, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(prompt.content);
    setCopiedId(prompt.id);
    success('Prompt copied!', 'Ready to paste into your target AI.');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleToggleFav = (prompt: Prompt, e: React.MouseEvent) => {
    e.stopPropagation();
    PromptStorageService.toggleFavorite(prompt.id);
    success(
      prompt.isFavorite ? 'Removed from favorites' : 'Added to favorites',
      prompt.title
    );
  };

  return (
    <div id="dashboard-overview" className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 text-white p-6 sm:p-8 shadow-xl shadow-blue-500/15">
        <div className="relative z-10 max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/15 backdrop-blur-xs border border-white/20">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Promptiva Deep Reasoning Active</span>
          </div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight font-display">
            Welcome, Creator
          </h1>
          <p className="text-sm sm:text-base text-blue-100 font-normal leading-relaxed">
            Ready to engineer your next AI prompt? Describe your requirement in natural language and let Promptiva craft the perfect multi-model blueprint.
          </p>
          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              type="button"
              id="dash-create-prompt-btn"
              onClick={() => onNavigate('workspace')}
              className="px-5 py-2.5 rounded-xl bg-white text-neutral-900 hover:bg-blue-50 font-bold text-xs sm:text-sm shadow-md transition-all cursor-pointer flex items-center gap-2"
            >
              <PlusCircle className="w-4 h-4 text-blue-600" />
              <span>Create New Prompt</span>
            </button>
            <button
              type="button"
              id="dash-browse-templates-btn"
              onClick={() => onNavigate('templates')}
              className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 backdrop-blur-xs text-white font-semibold text-xs sm:text-sm border border-white/20 transition-all cursor-pointer"
            >
              Explore Templates
            </button>
          </div>
        </div>

        {/* Ambient background decoration */}
        <div className="absolute right-0 bottom-0 top-0 w-1/3 opacity-10 pointer-events-none hidden md:flex items-center justify-center">
          <Sparkles className="w-64 h-64 -rotate-12" />
        </div>
      </div>

      {/* Responsive Leaderboard: 728x90 desktop, 320x50 mobile */}
      <AdsterraResponsiveLeaderboard />

      {/* Statistics Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <div className="p-5 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-xs">
          <div className="flex items-center justify-between text-neutral-500 dark:text-neutral-400 mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider">Generations</span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <Zap className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-neutral-900 dark:text-neutral-100 font-display">
            {history.length}
          </div>
          <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-1">
            Total AI prompts generated
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-xs">
          <div className="flex items-center justify-between text-neutral-500 dark:text-neutral-400 mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider">Saved Prompts</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <FileText className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-neutral-900 dark:text-neutral-100 font-display">
            {prompts.length}
          </div>
          <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-1">
            Active in prompt library
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-xs">
          <div className="flex items-center justify-between text-neutral-500 dark:text-neutral-400 mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider">Favorites</span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-950/50 text-amber-500 flex items-center justify-center">
              <Star className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-neutral-900 dark:text-neutral-100 font-display">
            {favorites.length}
          </div>
          <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-1">
            Starred for instant access
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-xs">
          <div className="flex items-center justify-between text-neutral-500 dark:text-neutral-400 mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider">Projects</span>
            <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <FolderKanban className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-neutral-900 dark:text-neutral-100 font-display">
            {projects.length}
          </div>
          <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-1">
            Categorized campaign folders
          </p>
        </div>
      </div>

      {/* Quick Template Starters */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-neutral-900 dark:text-neutral-100 tracking-tight">
              Quick Starters & Templates
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Pre-structured architectural prompts for common high-impact use cases
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('templates')}
            className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 cursor-pointer"
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {starterTemplates.map((tpl) => (
            <div
              key={tpl.id}
              onClick={() => onSelectTemplate(tpl)}
              className="p-4 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 hover:border-blue-400/60 dark:hover:border-blue-700 transition-all cursor-pointer group flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between text-xs text-neutral-400 mb-2">
                  <span className="px-2 py-0.5 rounded bg-neutral-100 dark:bg-neutral-800 text-[10px] font-semibold text-neutral-600 dark:text-neutral-300 capitalize">
                    {tpl.category}
                  </span>
                  <span className="text-[10px] text-blue-600 dark:text-blue-400 font-medium">
                    ★ {tpl.popularity}% match
                  </span>
                </div>
                <h3 className="text-sm font-bold text-neutral-900 dark:text-neutral-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-1">
                  {tpl.title}
                </h3>
                <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1 line-clamp-2 leading-relaxed">
                  {tpl.description}
                </p>
              </div>

              <div className="pt-3 mt-3 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between text-xs font-medium text-blue-600 dark:text-blue-400">
                <span>Load in Workspace</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Prompts Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-neutral-900 dark:text-neutral-100 tracking-tight">
              Recent Saved Prompts
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Your latest engineered prompts ready for deployment
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('prompts')}
            className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 cursor-pointer"
          >
            <span>View Library</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {prompts.length === 0 ? (
          <div className="p-8 text-center rounded-2xl border border-dashed border-neutral-300 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-900/30">
            <FileText className="w-8 h-8 text-neutral-400 mx-auto mb-2" />
            <p className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">No prompts saved yet</p>
            <p className="text-xs text-neutral-500 mt-1 mb-4">
              Create your first prompt in the AI Workspace.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('workspace')}
              className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 cursor-pointer"
            >
              Generate First Prompt
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {prompts.slice(0, 4).map((prompt) => (
              <div
                key={prompt.id}
                onClick={() => onSelectPrompt(prompt)}
                className="p-5 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700 transition-all cursor-pointer flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-2.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300">
                        {prompt.category}
                      </span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300">
                        {prompt.aiTarget}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => handleToggleFav(prompt, e)}
                      className="text-neutral-400 hover:text-amber-500 transition-colors p-1 cursor-pointer"
                      title={prompt.isFavorite ? 'Unfavorite' : 'Favorite'}
                    >
                      <Star
                        className={`w-4 h-4 ${prompt.isFavorite ? 'fill-amber-400 text-amber-400' : ''}`}
                      />
                    </button>
                  </div>

                  <h3 className="text-sm sm:text-base font-bold text-neutral-900 dark:text-neutral-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-1">
                    {prompt.title}
                  </h3>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1 line-clamp-2 leading-relaxed">
                    {prompt.originalRequirement || prompt.content.slice(0, 120)}
                  </p>
                </div>

                <div className="pt-3 mt-4 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between text-xs text-neutral-400">
                  <span className="flex items-center gap-1 text-[11px]">
                    <Clock className="w-3 h-3" />
                    {new Date(prompt.createdAt).toLocaleDateString()}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={(e) => handleCopyPrompt(prompt, e)}
                      className="p-1.5 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-500 hover:text-neutral-900 dark:hover:text-white transition-colors cursor-pointer flex items-center gap-1 text-xs"
                      title="Copy Prompt"
                    >
                      {copiedId === prompt.id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{copiedId === prompt.id ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Sponsored Section */}
      <div className="pt-4 border-t border-neutral-200/70 dark:border-neutral-800/80">
        <p className="text-[10px] font-semibold uppercase tracking-widest text-neutral-400 dark:text-neutral-500 mb-4 select-none">
          Sponsored Partners
        </p>
        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-6">
          <AdsterraBanner size="300x250" />
          <AdsterraSmartlink variant="card" />
        </div>
      </div>
    </div>
  );
};
