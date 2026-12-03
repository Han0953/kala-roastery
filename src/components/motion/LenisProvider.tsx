import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { LenisContext, ReactLenis, useLenis, type LenisRef } from 'lenis/react';
import { useLocation } from 'react-router';

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface ScrollLockContextValue {
  acquireLock: () => void;
  releaseLock: () => void;
}

const ScrollLockContext = createContext<ScrollLockContextValue>({
  acquireLock: () => undefined,
  releaseLock: () => undefined,
});

export function useScrollLock(): ScrollLockContextValue {
  return useContext(ScrollLockContext);
}

export function useSafeLenis() {
  const ctx = useContext(LenisContext);
  return ctx?.lenis;
}

function ScrollTriggerSync() {
  const { pathname } = useLocation();
  const lenis = useLenis(ScrollTrigger.update);

  useEffect(() => {
    if (lenis) {
      lenis.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo(0, 0);
    }
    const timer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 140);
    return () => window.clearTimeout(timer);
  }, [pathname, lenis]);

  return null;
}

export function LenisProvider({ children }: { children: ReactNode }) {
  const lenisRef = useRef<LenisRef>(null);
  const lockCountRef = useRef(0);
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;

    const update = (time: number) => {
      lenisRef.current?.lenis?.raf(time * 1000);
    };

    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(update);
    };
  }, [reducedMotion]);

  const acquireLock = useCallback(() => {
    lockCountRef.current += 1;
    lenisRef.current?.lenis?.stop();
  }, []);

  const releaseLock = useCallback(() => {
    lockCountRef.current = Math.max(0, lockCountRef.current - 1);
    if (lockCountRef.current === 0) {
      lenisRef.current?.lenis?.start();
    }
  }, []);

  const scrollLockValue = useMemo(
    () => ({ acquireLock, releaseLock }),
    [acquireLock, releaseLock],
  );

  if (reducedMotion) {
    return (
      <ScrollLockContext.Provider value={scrollLockValue}>
        {children}
      </ScrollLockContext.Provider>
    );
  }

  return (
    <ScrollLockContext.Provider value={scrollLockValue}>
      <ReactLenis
        ref={lenisRef}
        root
        options={{
          autoRaf: false,
          lerp: 0.09,
          smoothWheel: true,
          touchMultiplier: 1.5,
        }}
      >
        <ScrollTriggerSync />
        {children}
      </ReactLenis>
    </ScrollLockContext.Provider>
  );
}
