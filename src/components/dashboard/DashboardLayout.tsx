import React, { useState } from 'react';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { DashboardOverview } from './DashboardOverview';
import { PromptWorkspace } from '../workspace/PromptWorkspace';
import { MyPromptsPage } from '../pages/MyPromptsPage';
import { FavoritesPage } from '../pages/FavoritesPage';
import { HistoryPage } from '../pages/HistoryPage';
import { TemplatesPage } from '../pages/TemplatesPage';
import { ProjectsPage } from '../pages/ProjectsPage';
import { SettingsPage } from '../pages/SettingsPage';
import { GlobalSearchModal } from '../common/GlobalSearchModal';
import { Prompt, PromptTemplate } from '../../types';

interface DashboardLayoutProps {
  onBackToLanding?: () => void;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({ onBackToLanding }) => {
  const [activeView, setActiveView] = useState<string>('overview');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  // Workspace Handoff States
  const [loadedPrompt, setLoadedPrompt] = useState<Prompt | null>(null);
  const [workspaceInitialRequirement, setWorkspaceInitialRequirement] = useState('');
  const [workspaceInitialCategory, setWorkspaceInitialCategory] = useState('Website & Apps');
  const [workspaceInitialTarget, setWorkspaceInitialTarget] = useState('Auto Detect');

  // Handle opening a saved prompt in workspace
  const handleOpenPromptInWorkspace = (prompt: Prompt) => {
    setLoadedPrompt(prompt);
    setActiveView('workspace');
  };

  // Handle using a template in workspace
  const handleUseTemplate = (template: PromptTemplate) => {
    setLoadedPrompt(null);
    setWorkspaceInitialRequirement(template.sampleRequirement);
    setWorkspaceInitialCategory(template.category === 'website-apps' ? 'Website & Apps' : template.title);
    setWorkspaceInitialTarget(template.recommendedTarget);
    setActiveView('workspace');
  };

  // Handle re-opening from history
  const handleLoadFromHistory = (req: string, cat: string, target: string) => {
    setLoadedPrompt(null);
    setWorkspaceInitialRequirement(req);
    setWorkspaceInitialCategory(cat);
    setWorkspaceInitialTarget(target);
    setActiveView('workspace');
  };

  // Handle project prompt filtering
  const handleOpenProjectPrompts = (projectId: string) => {
    setActiveView('prompts');
  };

  return (
    <div id="dashboard-layout" className="min-h-screen bg-neutral-50 dark:bg-neutral-950 flex transition-colors">
      {/* Sidebar */}
      <Sidebar
        activeView={activeView}
        onNavigate={(view) => {
          setActiveView(view);
          setIsMobileSidebarOpen(false);
        }}
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
        onBackToLanding={onBackToLanding}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        <Topbar
          onOpenMobileSidebar={() => setIsMobileSidebarOpen(true)}
          onOpenSearch={() => setIsSearchOpen(true)}
          onNavigate={(view) => setActiveView(view)}
        />

        <main className="flex-1 overflow-y-auto">
          {activeView === 'overview' && (
            <DashboardOverview
              onNavigate={(view) => setActiveView(view)}
              onSelectPrompt={handleOpenPromptInWorkspace}
              onSelectTemplate={handleUseTemplate}
            />
          )}

          {activeView === 'workspace' && (
            <PromptWorkspace
              initialRequirement={workspaceInitialRequirement}
              initialCategory={workspaceInitialCategory}
              initialTarget={workspaceInitialTarget}
              loadedPrompt={loadedPrompt}
              onClearLoadedPrompt={() => {
                setLoadedPrompt(null);
                setWorkspaceInitialRequirement('');
              }}
            />
          )}

          {activeView === 'prompts' && (
            <MyPromptsPage
              onOpenPrompt={handleOpenPromptInWorkspace}
              onCreateNew={() => {
                setLoadedPrompt(null);
                setWorkspaceInitialRequirement('');
                setActiveView('workspace');
              }}
            />
          )}

          {activeView === 'favorites' && (
            <FavoritesPage
              onOpenPrompt={handleOpenPromptInWorkspace}
              onNavigateToWorkspace={() => setActiveView('workspace')}
            />
          )}

          {activeView === 'history' && (
            <HistoryPage onLoadIntoWorkspace={handleLoadFromHistory} />
          )}

          {activeView === 'templates' && (
            <TemplatesPage onUseTemplate={handleUseTemplate} />
          )}

          {activeView === 'projects' && (
            <ProjectsPage
              onOpenProjectPrompts={handleOpenProjectPrompts}
              onCreatePromptForProject={(projId) => {
                setLoadedPrompt(null);
                setActiveView('workspace');
              }}
            />
          )}

          {activeView === 'settings' && <SettingsPage />}
        </main>
      </div>

      {/* Global Cmd+K Search Modal */}
      <GlobalSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectPrompt={(p) => {
          setIsSearchOpen(false);
          handleOpenPromptInWorkspace(p);
        }}
        onSelectTemplate={(t) => {
          setIsSearchOpen(false);
          handleUseTemplate(t);
        }}
        onSelectProject={(proj) => {
          setIsSearchOpen(false);
          setActiveView('projects');
        }}
      />
    </div>
  );
};
