import React, { useState, useEffect, useMemo } from 'react';
import { Search, X, FileText, Sparkles, Folder, Layers, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { PromptStorageService } from '../../services/PromptStorageService';
import { TemplateService } from '../../services/TemplateService';
import { CategoryService } from '../../services/CategoryService';
import { Prompt, PromptTemplate, Project } from '../../types';

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectPrompt: (prompt: Prompt) => void;
  onSelectTemplate: (template: PromptTemplate) => void;
  onSelectProject: (project: Project) => void;
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({
  isOpen,
  onClose,
  onSelectPrompt,
  onSelectTemplate,
  onSelectProject,
}) => {
  const [query, setQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'prompts' | 'templates' | 'projects'>('all');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const allPrompts = useMemo(() => PromptStorageService.getPrompts(), [isOpen]);
  const allTemplates = useMemo(() => TemplateService.getAll(), [isOpen]);
  const allProjects = useMemo(() => PromptStorageService.getProjects(), [isOpen]);

  const filteredPrompts = useMemo(() => {
    if (!query.trim()) return allPrompts.slice(0, 4);
    const q = query.toLowerCase();
    return allPrompts.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.content.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }, [query, allPrompts]);

  const filteredTemplates = useMemo(() => {
    if (!query.trim()) return allTemplates.slice(0, 3);
    return TemplateService.search(query);
  }, [query, allTemplates]);

  const filteredProjects = useMemo(() => {
    if (!query.trim()) return allProjects.slice(0, 3);
    const q = query.toLowerCase();
    return allProjects.filter((p) => p.name.toLowerCase().includes(q));
  }, [query, allProjects]);

  const totalResults =
    (activeTab === 'all' || activeTab === 'prompts' ? filteredPrompts.length : 0) +
    (activeTab === 'all' || activeTab === 'templates' ? filteredTemplates.length : 0) +
    (activeTab === 'all' || activeTab === 'projects' ? filteredProjects.length : 0);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/60 backdrop-blur-xs"
        />

        {/* Dialog */}
        <motion.div
          id="global-search-dialog"
          role="dialog"
          aria-modal="true"
          initial={{ opacity: 0, scale: 0.96, y: -10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: -10 }}
          className="relative w-full max-w-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl shadow-2xl overflow-hidden z-10 flex flex-col max-h-[80vh]"
        >
          {/* Header Search Bar */}
          <div className="flex items-center px-4 py-3.5 border-b border-neutral-200 dark:border-neutral-800 gap-3">
            <Search className="w-5 h-5 text-neutral-400 shrink-0" />
            <input
              type="text"
              id="global-search-input"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search prompts, templates, projects, and categories..."
              autoFocus
              className="flex-1 bg-transparent text-sm sm:text-base text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 focus:outline-none"
            />
            {query && (
              <button
                type="button"
                id="search-clear-btn"
                onClick={() => setQuery('')}
                className="text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 p-1 rounded-md"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <kbd className="hidden sm:inline-block px-2 py-0.5 text-xs text-neutral-400 bg-neutral-100 dark:bg-neutral-800 rounded-md border border-neutral-200 dark:border-neutral-700 font-mono">
              ESC
            </kbd>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 px-4 py-2 border-b border-neutral-100 dark:border-neutral-800/60 bg-neutral-50/50 dark:bg-neutral-900/40 text-xs overflow-x-auto">
            {(['all', 'prompts', 'templates', 'projects'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`px-3 py-1 rounded-lg font-medium transition-colors cursor-pointer capitalize ${
                  activeTab === tab
                    ? 'bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900'
                    : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200/60 dark:hover:bg-neutral-800'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Results List */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {totalResults === 0 ? (
              <div className="py-12 text-center text-neutral-500 dark:text-neutral-400">
                <Search className="w-8 h-8 mx-auto mb-2 opacity-40" />
                <p className="text-sm font-medium">No results found for &ldquo;{query}&rdquo;</p>
                <p className="text-xs mt-1">Try another keyword or search for a category name.</p>
              </div>
            ) : (
              <>
                {/* Prompts */}
                {(activeTab === 'all' || activeTab === 'prompts') && filteredPrompts.length > 0 && (
                  <div>
                    <div className="text-xs font-semibold text-neutral-400 uppercase tracking-wider px-2 mb-2 flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5" /> Saved Prompts ({filteredPrompts.length})
                    </div>
                    <div className="space-y-1">
                      {filteredPrompts.map((prompt) => (
                        <button
                          key={prompt.id}
                          type="button"
                          onClick={() => {
                            onSelectPrompt(prompt);
                            onClose();
                          }}
                          className="w-full text-left p-2.5 rounded-xl hover:bg-neutral-100 dark:hover:bg-neutral-800/70 transition-colors flex items-center justify-between group cursor-pointer"
                        >
                          <div className="min-w-0 pr-3">
                            <p className="text-sm font-medium text-neutral-900 dark:text-neutral-100 truncate">
                              {prompt.title}
                            </p>
                            <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate">
                              {prompt.category} • {prompt.aiTarget}
                            </p>
                          </div>
                          <ArrowRight className="w-4 h-4 text-neutral-400 group-hover:text-blue-500 transition-colors shrink-0" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Templates */}
                {(activeTab === 'all' || activeTab === 'templates') && filteredTemplates.length > 0 && (
                  <div>
                    <div className="text-xs font-semibold text-neutral-400 uppercase tracking-wider px-2 mb-2 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" /> Templates ({filteredTemplates.length})
                    </div>
                    <div className="space-y-1">
                      {filteredTemplates.map((template) => (
                        <button
                          key={template.id}
                          type="button"
                          onClick={() => {
                            onSelectTemplate(template);
                            onClose();
                          }}
                          className="w-full text-left p-2.5 rounded-xl hover:bg-neutral-100 dark:hover:bg-neutral-800/70 transition-colors flex items-center justify-between group cursor-pointer"
                        >
                          <div className="min-w-0 pr-3">
                            <p className="text-sm font-medium text-neutral-900 dark:text-neutral-100 truncate">
                              {template.title}
                            </p>
                            <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate">
                              {template.description}
                            </p>
                          </div>
                          <ArrowRight className="w-4 h-4 text-neutral-400 group-hover:text-blue-500 transition-colors shrink-0" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Projects */}
                {(activeTab === 'all' || activeTab === 'projects') && filteredProjects.length > 0 && (
                  <div>
                    <div className="text-xs font-semibold text-neutral-400 uppercase tracking-wider px-2 mb-2 flex items-center gap-1.5">
                      <Folder className="w-3.5 h-3.5" /> Projects ({filteredProjects.length})
                    </div>
                    <div className="space-y-1">
                      {filteredProjects.map((project) => (
                        <button
                          key={project.id}
                          type="button"
                          onClick={() => {
                            onSelectProject(project);
                            onClose();
                          }}
                          className="w-full text-left p-2.5 rounded-xl hover:bg-neutral-100 dark:hover:bg-neutral-800/70 transition-colors flex items-center justify-between group cursor-pointer"
                        >
                          <div className="min-w-0 pr-3">
                            <p className="text-sm font-medium text-neutral-900 dark:text-neutral-100 truncate">
                              {project.name}
                            </p>
                            <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate">
                              {project.promptCount} prompts organized
                            </p>
                          </div>
                          <ArrowRight className="w-4 h-4 text-neutral-400 group-hover:text-blue-500 transition-colors shrink-0" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
