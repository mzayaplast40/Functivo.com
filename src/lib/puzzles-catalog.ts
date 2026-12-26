import type { LocaleCode } from "@/i18n/translations";
import { localizeExtraPuzzle } from "@/i18n/puzzles-copy";

export type PuzzleCategoryId = "classic" | "finance" | "mental" | "science";

export const PUZZLE_CATEGORIES: PuzzleCategoryId[] = [
  "classic",
  "finance",
  "mental",
  "science",
];

export interface MathPuzzleMeta {
  slug: string;
  number: number;
  puzzleCategory: PuzzleCategoryId;
  title: string;
  titleAr: string;
  category: string;
  categoryAr: string;
  prompt: string;
  promptAr: string;
  answer: string;
  acceptedAnswers?: string[];
  hint: string;
  hintAr: string;
  explanation: string;
  explanationAr: string;
  fileStem: string;
  isExpression24?: boolean;
  difficulty?: "easy" | "medium" | "hard";
}

const CLASSIC_PUZZLES: MathPuzzleMeta[] = [
  {
    slug: "classic-24-game",
    number: 101,
    puzzleCategory: "classic",
    title: "The 24 Game",
    titleAr: "تحدي الرقم 24",
    category: "Classic Math Puzzle",
    categoryAr: "لغز رياضي كلاسيكي",
    prompt: "Use 3, 3, 8, and 8 exactly once each, with +, -, ×, ÷ and parentheses, to make 24. Enter one valid expression.",
    promptAr: "استخدم الأعداد 3 و3 و8 و8 مرة واحدة لكل عدد، مع الجمع والطرح والضرب والقسمة والأقواس، للوصول إلى 24. اكتب تعبيرًا حسابيًا صحيحًا.",
    answer: "8/(3-8/3)",
    acceptedAnswers: ["8/(3-8/3)", "8÷(3-8÷3)", "24"],
    hint: "Try dividing 8 by a fraction equal to 1/3 formed from the remaining numbers.",
    hintAr: "جرّب قسمة العدد 8 على كسر يساوي 1/3 مكوّن من باقي الأعداد.",
    explanation: "8 ÷ (3 - 8 ÷ 3) = 8 ÷ (1 / 3) = 24.",
    explanationAr: "8 ÷ (3 - 8 ÷ 3) = 8 ÷ (1 / 3) = 24.",
    fileStem: "classic-24-game.jpg",
    isExpression24: true,
  },
  {
    slug: "classic-1089-number-trick",
    number: 102,
    puzzleCategory: "classic",
    title: "The 1089 Number Trick",
    titleAr: "خدعة الرقم 1089",
    category: "Classic Math Puzzle",
    categoryAr: "لغز رياضي كلاسيكي",
    prompt: "Choose a three-digit number whose first and last digits differ by at least 2. Reverse it, subtract the smaller number from the larger, reverse the result (keeping leading zeroes), then add. What result do you always get?",
    promptAr: "اختر عددًا من ثلاث خانات يختلف رقمه الأول عن الأخير بمقدار 2 على الأقل، واعكسه، ثم اطرح الأصغر من الأكبر، واعكس الناتج واجمعه مع نفسه. ما الناتج الثابت دائمًا؟",
    answer: "1089",
    hint: "Test the steps with 532: 532 - 235 = 297, then add 297 + 792.",
    hintAr: "جرّب الخطوات على العدد 532: 532 - 235 = 297، ثم اجمع 297 + 792.",
    explanation: "The difference is always 99×k (e.g., 297), and adding its reversal 792 always yields 1089.",
    explanationAr: "يكون الفرق دائمًا من مضاعفات 99 (مثل 297)، وعند جمع الناتج مع معكوسه (792) تحصل دائمًا على 1089.",
    fileStem: "classic-1089-number-trick.jpg",
  },
  {
    slug: "classic-magic-square",
    number: 103,
    puzzleCategory: "classic",
    title: "Complete the Magic Square",
    titleAr: "إكمال المربع السحري",
    category: "Classic Math Puzzle",
    categoryAr: "لغز رياضي كلاسيكي",
    prompt: "Fill the missing center number so every row, column and diagonal in this 3 × 3 magic square [8 1 6 · 3 ? 7 · 4 9 2] has the same total.",
    promptAr: "أكمل العدد المفقود في مركز المربع السحري [8 1 6 · 3 ? 7 · 4 9 2] بحيث يتساوى مجموع كل صف وعمود وقطر.",
    answer: "5",
    hint: "The top row 8 + 1 + 6 sums to 15; make the middle row 3 + ? + 7 equal 15.",
    hintAr: "مجموع الصف الأول 8 + 1 + 6 = 15، اجعل مجموع الصف الأوسط 3 + ? + 7 يساوي 15.",
    explanation: "Each line sums to 15, so 15 - (3 + 7) = 5.",
    explanationAr: "مجموع كل صف وعمود هو 15، إذن العدد المركزي = 15 - (3 + 7) = 5.",
    fileStem: "classic-magic-square.jpg",
  },
  {
    slug: "classic-tower-of-hanoi",
    number: 104,
    puzzleCategory: "classic",
    title: "Tower of Hanoi: Minimum Moves",
    titleAr: "برج هانوي: أقل عدد حركات",
    category: "Classic Math Puzzle",
    categoryAr: "لغز رياضي كلاسيكي",
    prompt: "Move a stack of 5 disks from the first peg to the third. Move one disk at a time and never place a larger disk on a smaller one. What is the minimum number of moves?",
    promptAr: "انقل برجًا من 5 أقراص من العمود الأول إلى الثالث، بتحريك قرص واحد في كل مرة دون وضع قرص أكبر فوق أصغر. ما أقل عدد ممكن من الحركات؟",
    answer: "31",
    hint: "Use the recurrence formula 2^n - 1 for n = 5.",
    hintAr: "استخدم القاعدة 2^n - 1 عندما n = 5.",
    explanation: "2⁵ - 1 = 32 - 1 = 31 minimum moves.",
    explanationAr: "2⁵ - 1 = 32 - 1 = 31 حركة كحد أدنى.",
    fileStem: "classic-tower-of-hanoi.jpg",
  },
  {
    slug: "classic-wolf-goat-cabbage",
    number: 105,
    puzzleCategory: "classic",
    title: "The Wolf, Goat and Cabbage",
    titleAr: "لغز الذئب والماعز والكرنب",
    category: "Classic Math Puzzle",
    categoryAr: "لغز رياضي كلاسيكي",
    prompt: "A farmer must take a wolf, a goat and a cabbage across a river. The boat carries the farmer and only one item. The wolf cannot be left alone with the goat, and the goat cannot be left alone with the cabbage. What is the minimum number of one-way crossings?",
    promptAr: "يريد مزارع نقل ذئب وماعز وكرنب عبر نهر. القارب يحمل المزارع وشيئًا واحدًا فقط. لا يمكن ترك الذئب مع الماعز وحدهما، ولا الماعز مع الكرنب. ما أقل عدد من مرات العبور في اتجاه واحد؟",
    answer: "7",
    hint: "You must bring the goat back on the return trip once after taking a second passenger across.",
    hintAr: "ستحتاج إلى إعادة الماعز مرة واحدة في رحلة العودة لتجنّب ترك أي طرفين متعارضين معًا.",
    explanation: "1) Goat→ 2) Empty← 3) Wolf→ 4) Goat← 5) Cabbage→ 6) Empty← 7) Goat→ = 7 crossings.",
    explanationAr: "1) الماعز→ 2) عودة فارغ← 3) الذئب→ 4) عودة بالماعز← 5) الكرنب→ 6) عودة فارغ← 7) الماعز→ = 7 مرات عبور.",
    fileStem: "classic-wolf-goat-cabbage.jpg",
  },
  {
    slug: "classic-bridge-and-torch",
    number: 106,
    puzzleCategory: "classic",
    title: "The Bridge and Torch Puzzle",
    titleAr: "لغز الجسر والمصباح",
    category: "Classic Math Puzzle",
    categoryAr: "لغز رياضي كلاسيكي",
    prompt: "Four people must cross a bridge at night. They take 1, 2, 7 and 10 minutes. At most two cross together and they need one torch; a pair moves at the slower person's pace. What is the minimum total time in minutes?",
    promptAr: "أربعة أشخاص يجب أن يعبروا جسرًا ليلاً خلال 1 و2 و7 و10 دقائق. يعبر اثنان كحد أقصى مع مصباح واحد وبسرعة الأبطأ. ما أقل وقت إجمالي بالدقائق؟",
    answer: "17",
    hint: "Send the two slowest people (7 and 10) together so their times overlap.",
    hintAr: "أرسل أبطأ شخصين (7 و10) معًا لتتداخل مدتاهما بدلاً من جمعهما مرتين.",
    explanation: "(1&2 cross: 2) + (1 returns: 1) + (7&10 cross: 10) + (2 returns: 2) + (1&2 cross: 2) = 17 minutes.",
    explanationAr: "(1 و2 يعبران: 2) + (1 يعود: 1) + (7 و10 يعبران: 10) + (2 يعود: 2) + (1 و2 يعبران: 2) = 17 دقيقة.",
    fileStem: "classic-bridge-and-torch.jpg",
  },
  {
    slug: "classic-monty-hall",
    number: 107,
    puzzleCategory: "classic",
    title: "The Monty Hall Probability Puzzle",
    titleAr: "لغز احتمال مونتي هول",
    category: "Classic Math Puzzle",
    categoryAr: "لغز رياضي كلاسيكي",
    prompt: "There are 3 doors: one hides a prize and two hide goats. You choose one door, the host opens a losing door, then offers a switch. What is the percentage chance of winning if you switch (rounded to two decimals)?",
    promptAr: "هناك 3 أبواب: خلف أحدها جائزة وخلف الآخرين ماعز. تختار بابًا ثم يفتح المقدم بابًا خاسرًا ويعرض عليك التبديل. ما احتمال الفوز عند التبديل كنسبة مئوية مقربة لمنزلتين؟",
    answer: "66.67",
    acceptedAnswers: ["66.67", "66.67%", "66.7", "66.7%", "2/3", "0.6667", "0.667"],
    hint: "Your first pick had only a 1/3 chance; the remaining 2/3 transfers to the unopened alternative door.",
    hintAr: "اختيارك الأول احتماله 1/3 فقط، وتنتقل فرصة 2/3 كاملة إلى الباب المتبقي بعد كشف الماعز.",
    explanation: "Switching wins whenever your original door held a goat (2 out of 3 cases) = 2/3 ≈ 66.67%.",
    explanationAr: "التبديل يمنحك الفوز في حالتين من أصل 3 (عندما يكون اختيارك الأول خاطئًا)، أي 2/3 ≈ 66.67%.",
    fileStem: "classic-monty-hall.jpg",
  },
  {
    slug: "classic-birthday-paradox",
    number: 108,
    puzzleCategory: "classic",
    title: "The Birthday Paradox",
    titleAr: "مفارقة أعياد الميلاد",
    category: "Classic Math Puzzle",
    categoryAr: "لغز رياضي كلاسيكي",
    prompt: "Assume 365 equally likely birthdays and ignore leap years. What is the smallest group size for which the chance that at least two people share a birthday exceeds 50%?",
    promptAr: "بافتراض 365 يومًا متساوي الاحتمال في السنة، ما أصغر عدد أشخاص في مجموعة ليتجاوز احتمال تطابق عيد ميلاد شخصين فيها 50%؟",
    answer: "23",
    hint: "Compute 1 - (365/365 × 364/365 × ... × (365 - n + 1)/365) > 0.5.",
    hintAr: "احسب متمم عدم التطابق بحيث ينخفض احتمال اختلاف جميع الأيام عن 0.5.",
    explanation: "At n = 23 people, there are 253 pairs and the probability reaches ~50.73%.",
    explanationAr: "عند 23 شخصًا يصبح هناك 253 زوجًا محتملاً وتصل نسبة التطابق إلى نحو 50.73%.",
    fileStem: "classic-birthday-paradox.jpg",
  },
  {
    slug: "classic-handshake-problem",
    number: 109,
    puzzleCategory: "classic",
    title: "The Handshake Problem",
    titleAr: "مسألة المصافحات",
    category: "Classic Math Puzzle",
    categoryAr: "لغز رياضي كلاسيكي",
    prompt: "Ten guests are at a party. Every pair of guests shakes hands exactly once. How many handshakes happen in total?",
    promptAr: "في حفلة يحضرها 10 ضيوف، يصافح كل شخص جميع الآخرين مرة واحدة فقط. كم إجمالي المصافحات؟",
    answer: "45",
    hint: "Use n(n - 1) / 2.",
    hintAr: "استخدم الصيغة n(n - 1) / 2.",
    explanation: "10 × 9 / 2 = 45 unique handshakes.",
    explanationAr: "10 × 9 / 2 = 45 مصافحة فريدة.",
    fileStem: "classic-handshake-problem.jpg",
  },
  {
    slug: "classic-painted-cube",
    number: 110,
    puzzleCategory: "classic",
    title: "The Painted Cube Puzzle",
    titleAr: "لغز المكعب المطلي",
    category: "Classic Math Puzzle",
    categoryAr: "لغز رياضي كلاسيكي",
    prompt: "A large cube is made from 3 × 3 × 3 small cubes. Its outside is painted, then it is taken apart. How many small cubes have paint on exactly one face?",
    promptAr: "مكعب كبير مكون من 3 × 3 × 3 مكعبات صغيرة طُليت أوجهه الخارجية ثم فُكك. كم مكعبًا صغيرًا يحمل الطلاء على وجه واحد فقط؟",
    answer: "6",
    hint: "Count the center square on each outer face using 6(n - 2)².",
    hintAr: "احسب المربع الأوسط في كل وجه خارجي باستخدام 6(n - 2)².",
    explanation: "For n = 3: 6 × (3 - 2)² = 6 × 1 = 6 center-face cubes.",
    explanationAr: "عند n = 3: 6 × (3 - 2)² = 6 مكعبات في مراكز الأوجه الستة.",
    fileStem: "classic-painted-cube.jpg",
  },
  {
    slug: "classic-water-jug",
    number: 111,
    puzzleCategory: "classic",
    title: "The 3-Litre and 5-Litre Jugs",
    titleAr: "إبريقا 3 لترات و5 لترات",
    category: "Classic Math Puzzle",
    categoryAr: "لغز رياضي كلاسيكي",
    prompt: "You have an unmarked 3-litre jug and an unmarked 5-litre jug, plus unlimited water. What exact amount (in litres) can you measure in the 5-litre jug?",
    promptAr: "لديك إبريق بلا تدريج سعته 3 لترات وآخر سعته 5 لترات، وماء بلا حدود. ما الكمية الدقيقة باللترات التي يمكنك قياسها داخل إبريق 5 لترات؟",
    answer: "4",
    hint: "Fill the 5L jug, pour 3L into the 3L jug leaving 2L, empty 3L, move 2L in, refill 5L and top off 3L.",
    hintAr: "املأ إبريق 5 لترات، افرغ منه 3 لترات، انقل اللترين المتبقيين لإبريق 3 لترات، ثم املأ الـ 5 لترات وأكمل إبريق الـ 3 لترات.",
    explanation: "Pouring 1 litre from a full 5L jug into the 3L jug (which holds 2L) leaves exactly 4 litres.",
    explanationAr: "سكب لتر واحد من إبريق الـ 5 لترات الممتلئ لإكمال إبريق الـ 3 لترات الذي فيه لتران يترك 4 لترات بالضبط.",
    fileStem: "classic-water-jug.jpg",
  },
  {
    slug: "classic-two-eggs-100-floors",
    number: 112,
    puzzleCategory: "classic",
    title: "Two Eggs and 100 Floors",
    titleAr: "البيضتان ومئة طابق",
    category: "Classic Math Puzzle",
    categoryAr: "لغز رياضي كلاسيكي",
    prompt: "You have two identical eggs and a 100-floor building. An egg may break when dropped from a floor, or survive. What is the smallest worst-case number of drops that guarantees finding the highest safe floor?",
    promptAr: "لديك بيضتان متطابقتان ومبنى من 100 طابق. ما أقل عدد محاولات في أسوأ الحالات لضمان معرفة أعلى طابق آمن دون كسر البيضة؟",
    answer: "14",
    hint: "Find the smallest n such that n(n + 1) / 2 ≥ 100.",
    hintAr: "ابحث عن أصغر عدد n يحقق n(n + 1) / 2 ≥ 100.",
    explanation: "14 + 13 + 12 + ... + 1 = 105 ≥ 100, so 14 drops suffice in every case.",
    explanationAr: "المتسلسلة 14 + 13 + ... + 1 = 105 ≥ 100، إذن تكفي 14 محاولة كحد أقصى دائمًا.",
    fileStem: "classic-two-eggs-100-floors.jpg",
  },
  {
    slug: "classic-gauss-sum-1-to-100",
    number: 113,
    puzzleCategory: "classic",
    title: "The Sum from 1 to 100",
    titleAr: "مجموع غاوس من 1 إلى 100",
    category: "Classic Math Puzzle",
    categoryAr: "لغز رياضي كلاسيكي",
    prompt: "What is the sum of all whole numbers from 1 through 100?",
    promptAr: "ما مجموع جميع الأعداد الصحيحة من 1 إلى 100؟",
    answer: "5050",
    hint: "Pair 1 + 100, 2 + 99, 3 + 98, ..., 50 + 51.",
    hintAr: "اجمع كل طرفين متقابلين: 1 + 100، 2 + 99، ... حتى 50 + 51.",
    explanation: "50 pairs each sum to 101: 50 × 101 = 5050.",
    explanationAr: "يوجد 50 زوجًا مجموع كل منها 101: 50 × 101 = 5050.",
    fileStem: "classic-gauss-sum-1-to-100.jpg",
  },
  {
    slug: "classic-fibonacci-next-number",
    number: 114,
    puzzleCategory: "classic",
    title: "The Fibonacci Sequence",
    titleAr: "متتالية فيبوناتشي",
    category: "Classic Math Puzzle",
    categoryAr: "لغز رياضي كلاسيكي",
    prompt: "Each term is the sum of the two previous terms. What comes next: 1, 1, 2, 3, 5, 8, 13, ?",
    promptAr: "كل حد يساوي مجموع الحدين السابقين له. ما العدد التالي: 1، 1، 2، 3، 5، 8، 13، ؟",
    answer: "21",
    hint: "Add the last two terms shown: 8 and 13.",
    hintAr: "اجمع آخر رقمين ظاهرين: 8 و 13.",
    explanation: "8 + 13 = 21.",
    explanationAr: "8 + 13 = 21.",
    fileStem: "classic-fibonacci-next-number.jpg",
  },
  {
    slug: "classic-chessboard-squares",
    number: 115,
    puzzleCategory: "classic",
    title: "How Many Squares on a Chessboard?",
    titleAr: "مربعات رقعة الشطرنج",
    category: "Classic Math Puzzle",
    categoryAr: "لغز رياضي كلاسيكي",
    prompt: "Count every square of every size on a standard 8 × 8 chessboard, not only the 1 × 1 squares. How many squares are there in total?",
    promptAr: "احسب كل المربعات بجميع المقاسات (من 1×1 إلى 8×8) على رقعة شطرنج قياسية. ما إجمالي عدد المربعات؟",
    answer: "204",
    hint: "Sum 1² + 2² + 3² + ... + 8².",
    hintAr: "اجمع المربعات: 1² + 2² + 3² + ... + 8².",
    explanation: "64 + 49 + 36 + 25 + 16 + 9 + 4 + 1 = 204 squares.",
    explanationAr: "64 + 49 + 36 + 25 + 16 + 9 + 4 + 1 = 204 مربعًا.",
    fileStem: "classic-chessboard-squares.jpg",
  },
  {
    slug: "classic-chocolate-bar-breaks",
    number: 116,
    puzzleCategory: "classic",
    title: "Breaking a Chocolate Bar",
    titleAr: "تقسيم لوح الشوكولاتة",
    category: "Classic Math Puzzle",
    categoryAr: "لغز رياضي كلاسيكي",
    prompt: "A chocolate bar has 5 × 4 small squares. You may break one piece at a time, and may not stack pieces before breaking. What is the minimum number of breaks needed to separate all 20 squares?",
    promptAr: "لوح شوكولاتة مقسم إلى 5 × 4 مربعات صغيرة. يمكنك كسر قطعة واحدة فقط في المرة دون تكديس القطع. ما أقل عدد كسرات لفصل المربعات العشرين؟",
    answer: "19",
    hint: "Every single break increases the total number of separate pieces by exactly 1.",
    hintAr: "كل كسرة تزيد عدد القطع المنفصلة بمقدار 1 فقط، بغض النظر عن الترتيب.",
    explanation: "Starting from 1 whole bar and ending with 20 squares takes 20 - 1 = 19 breaks.",
    explanationAr: "تبدأ بقطعة واحدة وتنتهي بـ 20 قطعة، إذن تحتاج دائمًا إلى 20 - 1 = 19 كسرة.",
    fileStem: "classic-chocolate-bar-breaks.jpg",
  },
  {
    slug: "classic-clock-angle-315",
    number: 117,
    puzzleCategory: "classic",
    title: "The Clock Angle at 3:15",
    titleAr: "زاوية عقربي الساعة عند 3:15",
    category: "Classic Math Puzzle",
    categoryAr: "لغز رياضي كلاسيكي",
    prompt: "At exactly 3:15, what is the smaller angle between the hour hand and the minute hand, in degrees?",
    promptAr: "عند الساعة 3:15 تمامًا، ما الزاوية الصغرى بالدرجات بين عقرب الساعات وعقرب الدقائق؟",
    answer: "7.5",
    hint: "The minute hand points straight at 90°, while the hour hand moved one quarter past 3.",
    hintAr: "عقرب الدقائق عند 90°، وعقرب الساعات يتحرك ربع ساعة متجاوزًا الرقم 3.",
    explanation: "Hour hand = 3 × 30° + 15 × 0.5° = 97.5°. Angle = |97.5° - 90°| = 7.5°.",
    explanationAr: "عقرب الساعات = 3×30° + 15×0.5° = 97.5°. الزاوية = 97.5° - 90° = 7.5°.",
    fileStem: "classic-clock-angle-315.jpg",
  },
  {
    slug: "classic-konigsberg-bridges",
    number: 118,
    puzzleCategory: "classic",
    title: "The Seven Bridges of Königsberg",
    titleAr: "جسور كونيغسبرغ السبعة",
    category: "Classic Math Puzzle",
    categoryAr: "لغز رياضي كلاسيكي",
    prompt: "In the classic Königsberg map (odd degrees: 3, 3, 3, 5), how many land regions have an odd number of bridges touching them?",
    promptAr: "في خريطة جسور كونيغسبرغ السبعة (درجات الاتصال 3 و3 و3 و5)، كم منطقة أرضية يتصل بها عدد فردي من الجسور؟",
    answer: "4",
    hint: "An Eulerian walk allows at most 2 odd-degree regions (start and finish).",
    hintAr: "المسار الأويلري يسمح بوجود نقطتين فرديتين على الأكثر (البداية والنهاية).",
    explanation: "All 4 land regions have odd degree (3, 3, 3, 5), proving Euler's theorem that no single walk exists.",
    explanationAr: "جميع المناطق الأربع (4) لها عدد فردي من الجسور (3، 3، 3، 5)، مما يجعل عبور كل جسر مرة واحدة مستحيلاً.",
    fileStem: "classic-konigsberg-bridges.jpg",
  },
  {
    slug: "classic-nim-winning-move",
    number: 119,
    puzzleCategory: "classic",
    title: "The Nim Game: Find the Winning Move",
    titleAr: "لعبة نيم: أوجد النقلة الرابحة",
    category: "Classic Math Puzzle",
    categoryAr: "لغز رياضي كلاسيكي",
    prompt: "Three piles contain 3, 4 and 5 stones. You move first. To leave a position with no winning move for the other player, take stones from the 3-stone pile only. How many stones should you remove?",
    promptAr: "ثلاث أكوام تحتوي على 3 و4 و5 أحجار وأنت تبدأ اللعب. لترك الخصم دون نقلة رابحة، اسحب من كومة الـ 3 أحجار فقط. كم حجرًا يجب أن تسحب؟",
    answer: "2",
    hint: "Compute the XOR nim-sum: we want remaining x ⊕ 4 ⊕ 5 = 0.",
    hintAr: "اجعل مجموع نيم الثنائي XOR يساوي صفرًا: x ⊕ 4 ⊕ 5 = 0.",
    explanation: "4 ⊕ 5 = 1, so the 3-stone pile must drop to 1 stone — remove 3 - 1 = 2 stones.",
    explanationAr: "بما أن 4 ⊕ 5 = 1، يجب ترك حجر واحد في كومة الـ 3 أحجار، أي سحب 3 - 1 = 2 حجر.",
    fileStem: "classic-nim-winning-move.jpg",
  },
  {
    slug: "classic-100-doors",
    number: 120,
    puzzleCategory: "classic",
    title: "The 100 Doors Puzzle",
    titleAr: "لغز الأبواب المئة",
    category: "Classic Math Puzzle",
    categoryAr: "لغز رياضي كلاسيكي",
    prompt: "There are 100 closed doors. Student 1 toggles every door; student 2 toggles every second door; student 3 every third door, and so on through student 100. How many doors remain open?",
    promptAr: "هناك 100 باب مغلق. يعكس الطالب 1 حالة كل باب، والطالب 2 كل باب ثانٍ، وهكذا حتى الطالب 100. كم بابًا يبقى مفتوحًا في النهاية؟",
    answer: "10",
    hint: "Only door numbers with an odd count of divisors finish open.",
    hintAr: "تبقى مفتوحةً فقط الأبواب التي يملك رقمها عددًا فرديًا من القواسم.",
    explanation: "Only perfect squares (1², 2², ..., 10²) have an odd number of divisors: 10 doors.",
    explanationAr: "المربعات الكاملة وحدها (1² حتى 10²) تملك عددًا فرديًا من القواسم، وعددها 10 أبواب.",
    fileStem: "classic-100-doors.jpg",
  },
  {
    slug: "viral-pemdas-8-2-2-2",
    number: 121,
    puzzleCategory: "mental",
    difficulty: "easy",
    title: "The Viral 8 ÷ 2(2 + 2) Challenge",
    titleAr: "لغز 8 ÷ 2(2 + 2) الشهير",
    category: "Mental Math",
    categoryAr: "حساب ذهني",
    prompt: "Using modern standard order of operations (PEMDAS/BODMAS, evaluating division and multiplication left to right), what is the exact value of: 8 ÷ 2(2 + 2) = ?",
    promptAr: "باستخدام ترتيب العمليات الحسابية القياسي الحديث (الأقواس أولاً ثم الضرب والقسمة من اليسار لليمين)، ما الناتج الدقيق للعبارة: 8 ÷ 2(2 + 2) = ؟",
    answer: "16",
    hint: "First simplify inside the parentheses to get 8 ÷ 2 × 4, then work strictly left to right.",
    hintAr: "احسب ما داخل الأقواس أولاً لتصبح العبارة 8 ÷ 2 × 4، ثم نفّذ القسمة والضرب من اليسار إلى اليمين.",
    explanation: "Step 1: (2 + 2) = 4 → 8 ÷ 2 × 4. Step 2: 8 ÷ 2 = 4. Step 3: 4 × 4 = 16.",
    explanationAr: "الخطوة 1: (2 + 2) = 4 فتصبح 8 ÷ 2 × 4. الخطوة 2: 8 ÷ 2 = 4. الخطوة 3: 4 × 4 = 16.",
    fileStem: "/puzzle-share/viral/viral-pemdas-8-2-2-2.svg",
  },
  {
    slug: "viral-bat-and-ball",
    number: 122,
    puzzleCategory: "classic",
    difficulty: "medium",
    title: "The Bat and Ball Riddle ($1.10)",
    titleAr: "لغز المضرب والكرة (1.10 دولار)",
    category: "Classic Math Puzzle",
    categoryAr: "لغز رياضي كلاسيكي",
    prompt: "A bat and a ball cost $1.10 in total. The bat costs exactly $1.00 more than the ball. How many cents does the ball cost?",
    promptAr: "سعر مضرب وكرة معاً هو 1.10 دولار. المضرب أغلى من الكرة بمقدار 1.00 دولار بالضبط. كم سنتاً يساوي سعر الكرة؟",
    answer: "5",
    acceptedAnswers: ["5", "0.05", "$0.05", "5c", "5cents"],
    hint: "If the ball were 10¢, the bat would be $1.10 and the total would be $1.20 — too high!",
    hintAr: "لو كان سعر الكرة 10 سنتات لكان المضرب 1.10 دولار والمجموع 1.20 دولار وهو أكبر من 1.10!",
    explanation: "Let ball = x cents. Bat = x + 100. So x + (x + 100) = 110 → 2x = 10 → x = 5 cents ($0.05), bat = $1.05.",
    explanationAr: "افترض سعر الكرة = x سنتاً، فيكون المضرب = x + 100. إذن x + (x + 100) = 110 ومنها 2x = 10 إذن x = 5 سنتات (المضرب 1.05 دولار).",
    fileStem: "/puzzle-share/viral/viral-bat-and-ball.svg",
  },
  {
    slug: "viral-father-son-age",
    number: 123,
    puzzleCategory: "classic",
    difficulty: "medium",
    title: "The Half-My-Age Riddle",
    titleAr: "لغز الأعمار الخادع",
    category: "Classic Math Puzzle",
    categoryAr: "لغز رياضي كلاسيكي",
    prompt: "When Sara was 6 years old, her brother was half her age. Now Sara is 40 years old. How old is her brother?",
    promptAr: "عندما كان عمر سارة 6 سنوات، كان عمر أخيها نصف عمرها. الآن عمر سارة 40 سنة، فكم عمر أخيها؟",
    answer: "37",
    hint: "Age differences never change — calculate the fixed gap between them when Sara was 6.",
    hintAr: "فارق العمر بين شخصين ثابت لا يتغير أبداً؛ احسب الفارق عندما كان عمر سارة 6 سنوات.",
    explanation: "Step 1: When Sara was 6, her brother was 3 (gap = 3 years). Step 2: Now Sara is 40 → 40 − 3 = 37 years old.",
    explanationAr: "الخطوة 1: عندما كان عمر سارة 6 كان أخوها 3 (فارق 3 سنوات ثابت). الخطوة 2: الآن 40 − 3 = 37 سنة.",
    fileStem: "/puzzle-share/viral/viral-father-son-age.svg",
  },
  {
    slug: "viral-smart-pattern-add",
    number: 124,
    puzzleCategory: "mental",
    difficulty: "hard",
    title: "The Hidden Equation Sequence",
    titleAr: "متتالية المعادلة المخفية",
    category: "Mental Math",
    categoryAr: "حساب ذهني",
    prompt: "Solve this viral pattern puzzle using the consistent rule: 1 + 4 = 5, 2 + 5 = 12, 3 + 6 = 21, ..., 8 + 11 = ?",
    promptAr: "اكتشف القاعدة الخفية في هذه المتتالية الشهيرة: 1 + 4 = 5، 2 + 5 = 12، 3 + 6 = 21، ...، 8 + 11 = ؟",
    answer: "96",
    hint: "Look at a + (a × b) — or add the missing rows (4+7=32, 5+8=45, 6+9=60, 7+10=77) to the running total!",
    hintAr: "جرّب القاعدة a + (a × b) أو أضف الصفوف المفقودة (4+7=32، 5+8=45، 6+9=60، 7+10=77) بالتراكم!",
    explanation: "Rule: a + (a × b) = a(b + 1). Check: 1×5=5, 2×6=12, 3×7=21. For 8 + 11: 8 + (8 × 11) = 8 + 88 = 96. (Running-sum through 7+10=77 also gives 77 + 19 = 96.)",
    explanationAr: "القاعدة: a + (a × b). تحقق: 1+4=5، 2+10=12، 3+18=21. إذن 8 + (8 × 11) = 8 + 88 = 96 (وبالمجموع التراكمي حتى 77 + 19 = 96 أيضاً).",
    fileStem: "/puzzle-share/viral/viral-smart-pattern-add.svg",
  },
  {
    slug: "viral-lily-pad-lake",
    number: 125,
    puzzleCategory: "science",
    difficulty: "hard",
    title: "The Lily Pad Doubling Trap",
    titleAr: "فخ تضاعف أوراق الزنبق",
    category: "Scientific Logic",
    categoryAr: "منطق علمي",
    prompt: "A patch of lily pads doubles in area every single day. If it takes 48 days for the patch to cover the entire lake, on which day does it cover exactly half the lake?",
    promptAr: "تتضاعف مساحة أوراق الزنبق في بحيرة كل يوم. إذا استغرقت 48 يوماً لتغطية البحيرة بالكامل، ففي أي يوم تغطي نصف البحيرة بالضبط؟",
    answer: "47",
    hint: "Work backward one single day from Day 48 instead of dividing 48 by 2.",
    hintAr: "فكّر بالعكس خطوة واحدة من اليوم 48 بدلاً من قسمة العدد 48 على 2.",
    explanation: "Because the patch doubles every day, half the lake doubles to the whole lake on the very next day: 48 − 1 = Day 47.",
    explanationAr: "بما أن المساحة تتضاعف كل يوم، فالنصف يتضاعف إلى الكل في اليوم التالي مباشرة: 48 − 1 = اليوم 47.",
    fileStem: "/puzzle-share/viral/viral-lily-pad-lake.svg",
  },
];

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function cleanNumStr(value: number): string {
  const rounded = Math.round(value * 100) / 100;
  return Number.isInteger(rounded) ? String(rounded) : String(rounded);
}

