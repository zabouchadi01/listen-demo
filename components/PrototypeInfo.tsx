export function PrototypeInfo() {
  return (
    <aside className="hidden lg:flex lg:h-[100dvh] lg:w-[clamp(380px,38vw,560px)] lg:flex-col lg:overflow-y-auto lg:bg-[#0021CC] lg:px-10 lg:py-12 lg:text-white">
      <div className="flex flex-col gap-10">
        <header className="flex flex-col gap-3">
          <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-white/60">
            Listen Labs· case study prototype
          </p>
          <h2 className="font-display text-[34px] leading-[1.05] tracking-[-0.04em]">
            Voice notes that compound
          </h2>
          <p className="text-[14px] leading-relaxed text-white/80">
            Mobile app to capture, transcribe, organize and search voice notes.
          </p>
        </header>

        <Section label="What's real / what's stubbed">
          <div className="flex flex-col divide-y divide-white/15 rounded-2xl bg-white/8">
            <Row real>Speech-to-text (Whisper via API)</Row>
            <Row real>Embeddings</Row>
            <Row real>Synthesis with cited sources</Row>
            <Row real>Theme classification on each new note</Row>
            <Row>Historical 30 notes (handcrafted, not real history)</Row>
            <Row>The search is rough and mocked (e.g. no reranking) </Row>
          </div>
        </Section>

        <Section label="The one decision that matters">
          <p className="text-[14px] leading-relaxed text-white/90">
            Capture is table stakes. <strong>Retrieval is the moat.</strong> The prototype puts disproportionate weight
            on automatically organizing and synthesizing the notes
          </p>
        </Section>

        <footer className="mt-2 border-t border-white/15 pt-6">
          <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-white/50">
            Ziad Abouchadi · April 2026
          </p>
        </footer>
      </div>
    </aside>
  );
}

function Section({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-3">
      <h3 className="font-mono text-[10px] uppercase tracking-[0.12em] text-white/60">
        {label}
      </h3>
      {children}
    </section>
  );
}

function Row({
  children,
  real = false,
}: {
  children: React.ReactNode;
  real?: boolean;
}) {
  return (
    <div className="flex items-start gap-3 px-4 py-3">
      <span
        className={`mt-[5px] inline-block h-1.5 w-1.5 shrink-0 rounded-full ${
          real ? "bg-white" : "bg-white/30"
        }`}
        aria-hidden="true"
      />
      <span
        className={`text-[13px] leading-relaxed ${
          real ? "text-white" : "text-white/65"
        }`}
      >
        <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-white/50">
          {real ? "real" : "stub"}
        </span>
        <span className="ml-2">{children}</span>
      </span>
    </div>
  );
}
