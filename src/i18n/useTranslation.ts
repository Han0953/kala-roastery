import { TRANSLATIONS, type PublicTranslation } from '@/i18n/translations';
import { useUiStore } from '@/store/useUiStore';
import type { Language } from '@/types/domain';

export function useTranslation(): {
  lang: Language;
  t: PublicTranslation;
  setLang: (lang: Language) => void;
} {
  const lang = useUiStore((s) => s.lang);
  const setLang = useUiStore((s) => s.setLang);
  return {
    lang,
    t: TRANSLATIONS[lang],
    setLang,
  };
}
