import type { Language } from '@/types/domain';

export interface PublicTranslation {
  nav: {
    home: string;
    menu: string;
    scanQr: string;
    orders: string;
    reservation: string;
    story: string;
    locations: string;
    cart: string;
    moreMenu: string;
    adminPortal: string;
    themeLabel: string;
    themeArtisan: string;
    themeLab: string;
    lightMode: string;
    darkMode: string;
    skipToContent: string;
  };
  status: {
    openNow: string;
    closedOpensAt: string;
    roasteryTag: string;
  };
  home: {
    heroCtaPrimary: string;
    heroCtaSecondary: string;
    heroBatchLabel: string;
    chapter2Eyebrow: string;
    chapter2Title: string;
    chapter2Body1: string;
    chapter2Body2: string;
    chapter2Bridge: string;
    chapter3Title: string;
    chapter3Subtitle: string;
    chapter3Cta: string;
    chapter3MenuCta: string;
    specAltitude: string;
    specProcess: string;
    specRoast: string;
    specAcidity: string;
    specBody: string;
    specSweetness: string;
    specNotes: string;
    chapter4Title: string;
    chapter4Subtitle: string;
    chapter4AllMenu: string;
    featuredLabel: string;
    chapter5Title: string;
    chapter5Body: string;
    chapter5IndoorCaption: string;
    chapter5OutdoorCaption: string;
    chapter5CtaReserve: string;
    chapter5CtaLocations: string;
    hoverReadChapter: string;
    hoverViewProfile: string;
    roastCurveLabel: string;
    roastStages: Array<{
      step: string;
      name: string;
      temp: string;
      window: string;
      summary: string;
    }>;
    ritualEyebrow: string;
    ritualTitle: string;
    ritualSubtitle: string;
    ritualAction: string;
    ritualItems: Array<{
      code: string;
      title: string;
      params: string;
      note: string;
      to: string;
    }>;
  };
  menu: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    sortLabel: string;
    sortFeatured: string;
    sortPriceAsc: string;
    sortPriceDesc: string;
    sortNameAsc: string;
    categoryAll: string;
    categoryEspresso: string;
    categorySignature: string;
    categoryManualBrew: string;
    categoryNonCoffee: string;
    categoryBakery: string;
    tableBannerPrefix: string;
    tableBannerChange: string;
    tableInvalidNotice: string;
    stockLeft: string;
    soldOut: string;
    addToCart: string;
    customizeAndOrder: string;
    emptyTitle: string;
    emptyAction: string;
    tastingTitle: string;
    quantityLabel: string;
    notesLabel: string;
    notesPlaceholder: string;
    closeModal: string;
    addedToastTitle: string;
    viewCartAction: string;
  };
  cart: {
    title: string;
    emptyTitle: string;
    emptyBody: string;
    browseMenu: string;
    orderModeLabel: string;
    dineIn: string;
    takeaway: string;
    selectTableLabel: string;
    selectTablePlaceholder: string;
    pickupTimeLabel: string;
    pickupAsap: string;
    customerNameLabel: string;
    customerNamePlaceholder: string;
    voucherLabel: string;
    voucherPlaceholder: string;
    voucherApply: string;
    voucherApplied: string;
    voucherInvalidNotFound: string;
    voucherInvalidInactive: string;
    voucherInvalidMin: string;
    subtotal: string;
    discount: string;
    tax: string;
    total: string;
    confirmOrder: string;
    removeItem: string;
    stockExceeded: string;
  };
  scan: {
    title: string;
    subtitle: string;
    cameraTitle: string;
    cameraHint: string;
    cameraStart: string;
    cameraStop: string;
    cameraPermissionError: string;
    manualTitle: string;
    manualBody: string;
    manualSelectLabel: string;
    manualContinue: string;
    invalidQrError: string;
  };
  order: {
    title: string;
    hubTitle: string;
    hubSubtitle: string;
    lookupLabel: string;
    lookupPlaceholder: string;
    lookupSubmit: string;
    lookupNotFound: string;
    activeSectionTitle: string;
    historySectionTitle: string;
    emptyHubTitle: string;
    emptyHubBody: string;
    viewDetail: string;
    allOrdersBack: string;
    orderMoreCta: string;
    activeBannerLabel: string;
    notFoundTitle: string;
    notFoundBody: string;
    backToMenu: string;
    recentOrdersTitle: string;
    statusPending: string;
    statusPreparing: string;
    statusReady: string;
    statusCompleted: string;
    statusCancelled: string;
    cancelledNotice: string;
    receiptTitle: string;
    downloadPng: string;
    printReceipt: string;
    downloadingPng: string;
    orderCode: string;
    createdAt: string;
    customer: string;
    serviceMode: string;
    tableNumber: string;
    pickupEstimate: string;
    receiptFooterNote: string;
  };
  reservation: {
    title: string;
    subtitle: string;
    dateLabel: string;
    timeSlotLabel: string;
    guestCountLabel: string;
    areaLabel: string;
    areaIndoorTitle: string;
    areaIndoorDesc: string;
    areaOutdoorTitle: string;
    areaOutdoorDesc: string;
    guestNameLabel: string;
    guestNamePlaceholder: string;
    guestContactLabel: string;
    guestContactPlaceholder: string;
    notesLabel: string;
    notesPlaceholder: string;
    submitButton: string;
    confirmedTitle: string;
    confirmedBody: string;
    bookingCodeLabel: string;
    makeAnother: string;
    myReservationsTitle: string;
  };
  story: {
    title: string;
    subtitle: string;
    part1Title: string;
    part1Body1: string;
    part1Body2: string;
    part2Title: string;
    part2Body1: string;
    part2Body2: string;
    part3Title: string;
    part3Body1: string;
    part3Body2: string;
    part4Title: string;
    part4Body1: string;
    part4Body2: string;
    ctaMenu: string;
    ctaReservation: string;
    manifesto: string;
    standards: Array<{ label: string; value: string }>;
    chapterLabels: [string, string, string, string];
  };
  locations: {
    title: string;
    subtitle: string;
    addressHeading: string;
    hoursHeading: string;
    contactHeading: string;
    spacesHeading: string;
    indoorHeading: string;
    indoorPoints: string[];
    outdoorHeading: string;
    outdoorPoints: string[];
    mapTitle: string;
    mapCoords: string;
    mapDirectionsHint: string;
    ctaReserve: string;
    ctaOrder: string;
  };
  footer: {
    tagline: string;
    exploreHeading: string;
    visitHeading: string;
    hoursLabel: string;
    copyright: string;
    backToTop: string;
  };
}

