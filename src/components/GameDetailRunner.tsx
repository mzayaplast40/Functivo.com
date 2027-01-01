"use client";

import React from "react";
import {
  Game15Puzzle,
  Game2048,
  GameColorMatch,
  GameIqQuiz,
  GameMake24,
  GameMathSprint,
  GameMemoryMatch,
  GameMinesweeper,
  GameNumberSequences,
  GameSudoku,
  GameTicTacToe,
  GameTowerOfHanoi,
  GameWordle,
} from "@/components/PlayableArcade";
import {
  GameBasketballShootout,
  GameChess,
  GameCrossword,
  GameEightBallPool,
  GameMahjong,
  GameSoccerPenalty,
  GameTableTennis,
} from "@/components/ExtraArcadeGames";
import type { LocaleCode, UIDictionary } from "@/i18n/translations";
import { IqEstimatorEnhanced } from "@/components/expansion/IqEstimatorEnhanced";
import { CountingBasketGame } from "@/components/math-games/CountingBasketGame";
import { SequencePathGame } from "@/components/math-games/SequencePathGame";
import { SkipCountingHopperGame } from "@/components/math-games/SkipCountingHopperGame";
import { CrocodileCompareGame } from "@/components/math-games/CrocodileCompareGame";
import { OrdinalRaceGame } from "@/components/math-games/OrdinalRaceGame";
import { TensOnesBlocksGame } from "@/components/math-games/TensOnesBlocksGame";
import { OrderingTwoDigitGame } from "@/components/math-games/OrderingTwoDigitGame";
import { OceanAdditionGame } from "@/components/math-games/OceanAdditionGame";
import { SubtractionMagicGame } from "@/components/math-games/SubtractionMagicGame";
import { FactFamiliesTriangleGame } from "@/components/math-games/FactFamiliesTriangleGame";
import { PlaceValueThousandsGame } from "@/components/math-games/PlaceValueThousandsGame";
import { RoundingRollerGame } from "@/components/math-games/RoundingRollerGame";
import { EvenOddSorterGame } from "@/components/math-games/EvenOddSorterGame";
import { RepeatingPatternsGame } from "@/components/math-games/RepeatingPatternsGame";
import { GrowingPatternsGame } from "@/components/math-games/GrowingPatternsGame";
import { ArraysRepeatedAdditionGame } from "@/components/math-games/ArraysRepeatedAdditionGame";
import { MultiplicationArenaGame } from "@/components/math-games/MultiplicationArenaGame";
import { EqualSharingDivisionGame } from "@/components/math-games/EqualSharingDivisionGame";
import { DivisionRemaindersGame } from "@/components/math-games/DivisionRemaindersGame";
import { FactorsMultiplesPrimesGame } from "@/components/math-games/FactorsMultiplesPrimesGame";
import { EquivalentFractionsGame } from "@/components/math-games/EquivalentFractionsGame";
import { OrderingFractionsGame } from "@/components/math-games/OrderingFractionsGame";
import { AddSubtractFractionsGame } from "@/components/math-games/AddSubtractFractionsGame";
import { MixedImproperGame } from "@/components/math-games/MixedImproperGame";
import { FractionsOfGroupGame } from "@/components/math-games/FractionsOfGroupGame";
import { DecimalsGridGame } from "@/components/math-games/DecimalsGridGame";
import { FdpMatchGame } from "@/components/math-games/FdpMatchGame";
import { RatiosBalanceGame } from "@/components/math-games/RatiosBalanceGame";
import { PercentOfNumberGame } from "@/components/math-games/PercentOfNumberGame";
import { PercentChangeShopGame } from "@/components/math-games/PercentChangeShopGame";
import { ShapeMonsters2DGame } from "@/components/math-games/ShapeMonsters2DGame";
import { SolidsExplorer3DGame } from "@/components/math-games/SolidsExplorer3DGame";
import { ProtractorAnglesGame } from "@/components/math-games/ProtractorAnglesGame";
import { SymmetryMirrorGame } from "@/components/math-games/SymmetryMirrorGame";
import { TrianglesQuadsSorterGame } from "@/components/math-games/TrianglesQuadsSorterGame";
import { PerimeterAreaGridGame } from "@/components/math-games/PerimeterAreaGridGame";
import { TriangleCircleAreaGame } from "@/components/math-games/TriangleCircleAreaGame";
import { VolumePacker3DGame } from "@/components/math-games/VolumePacker3DGame";
import { PythagoreanVisualGame } from "@/components/math-games/PythagoreanVisualGame";
import { ParallelTransversalsGame } from "@/components/math-games/ParallelTransversalsGame";
import { AnalogClockGame } from "@/components/math-games/AnalogClockGame";
import { ElapsedTimeJourneyGame } from "@/components/math-games/ElapsedTimeJourneyGame";
import { CountingMoneyGame } from "@/components/math-games/CountingMoneyGame";
import { UnitConverterGame } from "@/components/math-games/UnitConverterGame";
import { CapacityTempLabGame } from "@/components/math-games/CapacityTempLabGame";
import { NegativeSubmarineGame } from "@/components/math-games/NegativeSubmarineGame";
import { AbsoluteValueGame } from "@/components/math-games/AbsoluteValueGame";
import { ExponentsRootsGame } from "@/components/math-games/ExponentsRootsGame";
import { PemdasBridgeGame } from "@/components/math-games/PemdasBridgeGame";
import { ScientificNotationGame } from "@/components/math-games/ScientificNotationGame";
import { CombiningLikeTermsGame } from "@/components/math-games/CombiningLikeTermsGame";
import { OneStepEquationsGame } from "@/components/math-games/OneStepEquationsGame";
import { MultiStepEquationsGame } from "@/components/math-games/MultiStepEquationsGame";
import { InequalitiesNumberLineGame } from "@/components/math-games/InequalitiesNumberLineGame";
import { CoordinateSlopeGame } from "@/components/math-games/CoordinateSlopeGame";
import { BarGraphsLinePlotsGame } from "@/components/math-games/BarGraphsLinePlotsGame";
import { MeanMedianModeLabGame } from "@/components/math-games/MeanMedianModeLabGame";
import { ProbabilitySpinnerDiceGame } from "@/components/math-games/ProbabilitySpinnerDiceGame";
import { PermutationsCombinationsVaultGame } from "@/components/math-games/PermutationsCombinationsVaultGame";
import { UnitCircleTrigGame } from "@/components/math-games/UnitCircleTrigGame";

