import type { MathPuzzleMeta } from "@/lib/puzzles-catalog";

export const ID_PUZZLE_CATEGORIES: Record<string, string> = {
  "Classic Math Puzzle": "Teka-teki Matematika Klasik",
  "Mental Math": "Hitung Cepat",
  "Scientific Logic": "Logika Ilmiah",
  "Financial Puzzles": "Teka-teki Keuangan",
};

interface StaticPuzzleId {
  title: string;
  prompt: string;
  hint: string;
  explanation: string;
}

const ID_STATIC_PUZZLES: Record<string, StaticPuzzleId> = {
  "classic-24-game": {
    title: "Permainan 24",
    prompt:
      "Gunakan angka 3, 3, 8, dan 8 masing-masing tepat satu kali dengan +, -, ×, ÷, dan tanda kurung untuk menghasilkan 24. Masukkan ekspresi yang valid.",
    hint: "Coba bagi 8 dengan pecahan bernilai 1/3 yang dibuat dari angka lainnya.",
    explanation: "8 ÷ (3 - 8 ÷ 3) = 8 ÷ (1 / 3) = 24.",
  },
  "classic-1089-number-trick": {
    title: "Trik Angka 1089",
    prompt:
      "Pilih bilangan tiga digit yang digit pertama dan terakhirnya berselisih minimal 2. Balik urutannya, kurangkan yang kecil dari yang besar, balik hasilnya (pertahankan nol di depan), lalu jumlahkan. Berapa hasil yang selalu diperoleh?",
    hint: "Coba dengan 532: 532 - 235 = 297, lalu jumlahkan 297 + 792.",
    explanation: "Selisihnya selalu 99×k (misalnya 297) dan jika ditambah kebalikannya 792 hasilnya selalu 1089.",
  },
  "classic-magic-square": {
    title: "Lengkapi Persegi Ajaib",
    prompt:
      "Masukkan angka tengah yang hilang agar setiap baris, kolom, dan diagonal pada persegi ajaib 3 × 3 [8 1 6 · 3 ? 7 · 4 9 2] memiliki jumlah yang sama.",
    hint: "Baris pertama 8 + 1 + 6 = 15; buat juga 3 + ? + 7 berjumlah 15.",
    explanation: "Setiap garis berjumlah 15, jadi 15 - (3 + 7) = 5.",
  },
  "classic-tower-of-hanoi": {
    title: "Menara Hanoi: Langkah Minimum",
    prompt:
      "Pindahkan tumpukan 5 cakram dari tiang pertama ke tiang ketiga. Pindahkan satu cakram setiap kali dan jangan pernah menaruh cakram besar di atas cakram kecil. Berapa jumlah langkah minimumnya?",
    hint: "Gunakan rumus rekursif 2^n - 1 untuk n = 5.",
    explanation: "2⁵ - 1 = 32 - 1 = 31 langkah minimum.",
  },
  "classic-wolf-goat-cabbage": {
    title: "Serigala, Kambing, dan Kubis",
    prompt:
      "Seorang petani harus menyeberangi sungai bersama serigala, kambing, dan kubis. Perahu hanya memuat petani dan satu barang. Serigala tidak boleh ditinggal berdua dengan kambing, dan kambing tidak boleh ditinggal berdua dengan kubis. Berapa jumlah penyeberangan satu arah paling sedikit?",
    hint: "Kamu harus membawa kambing kembali satu kali setelah mengantar penumpang kedua ke seberang.",
    explanation: "1) Kambing→ 2) Kosong← 3) Serigala→ 4) Kambing← 5) Kubis→ 6) Kosong← 7) Kambing→ = 7 penyeberangan.",
  },
  "classic-bridge-and-torch": {
    title: "Jembatan dan Obor",
    prompt:
      "Empat orang harus menyeberangi jembatan di malam hari dengan waktu tempuh 1, 2, 7, dan 10 menit. Maksimal dua orang berjalan bersama membawa satu obor, mengikuti kecepatan yang paling lambat. Berapa waktu total minimum dalam menit?",
    hint: "Biarkan dua orang terlambat (7 dan 10 menit) menyeberang bersama agar waktu mereka bertumpuk.",
    explanation: "(1&2 pergi: 2) + (1 kembali: 1) + (7&10 pergi: 10) + (2 kembali: 2) + (1&2 pergi: 2) = 17 menit.",
  },
  "classic-monty-hall": {
    title: "Paradoks Monty Hall",
    prompt:
      "Ada 3 pintu: satu berisi hadiah dan dua berisi kambing. Kamu memilih satu pintu, pembawa acara membuka satu pintu kalah, lalu menawarkan untuk berpindah pilihan. Berapa persen peluang menang jika berpindah (dibulatkan dua desimal)?",
    hint: "Pilihan awal hanya punya peluang 1/3; sisa peluang 2/3 berpindah ke pintu tertutup lainnya.",
    explanation: "Dengan berpindah, kamu menang setiap kali pilihan awal adalah kambing (2 dari 3 kasus) = 2/3 ≈ 66,67%.",
  },
  "classic-birthday-paradox": {
    title: "Paradoks Hari Ulang Tahun",
    prompt:
      "Dengan asumsi 365 hari berpeluang sama dan mengabaikan tahun kabisat, berapa jumlah minimum orang dalam kelompok agar peluang setidaknya dua orang berulang tahun di hari yang sama melebihi 50%?",
    hint: "Hitung 1 - (365/365 × 364/365 × ... × (365 - n + 1)/365) > 0,5.",
    explanation: "Dengan n = 23 orang terdapat 253 pasangan sehingga peluangnya mencapai sekitar 50,73%.",
  },
  "classic-handshake-problem": {
    title: "Masalah Jabat Tangan",
    prompt:
      "Ada sepuluh tamu di sebuah pesta. Setiap pasang tamu berjabat tangan tepat satu kali. Berapa total jabat tangan yang terjadi?",
    hint: "Gunakan rumus n(n - 1) / 2.",
    explanation: "10 × 9 / 2 = 45 jabat tangan berbeda.",
  },
  "classic-painted-cube": {
    title: "Kubus yang Dicat",
    prompt:
      "Sebuah kubus besar tersusun dari 3 × 3 × 3 kubus kecil. Bagian luarnya dicat lalu dibongkar. Berapa banyak kubus kecil yang terkena cat tepat pada satu sisi?",
    hint: "Hitung kotak tengah di setiap sisi luar menggunakan rumus 6(n - 2)².",
    explanation: "Untuk n = 3: 6 × (3 - 2)² = 6 × 1 = 6 kubus kecil dengan tepat satu sisi bercat.",
  },
  "classic-water-jug": {
    title: "Kendi Air 3 dan 5 Liter",
    prompt:
      "Kamu memiliki kendi tanpa skala ukuran 3 liter dan 5 liter serta air tak terbatas. Berapa takaran tepat (dalam liter) yang dapat kamu ukur di dalam kendi 5 liter?",
    hint: "Isi kendi 5 L, tuang 3 L ke kendi 3 L (sisa 2 L), kosongkan kendi 3 L, pindahkan 2 L, isi lagi kendi 5 L, lalu penuhi kendi 3 L.",
    explanation: "Menuang 1 liter dari kendi 5 L yang penuh ke kendi 3 L (yang sudah berisi 2 L) menyisakan tepat 4 liter.",
  },
  "classic-two-eggs-100-floors": {
    title: "Dua Telur dan 100 Lantai",
    prompt:
      "Kamu memiliki dua telur identik dan gedung 100 lantai. Telur bisa pecah atau tetap utuh saat dijatuhkan. Berapa jumlah lemparan minimum pada skenario terburuk untuk memastikan lantai tertinggi yang aman?",
    hint: "Cari bilangan n terkecil sehingga n(n + 1) / 2 ≥ 100.",
    explanation: "14 + 13 + 12 + ... + 1 = 105 ≥ 100, jadi 14 lemparan selalu cukup.",
  },
  "classic-gauss-sum-1-to-100": {
    title: "Jumlah dari 1 sampai 100",
    prompt: "Berapa jumlah seluruh bilangan bulat dari 1 hingga 100 termasuk 1 dan 100?",
    hint: "Pasangkan 1 + 100, 2 + 99, 3 + 98, ..., 50 + 51.",
    explanation: "Terdapat 50 pasangan yang masing-masing berjumlah 101: 50 × 101 = 5050.",
  },
  "classic-fibonacci-next-number": {
    title: "Deret Fibonacci",
    prompt: "Setiap suku adalah jumlah dua suku sebelumnya. Angka berapa berikutnya: 1, 1, 2, 3, 5, 8, 13, ?",
    hint: "Jumlahkan dua suku terakhir yang terlihat: 8 dan 13.",
    explanation: "8 + 13 = 21.",
  },
  "classic-chessboard-squares": {
    title: "Berapa Banyak Persegi pada Papan Catur?",
    prompt:
      "Hitung semua persegi dengan ukuran berapa pun pada papan catur standar 8 × 8, bukan hanya petak 1 × 1. Berapa total perseginya?",
    hint: "Jumlahkan 1² + 2² + 3² + ... + 8².",
    explanation: "64 + 49 + 36 + 25 + 16 + 9 + 4 + 1 = 204 persegi.",
  },
  "classic-chocolate-bar-breaks": {
    title: "Mematahkan Batang Cokelat",
    prompt:
      "Sebatang cokelat memiliki 5 × 4 petak. Kamu hanya boleh mematahkan satu potongan setiap kali tanpa menumpuk. Berapa jumlah patahan minimum untuk memisahkan seluruh 20 petak?",
    hint: "Setiap satu patahan menambah jumlah potongan terpisah tepat sebanyak 1.",
    explanation: "Dari 1 batang utuh menjadi 20 petak terpisah dibutuhkan 20 - 1 = 19 patahan.",
  },
  "classic-clock-angle-315": {
    title: "Sudut Jarum Jam pada 3:15",
    prompt:
      "Tepat pukul 3:15, berapa derajat sudut terkecil antara jarum jam dan jarum menit?",
    hint: "Jarum menit menunjuk 90°, sedangkan jarum jam sudah bergerak seperempat jam melewati angka 3.",
    explanation: "Jarum jam = 3 × 30° + 15 × 0,5° = 97,5°. Sudut = |97,5° - 90°| = 7,5°.",
  },
  "classic-konigsberg-bridges": {
    title: "Tujuh Jembatan Königsberg",
    prompt:
      "Pada peta klasik Königsberg (derajat ganjil: 3, 3, 3, 5), berapa wilayah daratan yang terhubung dengan jumlah jembatan ganjil?",
    hint: "Lintasan Euler hanya mengizinkan maksimal 2 wilayah berderajat ganjil (awal dan akhir).",
    explanation: "Keempat wilayah memiliki derajat ganjil (3, 3, 3, 5), membuktikan tidak ada satu rute tunggal yang melewati setiap jembatan tepat sekali.",
  },
  "classic-nim-winning-move": {
    title: "Permainan Nim: Cari Langkah Menang",
    prompt:
      "Tiga tumpukan berisi 3, 4, dan 5 batu. Kamu jalan duluan. Agar lawan berada dalam posisi kalah dengan hanya mengambil batu dari tumpukan 3, berapa batu yang harus kamu ambil?",
    hint: "Hitung nim-sum XOR: kita ingin x ⊕ 4 ⊕ 5 = 0.",
    explanation: "4 ⊕ 5 = 1, jadi tumpukan 3 harus disisakan 1 batu: ambil 3 - 1 = 2 batu.",
  },
  "classic-100-doors": {
    title: "Teka-teki 100 Pintu",
    prompt:
      "Ada 100 pintu tertutup. Siswa 1 membalik kondisi setiap pintu; siswa 2 setiap pintu kelipatan 2; siswa 3 setiap pintu kelipatan 3, dan seterusnya hingga siswa 100. Berapa pintu yang akhirnya tetap terbuka?",
    hint: "Hanya pintu dengan jumlah pembagi (faktor) ganjil yang tetap terbuka.",
    explanation: "Hanya bilangan kuadrat sempurna (1², 2², ..., 10²) yang punya pembagi ganjil: 10 pintu.",
  },
  "viral-pemdas-8-2-2-2": {
    title: "Tantangan Viral 8 ÷ 2(2 + 2)",
    prompt:
      "Mengikuti urutan operasi modern standar (tanda kurung, lalu perkalian dan pembagian dari kiri ke kanan), berapa nilai tepat dari: 8 ÷ 2(2 + 2) = ?",
    hint: "Sederhanakan kurung terlebih dahulu menjadi 8 ÷ 2 × 4, lalu kerjakan dari kiri ke kanan.",
    explanation: "Langkah 1: (2 + 2) = 4 → 8 ÷ 2 × 4. Langkah 2: 8 ÷ 2 = 4. Langkah 3: 4 × 4 = 16.",
  },
  "viral-bat-and-ball": {
    title: "Teka-teki Pemukul dan Bola ($1,10)",
    prompt:
      "Harga pemukul dan bola total $1,10. Harga pemukul tepat $1,00 lebih mahal daripada bola. Berapa sen harga bola?",
    hint: "Jika harga bola 10¢, maka pemukul $1,10 dan totalnya menjadi $1,20 — terlalu besar!",
    explanation: "Misalkan harga bola x sen: x + (x + 100) = 110 → 2x = 10 → x = 5 sen ($0,05), pemukul = $1,05.",
  },
  "viral-father-son-age": {
    title: "Teka-teki Setengah Umur",
    prompt: "Ketika Sara berumur 6 tahun, adiknya setengah dari umurnya. Sekarang Sara berumur 40 tahun. Berapa umur adiknya?",
    hint: "Selisih umur tidak pernah berubah: hitung selisihnya saat Sara berumur 6 tahun.",
    explanation: "Langkah 1: saat Sara 6 tahun, adiknya 3 tahun (selisih = 3 tahun). Langkah 2: 40 − 3 = 37 tahun.",
  },
  "viral-smart-pattern-add": {
    title: "Pola Tersembunyi",
    prompt: "Pecahkan pola viral ini dengan aturan yang konsisten: 1 + 4 = 5, 2 + 5 = 12, 3 + 6 = 21, ..., 8 + 11 = ?",
    hint: "Perhatikan pola a + (a × b), atau jumlahkan baris yang hilang (4+7=32, 5+8=45, 6+9=60, 7+10=77) ke total berjalan!",
    explanation: "Aturan: a + (a × b) = a(b + 1). Cek: 1×5=5, 2×6=12, 3×7=21. Untuk 8 + 11: 8 + (8 × 11) = 96.",
  },
  "viral-lily-pad-lake": {
    title: "Jebakan Teratai yang Berlipat Ganda",
    prompt:
      "Rumpun teratai menggandakan luasnya setiap hari. Jika butuh 48 hari untuk menutupi seluruh danau, pada hari ke berapa teratai menutupi tepat setengah danau?",
    hint: "Mundur satu hari dari hari ke-48 alih-alih membagi 48 dengan 2.",
    explanation: "Karena luasnya berlipat ganda tiap hari, setengah danau berubah menjadi penuh keesokan harinya: 48 − 1 = hari ke-47.",
  },
};

