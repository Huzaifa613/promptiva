import React, { useState } from 'react';
import { Star, Copy, Check, Trash2, ArrowRight, Clock, Sparkles } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { PromptStorageService } from '../../services/PromptStorageService';
import { Prompt } from '../../types';
import { EmptyState } from '../common/EmptyState';

interface FavoritesPageProps {
  onOpenPrompt: (prompt: Prompt) => void;
  onNavigateToWorkspace: () => void;
}

export const FavoritesPage: React.FC<FavoritesPageProps> = ({
  onOpenPrompt,
  onNavigateToWorkspace,
}) => {
  const { success } = useToast();
  const [favorites, setFavorites] = useState<Prompt[]>(() => PromptStorageService.getPrompts().filter(p => p.isFavorite));
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = (prompt: Prompt, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(prompt.content);
    setCopiedId(prompt.id);
    success('Prompt copied!', 'Ready to paste into your target model.');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleRemoveFavorite = (prompt: Prompt, e: React.MouseEvent) => {
    e.stopPropagation();
    PromptStorageService.toggleFavorite(prompt.id);
    setFavorites(PromptStorageService.getPrompts().filter(p => p.isFavorite));
    success('Removed from favorites', prompt.title);
  };

  return (
    <div id="favorites-page" className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-neutral-900 dark:text-neutral-100 font-display">
          Favorite Prompts
        </h1>
        <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 mt-0.5">
          Fast, one-click access to your highest-value prompt blueprints.
        </p>
      </div>

      {favorites.length === 0 ? (
        <EmptyState
          icon={Star}
          title="No favorite prompts yet"
          description="Star any prompt from your library or workspace to keep it pinned here for rapid access."
          actionLabel="Browse Library"
          onAction={onNavigateToWorkspace}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {favorites.map((prompt) => (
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
                    onClick={(e) => handleRemoveFavorite(prompt, e)}
                    className="p-1 text-amber-500 hover:text-neutral-400 transition-colors cursor-pointer"
                    title="Remove from favorites"
                  >
                    <Star className="w-4 h-4 fill-amber-400" />
                  </button>
                </div>

                <h3 className="text-base font-bold text-neutral-900 dark:text-neutral-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-1">
                  {prompt.title}
                </h3>
                <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1 line-clamp-3 leading-relaxed">
                  {prompt.originalRequirement || prompt.content.slice(0, 140)}
                </p>
              </div>

              <div className="pt-3 mt-4 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between text-xs text-neutral-400">
                <span className="flex items-center gap-1 text-[11px]">
                  <Clock className="w-3 h-3" />
                  {new Date(prompt.createdAt).toLocaleDateString()}
                </span>
                <button
                  type="button"
                  onClick={(e) => handleCopy(prompt, e)}
                  className="px-2.5 py-1 rounded-lg bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-300 font-medium text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  {copiedId === prompt.id ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedId === prompt.id ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
