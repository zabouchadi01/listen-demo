"use client";

import { useEffect, useMemo, useState } from "react";

import { RecordButton } from "@/components/RecordButton";
import { NoteCard } from "@/components/NoteCard";
import { Citation } from "@/components/Citation";
import { TabBar, type Tab } from "@/components/TabBar";
import {
  addLiveNote,
  deleteLiveNote,
  loadSeeds,
  readLive,
  updateLiveNote,
} from "@/lib/store";
import { topK, type Ranked } from "@/lib/search";
import { ask, classify, embed, transcribe } from "@/lib/api";
import type { AskResponse, Note, Theme } from "@/lib/types";
import { ThemeCard } from "@/components/ThemeCard";
import { ThemeDocument, prefetchThemeDocument } from "@/components/ThemeDocument";

export default function Page() {
  const [tab, setTab] = useState<Tab>("record");
  const [liveNotes, setLiveNotes] = useState<Note[]>([]);
  const [seeds, setSeeds] = useState<Note[]>([]);

  useEffect(() => {
    setSeeds(loadSeeds());
    setLiveNotes(readLive());
  }, []);

  const allNotes = useMemo(() => [...liveNotes, ...seeds], [liveNotes, seeds]);

  function refreshLive() {
    setLiveNotes(readLive());
  }

  function handleEditNote(id: string, text: string) {
    updateLiveNote(id, text);
    refreshLive();
  }

  function jumpToNote(noteId: string) {
    setTab("stream");
    requestAnimationFrame(() => {
      const el = document.getElementById(`note-${noteId}`);
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
      el?.classList.add("ring-2", "ring-[#0021CC]");
      setTimeout(
        () => el?.classList.remove("ring-2", "ring-[#0021CC]"),
        2000,
      );
    });
  }

  return (
    <>
      <header className="flex items-center px-5 pt-6 pb-4">
        <h1 className="font-display text-[28px] leading-none tracking-[-0.04em] text-black">
          Listen
        </h1>
      </header>
      <main className="flex-1 overflow-y-auto px-5 pb-6">
        {tab === "record" && (
          <RecordPane
            onSaved={refreshLive}
            onEditNote={handleEditNote}
          />
        )}
        {tab === "stream" && (
          <StreamPane
            notes={allNotes}
            onJumpToNote={jumpToNote}
            onEditNote={handleEditNote}
          />
        )}
        {tab === "ask" && (
          <AskPane notes={allNotes} onCitationClick={jumpToNote} />
        )}
      </main>
      <TabBar active={tab} onChange={setTab} />
    </>
  );
}

