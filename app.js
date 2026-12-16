// 1. INIZIALIZZAZIONE E CONTENUTI STATICI (DA risultati.js)


// Popola l'intestazione aziendale con i dati esportati da Python
document.getElementById("ragione-sociale").textContent = DATI_PROGETTO.azienda.ragioneSociale;
document.getElementById("sottotitolo").innerHTML =
    `${DATI_PROGETTO.azienda.sede}<br>${DATI_PROGETTO.azienda.catenaFreddo}`;

// Estrae i due scenari ottimi in variabili brevi per abbreviare
const s1 = DATI_PROGETTO.scenario1;
const s2 = DATI_PROGETTO.scenario2;

// Trasforma la sequenza di sigle delle sedi in nomi estesi separati da frecce
function nomiPerEsteso(sequenza) {
    return sequenza
        .map(sigla => sigla === "Sede" ? "Sede centrale" : DATI_PROGETTO.destinazioni[sigla].nome)
        .join(" → ");
}

// Totali fissi calcolati una sola volta all'avvio
const totKgOrdini = Object.values(DATI_PROGETTO.destinazioni).reduce((somma, d) => somma + d.TotKg, 0); // Somma i kg di tutti i clienti
const kmTotS2 = s2 ? s2.Tratta1.Tratta["Km totali"] + s2.Tratta2.Tratta["Km totali"] : 0;              // Somma i km dei 2 furgoni piccoli
const kgTotS2 = s2 ? s2.Tratta1.Tratta["Tot kg consegna"] + s2.Tratta2.Tratta["Tot kg consegna"] : 0;  // Somma i kg dei 2 furgoni piccoli

// Stampa le sequenze di consegna in fondo al dettaglio dei costi dei due scenari
document.getElementById("s1-percorso").innerHTML = s1
    ? `<strong>Giro:</strong> ${nomiPerEsteso(s1.Tratta.Sequenza)}`
    : `<strong>Giro:</strong> Nessun percorso calcolabile.`;

document.getElementById("s2-percorso").innerHTML = s2
    ? `
        <div><strong>Furgone 1 (${s2.Tratta1.Tratta["Tot kg consegna"]} kg):</strong> ${nomiPerEsteso(s2.Tratta1.Tratta.Sequenza)}</div>
        <div><strong>Furgone 2 (${s2.Tratta2.Tratta["Tot kg consegna"]} kg):</strong> ${nomiPerEsteso(s2.Tratta2.Tratta.Sequenza)}</div>
    `
    : `<strong>Giro:</strong> Nessun percorso calcolabile.`;

// Inserisce le mappe PNG generate da Python (o un avviso se lo scenario non è fattibile)
document.getElementById("grafo-s1").innerHTML = s1
    ? `<img src="grafo_scenario1.png" alt="Grafo percorso ottimo Scenario 1">`
    : `<p class="avviso-errore">Grafo non disponibile: carico superiore alla portata del mezzo grande.</p>`;

document.getElementById("grafo-s2").innerHTML = s2
    ? `<img src="grafo_scenario2.png" alt="Grafo percorsi ottimi Scenario 2">`
    : `<p class="avviso-errore">Grafo non disponibile: impossibile suddividere il carico sui 2 mezzi piccoli.</p>`;


// 2. RIFERIMENTI AGLI SLIDER E AL PULSANTE RESET

const sliderAutista = document.getElementById("slider-autista");                       // Slider costo autista/h
const costoAutista = document.getElementById("costoAutista");
const sliderCostoFissoGrande = document.getElementById("slider-costo-fisso-grande");   // Slider costo fisso mezzo grande
const costoFissoGrande = document.getElementById("costoFissoGrande");
const sliderCostoFissoPiccolo = document.getElementById("slider-costo-fisso-piccolo"); // Slider costo fisso mezzo piccolo
const costoFissoPiccolo = document.getElementById("costoFissoPiccolo");
const sliderCostoKmGrande = document.getElementById("slider-costo-km-grande");         // Slider costo/km mezzo grande
const costoKmGrande = document.getElementById("costoKmGrande");
const sliderCostoKmPiccolo = document.getElementById("slider-costo-km-piccolo");       // Slider costo/km mezzo piccolo
const costoKmPiccolo = document.getElementById("costoKmPiccolo");
const sliderTraffico = document.getElementById("slider-traffico");                     // Slider percentuale traffico
const traffico = document.getElementById("traffico");
const btnReset = document.getElementById("btn-reset");                                 // Pulsante ripristino valori base

