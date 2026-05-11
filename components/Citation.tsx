"use client";

import type { Citation as CitationType } from "@/lib/types";

type Props = {
  citation: CitationType;
  index: number;
  onClick?: (noteId: string) => void;
};

export function Citation({ citation, index, onClick }: Props) {
  return (
    <button
      type="button"
      onClick={() => onClick?.(citation.noteId)}
      className="inline-flex items-center rounded-full bg-white px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.08em] text-[#0021CC] hover:bg-[#EBEBEB]"
      title={citation.snippet}
    >
      <span>{String(index + 1).padStart(2, "0")}</span>
    </button>
  );
}
