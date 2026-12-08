import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { DISCIPLINES } from '../data/projects';

const EASE_OUT = [0.16, 1, 0.3, 1] as const;

export const CredentialsSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const mosaicParallaxY = useTransform(scrollYProgress, [0, 1], [18, -18]);

  return (
    <section
      ref={sectionRef}
      id="credentials"
      className="py-20 sm:py-28 bg-[#FFFFFF] border-b border-hairline overflow-hidden"
    >
      <div className="max-w-[1440px] mx-auto px-6 lg:px-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Column: Asymmetric Slide-In with Rotating Signatory Seal */}
          <motion.div
            initial={{ opacity: 0, x: -32 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.75, ease: EASE_OUT }}
            className="lg:col-span-5 space-y-6"
          >
            <div className="inline-flex items-center gap-3">
              <motion.svg
                animate={{ rotate: 360 }}
                transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
                viewBox="0 0 24 24"
                className="w-4 h-4 text-black shrink-0"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="9" strokeDasharray="3 3" />
                <path d="M12 5v14M5 12h14" />
              </motion.svg>
              <span className="inline-block font-mono text-xs uppercase tracking-kicker text-text-muted">
                Principal Engineer
              </span>
            </div>

            <div className="overflow-hidden">
              <motion.h2
                initial={{ y: '100%', opacity: 0 }}
                whileInView={{ y: '0%', opacity: 1 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.7, delay: 0.08, ease: EASE_OUT }}
                className="font-display font-medium text-3xl sm:text-4xl tracking-tight text-black"
              >
                Rohith Rajkumar Acharya
              </motion.h2>
            </div>
            <div className="font-mono text-xs text-text-muted uppercase tracking-wider">
              B.Tech in Civil Engineering · Consulting Engineer &amp; Builder
            </div>
            <p className="text-secondary text-sm sm:text-base font-light leading-relaxed">
              Serving as the authorized signatory and consulting civil engineer for commercial
              facilities, industrial campuses, and residential projects throughout Karnataka and
              Goa. Our practice emphasizes uncompromising structural integrity, compliant
              documentation, and direct execution oversight.
            </p>
            <div className="pt-4 flex flex-wrap gap-3">
              {[
                'Mysuru Headquartered',
                'Karnataka & Goa Jurisdiction',
                'Signatory Authority',
              ].map((badge, idx) => (
                <motion.span
                  key={badge}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  whileHover={{ y: -2, scale: 1.02 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.45, delay: 0.18 + idx * 0.07, ease: EASE_OUT }}
                  className="px-3.5 py-1.5 rounded-full bg-surface-container-low border border-hairline font-mono text-[11px] text-black hover:bg-neutral-200 transition-colors cursor-default"
                >
                  {badge}
                </motion.span>
              ))}
            </div>
          </motion.div>

          {/* Right Column: Diagonal Mosaic Stagger with Subtle Scroll Parallax */}
          <motion.div style={{ y: mosaicParallaxY }} className="lg:col-span-7">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {DISCIPLINES.map((d, idx) => {
                // Diagonal wave delay: top-left (0), top-right/bottom-left (1), bottom-right (2)
                const diagonalOrder = idx === 0 ? 0 : idx === 3 ? 2 : 1;
                return (
                  <motion.div
                    key={d.index}
                    initial={{ opacity: 0, y: 24, scale: 0.95 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{
                      duration: 0.6,
                      delay: 0.1 + diagonalOrder * 0.1,
                      ease: EASE_OUT,
                    }}
                    whileHover={{ y: -5 }}
                    className="group relative p-6 rounded-2xl bg-surface-warm border border-hairline hover:shadow-md hover:border-neutral-300 transition-all duration-300 overflow-hidden"
                  >
                    <div className="absolute top-0 left-0 right-0 h-[2px] bg-black scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-400 ease-[cubic-bezier(0.16,1,0.3,1)]" />
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] uppercase text-text-muted tracking-widest group-hover:text-black transition-colors">
                        {d.index}
                      </span>
                      <span
                        aria-hidden="true"
                        className="font-mono text-[11px] text-neutral-400 group-hover:text-black group-hover:rotate-90 transition-all duration-300 inline-block"
                      >
                        +
                      </span>
                    </div>
                    <h4 className="font-display font-semibold text-base text-black mt-2">
                      {d.title}
                    </h4>
                    <p className="text-xs text-secondary mt-1 font-light leading-relaxed">
                      {d.description}
                    </p>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