// 3. FINESTRA MODALE AZIENDA, ORDINI E FLOTTA

const btnAzienda = document.getElementById("btn-azienda");
const modaleAzienda = document.getElementById("modale-azienda");
const btnChiudi = document.getElementById("btn-chiudi");

// Genera dinamicamente le righe della tabella ordini escludendo la Sede
const righeClienti = Object.entries(DATI_PROGETTO.destinazioni)
    .filter(([sigla]) => sigla !== "Sede")
    .map(([, d]) => `
        <tr>
            <td><strong>${d.nome}</strong> <span class="tipo-cliente">(${d.tipo})</span></td>
            <td>${d.TotKg} kg</td>
        </tr>
    `)
    .join("");

document.getElementById("tabella-clienti").innerHTML = righeClienti + `
    <tr class="riga-totale">
        <td>Totale carico giornaliero</td>
        <td>${totKgOrdini} kg</td>
    </tr>
`;

// Popola l'elenco dei parametri fissi aziendali e della flotta nella modale
const p = DATI_PROGETTO.parametri;
const az = DATI_PROGETTO.azienda;
document.getElementById("info-flotta").innerHTML = `
    <li><span>Prodotti trattati:</span> <strong>${az.articoli.join("<br>")}</strong></li>
    <li><span>Partenza dalla sede:</span> <strong>ore ${az.oraPartenza}</strong></li>
    <li><span>Tempo di scarico per cliente:</span> <strong>${p.MinutiSosta} min</strong></li>
    <li><span><strong>Scenario 1</strong><br>1 Mezzo grande:</span> <strong>1 × ${p.FurgoneGrandeKg} kg <br> ${p.CostoFissoGrande.toFixed(2)} € fissi <br> ${p.CostoKmGrande.toFixed(2)} €/km</strong></li>
    <li><span><strong>Scenario 2</strong><br>2 Mezzi piccoli:</span> <strong>2 × ${p.FurgonePiccoloKg} kg <br> ${p.CostoFissoPiccolo.toFixed(2)} € fissi cad. <br> ${p.CostoKmPiccolo.toFixed(2)} €/km</strong></li>
    <li><span>Costo orario autista (base):</span> <strong>${p.CostoAutistaOra.toFixed(2)} €/h</strong></li>
`;

// Apertura e chiusura modale (incluso click sullo sfondo scuro esterno)
btnAzienda.addEventListener("click", () => modaleAzienda.showModal());
btnChiudi.addEventListener("click", () => modaleAzienda.close());
modaleAzienda.addEventListener("click", (e) => {
    if (e.target === modaleAzienda) modaleAzienda.close();
});

// 4. MOTORE DI CALCOLO TEMPI E COSTI

// Calcola minuti totali (con rientro) e tempo fino all'ultima consegna (per valutare mantenimento catena del freddo),
// applicando il moltiplicatore del traffico solo ai minuti di guida e non alle soste di scarico
function calcolaTempi(tratta, traffico) {
    const soste = tratta["Minuti totali compreso soste"] - tratta["Minuti guidati"];
    const minTotali = (tratta["Minuti guidati"] * traffico) + soste;
    const ultimaConsegna = Math.round(((tratta["Minuti guidati"] - tratta["Minuti rientro in sede"]) * traffico) + soste);
    return { minTotali, ultimaConsegna };
}

// 5. GRAFICI SVG (COLONNE IN PILA E LINEE DI ANDAMENTO COSTI SECONDO UN PARAMETRO)

const boxCosti = document.getElementById("box-costi");
const boxLinee = document.getElementById("box-linee");
const selectParametro = document.getElementById("parametro-grafico");

