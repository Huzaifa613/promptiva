import React from 'react';
import { AI_TARGETS } from '../../services/AIProviderService';
import { Sparkles, Cpu, Bot, Shield, Zap, Image, Video, Terminal, Globe, ArrowUpRight } from 'lucide-react';

interface SupportedAISectionProps {
  onSelectTarget: (targetName: string) => void;
}

export const SupportedAISection: React.FC<SupportedAISectionProps> = ({ onSelectTarget }) => {
  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'Sparkles':
        return <Sparkles className="w-5 h-5" />;
      case 'Cpu':
        return <Cpu className="w-5 h-5" />;
      case 'Bot':
        return <Bot className="w-5 h-5" />;
      case 'Shield':
        return <Shield className="w-5 h-5" />;
      case 'Zap':
        return <Zap className="w-5 h-5" />;
      case 'Image':
        return <Image className="w-5 h-5" />;
      case 'Video':
        return <Video className="w-5 h-5" />;
      case 'Terminal':
        return <Terminal className="w-5 h-5" />;
      default:
        return <Globe className="w-5 h-5" />;
    }
  };

  return (
    <section id="supported-ai" className="py-20 bg-white dark:bg-neutral-950 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400 mb-2">
            Multi-Provider Model Optimization
          </h2>
          <p className="text-3xl sm:text-4xl font-extrabold tracking-tight text-neutral-900 dark:text-white font-display">
            Supported AI Targets & Architectures
          </p>
          <p className="mt-3 text-base text-neutral-600 dark:text-neutral-400 leading-relaxed">
            Every AI has distinct strengths, token sensitivities, and syntax preferences. Promptiva formats your prompt specifically for each model family.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {AI_TARGETS.map((target) => (
            <div
              key={target.id}
              onClick={() => onSelectTarget(target.name)}
              className="p-6 rounded-2xl bg-neutral-50/70 dark:bg-neutral-900/60 border border-neutral-200/80 dark:border-neutral-800/80 hover:border-blue-400/60 dark:hover:border-blue-800 transition-all cursor-pointer group flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="w-11 h-11 rounded-xl bg-white dark:bg-neutral-800 shadow-xs flex items-center justify-center text-neutral-800 dark:text-neutral-200 group-hover:scale-105 transition-transform">
                    {getIcon(target.iconName)}
                  </div>
                  <span className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-neutral-200/70 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300">
                    {target.badge}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 mb-1.5">
                  <h3 className="text-base font-bold text-neutral-900 dark:text-neutral-100 tracking-tight">
                    {target.name}
                  </h3>
                  <ArrowUpRight className="w-4 h-4 text-neutral-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 opacity-0 group-hover:opacity-100 transition-all" />
                </div>

                <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed mb-4">
                  {target.description}
                </p>
              </div>

              <div className="pt-3 border-t border-neutral-200/60 dark:border-neutral-800/60 text-[11px] text-neutral-500 dark:text-neutral-400 flex items-center justify-between">
                <span>Best for:</span>
                <span className="font-medium text-neutral-700 dark:text-neutral-300 truncate max-w-[170px] text-right">
                  {target.recommendedFor}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
