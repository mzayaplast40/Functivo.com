import type { CategoryId } from "@/lib/calc-suites/types";

export const METHODOLOGY_ID_BY_CATEGORY: Partial<
  Record<CategoryId, { basis: string; verificationNote: string }>
> = {
  finance: {
    basis:
      "Kalkulator ini menggunakan rumus keuangan standar untuk nilai waktu uang, bunga majemuk, dan amortisasi angsuran secara lokal di peramban Anda dengan presisi desimal IEEE-754.",
    verificationNote:
      "Hasil bersifat estimasi perencanaan dan informasi. Konsultasikan dengan penasihat keuangan atau pajak berlisensi sebelum mengambil keputusan investasi, pinjaman, atau pajak yang besar.",
  },
  currency: {
    basis:
      "Perhitungan konversi mata uang, selisih kurs (spread), dan forex mengacu pada standar ISO 4217, kurs referensi publik, dan aritmetika presisi di peramban.",
    verificationNote:
      "Kurs tukar aktual, spread, dan biaya transfer dapat berbeda antarbank atau penyedia layanan; periksa kutipan resmi sebelum bertransaksi.",
  },
  ecommerce: {
    basis:
      "Perhitungan margin laba, markup, ROAS, titik impas, dan persediaan mengikuti rumus KPI ritel dan prinsip akuntansi standar secara lokal.",
    verificationNote:
      "Pengembalian dana, retur, fluktuasi biaya iklan, dan biaya tambahan platform dapat berubah sesuai model bisnis Anda.",
  },
  publishing: {
    basis:
      "Perhitungan ketebalan punggung buku, area bleed sampul, berat kertas (GSM), RPM iklan, dan royalti mengikuti standar penerbitan BISG dan cetak sesuai permintaan (POD).",
    verificationNote:
      "Verifikasi ulang ukuran akhir dengan templat percetakan atau platform KDP/POD Anda sebelum proses cetak maupun publikasi.",
  },
  health: {
    basis:
      "Perhitungan kesehatan dan nutrisi mengacu pada panduan WHO, NIH, IOM, serta persamaan klinis teruji seperti Mifflin-St Jeor, Karvonen, dan CKD-EPI 2021 langsung di peramban.",
    verificationNote:
      "Hasil hanya ditujukan untuk edukasi dan evaluasi awal; bukan pengganti diagnosis medis maupun saran dokter profesional.",
  },
  construction: {
    basis:
      "Estimasi luas, volume, berat, dan kebutuhan material dengan cadangan limbah dihitung menggunakan standar teknik metrik SI dan imperial secara lokal.",
    verificationNote:
      "Kebutuhan aktual dapat berbeda tergantung kondisi lokasi, pemotongan di lapangan, dan kemasan pemasok; sebaiknya tambahkan margin keamanan.",
  },
  energy: {
    basis:
      "Perhitungan daya listrik, jatuh tegangan, faktor daya, kapasitas baterai, dan panel surya mengacu pada standar IEA/EIA serta rumus teknik elektro dasar.",
    verificationNote:
      "Konsultasikan dengan teknisi listrik berlisensi dan periksa kode kelistrikan setempat sebelum memasang kabel, inverter, atau generator.",
  },
  tech: {
    basis:
      "Perhitungan penyimpanan biner/desimal, subnet, bandwidth, entropi, dan biaya API dihitung secara deterministik mengikuti standar IEEE/IEC dan jaringan.",
    verificationNote:
      "Hasil nyata dapat sedikit berbeda akibat overhead server awan, latensi protokol, dan kebijakan harga penyedia layanan.",
  },
  scientific: {
    basis:
      "Perhitungan sains, statistik, dan fisika menggunakan konstanta NIST/SI serta aritmetika floating-point presisi ganda IEEE-754 penuh.",
    verificationNote:
      "Periksa kesesuaian satuan, angka penting, dan asumsi kondisi sebelum diterapkan pada eksperimen laboratorium atau rancangan teknik.",
  },
  education: {
    basis:
      "Perhitungan IPK/GPA, nilai berbobot, kehadiran, dan target ujian disusun berdasarkan skala akademik umum dan rumus statistik standar.",
    verificationNote:
      "Skala penilaian dan aturan pembulatan dapat berbeda antarinstitusi; ikuti pedoman resmi sekolah atau universitas Anda.",
  },
  practical: {
    basis:
      "Perhitungan anggaran harian, rasio, persentase, dan konversi satuan dijalankan secara lokal di peramban dengan rumus matematika yang transparan.",
    verificationNote:
      "Sesuaikan hasil dengan harga aktual, pajak, biaya pengiriman, dan kondisi pasar setempat.",
  },
  datetime: {
    basis:
      "Perhitungan tanggal, hari kerja, nomor minggu, dan selisih waktu mengikuti standar ISO 8601 dan kalender Gregorian.",
    verificationNote:
      "Hari libur nasional setempat serta waktu musim panas (DST) dapat berbeda di setiap negara dan wilayah.",
  },
  travel: {
    basis:
      "Perhitungan jarak perjalanan, konsumsi bahan bakar, bagasi, dan zona waktu mengacu pada standar IATA serta geometri lingkaran besar.",
    verificationNote:
      "Aturan visa, batas bagasi maskapai, tarif tol, dan kondisi cuaca dapat memengaruhi waktu serta biaya perjalanan sebenarnya.",
  },
  trending: {
    basis:
      "Berbagai perhitungan dan konversi populer menggunakan tabel internasional yang diakui serta model matematika terverifikasi di sisi klien.",
    verificationNote:
      "Hasil diberikan sebagai panduan umum; variasi kecil dapat terjadi sesuai merek, wilayah, atau kebutuhan pribadi.",
  },
};
