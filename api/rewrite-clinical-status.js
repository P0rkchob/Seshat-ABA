const ALLOWED_FIELDS = [
  "clinicalPresentation",
  "observedIndicators",
  "engagementAndResponse",
  "caregiverOrStaffReport",
  "relevantSettingEvents",
  "changeFromTypical",
];

const MAX_FIELD_LENGTH = 1500;
const MAX_TOTAL_LENGTH = 6000;

function send(res, status, payload) {
  res.status(status).json(payload);
}

function extractOutputText(data) {
  if (typeof data.output_text === "string" && data.output_text.trim()) {
    return data.output_text.trim();
  }
  const parts = [];
  for (const item of data.output || []) {
    if (item.type !== "message" || !Array.isArray(item.content)) continue;
    for (const block of item.content) {
      if (block.type === "output_text" && typeof block.text === "string") {
        parts.push(block.text);
      }
    }
  }
  return parts.join("\n").trim();
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return send(res, 405, { error: "Method not allowed." });
  }

  const origin = req.headers.origin;
  const host = req.headers.host;
  if (origin && host) {
    try {
      const requestOrigin = new URL(origin).host;
      if (requestOrigin !== host) {
        return send(res, 403, { error: "Requests must come from this application." });
      }
    } catch {
      return send(res, 403, { error: "Invalid request origin." });
    }
  }

  if (!process.env.OPENAI_API_KEY) {
    return send(res, 503, { error: "AI rewriting is not configured. Add OPENAI_API_KEY to the server environment." });
  }

  const incoming = req.body && typeof req.body === "object" ? req.body : {};
  const facts = {};
  let totalLength = 0;
  for (const key of ALLOWED_FIELDS) {
    const value = typeof incoming[key] === "string" ? incoming[key].trim() : "";
    if (value.length > MAX_FIELD_LENGTH) {
      return send(res, 400, { error: "Each clinical note field must be 1,500 characters or fewer." });
    }
    totalLength += value.length;
    if (value) facts[key] = value;
  }
  if (!Object.keys(facts).length) {
    return send(res, 400, { error: "Enter at least one clinical status detail before rewriting." });
  }
  if (totalLength > MAX_TOTAL_LENGTH) {
    return send(res, 400, { error: "The combined clinical status details are too long." });
  }

  const instructions = [
    "You rewrite brief BCBA clinical status notes into a polished, natural, concise clinical paragraph for a draft ABA session note.",
    "Use only facts explicitly supplied. Never add, infer, embellish, diagnose, assign behavioral function, claim progress, or create an observation.",
    "Keep direct observations distinct from caregiver or staff reports. Attribute reports to the named source when provided; if no source is named, say caregiver/staff report without guessing who said it.",
    "Use objective, observable ABA documentation language. Preserve the meaning and uncertainty of the original notes.",
    "Combine related details smoothly; vary sentence structure naturally and avoid rigid labels, repetitive openings, filler, and unnecessary jargon.",
    "Do not state that the note is TRICARE compliant or make coverage, medical-necessity, or billing conclusions.",
    "If a selected presentation is not supported by an observable indicator, report it as the selected general presentation without inventing evidence.",
    "Return only the finished paragraph. Do not include a heading, bullet list, explanation, or quotation marks."
  ].join(" ");

  try {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-6.3-astra",
        store: false,
        instructions,
        input: JSON.stringify(facts),
        max_output_tokens: 450,
      }),
      signal: AbortSignal.timeout(30000),
    });

    const data = await response.json();
    if (!response.ok) {
      console.error("OpenAI rewrite request failed:", response.status, data?.error?.code || "unknown_error");
      return send(res, 502, { error: "The AI service could not complete the rewrite. Please try again." });
    }

    const rewrittenText = extractOutputText(data);
    if (!rewrittenText) {
      return send(res, 502, { error: "The AI service returned an empty rewrite. Please try again." });
    }
    return send(res, 200, { rewrittenText });
  } catch (error) {
    console.error("Clinical status rewrite error:", error?.name || "request_error");
    return send(res, 502, { error: "The rewrite request failed or timed out. Please try again." });
  }
}
