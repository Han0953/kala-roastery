import { useRef, type ReactNode } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { cn } from '@/lib/cn';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export interface ScrollRevealProps {
  children: ReactNode;
  mode?: 'fade-up' | 'clip-up';
  delay?: number;
  yOffset?: number;
  duration?: number;
  immediate?: boolean;
  className?: string;
}

export function ScrollReveal({
  children,
  mode = 'fade-up',
  delay = 0,
  yOffset = 30,
  duration,
  immediate = false,
  className,
}: ScrollRevealProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = containerRef.current;
      if (!el) return;

      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced) {
        gsap.fromTo(
          el,
          { opacity: 0 },
          {
            opacity: 1,
            duration: 0.2,
            ease: 'power1.out',
            scrollTrigger: immediate
              ? undefined
              : { trigger: el, start: 'top 90%', once: true },
          },
        );
        return;
      }

      if (mode === 'clip-up') {
        const img = el.querySelector('img');
        const tl = gsap.timeline({
          delay,
          scrollTrigger: immediate
            ? undefined
            : { trigger: el, start: 'top 78%', once: true },
        });

        tl.fromTo(
          el,
          { clipPath: 'inset(22% 0% 0% 0%)', opacity: 0 },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            opacity: 1,
            duration: duration ?? 1.0,
            ease: 'expo.out',
          },
          0,
        );

        if (img) {
          tl.fromTo(
            img,
            { scale: 1.06 },
            {
              scale: 1,
              duration: duration ?? 1.05,
              ease: 'expo.out',
            },
            0,
          );
        }
      } else {
        gsap.fromTo(
          el,
          { opacity: 0, y: yOffset },
          {
            opacity: 1,
            y: 0,
            duration: duration ?? 0.85,
            delay,
            ease: 'expo.out',
            scrollTrigger: immediate
              ? undefined
              : { trigger: el, start: 'top 80%', once: true },
          },
        );
      }
    },
    { scope: containerRef, dependencies: [mode, delay, yOffset, duration, immediate] },
  );

  return (
    <div ref={containerRef} className={cn(className)}>
      {children}
    </div>
  );
}
