import React from 'react';
import { MessageSquareText, Cpu, CheckCircle2 } from 'lucide-react';

export const HowItWorksSection: React.FC = () => {
  const steps = [
    {
      step: '01',
      title: 'Describe Your Idea',
      description:
        'Explain what you want to build or generate in everyday natural language. No prompt engineering experience required.',
      icon: MessageSquareText,
      badge: 'Step 1',
    },
    {
      step: '02',
      title: 'Promptiva Understands It',
      description:
        'The deep reasoning engine analyzes your intent, selects key architectural constraints, and formats the structure for your target AI.',
      icon: Cpu,
      badge: 'Step 2',
    },
    {
      step: '03',
      title: 'Get Your Prompt',
      description:
        'Receive an institutional-grade, copy-ready prompt complete with persona framing, step-by-step logic, and negative constraints.',
      icon: CheckCircle2,
      badge: 'Step 3',
    },
  ];

  return (
    <section id="how-it-works" className="py-20 bg-white dark:bg-neutral-950 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400 mb-2">
            Simple 3-Step Process
          </h2>
          <p className="text-3xl sm:text-4xl font-extrabold tracking-tight text-neutral-900 dark:text-white font-display">
            How Promptiva Works
          </p>
          <p className="mt-3 text-base text-neutral-600 dark:text-neutral-400 leading-relaxed">
            From raw concept to optimized AI execution in seconds.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
          {steps.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="relative p-7 rounded-2xl bg-neutral-50/70 dark:bg-neutral-900/60 border border-neutral-200/80 dark:border-neutral-800/80 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <span className="text-3xl font-extrabold text-neutral-300 dark:text-neutral-700 font-display">
                      {item.step}
                    </span>
                    <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-500/20">
                      <Icon className="w-5 h-5" />
                    </div>
                  </div>
                  <h3 className="text-xl font-bold text-neutral-900 dark:text-neutral-100 tracking-tight mb-2.5">
                    {item.title}
                  </h3>
                  <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-neutral-200/60 dark:border-neutral-800/60">
                  <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                    {item.badge}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
