import React, { useState, useEffect } from 'react';
import { AnimatePresence } from 'motion/react';
import {
  Sparkles,
  Cpu,
  Copy,
  Check,
  Bookmark,
  Star,
  Download,
  RefreshCw,
  Sliders,
  ChevronDown,
  ChevronUp,
  FolderPlus,
  Send,
  Edit3,
  CheckCircle2,
  BrainCircuit,
  Maximize2,
  Trash2,
  Share2,
} from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { CategoryService, CATEGORIES } from '../../services/CategoryService';
import { AIProviderService, AI_TARGETS } from '../../services/AIProviderService';
import { PromptStorageService } from '../../services/PromptStorageService';
import { PromptGenerationService, GenerationResponse, RequirementAnalysis } from '../../services/PromptGenerationService';
import { PromptOptimizationService } from '../../services/phase3/PromptOptimizationService';
import { PromptVersionService } from '../../services/phase3/PromptVersionService';
import { Prompt, Project, PromptVersion } from '../../types';
import { IntelligencePanel } from './IntelligencePanel';
import { PromptStudioSidebar } from './PromptStudioSidebar';
import { StructuredPromptEditor } from './StructuredPromptEditor';

interface PromptWorkspaceProps {
  initialRequirement?: string;
  initialCategory?: string;
  initialTarget?: string;
  loadedPrompt?: Prompt | null;
  onClearLoadedPrompt?: () => void;
}