// Grafico 1: Colonne in pila con scomposizione costi (Fisso + Km + Autisti)
function disegnaBarreCosti(vociS1, vociS2) {
    // Dimensioni logiche del canvas SVG e margini interni (padding left, right, top, bottom)
    const W = 440, H = 270;
    const pl = 54, pr = 16, pt = 28, pb = 62;
    const chartW = W - pl - pr;
    const chartH = H - pt - pb;
    const chartBottom = pt + chartH;

    // Calcola il tetto massimo dell'asse Y arrotondato per eccesso al multiplo di 50 € più vicino
    const tot1 = vociS1 ? vociS1.fisso + vociS1.km + vociS1.autista : 0;
    const tot2 = vociS2 ? vociS2.fisso + vociS2.km + vociS2.autista : 0;
    const yMax = Math.ceil((Math.max(tot1, tot2, 100) * 1.12) / 50) * 50;

    // Genera griglia orizzontale e tacche numeriche sull'asse Y
    let griglia = "";
    for (let i = 0; i <= 4; i++) {
        const val = (yMax / 4) * i;
        const y = chartBottom - (val / yMax) * chartH;
        griglia += `
            <line x1="${pl}" y1="${y.toFixed(1)}" x2="${W - pr}" y2="${y.toFixed(1)}"
                  stroke="${i === 0 ? "#94a3b8" : "#e2e8f0"}" stroke-width="1"
                  ${i > 0 ? 'stroke-dasharray="4 3"' : ""}/>
            <text x="${pl - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end"
                  font-size="11" fill="#64748b">${Math.round(val)} €</text>
        `;
    }

    // Costruzione delle due colonne impilate dal basso verso l'alto
    const colonne = [
        { etichetta: "Scenario 1 (1 Mezzo)", voci: vociS1, tot: tot1, cx: pl + chartW * 0.28 },
        { etichetta: "Scenario 2 (2 Mezzi)", voci: vociS2, tot: tot2, cx: pl + chartW * 0.72 }
    ];
    const barW = 78;
    let barre = "";

    colonne.forEach((col) => {
        if (!col.voci) {
            barre += `<text x="${col.cx}" y="${chartBottom - 12}" text-anchor="middle" font-size="12" font-weight="600" fill="#b91c1c">N/D</text>`;
        } else {
            let yCorrente = chartBottom;
            const segmenti = [
                { nome: "Costo fisso", val: col.voci.fisso,   colore: "#1f3a33" },
                { nome: "Costo km",    val: col.voci.km,      colore: "#c85a32" },
                { nome: "Autisti",     val: col.voci.autista, colore: "#d99b52" }
            ];

            segmenti.forEach((seg) => {
                const h = (seg.val / yMax) * chartH;
                yCorrente -= h;
                barre += `
                    <rect x="${(col.cx - barW / 2).toFixed(1)}" y="${yCorrente.toFixed(1)}"
                          width="${barW}" height="${h.toFixed(1)}" fill="${seg.colore}">
                        <title>${col.etichetta} — ${seg.nome}: ${seg.val.toFixed(2)} €</title>
                    </rect>
                `;
                // Stampa il valore dentro il segmento solo se c'è abbastanza altezza visiva
                if (h >= 18) {
                    barre += `<text x="${col.cx}" y="${(yCorrente + h / 2 + 4).toFixed(1)}"
                                    text-anchor="middle" font-size="10" font-weight="600" fill="#ffffff">${seg.val.toFixed(0)} €</text>`;
                }
            });

            // Etichetta del costo totale in cima alla barra
            barre += `<text x="${col.cx}" y="${(yCorrente - 7).toFixed(1)}"
                            text-anchor="middle" font-size="12" font-weight="700" fill="#1f3a33">${col.tot.toFixed(2)} €</text>`;
        }

        barre += `<text x="${col.cx}" y="${chartBottom + 18}" text-anchor="middle"
                        font-size="11.5" font-weight="600" fill="#1f3a33">${col.etichetta}</text>`;
    });

    // Legenda in basso
    const legenda = `
        <rect x="112" y="246" width="12" height="12" rx="2" fill="#1f3a33"/>
        <text x="129" y="256" font-size="11" fill="#334155">Fisso</text>
        <rect x="184" y="246" width="12" height="12" rx="2" fill="#c85a32"/>
        <text x="201" y="256" font-size="11" fill="#334155">Km</text>
        <rect x="246" y="246" width="12" height="12" rx="2" fill="#d99b52"/>
        <text x="263" y="256" font-size="11" fill="#334155">Autisti</text>
    `;

    boxCosti.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Composizione costi">${griglia}${barre}${legenda}</svg>`;
}

