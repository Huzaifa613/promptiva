import { AITargetInfo, AITargetId } from '../types';

export const AI_TARGETS: AITargetInfo[] = [
  {
    id: 'auto',
    name: 'Auto Detect',
    badge: 'Smart Route',
    description: 'Promptiva automatically identifies the optimal model architecture and formats the prompt accordingly.',
    recommendedFor: 'Any general idea or mixed workflow',
    iconName: 'Sparkles',
    color: '#3B82F6',
  },
  {
    id: 'chatgpt',
    name: 'ChatGPT / OpenAI',
    badge: 'GPT-4o / o1 / o3',
    description: 'Optimized for OpenAI architectures with role framing, chain-of-thought cues, and strict markdown formatting.',
    recommendedFor: 'Reasoning, general chat, summarization, creative writing',
    iconName: 'Cpu',
    color: '#10A37F',
  },
  {
    id: 'gemini',
    name: 'Google Gemini',
    badge: 'Gemini 2.5 / 3.x',
    description: 'Tuned for Google Gemini with massive context windows, multimodal grounding, and schema-constrained outputs.',
    recommendedFor: 'Deep research, high thinking reasoning, multimodal analysis',
    iconName: 'Bot',
    color: '#1A73E8',
  },
  {
    id: 'claude',
    name: 'Anthropic Claude',
    badge: 'Claude 3.5 Sonnet / Opus',
    description: 'Uses XML tag framing (<context>, <instructions>, <thinking>) for nuanced tone and zero-hallucination compliance.',
    recommendedFor: 'Long-form writing, deep code analysis, nuanced tone',
    iconName: 'Shield',
    color: '#D97706',
  },
  {
    id: 'grok',
    name: 'xAI Grok',
    badge: 'Grok 2 / 3',
    description: 'Engineered for direct, unfiltered truth-seeking, mathematically rigorous reasoning, and sharp concise output.',
    recommendedFor: 'Real-time analysis, technical debate, candid critique',
    iconName: 'Zap',
    color: '#111827',
  },
  {
    id: 'image-ai',
    name: 'Image AI',
    badge: 'Midjourney / Flux / DALL-E',
    description: 'Formatted with camera lens focal lengths, cinematic lighting, negative weights, and compositional directives.',
    recommendedFor: 'Photorealism, UI concepts, illustrations, 3D renders',
    iconName: 'Image',
    color: '#8B5CF6',
  },
  {
    id: 'video-ai',
    name: 'Video AI',
    badge: 'Sora / Runway Gen-3 / Veo',
    description: 'Specifies camera angles, dynamic motion speed, lighting progression, pacing, and multi-shot storyboards.',
    recommendedFor: 'Cinematic clips, animated loops, commercial ads',
    iconName: 'Video',
    color: '#EC4899',
  },
  {
    id: 'coding-ai',
    name: 'Coding AI',
    badge: 'Cursor / Copilot / Claude Code',
    description: 'Optimized for IDE assistants with type safety, clean separation of concerns, unit test guidelines, and error boundaries.',
    recommendedFor: 'TypeScript, React, Python, full-stack architectures',
    iconName: 'Terminal',
    color: '#059669',
  },
  {
    id: 'universal',
    name: 'Universal LLM',
    badge: 'Any Foundation Model',
    description: 'Vendor-neutral prompt blueprint adhering to global AI prompting standards across all current and future models.',
    recommendedFor: 'Cross-platform workflows and future-proof prompts',
    iconName: 'Globe',
    color: '#4B5563',
  },
];

export class AIProviderService {
  static getAll(): AITargetInfo[] {
    return AI_TARGETS;
  }

  static getById(id: string): AITargetInfo | undefined {
    return AI_TARGETS.find((target) => target.id === id || target.name.toLowerCase() === id.toLowerCase());
  }

  static getTargetNames(): string[] {
    return AI_TARGETS.map((t) => t.name);
  }

  static suggestTargetForCategory(categoryId: string): AITargetInfo {
    switch (categoryId) {
      case 'image':
        return AI_TARGETS.find((t) => t.id === 'image-ai')!;
      case 'video':
        return AI_TARGETS.find((t) => t.id === 'video-ai')!;
      case 'coding':
        return AI_TARGETS.find((t) => t.id === 'coding-ai')!;
      case 'education':
      case 'business':
        return AI_TARGETS.find((t) => t.id === 'claude')!;
      default:
        return AI_TARGETS[0];
    }
  }
}
