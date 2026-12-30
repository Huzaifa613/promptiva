import { PromptTemplate, CategoryId } from '../types';

export const PROMPT_TEMPLATES: PromptTemplate[] = [
  {
    id: 'tpl-luxury-website',
    title: 'High-Converting Luxury Brand E-Commerce',
    description: 'Complete prompt for an editorial, high-ticket direct-to-consumer website with micro-interactions, dark/light palette, and Shopify/Next.js architecture.',
    category: 'website-apps',
    recommendedTarget: 'chatgpt',
    sampleRequirement: 'I want a modern luxury clothing brand e-commerce website with editorial typography, minimal product cards, smooth transitions, and a 3-step checkout flow.',
    tags: ['E-commerce', 'Luxury', 'UI/UX', 'Next.js'],
    popularity: 98,
  },
  {
    id: 'tpl-saas-dashboard',
    title: 'B2B SaaS Analytics & Telemetry Dashboard',
    description: 'Architecture and component design for an enterprise analytics dashboard with real-time graphs, team permissions, and metric summaries.',
    category: 'website-apps',
    recommendedTarget: 'coding-ai',
    sampleRequirement: 'Build a multi-tenant B2B SaaS dashboard for API usage telemetry, featuring interactive time-series charts, user tier badges, and filtering by endpoint.',
    tags: ['Dashboard', 'SaaS', 'Analytics', 'React'],
    popularity: 95,
  },
  {
    id: 'tpl-product-photography',
    title: 'Commercial Studio Product Photography',
    description: 'Ultra-detailed Midjourney/Flux prompt with 85mm lens, softbox lighting, matte reflection, and neutral aesthetic backdrop.',
    category: 'image',
    recommendedTarget: 'image-ai',
    sampleRequirement: 'A minimalist matte black luxury perfume bottle sitting on a textured travertine stone pedestal with warm diffused morning sunlight and subtle water droplets.',
    tags: ['Product', 'Photorealism', 'Studio', 'Lighting'],
    popularity: 99,
  },
  {
    id: 'tpl-cinematic-ad',
    title: '30-Second Cinematic Product Commercial',
    description: 'Video AI direction with camera movement (slow orbit, crane push), temporal lighting transitions, macro focus shifts, and sound cues.',
    category: 'video',
    recommendedTarget: 'video-ai',
    sampleRequirement: 'A cinematic 30-second teaser for an electric hypercar driving through a misty mountain pass at dusk, featuring sweeping drone shots and macro tire closeups.',
    tags: ['Commercial', 'Cinematic', 'Sora', 'Automotive'],
    popularity: 91,
  },
  {
    id: 'tpl-startup-pitch',
    title: 'YC-Style Seed Stage Investor Pitch Deck',
    description: '10-slide venture capital pitch deck outline covering problem, market size (TAM), proprietary tech moat, traction, and 18-month financial milestones.',
    category: 'business',
    recommendedTarget: 'claude',
    sampleRequirement: 'Create a persuasive Y-Combinator style 10-slide pitch deck for an AI-powered logistics routing optimization startup raising a $2M seed round.',
    tags: ['Pitch Deck', 'Startup', 'Investor', 'Strategy'],
    popularity: 94,
  },
  {
    id: 'tpl-fullstack-auth',
    title: 'Production REST/GraphQL API with Role-Based Access',
    description: 'Strict TypeScript Express/Node service specification with JWT refresh rotation, rate limiting, Zod validation, and PostgreSQL schema.',
    category: 'coding',
    recommendedTarget: 'coding-ai',
    sampleRequirement: 'Design a production-grade TypeScript authentication and authorization API service with role-based permissions (Admin, Manager, User), refresh tokens, and rate limiting.',
    tags: ['TypeScript', 'Auth', 'API', 'Security'],
    popularity: 97,
  },
  {
    id: 'tpl-seo-pillar',
    title: 'Comprehensive 3,000-Word SEO Pillar Article',
    description: 'Search-intent optimized pillar guide with structured H2/H3 hierarchy, key takeaways, FAQs for featured snippets, and conversational authority.',
    category: 'content',
    recommendedTarget: 'chatgpt',
    sampleRequirement: 'Write an authoritative in-depth 2,500 word pillar guide on "The Future of Autonomous AI Agents in Enterprise Software" optimized for organic search rankings.',
    tags: ['SEO', 'Content', 'Pillar Article', 'Long-form'],
    popularity: 92,
  },
  {
    id: 'tpl-interactive-lesson',
    title: 'Mastery-Based Technical Curriculum & Assessment',
    description: 'Pedagogically sound step-by-step curriculum with concept breakdowns, real-world analogies, coding challenges, and milestone quizzes.',
    category: 'education',
    recommendedTarget: 'gemini',
    sampleRequirement: 'Create a 4-week structured curriculum to teach distributed systems architecture to mid-level engineers, complete with weekly case studies and quiz questions.',
    tags: ['Curriculum', 'Education', 'STEM', 'Assessment'],
    popularity: 88,
  },
];

export class TemplateService {
  static getAll(): PromptTemplate[] {
    return PROMPT_TEMPLATES;
  }

  static getByCategory(category: CategoryId | string): PromptTemplate[] {
    if (!category || category === 'all') return PROMPT_TEMPLATES;
    return PROMPT_TEMPLATES.filter((t) => t.category === category);
  }

  static getById(id: string): PromptTemplate | undefined {
    return PROMPT_TEMPLATES.find((t) => t.id === id);
  }

  static search(query: string): PromptTemplate[] {
    const q = query.toLowerCase().trim();
    if (!q) return PROMPT_TEMPLATES;
    return PROMPT_TEMPLATES.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.tags.some((tag) => tag.toLowerCase().includes(q))
    );
  }
}
