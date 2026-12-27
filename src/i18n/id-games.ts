import type { GameTranslation } from "@/i18n/games-copy";

export const ID_GAMES_ALL: Record<string, GameTranslation> = {
  // 20 Permainan Klasik & Arkade
  "2048": {
    title: "2048",
    category: "Strategi",
    description: "Geser dan gabungkan ubin berpangkat dua menggunakan tombol panah atau kontrol layar.",
  },
  "number-sequences": {
    title: "Deret Angka",
    category: "Logika & Matematika",
    description: "Temukan pola deret aritmatika, geometri, kuadrat, dan Fibonacci.",
  },
  "make-24": {
    title: "Buat Angka 24",
    category: "Hitung Cepat",
    description: "Susun tepat angka 24 dari empat bilangan yang diberikan menggunakan +, -, ×, ÷.",
  },
  "tower-of-hanoi": {
    title: "Menara Hanoi",
    category: "Teka-teki Klasik",
    description: "Pindahkan seluruh cakram antar tiga tiang tanpa menaruh cakram besar di atas cakram kecil.",
  },
  "tic-tac-toe": {
    title: "Tic-Tac-Toe",
    category: "Strategi Papan",
    description: "Bermain melawan lawan taktis atau teman di satu perangkat yang sama.",
  },
  "memory-match": {
    title: "Cocok Memori Matematika",
    category: "Fokus",
    description: "Cocokkan seluruh pasangan simbol matematika dengan jumlah langkah paling sedikit.",
  },
  sudoku: {
    title: "Sudoku",
    category: "Logika Kotak",
    description: "Isi papan 9×9 tanpa mengulang angka pada baris, kolom, atau kotak 3×3.",
  },
  minesweeper: {
    title: "Minesweeper",
    category: "Deduksi",
    description: "Buka semua petak aman dengan membaca petunjuk jumlah ranjau di sekitarnya.",
  },
  chess: {
    title: "Catur",
    category: "Strategi Papan",
    description: "Permainan catur klasik penuh strategi di atas papan 8×8.",
  },
  "eight-ball-pool": {
    title: "Biliar 8-Bola",
    category: "Arkade Olahraga",
    description: "Sudut tembakan presisi, efek putaran bola, dan fisika pantulan yang realistis.",
  },
  "basketball-shootout": {
    title: "Adu Tembak Basket",
    category: "Arkade Olahraga",
    description: "Tantangan memasukkan bola ke ring sebanyak mungkin melawan waktu.",
  },
  "table-tennis-rally": {
    title: "Reli Tenis Meja",
    category: "Arkade Olahraga",
    description: "Pertandingan ping-pong cepat melawan lawan komputer.",
  },
  "soccer-penalty": {
    title: "Adu Penalti Sepak Bola",
    category: "Arkade Olahraga",
    description: "Arahkan tendangan dari titik penalti untuk menaklukkan penjaga gawang.",
  },
  "15-puzzle": {
    title: "Teka-teki 15",
    category: "Ubin Geser",
    description: "Susun kembali ubin angka 1 sampai 15 ke urutan yang benar.",
  },
  wordle: {
    title: "Tebak Kata",
    category: "Kosakata",
    description: "Temukan kata tersembunyi hanya dalam enam percobaan.",
  },
  "math-sprint": {
    title: "Sprint Matematika",
    category: "Aritmatika",
    description: "Latihan hitung cepat melawan batas waktu.",
  },
  crossword: {
    title: "Teka-teki Silang Mini",
    category: "Logika Kata",
    description: "Permainan kata cepat dengan petunjuk ringkas pada kotak mini.",
  },
  mahjong: {
    title: "Pasangan Mahjong",
    category: "Mencocokkan Ubin",
    description: "Bersihkan papan dengan memasangkan ubin identik yang masih terbuka.",
  },
  "color-match": {
    title: "Cocok Warna",
    category: "Fokus",
    description: "Tes konsentrasi cepat berbasis efek Stroop.",
  },
  "iq-test": {
    title: "Kuis Logika IQ",
    category: "Penalaran",
    description: "Kuis singkat pengenalan pola dan penalaran spasial.",
  },

  // Tahap 1: Konsep Bilangan Awal
  "counting-basket-20": {
    title: "Berhitung sampai 20",
    category: "Permainan Matematika Interaktif",
    description: "Tarik atau ketuk buah, kerang, dan bintang ke dalam keranjang memakai bingkai sepuluh untuk berhitung sampai 20.",
  },
  "number-sequence-path-120": {
    title: "Jalur Angka sampai 120",
    category: "Permainan Matematika Interaktif",
    description: "Isi angka yang hilang pada batu loncatan jalur taman dari 1 sampai 120.",
  },
  "skip-counting-hopper": {
    title: "Hitung Loncat: 2, 5, dan 10",
    category: "Permainan Matematika Interaktif",
    description: "Bantu katak melompat ke daun teratai yang tepat dengan pola +2, +5, atau +10.",
  },
  "number-crocodile-compare": {
    title: "Buaya Pembanding Angka",
    category: "Permainan Matematika Interaktif",
    description: "Pilih <, =, atau > agar mulut buaya selalu terbuka ke arah angka yang lebih besar.",
  },
  "ordinal-numbers-race": {
    title: "Balap Bilangan Urut",
    category: "Permainan Matematika Interaktif",
    description: "Amati garis finis dan kenali posisi setiap peserta dari ke-1 sampai ke-10.",
  },

  // Tahap 2: Nilai Tempat & Tambah/Kurang 10
  "tens-and-ones-blocks": {
    title: "Balok Puluhan dan Satuan",
    category: "Permainan Matematika Interaktif",
    description: "Susun batang puluhan dan kubus satuan untuk membentuk bilangan dua digit.",
  },
  "ordering-two-digit-numbers": {
    title: "Bandingkan & Urutkan Dua Digit",
    category: "Permainan Matematika Interaktif",
    description: "Bandingkan puluhan dan satuan lalu urutkan bilangan dari terkecil ke terbesar atau sebaliknya.",
  },
  "ocean-addition-10": {
    title: "Penjumlahan Laut sampai 10",
    category: "Permainan Matematika Interaktif",
    description: "Gabungkan kelompok ikan warna-warni untuk melatih penjumlahan sampai 10.",
  },
  "subtraction-magic-10": {
    title: "Pengurangan Ajaib sampai 10",
    category: "Permainan Matematika Interaktif",
    description: "Ketuk bola ajaib untuk menghilangkannya lalu hitung sisanya.",
  },
  "fact-families-triangle": {
    title: "Segitiga Keluarga Angka",
    category: "Permainan Matematika Interaktif",
    description: "Hubungkan fakta penjumlahan dan pengurangan yang saling berkebalikan dari tiga angka.",
  },

  // Tahap 3: Nilai Tempat 1000 & Pola
  "place-value-hundreds-thousands": {
    title: "Nilai Tempat: Ratusan & Ribuan",
    category: "Permainan Matematika Interaktif",
    description: "Bentuk dan uraikan bilangan dalam bentuk panjang memakai balok 1000, 100, 10, dan 1.",
  },
  "rounding-roller-10-100": {
    title: "Pembulatan ke 10 dan 100",
    category: "Permainan Matematika Interaktif",
    description: "Gelindingkan bola di garis lengkung untuk membulatkan ke puluhan atau ratusan terdekat.",
  },
  "even-odd-sorter": {
    title: "Penyortir Genap & Ganjil",
    category: "Permainan Matematika Interaktif",
    description: "Amati digit satuan dan masukkan angka ke keranjang genap atau ganjil.",
  },
  "repeating-patterns-builder": {
    title: "Pembuat Pola Berulang",
    category: "Permainan Matematika Interaktif",
    description: "Kenali bagian yang berulang pada bentuk dan angka berwarna lalu lengkapi bagian kosong.",
  },
  "growing-number-patterns": {
    title: "Pola Angka Bertumbuh",
    category: "Permainan Matematika Interaktif",
    description: "Tebak angka berikutnya dengan menemukan aturan penjumlahan atau perkalian.",
  },

  // Tahap 4: Perkalian & Pembagian
  "arrays-repeated-addition": {
    title: "Susunan Baris & Penjumlahan Berulang",
    category: "Permainan Matematika Interaktif",
    description: "Bangun kisi baris dan kolom untuk menghubungkan penjumlahan berulang dengan perkalian.",
  },
  "multiplication-arena": {
    title: "Arena Tabel Perkalian",
    category: "Permainan Matematika Interaktif",
    description: "Cocokkan perkalian dengan hasilnya dalam tiga tingkat kesulitan bertahap.",
  },
  "equal-sharing-division": {
    title: "Pembagian Sama Rata",
    category: "Permainan Matematika Interaktif",
    description: "Bagikan benda secara adil ke setiap keranjang untuk menemukan hasil bagi.",
  },
  "division-with-remainders": {
    title: "Pembagian Bersisa",
    category: "Permainan Matematika Interaktif",
    description: "Tentukan hasil bagi dan sisa dari kelompok sama rata serta baki sisa.",
  },
  "factors-multiples-primes": {
    title: "Faktor, Kelipatan & Bilangan Prima",
    category: "Permainan Matematika Interaktif",
    description: "Pilih bilangan prima, faktor, dan kelipatan pada papan interaktif 12 ubin.",
  },

  // Tahap 5: Pecahan
  "visual-equivalent-fractions": {
    title: "Pecahan Senilai Visual",
    category: "Permainan Matematika Interaktif",
    description: "Warnai potongan pizza dan lingkaran untuk menemukan pecahan senilai.",
  },
  "comparing-ordering-fractions": {
    title: "Bandingkan & Urutkan Pecahan",
    category: "Permainan Matematika Interaktif",
    description: "Tempatkan setiap pecahan pada garis bilangan 0 sampai 1 untuk membandingkannya.",
  },
  "adding-subtracting-fractions": {
    title: "Penjumlahan & Pengurangan Pecahan",
    category: "Permainan Matematika Interaktif",
    description: "Tambahkan atau kurangi bagian berwarna pada batang pecahan untuk menghitung secara visual.",
  },
  "mixed-improper-fractions": {
    title: "Pecahan Campuran & Biasa",
    category: "Permainan Matematika Interaktif",
    description: "Konversikan antara bilangan bulat plus sisa dan pecahan biasa secara mudah.",
  },
  "fractions-of-a-group": {
    title: "Pecahan dari Sebuah Kelompok",
    category: "Permainan Matematika Interaktif",
    description: "Pilih pecahan yang sesuai dari sekumpulan benda berwarna dan latih penyederhanaan.",
  },

  // Tahap 6: Desimal, Rasio & Persen
  "decimals-grid-rounding": {
    title: "Kisi Desimal & Pembulatan",
    category: "Permainan Matematika Interaktif",
    description: "Warnai kisi 100 kotak untuk membandingkan dan membulatkan persepuluhan serta perseratusan.",
  },
  "fractions-decimals-percents-match": {
    title: "Cocokkan Pecahan, Desimal & Persen",
    category: "Permainan Matematika Interaktif",
    description: "Pasangkan nilai setara dalam bentuk pecahan, desimal, dan persentase.",
  },
  "ratios-proportions-balance": {
    title: "Neraca Rasio & Proporsi",
    category: "Permainan Matematika Interaktif",
    description: "Seimbangkan rasio senilai pada neraca interaktif dengan mencari nilai yang hilang.",
  },
  "percent-of-a-number-hunt": {
    title: "Berburu Persen dari Angka",
    category: "Permainan Matematika Interaktif",
    description: "Gunakan batang 0% hingga 100% untuk menghitung persentase secara visual.",
  },
  "percent-change-discounts-shop": {
    title: "Toko Diskon & Perubahan Persen",
    category: "Permainan Matematika Interaktif",
    description: "Hitung harga akhir setelah diskon atau kenaikan harga dalam simulasi belanja.",
  },

  // Tahap 7: Geometri 2D/3D & Sudut
  "shape-monsters-2d": {
    title: "Monster Bangun Datar 2D",
    category: "Permainan Matematika Interaktif",
    description: "Cocokkan bangun datar dan jumlah sisinya untuk memberi makan monster yang tepat.",
  },
  "solids-explorer-3d": {
    title: "Penjelajah Bangun Ruang 3D",
    category: "Permainan Matematika Interaktif",
    description: "Cocokkan kubus, tabung, kerucut, dan limas dengan jaring-jaring 2D-nya.",
  },
  "interactive-protractor-angles": {
    title: "Busur Derajat & Sudut Interaktif",
    category: "Permainan Matematika Interaktif",
    description: "Putar sinar cahaya untuk mengukur dan membuat sudut lancip, siku-siku, serta tumpul.",
  },
  "symmetry-mirror-grid": {
    title: "Simetri & Kisi Cermin",
    category: "Permainan Matematika Interaktif",
    description: "Pantulkan ubin berwarna melewati sumbu simetri untuk melengkapi pola.",
  },
  "triangles-quadrilaterals-sorter": {
    title: "Klasifikasi Segitiga & Segi Empat",
    category: "Permainan Matematika Interaktif",
    description: "Kelompokkan segitiga dan segi empat berdasarkan sudut siku-siku serta sisi yang sama.",
  },

  // Tahap 8: Luas, Volume & Pythagoras
  "perimeter-area-grid-builder": {
    title: "Pembuat Keliling & Luas",
    category: "Permainan Matematika Interaktif",
    description: "Gambar bangun di atas kertas berpetak untuk mencapai target luas dan keliling.",
  },
  "triangle-circle-area-lab": {
    title: "Lab Luas Segitiga & Lingkaran",
    category: "Permainan Matematika Interaktif",
    description: "Hitung luas segitiga dan lingkaran menggunakan visual alas, tinggi, dan jari-jari.",
  },
  "volume-packer-3d": {
    title: "Pengisi Volume 3D",
    category: "Permainan Matematika Interaktif",
    description: "Isi balok dan tabung dengan lapisan kubus satuan untuk menentukan volumenya.",
  },
  "pythagorean-theorem-visual": {
    title: "Teorema Pythagoras Visual",
    category: "Permainan Matematika Interaktif",
    description: "Lihat pembuktian persegi secara visual dan temukan sisi miring atau sisi tegak.",
  },
  "parallel-lines-transversals": {
    title: "Garis Sejajar & Transversal",
    category: "Permainan Matematika Interaktif",
    description: "Tentukan sudut berseberangan, sehadap, dan berpelurus di antara garis sejajar.",
  },

  // Tahap 9: Waktu, Uang & Satuan
  "interactive-analog-digital-clock": {
    title: "Jam Analog & Digital",
    category: "Permainan Matematika Interaktif",
    description: "Atur jarum jam dan menit agar cocok dengan waktu digital yang ditampilkan.",
  },
  "elapsed-time-journey": {
    title: "Perjalanan Selisih Waktu",
    category: "Permainan Matematika Interaktif",
    description: "Hitung lama waktu dalam jam dan menit antara waktu mulai dan selesai.",
  },
  "counting-money-making-change": {
    title: "Hitung Uang & Kembalian",
    category: "Permainan Matematika Interaktif",
    description: "Pilih uang kertas dan koin dari laci kasir untuk memberikan kembalian yang tepat.",
  },
  "length-mass-unit-converter-game": {
    title: "Konversi Satuan Panjang & Massa",
    category: "Permainan Matematika Interaktif",
    description: "Konversikan dan bandingkan sentimeter, meter, kilometer, gram, serta kilogram.",
  },
  "capacity-temperature-lab": {
    title: "Lab Volume Cair & Suhu",
    category: "Permainan Matematika Interaktif",
    description: "Baca gelas ukur liter dan mililiter bersama termometer Celsius.",
  },

  // Tahap 10: Bilangan Bulat, Pangkat & PEMDAS
  "negative-numbers-submarine": {
    title: "Kapal Selam Bilangan Negatif",
    category: "Permainan Matematika Interaktif",
    description: "Menyelam naik dan turun pada garis bilangan vertikal untuk menghitung bilangan bulat.",
  },
  "absolute-value-distance": {
    title: "Nilai Mutlak & Jarak",
    category: "Permainan Matematika Interaktif",
    description: "Ukur jarak dari titik nol dan bandingkan nilai mutlak pada garis bilangan.",
  },
  "exponents-square-roots-tower": {
    title: "Menara Pangkat & Akar Kuadrat",
    category: "Permainan Matematika Interaktif",
    description: "Selesaikan pangkat, akar kuadrat, dan akar pangkat tiga untuk naik ke puncak menara.",
  },
  "order-of-operations-pemdas": {
    title: "Urutan Operasi (PEMDAS)",
    category: "Permainan Matematika Interaktif",
    description: "Buka kunci jembatan dengan mengikuti urutan kurung, pangkat, ×/÷, lalu +/−.",
  },
  "scientific-notation-rocket": {
    title: "Roket Notasi Ilmiah",
    category: "Permainan Matematika Interaktif",
    description: "Ubah angka sangat besar dan sangat kecil ke bentuk baku a × 10ⁿ.",
  },

  // Tahap 11: Aljabar
  "combining-like-terms": {
    title: "Menggabungkan Suku Sejenis",
    category: "Permainan Matematika Interaktif",
    description: "Kelompokkan dan jumlahkan suku sejenis untuk menyederhanakan ekspresi aljabar.",
  },
  "one-step-equations-balance": {
    title: "Neraca Persamaan Satu Langkah",
    category: "Permainan Matematika Interaktif",
    description: "Jaga keseimbangan neraca dengan operasi kebalikan untuk mencari nilai x.",
  },
  "multi-step-equations-solver": {
    title: "Penyelesaian Persamaan Banyak Langkah",
    category: "Permainan Matematika Interaktif",
    description: "Selesaikan persamaan bertanda kurung dan bervariabel di kedua sisi dengan panduan.",
  },
  "inequalities-number-line": {
    title: "Pertidaksamaan di Garis Bilangan",
    category: "Permainan Matematika Interaktif",
    description: "Gunakan titik kosong atau penuh serta arah panah untuk menggambarkan pertidaksamaan.",
  },
  "coordinate-plane-slope-finder": {
    title: "Bidang Koordinat & Gradien",
    category: "Permainan Matematika Interaktif",
    description: "Tandai titik pada empat kuadran dan hitung kemiringan garis dari rasio Δy/Δx.",
  },

  // Tahap 12: Data, Peluang & Trigonometri
  "bar-graphs-line-plots-explorer": {
    title: "Penjelajah Diagram Batang & Garis",
    category: "Permainan Matematika Interaktif",
    description: "Baca grafik statistik dan bangun diagram batang interaktif secara langsung.",
  },
  "mean-median-mode-lab": {
    title: "Lab Rata-rata, Median & Modus",
    category: "Permainan Matematika Interaktif",
    description: "Geser titik pada garis bilangan dan amati perubahan rata-rata, median, serta modus.",
  },
  "probability-spinner-dice": {
    title: "Peluang Roda Putar & Dadu",
    category: "Permainan Matematika Interaktif",
    description: "Putar roda dan lempar dadu untuk memahami konsep peluang teoretis.",
  },
  "permutations-combinations-vault": {
    title: "Brankas Permutasi & Kombinasi",
    category: "Permainan Matematika Interaktif",
    description: "Bedakan kapan urutan penting (nPr) atau tidak penting (nCr) untuk membuka brankas.",
  },
  "unit-circle-trigonometry-explorer": {
    title: "Penjelajah Lingkaran Satuan & Trigonometri",
    category: "Permainan Matematika Interaktif",
    description: "Putar sudut pada lingkaran satuan untuk mengetahui nilai tepat sin, cos, dan tan.",
  },
};
