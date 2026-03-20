function requireEnv(name: string) {
  const value = Deno.env.get(name);

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

function tryParseJson(text: string) {
  const trimmed = text.trim();

  if (!trimmed) {
    return null;
  }

  try {
    return JSON.parse(trimmed);
  } catch {
    const start = trimmed.indexOf("{");
    const end = trimmed.lastIndexOf("}");

    if (start >= 0 && end > start) {
      try {
        return JSON.parse(trimmed.slice(start, end + 1));
      } catch {
        return null;
      }
    }

    return null;
  }
}

export async function generateGeminiJson(input: {
  systemPrompt: string;
  userPrompt: string;
  modelName?: string;
}) {
  const apiKey = requireEnv("GEMINI_API_KEY");
  const modelName = input.modelName ?? Deno.env.get("GEMINI_MODEL") ?? "gemini-1.5-flash";
  const baseUrl = Deno.env.get("GEMINI_API_BASE_URL") ?? "https://generativelanguage.googleapis.com/v1beta";
  const startedAt = Date.now();

  const response = await fetch(`${baseUrl}/models/${modelName}:generateContent?key=${apiKey}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: input.systemPrompt }]
      },
      contents: [
        {
          role: "user",
          parts: [{ text: input.userPrompt }]
        }
      ],
      generationConfig: {
        temperature: 0.2,
        responseMimeType: "application/json"
      }
    })
  });

  const payload = await response.json();

  if (!response.ok) {
    throw new Error(payload?.error?.message ?? "Gemini request failed.");
  }

  const rawText = payload?.candidates?.[0]?.content?.parts?.map((part: { text?: string }) => part.text ?? "").join("\n") ?? "";
  const parsed = tryParseJson(rawText);

  if (!parsed) {
    throw new Error("Gemini response did not contain valid JSON.");
  }

  return {
    parsed,
    modelName,
    latencyMs: Date.now() - startedAt,
    usage: payload?.usageMetadata ?? null,
    rawText
  };
}
