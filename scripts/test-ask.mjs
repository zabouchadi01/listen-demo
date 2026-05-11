import { readFile } from "node:fs/promises";

const seeds = JSON.parse(
  await readFile("./data/seeds-with-embeddings.json", "utf8"),
);
const pricingNotes = seeds.filter((n) => n.theme === "pricing").slice(0, 5);

const res = await fetch("http://localhost:3000/api/ask", {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({
    query: "What have I been thinking about pricing lately?",
    notes: pricingNotes.map(({ id, text, createdAt }) => ({
      id,
      text,
      createdAt,
    })),
  }),
});
console.log("status:", res.status);
const data = await res.json();
console.log(JSON.stringify(data, null, 2));
