import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BrainCircuit, Check, X, ArrowRight, ChevronRight, HelpCircle } from 'lucide-react';
import { RequirementAnalysis } from '../../services/PromptGenerationService';

interface IntelligencePanelProps {
  analysis: RequirementAnalysis;
  onAnswer: (answers: Record<string, string>) => void;
  onSkip: () => void;
  onCancel: () => void;
}

export const IntelligencePanel: React.FC<IntelligencePanelProps> = ({
  analysis,
  onAnswer,
  onSkip,
  onCancel,
}) => {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [currentStep, setCurrentStep] = useState(0);

  const questions = analysis.questions || [];
  const isFinished = currentStep >= questions.length;
  
  const handleNext = () => {
    if (currentStep < questions.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      onAnswer(answers);
    }
  };

  const handleSetAnswer = (id: string, value: string) => {
    setAnswers(prev => ({ ...prev, [id]: value }));
  };

  const currentQ = questions[currentStep];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        className="w-full max-w-lg bg-white dark:bg-neutral-900 rounded-3xl shadow-2xl border border-neutral-200 dark:border-neutral-800 overflow-hidden"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3 text-white">
            <div className="p-2 rounded-xl bg-white/20">
              <BrainCircuit className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-lg">Promptiva Intelligence</h3>
              <p className="text-xs text-blue-100 font-medium">
                {analysis.detectedCategory} {analysis.detectedSubcategory ? `• ${analysis.detectedSubcategory}` : ''}
              </p>
            </div>
          </div>
          <button
            onClick={onCancel}
            className="p-1.5 text-white/70 hover:text-white bg-white/10 hover:bg-white/20 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Missing Info / Assumptions Summary (Only on first step) */}
        {currentStep === 0 && (analysis.missingRequirements?.length || analysis.assumptions?.length) ? (
          <div className="px-6 pt-5 pb-3">
            <p className="text-sm text-neutral-600 dark:text-neutral-400 mb-2">
              We need a few more details to engineer the perfect prompt for this idea.
            </p>
            
            {analysis.assumptions && analysis.assumptions.length > 0 && (
              <div className="mb-3 p-3 rounded-xl bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/50">
                <p className="text-xs font-bold text-blue-800 dark:text-blue-300 mb-1 flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5" /> Safe Assumptions Made
                </p>
                <ul className="text-[11px] text-blue-700 dark:text-blue-400 space-y-1">
                  {analysis.assumptions.map((a, i) => (
                    <li key={i}>• {a.field}: <span className="font-semibold">{a.assumed_value}</span></li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ) : <div className="pt-6" />}

        {/* Question Area */}
        {currentQ ? (
          <div className="px-6 pb-6">
            <div className="flex items-start gap-3 mb-4">
              <div className="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 mt-0.5">
                <HelpCircle className="w-3.5 h-3.5" />
              </div>
              <div>
                <h4 className="text-base font-bold text-neutral-900 dark:text-neutral-100">
                  {currentQ.question}
                </h4>
                <p className="text-xs text-neutral-500 mt-1">
                  Question {currentStep + 1} of {questions.length}
                </p>
              </div>
            </div>

            <div className="mt-4 pl-9">
              {(currentQ.type === 'single_select' || currentQ.type === 'multi_select') && currentQ.options ? (
                <div className="flex flex-wrap gap-2">
                  {currentQ.options.map(opt => {
                    const isSelected = answers[currentQ.id] === opt;
                    return (
                      <button
                        key={opt}
                        onClick={() => handleSetAnswer(currentQ.id, opt)}
                        className={`px-3.5 py-2 text-sm font-medium rounded-xl border transition-all cursor-pointer ${
                          isSelected 
                            ? 'bg-blue-50 dark:bg-blue-900/40 border-blue-600 text-blue-700 dark:text-blue-300 shadow-sm' 
                            : 'bg-white dark:bg-neutral-800 border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:border-neutral-400'
                        }`}
                      >
                        {opt}
                      </button>
                    )
                  })}
                </div>
              ) : (
                <input
                  type="text"
                  value={answers[currentQ.id] || ''}
                  onChange={(e) => handleSetAnswer(currentQ.id, e.target.value)}
                  placeholder="Type your answer..."
                  className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && answers[currentQ.id]) {
                      handleNext();
                    }
                  }}
                />
              )}
            </div>

            {/* Actions */}
            <div className="mt-8 pl-9 flex items-center justify-between">
              <button
                onClick={() => {
                  handleSetAnswer(currentQ.id, 'Skip');
                  handleNext();
                }}
                className="text-xs font-semibold text-neutral-500 hover:text-neutral-900 dark:hover:text-white transition-colors cursor-pointer"
              >
                Skip this question
              </button>
              
              <button
                onClick={handleNext}
                disabled={!answers[currentQ.id]}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold transition-all cursor-pointer ${
                  answers[currentQ.id] 
                    ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-md' 
                    : 'bg-neutral-200 dark:bg-neutral-800 text-neutral-400 cursor-not-allowed'
                }`}
              >
                {currentStep === questions.length - 1 ? 'Generate Prompt' : 'Next'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          <div className="px-6 pb-6 text-center">
            <p>Processing...</p>
          </div>
        )}
      </motion.div>
    </div>
  );
};
