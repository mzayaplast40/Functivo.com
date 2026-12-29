import type { LocaleCode } from "@/i18n/translations";
import { GAMES_EXTRA } from "@/i18n/games-copy";
import { IT_GAMES_ALL } from "@/i18n/it-games";
import { BN_GAMES_ALL } from "@/i18n/bn-games";
import { ID_GAMES_ALL } from "@/i18n/id-games";
import { UR_GAMES_ALL } from "@/i18n/ur-games";
import { RU_MATH_GAMES } from "@/i18n/ru-games";
import {
  MATH_GAMES_STAGE1_AR,
  MATH_GAMES_STAGE1_META,
} from "@/i18n/math-games-stage1-copy";
import {
  MATH_GAMES_STAGE2_AR,
  MATH_GAMES_STAGE2_META,
} from "@/i18n/math-games-stage2-copy";
import {
  MATH_GAMES_STAGE3_AR,
  MATH_GAMES_STAGE3_META,
} from "@/i18n/math-games-stage3-copy";
import {
  MATH_GAMES_STAGE4_AR,
  MATH_GAMES_STAGE4_META,
} from "@/i18n/math-games-stage4-copy";
import {
  MATH_GAMES_STAGE5_AR,
  MATH_GAMES_STAGE5_META,
} from "@/i18n/math-games-stage5-copy";
import {
  MATH_GAMES_STAGE6_AR,
  MATH_GAMES_STAGE6_META,
} from "@/i18n/math-games-stage6-copy";
import {
  MATH_GAMES_STAGE7_AR,
  MATH_GAMES_STAGE7_META,
} from "@/i18n/math-games-stage7-copy";
import {
  MATH_GAMES_STAGE8_AR,
  MATH_GAMES_STAGE8_META,
} from "@/i18n/math-games-stage8-copy";
import {
  MATH_GAMES_STAGE9_AR,
  MATH_GAMES_STAGE9_META,
} from "@/i18n/math-games-stage9-copy";
import {
  MATH_GAMES_STAGE10_AR,
  MATH_GAMES_STAGE10_META,
} from "@/i18n/math-games-stage10-copy";
import {
  MATH_GAMES_STAGE11_AR,
  MATH_GAMES_STAGE11_META,
} from "@/i18n/math-games-stage11-copy";
import {
  MATH_GAMES_STAGE12_AR,
  MATH_GAMES_STAGE12_META,
} from "@/i18n/math-games-stage12-copy";

export interface ArcadeGameMeta {
  slug: string;
  title: string;
  category: string;
  art: string;
  socialImage: string;
  description: string;
  playableId?: "2048" | "sequences" | "make24" | "hanoi" | "tictactoe" | "memory";
  isMathGame?: boolean;
  stage?: number;
}

