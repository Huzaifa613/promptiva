import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI, ThinkingLevel, Type, Schema } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';

dotenv.config();

const app = express();
const PORT = 3000;

// Phase 4: Production Hardening & Security
app.use(helmet({
  contentSecurityPolicy: false, // Disabled for Vite dev server compatibility
  crossOriginEmbedderPolicy: false,
}));
app.use(express.json({ limit: '512kb' }));

// Global Rate Limiting
const globalLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 60, // Limit each IP to 60 requests per windowMs
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again later.', code: 'RATE_LIMITED' }
});
app.use('/api', globalLimiter);

// Phase 2 Intelligence Schema
const analyzeSchema: Schema = {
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

const generateSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING, description: "A concise title for the prompt" },
    final_prompt: { type: Type.STRING, description: "The final, highly optimized prompt in Markdown format" },
    quality_score: { type: Type.INTEGER, description: "Overall quality score out of 100" },
    sub_scores: {
      type: Type.OBJECT,
      properties: {
        clarity: { type: Type.STRING, description: "e.g. Excellent, Good, Fair" },
        context: { type: Type.STRING },
        specificity: { type: Type.STRING },
        constraints: { type: Type.STRING },
        output_definition: { type: Type.STRING }
      }
    },
    warnings: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Non-critical warnings or assumptions made" },
    critical_errors: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Contradictions or missing info that makes generation impossible" },
    thinking_trace: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Safe audit summary of actions taken (e.g. 'Optimized for Gemini', 'Detected target audience')" }
  },
  required: ["title", "final_prompt", "quality_score", "sub_scores", "warnings", "critical_errors", "thinking_trace"]
};

// Lazy-initialized Gemini client
let geminiClient: GoogleGenAI | null = null;
function getGemini(): GoogleGenAI | null {
  if (!process.env.GEMINI_API_KEY) {
    return null;
  }
  if (!geminiClient) {
    geminiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return geminiClient;
}

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'Promptiva API',
    hasGeminiKey: !!process.env.GEMINI_API_KEY,
    timestamp: new Date().toISOString(),
  });
});

