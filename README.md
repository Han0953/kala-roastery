# KALA ROASTERY

Aplikasi web untuk **KALA ROASTERY**, mencakup etalase publik, katalog menu interaktif, pemesanan QR meja, pelacakan pesanan dengan struk digital, reservasi tempat, serta panel admin operasional.

## Fitur Utama

- **Etalase & Cerita Brand:** Halaman beranda, kisah roastery, dan lokasi gerai dengan dukungan dwibahasa (Indonesia / Inggris).
- **Katalog Menu & Keranjang:** Filter kategori, kustomisasi varian/modifier, kode voucher, serta pilihan Dine-In dan Takeaway.
- **QR Meja & Pelacakan Pesanan:** Pemindaian QR meja, pembaruan status pesanan, dan pratinjau/unduh struk digital berformat PNG.
- **Reservasi Meja:** Formulir pemesanan tempat beserta pilihan area duduk.
- **Panel Admin (`/admin`):** Manajemen pesanan, inventaris menu, meja & generator QR, voucher, reservasi, serta pengaturan tema dan konten CMS.

## Tech Stack

- React 19 + TypeScript + Vite
- Tailwind CSS v4
- React Router v7
- Zustand
- Framer Motion, GSAP, Lenis

## Menjalankan Secara Lokal

1. Instal dependensi:

   ```bash
   npm install
   ```

2. Salin konfigurasi environment:

   ```bash
   cp .env.example .env
   ```

   Sesuaikan nilai `VITE_ADMIN_ACCESS_KEY` di file `.env` untuk akses login `/admin/login`.

3. Jalankan server pengembangan:

   ```bash
   npm run dev
   ```

## Perintah Lainnya

- `npm run build` : Type-check dan build produksi
- `npm run preview` : Pratinjau hasil build secara lokal
- `npm run typecheck` : Pemeriksaan tipe TypeScript
- `npm run test` : Menjalankan unit test dengan Vitest
- `npm run lint` : Menjalankan ESLint
