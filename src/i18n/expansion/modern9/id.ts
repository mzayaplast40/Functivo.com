import type { ModernPhase9Bundle } from "@/i18n/expansion/modern9/types";

export const MODERN9_ID: ModernPhase9Bundle = {
  "roiCagr": {
    "navName": "Kalkulator Pengembalian ROI dan CAGR",
    "shortDesc": "Hitung return investasi ROI, tingkat pertumbuhan tahunan majemuk CAGR, arus kas XIRR dan TWR dengan ekspor CSV.",
    "seoTitle": "Kalkulator ROI dan CAGR — Pertumbuhan Tahunan Majemuk",
    "seoDescription": "Hitung return investasi ROI, tingkat pertumbuhan tahunan majemuk CAGR, arus kas XIRR dan TWR dengan ekspor CSV.",
    "badge": "Investasi & Bunga Majemuk • Pertumbuhan Tahunan",
    "heading": "Kalkulator ROI, Laju Pertumbuhan Majemuk CAGR dan XIRR",
    "subtitle": "Hitung laba bersih, laju pertumbuhan majemuk tahunan dan internal rate of return untuk arus kas dengan inflasi.",
    "longSeoDesc": "Evaluasi kinerja investasi Anda dengan formula standar internasional untuk ROI sederhana, CAGR tahunan, dan XIRR.",
    "howToTitle": "Cara menghitung ROI, CAGR dan pengembalian investasi",
    "howToSteps": [
      "Masukkan modal awal, nilai akhir portofolio, biaya tambahan dan durasi dalam tahun, bulan atau hari.",
      "Tinjau tingkat pertumbuhan tahunan majemuk (CAGR), kelipatan modal (MOIC) dan return riil setelah inflasi.",
      "Gunakan tab XIRR untuk mencatat setoran dan penarikan berkala pada tanggal-tanggal tertentu.",
      "Buka tab TWR untuk menilai kinerja manajer investasi tanpa terdistorsi waktu keluar-masuk dana Anda."
    ],
    "faqTitle": "Pertanyaan umum seputar ROI dan CAGR",
    "faqs": [
      {
        "q": "Apa perbedaan antara ROI sederhana dan CAGR?",
        "a": "ROI mengukur total persentase keuntungan selama seluruh periode, sedangkan CAGR menyetarakan keuntungan tersebut ke dalam laju bunga majemuk tahunan yang konstan."
      },
      {
        "q": "Kapan saya harus menggunakan XIRR daripada CAGR?",
        "a": "Gunakan CAGR untuk investasi sekali bayar tanpa penambahan dana. Gunakan XIRR jika ada penyetoran atau penarikan bertahap pada tanggal tertentu."
      },
      {
        "q": "Apa yang dimaksud dengan Time-Weighted Return (TWR)?",
        "a": "TWR mengukur kinerja murni portofolio dengan meniadakan distorsi dari waktu dan besarnya arus kas masuk atau keluar."
      },
      {
        "q": "Bagaimana inflasi mempengaruhi hasil CAGR?",
        "a": "CAGR nominal menunjukkan pertumbuhan dalam nilai mata uang. CAGR riil menggunakan formula Fisher untuk menghitung peningkatan daya beli aktual."
      },
      {
        "q": "Apakah CAGR bisa dihitung jika investasi rugi?",
        "a": "Bisa. Jika nilai akhir lebih kecil dari modal awal, CAGR akan bernilai negatif. Jika modal habis menjadi nol, CAGR bernilai −100%."
      }
    ],
    "tabs": {
      "roiCagr": "ROI & CAGR",
      "xirr": "Arus Kas (XIRR)",
      "twr": "Time-Weighted (TWR)",
      "compare": "Perbandingan A/B"
    },
    "sections": {
      "singleInvestment": "Investasi Tunggal",
      "cashFlows": "Arus Kas Bertanggal (XIRR)",
      "subPeriods": "Return per Sub-Periode",
      "compare": "Perbandingan Skenario A/B",
      "results": "Metrik Kunci",
      "charts": "Trajektori Pertumbuhan",
      "presets": "Preset Skenario",
      "targetTools": "Target Finansial"
    },
    "labels": {
      "currency": "Mata Uang",
      "initialInvestment": "Modal investasi awal",
      "endingValue": "Nilai akhir portofolio",
      "additionalCosts": "Biaya dan komisi tambahan",
      "dividendsIncome": "Total dividen atau imbal hasil diterima",
      "periodMode": "Satuan durasi",
      "years": "Durasi (Tahun)",
      "months": "Durasi (Bulan)",
      "days": "Durasi (Hari)",
      "startDate": "Tanggal mulai",
      "endDate": "Tanggal berakhir",
      "dayCount": "Konvensi hitungan hari",
      "inflationRate": "Perkiraan inflasi tahunan (%)",
      "targetValue": "Target nilai portofolio",
      "targetYears": "Target jangka waktu (tahun)",
      "targetCagr": "CAGR yang dibutuhkan (%)",
      "cashFlowDate": "Tanggal transaksi",
      "cashFlowAmount": "Jumlah (+ setor / − tarik)",
      "cashFlowNote": "Keterangan",
      "addRow": "+ Tambah Transaksi",
      "removeRow": "Hapus",
      "pasteSpreadsheet": "Tempel dari Excel / Spreadsheet",
      "pastePlaceholder": "2023-01-01, -10000\n2025-01-01, 15400",
      "importPasted": "Impor Data",
      "subPeriodName": "Nama periode",
      "subPeriodReturn": "Return periode (%)",
      "subPeriodMonths": "Jumlah bulan",
      "addSubPeriod": "+ Tambah Sub-Periode",
      "copySummary": "Salin ringkasan",
      "copied": "Berhasil disalin!",
      "clearSaved": "Hapus data tersimpan",
      "scenarioA": "Skenario A",
      "scenarioB": "Skenario B",
      "copyAToB": "Salin A ke B",
      "reset": "Atur ulang",
      "smoothCagrWarning": "CAGR mengasumsikan pertumbuhan majemuk konstan; untuk arus kas bertahap gunakan XIRR.",
      "extrapolatedWarning": "Periode di bawah 1 tahun menghasilkan tingkat tahunan teoritis yang diekstrapolasi.",
      "multipleIrrsWarning": "Arus kas dengan banyak pergantian tanda positif-negatif dapat menghasilkan lebih dari satu IRR.",
      "twrExplainer": "TWR meniadakan dampak waktu penambahan modal untuk mengukur kemampuan murni pengelola aset.",
      "showDataTable": "Tampilkan tabel data tahunan",
      "hideDataTable": "Sembunyikan tabel data",
      "planningDisclaimer": "Alat ini ditujukan untuk analisis dan edukasi finansial, bukan merupakan anjuran investasi resmi.",
      "privacyNote": "Semua perhitungan diproses secara lokal di peramban Anda dengan aman.",
      "formulaNote": "CAGR = (Nilai Akhir / Modal Awal)^(1 / Tahun) − 1"
    },
    "options": {
      "yearsMode": "Tahun",
      "monthsMode": "Bulan",
      "daysMode": "Hari",
      "datesMode": "Tanggal pasti",
      "actual365": "Hari Aktual / 365",
      "months12": "Bulan / 12"
    },
    "outputs": {
      "roi": "Total Pengembalian (ROI)",
      "annualizedRoi": "ROI Tahunan Sederhana",
      "cagr": "Laju Pertumbuhan Majemuk (CAGR)",
      "realCagr": "CAGR Riil (Setelah Inflasi)",
      "moic": "Kelipatan Modal (MOIC)",
      "netGain": "Keuntungan / Kerugian Bersih",
      "doublingTime": "Waktu Penggandaan Modal",
      "ruleOf72": "Estimasi Aturan 72",
      "xirr": "Tingkat Pengembalian Internal (XIRR)",
      "twrCumulative": "Return Kumulatif TWR",
      "twrAnnualized": "Return Tahunan TWR",
      "totalInvested": "Total Dana Diinvestasikan",
      "totalReceived": "Total Dana Diterima",
      "requiredCagr": "CAGR Dibutuhkan untuk Target",
      "requiredEndingValue": "Nilai Akhir yang Diperlukan",
      "yearsSuffix": "tahun",
      "monthsSuffix": "bulan",
      "daysSuffix": "hari",
      "notApplicable": "—"
    },
    "presets": {
      "investmentAvsB": "Portofolio Konservatif vs Agresif",
      "holding3Vs5": "Horizon 3 Tahun vs 5 Tahun",
      "withVsWithoutFees": "Biaya 1% vs Tanpa Biaya",
      "lumpVsMonthly": "Lump Sum vs Cicilan Bulanan",
      "nominalVsReal": "Pertumbuhan Nominal vs Riil Inflasi 3%"
    },
    "charts": {
      "trajectoryTitle": "Simulasi Pertumbuhan Bunga Majemuk",
      "comparisonBarTitle": "Perbandingan Metrik Pengembalian",
      "capitalDonutTitle": "Komposisi Portofolio Akhir",
      "cagrPathSeries": "Jalur Pertumbuhan Nominal CAGR",
      "realPathSeries": "Daya Beli Riil",
      "targetLine": "Garis Target Finansial",
      "metricRoi": "Total ROI",
      "metricCagr": "CAGR Tahunan",
      "metricXirr": "Tingkat XIRR",
      "metricTwr": "TWR Tahunan",
      "initialCapitalSlice": "Modal Pokok Awal",
      "contributionsSlice": "Tambahan Setoran",
      "growthSlice": "Akumulasi Keuntungan",
      "xYears": "Tahun",
      "yAmount": "Nilai",
      "colYear": "Tahun",
      "colImpliedValue": "Estimasi Nilai",
      "colRealValue": "Nilai Riil"
    },
    "compare": {
      "title": "Perbandingan Skenario Investasi",
      "deltaTitle": "Selisih Skenario B terhadap A",
      "metricCol": "Metrik",
      "deltaCol": "Selisih",
      "pctCol": "% Perubahan",
      "statusCol": "Status",
      "better": "Lebih Baik",
      "worse": "Lebih Rendah",
      "same": "Sama"
    },
    "csv": {
      "exportLabel": "Ekspor Laporan Investasi CSV",
      "sectionSummary": "RINGKASAN KEUNTUNGAN DAN RETURN",
      "sectionCashFlows": "LOG ARUS KAS TERPERINCI",
      "sectionTrajectory": "TRAJEKTORI PERTUMBUHAN TAHUNAN"
    },
    "errors": {
      "invalidInitial": "Modal awal harus lebih besar dari nol.",
      "invalidFinal": "Nilai akhir harus berupa nol atau positif.",
      "invalidPeriod": "Periode investasi harus lebih besar dari nol.",
      "insufficientFlows": "XIRR membutuhkan minimal dua arus kas dengan tanggal berbeda.",
      "noSignChange": "Arus kas harus berisi setidaknya satu angka positif dan satu angka negatif.",
      "noSolution": "Tidak ditemukan tingkat bunga yang sesuai untuk data yang diberikan.",
      "convergenceFailed": "Algoritma perhitungan IRR gagal konvergen."
    }
  },
  "currencyConverter": {
    "navName": "Konverter Mata Uang",
    "shortDesc": "Konversi lebih dari 45 mata uang dengan kurs resmi Bank Sentral Eropa dan ketahui markup biaya bank.",
    "seoTitle": "Konverter Mata Uang — Kurs Resmi ECB & Biaya Bank",
    "seoDescription": "Konversi mata uang dengan kurs tengah pasar live, tabel multi-mata uang, tren riwayat dan biaya markup bank.",
    "badge": "Kurs Tengah Resmi • Bank Sentral Eropa",
    "heading": "Konverter Mata Uang Global dan Pelacak Markup Bank",
    "subtitle": "Menggunakan kurs acuan harian resmi ECB, tabel multi-mata uang dan transparansi biaya margin bank.",
    "longSeoDesc": "Konversi nilai tukar valuta asing berdasarkan kurs pasar tengah resmi dan hitung selisih markup tersembunyi yang dibebankan bank.",
    "howToTitle": "Cara konversi mata uang dan memeriksa biaya bank",
    "howToSteps": [
      "Masukkan jumlah yang ingin dikonversi dan pilih mata uang asal serta tujuan.",
      "Lihat nilai tukar tengah pasar dan jumlah bersih yang seharusnya diterima.",
      "Masukkan kurs yang ditawarkan bank Anda untuk melihat persentase markup biaya tersembunyi.",
      "Buka tabel multi-mata uang untuk melihat perbandingan ke 10 mata uang dunia secara bersamaan."
    ],
    "faqTitle": "Pertanyaan umum seputar nilai tukar mata uang",
    "faqs": [
      {
        "q": "Apa itu kurs tengah pasar (Mid-market rate)?",
        "a": "Titik tengah antara harga beli dan jual di pasar valuta asing antarbank, yang merupakan nilai tukar paling adil dan transparan."
      },
      {
        "q": "Seberapa sering kurs ini diperbarui?",
        "a": "Kami menggunakan kurs referensi harian resmi yang diterbitkan oleh Bank Sentral Eropa (ECB)."
      },
      {
        "q": "Bagaimana cara bank menyembunyikan biaya penukaran?",
        "a": "Banyak bank mengklaim bebas biaya tetapi membebankan markup 1%–3% pada kurs penukaran yang mereka berikan."
      },
      {
        "q": "Mata uang apa saja yang tidak memiliki desimal/sen?",
        "a": "Yen Jepang (JPY) dan Won Korea (KRW) tidak memiliki angka desimal, sedangkan Dinar Kuwait (KWD) memiliki 3 angka desimal."
      },
      {
        "q": "Apakah alat ini berfungsi saat offline?",
        "a": "Ya, jika sambungan internet terputus, sistem secara otomatis beralih menggunakan tabel kurs cadangan resmi lokal."
      }
    ],
    "tabs": {
      "convert": "Konversi Valas",
      "multiTarget": "Tabel Multi-Mata Uang",
      "history": "Riwayat Nilai Tukar",
      "markupCheck": "Biaya & Markup Bank",
      "compare": "Perbandingan A/B"
    },
    "sections": {
      "calculator": "Konversi Cepat",
      "multiResults": "Hasil Multi-Mata Uang",
      "historyStats": "Statistik Periode",
      "bankMarkup": "Analisis Markup Bank",
      "charts": "Grafik Fluktuasi Kurs",
      "presets": "Skenario Populer"
    },
    "labels": {
      "amount": "Jumlah konversi",
      "fromCurrency": "Mata uang asal",
      "toCurrency": "Mata uang tujuan",
      "swap": "Tukar posisi mata uang",
      "modeDirection": "Arah konversi",
      "sourceToTarget": "Konversi mata uang yang dimiliki (Asal → Tujuan)",
      "targetToSource": "Kebutuhan tepat mata uang tujuan (Tujuan → Asal)",
      "targetNeeded": "Jumlah bersih yang ingin diterima",
      "providerSpreadPct": "Perkiraan margin biaya bank (%)",
      "fixedFee": "Biaya transfer tetap",
      "offeredRate": "Kurs yang ditawarkan bank Anda",
      "ratesDateLabel": "Tanggal referensi resmi ECB",
      "statusFresh": "Kurs Terkini",
      "statusCached": "Tersimpan",
      "statusOffline": "Mode Offline",
      "statusManual": "Kurs Kustom",
      "manualRate": "Nilai kurs manual",
      "useManualRate": "Gunakan kurs manual",
      "searchCurrency": "Cari mata uang...",
      "popularCurrencies": "Mata Uang Populer",
      "allCurrencies": "Semua Mata Uang",
      "sameCurrencyNotice": "Mata uang asal dan tujuan sama.",
      "midMarketDisclaimer": "Kurs acuan pasar antarbank. Penyedia jasa keuangan komersial mengenakan margin tambahan.",
      "financialDisclaimer": "Alat ini ditujukan untuk perencanaan dan simulasi, bukan eksekusi transaksi keuangan resmi.",
      "copyResult": "Salin hasil",
      "copied": "Berhasil disalin!",
      "clearSaved": "Hapus riwayat",
      "scenarioA": "Skenario A",
      "scenarioB": "Skenario B",
      "copyAToB": "Salin A ke B",
      "reset": "Atur ulang",
      "manageMultiCurrencies": "Atur Daftar Mata Uang",
      "range7D": "7 Hari",
      "range1M": "1 Bulan",
      "range3M": "3 Bulan",
      "range1Y": "1 Tahun",
      "range5Y": "5 Tahun"
    },
    "outputs": {
      "netReceived": "Jumlah bersih diterima",
      "sourceRequired": "Jumlah yang harus dikirim",
      "midMarketRate": "Kurs tengah pasar",
      "inverseRate": "Kurs kebalikan",
      "grossValue": "Nilai bruto tanpa potongan",
      "spreadFeeCost": "Total biaya markup dan administrasi",
      "effectiveRate": "Kurs efektif riil yang didapat",
      "markupPct": "Persentase markup tersembunyi",
      "extraCostTarget": "Kerugian dalam mata uang tujuan",
      "extraCostSource": "Kerugian dalam mata uang asal",
      "totalCostWithFee": "Total biaya transaksi (markup + biaya tetap)",
      "historyMin": "Kurs terendah periode",
      "historyMax": "Kurs tertinggi periode",
      "historyAvg": "Kurs rata-rata periode",
      "historyChange": "Perubahan selama periode",
      "historyVolatility": "Volatilitas harian (standar deviasi)",
      "noHistoryData": "Data historis tidak tersedia untuk pasangan mata uang ini."
    },
    "presets": {
      "eurVsGbp": "EUR ke GBP dan USD",
      "usdVsJpySpread": "USD ke JPY dengan margin 1.5%",
      "sendVsReceive": "Kirim 1.000 vs Terima 1.000 bersih",
      "bankVsMidMarket": "Tawaran bank vs Kurs resmi",
      "travelVsRemittance": "Uang saku liburan vs Remitansi internasional"
    },
    "charts": {
      "historyTitle": "Tren Pergerakan Kurs Historis",
      "scenarioALine": "Kurs Skenario A",
      "scenarioBLine": "Kurs Skenario B",
      "xDate": "Tanggal",
      "yRate": "Nilai Tukar",
      "colCurrency": "Mata Uang",
      "colRate": "Kurs Tengah",
      "colConverted": "Hasil Konversi"
    },
    "compare": {
      "title": "Perbandingan Kondisi Penukaran",
      "deltaTitle": "Selisih Skenario B terhadap A",
      "metricCol": "Metrik",
      "deltaCol": "Selisih",
      "pctCol": "% Perubahan",
      "statusCol": "Status",
      "better": "Lebih Hemat",
      "worse": "Lebih Mahal",
      "same": "Sama"
    },
    "csv": {
      "exportLabel": "Ekspor Analisis Valas CSV",
      "sectionSummary": "RINGKASAN KONVERSI DAN BIAYA",
      "sectionRates": "KURS ACUAN YANG DIGUNAKAN",
      "sectionMulti": "TABEL MULTI-MATA UANG",
      "sectionHistory": "RIWAYAT KURS HISTORIS"
    },
    "errors": {
      "invalidAmount": "Jumlah harus lebih besar dari nol.",
      "unsupportedPair": "Nilai tukar tidak tersedia untuk pasangan ini.",
      "networkError": "Gagal memuat kurs langsung; menggunakan data offline cadangan."
    }
  }
};
