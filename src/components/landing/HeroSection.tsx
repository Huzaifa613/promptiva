import React, { useState } from 'react';
import { ArrowRight, Sparkles, Copy, Check, Terminal, Cpu, Layers } from 'lucide-react';
import { motion } from 'motion/react';
import { useToast } from '../../context/ToastContext';

interface HeroSectionProps {
  onStartCreating: (initialIdea?: string) => void;
  onExploreTemplates: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onStartCreating,
  onExploreTemplates,
}) => {
  const { success } = useToast();
  const [copied, setCopied] = useState(false);
  const [previewTab, setPreviewTab] = useState<'prompt' | 'architecture'>('prompt');

  const sampleIdea = 'Create a premium clothing brand website.';

  const sampleGeneratedPrompt = `You are a Principal Creative Technologist & Lead Next.js Architect.

### 1. CORE MISSION
Engineer a high-converting, editorial luxury apparel e-commerce web platform for an avant-garde menswear line.

### 2. DESIGN SYSTEM & VISUAL IDENTITY
- **Palette**: Deep Obsidian (#0B0B0C), Warm Alabaster (#F7F6F2), Accent Burnished Copper (#B36D48).
- **Typography**: Display serif (Playfair/Canela) paired with geometric sans (Plus Jakarta Sans).
- **Interactions**: Micro-staggered fade-ups on hero scroll, magnetic button physics, seamless cart drawer.

### 3. TECHNICAL SPECIFICATIONS
- Next.js App Router with React Server Components.
- Tailored WCAG 2.1 AA contrast compliance and sub-second Largest Contentful Paint (LCP < 1.2s).
- Instant product filtering via URL searchParams without client hydration flicker.`;

  const handleCopySample = () => {
    navigator.clipboard.writeText(sampleGeneratedPrompt);
    setCopied(true);
    success('Sample prompt copied!', 'Paste into ChatGPT, Claude, or Gemini.');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section id="hero" className="relative pt-12 pb-20 sm:pt-20 sm:pb-28 overflow-hidden">
      {/* Background Subtle Ambience */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-gradient-to-b from-blue-500/10 via-indigo-500/5 to-transparent blur-3xl pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto space-y-6">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border border-blue-200/60 dark:border-blue-800/60 shadow-xs">
            <Sparkles className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            <span>One Idea. Every AI. Perfect Prompt.</span>
          </div>

          {/* Main Headline */}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-neutral-900 dark:text-white font-display leading-[1.12]">
            Turn Your Ideas Into <br />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-500">
              Perfect AI Prompts
            </span>
          </h1>

          {/* Supporting Text */}
          <p className="text-lg sm:text-xl text-neutral-600 dark:text-neutral-300 font-normal leading-relaxed max-w-2xl mx-auto">
            Describe what you want in simple, everyday language. Promptiva analyzes your intent, selects the optimal architecture, and transforms your idea into a professional, production-ready AI prompt tailored for any model.
          </p>

          {/* Action CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-2">
            <button
              type="button"
              id="hero-create-btn"
              onClick={() => onStartCreating(sampleIdea)}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 text-base font-semibold rounded-xl text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 shadow-md shadow-blue-500/25 hover:shadow-lg transition-all cursor-pointer"
            >
              <span>Create Your Prompt</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              id="hero-templates-btn"
              onClick={onExploreTemplates}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 text-base font-semibold rounded-xl text-neutral-700 dark:text-neutral-200 bg-neutral-100 hover:bg-neutral-200/80 dark:bg-neutral-800 dark:hover:bg-neutral-700/80 transition-all cursor-pointer"
            >
              Explore Templates
            </button>
          </div>
        </div>

        {/* Visual Product Transformation Preview */}
        <div className="mt-14 sm:mt-18 max-w-4xl mx-auto">
          <div className="relative rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white/90 dark:bg-neutral-900/90 shadow-2xl overflow-hidden backdrop-blur-md">
            {/* Window Title Bar */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50/80 dark:bg-neutral-900/80">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-rose-400/80" />
                <div className="w-3 h-3 rounded-full bg-amber-400/80" />
                <div className="w-3 h-3 rounded-full bg-emerald-400/80" />
                <span className="text-xs font-mono text-neutral-400 ml-2">promptiva.ai / live-engine-preview</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Engine Online
                </span>
              </div>
            </div>

            <div className="p-4 sm:p-6 space-y-6">
              {/* Step 1: User Idea Input */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">
                  <span>1. User Natural Language Idea</span>
                  <span className="text-blue-600 dark:text-blue-400 font-medium">Raw Input</span>
                </div>
                <div className="p-3.5 sm:p-4 rounded-xl bg-neutral-100 dark:bg-neutral-800/80 border border-neutral-200 dark:border-neutral-700/60 text-sm sm:text-base font-medium text-neutral-900 dark:text-neutral-100 flex items-center justify-between gap-4">
                  <span className="italic">“{sampleIdea}”</span>
                  <button
                    type="button"
                    onClick={() => onStartCreating(sampleIdea)}
                    className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline shrink-0 cursor-pointer"
                  >
                    Open in Workspace →
                  </button>
                </div>
              </div>

              {/* Step 2: Promptiva Analysis / Engine Indicator */}
              <div className="relative flex items-center justify-center my-2">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-dashed border-neutral-300 dark:border-neutral-800" />
                </div>
                <div className="relative inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs font-semibold shadow-md shadow-blue-500/20">
                  <Cpu className="w-3.5 h-3.5" />
                  <span>Promptiva Deep Reasoning Pipeline</span>
                </div>
              </div>

              {/* Step 3: Optimized AI Prompt Result */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">
                  <div className="flex items-center gap-2">
                    <span>3. Optimized Production-Ready Prompt</span>
                    <span className="px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 text-[10px] font-bold">
                      UNIVERSAL AI
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopySample}
                    className="inline-flex items-center gap-1 text-xs font-medium text-neutral-600 hover:text-neutral-900 dark:text-neutral-300 dark:hover:text-white transition-colors cursor-pointer"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'Copied' : 'Copy Prompt'}</span>
                  </button>
                </div>

                <div className="p-4 sm:p-5 rounded-xl bg-neutral-950 text-neutral-200 font-mono text-xs sm:text-sm leading-relaxed border border-neutral-800 max-h-60 overflow-y-auto whitespace-pre-wrap selection:bg-blue-600 selection:text-white">
                  {sampleGeneratedPrompt}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
