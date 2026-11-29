// ============================================================================
// lib/ai.ts
// Server-only Groq client + a small helper for getting back structured JSON
// instead of parsing free-form text. Every AI feature (reading, writing,
// songs, grammar transformations, listening gap selection, homework
// suggestions) goes through askAIForJSON so response parsing lives in
// exactly one place. Groq's API is OpenAI-compatible; structured output is
// forced via a synthetic tool call (tool_choice pinned to one function).
// ============================================================================
import "server-only";
import Groq from "groq-sdk";
import type { ChatCompletionCreateParamsNonStreaming } from "groq-sdk/resources/chat/completions";
import { cleanEnv } from "@/lib/env";

const CONFIGURED_MODEL = cleanEnv(process.env.GROQ_MODEL) || "openai/gpt-oss-120b";

// Groq periodically decommissions models — llama-3.3-70b-versatile and
// llama-3.1-8b-instant, this list's previous entries, both now 404
// ("does not exist") as of 2026-08-24, confirmed against GET
// https://api.groq.com/openai/v1/models. That silently broke every AI
// feature's first call each cold start (two guaranteed-fail attempts before
// falling through) and would have broken them outright once the one
// remaining entry was retired too. If the configured model stops existing,
// we fall through this list instead of hard-failing every AI feature in the
// app. All entries confirmed live on Groq and support tool calling (required
// by askAIForJSON's pinned tool choice).
const FALLBACK_MODELS = [
  "openai/gpt-oss-120b",
  "openai/gpt-oss-20b",
  "qwen/qwen3.6-27b",
];

// Model that most recently succeeded — start with the configured one.
let activeModel = CONFIGURED_MODEL;

let client: Groq | null = null;

function getClient(): Groq {
  if (!client) {
    const apiKey = cleanEnv(process.env.GROQ_API_KEY);
    if (!apiKey || apiKey === "your-groq-api-key") {
      throw new Error(
        "GROQ_API_KEY is not set — AI features are unavailable. Add it to .env.local (see .env.example)."
      );
    }
    client = new Groq({ apiKey });
  }
  return client;
}

/** True when the error means "this model doesn't exist / was retired". */
function isModelUnavailable(err: unknown): boolean {
  if (!(err instanceof Error)) return false;
  const status = (err as { status?: number }).status;
  return (
    (status === 404 || status === 400) &&
    /model|decommission|does not exist|not found/i.test(err.message)
  );
}

/**
 * Runs a completion, falling back through FALLBACK_MODELS when the current
 * model has been retired by Groq. Any other failure is logged with its real
 * cause (visible in Vercel logs) and rethrown.
 */
async function createCompletion(
  groq: Groq,
  params: Omit<ChatCompletionCreateParamsNonStreaming, "model">
): Promise<Groq.Chat.ChatCompletion> {
  const candidates = [activeModel, ...FALLBACK_MODELS.filter((m) => m !== activeModel)];
  let lastError: unknown;

  for (const model of candidates) {
    try {
      const response = await groq.chat.completions.create({ ...params, model });
      activeModel = model;
      return response;
    } catch (err) {
      lastError = err;
      if (isModelUnavailable(err)) {
        console.error(`[ai] model "${model}" unavailable, trying next fallback:`, err instanceof Error ? err.message : err);
        continue;
      }
      console.error("[ai] Groq request failed:", err);
      throw err;
    }
  }

  console.error("[ai] all models unavailable:", lastError);
  throw lastError;
}

/**
 * Asks the model to respond and forces the reply into `schema` via a pinned
 * tool call, so callers get a parsed, type-safe object back instead of
 * having to scrape JSON out of prose.
 */
export async function askAIForJSON<T>(params: {
  system: string;
  prompt: string;
  schema: Record<string, unknown>;
  maxTokens?: number;
  /** Prior turns to include for real multi-turn memory, oldest first. */
  history?: Array<{ role: "user" | "assistant"; content: string }>;
}): Promise<T> {
  const groq = getClient();

  const response = await createCompletion(groq, {
    max_completion_tokens: params.maxTokens ?? 2048,
    messages: [
      { role: "system", content: params.system },
      ...(params.history ?? []),
      { role: "user", content: params.prompt },
    ],
    tools: [
      {
        type: "function",
        function: {
          name: "respond",
          description: "Return the structured response for this task.",
          parameters: {
            type: "object",
            properties: params.schema,
            required: Object.keys(params.schema),
          },
        },
      },
    ],
    tool_choice: { type: "function", function: { name: "respond" } },
  });

  const toolCall = response.choices[0]?.message?.tool_calls?.[0];
  if (!toolCall || toolCall.function.name !== "respond") {
    throw new Error("The AI did not return a structured response.");
  }

  try {
    return JSON.parse(toolCall.function.arguments) as T;
  } catch {
    throw new Error("The AI returned malformed JSON.");
  }
}

