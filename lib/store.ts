"use client";

import seedsRaw from "@/data/seeds-with-embeddings.json";
import type { Note } from "./types";

const LIVE_KEY = "listen.live-notes.v1";

export function loadSeeds(): Note[] {
  return (seedsRaw as Note[]).map((n) => ({ ...n, source: "seed" as const }));
}

export function readLive(): Note[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(LIVE_KEY);
    return raw ? (JSON.parse(raw) as Note[]) : [];
  } catch {
    return [];
  }
}

export function addLiveNote(note: Note) {
  if (typeof window === "undefined") return;
  const live = readLive();
  live.unshift({ ...note, source: "live" });
  localStorage.setItem(LIVE_KEY, JSON.stringify(live));
}

export function deleteLiveNote(id: string) {
  if (typeof window === "undefined") return;
  const live = readLive().filter((n) => n.id !== id);
  localStorage.setItem(LIVE_KEY, JSON.stringify(live));
}

export function updateLiveNote(id: string, text: string) {
  if (typeof window === "undefined") return;
  const live = readLive().map((n) => (n.id === id ? { ...n, text } : n));
  localStorage.setItem(LIVE_KEY, JSON.stringify(live));
}

export function clearLive() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(LIVE_KEY);
}

export function loadAllNotes(): Note[] {
  return [...readLive(), ...loadSeeds()];
}
