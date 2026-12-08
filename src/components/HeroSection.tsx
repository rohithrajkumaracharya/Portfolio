import React, { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { DrawingOverride } from '../utils/drawingStorage';
import { DrawingViewport } from './DrawingViewport';

interface HeroSectionProps {
  heroOverride?: DrawingOverride;
  totalProjects: number;
  latestProjectNum: string;
  introReady: boolean;
}

const EASE_OUT = [0.16, 1, 0.3, 1] as const;

const AnimatedCounter: React.FC<{
  target: number;
  start: boolean;
  suffix?: string;
}> = ({ target, start, suffix = '' }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!start) return;
    let rafId = 0;
    const duration = 750;
    const startTime = performance.now();

    const tick = (now: number) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(eased * target));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [target, start]);

  return (
    <>
      {start ? count : target}
      {suffix}
    </>
  );
};

export const HeroSection: React.FC<HeroSectionProps> = ({
  heroOverride,
  totalProjects,
  latestProjectNum,
  introReady,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });
  const specimenParallaxY = useTransform(scrollYProgress, [0, 1], [0, -36]);
  const gridParallaxY = useTransform(scrollYProgress, [0, 1], [0, 48]);

  const hasHeroPhotos = (heroOverride?.items?.length ?? 0) > 0;
  const isLightHero = heroOverride?.surface === 'light' && hasHeroPhotos;

  return (
    <section
      ref={sectionRef}
      id="top"
      className="relative pt-12 pb-20 sm:pt-20 sm:pb-32 bg-[#FFFFFF] border-b border-hairline overflow-hidden"
    >
      {/* Subtle Parallax Architectural Drafting Grid */}
      <motion.div
        style={{ y: gridParallaxY }}
        aria-hidden="true"
        className="absolute inset-0 drafting-grid-light opacity-75 pointer-events-none"
      />

      <div className="max-w-[1440px] mx-auto px-6 lg:px-16 relative z-10">
        {/* Category Kicker + Architectural Dimension Line */}
        <motion.div
          initial={{ opacity: 0, x: -16 }}
          animate={introReady ? { opacity: 1, x: 0 } : { opacity: 0, x: -16 }}
          transition={{ duration: 0.6, ease: EASE_OUT }}
          className="inline-flex items-center gap-3 mb-8 sm:mb-12"
        >
          <motion.span
            animate={introReady ? { rotate: 360 } : { rotate: 0 }}
            transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
            className="font-mono text-xs text-black inline-block leading-none select-none"
            aria-hidden="true"
          >
            +
          </motion.span>
          <span className="font-mono text-[11px] uppercase tracking-kicker text-text-muted font-medium">
            Civil &amp; Structural Engineering Practice · Mysuru, KA
          </span>
          <motion.span
            initial={{ scaleX: 0 }}
            animate={introReady ? { scaleX: 1 } : { scaleX: 0 }}
            transition={{ duration: 0.85, delay: 0.25, ease: EASE_OUT }}
            style={{ originX: 0 }}
            className="hidden sm:inline-block w-16 h-[1px] bg-hairline"
            aria-hidden="true"
          />
        </motion.div>

        {/* Giant Typography Statement + Specimen */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-end">
          <div className="lg:col-span-8">
            {/* Masked Editorial Headline Reveal */}
            <div className="overflow-hidden py-1">
              <motion.h1
                initial={{ y: '105%', opacity: 0 }}
                animate={introReady ? { y: '0%', opacity: 1 } : { y: '105%', opacity: 0 }}
                transition={{ duration: 0.8, delay: 0.05, ease: EASE_OUT }}
                className="font-display font-medium text-4xl sm:text-6xl md:text-7xl lg:text-[5.5rem] tracking-tighterDisplay leading-[1.03] text-black [text-wrap:balance]"
              >
                A foundation for great works.
              </motion.h1>
            </div>

            <div className="overflow-hidden mt-4">
              <motion.p
                initial={{ y: '100%', opacity: 0 }}
                animate={introReady ? { y: '0%', opacity: 1 } : { y: '100%', opacity: 0 }}
                transition={{ duration: 0.75, delay: 0.16, ease: EASE_OUT }}
                className="font-display font-normal text-2xl sm:text-3xl md:text-4xl tracking-tight text-neutral-400 leading-snug"
              >
                Precision structural detailing, engineering calculation &amp; site execution.
              </motion.p>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={introReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
              transition={{ duration: 0.7, delay: 0.28, ease: EASE_OUT }}
              className="mt-8 sm:mt-10 max-w-2xl text-base sm:text-lg text-secondary leading-relaxed font-light"
            >
              Led by{' '}
              <span className="text-black font-medium">
                Rohith Rajkumar Acharya, B.Tech (Civil Engineering)
              </span>
              , RAJ CIVIL WORKS delivers calculated structural frameworks, steel trusses, RCC
              foundation engineering, statutory industrial factory dossiers, and site-level supervision
              across Karnataka &amp; Goa.
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={introReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
              transition={{ duration: 0.65, delay: 0.36, ease: EASE_OUT }}
              className="mt-10 flex flex-wrap items-center gap-4 btn-arrow-nudge"
            >
              <motion.a
                whileHover={{ y: -2, scale: 1.015 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.2, ease: EASE_OUT }}
                className="px-8 py-4 rounded-full bg-black text-white text-sm font-medium hover:bg-neutral-800 transition-colors shadow-sm hover:shadow-lg flex items-center gap-2 whitespace-nowrap"
                href="#works"
              >
                <span>Explore Selected Works ({latestProjectNum} → 01)</span>
                <span className="arrow-icon" aria-hidden="true">
                  →
                </span>
              </motion.a>
              <motion.a
                whileHover={{ y: -2, scale: 1.015 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.2, ease: EASE_OUT }}
                className="px-8 py-4 rounded-full border border-hairline bg-surface hover:bg-surface-container-high text-black text-sm font-medium transition-colors hover:shadow-md whitespace-nowrap tabular-nums"
                href="tel:+919449399228"
              >
                Direct Line: +91 9449399228
              </motion.a>
            </motion.div>
          </div>

          {/* Architectural Specimen Spec Card with Scroll Parallax & Hover Elevation */}
          <motion.div
            style={{ y: specimenParallaxY }}
            initial={{ opacity: 0, y: 28, scale: 0.97 }}
            animate={
              introReady
                ? { opacity: 1, y: 0, scale: 1 }
                : { opacity: 0, y: 28, scale: 0.97 }
            }
            whileHover={{ y: -4 }}
            transition={{ duration: 0.8, delay: 0.22, ease: EASE_OUT }}
            className="lg:col-span-4"
          >
            <div className="bg-surface-warm border border-hairline rounded-3xl p-7 sm:p-8 space-y-6 hover:shadow-xl hover:border-neutral-300 transition-all duration-500">
              <div className="flex items-center justify-between border-b border-hairline pb-4">
                <span className="font-mono text-xs uppercase tracking-kicker text-text-muted">
                  Practice Specimen
                </span>
                <span className="font-mono text-xs text-black font-semibold tabular-nums">
                  {totalProjects} Works Filed
                </span>
              </div>
              <div className="space-y-4 font-mono text-xs text-secondary">
                {[
                  ['Standards', 'IS 800 · IS 456 · NBC 2016'],
                  ['Specialization', 'SHS / RHS Trusses · RCC Frames'],
                  ['Industrial Scope', '30+ Blocks Documented'],
                  ['Statutory Licences', 'DDF Approvals & Fire Safety'],
                ].map(([label, val], idx) => (
                  <motion.div
                    key={label}
                    initial={{ opacity: 0, x: -10 }}
                    animate={introReady ? { opacity: 1, x: 0 } : { opacity: 0, x: -10 }}
                    transition={{ duration: 0.45, delay: 0.32 + idx * 0.06, ease: EASE_OUT }}
                    className={`flex justify-between items-center py-1 gap-4 ${
                      idx > 0 ? 'border-t border-hairline' : ''
                    }`}
                  >
                    <span>{label}</span>
                    <span className="text-black font-medium text-right">{val}</span>
                  </motion.div>
                ))}
              </div>
              <div className="pt-2">
                <div
                  className={`h-28 w-full rounded-2xl overflow-hidden relative border border-hairline group cad-viewport revealed ${
                    isLightHero ? 'bg-white' : 'bg-[#0C0E12]'
                  }`}
                >
                  {!isLightHero && <div className="blueprint-scan-line" />}
                  {/* Expanding Corner Brackets on Hover */}
                  <span className="absolute top-2 left-2 w-2.5 h-2.5 border-t border-l border-white/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20 pointer-events-none" />
                  <span className="absolute bottom-2 left-2 w-2.5 h-2.5 border-b border-l border-white/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20 pointer-events-none" />

                  <div
                    className={`absolute inset-0 z-10 flex items-center justify-center transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105 ${
                      isLightHero ? 'p-0' : heroOverride?.fit === 'cover' && hasHeroPhotos ? 'p-0' : 'p-3'
                    }`}
                  >
                    <DrawingViewport
                      projectNum="11"
                      title="Hero Practice Specimen"
                      override={heroOverride}
                      variant="hero"
                    />
                  </div>
                  <span
                    className={`absolute bottom-2 right-3 font-mono text-[9px] uppercase ${
                      isLightHero
                        ? 'text-black/75 bg-white/85 px-1.5 py-0.5 rounded'
                        : 'text-white/70'
                    }`}
                  >
                    CAD Blueprint 11
                  </span>
                  <span className="absolute top-2 right-3 font-mono text-[9px] text-emerald-400 coord-badge uppercase tracking-wider bg-black/75 px-1.5 py-0.5 rounded">
                    ▲ X: 32&apos;-9&quot; · Y: 20&apos;-0&quot;
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Metric Ticker Band with Animated Rule & Counting Figures */}
        <div className="mt-20 pt-10 relative">
          <motion.div
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 0.85, ease: EASE_OUT }}
            style={{ originX: 0 }}
            className="absolute top-0 left-0 right-0 h-[1px] bg-hairline"
          />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 items-end">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.55, delay: 0.05, ease: EASE_OUT }}
            >
              <div className="text-3xl sm:text-4xl font-display font-semibold tracking-tight text-black tabular-nums">
                <AnimatedCounter target={totalProjects} start={introReady} />
              </div>
              <div className="font-mono text-xs text-text-muted uppercase tracking-wider mt-1">
                Archived Works
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.55, delay: 0.14, ease: EASE_OUT }}
            >
              <div className="text-3xl sm:text-4xl font-display font-semibold tracking-tight text-black tabular-nums">
                IS 800/456
              </div>
              <div className="font-mono text-xs text-text-muted uppercase tracking-wider mt-1">
                Structural Codes
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.55, delay: 0.22, ease: EASE_OUT }}
            >
              <div className="text-3xl sm:text-4xl font-display font-semibold tracking-tight text-black tabular-nums">
                <AnimatedCounter target={30} start={introReady} suffix="+ Blocks" />
              </div>
              <div className="font-mono text-xs text-text-muted uppercase tracking-wider mt-1">
                Industrial Complexes
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.55, delay: 0.3, ease: EASE_OUT }}
              className="flex items-end justify-between gap-4"
            >
              <div>
                <div className="text-3xl sm:text-4xl font-display font-semibold tracking-tight text-black tabular-nums">
                  <AnimatedCounter target={100} start={introReady} suffix="% Direct" />
                </div>
                <div className="font-mono text-xs text-text-muted uppercase tracking-wider mt-1">
                  Site &amp; Foundation Execution
                </div>
              </div>
              <a
                href="#practice"
                aria-label="Scroll to practice philosophy"
                className="hidden lg:inline-flex flex-col items-center gap-1 text-text-muted hover:text-black transition-colors shrink-0 pb-1"
              >
                <motion.span
                  animate={{ y: [0, 5, 0] }}
                  transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                  className="font-mono text-xs"
                >
                  ↓
                </motion.span>
              </a>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};