// Calcola i costi totali dei due scenari per un qualsiasi set di parametri (usato dal grafico a linee)
function calcolaTotali(par) {
    const molt = 1 + (par.traffico / 100);
    let totS1 = null, totS2 = null;

    if (s1) {
        const tS1 = calcolaTempi(s1.Tratta, molt);
        totS1 = par.fissoGrande + (par.kmGrande * s1.Tratta["Km totali"]) + ((tS1.minTotali / 60) * par.autista);
    }
    if (s2) {
        const t1 = calcolaTempi(s2.Tratta1.Tratta, molt);
        const t2 = calcolaTempi(s2.Tratta2.Tratta, molt);
        totS2 = (par.fissoPiccolo * 2) + (par.kmPiccolo * kmTotS2) + (((t1.minTotali + t2.minTotali) / 60) * par.autista);
    }
    return { totS1, totS2 };
}

// Grafico 2: Andamento costi al variare del parametro scelto nella tendina
function disegnaGraficoLinee() {
    const scelta = selectParametro.value;
    const base = {
        autista: Number(sliderAutista.value),
        fissoGrande: Number(sliderCostoFissoGrande.value),
        fissoPiccolo: Number(sliderCostoFissoPiccolo.value),
        kmGrande: Number(sliderCostoKmGrande.value),
        kmPiccolo: Number(sliderCostoKmPiccolo.value),
        traffico: Number(sliderTraffico.value)
    };

    // Punti campione sull'asse X e formattazione etichette per ciascun parametro
    const configurazioni = {
        autista:      { valori: [10, 15, 20, 25, 30, 35, 40],             format: (v) => `${v} €` },
        fissoGrande:  { valori: [50, 70, 90, 110, 130, 150],              format: (v) => `${v} €` },
        fissoPiccolo: { valori: [30, 45, 60, 75, 90, 105, 120],           format: (v) => `${v} €` },
        kmGrande:     { valori: [0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0], format: (v) => `${v.toFixed(2)}` },
        kmPiccolo:    { valori: [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8], format: (v) => `${v.toFixed(2)}` },
        traffico:     { valori: [0, 10, 20, 30, 40, 50],                  format: (v) => `+${v}%` }
    };

    const cfg = configurazioni[scelta];
    const serieS1 = [], serieS2 = [];

    // Simula i costi variando solo il parametro scelto e mantenendo fissi gli altri slider
    cfg.valori.forEach((v) => {
        const { totS1, totS2 } = calcolaTotali({ ...base, [scelta]: v });
        serieS1.push(totS1);
        serieS2.push(totS2);
    });

    const tutti = [...serieS1, ...serieS2].filter((v) => v !== null);
    if (tutti.length === 0) {
        boxLinee.innerHTML = `<p class="avviso-errore">Nessuno scenario fattibile.</p>`;
        return;
    }

    const W = 440, H = 270;
    const pl = 54, pr = 20, pt = 22, pb = 62;
    const chartW = W - pl - pr;
    const chartH = H - pt - pb;
    const chartBottom = pt + chartH;

    // Scala dinamica dell'asse Y arrotondata a multipli di 20 €
    let yMin = Math.max(0, Math.floor((Math.min(...tutti) - 15) / 20) * 20);
    let yMax = Math.ceil((Math.max(...tutti) + 15) / 20) * 20;
    if (yMax <= yMin) yMax = yMin + 40;

    // Funzioni di mappatura da valore numerico a coordinate pixel nell'SVG
    const xPos = (i) => pl + (i / (cfg.valori.length - 1)) * chartW;
    const yPos = (val) => chartBottom - ((val - yMin) / (yMax - yMin)) * chartH;

    // Griglia orizzontale asse Y
    let griglia = "";
    for (let i = 0; i <= 4; i++) {
        const val = yMin + ((yMax - yMin) / 4) * i;
        const y = yPos(val);
        griglia += `
            <line x1="${pl}" y1="${y.toFixed(1)}" x2="${W - pr}" y2="${y.toFixed(1)}"
                  stroke="${i === 0 ? "#94a3b8" : "#e2e8f0"}" stroke-width="1"
                  ${i > 0 ? 'stroke-dasharray="4 3"' : ""}/>
            <text x="${pl - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end"
                  font-size="11" fill="#64748b">${Math.round(val)} €</text>
        `;
    }

    // Etichette asse X
    cfg.valori.forEach((v, i) => {
        griglia += `<text x="${xPos(i).toFixed(1)}" y="${chartBottom + 18}" text-anchor="middle"
                          font-size="10.5" fill="#64748b">${cfg.format(v)}</text>`;
    });

    // Linea verticale tratteggiata che evidenzia il valore attualmente impostato sullo slider
    let lineaAttuale = "";
    const minX = cfg.valori[0];
    const maxX = cfg.valori[cfg.valori.length - 1];
    const valAttuale = base[scelta];
    if (valAttuale >= minX && valAttuale <= maxX) {
        const xAtt = pl + ((valAttuale - minX) / (maxX - minX)) * chartW;
        lineaAttuale = `
            <line x1="${xAtt.toFixed(1)}" y1="${pt}" x2="${xAtt.toFixed(1)}" y2="${chartBottom}"
                  stroke="#c85a32" stroke-width="1.5" stroke-dasharray="4 3"/>
            <text x="${xAtt.toFixed(1)}" y="${pt - 6}" text-anchor="middle"
                  font-size="10" font-weight="700" fill="#c85a32">Attuale</text>
        `;
    }

    // Disegna spezzata e pallini per una singola serie
    function creaSerie(dati, colore, nome) {
        if (dati.every((v) => v === null)) return "";
        const punti = dati.map((v, i) => `${xPos(i).toFixed(1)},${yPos(v).toFixed(1)}`).join(" ");
        const pallini = dati.map((v, i) => `
            <circle cx="${xPos(i).toFixed(1)}" cy="${yPos(v).toFixed(1)}" r="4"
                    fill="${colore}" stroke="#ffffff" stroke-width="1.5">
                <title>${nome} (${cfg.format(cfg.valori[i])}): ${v.toFixed(2)} €</title>
            </circle>
        `).join("");
        return `<polyline fill="none" stroke="${colore}" stroke-width="2.5" points="${punti}"/>${pallini}`;
    }

    const linee = creaSerie(serieS1, "#2563eb", "Scenario 1 (Grande)")
                + creaSerie(serieS2, "#16a34a", "Scenario 2 (2 Piccoli)");

    // Legenda in basso
    const legenda = `
        <line x1="76" y1="252" x2="94" y2="252" stroke="#2563eb" stroke-width="3"/>
        <text x="100" y="256" font-size="11" fill="#334155">Scenario 1 (Grande)</text>
        <line x1="234" y1="252" x2="252" y2="252" stroke="#16a34a" stroke-width="3"/>
        <text x="258" y="256" font-size="11" fill="#334155">Scenario 2 (2 Piccoli)</text>
    `;

    boxLinee.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Andamento costi">${griglia}${lineaAttuale}${linee}${legenda}</svg>`;
}

