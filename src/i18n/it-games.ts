import type { GameTranslation } from "@/i18n/games-copy";

export const IT_GAMES_ALL: Record<string, GameTranslation> = {
  // 20 Classic & Arcade Games
  "2048": {
    title: "2048",
    category: "Strategia",
    description: "Scorri e unisci le tessere con le potenze di due usando le frecce o i controlli su schermo.",
  },
  "number-sequences": {
    title: "Sequenze numeriche",
    category: "Logica e matematica",
    description: "Deduci schemi aritmetici, geometrici, quadrati e successioni di Fibonacci.",
  },
  "make-24": {
    title: "Fai 24",
    category: "Calcolo mentale",
    description: "Combina quattro numeri dati con +, -, ×, ÷ per ottenere esattamente 24.",
  },
  "tower-of-hanoi": {
    title: "Torre di Hanoi",
    category: "Enigma classico",
    description: "Sposta i dischi impilati tra tre pioli senza mai mettere un disco più grande sopra uno più piccolo.",
  },
  "tic-tac-toe": {
    title: "Tris",
    category: "Strategia da tavolo",
    description: "Sfida un avversario tattico o un amico sullo stesso dispositivo.",
  },
  "memory-match": {
    title: "Memory matematico",
    category: "Concentrazione",
    description: "Abbina tutte le coppie di simboli matematici nel minor numero di mosse possibile.",
  },
  sudoku: {
    title: "Sudoku",
    category: "Logica su griglia",
    description: "La sfida classica su griglia 9×9 senza numeri ripetuti in righe, colonne o riquadri.",
  },
  minesweeper: {
    title: "Campo minato",
    category: "Deduzione",
    description: "Scopri le caselle sicure interpretando i numeri delle mine adiacenti.",
  },
  chess: {
    title: "Scacchi",
    category: "Strategia da tavolo",
    description: "Partita classica di strategia tattica sulla scacchiera.",
  },
  "eight-ball-pool": {
    title: "Biliardo Palla 8",
    category: "Sport arcade",
    description: "Angoli di tiro, effetto e fisica realistica delle buche.",
  },
  "basketball-shootout": {
    title: "Gara di tiri a basket",
    category: "Sport arcade",
    description: "Sfida a tempo di tiri ad arco verso il canestro.",
  },
  "table-tennis-rally": {
    title: "Scambio di ping-pong",
    category: "Sport arcade",
    description: "Partita veloce di tennistavolo contro l'avversario AI.",
  },
  "soccer-penalty": {
    title: "Calci di rigore",
    category: "Sport arcade",
    description: "Mira e spiazza il portiere dal dischetto del rigore.",
  },
  "15-puzzle": {
    title: "Gioco del 15",
    category: "Tessere scorrevoli",
    description: "Riordina le tessere numerate da 1 a 15 nella sequenza corretta.",
  },
  wordle: {
    title: "Indovina la parola",
    category: "Lessico",
    description: "Scopri la parola misteriosa in sei tentativi.",
  },
  "math-sprint": {
    title: "Sprint matematico",
    category: "Aritmetica",
    description: "Esercizi rapidi di calcolo mentale contro il tempo.",
  },
  crossword: {
    title: "Mini cruciverba",
    category: "Logica di parole",
    description: "Cruciverba compatto con definizioni rapide su griglia.",
  },
  mahjong: {
    title: "Mahjong a coppie",
    category: "Abbinamento tessere",
    description: "Elimina tutte le coppie libere di tessere identiche.",
  },
  "color-match": {
    title: "Abbina colori",
    category: "Concentrazione",
    description: "Test rapido di attenzione basato sull'effetto Stroop.",
  },
  "iq-test": {
    title: "Quiz QI logico",
    category: "Ragionamento",
    description: "Breve serie di quesiti di riconoscimento schemi e logica spaziale.",
  },

  // Stage 1: Early Number Sense
  "counting-basket-20": {
    title: "Contare fino a 20",
    category: "Giochi matematici interattivi",
    description: "Trascina o tocca frutti, conchiglie e stelle nel cestino usando una griglia da dieci fino a 20.",
  },
  "number-sequence-path-120": {
    title: "Percorso dei numeri fino a 120",
    category: "Giochi matematici interattivi",
    description: "Completa i numeri mancanti sulle pietre di un sentiero fiorito da 1 a 120.",
  },
  "skip-counting-hopper": {
    title: "Salti numerici: 2, 5 e 10",
    category: "Giochi matematici interattivi",
    description: "Guida la rana sulle ninfee seguendo la giusta numerazione per +2, +5 o +10.",
  },
  "number-crocodile-compare": {
    title: "Confronto numeri col coccodrillo",
    category: "Giochi matematici interattivi",
    description: "Scegli <, = oppure > affinché il coccodrillo apra le fauci verso il numero più grande.",
  },
  "ordinal-numbers-race": {
    title: "Gara dei numeri ordinali",
    category: "Giochi matematici interattivi",
    description: "Osserva il traguardo animato e identifica la posizione ordinale di ogni corridore dal 1° al 10°.",
  },

  // Stage 2: Place Value & Add/Sub 10
  "tens-and-ones-blocks": {
    title: "Blocchi di decine e unità",
    category: "Giochi matematici interattivi",
    description: "Raggruppa barre da 10 e cubetti da 1 per comporre qualsiasi numero a due cifre.",
  },
  "ordering-two-digit-numbers": {
    title: "Confrontare e ordinare numeri a due cifre",
    category: "Giochi matematici interattivi",
    description: "Confronta decine e unità per ordinare numeri a due cifre in senso crescente o decrescente.",
  },
  "ocean-addition-10": {
    title: "Addizioni oceaniche entro il 10",
    category: "Giochi matematici interattivi",
    description: "Unisci colorati gruppi di pesci per esercitarti nelle addizioni entro il 10.",
  },
  "subtraction-magic-10": {
    title: "Sottrazioni magiche entro il 10",
    category: "Giochi matematici interattivi",
    description: "Tocca le sfere magiche luminose per far sparire la quantità sottratta e contare ciò che resta.",
  },
  "fact-families-triangle": {
    title: "Triangolo delle famiglie numeriche",
    category: "Giochi matematici interattivi",
    description: "Collega le operazioni inverse di addizione e sottrazione che uniscono gli stessi tre numeri.",
  },

  // Stage 3: Place Value 1000 & Patterns
  "place-value-hundreds-thousands": {
    title: "Valore posizionale: centinaia e migliaia",
    category: "Giochi matematici interattivi",
    description: "Costruisci e scomponi numeri in forma espansa con blocchi da 1000, 100, 10 e 1.",
  },
  "rounding-roller-10-100": {
    title: "Arrotondamento alla decina e centinaia",
    category: "Giochi matematici interattivi",
    description: "Fai rotolare la pallina lungo la linea curva per arrotondare alla decina o al centinaio più vicino.",
  },
  "even-odd-sorter": {
    title: "Selezionatore pari e dispari",
    category: "Giochi matematici interattivi",
    description: "Smista rapidamente i numeri nei contenitori pari o dispari osservando la cifra delle unità.",
  },
  "repeating-patterns-builder": {
    title: "Costruttore di sequenze ripetitive",
    category: "Giochi matematici interattivi",
    description: "Individua il modulo ripetitivo tra forme colorate e numeri per completare lo spazio vuoto.",
  },
  "growing-number-patterns": {
    title: "Schemi numerici crescenti",
    category: "Giochi matematici interattivi",
    description: "Deduci la regola di crescita additiva o moltiplicativa per prevedere il numero successivo.",
  },

  // Stage 4: Multiplication & Division
  "arrays-repeated-addition": {
    title: "Schieramenti e addizione ripetuta",
    category: "Giochi matematici interattivi",
    description: "Costruisci griglie rettangolari di righe e colonne per collegare l'addizione ripetuta alla moltiplicazione.",
  },
  "multiplication-arena": {
    title: "Arena interattiva delle tabelline",
    category: "Giochi matematici interattivi",
    description: "Abbina le moltiplicazioni ai prodotti esatti attraversando tre livelli di difficoltà progressivi.",
  },
  "equal-sharing-division": {
    title: "Divisione come distribuzione equa",
    category: "Giochi matematici interattivi",
    description: "Distribuisci gli oggetti in parti uguali nei cestini per scoprire il quoziente esatto.",
  },
  "division-with-remainders": {
    title: "Divisione con resto",
    category: "Giochi matematici interattivi",
    description: "Osserva i gruppi uguali e il vassoio del resto per individuare quoziente e resto.",
  },
  "factors-multiples-primes": {
    title: "Divisori, multipli e numeri primi",
    category: "Giochi matematici interattivi",
    description: "Trova numeri primi, fattori e multipli in una griglia interattiva a 12 tessere.",
  },

  // Stage 5: Fractions
  "visual-equivalent-fractions": {
    title: "Frazioni equivalenti visive",
    category: "Giochi matematici interattivi",
    description: "Colora e confronta fette di pizza e cerchi per scoprire frazioni con lo stesso valore.",
  },
  "comparing-ordering-fractions": {
    title: "Confronto e ordinamento di frazioni",
    category: "Giochi matematici interattivi",
    description: "Posiziona ogni frazione sulla retta numerica da 0 a 1 per confrontarne e ordinarne i valori.",
  },
  "adding-subtracting-fractions": {
    title: "Addizione e sottrazione di frazioni",
    category: "Giochi matematici interattivi",
    description: "Unisci e rimuovi segmenti colorati sulle barre frazionarie per risolvere visivamente.",
  },
  "mixed-improper-fractions": {
    title: "Numeri misti e frazioni improprie",
    category: "Giochi matematici interattivi",
    description: "Converti con naturalezza tra interi con parti avanzate e frazioni improprie.",
  },
  "fractions-of-a-group": {
    title: "Frazione di un insieme",
    category: "Giochi matematici interattivi",
    description: "Seleziona la frazione esatta di oggetti colorati in un gruppo ed esercitati a semplificare.",
  },

  // Stage 6: Decimals, Ratios & Percents
  "decimals-grid-rounding": {
    title: "Griglia dei decimali e arrotondamento",
    category: "Giochi matematici interattivi",
    description: "Colora una griglia da 100 per confrontare decimi e centesimi e arrotondare i decimali.",
  },
  "fractions-decimals-percents-match": {
    title: "Abbina frazioni, decimali e percentuali",
    category: "Giochi matematici interattivi",
    description: "Collega valori equivalenti tra forma frazionaria, decimale e percentuale.",
  },
  "ratios-proportions-balance": {
    title: "Bilancia di rapporti e proporzioni",
    category: "Giochi matematici interattivi",
    description: "Bilancia rapporti equivalenti su una bilancia interattiva trovando il termine mancante.",
  },
  "percent-of-a-number-hunt": {
    title: "Trova la percentuale di un numero",
    category: "Giochi matematici interattivi",
    description: "Calcola le percentuali in modo visivo grazie a una barra graduata da 0% a 100%.",
  },
  "percent-change-discounts-shop": {
    title: "Variazioni percentuali e sconti",
    category: "Giochi matematici interattivi",
    description: "Calcola il prezzo finale dopo sconti o rincari percentuali in round ispirati allo shopping reale.",
  },

  // Stage 7: 2D/3D Geometry & Angles
  "shape-monsters-2d": {
    title: "Mostri delle forme 2D",
    category: "Giochi matematici interattivi",
    description: "Nutri il mostro corretto abbinando poligoni piani e numero di lati.",
  },
  "solids-explorer-3d": {
    title: "Esploratore dei solidi 3D",
    category: "Giochi matematici interattivi",
    description: "Abbina cubi, cilindri, coni e piramidi ai rispettivi sviluppi piani 2D.",
  },
  "interactive-protractor-angles": {
    title: "Goniometro interattivo e angoli",
    category: "Giochi matematici interattivi",
    description: "Ruota il raggio luminoso per misurare e costruire angoli acuti, retti e ottusi.",
  },
  "symmetry-mirror-grid": {
    title: "Simmetria assiale e rotazionale",
    category: "Giochi matematici interattivi",
    description: "Rifletti le tessere colorate rispetto all'asse di simmetria per completare i disegni.",
  },
  "triangles-quadrilaterals-sorter": {
    title: "Classificare triangoli e quadrilateri",
    category: "Giochi matematici interattivi",
    description: "Classifica triangoli e quadrilateri usando angoli retti e lati congruenti.",
  },

  // Stage 8: Area, Volume & Pythagoras
  "perimeter-area-grid-builder": {
    title: "Costruttore di perimetro e area",
    category: "Giochi matematici interattivi",
    description: "Disegna forme su griglia quadrettata per ottenere esattamente l'area e il perimetro richiesti.",
  },
  "triangle-circle-area-lab": {
    title: "Laboratorio area triangolo e cerchio",
    category: "Giochi matematici interattivi",
    description: "Calcola l'area di triangoli e cerchi con visualizzazioni interattive di base, altezza e raggio.",
  },
  "volume-packer-3d": {
    title: "Riempimento volume 3D",
    category: "Giochi matematici interattivi",
    description: "Riempi prismi rettangolari e cilindri con strati di cubetti unitari per calcolare il volume.",
  },
  "pythagorean-theorem-visual": {
    title: "Teorema di Pitagora visivo",
    category: "Giochi matematici interattivi",
    description: "Esplora la dimostrazione grafica dei quadrati e calcola l'ipotenusa o il cateto mancante.",
  },
  "parallel-lines-transversals": {
    title: "Rette parallele e trasversali",
    category: "Giochi matematici interattivi",
    description: "Trova angoli alterni interni, corrispondenti e supplementari tra rette parallele.",
  },

  // Stage 9: Time, Money & Units
  "interactive-analog-digital-clock": {
    title: "Orologio analogico e digitale",
    category: "Giochi matematici interattivi",
    description: "Muovi le lancette delle ore e dei minuti per abbinare ogni orario digitale richiesto.",
  },
  "elapsed-time-journey": {
    title: "Viaggio nel tempo trascorso",
    category: "Giochi matematici interattivi",
    description: "Calcola la durata esatta in ore e minuti tra un orario di partenza e uno di arrivo.",
  },
  "counting-money-making-change": {
    title: "Contare i soldi e dare il resto",
    category: "Giochi matematici interattivi",
    description: "Combina banconote e monete nel cassetto di cassa per restituire il resto esatto.",
  },
  "length-mass-unit-converter-game": {
    title: "Gioco di conversione lunghezza e massa",
    category: "Giochi matematici interattivi",
    description: "Converti e confronta centimetri, metri, chilometri, grammi e chilogrammi.",
  },
  "capacity-temperature-lab": {
    title: "Laboratorio capacità e temperatura",
    category: "Giochi matematici interattivi",
    description: "Leggi cilindri graduati in litri e millilitri insieme ai termometri in gradi Celsius.",
  },

  // Stage 10: Integers, Powers & PEMDAS
  "negative-numbers-submarine": {
    title: "Sottomarino dei numeri negativi",
    category: "Giochi matematici interattivi",
    description: "Sali e scendi lungo una retta numerica verticale per risolvere operazioni con numeri relativi.",
  },
  "absolute-value-distance": {
    title: "Valore assoluto e distanza",
    category: "Giochi matematici interattivi",
    description: "Misura la distanza dallo zero e confronta i valori assoluti su una retta numerica interattiva.",
  },
  "exponents-square-roots-tower": {
    title: "Torre di potenze e radici quadrate",
    category: "Giochi matematici interattivi",
    description: "Calcola potenze, radici quadrate e radici cubiche per scalare tutti i piani della torre.",
  },
  "order-of-operations-pemdas": {
    title: "Ordine delle operazioni (PEMDAS)",
    category: "Giochi matematici interattivi",
    description: "Sblocca le serrature seguendo rigorosamente parentesi, potenze, ×/÷ e +/−.",
  },
  "scientific-notation-rocket": {
    title: "Razzo della notazione scientifica",
    category: "Giochi matematici interattivi",
    description: "Converti numeri grandissimi e piccolissimi nella forma esatta a × 10ⁿ.",
  },

  // Stage 11: Algebra
  "combining-like-terms": {
    title: "Riduzione dei termini simili",
    category: "Giochi matematici interattivi",
    description: "Raggruppa e somma i monomi simili per semplificare espressioni algebriche complesse.",
  },
  "one-step-equations-balance": {
    title: "Bilancia equazioni a un passaggio",
    category: "Giochi matematici interattivi",
    description: "Mantieni i due piatti in equilibrio con le operazioni inverse per trovare l'incognita x.",
  },
  "multi-step-equations-solver": {
    title: "Risolutore equazioni a più passaggi",
    category: "Giochi matematici interattivi",
    description: "Risolvi equazioni con parentesi e incognite su entrambi i lati grazie a suggerimenti mirati.",
  },
  "inequalities-number-line": {
    title: "Disequazioni sulla retta numerica",
    category: "Giochi matematici interattivi",
    description: "Interpreta cerchi aperti/chiusi e semirette orientate per rappresentare disequazioni.",
  },
  "coordinate-plane-slope-finder": {
    title: "Piano cartesiano e coefficiente angolare",
    category: "Giochi matematici interattivi",
    description: "Individua punti nei 4 quadranti e calcola la pendenza di una retta come rapporto Δy/Δx.",
  },

  // Stage 12: Data, Probability & Trig
  "bar-graphs-line-plots-explorer": {
    title: "Esploratore grafici a barre e a punti",
    category: "Giochi matematici interattivi",
    description: "Leggi grafici statistici e costruisci diagrammi a barre e line plot interattivi.",
  },
  "mean-median-mode-lab": {
    title: "Laboratorio media, mediana e moda",
    category: "Giochi matematici interattivi",
    description: "Sposta i punti lungo la retta numerica osservando media, mediana e moda aggiornarsi in tempo reale.",
  },
  "probability-spinner-dice": {
    title: "Probabilità con ruota e dadi",
    category: "Giochi matematici interattivi",
    description: "Simula giri casuali e lanci di dadi per padroneggiare la probabilità teorica.",
  },
  "permutations-combinations-vault": {
    title: "Cassaforte di permutazioni e combinazioni",
    category: "Giochi matematici interattivi",
    description: "Distingui l'ordine rilevante (nPr) dalle scelte non ordinate (nCr) per aprire il caveau.",
  },
  "unit-circle-trigonometry-explorer": {
    title: "Circonferenza goniometrica e trigonometria",
    category: "Giochi matematici interattivi",
    description: "Ruota gli angoli lungo la circonferenza unitaria esplorando i valori esatti di seno, coseno e tangente.",
  },
};