type TemplateDef = {
  title: string;
  prompt: (...a: string[]) => string;
  hint: (...a: string[]) => string;
  explanation: (...a: string[]) => string;
};

const ID_TEMPLATES: Record<string, TemplateDef> = {
  "mental-next-number": {
    title: "Temukan Angka Berikutnya",
    prompt: (seq) => `Angka berapa yang melanjutkan deret berikut? ${seq} -> ?`,
    hint: (d) => `Perhatikan selisih tetap yang ditambahkan di setiap langkah (+${d}).`,
    explanation: (last, d, ans) => `Setiap langkah ditambah ${d}: ${last} + ${d} = ${ans}.`,
  },
  "mental-multiplication-sequence": {
    title: "Lengkapi Deret Perkalian",
    prompt: (seq) => `Angka berapa yang menggantikan tanda tanya? ${seq} -> ?`,
    hint: (r) => `Setiap suku dikalikan dengan ${r} untuk mendapat suku berikutnya.`,
    explanation: (last, r, ans) => `Kalikan suku sebelumnya dengan ${r}: ${last} × ${r} = ${ans}.`,
  },
  "mental-missing-number": {
    title: "Cari Angka yang Hilang",
    prompt: (a, b) => `Angka berapa yang membuat persamaan ini benar? ${a} + ? = ${b}`,
    hint: (a, b) => `Kurangkan ${a} dari ${b}.`,
    explanation: (a, b, ans) => `${b} - ${a} = ${ans}.`,
  },
  "mental-percent-of-number": {
    title: "Hitung Persentase di Luar Kepala",
    prompt: (pct, n) => `Berapa ${pct}% dari ${n}?`,
    hint: (pct, n) => `Cari 1% dari ${n} (${Number(n) / 100}) lalu kalikan dengan ${pct}.`,
    explanation: (pct, n, ans) => `(${pct} / 100) × ${n} = ${ans}.`,
  },
  "finance-discount-price": {
    title: "Cari Harga Setelah Diskon",
    prompt: (p, d) => `Sebuah barang berharga ${p} dan mendapat diskon ${d}%. Berapa harga akhirnya?`,
    hint: (p, d) => `Kalikan ${p} dengan (1 - ${d}/100) atau kurangkan ${d}% dari ${p}.`,
    explanation: (p, d, ans) => `${p} × (1 - ${d}/100) = ${ans}.`,
  },
  "finance-compound-interest": {
    title: "Pecahkan Masalah Bunga Majemuk",
    prompt: (p, r, t) =>
      `Investasi sebesar ${p} tumbuh ${r}% per tahun selama ${t} tahun dengan pemajemukan tahunan. Berapa nilai akhirnya?`,
    hint: (p, r, t) => `Gunakan A = P × (1 + r/100)^t = ${p} × (1 + ${r}/100)^${t}.`,
    explanation: (p, r, t, ans) => `${p} × (1 + ${r}/100)^${t} = ${ans}.`,
  },
  "finance-price-before-vat": {
    title: "Cari Harga Sebelum PPN",
    prompt: (tot, vat) => `Total sebesar ${tot} sudah termasuk PPN ${vat}%. Berapa harga dasar sebelum pajak?`,
    hint: (tot, vat) => `Bagi total ${tot} dengan (1 + ${vat}/100).`,
    explanation: (tot, vat, ans) => `${tot} ÷ (1 + ${vat}/100) = ${ans}.`,
  },
  "science-average-speed": {
    title: "Hitung Kecepatan Rata-rata",
    prompt: (d, t) => `Sebuah kendaraan menempuh jarak ${d} km dalam ${t} jam. Berapa kecepatan rata-ratanya dalam km/jam?`,
    hint: () => "Kecepatan rata-rata sama dengan jarak total dibagi waktu total.",
    explanation: (d, t, ans) => `${d} ÷ ${t} = ${ans} km/jam.`,
  },
  "science-density": {
    title: "Hitung Massa Jenis Bahan",
    prompt: (m, v) => `Sebuah sampel bermassa ${m} g dan bervolume ${v} cm³. Berapa massa jenisnya dalam g/cm³?`,
    hint: () => "Massa jenis = massa ÷ volume.",
    explanation: (m, v, ans) => `${m} ÷ ${v} = ${ans} g/cm³.`,
  },
  "science-doubling": {
    title: "Teka-teki Pertumbuhan Ganda",
    prompt: (start, h) =>
      `Kultur bermula dari ${start} sel dan membelah menjadi dua kali lipat setiap jam. Berapa jumlah sel setelah ${h} jam?`,
    hint: (start, h) => `Kalikan ${start} dengan 2^${h}.`,
    explanation: (start, h, ans) => `${start} × 2^${h} = ${ans} sel.`,
  },
};

