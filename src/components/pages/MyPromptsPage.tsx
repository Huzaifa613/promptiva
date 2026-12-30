import React, { useState, useMemo } from 'react';
import {
  Search,
  Filter,
  ArrowUpDown,
  LayoutGrid,
  List,
  Copy,
  Check,
  Star,
  Trash2,
  ExternalLink,
  Clock,
  PlusCircle,
  FileText,
} from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { PromptStorageService } from '../../services/PromptStorageService';
import { CATEGORIES } from '../../services/CategoryService';
import { AI_TARGETS } from '../../services/AIProviderService';
import { Prompt } from '../../types';
import { EmptyState } from '../common/EmptyState';
import { ConfirmationModal } from '../common/ConfirmationModal';

interface MyPromptsPageProps {
  onOpenPrompt: (prompt: Prompt) => void;
  onCreateNew: () => void;
}

export const MyPromptsPage: React.FC<MyPromptsPageProps> = ({ onOpenPrompt, onCreateNew }) => {
  const { success } = useToast();
  const [prompts, setPrompts] = useState<Prompt[]>(() => PromptStorageService.getPrompts());
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedTarget, setSelectedTarget] = useState('All');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'title' | 'quality'>('newest');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Deletion Modal
  const [deleteTargetPrompt, setDeleteTargetPrompt] = useState<Prompt | null>(null);

  const filteredPrompts = useMemo(() => {
    return prompts
      .filter((p) => {
        const matchesSearch =
          p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.content.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCategory =
          selectedCategory === 'All' || p.category.toLowerCase() === selectedCategory.toLowerCase();
        const matchesTarget =
          selectedTarget === 'All' || p.aiTarget.toLowerCase() === selectedTarget.toLowerCase();
        return matchesSearch && matchesCategory && matchesTarget;
      })
      .sort((a, b) => {
        if (sortBy === 'newest') return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        if (sortBy === 'oldest') return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        if (sortBy === 'quality') return (b.qualityScore || 0) - (a.qualityScore || 0);
        return a.title.localeCompare(b.title);
      });
  }, [prompts, searchQuery, selectedCategory, selectedTarget, sortBy]);

  const handleCopy = (prompt: Prompt, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(prompt.content);
    setCopiedId(prompt.id);
    success('Prompt copied!', 'Ready to paste.');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleToggleFavorite = (prompt: Prompt, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = PromptStorageService.toggleFavorite(prompt.id);
    if (updated) {
      setPrompts(PromptStorageService.getPrompts());
      success(updated.isFavorite ? 'Added to favorites' : 'Removed from favorites', prompt.title);
    }
  };

  const handleDeleteConfirm = () => {
    if (!deleteTargetPrompt) return;
    PromptStorageService.deletePrompt(deleteTargetPrompt.id);
    setPrompts(PromptStorageService.getPrompts());
    success('Prompt deleted', deleteTargetPrompt.title);
    setDeleteTargetPrompt(null);
  };

  return (
    <div id="my-prompts-page" className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-neutral-900 dark:text-neutral-100 font-display">
            My Prompts Library
          </h1>
          <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 mt-0.5">
            Manage, organize, and inspect all your saved institutional-grade prompts.
          </p>
        </div>
        <button
          type="button"
          id="prompts-new-btn"
          onClick={onCreateNew}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold text-xs shadow-sm transition-all cursor-pointer shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          <span>New Prompt</span>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          {/* Search */}
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              id="prompts-search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search prompts by title or keyword..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50/50 dark:bg-neutral-800/50 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"
            />
          </div>

          {/* Category Filter */}
          <div className="w-full sm:w-44">
            <select
              id="prompts-category-filter"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-xs font-medium text-neutral-800 dark:text-neutral-200 focus:outline-none"
            >
              <option value="All">All Categories</option>
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Target Filter */}
          <div className="w-full sm:w-44">
            <select
              id="prompts-target-filter"
              value={selectedTarget}
              onChange={(e) => setSelectedTarget(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-xs font-medium text-neutral-800 dark:text-neutral-200 focus:outline-none"
            >
              <option value="All">All AI Targets</option>
              {AI_TARGETS.map((t) => (
                <option key={t.id} value={t.name}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>

          {/* View Toggle */}
          <div className="hidden sm:flex items-center p-1 rounded-xl bg-neutral-100 dark:bg-neutral-800 text-neutral-500">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                viewMode === 'grid' ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white shadow-2xs' : ''
              }`}
              title="Grid view"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                viewMode === 'list' ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white shadow-2xs' : ''
              }`}
              title="List view"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Prompts List / Grid */}
      {filteredPrompts.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No prompts found"
          description={
            searchQuery || selectedCategory !== 'All' || selectedTarget !== 'All'
              ? 'Try changing your search terms or filter selection.'
              : 'Your library is empty. Start generating customized prompts in the workspace.'
          }
          actionLabel="Create New Prompt"
          onAction={onCreateNew}
        />
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredPrompts.map((prompt) => (
            <div
              key={prompt.id}
              onClick={() => onOpenPrompt(prompt)}
              className="p-5 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700 transition-all cursor-pointer flex flex-col justify-between group shadow-xs hover:shadow-md"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300">
                      {prompt.category}
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300">
                      {prompt.aiTarget}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => handleToggleFavorite(prompt, e)}
                    className="p-1 text-neutral-400 hover:text-amber-500 transition-colors cursor-pointer"
                  >
                    <Star
                      className={`w-4 h-4 ${prompt.isFavorite ? 'fill-amber-400 text-amber-400' : ''}`}
                    />
                  </button>
                </div>

                <h3 className="text-base font-bold text-neutral-900 dark:text-neutral-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-1">
                  {prompt.title}
                </h3>
                <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1 line-clamp-3 leading-relaxed">
                  {prompt.originalRequirement || prompt.content.slice(0, 150)}
                </p>
              </div>

              <div className="pt-3 mt-4 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between text-xs text-neutral-400">
                <span className="flex items-center gap-1 text-[11px]">
                  <Clock className="w-3 h-3" />
                  {new Date(prompt.createdAt).toLocaleDateString()}
                </span>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={(e) => handleCopy(prompt, e)}
                    className="p-1.5 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-500 hover:text-neutral-900 dark:hover:text-white transition-colors cursor-pointer"
                    title="Copy Prompt"
                  >
                    {copiedId === prompt.id ? (
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setDeleteTargetPrompt(prompt);
                    }}
                    className="p-1.5 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/50 text-neutral-400 hover:text-rose-500 transition-colors cursor-pointer"
                    title="Delete Prompt"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {filteredPrompts.map((prompt) => (
            <div
              key={prompt.id}
              onClick={() => onOpenPrompt(prompt)}
              className="p-4 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700 transition-all cursor-pointer flex items-center justify-between gap-4 group"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300">
                    {prompt.category}
                  </span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300">
                    {prompt.aiTarget}
                  </span>
                  <span className="text-[11px] text-neutral-400">
                    {new Date(prompt.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-neutral-900 dark:text-neutral-100 truncate group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                  {prompt.title}
                </h3>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={(e) => handleCopy(prompt, e)}
                  className="p-2 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-500 hover:text-neutral-900 dark:hover:text-white transition-colors cursor-pointer"
                  title="Copy Prompt"
                >
                  {copiedId === prompt.id ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={(e) => handleToggleFavorite(prompt, e)}
                  className="p-2 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-400 hover:text-amber-500 transition-colors cursor-pointer"
                >
                  <Star
                    className={`w-4 h-4 ${prompt.isFavorite ? 'fill-amber-400 text-amber-400' : ''}`}
                  />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setDeleteTargetPrompt(prompt);
                  }}
                  className="p-2 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/50 text-neutral-400 hover:text-rose-500 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={!!deleteTargetPrompt}
        title="Delete Prompt?"
        message={`Are you sure you want to delete "${deleteTargetPrompt?.title}"? This prompt will be permanently removed from your library.`}
        confirmLabel="Delete Prompt"
        onConfirm={handleDeleteConfirm}
        onClose={() => setDeleteTargetPrompt(null)}
      />
    </div>
  );
};
