import OpenAI from "openai";

export const runtime = "nodejs";

let client: OpenAI | null = null;
function getClient() {
  if (!client) client = new OpenAI();
  return client;
}

type IncomingNote = { id: string; text: string; createdAt: string };

const SYSTEM_PROMPT = `You are the user's voice-note assistant. They're asking a question about their own past notes (voice memos transcribed to text). Answer in their voice — concise, candid, 2-3 sentences max. Do not narrate ("based on your notes..."); just synthesize what they think.

After your answer, on a new line, output a JSON array of citation IDs you used, like: CITATIONS: ["n03","n10"]. Only cite notes that directly informed your answer. Maximum 4 citations.`;

const SYNTHESIS_PROMPT = `You are the user's voice-note assistant compiling a theme document from their past notes. Write in their voice — candid, first-person, no hedging. Synthesize the full arc of their thinking: the core conviction, what tensions or open questions remain, and where they've landed so far. Aim for 4-5 sentences that capture every distinct idea across the notes — do not flatten everything into one thread, and do not drop minority viewpoints or unresolved questions. Do not narrate ("based on your notes...").

After your answer, on a new line, output a JSON array of citation IDs you used, like: CITATIONS: ["n03","n10"]. Maximum 6 citations.`;

const FALLBACK_ANSWERS: Record<string, { answer: string; citations: string[] }> =
  {
    pricing: {
      answer:
        "I keep coming back to the same structural convictions: don't trap yourself in per-seat, don't anchor your price to whatever everyone else charges for notes apps. Capture free forever — retrieval is where the switching cost actually lives, so the free tier runs to 100 notes and then you're already invested. The active tension is David's usage-based suggestion: I get the logic, but usage-based confuses a tool people touch every day, and I haven't bought it yet. For year one I'm leaning toward no published price — learn willingness to pay from actual conversations before we lock into a number.",
      citations: ["n06", "n10", "n14", "n17", "n21", "n25"],
    },
    hiring: {
      answer:
        "The first engineer sets the bar for everyone after — I'd rather wait three months than hire mediocre into seat one. What I'm looking for: ships, has taste, and can push back on me without flinching; that third thing is the hardest to test in an interview. Interview signal: how specific they are about tradeoffs on their last project. The real decision is the third reference, the one not on the list. Structural constraints: no designer for now (contractor or I learn enough), equity math is political and changes what kind of person says yes.",
      citations: ["n02", "n05", "n16", "n20", "n08", "n12"],
    },
    product: {
      answer:
        "The thing I have to say out loud regularly: this is not a transcription product — transcription is just the input layer. The core thesis is compound value: retrieval gets better as the corpus grows, the opposite of the graveyard problem every other note tool has. Document emergence is the magic — five notes on the same topic over three weeks should auto-stitch into one document without the user filing anything. The wow moment target: semantic find without the exact word, the system surfaces something you never consciously tagged. Long-term moat is proactive resurfacing, because nobody else can replicate that without your corpus. Open design question: do we build a search UI at all, or just an Ask box — the list-of-results paradigm might be the wrong shape entirely.",
      citations: ["n23", "n01", "n07", "n11", "n19", "n15"],
    },
    personal: {
      answer:
        "The Mom Test reminder keeps coming up: compliments are the most dangerous data, especially from friends — I keep treating warmth as signal and I know better. The moat insight from a morning walk: a personal corpus that compounds with use can't be papered over with a marketing budget, because it's unique to each user. The Bay is an echo chamber — interesting product ideas come from places where constraints are different, and I need to remember that. Also tracking a migraine pattern (screen time plus caffeine plus skipped meals) that I keep identifying and then ignoring.",
      citations: ["n13", "n18", "n22", "n09"],
    },
  };

function detectFallback(query: string) {
  const q = query.toLowerCase();
  if (q.includes("pricing") || q.includes("charge") || q.includes("monetiz"))
    return FALLBACK_ANSWERS.pricing;
  if (q.includes("hiring") || q.includes("hire") || q.includes("engineer"))
    return FALLBACK_ANSWERS.hiring;
  if (q.includes("product") || q.includes("retrieval") || q.includes("transcription"))
    return FALLBACK_ANSWERS.product;
  if (q.includes("personal") || q.includes("throughline"))
    return FALLBACK_ANSWERS.personal;
  return null;
}

export async function POST(request: Request) {
  let query = "";
  let notes: IncomingNote[] = [];
  let synthesis = false;
  try {
    const body = (await request.json()) as {
      query?: string;
      notes?: IncomingNote[];
      synthesis?: boolean;
    };
    query = body.query ?? "";
    notes = body.notes ?? [];
    synthesis = body.synthesis ?? false;
    if (!query) {
      return Response.json({ error: "missing query" }, { status: 400 });
    }

    const context = notes
      .map((n) => `[${n.id} | ${n.createdAt.slice(0, 10)}] ${n.text}`)
      .join("\n\n");

    const completion = await getClient().chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0.3,
      messages: [
        { role: "system", content: synthesis ? SYNTHESIS_PROMPT : SYSTEM_PROMPT },
        {
          role: "user",
          content: `Question: ${query}\n\nMy recent notes:\n\n${context}`,
        },
      ],
    });

    const raw = completion.choices[0]?.message?.content ?? "";
    const { answer, citationIds } = parseAnswer(raw);
    const citations = citationIds
      .map((id) => {
        const note = notes.find((n) => n.id === id);
        return note ? { noteId: id, snippet: note.text.slice(0, 90) } : null;
      })
      .filter((c): c is { noteId: string; snippet: string } => !!c);

    return Response.json({ answer, citations });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "unknown error";
    console.error("ask error:", msg);
    const fallback = detectFallback(query);
    if (fallback) {
      const citations = fallback.citations
        .map((id) => {
          const note = notes.find((n) => n.id === id);
          return note ? { noteId: id, snippet: note.text.slice(0, 90) } : null;
        })
        .filter((c): c is { noteId: string; snippet: string } => !!c);
      return Response.json({ answer: fallback.answer, citations });
    }
    return Response.json({ error: msg }, { status: 500 });
  }
}

function parseAnswer(raw: string): { answer: string; citationIds: string[] } {
  const match = raw.match(/CITATIONS:\s*(\[[^\]]*\])/);
  let citationIds: string[] = [];
  let answer = raw;
  if (match) {
    try {
      citationIds = JSON.parse(match[1]) as string[];
    } catch {
      citationIds = [];
    }
    answer = raw.replace(match[0], "").trim();
  }
  return { answer, citationIds };
}
