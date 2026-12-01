import {
  AuditCheckpoint,
  BuilderCatalogItem,
  CameraPreset,
} from '../types/factory';

export const CAMERA_PRESETS: CameraPreset[] = [
  {
    id: 'overview',
    label: 'Seluruh Pabrik',
    shortLabel: 'Overview',
    target: [0, 0, 0],
    zoom: 1.0,
    description: 'Tata letak linier PT. ABC dari Gudang Bahan Baku hingga Loading Dock.',
  },
  {
    id: 'raw_warehouse',
    label: 'Gudang Bahan Baku',
    shortLabel: 'G. Bahan Baku',
    target: [-20, 0, -1],
    zoom: 2.05,
    description: 'Penyimpanan Kayu (Jati, Mahoni, Plywood), Fabrics, Busa, & Receiving Dock.',
  },
  {
    id: 'dept_cutting',
    label: 'Dept. 1 Pemotongan',
    shortLabel: 'Dept. Cutting',
    target: [-10, 0, -1],
    zoom: 2.25,
    description: 'Pemotongan balok kayu, pola fabrics & busa, kontrol sisa bahan (scrap).',
  },
  {
    id: 'dept_assembly',
    label: 'Dept. 2 Perakitan',
    shortLabel: 'Dept. Assembly',
    target: [-2, 0, -1],
    zoom: 2.25,
    description: 'Perakitan rangka sofa utuh, pemasangan pegas, pengamplasan & vernis.',
  },
  {
    id: 'wip_warehouse',
    label: 'Gudang WIP',
    shortLabel: 'G. WIP',
    target: [5.5, 0, -1],
    zoom: 2.3,
    description: 'Area transit rangka sofa setengah jadi berlabel nomor batch produksi.',
  },
  {
    id: 'dept_upholstery',
    label: 'Dept. 3 Pelapisan',
    shortLabel: 'Dept. Upholstery',
    target: [13, 0, -1],
    zoom: 2.25,
    description: 'Pemasangan busa & fabrics, penjahitan, inspeksi QC & pengemasan.',
  },
  {
    id: 'fg_warehouse',
    label: 'Gudang Barang Jadi',
    shortLabel: 'G. Barang Jadi',
    target: [22, 0, -1],
    zoom: 2.05,
    description: 'Unit sofa kemasan siap kirim (3-Seater, L-Shape, Armchair) & Shipping Dock.',
  },
];

