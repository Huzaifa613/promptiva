import React from 'react';
import { Sparkles, Brain, Layers, Cpu, History, RefreshCw } from 'lucide-react';

export const FeaturesSection: React.FC = () => {
  const features = [
    {
      icon: Sparkles,
      title: 'Universal Prompt Generation',
      description:
        'One seamless platform for websites, apps, photography, cinematic video, startup business plans, copywriting, and algorithms.',
    },
    {
      icon: Brain,
      title: 'Smart AI Understanding',
      description:
        'Promptiva translates unstructured natural language, extracts missing technical parameters, and frames the intent with high precision.',
    },
    {
      icon: Layers,
      title: 'Multiple Categories',
      description:
        'Over 8 core domains and 60+ specialized subcategories designed to expand dynamically without rigid frontend constraints.',
    },
    {
      icon: Cpu,
      title: 'AI Optimization',
      description:
        'Applies model-specific syntax—such as Claude XML framing, Midjourney parameter tags, and OpenAI reasoning instructions.',
    },
    {
      icon: History,
      title: 'Prompt History',
      description:
        'Track every generation event, review evolution over time, and easily promote draft iterations into your permanent library.',
    },
    {
      icon: RefreshCw,
      title: 'Prompt Improvement',
      description:
        'Refine existing prompts iteratively with natural language directives, tightening negative constraints or adjusting technical depth.',
    },
  ];

  return (
    <section id="features" className="py-20 bg-neutral-50/60 dark:bg-neutral-900/30 border-y border-neutral-200/80 dark:border-neutral-800/80 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400 mb-2">
            Engineered For Excellence
          </h2>
          <p className="text-3xl sm:text-4xl font-extrabold tracking-tight text-neutral-900 dark:text-white font-display">
            Everything You Need For Superior Prompts
          </p>
          <p className="mt-3 text-base text-neutral-600 dark:text-neutral-400 leading-relaxed">
            Eliminate trial-and-error prompting. Promptiva applies proven architectural principles to generate high-performing instructions every time.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {features.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="p-6 sm:p-7 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-xs hover:shadow-md hover:border-blue-200 dark:hover:border-blue-900/60 transition-all group"
              >
                <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-5 group-hover:scale-105 transition-transform">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-neutral-900 dark:text-neutral-100 tracking-tight mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
