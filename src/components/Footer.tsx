import React from 'react';
import { motion } from 'motion/react';

interface FooterProps {
  latestProjectNum: string;
  onReplayIntro: () => void;
}

const EASE_OUT = [0.16, 1, 0.3, 1] as const;

export const Footer: React.FC<FooterProps> = ({ latestProjectNum, onReplayIntro }) => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-obsidian text-neutral-400 py-16 sm:py-24 border-t border-border-dark overflow-hidden">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-16">
        <div className="relative grid grid-cols-1 md:grid-cols-12 gap-12 pb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.65, ease: EASE_OUT }}
            className="md:col-span-6 space-y-4"
          >
            <div className="font-display font-medium text-xl text-white tracking-tight">
              RAJ CIVIL WORKS
            </div>
            <p className="text-sm text-neutral-400 font-light max-w-sm">
              Civil &amp; structural engineering consultancy, detailed steel drafting, and turnkey
              foundation execution headquartered in Mysuru, Karnataka.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.65, delay: 0.08, ease: EASE_OUT }}
            className="md:col-span-3 space-y-3"
          >
            <div className="font-mono text-xs uppercase tracking-wider text-white">Navigation</div>
            <ul className="space-y-2 text-xs">
              {[
                { href: '#top', label: 'Top of Page' },
                { href: '#practice', label: 'Practice & Disciplines' },
                { href: '#works', label: `Archive (Projects ${latestProjectNum}–01)` },
                { href: '#credentials', label: 'Credentials & Signatory' },
                { href: '#contact', label: 'Direct Contact' },
              ].map((link) => (
                <li key={link.href}>
                  <a
                    className="inline-block hover:text-white hover:translate-x-1 transition-all duration-200"
                    href={link.href}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.65, delay: 0.16, ease: EASE_OUT }}
            className="md:col-span-3 space-y-3"
          >
            <div className="font-mono text-xs uppercase tracking-wider text-white">Direct Line</div>
            <div className="font-mono text-xs text-neutral-400 tabular-nums">+91 9449399228</div>
            <div className="font-mono text-xs text-neutral-400">rajcivilworks.co@gmail.com</div>
            <div className="font-mono text-xs text-neutral-400 pt-2">Mysuru 570016, India</div>
          </motion.div>

          {/* Sweeping Datum Divider */}
          <motion.div
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.85, delay: 0.15, ease: EASE_OUT }}
            style={{ originX: 0 }}
            className="absolute bottom-0 left-0 right-0 h-[1px] bg-neutral-800"
          />
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs font-mono text-neutral-500 gap-4"
        >
          <div>© 2026 RAJ CIVIL WORKS · Rohith Rajkumar Acharya, B.Tech (Civil)</div>
          <div className="flex items-center gap-4">
            <span className="text-[11px] uppercase tracking-wider hidden sm:inline">
              Consulting · Design · Construction
            </span>
            <motion.button
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.96 }}
              onClick={onReplayIntro}
              className="text-[11px] uppercase tracking-wider text-neutral-400 hover:text-white border border-neutral-800 hover:border-neutral-600 px-3 py-1 rounded-full transition-colors whitespace-nowrap"
            >
              Replay Opening
            </motion.button>
            <motion.button
              type="button"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.96 }}
              onClick={scrollToTop}
              className="text-[11px] uppercase tracking-wider text-white bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 px-3 py-1 rounded-full transition-colors whitespace-nowrap"
            >
              Top ↑
            </motion.button>
          </div>
        </motion.div>
      </div>
    </footer>
  );
};
