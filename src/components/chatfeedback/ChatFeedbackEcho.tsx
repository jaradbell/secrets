/**
 * ChatFeedbackEcho (10E) — speech-recognition feedback on the decide view.
 *
 * The 10A–10D variants play out over a chat thread, so the user's words
 * always land as a settled bubble — you can see what the recognizer heard.
 * The decide view (the real CompareView: Healdsburg map, provider pins, the
 * detent sheet of ranked results) has no thread: replies are ephemeral (the
 * card blooms, speaks, and melts), and today the user's utterance is never
 * shown at all. Say "compare the first two restaurants" and the answer
 * just... arrives.
 *
 * This stage explores injecting the heard utterance into that ephemeral arc:
 *
 *   1. Tap the orb → listening. The orb's waveform rides the (simulated)
 *      mic level while the recognizer hears the utterance out.
 *   2. The utterance settles → the ephemeral card blooms from the dock
 *      carrying the heard words pinned at its top under a quiet "What I
 *      heard" label, the agent's particles and working shimmer beneath.
 *   3. The reply streams below the utterance, holds for a read, then the
 *      whole card melts. Nothing lands anywhere — the decide view is
 *      untouched — but the user saw exactly what was understood, inside
 *      the very surface that answered it.
 *
 * The backdrop is the actual CompareView, live: the sheet drags between
 * detents, provider chips re-rank, sorts toggle. Only its back button and
 * row-tap handoffs are inert here — this stage is about the voice arc.
 */
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CompareView } from "../transaction/CompareView";
import { MatchStyleProvider } from "../transaction/MatchRing";
import type { ProviderId } from "../transaction/data";
import { VoiceGlyph } from "../voice/VoiceGlyph";
import type { VoiceStatus } from "../voice/useVoiceInput";
import {
  CloseGlyph,
  KeyboardGlyph,
  PlusGlyph,
  ShimmerText,
  StreamedText,
} from "./ChatFeedbackStage";

/** The dock's dark material — the voice orb's ink. */
const ORB_INK = "#17141b";
const ORB_SIZE = 72;
const AUX_SIZE = 43;
const AUX_GAP = 16;

/** Simulated ASR pacing — words land one at a time while "listening". */
const HEAR_START_MS = 380;
const HEAR_WORD_MS = 175;
/** The beat after the last word settles, before the pill becomes the card —
    long enough to read your own words back. */
const HEAR_HOLD_MS = 620;

/** Reply stream pacing (matches the 10-series card). */
const STREAM_START_MS = 450;
const STREAM_WORD_MS = 72;
const READ_HOLD_MS = 2600;

/** Scripted exchanges, grounded in the compare surface's real data —
    best-match order is Valette (88) · Chalkboard (81) · Barndiva (76) ·
    Bravas (71). Runs cycle through these. */
const SCRIPTS: {
  ask: string;
  status: { text: string; holdMs: number }[];
  reply: string;
}[] = [
  {
    ask: "Compare the first two restaurants",
    status: [
      { text: "Pulling both up\u2026", holdMs: 1050 },
      { text: "Comparing what matters\u2026", holdMs: 1250 },
    ],
    reply:
      "Valette edges it \u2014 4.7 stars to Chalkboard\u2019s 4.4, and half the walk at 0.4 miles. Chalkboard is the livelier room if you\u2019d rather keep it casual \u2014 both have tables Saturday.",
  },
  {
    ask: "Which one works for a group of six?",
    status: [{ text: "Checking table sizes\u2026", holdMs: 1400 }],
    reply:
      "Bravas \u2014 it\u2019s tapas, built for sharing, and they seat six on the patio with an 8:00 slot open Saturday. Valette and Barndiva both cap at four.",
  },
  {
    ask: "Any of these open late tonight?",
    status: [{ text: "Checking tonight\u2019s hours\u2026", holdMs: 1400 }],
    reply:
      "Bravas pours until 11 and Chalkboard\u2019s kitchen runs to 10:30. Valette and Barndiva both seat their last tables around 9, so lean casual if it\u2019s a late one.",
  },
];

