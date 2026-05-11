import OpenAI from "openai";
import { toFile } from "openai/uploads";

export const runtime = "nodejs";

let client: OpenAI | null = null;
function getClient() {
  if (!client) client = new OpenAI();
  return client;
}

export async function POST(request: Request) {
  try {
    const form = await request.formData();
    const audio = form.get("audio");
    if (!(audio instanceof Blob)) {
      return Response.json({ error: "missing audio" }, { status: 400 });
    }
    const file = await toFile(audio, "recording.webm", {
      type: audio.type || "audio/webm",
    });
    const result = await getClient().audio.transcriptions.create({
      model: "whisper-1",
      file,
    });
    return Response.json({ text: result.text });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "unknown error";
    console.error("transcribe error:", msg);
    return Response.json({ error: msg }, { status: 500 });
  }
}
