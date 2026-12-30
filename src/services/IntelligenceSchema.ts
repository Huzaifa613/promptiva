import { GoogleGenAI, Type, Schema } from '@google/genai';

export const analyzeRequestSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    intent: { type: Type.STRING, description: "The core intent of the user (e.g. Create a landing page, Generate a product photo)" },
    category: { 
      type: Type.STRING, 
      description: "Must be one of: Website & Apps, Image, Video, Business, Content & Writing, Coding & Development, Education, Research, Marketing, Branding, Automation, AI Workflows, Custom / Other" 
    },
    subcategory: { type: Type.STRING, description: "Specific subcategory based on the category" },
    confidence: { type: Type.NUMBER, description: "Confidence in understanding intent (0.0 to 1.0)" },
    target_ai: { type: Type.STRING, description: "Suggested Target AI: Auto Detect, ChatGPT, Gemini, Claude, Grok, Image AI, Video AI, Coding AI, Universal" },
    known_requirements: { 
      type: Type.ARRAY, 
      items: { type: Type.STRING },
      description: "List of explicit requirements provided by the user" 
    },
    missing_requirements: { 
      type: Type.ARRAY, 
      items: { type: Type.STRING }, 
      description: "Critical fields missing from the prompt" 
    },
    assumptions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          field: { type: Type.STRING },
          assumed_value: { type: Type.STRING },
          reason: { type: Type.STRING }
        }
      }
    },
    questions: {
      type: Type.ARRAY,
      description: "Ask max 3 critical questions to gather high-impact missing information. Omit if everything critical is known.",
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING, description: "Unique ID for the question, e.g. q_target_audience" },
          question: { type: Type.STRING, description: "The actual question to ask the user" },
          type: { type: Type.STRING, description: "Question type: single_select, multi_select, short_text, long_text" },
          options: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING },
            description: "Provide options if type is single_select or multi_select. Null otherwise."
          }
        },
        required: ["id", "question", "type"]
      }
    }
  },
  required: ["intent", "category", "subcategory", "confidence", "target_ai", "known_requirements", "missing_requirements", "assumptions", "questions"]
};