const COMPOUND_DATA: [number, number, number][] = [
  [1000, 10, 2],
  [2000, 5, 2],
  [500, 20, 2],
  [1000, 5, 4],
  [2500, 8, 2],
  [4000, 10, 3],
  [1500, 12, 2],
  [3000, 6, 3],
  [5000, 4, 3],
  [750, 16, 2],
];

const DISCOUNT_DATA: [number, number][] = [
  [120, 25],
  [200, 15],
  [250, 20],
  [400, 30],
  [600, 10],
  [800, 35],
  [1000, 12],
  [1500, 40],
  [2400, 15],
  [3600, 25],
];

const VAT_DATA: [number, number][] = [
  [144, 20],
  [264.5, 15],
  [605, 10],
  [882, 5],
  [1322.5, 15],
  [2880, 20],
  [3307.5, 5],
  [5290, 15],
  [7260, 10],
  [10580, 15],
];

const MISSING_NUM_DATA: [number, number][] = [
  [7, 19],
  [12, 30],
  [18, 45],
  [25, 60],
  [36, 81],
  [48, 100],
  [57, 120],
  [64, 144],
  [75, 160],
  [89, 200],
];

const MULT_SEQ_DATA: [number, number][] = [
  [1, 2],
  [2, 2],
  [3, 2],
  [2, 3],
  [4, 2],
  [3, 3],
  [5, 2],
  [2, 4],
  [6, 2],
  [4, 3],
];