export const ARCADE_CATALOG: ArcadeGameMeta[] = [
  {
    slug: "2048",
    title: "2048",
    category: "Strategy",
    art: "/games/art/2048.svg",
    socialImage: "/games/social/2048.jpg",
    description: "Slide and merge matching power-of-two tiles using keyboard arrows or controls.",
    playableId: "2048",
  },
  {
    slug: "number-sequences",
    title: "Number Sequences",
    category: "Logic & Math",
    art: "/games/art/number-sequences.svg",
    socialImage: "/games/social/number-sequences.jpg",
    description: "Deduce arithmetic, geometric, square, and Fibonacci patterns.",
    playableId: "sequences",
  },
  {
    slug: "make-24",
    title: "Make 24",
    category: "Mental Math",
    art: "/games/art/make-24.svg",
    socialImage: "/games/social/make-24.jpg",
    description: "Combine four given numbers using +, -, ×, ÷ to evaluate to exactly 24.",
    playableId: "make24",
  },
  {
    slug: "tower-of-hanoi",
    title: "Tower of Hanoi",
    category: "Classic Puzzle",
    art: "/games/art/tower-of-hanoi.svg",
    socialImage: "/games/social/tower-of-hanoi.jpg",
    description: "Transfer stacked disks across three pegs without placing a larger disk on a smaller one.",
    playableId: "hanoi",
  },
  {
    slug: "tic-tac-toe",
    title: "Tic-Tac-Toe",
    category: "Board Strategy",
    art: "/games/art/tic-tac-toe.svg",
    socialImage: "/games/social/tic-tac-toe.jpg",
    description: "Play against a tactical opponent or challenge a friend on the same device.",
    playableId: "tictactoe",
  },
  {
    slug: "memory-match",
    title: "Memory Match",
    category: "Focus",
    art: "/games/art/memory-match.svg",
    socialImage: "/games/social/memory-match.jpg",
    description: "Match all mathematical symbol pairs in as few turns as possible.",
    playableId: "memory",
  },
  { slug: "sudoku", title: "Sudoku", category: "Grid Logic", art: "/games/art/sudoku.svg", socialImage: "/games/social/sudoku.jpg", description: "Classic 9×9 number placement challenge." },
  { slug: "minesweeper", title: "Minesweeper", category: "Deduction", art: "/games/art/minesweeper.svg", socialImage: "/games/social/minesweeper.jpg", description: "Clear safe cells using neighbor counts." },
  { slug: "chess", title: "Chess", category: "Board Strategy", art: "/games/art/chess.svg", socialImage: "/games/social/chess.jpg", description: "Classic tactical board strategy." },
  { slug: "eight-ball-pool", title: "Eight Ball Pool", category: "Sports Arcade", art: "/games/art/eight-ball-pool.svg", socialImage: "/games/social/eight-ball-pool.jpg", description: "Cue angles, spin, and pocket physics." },
  { slug: "basketball-shootout", title: "Basketball Shootout", category: "Sports Arcade", art: "/games/art/basketball-shootout.svg", socialImage: "/games/social/basketball-shootout.jpg", description: "Timed arc shooting challenge." },
  { slug: "table-tennis-rally", title: "Table Tennis Rally", category: "Sports Arcade", art: "/games/art/table-tennis-rally.svg", socialImage: "/games/social/table-tennis-rally.jpg", description: "Fast-paced paddle rally against the AI opponent." },
  { slug: "soccer-penalty", title: "Soccer Penalty", category: "Sports Arcade", art: "/games/art/soccer-penalty.svg", socialImage: "/games/social/soccer-penalty.jpg", description: "Aim past the keeper from the penalty spot." },
  { slug: "15-puzzle", title: "15 Puzzle", category: "Sliding Tiles", art: "/games/art/15-puzzle.svg", socialImage: "/games/social/15-puzzle.jpg", description: "Arrange numbered tiles 1 to 15 in order." },
  { slug: "wordle", title: "Word Guess", category: "Vocabulary", art: "/games/art/wordle.svg", socialImage: "/games/social/wordle.jpg", description: "Deduce the target word in six attempts." },
  { slug: "math-sprint", title: "Math Sprint", category: "Arithmetic", art: "/games/art/math-sprint.svg", socialImage: "/games/social/math-sprint.jpg", description: "Fast mental arithmetic drills." },
  { slug: "crossword", title: "Mini Crossword", category: "Word Logic", art: "/games/art/crossword.svg", socialImage: "/games/social/crossword.jpg", description: "Compact clue-based grid puzzle." },
  { slug: "mahjong", title: "Mahjong Match", category: "Tile Matching", art: "/games/art/mahjong.svg", socialImage: "/games/social/mahjong.jpg", description: "Clear free matching tile pairs." },
  { slug: "color-match", title: "Color Match", category: "Focus", art: "/games/art/color-match.svg", socialImage: "/games/social/color-match.jpg", description: "Rapid Stroop color-word attention test." },
  { slug: "iq-test", title: "Logic IQ Quiz", category: "Reasoning", art: "/games/art/iq-test.svg", socialImage: "/games/social/iq-test.jpg", description: "Short pattern and spatial reasoning set." },
  {
    slug: "counting-basket-20",
    title: "Interactive Counting to 20",
    category: "Interactive Math Games",
    art: "/games/art/counting-basket-20.svg",
    socialImage: "/games/social/number-sequences.jpg",
    description: "Drag or tap fruits, shells, and stars into the basket using a live ten-frame up to 20.",
    isMathGame: true,
    stage: 1,
  },
  {
    slug: "number-sequence-path-120",
    title: "Number Sequence Path to 120",
    category: "Interactive Math Games",
    art: "/games/art/number-sequence-path-120.svg",
    socialImage: "/games/social/number-sequences.jpg",
    description: "Complete missing stepping-stone numbers along a winding garden path from 1 to 120.",
    isMathGame: true,
    stage: 1,
  },
  {
    slug: "skip-counting-hopper",
    title: "Skip Counting Hopper: 2s, 5s, 10s",
    category: "Interactive Math Games",
    art: "/games/art/skip-counting-hopper.svg",
    socialImage: "/games/social/number-sequences.jpg",
    description: "Guide the pond frog across lily pads in the right +2, +5, or +10 skip counting order.",
    isMathGame: true,
    stage: 1,
  },
  {
    slug: "number-crocodile-compare",
    title: "Number Crocodile Comparison",
    category: "Interactive Math Games",
    art: "/games/art/number-crocodile-compare.svg",
    socialImage: "/games/social/number-sequences.jpg",
    description: "Drag or tap <, =, or > so the hungry crocodile opens its jaws toward the larger number.",
    isMathGame: true,
    stage: 1,
  },
  {
    slug: "ordinal-numbers-race",
    title: "Ordinal Numbers Race",
    category: "Interactive Math Games",
    art: "/games/art/ordinal-numbers-race.svg",
    socialImage: "/games/social/number-sequences.jpg",
    description: "Watch the animated finish line and identify every racer's ordinal rank from 1st to 10th.",
    isMathGame: true,
    stage: 1,
  },
  {
    slug: "tens-and-ones-blocks",
    title: "Tens and Ones Blocks",
    category: "Interactive Math Games",
    art: "/games/art/tens-and-ones-blocks.svg",
    socialImage: "/games/social/number-sequences.jpg",
    description: "Group base-ten rods of 10 and unit cubes of 1 to build any target two-digit number.",
    isMathGame: true,
    stage: 2,
  },
  {
    slug: "ordering-two-digit-numbers",
    title: "Comparing & Ordering Two-Digit Numbers",
    category: "Interactive Math Games",
    art: "/games/art/ordering-two-digit-numbers.svg",
    socialImage: "/games/social/number-sequences.jpg",
    description: "Compare tens and ones to sort two-digit numbers in ascending or descending order.",
    isMathGame: true,
    stage: 2,
  },
  {
    slug: "ocean-addition-10",
    title: "Ocean Addition Within 10",
    category: "Interactive Math Games",
    art: "/games/art/ocean-addition-10.svg",
    socialImage: "/games/social/number-sequences.jpg",
    description: "Combine colorful ocean fish groups to practice addition facts accurately up to 10.",
    isMathGame: true,
    stage: 2,
  },
  {
    slug: "subtraction-magic-10",
    title: "Subtraction Magic Within 10",
    category: "Interactive Math Games",
    art: "/games/art/subtraction-magic-10.svg",
    socialImage: "/games/social/number-sequences.jpg",
    description: "Tap glowing magic orbs to vanish the subtracted amount and count what remains.",
    isMathGame: true,
    stage: 2,
  },
  {
    slug: "fact-families-triangle",
    title: "Fact Families Triangle",
    category: "Interactive Math Games",
    art: "/games/art/fact-families-triangle.svg",
    socialImage: "/games/social/number-sequences.jpg",
    description: "Connect addition and subtraction facts linking the same three numbers in a triangle.",
    isMathGame: true,
    stage: 2,
  },
  {
    slug: "place-value-hundreds-thousands",
    title: "Hundreds & Thousands Place Value",
    category: "Interactive Math Games",
    art: "/games/art/place-value-hundreds-thousands.svg",
    socialImage: "/games/social/number-sequences.jpg",
    description: "Build and decompose multi-digit numbers in expanded form with 1000, 100, 10, and 1 blocks.",
    isMathGame: true,
    stage: 3,
  },
  {
    slug: "rounding-roller-10-100",
    title: "Rounding to Nearest 10 & 100",
    category: "Interactive Math Games",
    art: "/games/art/rounding-roller-10-100.svg",
    socialImage: "/games/social/number-sequences.jpg",
    description: "Roll the ball along the curved hill number line to round to the nearest ten or hundred.",
    isMathGame: true,
    stage: 3,
  },
  {
    slug: "even-odd-sorter",
    title: "Even & Odd Numbers Sorter",
    category: "Interactive Math Games",
    art: "/games/art/even-odd-sorter.svg",
    socialImage: "/games/social/number-sequences.jpg",
    description: "Sort numbers rapidly into even and odd bins by checking the highlighted ones digit.",
    isMathGame: true,
    stage: 3,
  },
  {
    slug: "repeating-patterns-builder",
    title: "Repeating Patterns Builder",
    category: "Interactive Math Games",
    art: "/games/art/repeating-patterns-builder.svg",
    socialImage: "/games/social/number-sequences.jpg",
    description: "Identify the repeating core unit across colored shapes and numbers to fill the missing slot.",
    isMathGame: true,
    stage: 3,
  },
  {
    slug: "growing-number-patterns",
    title: "Growing Number Patterns",
    category: "Interactive Math Games",
    art: "/games/art/growing-number-patterns.svg",
    socialImage: "/games/social/number-sequences.jpg",
    description: "Deduce the additive or multiplicative growth rule and predict the next number in the series.",
    isMathGame: true,
    stage: 3,
  },
  {
    slug: "arrays-repeated-addition",
    title: "Arrays & Repeated Addition",
    category: "Interactive Math Games",
    art: "/games/art/arrays-repeated-addition.svg",
    socialImage: "/games/social/number-sequences.jpg",
    description: "Build rectangular grids of rows and columns to connect repeated addition with multiplication.",
    isMathGame: true,
    stage: 4,
  },
  {
    slug: "multiplication-arena",
    title: "Interactive Multiplication Arena",
    category: "Interactive Math Games",
    art: "/games/art/multiplication-arena.svg",
    socialImage: "/games/social/number-sequences.jpg",
    description: "Match multiplication facts to their exact products across three progressive difficulty tiers.",
    isMathGame: true,
    stage: 4,
  },
  {
    slug: "equal-sharing-division",
    title: "Equal Sharing Division",
    category: "Interactive Math Games",
    art: "/games/art/equal-sharing-division.svg",
    socialImage: "/games/social/number-sequences.jpg",
    description: "Deal items fairly into baskets to discover the exact quotient of every division problem.",
    isMathGame: true,
    stage: 4,
  },
  {
    slug: "division-with-remainders",
    title: "Division with Remainders",
    category: "Interactive Math Games",
    art: "/games/art/division-with-remainders.svg",
    socialImage: "/games/social/number-sequences.jpg",
    description: "Inspect equal groups and leftover trays to identify both the quotient and remainder accurately.",
    isMathGame: true,
    stage: 4,
  },
  {
    slug: "factors-multiples-primes",
    title: "Factors, Multiples & Primes",
    category: "Interactive Math Games",
    art: "/games/art/factors-multiples-primes.svg",
    socialImage: "/games/social/number-sequences.jpg",
    description: "Hunt prime numbers, factors, and multiples inside an interactive 12-tile sieve grid.",
    isMathGame: true,
    stage: 4,
  },
  {
    slug: "visual-equivalent-fractions",
    title: "Visual Equivalent Fractions",
    category: "Interactive Math Games",
    art: "/games/art/visual-equivalent-fractions.svg",
    socialImage: "/games/social/number-sequences.jpg",
    description: "Shade and match pizza and circle slices to discover fractions with identical value.",
    isMathGame: true,
    stage: 5,
  },
  {
    slug: "comparing-ordering-fractions",
    title: "Comparing & Ordering Fractions",
    category: "Interactive Math Games",
    art: "/games/art/comparing-ordering-fractions.svg",
    socialImage: "/games/social/number-sequences.jpg",
    description: "Place each fraction accurately on the 0 to 1 number line to compare and order values.",
    isMathGame: true,
    stage: 5,
  },
  {
    slug: "adding-subtracting-fractions",
    title: "Adding & Subtracting Fractions",
    category: "Interactive Math Games",
    art: "/games/art/adding-subtracting-fractions.svg",
    socialImage: "/games/social/number-sequences.jpg",
    description: "Combine and remove shaded fraction bar segments to solve visual addition and subtraction.",
    isMathGame: true,
    stage: 5,
  },
  {
    slug: "mixed-improper-fractions",
    title: "Mixed Numbers & Improper Fractions",
    category: "Interactive Math Games",
    art: "/games/art/mixed-improper-fractions.svg",
    socialImage: "/games/social/number-sequences.jpg",
    description: "Convert seamlessly between whole shapes with leftover parts and improper fractions.",
    isMathGame: true,
    stage: 5,
  },
  {
    slug: "fractions-of-a-group",
    title: "Fractions of a Group",
    category: "Interactive Math Games",
    art: "/games/art/fractions-of-a-group.svg",
    socialImage: "/games/social/number-sequences.jpg",
    description: "Select the exact fraction of colored objects from a group and practice simplifying.",
    isMathGame: true,
    stage: 5,
  },
  {
    slug: "decimals-grid-rounding",
    title: "Decimals Grid & Rounding",
    category: "Interactive Math Games",
    art: "/games/art/decimals-grid-rounding.svg",
    socialImage: "/games/social/number-sequences.jpg",
    description: "Shade a 100-grid to compare tenths and hundredths and practice rounding decimals.",
    isMathGame: true,
    stage: 6,
  },
  {
    slug: "fractions-decimals-percents-match",
    title: "Fractions, Decimals & Percents Match",
    category: "Interactive Math Games",
    art: "/games/art/fractions-decimals-percents-match.svg",
    socialImage: "/games/social/number-sequences.jpg",
    description: "Match equivalent values seamlessly across fraction, decimal, and percent forms.",
    isMathGame: true,
    stage: 6,
  },
  {
    slug: "ratios-proportions-balance",
    title: "Ratios & Proportions Balance",
    category: "Interactive Math Games",
    art: "/games/art/ratios-proportions-balance.svg",
    socialImage: "/games/social/number-sequences.jpg",
    description: "Balance equivalent ratios on an interactive scale by solving the missing term.",
    isMathGame: true,
    stage: 6,
  },
  {
    slug: "percent-of-a-number-hunt",
    title: "Finding a Percent of a Number",
    category: "Interactive Math Games",
    art: "/games/art/percent-of-a-number-hunt.svg",
    socialImage: "/games/social/number-sequences.jpg",
    description: "Calculate percentages visually with a live 0% to 100% benchmark ribbon bar.",
    isMathGame: true,
    stage: 6,
  },
  {
    slug: "percent-change-discounts-shop",
    title: "Percent Change & Discounts Game",
    category: "Interactive Math Games",
    art: "/games/art/percent-change-discounts-shop.svg",
    socialImage: "/games/social/number-sequences.jpg",
    description: "Compute final prices after percentage discounts or markups in real-world shopping rounds.",
    isMathGame: true,
    stage: 6,
  },
  {
    slug: "shape-monsters-2d",
    title: "2D Shape Monsters",
    category: "Interactive Math Games",
    art: "/games/art/shape-monsters-2d.svg",
    socialImage: "/games/social/number-sequences.jpg",
    description: "Match and feed friendly geometric monsters by their flat polygon names and side counts.",
    isMathGame: true,
    stage: 7,
  },
  {
    slug: "solids-explorer-3d",
    title: "3D Solids Explorer",
    category: "Interactive Math Games",
    art: "/games/art/solids-explorer-3d.svg",
    socialImage: "/games/social/number-sequences.jpg",
    description: "Match cubes, cylinders, cones, and pyramids with their exact unfolded 2D nets.",
    isMathGame: true,
    stage: 7,
  },
  {
    slug: "interactive-protractor-angles",
    title: "Interactive Protractor & Angles",
    category: "Interactive Math Games",
    art: "/games/art/interactive-protractor-angles.svg",
    socialImage: "/games/social/number-sequences.jpg",
    description: "Rotate the glowing protractor ray to measure and construct acute, right, and obtuse angles.",
    isMathGame: true,
    stage: 7,
  },
  {
    slug: "symmetry-mirror-grid",
    title: "Line & Rotational Symmetry",
    category: "Interactive Math Games",
    art: "/games/art/symmetry-mirror-grid.svg",
    socialImage: "/games/social/number-sequences.jpg",
    description: "Reflect colored tiles across the center mirror line to complete symmetrical patterns.",
    isMathGame: true,
    stage: 7,
  },
  {
    slug: "triangles-quadrilaterals-sorter",
    title: "Classifying Triangles & Quadrilaterals",
    category: "Interactive Math Games",
    art: "/games/art/triangles-quadrilaterals-sorter.svg",
    socialImage: "/games/social/number-sequences.jpg",
    description: "Sort triangles and quadrilaterals accurately using right-angle boxes and equal-side marks.",
    isMathGame: true,
    stage: 7,
  },
  {
    slug: "perimeter-area-grid-builder",
    title: "Perimeter & Area Grid Builder",
    category: "Interactive Math Games",
    art: "/games/art/perimeter-area-grid-builder.svg",
    socialImage: "/games/social/number-sequences.jpg",
    description: "Build shapes on a square grid to match exact target area and perimeter counts.",
    isMathGame: true,
    stage: 8,
  },
  {
    slug: "triangle-circle-area-lab",
    title: "Triangle & Circle Area Lab",
    category: "Interactive Math Games",
    art: "/games/art/triangle-circle-area-lab.svg",
    socialImage: "/games/social/number-sequences.jpg",
    description: "Calculate triangle and circle areas using interactive base, height, and radius visuals.",
    isMathGame: true,
    stage: 8,
  },
  {
    slug: "volume-packer-3d",
    title: "3D Volume Packer",
    category: "Interactive Math Games",
    art: "/games/art/volume-packer-3d.svg",
    socialImage: "/games/social/number-sequences.jpg",
    description: "Pack rectangular prisms and cylinders with unit cube layers to compute volume.",
    isMathGame: true,
    stage: 8,
  },
  {
    slug: "pythagorean-theorem-visual",
    title: "Pythagorean Theorem Visual",
    category: "Interactive Math Games",
    art: "/games/art/pythagorean-theorem-visual.svg",
    socialImage: "/games/social/number-sequences.jpg",
    description: "Explore the visual square proof and solve for the hypotenuse or missing leg.",
    isMathGame: true,
    stage: 8,
  },
  {
    slug: "parallel-lines-transversals",
    title: "Parallel Lines & Transversals",
    category: "Interactive Math Games",
    art: "/games/art/parallel-lines-transversals.svg",
    socialImage: "/games/social/number-sequences.jpg",
    description: "Find alternate interior, corresponding, and supplementary angles across parallel lines.",
    isMathGame: true,
    stage: 8,
  },
  {
    slug: "interactive-analog-digital-clock",
    title: "Interactive Analog & Digital Clock",
    category: "Interactive Math Games",
    art: "/games/art/interactive-analog-digital-clock.svg",
    socialImage: "/games/social/number-sequences.jpg",
    description: "Move the hour and minute hands to match every target digital time accurately.",
    isMathGame: true,
    stage: 9,
  },
  {
    slug: "elapsed-time-journey",
    title: "Elapsed Time Journey",
    category: "Interactive Math Games",
    art: "/games/art/elapsed-time-journey.svg",
    socialImage: "/games/social/number-sequences.jpg",
    description: "Calculate the exact duration in hours and minutes between start and end times.",
    isMathGame: true,
    stage: 9,
  },
  {
    slug: "counting-money-making-change",
    title: "Counting Money & Making Change",
    category: "Interactive Math Games",
    art: "/games/art/counting-money-making-change.svg",
    socialImage: "/games/social/number-sequences.jpg",
    description: "Combine banknotes and coins in the cashier tray to return exact change.",
    isMathGame: true,
    stage: 9,
  },
  {
    slug: "length-mass-unit-converter-game",
    title: "Length & Mass Unit Converter Game",
    category: "Interactive Math Games",
    art: "/games/art/length-mass-unit-converter-game.svg",
    socialImage: "/games/social/number-sequences.jpg",
    description: "Convert and compare centimeters, meters, kilometers, grams, and kilograms.",
    isMathGame: true,
    stage: 9,
  },
  {
    slug: "capacity-temperature-lab",
    title: "Capacity & Temperature Lab",
    category: "Interactive Math Games",
    art: "/games/art/capacity-temperature-lab.svg",
    socialImage: "/games/social/number-sequences.jpg",
    description: "Read graduated liter and milliliter beakers alongside Celsius thermometer scales.",
    isMathGame: true,
    stage: 9,
  },
  {
    slug: "negative-numbers-submarine",
    title: "Negative Numbers Submarine",
    category: "Interactive Math Games",
    art: "/games/art/negative-numbers-submarine.svg",
    socialImage: "/games/social/number-sequences.jpg",
    description: "Dive above and below sea level along a vertical number line to solve signed integer moves.",
    isMathGame: true,
    stage: 10,
  },
  {
    slug: "absolute-value-distance",
    title: "Absolute Value Distance",
    category: "Interactive Math Games",
    art: "/games/art/absolute-value-distance.svg",
    socialImage: "/games/social/number-sequences.jpg",
    description: "Measure distance from zero and compare absolute values on a live number line.",
    isMathGame: true,
    stage: 10,
  },
  {
    slug: "exponents-square-roots-tower",
    title: "Exponents & Square Roots Tower",
    category: "Interactive Math Games",
    art: "/games/art/exponents-square-roots-tower.svg",
    socialImage: "/games/social/number-sequences.jpg",
    description: "Evaluate powers, square roots, and cube roots to climb every tier of the tower.",
    isMathGame: true,
    stage: 10,
  },
  {
    slug: "order-of-operations-pemdas",
    title: "Order of Operations PEMDAS",
    category: "Interactive Math Games",
    art: "/games/art/order-of-operations-pemdas.svg",
    socialImage: "/games/social/number-sequences.jpg",
    description: "Unlock bridge locks in strict parentheses, exponents, multiply/divide, add/subtract order.",
    isMathGame: true,
    stage: 10,
  },
  {
    slug: "scientific-notation-rocket",
    title: "Scientific Notation Rocket",
    category: "Interactive Math Games",
    art: "/games/art/scientific-notation-rocket.svg",
    socialImage: "/games/social/number-sequences.jpg",
    description: "Convert huge and tiny numbers into exact scientific notation form a × 10ⁿ.",
    isMathGame: true,
    stage: 10,
  },
  {
    slug: "combining-like-terms",
    title: "Combining Like Terms",
    category: "Interactive Math Games",
    art: "/games/art/combining-like-terms.svg",
    socialImage: "/games/social/number-sequences.jpg",
    description: "Sort and combine algebraic like terms to simplify multi-term expressions cleanly.",
    isMathGame: true,
    stage: 11,
  },
  {
    slug: "one-step-equations-balance",
    title: "One-Step Equations Balance",
    category: "Interactive Math Games",
    art: "/games/art/one-step-equations-balance.svg",
    socialImage: "/games/social/number-sequences.jpg",
    description: "Keep both pans balanced with inverse operations to solve for the unknown x.",
    isMathGame: true,
    stage: 11,
  },
  {
    slug: "multi-step-equations-solver",
    title: "Multi-Step Equations Solver",
    category: "Interactive Math Games",
    art: "/games/art/multi-step-equations-solver.svg",
    socialImage: "/games/social/number-sequences.jpg",
    description: "Solve two-step, parenthesis, and variable-on-both-sides equations with smart hints.",
    isMathGame: true,
    stage: 11,
  },
  {
    slug: "inequalities-number-line",
    title: "Inequalities on Number Line",
    category: "Interactive Math Games",
    art: "/games/art/inequalities-number-line.svg",
    socialImage: "/games/social/number-sequences.jpg",
    description: "Interpret open and closed boundary circles and ray directions for inequalities.",
    isMathGame: true,
    stage: 11,
  },
  {
    slug: "coordinate-plane-slope-finder",
    title: "Coordinate Plane & Slope Finder",
    category: "Interactive Math Games",
    art: "/games/art/coordinate-plane-slope-finder.svg",
    socialImage: "/games/social/number-sequences.jpg",
    description: "Locate points across all 4 quadrants and calculate line slopes using rise over run.",
    isMathGame: true,
    stage: 11,
  },
  {
    slug: "bar-graphs-line-plots-explorer",
    title: "Bar Graphs & Line Plots Explorer",
    category: "Interactive Math Games",
    art: "/games/art/bar-graphs-line-plots-explorer.svg",
    socialImage: "/games/social/number-sequences.jpg",
    description: "Read visual data charts and build interactive bar graphs and line plots.",
    isMathGame: true,
    stage: 12,
  },
  {
    slug: "mean-median-mode-lab",
    title: "Mean, Median & Mode Lab",
    category: "Interactive Math Games",
    art: "/games/art/mean-median-mode-lab.svg",
    socialImage: "/games/social/number-sequences.jpg",
    description: "Move data dots on the number line to see mean, median, and mode update live.",
    isMathGame: true,
    stage: 12,
  },
  {
    slug: "probability-spinner-dice",
    title: "Probability Spinner & Dice",
    category: "Interactive Math Games",
    art: "/games/art/probability-spinner-dice.svg",
    socialImage: "/games/social/number-sequences.jpg",
    description: "Simulate random spins and dice rolls to master theoretical probability.",
    isMathGame: true,
    stage: 12,
  },
  {
    slug: "permutations-combinations-vault",
    title: "Permutations & Combinations Vault",
    category: "Interactive Math Games",
    art: "/games/art/permutations-combinations-vault.svg",
    socialImage: "/games/social/number-sequences.jpg",
    description: "Distinguish order matters (nPr) vs. unordered sets (nCr) to unlock the vault.",
    isMathGame: true,
    stage: 12,
  },
  {
    slug: "unit-circle-trigonometry-explorer",
    title: "Unit Circle & Trigonometry Explorer",
    category: "Interactive Math Games",
    art: "/games/art/unit-circle-trigonometry-explorer.svg",
    socialImage: "/games/social/number-sequences.jpg",
    description: "Sweep angles around the unit circle to explore exact sin, cos, and tan ratios.",
    isMathGame: true,
    stage: 12,
  },
];

