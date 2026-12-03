import { ArrowRight, CalendarCheck } from '@phosphor-icons/react';
import { useTranslation } from '@/i18n/useTranslation';
import { AppLink } from '@/components/ui/AppLink';
import { EditorialImageCard } from '@/components/motion/EditorialImageCard';
import { ScrollReveal } from '@/components/motion/ScrollReveal';

export function StoryPage() {
  const { t } = useTranslation();

  return (
    <article className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
      <ScrollReveal immediate>
        <header className="mb-10 max-w-4xl space-y-6 sm:mb-14">
          <div className="space-y-3">
            <p className="tabular-mono text-xs font-medium uppercase tracking-[0.08em] text-accent">
              KALA ROASTERY • CIUMBULEUIT
            </p>
            <h1
              style={{ fontSize: 'var(--text-page-title)' }}
              className="font-display font-medium leading-[1.08] tracking-[-0.03em] text-ink"
            >
              {t.story.title}
            </h1>
            <p
              style={{ fontSize: 'var(--text-lead)' }}
              className="max-w-[58ch] leading-relaxed text-ink-muted"
            >
              {t.story.subtitle}
            </p>
          </div>

          <blockquote className="rounded-card border border-line bg-surface/75 p-5 sm:p-7">
            <p className="font-display text-lg font-medium leading-relaxed text-ink sm:text-xl">
              &ldquo;{t.story.manifesto}&rdquo;
            </p>
          </blockquote>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {t.story.standards.map((std) => (
              <div
                key={std.label}
                className="rounded-control border border-line bg-elevated px-4 py-3.5"
              >
                <p className="tabular-mono text-[11px] uppercase tracking-[0.06em] text-ink-muted">
                  {std.label}
                </p>
                <p className="tabular-mono mt-1 text-base font-semibold text-ink">
                  {std.value}
                </p>
              </div>
            ))}
          </div>
        </header>
      </ScrollReveal>

      <div className="space-y-12 sm:space-y-20 lg:border-l lg:border-line lg:pl-10">
        {/* Bagian 01: Kebun & Petik Merah */}
        <section className="grid items-center gap-8 sm:gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <ScrollReveal mode="clip-up">
              <EditorialImageCard
                src="/images/story-cherry-harvest.webp"
                alt="Tangan petani memilih buah kopi merah matang di tampah anyaman bambu di kebun dataran tinggi Indonesia"
                width={1400}
                height={1050}
                aspectClass="aspect-[16/10] sm:aspect-[4/3]"
                batchCode="PANEN • PETIK MERAH"
                priority
              />
            </ScrollReveal>
          </div>
          <div className="space-y-4 lg:col-span-6">
            <ScrollReveal>
              <span className="tabular-mono inline-flex rounded-badge border border-line bg-surface px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-accent">
                {t.story.chapterLabels[0]}
              </span>
              <h2 className="mt-3 font-display text-2xl font-medium text-ink sm:text-3xl">
                {t.story.part1Title}
              </h2>
              <div className="mt-4 max-w-[62ch] space-y-4 text-left text-base leading-[1.7] text-ink-muted">
                <p>{t.story.part1Body1}</p>
                <p>{t.story.part1Body2}</p>
              </div>
            </ScrollReveal>
          </div>
        </section>

        {/* Bagian 02: Drum Besi Cor */}
        <section className="grid items-center gap-8 sm:gap-10 lg:grid-cols-12">
          <div className="order-2 space-y-4 lg:order-1 lg:col-span-6">
            <ScrollReveal>
              <span className="tabular-mono inline-flex rounded-badge border border-line bg-surface px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-accent">
                {t.story.chapterLabels[1]}
              </span>
              <h2 className="mt-3 font-display text-2xl font-medium text-ink sm:text-3xl">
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
                src="/images/story-roaster-drum.webp"
                alt="Biji kopi sangrai turun ke cooling tray mesin drum roaster"
                width={1400}
                height={1050}
                aspectClass="aspect-[16/10] sm:aspect-[4/3]"
                batchCode="FIRST CRACK 196 C"
              />
            </ScrollReveal>
          </div>
        </section>

        {/* Bagian 03: Meja Cupping */}
        <section className="grid items-center gap-8 sm:gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <ScrollReveal mode="clip-up">
              <EditorialImageCard
                src="/images/story-cupping-table.webp"
                alt="Meja cupping KALA ROASTERY dengan mangkuk uji keramik dan sampel biji hijau"
                width={1400}
                height={1050}
                aspectClass="aspect-[16/10] sm:aspect-[4/3]"
                batchCode="CUPPING TABLE"
              />
            </ScrollReveal>
          </div>
          <div className="space-y-4 lg:col-span-6">
            <ScrollReveal>
              <span className="tabular-mono inline-flex rounded-badge border border-line bg-surface px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-accent">
                {t.story.chapterLabels[2]}
              </span>
              <h2 className="mt-3 font-display text-2xl font-medium text-ink sm:text-3xl">
                {t.story.part3Title}
              </h2>
              <div className="mt-4 max-w-[62ch] space-y-4 text-left text-base leading-[1.7] text-ink-muted">
                <p>{t.story.part3Body1}</p>
                <p>{t.story.part3Body2}</p>
              </div>
            </ScrollReveal>
          </div>
        </section>

        {/* Bagian 04: Bar & Dapur Pagi */}
        <ScrollReveal>
          <section className="grid items-center gap-8 rounded-card border border-line bg-surface/75 p-6 sm:gap-10 sm:p-10 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <span className="tabular-mono inline-flex rounded-badge border border-line bg-elevated px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-accent">
                {t.story.chapterLabels[3]}
              </span>
              <h2 className="font-display text-2xl font-medium text-ink sm:text-3xl">
                {t.story.part4Title}
              </h2>
              <div className="max-w-[62ch] space-y-4 text-left text-base leading-[1.7] text-ink-muted">
                <p>{t.story.part4Body1}</p>
                <p>{t.story.part4Body2}</p>
              </div>
              <div className="flex flex-col gap-3 pt-3 sm:flex-row sm:flex-wrap">
                <AppLink
                  to="/menu"
                  className="kala-btn-primary inline-flex min-h-[44px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-control px-5 py-2.5 text-sm font-medium sm:w-auto"
                >
                  <span>{t.story.ctaMenu}</span>
                  <span className="kala-btn-icon-right inline-flex shrink-0 transition-transform duration-200 ease-[var(--ease-out)]">
                    <ArrowRight size={16} weight="bold" aria-hidden="true" />
                  </span>
                </AppLink>
                <AppLink
                  to="/reservation"
                  className="kala-btn-secondary inline-flex min-h-[44px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-control px-5 py-2.5 text-sm font-medium sm:w-auto"
                >
                  <CalendarCheck size={17} aria-hidden="true" />
                  <span>{t.story.ctaReservation}</span>
                </AppLink>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 lg:col-span-5">
              <EditorialImageCard
                src="/images/story-barista-craft.webp"
                alt="Tangan barista menimbang dosis biji kopi di timbangan presisi"
                width={1000}
                height={1332}
                aspectClass="aspect-[4/5]"
                batchCode="92 C • 1:15"
              />
              <EditorialImageCard
                src="/images/hero-pour-closeup.webp"
                alt="Seduhan tangan V60 dari gooseneck kettle"
                width={1080}
                height={1350}
                aspectClass="aspect-[4/5]"
                batchCode="TIME • 02:45"
              />
            </div>
          </section>
        </ScrollReveal>
      </div>
    </article>
  );
}