const NEXT_NUM_DATA: [number, number][] = [
  [2, 3],
  [4, 5],
  [5, 7],
  [6, 9],
  [7, 4],
  [10, 6],
  [12, 8],
  [15, 5],
  [20, 3],
  [25, 12],
];

const PERCENT_DATA: [number, number][] = [
  [15, 1000],
  [12, 500],
  [25, 800],
  [18, 600],
  [35, 400],
  [8, 1250],
  [45, 200],
  [60, 350],
  [7, 2400],
  [22, 1500],
];

const SPEED_DATA: [number, number][] = [
  [180, 3],
  [240, 4],
  [150, 2],
  [360, 6],
  [525, 7],
  [480, 8],
  [630, 9],
  [720, 6],
  [840, 7],
  [960, 12],
];

const DENSITY_DATA: [number, number][] = [
  [120, 30],
  [250, 50],
  [360, 60],
  [450, 90],
  [640, 80],
  [810, 90],
  [1000, 125],
  [1440, 120],
  [1750, 250],
  [2400, 300],
];

const DOUBLING_DATA: [number, number][] = [
  [3, 4],
  [5, 3],
  [10, 5],
  [12, 4],
  [20, 3],
  [25, 4],
  [8, 6],
  [15, 5],
  [30, 3],
  [50, 4],
];