function RecordPane({
  onSaved,
  onEditNote,
}: {
  onSaved: () => void;
  onEditNote: (id: string, text: string) => void;
}) {
  const [status, setStatus] = useState<
    "idle" | "transcribing" | "embedding" | "done" | "error"
  >("idle");
  const [transcript, setTranscript] = useState<string | null>(null);
  const [savedNoteId, setSavedNoteId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleRecorded(blob: Blob) {
    setStatus("transcribing");
    setTranscript(null);
    setSavedNoteId(null);
    setError(null);
    try {
      const text = await transcribe(blob);
      setTranscript(text);
      setStatus("embedding");
      const [embedding, theme] = await Promise.all([
        embed(text),
        classify(text),
      ]);
      const note: Note = {
        id: `live-${Date.now()}`,
        createdAt: new Date().toISOString(),
        text,
        embedding,
        source: "live",
        theme: theme ?? undefined,
      };
      addLiveNote(note);
      setSavedNoteId(note.id);
      onSaved();
      setStatus("done");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "something broke";
      setError(msg);
      setStatus("error");
    }
  }

  function handleDelete() {
    if (!savedNoteId) return;
    deleteLiveNote(savedNoteId);
    setSavedNoteId(null);
    setTranscript(null);
    setStatus("idle");
    onSaved();
  }

  return (
    <div className="flex h-full flex-col items-center gap-10 pt-[15vh]">
      <RecordButton
        onRecorded={handleRecorded}
        disabled={status === "transcribing" || status === "embedding"}
      />
      <div className="min-h-[100px] w-full max-w-sm text-center">
        {status === "idle" && transcript === null && (
          <p className="font-display text-[22px] leading-[1.1] tracking-[-0.04em]">
            <span className="text-black">Tap to record. </span>
            <span className="text-[rgba(0,0,0,0.5)]">
              Your thought becomes searchable.
            </span>
          </p>
        )}
        {status === "transcribing" && (
          <p className="animate-pulse font-mono text-[11px] uppercase tracking-[0.08em] text-[#989898]">
            Transcribing…
          </p>
        )}
        {status === "embedding" && (
          <p className="animate-pulse font-mono text-[11px] uppercase tracking-[0.08em] text-[#989898]">
            Indexing for search…
          </p>
        )}
        {status === "done" && transcript && (
          <div className="space-y-3 rounded-2xl bg-[#F7F7F7] px-5 py-4">
            <p className="text-[15px] leading-relaxed text-black">
              {transcript}
            </p>
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                aria-label="Edit"
                title="Edit"
                onClick={() => {
                  if (!savedNoteId) return;
                  const next = window.prompt("Edit transcript", transcript);
                  if (next !== null && next.trim() && next !== transcript) {
                    onEditNote(savedNoteId, next.trim());
                    setTranscript(next.trim());
                  }
                }}
                className="text-[#989898] hover:text-black"
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 20h9" />
                  <path d="M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4 12.5-12.5z" />
                </svg>
              </button>
              <button
                type="button"
                aria-label="Delete"
                title="Delete"
                onClick={handleDelete}
                className="text-[#989898] hover:text-red-500"
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M3 6h18" />
                  <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                  <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                  <path d="M10 11v6" />
                  <path d="M14 11v6" />
                </svg>
              </button>
            </div>
          </div>
        )}
        {status === "error" && (
          <p className="text-sm text-red-500">{error}</p>
        )}
      </div>
    </div>
  );
}

type StreamView = "chrono" | "theme";

const ALL_THEMES: Theme[] = ["pricing", "hiring", "product", "personal"];

function shouldDefaultToTheme(notes: Note[]): boolean {
  const themed = notes.filter((n) => n.theme);
  if (themed.length < 10) return false;
  const counts = new Map<Theme, number>();
  for (const n of themed) {
    if (!n.theme) continue;
    counts.set(n.theme, (counts.get(n.theme) ?? 0) + 1);
  }
  let themesWith3Plus = 0;
  for (const c of counts.values()) if (c >= 3) themesWith3Plus += 1;
  return themesWith3Plus >= 2;
}

function StreamPane({
  notes,
  onJumpToNote,
  onEditNote,
}: {
  notes: Note[];
  onJumpToNote: (id: string) => void;
  onEditNote: (id: string, text: string) => void;
}) {
  const sorted = useMemo(
    () =>
      [...notes].sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      ),
    [notes],
  );

  const themedDefault = useMemo(() => shouldDefaultToTheme(notes), [notes]);
  const [view, setView] = useState<StreamView>(
    themedDefault ? "theme" : "chrono",
  );
  const [openTheme, setOpenTheme] = useState<Theme | null>(null);

  const themeGroups = useMemo(() => {
    const groups = new Map<Theme, Note[]>();
    for (const n of sorted) {
      if (!n.theme) continue;
      const arr = groups.get(n.theme) ?? [];
      arr.push(n);
      groups.set(n.theme, arr);
    }
    return groups;
  }, [sorted]);

  const themesPresent = ALL_THEMES.filter(
    (t) => (themeGroups.get(t)?.length ?? 0) > 0,
  );

  useEffect(() => {
    if (view !== "theme") return;
    for (const t of themesPresent) {
      const tNotes = themeGroups.get(t) ?? [];
      if (tNotes.length > 0) prefetchThemeDocument(t, tNotes);
    }
  }, [view, themesPresent, themeGroups]);

  function handleCitationFromTheme(id: string) {
    setOpenTheme(null);
    setView("chrono");
    requestAnimationFrame(() => onJumpToNote(id));
  }

  if (view === "theme" && openTheme) {
    const themeNotes = themeGroups.get(openTheme) ?? [];
    return (
      <ThemeDocument
        theme={openTheme}
        notes={themeNotes}
        onBack={() => setOpenTheme(null)}
        onCitationClick={handleCitationFromTheme}
      />
    );
  }

  return (
    <div className="flex flex-col gap-4 pt-2">
      <ViewToggle
        view={view}
        onChange={(v) => {
          setView(v);
          setOpenTheme(null);
        }}
      />

      {view === "chrono" && (
        <div className="flex flex-col gap-4">
          {sorted.map((n) => (
            <NoteCard
              key={n.id}
              note={n}
              onEdit={n.source === "live" ? onEditNote : undefined}
            />
          ))}
        </div>
      )}

      {view === "theme" && (
        <div className="flex flex-col gap-4">
          {themesPresent.length === 0 && (
            <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#989898]">
              Themes appear once you have a few notes.
            </p>
          )}
          {themesPresent.map((t) => {
            const tNotes = themeGroups.get(t) ?? [];
            return (
              <ThemeCard
                key={t}
                theme={t}
                count={tNotes.length}
                preview={tNotes[0]?.text ?? ""}
                lastUpdated={tNotes[0]?.createdAt ?? new Date().toISOString()}
                onClick={() => setOpenTheme(t)}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

function ViewToggle({
  view,
  onChange,
}: {
  view: StreamView;
  onChange: (v: StreamView) => void;
}) {
  const opts: { id: StreamView; label: string }[] = [
    { id: "theme", label: "By theme" },
    { id: "chrono", label: "Chronological" },
  ];
  return (
    <div className="inline-flex w-fit rounded-full bg-[#EAEAEA] p-0.5">
      {opts.map((o) => {
        const active = view === o.id;
        return (
          <button
            key={o.id}
            type="button"
            onClick={() => onChange(o.id)}
            className={`rounded-full px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.08em] transition-colors ${
              active ? "bg-black text-white shadow-sm" : "text-[#6B6B6B] hover:text-black"
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

type Suggestion = { label: string; query: string };
const THEME_CHIPS: Suggestion[] = [
  {
    label: "the per-workspace pricing thread",
    query: "What's my thinking on per-workspace pricing?",
  },
  {
    label: "what the first engineer needs to be",
    query: "What do I want in the first engineer?",
  },
  {
    label: "why retrieval is the moat",
    query: "Why is retrieval the moat, not capture?",
  },
];

function AskPane({
  notes,
  onCitationClick,
}: {
  notes: Note[];
  onCitationClick: (id: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [synthesizing, setSynthesizing] = useState(false);
  const [results, setResults] = useState<Ranked[]>([]);
  const [askResponse, setAskResponse] = useState<AskResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function run(override?: string) {
    const q = (override ?? query).trim();
    if (!q) return;
    if (override !== undefined) setQuery(override);
    setSearching(true);
    setSynthesizing(false);
    setError(null);
    setAskResponse(null);
    setResults([]);
    try {
      const queryEmbedding = await embed(q);
      const ranked = topK(queryEmbedding, notes, 5);
      setResults(ranked);
      setSearching(false);
      setSynthesizing(true);
      const ctx = ranked.map((r) => r.note);
      const resp = await ask(q, ctx);
      setAskResponse(resp);
    } catch (err) {
      setError(err instanceof Error ? err.message : "request failed");
    } finally {
      setSearching(false);
      setSynthesizing(false);
    }
  }

  const hasResults = results.length > 0 || synthesizing || askResponse;
  const busy = searching || synthesizing;
  const showEmpty = !hasResults && !query.trim() && !error;

  function clear() {
    setQuery("");
    setResults([]);
    setAskResponse(null);
    setError(null);
    setSearching(false);
    setSynthesizing(false);
  }

  return (
    <div className="flex flex-col gap-4 pt-2">
      {!hasResults ? (
        <div className="flex items-start gap-2">
          <textarea
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                run();
              }
            }}
            placeholder="ask or search your notes…"
            rows={1}
            className="flex-1 resize-none rounded-3xl border border-[#E8E8E8] bg-white px-4 py-3 text-sm leading-relaxed placeholder:text-[#989898] focus:border-black focus:outline-none"
          />
          <button
            type="button"
            onClick={() => run()}
            disabled={busy || !query.trim()}
            className="shrink-0 rounded-full bg-black px-5 py-3 text-sm font-medium text-white disabled:opacity-40"
          >
            {busy ? "…" : "Ask"}
          </button>
        </div>
      ) : (
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 rounded-2xl bg-[#F7F7F7] px-4 py-3">
            <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#989898]">
              You asked
            </p>
            <p className="mt-1 text-[14px] leading-relaxed text-black">
              {query}
            </p>
          </div>
          <button
            type="button"
            onClick={clear}
            className="mt-1 shrink-0 font-mono text-[10px] uppercase tracking-[0.08em] text-[#989898] hover:text-black"
          >
            New question
          </button>
        </div>
      )}

      {error && <p className="text-xs text-red-500">{error}</p>}

      {showEmpty && (
        <div className="flex flex-col gap-6 pt-2">
          <section className="flex flex-col gap-3">
            <h3 className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#989898]">
              Suggested · or ask anything
            </h3>
            <div className="flex flex-wrap gap-2">
              {THEME_CHIPS.map((c) => (
                <button
                  key={c.label}
                  type="button"
                  onClick={() => run(c.query)}
                  className="rounded-full bg-[#F7F7F7] px-3.5 py-2 text-[13px] text-black transition-colors hover:bg-[#EBEBEB]"
                >
                  {c.label}
                </button>
              ))}
            </div>
          </section>
        </div>
      )}

      {hasResults && (
        <>
          <div className="min-h-[160px] rounded-2xl bg-black p-5 text-white shadow-[0_2px_9px_rgba(0,0,0,0.05),0_8px_17px_rgba(0,0,0,0.04),0_18px_23px_rgba(0,0,0,0.03)]">
            {askResponse ? (
              <>
                <p className="text-[15px] leading-relaxed">
                  {askResponse.answer}
                </p>
                {askResponse.citations.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {askResponse.citations.map((c, i) => (
                      <Citation
                        key={c.noteId}
                        citation={c}
                        index={i}
                        onClick={onCitationClick}
                      />
                    ))}
                  </div>
                )}
              </>
            ) : (
              <SynthesisSkeleton />
            )}
          </div>

          {results.length > 0 && (
            <div className="flex flex-col gap-3">
              <h3 className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#989898]">
                Sources
              </h3>
              {results.map((r) => {
                const idx = askResponse?.citations.findIndex(
                  (c) => c.noteId === r.note.id,
                );
                return (
                  <NoteCard
                    key={r.note.id}
                    note={r.note}
                    index={idx !== undefined && idx >= 0 ? idx : undefined}
                  />
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}

function SynthesisSkeleton() {
  return (
    <div className="animate-pulse" aria-label="Synthesizing answer">
      <div className="space-y-2">
        <div className="h-3 w-full rounded bg-white/10" />
        <div className="h-3 w-[94%] rounded bg-white/10" />
        <div className="h-3 w-[80%] rounded bg-white/10" />
      </div>
      <div className="mt-4 flex gap-1.5">
        <div className="h-5 w-10 rounded-full bg-white/10" />
        <div className="h-5 w-10 rounded-full bg-white/10" />
        <div className="h-5 w-10 rounded-full bg-white/10" />
      </div>
    </div>
  );
}
