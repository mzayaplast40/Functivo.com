import type { MathPuzzleMeta } from "@/lib/puzzles-catalog";

export const IT_PUZZLE_CATEGORIES: Record<string, string> = {
  "Classic Math Puzzle": "Enigma matematico classico",
  "Mental Math": "Calcolo mentale",
  "Scientific Logic": "Logica scientifica",
  "Financial Puzzles": "Enigmi finanziari",
};

interface StaticPuzzleIt {
  title: string;
  prompt: string;
  hint: string;
  explanation: string;
}

const IT_STATIC_PUZZLES: Record<string, StaticPuzzleIt> = {
  "classic-24-game": {
    title: "Il gioco del 24",
    prompt:
      "Usa 3, 3, 8 e 8 esattamente una volta ciascuno con +, -, ×, ÷ e parentesi per ottenere 24. Inserisci un'espressione valida.",
    hint: "Prova a dividere 8 per una frazione uguale a 1/3 ottenuta dai numeri rimanenti.",
    explanation: "8 ÷ (3 - 8 ÷ 3) = 8 ÷ (1 / 3) = 24.",
  },
  "classic-1089-number-trick": {
    title: "Il trucco del 1089",
    prompt:
      "Scegli un numero di tre cifre la cui prima e ultima cifra differiscano di almeno 2. Invertilo, sottrai il minore dal maggiore, inverti il risultato (mantenendo gli zeri iniziali) e somma. Che risultato ottieni sempre?",
    hint: "Prova i passaggi con 532: 532 - 235 = 297, poi somma 297 + 792.",
    explanation: "La differenza è sempre 99×k (es. 297) e sommare il suo inverso 792 dà sempre 1089.",
  },
  "classic-magic-square": {
    title: "Completa il quadrato magico",
    prompt:
      "Inserisci il numero centrale mancante affinché ogni riga, colonna e diagonale in questo quadrato magico 3 × 3 [8 1 6 · 3 ? 7 · 4 9 2] abbia la stessa somma.",
    hint: "La prima riga 8 + 1 + 6 fa 15; fai in modo che anche 3 + ? + 7 dia 15.",
    explanation: "Ogni linea somma a 15, quindi 15 - (3 + 7) = 5.",
  },
  "classic-tower-of-hanoi": {
    title: "Torre di Hanoi: mosse minime",
    prompt:
      "Sposta una pila di 5 dischi dal primo piolo al terzo. Muovi un disco alla volta e non appoggiare mai un disco più grande su uno più piccolo. Qual è il numero minimo di mosse?",
    hint: "Usa la formula ricorsiva 2^n - 1 per n = 5.",
    explanation: "2⁵ - 1 = 32 - 1 = 31 mosse minime.",
  },
  "classic-wolf-goat-cabbage": {
    title: "Il lupo, la capra e il cavolo",
    prompt:
      "Un contadino deve attraversare un fiume con un lupo, una capra e un cavolo. La barca trasporta il contadino e un solo elemento. Il lupo non può restare solo con la capra, né la capra con il cavolo. Qual è il numero minimo di attraversamenti di sola andata?",
    hint: "Dovrai riportare indietro la capra una volta dopo aver portato un secondo passeggero dall'altro lato.",
    explanation: "1) Capra→ 2) Vuoto← 3) Lupo→ 4) Capra← 5) Cavolo→ 6) Vuoto← 7) Capra→ = 7 attraversamenti.",
  },
  "classic-bridge-and-torch": {
    title: "Il ponte e la torcia",
    prompt:
      "Quattro persone devono attraversare un ponte di notte. Impiegano 1, 2, 7 e 10 minuti. Al massimo due passano insieme con un'unica torcia, al ritmo del più lento. Qual è il tempo totale minimo in minuti?",
    hint: "Fai attraversare insieme i due più lenti (7 e 10) per sovrapporre i loro tempi.",
    explanation: "(1&2 vanno: 2) + (1 torna: 1) + (7&10 vanno: 10) + (2 torna: 2) + (1&2 vanno: 2) = 17 minuti.",
  },
  "classic-monty-hall": {
    title: "Il paradosso di Monty Hall",
    prompt:
      "Ci sono 3 porte: una nasconde un premio e due nascondono capre. Ne scegli una, il conduttore apre una porta perdente e ti offre di cambiare. Qual è la probabilità percentuale di vincere cambiando (arrotondata a due decimali)?",
    hint: "La prima scelta aveva solo 1/3 di probabilità; i restanti 2/3 passano all'altra porta chiusa.",
    explanation: "Cambiando vinci ogni volta che la prima porta nascondeva una capra (2 casi su 3) = 2/3 ≈ 66,67%.",
  },
  "classic-birthday-paradox": {
    title: "Il paradosso del compleanno",
    prompt:
      "Supponendo 365 giorni equiprobabili e ignorando gli anni bisestili, qual è la dimensione minima del gruppo affinché la probabilità che almeno due persone compiano gli anni lo stesso giorno superi il 50%?",
    hint: "Calcola 1 - (365/365 × 364/365 × ... × (365 - n + 1)/365) > 0,5.",
    explanation: "Con n = 23 persone ci sono 253 coppie e la probabilità raggiunge circa il 50,73%.",
  },
  "classic-handshake-problem": {
    title: "Il problema delle strette di mano",
    prompt:
      "A una festa ci sono dieci ospiti. Ogni coppia di ospiti si stringe la mano esattamente una volta. Quante strette di mano avvengono in totale?",
    hint: "Usa la formula n(n - 1) / 2.",
    explanation: "10 × 9 / 2 = 45 strette di mano distinte.",
  },
  "classic-painted-cube": {
    title: "Il cubo dipinto",
    prompt:
      "Un grande cubo è formato da 3 × 3 × 3 cubetti. L'esterno viene dipinto e poi il cubo viene smontato. Quanti cubetti hanno vernice su esattamente una faccia?",
    hint: "Conta il quadratino centrale di ciascuna faccia esterna con 6(n - 2)².",
    explanation: "Per n = 3: 6 × (3 - 2)² = 6 × 1 = 6 cubetti con una sola faccia dipinta.",
  },
  "classic-water-jug": {
    title: "Le brocche da 3 e 5 litri",
    prompt:
      "Hai una brocca non graduata da 3 litri, una da 5 litri e acqua illimitata. Quale quantità esatta (in litri) puoi misurare nella brocca da 5 litri?",
    hint: "Riempi quella da 5 L, versa 3 L in quella da 3 L lasciandone 2 L, svuota la brocca da 3 L, trasferisci i 2 L, riempi da 5 L e rabbocca i 3 L.",
    explanation: "Versando 1 litro dalla brocca piena da 5 L in quella da 3 L (che contiene già 2 L) restano esattamente 4 litri.",
  },
  "classic-two-eggs-100-floors": {
    title: "Due uova e 100 piani",
    prompt:
      "Hai due uova identiche e un edificio di 100 piani. Un uovo può rompersi o resistere quando cade. Qual è il numero minimo di lanci nel caso peggiore per trovare con certezza il piano più alto sicuro?",
    hint: "Trova il più piccolo n tale che n(n + 1) / 2 ≥ 100.",
    explanation: "14 + 13 + 12 + ... + 1 = 105 ≥ 100, quindi 14 lanci bastano in ogni caso.",
  },
  "classic-gauss-sum-1-to-100": {
    title: "La somma da 1 a 100",
    prompt: "Qual è la somma di tutti i numeri interi da 1 a 100 inclusi?",
    hint: "Abbina 1 + 100, 2 + 99, 3 + 98, ..., 50 + 51.",
    explanation: "50 coppie danno ciascuna 101: 50 × 101 = 5050.",
  },
  "classic-fibonacci-next-number": {
    title: "La successione di Fibonacci",
    prompt: "Ogni termine è la somma dei due precedenti. Quale numero viene dopo: 1, 1, 2, 3, 5, 8, 13, ?",
    hint: "Somma gli ultimi due termini mostrati: 8 e 13.",
    explanation: "8 + 13 = 21.",
  },
  "classic-chessboard-squares": {
    title: "Quanti quadrati ci sono su una scacchiera?",
    prompt:
      "Conta ogni quadrato di qualsiasi dimensione su una scacchiera standard 8 × 8, non solo quelli 1 × 1. Quanti quadrati ci sono in totale?",
    hint: "Somma 1² + 2² + 3² + ... + 8².",
    explanation: "64 + 49 + 36 + 25 + 16 + 9 + 4 + 1 = 204 quadrati.",
  },
  "classic-chocolate-bar-breaks": {
    title: "Spezzare la tavoletta di cioccolato",
    prompt:
      "Una tavoletta di cioccolato ha 5 × 4 quadratini. Puoi spezzare un pezzo alla volta senza impilare i pezzi. Qual è il numero minimo di rotture necessarie per separare tutti i 20 quadratini?",
    hint: "Ogni singola rottura aumenta il numero totale di pezzi separati di esattamente 1.",
    explanation: "Partendo da 1 tavoletta intera per arrivare a 20 quadratini occorrono 20 - 1 = 19 rotture.",
  },
  "classic-clock-angle-315": {
    title: "L'angolo dell'orologio alle 3:15",
    prompt:
      "Alle 3:15 esatte, qual è l'angolo minore tra la lancetta delle ore e quella dei minuti, espresso in gradi?",
    hint: "La lancetta dei minuti punta a 90°, mentre quella delle ore è avanzata di un quarto d'ora oltre le 3.",
    explanation: "Lancetta delle ore = 3 × 30° + 15 × 0,5° = 97,5°. Angolo = |97,5° - 90°| = 7,5°.",
  },
  "classic-konigsberg-bridges": {
    title: "I sette ponti di Königsberg",
    prompt:
      "Nella mappa classica di Königsberg (gradi dispari: 3, 3, 3, 5), quante zone di terra hanno un numero dispari di ponti collegati?",
    hint: "Un cammino euleriano consente al massimo 2 regioni di grado dispari (partenza e arrivo).",
    explanation: "Tutte e 4 le regioni hanno grado dispari (3, 3, 3, 5), dimostrando che non esiste un percorso unico.",
  },
  "classic-nim-winning-move": {
    title: "Il gioco del Nim: trova la mossa vincente",
    prompt:
      "Tre mucchi contengono 3, 4 e 5 pietre. Muovi per primo. Per lasciare all'avversario una posizione senza mosse vincenti togliendo pietre solo dal mucchio da 3, quante pietre devi rimuovere?",
    hint: "Calcola la somma nim XOR: vogliamo x ⊕ 4 ⊕ 5 = 0.",
    explanation: "4 ⊕ 5 = 1, quindi il mucchio da 3 deve scendere a 1 pietra: togli 3 - 1 = 2 pietre.",
  },
  "classic-100-doors": {
    title: "L'enigma delle 100 porte",
    prompt:
      "Ci sono 100 porte chiuse. Lo studente 1 apre/chiude ogni porta; lo studente 2 ogni seconda porta; lo studente 3 ogni terza porta e così via fino al 100. Quante porte restano aperte?",
    hint: "Restano aperte solo le porte con un numero dispari di divisori.",
    explanation: "Solo i quadrati perfetti (1², 2², ..., 10²) hanno un numero dispari di divisori: 10 porte.",
  },
  "viral-pemdas-8-2-2-2": {
    title: "La sfida virale 8 ÷ 2(2 + 2)",
    prompt:
      "Seguendo l'ordine moderno standard delle operazioni (parentesi, poi moltiplicazioni e divisioni da sinistra a destra), qual è il valore esatto di: 8 ÷ 2(2 + 2) = ?",
    hint: "Semplifica prima la parentesi ottenendo 8 ÷ 2 × 4, poi procedi rigorosamente da sinistra a destra.",
    explanation: "Passo 1: (2 + 2) = 4 → 8 ÷ 2 × 4. Passo 2: 8 ÷ 2 = 4. Passo 3: 4 × 4 = 16.",
  },
  "viral-bat-and-ball": {
    title: "L'indovinello della mazza e della palla ($1,10)",
    prompt:
      "Una mazza e una palla costano $1,10 in totale. La mazza costa esattamente $1,00 in più della palla. Quanti centesimi costa la palla?",
    hint: "Se la palla costasse 10¢, la mazza costerebbe $1,10 e il totale sarebbe $1,20: troppo alto!",
    explanation: "Sia x il prezzo della palla in centesimi: x + (x + 100) = 110 → 2x = 10 → x = 5 centesimi ($0,05), mazza = $1,05.",
  },
  "viral-father-son-age": {
    title: "L'enigma della metà dell'età",
    prompt: "Quando Sara aveva 6 anni, suo fratello aveva la metà della sua età. Ora Sara ha 40 anni. Quanti anni ha suo fratello?",
    hint: "La differenza di età non cambia mai: calcola lo scarto fisso quando Sara aveva 6 anni.",
    explanation: "Passo 1: quando Sara aveva 6 anni il fratello ne aveva 3 (differenza = 3 anni). Passo 2: 40 − 3 = 37 anni.",
  },
  "viral-smart-pattern-add": {
    title: "La sequenza nascosta",
    prompt: "Risolvi questa sequenza virale usando la regola coerente: 1 + 4 = 5, 2 + 5 = 12, 3 + 6 = 21, ..., 8 + 11 = ?",
    hint: "Osserva a + (a × b), oppure somma le righe mancanti (4+7=32, 5+8=45, 6+9=60, 7+10=77) al totale progressivo!",
    explanation: "Regola: a + (a × b) = a(b + 1). Verifica: 1×5=5, 2×6=12, 3×7=21. Per 8 + 11: 8 + (8 × 11) = 96.",
  },
  "viral-lily-pad-lake": {
    title: "La trappola delle ninfee che raddoppiano",
    prompt:
      "Una distesa di ninfee raddoppia la propria superficie ogni giorno. Se impiega 48 giorni per coprire l'intero lago, in quale giorno ne copre esattamente la metà?",
    hint: "Torna indietro di un solo giorno rispetto al giorno 48 invece di dividere 48 per 2.",
    explanation: "Poiché raddoppia ogni giorno, metà del lago diventa tutto il lago il giorno successivo: 48 − 1 = giorno 47.",
  },
};