export const AUDIT_CHECKPOINTS: AuditCheckpoint[] = [
  {
    id: 'cp-raw-timber',
    code: 'SO-01',
    zoneId: 'raw_warehouse',
    zoneName: 'Gudang Bahan Baku',
    procedure: 'stock_opname',
    procedureLabel: 'Observasi Stock Opname',
    title: 'Stock Opname Kayu Solid & Plywood',
    subtitle: 'Rak Kayu Sisi Kiri · Bin Card #BC-RM-101',
    worldPos: [-20.5, 2.5, -5.2],
    physicalCountLabel: 'Hasil Hitung Fisik 3D',
    physicalCountValue: '142 Batang (6 rusak/retak)',
    bookCountLabel: 'Saldo Kartu Stok Perpetual',
    bookCountValue: '148 Batang (Kondisi Baik)',
    scenarioBrief:
      'Saat melakukan observasi fisik di sisi kiri Gudang Bahan Baku pada 31 Desember 2026, ditemukan 142 batang kayu jati & mahoni. Sebanyak 6 batang di rak paling bawah mengalami retak lembap (usang) dan 6 batang lainnya ternyata telah diambil ke Dept. Pemotongan tanpa dicatat keluar.',
    document: {
      docNumber: 'BC-RM-101 / MRF-2026-889',
      docTitle: 'Kartu Stok (Bin Card) — Kayu Jati & Mahoni Grade A',
      date: '31 Desember 2026',
      department: 'Gudang Bahan Baku',
      authorizedBy: 'Budi Santoso (Kepala Gudang)',
      statusNote: 'Selisih 6 batang belum diposting dari MRF tertanggal 30 Des',
      rows: [
        { label: 'Saldo Awal Desember', value: '180 Batang' },
        { label: 'Penerimaan (RR-2026-412)', value: '+40 Batang' },
        { label: 'Pemakaian Tercatat (MRF)', value: '-72 Batang' },
        { label: 'Saldo Buku (Perpetual)', value: '148 Batang', highlight: 'warning' },
        { label: 'Hasil Opname Fisik (Baik + Rusak)', value: '136 Baik + 6 Rusak', highlight: 'warning' },
        { label: 'Harga Perolehan / Batang', value: 'Rp 450.000' },
      ],
    },
    question:
      'Tindakan audit dan usulan jurnal penyesuaian manakah yang paling tepat atas temuan Stock Opname kayu ini?',
    options: [
      {
        id: 'a',
        label: 'Catat pemakaian 6 batang ke WIP & turunkan nilai 6 batang rusak (NRV)',
        detail:
          'Telusuri MRF belum terposting (6 batang ke BDP/WIP) dan lakukan write-down nilai persediaan atas 6 batang kayu rusak ke Nilai Realisasi Neto.',
        isCorrect: true,
        explanation:
          'Tepat! Selisih kuantitas 6 batang yang sudah masuk produksi harus dikoreksi ke Persediaan BDP (WIP) berdasarkan MRF, sedangkan 6 batang retak harus dinilai sebesar NRV (Lower of Cost or NRV) sesuai PSAK 14.',
      },
      {
        id: 'b',
        label: 'Abaikan selisih karena masih di bawah batas 10% total kayu',
        detail:
          'Membiarkan saldo buku tetap 148 batang kondisi baik agar laporan laba rugi akhir tahun tidak berubah.',
        isCorrect: false,
        explanation:
          'Tidak tepat. Pengendalian atas MRF yang tidak dicatat merupakan kelemahan sistem perpetual, dan barang rusak tidak boleh disajikan pada nilai perolehan penuh.',
      },
      {
        id: 'c',
        label: 'Hapus seluruh 12 batang sebagai beban kerugian pencurian',
        detail:
          'Mencatat seluruh selisih sebagai kerugian kehilangan persediaan tanpa memeriksa dokumen perpindahan.',
        isCorrect: false,
        explanation:
          'Kurang tepat. Auditor wajib membedakan antara barang yang benar-benar rusak dengan barang yang sudah ditransfer ke produksi melalui bukti MRF.',
      },
    ],
    points: 120,
  },
  {
    id: 'cp-raw-fabric',
    code: 'SO-02',
    zoneId: 'raw_warehouse',
    zoneName: 'Gudang Bahan Baku',
    procedure: 'stock_opname',
    procedureLabel: 'Observasi Stock Opname',
    title: 'Stock Opname Gulungan Fabrics & Busa',
    subtitle: 'Rak Fabrics Sisi Kanan · Bin Card #BC-RM-204',
    worldPos: [-18.5, 2.5, 2.2],
    physicalCountLabel: 'Hasil Hitung Fisik 3D',
    physicalCountValue: '64 Roll (Termasuk 4 Roll Titipan)',
    bookCountLabel: 'Saldo Kartu Stok Perpetual',
    bookCountValue: '60 Roll Milik PT. ABC',
    scenarioBrief:
      'Di sisi kanan Gudang Bahan Baku tersimpan 64 roll kain Velvet, Suede, dan Canvas. Label fisik pada 4 roll kain Velvet di rak ujung menunjukkan tulisan "Milik CV. Tekstil Nusantara — Konsinyasi".',
    document: {
      docNumber: 'BC-RM-204',
      docTitle: 'Kartu Stok — Fabrics Pelapis Sofa (Velvet & Canvas)',
      date: '31 Desember 2026',
      department: 'Gudang Bahan Baku',
      authorizedBy: 'Budi Santoso (Kepala Gudang)',
      statusNote: '4 roll kain konsinyasi diletakkan tercampur tanpa sekat khusus',
      rows: [
        { label: 'Velvet Navy & Emerald (Milik Sendiri)', value: '28 Roll' },
        { label: 'Canvas Cream & Suede Terracotta', value: '32 Roll' },
        { label: 'Velvet Khusus (Konsinyasi Masuk)', value: '4 Roll', highlight: 'warning' },
        { label: 'Total Fisik di Rak', value: '64 Roll' },
        { label: 'Total Saldo Buku PT. ABC', value: '60 Roll', highlight: 'verified' },
      ],
    },
    question:
      'Bagaimana seharusnya 4 roll kain konsinyasi diperlakukan dalam saldo persediaan akhir PT. ABC?',
    options: [
      {
        id: 'a',
        label: 'Tambahkan 4 roll ke saldo buku agar sesuai hitung fisik 64 roll',
        detail:
          'Menyesuaikan saldo persediaan PT. ABC menjadi 64 roll karena barang secara fisik ada di gudang.',
        isCorrect: false,
        explanation:
          'Salah. Hak kepemilikan (rights & obligations) atas barang konsinyasi masuk tetap berada pada consignor (CV. Tekstil Nusantara), bukan PT. ABC.',
      },
      {
        id: 'b',
        label: 'Keluarkan 4 roll dari perhitungan persediaan & rekomendasikan pemisahan fisik',
        detail:
          'Saldo persediaan tetap 60 roll (asersi Hak & Kewajiban terpenuhi) serta berikan catatan manajemen agar barang titipan diberi area terpisah.',
        isCorrect: true,
        explanation:
          'Benar! Barang konsinyasi dari pemasok tidak boleh dimasukkan ke neraca PT. ABC. Auditor memverifikasi asersi Rights & Obligations dan menyarankan pemisahan lokasi fisik.',
      },
      {
        id: 'c',
        label: 'Catat sebagai utang usaha baru senilai 4 roll pada 31 Desember',
        detail:
          'Mengakui pembelian otomatis pada akhir tahun meskipun kain belum dipakai.',
        isCorrect: false,
        explanation:
          'Salah. Dalam skema konsinyasi, kewajiban baru timbul apabila kain telah digunakan atau dibeli sesuai perjanjian.',
      },
    ],
    points: 110,
  },
  {
    id: 'cp-cutoff-receiving',
    code: 'CO-01',
    zoneId: 'raw_warehouse',
    zoneName: 'Receiving Dock (31 Des)',
    procedure: 'cut_off',
    procedureLabel: 'Uji Cut-Off (Pisah Batas)',
    title: 'Uji Pisah Batas Pembelian — Receiving Dock',
    subtitle: 'Truk Pemasok Kayu · 31 Desember 2026 Pukul 16:40 WIB',
    worldPos: [-28.0, 2.9, -2.0],
    physicalCountLabel: 'Status Pengiriman Truk',
    physicalCountValue: 'Tiba 31 Des · Belum Masuk Buku',
    bookCountLabel: 'Syarat Pengiriman (PO)',
    bookCountValue: 'FOB Shipping Point (Kirim 29 Des)',
    scenarioBrief:
      'Truk dari PT. Rimba Jaya baru tiba di Receiving Dock pada 31 Desember 2026 sore membawa 30 kubik papan plywood senilai Rp 66.000.000. Laporan Penerimaan Barang (RR-2026-499) sudah diterbitkan hari ini, namun bagian akuntansi baru berencana mencatat pembelian pada 2 Januari 2027.',
    document: {
      docNumber: 'RR-2026-499 / PO-2026-318',
      docTitle: 'Receiving Report — Papan Plywood & MDF 18mm',
      date: '31 Desember 2026',
      department: 'Receiving Dock — Gudang Bahan Baku',
      authorizedBy: 'Rendra Wijaya (Petugas Receiving)',
      statusNote: 'Belum dicatat di Jurnal Pembelian 2026',
      rows: [
        { label: 'Pemasok', value: 'PT. Rimba Jaya Timber' },
        { label: 'Tanggal Pengiriman Pemasok', value: '29 Desember 2026' },
        { label: 'Tanggal Diterima di Pabrik', value: '31 Desember 2026', highlight: 'verified' },
        { label: 'Syarat Pengiriman', value: 'FOB Shipping Point', highlight: 'warning' },
        { label: 'Nilai Faktur Pembelian', value: 'Rp 66.000.000' },
        { label: 'Status Pencatatan Buku 2026', value: 'Belum Dicatat', highlight: 'warning' },
      ],
    },
    question:
      'Apa kesimpulan Uji Cut-Off atas penerimaan bahan baku RR-2026-499 per 31 Desember 2026?',
    options: [
      {
        id: 'a',
        label: 'Harus diakui di tahun 2026: Debit Persediaan Bahan Baku, Kredit Utang Usaha',
        detail:
          'Hak kepemilikan sudah berpindah sejak 29 Des (FOB Shipping Point) dan barang diterima fisik 31 Des; menunda ke 2027 menyebabkan understated persediaan & utang.',
        isCorrect: true,
        explanation:
          'Sangat tepat! Baik berdasarkan syarat FOB Shipping Point (29 Des) maupun penerimaan fisik (31 Des), pembelian Rp 66.000.000 wajib diakui pada periode 2026 agar asersi Kelengkapan (Completeness) & Pisah Batas (Cut-Off) akurat.',
      },
      {
        id: 'b',
        label: 'Setuju dicatat pada 2 Januari 2027 karena faktur asli belum diterima',
        detail:
          'Menunggu faktur fisik dari pemasok sebelum mengakui persediaan dan utang usaha.',
        isCorrect: false,
        explanation:
          'Salah. Ketiadaan faktur fisik pada 31 Des bukan alasan menunda pengakuan; gunakan Receiving Report & PO sebagai dasar akrual pembelian.',
      },
      {
        id: 'c',
        label: 'Keluarkan barang dari gudang hingga tanggal 2 Januari 2027',
        detail:
          'Meminta truk menunggu di luar gerbang agar fisik cocok dengan catatan buku.',
        isCorrect: false,
        explanation:
          'Tidak tepat. Dengan syarat FOB Shipping Point, barang dalam perjalanan sejak 29 Desember secara hukum sudah menjadi milik PT. ABC.',
      },
    ],
    points: 130,
  },
  {
    id: 'cp-trail-cutting',
    code: 'AT-01',
    zoneId: 'dept_cutting',
    zoneName: 'Dept. 1 Pemotongan & Pembentukan',
    procedure: 'audit_trail',
    procedureLabel: 'Penelusuran Dokumen (Audit Trail)',
    title: 'Audit Trail Material Requisition & Scrap',
    subtitle: 'Meja Administrasi Dept. Cutting · MRF-2026-892',
    worldPos: [-7.5, 2.2, -7.2],
    scenarioBrief:
      'Di meja administrasi Dept. Pemotongan & Pembentukan, auditor menelusuri Bukti Permintaan Bahan Baku (MRF-2026-892) untuk Batch Sofa 3-Seater. Ditemukan tingkat sisa potongan (scrap) kayu dan kain mencapai 18%, jauh di atas standar normal pabrik (5%), dan kolom otorisasi Manajer Produksi masih kosong.',
    document: {
      docNumber: 'MRF-2026-892',
      docTitle: 'Bukti Permintaan Bahan Baku (Material Requisition Form)',
      date: '28 Desember 2026',
      department: 'Dept. 1 — Pemotongan & Pembentukan',
      authorizedBy: '(KOSONG — Belum Ditandatangani Manajer)',
      statusNote: 'Scrap kayu & kain tercatat 18% (Standar normal: 5%)',
      rows: [
        { label: 'Nomor Batch Pesanan', value: 'JOB-2026-041 (Sofa 3-Seater)' },
        { label: 'Bahan Diminta', value: '24 Batang Jati + 12 Roll Velvet' },
        { label: 'Tingkat Scrap Aktual', value: '18,0% (Rp 9.400.000)', highlight: 'warning' },
        { label: 'Standar Scrap Normal', value: '5,0% (Rp 2.600.000)' },
        { label: 'Otorisasi Manajer Produksi', value: 'Tidak Ada Tanda Tangan', highlight: 'warning' },
      ],
    },
    question:
      'Bagaimana auditor menilai temuan otorisasi kosong dan tingginya scrap (18%) pada MRF-2026-892?',
    options: [
      {
        id: 'a',
        label: 'Catat kelemahan pengendalian otorisasi & pisahkan abnormal spoilage ke Beban Kerugian',
        detail:
          'Permintaan tanpa tanda tangan melanggar SOP pengendalian internal; kelebihan scrap di atas 5% (abnormal waste) dibebankan ke Laba Rugi, bukan dikapitalisasi ke harga pokok persediaan.',
        isCorrect: true,
        explanation:
          'Tepat! Sesuai PSAK 14, pemborosan bahan abnormal (abnormal spoilage) tidak boleh dimasukkan ke biaya persediaan melainkan diakui sebagai beban periode berjalan, serta otorisasi MRF harus diperbaiki.',
      },
      {
        id: 'b',
        label: 'Kapitalisasi seluruh 18% scrap ke harga pokok Sofa 3-Seater',
        detail:
          'Memasukkan seluruh biaya sisa potongan ke nilai persediaan barang jadi agar laba kotor tetap tinggi.',
        isCorrect: false,
        explanation:
          'Salah. Mengkapitalisasi pemborosan abnormal akan membuat nilai persediaan overstated (terlalu tinggi).',
      },
      {
        id: 'c',
        label: 'Minta operator mesin langsung menandatangani kolom Manajer Produksi',
        detail:
          'Melengkapi tanda tangan secara retroaktif oleh operator agar dokumen tampak lengkap.',
        isCorrect: false,
        explanation:
          'Salah. Ini melanggar pemisahan fungsi (segregation of duties) dan integritas bukti audit.',
      },
    ],
    points: 115,
  },
  {
    id: 'cp-trail-assembly',
    code: 'AT-02',
    zoneId: 'dept_assembly',
    zoneName: 'Dept. 2 Perakitan Rangka & Finishing',
    procedure: 'audit_trail',
    procedureLabel: 'Penelusuran Dokumen (Audit Trail)',
    title: 'Vouching Kartu Jam Kerja & Alokasi BOP',
    subtitle: 'Meja Administrasi Dept. Assembly · TC-2026-1204',
    worldPos: [0.5, 2.2, -7.2],
    scenarioBrief:
      'Auditor memeriksa Kartu Jam Kerja (Time Ticket) Dept. Perakitan & Finishing serta membandingkannya dengan kartu absensi pabrik (Clock Card) untuk JOB-2026-042 (L-Shape Sofa). Alokasi Overhead Pabrik (BOP) dibebankan sebesar 150% dari Biaya Tenaga Kerja Langsung.',
    document: {
      docNumber: 'TC-2026-1204 / JCS-042',
      docTitle: 'Time Ticket & Alokasi Overhead Pabrik (Job Cost Sheet)',
      date: '29 Desember 2026',
      department: 'Dept. 2 — Perakitan Rangka & Finishing',
      authorizedBy: 'Hendra Gunawan (Supervisor Assembly)',
      statusNote: 'Jam kerja lembur 20 jam tidak terverifikasi di mesin absensi',
      rows: [
        { label: 'Jam Kerja di Time Ticket (JOB-042)', value: '140 Jam Langsung', highlight: 'warning' },
        { label: 'Jam Hadir di Mesin Absensi (Clock Card)', value: '120 Jam Langsung', highlight: 'verified' },
        { label: 'Tarif Upah Langsung', value: 'Rp 50.000 / Jam' },
        { label: 'Tarif Alokasi BOP (Overhead)', value: '150% × BTKL' },
        { label: 'Potensi Kelebihan Beban ke WIP', value: 'Rp 2.500.000 (BTKL+BOP)', highlight: 'warning' },
      ],
    },
    question:
      'Dampak audit apa yang timbul dari selisih 20 jam antara Time Ticket dan Clock Card tersebut?',
    options: [
      {
        id: 'a',
        label: 'Overstatement BTKL & BOP pada Job Cost Sheet sebesar Rp 2.500.000',
        detail:
          '20 jam fiktif/tidak terverifikasi × Rp 50.000 = Rp 1.000.000 BTKL plus 150% BOP (Rp 1.500.000) membuat nilai WIP terlalu tinggi Rp 2.500.000.',
        isCorrect: true,
        explanation:
          'Cermat! Rekonsiliasi Time Ticket dengan Clock Card adalah prosedur kunci audit biaya produksi. Selisih 20 jam otomatis menggandakan dampak ke alokasi BOP (150%), sehingga total overstatement sebesar Rp 2.500.000.',
      },
      {
        id: 'b',
        label: 'Hanya berdampak pada BTKL Rp 1.000.000 tanpa mempengaruhi BOP',
        detail:
          'Overhead pabrik bersifat tetap sehingga tidak berubah meskipun jam kerja langsung dikoreksi.',
        isCorrect: false,
        explanation:
          'Salah. Karena tarif BOP dibebankan menggunakan dasar 150% dari BTKL, koreksi BTKL otomatis mengoreksi BOP yang dibebankan ke pesanan.',
      },
      {
        id: 'c',
        label: 'Tidak ada masalah karena Time Ticket sudah disetujui supervisor',
        detail:
          'Tanda tangan supervisor cukup sebagai bukti mutlak tanpa rekonsiliasi absensi.',
        isCorrect: false,
        explanation:
          'Salah. Auditor harus menguji bukti pendukung independen (rekonsiliasi clock card) untuk mendeteksi kesalahan input atau kecurangan payroll.',
      },
    ],
    points: 120,
  },
  {
    id: 'cp-wip-opname',
    code: 'SO-03',
    zoneId: 'wip_warehouse',
    zoneName: 'Gudang Bahan Dalam Proses (WIP)',
    procedure: 'stock_opname',
    procedureLabel: 'Observasi Stock Opname',
    title: 'Observasi Fisik & Unit Ekuivalen Gudang WIP',
    subtitle: 'Palet Rangka Sofa Setengah Jadi · Batch #041–044',
    worldPos: [5.5, 2.4, 0.5],
    physicalCountLabel: 'Fisik Palet Rangka WIP',
    physicalCountValue: '16 Unit Rangka (Tahap 60% Konversi)',
    bookCountLabel: 'Job Cost Sheet & Transfer Ticket',
    bookCountValue: '16 Unit (Dicatat 90% Konversi)',
    scenarioBrief:
      'Di Gudang WIP terdapat 16 unit rangka sofa kayu yang sudah dirakit dan dihaluskan (belum dipasang busa & kain). Kuantitas fisik cocok 16 unit dengan Departmental Transfer Ticket, namun laporan produksi akhir tahun mencatat tingkat penyelesaian biaya konversi 90%, padahal tahap pelapisan (Dept. 3) belum dilakukan.',
    document: {
      docNumber: 'DTT-2026-511 / JCS-WIP',
      docTitle: 'Departmental Transfer Ticket — Rangka Sofa Setengah Jadi',
      date: '31 Desember 2026',
      department: 'Gudang WIP (Transit Dept. 2 → Dept. 3)',
      authorizedBy: 'Siti Aminah (Admin PPIC)',
      statusNote: 'Fisik cocok 16 unit; estimasi % penyelesaian terlalu tinggi',
      rows: [
        { label: 'Batch Produksi', value: 'BATCH-2026-041 s.d. 044' },
        { label: 'Jumlah Fisik Rangka Kayu', value: '16 Unit (Cocok)', highlight: 'verified' },
        { label: 'Tingkat Penyelesaian Bahan Kayu', value: '100% (Selesai)' },
        { label: 'Tingkat Konversi Tercatat', value: '90% (14,4 Unit Ekuivalen)', highlight: 'warning' },
        { label: 'Tingkat Konversi Aktual (Observasi)', value: '60% (9,6 Unit Ekuivalen)', highlight: 'warning' },
      ],
    },
    question:
      'Mengapa verifikasi tingkat penyelesaian (unit ekuivalen) WIP di lokasi fisik sangat krusial bagi auditor?',
    options: [
      {
        id: 'a',
        label: 'Estimasi 90% menggelembungkan nilai Persediaan WIP & mengecilkan HPP',
        detail:
          'Penyesuaian ke 60% menurunkan unit ekuivalen konversi dari 14,4 menjadi 9,6 unit sehingga valuasi WIP akhir periode mencerminkan kondisi fisik sebenarnya.',
        isCorrect: true,
        explanation:
          'Benar! Pada manufaktur mebel, melebih-lebihkan persentase penyelesaian WIP adalah salah satu risiko salah saji valuasi terbesar. Observasi fisik auditor membuktikan tahap Upholstery (40% bobot konversi) belum dimulai.',
      },
      {
        id: 'b',
        label: 'Tidak perlu dikoreksi selama jumlah unit fisik sama-sama 16 rangka',
        detail:
          'Selama kuantitas fisik akurat, persentase penyelesaian bersifat estimasi bebas manajemen.',
        isCorrect: false,
        explanation:
          'Salah. Asersi Valuation & Allocation menuntut estimasi tingkat penyelesaian WIP didukung bukti observasi teknik yang wajar.',
      },
      {
        id: 'c',
        label: 'Pindahkan 16 rangka langsung ke akun Persediaan Barang Jadi',
        detail:
          'Rangka yang sudah jadi dianggap sudah merupakan sofa jadi di akhir tahun.',
        isCorrect: false,
        explanation:
          'Salah. Rangka belum melewati Dept. Pelapisan & QC sehingga tidak memenuhi definisi Barang Jadi.',
      },
    ],
    points: 125,
  },
  {
    id: 'cp-trail-upholstery',
    code: 'AT-03',
    zoneId: 'dept_upholstery',
    zoneName: 'Dept. 3 Pelapisan & Pengepakan',
    procedure: 'audit_trail',
    procedureLabel: 'Penelusuran Dokumen (Audit Trail)',
    title: 'Verifikasi QC & Serah Terima Barang Jadi',
    subtitle: 'Meja Administrasi Dept. Upholstery · FGR-2026-774',
    worldPos: [15.5, 2.2, -7.2],
    scenarioBrief:
      'Auditor menelusuri Laporan Produksi Selesai (Finished Goods Report #FGR-2026-774) dari Dept. Pelapisan & Pengepakan ke catatan Gudang Barang Jadi. Tercatat 12 unit Sofa Armchair ditransfer, namun catatan inspeksi QC menunjukkan 2 unit gagal uji jahitan dan masih ditahan untuk perbaikan (rework).',
    document: {
      docNumber: 'FGR-2026-774 / QC-LOG-128',
      docTitle: 'Finished Goods Report & Lembar Inspeksi QC',
      date: '30 Desember 2026',
      department: 'Dept. 3 — Pelapisan & Pengepakan',
      authorizedBy: 'Dewi Kartika (Kepala QC)',
      statusNote: '2 unit Armchair status REWORK namun ikut tercatat sebagai Barang Jadi',
      rows: [
        { label: 'Produk', value: 'Armchair Velvet Classic' },
        { label: 'Dilaporkan Selesai di FGR', value: '12 Unit', highlight: 'warning' },
        { label: 'Lulus Uji Kualitas (QC Pass)', value: '10 Unit', highlight: 'verified' },
        { label: 'Ditahan untuk Rework Jahitan', value: '2 Unit', highlight: 'warning' },
        { label: 'Biaya Pokok per Unit', value: 'Rp 3.200.000' },
      ],
    },
    question:
      'Klasifikasi yang tepat atas 2 unit Armchair yang gagal QC pada tanggal neraca adalah...',
    options: [
      {
        id: 'a',
        label: 'Reklasifikasi 2 unit (Rp 6.400.000) dari Barang Jadi kembali ke Persediaan WIP',
        detail:
          'Hanya 10 unit lulus QC yang sah diakui sebagai Barang Jadi; 2 unit dalam proses rework tetap disajikan di WIP hingga lulus inspeksi final.',
        isCorrect: true,
        explanation:
          'Tepat sekali! Penelusuran audit trail antara QC Log dan FGR memastikan asersi Klasifikasi (Classification) dan Keberadaan (Existence) pada Gudang Barang Jadi akurat.',
      },
      {
        id: 'b',
        label: 'Tetap akui 12 unit sebagai Barang Jadi karena rangka & kain sudah terpasang',
        detail:
          'Perbaikan jahitan dianggap minor sehingga tidak mengubah status barang jadi.',
        isCorrect: false,
        explanation:
          'Salah. Barang yang belum lulus uji QC belum siap dijual dalam kegiatan bisnis normal.',
      },
      {
        id: 'c',
        label: 'Hapuskan seluruh nilai 2 unit menjadi nol di laporan keuangan',
        detail:
          'Menganggap produk rework tidak memiliki nilai ekonomis sama sekali.',
        isCorrect: false,
        explanation:
          'Salah. Produk rework masih dapat diperbaiki dan dijual, sehingga tetap diakui di Persediaan WIP (dengan biaya rework abnormal dibebankan).',
      },
    ],
    points: 110,
  },
  {
    id: 'cp-fg-opname',
    code: 'SO-04',
    zoneId: 'fg_warehouse',
    zoneName: 'Gudang Barang Jadi',
    procedure: 'stock_opname',
    procedureLabel: 'Observasi Stock Opname',
    title: 'Stock Opname Sofa Jadi Kemasan Siap Kirim',
    subtitle: 'Zona Gudang Barang Jadi · Bin Card #BC-FG-009',
    worldPos: [20.5, 2.5, 1.0],
    physicalCountLabel: 'Hasil Hitung Fisik 3D',
    physicalCountValue: '18 Unit Sofa Terkemas (3 Model)',
    bookCountLabel: 'Saldo Buku Gudang Barang Jadi',
    bookCountValue: '18 Unit (Cocok — Cek Tag Pelanggan)',
    scenarioBrief:
      'Di Gudang Barang Jadi berjejer 18 unit sofa terkemas plastik pelindung dan kardus sudut (8 unit 3-Seater, 6 unit L-Shape, 4 unit Armchair). Namun, 3 unit L-Shape Sofa sudah ditempeli stiker "SOLD — Titip Simpan Sementara milik PT. Graha Interior (Faktur #INV-908 telah lunas 27 Des)".',
    document: {
      docNumber: 'BC-FG-009 / INV-2026-908',
      docTitle: 'Rekap Fisik Gudang Barang Jadi & Status Kepemilikan',
      date: '31 Desember 2026',
      department: 'Gudang Barang Jadi',
      authorizedBy: 'Agus Pratama (Kepala Logistik)',
      statusNote: '3 unit L-Shape Sofa sudah terjual (Bill-and-Hold sah) tapi masih terhitung di stok',
      rows: [
        { label: 'Sofa 3-Seater (Belum Terjual)', value: '8 Unit' },
        { label: 'Armchair (Belum Terjual)', value: '4 Unit' },
        { label: 'L-Shape Sofa (Belum Terjual)', value: '3 Unit' },
        { label: 'L-Shape Sofa (Milik PT. Graha — INV-908)', value: '3 Unit (Rp 27.000.000)', highlight: 'warning' },
        { label: 'Total Fisik di Gudang', value: '18 Unit' },
      ],
    },
    question:
      'Bagaimana auditor menindaklanjuti 3 unit L-Shape Sofa yang sudah terjual (Bill-and-Hold) tetapi masih berada di gudang?',
    options: [
      {
        id: 'a',
        label: 'Keluarkan 3 unit dari Persediaan Akhir PT. ABC (Saldo valid: 15 unit)',
        detail:
          'Karena penjualan INV-908 telah diakui dan hak milik sudah beralih ke pelanggan, memasukkan ke persediaan akan menimbulkan pencatatan ganda (overstated).',
        isCorrect: true,
        explanation:
          'Sangat akurat! Jika penjualan telah sah diakui pada 27 Desember, maka 3 unit sofa tersebut bukan lagi aset PT. ABC. Mempertahankannya di saldo persediaan akan menyebabkan persediaan dan laba overstated Rp 27.000.000.',
      },
      {
        id: 'b',
        label: 'Masukkan seluruh 18 unit ke Persediaan Akhir agar cocok dengan fisik',
        detail:
          'Selama barang belum keluar dari pintu gudang, tetap menjadi aset PT. ABC.',
        isCorrect: false,
        explanation:
          'Salah. Jika penjualan sudah dicatat tetapi HPP/persediaan tidak dikurangi, terjadi double counting yang signifikan.',
      },
      {
        id: 'c',
        label: 'Batalkan penjualan INV-908 secara sepihak tanpa memeriksa kontrak',
        detail:
          'Langsung membalik seluruh faktur penjualan tanpa menelaah syarat Bill-and-Hold.',
        isCorrect: false,
        explanation:
          'Kurang tepat. Apabila syarat Bill-and-Hold (permintaan tertulis pelanggan, barang teridentifikasi & siap kirim) terpenuhi, penjualan sah dan persediaan harus dikeluarkan.',
      },
    ],
    points: 120,
  },
  {
    id: 'cp-cutoff-shipping',
    code: 'CO-02',
    zoneId: 'fg_warehouse',
    zoneName: 'Shipping / Loading Dock (31 Des)',
    procedure: 'cut_off',
    procedureLabel: 'Uji Cut-Off (Pisah Batas)',
    title: 'Uji Pisah Batas Penjualan — Shipping Dock',
    subtitle: 'Truk Pengiriman · Surat Jalan #DO-2026-995',
    worldPos: [29.0, 2.9, -2.0],
    physicalCountLabel: 'Status Truk Pengiriman',
    physicalCountValue: 'Baru Dimuat 31 Des · Berangkat 2 Jan',
    bookCountLabel: 'Pencatatan Penjualan 2026',
    bookCountValue: 'Sudah Dibukukan Penjualan Rp 48.000.000',
    scenarioBrief:
      'Di Loading Dock pada 31 Desember 2026 pukul 17:15 WIB, pekerja memuat 5 unit Sofa 3-Seater ke truk ekspedisi (DO-2026-995) dengan syarat FOB Destination. Truk baru akan berangkat tanggal 2 Januari 2027 pagi, namun Bagian Penjualan sudah membukukan Faktur Penjualan #INV-995 sebesar Rp 48.000.000 pada 31 Desember 2026.',
    document: {
      docNumber: 'DO-2026-995 / INV-2026-995',
      docTitle: 'Surat Jalan (Delivery Order) & Faktur Penjualan',
      date: '31 Desember 2026',
      department: 'Shipping / Loading Dock',
      authorizedBy: 'Agus Pratama (Logistik) & Marketing',
      statusNote: 'Penjualan dicatat 31 Des meski truk berangkat 2 Jan & syarat FOB Destination',
      rows: [
        { label: 'Pelanggan', value: 'Hotel Nusantara Surabaya' },
        { label: 'Barang Dimuat', value: '5 Unit Sofa 3-Seater Premium' },
        { label: 'Syarat Pengiriman', value: 'FOB Destination', highlight: 'warning' },
        { label: 'Jadwal Keberangkatan Truk', value: '2 Januari 2027 (07:00 WIB)', highlight: 'warning' },
        { label: 'Nilai Faktur Penjualan (HPP Rp 31 Jt)', value: 'Rp 48.000.000' },
      ],
    },
    question:
      'Usulan koreksi Uji Cut-Off Penjualan manakah yang wajib dibuat auditor per 31 Desember 2026?',
    options: [
      {
        id: 'a',
        label: 'Balik Penjualan Rp 48 Jt & Piutang, serta kembalikan Rp 31 Jt ke Persediaan Barang Jadi',
        detail:
          'Pada syarat FOB Destination dan truk belum meninggalkan pabrik, pengendalian barang belum berpindah ke pembeli hingga tiba di Surabaya pada Januari 2027.',
        isCorrect: true,
        explanation:
          'Brilian! Pengakuan penjualan lebih awal (early revenue recognition / cut-off error) melanggar PSAK 72. Auditor mengusulkan jurnal balik atas Penjualan & Piutang Rp 48 juta serta memulihkan Persediaan Barang Jadi & HPP sebesar Rp 31 juta.',
      },
      {
        id: 'b',
        label: 'Setujui penjualan di 2026 karena Surat Jalan sudah dicetak tanggal 31 Desember',
        detail:
          'Tanggal pencetakan Surat Jalan dianggap cukup sebagai dasar pengakuan pendapatan.',
        isCorrect: false,
        explanation:
          'Salah. Pencetakan dokumen tidak memindahkan pengendalian barang; dengan FOB Destination, penjualan baru diakui saat barang sampai di lokasi pembeli.',
      },
      {
        id: 'c',
        label: 'Hanya kembalikan Persediaan Rp 31 Jt tanpa membalik Penjualan Rp 48 Jt',
        detail:
          'Menambah saldo persediaan di neraca namun mempertahankan target omzet penjualan 2026.',
        isCorrect: false,
        explanation:
          'Salah fatal! Ini akan melanggar prinsip matching (penandingan pendapatan dan beban) serta melebih-lebihkan laba secara ganda.',
      },
    ],
    points: 130,
  },
];

