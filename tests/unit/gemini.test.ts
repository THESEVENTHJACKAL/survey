import { afterEach, describe, expect, it, vi } from "vitest";
import { generateWithGemini, isGeminiConfigured } from "@/lib/ai/gemini";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("Gemini helper", () => {
  it("reports whether a server-side key is configured", () => {
    vi.stubEnv("GEMINI_API_KEY", "");
    expect(isGeminiConfigured()).toBe(false);

    vi.stubEnv("GEMINI_API_KEY", "test-key");
    expect(isGeminiConfigured()).toBe(true);
  });

  it("sends the key in a header and returns the first text candidate", async () => {
    vi.stubEnv("GEMINI_API_KEY", "test-key");
    vi.stubEnv("GEMINI_MODEL", "");

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        candidates: [
          {
            content: { parts: [{ text: "Hello" }, { text: " world" }] },
            finishReason: "STOP",
          },
        ],
      }),
    });
    vi.stubGlobal("fetch", fetchMock);

    await expect(generateWithGemini("Say hello")).resolves.toEqual({
      text: "Hello world",
      finishReason: "STOP",
    });

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
    );
    expect(url).not.toContain("test-key");
    expect(init.headers["x-goog-api-key"]).toBe("test-key");
    expect(JSON.parse(init.body)).toEqual({
      contents: [{ role: "user", parts: [{ text: "Say hello" }] }],
    });
  });

  it("throws before making a request when the key is missing", async () => {
    vi.stubEnv("GEMINI_API_KEY", "");
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    await expect(generateWithGemini("Say hello")).rejects.toThrow("GEMINI_API_KEY");
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