export function localizeIndonesianPuzzle(puzzle: MathPuzzleMeta): MathPuzzleMeta {
  const category = ID_PUZZLE_CATEGORIES[puzzle.category] || puzzle.category;
  const direct = ID_STATIC_PUZZLES[puzzle.slug];
  if (direct) {
    return { ...puzzle, ...direct, category };
  }
  const prefix = puzzle.slug.replace(/-\d{2}$/, "");
  const tpl = ID_TEMPLATES[prefix];
  if (!tpl) {
    return { ...puzzle, category };
  }
  const nums: string[] = puzzle.prompt.replace(/,/g, "").match(/\d+(?:\.\d+)?/g) ?? [];
  const [n0 = "", n1 = "", n2 = "", n3 = ""] = nums;

  if (prefix === "mental-next-number" && nums.length >= 4) {
    const seq = nums.slice(0, 4).join(" -> ");
    const d = String(Number(n1) - Number(n0));
    return {
      ...puzzle,
      title: tpl.title,
      category,
      prompt: tpl.prompt(seq),
      hint: tpl.hint(d),
      explanation: tpl.explanation(n3, d, puzzle.answer),
    };
  }
  if (prefix === "mental-multiplication-sequence" && nums.length >= 4) {
    const seq = nums.slice(0, 4).join(" -> ");
    const r = String(Number(n1) / Number(n0));
    return {
      ...puzzle,
      title: tpl.title,
      category,
      prompt: tpl.prompt(seq),
      hint: tpl.hint(r),
      explanation: tpl.explanation(n3, r, puzzle.answer),
    };
  }
  if (prefix === "finance-compound-interest" && nums.length >= 3) {
    return {
      ...puzzle,
      title: tpl.title,
      category,
      prompt: tpl.prompt(n0, n1, n2),
      hint: tpl.hint(n0, n1, n2),
      explanation: tpl.explanation(n0, n1, n2, puzzle.answer),
    };
  }
  if (nums.length >= 2) {
    return {
      ...puzzle,
      title: tpl.title,
      category,
      prompt: tpl.prompt(n0, n1),
      hint: tpl.hint(n0, n1),
      explanation: tpl.explanation(n0, n1, puzzle.answer),
    };
  }
  return { ...puzzle, title: tpl.title, category };
}
