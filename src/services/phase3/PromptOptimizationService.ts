export interface OptimizationRequest {
  promptId: string;
  originalContent: string;
  action: string;
  category: string;
  targetAi: string;
  additionalInstructions?: string;
  projectId?: string;
}

export interface OptimizationResponse {
  optimizedPrompt: string;
  qualityScore: number;
  subScores: Record<string, string>;
  warnings: string[];
  changeSummary: string;
  thinkingTrace: string[];
}

export class PromptOptimizationService {
  static async optimize(request: OptimizationRequest): Promise<OptimizationResponse> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 55000);

    try {
      const response = await fetch('/api/optimize-prompt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request),
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        if (err.error === 'AI_TIMEOUT') {
          throw new Error('Request timed out waiting for the AI response.');
        }
        throw new Error(err.error || 'Optimization failed');
      }

      return response.json();
    } catch (error: any) {
      clearTimeout(timeoutId);
      if (error.name === 'AbortError') {
        throw new Error('Request timed out waiting for the AI response.');
      }
      throw error;
    }
  }
}
