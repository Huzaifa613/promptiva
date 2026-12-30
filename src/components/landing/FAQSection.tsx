import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const FAQSection: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    {
      q: 'What is Promptiva?',
      a: 'Promptiva is a universal AI prompt-generation platform. It takes your raw natural-language ideas (for software, images, marketing, video, business strategy, or education) and translates them into comprehensive, high-performance prompts engineered for specific AI models.',
    },
    {
      q: 'How is Promptiva different from normal prompting?',
      a: 'Most users prompt models with 1–2 vague sentences, resulting in generic or incomplete outputs. Promptiva deconstructs your objective into role framing, context anchors, design tokens, negative constraints, and step-by-step reasoning protocols that unlock the full analytical depth of foundation models.',
    },
    {
      q: 'Which AI platforms and model architectures are supported?',
      a: 'Promptiva formats prompts specifically for ChatGPT (GPT-4o/o1/o3), Google Gemini (2.5/3.x), Anthropic Claude (3.5 Sonnet/Opus), xAI Grok, Midjourney/Flux, Sora/Runway Gen-3, Cursor/Copilot, and Universal LLM blueprints.',
    },
    {
      q: 'Can I use generated prompts for commercial work and clients?',
      a: 'Yes, 100%. All prompts generated through Promptiva belong entirely to you with zero restrictions. You may deploy them in client deliverables, enterprise applications, creative productions, and automated workflows.',
    },
    {
      q: 'Is there a free version available?',
      a: 'Yes! Our Starter tier is free forever and includes 20 prompt generations each month across core domains with standard detail and output export.',
    },
    {
      q: 'How does High-Thinking Deep Reasoning mode work?',
      a: 'When High-Thinking is enabled, Promptiva invokes the latest high-capacity reasoning models (such as Google Gemini 3.1 Pro Preview with ThinkingLevel.HIGH) to formulate multi-step mental traces before generating the prompt. This ensures intricate edge cases, security considerations, and architectural requirements are meticulously covered.',
    },
    {
      q: 'Can I edit, refine, and organize my generated prompts?',
      a: 'Absolutely. The Prompt Workspace includes live prompt editing, copy-to-clipboard, markdown/text export, one-click prompt refinement with natural language directives, project folders, and persistent favorites.',
    },
  ];

  const toggle = (idx: number) => {
    setOpenIndex(openIndex === idx ? null : idx);
  };

  return (
    <section id="faq" className="py-20 bg-white dark:bg-neutral-950 transition-colors">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400 mb-2">
            Got Questions?
          </h2>
          <p className="text-3xl sm:text-4xl font-extrabold tracking-tight text-neutral-900 dark:text-white font-display">
            Frequently Asked Questions
          </p>
          <p className="mt-3 text-base text-neutral-600 dark:text-neutral-400 leading-relaxed">
            Everything you need to know about the Promptiva platform and prompt architecture.
          </p>
        </div>

        <div className="space-y-3.5">
          {faqs.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={idx}
                className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-900/40 overflow-hidden transition-colors"
              >
                <button
                  type="button"
                  onClick={() => toggle(idx)}
                  className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 cursor-pointer"
                >
                  <span className="text-base sm:text-lg font-semibold text-neutral-900 dark:text-neutral-100 tracking-tight">
                    {faq.q}
                  </span>
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center text-neutral-500 dark:text-neutral-400 transition-transform ${
                      isOpen ? 'rotate-180 bg-neutral-200/70 dark:bg-neutral-800 text-neutral-900 dark:text-white' : ''
                    }`}
                  >
                    <ChevronDown className="w-5 h-5" />
                  </div>
                </button>

                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <div className="px-5 pb-6 sm:px-6 sm:pb-6 text-sm sm:text-base text-neutral-600 dark:text-neutral-400 leading-relaxed border-t border-neutral-200/50 dark:border-neutral-800/50 pt-4">
                        {faq.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