// ----------------------------------------------------------------------------
// Speech-to-text (Whisper on Groq). Used by the voice conversation in Linguo.
// Language is left to auto-detection on purpose: the learner mixes Polish and
// the target language in one sentence, and forcing one language would make
// Whisper "translate" the other into it.
// ----------------------------------------------------------------------------
const TRANSCRIPTION_MODEL = cleanEnv(process.env.GROQ_STT_MODEL) || "whisper-large-v3-turbo";

export async function transcribeAudio(file: File, options: { prompt?: string } = {}): Promise<string> {
  const groq = getClient();
  try {
    const result = await groq.audio.transcriptions.create({
      file,
      model: TRANSCRIPTION_MODEL,
      response_format: "json",
      temperature: 0,
      ...(options.prompt ? { prompt: options.prompt } : {}),
    });
    return String(result.text ?? "").trim();
  } catch (err) {
    console.error("[ai] Groq transcription failed:", err);
    throw err;
  }
}

/** Plain free-text completion, for the rare case structured output isn't needed. */
export async function askAI(params: {
  system: string;
  prompt: string;
  maxTokens?: number;
}): Promise<string> {
  const groq = getClient();
  const response = await createCompletion(groq, {
    max_completion_tokens: params.maxTokens ?? 1024,
    messages: [
      { role: "system", content: params.system },
      { role: "user", content: params.prompt },
    ],
  });

  return response.choices[0]?.message?.content ?? "";
}

// ----------------------------------------------------------------------------
// Vision (optional). Used by Matma's "Warstwa 2" fallback — qualitative
// grading of a photographed/scanned solution when digital-ink recognition
// (Warstwa 1: MyScript/Mathpix, not integrated — no API keys available in
// this environment) isn't wired up. Models confirmed live on Groq as of
// July 2026 (console.groq.com/docs/vision): both Llama 4 Scout and Maverick
// are natively multimodal, up to 5 images per request. Kept as a SEPARATE
// model list from FALLBACK_MODELS because plain text models reject image
// content parts outright.
// ----------------------------------------------------------------------------
const VISION_MODELS = [
  "meta-llama/llama-4-scout-17b-16e-instruct",
  "meta-llama/llama-4-maverick-17b-128e-instruct",
];

let activeVisionModel = VISION_MODELS[0];

/**
 * Like askAIForJSON, but attaches one image (data URL or https URL) to the
 * user turn for a vision-capable model. Throws if no vision model is
 * currently available on Groq — callers (e.g. lib/matma/grading.ts) should
 * treat that as "layer 2 unavailable" and fall back to text-only grading
 * rather than surfacing a hard error to the student.
 */
export async function askAIForJSONWithImage<T>(params: {
  system: string;
  prompt: string;
  imageUrl: string;
  schema: Record<string, unknown>;
  maxTokens?: number;
}): Promise<T> {
  const groq = getClient();
  const candidates = [activeVisionModel, ...VISION_MODELS.filter((m) => m !== activeVisionModel)];
  let lastError: unknown;

  for (const model of candidates) {
    try {
      const response = await groq.chat.completions.create({
        model,
        max_completion_tokens: params.maxTokens ?? 2048,
        messages: [
          { role: "system", content: params.system },
          {
            role: "user",
            content: [
              { type: "text", text: params.prompt },
              { type: "image_url", image_url: { url: params.imageUrl } },
            ],
          },
        ],
        tools: [
          {
            type: "function",
            function: {
              name: "respond",
              description: "Return the structured response for this task.",
              parameters: {
                type: "object",
                properties: params.schema,
                required: Object.keys(params.schema),
              },
            },
          },
        ],
        tool_choice: { type: "function", function: { name: "respond" } },
      });
      activeVisionModel = model;

      const toolCall = response.choices[0]?.message?.tool_calls?.[0];
      if (!toolCall || toolCall.function.name !== "respond") {
        throw new Error("The AI did not return a structured response.");
      }
      return JSON.parse(toolCall.function.arguments) as T;
    } catch (err) {
      lastError = err;
      if (isModelUnavailable(err)) {
        console.error(`[ai] vision model "${model}" unavailable, trying next fallback:`, err instanceof Error ? err.message : err);
        continue;
      }
      console.error("[ai] Groq vision request failed:", err);
      throw err;
    }
  }

  console.error("[ai] all vision models unavailable:", lastError);
  throw lastError;
}