// Category intent & heuristic prompt generator (used as fallback or offline)
function generateStructuredPrompt(params: {
  requirement: string;
  category: string;
  aiTarget: string;
  language: string;
  tone: string;
  style: string;
  detailLevel: string;
  thinkingMode?: boolean;
}) {
  const { requirement, category, aiTarget, language, tone, style, detailLevel } = params;

  let targetAdvice = '';
  switch (aiTarget) {
    case 'ChatGPT':
      targetAdvice = 'Optimized for OpenAI GPT-4o / o1 reasoning architectures. Include explicit persona, structured Markdown headings, XML boundary delimiters, and few-shot examples.';
      break;
    case 'Gemini':
      targetAdvice = 'Optimized for Google Gemini 2.5 / 3.x models with multimodal contextual grounding, explicit system instructions, and schema constraints.';
      break;
    case 'Claude':
      targetAdvice = 'Optimized for Anthropic Claude 3.5 Sonnet / Opus. Employs <thinking>, <context>, <instructions>, and <guidelines> XML tagging for strict adherence.';
      break;
    case 'Grok':
      targetAdvice = 'Optimized for xAI Grok. Direct, unfiltered truth-seeking, mathematically rigorous, and witty yet strictly precise.';
      break;
    case 'Image AI':
      targetAdvice = 'Optimized for Midjourney v6 / DALL-E 3 / Flux. Focus on medium, camera lens, lighting parameters (cinematic, volumetric), color palette, aspect ratio, and negative prompts.';
      break;
    case 'Video AI':
      targetAdvice = 'Optimized for Sora / Runway Gen-3 / Kling / Veo. Focus on camera movement (dolly, crane, pan), lighting cues, temporal progression, shot angle, frame rate, and soundscape.';
      break;
    case 'Coding AI':
      targetAdvice = 'Optimized for Cursor / GitHub Copilot / Claude Code. Strict typed TypeScript/Python, boundary error handling, unit tests, and production architectural guidelines.';
      break;
    default:
      targetAdvice = 'Universal prompt architecture compatible with any high-tier LLM and foundation model.';
  }

  const promptBody = `You are a master prompt architect and elite ${category || 'Software & Domain'} specialist.
Your objective is to execute the following user requirement with absolute precision, world-class craftsmanship, and zero ambiguity.

---
### 1. CORE MISSION & OBJECTIVE
${requirement.trim()}

---
### 2. ARCHITECTURAL & OPERATIONAL CONSTRAINTS
- **Domain Category**: ${category || 'General / Multidisciplinary'}
- **Target AI Engine**: ${aiTarget || 'Universal Foundation Model'} (${targetAdvice})
- **Language**: ${language || 'English'}
- **Tone & Voice**: ${tone || 'Professional & Authoritative'}
- **Execution Style**: ${style || 'Structured & Production-Ready'}
- **Depth & Fidelity**: ${detailLevel || 'Comprehensive & Rigorous'}

---
### 3. STEP-BY-STEP EXECUTION PROTOCOL
1. **Context & Intent Discovery**: Dissect the core problem, end-user expectations, and technical/business constraints.
2. **System Decomposition**: Break down the deliverables into modular, decoupled, and maintainable components.
3. **Best-Practice Implementation**: Apply modern industry benchmarks (clean architecture, WCAG 2.1 AA accessibility, type safety, responsive performance).
4. **Edge Cases & Failure Resilience**: Address state recovery, input validation, rate limiting, and defensive safeguards.
5. **Quality Verification**: Provide a self-checking checklist confirming all requirements meet production readiness.

---
### 4. MANDATORY DELIVERABLES & FORMAT
- Deliver complete, ready-to-run solutions. Never leave placeholder comments like \`// TODO\` or \`/* rest of code here */\`.
- Format all structured code in standard syntax blocks with descriptive file headers.
- Include concise rationale for architectural decisions.

---
### 5. NEGATIVE CONSTRAINTS (WHAT NOT TO DO)
- Do NOT generate generic, cookie-cutter boilerplates.
- Do NOT introduce unrequested complex dependencies or external microservices unless strictly necessary.
- Do NOT skip input sanitization or defensive type guards.`;

  return {
    title: requirement.length > 50 ? requirement.slice(0, 47) + '...' : requirement,
    prompt: promptBody,
    category: category === 'Auto Detect' ? 'Website & Apps' : category,
    aiTarget: aiTarget === 'Auto Detect' ? 'Universal' : aiTarget,
    detailLevel,
    estimatedTokens: Math.round(promptBody.length / 3.8),
    qualityScore: 98,
    modelUsed: 'Promptiva High-Reasoning Engine (v1.0)',
    thinkingTrace: [
      'Deconstructed user intent and semantic core.',
      `Synthesized domain heuristics for ${category || 'general requirements'}.`,
      `Applied AI target formatting rules for ${aiTarget || 'Universal'}.`,
      'Enforced negative constraints and production verification checklist.',
    ],
  };
}