export {
  PUZZLES_CATALOG,
  PUZZLE_CATEGORIES,
  getLocalizedPuzzle,
  getPuzzleImageSrc,
  checkPuzzleAnswer,
  getPuzzleOfTheDay,
  normalizePuzzleDigits,
  type MathPuzzleMeta,
  type PuzzleCategoryId,
} from "./puzzles-catalog";

type GameTranslation = Pick<ArcadeGameMeta, "title" | "category" | "description">;

const GAME_AR: Record<string, GameTranslation> = {
  "2048": {
    title: "لعبة 2048",
    category: "استراتيجية",
    description: "حرّك وادمج المربعات المتطابقة من مضاعفات الرقم 2 باستخدام الأسهم أو الأزرار.",
  },
  "number-sequences": {
    title: "المتتاليات العددية",
    category: "منطق ورياضيات",
    description: "استنتج الأنماط الحسابية والهندسية والمربعات ومتتالية فيبوناتشي.",
  },
  "make-24": {
    title: "تكوين الرقم 24",
    category: "حساب ذهني",
    description: "ادمج أربعة أرقام عبر (+، -، ×، ÷) للوصول إلى الناتج 24 بالضبط.",
  },
  "tower-of-hanoi": {
    title: "برج هانوي",
    category: "لغز كلاسيكي",
    description: "انقل الأقراص بين الأعمدة الثلاثة دون وضع قرص كبير فوق آخر أصغر منه.",
  },
  "tic-tac-toe": {
    title: "إكس أو (X/O)",
    category: "استراتيجية لوحية",
    description: "نافس الذكاء التكتيكي أو تحدَّ صديقًا على نفس الجهاز.",
  },
  "memory-match": {
    title: "تطابق الذاكرة",
    category: "تركيز",
    description: "طابق جميع أزواج الرموز الرياضية بأقل عدد ممكن من المحاولات.",
  },
  sudoku: {
    title: "سودوكو",
    category: "منطق شبكي",
    description: "تحدي ترتيب الأرقام الكلاسيكي في شبكة 9×9 دون تكرار.",
  },
  minesweeper: {
    title: "كاسحة الألغام",
    category: "استنتاج",
    description: "اكشف الخانات الآمنة اعتمادًا على أرقام الخانات المجاورة.",
  },
  chess: {
    title: "الشطرنج",
    category: "استراتيجية لوحية",
    description: "تحدي الشطرنج الكلاسيكي بحركات قانونية كاملة ضد الخصم.",
  },
  "eight-ball-pool": {
    title: "بلياردو 8 كرات",
    category: "أركيد رياضي",
    description: "تصويب بالزاوية وقوة الضربة مع فيزياء التصادم والجيوب الستة.",
  },
  "basketball-shootout": {
    title: "رميات كرة السلة",
    category: "أركيد رياضي",
    description: "تحدي التصويب الموقوت بمسار مقوس وفيزياء الحلقة واللوحة.",
  },
  "table-tennis-rally": {
    title: "تنس الطاولة",
    category: "أركيد رياضي",
    description: "مباراة تنس طاولة سريعة بتحكم مباشر وسرعة متزايدة للكرة.",
  },
  "soccer-penalty": {
    title: "ركلات الترجيح",
    category: "أركيد رياضي",
    description: "صوّب الكرة نحو زوايا المرمى وتجاوز حارس المرمى.",
  },
  "15-puzzle": {
    title: "لغز 15",
    category: "بلاط منزلق",
    description: "رتّب البلاطات المرقمة من 1 إلى 15 بالترتيب الصحيح.",
  },
  wordle: {
    title: "تخمين الكلمة",
    category: "مفردات",
    description: "اكتشف الكلمة المكونة من 5 أحرف خلال 6 محاولات فقط.",
  },
  "math-sprint": {
    title: "سباق الحساب",
    category: "حساب سريع",
    description: "تمارين حساب ذهني سريعة وموقوتة لرفع سرعة البديهة.",
  },
  crossword: {
    title: "كلمات متقاطعة مصغرة",
    category: "منطق لغوي",
    description: "شبكة كلمات متقاطعة سريعة مع تلميحات أفقية وعمودية.",
  },
  mahjong: {
    title: "تطابق ما جونغ",
    category: "مطابقة البلاط",
    description: "طابق البلاطات الحرة المتماثلة لتصفية اللوحة بالكامل.",
  },
  "color-match": {
    title: "تطابق الألوان",
    category: "تركيز",
    description: "اختبار ستروب السريع لمطابقة اللون والمعنى تحت الضغط.",
  },
  "iq-test": {
    title: "اختبار الذكاء المنطقي",
    category: "استدلال",
    description: "مجموعة مركّزة من أسئلة الأنماط والاستنتاج المنطقي.",
  },
  ...MATH_GAMES_STAGE1_AR,
  ...MATH_GAMES_STAGE2_AR,
  ...MATH_GAMES_STAGE3_AR,
  ...MATH_GAMES_STAGE4_AR,
  ...MATH_GAMES_STAGE5_AR,
  ...MATH_GAMES_STAGE6_AR,
  ...MATH_GAMES_STAGE7_AR,
  ...MATH_GAMES_STAGE8_AR,
  ...MATH_GAMES_STAGE9_AR,
  ...MATH_GAMES_STAGE10_AR,
  ...MATH_GAMES_STAGE11_AR,
  ...MATH_GAMES_STAGE12_AR,
};

