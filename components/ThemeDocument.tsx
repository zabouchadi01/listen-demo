"use client";

import { useEffect, useMemo, useState } from "react";
import type { AskResponse, Note, Theme } from "@/lib/types";
import { ask } from "@/lib/api";
import { NoteCard } from "@/components/NoteCard";
import { Citation } from "@/components/Citation";

type Props = {
  theme: Theme;
  notes: Note[];
  onBack: () => void;
  onCitationClick: (id: string) => void;
};

const cache = new Map<string, AskResponse>();
const inflight = new Map<string, Promise<AskResponse>>();

function cacheKey(theme: Theme, notes: Note[]): string {
  const ids = notes
    .map((n) => n.id)
    .sort()
    .join(",");
  return `${theme}::${ids}`;
}

export function prefetchThemeDocument(theme: Theme, notes: Note[]): void {
  const sorted = [...notes].sort(
    (a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
  const key = cacheKey(theme, sorted);
  if (cache.has(key) || inflight.has(key)) return;
  const p = ask(promptFor(theme), sorted, true)
    .then((resp) => {
      cache.set(key, resp);
      inflight.delete(key);
      return resp;
    })
    .catch((err) => {
      inflight.delete(key);
      throw err;
    });
  inflight.set(key, p);
}

function promptFor(theme: Theme): string {
  switch (theme) {
    case "pricing":
      return "Synthesize my pricing thinking across all these notes. Cover: the model shape I'm leaning toward (per-workspace, free capture with paid retrieval), the specific mechanism I keep returning to, the active tensions I haven't resolved, and my go-to-market instinct. Capture every distinct idea, don't flatten them into one thread.";
    case "hiring":
      return "Synthesize my hiring thinking across all these notes. Cover: the bar I've set for the first engineer and why it's non-negotiable, how I actually evaluate candidates, the structural constraints I'm navigating, and the linkages between hiring decisions and other bets. Capture every distinct idea.";
    case "product":
      return "Synthesize my product thinking across all these notes. Cover: the core positioning conviction, the compound-value thesis, what document emergence looks like, the wow-moment target, the long-term moat, and the open design questions I haven't answered. Capture every distinct idea.";
    case "personal":
      return "Synthesize the throughline across my personal notes. Cover: the research discipline I keep reminding myself of, the competitive moat insight, the observation about environment and echo chambers, and any health patterns I'm tracking. Capture every distinct idea.";
  }
}

export function ThemeDocument({
  theme,
  notes,
  onBack,
  onCitationClick,
}: Props) {
  const sorted = useMemo(
    () =>
      [...notes].sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      ),
    [notes],
  );
  const key = useMemo(() => cacheKey(theme, sorted), [theme, sorted]);

  const [response, setResponse] = useState<AskResponse | null>(
    cache.get(key) ?? null,
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (response) return;
    let cancelled = false;
    (async () => {
      try {
        const cached = cache.get(key);
        if (cached) {
          if (!cancelled) setResponse(cached);
          return;
        }
        const pending = inflight.get(key);
        const resp = pending ? await pending : await ask(promptFor(theme), sorted, true);
        if (cancelled) return;
        cache.set(key, resp);
        setResponse(resp);
      } catch (err) {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "synthesis failed");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [key, theme, sorted, response]);

  return (
    <div className="flex flex-col gap-4 pt-2">
      <div className="flex items-center">
        <button
          type="button"
          onClick={onBack}
          className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#989898] hover:text-black"
        >
          ← Themes
        </button>
      </div>

      <h2 className="font-display text-[28px] leading-[1.05] tracking-[-0.04em] text-black">
        {headlineFor(theme)}
      </h2>

      <div className="min-h-[160px] rounded-2xl bg-black p-5 text-white shadow-[0_2px_9px_rgba(0,0,0,0.05),0_8px_17px_rgba(0,0,0,0.04),0_18px_23px_rgba(0,0,0,0.03)]">
        {response ? (
          <>
            <p className="text-[15px] leading-relaxed">{response.answer}</p>
            {response.citations.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-1.5">
                {response.citations.map((c, i) => (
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
        ) : error ? (
          <p className="text-sm text-red-300">{error}</p>
        ) : (
          <SynthesisSkeleton />
        )}
      </div>

      <div className="flex flex-col gap-3">
        <h3 className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#989898]">
          {sorted.length} note{sorted.length === 1 ? "" : "s"} in this theme
        </h3>
        {sorted.map((n) => {
          const citationIdx = response?.citations.findIndex(
            (c) => c.noteId === n.id,
          );
          return (
            <NoteCard
              key={n.id}
              note={n}
              index={
                citationIdx !== undefined && citationIdx >= 0
                  ? citationIdx
                  : undefined
              }
            />
          );
        })}
      </div>
    </div>
  );
}

function headlineFor(theme: Theme): string {
  switch (theme) {
    case "pricing":
      return "Pricing thread";
    case "hiring":
      return "Hiring thread";
    case "product":
      return "Product thread";
    case "personal":
      return "Personal thread";
  }
}

function SynthesisSkeleton() {
  return (
    <div className="animate-pulse" aria-label="Synthesizing">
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