function buildTemplatedPuzzles(): MathPuzzleMeta[] {
  const list: MathPuzzleMeta[] = [];

  for (let i = 0; i < 10; i++) {
    const idx = pad2(i + 1);
    const numBase = i * 10;

    // #001, #011, ... mental-next-number
    {
      const [a, d] = NEXT_NUM_DATA[i];
      const seq = [a, a + d, a + 2 * d, a + 3 * d];
      const ans = a + 4 * d;
      list.push({
        slug: `mental-next-number-${idx}`,
        number: numBase + 1,
        puzzleCategory: "mental",
        title: "Find the next number",
        titleAr: "أوجد العدد التالي في المتتالية",
        category: "Mental Math",
        categoryAr: "حساب ذهني",
        prompt: `What number comes next in this sequence? ${seq.join(" -> ")} -> ?`,
        promptAr: `ما العدد التالي في هذه المتتالية؟ ${seq.join(" -> ")} -> ?`,
        answer: String(ans),
        hint: `Notice the constant difference added at each step (+${d}).`,
        hintAr: `لاحظ الفارق الثابت المضاف في كل خطوة (+${d}).`,
        explanation: `Each step adds ${d}: ${seq[3]} + ${d} = ${ans}.`,
        explanationAr: `تزداد المتتالية بمقدار ${d} في كل خطوة: ${seq[3]} + ${d} = ${ans}.`,
        fileStem: `mental-next-number-${idx}.jpg`,
      });
    }

    // #002, #012, ... finance-discount-price
    {
      const [price, disc] = DISCOUNT_DATA[i];
      const ans = price * (1 - disc / 100);
      list.push({
        slug: `finance-discount-price-${idx}`,
        number: numBase + 2,
        puzzleCategory: "finance",
        title: "Find the sale price after a discount",
        titleAr: "احسب السعر بعد الخصم",
        category: "Financial Puzzles",
        categoryAr: "ألغاز مالية",
        prompt: `An item costs ${price.toLocaleString("en-US")} and has a ${disc}% discount. What is the sale price?`,
        promptAr: `منتج سعره ${price.toLocaleString("en-US")} وعليه خصم ${disc}%. ما السعر بعد الخصم؟`,
        answer: cleanNumStr(ans),
        hint: `Multiply ${price} by (1 - ${disc}/100) or subtract ${disc}% of ${price}.`,
        hintAr: `اضرب ${price} في (1 - ${disc}/100) أو اطرح قيمة الخصم (${(price * disc) / 100}).`,
        explanation: `${price} × (1 - ${disc}/100) = ${cleanNumStr(ans)}.`,
        explanationAr: `${price} × (1 - ${disc}/100) = ${cleanNumStr(ans)}.`,
        fileStem: `finance-discount-price-${idx}.jpg`,
      });
    }

    // #003, #013, ... science-average-speed
    {
      const [dist, hrs] = SPEED_DATA[i];
      const ans = dist / hrs;
      list.push({
        slug: `science-average-speed-${idx}`,
        number: numBase + 3,
        puzzleCategory: "science",
        title: "Calculate average speed",
        titleAr: "احسب متوسط السرعة",
        category: "Scientific Logic",
        categoryAr: "منطق علمي",
        prompt: `A vehicle travels ${dist} km in ${hrs} hours. What is its average speed in km/h?`,
        promptAr: `تقطع مركبة مسافة ${dist} كم خلال ${hrs} ساعات. ما متوسط سرعتها بوحدة كم/س؟`,
        answer: cleanNumStr(ans),
        hint: "Average speed equals total distance divided by total time.",
        hintAr: "متوسط السرعة يساوي المسافة الكلية مقسومة على الزمن الكلي.",
        explanation: `${dist} ÷ ${hrs} = ${cleanNumStr(ans)} km/h.`,
        explanationAr: `${dist} ÷ ${hrs} = ${cleanNumStr(ans)} كم/س.`,
        fileStem: `science-average-speed-${idx}.jpg`,
      });
    }

    // #004, #014, ... mental-multiplication-sequence
    {
      const [start, ratio] = MULT_SEQ_DATA[i];
      const seq = [start, start * ratio, start * ratio * ratio, start * ratio ** 3];
      const ans = start * ratio ** 4;
      list.push({
        slug: `mental-multiplication-sequence-${idx}`,
        number: numBase + 4,
        puzzleCategory: "mental",
        title: "Complete the multiplication sequence",
        titleAr: "أكمل متتالية الضرب",
        category: "Mental Math",
        categoryAr: "حساب ذهني",
        prompt: `Which number should replace the question mark? ${seq.join(" -> ")} -> ?`,
        promptAr: `ما العدد الذي يجب أن يحل محل علامة الاستفهام؟ ${seq.join(" -> ")} -> ?`,
        answer: String(ans),
        hint: `Each term is multiplied by ${ratio} to get the next term.`,
        hintAr: `كل حد يُضرب في ${ratio} للحصول على الحد التالي.`,
        explanation: `Multiply the previous term by ${ratio}: ${seq[3]} × ${ratio} = ${ans}.`,
        explanationAr: `اضرب الحد الأخير في ${ratio}: ${seq[3]} × ${ratio} = ${ans}.`,
        fileStem: `mental-multiplication-sequence-${idx}.jpg`,
      });
    }

    // #005, #015, ... finance-compound-interest
    {
      const [p, r, t] = COMPOUND_DATA[i];
      const rawAns = p * (1 + r / 100) ** t;
      const ans = cleanNumStr(rawAns);
      list.push({
        slug: `finance-compound-interest-${idx}`,
        number: numBase + 5,
        puzzleCategory: "finance",
        title: "Solve the compound interest problem",
        titleAr: "احسب قيمة الفائدة المركبة",
        category: "Financial Puzzles",
        categoryAr: "ألغاز مالية",
        prompt: `An investment of ${p.toLocaleString("en-US")} grows by ${r}% per year for ${t} years, compounded annually. What is its final value?`,
        promptAr: `ينمو استثمار بقيمة ${p.toLocaleString("en-US")} بمعدل ${r}% سنويًا لمدة ${t} سنوات بتركيب سنوي. ما قيمته النهائية؟`,
        answer: ans,
        acceptedAnswers: [ans, String(Math.round(rawAns * 1000) / 1000), String(Math.round(rawAns))],
        hint: `Use A = P × (1 + r/100)^t = ${p} × (1 + ${r}/100)^${t}.`,
        hintAr: `استخدم المعادلة: ${p} × (1 + ${r}/100)^${t}.`,
        explanation: `${p} × (1 + ${r}/100)^${t} = ${ans}.`,
        explanationAr: `${p} × (1 + ${r}/100)^${t} = ${ans}.`,
        fileStem: `finance-compound-interest-${idx}.jpg`,
      });
    }

    // #006, #016, ... science-density
    {
      const [mass, vol] = DENSITY_DATA[i];
      const ans = mass / vol;
      list.push({
        slug: `science-density-${idx}`,
        number: numBase + 6,
        puzzleCategory: "science",
        title: "Calculate material density",
        titleAr: "احسب كثافة المادة",
        category: "Scientific Logic",
        categoryAr: "منطق علمي",
        prompt: `A sample has a mass of ${mass.toLocaleString("en-US")} g and a volume of ${vol} cm³. What is its density in g/cm³?`,
        promptAr: `عينة كتلتها ${mass.toLocaleString("en-US")} جم وحجمها ${vol} سم³. ما كثافتها بوحدة جم/سم³؟`,
        answer: cleanNumStr(ans),
        hint: "Density = mass ÷ volume.",
        hintAr: "الكثافة = الكتلة ÷ الحجم.",
        explanation: `${mass} ÷ ${vol} = ${cleanNumStr(ans)} g/cm³.`,
        explanationAr: `${mass} ÷ ${vol} = ${cleanNumStr(ans)} جم/سم³.`,
        fileStem: `science-density-${idx}.jpg`,
      });
    }

    // #007, #017, ... mental-missing-number
    {
      const [left, target] = MISSING_NUM_DATA[i];
      const ans = target - left;
      list.push({
        slug: `mental-missing-number-${idx}`,
        number: numBase + 7,
        puzzleCategory: "mental",
        title: "Find the missing number in the equation",
        titleAr: "أوجد العدد المفقود في المعادلة",
        category: "Mental Math",
        categoryAr: "حساب ذهني",
        prompt: `Which number makes this equation correct? ${left} + ? = ${target}`,
        promptAr: `ما العدد الذي يجعل هذه المعادلة صحيحة؟ ${left} + ? = ${target}`,
        answer: String(ans),
        hint: `Subtract ${left} from ${target}.`,
        hintAr: `اطرح ${left} من ${target}.`,
        explanation: `${target} - ${left} = ${ans}.`,
        explanationAr: `${target} - ${left} = ${ans}.`,
        fileStem: `mental-missing-number-${idx}.jpg`,
      });
    }

    // #008, #018, ... finance-price-before-vat
    {
      const [gross, vat] = VAT_DATA[i];
      const net = gross / (1 + vat / 100);
      list.push({
        slug: `finance-price-before-vat-${idx}`,
        number: numBase + 8,
        puzzleCategory: "finance",
        title: "Extract the price before VAT",
        titleAr: "استخرج السعر قبل الضريبة",
        category: "Financial Puzzles",
        categoryAr: "ألغاز مالية",
        prompt: `A total of ${gross.toLocaleString("en-US")} includes ${vat}% VAT. What was the price before tax?`,
        promptAr: `مبلغ إجمالي قدره ${gross.toLocaleString("en-US")} يشمل ضريبة ${vat}%. ما السعر الأصلي قبل الضريبة؟`,
        answer: cleanNumStr(net),
        hint: `Divide the total ${gross} by (1 + ${vat}/100).`,
        hintAr: `اقسم الإجمالي ${gross} على (1 + ${vat}/100).`,
        explanation: `${gross} ÷ (1 + ${vat}/100) = ${cleanNumStr(net)}.`,
        explanationAr: `${gross} ÷ (1 + ${vat}/100) = ${cleanNumStr(net)}.`,
        fileStem: `finance-price-before-vat-${idx}.jpg`,
      });
    }

    // #009, #019, ... science-doubling
    {
      const [initCells, hrs] = DOUBLING_DATA[i];
      const ans = initCells * 2 ** hrs;
      list.push({
        slug: `science-doubling-${idx}`,
        number: numBase + 9,
        puzzleCategory: "science",
        title: "Solve the scientific doubling puzzle",
        titleAr: "حل لغز التضاعف العلمي",
        category: "Scientific Logic",
        categoryAr: "منطق علمي",
        prompt: `A culture starts with ${initCells} cells and doubles every hour. How many cells are there after ${hrs} hours?`,
        promptAr: `تبدأ مزرعة حيوية بـ ${initCells} خلايا وتتضاعف كل ساعة. كم عدد الخلايا بعد ${hrs} ساعات؟`,
        answer: String(ans),
        hint: `Multiply ${initCells} by 2^${hrs}.`,
        hintAr: `اضرب ${initCells} في 2^${hrs}.`,
        explanation: `${initCells} × 2^${hrs} = ${initCells} × ${2 ** hrs} = ${ans} cells.`,
        explanationAr: `${initCells} × 2^${hrs} = ${initCells} × ${2 ** hrs} = ${ans} خلية.`,
        fileStem: `science-doubling-${idx}.jpg`,
      });
    }

    // #010, #020, ... mental-percent-of-number
    {
      const [pVal, base] = PERCENT_DATA[i];
      const ans = (pVal / 100) * base;
      list.push({
        slug: `mental-percent-of-number-${idx}`,
        number: numBase + 10,
        puzzleCategory: "mental",
        title: "Calculate a percentage mentally",
        titleAr: "احسب النسبة المئوية ذهنيًا",
        category: "Mental Math",
        categoryAr: "حساب ذهني",
        prompt: `How much is ${pVal}% of ${base.toLocaleString("en-US")}?`,
        promptAr: `كم تساوي نسبة ${pVal}% من العدد ${base.toLocaleString("en-US")}؟`,
        answer: cleanNumStr(ans),
        hint: `Find 1% of ${base} (${base / 100}) and multiply by ${pVal}.`,
        hintAr: `احسب 1% من ${base} (وهو ${base / 100}) ثم اضربه في ${pVal}.`,
        explanation: `(${pVal} / 100) × ${base} = ${cleanNumStr(ans)}.`,
        explanationAr: `(${pVal} / 100) × ${base} = ${cleanNumStr(ans)}.`,
        fileStem: `mental-percent-of-number-${idx}.jpg`,
      });
    }
  }

  return list;
}