export function getLocalizedGame(game: ArcadeGameMeta, locale: LocaleCode): ArcadeGameMeta {
  if (locale === "ar" && GAME_AR[game.slug]) {
    return { ...game, ...GAME_AR[game.slug] };
  }
  if (locale === "it" && IT_GAMES_ALL[game.slug]) {
    return { ...game, ...IT_GAMES_ALL[game.slug] };
  }
  if (locale === "bn" && BN_GAMES_ALL[game.slug]) {
    return { ...game, ...BN_GAMES_ALL[game.slug] };
  }
  if (locale === "id" && ID_GAMES_ALL[game.slug]) {
    return { ...game, ...ID_GAMES_ALL[game.slug] };
  }
  if (locale === "ur" && UR_GAMES_ALL[game.slug]) {
    return { ...game, ...UR_GAMES_ALL[game.slug] };
  }
  if (locale === "ru" && RU_MATH_GAMES[game.slug]) {
    return { ...game, ...RU_MATH_GAMES[game.slug] };
  }
  const extra =
    MATH_GAMES_STAGE1_META[locale]?.[game.slug] ||
    MATH_GAMES_STAGE2_META[locale]?.[game.slug] ||
    MATH_GAMES_STAGE3_META[locale]?.[game.slug] ||
    MATH_GAMES_STAGE4_META[locale]?.[game.slug] ||
    MATH_GAMES_STAGE5_META[locale]?.[game.slug] ||
    MATH_GAMES_STAGE6_META[locale]?.[game.slug] ||
    MATH_GAMES_STAGE7_META[locale]?.[game.slug] ||
    MATH_GAMES_STAGE8_META[locale]?.[game.slug] ||
    MATH_GAMES_STAGE9_META[locale]?.[game.slug] ||
    MATH_GAMES_STAGE10_META[locale]?.[game.slug] ||
    MATH_GAMES_STAGE11_META[locale]?.[game.slug] ||
    MATH_GAMES_STAGE12_META[locale]?.[game.slug] ||
    GAMES_EXTRA[locale]?.[game.slug];
  if (extra) {
    return { ...game, ...extra };
  }
  return game;
}


