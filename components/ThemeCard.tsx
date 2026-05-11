"use client";

import type { Theme } from "@/lib/types";

type Props = {
  theme: Theme;
  count: number;
  preview: string;
  lastUpdated: string;
  onClick: () => void;
};

export function ThemeCard({
  theme,
  count,
  preview,
  lastUpdated,
  onClick,
}: Props) {
  const dateStr = new Date(lastUpdated).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });

  return (
    <button
      type="button"
      onClick={onClick}
      className="group rounded-2xl bg-white p-5 text-left shadow-[0_2px_9px_rgba(0,0,0,0.05),0_8px_17px_rgba(0,0,0,0.04),0_18px_23px_rgba(0,0,0,0.03)] transition-transform active:scale-[0.99]"
    >
      <p className="font-display text-[22px] leading-[1.1] tracking-[-0.04em] text-black">
        {titleFor(theme)}
      </p>
      <p className="mt-3 line-clamp-2 text-[13px] leading-relaxed text-[rgba(0,0,0,0.5)]">
        {preview}
      </p>
      <div className="mt-4 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.08em] text-[#989898]">
        <span>
          {count} note{count === 1 ? "" : "s"} · updated {dateStr}
        </span>
        <span
          aria-hidden
          className="text-[#989898] transition-colors group-hover:text-[#0021CC]"
        >
          →
        </span>
      </div>
    </button>
  );
}

function titleFor(theme: Theme): string {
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
