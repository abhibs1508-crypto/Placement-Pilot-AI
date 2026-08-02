import { Groq } from "groq-sdk";
import { db } from "@/db/client";

export type GroqModel = "llama-3.3-70b-versatile" | "llama-3.1-8b-instant";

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

  const selectedModel: GroqModel = opts.model || "llama-3.3-70b-versatile";
  const jsonMode = opts.jsonMode ?? false;

  try {
    const groq = new Groq({ apiKey });

    const response = await groq.chat.completions.create({
      model: selectedModel,
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
      response_format: jsonMode ? { type: "json_object" } : undefined,
      temperature: 0.1,
    });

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
    console.error("[Groq AI Service Error] Generative content failure:", error);
    throw new Error(error.message || "Failed to communicate with Groq API.");
  }
}