export function GameDetailRunner({
  slug,
  title,
  art,
  dict,
  locale = "en",
}: {
  slug: string;
  title: string;
  art: string;
  dict: UIDictionary;
  locale?: LocaleCode;
}) {
  switch (slug) {
    case "counting-basket-20":
      return <CountingBasketGame locale={locale} />;
    case "number-sequence-path-120":
      return <SequencePathGame locale={locale} />;
    case "skip-counting-hopper":
      return <SkipCountingHopperGame locale={locale} />;
    case "number-crocodile-compare":
      return <CrocodileCompareGame locale={locale} />;
    case "ordinal-numbers-race":
      return <OrdinalRaceGame locale={locale} />;
    case "tens-and-ones-blocks":
      return <TensOnesBlocksGame locale={locale} />;
    case "ordering-two-digit-numbers":
      return <OrderingTwoDigitGame locale={locale} />;
    case "ocean-addition-10":
      return <OceanAdditionGame locale={locale} />;
    case "subtraction-magic-10":
      return <SubtractionMagicGame locale={locale} />;
    case "fact-families-triangle":
      return <FactFamiliesTriangleGame locale={locale} />;
    case "place-value-hundreds-thousands":
      return <PlaceValueThousandsGame locale={locale} />;
    case "rounding-roller-10-100":
      return <RoundingRollerGame locale={locale} />;
    case "even-odd-sorter":
      return <EvenOddSorterGame locale={locale} />;
    case "repeating-patterns-builder":
      return <RepeatingPatternsGame locale={locale} />;
    case "growing-number-patterns":
      return <GrowingPatternsGame locale={locale} />;
    case "arrays-repeated-addition":
      return <ArraysRepeatedAdditionGame locale={locale} />;
    case "multiplication-arena":
      return <MultiplicationArenaGame locale={locale} />;
    case "equal-sharing-division":
      return <EqualSharingDivisionGame locale={locale} />;
    case "division-with-remainders":
      return <DivisionRemaindersGame locale={locale} />;
    case "factors-multiples-primes":
      return <FactorsMultiplesPrimesGame locale={locale} />;
    case "visual-equivalent-fractions":
      return <EquivalentFractionsGame locale={locale} />;
    case "comparing-ordering-fractions":
      return <OrderingFractionsGame locale={locale} />;
    case "adding-subtracting-fractions":
      return <AddSubtractFractionsGame locale={locale} />;
    case "mixed-improper-fractions":
      return <MixedImproperGame locale={locale} />;
    case "fractions-of-a-group":
      return <FractionsOfGroupGame locale={locale} />;
    case "decimals-grid-rounding":
      return <DecimalsGridGame locale={locale} />;
    case "fractions-decimals-percents-match":
      return <FdpMatchGame locale={locale} />;
    case "ratios-proportions-balance":
      return <RatiosBalanceGame locale={locale} />;
    case "percent-of-a-number-hunt":
      return <PercentOfNumberGame locale={locale} />;
    case "percent-change-discounts-shop":
      return <PercentChangeShopGame locale={locale} />;
    case "shape-monsters-2d":
      return <ShapeMonsters2DGame locale={locale} />;
    case "solids-explorer-3d":
      return <SolidsExplorer3DGame locale={locale} />;
    case "interactive-protractor-angles":
      return <ProtractorAnglesGame locale={locale} />;
    case "symmetry-mirror-grid":
      return <SymmetryMirrorGame locale={locale} />;
    case "triangles-quadrilaterals-sorter":
      return <TrianglesQuadsSorterGame locale={locale} />;
    case "perimeter-area-grid-builder":
      return <PerimeterAreaGridGame locale={locale} />;
    case "triangle-circle-area-lab":
      return <TriangleCircleAreaGame locale={locale} />;
    case "volume-packer-3d":
      return <VolumePacker3DGame locale={locale} />;
    case "pythagorean-theorem-visual":
      return <PythagoreanVisualGame locale={locale} />;
    case "parallel-lines-transversals":
      return <ParallelTransversalsGame locale={locale} />;
    case "interactive-analog-digital-clock":
      return <AnalogClockGame locale={locale} />;
    case "elapsed-time-journey":
      return <ElapsedTimeJourneyGame locale={locale} />;
    case "counting-money-making-change":
      return <CountingMoneyGame locale={locale} />;
    case "length-mass-unit-converter-game":
      return <UnitConverterGame locale={locale} />;
    case "capacity-temperature-lab":
      return <CapacityTempLabGame locale={locale} />;
    case "negative-numbers-submarine":
      return <NegativeSubmarineGame locale={locale} />;
    case "absolute-value-distance":
      return <AbsoluteValueGame locale={locale} />;
    case "exponents-square-roots-tower":
      return <ExponentsRootsGame locale={locale} />;
    case "order-of-operations-pemdas":
      return <PemdasBridgeGame locale={locale} />;
    case "scientific-notation-rocket":
      return <ScientificNotationGame locale={locale} />;
    case "combining-like-terms":
      return <CombiningLikeTermsGame locale={locale} />;
    case "one-step-equations-balance":
      return <OneStepEquationsGame locale={locale} />;
    case "multi-step-equations-solver":
      return <MultiStepEquationsGame locale={locale} />;
    case "inequalities-number-line":
      return <InequalitiesNumberLineGame locale={locale} />;
    case "coordinate-plane-slope-finder":
      return <CoordinateSlopeGame locale={locale} />;
    case "bar-graphs-line-plots-explorer":
      return <BarGraphsLinePlotsGame locale={locale} />;
    case "mean-median-mode-lab":
      return <MeanMedianModeLabGame locale={locale} />;
    case "probability-spinner-dice":
      return <ProbabilitySpinnerDiceGame locale={locale} />;
    case "permutations-combinations-vault":
      return <PermutationsCombinationsVaultGame locale={locale} />;
    case "unit-circle-trigonometry-explorer":
      return <UnitCircleTrigGame locale={locale} />;
    case "2048":
      return <Game2048 labels={{ score: dict.games.score, reset: dict.games.reset }} />;
    case "number-sequences":
      return <GameNumberSequences labels={{ score: dict.games.score, reset: dict.games.reset }} />;
    case "make-24":
      return <GameMake24 labels={{ reset: dict.games.reset }} />;
    case "tower-of-hanoi":
      return <GameTowerOfHanoi labels={{ moves: dict.games.moves, reset: dict.games.reset }} />;
    case "tic-tac-toe":
      return <GameTicTacToe labels={{ reset: dict.games.reset }} />;
    case "memory-match":
      return <GameMemoryMatch labels={{ moves: dict.games.moves, reset: dict.games.reset }} />;
    case "15-puzzle":
      return <Game15Puzzle labels={{ moves: dict.games.moves, reset: dict.games.reset }} />;
    case "minesweeper":
      return <GameMinesweeper labels={{ reset: dict.games.reset }} />;
    case "sudoku":
      return <GameSudoku labels={{ reset: dict.games.reset }} />;
    case "math-sprint":
      return <GameMathSprint labels={{ score: dict.games.score, reset: dict.games.reset }} />;
    case "color-match":
      return <GameColorMatch labels={{ score: dict.games.score, reset: dict.games.reset }} />;
    case "wordle":
      return <GameWordle labels={{ reset: dict.games.reset }} />;
    case "iq-test":
      return <IqEstimatorEnhanced locale={locale} />;
    case "chess":
      return <GameChess labels={{ reset: dict.games.reset }} />;
    case "soccer-penalty":
      return <GameSoccerPenalty labels={{ score: dict.games.score, reset: dict.games.reset }} />;
    case "basketball-shootout":
      return <GameBasketballShootout labels={{ score: dict.games.score, reset: dict.games.reset }} />;
    case "table-tennis-rally":
      return <GameTableTennis labels={{ score: dict.games.score, reset: dict.games.reset }} />;
    case "eight-ball-pool":
      return <GameEightBallPool labels={{ score: dict.games.score, reset: dict.games.reset }} />;
    case "crossword":
      return <GameCrossword labels={{ reset: dict.games.reset }} />;
    case "mahjong":
      return <GameMahjong labels={{ moves: dict.games.moves, reset: dict.games.reset }} />;
    default:
      return (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0d1924]">
          <img src={art} alt={title} referrerPolicy="no-referrer" className="max-h-96 w-full object-cover" />
        </div>
      );
  }
}
