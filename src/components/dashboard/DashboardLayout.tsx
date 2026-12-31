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
import { AdsterraBanner } from '../ads/AdsterraBanner';
import { AdsterraNativeBanner } from '../ads/AdsterraNativeBanner';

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
      <div className="flex-1 flex flex-col min-w-0 min-h-screen lg:pl-64">
        <Topbar
          onOpenMobileSidebar={() => setIsMobileSidebarOpen(true)}
          onOpenSearch={() => setIsSearchOpen(true)}
          onNavigate={(view) => setActiveView(view)}
        />

        <div className="flex-1 flex min-w-0">
          <main className="flex-1 min-w-0 overflow-y-auto">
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

          {/* Shared Dashboard Footer Ad Units */}
          <div className="py-8 space-y-6 border-t border-neutral-200/60 dark:border-neutral-800/60 mt-8">
            <div className="hidden sm:flex justify-center px-4">
              <AdsterraBanner size="468x60" />
            </div>
            <AdsterraNativeBanner />
          </div>
        </main>

        {/* Right Skyscraper Rail (160x600) on wide desktop screens */}
        <aside
          aria-label="Advertisement rail"
          className="hidden 2xl:flex flex-col items-center w-[192px] shrink-0 px-3 py-6 border-l border-neutral-200/60 dark:border-neutral-800/60"
        >
          <div className="sticky top-24">
            <AdsterraBanner size="160x600" />
          </div>
        </aside>
        </div>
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