const ALL_PUZZLES_RAW: MathPuzzleMeta[] = [
  ...CLASSIC_PUZZLES,
  ...buildTemplatedPuzzles().sort((a, b) => a.number - b.number),
];

// Deduplicate strictly by slug
const _seenPuzzleSlugs = new Set<string>();
export const PUZZLES_CATALOG: MathPuzzleMeta[] = ALL_PUZZLES_RAW.filter((p) => {
  if (_seenPuzzleSlugs.has(p.slug)) return false;
  _seenPuzzleSlugs.add(p.slug);
  return true;
});

export function getPuzzleImageSrc(fileStem: string, locale: LocaleCode): string {
  if (fileStem.startsWith("/")) return fileStem;
  const availableDirs = new Set(["ar", "de", "en", "es", "fr", "hi", "ja"]);
  const dir = availableDirs.has(locale) ? locale : "en";
  return `/puzzle-share/${dir}/${fileStem}`;
}

export function getLocalizedPuzzle(puzzle: MathPuzzleMeta, locale: LocaleCode): MathPuzzleMeta {
  if (locale === "ar") {
    return {
      ...puzzle,
      title: puzzle.titleAr,
      category: puzzle.categoryAr,
      prompt: puzzle.promptAr,
      hint: puzzle.hintAr,
      explanation: puzzle.explanationAr,
    };
  }
  if (locale !== "en") {
    return localizeExtraPuzzle(puzzle, locale);
  }
  return puzzle;
}