// 6. AGGIORNAMENTO DINAMICO DELLA DASHBOARD

// Ricalcola costi, tempi, grafici e banner di confronto ogni volta che si muove uno slider
function aggiornaDashboard() {
    const costoAutistaOra = Number(sliderAutista.value);           // Legge il valore dello slider costo autista/h
    const traffico = 1 + (Number(sliderTraffico.value) / 100);     // Converte la % di traffico in moltiplicatore 
    let tempiS1, costoTotS1, maxMinS2, costoTotS2;                 // Variabili condivise con il confronto rapido in fondo
    let vociS1 = null, vociS2 = null;

    // --- SCENARIO 1 (1 Mezzo grande) ---
    if (!s1) {
        document.getElementById("s1-costo").textContent = "Non fattibile";
        document.getElementById("s1-dettagli").innerHTML = `
            <li class="avviso-errore">Carico totale (${totKgOrdini} kg) superiore alla portata massima del mezzo (${DATI_PROGETTO.parametri.FurgoneGrandeKg} kg).</li>
        `;
    } else {
        tempiS1 = calcolaTempi(s1.Tratta, traffico);
        const costoAutistaS1 = (tempiS1.minTotali / 60) * costoAutistaOra;
        const costoFissoGrande = Number(sliderCostoFissoGrande.value);
        const costoKmGrande = Number(sliderCostoKmGrande.value);
        const costoTotKmS1 = costoKmGrande * s1.Tratta["Km totali"];
        costoTotS1 = costoFissoGrande + costoTotKmS1 + costoAutistaS1;
        vociS1 = { fisso: costoFissoGrande, km: costoTotKmS1, autista: costoAutistaS1 };

        document.getElementById("s1-costo").textContent = `${costoTotS1.toFixed(2)} €`;
        document.getElementById("s1-dettagli").innerHTML = `
            <li><span>Costo fisso mezzo:</span> <strong>${costoFissoGrande.toFixed(2)} €</strong></li>
            <li><span>Costo totale km percorsi:</span> <strong>${costoTotKmS1.toFixed(2)} €</strong></li>
            <li><span>Costo autista:</span> <strong>${costoAutistaS1.toFixed(2)} €</strong></li>
            <li><span>Chilometri totali:</span> <strong>${s1.Tratta["Km totali"]} km</strong></li>
            <li><span>Carico totale:</span> <strong>${s1.Tratta["Tot kg consegna"]} kg</strong></li>
            <li><span>Ultima consegna (catena freddo):</span> <strong>${tempiS1.ultimaConsegna} min</strong></li>
        `;
    }

    // --- SCENARIO 2 (2 Mezzi piccoli) ---
    if (!s2) {
        document.getElementById("s2-costo").textContent = "Non fattibile";
        document.getElementById("s2-dettagli").innerHTML = `
            <li class="avviso-errore">Impossibile suddividere ${totKgOrdini} kg su 2 mezzi da ${DATI_PROGETTO.parametri.FurgonePiccoloKg} kg ciascuno.</li>
        `;
    } else {
        const tempiF1 = calcolaTempi(s2.Tratta1.Tratta, traffico);
        const tempiF2 = calcolaTempi(s2.Tratta2.Tratta, traffico);
        const minTotS2 = tempiF1.minTotali + tempiF2.minTotali;
        maxMinS2 = Math.max(tempiF1.ultimaConsegna, tempiF2.ultimaConsegna); // Tempo peggiore tra i due furgoni
        const costoAutistaS2 = (minTotS2 / 60) * costoAutistaOra;
        const costoFissoPiccolo = Number(sliderCostoFissoPiccolo.value);
        const costoKmPiccolo = Number(sliderCostoKmPiccolo.value);
        const costoTotKmS2 = costoKmPiccolo * kmTotS2;
        costoTotS2 = (costoFissoPiccolo * 2) + costoTotKmS2 + costoAutistaS2;
        vociS2 = { fisso: costoFissoPiccolo * 2, km: costoTotKmS2, autista: costoAutistaS2 };

        document.getElementById("s2-costo").textContent = `${costoTotS2.toFixed(2)} €`;
        document.getElementById("s2-dettagli").innerHTML = `
            <li><span>Costo fisso di due mezzi:</span> <strong>${(costoFissoPiccolo * 2).toFixed(2)} €</strong></li>
            <li><span>Costo totale km percorsi:</span> <strong>${costoTotKmS2.toFixed(2)} €</strong></li>
            <li><span>Costo autisti:</span> <strong>${costoAutistaS2.toFixed(2)} €</strong></li>
            <li><span>Chilometri totali:</span> <strong>${kmTotS2} km</strong></li>
            <li><span>Carico totale:</span> <strong>${kgTotS2} kg</strong></li>
            <li><span>Ultima consegna (catena freddo):</span> <strong>${maxMinS2} min</strong></li>
        `;
    }

    // Ridisegna entrambi i grafici SVG con i valori aggiornati
    disegnaBarreCosti(vociS1, vociS2);
    disegnaGraficoLinee();

    // --- Banner in alto per il confronto rapido ---
    if (!s1 && !s2) {
        document.getElementById("confronto").innerHTML = `
            <strong>Attenzione:</strong> Nessuno dei due scenari è fattibile con un carico totale di <strong>${totKgOrdini} kg</strong>. Riduci i carichi o aumenta la portata dei mezzi.
        `;
    } else if (!s1) {
        document.getElementById("confronto").innerHTML = `
            <strong>Confronto rapido:</strong> Solo lo <strong>Scenario 2 (2 furgoni piccoli)</strong> è fattibile — il carico totale di <strong>${totKgOrdini} kg</strong> supera la portata del mezzo grande.
        `;
    } else if (!s2) {
        document.getElementById("confronto").innerHTML = `
            <strong>Confronto rapido:</strong> Solo lo <strong>Scenario 1 (mezzo grande)</strong> è fattibile — impossibile distribuire gli ordini sui 2 furgoni piccoli senza superare la portata massima.
        `;
    } else {
        const diffCosto = costoTotS2 - costoTotS1;
        const minutiRisparmiati = tempiS1.ultimaConsegna - maxMinS2;

        let fraseCosto;
        if (diffCosto < 0) {
            fraseCosto = `fa risparmiare <strong>${Math.abs(diffCosto).toFixed(2)} €</strong> rispetto al mezzo grande`;
        } else if (diffCosto > 0) {
            fraseCosto = `costa <strong>${diffCosto.toFixed(2)} €</strong> in più rispetto al mezzo grande`;
        } else {
            fraseCosto = `ha lo <strong>stesso costo</strong> del mezzo grande`;
        }

        document.getElementById("confronto").innerHTML = `
            <strong>Confronto rapido:</strong> Lo Scenario 2 (2 furgoni piccoli) ${fraseCosto},
            e riduce di <strong>${minutiRisparmiati} minuti</strong> il tempo di permanenza dei salumi a temperatura controllata prima dell'ultima consegna.
        `;
    }
}

