"use client";

import type { AskResponse, Note, Theme } from "./types";

export async function transcribe(blob: Blob): Promise<string> {
  const fd = new FormData();
  fd.append("audio", blob, "recording.webm");
  const res = await fetch("/api/transcribe", { method: "POST", body: fd });
  if (!res.ok) throw new Error(`transcribe failed: ${res.status}`);
  const data = (await res.json()) as { text: string };
  return data.text;
}

export async function embed(text: string): Promise<number[]> {
  const res = await fetch("/api/embed", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ text }),
  });
  if (!res.ok) throw new Error(`embed failed: ${res.status}`);
  const data = (await res.json()) as { embedding: number[] };
  return data.embedding;
}

export async function ask(
  query: string,
  contextNotes: Note[],
  synthesis?: boolean,
): Promise<AskResponse> {
  const res = await fetch("/api/ask", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      query,
      notes: contextNotes.map(({ id, text, createdAt }) => ({
        id,
        text,
        createdAt,
      })),
      ...(synthesis ? { synthesis: true } : {}),
    }),
  });
  if (!res.ok) throw new Error(`ask failed: ${res.status}`);
  return (await res.json()) as AskResponse;
}

export async function classify(text: string): Promise<Theme | null> {
  try {
    const res = await fetch("/api/classify", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ text }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { theme?: Theme | null };
    return data.theme ?? null;
  } catch {
    return null;
  }
}
