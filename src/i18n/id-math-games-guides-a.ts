export interface IdMathGameGuideCore {
  concept: string;
  steps: string[];
  examples: string[];
  faqs: { q: string; a: string }[];
}

export const ID_GUIDE_HEADINGS = {
  c: "Konsep Matematika",
  h: "Cara Bermain",
  e: "Contoh Praktis",
  f: "Pertanyaan Umum",
};

export const ID_MATH_GUIDES_A: Record<string, IdMathGameGuideCore> = {
  // Tahap 1
  "counting-basket-20": {
    concept: "Berhitung sampai 20 memakai bingkai sepuluh melatih korespondensi satu-satu dan mengenali jumlah dengan cepat.",
    steps: ["Baca angka target di bagian atas.", "Ketuk atau seret benda satu per satu ke keranjang.", "Lihat bingkai sepuluh terisi lalu tekan Periksa."],
    examples: ["7 = 5 di baris atas + 2 di baris bawah.", "14 = satu puluhan penuh (10) + 4 satuan."],
    faqs: [{ q: "Bagaimana bingkai sepuluh membantu?", a: "Mengelompokkan benda per lima dan sepuluh agar tidak perlu menghitung ulang dari satu." }],
  },
  "number-sequence-path-120": {
    concept: "Mengurutkan angka 1 sampai 120 menguatkan urutan bilangan, angka sebelum/sesudah, dan pola puluhan.",
    steps: ["Temukan kotak kosong di jalur.", "Bandingkan angka sebelum dan sesudahnya.", "Pilih batu angka yang benar untuk melengkapi jalur."],
    examples: ["48, 49, ?, 51 → 50.", "99, ?, 101 → 100."],
    faqs: [{ q: "Apa yang terjadi setelah 99?", a: "Masuk ke 100 dan memulai kelompok ratusan baru." }],
  },
  "skip-counting-hopper": {
    concept: "Hitung loncat (+2, +5, +10) menjadi dasar langsung untuk perkalian dan hitung cepat.",
    steps: ["Lihat besar langkah (+2, +5, atau +10).", "Tambahkan langkah itu ke angka terakhir.", "Ketuk daun teratai yang tepat agar katak melompat."],
    examples: ["+2: 4, 6, 8, 10.", "+5: 15, 20, 25, 30.", "+10: 30, 40, 50."],
    faqs: [{ q: "Mengapa hitung loncat 5 dan 10 penting?", a: "Membantu membaca jam analog dan menghitung uang dengan cepat." }],
  },
  "number-crocodile-compare": {
    concept: "Simbol < (kurang dari), = (sama dengan), dan > (lebih dari) dipakai untuk membandingkan besar dua bilangan.",
    steps: ["Baca kedua angka di sisi buaya.", "Tentukan mana yang lebih besar atau apakah sama.", "Pilih simbol dengan mulut terbuka ke arah angka terbesar."],
    examples: ["18 > 12", "9 < 15", "20 = 20"],
    faqs: [{ q: "Bagaimana mudah mengingat simbolnya?", a: "Mulut buaya selalu terbuka ke angka yang lebih besar." }],
  },
  "ordinal-numbers-race": {
    concept: "Bilangan urut (ke-1, ke-2, ... ke-10) menunjukkan posisi dalam urutan, bukan banyaknya benda.",
    steps: ["Amati peserta saat mencapai garis finis.", "Baca posisi urut yang ditanyakan.", "Ketuk peserta yang menempati posisi tersebut."],
    examples: ["Yang tiba pertama adalah ke-1, berikutnya ke-2, lalu ke-3."],
    faqs: [{ q: "Apa beda bilangan pokok dan urut?", a: "Bilangan pokok menyatakan jumlah (3), bilangan urut menyatakan posisi (ke-3)." }],
  },

  // Tahap 2
  "tens-and-ones-blocks": {
    concept: "Setiap bilangan dua digit terdiri dari kelompok sepuluh (puluhan) dan satuan sesuai sistem nilai tempat desimal.",
    steps: ["Baca angka target.", "Tambah atau kurangi batang 10 dan kubus 1.", "Pastikan totalnya sesuai lalu konfirmasi."],
    examples: ["34 = 3 puluhan (30) + 4 satuan (4).", "50 = 5 puluhan + 0 satuan."],
    faqs: [{ q: "Mengapa angka nol di satuan penting?", a: "Nol menjaga digit puluhan tetap di tempat yang benar." }],
  },
  "ordering-two-digit-numbers": {
    concept: "Untuk mengurutkan bilangan dua digit, bandingkan digit puluhan terlebih dahulu; jika sama, bandingkan digit satuan.",
    steps: ["Perhatikan apakah urutan dari kecil ke besar atau sebaliknya.", "Bandingkan digit puluhan tiap angka.", "Ketuk angka satu per satu dalam urutan yang benar."],
    examples: ["Naik: 19, 32, 38, 61.", "Turun: 84, 72, 45, 29."],
    faqs: [{ q: "Digit mana yang lebih berpengaruh?", a: "Digit puluhan, karena nilainya sepuluh kali lipat satuan." }],
  },
  "ocean-addition-10": {
    concept: "Penjumlahan sampai 10 menguatkan penguasaan pasangan bilangan dan hitung cepat.",
    steps: ["Hitung ikan pada kelompok pertama dan kedua.", "Gabungkan mulai dari angka yang lebih besar.", "Pilih jumlah yang tepat."],
    examples: ["6 + 3 = 9.", "4 + 6 = 10 (pasangan sepuluh)."],
    faqs: [{ q: "Apakah urutan angka mengubah hasil tambah?", a: "Tidak: menurut sifat komutatif, 3 + 5 = 5 + 3." }],
  },
  "subtraction-magic-10": {
    concept: "Pengurangan menunjukkan sisa setelah sebagian jumlah diambil dari total awal.",
    steps: ["Amati jumlah awal bola.", "Ketuk sejumlah bola yang diminta untuk dihilangkan.", "Hitung bola tersisa lalu pilih selisihnya."],
    examples: ["9 − 4 = 5.", "10 − 7 = 3."],
    faqs: [{ q: "Bagaimana cara memeriksa pengurangan?", a: "Jumlahkan hasil dengan pengurangnya: 5 + 4 = 9." }],
  },
  "fact-families-triangle": {
    concept: "Keluarga angka menghubungkan tiga bilangan lewat dua operasi penjumlahan dan dua pengurangan yang berkebalikan.",
    steps: ["Lihat ketiga sudut segitiga (total di atas, dua bagian di bawah).", "Tentukan angka yang hilang.", "Lengkapi persamaan yang saling terkait."],
    examples: ["Dari 3, 7, dan 10: 3+7=10, 7+3=10, 10−3=7, 10−7=3."],
    faqs: [{ q: "Mengapa mempelajari keluarga angka?", a: "Menunjukkan bahwa penjumlahan dan pengurangan saling berkebalikan." }],
  },

  // Tahap 3
  "place-value-hundreds-thousands": {
    concept: "Bentuk panjang menguraikan bilangan menjadi ribuan, ratusan, puluhan, dan satuan.",
    steps: ["Baca angka target 3 atau 4 digit.", "Atur jumlah balok 1000, 100, 10, dan 1.", "Periksa total nilainya."],
    examples: ["2.345 = 2.000 + 300 + 40 + 5."],
    faqs: [{ q: "Apa arti angka nol di tengah seperti 1.042?", a: "Artinya ada nol ratusan, tetapi tempatnya tetap terjaga." }],
  },
  "rounding-roller-10-100": {
    concept: "Pembulatan menyederhanakan bilangan ke puluhan atau ratusan terdekat berdasarkan titik tengah (5 atau 50).",
    steps: ["Cek apakah harus dibulatkan ke 10 atau 100.", "Lihat posisi angka terhadap titik tengah.", "Jika digit kunci 5 atau lebih, bulatkan ke atas."],
    examples: ["47 → 50 (ke puluhan).", "340 → 300 (ke ratusan)."],
    faqs: [{ q: "Bagaimana membulatkan 35 ke puluhan?", a: "Sesuai aturan standar, 35 dibulatkan ke atas menjadi 40." }],
  },
  "even-odd-sorter": {
    concept: "Bilangan genap berakhiran 0, 2, 4, 6, atau 8; bilangan ganjil berakhiran 1, 3, 5, 7, atau 9.",
    steps: ["Lihat digit terakhir (satuan) saja.", "Masukkan angka ke keranjang Genap atau Ganjil.", "Pertahankan rentetan jawaban benar."],
    examples: ["128 genap (berakhir 8).", "375 ganjil (berakhir 5)."],
    faqs: [{ q: "Apakah nol genap atau ganjil?", a: "Nol adalah genap karena habis dibagi 2." }],
  },
  "repeating-patterns-builder": {
    concept: "Pola berulang tersusun dari satu inti pola yang terus diulang dengan urutan sama.",
    steps: ["Cari titik di mana pola mulai berulang.", "Pisahkan inti polanya.", "Isi bentuk atau angka yang hilang."],
    examples: ["ABAB: merah, biru, merah, biru, ? → merah."],
    faqs: [{ q: "Apa cara tercepat menyelesaikannya?", a: "Ucapkan polanya dengan lantang untuk merasakan irama perulangan." }],
  },
  "growing-number-patterns": {
    concept: "Deret bertumbuh mengikuti aturan tetap berupa penjumlahan atau perkalian antar suku berurutan.",
    steps: ["Hitung selisih atau rasio antar suku yang berdekatan.", "Uji aturan tersebut minimal dua kali.", "Prediksi angka berikutnya."],
    examples: ["3, 7, 11, 15 → aturan +4, berikutnya 19."],
    faqs: [{ q: "Bagaimana jika selisihnya berubah?", a: "Cek apakah tiap suku dikalikan (misalnya ×2 atau ×3)." }],
  },

  // Tahap 4
  "arrays-repeated-addition": {
    concept: "Susunan persegi panjang berisi baris dan kolom menghubungkan penjumlahan berulang dengan perkalian.",
    steps: ["Baca jumlah baris dan kolom yang diminta.", "Bangun kisi pada papan.", "Bandingkan penjumlahan berulang dengan hasil kali."],
    examples: ["3 baris isi 4 = 4 + 4 + 4 = 3 × 4 = 12."],
    faqs: [{ q: "Jika kisi diputar, apakah total berubah?", a: "Tidak: 3 × 4 dan 4 × 3 sama-sama 12 kotak." }],
  },
  "multiplication-arena": {
    concept: "Kelancaran tabel perkalian mempermudah pemahaman pecahan, pembagian, dan aljabar.",
    steps: ["Baca soal perkalian.", "Pilih hasil kali yang tepat.", "Naik level seiring bertambahnya kesulitan."],
    examples: ["7 × 8 = 56.", "9 × 6 = 54."],
    faqs: [{ q: "Ada trik cepat perkalian 9?", a: "Jumlah digit hasil 9×1 hingga 9×10 selalu 9 (contoh: 5+4=9)." }],
  },
  "equal-sharing-division": {
    concept: "Pembagian sama rata berarti mendistribusikan total benda secara adil ke beberapa kelompok.",
    steps: ["Bagikan benda satu per satu ke tiap keranjang.", "Berhenti saat semua benda habis.", "Jumlah dalam satu keranjang adalah hasil baginya."],
    examples: ["12 ÷ 3 = 4 benda per keranjang."],
    faqs: [{ q: "Bagaimana memeriksa pembagian?", a: "Kalikan hasil bagi × pembagi: 4 × 3 = 12." }],
  },
  "division-with-remainders": {
    concept: "Saat bilangan tidak habis dibagi, kelebihan yang tidak cukup membentuk satu kelompok penuh disebut sisa.",
    steps: ["Buat kelompok sama rata sebanyak mungkin.", "Hitung benda yang tersisa di luar.", "Masukkan hasil bagi dan sisanya."],
    examples: ["14 ÷ 4 = 3 sisa 2 (karena 4×3 + 2 = 14)."],
    faqs: [{ q: "Bisakah sisa lebih besar dari pembagi?", a: "Tidak, sisa selalu lebih kecil daripada pembagi." }],
  },
  "factors-multiples-primes": {
    concept: "Faktor membagi habis suatu bilangan; kelipatan adalah hasil kalinya; bilangan prima hanya memiliki faktor 1 dan dirinya sendiri.",
    steps: ["Baca apakah soal meminta faktor, kelipatan, atau bilangan prima.", "Periksa ke-12 ubin.", "Pilih seluruh jawaban yang benar."],
    examples: ["Faktor dari 12: 1, 2, 3, 4, 6, 12.", "Prima: 2, 3, 5, 7, 11."],
    faqs: [{ q: "Apakah 1 termasuk bilangan prima?", a: "Tidak, karena 1 hanya punya satu faktor." }],
  },

  // Tahap 5
  "visual-equivalent-fractions": {
    concept: "Pecahan senilai menunjukkan jumlah yang sama meskipun pembilang dan penyebutnya berbeda.",
    steps: ["Perhatikan bagian berwarna pada model acuan.", "Warnai porsi yang sama pada lingkaran kedua.", "Pastikan kedua pecahan bernilai sama."],
    examples: ["1/2 = 2/4 = 3/6."],
    faqs: [{ q: "Bagaimana membuat pecahan senilai?", a: "Kalikan atau bagi pembilang dan penyebut dengan angka bukan nol yang sama." }],
  },
  "comparing-ordering-fractions": {
    concept: "Garis bilangan 0 sampai 1 menunjukkan secara visual pecahan mana yang lebih kecil, lebih besar, atau sama.",
    steps: ["Perkirakan posisi pecahan dekat 0, 1/2, atau 1.", "Bandingkan lewat penyebut yang sama.", "Tempatkan atau urutkan dengan tepat."],
    examples: ["1/4 < 1/2 < 3/4."],
    faqs: [{ q: "Jika pembilang sama, mana yang lebih besar?", a: "Yang berpenyebut lebih kecil karena tiap potongannya lebih besar." }],
  },
  "adding-subtracting-fractions": {
    concept: "Pecahan berpenyebut sama dijumlahkan atau dikurangkan langsung pada bagian pembilangnya.",
    steps: ["Lihat bagian yang sudah diwarnai pada batang.", "Tambahkan atau kurangi sesuai soal.", "Tulis hasil dengan penyebut yang sama."],
    examples: ["2/5 + 1/5 = 3/5.", "5/6 − 2/6 = 3/6 = 1/2."],
    faqs: [{ q: "Bagaimana jika penyebutnya berbeda?", a: "Ubah dulu ke pecahan senilai dengan penyebut sama." }],
  },
  "mixed-improper-fractions": {
    concept: "Pecahan biasa tak murni memiliki pembilang ≥ penyebut dan dapat ditulis sebagai pecahan campuran (bilangan bulat + pecahan).",
    steps: ["Hitung bilangan bulat utuh dan sisa potongannya.", "Untuk mengubah ke pecahan biasa: (bulat × penyebut) + pembilang.", "Konfirmasi kesetaraannya."],
    examples: ["7/4 = 1 3/4.", "2 1/3 = 7/3."],
    faqs: [{ q: "Cara mengubah pecahan biasa ke campuran?", a: "Bagi pembilang dengan penyebut: hasil = bulat, sisa = pembilang baru." }],
  },
  "fractions-of-a-group": {
    concept: "Menghitung pecahan dari kelompok berarti membagi total sama rata lalu mengambil sebanyak pembilang.",
    steps: ["Hitung jumlah total benda.", "Bagi dengan penyebut.", "Pilih jumlah benda sesuai hasil perkalian dengan pembilang."],
    examples: ["2/3 dari 12 = (12 ÷ 3) × 2 = 8."],
    faqs: [{ q: "Mengapa dibagi penyebut dulu?", a: "Untuk menemukan besar satu bagian pecahan satuan." }],
  },

  // Tahap 6
  "decimals-grid-rounding": {
    concept: "Pada kisi 10×10, satu kolom bernilai satu persepuluh (0,1) dan satu kotak kecil bernilai satu perseratus (0,01).",
    steps: ["Warnai kolom persepuluhan dan kotak perseratusan.", "Untuk membulatkan ke persepuluhan, cek digit perseratusan.", "Periksa hasilnya."],
    examples: ["0,34 = 3 kolom + 4 kotak kecil (dibulatkan: 0,3)."],
    faqs: [{ q: "Lebih besar 0,4 atau 0,38?", a: "0,4 sama dengan 0,40 sehingga lebih besar dari 0,38." }],
  },
  "fractions-decimals-percents-match": {
    concept: "Pecahan, desimal, dan persen adalah tiga cara berbeda menulis bagian dari keseluruhan.",
    steps: ["Pilih satu nilai acuan.", "Konversikan antar /100, koma desimal, dan %.", "Cocokkan ketiga bentuk senilainya."],
    examples: ["1/4 = 0,25 = 25%.", "3/5 = 0,6 = 60%."],
    faqs: [{ q: "Cara mengubah desimal ke persen?", a: "Kalikan 100 atau geser koma dua digit ke kanan." }],
  },
  "ratios-proportions-balance": {
    concept: "Dua rasio membentuk proporsi jika kedua suku dikalikan atau dibagi dengan faktor yang sama.",
    steps: ["Amati rasio lengkap di satu sisi neraca.", "Cari faktor pengali ke sisi lainnya.", "Isi suku yang hilang agar seimbang."],
    examples: ["2 : 3 = 6 : ? → faktor ×3, jadi 9."],
    faqs: [{ q: "Apa aturan perkalian silang?", a: "Pada a:b = c:d, selalu berlaku a×d = b×c." }],
  },
  "percent-of-a-number-hunt": {
    concept: "Acuan cepat seperti 10% (÷10), 25% (÷4), dan 50% (÷2) mempercepat hitung persentase.",
    steps: ["Cari titik acuan terdekat pada batang 0%–100%.", "Gabungkan bagian mudah seperti 10% dan 5%.", "Pilih nilai tepat."],
    examples: ["15% dari 200 = 10% (20) + 5% (10) = 30."],
    faqs: [{ q: "Apakah 20% dari 50 sama dengan 50% dari 20?", a: "Ya! Keduanya bernilai tepat 10." }],
  },
  "percent-change-discounts-shop": {
    concept: "Diskon mengurangi harga awal sedangkan kenaikan menambah harga sesuai persentasenya.",
    steps: ["Hitung besar diskon atau kenaikan terlebih dahulu.", "Kurangkan (diskon) atau tambahkan (kenaikan) ke harga awal.", "Konfirmasi harga akhir."],
    examples: ["Rp100.000 diskon 25% → −Rp25.000 = Rp75.000."],
    faqs: [{ q: "Diskon 20% lalu naik 20% apakah kembali ke harga awal?", a: "Tidak: 100 → 80 → 96, karena persen kedua dihitung dari 80." }],
  },
};