export function normalizePuzzleDigits(raw: string): string {
  const arabicIndic = "٠١٢٣٤٥٦٧٨٩";
  const persianDigits = "۰۱۲۳۴۵۶۷۸۹";
  let out = "";
  for (const ch of raw.trim()) {
    const aIdx = arabicIndic.indexOf(ch);
    if (aIdx !== -1) {
      out += String(aIdx);
      continue;
    }
    const pIdx = persianDigits.indexOf(ch);
    if (pIdx !== -1) {
      out += String(pIdx);
      continue;
    }
    if (ch === "٫") {
      out += ".";
      continue;
    }
    if (ch === "×" || ch === "✕") {
      out += "*";
      continue;
    }
    if (ch === "÷") {
      out += "/";
      continue;
    }
    if (ch === "−") {
      out += "-";
      continue;
    }
    out += ch;
  }
  return out;
}

function evaluateSafeArithmetic24(exprRaw: string): boolean {
  const expr = normalizePuzzleDigits(exprRaw).replace(/\s+/g, "");
  if (!expr || !/^[0-9+\-*/().]+$/.test(expr)) return false;

  const nums = expr.match(/\d+(?:\.\d+)?/g);
  if (!nums || nums.length !== 4) return false;
  const sortedNums = nums.map(Number).sort((a, b) => a - b);
  if (
    sortedNums[0] !== 3 ||
    sortedNums[1] !== 3 ||
    sortedNums[2] !== 8 ||
    sortedNums[3] !== 8
  ) {
    return false;
  }

  let pos = 0;
  function parseExpr(): number {
    let val = parseTerm();
    while (pos < expr.length && (expr[pos] === "+" || expr[pos] === "-")) {
      const op = expr[pos++];
      const rhs = parseTerm();
      val = op === "+" ? val + rhs : val - rhs;
    }
    return val;
  }
  function parseTerm(): number {
    let val = parseFactor();
    while (pos < expr.length && (expr[pos] === "*" || expr[pos] === "/")) {
      const op = expr[pos++];
      const rhs = parseFactor();
      if (op === "/") {
        if (Math.abs(rhs) < 1e-12) return Number.NaN;
        val /= rhs;
      } else {
        val *= rhs;
      }
    }
    return val;
  }
  function parseFactor(): number {
    if (expr[pos] === "-") {
      pos++;
      return -parseFactor();
    }
    if (expr[pos] === "(") {
      pos++;
      const val = parseExpr();
      if (expr[pos] !== ")") return Number.NaN;
      pos++;
      return val;
    }
    const start = pos;
    while (pos < expr.length && ((expr[pos] >= "0" && expr[pos] <= "9") || expr[pos] === ".")) {
      pos++;
    }
    if (pos === start) return Number.NaN;
    return Number(expr.slice(start, pos));
  }

  const result = parseExpr();
  if (pos !== expr.length || !Number.isFinite(result)) return false;
  return Math.abs(result - 24) < 1e-5;
}