type TemplateDef = {
  title: string;
  prompt: (...a: string[]) => string;
  hint: (...a: string[]) => string;
  explanation: (...a: string[]) => string;
};

const IT_TEMPLATES: Record<string, TemplateDef> = {
  "mental-next-number": {
    title: "Trova il numero successivo",
    prompt: (seq) => `Quale numero viene dopo in questa sequenza? ${seq} -> ?`,
    hint: (d) => `Osserva la differenza costante aggiunta a ogni passo (+${d}).`,
    explanation: (last, d, ans) => `Ogni passo aggiunge ${d}: ${last} + ${d} = ${ans}.`,
  },
  "mental-multiplication-sequence": {
    title: "Completa la sequenza moltiplicativa",
    prompt: (seq) => `Quale numero sostituisce il punto interrogativo? ${seq} -> ?`,
    hint: (r) => `Ogni termine viene moltiplicato per ${r} per ottenere il successivo.`,
    explanation: (last, r, ans) => `Moltiplica il termine precedente per ${r}: ${last} × ${r} = ${ans}.`,
  },
  "mental-missing-number": {
    title: "Trova il numero mancante nell'equazione",
    prompt: (a, b) => `Quale numero rende corretta questa equazione? ${a} + ? = ${b}`,
    hint: (a, b) => `Sottrai ${a} da ${b}.`,
    explanation: (a, b, ans) => `${b} - ${a} = ${ans}.`,
  },
  "mental-percent-of-number": {
    title: "Calcola una percentuale a mente",
    prompt: (pct, n) => `Quanto fa il ${pct}% di ${n}?`,
    hint: (pct, n) => `Trova l'1% di ${n} (${Number(n) / 100}) e moltiplica per ${pct}.`,
    explanation: (pct, n, ans) => `(${pct} / 100) × ${n} = ${ans}.`,
  },
  "finance-discount-price": {
    title: "Trova il prezzo scontato",
    prompt: (p, d) => `Un articolo costa ${p} e ha uno sconto del ${d}%. Qual è il prezzo finale?`,
    hint: (p, d) => `Moltiplica ${p} per (1 - ${d}/100) oppure sottrai il ${d}% di ${p}.`,
    explanation: (p, d, ans) => `${p} × (1 - ${d}/100) = ${ans}.`,
  },
  "finance-compound-interest": {
    title: "Risolvi il problema di interesse composto",
    prompt: (p, r, t) =>
      `Un investimento di ${p} cresce del ${r}% annuo per ${t} anni con capitalizzazione annuale. Qual è il valore finale?`,
    hint: (p, r, t) => `Usa A = P × (1 + r/100)^t = ${p} × (1 + ${r}/100)^${t}.`,
    explanation: (p, r, t, ans) => `${p} × (1 + ${r}/100)^${t} = ${ans}.`,
  },
  "finance-price-before-vat": {
    title: "Scorpora il prezzo prima dell'IVA",
    prompt: (tot, vat) => `Un totale di ${tot} include l'IVA al ${vat}%. Qual era il prezzo imponibile?`,
    hint: (tot, vat) => `Dividi il totale ${tot} per (1 + ${vat}/100).`,
    explanation: (tot, vat, ans) => `${tot} ÷ (1 + ${vat}/100) = ${ans}.`,
  },
  "science-average-speed": {
    title: "Calcola la velocità media",
    prompt: (d, t) => `Un veicolo percorre ${d} km in ${t} ore. Qual è la sua velocità media in km/h?`,
    hint: () => "La velocità media è uguale alla distanza totale divisa per il tempo totale.",
    explanation: (d, t, ans) => `${d} ÷ ${t} = ${ans} km/h.`,
  },
  "science-density": {
    title: "Calcola la densità del materiale",
    prompt: (m, v) => `Un campione ha una massa di ${m} g e un volume di ${v} cm³. Qual è la sua densità in g/cm³?`,
    hint: () => "Densità = massa ÷ volume.",
    explanation: (m, v, ans) => `${m} ÷ ${v} = ${ans} g/cm³.`,
  },
  "science-doubling": {
    title: "Risolvi l'enigma del raddoppio scientifico",
    prompt: (start, h) =>
      `Una coltura parte da ${start} cellule e raddoppia ogni ora. Quante cellule ci sono dopo ${h} ore?`,
    hint: (start, h) => `Moltiplica ${start} per 2^${h}.`,
    explanation: (start, h, ans) => `${start} × 2^${h} = ${ans} cellule.`,
  },
};

export function localizeItalianPuzzle(puzzle: MathPuzzleMeta): MathPuzzleMeta {
  const category = IT_PUZZLE_CATEGORIES[puzzle.category] || puzzle.category;
  const direct = IT_STATIC_PUZZLES[puzzle.slug];
  if (direct) {
    return { ...puzzle, ...direct, category };
  }
  const prefix = puzzle.slug.replace(/-\d{2}$/, "");
  const tpl = IT_TEMPLATES[prefix];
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
