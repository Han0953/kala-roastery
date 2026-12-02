import { Outlet, useLocation } from 'react-router';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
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
      <div className="kala-grain-overlay" aria-hidden="true" />
      <div className="flex min-h-[100svh] flex-col bg-canvas text-ink">
        <PublicHeader />
        <main id="main-content" className="flex-1 pb-24 sm:pb-0">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={pathname}
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, transform: 'translateY(10px)' }
              }
              animate={
                prefersReducedMotion
                  ? { opacity: 1 }
                  : { opacity: 1, transform: 'translateY(0px)' }
              }
              exit={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, transform: 'translateY(-6px)' }
              }
              transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
        <PublicFooter />
        <MobileBottomBar />
        <CartDrawer />
      </div>
    </LenisProvider>
  );
}