export function checkPuzzleAnswer(puzzle: MathPuzzleMeta, userInput: string): boolean {
  const normalized = normalizePuzzleDigits(userInput);
  if (!normalized) return false;

  if (puzzle.isExpression24) {
    if (evaluateSafeArithmetic24(normalized)) return true;
  }

  const stripSymbols = (s: string) =>
    normalizePuzzleDigits(s)
      .replace(/,/g, "")
      .replace(/[%°$€£¥¢\s]/g, "")
      .toLowerCase();

  const cleaned = stripSymbols(normalized);
  const candidates = [puzzle.answer, ...(puzzle.acceptedAnswers || [])];

  // 1) Exact normalized string or clean direct numeric match
  for (const c of candidates) {
    const cleanCandidate = stripSymbols(c);
    if (!cleanCandidate) continue;
    if (cleaned === cleanCandidate) return true;

    const uNum = Number(cleaned);
    const cNum = Number(cleanCandidate);
    if (Number.isFinite(uNum) && Number.isFinite(cNum) && cleaned !== "") {
      if (Math.abs(uNum - cNum) <= 0.015) return true;
    }
  }

  // 2) Flexible unit-tolerant single-number match (e.g. "5 سنت", "5 cents", "$0.05", "day 47")
  const noCommas = normalized.replace(/,/g, "");
  const numericTokens = noCommas.match(/-?\d+(?:\.\d+)?/g);
  if (numericTokens && numericTokens.length === 1) {
    const extracted = Number(numericTokens[0]);
    if (Number.isFinite(extracted)) {
      for (const c of candidates) {
        const cleanCandidate = stripSymbols(c);
        const cNum = Number(cleanCandidate);
        if (cleanCandidate !== "" && Number.isFinite(cNum) && Math.abs(extracted - cNum) <= 0.015) {
          return true;
        }
      }
    }
  }

  // 3) Fraction match (e.g. "2/3" or "2 / 3 of the time")
  const fracMatch = !puzzle.isExpression24 ? noCommas.match(/(-?\d+(?:\.\d+)?)\s*\/\s*(-?\d+(?:\.\d+)?)/) : null;
  if (fracMatch) {
    const num = Number(fracMatch[1]);
    const den = Number(fracMatch[2]);
    if (Number.isFinite(num) && Number.isFinite(den) && Math.abs(den) > 1e-12) {
      const ratio = num / den;
      for (const c of candidates) {
        const cleanCandidate = stripSymbols(c);
        const cNum = Number(cleanCandidate);
        if (cleanCandidate !== "" && Number.isFinite(cNum) && Math.abs(ratio - cNum) <= 0.015) {
          return true;
        }
        if (cleanCandidate !== "" && Number.isFinite(cNum) && Math.abs(ratio * 100 - cNum) <= 0.05) {
          return true;
        }
      }
    }
  }

  return false;
}

export function getPuzzleOfTheDay(dateInput?: Date): { puzzle: MathPuzzleMeta; dateKey: string } {
  const now = dateInput || new Date();
  const dateKey = now.toISOString().slice(0, 10);
  // Deterministic daily hash over full puzzle catalog
  let hash = 0;
  for (let i = 0; i < dateKey.length; i++) {
    hash = (hash * 31 + dateKey.charCodeAt(i)) >>> 0;
  }
  const idx = hash % PUZZLES_CATALOG.length;
  return { puzzle: PUZZLES_CATALOG[idx], dateKey };
}
