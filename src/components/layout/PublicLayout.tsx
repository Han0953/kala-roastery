import { Outlet, useLocation } from 'react-router';
import { motion, useReducedMotion } from 'framer-motion';
import { cn } from '@/lib/cn';
import { FirstVisitIntro } from '@/components/motion/FirstVisitIntro';
import { LenisProvider } from '@/components/motion/LenisProvider';
import { PublicHeader } from '@/components/layout/PublicHeader';
import { PublicFooter } from '@/components/layout/PublicFooter';
import { MobileBottomBar } from '@/components/layout/MobileBottomBar';
import { CartDrawer } from '@/components/cart/CartDrawer';

export function PublicLayout() {
  const { pathname } = useLocation();
  const prefersReducedMotion = useReducedMotion();

  return (
    <LenisProvider>
      <FirstVisitIntro />
      <div className="kala-grain-overlay" aria-hidden="true" />
      <div className="flex min-h-[100svh] flex-col bg-canvas text-ink">
        <PublicHeader />
        <main
          id="main-content"
          className={cn('flex-1 pb-24 sm:pb-0', pathname !== '/' && 'pt-16 sm:pt-20')}
        >
          <motion.div
            key={pathname}
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, transform: 'translateY(14px)' }
            }
            animate={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 1, transform: 'translateY(0px)' }
            }
            transition={{
              duration: prefersReducedMotion ? 0.18 : 0.46,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <Outlet />
          </motion.div>
        </main>
        <PublicFooter />
        <MobileBottomBar />
        <CartDrawer />
      </div>
    </LenisProvider>
  );
}
