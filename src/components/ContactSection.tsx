import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';

interface ContactSectionProps {
  onShowToast: (message: string) => void;
  prefillBrief: { text: string; key: number } | null;
}

const EASE_OUT = [0.16, 1, 0.3, 1] as const;

const DISCIPLINE_OPTIONS = [
  'Structural Steel & Warehouse Detailing',
  'Foundation & Column Site Execution',
  'Residential / Commercial Architectural Planning',
  'Industrial As-Built Drawings & DDF Approval',
  'Hospital Fire Safety & Evacuation Planning',
  'Electrical SLD / Process P&ID',
  'Civil Survey & Road Level Control',
];

export const ContactSection: React.FC<ContactSectionProps> = ({
  onShowToast,
  prefillBrief,
}) => {
  const [clientName, setClientName] = useState('');
  const [clientContact, setClientContact] = useState('');
  const [discipline, setDiscipline] = useState(DISCIPLINE_OPTIONS[0]);
  const [projectBrief, setProjectBrief] = useState('');
  const [copiedField, setCopiedField] = useState<'phone' | 'email' | null>(null);
  const [submittedRecord, setSubmittedRecord] = useState<{
    name: string;
    discipline: string;
  } | null>(null);

  const briefRef = useRef<HTMLTextAreaElement>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (prefillBrief) {
      setProjectBrief(prefillBrief.text);
      setSubmittedRecord(null);
      const timer = setTimeout(() => {
        briefRef.current?.focus();
      }, 450);
      return () => clearTimeout(timer);
    }
  }, [prefillBrief]);

  const markCopied = (field: 'phone' | 'email') => {
    setCopiedField(field);
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => setCopiedField(null), 1600);
  };

  const handleCopy = async (field: 'phone' | 'email', text: string, msg: string) => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        markCopied(field);
        onShowToast(msg);
        return;
      }
    } catch {
      // Fallback below
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      markCopied(field);
      onShowToast(msg);
    } catch {
      onShowToast('Unable to copy automatically');
    }
    document.body.removeChild(ta);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!clientName.trim() || !clientContact.trim() || !projectBrief.trim()) {
      return;
    }
    setSubmittedRecord({
      name: clientName.trim(),
      discipline,
    });
    onShowToast('Inquiry submitted to RAJ CIVIL WORKS');
    setClientName('');
    setClientContact('');
    setProjectBrief('');
  };

  return (
    <section id="contact" className="py-24 sm:py-32 bg-[#FFFFFF]">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
          {/* Contact Details Column */}
          <div className="lg:col-span-5 space-y-10">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.65, ease: EASE_OUT }}
            >
              <span className="inline-flex items-center gap-2.5 font-mono text-xs uppercase tracking-kicker text-text-muted">
                <motion.span
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.55, delay: 0.08, ease: EASE_OUT }}
                  style={{ originX: 0 }}
                  className="w-4 h-[1px] bg-neutral-400 inline-block"
                  aria-hidden="true"
                />
                <span>03 / Consultation</span>
              </span>
              <div className="overflow-hidden mt-3">
                <motion.h2
                  initial={{ y: '100%', opacity: 0 }}
                  whileInView={{ y: '0%', opacity: 1 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.7, delay: 0.06, ease: EASE_OUT }}
                  className="font-display font-medium text-3xl sm:text-5xl tracking-tightHeadline text-black [text-wrap:balance]"
                >
                  Let&apos;s discuss your structure.
                </motion.h2>
              </div>
              <p className="text-secondary text-base mt-4 font-light leading-relaxed">
                Connect directly with Rohith Rajkumar Acharya to discuss structural blueprints,
                statutory factory sets, or upcoming foundation work.
              </p>
            </motion.div>

            <div className="space-y-4">
              {/* Phone */}
              <motion.div
                initial={{ opacity: 0, x: -24 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.55, delay: 0.08, ease: EASE_OUT }}
                whileHover={{ x: 4 }}
                className="p-5 rounded-2xl bg-surface-warm border border-hairline flex items-center justify-between hover:border-black/30 transition-colors gap-3"
              >
                <div className="space-y-1">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-text-muted">
                    Direct Mobile
                  </div>
                  <a
                    className="text-base font-medium text-black hover:underline tabular-nums"
                    href="tel:+919449399228"
                  >
                    +91 9449399228
                  </a>
                </div>
                <motion.button
                  type="button"
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.94 }}
                  onClick={() =>
                    handleCopy('phone', '+91 9449399228', 'Phone number copied to clipboard')
                  }
                  className={`px-3.5 py-1.5 rounded-full border text-xs font-mono transition-colors shrink-0 whitespace-nowrap ${
                    copiedField === 'phone'
                      ? 'bg-black text-white border-black'
                      : 'bg-white border-hairline text-black hover:bg-neutral-100'
                  }`}
                >
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={copiedField === 'phone' ? 'copied' : 'copy'}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.16 }}
                      className="inline-block"
                    >
                      {copiedField === 'phone' ? '✓ Copied' : 'Copy'}
                    </motion.span>
                  </AnimatePresence>
                </motion.button>
              </motion.div>

              {/* Email */}
              <motion.div
                initial={{ opacity: 0, x: -24 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.55, delay: 0.16, ease: EASE_OUT }}
                whileHover={{ x: 4 }}
                className="p-5 rounded-2xl bg-surface-warm border border-hairline flex items-center justify-between hover:border-black/30 transition-colors gap-3"
              >
                <div className="space-y-1 min-w-0 pr-2">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-text-muted">
                    Office Email
                  </div>
                  <a
                    className="text-sm font-medium text-black truncate block hover:underline"
                    href="mailto:rajcivilworks.co@gmail.com"
                  >
                    rajcivilworks.co@gmail.com
                  </a>
                </div>
                <motion.button
                  type="button"
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.94 }}
                  onClick={() =>
                    handleCopy('email', 'rajcivilworks.co@gmail.com', 'Email copied to clipboard')
                  }
                  className={`px-3.5 py-1.5 rounded-full border text-xs font-mono transition-colors shrink-0 whitespace-nowrap ${
                    copiedField === 'email'
                      ? 'bg-black text-white border-black'
                      : 'bg-white border-hairline text-black hover:bg-neutral-100'
                  }`}
                >
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={copiedField === 'email' ? 'copied' : 'copy'}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.16 }}
                      className="inline-block"
                    >
                      {copiedField === 'email' ? '✓ Copied' : 'Copy'}
                    </motion.span>
                  </AnimatePresence>
                </motion.button>
              </motion.div>

              {/* Office */}
              <motion.div
                initial={{ opacity: 0, x: -24 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.55, delay: 0.24, ease: EASE_OUT }}
                whileHover={{ x: 4 }}
                className="p-5 rounded-2xl bg-surface-warm border border-hairline hover:border-black/30 transition-colors"
              >
                <div className="text-[10px] font-mono uppercase tracking-wider text-text-muted">
                  Practice Studio
                </div>
                <div className="text-sm font-medium text-black mt-1 leading-relaxed">
                  10th Cross, Mayura Circle, Hebbal 2nd Stage, Mysuru, Karnataka 570016
                </div>
              </motion.div>
            </div>

            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="pt-2"
            >
              <div className="font-mono text-xs text-text-muted">
                RESPONSE TIME: Within 24 business hours for all project reviews.
              </div>
            </motion.div>
          </div>

          {/* Editorial Inquiry Form */}
          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.985 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7, delay: 0.14, ease: EASE_OUT }}
            className="lg:col-span-7"
          >
            <form
              id="inquiry-form"
              onSubmit={handleSubmit}
              className="relative bg-surface-warm border border-hairline rounded-3xl p-8 sm:p-12 space-y-6 hover:shadow-xl transition-shadow duration-500 overflow-hidden"
            >
              <motion.div
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.85, delay: 0.22, ease: EASE_OUT }}
                style={{ originX: 0 }}
                className="absolute top-0 left-0 right-0 h-[2px] bg-black"
              />
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: 0.18, ease: EASE_OUT }}
              >
                <h3 className="font-display font-medium text-2xl text-black">
                  Start a Conversation
                </h3>
                <p className="text-sm text-secondary font-light mt-1">
                  Submit your site parameters or drawing requirements below.
                </p>
              </motion.div>

              <AnimatePresence>
                {submittedRecord && (
                  <motion.div
                    initial={{ opacity: 0, y: -8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.98 }}
                    transition={{ duration: 0.25, ease: EASE_OUT }}
                    className="p-4 rounded-2xl bg-white border border-hairline flex items-start justify-between gap-4"
                  >
                    <div>
                      <div className="font-mono text-[11px] uppercase tracking-wider text-black font-semibold">
                        Inquiry Received
                      </div>
                      <p className="text-xs text-secondary mt-1 font-light">
                        Thank you, {submittedRecord.name}. Your brief for{' '}
                        <span className="text-black font-medium">{submittedRecord.discipline}</span>{' '}
                        has been logged for review within 24 business hours.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSubmittedRecord(null)}
                      aria-label="Dismiss confirmation"
                      className="text-xs font-mono text-text-muted hover:text-black shrink-0"
                    >
                      ✕
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: 0.24, ease: EASE_OUT }}
                className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2"
              >
                <div>
                  <label
                    htmlFor="client-name"
                    className="block font-mono text-[11px] uppercase tracking-wider text-text-muted mb-2"
                  >
                    Name / Firm *
                  </label>
                  <input
                    id="client-name"
                    type="text"
                    required
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="e.g. Ar. Ananya Sharma"
                    className="w-full px-4 py-3.5 rounded-xl bg-white border border-hairline text-sm text-black placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-black focus:border-black transition-all"
                  />
                </div>
                <div>
                  <label
                    htmlFor="client-contact"
                    className="block font-mono text-[11px] uppercase tracking-wider text-text-muted mb-2"
                  >
                    Contact Number or Email *
                  </label>
                  <input
                    id="client-contact"
                    type="text"
                    required
                    value={clientContact}
                    onChange={(e) => setClientContact(e.target.value)}
                    placeholder="+91 98XXX XXXXX"
                    className="w-full px-4 py-3.5 rounded-xl bg-white border border-hairline text-sm text-black placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-black focus:border-black transition-all"
                  />
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: 0.3, ease: EASE_OUT }}
              >
                <label
                  htmlFor="project-discipline"
                  className="block font-mono text-[11px] uppercase tracking-wider text-text-muted mb-2"
                >
                  Primary Scope / Discipline
                </label>
                <select
                  id="project-discipline"
                  value={discipline}
                  onChange={(e) => setDiscipline(e.target.value)}
                  className="w-full px-4 py-3.5 rounded-xl bg-white border border-hairline text-sm text-black focus:outline-none focus:ring-1 focus:ring-black focus:border-black transition-all"
                >
                  {DISCIPLINE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: 0.36, ease: EASE_OUT }}
              >
                <label
                  htmlFor="project-brief"
                  className="block font-mono text-[11px] uppercase tracking-wider text-text-muted mb-2"
                >
                  Project Brief &amp; Dimensions *
                </label>
                <textarea
                  ref={briefRef}
                  id="project-brief"
                  rows={4}
                  required
                  value={projectBrief}
                  onChange={(e) => setProjectBrief(e.target.value)}
                  placeholder="Site footprint, span requirements, location, target execution timeline..."
                  className="w-full px-4 py-3.5 rounded-xl bg-white border border-hairline text-sm text-black placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-black focus:border-black transition-all"
                />
              </motion.div>

              <motion.button
                type="submit"
                whileHover={{ y: -2, scale: 1.01 }}
                whileTap={{ scale: 0.985 }}
                transition={{ duration: 0.2, ease: EASE_OUT }}
                className="w-full sm:w-auto px-10 py-4 rounded-full bg-black text-white text-xs font-mono uppercase tracking-wider hover:bg-neutral-800 transition-colors flex items-center justify-center gap-3 btn-arrow-nudge whitespace-nowrap shadow-sm hover:shadow-lg"
              >
                <span>Submit Project Inquiry</span>
                <svg
                  className="w-4 h-4 arrow-icon"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    d="M14 5l7 7m0 0l-7 7m7-7H3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                  />
                </svg>
              </motion.button>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
