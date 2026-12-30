import React, { useState } from 'react';
import { FolderKanban, Plus, Trash2, ArrowRight, FileText, Clock, Sparkles } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { PromptStorageService } from '../../services/PromptStorageService';
import { Project } from '../../types';
import { EmptyState } from '../common/EmptyState';
import { ConfirmationModal } from '../common/ConfirmationModal';

interface ProjectsPageProps {
  onOpenProjectPrompts: (projectId: string) => void;
  onCreatePromptForProject: (projectId: string) => void;
}

export const ProjectsPage: React.FC<ProjectsPageProps> = ({
  onOpenProjectPrompts,
  onCreatePromptForProject,
}) => {
  
  const { success, error } = useToast();
  const [projects, setProjects] = useState<Project[]>(() => PromptStorageService.getProjects());

  // Create Project Modal
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [newProjectDesc, setNewProjectDesc] = useState('');
  const [newProjectColor, setNewProjectColor] = useState('#3B82F6');

  // Delete Modal
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);

  const colors = ['#3B82F6', '#10B981', '#8B5CF6', '#F59E0B', '#EC4899', '#6366F1'];

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjectName.trim()) {
      error('Project name required', 'Please give your project folder a title.');
      return;
    }

    const created = PromptStorageService.createProject({
      name: newProjectName.trim(),
      description: newProjectDesc.trim(),
      color: newProjectColor,
    });

    setProjects(PromptStorageService.getProjects());
    setNewProjectName('');
    setNewProjectDesc('');
    setIsCreateOpen(false);
    success('Project Created', `Created folder "${created.name}"`);
  };

  const handleDeleteConfirm = () => {
    if (!deleteTarget) return;
    PromptStorageService.deleteProject(deleteTarget.id);
    setProjects(PromptStorageService.getProjects());
    success('Project deleted', deleteTarget.name);
    setDeleteTarget(null);
  };

  return (
    <div id="projects-page" className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-neutral-900 dark:text-neutral-100 font-display">
            Projects & Workspaces
          </h1>
          <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 mt-0.5">
            Organize campaigns, apps, and multi-prompt architectures in dedicated folders.
          </p>
        </div>
        <button
          type="button"
          id="create-project-btn"
          onClick={() => setIsCreateOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold text-xs shadow-sm transition-all cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>New Project Folder</span>
        </button>
      </div>

      {projects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No project folders created"
          description="Create your first project folder to group and organize related prompt blueprints."
          actionLabel="Create Project Folder"
          onAction={() => setIsCreateOpen(true)}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {projects.map((project) => (
            <div
              key={project.id}
              className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-3.5">
                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center text-white shadow-xs"
                    style={{ backgroundColor: project.color || '#3B82F6' }}
                  >
                    <FolderKanban className="w-5 h-5" />
                  </div>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(project)}
                    className="p-1.5 rounded-lg text-neutral-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors cursor-pointer"
                    title="Delete project"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <h3 className="text-base font-bold text-neutral-900 dark:text-neutral-100 mb-1">
                  {project.name}
                </h3>
                <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed line-clamp-2 mb-4">
                  {project.description || 'No description provided.'}
                </p>

                <div className="flex items-center gap-2 text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                  <FileText className="w-3.5 h-3.5 text-neutral-400" />
                  <span>{project.promptCount} Prompts Organized</span>
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between text-xs">
                <span className="text-neutral-400 text-[11px] flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {new Date(project.updatedAt).toLocaleDateString()}
                </span>
                <button
                  type="button"
                  onClick={() => onOpenProjectPrompts(project.id)}
                  className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <span>View Prompts</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Project Modal */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setIsCreateOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
          />
          <div className="relative w-full max-w-md bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl shadow-2xl p-6 z-10 text-neutral-900 dark:text-neutral-100">
            <h3 className="text-lg font-bold tracking-tight mb-1">Create Project Folder</h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mb-4">
              Group your prompts by client, campaign, application, or workflow.
            </p>

            <form onSubmit={handleCreateSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-neutral-600 dark:text-neutral-400 mb-1">
                  Project Title
                </label>
                <input
                  type="text"
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  placeholder="e.g. Next.js SaaS MVP or Fall Campaign"
                  required
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50/50 dark:bg-neutral-800/50 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-600 dark:text-neutral-400 mb-1">
                  Description (Optional)
                </label>
                <textarea
                  rows={2}
                  value={newProjectDesc}
                  onChange={(e) => setNewProjectDesc(e.target.value)}
                  placeholder="Brief context on this project's purpose..."
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50/50 dark:bg-neutral-800/50 focus:outline-none focus:ring-2 focus:ring-blue-500/30 resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-600 dark:text-neutral-400 mb-1.5">
                  Folder Color Accent
                </label>
                <div className="flex items-center gap-2">
                  {colors.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setNewProjectColor(c)}
                      className={`w-7 h-7 rounded-lg transition-transform cursor-pointer ${
                        newProjectColor === c ? 'scale-110 ring-2 ring-neutral-400 dark:ring-neutral-200' : ''
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-xs cursor-pointer"
                >
                  Create Folder
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Project Modal */}
      <ConfirmationModal
        isOpen={!!deleteTarget}
        title="Delete Project Folder?"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? Prompts currently in this folder will remain in your general library.`}
        confirmLabel="Delete Folder"
        onConfirm={handleDeleteConfirm}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
};
