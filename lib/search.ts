import { cosineSim } from "./cosine";
import type { Note } from "./types";

export type Ranked = { note: Note; score: number };

export function topK(
  queryEmbedding: number[],
  notes: Note[],
  k = 5,
): Ranked[] {
  return notes
    .filter((n) => n.embedding && n.embedding.length > 0)
    .map((n) => ({ note: n, score: cosineSim(queryEmbedding, n.embedding!) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, k);
}
