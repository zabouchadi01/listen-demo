import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import OpenAI from "openai";

const __dirname = dirname(fileURLToPath(import.meta.url));
const SEEDS_PATH = join(__dirname, "..", "data", "seeds.json");
const OUT_PATH = join(__dirname, "..", "data", "seeds-with-embeddings.json");

const client = new OpenAI();

async function main() {
  const raw = await readFile(SEEDS_PATH, "utf8");
  const notes = JSON.parse(raw);
  console.log(`Embedding ${notes.length} notes...`);

  const enriched = [];
  for (const n of notes) {
    const result = await client.embeddings.create({
      model: "text-embedding-3-small",
      input: n.text,
    });
    enriched.push({ ...n, embedding: result.data[0].embedding });
    process.stdout.write(".");
  }
  console.log("\nDone.");

  await writeFile(OUT_PATH, JSON.stringify(enriched), "utf8");
  console.log(`Wrote ${OUT_PATH} (${enriched.length} notes)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
