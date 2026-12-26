import type { CategoryId } from "@/lib/calculators";

export interface ItalianMethodologyEntry {
  basis: string;
  verificationNote: string;
}

export const METHODOLOGY_IT_BY_CATEGORY: Record<CategoryId, ItalianMethodologyEntry> = {
  finance: {
    basis:
      "Le calcolatrici finanziarie applicano formule deterministiche standard per interesse composto, piani di ammortamento a rata costante, flussi di cassa scontati (DCF/VAN), TIR e rendimento netto al netto delle imposte.",
    verificationNote:
      "I risultati hanno solo scopo informativo e non costituiscono consulenza finanziaria, fiscale o legale. Tassi, commissioni e criteri di arrotondamento reali possono variare.",
  },
  currency: {
    basis:
      "Gli strumenti valutari utilizzano codici ISO 4217 e fattori di conversione precisi per confrontare tassi di cambio, spread, potere d'acquisto e importi multivaluta.",
    verificationNote:
      "I tassi di cambio di mercato e gli spread bancari o delle carte variano continuamente; verifica sempre il tasso ufficiale prima di effettuare pagamenti o bonifici.",
  },
  ecommerce: {
    basis:
      "Le calcolatrici per e-commerce e business applicano formule standard per margine di contribuzione, ricarico, punto di pareggio, LTV, CAC, ROAS e commissioni di piattaforma.",
    verificationNote:
      "Commissioni dei marketplace, aliquote IVA, resi e costi di spedizione possono differire in base al mercato e al canale di vendita.",
  },
  publishing: {
    basis:
      "Gli strumenti editoriali e di stampa utilizzano specifiche standard per grammatura della carta, dorso del libro, abbondanza (bleed), royalty e tempi di lettura (WPM).",
    verificationNote:
      "Prima di inviare in stampa, conferma sempre spessore della carta e template ufficiali presso la tipografia o la piattaforma di pubblicazione (es. KDP).",
  },
  health: {
    basis:
      "Le calcolatrici per la salute e il fitness adottano equazioni validate a livello internazionale (OMS, CDC, NIH, ADA, AHA/ACC, CKD-EPI 2021) di medicina preventiva, nutrizione e fisiologia.",
    verificationNote:
      "I risultati sono indicativi e non sostituiscono la diagnosi o la consulenza di un medico. Consulta un professionista sanitario prima di modificare dieta, terapia o allenamento.",
  },
  construction: {
    basis:
      "Le calcolatrici per edilizia e materiali combinano formule geometriche di area e volume con percentuali di sfrido standard, densità e conversioni metrico/imperiale.",
    verificationNote:
      "Considera tolleranze di cantiere, tagli e normative locali prima dell'ordine definitivo dei materiali.",
  },
  energy: {
    basis:
      "Le calcolatrici energetiche impiegano formule fisiche standard per consumo elettrico (kWh), resa fotovoltaica, isolamento termico e stima delle emissioni di CO₂.",
    verificationNote:
      "Costi e rendimenti effettivi dipendono da tariffe orarie, irraggiamento solare, efficienza degli apparecchi e fattori stagionali.",
  },
  tech: {
    basis:
      "Gli strumenti tecnici seguono gli standard IEEE, IEC, POSIX e RFC per unità binarie (KiB/MiB), decimali (KB/MB), networking e calcoli algoritmici.",
    verificationNote:
      "Velocità di rete reali, overhead del file system e fatturazione cloud possono variare in base all'infrastruttura.",
  },
  scientific: {
    basis:
      "Gli strumenti scientifici e matematici si basano su algebra, trigonometria, statistica, probabilità e costanti del Sistema Internazionale (SI) in virgola mobile a doppia precisione.",
    verificationNote:
      "Controlla sempre cifre significative, unità di misura e ipotesi del modello per applicazioni di laboratorio o ingegneria.",
  },
  education: {
    basis:
      "Le calcolatrici didattiche utilizzano formule trasparenti per medie ponderate, conversioni di voti, percentuali e progressi accademici.",
    verificationNote:
      "I criteri di valutazione e arrotondamento possono variare a seconda dell'istituto o del sistema scolastico.",
  },
  practical: {
    basis:
      "Gli strumenti quotidiani risolvono calcoli pratici di percentuali, proporzioni, sconti, mance e conversioni di unità in modo immediato.",
    verificationNote:
      "I risultati sono elaborati localmente nel browser e pensati per verifiche rapide di tutti i giorni.",
  },
  datetime: {
    basis:
      "Le calcolatrici di data e ora seguono lo standard ISO 8601 e l'aritmetica del calendario gregoriano per durate, scadenze e fusi orari.",
    verificationNote:
      "Tieni conto dei giorni festivi locali e del passaggio all'ora legale per scadenze contrattuali o lavorative.",
  },
  travel: {
    basis:
      "Le calcolatrici di viaggio applicano formule standard per distanze, consumi di carburante, ritmo, costi condivisi e budget di itinerario.",
    verificationNote:
      "Condizioni del traffico, prezzi del carburante e pedaggi reali possono modificare il costo finale del viaggio.",
  },
  trending: {
    basis:
      "Le calcolatrici di tendenza utilizzano modelli matematici deterministici verificati ed eseguiti interamente lato client.",
    verificationNote:
      "I risultati hanno finalità informativa; verifica sempre i valori importanti con fonti ufficiali o specialisti.",
  },
};
