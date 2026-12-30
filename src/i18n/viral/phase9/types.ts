import type { ViralFaqItem } from "@/i18n/viral/types";
import type { RandomSubPresetId } from "@/lib/viral/randomPickerMath";
import type {
  PasswordSubPresetId,
  StrengthLevel,
  SuggestionKey,
  PatternFlag,
} from "@/lib/viral/passwordMath";

export interface ViralRandomCopy {
  title: string;
  subtitle: string;
  seoTitle: string;
  seoDescription: string;
  entertainmentDisclaimer: string;
  cryptoError: string;
  tabWheel: string;
  tabDice: string;
  tabCoin: string;
  tabNumbers: string;
  tabTeams: string;
  // Wheel
  wheelListLabel: string;
  wheelListHint: string;
  wheelListPlaceholder: string;
  wheelEntryCountLabel: string;
  wheelDedupeBtn: string;
  wheelShuffleBtn: string;
  wheelSortBtn: string;
  wheelImportCsvBtn: string;
  wheelClearBtn: string;
  wheelSpinBtn: string;
  wheelSpinningLabel: string;
  wheelRemoveWinnerLabel: string;
  wheelSoundToggleLabel: string;
  wheelReducedMotionHint: string;
  wheelMultiCountLabel: string;
  wheelPickMultiBtn: string;
  wheelWinnerLabel: string;
  wheelMultiWinnersLabel: string;
  wheelHistoryTitle: string;
  wheelPresetLabel: string;
  wheelPresetYesNo: string;
  wheelPresetDecision: string;
  wheelPresetNumbers: string;
  wheelSavedListsTitle: string;
  wheelSaveNamePlaceholder: string;
  wheelSaveListBtn: string;
  wheelLoadLabel: string;
  wheelDeleteLabel: string;
  wheelPrivacyNote: string;
  wheelShareListBtn: string;
  wheelCopiedLabel: string;
  wheelEmptyError: string;
  // Dice
  diceNotationLabel: string;
  diceNotationPlaceholder: string;
  diceNotationHelp: string;
  diceRollBtn: string;
  diceCountLabel: string;
  diceSidesLabel: string;
  diceTotalLabel: string;
  diceSubtotalLabel: string;
  diceMeanLabel: string;
  diceMinMaxLabel: string;
  diceHistoryTitle: string;
  diceInvalidError: string;
  diceKeptLabel: string;
  diceDroppedLabel: string;
  // Coin
  coinCountLabel: string;
  coinFlipBtn: string;
  coinHeadsLabel: string;
  coinTailsLabel: string;
  coinStreakLabel: string;
  coinDistributionLabel: string;
  coinResetBtn: string;
  // Numbers
  numMinLabel: string;
  numMaxLabel: string;
  numCountLabel: string;
  numDecimalsLabel: string;
  numNoRepeatLabel: string;
  numSortLabel: string;
  numGenerateBtn: string;
  numCopyBtn: string;
  numCsvBtn: string;
  numPresetLabel: string;
  numPresetLotto649: string;
  numPresetPowerball: string;
  numBonusLabel: string;
  numErrorInvalidRange: string;
  numErrorTooManyUnique: string;
  numErrorInvalidCount: string;
  // Teams & Secret Santa
  teamNamesLabel: string;
  teamNamesPlaceholder: string;
  teamModeByCount: string;
  teamModeBySize: string;
  teamValueLabel: string;
  teamSplitBtn: string;
  teamLabelPrefix: string;
  santaTitle: string;
  santaExclusionsLabel: string;
  santaExclusionPlaceholder: string;
  santaGenerateBtn: string;
  santaRevealBtn: string;
  santaHideBtn: string;
  santaErrorNeedTwo: string;
  santaErrorImpossible: string;
  // SEO / Sub-routes / Related
  presetHeading: string;
  presetSubSeoTemplate: string;
  presetSubDescTemplate: string;
  presets: Record<RandomSubPresetId, string>;
  relatedHeading: string;
  howToSteps: readonly [string, string, string, string, string];
  workedExample: string;
  faqs: readonly [ViralFaqItem, ViralFaqItem, ViralFaqItem, ViralFaqItem, ViralFaqItem];
}

export interface ViralPasswordCopy {
  title: string;
  subtitle: string;
  seoTitle: string;
  seoDescription: string;
  privacyBannerTitle: string;
  privacyBannerBody: string;
  nistNote: string;
  cryptoError: string;
  loadingWordlist: string;
  tabChecker: string;
  tabGenerator: string;
  tabPassphrase: string;
  tabTokens: string;
  // Checker
  inputLabel: string;
  inputPlaceholder: string;
  showBtn: string;
  hideBtn: string;
  clearBtn: string;
  strengthLabel: string;
  strengthLevels: Record<StrengthLevel, string>;
  entropyRawLabel: string;
  entropyEffectiveLabel: string;
  poolSizeLabel: string;
  lengthLabel: string;
  classesLabel: string;
  classLower: string;
  classUpper: string;
  classDigits: string;
  classSymbols: string;
  crackScenariosTitle: string;
  scenarioOnlineTitle: string;
  scenarioOnlineRate: string;
  scenarioOfflineSlowTitle: string;
  scenarioOfflineSlowRate: string;
  scenarioOfflineFastTitle: string;
  scenarioOfflineFastRate: string;
  timeInstant: string;
  timeSeconds: string;
  timeMinutes: string;
  timeHours: string;
  timeDays: string;
  timeYears: string;
  timeCenturies: string;
  patternsTitle: string;
  patterns: Record<PatternFlag, string>;
  suggestionsTitle: string;
  suggestions: Record<SuggestionKey, string>;
  // Generator
  genLengthLabel: string;
  genBatchLabel: string;
  genExcludeAmbiguousLabel: string;
  genExcludeCustomLabel: string;
  genNoRepeatLabel: string;
  genBtn: string;
  genCopyBtn: string;
  genCopiedHint: string;
  genDownloadBtn: string;
  genErrorNoClass: string;
  genErrorEmptyPool: string;
  genErrorNoRepeatOverflow: string;
  genErrorInvalidLength: string;
  // Passphrase
  ppWordsLabel: string;
  ppSeparatorLabel: string;
  ppSepHyphen: string;
  ppSepSpace: string;
  ppSepDot: string;
  ppSepUnderscore: string;
  ppCapitalizeLabel: string;
  ppCapNone: string;
  ppCapTitle: string;
  ppCapUpper: string;
  ppCapRandom: string;
  ppAddNumberLabel: string;
  ppAddSymbolLabel: string;
  ppGenerateBtn: string;
  ppWordlistNote: string;
  // PIN & Tokens
  pinLengthLabel: string;
  pinGenerateBtn: string;
  pinTrivialWarning: string;
  tokenFormatLabel: string;
  tokenBytesLabel: string;
  tokenGenerateBtn: string;
  uuidGenerateBtn: string;
  // SEO / Sub-routes / Related
  presetHeading: string;
  presetSubSeoTemplate: string;
  presetSubDescTemplate: string;
  presets: Record<PasswordSubPresetId, string>;
  relatedHeading: string;
  howToSteps: readonly [string, string, string, string, string];
  workedExample: string;
  faqs: readonly [ViralFaqItem, ViralFaqItem, ViralFaqItem, ViralFaqItem, ViralFaqItem];
}

export interface ViralPhase9Bundle {
  random: ViralRandomCopy;
  password: ViralPasswordCopy;
}
