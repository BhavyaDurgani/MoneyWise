"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight } from "lucide-react";

const INTRO_STORAGE_KEY = "moneywise_cinema_intro_v3";
const REPLAY_EVENT = "moneywise:replay-intro";

const FILM_GRAIN_BG =
  'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 200 200\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.85\' numOctaves=\'3\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23n)\' opacity=\'0.5\'/%3E%3C/svg%3E")';

const EASE = [0.22, 1, 0.36, 1] as const;

const INTRO_ASSETS = [
  "/images/intro/rupee.jpg",
  "/images/intro/intro-save.jpg",
  "/images/intro/intro-debt.jpg",
  "/images/intro/coins.jpg",
  "/images/intro/intro-desk.jpg",
];

export function triggerLandingIntroReplay() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(REPLAY_EVENT));
  }
}

/**
 * Four-shot photographic intro sequence (~8.7s total, skippable and replayable).
 * Plays once per tab session via sessionStorage; disabled under reduced motion.
 */
export function LandingIntroScene() {
  const [visible, setVisible] = useState(false);
  const [shot, setShot] = useState<0 | 1 | 2 | 3 | 4>(0);
  const timersRef = useRef<number[]>([]);

  function clearTimers() {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
  }

  function startSequence() {
    clearTimers();
    setShot(0);
    setVisible(true);

    // Preload unique intro assets so every transition is zero-flicker
    INTRO_ASSETS.forEach((src) => {
      const img = new window.Image();
      img.src = src;
    });

    timersRef.current.push(
      window.setTimeout(() => setShot(1), 2000),
      window.setTimeout(() => setShot(2), 4600),
      window.setTimeout(() => setShot(3), 6300),
      window.setTimeout(() => setShot(4), 8700),
      window.setTimeout(() => {
        setVisible(false);
        try {
          window.sessionStorage.setItem(INTRO_STORAGE_KEY, "1");
        } catch {
          // ignore storage errors
        }
      }, 9650)
    );
  }

  function handleSkip() {
    clearTimers();
    setVisible(false);
    try {
      window.sessionStorage.setItem(INTRO_STORAGE_KEY, "1");
    } catch {
      // ignore
    }
  }

  useEffect(() => {
    const prefersReduced =
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

    const raf = window.requestAnimationFrame(() => {
      if (prefersReduced) return;
      let seen = false;
      try {
        seen = window.sessionStorage.getItem(INTRO_STORAGE_KEY) === "1";
      } catch {
        seen = false;
      }
      if (!seen) {
        startSequence();
      }
    });

    const onReplay = () => startSequence();
    window.addEventListener(REPLAY_EVENT, onReplay);

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener(REPLAY_EVENT, onReplay);
      clearTimers();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!visible) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [visible]);

  const beatLabel =
    shot === 0 ? "01 / 04" : shot === 1 ? "02 / 04" : shot === 2 ? "03 / 04" : "04 / 04";

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="cinema-intro-curtain"
          initial={{ clipPath: "inset(0% 0% 0% 0%)" }}
          animate={{
            clipPath: shot === 4 ? "inset(0% 0% 100% 0%)" : "inset(0% 0% 0% 0%)",
          }}
          exit={{ clipPath: "inset(0% 0% 100% 0%)" }}
          transition={{ duration: 0.95, ease: [0.76, 0, 0.24, 1] }}
          className="fixed inset-0 z-50 bg-[#0B0B0A] text-[#F0EDE6] overflow-hidden select-none"
          role="dialog"
          aria-label="MoneyWise cinematic introduction"
        >
          {/* ── SHOT 01: UNIQUE INDIAN RUPEE BANKNOTE MACRO (0.0s -> 2.0s) ── */}
          <AnimatePresence>
            {shot === 0 && (
              <motion.div
                key="shot-01"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.55 }}
                className="absolute inset-0"
              >
                <motion.div
                  aria-hidden="true"
                  initial={{ scale: 1.1, x: "1.5%" }}
                  animate={{ scale: 1.0, x: "0%" }}
                  transition={{ duration: 2.4, ease: EASE }}
                  className="absolute inset-0 bg-cover bg-center"
                  style={{ backgroundImage: 'url("/images/intro/rupee.jpg")' }}
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-r from-[#0B0B0A]/92 via-[#0B0B0A]/58 to-[#0B0B0A]/15"
                />
                <div className="relative z-10 h-full mx-auto max-w-7xl px-6 sm:px-10 flex flex-col justify-center">
                  <motion.p
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.55, delay: 0.15 }}
                    className="font-mono-num text-[11px] uppercase tracking-[0.22em] text-[#D4B47A]"
                  >
                    First Paycheck · One Choice
                  </motion.p>
                  <div className="overflow-hidden mt-2">
                    <motion.p
                      initial={{ y: "105%" }}
                      animate={{ y: 0 }}
                      transition={{ duration: 0.78, delay: 0.22, ease: EASE }}
                      className="font-display text-6xl sm:text-8xl lg:text-[7.5rem] leading-[0.9] tabular-nums"
                    >
                      ₹20,000.
                    </motion.p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ── SHOT 02: UNIQUE SPLIT-FRAME (2.0s -> 4.6s) ── */}
          <AnimatePresence>
            {shot === 1 && (
              <motion.div
                key="shot-02"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45 }}
                className="absolute inset-0 grid grid-cols-1 md:grid-cols-2"
              >
                {/* LEFT: Unique Savings Coin Jar + Sprout */}
                <motion.div
                  initial={{ clipPath: "inset(100% 0% 0% 0%)" }}
                  animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
                  transition={{ duration: 0.85, ease: EASE }}
                  className="relative overflow-hidden border-b md:border-b-0 md:border-r border-[#F0EDE6]/15"
                >
                  <motion.div
                    aria-hidden="true"
                    initial={{ scale: 1.09 }}
                    animate={{ scale: 1.0 }}
                    transition={{ duration: 2.8, ease: EASE }}
                    className="absolute inset-0 bg-cover bg-center"
                    style={{ backgroundImage: 'url("/images/intro/intro-save.jpg")' }}
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#0D1A10]/94 via-[#0D1A10]/52 to-[#0D1A10]/20"
                  />
                  <div className="relative z-10 h-full p-8 sm:p-12 flex flex-col justify-end">
                    <motion.span
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.45, duration: 0.45 }}
                      className="font-mono-num text-[10px] uppercase tracking-[0.2em] text-[#9ED195]"
                    >
                      Path A · 6% p.a. compounding
                    </motion.span>
                    <motion.p
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.55, duration: 0.55, ease: EASE }}
                      className="mt-1.5 font-display text-4xl sm:text-6xl leading-[0.96] text-[#F0EDE6]"
                    >
                      Save first.
                    </motion.p>
                    <motion.p
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.72, duration: 0.45 }}
                      className="mt-2 text-xs font-mono-num text-[#CBE0C7]"
                    >
                      Quietly builds a safety buffer
                    </motion.p>
                  </div>
                </motion.div>

                {/* RIGHT: Unique Rain-Streaked City Glass */}
                <motion.div
                  initial={{ clipPath: "inset(0% 0% 100% 0%)" }}
                  animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
                  transition={{ duration: 0.85, delay: 0.16, ease: EASE }}
                  className="relative overflow-hidden"
                >
                  <motion.div
                    aria-hidden="true"
                    initial={{ scale: 1.09 }}
                    animate={{ scale: 1.0 }}
                    transition={{ duration: 2.8, ease: EASE }}
                    className="absolute inset-0 bg-cover bg-center"
                    style={{ backgroundImage: 'url("/images/intro/intro-debt.jpg")' }}
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#260F0B]/95 via-[#260F0B]/58 to-[#120A09]/25"
                  />
                  <div className="relative z-10 h-full p-8 sm:p-12 flex flex-col justify-end md:items-end md:text-right">
                    <motion.span
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.6, duration: 0.45 }}
                      className="font-mono-num text-[10px] uppercase tracking-[0.2em] text-[#F08F77]"
                    >
                      Path B · 24% p.a. + ₹500 fee
                    </motion.span>
                    <motion.p
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.7, duration: 0.55, ease: EASE }}
                      className="mt-1.5 font-display text-4xl sm:text-6xl leading-[0.96] text-[#F0EDE6]"
                    >
                      Borrow late.
                    </motion.p>
                    <motion.p
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.86, duration: 0.45 }}
                      className="mt-2 text-xs font-mono-num text-[#E8BCB1]"
                    >
                      Drains every future paycheck
                    </motion.p>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ── SHOT 03: UNIQUE MACRO COINS CUT (4.6s -> 6.3s) ── */}
          <AnimatePresence>
            {shot === 2 && (
              <motion.div
                key="shot-03"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45 }}
                className="absolute inset-0"
              >
                <motion.div
                  aria-hidden="true"
                  initial={{ scale: 1.07, y: "1.5%" }}
                  animate={{ scale: 1.0, y: "-1%" }}
                  transition={{ duration: 2.0, ease: EASE }}
                  className="absolute inset-0 bg-cover bg-center"
                  style={{ backgroundImage: 'url("/images/intro/coins.jpg")' }}
                />
                <div aria-hidden="true" className="absolute inset-0 bg-[#0B0B0A]/58" />
                <div className="relative z-10 h-full flex items-center justify-center px-6 text-center">
                  <motion.p
                    initial={{ scale: 0.94, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.65, delay: 0.12, ease: EASE }}
                    className="font-display italic text-4xl sm:text-6xl lg:text-7xl text-[#F0EDE6]"
                  >
                    Every decision compounds.
                  </motion.p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ── SHOT 04: UNIQUE DARK WORKSPACE + MOTTO (6.3s -> 8.7s) ── */}
          <AnimatePresence>
            {(shot === 3 || shot === 4) && (
              <motion.div
                key="shot-04"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.55 }}
                className="absolute inset-0"
              >
                <motion.div
                  aria-hidden="true"
                  initial={{ scale: 1.08 }}
                  animate={{ scale: 1.0 }}
                  transition={{ duration: 2.8, ease: EASE }}
                  className="absolute inset-0 bg-cover bg-center"
                  style={{ backgroundImage: 'url("/images/intro/intro-desk.jpg")' }}
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-r from-[#0B0B0A]/94 via-[#0B0B0A]/72 to-[#0B0B0A]/28"
                />
                <div className="relative z-10 h-full mx-auto max-w-7xl px-6 sm:px-10 flex flex-col justify-center">
                  <div className="max-w-2xl">
                    <motion.p
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5 }}
                      className="font-mono-num text-[11px] uppercase tracking-[0.22em] text-[#D4B47A]"
                    >
                      MoneyWise · FIN02 Simulator
                    </motion.p>
                    <h2 className="mt-3 font-display text-4xl sm:text-6xl lg:text-7xl leading-[0.96] text-[#F0EDE6]">
                      <span className="block overflow-hidden">
                        <motion.span
                          className="block"
                          initial={{ y: "105%" }}
                          animate={{ y: 0 }}
                          transition={{ duration: 0.68, delay: 0.1, ease: EASE }}
                        >
                          Practice the choice
                        </motion.span>
                      </span>
                      <span className="block overflow-hidden">
                        <motion.span
                          className="block"
                          initial={{ y: "105%" }}
                          animate={{ y: 0 }}
                          transition={{ duration: 0.68, delay: 0.28, ease: EASE }}
                        >
                          <span className="italic text-[#D4B47A]">before</span> you pay
                          the price.
                        </motion.span>
                      </span>
                    </h2>
                    <motion.p
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 0.82 }}
                      transition={{ delay: 0.62, duration: 0.5 }}
                      className="mt-4 font-mono-num text-[11px] uppercase tracking-[0.16em] text-[#CBC6BB]"
                    >
                      Education only · Zero real money · 4 simulated chapters
                    </motion.p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Analog film grain + subtle radial vignette */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.06] mix-blend-overlay z-20"
            style={{ backgroundImage: FILM_GRAIN_BG }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20"
            style={{
              background:
                "radial-gradient(ellipse at center, transparent 52%, rgba(0,0,0,0.58) 100%)",
            }}
          />

          {/* Top cinema letterbox bar */}
          <div className="pointer-events-none absolute top-0 left-0 right-0 z-30 h-14 bg-gradient-to-b from-black/75 to-transparent flex items-center justify-between px-6 sm:px-10">
            <span className="font-mono-num text-[11px] uppercase tracking-[0.2em] text-[#F0EDE6]/75">
              {beatLabel} · MoneyWise
            </span>
            <button
              type="button"
              onClick={handleSkip}
              className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/45 backdrop-blur-md px-3.5 py-1.5 text-[11px] font-mono-num uppercase tracking-[0.12em] text-[#F0EDE6] hover:border-[#D4B47A] hover:text-[#D4B47A] transition-colors cursor-pointer"
            >
              Skip
              <ArrowRight className="h-3 w-3" />
            </button>
          </div>

          {/* Bottom cinema timeline progress rail synced to 8.7s */}
          <div className="pointer-events-none absolute bottom-0 left-0 right-0 z-30 px-6 sm:px-10 pb-6 bg-gradient-to-t from-black/70 to-transparent">
            <div className="h-[2px] w-full bg-white/15 overflow-hidden">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 8.7, ease: "linear" }}
                style={{ transformOrigin: "left" }}
                className="h-full w-full bg-[#D4B47A]"
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
