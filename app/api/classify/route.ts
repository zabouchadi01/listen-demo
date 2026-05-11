import OpenAI from "openai";

export const runtime = "nodejs";

let client: OpenAI | null = null;
function getClient() {
  if (!client) client = new OpenAI();
  return client;
}

const THEMES = ["pricing", "hiring", "product", "personal"] as const;
type Theme = (typeof THEMES)[number];

const SYSTEM_PROMPT = `You classify a short voice-note transcript into exactly one theme from this closed set: pricing, hiring, product, personal.

Rules:
- "pricing" — money, monetization, plans, charging, packaging, revenue, willingness to pay.
- "hiring" — recruiting, candidates, references, team-building, interviews, comp.
- "product" — features, design, roadmap, user feedback, positioning, build decisions.
- "personal" — anything else: reflection, mood, life, schedule, non-work.

Respond with only the single lowercase label. No punctuation, no explanation.`;

function keywordFallback(text: string): Theme {
  const t = text.toLowerCase();
  if (
    /\b(pric|charg|monet|plan|revenue|paywall|seat|tier|subscrib|willingness)\b/.test(
      t,
    )
  )
    return "pricing";
  if (
    /\b(hir|recruit|candidat|engineer|interview|reference|comp|salary|offer letter)\b/.test(
      t,
    )
  )
    return "hiring";
  if (
    /\b(feature|roadmap|user|design|ship|build|launch|prototype|spec|positioning|onboard)\b/.test(
      t,
    )
  )
    return "product";
  return "personal";
}

export async function POST(request: Request) {
  let text = "";
  try {
    const body = (await request.json()) as { text?: string };
    text = body.text ?? "";
    if (!text || typeof text !== "string") {
      return Response.json({ error: "missing text" }, { status: 400 });
    }

    const completion = await getClient().chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: text },
      ],
    });

    const raw = (completion.choices[0]?.message?.content ?? "")
      .trim()
      .toLowerCase();
    const theme = (THEMES as readonly string[]).includes(raw)
      ? (raw as Theme)
      : keywordFallback(text);
    return Response.json({ theme });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "unknown error";
    console.error("classify error:", msg);
    return Response.json({ theme: keywordFallback(text) });
  }
}
