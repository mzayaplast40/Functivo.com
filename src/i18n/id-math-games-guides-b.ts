import type { IdMathGameGuideCore } from "@/i18n/id-math-games-guides-a";

export const ID_MATH_GUIDES_B: Record<string, IdMathGameGuideCore> = {
  // Tahap 7
  "shape-monsters-2d": {
    concept: "Bangun datar diberi nama menurut jumlah sisi dan sudutnya: segitiga (3), segi empat (4), segi lima (5), segi enam (6), segi delapan (8).",
    steps: ["Lihat jumlah sisi yang diminta monster.", "Hitung sisi setiap bentuk yang tersedia.", "Pilih bentuk tepat untuk memberi makan monster."],
    examples: ["Segi lima = 5 sisi.", "Segi enam = 6 sisi."],
    faqs: [{ q: "Apakah lingkaran termasuk poligon?", a: "Tidak, karena sisinya melengkung penuh bukan ruas garis lurus." }],
  },
  "solids-explorer-3d": {
    concept: "Jaring-jaring 2D memperlihatkan semua sisi bangun ruang 3D yang dibentangkan rata.",
    steps: ["Amati bentuk dan jumlah sisi pada jaring-jaring.", "Bayangkan melipatnya di sepanjang rusuk.", "Pilih bangun ruang yang sesuai."],
    examples: ["6 persegi → kubus.", "2 lingkaran + 1 persegi panjang → tabung."],
    faqs: [{ q: "Berapa sisi limas segi empat?", a: "5 sisi: satu alas persegi dan empat sisi segitiga." }],
  },
  "interactive-protractor-angles": {
    concept: "Sudut diukur dalam derajat (°): lancip (<90°), siku-siku (90°), tumpul (90°–180°), dan lurus (180°).",
    steps: ["Baca besar atau jenis sudut yang diminta.", "Putar sinar cahaya pada busur derajat.", "Periksa pengukuran tepat."],
    examples: ["45° = lancip.", "90° = siku-siku.", "135° = tumpul."],
    faqs: [{ q: "Berapa derajat satu putaran penuh?", a: "Satu putaran penuh bernilai tepat 360°." }],
  },
  "symmetry-mirror-grid": {
    concept: "Pada simetri lipat/cermin, tiap titik pantul berada pada jarak yang sama di sisi berlawanan sumbu.",
    steps: ["Hitung jarak setiap kotak biru dari garis putus-putus.", "Ketuk kotak cerminannya di sisi seberang.", "Periksa keseimbangan pola."],
    examples: ["Ubin 2 kolom di kiri dipantulkan ke 2 kolom di kanan."],
    faqs: [{ q: "Berapa sumbu simetri persegi?", a: "Empat: vertikal, horizontal, dan dua diagonal." }],
  },
  "triangles-quadrilaterals-sorter": {
    concept: "Segitiga dikelompokkan berdasarkan sisi (sama sisi, sama kaki, sembarang) atau sudut (lancip, siku-siku, tumpul); segi empat berdasarkan sisi sejajar dan sudut.",
    steps: ["Periksa tanda sudut siku-siku dan sisi sama panjang.", "Cek berapa pasang sisi sejajar.", "Pilih kategori paling tepat."],
    examples: ["4 sisi sama panjang dan 4 sudut siku-siku = persegi."],
    faqs: [{ q: "Apakah persegi termasuk persegi panjang?", a: "Ya, karena persegi memiliki empat sudut siku-siku." }],
  },

  // Tahap 8
  "perimeter-area-grid-builder": {
    concept: "Luas mengukur permukaan bagian dalam (banyak kotak); keliling mengukur panjang tepi luar.",
    steps: ["Baca target luas dan keliling.", "Warnai kotak menjadi satu bentuk utuh.", "Pantau kedua penghitung sebelum memeriksa."],
    examples: ["Persegi panjang 3×4: luas 12, keliling 14."],
    faqs: [{ q: "Apakah luas sama selalu berarti keliling sama?", a: "Belum tentu, tergantung bentuknya memanjang atau ringkas." }],
  },
  "triangle-circle-area-lab": {
    concept: "Luas segitiga = (alas × tinggi) ÷ 2; luas lingkaran = π × r².",
    steps: ["Catat ukuran alas/tinggi atau jari-jari.", "Gunakan rumus yang sesuai.", "Bulatkan hasil jika diminta."],
    examples: ["Segitiga a=8, t=5 → L = 20.", "Lingkaran r=3 → L ≈ 28,27."],
    faqs: [{ q: "Apa hubungan diameter dan jari-jari?", a: "Diameter selalu dua kali jari-jari (d = 2r)." }],
  },
  "volume-packer-3d": {
    concept: "Volume mengukur ruang tiga dimensi: untuk balok V = panjang × lebar × tinggi.",
    steps: ["Hitung kubus satuan pada satu lapisan dasar.", "Kalikan dengan jumlah lapisan ke atas.", "Masukkan volume total."],
    examples: ["4 × 3 × 2 = 24 kubus satuan."],
    faqs: [{ q: "Apa satuan volume?", a: "Satuan kubik seperti cm³ atau m³." }],
  },
  "pythagorean-theorem-visual": {
    concept: "Pada segitiga siku-siku berlaku kuadrat sisi miring sama dengan jumlah kuadrat dua sisi lainnya: a² + b² = c².",
    steps: ["Kenali apakah yang dicari sisi miring (c) atau sisi siku (a/b).", "Jumlahkan atau kurangkan kuadrat sisi yang diketahui.", "Tarik akar kuadrat hasilnya."],
    examples: ["3² + 4² = 9 + 16 = 25 → c = 5."],
    faqs: [{ q: "Mana sisi miring?", a: "Sisi terpanjang yang selalu berhadapan dengan sudut 90°." }],
  },
  "parallel-lines-transversals": {
    concept: "Garis transversal yang memotong garis sejajar menghasilkan sudut sehadap & berseberangan dalam yang sama besar, serta sudut sepihak berjumlah 180°.",
    steps: ["Identifikasi hubungan antara sudut yang diketahui dan x.", "Gunakan aturan sama besar (=) atau berpelurus (180° − θ).", "Konfirmasi besar sudut."],
    examples: ["Jika θ = 65°, pelurusnya = 180° − 65° = 115°."],
    faqs: [{ q: "Apakah sudut bertolak belakang selalu sama?", a: "Ya, selalu sama besar." }],
  },

  // Tahap 9
  "interactive-analog-digital-clock": {
    concept: "Pada jam analog, jarum pendek menunjukkan jam dan jarum panjang menunjukkan menit (tiap angka bernilai 5 menit).",
    steps: ["Baca waktu digital target.", "Atur jarum jam lalu jarum menit.", "Tekan Periksa jawaban."],
    examples: ["3:25 → jam di 3, menit di 5 (5×5=25)."],
    faqs: [{ q: "Berapa lama satu putaran jarum menit?", a: "60 menit, yaitu tepat satu jam." }],
  },
  "elapsed-time-journey": {
    concept: "Selisih waktu dihitung dari waktu selesai dikurangi waktu mulai dalam jam dan menit (basis 60).",
    steps: ["Hitung dulu menuju jam bulat berikutnya.", "Tambahkan jam penuh sisanya.", "Tambahkan menit terakhir."],
    examples: ["14:40 ke 16:15 → 20 m + 1 j + 15 m = 1 j 35 m."],
    faqs: [{ q: "Berapa menit setengah jam?", a: "30 menit (dan seperempat jam = 15 menit)." }],
  },
  "counting-money-making-change": {
    concept: "Menghitung kembalian sama dengan mengurangkan harga barang dari uang yang dibayarkan.",
    steps: ["Baca harga dan jumlah pembayaran.", "Hitung selisih kembalian.", "Pilih uang kertas/koin hingga tepat."],
    examples: ["Harga 13,50, dibayar 20,00 → kembalian 6,50."],
    faqs: [{ q: "Cara memeriksa kembalian?", a: "Jumlahkan harga + kembalian; harus sama dengan uang yang dibayar." }],
  },
  "length-mass-unit-converter-game": {
    concept: "Dalam sistem metrik, konversi dilakukan dengan mengalikan atau membagi kelipatan 10 (1 m = 100 cm, 1 km = 1000 m, 1 kg = 1000 g).",
    steps: ["Cek satuan asal dan satuan target.", "Geser koma dengan mengalikan/membagi 100 atau 1000.", "Konfirmasi jawabannya."],
    examples: ["2,5 km = 2.500 m.", "750 g = 0,75 kg."],
    faqs: [{ q: "Lebih berat kilogram atau gram?", a: "Satu kilogram sama dengan 1.000 gram." }],
  },
  "capacity-temperature-lab": {
    concept: "Volume cair diukur dalam liter (L) dan mililiter (1 L = 1000 mL); suhu dalam °C (beku 0°C, didih 100°C).",
    steps: ["Lihat nilai tiap skala utama dan kecil.", "Baca tinggi permukaan cairan atau termometer.", "Konfirmasi pembacaan atau konversi."],
    examples: ["1,2 L = 1.200 mL.", "20 °C = suhu ruang sejuk."],
    faqs: [{ q: "Cara membaca gelas ukur?", a: "Lihat bagian bawah lengkungan cairan (meniskus) sejajar mata." }],
  },

  // Tahap 10
  "negative-numbers-submarine": {
    concept: "Bilangan bulat memperluas garis bilangan di bawah nol: turun berarti mengurangi, naik berarti menambah.",
    steps: ["Catat posisi awal kapal selam.", "Naik untuk (+) atau turun untuk (−).", "Temukan kedalaman akhir."],
    examples: ["Awal −4, gerak +7 → +3.", "Awal 2, gerak −6 → −4."],
    faqs: [{ q: "Lebih besar −2 atau −8?", a: "−2, karena lebih dekat ke nol." }],
  },
  "absolute-value-distance": {
    concept: "Nilai mutlak |x| mengukur jarak angka dari nol sehingga nilainya tidak pernah negatif.",
    steps: ["Abaikan tanda minus untuk mencari jarak dari 0.", "Bandingkan kedua nilai mutlak.", "Pilih jawaban benar."],
    examples: ["|−7| = 7.", "|−5| > |3|."],
    faqs: [{ q: "Berapa nilai |0|?", a: "0, karena jarak nol ke dirinya sendiri adalah nol." }],
  },
  "exponents-square-roots-tower": {
    concept: "Pangkat menunjukkan perkalian berulang bilangan pokok; akar kuadrat adalah kebalikannya.",
    steps: ["Baca soal pangkat atau akar.", "Hitung perkalian berulang atau bilangan pengkuadratnya.", "Naik ke lantai berikutnya."],
    examples: ["2⁴ = 16.", "√49 = 7.", "∛27 = 3."],
    faqs: [{ q: "Berapa nilai bilangan bukan nol berpangkat 0?", a: "Selalu bernilai 1." }],
  },
  "order-of-operations-pemdas": {
    concept: "Urutan operasi baku: kurung, lalu pangkat, lalu kali/bagi (kiri ke kanan), terakhir tambah/kurang.",
    steps: ["Kerjakan satu langkah tiap kali sesuai prioritas.", "Ikuti urutan ( ) → x² → × ÷ → + −.", "Masukkan hasil akhir untuk membuka jembatan."],
    examples: ["3 + 4 × 2 = 3 + 8 = 11 (bukan 14)."],
    faqs: [{ q: "Apakah perkalian selalu didahulukan dari pembagian?", a: "Tidak, keduanya setara dan dikerjakan dari kiri ke kanan." }],
  },
  "scientific-notation-rocket": {
    concept: "Notasi ilmiah menulis angka sangat besar/kecil sebagai a × 10ⁿ dengan 1 ≤ a < 10.",
    steps: ["Geser koma hingga menyisakan satu digit bukan nol di depan.", "Hitung berapa langkah koma bergeser.", "Pangkat positif untuk angka besar, negatif untuk angka < 1."],
    examples: ["4.500 = 4,5 × 10³.", "0,0072 = 7,2 × 10⁻³."],
    faqs: [{ q: "Mengapa digunakan di sains?", a: "Memudahkan penulisan angka astronomi atau ukuran atom tanpa banyak angka nol." }],
  },

  // Tahap 11
  "combining-like-terms": {
    concept: "Hanya suku sejenis (variabel dan pangkat persis sama) yang dapat dijumlahkan atau dikurangkan.",
    steps: ["Kelompokkan suku x, y, dan konstanta.", "Jumlahkan koefisien di tiap kelompok.", "Tulis bentuk paling sederhana."],
    examples: ["3x + 5 + 2x − 1 = 5x + 4."],
    faqs: [{ q: "Bolehkah menjumlahkan 2x dan 3x²?", a: "Tidak, karena pangkat variabelnya berbeda." }],
  },
  "one-step-equations-balance": {
    concept: "Persamaan tetap setara bila kedua sisi diperlakukan dengan operasi kebalikan yang sama.",
    steps: ["Lihat operasi yang menempel pada x.", "Lakukan operasi kebalikan pada kedua sisi.", "Dapatkan nilai x."],
    examples: ["x + 7 = 15 → x = 8.", "4x = 20 → x = 5."],
    faqs: [{ q: "Cara memeriksa jawaban?", a: "Masukkan nilai x kembali ke persamaan awal." }],
  },
  "multi-step-equations-solver": {
    concept: "Untuk persamaan banyak langkah, buka tanda kurung, kumpulkan variabel x di satu sisi, lalu isolasi x.",
    steps: ["Jabarkan kurung bila ada.", "Pindahkan konstanta ke sisi berlawanan.", "Bagi dengan koefisien x."],
    examples: ["2x + 3 = 11 → 2x = 8 → x = 4."],
    faqs: [{ q: "Bagaimana jika x ada di kedua sisi?", a: "Kurangkan suku x yang lebih kecil dari kedua sisi." }],
  },
  "inequalities-number-line": {
    concept: "Lingkaran kosong menandakan batas tidak ikut (<, >); lingkaran penuh menandakan batas ikut (≤, ≥).",
    steps: ["Lihat lingkaran kosong atau penuh pada angka.", "Perhatikan arah panah garis.", "Pilih pertidaksamaan yang sesuai."],
    examples: ["Lingkaran penuh di 3 mengarah ke kanan → x ≥ 3."],
    faqs: [{ q: "Apakah 3 memenuhi x > 3?", a: "Tidak; perlu x ≥ 3 agar angka 3 ikut termasuk." }],
  },
  "coordinate-plane-slope-finder": {
    concept: "Titik ditulis (x, y); gradien m garis antara dua titik mengukur perubahan tegak dibanding datar: m = Δy / Δx.",
    steps: ["Baca posisi mendatar (x) lalu tegak (y).", "Hitung (y₂ − y₁) ÷ (x₂ − x₁) untuk gradien.", "Periksa garis naik (+) atau turun (−)."],
    examples: ["Antara (1, 2) dan (3, 6): m = (6−2)/(3−1) = 4/2 = 2."],
    faqs: [{ q: "Berapa gradien garis mendatar?", a: "Nol, karena Δy = 0." }],
  },

  // Tahap 12
  "bar-graphs-line-plots-explorer": {
    concept: "Diagram batang membandingkan kategori lewat tinggi batang; line plot menunjukkan sebaran data satuan.",
    steps: ["Baca tabel atau sumbu tegak.", "Atur tinggi tiap batang sesuai nilai.", "Jawab pertanyaan pembacaan grafik."],
    examples: ["Jika satu batang 8 dan lainnya 5, selisihnya 3."],
    faqs: [{ q: "Mengapa sumbu sebaiknya mulai dari nol?", a: "Agar perbandingan tinggi batang tetap proporsional." }],
  },
  "mean-median-mode-lab": {
    concept: "Rata-rata adalah jumlah dibagi banyak data; median nilai tengah terurut; modus nilai paling sering muncul.",
    steps: ["Geser titik pada garis bilangan.", "Amati perubahan rata-rata, median, dan modus.", "Capai nilai target."],
    examples: ["Data 2, 4, 4, 6, 9: rata-rata 5, median 4, modus 4."],
    faqs: [{ q: "Ukuran mana paling terpengaruh nilai ekstrem?", a: "Rata-rata; median jauh lebih stabil." }],
  },
  "probability-spinner-dice": {
    concept: "Peluang teoretis adalah rasio kejadian yang diharapkan terhadap seluruh kejadian yang mungkin: P = diharapkan / total.",
    steps: ["Hitung banyak hasil yang memenuhi syarat.", "Bagi dengan jumlah seluruh sektor atau sisi dadu.", "Bandingkan teori dengan simulasi."],
    examples: ["Angka genap di dadu 6 sisi: 3/6 = 1/2 = 50%."],
    faqs: [{ q: "Mengapa hasil simulasi bisa sedikit berbeda?", a: "Karena faktor acak pada sedikit percobaan; semakin banyak percobaan semakin mendekati teori." }],
  },
  "permutations-combinations-vault": {
    concept: "Pada permutasi (nPr), urutan penting (seperti PIN); pada kombinasi (nCr), urutan tidak penting (memilih anggota tim).",
    steps: ["Tanyakan apakah menukar urutan mengubah hasil.", "Pilih nPr atau nCr.", "Hitung banyak susunan berbeda."],
    examples: ["3 dari 5 objek: nPr = 60, nCr = 10."],
    faqs: [{ q: "Mana yang lebih besar, nPr atau nCr?", a: "nPr ≥ nCr karena tiap susunan urutan dihitung terpisah." }],
  },
  "unit-circle-trigonometry-explorer": {
    concept: "Di lingkaran satuan berjari-jari 1, tiap titik memiliki koordinat (cos θ, sin θ) dan tan θ = sin θ / cos θ.",
    steps: ["Atur sudut θ memakai penggeser atau tombol cepat.", "Amati proyeksi mendatar (cos) dan tegak (sin).", "Pilih nilai rasio trigonometri yang tepat."],
    examples: ["Pada 0°: cos = 1, sin = 0. Pada 90°: cos = 0, sin = 1."],
    faqs: [{ q: "Kapan tan θ tidak terdefinisi?", a: "Pada 90° dan 270°, karena cos θ bernilai nol." }],
  },
};