export const BUILDER_CATALOG: BuilderCatalogItem[] = [
  {
    type: 'timber_rack',
    name: 'Rak Kayu Solid',
    category: 'gudang',
    footprint: [2, 1],
    description: 'Rak baja penyimpanan balok kayu jati, mahoni & plywood.',
    accentHex: '#b45309',
  },
  {
    type: 'fabric_rack',
    name: 'Rak Gulungan Fabrics',
    category: 'gudang',
    footprint: [2, 1],
    description: 'Rak rol kain velvet, canvas, suede & busa dacron.',
    accentHex: '#2563eb',
  },
  {
    type: 'wip_pallet',
    name: 'Palet Rangka WIP',
    category: 'gudang',
    footprint: [1, 1],
    description: 'Palet kayu berisi rangka sofa setengah jadi berlabel batch.',
    accentHex: '#d97706',
  },
  {
    type: 'finished_sofa_pallet',
    name: 'Sofa Kemasan Jadi',
    category: 'gudang',
    footprint: [2, 1],
    description: 'Sofa 3-Seater terbungkus plastik pelindung & kardus sudut.',
    accentHex: '#059669',
  },
  {
    type: 'cutting_machine',
    name: 'Mesin Potong CNC',
    category: 'produksi',
    footprint: [2, 1],
    description: 'Meja gergaji panel & pemotong pola kayu/kain Dept. 1.',
    accentHex: '#e11d48',
  },
  {
    type: 'dust_collector',
    name: 'Cyclone Dust Collector',
    category: 'produksi',
    footprint: [1, 1],
    description: 'Menara penyedot serbuk gergaji & filtrasi udara industri.',
    accentHex: '#0ea5e9',
  },
  {
    type: 'assembly_bench',
    name: 'Meja Perakitan Rangka',
    category: 'produksi',
    footprint: [2, 1],
    description: 'Workbench perakitan rangka kayu & pegas Dept. 2.',
    accentHex: '#ea580c',
  },
  {
    type: 'spray_booth',
    name: 'Bilik Vernis & Finishing',
    category: 'produksi',
    footprint: [2, 1],
    description: 'Spray booth kaca berventilasi untuk pelapisan cat/vernis.',
    accentHex: '#f59e0b',
  },
  {
    type: 'upholstery_station',
    name: 'Stasiun Pelapisan QC',
    category: 'produksi',
    footprint: [2, 1],
    description: 'Meja jahit, pelapisan busa & inspeksi akhir Dept. 3.',
    accentHex: '#7c3aed',
  },
  {
    type: 'conveyor_belt',
    name: 'Konveyor Roller',
    category: 'logistik',
    footprint: [2, 1],
    description: 'Jalur roller bermotor pemindah sofa antar departemen.',
    accentHex: '#475569',
  },
  {
    type: 'forklift_static',
    name: 'Unit Forklift',
    category: 'logistik',
    footprint: [1, 1],
    description: 'Forklift pengangkut palet antar gudang & departemen.',
    accentHex: '#eab308',
  },
  {
    type: 'shipping_crate',
    name: 'Peti Ekspedisi',
    category: 'logistik',
    footprint: [1, 1],
    description: 'Peti pengiriman kayu untuk zona receiving / loading dock.',
    accentHex: '#a16207',
  },
  {
    type: 'admin_desk',
    name: 'Meja Administrasi',
    category: 'fasilitas',
    footprint: [1, 1],
    description: 'Meja arsip dokumen (PO, Bin Card, MRF, Delivery Order).',
    accentHex: '#0284c7',
  },
  {
    type: 'safety_barrier',
    name: 'Pembatas Keselamatan',
    category: 'fasilitas',
    footprint: [1, 1],
    description: 'Pagar kuning pembatas jalur forklift & area akses terbatas.',
    accentHex: '#ca8a04',
  },
  {
    type: 'street_lamp',
    name: 'Lampu Tiang Pabrik',
    category: 'fasilitas',
    footprint: [1, 1],
    description: 'Tiang penerangan LED area halaman & loading dock malam.',
    accentHex: '#facc15',
  },
  {
    type: 'potted_tree',
    name: 'Pohon Area Pabrik',
    category: 'fasilitas',
    footprint: [1, 1],
    description: 'Vegetasi lanskap untuk memperindah perimeter pabrik.',
    accentHex: '#16a34a',
  },
];

export const EXPANSION_PRESET_ITEMS = [
  { type: 'conveyor_belt' as const, gridX: 8, gridZ: 2, rotationY: 0 },
  { type: 'spray_booth' as const, gridX: -1, gridZ: -5, rotationY: 0 },
  { type: 'dust_collector' as const, gridX: -6, gridZ: -4, rotationY: 1 },
  { type: 'shipping_crate' as const, gridX: -14, gridZ: 5, rotationY: 0 },
  { type: 'shipping_crate' as const, gridX: 14, gridZ: 5, rotationY: 1 },
  { type: 'street_lamp' as const, gridX: -15, gridZ: -6, rotationY: 0 },
  { type: 'street_lamp' as const, gridX: 15, gridZ: -6, rotationY: 2 },
  { type: 'forklift_static' as const, gridX: 13, gridZ: 6, rotationY: 2 },
];

