export type ThemeMode = 'light' | 'dark' | 'system';

export type CategoryId =
  | 'website-apps'
  | 'image'
  | 'video'
  | 'business'
  | 'content'
  | 'coding'
  | 'education'
  | 'other';

export interface CategoryInfo {
  id: CategoryId;
  name: string;
  description: string;
  iconName: string;
  subcategories: string[];
}

export type AITargetId =
  | 'auto'
  | 'chatgpt'
  | 'gemini'
  | 'claude'
  | 'grok'
  | 'image-ai'
  | 'video-ai'
  | 'coding-ai'
  | 'universal';

export interface AITargetInfo {
  id: AITargetId;
  name: string;
  badge: string;
  description: string;
  recommendedFor: string;
  iconName: string;
  color: string;
}

export type DetailLevel = 'Concise' | 'Standard' | 'Comprehensive' | 'Production-Grade';
export type PromptTone = 'Professional' | 'Creative' | 'Technical' | 'Persuasive' | 'Academic' | 'Casual';
export type PromptStyle = 'Structured' | 'Step-by-Step' | 'Minimalist' | 'Master Prompt' | 'Modular Architecture';

export interface UserPreferences {
  theme: ThemeMode;
  language: string;
  defaultAiTarget: AITargetId;
  defaultDetailLevel: DetailLevel;
  defaultTone: PromptTone;
  defaultStyle: PromptStyle;
  defaultPromptMode: 'standard' | 'advanced';
  autoAnalyzeRequirement: boolean;
  enableThinkingMode: boolean;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  plan: 'free' | 'pro' | 'business' | 'enterprise';
  createdAt: string;
  isEmailVerified: boolean;
  preferences: UserPreferences;
}

export interface PromptVersion {
  id: string;
  promptId: string;
  versionNumber: number;
  content: string;
  changeSummary: string;
  targetAi: string;
  qualityScore?: number;
  subScores?: Record<string, string>;
  warnings?: string[];
  triggerType: 'user_edit' | 'ai_optimization' | 'refinement' | 'target_change' | 'initial';
  createdAt: string;
}

export interface PromptSnapshot {
  id: string;
  promptId: string;
  name: string;
  versionId: string;
  createdAt: string;
}

export interface Prompt {
  id: string;
  userId?: string;
  workspaceId?: string;
  visibility?: 'private' | 'workspace' | 'public';
  shareSlug?: string;
  title: string;
  content: string;
  originalRequirement: string;
  category: CategoryId | string;
  subcategory?: string;
  aiTarget: AITargetId | string;
  language: string;
  tone: PromptTone | string;
  style: PromptStyle | string;
  detailLevel: DetailLevel | string;
  projectId?: string;
  isFavorite: boolean;
  estimatedTokens?: number;
  qualityScore?: number;
  subScores?: Record<string, string>;
  warnings?: string[];
  modelUsed?: string;
  thinkingTrace?: string[];
  versions?: PromptVersion[];
  createdAt: string;
  updatedAt: string;
}

export interface PromptHistoryItem {
  id: string;
  userId?: string;
  promptId?: string;
  title: string;
  requirement: string;
  category: string;
  aiTarget: string;
  generatedContent: string;
  status: 'completed' | 'failed' | 'in_progress';
  createdAt: string;
}

export interface Project {
  id: string;
  userId?: string;
  name: string;
  description?: string;
  color?: string;
  promptCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface PromptTemplate {
  id: string;
  title: string;
  description: string;
  category: CategoryId;
  recommendedTarget: AITargetId;
  sampleRequirement: string;
  tags: string[];
  popularity?: number;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  message?: string;
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export interface FilterState {
  searchQuery: string;
  category: string;
  aiTarget: string;
  projectId?: string;
  sortBy: 'newest' | 'oldest' | 'title' | 'tokens';
  viewMode: 'grid' | 'list';
}

export type PlanId = 'free' | 'pro' | 'business' | 'enterprise';

export interface Plan {
  id: PlanId;
  name: string;
  maxGenerationsPerMonth: number;
  maxProjects: number;
  features: string[];
}

export interface Workspace {
  id: string;
  name: string;
  type: 'personal' | 'team';
  ownerId: string;
  plan: PlanId;
  createdAt: string;
}

export interface WorkspaceMember {
  id: string;
  workspaceId: string;
  userId?: string;
  role: 'owner' | 'admin' | 'editor' | 'viewer';
  joinedAt: string;
  email: string;
  name: string;
}

export interface Usage {
  workspaceId: string;
  periodStart: string;
  periodEnd: string;
  generations: number;
  optimizations: number;
}