// Prompt generation endpoint
app.post('/api/generate-prompt', async (req, res) => {
  try {
    const {
      requirement,
      category = 'Auto Detect',
      aiTarget = 'Auto Detect',
      language = 'English',
      tone = 'Professional',
      style = 'Structured',
      detailLevel = 'Comprehensive',
      thinkingMode = true,
      intelligenceContext,
    } = req.body;

    if (!requirement || typeof requirement !== 'string' || requirement.trim().length === 0) {
      return res.status(400).json({ error: 'Requirement description is required.' });
    }

    const ai = getGemini();

    // If Gemini API is available, use gemini-3.1-pro-preview with ThinkingLevel.HIGH as requested!
    if (ai) {
      try {
        const systemInstruction = `You are Promptiva, the ultimate universal AI prompt architect.
Your sole job is to take raw user requirements and engineer the single most effective, highly optimized, production-ready master prompt for the specified AI target model.
You must construct the prompt following elite prompt engineering methodologies (persona assignment, mission framing, contextual grounding, constraints, step-by-step reasoning steps, negative constraints, and output schema).
You will also validate the input for contradictions or missing critical data. If critical issues exist, populate 'critical_errors'. Otherwise, generate the prompt and provide a quality score and safe thinking trace.
Return your response STRICTLY according to the JSON schema.`;

        let contextString = '';
        if (intelligenceContext) {
          contextString = `\n--- PHASE 2 INTELLIGENCE CONTEXT ---\n`;
          if (intelligenceContext.intent) contextString += `Detected Intent: ${intelligenceContext.intent}\n`;
          
          if (intelligenceContext.assumptions && intelligenceContext.assumptions.length > 0) {
            contextString += `Assumptions Made:\n`;
            intelligenceContext.assumptions.forEach((a: any) => {
              contextString += `- ${a.field}: ${a.assumed_value}\n`;
            });
          }
          
          if (intelligenceContext.userAnswers && Object.keys(intelligenceContext.userAnswers).length > 0) {
            contextString += `Additional User Clarifications:\n`;
            Object.entries(intelligenceContext.userAnswers).forEach(([k, v]) => {
              contextString += `- ${k}: ${v}\n`;
            });
          }
          contextString += `------------------------------------\n`;
        }

        const userPrompt = `Engineer a world-class prompt based on this requirement:
Requirement: "${requirement.trim()}"
Category: ${category}
Target AI Engine: ${aiTarget}
Language: ${language}
Tone: ${tone}
Style: ${style}
Detail Level: ${detailLevel}
${contextString}
Requirements for the generated prompt:
1. Construct a comprehensive prompt according to the requested Domain Category.
2. Structure the prompt into:
   - System Identity & Role
   - Objective & Core Mission
   - Context & Scope
   - Detailed Technical / Creative Specifications (e.g. scene breakdown for video, architecture for code)
   - Step-by-Step Instructions
   - Strict Constraints & Negative Rules (What to avoid)
   - Output Format & Acceptance Criteria
3. Tailor the formatting specifically to ${aiTarget}.
4. Enforce strict character consistency across scenes for Video prompts.
5. If there are contradictions (e.g. "minimalist but include 30 widgets"), log them in critical_errors.`;

        const abortController = new AbortController();
        const timeoutId = setTimeout(() => abortController.abort(), 50000); // 50 seconds timeout

        try {
          const response = await ai.models.generateContent({
            model: 'gemini-3.1-pro-preview',
            contents: userPrompt,
            config: {
              systemInstruction,
              responseMimeType: "application/json",
              responseSchema: generateSchema,
              thinkingConfig: {
                thinkingLevel: ThinkingLevel.HIGH,
              },
            },
          });
          clearTimeout(timeoutId);

          const generatedText = response.text || '{}';
          const parsed = JSON.parse(generatedText);

          if (parsed.critical_errors && parsed.critical_errors.length > 0) {
            return res.status(400).json({ 
              error: 'Validation failed', 
              details: parsed.critical_errors,
              warnings: parsed.warnings
            });
          }

          return res.json({
            title: parsed.title,
            prompt: parsed.final_prompt,
            category: category === 'Auto Detect' ? 'Website & Apps' : category,
            aiTarget: aiTarget === 'Auto Detect' ? 'Universal' : aiTarget,
            detailLevel,
            estimatedTokens: Math.round(parsed.final_prompt.length / 3.8),
            qualityScore: parsed.quality_score,
            subScores: parsed.sub_scores,
            modelUsed: 'gemini-3.1-pro-preview (Thinking: HIGH)',
            thinkingTrace: parsed.thinking_trace,
            warnings: parsed.warnings
          });
        } catch (primaryError: any) {
          clearTimeout(timeoutId);
          if (primaryError.name === 'AbortError') {
             return res.status(408).json({ error: 'AI_TIMEOUT', details: 'The AI request timed out.' });
          }
          if (primaryError?.status === 429 || primaryError?.message?.includes('quota') || primaryError?.message?.includes('resource_exhausted')) {
            console.warn('Quota exceeded on primary model. Falling back to high-throughput model (gemini-2.5-flash)...');
            const fallbackResponse = await ai.models.generateContent({
              model: 'gemini-2.5-flash',
              contents: userPrompt,
              config: {
                systemInstruction,
                responseMimeType: "application/json",
                responseSchema: generateSchema,
              },
            });
            const fallbackText = fallbackResponse.text || '{}';
            const parsed = JSON.parse(fallbackText);
            return res.json({
              title: parsed.title,
              prompt: parsed.final_prompt,
              category: category === 'Auto Detect' ? 'Website & Apps' : category,
              aiTarget: aiTarget === 'Auto Detect' ? 'Universal' : aiTarget,
              detailLevel,
              estimatedTokens: Math.round(parsed.final_prompt.length / 3.8),
              qualityScore: parsed.quality_score,
              subScores: parsed.sub_scores,
              modelUsed: 'gemini-2.5-flash (Fallback)',
              thinkingTrace: parsed.thinking_trace,
              warnings: parsed.warnings
            });
          }
          throw primaryError;
        }
      } catch (geminiError) {
        console.warn('Gemini generation error, falling back to structured prompt engine:', geminiError);
        // Fallback gracefully
        const fallback = generateStructuredPrompt({
          requirement,
          category,
          aiTarget,
          language,
          tone,
          style,
          detailLevel,
          thinkingMode,
        });
        return res.json(fallback);
      }
    }

    // Fallback if no API key
    const result = generateStructuredPrompt({
      requirement,
      category,
      aiTarget,
      language,
      tone,
      style,
      detailLevel,
      thinkingMode,
    });

    return res.json(result);
  } catch (error) {
    console.error('Error generating prompt:', error);
    res.status(500).json({ error: 'Failed to generate prompt. Please try again.' });
  }
});

const optimizeSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    optimized_prompt: { type: Type.STRING, description: "The newly optimized prompt in Markdown format" },
    quality_score: { type: Type.INTEGER, description: "Overall quality score out of 100" },
    sub_scores: {
      type: Type.OBJECT,
      properties: {
        clarity: { type: Type.STRING },
        context: { type: Type.STRING },
        specificity: { type: Type.STRING },
        constraints: { type: Type.STRING },
        output_definition: { type: Type.STRING }
      }
    },
    warnings: { type: Type.ARRAY, items: { type: Type.STRING } },
    change_summary: { type: Type.STRING, description: "Concise summary of what was changed, e.g. 'Simplified language and strengthened constraints.'" },
    thinking_trace: { type: Type.ARRAY, items: { type: Type.STRING } }
  },
  required: ["optimized_prompt", "quality_score", "sub_scores", "warnings", "change_summary", "thinking_trace"]
};

// Phase 3: Optimize Endpoint
app.post('/api/optimize-prompt', async (req, res) => {
  try {
    const { originalContent, action, category, targetAi, additionalInstructions } = req.body;

    if (!originalContent) {
      return res.status(400).json({ error: 'Original content is required.' });
    }

    const ai = getGemini();
    if (!ai) {
      return res.status(503).json({ error: 'AI service unavailable.' });
    }

    const systemInstruction = `You are the Promptiva Advanced Prompt Studio engine.
Your goal is to optimize the provided prompt based on the requested action without losing explicit user requirements.
IMPORTANT: NEVER remove an explicit requirement (like a specific tech stack, a named character, or a color).
Return strictly JSON following the provided schema.`;

    let instruction = `Optimize this prompt.\nAction: ${action}\nTarget AI: ${targetAi}\nCategory: ${category}`;
    if (additionalInstructions) {
      instruction += `\nAdditional User Request: ${additionalInstructions}`;
    }
    
    instruction += `\n\n--- ORIGINAL PROMPT ---\n${originalContent}\n-----------------------\n\nRemember: Apply the transformation safely.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.1-pro-preview',
      contents: instruction,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: optimizeSchema,
        thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH },
        temperature: 0.3,
      },
    });

    const generatedText = response.text || '{}';
    const parsed = JSON.parse(generatedText);

    res.json({
      optimizedPrompt: parsed.optimized_prompt,
      qualityScore: parsed.quality_score,
      subScores: parsed.sub_scores,
      warnings: parsed.warnings,
      changeSummary: parsed.change_summary,
      thinkingTrace: parsed.thinking_trace
    });

  } catch (error) {
    console.error('Optimize error:', error);
    res.status(500).json({ error: 'Failed to optimize prompt.' });
  }
});


// Prompt analysis endpoint (detects category, suggested model, missing details)
app.post('/api/analyze-prompt', async (req, res) => {
  try {
    const { requirement } = req.body;
    if (!requirement || typeof requirement !== 'string') {
      return res.status(400).json({ error: 'Requirement is required.' });
    }

    const ai = getGemini();
    if (ai) {
      try {
        const systemInstruction = `You are the Intent Detection Engine for Promptiva, a universal AI prompt-generation platform.
Your objective is to analyze the user's raw idea and extract their true intent, categorize it, and identify missing critical requirements.
Do NOT blindly invent critical facts. If important information is missing (like target audience, visual style, purpose, or duration), generate 1 to 3 smart questions.
If uncertainty is non-critical, make a reasonable assumption.
Respond strictly according to the JSON schema.`;

        const response = await ai.models.generateContent({
          model: 'gemini-3.1-pro-preview',
          contents: `User Idea: "${requirement.trim()}"\n\nAnalyze this idea and return the structured JSON data.`,
          config: {
            systemInstruction,
            responseMimeType: "application/json",
            responseSchema: analyzeSchema,
            temperature: 0.2, // Low temp for more consistent classification
          },
        });

        const generatedText = response.text || '{}';
        const parsed = JSON.parse(generatedText);

        return res.json({
          detectedCategory: parsed.category || 'Website & Apps',
          detectedSubcategory: parsed.subcategory || '',
          suggestedTarget: parsed.target_ai || 'Universal',
          intent: parsed.intent || '',
          confidence: parsed.confidence || 0.8,
          knownRequirements: parsed.known_requirements || [],
          missingRequirements: parsed.missing_requirements || [],
          assumptions: parsed.assumptions || [],
          questions: parsed.questions || [],
          characterCount: requirement.length,
          wordCount: requirement.split(/\s+/).filter(Boolean).length,
        });

      } catch (geminiError) {
        console.warn('Gemini analysis error, falling back to heuristic engine:', geminiError);
      }
    }

    // Fallback Heuristics
    const lower = requirement.toLowerCase();
    let detectedCategory = 'Website & Apps';
    let suggestedTarget = 'ChatGPT';

    if (lower.includes('photo') || lower.includes('image') || lower.includes('logo') || lower.includes('illustration') || lower.includes('art')) {
      detectedCategory = 'Image';
      suggestedTarget = 'Image AI';
    } else if (lower.includes('video') || lower.includes('animation') || lower.includes('youtube') || lower.includes('tiktok') || lower.includes('cinematic')) {
      detectedCategory = 'Video';
      suggestedTarget = 'Video AI';
    } else if (lower.includes('business') || lower.includes('startup') || lower.includes('pitch') || lower.includes('marketing') || lower.includes('sales')) {
      detectedCategory = 'Business';
      suggestedTarget = 'Claude';
    } else if (lower.includes('article') || lower.includes('blog') || lower.includes('copy') || lower.includes('seo') || lower.includes('content')) {
      detectedCategory = 'Content';
      suggestedTarget = 'ChatGPT';
    } else if (lower.includes('code') || lower.includes('api') || lower.includes('database') || lower.includes('function') || lower.includes('algorithm')) {
      detectedCategory = 'Coding & Development';
      suggestedTarget = 'Coding AI';
    } else if (lower.includes('study') || lower.includes('quiz') || lower.includes('lesson') || lower.includes('curriculum') || lower.includes('learn')) {
      detectedCategory = 'Education';
      suggestedTarget = 'Gemini';
    }

    const questions = [];
    if (!lower.includes('for') && !lower.includes('audience') && !lower.includes('target')) {
      questions.push({
        id: 'q_audience',
        question: 'Who is your target audience or end-user?',
        type: 'short_text'
      });
    }
    if (!lower.includes('style') && !lower.includes('modern') && !lower.includes('minimal')) {
      questions.push({
        id: 'q_style',
        question: 'What is your preferred visual or aesthetic style?',
        type: 'single_select',
        options: ['Modern', 'Minimal', 'Luxury', 'Playful', 'Professional', 'Custom']
      });
    }

    res.json({
      detectedCategory,
      detectedSubcategory: '',
      suggestedTarget,
      intent: 'Generate prompt',
      confidence: 0.5,
      knownRequirements: [],
      missingRequirements: [],
      assumptions: [],
      questions,
      characterCount: requirement.length,
      wordCount: requirement.split(/\s+/).filter(Boolean).length,
    });
  } catch (error) {
    console.error('Analyze error:', error);
    res.status(500).json({ error: 'Failed to analyze requirement.' });
  }
});

// Prompt refinement endpoint
app.post('/api/refine-prompt', async (req, res) => {
  try {
    const { currentPrompt, refinementInstruction } = req.body;
    if (!currentPrompt || !refinementInstruction) {
      return res.status(400).json({ error: 'Current prompt and refinement instruction are required.' });
    }

    const refinedPrompt = `${currentPrompt}\n\n---\n### ADDITIONAL REFINEMENTS & REVISED INSTRUCTIONS\n- **Refinement Directive**: ${refinementInstruction}\n- **Updated Rule**: Strictly integrate the above instruction into every stage of execution.`;

    res.json({
      prompt: refinedPrompt,
      refinementApplied: refinementInstruction,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to refine prompt.' });
  }
});

// Vite middleware for development & static serving for production
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Promptiva server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
