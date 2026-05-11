"use client";

export type Tab = "record" | "stream" | "ask";

type Props = {
  active: Tab;
  onChange: (tab: Tab) => void;
};

const TABS: { id: Tab; label: string; icon: React.ReactNode }[] = [
  {
    id: "record",
    label: "Record",
    icon: (
      <svg
        viewBox="0 0 24 24"
        className="h-5 w-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      >
        <rect x="9" y="3" width="6" height="12" rx="3" />
        <path d="M5 11a7 7 0 0 0 14 0" />
        <path d="M12 18v3" />
      </svg>
    ),
  },
  {
    id: "stream",
    label: "Threads",
    icon: (
      <svg
        viewBox="0 0 24 24"
        className="h-5 w-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      >
        <path d="M4 6h16" />
        <path d="M4 12h16" />
        <path d="M4 18h16" />
      </svg>
    ),
  },
  {
    id: "ask",
    label: "Ask",
    icon: (
      <svg
        viewBox="0 0 24 24"
        className="h-5 w-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      >
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.5-3.5" />
      </svg>
    ),
  },
];

export function TabBar({ active, onChange }: Props) {
  return (
    <nav className="sticky bottom-0 grid grid-cols-3 border-t border-[#E8E8E8] bg-white/95 backdrop-blur">
      {TABS.map((t) => {
        const isActive = active === t.id;
        return (
          <button
            key={t.id}
            type="button"
            onClick={() => onChange(t.id)}
            className={`flex flex-col items-center gap-1 py-3 font-mono text-[10px] uppercase tracking-[0.08em] transition-colors ${
              isActive ? "text-[#0021CC]" : "text-[#989898] hover:text-black"
            }`}
          >
            {t.icon}
            {t.label}
          </button>
        );
      })}
    </nav>
  );
}
