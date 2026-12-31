import fs from "fs";
import path from "path";
import { EXPANSION_PHASE5_EN } from "../src/i18n/expansion/phase5/en";
import type { ExpansionPhase5Bundle } from "../src/i18n/expansion/phase5/types";

const FR_BUNDLE: ExpansionPhase5Bundle = {
  emergencyFund: {
    navName: "Fonds d'Urgence et Piste de Trésorerie",
    shortDesc: "Calculez la durée de votre réserve en mois, vos objectifs personnalisés de 3 à 12 mois et les intérêts en compte rémunéré.",
    seoTitle: "Fonds d'Urgence et Piste de Trésorerie | Functivo",
    seoDescription: "Calculez précisément les mois de réserve d'urgence, vos objectifs de 3 à 12 mois, les intérêts sur livret rémunéré et la répartition en 3 paliers.",
    badge: "Amélioré · Filet de Sécurité",
    heading: "Simulateur de Fonds d'Urgence et Réserve de Sécurité",
    subtitle: "Découvrez combien de temps tiendront vos économies en cas de coup dur, personnalisez votre réserve et comparez les rendements.",
    lastUpdatedLabel: "Règles calibrées",
    privacyNote: "Vos calculs restent dans votre navigateur ; aucune donnée n'est envoyée vers un serveur.",
    saveLocalLabel: "Mémoriser mes données sur cet appareil",
    shareLabel: "Partager le Plan",
    copiedLabel: "Lien copié",
    resetLabel: "Réinitialiser",
    exportCsvLabel: "Exporter l'Échéancier CSV",
    tabs: { runway: "Calculateur de Réserve", target: "Objectif de Stabilité", hysa: "Livret vs. Courant", tiered: "Stratégie 3 Paliers" },
    presets: { stable_single: "Salarié Locataire (3,2 k€/mois)", family_dependents: "Famille Propriétaire (5,4 k€/mois)", freelance_variable: "Indépendant Variable (4,2 k€/mois)" },
    stabilityOptions: { dual_salaried: "Deux Salaires Stables (Base 3 Mois)", single_salaried: "Salaire Unique Stable (Base 6 Mois)", commission_freelance: "Freelance / Commissions (Base 9 Mois)", business_volatile: "Chef d'Entreprise / Risque Élevé (Base 12 Mois)" },
    housingOptions: { renter: "Locataire (Sans travaux lourds)", homeowner: "Propriétaire (+1 Mois Entretien)" },
    dependentOptions: { none: "Aucun dépendant (0)", one_two: "1–2 dépendants (+1 Mois)", three_plus: "3+ dépendants (+2 Mois)" },
    labels: {
      currency: "Devise", quickPreset: "Profil Prédéfini", monthlyExpenses: "Dépenses Mensuelles Vitales", currentSavings: "Épargne de Sécurité Actuelle",
      monthlyContribution: "Épargne Mensuelle", hysaApyPct: "Taux Compte Rémunéré (%)", checkingApyPct: "Taux Compte Courant (%)",
      incomeStability: "Stabilité des Revenus", dependents: "Personnes à Charge", housingType: "Logement", targetMonths: "Mois de Couverture Visés", taxRatePct: "Taux d'Imposition (%)"
    },
    results: {
      runwayMonths: "Mois de Réserve", runwayDays: "Jours de Survie Estimés", runwayStatus: "Niveau de Sécurité", targetSafetyNet: "Montant Cible de Réserve",
      savingsShortfall: "Écart Restant", timeToGoal: "Mois pour Atteindre l'Objectif", interestEarnedSaving: "Intérêts Cumulés en Épargnant", hysaExtraEarnings: "Gain Supplémentaire Livret (5 Ans)",
      tier1Checking: "Palier 1 : Compte Courant Immédiat", tier2Hysa: "Palier 2 : Livret Rémunéré Liquide", tier3ShortCd: "Palier 3 : Placements Court Terme", progressToGoal: "Progression vers l'Objectif"
    },
    statuses: { critical: "Critique (< 1 Mois)", vulnerable: "Vulnérable (1–3 Mois)", healthy: "Sain (3–6 Mois)", robust: "Robuste (6–12 Mois)", surplus: "Excédentaire (> 12 Mois)" },
    subroutes: {
      runway: { title: "Calculateur de Réserve d'Urgence | Functivo", heading: "Calculateur de Réserve de Trésorerie d'Urgence", intro: "Estimez combien de jours, semaines et mois vos économies disponibles couvriront vos dépenses indispensables." },
      "target-months": { title: "Calculateur d'Objectif Fonds d'Urgence | Functivo", heading: "Calculateur d'Objectif Personnalisé de Fonds d'Urgence", intro: "Fixez la taille idéale de votre réserve (3, 6, 9 ou 12 mois) selon votre stabilité professionnelle et familiale." },
      "hysa-growth": { title: "Livret Rémunéré vs Compte Courant | Functivo", heading: "Croissance Épargne Rémunérée vs. Compte Courant", intro: "Comparez les intérêts composés et la protection contre l'inflation en plaçant votre épargne sur un livret rémunéré." },
      "tiered-strategy": { title: "Stratégie de Réserve en 3 Paliers | Functivo", heading: "Stratégie d'Allocation d'Urgence en 3 Paliers", intro: "Répartissez votre trésorerie entre liquidité immédiate, livret d'épargne performant et dépôts sécurisés à court terme." }
    },
    howToTitle: "Comment constituer et optimiser un fonds d'urgence",
    howToSteps: [
      "Auditez vos dépenses vitales incompressibles (loyer/crédit, factures, alimentation, assurances, crédits).",
      "Calculez votre autonomie actuelle et fixez un objectif de 3 à 12 mois selon la stabilité de vos revenus.",
      "Conservez un mois de dépenses sur votre compte courant et placez le reste sur un livret garanti rémunéré.",
      "Automatisez un virement mensuel dès le jour de paie jusqu'à atteindre 100 % de votre cible."
    ],
    faqTitle: "Foire Aux Questions : Fonds d'Urgence",
    faqs: [
      { question: "Combien de mois de dépenses faut-il garder en épargne d'urgence ?", answer: "La recommandation standard est de 3 à 6 mois de dépenses essentielles pour un ménage salarié stable, et de 9 à 12 mois pour les freelances et entrepreneurs." },
      { question: "Où placer son fonds d'urgence ?", answer: "Gardez 1 mois sur votre compte courant pour les imprévus immédiats, et le solde sur un livret d'épargne réglementé ou compte rémunéré garanti par l'État." },
      { question: "Faut-il rembourser ses dettes avant de créer un fonds d'urgence ?", answer: "Constituez d'abord un petit matelas de sécurité d'un mois (1 000 à 3 000 €) pour éviter de nouveaux crédits, puis soldez vos dettes coûteuses avant d'atteindre 6 mois." },
      { question: "Qu'est-ce qui caractérise une véritable urgence ?", answer: "Une urgence réelle est imprévisible, indispensable et immédiate : perte d'emploi, frais de santé imprévus, panne du véhicule de travail ou chaudière en panne." },
      { question: "Peut-on investir son fonds d'urgence en bourse ?", answer: "Non. Les marchés actions peuvent chuter de 30 % à 40 % lors des crises économiques, au pire moment. Le fonds d'urgence vise la sécurité et la liquidité, pas la spéculation." }
    ]
  },
  retirementFire: {
    navName: "Simulateur Retraite et Indépendance (FIRE)",
    shortDesc: "Calculez votre chiffre FIRE, vos années avant retraite anticipée, votre taux de retrait sûr et les paliers Coast, Lean et Fat FIRE.",
    seoTitle: "Simulateur Retraite et Indépendance FIRE | Functivo",
    seoDescription: "Calculez votre montant FIRE avec le taux de retrait sûr et la règle des 25x, et simulez vos années vers l'indépendance financière avec Coast et Lean FIRE.",
    badge: "Amélioré · Indépendance Financière",
    heading: "Simulateur de Retraite et Chiffre d'Indépendance FIRE",
    subtitle: "Modélisez votre autonomie financière avec intérêts composés réels, tests de résistance au retrait et analyse Coast FIRE.",
    lastUpdatedLabel: "Paramètres étude Trinity",
    privacyNote: "Les calculs sont exécutés localement dans votre navigateur ; vos chiffres financiers restent totalement privés.",
    saveLocalLabel: "Mémoriser mes données sur cet appareil",
    shareLabel: "Partager le Plan",
    copiedLabel: "Lien copié",
    resetLabel: "Réinitialiser",
    exportCsvLabel: "Exporter l'Échéancier CSV",
    tabs: { "fire-number": "Chiffre FIRE", "coast-fire": "Coast FIRE", "lean-fat": "Lean vs. Fat FIRE", drawdown: "Retrait et Durée" },
    presets: { young_accumulator: "Jeune Épargnant (28 ans, 2,2 k€/mois)", mid_career_family: "Famille Mi-Carrière (38 ans, 3,5 k€/mois)", coast_fire_achiever: "Cap Coast FIRE (32 ans)" },
    labels: {
      currency: "Devise", quickPreset: "Profil Prédéfini", currentAge: "Âge Actuel", targetRetirementAge: "Âge Retraite Visé",
      currentInvested: "Portefeuille Investi Actuel", annualExpenses: "Dépenses Annuelles à la Retraite", monthlySavings: "Épargne Investie par Mois",
      expectedReturnPct: "Rendement Réel Annuel (% net d'inflation)", safeWithdrawalRatePct: "Taux de Retrait Sûr (%)",
      inflationRatePct: "Inflation Estimée (%)", drawdownYears: "Horizon Retraite (Années)"
    },
    results: {
      targetNestEgg: "Capital Retraite Nécessaire", fireMultiple: "Multiple des Dépenses Annuelles", yearsToFire: "Années Restantes avant FIRE",
      targetAge: "Âge Retraite Estimé", contrib: "Total des Versements", gains: "Gains d'Intérêts Composés",
      coastNum: "Objectif Coast FIRE Aujourd'hui", coastStat: "Statut Coast FIRE", lean: "Objectif Lean FIRE Sobre (75 %)",
      reg: "Objectif Regular FIRE Classique (100 %)", fat: "Objectif Fat FIRE Aisé (150 %)", barista: "Objectif Barista FIRE Partiel (50 %)",
      drawdownSurvival: "Durabilité du Capital (Années)"
    },
    subroutes: {
      "fire-number": { title: "Calculateur Chiffre FIRE: Règle des 4 % | Functivo", heading: "Calculateur de Chiffre FIRE et Taux de Retrait Sûr", intro: "Calculez le capital requis pour vivre de vos rentes selon la règle des 25 fois les dépenses ou des taux de 3 % à 5 %." },
      "coast-fire": { title: "Calculateur Coast FIRE et Croissance | Functivo", heading: "Cap Coast FIRE et Croissance Composée", intro: "Découvrez le capital suffisant aujourd'hui pour que les intérêts composés financent votre retraite sans versement futur." },
      "lean-vs-fat": { title: "Comparatif Styles FIRE: Lean vs Fat | Functivo", heading: "Comparatif des Niveaux Lean, Regular, Fat et Barista", intro: "Comparez quatre modes de vie pour mesurer l'impact de votre train de vie sur votre âge de départ à la retraite." },
      "withdrawal-strategy": { title: "Durabilité Portefeuille et Retraits | Functivo", heading: "Test de Résistance de Retrait et Érosion", intro: "Simulez l'épuisement de votre capital sur 30 à 50 ans avec retraits indexés sur l'inflation et volatilité de marché." }
    },
    howToTitle: "Comment planifier son indépendance financière et son FIRE",
    howToSteps: [
      "Estimez votre budget annuel prévisionnel à la retraite en monnaie d'aujourd'hui.",
      "Divisez vos dépenses annuelles par votre taux de retrait sûr (ex. 4 % = multiplier par 25) pour connaître votre capital cible.",
      "Investissez chaque mois dans des fonds indiciels diversifiés à frais réduits (actions et obligations).",
      "Surveillez votre jalon Coast FIRE pour savoir dès quand votre retraite de base est mathématiquement acquise."
    ],
    faqTitle: "Foire Aux Questions : Retraite & Mouvement FIRE",
    faqs: [
      { question: "Qu'est-ce que la règle des 4 % du mouvement FIRE ?", answer: "Issue de l'étude Trinity, elle démontre qu'en retirant 4 % du portefeuille la première année et en ajustant à l'inflation, le capital résiste plus de 30 ans à 95 %." },
      { question: "La règle des 4 % est-elle sûre pour une retraite de 40 ou 50 ans ?", answer: "Pour de très longs horizons, les chercheurs conseillent un taux plus prudent entre 3,25 % et 3,5 % (multiplier par 28 à 31) ou d'ajuster ses retraits en période de crise." },
      { question: "Que signifie Coast FIRE ?", answer: "C'est l'étape où votre patrimoine investi actuel est suffisant pour croître seul jusqu'à l'âge de la retraite légale sans nécessiter un seul centime supplémentaire." },
      { question: "Quelle est la différence entre Lean FIRE et Fat FIRE ?", answer: "Lean FIRE vise un mode de vie minimaliste couvrant les besoins stricts, tandis que Fat FIRE permet un train de vie très confortable incluant voyages fréquents et loisirs." },
      { question: "Faut-il inclure sa résidence principale dans son chiffre FIRE ?", answer: "Généralement non, car votre logement ne produit pas de revenus pour régler vos courses ou vos factures, à moins de le vendre pour emménager dans plus petit." }
    ]
  },
  highYieldSavings: {
    navName: "Compte Rémunéré vs. Banque Traditionnelle",
    shortDesc: "Comparez les intérêts gagnés sur un compte d'épargne rémunéré par rapport à un compte classique, fiscalité incluse."
  },
  downPaymentGoal: {
    navName: "Objectif d'Épargne pour Apport Immobilier",
    shortDesc: "Calculez le montant nécessaire pour votre achat immobilier (apport et frais de notaire) et le calendrier d'épargne sur livret."
  }
};

const filePath = path.join(process.cwd(), `src/i18n/expansion/phase5/fr.ts`);
fs.writeFileSync(filePath, `import type { ExpansionPhase5Bundle } from "@/i18n/expansion/phase5/types";\n\nexport const EXPANSION_PHASE5_FR: ExpansionPhase5Bundle = ${JSON.stringify(FR_BUNDLE, null, 2)};\n`, "utf8");
console.log("Wrote fr.ts");