export const TRANSLATIONS: Record<Language, PublicTranslation> = {
  id: {
    nav: {
      home: 'Beranda',
      menu: 'Menu',
      scanQr: 'Scan QR',
      orders: 'Pesanan',
      reservation: 'Reservasi',
      story: 'Cerita',
      locations: 'Lokasi',
      cart: 'Keranjang',
      moreMenu: 'Menu',
      adminPortal: 'Panel Admin',
      themeLabel: 'Tema',
      themeArtisan: 'Artisan Editorial',
      themeLab: 'Modern Lab',
      lightMode: 'Mode Terang',
      darkMode: 'Mode Gelap',
      skipToContent: 'Langsung ke isi utama',
    },
    status: {
      openNow: 'Sedang Buka',
      closedOpensAt: 'Tutup, Buka',
      roasteryTag: 'Bandung Micro-Roastery',
    },
    home: {
      heroCtaPrimary: 'Lihat Menu & Pesan',
      heroCtaSecondary: 'Pindai QR Meja',
      heroBatchLabel: 'BATCH SANGRAI MINGGUAN • CIUMBULEUIT',
      chapter2Eyebrow: 'Ruang Sangrai & Waktu',
      chapter2Title: 'Setiap Cangkir Dimulai dari Sabar Menunggu.',
      chapter2Body1:
        'Di ruang sangrai KALA, biji hijau tidak pernah dipaksa matang cepat. Kami menyangrai dalam batch kecil agar panas meresap merata sampai ke inti biji sebelum mencapai first crack. Setelah turun dari drum pendingin, kopi masih butuh waktu istirahat selama beberapa hari agar gas berlebih mereda dan rasa manis alaminya terbuka utuh.',
      chapter2Body2:
        'Pendekatan ini membuat profil tiap panen tetap jujur. Tidak ada satu rumus sangrai untuk semua kebun: biji dari tanah vulkanik Bali diperlakukan berbeda dengan biji giling basah dari dataran tinggi Gayo.',
      chapter2Bridge: 'Empat dataran tinggi di rak seduh pekan ini',
      chapter3Title: 'Empat Dataran Tinggi di Rak Kami',
      chapter3Subtitle:
        'Pilih atau gulir tiap wilayah panen untuk melihat parameter sangrai, ketinggian kebun, dan profil ekstraksi aktual.',
      chapter3Cta: 'Baca Catatan Lengkap Roastery',
      chapter3MenuCta: 'Pesan Menu Terkait',
      specAltitude: 'Ketinggian',
      specProcess: 'Proses',
      specRoast: 'Roast Level',
      specAcidity: 'Acidity',
      specBody: 'Body',
      specSweetness: 'Sweetness',
      specNotes: 'Tasting Notes',
      chapter4Title: 'Yang Sedang Diseduh Hari Ini',
      chapter4Subtitle:
        'Dari hasil sangrai pekan ini dan panggangan pagi dapur kami, langsung siap dipesan ke meja atau dibawa pulang.',
      chapter4AllMenu: 'Buka Seluruh Menu',
      featuredLabel: 'Sorotan Barista',
      chapter5Title: 'Pilih Sudut Indoor yang Tenang atau Teras Outdoor yang Teduh.',
      chapter5Body:
        'Kami menata meja dengan jarak cukup agar obrolan tidak saling bertabrakan. Ruang Indoor berpendingin udara menghadap langsung ke bar manual brew, sedangkan area Outdoor dinaungi pepohonan dengan sirkulasi udara terbuka. Anda dapat memesan meja sebelumnya atau langsung memindai QR di meja saat tiba.',
      chapter5IndoorCaption: 'Ruang Indoor • menghadap bar seduh manual',
      chapter5OutdoorCaption: 'Teras Outdoor • naungan pohon tropis',
      chapter5CtaReserve: 'Pesan Meja',
      chapter5CtaLocations: 'Lihat Lokasi',
      hoverReadChapter: 'Baca Catatan',
      hoverViewProfile: 'Lihat Profil Rasa',
      roastCurveLabel: 'Kurva Sangrai 4 Tahap',
      roastStages: [
        {
          step: '01',
          name: 'Drying',
          temp: '150 C',
          window: '00:00 - 04:00',
          summary:
            'Uap air awal keluar perlahan agar bagian inti biji hijau memanas merata tanpa hangus di permukaan.',
        },
        {
          step: '02',
          name: 'Maillard',
          temp: '174 C',
          window: '04:00 - 07:30',
          summary:
            'Asam amino dan gula alami mulai bereaksi membentuk aroma roti panggang, kacang, dan karamel hangat.',
        },
        {
          step: '03',
          name: 'First Crack',
          temp: '196 C',
          window: '07:30 - 10:15',
          summary:
            'Rekahan pertama membuka struktur sel biji sehingga manis buah dan karakter asli kebun terdorong ke permukaan.',
        },
        {
          step: '04',
          name: 'Resting',
          temp: 'Hari 1 - 7',
          window: 'Degassing CO2',
          summary:
            'Biji sangrai didiamkan di wadah berkatup satu arah agar gas berlebih keluar stabil sebelum menyentuh grinder.',
        },
      ],
      ritualEyebrow: 'Meja Cupping & Ekstraksi',
      ritualTitle: 'Dari Mangkuk Uji Rasa ke Tiga Ritual Seduh Harian.',
      ritualSubtitle:
        'Sebelum masuk hopper atau rak filter, setiap lot kami uji berulang di meja cupping lalu dikalibrasi ke tiga rasio ekstraksi yang jelas.',
      ritualAction: 'Pesan Varian Ini',
      ritualItems: [
        {
          code: '01 • FILTER',
          title: 'V60 Hand Pour',
          params: '92 C • Rasio 1:15 • 02:45',
          note: 'Aliran air tenang menjaga kejernihan bunga jeruk, teh hitam, dan manis tebu dari biji Single Origin.',
          to: '/menu?item=manual-brew-v60-java-gunung-halu',
        },
        {
          code: '02 • TEKANAN',
          title: 'House Espresso',
          params: '9 Bar • Rasio 1:2 • 28 dtk',
          note: 'Tarik ekstraksi padat sebagai fondasi Cafe Latte, Cappuccino, dan Kala Aren Oat Latte tiap pagi.',
          to: '/menu?item=kala-aren-oat-latte',
        },
        {
          code: '03 • RENDAMAN',
          title: 'Cold Steep',
          params: '4 C • Rasio 1:10 • 16 Jam',
          note: 'Ekstraksi dingin lambat yang menekankan rasa cokelat gelap rendah keasaman dengan akhir bersih.',
          to: '/menu?item=kala-cold-brew',
        },
      ],
    },
    menu: {
      title: 'Menu & Pemesanan',
      subtitle:
        'Pilih minuman atau roti panggang pagi, sesuaikan racikan susu dan tingkat gula, lalu pesan langsung untuk Dine-In atau Takeaway.',
      searchPlaceholder: 'Cari menu atau catatan rasa...',
      sortLabel: 'Urutkan',
      sortFeatured: 'Kurasi Barista',
      sortPriceAsc: 'Harga Terendah',
      sortPriceDesc: 'Harga Tertinggi',
      sortNameAsc: 'Nama A-Z',
      categoryAll: 'Semua',
      categoryEspresso: 'Espresso Based',
      categorySignature: 'Signature',
      categoryManualBrew: 'Manual Brew',
      categoryNonCoffee: 'Non-Coffee',
      categoryBakery: 'Artisan Bakery',
      tableBannerPrefix: 'Mode Dine-In aktif untuk meja',
      tableBannerChange: 'Ubah Meja',
      tableInvalidNotice:
        'Kode meja pada tautan tidak ditemukan atau sedang nonaktif. Silakan pilih meja secara manual di keranjang.',
      stockLeft: 'Tersisa',
      soldOut: 'Sold Out',
      addToCart: 'Tambah ke Keranjang',
      customizeAndOrder: 'Lihat & Pesan',
      emptyTitle: 'Tidak ada menu yang cocok dengan pencarian Anda.',
      emptyAction: 'Reset Filter',
      tastingTitle: 'Coffee Tasting Profile',
      quantityLabel: 'Jumlah',
      notesLabel: 'Catatan untuk Barista (Opsional)',
      notesPlaceholder: 'Misal: es sedikit, pisah gula',
      closeModal: 'Tutup',
      addedToastTitle: 'Ditambahkan ke keranjang',
      viewCartAction: 'Keranjang',
    },
    cart: {
      title: 'Keranjang Pesanan',
      emptyTitle: 'Keranjang Anda masih kosong.',
      emptyBody: 'Pilih kopi, teh, atau pastry dari halaman Menu untuk mulai memesan.',
      browseMenu: 'Buka Daftar Menu',
      orderModeLabel: 'Metode Layanan',
      dineIn: 'Dine-In',
      takeaway: 'Takeaway',
      selectTableLabel: 'Nomor Meja',
      selectTablePlaceholder: 'Pilih meja...',
      pickupTimeLabel: 'Waktu Ambil',
      pickupAsap: 'Secepatnya (10 - 15 menit)',
      customerNameLabel: 'Nama Pemesan',
      customerNamePlaceholder: 'Nama Anda',
      voucherLabel: 'Kode Promo',
      voucherPlaceholder: 'Contoh: NGOPIPAGI',
      voucherApply: 'Pakai',
      voucherApplied: 'Promo diterapkan',
      voucherInvalidNotFound: 'Kode promo tidak ditemukan.',
      voucherInvalidInactive: 'Kode promo sedang tidak aktif.',
      voucherInvalidMin: 'Minimal belanja untuk promo ini adalah',
      subtotal: 'Subtotal',
      discount: 'Diskon Voucher',
      tax: 'PB1',
      total: 'Total Pembayaran',
      confirmOrder: 'Konfirmasi Pesanan',
      removeItem: 'Hapus item',
      stockExceeded: 'Jumlah di keranjang sudah mencapai batas stok tersisa.',
    },
    scan: {
      title: 'Scan QR Meja',
      subtitle:
        'Arahkan kamera ke kartu QR di meja Anda untuk mengunci pesanan Dine-In otomatis, atau pilih nomor meja secara manual.',
      cameraTitle: 'Pemindai Kamera QR',
      cameraHint:
        'Izinkan akses kamera pada peramban saat diminta. Kode URL KALA ROASTERY atau kode meja akan terbaca otomatis.',
      cameraStart: 'Aktifkan Kamera',
      cameraStop: 'Hentikan Kamera',
      cameraPermissionError:
        'Kamera tidak dapat diakses pada perangkat ini atau izin ditolak. Gunakan pilihan meja manual di sebelah kanan.',
      manualTitle: 'Pilih Meja Manual',
      manualBody:
        'Cocok jika Anda memesan dari perangkat tanpa kamera atau ingin mencoba simulasi alur Dine-In.',
      manualSelectLabel: 'Daftar Meja Aktif',
      manualContinue: 'Lanjut ke Menu Meja Ini',
      invalidQrError: 'QR terbaca, namun kode meja tidak cocok dengan daftar meja aktif.',
    },
    order: {
      title: 'Pelacakan Pesanan & Struk Digital',
      hubTitle: 'Status & Riwayat Pesanan',
      hubSubtitle:
        'Pantau progres pesanan aktif dari bar atau lacak struk digital dengan memasukkan kode pesanan Anda.',
      lookupLabel: 'Lacak Kode Pesanan',
      lookupPlaceholder: 'Contoh: KALA-2612-001',
      lookupSubmit: 'Lacak',
      lookupNotFound: 'Kode pesanan tidak ditemukan di daftar perangkat ini.',
      activeSectionTitle: 'Pesanan Aktif Saat Ini',
      historySectionTitle: 'Riwayat Pesanan Selesai & Batal',
      emptyHubTitle: 'Belum ada pesanan tersimpan.',
      emptyHubBody:
        'Pesan kopi atau pastry favorit Anda dari halaman Menu, lalu status pembuatannya akan tampil di sini.',
      viewDetail: 'Lihat Detail & Struk',
      allOrdersBack: 'Semua Pesanan',
      orderMoreCta: 'Tambah Pesanan',
      activeBannerLabel: 'Pesanan Aktif',
      notFoundTitle: 'Kode pesanan tidak ditemukan.',
      notFoundBody:
        'Periksa kembali kode pesanan Anda atau buat pesanan simulasi baru dari halaman Menu.',
      backToMenu: 'Kembali ke Menu',
      recentOrdersTitle: 'Riwayat Pesanan Terakhir di Peramban Ini',
      statusPending: 'Menunggu Konfirmasi',
      statusPreparing: 'Sedang Dibuat Barista',
      statusReady: 'Siap Diambil / Diantar',
      statusCompleted: 'Selesai',
      statusCancelled: 'Dibatalkan',
      cancelledNotice:
        'Pesanan ini telah dibatalkan oleh operasional bar dan stok produk telah dikembalikan otomatis.',
      receiptTitle: 'Pratinjau Struk Digital',
      downloadPng: 'Unduh Struk (PNG)',
      printReceipt: 'Cetak Struk',
      downloadingPng: 'Menyiapkan PNG...',
      orderCode: 'Kode Pesanan',
      createdAt: 'Waktu Pesan',
      customer: 'Pemesan',
      serviceMode: 'Layanan',
      tableNumber: 'Meja',
      pickupEstimate: 'Ambil',
      receiptFooterNote: 'Terima kasih telah meluangkan jeda bersama KALA ROASTERY.',
    },
    reservation: {
      title: 'Reservasi Meja',
      subtitle:
        'Pesan tempat lebih awal untuk ruang Indoor berpendingin udara atau teras Outdoor di bawah naungan pohon.',
      dateLabel: 'Tanggal Kunjungan',
      timeSlotLabel: 'Jam Kunjungan',
      guestCountLabel: 'Jumlah Tamu',
      areaLabel: 'Pilihan Area Ruang',
      areaIndoorTitle: 'Indoor',
      areaIndoorDesc: 'Ruang berpendingin udara menghadap langsung ke bar manual brew dan jendela utara.',
      areaOutdoorTitle: 'Outdoor',
      areaOutdoorDesc: 'Teras terbuka dengan naungan tanaman tropis dan meja beton teduh.',
      guestNameLabel: 'Nama Tamu',
      guestNamePlaceholder: 'Nama lengkap Anda',
      guestContactLabel: 'Nomor Telepon atau Email',
      guestContactPlaceholder: '0812xxxxxxxx atau email@example.com',
      notesLabel: 'Catatan Tambahan (Opsional)',
      notesPlaceholder: 'Misal: meja sudut atau butuh kursi bayi',
      submitButton: 'Ajukan Reservasi Meja',
      confirmedTitle: 'Permintaan Reservasi Tercatat',
      confirmedBody:
        'Simpan kode booking di bawah ini untuk ditunjukkan kepada tim kami saat kedatangan.',
      bookingCodeLabel: 'Kode Booking',
      makeAnother: 'Buat Reservasi Baru',
      myReservationsTitle: 'Reservasi di Perangkat Ini',
    },
    story: {
      title: 'Catatan Sangrai & Asal Biji',
      subtitle:
        'Bagaimana kami membaca waktu di kebun, di dalam drum sangrai besi cor, dan di balik meja seduh setiap pagi.',
      part1Title: 'Tiga Jeda Waktu di Balik Nama KALA',
      part1Body1:
        'Kami memilih nama KALA karena seluruh pekerjaan kopi bergantung pada kesabaran membaca waktu. Di kebun dataran tinggi, pemetikan hanya dilakukan saat buah ceri mencapai warna merah penuh, bukan dipanen serempak dalam satu hari.',
      part1Body2:
        'Setelah melalui pengeringan dan pengupasan, biji hijau tiba di ruang sangrai kami di Bandung. Setiap batch melewati kurva panas 10 hingga 12 menit hingga first crack, lalu diistirahatkan lima sampai tujuh hari di wadah tertutup sebelum masuk ke hopper grinder.',
      part2Title: 'Kemitraan Pasokan Nusantara',
      part2Body1:
        'Kami bekerja bergiliran mengikuti musim panen di Aceh Tengah, Jawa Barat, Bali Kintamani, dan Flores Bajawa. Sebelum dirilis ke rak seduh, setiap sampel hasil sangrai diuji lewat cupping buta untuk memeriksa kebersihan rasa dan tingkat manis alami.',
      part2Body2:
        'Di halaman utama maupun spec sheet tiap minuman kopi, Anda selalu dapat melihat ketinggian kebun, proses pascapanen, dan karakter rasa tanpa istilah yang dilebih-lebihkan.',
      part3Title: 'Kalibrasi Pagi di Bar & Dapur Pastry',
      part3Body1:
        'Setiap pukul 06:30, tim bar menimbang ulang rasio ekstraksi espresso di 28 detik dan menyetel air seduh V60 pada 92 C sesuai kelembapan udara pagi hari. Di saat bersamaan, dapur pastry mengeluarkan loyang Butter Croissant berlapis dan Basque Burnt Cheesecake dalam jumlah terbatas.',
      part3Body2:
        'Ketika stok loyang pagi habis atau satu lot single origin terjual penuh, status di menu digital langsung berubah otomatis agar tamu tidak kecewa saat memesan.',
      part4Title: 'Kebiasaan Kecil yang Kami Jaga',
      part4Body1:
        'Pesanan Dine-In selalu disajikan menggunakan cangkir keramik buatan perajin lokal dan gelas kaca tebal, sedangkan tamu dapat memilih Fresh Milk, Oat Milk, atau Almond Milk.',
      part4Body2:
        'Tanggal sangrai tercantum jelas pada setiap bungkus biji yang kami seduh sehingga kesegarannya dapat diperiksa langsung di meja.',
      ctaMenu: 'Lihat Menu Hari Ini',
      ctaReservation: 'Pesan Meja',
      manifesto:
        'Waktu dalam kopi bukan variabel untuk dipersingkat. Kami mencatat tanggal petik, suhu first crack, hingga lama resting agar setiap gelas dapat dipertanggungjawabkan secara jujur.',
      standards: [
        { label: 'Batch Sangrai', value: '3 - 5 kg / siklus' },
        { label: 'Waktu Resting', value: '5 - 7 Hari' },
        { label: 'Kalibrasi Pagi', value: '06:30 WIB' },
      ],
      chapterLabels: [
        '01 • Kebun & Petik Merah',
        '02 • Drum Besi Cor',
        '03 • Meja Cupping',
        '04 • Bar & Dapur Pagi',
      ],
    },
    locations: {
      title: 'Lokasi & Jam Operasional',
      subtitle: 'Kunjungi ruang seduh dan micro-roastery kami di Bandung Utara.',
      addressHeading: 'Alamat Gerai',
      hoursHeading: 'Jam Operasional',
      contactHeading: 'Kontak Operasional',
      spacesHeading: 'Dua Pilihan Ruang Duduk',
      indoorHeading: 'Ruang Indoor',
      indoorPoints: [
        'Ruang berpendingin udara menghadap bar manual brew',
        'Meja kayu solid kapasitas 2 hingga 6 orang',
        'Pencahayaan alami dari jendela besar timur',
      ],
      outdoorHeading: 'Teras Outdoor',
      outdoorPoints: [
        'Sirkulasi udara terbuka di bawah naungan tanaman tropis',
        'Meja beton halus kapasitas 2 hingga 4 orang',
        'Suasana teduh untuk sore hari dan akhir pekan',
      ],
      mapTitle: 'Koordinat & Akses Ruang Seduh',
      mapCoords: '6°52\'41.2"S 107°36\'14.8"E • Ciumbuleuit, Bandung',
      mapDirectionsHint:
        'Akses masuk berada 150 meter di sebelah utara simpang Ciumbuleuit dengan area parkir roda dua dan roda empat di halaman samping.',
      ctaReserve: 'Pesan Meja Sekarang',
      ctaOrder: 'Buka Menu & Pesan',
    },
    footer: {
      tagline:
        'Specialty coffee shop, micro-roastery, dan artisan bakery dengan akar biji single-origin Nusantara.',
      exploreHeading: 'Navigasi',
      visitHeading: 'Kunjungan',
      hoursLabel: 'Buka setiap hari',
      copyright: 'KALA ROASTERY. Seluruh hak cipta dilindungi.',
      backToTop: 'Kembali ke Atas',
    },
  },
  en: {
    nav: {
      home: 'Home',
      menu: 'Menu',
      scanQr: 'Scan QR',
      orders: 'Orders',
      reservation: 'Reservation',
      story: 'Story',
      locations: 'Locations',
      cart: 'Cart',
      moreMenu: 'Menu',
      adminPortal: 'Admin Panel',
      themeLabel: 'Theme',
      themeArtisan: 'Artisan Editorial',
      themeLab: 'Modern Lab',
      lightMode: 'Light Mode',
      darkMode: 'Dark Mode',
      skipToContent: 'Skip to main content',
    },
    status: {
      openNow: 'Open Now',
      closedOpensAt: 'Closed, Opens',
      roasteryTag: 'Bandung Micro-Roastery',
    },
    home: {
      heroCtaPrimary: 'View Menu & Order',
      heroCtaSecondary: 'Scan Table QR',
      heroBatchLabel: 'WEEKLY ROAST BATCH • CIUMBULEUIT',
      chapter2Eyebrow: 'Roastery & Time',
      chapter2Title: 'Every Cup Begins with Patient Resting.',
      chapter2Body1:
        'Inside the KALA roastery, green beans are never rushed through heat. We roast in small batches so warmth penetrates evenly to the bean core before first crack. Once dropped into the cooling tray, each batch rests for several days so excess gas settles and natural sweetness opens up.',
      chapter2Body2:
        'This approach keeps each harvest honest. There is no single roast curve for every farm: beans from volcanic soil in Bali are handled differently from wet-hulled lots harvested in the Gayo highlands.',
      chapter2Bridge: 'Four Indonesian highlands on the brew bar this week',
      chapter3Title: 'Four Highlands on Our Shelf',
      chapter3Subtitle:
        'Scroll or select each harvest region to inspect roast parameters, farm elevation, and live extraction specs.',
      chapter3Cta: 'Read Full Roastery Notes',
      chapter3MenuCta: 'Order Paired Drink',
      specAltitude: 'Altitude',
      specProcess: 'Process',
      specRoast: 'Roast Level',
      specAcidity: 'Acidity',
      specBody: 'Body',
      specSweetness: 'Sweetness',
      specNotes: 'Tasting Notes',
      chapter4Title: 'Brewing at the Bar Today',
      chapter4Subtitle:
        'Freshly roasted this week and baked in small batches at dawn, ready for Dine-In or Takeaway.',
      chapter4AllMenu: 'Open Full Menu',
      featuredLabel: 'Barista Highlight',
      chapter5Title: 'Choose a Quiet Indoor Corner or the Shaded Outdoor Terrace.',
      chapter5Body:
        'Tables are spaced generously so conversations stay uncrowded. Our air-conditioned Indoor room faces the manual brew bar directly, while the Outdoor courtyard sits beneath tropical foliage with open airflow. Reserve ahead or scan the QR card on your table upon arrival.',
      chapter5IndoorCaption: 'Indoor Room • facing the manual brew bar',
      chapter5OutdoorCaption: 'Outdoor Terrace • shaded tropical courtyard',
      chapter5CtaReserve: 'Reserve a Table',
      chapter5CtaLocations: 'View Locations',
      hoverReadChapter: 'Read Notes',
      hoverViewProfile: 'View Tasting Profile',
      roastCurveLabel: 'Four-Stage Roast Curve',
      roastStages: [
        {
          step: '01',
          name: 'Drying',
          temp: '150 C',
          window: '00:00 - 04:00',
          summary:
            'Initial moisture escapes gently so green bean centers warm evenly without scorching the outer chaff.',
        },
        {
          step: '02',
          name: 'Maillard',
          temp: '174 C',
          window: '04:00 - 07:30',
          summary:
            'Amino acids and natural sugars brown together, building toasted grain, roasted nut, and warm caramel aromatics.',
        },
        {
          step: '03',
          name: 'First Crack',
          temp: '196 C',
          window: '07:30 - 10:15',
          summary:
            'First crack opens internal bean structure, lifting fruit clarity and regional terroir without burnt bitterness.',
        },
        {
          step: '04',
          name: 'Resting',
          temp: 'Day 1 - 7',
          window: 'CO2 Degassing',
          summary:
            'Freshly roasted lots rest in one-way valve bins so volatile CO2 settles before ever touching the grinder.',
        },
      ],
      ritualEyebrow: 'Cupping Table & Extraction',
      ritualTitle: 'From Cupping Bowls to Three Daily Brew Rituals.',
      ritualSubtitle:
        'Before entering any hopper or filter rack, every batch is cupped blind and calibrated across three clear extraction methods.',
      ritualAction: 'Order This Brew',
      ritualItems: [
        {
          code: '01 • FILTER',
          title: 'V60 Hand Pour',
          params: '92 C • Ratio 1:15 • 02:45',
          note: 'Steady spiral pours highlight citrus blossom, black tea clarity, and clean cane sweetness in Single Origin lots.',
          to: '/menu?item=manual-brew-v60-java-gunung-halu',
        },
        {
          code: '02 • PRESSURE',
          title: 'House Espresso',
          params: '9 Bar • Ratio 1:2 • 28s',
          note: 'Syrupy calibrated espresso pulls forming the backbone of our Cafe Latte, Cappuccino, and Kala Aren Oat Latte.',
          to: '/menu?item=kala-aren-oat-latte',
        },
        {
          code: '03 • STEEP',
          title: 'Cold Steep',
          params: '4 C • Ratio 1:10 • 16h',
          note: 'Slow chilled immersion emphasizing cocoa body, muted acidity, and a smooth lingering finish.',
          to: '/menu?item=kala-cold-brew',
        },
      ],
    },
    menu: {
      title: 'Menu & Ordering',
      subtitle:
        'Select drinks or morning bakes, customize milk and sugar levels, and place your Dine-In or Takeaway order.',
      searchPlaceholder: 'Search drinks, pastries, or tasting notes...',
      sortLabel: 'Sort',
      sortFeatured: 'Barista Picks',
      sortPriceAsc: 'Lowest Price',
      sortPriceDesc: 'Highest Price',
      sortNameAsc: 'Name A-Z',
      categoryAll: 'All',
      categoryEspresso: 'Espresso Based',
      categorySignature: 'Signature',
      categoryManualBrew: 'Manual Brew',
      categoryNonCoffee: 'Non-Coffee',
      categoryBakery: 'Artisan Bakery',
      tableBannerPrefix: 'Dine-In locked to table',
      tableBannerChange: 'Switch Table',
      tableInvalidNotice:
        'The table code in the link was not found or is inactive. Please select your table manually in the cart.',
      stockLeft: 'Left',
      soldOut: 'Sold Out',
      addToCart: 'Add to Cart',
      customizeAndOrder: 'Details & Order',
      emptyTitle: 'No menu items match your current filter.',
      emptyAction: 'Reset Filters',
      tastingTitle: 'Coffee Tasting Profile',
      quantityLabel: 'Quantity',
      notesLabel: 'Barista Note (Optional)',
      notesPlaceholder: 'Example: light ice, sugar on side',
      closeModal: 'Close',
      addedToastTitle: 'Added to cart',
      viewCartAction: 'Cart',
    },
    cart: {
      title: 'Your Order Cart',
      emptyTitle: 'Your cart is currently empty.',
      emptyBody: 'Pick coffee, matcha, or morning pastry from the Menu page to begin ordering.',
      browseMenu: 'Browse Menu',
      orderModeLabel: 'Service Mode',
      dineIn: 'Dine-In',
      takeaway: 'Takeaway',
      selectTableLabel: 'Table Number',
      selectTablePlaceholder: 'Select table...',
      pickupTimeLabel: 'Pickup Time',
      pickupAsap: 'As soon as possible (10 - 15 min)',
      customerNameLabel: 'Guest Name',
      customerNamePlaceholder: 'Your name',
      voucherLabel: 'Promo Code',
      voucherPlaceholder: 'Example: NGOPIPAGI',
      voucherApply: 'Apply',
      voucherApplied: 'Voucher applied',
      voucherInvalidNotFound: 'Promo code not found.',
      voucherInvalidInactive: 'This promo code is currently inactive.',
      voucherInvalidMin: 'Minimum order for this code is',
      subtotal: 'Subtotal',
      discount: 'Voucher Discount',
      tax: 'Tax (PB1)',
      total: 'Total Payment',
      confirmOrder: 'Confirm Order',
      removeItem: 'Remove item',
      stockExceeded: 'Quantity in cart has reached remaining stock.',
    },
    scan: {
      title: 'Scan Table QR',
      subtitle:
        'Point your camera at the QR card on your table to lock Dine-In ordering, or choose your table manually.',
      cameraTitle: 'QR Camera Scanner',
      cameraHint:
        'Allow camera permission when prompted by your browser. KALA table URLs or table codes are detected automatically.',
      cameraStart: 'Start Camera',
      cameraStop: 'Stop Camera',
      cameraPermissionError:
        'Camera access is unavailable or was denied. Use the manual table selector instead.',
      manualTitle: 'Manual Table Selection',
      manualBody:
        'Ideal when ordering from a laptop without a camera or testing the Dine-In flow.',
      manualSelectLabel: 'Active Tables',
      manualContinue: 'Continue to Table Menu',
      invalidQrError: 'QR scanned, but the code does not match any active table.',
    },
    order: {
      title: 'Order Tracking & Digital Receipt',
      hubTitle: 'Order Status & History',
      hubSubtitle:
        'Follow live brew progress from the bar or look up a digital receipt using your order code.',
      lookupLabel: 'Track Order Code',
      lookupPlaceholder: 'Example: KALA-2612-001',
      lookupSubmit: 'Track',
      lookupNotFound: 'Order code was not found on this device.',
      activeSectionTitle: 'Active Orders',
      historySectionTitle: 'Completed & Cancelled History',
      emptyHubTitle: 'No saved orders yet.',
      emptyHubBody:
        'Pick your coffee or pastry from the Menu page and live preparation status will appear here.',
      viewDetail: 'View Details & Receipt',
      allOrdersBack: 'All Orders',
      orderMoreCta: 'Order More',
      activeBannerLabel: 'Active Orders',
      notFoundTitle: 'Order code not found.',
      notFoundBody:
        'Double-check your order code or place a new demo order from the Menu page.',
      backToMenu: 'Back to Menu',
      recentOrdersTitle: 'Recent Orders in This Browser',
      statusPending: 'Awaiting Confirmation',
      statusPreparing: 'Brewing at the Bar',
      statusReady: 'Ready for Pickup / Table Delivery',
      statusCompleted: 'Completed',
      statusCancelled: 'Cancelled',
      cancelledNotice:
        'This order was cancelled by bar operations and all item stock has been automatically restored.',
      receiptTitle: 'Digital Receipt Preview',
      downloadPng: 'Download Receipt (PNG)',
      printReceipt: 'Print Receipt',
      downloadingPng: 'Preparing PNG...',
      orderCode: 'Order Code',
      createdAt: 'Placed At',
      customer: 'Guest',
      serviceMode: 'Mode',
      tableNumber: 'Table',
      pickupEstimate: 'Pickup',
      receiptFooterNote: 'Thank you for pausing a moment with KALA ROASTERY.',
    },
    reservation: {
      title: 'Table Reservation',
      subtitle:
        'Reserve an air-conditioned Indoor table or a shaded Outdoor terrace seat in advance.',
      dateLabel: 'Visit Date',
      timeSlotLabel: 'Time Slot',
      guestCountLabel: 'Guest Count',
      areaLabel: 'Seating Area',
      areaIndoorTitle: 'Indoor',
      areaIndoorDesc: 'Air-conditioned room facing our manual brew bar and north windows.',
      areaOutdoorTitle: 'Outdoor',
      areaOutdoorDesc: 'Open-air terrace shaded by tropical greenery and concrete tables.',
      guestNameLabel: 'Guest Name',
      guestNamePlaceholder: 'Your full name',
      guestContactLabel: 'Phone Number or Email',
      guestContactPlaceholder: '0812xxxxxxxx or email@example.com',
      notesLabel: 'Additional Notes (Optional)',
      notesPlaceholder: 'Example: corner table or child seat',
      submitButton: 'Submit Reservation',
      confirmedTitle: 'Reservation Request Recorded',
      confirmedBody: 'Keep the booking code below ready when checking in at the bar.',
      bookingCodeLabel: 'Booking Code',
      makeAnother: 'Make Another Reservation',
      myReservationsTitle: 'Reservations on This Device',
    },
    story: {
      title: 'Roastery Notes & Sourcing',
      subtitle:
        'How we read time across highland harvests, cast-iron drum roasting, and morning bar calibration.',
      part1Title: 'Three Intervals Behind the Name KALA',
      part1Body1:
        'We named the roastery KALA because coffee depends on reading time without shortcuts. On highland farms, cherries are picked only at deep crimson maturity rather than stripped in a single pass.',
      part1Body2:
        'After hulling and drying, green lots arrive at our Bandung roastery. Each batch follows a 10 to 12 minute roast curve through first crack, then rests five to seven days in sealed valves before reaching the grinder hopper.',
      part2Title: 'Indonesian Highland Partnerships',
      part2Body1:
        'We rotate seasonally with processors across Central Aceh, West Java, Kintamani in Bali, and Bajawa in Flores. Before hitting the brew bar, every roast batch goes through blind cupping to check clarity and natural sweetness.',
      part2Body2:
        'Across our home showcase and every coffee Tasting Profile sheet, you will always find real elevation figures, processing methods, and honest tasting notes.',
      part3Title: 'Morning Calibration at Bar & Bakery',
      part3Body1:
        'Every morning at 06:30, our baristas recalibrate House Blend espresso around a 28-second pull and dial V60 brew water to 92 C for that day humidity. Simultaneously, the bakery pulls laminated Butter Croissant trays and Basque Burnt Cheesecake from the oven.',
      part3Body2:
        'When a morning bake sells out or a Single Origin micro-lot finishes, the digital menu updates automatically so guests never order an unavailable item.',
      part4Title: 'Everyday Habits We Keep',
      part4Body1:
        'Dine-In drinks are always served in locally thrown stoneware ceramics and thick glassware, alongside Fresh Milk, Oat Milk, and Almond Milk options.',
      part4Body2:
        'Roast dates are stamped openly on every batch hopper so freshness can be checked right at the bar.',
      ctaMenu: 'Explore Today Menu',
      ctaReservation: 'Reserve a Table',
      manifesto:
        'Time in coffee is not a variable to compress. We log picking dates, first crack temperatures, and resting days openly so every cup answers for itself.',
      standards: [
        { label: 'Roast Batch', value: '3 - 5 kg / cycle' },
        { label: 'Resting Window', value: '5 - 7 Days' },
        { label: 'Morning Dial-In', value: '06:30 WIB' },
      ],
      chapterLabels: [
        '01 • Harvest & Red Cherry',
        '02 • Cast-Iron Drum',
        '03 • Cupping Table',
        '04 • Morning Bar & Bakery',
      ],
    },
    locations: {
      title: 'Location & Opening Hours',
      subtitle: 'Visit our brew bar and micro-roastery in North Bandung.',
      addressHeading: 'Roastery Address',
      hoursHeading: 'Opening Hours',
      contactHeading: 'Bar Contact',
      spacesHeading: 'Two Seating Areas',
      indoorHeading: 'Indoor Room',
      indoorPoints: [
        'Air-conditioned space facing the manual brew bar',
        'Solid wood tables seating 2 to 6 guests',
        'Natural morning daylight through tall east windows',
      ],
      outdoorHeading: 'Outdoor Terrace',
      outdoorPoints: [
        'Open-air courtyard shaded by tropical trees',
        'Smooth concrete tables seating 2 to 4 guests',
        'Quiet breeze ideal for late afternoons and weekends',
      ],
      mapTitle: 'Coordinates & Access',
      mapCoords: '6°52\'41.2"S 107°36\'14.8"E • Ciumbuleuit, Bandung',
      mapDirectionsHint:
        'Located 150 meters north of the Ciumbuleuit junction with dedicated side-courtyard parking for motorbikes and cars.',
      ctaReserve: 'Reserve a Table',
      ctaOrder: 'Open Menu & Order',
    },
    footer: {
      tagline:
        'Specialty coffee shop, micro-roastery, and artisan bakery rooted in Indonesian single-origin beans.',
      exploreHeading: 'Explore',
      visitHeading: 'Visit',
      hoursLabel: 'Open daily',
      copyright: 'KALA ROASTERY. All rights reserved.',
      backToTop: 'Back to Top',
    },
  },
};