// 7. EVENT LISTENER E AVVIO INIZIALE

// Aggiorna l'etichetta numerica e ricalcola la dashboard in tempo reale al movimento degli slider
sliderAutista.addEventListener("input", function() {
    costoAutista.textContent = Number(this.value).toFixed(2);
    aggiornaDashboard();
});

sliderCostoFissoGrande.addEventListener("input", function() {
    costoFissoGrande.textContent = Number(this.value).toFixed(2);
    aggiornaDashboard();
});

sliderCostoFissoPiccolo.addEventListener("input", function() {
    costoFissoPiccolo.textContent = Number(this.value).toFixed(2);
    aggiornaDashboard();
});

sliderCostoKmGrande.addEventListener("input", function() {
    costoKmGrande.textContent = Number(this.value).toFixed(2);
    aggiornaDashboard();
});

sliderCostoKmPiccolo.addEventListener("input", function() {
    costoKmPiccolo.textContent = Number(this.value).toFixed(2);
    aggiornaDashboard();
});

sliderTraffico.addEventListener("input", function() {
    traffico.textContent = this.value;
    aggiornaDashboard();
});

// Riporta tutti gli slider ai valori iniziali 
btnReset.addEventListener("click", function() {
    sliderAutista.value = sliderAutista.defaultValue;
    costoAutista.textContent = Number(sliderAutista.value).toFixed(2);

    sliderCostoFissoGrande.value = sliderCostoFissoGrande.defaultValue;
    costoFissoGrande.textContent = Number(sliderCostoFissoGrande.value).toFixed(2);

    sliderCostoFissoPiccolo.value = sliderCostoFissoPiccolo.defaultValue;
    costoFissoPiccolo.textContent = Number(sliderCostoFissoPiccolo.value).toFixed(2);

    sliderCostoKmGrande.value = sliderCostoKmGrande.defaultValue;
    costoKmGrande.textContent = Number(sliderCostoKmGrande.value).toFixed(2);

    sliderCostoKmPiccolo.value = sliderCostoKmPiccolo.defaultValue;
    costoKmPiccolo.textContent = Number(sliderCostoKmPiccolo.value).toFixed(2);

    sliderTraffico.value = sliderTraffico.defaultValue;
    traffico.textContent = sliderTraffico.value;

    aggiornaDashboard();
});

// Ridisegna il grafico a linee quando cambia il parametro selezionato nella tendina
selectParametro.addEventListener("change", disegnaGraficoLinee);

// Avvia il primo calcolo appena si carica la pagina
aggiornaDashboard();