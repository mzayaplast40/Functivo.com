export interface ItMathGameGuideCore {
  concept: string;
  steps: string[];
  examples: string[];
  faqs: { q: string; a: string }[];
}

export const IT_GUIDE_HEADINGS = {
  c: "Concetto matematico",
  h: "Come si gioca",
  e: "Esempi pratici",
  f: "Domande frequenti",
};

export const IT_MATH_GUIDES_A: Record<string, ItMathGameGuideCore> = {
  // Stage 1
  "counting-basket-20": {
    concept: "Il conteggio fino a 20 con la griglia da dieci sviluppa la corrispondenza uno a uno e il riconoscimento immediato delle quantità (subitizing).",
    steps: ["Leggi il numero obiettivo mostrato in alto.", "Tocca o trascina gli oggetti nel cestino uno alla volta.", "Osserva la griglia da dieci riempirsi e premi Verifica."],
    examples: ["7 = 5 nella prima riga + 2 nella seconda.", "14 = una decina completa (10) + 4 unità."],
    faqs: [{ q: "Come aiuta la griglia da dieci?", a: "Raggruppa gli oggetti per cinque e dieci, evitando di ricontare da uno." }],
  },
  "number-sequence-path-120": {
    concept: "Ordinare i numeri da 1 a 120 consolida la sequenza numerica, il concetto di precedente/successivo e la struttura delle decine.",
    steps: ["Individua lo spazio vuoto lungo il sentiero.", "Confronta il numero precedente e quello successivo.", "Scegli la pietra corretta per completare il percorso."],
    examples: ["48, 49, ?, 51 → 50.", "99, ?, 101 → 100."],
    faqs: [{ q: "Cosa succede dopo il 99?", a: "Si passa al 100 iniziando una nuova centinaia." }],
  },
  "skip-counting-hopper": {
    concept: "Contare per salti (+2, +5, +10) prepara direttamente alla moltiplicazione e al calcolo mentale veloce.",
    steps: ["Controlla il passo indicato (+2, +5 o +10).", "Aggiungi quel passo all'ultimo numero raggiunto.", "Tocca la ninfea corretta per far saltare la rana."],
    examples: ["+2: 4, 6, 8, 10.", "+5: 15, 20, 25, 30.", "+10: 30, 40, 50."],
    faqs: [{ q: "Perché contare per 5 e 10 è utile?", a: "Aiuta anche a leggere l'orologio analogico e a contare le monete." }],
  },
  "number-crocodile-compare": {
    concept: "I simboli < (minore), = (uguale) e > (maggiore) permettono di confrontare grandezze numeriche con precisione.",
    steps: ["Leggi i due numeri ai lati del coccodrillo.", "Individua il numero più grande o se sono uguali.", "Scegli il simbolo corretto con la bocca aperta verso il maggiore."],
    examples: ["18 > 12", "9 < 15", "20 = 20"],
    faqs: [{ q: "Come ricordare i simboli?", a: "La bocca del coccodrillo si apre sempre verso il numero più grande." }],
  },
  "ordinal-numbers-race": {
    concept: "I numeri ordinali (1°, 2°, 3°... 10°) descrivono la posizione in una classifica anziché una quantità.",
    steps: ["Osserva i corridori arrivare al traguardo.", "Leggi quale posizione ordinale viene richiesta.", "Tocca il corridore che occupa esattamente quel posto."],
    examples: ["Chi arriva prima è 1°, chi la segue è 2°, poi 3°."],
    faqs: [{ q: "Qual è la differenza tra cardinale e ordinale?", a: "Il cardinale indica quanti sono (3), l'ordinale indica l'ordine (3°)." }],
  },

  // Stage 2
  "tens-and-ones-blocks": {
    concept: "Ogni numero a due cifre si compone di gruppi di dieci (decine) e unità singole secondo il sistema posizionale decimale.",
    steps: ["Leggi il numero obiettivo.", "Aggiungi o rimuovi barre da 10 e cubetti da 1.", "Controlla che il valore totale coincida e conferma."],
    examples: ["34 = 3 decine (30) + 4 unità (4).", "50 = 5 decine + 0 unità."],
    faqs: [{ q: "Perché lo zero nelle unità è importante?", a: "Lo zero mantiene la cifra delle decine nella posizione corretta." }],
  },
  "ordering-two-digit-numbers": {
    concept: "Per ordinare numeri a due cifre si confronta prima la cifra delle decine e, in caso di parità, quella delle unità.",
    steps: ["Leggi se l'ordine richiesto è crescente o decrescente.", "Confronta le decine di ciascun numero.", "Tocca i numeri uno per volta nell'ordine esatto."],
    examples: ["Crescente: 19, 32, 38, 61.", "Decrescente: 84, 72, 45, 29."],
    faqs: [{ q: "Quale cifra conta di più?", a: "La cifra delle decine, perché vale dieci volte un'unità." }],
  },
  "ocean-addition-10": {
    concept: "L'addizione entro il 10 sviluppa la padronanza delle coppie numeriche e del calcolo mentale rapido.",
    steps: ["Conta i pesci del primo e del secondo gruppo.", "Uniscili mentalmente partendo dal numero maggiore.", "Scegli la somma esatta."],
    examples: ["6 + 3 = 9.", "4 + 6 = 10 (amico del 10)."],
    faqs: [{ q: "L'ordine degli addendi cambia il risultato?", a: "No: per la proprietà commutativa 3 + 5 = 5 + 3." }],
  },
  "subtraction-magic-10": {
    concept: "La sottrazione rappresenta quanto resta togliendo una quantità da un totale iniziale.",
    steps: ["Osserva il numero totale di sfere.", "Tocca il numero indicato di sfere da far sparire.", "Conta le sfere rimaste e scegli la differenza."],
    examples: ["9 − 4 = 5.", "10 − 7 = 3."],
    faqs: [{ q: "Come verificare una sottrazione?", a: "Somma il risultato al numero tolto: 5 + 4 = 9." }],
  },
  "fact-families-triangle": {
    concept: "Una famiglia numerica collega tre numeri tramite due addizioni e due sottrazioni inverse.",
    steps: ["Osserva i tre vertici del triangolo (totale in alto, due parti in basso).", "Individua quale numero manca.", "Completa le uguaglianze coerenti."],
    examples: ["Con 3, 7 e 10: 3+7=10, 7+3=10, 10−3=7, 10−7=3."],
    faqs: [{ q: "Perché studiare le famiglie numeriche?", a: "Mostra che addizione e sottrazione sono operazioni inverse." }],
  },

  // Stage 3
  "place-value-hundreds-thousands": {
    concept: "La forma espansa scompone un numero nei valori di migliaia, centinaia, decine e unità.",
    steps: ["Leggi il numero obiettivo a 3 o 4 cifre.", "Imposta il numero esatto di blocchi da 1000, 100, 10 e 1.", "Verifica la somma complessiva."],
    examples: ["2.345 = 2.000 + 300 + 40 + 5."],
    faqs: [{ q: "Cosa indica lo zero al centro (es. 1.042)?", a: "Significa che ci sono zero centinaia, ma la posizione resta riservata." }],
  },
  "rounding-roller-10-100": {
    concept: "Arrotondare semplifica un numero alla decina o al centinaio più vicino in base al punto medio (5 o 50).",
    steps: ["Controlla se arrotondare alla decina o al centinaio.", "Osserva da quale lato del punto medio si trova il numero.", "Se la cifra chiave è 5 o maggiore arrotonda per eccesso."],
    examples: ["47 → 50 (alla decina).", "340 → 300 (al centinaio)."],
    faqs: [{ q: "Come si arrotonda 35 alla decina?", a: "Per convenzione si arrotonda per eccesso a 40." }],
  },
  "even-odd-sorter": {
    concept: "Un numero è pari se termina per 0, 2, 4, 6 oppure 8; è dispari se termina per 1, 3, 5, 7 oppure 9.",
    steps: ["Osserva solo l'ultima cifra (unità).", "Assegna il numero al contenitore Pari o Dispari.", "Mantieni la serie di risposte corrette."],
    examples: ["128 è pari (finisce in 8).", "375 è dispari (finisce in 5)."],
    faqs: [{ q: "Lo zero è pari o dispari?", a: "Lo zero è pari perché è divisibile per 2 senza resto." }],
  },
  "repeating-patterns-builder": {
    concept: "I pattern ripetitivi sono costituiti da un modulo di base che si ripete ciclicamente nello stesso ordine.",
    steps: ["Individua dove inizia a ripetersi la sequenza.", "Isola il nucleo di base.", "Inserisci la forma o il numero mancante."],
    examples: ["ABAB: rosso, blu, rosso, blu, ? → rosso."],
    faqs: [{ q: "Qual è il modo più rapido per risolverli?", a: "Leggi ad alta voce la sequenza per sentire il ritmo del modulo." }],
  },
  "growing-number-patterns": {
    concept: "Le sequenze crescenti seguono una regola costante di addizione o moltiplicazione tra termini consecutivi.",
    steps: ["Calcola la differenza o il rapporto tra termini vicini.", "Verifica la stessa regola su almeno due passaggi.", "Prevedi il numero successivo."],
    examples: ["3, 7, 11, 15 → regola +4, prossimo 19."],
    faqs: [{ q: "E se la differenza non è costante?", a: "Controlla se ogni termine viene moltiplicato (es. ×2 o ×3)." }],
  },

  // Stage 4
  "arrays-repeated-addition": {
    concept: "Un rettangolo di righe e colonne collega visivamente l'addizione ripetuta alla moltiplicazione.",
    steps: ["Leggi il numero di righe e colonne richiesto.", "Costruisci lo schieramento sulla griglia.", "Confronta l'addizione ripetuta con il prodotto."],
    examples: ["3 righe da 4 = 4 + 4 + 4 = 3 × 4 = 12."],
    faqs: [{ q: "Ruotando la griglia cambia il totale?", a: "No: 3 × 4 e 4 × 3 contengono entrambe 12 caselle." }],
  },
  "multiplication-arena": {
    concept: "La rapidità nelle tabelline consente di affrontare frazioni, divisioni e algebra senza esitazioni.",
    steps: ["Leggi l'operazione proposta.", "Scegli il prodotto esatto fra le opzioni.", "Sali di livello aumentando la difficoltà."],
    examples: ["7 × 8 = 56.", "9 × 6 = 54."],
    faqs: [{ q: "Un trucco per la tabellina del 9?", a: "Le cifre dei prodotti da 9×1 a 9×10 sommano sempre a 9 (es. 5+4=9)." }],
  },
  "equal-sharing-division": {
    concept: "Dividere equamente significa distribuire un totale in gruppi identici per scoprire quanti elementi spettano a ciascuno.",
    steps: ["Distribuisci gli oggetti uno per volta in ogni cestino.", "Fermati quando sono finiti tutti.", "Leggi il numero in ciascun cestino: è il quoziente."],
    examples: ["12 ÷ 3 = 4 oggetti per cestino."],
    faqs: [{ q: "Come verificare la divisione?", a: "Moltiplica quoziente × divisore: 4 × 3 = 12." }],
  },
  "division-with-remainders": {
    concept: "Quando un numero non si divide esattamente, ciò che avanza senza formare un gruppo intero è il resto.",
    steps: ["Forma il massimo numero di gruppi uguali.", "Conta quanti elementi restano fuori.", "Inserisci sia il quoziente sia il resto."],
    examples: ["14 ÷ 4 = 3 con resto 2 (perché 4×3 + 2 = 14)."],
    faqs: [{ q: "Il resto può superare il divisore?", a: "No, il resto è sempre strettamente minore del divisore." }],
  },
  "factors-multiples-primes": {
    concept: "I divisori dividono esattamente un numero; i multipli sono i suoi prodotti; i numeri primi hanno solo 1 e sé stessi come divisori.",
    steps: ["Leggi se la sfida chiede divisori, multipli o numeri primi.", "Esamina ciascuna delle 12 tessere.", "Seleziona tutte le risposte valide."],
    examples: ["Divisori di 12: 1, 2, 3, 4, 6, 12.", "Primi: 2, 3, 5, 7, 11."],
    faqs: [{ q: "Il numero 1 è primo?", a: "No, perché ha un solo divisore anziché due distinti." }],
  },

  // Stage 5
  "visual-equivalent-fractions": {
    concept: "Frazioni equivalenti rappresentano la stessa quantità pur usando numeratori e denominatori diversi.",
    steps: ["Osserva la porzione colorata del modello di riferimento.", "Colora la stessa parte sul secondo cerchio o pizza.", "Verifica che le due frazioni si equivalgano."],
    examples: ["1/2 = 2/4 = 3/6."],
    faqs: [{ q: "Come ottenere frazioni equivalenti?", a: "Moltiplica o dividi numeratore e denominatore per lo stesso numero diverso da zero." }],
  },
  "comparing-ordering-fractions": {
    concept: "La retta numerica da 0 a 1 mostra visivamente quale frazione è più piccola, maggiore o equivalente.",
    steps: ["Valuta se la frazione è vicina a 0, a 1/2 o a 1.", "Confronta numeratori e denominatori comuni.", "Posiziona o ordina le frazioni correttamente."],
    examples: ["1/4 < 1/2 < 3/4."],
    faqs: [{ q: "A parità di numeratore quale è maggiore?", a: "Quella con il denominatore più piccolo (fette più grandi)." }],
  },
  "adding-subtracting-fractions": {
    concept: "Le frazioni con lo stesso denominatore si sommano o sottraggono agendo direttamente sui numeratori.",
    steps: ["Osserva i segmenti già colorati sulla barra.", "Aggiungi o rimuovi la frazione richiesta.", "Esprimi il risultato mantenendo il denominatore comune."],
    examples: ["2/5 + 1/5 = 3/5.", "5/6 − 2/6 = 3/6 = 1/2."],
    faqs: [{ q: "E se i denominatori sono diversi?", a: "Prima si trovano frazioni equivalenti con denominatore comune." }],
  },
  "mixed-improper-fractions": {
    concept: "Una frazione impropria ha numeratore ≥ denominatore e si può scrivere come numero misto (intero + frazione).",
    steps: ["Conta gli interi completi e le parti residue.", "Per passare a impropria calcola (intero × denominatore) + numeratore.", "Conferma l'equivalenza."],
    examples: ["7/4 = 1 e 3/4.", "2 e 1/3 = 7/3."],
    faqs: [{ q: "Come trasformare un'impropria in numero misto?", a: "Dividi numeratore per denominatore: quoziente = interi, resto = nuovo numeratore." }],
  },
  "fractions-of-a-group": {
    concept: "Calcolare una frazione di un insieme significa dividere il totale in parti uguali e prenderne il numero indicato dal numeratore.",
    steps: ["Conta gli oggetti totali nel gruppo.", "Dividili per il denominatore.", "Seleziona il numero corretto di oggetti."],
    examples: ["2/3 di 12 = (12 ÷ 3) × 2 = 8."],
    faqs: [{ q: "Perché si divide prima per il denominatore?", a: "Per trovare quanto vale una singola frazione unitaria." }],
  },

  // Stage 6
  "decimals-grid-rounding": {
    concept: "Su una griglia 10×10 ogni colonna vale un decimo (0,1) e ogni quadratino un centesimo (0,01).",
    steps: ["Colora le colonne dei decimi e i quadratini dei centesimi.", "Per arrotondare al decimo controlla la cifra dei centesimi.", "Verifica la rappresentazione."],
    examples: ["0,34 = 3 colonne + 4 quadratini (arrotondato: 0,3)."],
    faqs: [{ q: "È più grande 0,4 o 0,38?", a: "0,4 equivale a 0,40, quindi è maggiore di 0,38." }],
  },
  "fractions-decimals-percents-match": {
    concept: "Frazioni, decimali e percentuali sono tre modi diversi di rappresentare lo stesso rapporto rispetto all'intero.",
    steps: ["Scegli un valore di riferimento.", "Converti mentalmente tra /100, virgola e %.", "Abbina i tre formati equivalenti."],
    examples: ["1/4 = 0,25 = 25%.", "3/5 = 0,6 = 60%."],
    faqs: [{ q: "Come passare da decimale a percentuale?", a: "Moltiplica per 100 (sposta la virgola di due posti a destra)." }],
  },
  "ratios-proportions-balance": {
    concept: "Due rapporti formano una proporzione quando moltiplichi o dividi entrambi i termini per lo stesso fattore.",
    steps: ["Osserva il rapporto completo su un piatto della bilancia.", "Calcola il fattore di scala verso l'altro piatto.", "Trova il termine mancante per mettere in equilibrio."],
    examples: ["2 : 3 = 6 : ? → fattore ×3, quindi 9."],
    faqs: [{ q: "Cos'è la regola del prodotto incrociato?", a: "In a:b = c:d vale sempre a×d = b×c." }],
  },
  "percent-of-a-number-hunt": {
    concept: "Usare riferimenti rapidi come 10% (÷10), 25% (÷4) e 50% (÷2) semplifica ogni calcolo percentuale.",
    steps: ["Individua il riferimento vicino sulla barra da 0% a 100%.", "Combina parti facili come 10% e 5%.", "Seleziona il valore esatto."],
    examples: ["15% di 200 = 10% (20) + 5% (10) = 30."],
    faqs: [{ q: "Il 20% di 50 è uguale al 50% di 20?", a: "Sì! Entrambi valgono esattamente 10." }],
  },
  "percent-change-discounts-shop": {
    concept: "Uno sconto riduce il prezzo iniziale mentre un rincaro lo aumenta in proporzione alla percentuale indicata.",
    steps: ["Calcola prima l'importo dello sconto o aumento.", "Sottrailo (sconto) o sommallo (aumento) al prezzo originale.", "Conferma il nuovo prezzo finale."],
    examples: ["€80 con sconto 25% → −€20 = €60."],
    faqs: [{ q: "Uno sconto del 20% seguito da un aumento del 20% torna al prezzo iniziale?", a: "No: 100 → 80 → 96, perché la seconda percentuale si applica a 80." }],
  },
};
