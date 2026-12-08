import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

interface OpeningSequenceProps {
  isVisible: boolean;
  onComplete: () => void;
}

const EASE_OUT = [0.16, 1, 0.3, 1] as const;

export const OpeningSequence: React.FC<OpeningSequenceProps> = ({
  isVisible,
  onComplete,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const [percent, setPercent] = useState(0);

  useEffect(() => {
    if (!isVisible) return;
    if (shouldReduceMotion) {
      onComplete();
      return;
    }

    setPercent(0);
    document.body.style.overflow = 'hidden';

    let rafId = 0;
    const duration = 1350;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setPercent(Math.round(eased * 100));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);

    const timer = setTimeout(() => {
      onComplete();
    }, 1750);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(timer);
      document.body.style.overflow = '';
    };
  }, [isVisible, shouldReduceMotion, onComplete]);

  return (
    <AnimatePresence>
      {isVisible && !shouldReduceMotion && (
        <motion.div
          key="opening-sequence"
          initial={{ y: 0 }}
          exit={{ y: '-100%' }}
          transition={{ duration: 0.78, ease: EASE_OUT }}
          className="fixed inset-0 z-[70] bg-obsidian text-white flex flex-col items-center justify-center overflow-hidden px-6"
          aria-label="Opening architectural sequence"
        >
          {/* Animated Architectural Grid Lines */}
          <motion.div
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 0.14, scale: 1 }}
            transition={{ duration: 0.9, ease: EASE_OUT }}
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(255,255,255,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.22) 1px, transparent 1px)',
              backgroundSize: '72px 72px',
            }}
          />

          {/* Laser Calibration Sweep */}
          <motion.div
            initial={{ y: '-20vh', opacity: 0 }}
            animate={{ y: '110vh', opacity: [0, 0.55, 0.55, 0] }}
            transition={{ duration: 1.45, ease: 'easeInOut' }}
            className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/70 to-transparent pointer-events-none"
          />

          {/* Four Architectural Corner Registration Brackets */}
          {[
            { pos: 'top-6 left-6 border-t border-l', init: { x: -12, y: -12 } },
            { pos: 'top-6 right-6 border-t border-r', init: { x: 12, y: -12 } },
            { pos: 'bottom-6 left-6 border-b border-l', init: { x: -12, y: 12 } },
          ].map((corner, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, x: corner.init.x, y: corner.init.y }}
              animate={{ opacity: 0.5, x: 0, y: 0 }}
              transition={{ duration: 0.55, delay: 0.1 + idx * 0.05, ease: EASE_OUT }}
              className={`fixed w-5 h-5 border-neutral-500 pointer-events-none ${corner.pos}`}
              aria-hidden="true"
            />
          ))}

          {/* Top Datum Metadata Strip */}
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 0.65, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15, ease: EASE_OUT }}
            className="fixed top-6 inset-x-14 flex items-center justify-between font-mono text-[10px] uppercase tracking-widest text-neutral-400 pointer-events-none"
          >
            <span>IS 800 · IS 456</span>
            <span className="hidden sm:inline">Mysuru · Karnataka</span>
          </motion.div>

          {/* Center Crosshair Datum */}
          <div className="relative z-10 w-full max-w-xl flex flex-col items-center text-center">
            {/* Animated CAD Truss Emblem */}
            <div className="w-44 h-22 mb-6 relative">
              <svg viewBox="0 0 240 120" className="w-full h-full" fill="none">
                <motion.line
                  x1="20"
                  y1="102"
                  x2="220"
                  y2="102"
                  stroke="#52525B"
                  strokeWidth="1.5"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.55, ease: EASE_OUT }}
                />
                <motion.rect
                  x="48"
                  y="34"
                  width="6"
                  height="68"
                  fill="#FFFFFF"
                  initial={{ scaleY: 0 }}
                  animate={{ scaleY: 1 }}
                  style={{ originY: 1 }}
                  transition={{ duration: 0.45, delay: 0.14, ease: EASE_OUT }}
                />
                <motion.rect
                  x="186"
                  y="48"
                  width="6"
                  height="54"
                  fill="#FFFFFF"
                  initial={{ scaleY: 0 }}
                  animate={{ scaleY: 1 }}
                  style={{ originY: 1 }}
                  transition={{ duration: 0.45, delay: 0.2, ease: EASE_OUT }}
                />
                <motion.line
                  x1="36"
                  y1="26"
                  x2="204"
                  y2="44"
                  stroke="#FFFFFF"
                  strokeWidth="2.5"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.65, delay: 0.24, ease: EASE_OUT }}
                />
                <motion.polyline
                  points="51,38 78,42 105,45 132,48 159,51 189,54"
                  stroke="#94A3B8"
                  strokeWidth="1.4"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.55, delay: 0.34, ease: EASE_OUT }}
                />
                {/* Dimension Anchor Nodes */}
                {[
                  { cx: 51, cy: 102, delay: 0.35 },
                  { cx: 189, cy: 102, delay: 0.42 },
                ].map((pt, i) => (
                  <motion.circle
                    key={i}
                    cx={pt.cx}
                    cy={pt.cy}
                    r="3.2"
                    fill="#FFFFFF"
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.3, delay: pt.delay, ease: EASE_OUT }}
                  />
                ))}
              </svg>
            </div>

            {/* Masked Brand Wordmark Reveal */}
            <div className="overflow-hidden">
              <motion.h1
                initial={{ y: '110%', opacity: 0 }}
                animate={{ y: '0%', opacity: 1 }}
                transition={{ duration: 0.65, delay: 0.25, ease: EASE_OUT }}
                className="font-display font-medium text-3xl sm:text-5xl tracking-tighterDisplay text-white uppercase"
              >
                Raj Civil Works
              </motion.h1>
            </div>

            <div className="overflow-hidden mt-3">
              <motion.p
                initial={{ y: '100%', opacity: 0 }}
                animate={{ y: '0%', opacity: 1 }}
                transition={{ duration: 0.55, delay: 0.42, ease: EASE_OUT }}
                className="font-mono text-[11px] sm:text-xs uppercase tracking-kicker text-neutral-400"
              >
                Consulting · Design · Construction — Mysuru
              </motion.p>
            </div>

            {/* Precision Datum Calibration Rule + Numeric Progress */}
            <div className="w-60 sm:w-80 mt-8 space-y-2">
              <div className="w-full h-[1px] bg-neutral-800 overflow-hidden relative">
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 1.25, delay: 0.15, ease: EASE_OUT }}
                  style={{ originX: 0 }}
                  className="w-full h-full bg-white"
                />
              </div>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.8 }}
                transition={{ delay: 0.2 }}
                className="flex items-center justify-between font-mono text-[10px] text-neutral-500 uppercase tracking-widest tabular-nums"
              >
                <span>Structural Archive</span>
                <span className="text-neutral-300">{String(percent).padStart(3, '0')}%</span>
              </motion.div>
            </div>
          </div>

          {/* Skip Affordance */}
          <motion.button
            type="button"
            onClick={onComplete}
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.75 }}
            whileHover={{ opacity: 1, scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            transition={{ delay: 0.35 }}
            className="fixed bottom-6 right-6 z-20 font-mono text-[11px] uppercase tracking-wider text-neutral-300 border border-neutral-700 px-3.5 py-1.5 rounded-full hover:border-white hover:text-white transition-colors whitespace-nowrap"
          >
            Skip →
          </motion.button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
