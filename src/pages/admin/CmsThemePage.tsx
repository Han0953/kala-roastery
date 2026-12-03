import { useEffect, useState, type FormEvent } from 'react';
import { ArrowsCounterClockwise, FloppyDisk, Warning } from '@phosphor-icons/react';
import { cmsSchema } from '@/lib/validation';
import { resetAllDemoData } from '@/services/demoReset';
import { useCmsStore } from '@/store/useCmsStore';
import { useUiStore } from '@/store/useUiStore';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Input';
import { KalaConfirmModal } from '@/components/ui/KalaModal';
import { KalaSelect } from '@/components/ui/KalaSelect';
import type { CmsContent, ColorMode, ThemePreset } from '@/types/domain';

export function CmsThemePage() {
  const cms = useCmsStore((s) => s.cms);
  const updateCms = useCmsStore((s) => s.updateCms);
  const pushToast = useUiStore((s) => s.pushToast);

  const [form, setForm] = useState<CmsContent>(cms);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [resetOpen, setResetOpen] = useState(false);

  useEffect(() => {
    setForm(cms);
  }, [cms]);

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    setErrors({});

    const parsed = cmsSchema.safeParse(form);
    if (!parsed.success) {
      const nextErr: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'form');
        if (!nextErr[key]) nextErr[key] = issue.message;
      }
      setErrors(nextErr);
      pushToast({
        tone: 'danger',
        title: 'Periksa kembali isian CMS',
      });
      return;
    }

    updateCms(parsed.data, true);
    pushToast({
      tone: 'success',
      title: 'Pengaturan CMS & Tema disimpan',
      description: `Tema aktif: ${parsed.data.defaultTheme} (${parsed.data.defaultColorMode})`,
    });
  };

  const handleResetDemo = () => {
    resetAllDemoData();
    pushToast({
      tone: 'success',
      title: 'Seluruh data demo dikembalikan ke seed awal',
    });
  };

  return (
    <div className="space-y-8">
      <div>
        <h1
          style={{ fontSize: 'var(--text-admin-title)' }}
          className="font-display font-semibold leading-[1.18] tracking-[-0.02em] text-ink"
        >
          Built-in CMS &amp; Tema Default
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Ubah teks halaman Beranda, informasi operasional gerai, tema bawaan, atau reset data simulasi.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* 1. Identitas & Hero Beranda */}
        <section className="space-y-4 rounded-card border border-line bg-elevated p-5 sm:p-6">
          <h2 className="border-b border-line pb-3 text-lg font-semibold text-ink">
            1. Identitas &amp; Hero Beranda (Bilingual ID / EN)
          </h2>

          <Input
            label="Nama Brand"
            value={form.brandName}
            onChange={(e) => setForm({ ...form, brandName: e.target.value })}
            error={errors.brandName}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Headline Hero (ID)"
              value={form.heroHeadlineId}
              onChange={(e) =>
                setForm({ ...form, heroHeadlineId: e.target.value })
              }
              error={errors.heroHeadlineId}
            />
            <Input
              label="Hero Headline (EN)"
              value={form.heroHeadlineEn}
              onChange={(e) =>
                setForm({ ...form, heroHeadlineEn: e.target.value })
              }
              error={errors.heroHeadlineEn}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Textarea
              label="Subheadline Hero (ID)"
              value={form.heroSubheadlineId}
              onChange={(e) =>
                setForm({ ...form, heroSubheadlineId: e.target.value })
              }
              error={errors.heroSubheadlineId}
              rows={3}
            />
            <Textarea
              label="Hero Subheadline (EN)"
              value={form.heroSubheadlineEn}
              onChange={(e) =>
                setForm({ ...form, heroSubheadlineEn: e.target.value })
              }
              error={errors.heroSubheadlineEn}
              rows={3}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Textarea
              label="Narasi Pembuka Sangrai (ID)"
              value={form.storyExcerptId}
              onChange={(e) =>
                setForm({ ...form, storyExcerptId: e.target.value })
              }
              error={errors.storyExcerptId}
              rows={3}
            />
            <Textarea
              label="Roastery Story Excerpt (EN)"
              value={form.storyExcerptEn}
              onChange={(e) =>
                setForm({ ...form, storyExcerptEn: e.target.value })
              }
              error={errors.storyExcerptEn}
              rows={3}
            />
          </div>
        </section>

        {/* 2. Operasional & Lokasi */}
        <section className="space-y-4 rounded-card border border-line bg-elevated p-5 sm:p-6">
          <h2 className="border-b border-line pb-3 text-lg font-semibold text-ink">
            2. Operasional, Pajak &amp; Lokasi Gerai
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Alamat Gerai"
              value={form.addressLine}
              onChange={(e) =>
                setForm({ ...form, addressLine: e.target.value })
              }
              error={errors.addressLine}
            />
            <Input
              label="Kota / Wilayah"
              value={form.cityRegion}
              onChange={(e) => setForm({ ...form, cityRegion: e.target.value })}
              error={errors.cityRegion}
            />
            <Input
              label="Email Operasional"
              value={form.contactEmail}
              onChange={(e) =>
                setForm({ ...form, contactEmail: e.target.value })
              }
              error={errors.contactEmail}
            />
            <Input
              label="Telepon Gerai"
              value={form.contactPhone}
              onChange={(e) =>
                setForm({ ...form, contactPhone: e.target.value })
              }
              error={errors.contactPhone}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Input
              label="Label Jam Buka"
              value={form.openingHoursLabel}
              onChange={(e) =>
                setForm({ ...form, openingHoursLabel: e.target.value })
              }
              error={errors.openingHoursLabel}
            />
            <Input
              type="number"
              min={0}
              max={23}
              label="Jam Buka (WIB)"
              value={form.openHour}
              onChange={(e) =>
                setForm({
                  ...form,
                  openHour: Number.parseInt(e.target.value, 10) || 0,
                })
              }
            />
            <Input
              type="number"
              min={0}
              max={23}
              label="Jam Tutup (WIB)"
              value={form.closeHour}
              onChange={(e) =>
                setForm({
                  ...form,
                  closeHour: Number.parseInt(e.target.value, 10) || 0,
                })
              }
            />
            <Input
              type="number"
              min={0}
              max={25}
              label="Pajak PB1 (%)"
              value={form.taxRatePercent}
              onChange={(e) =>
                setForm({
                  ...form,
                  taxRatePercent: Number.parseFloat(e.target.value) || 0,
                })
              }
            />
          </div>

          <label className="inline-flex items-center gap-2.5 pt-1 text-sm">
            <input
              type="checkbox"
              checked={form.enableBilingualToggle}
              onChange={(e) =>
                setForm({ ...form, enableBilingualToggle: e.target.checked })
              }
              className="h-4 w-4 accent-[var(--accent)]"
            />
            <span>Tampilkan Sakelar Bahasa ID | EN di Halaman Publik</span>
          </label>
        </section>

        {/* 3. Tema & Mode Default */}
        <section className="space-y-4 rounded-card border border-line bg-elevated p-5 sm:p-6">
          <h2 className="border-b border-line pb-3 text-lg font-semibold text-ink">
            3. Tampilan &amp; Tema Default
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <KalaSelect
              label="Preset Tema Default"
              value={form.defaultTheme}
              onChange={(val) =>
                setForm({ ...form, defaultTheme: val as ThemePreset })
              }
              options={[
                { value: 'artisan', label: 'Artisan Editorial (Linen & Terakota)' },
                { value: 'lab', label: 'Modern Lab (Arsitektural & Hijau Botani)' },
              ]}
            />
            <KalaSelect
              label="Mode Warna Default"
              value={form.defaultColorMode}
              onChange={(val) =>
                setForm({ ...form, defaultColorMode: val as ColorMode })
              }
              options={[
                { value: 'light', label: 'Light Mode' },
                { value: 'dark', label: 'Dark Mode' },
              ]}
            />
          </div>
        </section>

        <div className="flex justify-end">
          <Button
            type="submit"
            variant="primary"
            size="lg"
            leftIcon={<FloppyDisk size={18} weight="bold" aria-hidden="true" />}
          >
            Simpan &amp; Terapkan CMS
          </Button>
        </div>
      </form>

      {/* 4. Reset Demo Data */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-card border border-danger/35 bg-danger-bg p-5 sm:p-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2 font-semibold text-danger">
            <Warning size={19} weight="bold" aria-hidden="true" />
            <h2>Reset Seluruh Data Demo</h2>
          </div>
          <p className="max-w-xl text-xs leading-relaxed text-ink-muted sm:text-sm">
            Mengembalikan seluruh katalog menu, angka stok, riwayat pesanan, daftar meja, reservasi, voucher, dan isi CMS ke seed data awal.
          </p>
        </div>
        <Button
          variant="danger"
          leftIcon={
            <ArrowsCounterClockwise size={17} weight="bold" aria-hidden="true" />
          }
          onClick={() => setResetOpen(true)}
        >
          Reset Demo Data
        </Button>
      </section>

      <KalaConfirmModal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={handleResetDemo}
        title="Reset Seluruh Data Demo?"
        description="Seluruh perubahan menu, pesanan simulasi, stok, meja, reservasi, voucher, dan teks CMS di browser ini akan dikembalikan ke data awal."
        confirmLabel="Ya, Reset Sekarang"
        cancelLabel="Batal"
        destructive
      />
    </div>
  );
}

export const Component = CmsThemePage;
export default CmsThemePage;
