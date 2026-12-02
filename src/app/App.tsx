import { useEffect } from 'react';
import { RouterProvider } from 'react-router';
import { MotionConfig } from 'framer-motion';
import { router } from '@/app/router';
import { applyThemeToDocument, useCmsStore } from '@/store/useCmsStore';
import { useCrossTabSync } from '@/store/useCrossTabSync';
import { useUiStore } from '@/store/useUiStore';
import { ToastViewport } from '@/components/ui/ToastViewport';

export function App() {
  useCrossTabSync();

  const effectiveTheme = useCmsStore(
    (s) => s.visitorTheme ?? s.cms.defaultTheme,
  );
  const effectiveMode = useCmsStore(
    (s) => s.visitorColorMode ?? s.cms.defaultColorMode,
  );
  const lang = useUiStore((s) => s.lang);

  useEffect(() => {
    applyThemeToDocument(effectiveTheme, effectiveMode, false);
  }, [effectiveTheme, effectiveMode]);

  useEffect(() => {
    document.documentElement.setAttribute('lang', lang);
  }, [lang]);

  return (
    <MotionConfig reducedMotion="user">
      <RouterProvider router={router} />
      <ToastViewport />
    </MotionConfig>
  );
}
