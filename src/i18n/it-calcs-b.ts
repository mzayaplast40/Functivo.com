export const IT_CALCS_B: Record<string, [name: string, description: string]> = {
  "download-time": [
    "Tempo di download e larghezza di banda",
    "Calcola il tempo esatto di download o upload in base alla dimensione del file (GB/MB) e alla velocità in Mbps.",
  ],
  "aspect-ratio": [
    "Proporzioni immagine e video (Aspect Ratio)",
    "Riduci le dimensioni al rapporto minimo (es. 16:9) e calcola altezza o larghezza proporzionali per il ridimensionamento.",
  ],
  "matrix-determinant": [
    "Sistema lineare 2×2 e determinante",
    "Risolvi sistemi lineari simultanei ax + by = c e dx + ey = f tramite la regola di Cramer.",
  ],
  "geometry-area-volume": [
    "Geometria: aree 2D e volumi 3D",
    "Calcola area, perimetro, superficie, volume, apotema e rapporto superficie/volume per 8 figure 2D e solidi 3D.",
  ],
  "pool-volume": [
    "Volume acqua piscina e trattamento chimico",
    "Calcola il volume della piscina in metri cubi, litri e galloni USA in base alla profondità media.",
  ],
  "paint-coverage": [
    "Stima litri di vernice e barattoli pareti",
    "Stima la vernice totale necessaria da perimetro, altezza, detrazione porte/finestre e numero di mani.",
  ],
  "brick-block-mortar": [
    "Stima mattoni, blocchi e malta",
    "Calcola mattoni o blocchi totali, volume di malta, sacchi da 50 kg, sfrido e costo materiali detraendo aperture.",
  ],
  "business-days": [
    "Contatore giorni lavorativi",
    "Conta i giorni lavorativi tra due date escludendo fine settimana e festività personalizzate.",
  ],
  "age-date-diff": [
    "Età esatta e differenza tra date",
    "Calcola anni, mesi, giorni e settimane totali tra la data di nascita (o inizio) e la data obiettivo.",
  ],
  "timezone-converter": [
    "Convertitore fusi orari per riunioni globali",
    "Converti istantaneamente l'orario di una riunione tra due fusi UTC/GMT segnalando il cambio giorno.",
  ],
  "price-per-unit": [
    "Confronto prezzo per unità più conveniente",
    "Confronta tre formati di confezione (grammi/ml/pezzi) per scoprire il vero prezzo unitario più basso.",
  ],
  "pet-age": [
    "Età cane e gatto in anni umani",
    "Converti gli anni di cani o gatti in anni umani equivalenti in base alla taglia della razza.",
  ],
  "golf-handicap": [
    "Differenziale punteggio e handicap golf",
    "Calcola il differenziale World Handicap System da punteggio lordo corretto, Course Rating e Slope.",
  ],
  "vehicle-depreciation": [
    "Svalutazione auto e valore di rivendita",
    "Proietta il valore futuro di rivendita del veicolo e la perdita annua su un orizzonte di 1–10 anni.",
  ],
  "ai-token-cost": [
    "Costi token AI e chiamate API",
    "Stima la spesa giornaliera, mensile e annua per API LLM da token di input/output, volume, tariffe e prompt caching.",
  ],
  "llm-vram-estimator": [
    "Stima VRAM GPU e quantizzazione LLM",
    "Calcola la memoria GPU totale richiesta per eseguire modelli LLM locali in FP16, Q8, Q6, Q4 e INT4 più KV cache.",
  ],
  "cloud-server-cost": [
    "Stima costi server cloud e traffico egress",
    "Proietta la spesa mensile e annua di hosting cloud da vCPU, RAM, SSD, banda in uscita, backup e crescita.",
  ],
  "data-storage-converter": [
    "Convertitore archiviazione dati SI ↔ binario",
    "Converti con precisione tra unità decimali (KB, MB, GB, TB, PB) e binarie (KiB, MiB, GiB, TiB) con tempi di trasferimento.",
  ],
  "password-entropy": [
    "Entropia password e tempo di violazione",
    "Misura i bit di entropia di Shannon, le combinazioni possibili e il tempo stimato di forza bruta.",
  ],
  "cidr-subnet-calculator": [
    "Calcolatore IPv4 CIDR e sottoreti",
    "Calcola indirizzo di rete, broadcast, maschera di sottorete, wildcard, host utilizzabili e suddivisioni.",
  ],
  "bandwidth-throughput": [
    "Banda streaming e archiviazione video",
    "Calcola picco di banda in Gbps, trasferimento dati e spazio per videosorveglianza o streaming.",
  ],
  "raid-storage-capacity": [
    "Capacità RAID e tolleranza ai guasti",
    "Confronta spazio utile, overhead di parità, efficienza e dischi guastabili per RAID 0, 1, 5, 6 e 10.",
  ],
  "base-number-converter": [
    "Convertitore binario / ottale / decimale / esadecimale",
    "Converti numeri interi tra base 2, ottale, decimale ed esadecimale con rappresentazione in bit.",
  ],
  "uptime-sla-downtime": [
    "Calcolatore uptime SLA e budget downtime",
    "Converti gli obiettivi SLA (99,9%–99,999%) nel downtime consentito per giorno, settimana, mese e anno.",
  ],
  "gpa-calculator": [
    "Calcolatore media GPA semestrale e cumulativa",
    "Calcola la media GPA su scala 4.0 da crediti maturati e voti precedenti con conversioni internazionali.",
  ],
  "weighted-grade-final": [
    "Calcolatore voto esame finale e media ponderata",
    "Scopri il voto esatto richiesto all'esame finale per raggiungere la media desiderata nel corso.",
  ],
  "reading-speed-time": [
    "Tempo di lettura e parole al minuto",
    "Stima il tempo di lettura silenziosa, studio e discorso pubblico per libri, articoli e presentazioni.",
  ],
  "typing-speed-wpm": [
    "Velocità di digitazione (WPM / CPM) e precisione",
    "Calcola WPM lordi e netti, caratteri al minuto, precisione percentuale e livello da testo digitato ed errori.",
  ],
  "exam-study-planner": [
    "Pianificatore studio esami e ore giornaliere",
    "Trasforma capitoli, giorni rimanenti e ore disponibili in una tabella di marcia realistica con ripasso.",
  ],
  "test-score-percentage": [
    "Punteggio quiz ed esami (con penalità errori)",
    "Calcola percentuali, voto finale, superamento e punteggio netto per prove con eventuale penalità.",
  ],
  "attendance-percentage": [
    "Percentuale presenze scuola e università",
    "Monitora la frequenza e vedi quante lezioni puoi ancora saltare o devi seguire per rispettare il minimo.",
  ],
  "cgpa-percentage-converter": [
    "Convertitore CGPA ↔ percentuale ↔ scale voti",
    "Converti i voti tra GPA 4.0 USA, GPA 5.0, CGPA 10.0, percentuale 100% e scala europea ECTS.",
  ],
  "pomodoro-focus-planner": [
    "Pianificatore sessioni di studio Pomodoro",
    "Organizza sessioni di concentrazione profonda con blocchi Pomodoro, pause brevi e pause lunghe programmate.",
  ],
  "spaced-repetition-planner": [
    "Pianificatore ripetizione spaziata e flashcard",
    "Pianifica lo studio con flashcard definendo nuove carte giornaliere, carico di ripasso e tempi totali.",
  ],
  "time-duration-adder": [
    "Somma e sottrazione durate orarie",
    "Somma o sottrai due durate HH:MM:SS visualizzando subito ore decimali, minuti, secondi e quota giornata lavorativa.",
  ],
  "work-hours-timesheet": [
    "Cartellino ore lavorate, pause e straordinari",
    "Calcola le ore nette giornaliere dopo le pause non retribuite, straordinari e retribuzione lorda stimata.",
  ],
  "date-add-subtract": [
    "Aggiungi o sottrai giorni, settimane, mesi e anni",
    "Calcola la data risultante aggiungendo o sottraendo combinazioni esatte di anni, mesi, settimane e giorni.",
  ],
  "unix-timestamp-converter": [
    "Convertitore timestamp Unix ↔ data",
    "Converti secondi o millisecondi Unix in date ISO-8601 UTC o qualsiasi data in timestamp Unix.",
  ],
  "countdown-to-event": [
    "Conto alla rovescia eventi e scadenze",
    "Misura giorni, settimane, mesi, ore e giorni lavorativi stimati mancanti a lanci, esami, matrimoni o viaggi.",
  ],
  "week-number-calendar": [
    "Numero settimana ISO e giorno dell'anno",
    "Trova il numero della settimana ISO-8601, il giorno dell'anno, il trimestre e il progresso annuo.",
  ],
  "meeting-overlap-planner": [
    "Sovrapposizione orari riunioni team remoti",
    "Individua le fasce lavorative sovrapposte fino a tre fusi orari internazionali con tabella comparativa.",
  ],
  "sleep-cycle-calculator": [
    "Cicli del sonno e orario ottimale per dormire",
    "Calcola gli orari migliori per coricarsi o svegliarsi in base a cicli REM da 90 minuti e tempo di addormentamento.",
  ],
  "leap-year-calendar-stats": [
    "Anno bisestile e statistiche calendario",
    "Verifica se un anno è bisestile e consulta giorni totali, feriali, weekend, ore e anni bisestili vicini.",
  ],
  "age-on-planets": [
    "Età in secondi, battiti cardiaci e anni planetari",
    "Trasforma la data di nascita in giorni, ore, minuti, battiti cardiaci stimati ed età su tutti gli 8 pianeti.",
  ],
  "discount-price-calculator": [
    "Calcolatore sconto e doppio saldo",
    "Calcola il prezzo finale scontato, il risparmio totale, coupon cumulabili e IVA in un'unica schermata.",
  ],
  "roas-breakeven": [
    "ROAS e punto di pareggio pubblicitario",
    "Calcola ROAS effettivo, ROAS minimo di pareggio, CPA massimo sostenibile e utile netto della campagna.",
  ],
  "marketplace-seller-profit": [
    "Commissioni e utile netto venditore marketplace",
    "Calcola il profitto netto per ordine su Amazon, eBay, Etsy, Noon o Salla dopo commissioni, spedizione e resi.",
  ],
  "dropshipping-profit": [
    "Utile giornaliero e unitario dropshipping",
    "Simula i guadagni giornalieri e mensili tra costo fornitore, spedizione, CPA pubblicitario, commissioni e rimborsi.",
  ],
  "inventory-turnover": [
    "Rotazione magazzino e giorni di scorta",
    "Misura la velocità di vendita delle scorte annue, i giorni di giacenza media (DSI) e il valore medio a magazzino.",
  ],
  "eoq-reorder-quantity": [
    "Lotto economico di riordino (EOQ)",
    "Trova la quantità d'ordine ottimale per minimizzare la somma di costi annui di ordine e stoccaggio.",
  ],
  "safety-stock-reorder": [
    "Scorta di sicurezza e punto di riordino",
    "Evita rotture di stock calcolando la scorta cuscinetto e la soglia esatta di riordino in base al lead time.",
  ],
  "ab-test-significance": [
    "Significatività statistica test A/B",
    "Confronta due varianti di pagina con tassi di conversione, incremento relativo, punteggio z e confidenza statistica.",
  ],
  "cart-abandonment-recovery": [
    "Recupero carrelli abbandonati",
    "Calcola il fatturato mensile perso per carrelli abbandonati e quanto recuperano email/SMS automatici ogni anno.",
  ],
  "wholesale-retail-pricing": [
    "Listino ingrosso e dettaglio (Keystone)",
    "Calcola prezzo all'ingrosso, prezzo consigliato al pubblico, utile distributore e margine al dettaglio.",
  ],
  "customer-churn-retention": [
    "Tasso di abbandono (churn) e retention clienti",
    "Misura churn mensile, fidelizzazione, durata media cliente e sopravvivenza di coorte a 12 mesi.",
  ],
  "coupon-bundle-aov": [
    "Prezzo bundle e aumento scontrino medio (AOV)",
    "Confronta l'utile unitario con offerte bundle scontate per verificare se aumentano realmente il profitto netto.",
  ],
  "product-pricing-margin": [
    "Prezzo di vendita e margine di profitto prodotto",
    "Calcola il prezzo ideale, utile netto per unità, ROI e prezzo minimo di pareggio da costi e commissioni.",
  ],
  "air-fryer-converter": [
    "Convertitore temperatura e tempo friggitrice ad aria",
    "Converti le ricette da forno tradizionale a friggitrice ad aria con promemoria di mescolatura e risparmio energetico.",
  ],
  "running-pace-calculator": [
    "Ritmo corsa e previsione tempi gara",
    "Calcola passo per km e miglio, velocità media e tempi stimati su 5 km, 10 km, mezza maratona e maratona.",
  ],
  "hydration-water-intake": [
    "Fabbisogno giornaliero acqua e idratazione",
    "Calcola l'apporto idrico raccomandato da peso corporeo, durata allenamento, clima e consumo di caffeina.",
  ],
  "coffee-brew-ratio": [
    "Rapporto estrazione caffè e caffeina",
    "Misura peso esatto dei chicchi, acqua, pre-infusione e caffeina per Pour Over, Espresso, French Press e Cold Brew.",
  ],
  "ideal-body-weight": [
    "Peso ideale e corporatura",
    "Confronta il peso forma secondo 4 formule mediche (Devine, Robinson, Miller, Hamwi) adattate alla struttura ossea.",
  ],
  "carbon-footprint-estimator": [
    "Stima impronta di carbonio personale (CO₂)",
    "Stima le emissioni annue da auto, elettricità, voli e alimentazione indicando gli alberi necessari a compensarle.",
  ],
  "streaming-watch-time": [
    "Durata totale maratona serie TV e corsi",
    "Calcola il tempo complessivo di visione escludendo sigle, regolando la velocità (1×–2×) e le ore giornaliere.",
  ],
  "home-internet-speed-needs": [
    "Consigliatore velocità Internet domestica",
    "Individua i Mbps in download e upload ideali per streaming 4K, smart TV, videochiamate, gaming e dispositivi.",
  ],
  "screen-ppi-resolution": [
    "Dimensione schermo, PPI e distanza di visione",
    "Calcola densità di pixel (PPI), passo punto, larghezza/altezza in cm e distanza ottimale Retina per ogni display.",
  ],
  "shoe-size-converter": [
    "Convertitore taglie scarpe internazionale",
    "Converti le misure di scarpe tra EU, US uomo/donna, UK e lunghezza del piede in cm (Mondopoint).",
  ],
  "engagement-rate-calculator": [
    "Tasso di coinvolgimento social media",
    "Misura l'engagement rate reale su TikTok, Instagram, YouTube o X con interazioni totali e fascia benchmark.",
  ],
  "screen-time-life-cost": [
    "Tempo davanti allo schermo e costo nella vita",
    "Scopri quanti giorni all'anno, anni di vita futura e libri equivalenti trascorri scorrendo lo smartphone.",
  ],
  "pregnancy-due-date": [
    "Data presunta del parto e trimestri (Naegele)",
    "Stima data del parto, età gestazionale, finestra di concepimento e trimestri da ultima mestruazione, concepimento o FIVET.",
  ],
  "heart-rate-zones": [
    "Frequenza cardiaca target e zone",
    "Calcola FC massima, riserva cardiaca e le 5 zone personalizzate Karvonen per recupero, aerobico e soglia.",
  ],
  "btu-ac-sizing": [
    "Dimensionamento BTU climatizzatore",
    "Calcola la potenza di raffreddamento ideale in BTU/h, tonnellate frigorifere e kW da volume stanza e insolazione.",
  ],
  "stair-stringer-calculator": [
    "Calcolo gradini, alzata e pedata scala",
    "Calcola numero di gradini, alzata, pedata totale, lunghezza cosciale e pendenza per rispettare le norme edilizie.",
  ],
  "pythagorean-triangle": [
    "Triangolo rettangolo e teorema di Pitagora",
    "Risolvi qualsiasi triangolo rettangolo trovando ipotenusa o cateto, area, perimetro, angoli e rapporti trigonometrici.",
  ],
  "standard-deviation-calc": [
    "Deviazione standard e varianza",
    "Inserisci una serie di numeri per calcolare media, mediana, intervallo, varianza e deviazione standard campionaria/totale.",
  ],
  "fraction-decimal-percent": [
    "Frazioni, decimali e percentuali",
    "Semplifica frazioni ai minimi termini, converti tra frazioni improprie e miste con equivalenti decimali e percentuali.",
  ],
  "purchasing-power-inflation": [
    "Inflazione e potere d'acquisto",
    "Misura l'erosione del denaro nel tempo calcolando costo futuro equivalente, valore reale residuo e inflazione cumulata.",
  ],
  "auto-loan-payment": [
    "Rata prestito e finanziamento auto",
    "Calcola rata mensile, interessi totali, imposte, permuta e piano di ammortamento annuale per qualsiasi veicolo.",
  ],
  "salary-hourly-converter": [
    "Conversione stipendio annuo in paga oraria e netta",
    "Converti lo stipendio annuo in mensile, quindicinale, settimanale, giornaliero e orario al lordo e netto fiscale.",
  ],
  "paint-wallpaper-coverage": [
    "Calcolatore vernice e carta da parati",
    "Calcola litri di pittura, barattoli, rotoli di carta da parati e costo totale da dimensioni stanza e aperture.",
  ],
  "rebar-steel-weight": [
    "Peso tondino per cemento armato e acciaio",
    "Calcola il peso di barre d'armatura o lamiere in kg e tonnellate da diametro, spessore, lunghezza, quantità e sfrido.",
  ],
  "daily-water-intake": [
    "Idratazione intelligente e fabbisogno d'acqua",
    "Calcola l'acqua giornaliera ottimale con la regola 30–35 ml/kg, attività fisica, clima, caffeina e piano orario.",
  ],
  "target-heart-rate-zones": [
    "Zone di frequenza cardiaca per allenamento",
    "Calcola le zone brucia-grassi, aerobica, soglia e picco usando la formula di Karvonen da età e FC a riposo.",
  ],
  "body-roundness-index": [
    "Indice di rotondità corporea (BRI)",
    "Calcola l'indice BRI (1–20), eccentricità e rapporto vita/altezza per valutare il grasso viscerale e il rischio metabolico.",
  ],
  "ponderal-index": [
    "Indice ponderale (corpulenza / Rohrer)",
    "Misura la snellezza e il rapporto 3D P/H³ per adulti e neonati riducendo la distorsione legata alla statura del BMI.",
  ],
  "metabolic-age-calculator": [
    "Calcolatore età metabolica",
    "Confronta il metabolismo basale (Mifflin-St Jeor) e il livello di attività con i parametri di riferimento per età.",
  ],
  "body-adiposity-index": [
    "Indice di adiposità corporea (BAI) e ABSI",
    "Stima la percentuale di grasso da circonferenza fianchi e altezza senza bilancia con BAI e punteggio ABSI.",
  ],
  "lean-body-mass-lbm": [
    "Massa magra (LBM — Boer, James e Hume)",
    "Stima la massa magra priva di grasso con tre formule cliniche insieme a massa grassa e fabbisogno proteico base.",
  ],
  "ffmi-muscle-index": [
    "Indice massa magra (FFMI) e sviluppo muscolare",
    "Misura l'indice FFMI normalizzato per altezza per monitorare la massa muscolare indipendentemente dal grasso.",
  ],
  "body-frame-size": [
    "Struttura corporea (polso e altezza)",
    "Determina se la corporatura scheletrica è esile, media o robusta da circonferenza polso e statura.",
  ],
  "resting-metabolic-rate-compare": [
    "Confronto metabolismo basale (4 formule)",
    "Confronta Mifflin-St Jeor, Harris-Benedict rivista, Katch-McArdle e Cunningham fianco a fianco per pianificare le calorie.",
  ],
  "macros-goal-calculator": [
    "Macronutrienti (Bilanciata, Keto e Sportiva)",
    "Suddividi le calorie giornaliere in grammi di proteine, carboidrati e grassi su 6 profili alimentari.",
  ],
  "daily-protein-intake": [
    "Fabbisogno proteico giornaliero (0,8–2,2 g/kg)",
    "Calcola i grammi ottimali di proteine dalla sedentarietà fino all'ipertrofia sportiva con ripartizione per pasto.",
  ],
  "daily-fiber-intake": [
    "Fabbisogno giornaliero fibre (IOM / OMS)",
    "Calcola le fibre consigliate dalle calorie giornaliere (14 g / 1.000 kcal) suddivise tra solubili e insolubili.",
  ],
  "daily-sugar-intake-limit": [
    "Limite giornaliero zuccheri (OMS e AHA)",
    "Confronta gli zuccheri aggiunti consumati con le soglie OMS (<10% / <5%) e AHA per adulti e bambini.",
  ],
  "nutrient-density-calculator": [
    "Densità nutrizionale per 100 kcal",
    "Valuta la qualità nutrizionale per 100 calorie bilanciando proteine, fibre e micronutrienti rispetto a grassi saturi e sodio.",
  ],
  "glycemic-load-calculator": [
    "Carico glicemico (GL) e impatto pasto",
    "Calcola l'impatto glicemico reale di un pasto (GL = IG × carboidrati netti ÷ 100) con fasce di rischio a colori.",
  ],
  "caffeine-half-life-calculator": [
    "Emivita caffeina e curva di smaltimento",
    "Traccia la caffeina residua nel sangue ora per ora con orario sicuro per dormire (<50 mg) e limiti FDA/EFSA.",
  ],
  "daily-sodium-potassium-ratio": [
    "Limite sodio e rapporto Na:K (OMS / AHA)",
    "Confronta l'apporto giornaliero di sodio e potassio con le soglie OMS (<2.000 mg Na / ≥3.510 mg K).",
  ],
  "blood-type-compatibility": [
    "Compatibilità gruppi sanguigni (ABO + Rh)",
    "Strumento interattivo di compatibilità trasfusionale con donatori, riceventi, plasma e matrice clinica 8×8.",
  ],
  "electrolyte-sweat-calculator": [
    "Equilibrio elettroliti (Na, K, Mg e Ca)",
    "Valuta i 4 principali elettroliti giornalieri rispetto ai riferimenti OMS/NIH e alla perdita tramite sudorazione.",
  ],
  "sweat-rate-calculator": [
    "Tasso di sudorazione e reintegro liquidi",
    "Misura la sudorazione oraria (L/h), la disidratazione percentuale e il piano di reintegro post-esercizio (125–150%).",
  ],
  "fluid-maintenance-calculator": [
    "Mantenimento idrico (Holliday-Segar 4-2-1)",
    "Calcola il fabbisogno idrico giornaliero con la regola clinica 4-2-1 per bambini e adulti corretta per febbre.",
  ],
  "vitamin-d-dosage-calculator": [
    "Dosaggio vitamina D e target analisi",
    "Stima il fabbisogno giornaliero di vitamina D3 (UI e mcg) da età, valore 25(OH)D, sole e peso con limiti sicuri.",
  ],
  "iron-intake-anemia-risk": [
    "Fabbisogno ferro e screening rischio anemia",
    "Calcola il ferro giornaliero per età, sesso, gravidanza e dieta (fattore 1,8× per fonti vegetali) con screening opzionale.",
  ],
  "calcium-magnesium-calculator": [
    "Equilibrio calcio e magnesio",
    "Bilancia calcio e magnesio per ossa, nervi e muscoli secondo i riferimenti NIH e il rapporto ottimale ~2:1.",
  ],
  "omega3-epa-dha-calculator": [
    "Dosaggio Omega-3 (EPA e DHA)",
    "Calcola il target giornaliero di EPA + DHA (mg) in base a peso, obiettivo e consumo settimanale di pesce azzurro.",
  ],
  "pregnancy-week-by-week": [
    "Monitoraggio gravidanza settimana per settimana",
    "Timeline interattiva dalla settimana 4 alla 40 con confronto dimensionale, lunghezza, peso stimato e traguardi.",
  ],
  "pregnancy-weight-gain-calories": [
    "Aumento di peso e calorie in gravidanza (IOM)",
    "Calcola l'incremento ponderale raccomandato secondo le fasce IOM pre-gravidanza più le calorie per trimestre.",
  ],
  "postpartum-breastfeeding-calories": [
    "Calorie post-parto e allattamento",
    "Calcola calorie, proteine e idratazione sicuri durante l'allattamento rispettando le soglie minime protettive.",
  ],
};