type Phase = "idle" | "listening" | "working" | "reply";

export function ChatFeedbackEcho() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [statusIdx, setStatusIdx] = useState(0);
  // Replay counter — keys the card/stream so every entry replays fresh.
  const [runIdx, setRunIdx] = useState(0);
  // Which exchange is up — natural runs cycle it; the harness picker sets it.
  const [scriptIdx, setScriptIdx] = useState(0);
  // The compare surface's provider chips stay live under the voice arc.
  const [provider, setProvider] = useState<ProviderId>("yelp");

  const script = SCRIPTS[scriptIdx];
  const timers = useRef<number[]>([]);
  const levelRef = useRef(0);

  const clearTimers = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };
  useEffect(() => clearTimers, []);

  // While listening the orb's waveform rides a simulated mic level.
  useEffect(() => {
    if (phase !== "listening") {
      levelRef.current = 0;
      return;
    }
    const id = window.setInterval(() => {
      levelRef.current = 0.2 + Math.random() * 0.55;
    }, 95);
    return () => window.clearInterval(id);
  }, [phase]);

  /** The card has had its moment — melt it; nothing lands (ephemeral). */
  const settle = () => {
    clearTimers();
    setPhase("idle");
    setRunIdx((i) => i + 1);
    setScriptIdx((i) => (i + 1) % SCRIPTS.length);
  };

  /** The full timed arc, from the top — safe to start from any state. */
  const start = () => {
    clearTimers();
    const s = SCRIPTS[scriptIdx];
    const words = s.ask.split(/\s+/);

    setStatusIdx(0);
    setPhase("listening");

    // The recognizer hears the utterance out (word-paced, nothing shown
    // yet — the orb's waveform is the only feedback while the mic is hot),
    // then the card blooms carrying what it understood and the agent works…
    let at = HEAR_START_MS + words.length * HEAR_WORD_MS + HEAR_HOLD_MS;
    timers.current.push(window.setTimeout(() => setPhase("working"), at));
    s.status.forEach((beat, i) => {
      at += beat.holdMs;
      if (i < s.status.length - 1) {
        timers.current.push(window.setTimeout(() => setStatusIdx(i + 1), at));
      }
    });

    // …and the reply streams into the same surface, then melts.
    timers.current.push(
      window.setTimeout(() => {
        setPhase("reply");
        const replyWords = s.reply.split(/\s+/).length;
        const streamMs = STREAM_START_MS + replyWords * STREAM_WORD_MS;
        timers.current.push(window.setTimeout(settle, streamMs + READ_HOLD_MS));
      }, at),
    );
  };

  /** The orb only starts a run at rest (mid-run taps are inert). */
  const run = () => {
    if (phase === "idle") start();
  };

  /** Harness control — jump straight to a beat and hold there (no timers),
      so each state can be inspected. The orb / Play runs the timed arc. */
  const jump = (p: Phase) => {
    clearTimers();
    if (p === "working") setStatusIdx(0);
    if (p === "reply") setRunIdx((i) => i + 1);
    setPhase(p);
  };

  const glyphStatus: VoiceStatus =
    phase === "listening"
      ? "listening"
      : phase === "working"
        ? "thinking"
        : phase === "reply"
          ? "responding"
          : "idle";

  const listening = phase === "listening";
  const cardUp = phase === "working" || phase === "reply";
  const statusLine =
    script.status[Math.min(statusIdx, script.status.length - 1)].text;

  return (
    <div className="relative min-h-0 flex-1 overflow-hidden">
      {/* ── The actual decide view — map, pins, detent sheet — live ── */}
      <MatchStyleProvider style="chip-below">
        <CompareView
          origin={{ top: 0, right: 0, bottom: 0, left: 0 }}
          provider={provider}
          onSelectProvider={setProvider}
          onClose={() => {}}
          onOpenPlace={() => {}}
        />
      </MatchStyleProvider>

      {/* ── Dock, floating over the sheet ───────────────────────────── */}
      <div className="pointer-events-none absolute inset-x-4 bottom-[calc(var(--safe-bottom)+20px)] z-40 flex flex-col items-center">
        {/* The dock row — aux discs hung off center, orb between. The
              compare surface's own bottom scrim frosts the rows out
              beneath them. */}
        <div
          className="relative flex items-center justify-center"
          style={{ height: ORB_SIZE }}
        >
          <AnimatePresence>
            {!cardUp && (
              <motion.button
                key="aux-plus"
                type="button"
                aria-label="New"
                className="pointer-events-auto absolute top-1/2 flex -translate-y-1/2 items-center justify-center rounded-full shadow-[0_10px_26px_-10px_rgba(20,16,28,0.55)] outline-none"
                style={{
                  width: AUX_SIZE,
                  height: AUX_SIZE,
                  background: ORB_INK,
                  right: `calc(50% + ${ORB_SIZE / 2 + AUX_GAP}px)`,
                }}
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.6 }}
                transition={{ type: "spring", stiffness: 380, damping: 28 }}
              >
                <PlusGlyph />
              </motion.button>
            )}
            {!cardUp && (
              <motion.button
                key="aux-keys"
                type="button"
                aria-label="Type instead"
                className="pointer-events-auto absolute top-1/2 flex -translate-y-1/2 items-center justify-center rounded-full shadow-[0_10px_26px_-10px_rgba(20,16,28,0.55)] outline-none"
                style={{
                  width: AUX_SIZE,
                  height: AUX_SIZE,
                  background: ORB_INK,
                  left: `calc(50% + ${ORB_SIZE / 2 + AUX_GAP}px)`,
                }}
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.6 }}
                transition={{ type: "spring", stiffness: 380, damping: 28 }}
              >
                <KeyboardGlyph />
              </motion.button>
            )}
          </AnimatePresence>

          <motion.button
            type="button"
            aria-label={
              listening
                ? "Listening"
                : cardUp
                  ? statusLine
                  : "Ask about the results"
            }
            onClick={run}
            className="pointer-events-auto relative flex items-center justify-center overflow-hidden shadow-[0_14px_36px_-14px_rgba(20,16,28,0.6)] outline-none select-none"
            style={{
              borderRadius: 9999,
              background: ORB_INK,
              width: ORB_SIZE,
              height: ORB_SIZE,
            }}
            whileTap={phase === "idle" ? { scale: 0.95 } : undefined}
          >
            <VoiceGlyph status={glyphStatus} levelRef={levelRef} size={30} />
          </motion.button>
        </div>
      </div>

      {/* ── The ephemeral card — blooms from the dock when the utterance
            settles, the heard words pinned at its top ─────────────────── */}
      <AnimatePresence>
        {cardUp && (
          <motion.div
            key={`card-${runIdx}`}
            initial={{ opacity: 1, scale: 0.3, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{
              opacity: 0,
              scale: 0.92,
              y: 14,
              transition: { duration: 0.26, ease: "easeOut" },
            }}
            transition={{ type: "spring", stiffness: 260, damping: 26 }}
            className="absolute inset-x-4 bottom-[calc(var(--safe-bottom)+16px)] z-50 overflow-hidden shadow-[0_28px_70px_-24px_rgba(10,8,14,0.7)]"
            style={{
              borderRadius: 32,
              background: ORB_INK,
              maxHeight: "44%",
              transformOrigin: "50% 82%",
            }}
          >
            <button
              type="button"
              aria-label="Dismiss"
              onClick={settle}
              className="absolute top-3.5 right-3.5 z-10 flex size-9 items-center justify-center rounded-full outline-none transition-opacity active:opacity-60"
            >
              <CloseGlyph />
            </button>

            <div className="px-6 pt-5 pb-6">
              {/* What the recognizer understood — the injection this
                    variant exists for. Quiet label, the words verbatim. */}
              <p className="text-[12px] font-medium text-[#f5f2fa]/45">
                What I heard
              </p>
              <p className="mt-1 text-[15px] leading-snug text-[#f5f2fa]/65">
                &ldquo;{script.ask}&rdquo;
              </p>

              <div className="mt-4 border-t border-[#f5f2fa]/12 pt-4">
                {/* The agent's particles stay seated through the whole
                      answer — thinking while it works, the responding ring
                      while the reply streams (the glyph morphs between the
                      two on its own). The shimmer rides beside it only
                      while working. */}
                <div className="flex items-center gap-2.5">
                  <VoiceGlyph
                    status={phase === "working" ? "thinking" : "responding"}
                    levelRef={levelRef}
                    size={26}
                  />
                  <AnimatePresence mode="wait" initial={false}>
                    {phase === "working" && (
                      <motion.span
                        key={statusLine}
                        exit={{
                          opacity: 0,
                          y: -5,
                          transition: { duration: 0.18 },
                        }}
                      >
                        <ShimmerText text={statusLine} onInk />
                      </motion.span>
                    )}
                  </AnimatePresence>
                </div>
                {phase === "reply" && (
                  <motion.div
                    className="mt-3"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1, transition: { duration: 0.2 } }}
                  >
                    <StreamedText
                      key={`reply-${runIdx}-${scriptIdx}`}
                      text={script.reply}
                    />
                  </motion.div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Harness chrome (9G's grammar) — beside the frame, not in it:
            pick the utterance, freeze any beat, or play the full arc. ── */}
      {createPortal(
        <div className="fixed right-10 bottom-10 z-20 flex flex-col items-end gap-2">
          <label
            htmlFor="echo-utterance"
            className="text-[11px] font-medium tracking-[0.08em] text-ink-tertiary uppercase"
          >
            Utterance
          </label>
          <select
            id="echo-utterance"
            value={scriptIdx}
            onChange={(e) => setScriptIdx(Number(e.target.value))}
            className="cursor-pointer appearance-none rounded-full bg-white py-2 pr-9 pl-4 text-[12px] font-medium text-ink shadow-[inset_0_0_0_1px_rgba(0,0,0,0.1)] outline-none transition-transform duration-200 ease-out active:scale-[0.97]"
            style={{
              backgroundImage:
                "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 8 8'%3E%3Cpath d='M1 2.5 4 6 7 2.5' fill='none' stroke='%23666' stroke-width='1.2'/%3E%3C/svg%3E\")",
              backgroundRepeat: "no-repeat",
              backgroundPosition: "right 14px center",
              backgroundSize: 10,
            }}
          >
            {SCRIPTS.map((s, i) => (
              <option key={s.ask} value={i}>
                {s.ask}
              </option>
            ))}
          </select>

          <span className="mt-2 text-[11px] font-medium tracking-[0.08em] text-ink-tertiary uppercase">
            State
          </span>
          <div className="flex items-center gap-1.5">
            {(
              [
                { p: "idle", label: "Idle" },
                { p: "listening", label: "Listening" },
                { p: "working", label: "Working" },
                { p: "reply", label: "Reply" },
              ] as { p: Phase; label: string }[]
            ).map(({ p, label }) => (
              <button
                key={p}
                type="button"
                aria-pressed={phase === p}
                onClick={() => jump(p)}
                className={`cursor-pointer rounded-full px-3.5 py-2 text-[12px] font-medium outline-none transition-[transform,background-color,color] duration-200 ease-out active:scale-[0.95] ${
                  phase === p
                    ? "bg-ink text-white"
                    : "bg-white text-ink shadow-[inset_0_0_0_1px_rgba(0,0,0,0.1)]"
                }`}
              >
                {label}
              </button>
            ))}
            <button
              type="button"
              onClick={start}
              aria-label="Play the full arc"
              title="Play the full arc"
              className="flex size-[34px] cursor-pointer items-center justify-center rounded-full bg-white text-ink shadow-[inset_0_0_0_1px_rgba(0,0,0,0.1)] outline-none transition-transform duration-200 ease-out active:scale-[0.92]"
            >
              <svg
                width="12"
                height="12"
                viewBox="0 0 12 12"
                aria-hidden="true"
              >
                <path d="M2.5 1.5 10.5 6 2.5 10.5Z" fill="currentColor" />
              </svg>
            </button>
          </div>
        </div>,
        document.body,
      )}
    </div>
  );
}
