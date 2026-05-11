"use client";

import type { Note } from "@/lib/types";

type Props = {
  note: Note;
  highlight?: boolean;
  index?: number;
  onEdit?: (id: string, text: string) => void;
};

export function NoteCard({ note, highlight, index, onEdit }: Props) {
  const dateStr = new Date(note.createdAt).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
  const timeStr = new Date(note.createdAt).toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });

  return (
    <div
      id={`note-${note.id}`}
      className={`relative rounded-2xl bg-white p-5 shadow-[0_2px_9px_rgba(0,0,0,0.05),0_8px_17px_rgba(0,0,0,0.04),0_18px_23px_rgba(0,0,0,0.03)] transition-colors ${
        highlight ? "ring-2 ring-[#0021CC]" : ""
      }`}
    >
      {index !== undefined && (
        <span className="absolute right-4 top-4 inline-flex items-center rounded-full bg-[#F7F7F7] px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] text-[#0021CC]">
          {String(index + 1).padStart(2, "0")}
        </span>
      )}
      <p className={`text-[15px] leading-relaxed text-black ${index !== undefined ? "pr-10" : ""}`}>{note.text}</p>
      <div className="mt-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Play recording"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F7F7F7] text-black transition-colors hover:bg-[#EBEBEB]"
          >
            <svg
              width="10"
              height="12"
              viewBox="0 0 10 12"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M0 0 L10 6 L0 12 Z" />
            </svg>
          </button>
          {onEdit && (
            <button
              type="button"
              aria-label="Edit"
              title="Edit"
              onClick={() => {
                const next = window.prompt("Edit transcript", note.text);
                if (next !== null && next.trim() && next !== note.text) {
                  onEdit(note.id, next.trim());
                }
              }}
              className="text-[#989898] hover:text-black"
            >
              <svg
                width="12"
                height="12"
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
          )}
        </div>
        <div className="flex items-center gap-3 font-mono text-[9px] uppercase tracking-[0.08em] text-[#989898]">
          <span>
            {dateStr} · {timeStr}
          </span>
        </div>
      </div>
    </div>
  );
}
