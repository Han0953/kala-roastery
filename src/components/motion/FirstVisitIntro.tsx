import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useTranslation } from '@/i18n/useTranslation';
import { useCmsStore } from '@/store/useCmsStore';
import { useScrollLock } from '@/components/motion/LenisProvider';

let introConsumedInThisDocument = false;

function isHomeAddressBarNavigateLoad(): boolean {
  if (typeof window === 'undefined') return false;
  if (window.location.pathname !== '/') return false;
  const navEntry = performance.getEntriesByType?.('navigation')?.[0] as
    | PerformanceNavigationTiming
    | undefined;
  if (navEntry) {
    return navEntry.type === 'navigate';
  }
  const legacyNav = (
    performance as Performance & { navigation?: { type?: number } }
  ).navigation;
  return legacyNav ? legacyNav.type === 0 : true;
}

export function FirstVisitIntro() {
  const { lang } = useTranslation();
  const cms = useCmsStore((s) => s.cms);
  const prefersReducedMotion = useReducedMotion();
  const { acquireLock, releaseLock } = useScrollLock();

  const [visible, setVisible] = useState<boolean>(() => {
    if (introConsumedInThisDocument) return false;
    return isHomeAddressBarNavigateLoad();
  });

  useEffect(() => {
    introConsumedInThisDocument = true;
  }, []);

  const lockHeldRef = useRef(false);

  const dismiss = useCallback(() => {
    introConsumedInThisDocument = true;
    setVisible(false);
  }, []);

  useEffect(() => {
    if (visible) {
      if (!lockHeldRef.current) {
        acquireLock();
        lockHeldRef.current = true;
      }
      const timer = window.setTimeout(
        dismiss,
        prefersReducedMotion ? 550 : 1650,
      );
      return () => {
        window.clearTimeout(timer);
      };
    }

    if (lockHeldRef.current) {
      releaseLock();
      lockHeldRef.current = false;
    }
    return undefined;
  }, [visible, prefersReducedMotion, acquireLock, releaseLock, dismiss]);

  useEffect(() => {
    return () => {
      if (lockHeldRef.current) {
        releaseLock();
        lockHeldRef.current = false;
      }
    };
  }, [releaseLock]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="kala-first-visit-intro"
          role="dialog"
          aria-modal="true"
          aria-label={cms.brandName}
          initial={
            prefersReducedMotion
              ? { opacity: 1 }
              : { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }
          }
          exit={
            prefersReducedMotion
              ? { opacity: 0, transition: { duration: 0.25 } }
              : {
                  clipPath: 'inset(0% 0% 100% 0%)',
                  transition: { duration: 0.72, ease: [0.77, 0, 0.175, 1] },
                }
          }
          className="fixed inset-0 z-[120] flex h-[100dvh] w-full flex-col justify-between bg-[#14110F] px-6 py-8 text-[#FFFDF9] sm:px-10 sm:py-10"
        >
          <div className="flex items-center justify-between gap-4">
            <p className="tabular-mono text-[11px] uppercase tracking-[0.12em] text-[#E5D9C8]/75">
              CIUMBULEUIT • BANDUNG
            </p>
            <button
              type="button"
              onClick={dismiss}
              className="tabular-mono rounded-control border border-[#F3ECE1]/25 bg-white/5 px-3 py-1.5 text-xs font-medium text-[#E5D9C8] transition-colors hover:border-[#F3ECE1]/60 hover:text-[#FFFDF9]"
            >
              {lang === 'en' ? 'Skip' : 'Lewati'}
            </button>
          </div>

          <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
            <motion.img
              src="/favicon.svg"
              alt=""
              width={44}
              height={44}
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, transform: 'scale(0.86)' }
              }
              animate={
                prefersReducedMotion
                  ? { opacity: 1 }
                  : { opacity: 1, transform: 'scale(1)' }
              }
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="mb-5 h-11 w-11"
            />

            <div className="overflow-hidden py-1">
              <motion.h1
                style={{ fontSize: 'clamp(2.25rem, 1.4rem + 4.8vw, 5.4rem)' }}
                initial={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { transform: 'translateY(100%)', opacity: 0 }
                }
                animate={
                  prefersReducedMotion
                    ? { opacity: 1 }
                    : { transform: 'translateY(0%)', opacity: 1 }
                }
                transition={{
                  duration: prefersReducedMotion ? 0.25 : 0.78,
                  delay: prefersReducedMotion ? 0 : 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="font-display font-semibold leading-none tracking-[-0.03em] text-[#FFFDF9]"
              >
                {cms.brandName}
              </motion.h1>
            </div>

            <motion.div
              aria-hidden="true"
              style={{ transformOrigin: 'center' }}
              initial={
                prefersReducedMotion ? { scaleX: 1 } : { scaleX: 0 }
              }
              animate={{ scaleX: 1 }}
              transition={{
                duration: prefersReducedMotion ? 0.15 : 1.3,
                delay: prefersReducedMotion ? 0 : 0.18,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="mt-5 h-[2px] w-40 bg-[#D9774A] sm:w-56"
            />

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{
                duration: 0.55,
                delay: prefersReducedMotion ? 0.05 : 0.35,
              }}
              className="tabular-mono mt-4 text-xs uppercase tracking-[0.14em] text-[#E5D9C8]/85 sm:text-sm"
            >
              Specialty Coffee &amp; Micro-Roastery
            </motion.p>
          </div>

          <div className="flex items-center justify-center">
            <p className="tabular-mono text-[11px] uppercase tracking-[0.1em] text-[#E5D9C8]/70">
              {cms.openingHoursLabel}
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
