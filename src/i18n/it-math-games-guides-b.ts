import type { ItMathGameGuideCore } from "@/i18n/it-math-games-guides-a";

export const IT_MATH_GUIDES_B: Record<string, ItMathGameGuideCore> = {
  // Stage 7
  "shape-monsters-2d": {
    concept: "I poligoni piani prendono il nome dal numero di lati e vertici: triangolo (3), quadrilatero (4), pentagono (5), esagono (6), ottagono (8).",
    steps: ["Leggi quanti lati desidera il mostro.", "Conta i lati di ciascuna forma disponibile.", "Abbina la forma corretta per nutrire il mostro."],
    examples: ["Pentagono = 5 lati.", "Esagono = 6 lati."],
    faqs: [{ q: "Il cerchio è un poligono?", a: "No, perché ha un contorno curvo continuo e non segmenti rettilinei." }],
  },
  "solids-explorer-3d": {
    concept: "Uno sviluppo piano 2D mostra tutte le facce di un solido 3D aperte sullo stesso foglio.",
    steps: ["Osserva la forma e il numero delle facce nello sviluppo.", "Immagina di ripiegarle lungo i bordi.", "Scegli il solido corrispondente."],
    examples: ["6 quadrati → cubo.", "2 cerchi + 1 rettangolo → cilindro."],
    faqs: [{ q: "Quante facce ha una piramide a base quadrata?", a: "5 facce: una base quadrata e quattro facce triangolari." }],
  },
  "interactive-protractor-angles": {
    concept: "Gli angoli si misurano in gradi (°) e si classificano in acuti (<90°), retti (90°), ottusi (90°–180°) e piatti (180°).",
    steps: ["Leggi l'ampiezza o la categoria di angolo richiesta.", "Ruota il raggio luminoso del goniometro.", "Verifica la misura esatta."],
    examples: ["45° = acuto.", "90° = retto.", "135° = ottuso."],
    faqs: [{ q: "Quanto misura un giro completo?", a: "Un angolo giro misura esattamente 360°." }],
  },
  "symmetry-mirror-grid": {
    concept: "Nella simmetria assiale ogni punto riflesso si trova alla stessa distanza dall'asse, ma sul lato opposto.",
    steps: ["Osserva la distanza di ogni casella blu dalla linea tratteggiata.", "Tocca la casella speculare sul lato opposto.", "Verifica l'equilibrio visivo dell'intero motivo."],
    examples: ["Una tessera 2 colonne a sinistra si riflette 2 colonne a destra."],
    faqs: [{ q: "Quanti assi di simmetria ha un quadrato?", a: "Quattro: verticale, orizzontale e due diagonali." }],
  },
  "triangles-quadrilaterals-sorter": {
    concept: "I triangoli si classificano per lati (equilatero, isoscele, scaleno) o angoli (acutangolo, rettangolo, ottusangolo); i quadrilateri per parallelismo e angoli.",
    steps: ["Controlla i simboli di angolo retto e lati uguali.", "Verifica quante coppie di lati paralleli esistono.", "Seleziona la classificazione più precisa."],
    examples: ["4 lati uguali e 4 angoli retti = quadrato."],
    faqs: [{ q: "Un quadrato è anche un rettangolo?", a: "Sì, perché possiede quattro angoli retti." }],
  },

  // Stage 8
  "perimeter-area-grid-builder": {
    concept: "L'area misura la superficie coperta (quadratini interni); il perimetro misura la lunghezza del contorno esterno.",
    steps: ["Leggi area e perimetro obiettivo.", "Colora i quadratini sulla griglia formando una figura unita.", "Controlla i due contatori live prima di verificare."],
    examples: ["Rettangolo 3×4: area 12, perimetro 14."],
    faqs: [{ q: "Due figure con stessa area hanno lo stesso perimetro?", a: "Non necessariamente: dipende da quanto sono compatte o allungate." }],
  },
  "triangle-circle-area-lab": {
    concept: "Area del triangolo = (base × altezza) ÷ 2; area del cerchio = π × r².",
    steps: ["Individua le misure di base/altezza o raggio.", "Applica la formula corretta.", "Verifica il risultato arrotondato se richiesto."],
    examples: ["Triangolo b=8, h=5 → A = 20.", "Cerchio r=3 → A ≈ 28,27."],
    faqs: [{ q: "Che rapporto lega diametro e raggio?", a: "Il diametro è sempre il doppio del raggio (d = 2r)." }],
  },
  "volume-packer-3d": {
    concept: "Il volume misura lo spazio tridimensionale occupato: per un prisma rettangolare V = lunghezza × larghezza × altezza.",
    steps: ["Conta quanti cubetti formano uno strato di base.", "Moltiplica per il numero di strati verticali.", "Inserisci il volume totale in unità cube."],
    examples: ["4 × 3 × 2 = 24 cubetti unitari."],
    faqs: [{ q: "Qual è l'unità del volume?", a: "Si usano sempre unità cubiche come cm³ o m³." }],
  },
  "pythagorean-theorem-visual": {
    concept: "In ogni triangolo rettangolo la somma dei quadrati dei cateti eguaglia il quadrato dell'ipotenusa: a² + b² = c².",
    steps: ["Individua se manca l'ipotenusa (c) o un cateto (a o b).", "Somma o sottrai i quadrati dei lati noti.", "Estrai la radice quadrata del risultato."],
    examples: ["3² + 4² = 9 + 16 = 25 → c = 5."],
    faqs: [{ q: "Qual è sempre l'ipotenusa?", a: "Il lato più lungo, sempre opposto all'angolo retto di 90°." }],
  },
  "parallel-lines-transversals": {
    concept: "Una trasversale che taglia due rette parallele forma angoli corrispondenti e alterni interni uguali, e angoli coniugati supplementari (somma 180°).",
    steps: ["Individua la relazione geometrica tra l'angolo noto e x.", "Applica uguaglianza (=) o supplementarità (180° − θ).", "Conferma l'ampiezza in gradi."],
    examples: ["Se θ = 65°, il suo supplementare è 180° − 65° = 115°."],
    faqs: [{ q: "Gli angoli opposti al vertice sono uguali?", a: "Sì, sempre, indipendentemente dal parallelismo." }],
  },

  // Stage 9
  "interactive-analog-digital-clock": {
    concept: "Sull'orologio analogico la lancetta corta segna le ore e quella lunga segna i minuti (ogni numero vale 5 minuti).",
    steps: ["Leggi l'orario digitale obiettivo.", "Imposta la lancetta delle ore e poi quella dei minuti.", "Premi Verifica risposta."],
    examples: ["3:25 → ore su 3, minuti su 5 (5×5=25)."],
    faqs: [{ q: "Quanto dura una rotazione completa della lancetta dei minuti?", a: "60 minuti, cioè esattamente un'ora." }],
  },
  "elapsed-time-journey": {
    concept: "Il tempo trascorso è la differenza tra orario finale e orario iniziale, contando ore e minuti (base 60).",
    steps: ["Raggiungi prima l'ora intera successiva.", "Somma le ore piene restanti.", "Aggiungi i minuti finali."],
    examples: ["Da 14:40 a 16:15 → 20 min + 1 h + 15 min = 1 h 35 m."],
    faqs: [{ q: "Quanti minuti ci sono in mezza ora?", a: "30 minuti (e 15 in un quarto d'ora)." }],
  },
  "counting-money-making-change": {
    concept: "Dare il resto esatto equivale a calcolare la differenza tra l'importo pagato e il prezzo dell'articolo.",
    steps: ["Leggi il prezzo e quanto ha pagato il cliente.", "Calcola il resto dovuto.", "Scegli banconote e monete fino a raggiungere la somma precisa."],
    examples: ["Prezzo €13,50, pagato €20,00 → resto €6,50."],
    faqs: [{ q: "Come verificare il resto?", a: "Somma prezzo + resto: deve restituire l'importo pagato." }],
  },
  "length-mass-unit-converter-game": {
    concept: "Nel sistema metrico decimale si converte moltiplicando o dividendo per potenze di 10 (1 m = 100 cm, 1 km = 1000 m, 1 kg = 1000 g).",
    steps: ["Controlla l'unità di partenza e quella di arrivo.", "Sposta la virgola moltiplicando o dividendo per 100 o 1000.", "Conferma la risposta."],
    examples: ["2,5 km = 2.500 m.", "750 g = 0,75 kg."],
    faqs: [{ q: "È più grande un chilogrammo o un grammo?", a: "Un chilogrammo vale esattamente 1.000 grammi." }],
  },
  "capacity-temperature-lab": {
    concept: "La capacità si misura in litri (L) e millilitri (1 L = 1000 mL); la temperatura in gradi Celsius (°C, congelamento 0°C, ebollizione 100°C).",
    steps: ["Osserva il valore di ogni tacca principale e intermedia.", "Leggi l'altezza esatta del liquido o del termometro.", "Verifica la lettura o la conversione."],
    examples: ["1,2 L = 1.200 mL.", "20 °C = temperatura ambiente mite."],
    faqs: [{ q: "Come leggere un cilindro graduato?", a: "Leggi la parte inferiore della curva del liquido (menisco) all'altezza degli occhi." }],
  },

  // Stage 10
  "negative-numbers-submarine": {
    concept: "I numeri relativi estendono la retta numerica sotto lo zero: scendere sottrae, salire somma.",
    steps: ["Individua la profondità di partenza.", "Muovi verso l'alto per (+) o verso il basso per (−).", "Trova la posizione finale."],
    examples: ["Partenza −4, movimento +7 → +3.", "Partenza 2, movimento −6 → −4."],
    faqs: [{ q: "È più grande −2 o −8?", a: "−2, perché si trova più in alto e più vicino allo zero." }],
  },
  "absolute-value-distance": {
    concept: "Il valore assoluto |x| misura la distanza di un numero dallo zero ed è sempre non negativo.",
    steps: ["Ignora il segno meno per trovare la distanza da 0.", "Confronta i due valori assoluti richiesti.", "Seleziona la risposta esatta."],
    examples: ["|−7| = 7.", "|−5| > |3|."],
    faqs: [{ q: "Quanto vale |0|?", a: "Vale 0, perché la distanza di zero da sé stesso è nulla." }],
  },
  "exponents-square-roots-tower": {
    concept: "L'esponente indica quante volte moltiplicare la base per sé stessa; la radice quadrata è l'operazione inversa.",
    steps: ["Leggi la potenza o la radice proposta.", "Calcola la moltiplicazione ripetuta o trova il numero che al quadrato dà il radicando.", "Sali al piano successivo."],
    examples: ["2⁴ = 16.", "√49 = 7.", "∛27 = 3."],
    faqs: [{ q: "Quanto vale qualsiasi numero diverso da zero elevato a 0?", a: "Vale sempre 1." }],
  },
  "order-of-operations-pemdas": {
    concept: "Per valutare un'espressione senza ambiguità: prima parentesi, poi potenze, poi moltiplicazioni e divisioni (da sinistra a destra), infine addizioni e sottrazioni.",
    steps: ["Risolvi un solo passaggio alla volta rispettando la priorità.", "Segui il promemoria ( ) → x² → × ÷ → + −.", "Inserisci il risultato finale per sbloccare il ponte."],
    examples: ["3 + 4 × 2 = 3 + 8 = 11 (non 14)."],
    faqs: [{ q: "Moltiplicazione ha precedenza sulla divisione?", a: "No, hanno stessa priorità e si eseguono da sinistra a destra." }],
  },
  "scientific-notation-rocket": {
    concept: "La notazione scientifica scrive numeri molto grandi o piccoli come a × 10ⁿ con 1 ≤ a < 10.",
    steps: ["Sposta la virgola fino ad avere una sola cifra diversa da zero davanti.", "Conta quanti posti si è spostata la virgola.", "Usa esponente positivo per numeri grandi e negativo per numeri < 1."],
    examples: ["4.500 = 4,5 × 10³.", "0,0072 = 7,2 × 10⁻³."],
    faqs: [{ q: "Perché si usa in scienza?", a: "Permette di leggere e calcolare distanze astronomiche o dimensioni atomiche senza scrivere decine di zeri." }],
  },

  // Stage 11
  "combining-like-terms": {
    concept: "Si possono sommare o sottrarre solo i termini simili, cioè quelli che hanno esattamente la stessa parte letterale e lo stesso esponente.",
    steps: ["Raggruppa termini con x, termini con y e costanti.", "Somma i coefficienti di ciascun gruppo.", "Scrivi l'espressione semplificata."],
    examples: ["3x + 5 + 2x − 1 = 5x + 4."],
    faqs: [{ q: "Posso sommare 2x e 3x²?", a: "No, perché hanno esponenti diversi sulla variabile x." }],
  },
  "one-step-equations-balance": {
    concept: "Un'equazione resta vera se esegui esattamente la stessa operazione inversa su entrambi i piatti della bilancia.",
    steps: ["Individua quale operazione agisce sull'incognita x.", "Applica l'operazione inversa ad entrambi i membri.", "Trova il valore numerico di x."],
    examples: ["x + 7 = 15 → x = 8.", "4x = 20 → x = 5."],
    faqs: [{ q: "Come verificare la soluzione?", a: "Sostituisci il valore trovato al posto di x nell'equazione originale." }],
  },
  "multi-step-equations-solver": {
    concept: "Nelle equazioni a più passaggi si semplificano parentesi e termini simili, si raccolgono le x da un lato e si isola la variabile.",
    steps: ["Espandi eventuali parentesi.", "Sposta i termini noti dall'altro lato cambiando segno.", "Dividi per il coefficiente di x."],
    examples: ["2x + 3 = 11 → 2x = 8 → x = 4."],
    faqs: [{ q: "Cosa fare se x compare su entrambi i lati?", a: "Sottrai il termine con x minore da entrambi i lati per riunirlo in un solo posto." }],
  },
  "inequalities-number-line": {
    concept: "Un pallino aperto indica disuguaglianza stretta (<, >); un pallino pieno include il valore estremo (≤, ≥).",
    steps: ["Guarda se il cerchio sul numero è aperto o pieno.", "Osserva in quale direzione punta la semiretta.", "Scegli la disequazione corrispondente."],
    examples: ["Pallino pieno su 3 verso destra → x ≥ 3."],
    faqs: [{ q: "Il valore 3 soddisfa x > 3?", a: "No: serve x ≥ 3 per includere il confine." }],
  },
  "coordinate-plane-slope-finder": {
    concept: "Un punto ha coordinate (x, y); la pendenza m di una retta tra due punti misura la variazione verticale su quella orizzontale: m = Δy / Δx.",
    steps: ["Leggi prima lo spostamento orizzontale (x) poi verticale (y).", "Per la pendenza calcola (y₂ − y₁) ÷ (x₂ − x₁).", "Controlla se la retta sale (+) o scende (−)."],
    examples: ["Tra (1, 2) e (3, 6): m = (6−2)/(3−1) = 4/2 = 2."],
    faqs: [{ q: "Qual è la pendenza di una retta orizzontale?", a: "Zero, perché Δy = 0." }],
  },

  // Stage 12
  "bar-graphs-line-plots-explorer": {
    concept: "I grafici a barre confrontano categorie tramite altezze proporzionali alla frequenza; i line plot mostrano la distribuzione dei singoli dati.",
    steps: ["Leggi la tabella o l'asse verticale graduato.", "Regola l'altezza di ciascuna barra sul valore esatto.", "Rispondi alla domanda interpretativa."],
    examples: ["Se una barra arriva a 8 e un'altra a 5, la differenza è 3."],
    faqs: [{ q: "Perché la scala deve partire da zero?", a: "Per non distorcere visivamente le proporzioni fra le categorie." }],
  },
  "mean-median-mode-lab": {
    concept: "La media è la somma divisa per il numero di dati; la mediana è il valore centrale ordinato; la moda è il valore più frequente.",
    steps: ["Sposta i punti lungo la retta numerica.", "Osserva come cambiano subito media, mediana e moda.", "Raggiungi il valore obiettivo richiesto."],
    examples: ["Dati 2, 4, 4, 6, 9: media 5, mediana 4, moda 4."],
    faqs: [{ q: "Quale misura risente di più di un valore estremo?", a: "La media; la mediana resta molto più stabile." }],
  },
  "probability-spinner-dice": {
    concept: "La probabilità teorica è il rapporto tra casi favorevoli e casi totali equiprobabili: P = favorevoli / totali.",
    steps: ["Conta quanti esiti soddisfano l'evento richiesto.", "Dividi per il numero totale di settori o facce del dado.", "Confronta il calcolo teorico con la simulazione."],
    examples: ["Uscita di un numero pari sul dado a 6 facce: 3/6 = 1/2 = 50%."],
    faqs: [{ q: "Perché i risultati simulati differiscono leggermente?", a: "Per casualità su pochi lanci; aumentando le prove ci si avvicina alla probabilità teorica." }],
  },
  "permutations-combinations-vault": {
    concept: "Nelle permutazioni (nPr) l'ordine conta (es. codice PIN); nelle combinazioni (nCr) l'ordine non conta (es. scelta di un gruppo).",
    steps: ["Chiediti se scambiare l'ordine cambia il risultato.", "Scegli tra nPr e nCr.", "Calcola quanti casi distinti sbloccano la cassaforte."],
    examples: ["3 oggetti scelti tra 5: nPr = 60, nCr = 10."],
    faqs: [{ q: "È sempre maggiore nPr o nCr?", a: "nPr ≥ nCr perché conta ogni diverso ordinamento dello stesso sottoinsieme." }],
  },
  "unit-circle-trigonometry-explorer": {
    concept: "Sulla circonferenza goniometrica di raggio 1 ogni punto ha coordinate (cos θ, sin θ) e la tangente vale tan θ = sin θ / cos θ.",
    steps: ["Sposta l'angolo θ col cursore o con i tasti rapidi.", "Osserva le proiezioni orizzontale (cos) e verticale (sin).", "Seleziona il rapporto trigonometrico esatto."],
    examples: ["A 0°: cos = 1, sin = 0. A 90°: cos = 0, sin = 1."],
    faqs: [{ q: "Quando tan θ non è definita?", a: "A 90° e 270°, perché il denominatore cos θ diventa zero." }],
  },
};
