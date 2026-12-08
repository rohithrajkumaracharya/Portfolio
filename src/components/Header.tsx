import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'motion/react';
import { BRAND_LOGO_URL } from '../data/projects';

interface HeaderProps {
  latestProjectNum: string;
}

export const Header: React.FC<HeaderProps> = ({ latestProjectNum }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  });

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const closeMobileMenu = () => setMobileMenuOpen(false);

  return (
    <header
      id="site-header"
      className={`sticky top-0 z-40 backdrop-blur-xl border-b border-hairline transition-all duration-300 ${
        scrolled ? 'shadow-sm bg-[#FFFFFF]/95' : 'bg-[#FFFFFF]/90'
      }`}
    >
      <div className="max-w-[1440px] mx-auto px-6 lg:px-16 h-20 sm:h-24 flex items-center justify-between gap-8">
        {/* Minimal Architectural Brand Mark */}
        <a className="flex items-center gap-4 group shrink-0" href="#top">
          <div className="w-10 h-10 bg-black text-white flex items-center justify-center rounded-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-95 group-hover:rotate-[-6deg] overflow-hidden shrink-0">
            {!logoFailed ? (
              <img
                src={BRAND_LOGO_URL}
                alt="RAJ CIVIL WORKS Logo"
                referrerPolicy="no-referrer"
                onError={() => setLogoFailed(true)}
                className="w-full h-full object-cover rounded-full"
              />
            ) : (
              <svg viewBox="0 0 40 40" className="w-6 h-6 text-white" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M8 30V12l12-5 12 5v18" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M14 30V18h12v12" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </div>
          <div className="flex flex-col">
            <span className="font-display font-bold text-sm tracking-tight text-black uppercase leading-tight group-hover:text-neutral-700 transition-colors whitespace-nowrap">
              Raj Civil Works
            </span>
            <span className="font-mono text-[10px] tracking-kicker text-text-muted uppercase mt-0.5 whitespace-nowrap">
              Mysuru · Est. 2020
            </span>
          </div>
        </a>

        {/* Clean Editorial Nav Links with Magnetic Underline */}
        <nav className="hidden md:flex items-center gap-8 lg:gap-10 text-[13px] font-medium tracking-tight text-secondary">
          <a className="nav-link-editorial hover:text-black whitespace-nowrap shrink-0" href="#practice">
            Practice
          </a>
          <a className="nav-link-editorial hover:text-black whitespace-nowrap shrink-0" href="#capabilities">
            Capabilities
          </a>
          <a
            className="nav-link-editorial hover:text-black flex items-center gap-2 whitespace-nowrap shrink-0 group"
            href="#works"
          >
            <span>Selected Works</span>
            <span className="text-[10px] font-mono tracking-widest px-2 py-0.5 rounded-full bg-surface-container-low text-black border border-hairline transition-transform duration-300 group-hover:scale-105 tabular-nums">
              {latestProjectNum}–01
            </span>
          </a>
          <a className="nav-link-editorial hover:text-black whitespace-nowrap shrink-0" href="#credentials">
            Credentials
          </a>
          <a className="nav-link-editorial hover:text-black whitespace-nowrap shrink-0" href="#contact">
            Contact
          </a>
        </nav>

        {/* Signature Action Pill & Mobile Toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <motion.a
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="hidden sm:inline-flex items-center justify-center px-6 py-2.5 rounded-full bg-black text-white text-[13px] font-medium tracking-tight hover:bg-neutral-800 shadow-xs hover:shadow-md transition-shadow whitespace-nowrap shrink-0"
            href="#contact"
          >
            Start a Project
          </motion.a>
          <button
            type="button"
            aria-label="Toggle Menu"
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden w-10 h-10 rounded-full border border-hairline flex items-center justify-center text-black hover:bg-surface-container-low transition-colors"
          >
            {mobileMenuOpen ? (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path d="M6 18L18 6M6 6l12 12" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path d="M4 8h16M4 16h16" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Architectural Scroll Progress Hairline */}
      <motion.div
        style={{ scaleX }}
        className="h-[2px] bg-black origin-left pointer-events-none"
        aria-hidden="true"
      />

      {/* Animated Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="md:hidden border-t border-hairline bg-white px-6 py-6 space-y-4"
          >
            <a className="block text-base font-medium text-black" href="#practice" onClick={closeMobileMenu}>
              Practice
            </a>
            <a className="block text-base font-medium text-black" href="#capabilities" onClick={closeMobileMenu}>
              Capabilities
            </a>
            <a className="block text-base font-medium text-black" href="#works" onClick={closeMobileMenu}>
              Selected Works ({latestProjectNum}–01)
            </a>
            <a className="block text-base font-medium text-black" href="#credentials" onClick={closeMobileMenu}>
              Credentials
            </a>
            <a className="block text-base font-medium text-black" href="#contact" onClick={closeMobileMenu}>
              Contact
            </a>
            <div className="pt-4">
              <a
                className="block w-full text-center py-3 rounded-full bg-black text-white text-sm font-medium btn-magnetic"
                href="#contact"
                onClick={closeMobileMenu}
              >
                Start a Project
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
