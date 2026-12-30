import { Prompt } from '../../types';

export interface LinterIssue {
  id: string;
  type: 'error' | 'warning' | 'info';
  category: 'clarity' | 'structure' | 'safety' | 'model-specific';
  message: string;
  suggestion?: string;
  line?: number;
}

export interface LinterResult {
  score: number; // 0-100
  issues: LinterIssue[];
}

export class PromptLinterService {
  /**
   * Analyzes a prompt and returns a linting report.
   * This is a client-side heuristics-based linter.
   */
  static lint(prompt: Prompt): LinterResult {
    const issues: LinterIssue[] = [];
    let score = 100;
    
    const content = prompt.content;
    const lowerContent = content.toLowerCase();

    // 1. Structure Checks
    if (!lowerContent.includes('role') && !lowerContent.includes('act as')) {
      issues.push({
        id: 'missing_role',
        type: 'warning',
        category: 'structure',
        message: 'No clear role or persona defined.',
        suggestion: 'Start with "Act as a [role]..." to give the AI context.'
      });
      score -= 10;
    }

    if (!lowerContent.includes('output') && !lowerContent.includes('format')) {
      issues.push({
        id: 'missing_format',
        type: 'warning',
        category: 'structure',
        message: 'No output format specified.',
        suggestion: 'Add a section like "Output Format: [JSON/Markdown/etc]".'
      });
      score -= 5;
    }

    // 2. Clarity Checks
    if (lowerContent.includes('maybe') || lowerContent.includes('sort of') || lowerContent.includes('kind of')) {
      issues.push({
        id: 'ambiguous_language',
        type: 'warning',
        category: 'clarity',
        message: 'Ambiguous language detected.',
        suggestion: 'Be highly specific. Instead of "maybe add", say "always include" or "do not include".'
      });
      score -= 5;
    }

    const sentences = content.split(/[.!?]+/).length;
    if (content.length > 500 && sentences < 3) {
      issues.push({
        id: 'run_on_sentences',
        type: 'warning',
        category: 'clarity',
        message: 'Very long, run-on sentences detected.',
        suggestion: 'Break your prompt down using bullet points or numbered lists.'
      });
      score -= 10;
    }

    // 3. Negative Constraint Checks
    if (lowerContent.includes('do not') || lowerContent.includes('never') || lowerContent.includes("don't")) {
      issues.push({
        id: 'negative_constraints',
        type: 'info',
        category: 'clarity',
        message: 'Using negative constraints ("do not").',
        suggestion: 'LLMs often perform better with positive constraints (tell it what to do instead of what not to do, if possible).'
      });
      score -= 2;
    }

    // 4. Model-Specific Checks
    if (prompt.aiTarget === 'Midjourney' || prompt.aiTarget === 'DALL-E 3') {
       if (content.length > 1000) {
         issues.push({
           id: 'too_long_for_image',
           type: 'error',
           category: 'model-specific',
           message: 'Prompt is too long for standard image generation models.',
           suggestion: 'Keep image prompts concise and keyword-focused.'
         });
         score -= 15;
       }
    } else if (content.length < 50) {
       issues.push({
         id: 'too_short',
         type: 'error',
         category: 'structure',
         message: 'Prompt is extremely short.',
         suggestion: 'Add context, role, task, and format for better results.'
       });
       score -= 20;
    }

    return {
      score: Math.max(0, score),
      issues
    };
  }
}
