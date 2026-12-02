import { ArrowRight, CalendarCheck } from '@phosphor-icons/react';
import { useTranslation } from '@/i18n/useTranslation';
import { AppLink } from '@/components/ui/AppLink';
import { EditorialImageCard } from '@/components/motion/EditorialImageCard';
import { ScrollReveal } from '@/components/motion/ScrollReveal';

export function StoryPage() {
  const { t } = useTranslation();

  return (
    <article className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <header className="mb-14 max-w-3xl space-y-4">
        <p className="tabular-mono text-xs font-medium uppercase tracking-[0.1em] text-accent">
          KALA ROASTERY • CIUMBULEUIT
        </p>
        <h1
          style={{ fontSize: 'var(--text-hero)' }}
          className="font-display font-medium leading-[1.06] tracking-[-0.03em] text-ink"
        >
          {t.story.title}
        </h1>
        <p
          style={{ fontSize: 'var(--text-lead)' }}
          className="max-w-[58ch] leading-relaxed text-ink-muted"
        >
          {t.story.subtitle}
        </p>
      </header>

      <div className="space-y-20">
        {/* Bagian 1 */}
        <section className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <ScrollReveal mode="clip-up">
              <EditorialImageCard
                src="/images/hero-pour-closeup.webp"
                alt="Seduhan tangan V60 dengan aliran air tenang dari gooseneck kettle"
                width={1080}
                height={1350}
                aspectClass="aspect-[4/5]"
                batchCode="TIME • 02:45"
                priority
              />
            </ScrollReveal>
          </div>
          <div className="space-y-4 lg:col-span-6">
            <ScrollReveal>
              <h2 className="font-display text-2xl font-medium text-ink sm:text-3xl">
                {t.story.part1Title}
              </h2>
              <div className="mt-4 max-w-[62ch] space-y-4 text-left text-base leading-[1.7] text-ink-muted">
                <p>{t.story.part1Body1}</p>
                <p>{t.story.part1Body2}</p>
              </div>
            </ScrollReveal>
          </div>
        </section>

        {/* Bagian 2 */}
        <section className="grid items-center gap-10 lg:grid-cols-12">
          <div className="order-2 space-y-4 lg:order-1 lg:col-span-6">
            <ScrollReveal>
              <h2 className="font-display text-2xl font-medium text-ink sm:text-3xl">
                {t.story.part2Title}
              </h2>
              <div className="mt-4 max-w-[62ch] space-y-4 text-left text-base leading-[1.7] text-ink-muted">
                <p>{t.story.part2Body1}</p>
                <p>{t.story.part2Body2}</p>
              </div>
            </ScrollReveal>
          </div>
          <div className="order-1 lg:order-2 lg:col-span-6">
            <ScrollReveal mode="clip-up">
              <EditorialImageCard
                src="/images/story-origin-beans.webp"
                alt="Sampel biji kopi single origin Nusantara di mangkuk keramik cupping"
                width={1200}
                height={900}
                aspectClass="aspect-[4/3]"
                batchCode="CUPPING TABLE"
              />
            </ScrollReveal>
          </div>
        </section>

        {/* Bagian 3 */}
        <section className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <ScrollReveal mode="clip-up">
              <EditorialImageCard
                src="/images/story-barista-craft.webp"
                alt="Tangan barista menimbang dosis biji kopi di timbangan presisi"
                width={1000}
                height={1332}
                aspectClass="aspect-[3/4]"
                batchCode="92 C • 1:15"
              />
            </ScrollReveal>
          </div>
          <div className="space-y-4 lg:col-span-7">
            <ScrollReveal>
              <h2 className="font-display text-2xl font-medium text-ink sm:text-3xl">
                {t.story.part3Title}
              </h2>
              <div className="mt-4 max-w-[62ch] space-y-4 text-left text-base leading-[1.7] text-ink-muted">
                <p>{t.story.part3Body1}</p>
                <p>{t.story.part3Body2}</p>
              </div>
            </ScrollReveal>
          </div>
        </section>

        {/* Bagian 4 */}
        <section className="grid items-center gap-10 rounded-card border border-line bg-surface/75 p-6 sm:p-10 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <h2 className="font-display text-2xl font-medium text-ink sm:text-3xl">
              {t.story.part4Title}
            </h2>
            <div className="max-w-[62ch] space-y-4 text-left text-base leading-[1.7] text-ink-muted">
              <p>{t.story.part4Body1}</p>
              <p>{t.story.part4Body2}</p>
            </div>
            <div className="flex flex-wrap gap-3 pt-3">
              <AppLink
                to="/menu"
                className="kala-pressable inline-flex min-h-[44px] items-center gap-2 rounded-control bg-accent px-5 py-2.5 text-sm font-medium text-accent-ink hover:bg-accent-hover"
              >
                <span>{t.story.ctaMenu}</span>
                <ArrowRight size={16} weight="bold" aria-hidden="true" />
              </AppLink>
              <AppLink
                to="/reservation"
                className="kala-pressable inline-flex min-h-[44px] items-center gap-2 rounded-control border border-line-strong bg-elevated px-5 py-2.5 text-sm font-medium text-ink hover:border-accent"
              >
                <CalendarCheck size={17} aria-hidden="true" />
                <span>{t.story.ctaReservation}</span>
              </AppLink>
            </div>
          </div>
          <div className="lg:col-span-5">
            <EditorialImageCard
              src="/images/story-roaster-drum.webp"
              alt="Biji kopi sangrai dalam mesin drum roaster"
              width={1400}
              height={1050}
              aspectClass="aspect-[4/3]"
              batchCode="SMALL BATCH"
            />
          </div>
        </section>
      </div>
    </article>
  );
}
