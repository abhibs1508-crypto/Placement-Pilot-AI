import { Groq } from "groq-sdk";
import { db } from "@/db/client";
import { AI_CONFIG } from "@/config/ai";

export type GroqModel = string;

export interface GenerateOptions {
  jsonMode?: boolean;
  model?: GroqModel;
  userId?: string;
  moduleName?: string;
}

/**
 * Optimized Central Groq Generative AI Service.
 * Supports dual-model routing (llama-3.3-70b-versatile vs llama-3.1-8b-instant),
 * token tracking, and token usage logging to MySQL.
 */
export async function generateContent(
  prompt: string,
  optionsOrJsonMode: boolean | GenerateOptions = false
): Promise<string> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey || apiKey === "your_groq_api_key" || apiKey.startsWith("your_")) {
    throw new Error("GROQ_API_KEY environment variable is not configured with a valid key.");
  }

  const opts: GenerateOptions = typeof optionsOrJsonMode === "boolean"
    ? { jsonMode: optionsOrJsonMode }
    : optionsOrJsonMode;

  const selectedModel: GroqModel = opts.model || AI_CONFIG.model || "";
  const jsonMode = opts.jsonMode ?? false;

  let finalPrompt = prompt;
  if (jsonMode) {
    finalPrompt += `\n\nSTRICT INSTRUCTIONS FOR JSON OUTPUT:\n` +
      `- Keep all explanation text, bullet points, descriptions, and analysis fields extremely concise (maximum 1 sentence per field/point).\n` +
      `- Replace any long analysis or verbose reasoning with short, precise, action-oriented phrases.\n` +
      `- You must output ONLY valid, raw, parseable JSON. Do not include any markdown backticks, explanations, or wrapper text outside the JSON structure.`;
  }

  try {
    const groq = new Groq({ apiKey });

    console.log("Selected model:", process.env.GROQ_MODEL);

    const response = await groq.chat.completions.create({
      model: selectedModel,
      messages: [
        {
          role: "user",
          content: finalPrompt,
        },
      ],
      response_format: jsonMode ? { type: "json_object" } : undefined,
      temperature: 0.2,
      max_completion_tokens: 2000,
    } as any);

    const text = response.choices[0]?.message?.content;

    if (!text) {
      throw new Error("Groq returned an empty response.");
    }

    // Async log token usage if user and module are provided
    if (response.usage && opts.moduleName) {
      const promptTokens = response.usage.prompt_tokens || 0;
      const completionTokens = response.usage.completion_tokens || 0;
      const totalTokens = response.usage.total_tokens || 0;

      db.aiTokenLog.create({
        data: {
          userId: opts.userId || null,
          moduleName: opts.moduleName,
          modelName: selectedModel,
          promptTokens,
          completionTokens,
          totalTokens,
        },
      }).catch((err) => console.error("[Token Log Async Error]", err.message));
    }

    return text;
  } catch (error: any) {
    console.error("Groq Error:", error);
    console.error("[Groq AI Service Error] Generative content failure:", error);
    throw new Error(error.message || "Failed to communicate with Groq API.");
  }
}

export function safeJsonParse(jsonString: string, endpointName: string): any {
  console.log(`[Raw AI Response for ${endpointName}]:`, jsonString);
  try {
    let clean = jsonString.trim();
    if (clean.startsWith("```")) {
      clean = clean
        .replace(/^```json\s*/i, "")
        .replace(/```$/, "")
        .trim();
    }
    return JSON.parse(clean);
  } catch (error) {
    console.error(`[AI Parsing Error in ${endpointName}]:`, error);
    return {
      success: false,
      error: "AI_RESPONSE_PARSE_FAILED",
    };
  }
}
