import OpenAI from "openai";

export const runtime = "nodejs";

let client: OpenAI | null = null;
function getClient() {
  if (!client) client = new OpenAI();
  return client;
}

export async function POST(request: Request) {
  try {
    const { text } = (await request.json()) as { text?: string };
    if (!text || typeof text !== "string") {
      return Response.json({ error: "missing text" }, { status: 400 });
    }
    const result = await getClient().embeddings.create({
      model: "text-embedding-3-small",
      input: text,
    });
    return Response.json({ embedding: result.data[0].embedding });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "unknown error";
    console.error("embed error:", msg);
    return Response.json({ error: msg }, { status: 500 });
  }
}