export const PromptWorkspace: React.FC<PromptWorkspaceProps> = ({
  initialRequirement = '',
  initialCategory = 'Website & Apps',
  initialTarget = 'Auto Detect',
  loadedPrompt = null,
  onClearLoadedPrompt,
}) => {
  
  const { success, error, info } = useToast();

  // Input States
  const [requirement, setRequirement] = useState(initialRequirement);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedSubcategory, setSelectedSubcategory] = useState('');
  const [selectedTarget, setSelectedTarget] = useState(initialTarget);
  const [promptMode, setPromptMode] = useState<'simple' | 'advanced'>('advanced');

  // Advanced Options
  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);
  const [language, setLanguage] = useState('English');
  const [tone, setTone] = useState('Professional');
  const [style, setStyle] = useState('Structured');
  const [detailLevel, setDetailLevel] = useState('Comprehensive');
  const [thinkingMode, setThinkingMode] = useState(true);

  // Project Assignment
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string>('');
  const [newProjectName, setNewProjectName] = useState('');
  const [showNewProjectInput, setShowNewProjectInput] = useState(false);

  // Generation & Output States
  const [isGenerating, setIsGenerating] = useState(false);
  const [activePromptId, setActivePromptId] = useState<string | null>(null);
  const [activePrompt, setActivePrompt] = useState<Prompt | null>(null);
  const [generatedTitle, setGeneratedTitle] = useState('');
  const [generatedPrompt, setGeneratedPrompt] = useState('');
  const [isEditingOutput, setIsEditingOutput] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const [qualityScore, setQualityScore] = useState(98);
  const [subScores, setSubScores] = useState<Record<string, string>>({});
  const [warnings, setWarnings] = useState<string[]>([]);
  const [estimatedTokens, setEstimatedTokens] = useState(0);
  const [modelUsed, setModelUsed] = useState('');
  const [thinkingTrace, setThinkingTrace] = useState<string[]>([]);
  const [isThinkingOpen, setIsThinkingOpen] = useState(true);

  // Phase 3 States
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [versions, setVersions] = useState<PromptVersion[]>([]);
  const [currentVersion, setCurrentVersion] = useState<PromptVersion | null>(null);

  // Refinement State
  const [refinementInput, setRefinementInput] = useState('');
  const [isRefining, setIsRefining] = useState(false);
  const [copied, setCopied] = useState(false);

  // Load Projects on mount
  useEffect(() => {
    const list = PromptStorageService.getProjects();
    setProjects(list);
  }, []);

  // Update subcategories when category changes
  const currentCategoryData = CATEGORIES.find(
    (c) => c.name.toLowerCase() === selectedCategory.toLowerCase()
  );

  useEffect(() => {
    if (currentCategoryData && currentCategoryData.subcategories.length > 0) {
      if (!selectedSubcategory || !currentCategoryData.subcategories.includes(selectedSubcategory)) {
        setSelectedSubcategory(currentCategoryData.subcategories[0]);
      }
    }
  }, [selectedCategory, currentCategoryData]);

  // Load existing prompt if passed in
  useEffect(() => {
    if (loadedPrompt) {
      setRequirement(loadedPrompt.originalRequirement || '');
      setGeneratedTitle(loadedPrompt.title);
      setGeneratedPrompt(loadedPrompt.content);
      setSelectedCategory(loadedPrompt.category);
      setSelectedTarget(loadedPrompt.aiTarget);
      setSelectedProjectId(loadedPrompt.projectId || '');
      setIsFavorite(loadedPrompt.isFavorite);
      setEstimatedTokens(loadedPrompt.estimatedTokens || Math.round(loadedPrompt.content.length / 3.8));
      setQualityScore(loadedPrompt.qualityScore || 97);
      setSubScores(loadedPrompt.subScores || {});
      setWarnings(loadedPrompt.warnings || []);
      setModelUsed(loadedPrompt.modelUsed || 'Promptiva High-Reasoning Engine');
      setActivePromptId(loadedPrompt.id);
      setActivePrompt(loadedPrompt);
      setThinkingTrace([
        `Retrieved saved prompt blueprint "${loadedPrompt.title}".`,
        `Preserved ${loadedPrompt.category} architectural formatting for ${loadedPrompt.aiTarget}.`,
      ]);

      const v = PromptVersionService.getVersionsForPrompt(loadedPrompt.id);
      setVersions(v);
      if (v.length > 0) {
        setCurrentVersion(v[v.length - 1]);
      }
    }
  }, [loadedPrompt]);

  const [analysisResult, setAnalysisResult] = useState<RequirementAnalysis | null>(null);
  const [showIntelligencePanel, setShowIntelligencePanel] = useState(false);

  // Generate Prompt
  const handleGenerate = async () => {
    if (!requirement.trim()) {
      error('Input required', 'Please describe your idea or requirement.');
      return;
    }

    setIsGenerating(true);
    setIsEditingOutput(false);

    try {
      // PHASE 2: Intelligence Engine Analysis
      const analysis = await PromptGenerationService.analyze(requirement.trim());
      setAnalysisResult(analysis);
      
      // Auto-update category/target based on AI detection
      if (selectedCategory === 'Website & Apps' && analysis.detectedCategory && analysis.detectedCategory !== 'Website & Apps') {
         setSelectedCategory(analysis.detectedCategory);
      }
      if (selectedTarget === 'Auto Detect' && analysis.suggestedTarget) {
         setSelectedTarget(analysis.suggestedTarget);
      }

      if (analysis.questions && analysis.questions.length > 0) {
        setShowIntelligencePanel(true);
        setIsGenerating(false);
        return; // Pause for questions
      }

      // No questions, proceed directly
      await performGeneration(analysis, {});
    } catch (err: any) {
      error('Analysis failed', err.message || 'Could not analyze requirement.');
      setIsGenerating(false);
    }
  };

  const handleIntelligenceAnswer = async (answers: Record<string, string>) => {
    setShowIntelligencePanel(false);
    setIsGenerating(true);
    try {
      await performGeneration(analysisResult!, answers);
    } catch (err: any) {
      error('Generation failed', err.message || 'Could not generate prompt.');
      setIsGenerating(false);
    }
  };

  const handleIntelligenceSkip = async () => {
    setShowIntelligencePanel(false);
    setIsGenerating(true);
    try {
      await performGeneration(analysisResult!, {});
    } catch (err: any) {
      error('Generation failed', err.message || 'Could not generate prompt.');
      setIsGenerating(false);
    }
  };

  const performGeneration = async (analysis: RequirementAnalysis, answers: Record<string, string>) => {
    try {
      const result: GenerationResponse = await PromptGenerationService.generate(
        {
          requirement: requirement.trim(),
          category: selectedCategory,
          aiTarget: selectedTarget,
          language,
          tone,
          style,
          detailLevel,
          thinkingMode,
          intelligenceContext: {
            intent: analysis.intent,
            assumptions: analysis.assumptions,
            userAnswers: answers,
          }
        },
      );

      setGeneratedTitle(result.title);
      setGeneratedPrompt(result.prompt);
      setEstimatedTokens(result.estimatedTokens);
      setQualityScore(result.qualityScore);
      setSubScores(result.subScores || {});
      setWarnings(result.warnings || []);
      setModelUsed(result.modelUsed);
      setThinkingTrace(result.thinkingTrace || []);
      setIsThinkingOpen(true);
      setIsFavorite(false);

      // Save immediately to get a valid ID for version tracking
      const saved = PromptStorageService.savePrompt({
        id: activePromptId || undefined,
        title: result.title || 'Custom Prompt',
        category: selectedCategory,
        subcategory: selectedSubcategory,
        aiTarget: selectedTarget,
        language,
        tone,
        style,
        detailLevel,
        projectId: selectedProjectId || undefined,
        isFavorite: false,
        estimatedTokens: result.estimatedTokens,
        qualityScore: result.qualityScore,
        modelUsed: result.modelUsed,
        originalRequirement: requirement,
        content: result.prompt,
      });

      setActivePromptId(saved.id);
      setActivePrompt(saved);

      // Create initial version
      const v = PromptVersionService.addVersion(saved, 'Initial Generation', 'initial');
      const allV = PromptVersionService.getVersionsForPrompt(saved.id);
      setVersions(allV);
      setCurrentVersion(v);

      success('Prompt Generated!', `Optimized for ${result.aiTarget}`);
    } catch (err: any) {
      error('Generation failed', err.message || 'Could not generate prompt.');
    } finally {
      setIsGenerating(false);
    }
  };

  // Save to Library
  const handleSaveToLibrary = () => {
    if (!generatedPrompt) return;

    const saved = PromptStorageService.savePrompt({
      id: activePromptId || undefined,
      title: generatedTitle || 'Custom Prompt',
      category: selectedCategory,
      subcategory: selectedSubcategory,
      aiTarget: selectedTarget,
      language,
      tone,
      style,
      detailLevel,
      projectId: selectedProjectId || undefined,
      isFavorite,
      estimatedTokens,
      qualityScore,
      modelUsed,
      originalRequirement: requirement,
      content: generatedPrompt,
    });

    setActivePromptId(saved.id);
    success('Prompt Saved!', 'Added to your personal Promptiva library.');
  };

  // Toggle Favorite
  const handleToggleFavorite = () => {
    const nextFav = !isFavorite;
    setIsFavorite(nextFav);

    if (activePromptId) {
      PromptStorageService.toggleFavorite(activePromptId);
    }
    success(nextFav ? 'Favorited' : 'Unfavorited', generatedTitle);
  };

  // Copy
  const handleCopy = () => {
    if (!generatedPrompt) return;
    navigator.clipboard.writeText(generatedPrompt);
    setCopied(true);
    success('Copied to clipboard!', 'Ready to paste into your target model.');
    setTimeout(() => setCopied(false), 2000);
  };

  // Refine Prompt
  const handleRefine = async () => {
    if (!refinementInput.trim() || !generatedPrompt) return;
    setIsRefining(true);

    try {
      const refined = await PromptGenerationService.refine(generatedPrompt, refinementInput.trim());
      setGeneratedPrompt(refined);
      setRefinementInput('');
      setThinkingTrace((prev) => [
        ...prev,
        `Applied refinement directive: "${refinementInput.trim()}".`,
      ]);
      success('Prompt Refined!', 'Applied changes to your active prompt.');
    } catch (err: any) {
      error('Refinement failed', err.message);
    } finally {
      setIsRefining(false);
    }
  };

  // Export File
  const handleExport = (format: 'md' | 'txt' | 'json') => {
    if (!generatedPrompt) return;

    let content = generatedPrompt;
    let mime = 'text/plain';
    let filename = `${(generatedTitle || 'promptiva-prompt').toLowerCase().replace(/\s+/g, '-')}.${format}`;

    if (format === 'json') {
      content = JSON.stringify(
        {
          title: generatedTitle,
          category: selectedCategory,
          subcategory: selectedSubcategory,
          targetAI: selectedTarget,
          qualityScore,
          estimatedTokens,
          modelUsed,
          requirement,
          prompt: generatedPrompt,
          createdAt: new Date().toISOString(),
        },
        null,
        2
      );
      mime = 'application/json';
    } else if (format === 'md') {
      content = `# ${generatedTitle}\n\n**Category**: ${selectedCategory} | **Target AI**: ${selectedTarget} | **Quality Score**: ${qualityScore}/100\n\n---\n\n${generatedPrompt}`;
      mime = 'text/markdown';
    }

    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    success('File Exported', `Saved as ${filename}`);
  };

  // Create Project inline
  const handleCreateProject = () => {
    if (!newProjectName.trim()) return;
    const created = PromptStorageService.createProject({
      name: newProjectName.trim(),
    });
    setProjects(PromptStorageService.getProjects());
    setSelectedProjectId(created.id);
    setNewProjectName('');
    setShowNewProjectInput(false);
    success('Project Created', `Assigned to ${created.name}`);
  };

  const handleClear = () => {
    setRequirement('');
    setGeneratedTitle('');
    setGeneratedPrompt('');
    setActivePromptId(null);
    setActivePrompt(null);
    setThinkingTrace([]);
    setVersions([]);
    setCurrentVersion(null);
    onClearLoadedPrompt?.();
    info('Workspace Cleared', 'Ready for your next idea.');
  };

  const handleOptimize = async (action: string) => {
    if (!activePrompt) return;
    setIsOptimizing(true);
    try {
      const response = await PromptOptimizationService.optimize({
        promptId: activePrompt.id,
        originalContent: generatedPrompt,
        action,
        category: selectedCategory,
        targetAi: selectedTarget,
      });
      
      setGeneratedPrompt(response.optimizedPrompt);
      setQualityScore(response.qualityScore);
      setSubScores(response.subScores);
      setWarnings(response.warnings);
      setThinkingTrace(response.thinkingTrace);
      
      // Save the updated prompt content locally
      const updated = { ...activePrompt, content: response.optimizedPrompt, qualityScore: response.qualityScore, subScores: response.subScores, warnings: response.warnings };
      setActivePrompt(updated);
      PromptStorageService.savePrompt(updated);
      
      // Track version
      const v = PromptVersionService.addVersion(updated, response.changeSummary || `Optimized: ${action}`, 'ai_optimization');
      const allV = PromptVersionService.getVersionsForPrompt(updated.id);
      setVersions(allV);
      setCurrentVersion(v);
      
      success('Prompt Optimized', response.changeSummary);
    } catch (err: any) {
      error('Optimization Failed', err.message);
    } finally {
      setIsOptimizing(false);
    }
  };

  const handleRestoreVersion = (versionId: string) => {
    if (!activePrompt) return;
    const v = PromptVersionService.restoreVersion(activePrompt.id, versionId);
    if (v) {
      setGeneratedPrompt(v.content);
      setQualityScore(v.qualityScore || 0);
      setSubScores(v.subScores || {});
      setWarnings(v.warnings || []);
      
      const updated = { ...activePrompt, content: v.content, qualityScore: v.qualityScore, subScores: v.subScores, warnings: v.warnings };
      setActivePrompt(updated);
      PromptStorageService.savePrompt(updated);
      
      const newV = PromptVersionService.addVersion(updated, `Restored version ${v.versionNumber}`, 'user_edit');
      const allV = PromptVersionService.getVersionsForPrompt(updated.id);
      setVersions(allV);
      setCurrentVersion(newV);
      
      success('Version Restored', `Safely created a new state from v${v.versionNumber}`);
    }
  };

  return (
    <div id="prompt-workspace" className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6">
      {/* Workspace Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-neutral-200 dark:border-neutral-800">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-neutral-900 dark:text-neutral-100 font-display">
              Prompt Workspace
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border border-blue-200/60 dark:border-blue-800/60">
              Phase 1 Live
            </span>
          </div>
          <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 mt-0.5">
            Describe your requirement, configure parameters, and receive an optimized multi-model prompt blueprint.
          </p>
        </div>

        {/* Mode Toggle & Clear Button */}
        <div className="flex items-center gap-2.5">
          <div className="flex items-center p-1 rounded-xl bg-neutral-100 dark:bg-neutral-800 text-xs font-medium">
            <button
              type="button"
              onClick={() => setPromptMode('simple')}
              className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                promptMode === 'simple'
                  ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white shadow-2xs font-semibold'
                  : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-white'
              }`}
            >
              Simple
            </button>
            <button
              type="button"
              onClick={() => setPromptMode('advanced')}
              className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                promptMode === 'advanced'
                  ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white shadow-2xs font-semibold'
                  : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-white'
              }`}
            >
              Advanced
            </button>
          </div>

          <button
            type="button"
            onClick={handleClear}
            className="p-2 rounded-xl text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
            title="Clear workspace"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Dynamic Layout */}
      {!activePrompt ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* ================= LEFT COLUMN: INPUT & CONTROLS ================= */}
          <div className="lg:col-span-5 space-y-5">
          {/* Main Idea Input Card */}
          <div className="p-5 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <label
                htmlFor="workspace-idea-input"
                className="text-xs font-bold uppercase tracking-wider text-neutral-700 dark:text-neutral-300 flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                <span>Your Idea or Requirement</span>
              </label>
              <div className="text-[11px] text-neutral-400 font-mono">
                {requirement.length} chars • {requirement.split(/\s+/).filter(Boolean).length} words
              </div>
            </div>

            <textarea
              id="workspace-idea-input"
              rows={6}
              value={requirement}
              onChange={(e) => setRequirement(e.target.value)}
              placeholder="Describe what you want to build or create in simple natural language...&#10;&#10;e.g., 'A luxury watch brand website with editorial typography and online booking'&#10;or 'A high-end commercial photo of a perfume bottle on marble with morning sunlight'..."
              className="w-full p-3.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50/50 dark:bg-neutral-800/50 text-sm sm:text-base text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all resize-y leading-relaxed"
            />

            {/* Category & Subcategory Selectors */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div>
                <label className="block text-xs font-semibold text-neutral-600 dark:text-neutral-400 mb-1.5">
                  Category
                </label>
                <select
                  id="category-selector"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-xs font-medium text-neutral-800 dark:text-neutral-200 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.name}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-600 dark:text-neutral-400 mb-1.5">
                  Subcategory
                </label>
                <select
                  id="subcategory-selector"
                  value={selectedSubcategory}
                  onChange={(e) => setSelectedSubcategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-xs font-medium text-neutral-800 dark:text-neutral-200 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                >
                  {currentCategoryData?.subcategories.map((sub) => (
                    <option key={sub} value={sub}>
                      {sub}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Target AI Selector */}
            <div>
              <label className="block text-xs font-semibold text-neutral-600 dark:text-neutral-400 mb-1.5">
                Target AI Architecture
              </label>
              <select
                id="target-ai-selector"
                value={selectedTarget}
                onChange={(e) => setSelectedTarget(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-xs font-medium text-neutral-800 dark:text-neutral-200 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
              >
                {AI_TARGETS.map((t) => (
                  <option key={t.id} value={t.name}>
                    {t.name} ({t.badge})
                  </option>
                ))}
              </select>
            </div>

            {/* Project Folder Assignment */}
            <div className="pt-2 border-t border-neutral-100 dark:border-neutral-800">
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-neutral-600 dark:text-neutral-400">
                  Assign to Project Folder
                </label>
                <button
                  type="button"
                  onClick={() => setShowNewProjectInput(!showNewProjectInput)}
                  className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                >
                  {showNewProjectInput ? 'Cancel' : '+ New Folder'}
                </button>
              </div>

              {showNewProjectInput ? (
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={newProjectName}
                    onChange={(e) => setNewProjectName(e.target.value)}
                    placeholder="Folder name (e.g. My Campaign)"
                    className="flex-1 px-3 py-1.5 text-xs rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800"
                  />
                  <button
                    type="button"
                    onClick={handleCreateProject}
                    className="px-3 py-1.5 text-xs font-semibold bg-blue-600 text-white rounded-xl hover:bg-blue-700 cursor-pointer"
                  >
                    Add
                  </button>
                </div>
              ) : (
                <select
                  id="project-selector"
                  value={selectedProjectId}
                  onChange={(e) => setSelectedProjectId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-xs font-medium text-neutral-800 dark:text-neutral-200 focus:outline-none"
                >
                  <option value="">No Project (General Library)</option>
                  {projects.map((proj) => (
                    <option key={proj.id} value={proj.id}>
                      📁 {proj.name} ({proj.promptCount} prompts)
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Advanced Options Accordion */}
            {promptMode === 'advanced' && (
              <div className="pt-2 border-t border-neutral-100 dark:border-neutral-800">
                <button
                  type="button"
                  id="advanced-options-toggle"
                  onClick={() => setIsAdvancedOpen(!isAdvancedOpen)}
                  className="w-full flex items-center justify-between text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white py-1 cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <Sliders className="w-3.5 h-3.5" />
                    <span>Advanced Engineering Options</span>
                  </div>
                  {isAdvancedOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>

                {isAdvancedOpen && (
                  <div className="pt-3 space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-neutral-500 mb-1">
                          Output Language
                        </label>
                        <select
                          value={language}
                          onChange={(e) => setLanguage(e.target.value)}
                          className="w-full px-2.5 py-1.5 text-xs rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-850"
                        >
                          <option>English</option>
                          <option>Spanish</option>
                          <option>French</option>
                          <option>German</option>
                          <option>Japanese</option>
                          <option>Chinese</option>
                          <option>Portuguese</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-neutral-500 mb-1">
                          Tone
                        </label>
                        <select
                          value={tone}
                          onChange={(e) => setTone(e.target.value)}
                          className="w-full px-2.5 py-1.5 text-xs rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-850"
                        >
                          <option>Professional</option>
                          <option>Technical</option>
                          <option>Creative</option>
                          <option>Minimalist</option>
                          <option>Direct</option>
                          <option>Conversational</option>
                          <option>Academic</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-neutral-500 mb-1">
                          Style
                        </label>
                        <select
                          value={style}
                          onChange={(e) => setStyle(e.target.value)}
                          className="w-full px-2.5 py-1.5 text-xs rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-850"
                        >
                          <option>Structured</option>
                          <option>Step-by-Step</option>
                          <option>Role-Based</option>
                          <option>Master Prompt</option>
                          <option>Detailed Specification</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-neutral-500 mb-1">
                          Detail Level
                        </label>
                        <select
                          value={detailLevel}
                          onChange={(e) => setDetailLevel(e.target.value)}
                          className="w-full px-2.5 py-1.5 text-xs rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-850"
                        >
                          <option>Comprehensive</option>
                          <option>Production-Grade</option>
                          <option>Balanced</option>
                          <option>Concise</option>
                        </select>
                      </div>
                    </div>

                    {/* High-Thinking Toggle with gemini-3.1-pro-preview highlighting */}
                    <div className="p-3 rounded-xl bg-gradient-to-r from-blue-50/60 to-indigo-50/60 dark:from-blue-950/40 dark:to-indigo-950/40 border border-blue-200/80 dark:border-blue-800/80 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <BrainCircuit className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                        <div>
                          <p className="text-xs font-bold text-neutral-900 dark:text-neutral-100">
                            High-Thinking Deep Reasoning
                          </p>
                          <p className="text-[10px] text-neutral-500 dark:text-neutral-400">
                            Powered by Gemini 3.1 Pro Preview (ThinkingLevel.HIGH)
                          </p>
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        id="thinking-mode-toggle"
                        checked={thinkingMode}
                        onChange={(e) => setThinkingMode(e.target.checked)}
                        className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500 cursor-pointer"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* GENERATE BUTTON */}
            <button
              type="button"
              id="generate-prompt-btn"
              onClick={handleGenerate}
              disabled={isGenerating}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 active:from-blue-800 active:to-indigo-800 text-white font-bold text-sm shadow-md shadow-blue-500/25 transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>{showIntelligencePanel ? 'Awaiting Input...' : analysisResult && !showIntelligencePanel ? 'Engineering Prompt...' : 'Analyzing Idea & Intent...'}</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Generate Optimized Prompt</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* ================= RIGHT COLUMN: OUTPUT & ACTIONS ================= */}
        <div className="lg:col-span-7 space-y-4">
          <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-xs flex flex-col justify-between min-h-[580px]">
            {/* Output Header */}
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-neutral-100 dark:border-neutral-800">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300">
                      {selectedCategory}
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300">
                      {selectedTarget}
                    </span>
                    {qualityScore > 0 && (
                      <span 
                        className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 cursor-help"
                        title={Object.entries(subScores).map(([k, v]) => `${k.charAt(0).toUpperCase() + k.slice(1)}: ${v}`).join('\n')}
                      >
                        ★ {qualityScore}/100 Quality
                      </span>
                    )}
                    {estimatedTokens > 0 && (
                      <span className="text-[10px] text-neutral-400 font-mono">
                        ~{estimatedTokens} tokens
                      </span>
                    )}
                  </div>
                  <h2 className="text-base sm:text-lg font-bold text-neutral-900 dark:text-neutral-100 tracking-tight truncate">
                    {generatedTitle || 'Your Optimized Prompt Will Appear Here'}
                  </h2>
                </div>

                {/* Top Actions: Copy, Fav, Save */}
                {generatedPrompt && (
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      id="output-copy-btn"
                      onClick={handleCopy}
                      className="px-3 py-1.5 rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-100 dark:bg-blue-950/60 dark:text-blue-300 dark:hover:bg-blue-900 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copied ? 'Copied' : 'Copy'}</span>
                    </button>
                    <button
                      type="button"
                      id="output-fav-btn"
                      onClick={handleToggleFavorite}
                      className="p-1.5 rounded-xl hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-400 hover:text-amber-500 transition-colors cursor-pointer"
                      title={isFavorite ? 'Unfavorite' : 'Favorite'}
                    >
                      <Star
                        className={`w-4 h-4 ${isFavorite ? 'fill-amber-400 text-amber-400' : ''}`}
                      />
                    </button>
                    <button
                      type="button"
                      id="output-save-btn"
                      onClick={handleSaveToLibrary}
                      className="px-3 py-1.5 rounded-xl bg-neutral-900 text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-100 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Bookmark className="w-3.5 h-3.5" />
                      <span>{activePromptId ? 'Update' : 'Save'}</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Thinking Trace Accordion */}
              {thinkingTrace.length > 0 && (
                <div className="my-3 rounded-xl bg-neutral-50 dark:bg-neutral-850/50 border border-neutral-200/80 dark:border-neutral-800/80 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setIsThinkingOpen(!isThinkingOpen)}
                    className="w-full px-3.5 py-2 text-left flex items-center justify-between text-xs font-semibold text-neutral-600 dark:text-neutral-300 cursor-pointer"
                  >
                    <div className="flex items-center gap-2">
                      <BrainCircuit className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                      <span>Deep Reasoning Thinking Trace ({thinkingTrace.length} steps)</span>
                    </div>
                    {isThinkingOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </button>

                  {isThinkingOpen && (
                    <div className="px-3.5 pb-3 space-y-1 text-xs text-neutral-600 dark:text-neutral-400 border-t border-neutral-100 dark:border-neutral-800 pt-2 font-mono">
                      {thinkingTrace.map((step, idx) => (
                        <div key={idx} className="flex items-start gap-2">
                          <span className="text-blue-500 font-bold">›</span>
                          <span>{step}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Warnings and Subscores */}
              {warnings && warnings.length > 0 && (
                <div className="my-3 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50">
                  <p className="text-xs font-bold text-amber-800 dark:text-amber-500 mb-1 flex items-center gap-1.5">
                    <span className="w-4 h-4 flex items-center justify-center rounded-full bg-amber-200 dark:bg-amber-900 text-amber-700 dark:text-amber-400 text-[10px]">!</span>
                    Intelligence Engine Warnings
                  </p>
                  <ul className="text-[11px] text-amber-700 dark:text-amber-400/90 space-y-1 ml-5 list-disc">
                    {warnings.map((w, i) => <li key={i}>{w}</li>)}
                  </ul>
                </div>
              )}

              {/* Prompt Output Canvas */}
              <div className="relative mt-3">
                {generatedPrompt ? (
                  isEditingOutput ? (
                    <textarea
                      id="output-edit-textarea"
                      rows={14}
                      value={generatedPrompt}
                      onChange={(e) => setGeneratedPrompt(e.target.value)}
                      className="w-full p-4 rounded-xl font-mono text-xs sm:text-sm bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 border border-neutral-300 dark:border-neutral-700 focus:outline-none focus:ring-2 focus:ring-blue-500/30 leading-relaxed"
                    />
                  ) : (
                    <div
                      id="output-content-display"
                      className="w-full p-4 sm:p-5 rounded-xl font-mono text-xs sm:text-sm bg-neutral-950 text-neutral-200 border border-neutral-800 leading-relaxed max-h-[380px] overflow-y-auto whitespace-pre-wrap selection:bg-blue-600 selection:text-white"
                    >
                      {generatedPrompt}
                    </div>
                  )
                ) : (
                  <div className="py-24 text-center text-neutral-400 dark:text-neutral-500 border border-dashed border-neutral-200 dark:border-neutral-800 rounded-xl">
                    <Sparkles className="w-8 h-8 mx-auto mb-2 opacity-40 text-blue-500" />
                    <p className="text-sm font-semibold text-neutral-700 dark:text-neutral-300">
                      Workspace Ready
                    </p>
                    <p className="text-xs text-neutral-400 max-w-xs mx-auto mt-1">
                      Enter your concept in the left panel and click &ldquo;Generate Optimized Prompt&rdquo; to begin.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Actions Bar & Prompt Refinement */}
            {generatedPrompt && (
              <div className="pt-4 mt-4 border-t border-neutral-100 dark:border-neutral-800 space-y-3">
                {/* Natural Language Refinement Input */}
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    id="prompt-refinement-input"
                    value={refinementInput}
                    onChange={(e) => setRefinementInput(e.target.value)}
                    placeholder="Refine prompt (e.g. 'Make it more concise' or 'Add strict TypeScript interfaces')..."
                    className="flex-1 px-3.5 py-2 text-xs rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50/50 dark:bg-neutral-800/50 text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                  />
                  <button
                    type="button"
                    id="refine-submit-btn"
                    onClick={handleRefine}
                    disabled={isRefining || !refinementInput.trim()}
                    className="px-3.5 py-2 text-xs font-semibold rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white transition-colors cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
                  >
                    {isRefining ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Send className="w-3.5 h-3.5" />
                    )}
                    <span>Refine</span>
                  </button>
                </div>

                {/* Footer Controls: Edit toggle + Export buttons */}
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setIsEditingOutput(!isEditingOutput)}
                    className="inline-flex items-center gap-1 text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white transition-colors cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>{isEditingOutput ? 'Done Editing' : 'Edit Text'}</span>
                  </button>

                  {/* Export Options */}
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-neutral-400">Export:</span>
                    <button
                      type="button"
                      onClick={() => handleExport('md')}
                      className="px-2.5 py-1 rounded-md bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-300 transition-colors cursor-pointer"
                    >
                      .MD
                    </button>
                    <button
                      type="button"
                      onClick={() => handleExport('txt')}
                      className="px-2.5 py-1 rounded-md bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-300 transition-colors cursor-pointer"
                    >
                      .TXT
                    </button>
                    <button
                      type="button"
                      onClick={() => handleExport('json')}
                      className="px-2.5 py-1 rounded-md bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-300 transition-colors cursor-pointer"
                    >
                      .JSON
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start h-[calc(100vh-140px)]">
          {/* ================= LEFT COLUMN: PROMPT EDITOR ================= */}
          <div className="lg:col-span-8 flex flex-col h-full space-y-4">
            <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-xs flex flex-col flex-1 h-full min-h-[580px]">
              {/* Output Header */}
              <div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-neutral-100 dark:border-neutral-800">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300">
                        {selectedCategory}
                      </span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300">
                        {selectedTarget}
                      </span>
                      {qualityScore > 0 && (
                        <span 
                          className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 cursor-help"
                          title={Object.entries(subScores).map(([k, v]) => `${k.charAt(0).toUpperCase() + k.slice(1)}: ${v}`).join('\n')}
                        >
                          ★ {qualityScore}/100 Quality
                        </span>
                      )}
                      {estimatedTokens > 0 && (
                        <span className="text-[10px] text-neutral-400 font-mono">
                          ~{estimatedTokens} tokens
                        </span>
                      )}
                    </div>
                    <h2 className="text-base sm:text-lg font-bold text-neutral-900 dark:text-neutral-100 tracking-tight truncate">
                      {generatedTitle || 'Your Optimized Prompt'}
                    </h2>
                  </div>

                  {/* Top Actions: Copy, Fav, Save */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      id="output-copy-btn"
                      onClick={handleCopy}
                      className="px-3 py-1.5 rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-100 dark:bg-blue-950/60 dark:text-blue-300 dark:hover:bg-blue-900 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copied ? 'Copied' : 'Copy'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleToggleFavorite}
                      className={`p-1.5 rounded-xl transition-colors cursor-pointer ${
                        isFavorite
                          ? 'bg-amber-50 text-amber-500 hover:bg-amber-100 dark:bg-amber-950/30 dark:hover:bg-amber-900/50'
                          : 'bg-neutral-50 text-neutral-400 hover:text-neutral-600 hover:bg-neutral-100 dark:bg-neutral-800 dark:hover:text-neutral-300 dark:hover:bg-neutral-700'
                      }`}
                      title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                    >
                      <Star className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Output Content Area */}
              <div className="flex-1 min-h-0 relative mt-4">
                {isOptimizing ? (
                   <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/80 dark:bg-neutral-900/80 backdrop-blur-sm z-10 rounded-xl">
                      <RefreshCw className="w-8 h-8 animate-spin text-blue-600 mb-3" />
                      <p className="text-sm font-bold text-neutral-700 dark:text-neutral-300">Optimizing Prompt...</p>
                   </div>
                ) : null}
                <div className="h-full rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#1e1e1e] overflow-hidden focus-within:ring-2 focus-within:ring-blue-500/50 transition-shadow">
                  {isEditingOutput ? (
                    <StructuredPromptEditor
                      value={generatedPrompt}
                      onChange={setGeneratedPrompt}
                    />
                  ) : (
                    <div className="w-full h-full p-4 overflow-y-auto text-sm font-mono text-neutral-800 dark:text-neutral-200 whitespace-pre-wrap">
                      {generatedPrompt}
                    </div>
                  )}
                </div>
              </div>

              {/* Editor Bottom Actions */}
              <div className="flex items-center justify-between pt-4 mt-4 border-t border-neutral-100 dark:border-neutral-800">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsEditingOutput(!isEditingOutput)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                      isEditingOutput
                        ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400'
                        : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-700'
                    }`}
                  >
                    {isEditingOutput ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Edit3 className="w-3.5 h-3.5" />}
                    <span>{isEditingOutput ? 'Done Editing' : 'Manual Edit'}</span>
                  </button>

                  <div className="relative group">
                    <button className="px-3 py-1.5 rounded-lg bg-neutral-100 text-neutral-700 hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-700 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer">
                      <Download className="w-3.5 h-3.5" />
                      <span>Export</span>
                    </button>
                    <div className="absolute bottom-full left-0 mb-1 w-32 bg-white dark:bg-neutral-800 rounded-xl shadow-lg border border-neutral-200 dark:border-neutral-700 overflow-hidden opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-20">
                      <button onClick={() => handleExport('txt')} className="w-full px-4 py-2 text-left text-xs font-medium text-neutral-700 hover:bg-neutral-50 dark:text-neutral-300 dark:hover:bg-neutral-700 cursor-pointer">Export .txt</button>
                      <button onClick={() => handleExport('md')} className="w-full px-4 py-2 text-left text-xs font-medium text-neutral-700 hover:bg-neutral-50 dark:text-neutral-300 dark:hover:bg-neutral-700 cursor-pointer">Export .md</button>
                      <button onClick={() => handleExport('json')} className="w-full px-4 py-2 text-left text-xs font-medium text-neutral-700 hover:bg-neutral-50 dark:text-neutral-300 dark:hover:bg-neutral-700 cursor-pointer">Export JSON</button>
                    </div>
                  </div>
                </div>

                {/* Intelligent Refinement Box */}
                <div className="relative flex-1 max-w-sm ml-4">
                  <input
                    type="text"
                    value={refinementInput}
                    onChange={(e) => setRefinementInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                         handleOptimize(`Refine: ${refinementInput}`);
                         setRefinementInput('');
                      }
                    }}
                    placeholder="e.g. 'Make it shorter' or 'Add TypeScript'"
                    className="w-full pl-9 pr-4 py-1.5 rounded-full border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-xs text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition-all"
                  />
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-blue-500">
                    <Sparkles className="w-3.5 h-3.5" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ================= RIGHT COLUMN: PROMPT STUDIO CONTROLS ================= */}
          <div className="lg:col-span-4 h-full">
            <PromptStudioSidebar
              prompt={activePrompt}
              currentVersion={currentVersion}
              versions={versions}
              onOptimize={handleOptimize}
              onRestoreVersion={handleRestoreVersion}
              isOptimizing={isOptimizing}
            />
          </div>
        </div>
      )}
      
      {/* Phase 2: Intelligence Panel */}
      <AnimatePresence>
        {showIntelligencePanel && analysisResult && (
          <IntelligencePanel
            analysis={analysisResult}
            onAnswer={handleIntelligenceAnswer}
            onSkip={handleIntelligenceSkip}
            onCancel={() => {
              setShowIntelligencePanel(false);
              setIsGenerating(false);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
};
