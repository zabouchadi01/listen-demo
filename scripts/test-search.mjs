import { readFile } from "node:fs/promises";
import OpenAI from "openai";

const client = new OpenAI();

function cosine(a, b) {
  let d = 0,
    na = 0,
    nb = 0;
  for (let i = 0; i < a.length; i++) {
    d += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  return d / (Math.sqrt(na) * Math.sqrt(nb));
}

async function search(query, seeds) {
  const res = await client.embeddings.create({
    model: "text-embedding-3-small",
    input: query,
  });
  const qe = res.data[0].embedding;
  const ranked = seeds
    .map((n) => ({
      id: n.id,
      theme: n.theme,
      text: n.text.slice(0, 80),
      score: cosine(qe, n.embedding),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);
  console.log(`\n=== "${query}" ===`);
  for (const r of ranked) {
    const hasWord = r.text.toLowerCase().includes(query.toLowerCase());
    console.log(
      `${r.score.toFixed(3)} ${r.id} [${r.theme}]${hasWord ? " *" : ""} ${r.text}…`,
    );
  }
}

const seeds = JSON.parse(
  await readFile("./data/seeds-with-embeddings.json", "utf8"),
);
await search("pricing", seeds);
await search("headache", seeds);
await search("first hire", seeds);
