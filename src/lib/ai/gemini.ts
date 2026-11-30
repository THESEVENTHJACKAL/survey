/**
 * SERVER ONLY — never import from a Client Component and never prefix the key
 * with NEXT_PUBLIC_. This helper is configured ahead of a future feature; no
 * product flow uses it yet.
 */
const DEFAULT_MODEL = "gemini-2.5-flash";
const GEMINI_ENDPOINT = "https://generativelanguage.googleapis.com/v1beta";

type GeminiCandidate = {
  content?: { parts?: Array<{ text?: string }> };
  finishReason?: string;
};

type GeminiGenerateContentResponse = {
  candidates?: GeminiCandidate[];
};

export type GeminiResult = {
  text: string;
  finishReason?: string;
};

export function geminiConfig() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  return {
    apiKey,
    model: process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL,
  };
}

export function isGeminiConfigured() {
  return geminiConfig() !== null;
}

/** Small generateContent wrapper around the Gemini REST API. */
export async function generateWithGemini(
  prompt: string,
  options: { model?: string; timeoutMs?: number } = {},
): Promise<GeminiResult> {
  if (typeof window !== "undefined") {
    throw new Error("The Gemini helper can only be used on the server.");
  }

  const config = geminiConfig();
  if (!config) throw new Error("GEMINI_API_KEY is not configured.");

  const model = options.model ?? config.model;
  const response = await fetch(
    `${GEMINI_ENDPOINT}/models/${encodeURIComponent(model)}:generateContent`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": config.apiKey,
      },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(options.timeoutMs ?? 20_000),
    },
  );

  if (!response.ok) {
    throw new Error(`Gemini request failed with status ${response.status}.`);
  }

  const payload = (await response.json()) as GeminiGenerateContentResponse;
  const candidate = payload.candidates?.[0];
  const text = candidate?.content?.parts?.map((part) => part.text ?? "").join("") ?? "";

  if (!text.trim()) throw new Error("Gemini returned an empty response.");

  return { text, finishReason: candidate?.finishReason };
}
