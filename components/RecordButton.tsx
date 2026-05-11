"use client";

import { useEffect, useRef, useState } from "react";

type Props = {
  onRecorded: (blob: Blob) => void;
  disabled?: boolean;
};

const N = 8;
const BASE_R = 64;

function buildBlobPath(t: number, level: number) {
  const amp = 3 + level * 22;
  const pts: Array<[number, number, number, number]> = [];
  for (let i = 0; i < N; i++) {
    const angle = (i / N) * Math.PI * 2;
    const phase = i * 0.9;
    const freq = 1.4 + (i % 3) * 0.35;
    const r = BASE_R + Math.sin(t * freq + phase) * amp;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const tlen = ((Math.PI * 2) / N) * r * 0.42;
    pts.push([cos * r, sin * r, -sin * tlen, cos * tlen]);
  }
  let d = `M ${pts[0][0].toFixed(2)} ${pts[0][1].toFixed(2)}`;
  for (let i = 0; i < N; i++) {
    const [x1, y1, tx1, ty1] = pts[i];
    const [x2, y2, tx2, ty2] = pts[(i + 1) % N];
    d +=
      ` C ${(x1 + tx1).toFixed(2)} ${(y1 + ty1).toFixed(2)}` +
      ` ${(x2 - tx2).toFixed(2)} ${(y2 - ty2).toFixed(2)}` +
      ` ${x2.toFixed(2)} ${y2.toFixed(2)}`;
  }
  return d + " Z";
}

export function RecordButton({ onRecorded, disabled }: Props) {
  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const startedAtRef = useRef<number>(0);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const rafRef = useRef<number | null>(null);
  const levelRef = useRef(0);
  const pathRef = useRef<SVGPathElement | null>(null);
  const animStartRef = useRef(0);

  function teardownAudio() {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    analyserRef.current = null;
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    levelRef.current = 0;
  }

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      recorderRef.current?.stream.getTracks().forEach((t) => t.stop());
      teardownAudio();
    };
  }, []);

  async function start() {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      chunksRef.current = [];
      mr.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      mr.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, {
          type: chunksRef.current[0]?.type || "audio/webm",
        });
        onRecorded(blob);
      };
      mr.start();
      recorderRef.current = mr;
      startedAtRef.current = Date.now();
      setElapsed(0);
      timerRef.current = window.setInterval(() => {
        setElapsed(Math.floor((Date.now() - startedAtRef.current) / 1000));
      }, 250);

      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      const ctx = new Ctx();
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      source.connect(analyser);
      audioCtxRef.current = ctx;
      analyserRef.current = analyser;

      const buf = new Uint8Array(analyser.fftSize);
      animStartRef.current = performance.now();
      const tick = () => {
        const a = analyserRef.current;
        if (!a) return;
        a.getByteTimeDomainData(buf);
        let sum = 0;
        for (let i = 0; i < buf.length; i++) {
          const v = (buf[i] - 128) / 128;
          sum += v * v;
        }
        const rms = Math.sqrt(sum / buf.length);
        const boosted = Math.min(1, rms * 2.5);
        const next = Math.max(0.05, levelRef.current * 0.7 + boosted * 0.3);
        levelRef.current = next;
        const t = (performance.now() - animStartRef.current) / 1000;
        if (pathRef.current) {
          pathRef.current.setAttribute("d", buildBlobPath(t, next));
        }
        rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);

      setRecording(true);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "mic unavailable";
      setError(msg);
    }
  }

  function stop() {
    recorderRef.current?.stop();
    recorderRef.current = null;
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    teardownAudio();
    setRecording(false);
  }

  function fmt(s: number) {
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}:${r.toString().padStart(2, "0")}`;
  }

  return (
    <div className="flex flex-col items-center gap-5">
      <button
        type="button"
        onClick={recording ? stop : start}
        disabled={disabled}
        className="relative h-40 w-40 transition-transform active:scale-95 disabled:opacity-40"
        aria-label={recording ? "Stop recording" : "Start recording"}
      >
        {recording ? (
          <>
            <svg
              viewBox="-100 -100 200 200"
              className="absolute inset-0 h-full w-full overflow-visible"
              aria-hidden
            >
              <path
                ref={pathRef}
                fill="#ef4444"
                d={buildBlobPath(0, 0.05)}
              />
            </svg>
            <span className="absolute left-1/2 top-1/2 h-8 w-8 -translate-x-1/2 -translate-y-1/2 rounded bg-white" />
          </>
        ) : (
          <span className="absolute left-1/2 top-1/2 flex h-32 w-32 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#0021CC] shadow-[0_0_0_0_rgba(0,34,255,0)] transition-shadow hover:shadow-[0_0_0_12px_rgba(0,34,255,0.18)]">
            <span className="h-12 w-12 rounded-full bg-white" />
          </span>
        )}
      </button>
      <div className="font-mono text-[11px] uppercase tracking-[0.08em] tabular-nums">
        {recording ? (
          <span className="flex items-center gap-2.5 text-black">
            <span className="flex items-end gap-[2px]">
              <span className="h-2 w-[2px] animate-[meter_0.9s_ease-in-out_infinite] rounded-sm bg-red-500" style={{ animationDelay: "0ms" }} />
              <span className="h-3 w-[2px] animate-[meter_0.9s_ease-in-out_infinite] rounded-sm bg-red-500" style={{ animationDelay: "120ms" }} />
              <span className="h-2.5 w-[2px] animate-[meter_0.9s_ease-in-out_infinite] rounded-sm bg-red-500" style={{ animationDelay: "240ms" }} />
              <span className="h-3.5 w-[2px] animate-[meter_0.9s_ease-in-out_infinite] rounded-sm bg-red-500" style={{ animationDelay: "360ms" }} />
              <span className="h-2 w-[2px] animate-[meter_0.9s_ease-in-out_infinite] rounded-sm bg-red-500" style={{ animationDelay: "480ms" }} />
            </span>
            Recording {fmt(elapsed)}
          </span>
        ) : null}
      </div>
      {error && (
        <div className="max-w-xs text-center text-xs text-red-500">{error}</div>
      )}
    </div>
  );
}
