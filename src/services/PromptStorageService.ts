import { Prompt, PromptHistoryItem, Project } from '../types';

const STORAGE_PROMPTS_KEY = 'promptiva_saved_prompts';
const STORAGE_HISTORY_KEY = 'promptiva_generation_history';
const STORAGE_PROJECTS_KEY = 'promptiva_projects';

export class PromptStorageService {
  static migrateLegacyData() {
    try {
      const p = localStorage.getItem(STORAGE_PROMPTS_KEY);
      if (p) {
        const parsed = JSON.parse(p) as Prompt[];
        const filtered = parsed.filter(item => item.userId !== 'usr_promptiva_demo');
        localStorage.setItem(STORAGE_PROMPTS_KEY, JSON.stringify(filtered));
      }
      
      const h = localStorage.getItem(STORAGE_HISTORY_KEY);
      if (h) {
        const parsed = JSON.parse(h) as PromptHistoryItem[];
        const filtered = parsed.filter(item => item.userId !== 'usr_promptiva_demo');
        localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(filtered));
      }

      const proj = localStorage.getItem(STORAGE_PROJECTS_KEY);
      if (proj) {
        const parsed = JSON.parse(proj) as Project[];
        const filtered = parsed.filter(item => item.userId !== 'usr_promptiva_demo');
        localStorage.setItem(STORAGE_PROJECTS_KEY, JSON.stringify(filtered));
      }
    } catch (e) {
      console.error('Migration failed:', e);
    }
  }

  // Prompts
  static getPrompts(): Prompt[] {
    try {
      const data = localStorage.getItem(STORAGE_PROMPTS_KEY);
      if (data) return JSON.parse(data);
    } catch (e) {
      console.error('Failed reading prompts:', e);
    }
    return [];
  }

  static savePrompt(prompt: Omit<Prompt, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }): Prompt {
    const prompts = this.getPrompts();
    const now = new Date().toISOString();

    if (prompt.id) {
      const index = prompts.findIndex((p) => p.id === prompt.id);
      if (index !== -1) {
        const updated: Prompt = {
          ...prompts[index],
          ...prompt,
          id: prompt.id,
          updatedAt: now,
        };
        prompts[index] = updated;
        localStorage.setItem(STORAGE_PROMPTS_KEY, JSON.stringify(prompts));
        this.updateProjectCount(updated.projectId);
        return updated;
      }
    }

    const newPrompt: Prompt = {
      ...prompt,
      userId: 'anonymous', // Optional field compatibility
      id: `prm_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      createdAt: now,
      updatedAt: now,
      isFavorite: prompt.isFavorite || false,
    };
    prompts.push(newPrompt);
    localStorage.setItem(STORAGE_PROMPTS_KEY, JSON.stringify(prompts));
    this.updateProjectCount(newPrompt.projectId);
    return newPrompt;
  }

  static toggleFavorite(id: string): Prompt | undefined {
    const prompts = this.getPrompts();
    const item = prompts.find((p) => p.id === id);
    if (!item) return undefined;

    item.isFavorite = !item.isFavorite;
    localStorage.setItem(STORAGE_PROMPTS_KEY, JSON.stringify(prompts));
    return item;
  }

  static deletePrompt(id: string): boolean {
    let prompts = this.getPrompts();
    const target = prompts.find((p) => p.id === id);
    if (!target) return false;
    prompts = prompts.filter((p) => p.id !== id);
    localStorage.setItem(STORAGE_PROMPTS_KEY, JSON.stringify(prompts));
    if (target.projectId) {
      this.updateProjectCount(target.projectId);
    }
    return true;
  }
  
  static clearPrompts(): boolean {
    localStorage.setItem(STORAGE_PROMPTS_KEY, JSON.stringify([]));
    return true;
  }

  // History
  static getHistory(): PromptHistoryItem[] {
    try {
      const data = localStorage.getItem(STORAGE_HISTORY_KEY);
      if (data) return JSON.parse(data);
    } catch (e) {
      console.error('Failed reading history:', e);
    }
    return [];
  }

  static addHistoryItem(item: Omit<PromptHistoryItem, 'id' | 'createdAt'>): PromptHistoryItem {
    const history = this.getHistory();
    const newItem: PromptHistoryItem = {
      ...item,
      userId: 'anonymous',
      id: `hist_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toISOString(),
    };
    history.unshift(newItem);
    // Keep max 100 history items
    if (history.length > 100) history.pop();
    localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(history));
    return newItem;
  }

  static deleteHistoryItem(id: string): boolean {
    const history = this.getHistory().filter((h) => h.id !== id);
    localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(history));
    return true;
  }

  static clearHistory(): boolean {
    localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify([]));
    return true;
  }

  // Projects
  static getProjects(): Project[] {
    try {
      const data = localStorage.getItem(STORAGE_PROJECTS_KEY);
      if (data) return JSON.parse(data);
    } catch (e) {
      console.error('Failed reading projects:', e);
    }
    return [];
  }

  static createProject(params: { name: string; description?: string; color?: string; }): Project {
    const projects = this.getProjects();
    const now = new Date().toISOString();
    const newProject: Project = {
      id: `proj_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      userId: 'anonymous',
      name: params.name.trim(),
      description: params.description?.trim(),
      color: params.color || '#3B82F6',
      createdAt: now,
      promptCount: 0, updatedAt: now,
    };
    projects.push(newProject);
    localStorage.setItem(STORAGE_PROJECTS_KEY, JSON.stringify(projects));
    return newProject;
  }

  static deleteProject(id: string): boolean {
    const projects = this.getProjects().filter((p) => p.id !== id);
    localStorage.setItem(STORAGE_PROJECTS_KEY, JSON.stringify(projects));

    // Unassign prompts
    const prompts = this.getPrompts();
    let modified = false;
    prompts.forEach((p) => {
      if (p.projectId === id) {
        p.projectId = undefined;
        modified = true;
      }
    });
    if (modified) {
      localStorage.setItem(STORAGE_PROMPTS_KEY, JSON.stringify(prompts));
    }

    return true;
  }

  static clearProjects(): boolean {
    localStorage.setItem(STORAGE_PROJECTS_KEY, JSON.stringify([]));
    
    // Unassign prompts
    const prompts = this.getPrompts();
    let modified = false;
    prompts.forEach((p) => {
      if (p.projectId) {
        p.projectId = undefined;
        modified = true;
      }
    });
    if (modified) {
      localStorage.setItem(STORAGE_PROMPTS_KEY, JSON.stringify(prompts));
    }
    return true;
  }

  private static updateProjectCount(projectId?: string) {
    if (!projectId) return;
    const projects = this.getProjects();
    const prompts = this.getPrompts();
    const proj = projects.find((p) => p.id === projectId);
    if (proj) {
      proj.promptCount = prompts.filter((p) => p.projectId === projectId).length;
      localStorage.setItem(STORAGE_PROJECTS_KEY, JSON.stringify(projects));
    }
  }
}
