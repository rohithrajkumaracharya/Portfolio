import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { CAPABILITIES } from '../data/projects';

const EASE_OUT = [0.16, 1, 0.3, 1] as const;

export const PracticeSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const middleCardParallaxY = useTransform(scrollYProgress, [0, 1], [16, -16]);

  return (
    <section
      ref={sectionRef}
      id="practice"
      className="py-24 sm:py-32 bg-obsidian text-white border-b border-border-dark overflow-hidden"
    >
      <div id="capabilities" className="max-w-[1440px] mx-auto px-6 lg:px-16">
        <div className="relative flex flex-col md:flex-row md:items-end justify-between gap-8 pb-16">
          <div className="max-w-2xl">
            <motion.span
              initial={{ opacity: 0, x: -14 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.55, ease: EASE_OUT }}
              className="inline-flex items-center gap-2.5 font-mono text-xs uppercase tracking-kicker text-neutral-400"
            >
              <motion.span
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.6, delay: 0.1, ease: EASE_OUT }}
                style={{ originX: 0 }}
                className="w-5 h-[1px] bg-neutral-600 inline-block"
                aria-hidden="true"
              />
              <span>01 / Practice Philosophy</span>
            </motion.span>
            <div className="overflow-hidden mt-3">
              <motion.h2
                initial={{ y: '100%', opacity: 0 }}
                whileInView={{ y: '0%', opacity: 1 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.75, delay: 0.08, ease: EASE_OUT }}
                className="font-display font-normal text-3xl sm:text-5xl tracking-tightHeadline text-white [text-wrap:balance]"
              >
                Engineering rigor from structural calculation to physical form.
              </motion.h2>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.65, delay: 0.16, ease: EASE_OUT }}
            className="max-w-md text-sm text-neutral-400 font-light leading-relaxed"
          >
            Every millimeter drawn in CAD translates directly to steel cut in the fabrication shop
            and concrete poured at the footing. We unite theoretical structural design with
            uncompromising on-site accountability.
          </motion.div>

          {/* Sweeping Hairline Rule */}
          <motion.div
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.9, delay: 0.12, ease: EASE_OUT }}
            style={{ originX: 0 }}
            className="absolute bottom-0 left-0 right-0 h-[1px] bg-neutral-800"
          />
        </div>

        {/* Three Asymmetrical Capability Pillars with Scroll Depth & Perspective Rise */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-16">
          {CAPABILITIES.map((cap, idx) => (
            <motion.div
              key={cap.index}
              style={idx === 1 ? { y: middleCardParallaxY } : undefined}
              initial={{ opacity: 0, y: 36, scale: 0.96 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.7, delay: idx * 0.12, ease: EASE_OUT }}
              whileHover={{ y: -8 }}
              className="group relative p-8 rounded-3xl bg-neutral-900/60 border border-neutral-800 flex flex-col justify-between h-full hover:border-neutral-500 hover:bg-neutral-900/95 transition-colors duration-300 overflow-hidden"
            >
              {/* Subtle top-edge calibration bar on hover */}
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-white scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]" />

              {/* Subtle Hover Ambient Sheen */}
              <div
                aria-hidden="true"
                className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none bg-gradient-to-br from-white/[0.04] via-transparent to-transparent"
              />

              <div className="relative z-10">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs tracking-widest text-neutral-400 group-hover:text-white transition-colors">
                    {cap.index}
                  </span>
                  <span className="font-mono text-xs text-neutral-600 group-hover:text-white group-hover:rotate-90 transition-all duration-300 inline-block">
                    +
                  </span>
                </div>
                <h3 className="font-display font-medium text-xl sm:text-2xl text-white mt-6 mb-3">
                  {cap.title}
                </h3>
                <p className="text-sm text-neutral-400 leading-relaxed font-light">
                  {cap.description}
                </p>
              </div>
              <div className="relative z-10 pt-8 mt-8 border-t border-neutral-800 font-mono text-[11px] text-neutral-400 uppercase group-hover:text-neutral-200 transition-colors">
                {cap.tags}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
