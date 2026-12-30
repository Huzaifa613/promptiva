import { CategoryInfo, CategoryId } from '../types';

export const CATEGORIES: CategoryInfo[] = [
  {
    id: 'website-apps',
    name: 'Website & Apps',
    description: 'Landing pages, web applications, mobile interfaces, dashboards, and design systems.',
    iconName: 'Layout',
    subcategories: [
      'Website',
      'Landing Page',
      'E-commerce',
      'SaaS',
      'Web App',
      'Dashboard',
      'Admin Panel',
      'Portfolio',
      'Mobile App',
      'UI/UX',
    ],
  },
  {
    id: 'image',
    name: 'Image & Visuals',
    description: 'Photorealistic imagery, concept art, 3D renders, vector illustrations, and brand assets.',
    iconName: 'Image',
    subcategories: [
      'Product',
      'Character',
      'Advertisement',
      'Poster',
      'Thumbnail',
      'Logo Concept',
      'Illustration',
      '3D Render',
      'Photography',
      'Social Media Creative',
    ],
  },
  {
    id: 'video',
    name: 'Video & Motion',
    description: 'Cinematic storytelling, explainer scripts, short-form reels, and animation directions.',
    iconName: 'Video',
    subcategories: [
      'Advertisement',
      'Animation',
      'Cinematic',
      'Product Video',
      'Explainer',
      'YouTube',
      'TikTok/Reels',
      'Character Animation',
      'Story',
      'Promotional',
    ],
  },
  {
    id: 'business',
    name: 'Business & Strategy',
    description: 'Business plans, startup pitch decks, competitive intelligence, and pricing models.',
    iconName: 'Briefcase',
    subcategories: [
      'Business Idea',
      'Startup',
      'Business Plan',
      'Marketing Strategy',
      'Branding',
      'Product Management',
      'Sales Pitch',
      'Customer Research',
      'Competitor Analysis',
      'Pricing Model',
    ],
  },
  {
    id: 'content',
    name: 'Content & Copywriting',
    description: 'High-converting sales copy, editorial articles, email sequences, and SEO content.',
    iconName: 'FileText',
    subcategories: [
      'Blog Post',
      'Editorial Article',
      'Social Media Post',
      'Caption',
      'Email Newsletter',
      'Story Narrative',
      'Video Script',
      'Copywriting',
      'SEO Content',
      'Product Description',
    ],
  },
  {
    id: 'coding',
    name: 'Coding & Architecture',
    description: 'Full-stack applications, API specifications, database schemas, and clean refactoring.',
    iconName: 'Code',
    subcategories: [
      'Full-Stack App',
      'Backend API',
      'Database Schema',
      'Debugging & Audit',
      'Automation Script',
      'System Architecture',
      'Documentation',
      'Algorithms',
    ],
  },
  {
    id: 'education',
    name: 'Education & Research',
    description: 'Structured study guides, lesson plans, research synthesis, and quizzes.',
    iconName: 'GraduationCap',
    subcategories: [
      'Study Guide',
      'Structured Notes',
      'Quiz & Assessment',
      'Concept Explanation',
      'Academic Research',
      'Slide Presentation',
      'Learning Curriculum',
    ],
  },
  {
    id: 'other',
    name: 'Custom & Multimodal',
    description: 'Complex multi-step workflows, creative experiments, and domain-specific agents.',
    iconName: 'Sparkles',
    subcategories: [
      'Multi-Agent Workflow',
      'Data Analysis',
      'Legal & Compliance',
      'Creative Writing',
      'Custom Workflow',
    ],
  },
];

export class CategoryService {
  static getAll(): CategoryInfo[] {
    return CATEGORIES;
  }

  static getById(id: string): CategoryInfo | undefined {
    return CATEGORIES.find((c) => c.id === id);
  }

  static getCategoryNames(): string[] {
    return CATEGORIES.map((c) => c.name);
  }

  static detectCategoryFromText(text: string): CategoryInfo {
    const lower = text.toLowerCase();
    if (lower.includes('website') || lower.includes('app') || lower.includes('saas') || lower.includes('dashboard') || lower.includes('ui') || lower.includes('page')) {
      return CATEGORIES[0];
    }
    if (lower.includes('photo') || lower.includes('image') || lower.includes('logo') || lower.includes('render') || lower.includes('illustration')) {
      return CATEGORIES[1];
    }
    if (lower.includes('video') || lower.includes('reel') || lower.includes('tiktok') || lower.includes('cinematic') || lower.includes('animation')) {
      return CATEGORIES[2];
    }
    if (lower.includes('business') || lower.includes('startup') || lower.includes('pitch') || lower.includes('market') || lower.includes('pricing')) {
      return CATEGORIES[3];
    }
    if (lower.includes('blog') || lower.includes('article') || lower.includes('email') || lower.includes('copy') || lower.includes('content')) {
      return CATEGORIES[4];
    }
    if (lower.includes('code') || lower.includes('api') || lower.includes('database') || lower.includes('function') || lower.includes('backend')) {
      return CATEGORIES[5];
    }
    if (lower.includes('study') || lower.includes('quiz') || lower.includes('curriculum') || lower.includes('teach') || lower.includes('research')) {
      return CATEGORIES[6];
    }
    return CATEGORIES[0];
  }
}
