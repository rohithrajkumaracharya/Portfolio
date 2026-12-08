import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Eye, EyeOff, KeyRound, Lock, ShieldCheck, X } from 'lucide-react';
import {
  DevAuthMode,
  fetchDevAuthStatus,
  setupDevPasscode,
  verifyDevPasscode,
} from '../utils/archiveSync';

interface DevPasscodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthenticated: (token: string, mode: DevAuthMode) => void;
}

export const DevPasscodeModal: React.FC<DevPasscodeModalProps> = ({
  isOpen,
  onClose,
  onAuthenticated,
}) => {
  const [statusLoading, setStatusLoading] = useState(true);
  const [mode, setMode] = useState<DevAuthMode | null>(null);
  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;

    setStatusLoading(true);
    setPasscode('');
    setConfirmPasscode('');
    setShowPasscode(false);
    setError(null);

    (async () => {
      const status = await fetchDevAuthStatus();
      if (cancelled) return;

      if (!status) {
        setMode(null);
        setError('Passcode service is unavailable in this preview environment.');
      } else {
        setMode(status.mode);
      }
      setStatusLoading(false);
    })();

    return () => {
      cancelled = true;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || statusLoading || mode === null) return;
    const timer = setTimeout(() => {
      inputRef.current?.focus();
    }, 60);
    return () => clearTimeout(timer);
  }, [isOpen, statusLoading, mode]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const isSetupMode = mode === 'unclaimed';

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting || mode === null) return;

    setError(null);

    if (isSetupMode) {
      if (passcode.trim().length < 4) {
        setError('Choose a passcode with at least 4 characters.');
        return;
      }
      if (passcode !== confirmPasscode) {
        setError('Passcodes do not match.');
        return;
      }

      setSubmitting(true);
      const res = await setupDevPasscode(passcode);
      setSubmitting(false);

      if (!res.ok || !res.token) {
        if (res.status === 409) {
          setMode('claimed');
          setPasscode('');
          setConfirmPasscode('');
        }
        setError(res.error ?? 'Could not save passcode.');
        return;
      }

      setPasscode('');
      setConfirmPasscode('');
      onAuthenticated(res.token, res.mode ?? 'claimed');
      return;
    }

    if (!passcode) {
      setError('Enter your Dev Panel passcode.');
      return;
    }

    setSubmitting(true);
    const res = await verifyDevPasscode(passcode);
    setSubmitting(false);

    if (!res.ok || !res.token) {
      if (res.mode === 'unclaimed') {
        setMode('unclaimed');
        setPasscode('');
      }
      setError(res.error ?? 'Incorrect passcode.');
      return;
    }

    setPasscode('');
    onAuthenticated(res.token, res.mode ?? mode);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="dev-passcode-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Dev Panel Passcode Verification"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-md rounded-2xl bg-white border border-hairline shadow-2xl overflow-hidden"
          >
            <div className="px-6 py-5 border-b border-hairline flex items-start justify-between gap-4 bg-surface-warm">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-black text-white flex items-center justify-center shrink-0">
                  {isSetupMode ? (
                    <ShieldCheck className="w-5 h-5" />
                  ) : (
                    <Lock className="w-4 h-4" />
                  )}
                </div>
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-kicker text-text-muted">
                    Protected Studio Access
                  </div>
                  <h2 className="font-display font-semibold text-lg text-black tracking-tight mt-0.5">
                    {statusLoading
                      ? 'Checking Security Status'
                      : isSetupMode
                      ? 'Create Dev Panel Passcode'
                      : 'Unlock Dev Panel'}
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close passcode prompt"
                className="w-8 h-8 rounded-full bg-white border border-hairline text-black flex items-center justify-center hover:bg-neutral-100 transition-colors shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6">
              {statusLoading ? (
                <div className="py-6 text-center space-y-2">
                  <div className="inline-block w-5 h-5 rounded-full border-2 border-black border-t-transparent animate-spin" />
                  <p className="font-mono text-xs text-secondary">
                    Verifying server authentication state...
                  </p>
                </div>
              ) : mode === null ? (
                <div className="space-y-4">
                  <p className="text-sm text-secondary leading-relaxed">
                    {error ?? 'Authentication server could not be reached.'}
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="w-full py-2.5 rounded-full bg-black text-white font-mono text-xs hover:bg-neutral-800 transition-colors"
                  >
                    Close
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <p className="text-xs text-secondary leading-relaxed">
                    {isSetupMode
                      ? 'No passcode is configured yet. Set an admin passcode now to protect project uploads and archive edits.'
                      : 'Enter your passcode to manage project drawings, upload photos, and publish archive entries.'}
                  </p>

                  <div>
                    <label
                      htmlFor="dev-passcode-input"
                      className="block font-mono text-[10px] uppercase tracking-wider text-text-muted mb-1.5"
                    >
                      {isSetupMode ? 'New Passcode (Min. 4 Characters)' : 'Passcode'}
                    </label>
                    <div className="relative">
                      <KeyRound className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        ref={inputRef}
                        id="dev-passcode-input"
                        type={showPasscode ? 'text' : 'password'}
                        autoComplete={isSetupMode ? 'new-password' : 'current-password'}
                        value={passcode}
                        onChange={(e) => {
                          setPasscode(e.target.value);
                          if (error) setError(null);
                        }}
                        placeholder={isSetupMode ? 'Enter new passcode' : 'Enter passcode'}
                        className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-surface-warm border border-hairline text-sm font-mono text-black placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-black"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPasscode((prev) => !prev)}
                        aria-label={showPasscode ? 'Hide passcode' : 'Show passcode'}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-black p-1"
                      >
                        {showPasscode ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {isSetupMode && (
                    <div>
                      <label
                        htmlFor="dev-passcode-confirm"
                        className="block font-mono text-[10px] uppercase tracking-wider text-text-muted mb-1.5"
                      >
                        Confirm Passcode
                      </label>
                      <input
                        id="dev-passcode-confirm"
                        type={showPasscode ? 'text' : 'password'}
                        autoComplete="new-password"
                        value={confirmPasscode}
                        onChange={(e) => {
                          setConfirmPasscode(e.target.value);
                          if (error) setError(null);
                        }}
                        placeholder="Re-enter passcode"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-surface-warm border border-hairline text-sm font-mono text-black placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-black"
                      />
                    </div>
                  )}

                  {error && (
                    <div
                      role="alert"
                      className="px-3.5 py-2.5 rounded-xl bg-red-50 border border-red-200 text-xs font-mono text-red-700"
                    >
                      {error}
                    </div>
                  )}

                  <div className="flex items-center justify-end gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-4 py-2.5 rounded-full border border-hairline bg-white text-black font-mono text-xs hover:bg-neutral-100 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-5 py-2.5 rounded-full bg-black text-white font-mono text-xs hover:bg-neutral-800 disabled:opacity-50 transition-colors"
                    >
                      {submitting
                        ? isSetupMode
                          ? 'Saving...'
                          : 'Verifying...'
                        : isSetupMode
                        ? 'Save & Unlock'
                        : 'Unlock Studio'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
