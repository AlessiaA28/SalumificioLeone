# Sviluppo di un codice Python per la pianificazione e il confronto economico dei
# percorsi di consegna di un’impresa agroalimentare

# librerie necessarie per il progetto
import itertools                            # consente di estrarre tutte le combinazioni/permutazioni per generare possibili percorsi    
import json                                 # esporta i dati in formato JSON per la dashboard HTML
import networkx as nx                       # modella i percorsi (nodi e tratte) come grafi
import matplotlib.pyplot as plt             # genera la visualizzazione dei grafi sulla mappa di sfondo e salva i file png per la dashboard HTML 
from matplotlib.lines import Line2D         # crea linee personalizzate per legenda mappe

# Dati Azienda
Azienda = {
    "ragioneSociale": "Salumificio Leone s.r.l.",
    "sede": "Polo Logistico Le Mose, Piacenza (PC)",
    "articoli":[
        "Coppa Piacentina DOP",
        "Salame Piacentino DOP",
        "Pancetta Piacentina DOP",
    ],
    "catenaFreddo": "Trasporto con furgoni ATP (0-4 °C) per salumi interi o porzionati, confezionati sottovuoto",
    "oraPartenza": "07:00",
}

# Dati sede centrale e i 5 clienti entro la provincia di Piacenza
Destinazioni = {
    "Sede": {
        "nome": "Sede centrale Polo Logistico Le Mose (Piacenza)",
        "tipo": "Sede",
        "TotKg": 0,
        "lat": 45.0398,
        "lon": 9.7548,
    },
    "CSG": {
        "nome": "Castel San Giovanni",
        "tipo": "Salumeria",
        "TotKg": 280,
        "lat": 45.0593,
        "lon": 9.4357,
    },
    "RIV": {
        "nome": "Rivergaro",
        "tipo": "Trattoria/Ristorante",
        "TotKg": 140,
        "lat": 44.9096,
        "lon": 9.5993,
    },
    "FIO": {
        "nome": "Fiorenzuola d'Arda",
        "tipo": "Supermercato",
        "TotKg": 330,
        "lat": 44.9288,
        "lon": 9.9136,
    },
    "PDO": {
        "nome": "Ponte dell'Olio",
        "tipo": "Gastronomia Bottega Storica",
        "TotKg": 80,
        "lat": 44.8689,
        "lon": 9.6421,
    },
    "BOB": {
        "nome": "Bobbio",
        "tipo": "Osteria",
        "TotKg": 150,
        "lat": 44.7752,
        "lon": 9.3849,
    },
}

Deposito = "Sede"
Clienti = ["CSG", "RIV", "FIO", "PDO", "BOB"]

# Dizionario dei collegamenti possibili tra coppie di nodi con km e tempi da Google Maps evitando pedaggi e considerando traffico scorrevole
# Formato matrice (PuntoA,PuntoB):(KmDistanza,MinDistanza)
Percorsi = {
    ("Sede", "CSG"): (27, 33),
    ("Sede", "RIV"): (22, 22),
    ("Sede", "FIO"): (22, 25),
    ("Sede", "PDO"): (25, 30),
    ("Sede", "BOB"): (48, 45),
    ("CSG", "RIV"): (32, 34),
    ("CSG", "FIO"): (44, 49),
    ("CSG", "PDO"): (39, 43),
    ("CSG", "BOB"): (55, 55),
    ("RIV","FIO"):(34,39),
    ("RIV", "PDO"): (11, 14),
    ("RIV", "BOB"): (26, 25),
    ("FIO", "PDO"): (29, 33),
    ("FIO", "BOB"): (60, 61),
    ("BOB", "PDO"): (37, 39),
}

# Parametri mezzi, costi e tempi 
ParametriBase = {
    # Parametri fissi
    "FurgoneGrandeKg": 1000,     # capacità mezzo grande
    "FurgonePiccoloKg": 550,     # capacità mezzo piccolo
    "MinutiSosta": 20,           # minuti sosta previsti per scarico presso clienti
    # Parametri modificabili nella dashboard
    "CostoFissoGrande": 110,     # costo fisso mezzo grande
    "CostoKmGrande": 0.60,       # costo/km mezzo grande
    "CostoFissoPiccolo": 60,     # costo fisso mezzo piccolo
    "CostoKmPiccolo": 0.40,      # costo/km mezzo piccolo
    "CostoAutistaOra": 20.0,     # costo autista/h
}    

# Funzione per ricerca km e minuti di un percorso sfruttando la simmetria delle stesse
def trova_tratta (puntoA, puntoB):
    if puntoA == puntoB:                          # Gestisce eccezione in cui utente indica partenza e arrivo da stesso luogo
        return (0, 0)
    if (puntoA, puntoB) in Percorsi:             # Cerca la coppia di partenza e arrivo nel dizionario
        return Percorsi[(puntoA, puntoB)]
    return Percorsi[(puntoB, puntoA)]            # Se non trova la coppia nel dizionario inverte punto di partenza e arrivo sfruttando la simmetria


# Valuta percorso considerando distanze, tempi tecnici e mantenimento della catena del freddo
def valutazione_viaggio (listaClienti, minutiSosta = 20):
    viaggio = [Deposito] + list(listaClienti) + [Deposito]                                  # Crea lista completa partenza-clienti-ritorno
    minutiGuidati = 0
    kmtot = 0
    tratte = []
    for i in range(len(viaggio)-1):                                                         # Ciclo per calcolare km e minuti totali del viaggio
        partenza, arrivo = viaggio[i], viaggio[i+1]                                         # Scorre la lista dei clienti e crea coppie di partenza e arrivo
        km, minuti = trova_tratta(partenza, arrivo)                                         # Chiama funzione per calcolare km e minuti della tratta
        kmtot += km                                                                         # Somma km di percorrenza
        minutiGuidati += minuti                                                             # Somma minuti di percorrenza 
        tratte.append({"da": partenza, "a": arrivo, "km": km, "minuti": minuti})  
    minutiTot = minutiGuidati + (minutiSosta * len(listaClienti))                           # Aggiunge minuti di sosta per ogni cliente
    # Calcolo dei minuti necessari al rientro in sede del mezzo. 
    # Necessario per calcolare in quale verso il percorso è più efficiente per il mantenimento della catena del freddo
    rientroVuoto = trova_tratta(listaClienti[-1], Deposito)[1]                              # Calcola minuti di rientro in sede del mezzo
    minUltimaConsegna = minutiTot - rientroVuoto                                            # Calcola minuti totali fino all'ultima consegna, utile per calcolare il tempo di permanenza del mezzo a temperatura controllata
    totKgConsegna = sum([Destinazioni[cliente]["TotKg"] for cliente in listaClienti])       # Calcola il totale dei kg consegnati
   
    return{
        "Sequenza": viaggio,
        "Clienti": list(listaClienti),
        "Tratte": tratte,
        "Km totali": kmtot,
        "Minuti guidati": minutiGuidati,
        "Minuti totali compreso soste": minutiTot,
        "Minuti rientro in sede": rientroVuoto,
        "Minuti totali fino all'ultima consegna": minUltimaConsegna,
        "Tot kg consegna": totKgConsegna
    }


# Calcolo dei costi di viaggio considerando km, costi fissi e costo autista
def calcolo_costi (kmTot, minTot, nMezzi, costoFisso, costoKm, costoAutistaOra):
    costiFissi = nMezzi * costoFisso                          # Costo fisso per il numero di mezzi utilizzati
    costiKm = kmTot * costoKm                                 # Costo per km percorsi
    costiAutista = (minTot / 60) * costoAutistaOra            # Costo per ore di lavoro dell'autista
    costoTotale = costiFissi + costiKm + costiAutista         # Costo totale del viaggio
    return{
        "Costo fisso mezzi": round(costiFissi, 2),
        "Costo km": round(costiKm, 2),
        "Costo autista": round(costiAutista, 2),
        "Costo totale viaggio": round(costoTotale, 2)
    }


# Calcola tutte le permutazioni possibili per una lista di clienti e restituisce il percorso migliore per il tipo di mezzo indicato
def calcola_percorso_mezzo(listaClienti, tipoMezzo="Grande", parametri=ParametriBase):
    totKg = sum([Destinazioni[cliente]["TotKg"] for cliente in listaClienti])                               # Calcola il totale dei kg da consegnare
    if totKg > parametri[f"Furgone{tipoMezzo}Kg"]:                                                          # Verifica la portata massima del mezzo
        return None
    migliorePercorso = None
    for perm in itertools.permutations(listaClienti):                                                       # Genera tutte le permutazioni possibili dei clienti
        tratta = valutazione_viaggio(perm, parametri["MinutiSosta"])                                        # Valuta km, tempi e catena del freddo
        costi = calcolo_costi(                                                                              # Calcola i costi per il singolo mezzo
            tratta["Km totali"],
            tratta["Minuti totali compreso soste"],
            1,
            parametri[f"CostoFisso{tipoMezzo}"],
            parametri[f"CostoKm{tipoMezzo}"],
            parametri["CostoAutistaOra"]
        )
        valutazione = (costi["Costo totale viaggio"], tratta["Minuti totali fino all'ultima consegna"])
        if migliorePercorso is None or valutazione < migliorePercorso["Valutazione"]:
            migliorePercorso = {
                "Valutazione": valutazione,
                "Tratta": tratta,
                "Costi": costi
            }
    return migliorePercorso


# Funzione per la definizione dei due gruppi di clienti da assegnare ai due mezzi e calcolo del percorso migliore per ciascun mezzo
def dividi_clienti_due_mezzi (parametri = ParametriBase):
    migliorePercorso = None
    cliente1 = Clienti[0]                                                                                               # Garantisce che il primo cliente sia sempre nel primo gruppo per evitare duplicazioni dei gruppi
    for k in range(1, len(Clienti)):                                                                                    # Definisce il numero di clienti in un gruppo evitando mezzi vuoti
        for gruppo1 in itertools.combinations (Clienti, k):                                                             # Genera tutte le combinazioni possibili di clienti per il primo gruppo senza tenere conto dell'ordine
            if cliente1 not in gruppo1:                                                                                 # Verifica che il primo cliente sia nel gruppo1 per saltare combinazioni duplicate           
                continue
            gruppo2 = [cliente for cliente in Clienti if cliente not in gruppo1]                                        # Seleziona i clienti non presenti nel gruppo1 e li inserisce nel gruppo2
            totKgGruppo1 = sum([Destinazioni[cliente]["TotKg"] for cliente in gruppo1])                                 # Somma i kg totali dei due gruppi per verificare che non superino la capacità dei mezzi
            totKgGruppo2 = sum([Destinazioni[cliente]["TotKg"] for cliente in gruppo2])
            if totKgGruppo1 > parametri["FurgonePiccoloKg"] or totKgGruppo2 > parametri["FurgonePiccoloKg"]: 
                continue                                                                                                # Salta combinazioni che superano la capacità dei mezzi
            tratta1 = calcola_percorso_mezzo(gruppo1, "Piccolo", parametri)
            tratta2 = calcola_percorso_mezzo(gruppo2, "Piccolo", parametri)
            kmTot = tratta1["Tratta"]["Km totali"] + tratta2["Tratta"]["Km totali"]                                     # Otteniamo la somma dei km totali e dei minuti totali dei due percorsi
            minTot = (
                    tratta1["Tratta"]["Minuti totali compreso soste"] +
                    tratta2["Tratta"]["Minuti totali compreso soste"]
            )                   
            costi = calcolo_costi(                                                                                      # Calcola il costo totale considerando entrambi i percorsi dei due mezzi
                kmTot,
                minTot,
                2,
                parametri["CostoFissoPiccolo"],
                parametri["CostoKmPiccolo"],
                parametri["CostoAutistaOra"])                                               
            ultimaConsegna = max(
                            tratta1["Tratta"]["Minuti totali fino all'ultima consegna"], 
                            tratta2["Tratta"]["Minuti totali fino all'ultima consegna"]
            )                                                                                                           # Calcola il tempo massimo di consegna non considerando i minuti di ritorno in sede a mezzo vuoto
            valutazione = (costi["Costo totale viaggio"], ultimaConsegna)                                               # Valuta prima il costo totale del viaggio e poi il tempo di permanenza del mezzo a temperatura controllata   
            if migliorePercorso is None or valutazione < migliorePercorso["Valutazione"]:                               # Confronta il costo totale del viaggio con il miglior percorso trovato finora
                migliorePercorso = {
                    "Valutazione": valutazione,
                    "Tratta1": tratta1,
                    "Tratta2": tratta2,
                    "Costi": costi
                }
    return migliorePercorso


# Una volta ottenuti due gruppi di clienti validi, questa funzione calcola il giro migliore per ciascun gruppo considerando tutte le permutazioni possibili dei clienti
def calcola_percorsi_due_mezzi(gruppo,parametri = ParametriBase):
    migliorePercorso = None
    for perm in itertools.permutations(gruppo):                                                           # Genera tutte le permutazioni possibili dei clienti del gruppo passato come argomento
        Tratta = valutazione_viaggio(perm, parametri["MinutiSosta"])                                      # Valuta il percorso generato
        costi = calcolo_costi(                                                                            # Calcola i costi del percorso per il singolo mezzo considerando i km totali, i minuti totali e il numero di mezzi utilizzati
            Tratta["Km totali"],
            Tratta["Minuti totali compreso soste"],
            1,
            parametri["CostoFissoPiccolo"],
            parametri["CostoKmPiccolo"],
            parametri["CostoAutistaOra"])                       
        valutazione = (costi["Costo totale viaggio"], Tratta["Minuti totali fino all'ultima consegna"])   # Crea una tupla con il costo totale del viaggio e la valutazione del percorso
        if migliorePercorso is None or valutazione < migliorePercorso["Valutazione"]:                     # Confronta il percorso di un singolo mezzo con il miglior percorso trovato finora
            migliorePercorso = {
                "Valutazione": valutazione,
                "Tratta": Tratta,
                "Costi": costi
            }
    return migliorePercorso

# Costruisce il grafo completo non orientato del problema (Sede + 5 clienti)
def crea_grafo_base():
    G = nx.Graph()                                                  # Crea grafo vuoto non orientato
    for sigla, dati in Destinazioni.items():                        
        G.add_node(sigla, nome=dati["nome"], kg=dati["TotKg"])      # Genera i nodi indicando nome e quantità da consegnare
    for (da, a), (km, minuti) in Percorsi.items():
        G.add_edge(da, a, km=km, minuti=minuti)                     # Genera le tratte non orientate che collegano i nodi con distanza e tempo
    return G


# Disegna e salva in PNG il grafo di una soluzione ottima (1 o 2 mezzi)
def disegna_grafo_soluzione(G, percorsi_colorati, titolo, nome_file):
    # Posizione geografica reale usando longitudine (X) e latitudine (Y)
    pos = {sigla: (dati["lon"], dati["lat"]) for sigla, dati in Destinazioni.items()}

    # Spostamenti per non far accavallare i toponimi
    offset_etichette = {
        "Sede": (0.00,   0.026),
        "CSG":  (0.00,   0.026),
        "FIO":  (0.00,  -0.026),
        "RIV":  (-0.080, 0.022),
        "PDO":  (0.080, -0.025),
        "BOB":  (0.00,  -0.026),
    }
    fig, ax = plt.subplots(figsize=(9, 6), facecolor="#ffffff")             # Genera area di disegno 9x6 pollici, sfondo bianco
    ax.set_facecolor("#f8fafc")                                             # Sfondo grigio chiaro dell'area del grafo (visibile sotto la trasparenza o se manca la mappa)
    # Cartina di sfondo 
    lon_ovest_img, lon_est_img = 9.2560, 10.1600                              # Longitudine compresa nell'immagine
    lat_sud_img, lat_nord_img  = 44.7053, 45.1215                             # Latitudine compresa nell'immagine
    mappa = plt.imread("mappa.jpg")                                           # Carica immagine mappa di sfondo
    ax.imshow(                                                                
        mappa,
        extent=[lon_ovest_img, lon_est_img, lat_sud_img, lat_nord_img],       # Ancora immagine a coordinate reali
        aspect=1.41,                                                          # Corregge proporzioni
        alpha=0.85,                                                           # Rende semitrasparente mappa di sfondo
        zorder=0                                                              # Mappa su livello 0 (dietro al grafo)
    )
    # Grafo completo visibile in grigio tratteggiato
    nx.draw_networkx_edges(G, pos, edge_color="#94a3b8", style="dashed", width=1.0, alpha=0.5, ax=ax)
    # Percorsi ottimi con frecce orientate ed etichette km/min
    voci_legenda = []                                                               # Lista per la legenda dei percorsi
    for tratte, colore, etichetta in percorsi_colorati:                             
        DG = nx.DiGraph()                                                           # Crea il grafo orientato di un singolo percorso
        DG.add_nodes_from(G.nodes())                                                # Copia tutti i nodi del grafo anche se non toccati dal percorso in esame
        archi = [(t["da"], t["a"]) for t in tratte]                                 # Trova tutte le partenze e arrivi delle tratte
        DG.add_edges_from(archi)                                                    # Aggiungi gli archi orientati al grafo

        nx.draw_networkx_edges(                                                     # Disegna le frecce colorate del percorso valutato migliore
            DG, pos, edgelist=archi, edge_color=colore, width=2.6,
            arrows=True, arrowstyle="-|>", arrowsize=16, node_size=900, ax=ax
        )
        # Posizionamento etichette km/min 
        for t in tratte:
            da, a = t["da"], t["a"]
            x1, y1 = pos[da]                                                        # Coordinate partenza di ogni arco
            x2, y2 = pos[a]                                                         # Coordinate arrivo di ogni arco

            if {da, a} == {"BOB", "Sede"}:                                          # Etichetta km e minuti (spostata per BOB e per la tratta RIV-PDO per evitare sovrapposizioni)
                xb, yb = pos["BOB"]
                xs, ys = pos["Sede"]
                xm, ym = xb + (xs - xb) * 0.28, yb + (ys - yb) * 0.28
            elif {da, a} == {"RIV", "PDO"}:                     
                xm, ym = (x1 + x2) / 2 + 0.048, (y1 + y2) / 2 + 0.010
            else:
                xm, ym = (x1 + x2) / 2, (y1 + y2) / 2
            ax.text(
                xm, ym, f'{t["km"]} km\n{t["minuti"]} min',
                fontsize=7.5, color=colore, fontweight="bold",
                ha="center", va="center", zorder=5,
                bbox=dict(boxstyle="round,pad=0.2", facecolor="#ffffff", edgecolor=colore, alpha=0.92)
            )
        voci_legenda.append(Line2D([0], [0], color=colore, lw=2.6, label=etichetta)) # Aggiunge alla legenda riferimento al percorso con linea colorata

    # Nodi: Sede in arancione, clienti in verde scuro, cerchi dei nodi con bordo bianco
    colori_nodi = ["#c85a32" if n == Deposito else "#1f3a33" for n in G.nodes()]
    nodi = nx.draw_networkx_nodes(
        G, pos, node_color=colori_nodi, node_size=820,
        edgecolors="#ffffff", linewidths=2, ax=ax
    )
    nodi.set_zorder(3)                                                               # Inserisce i cerchi dei nodi su livello 3 (sopra mappa e frecce)
    etichette_nodi = nx.draw_networkx_labels(
        G, pos, font_color="#ffffff", font_weight="bold", font_size=8.5, ax=ax
    )
    for txt in etichette_nodi.values():
        txt.set_zorder(4)                                                            # Inserisce le sigle su livello 4 sopra cerchio nodo
    # Etichette con nome località e kg ordinati
    for sigla, (x, y) in pos.items():
        dx, dy = offset_etichette.get(sigla, (0, 0.025))
        dati = Destinazioni[sigla]
        testo = "Sede (Le Mose)" if sigla == Deposito else f'{dati["nome"]}\n({dati["TotKg"]} kg)'      # Formatta testo etichetta con località e kg
        ax.text(                                                                                        # Etichetta con località e kg
            x + dx, y + dy, testo,
            fontsize=8, fontweight="bold", color="#1f3a33",
            ha="center", va="center", zorder=5,
            bbox=dict(boxstyle="round,pad=0.25", facecolor="#ffffff", edgecolor="#cbd5e1", alpha=0.92)
        )
    voci_legenda.append(Line2D([0], [0], color="#94a3b8", lw=1.2, ls="--", label="Altre tratte del grafo"))         # Inserisce in legenda riferimento a tratte non usate
    ax.set_title(titolo, fontsize=12, fontweight="bold", color="#1f3a33", pad=12)                           # Formatta titolo grafo
    ax.legend(handles=voci_legenda, loc="lower right", frameon=True, facecolor="#ffffff", fontsize=8.5)     # Legenda in basso a destra in mappa
    ax.set_xlim(9.30, 10.04)                                                                                  # Fissa longitudine mappa 
    ax.set_ylim(44.71, 45.12)                                                                                 # Fissa latitudine mappa
    # Credito OpenStreetMap nell'angolo in basso a sinistra
    ax.text(
        0.01, 0.01, "Sfondo: © OpenStreetMap contributors",
        transform=ax.transAxes,
        fontsize=7, color="#475569",
        ha="left", va="bottom", zorder=6,
        bbox=dict(boxstyle="square,pad=0.2", facecolor="#ffffff", edgecolor="none", alpha=0.75)
    )
    ax.axis("off")                              # Nasconde gradi di lat e lon
    plt.tight_layout()                          # Ottimizza margini
    plt.savefig(nome_file, dpi=300)             # Esporta png a 300DPI
    plt.close(fig)

# Funzione per esportare i risultati in formato JSON
def esporta_risultati_json(scenario1, scenario2, nome_file="risultati.js"):
    pacchetto={                                                   # Crea un dizionario con i dati dell'azienda, le destinazioni, i parametri e i risultati dei due scenari                                     
        "azienda":Azienda,
        "destinazioni":Destinazioni,
        "parametri":ParametriBase,
        "scenario1":scenario1,
        "scenario2":scenario2
    }
    with open(nome_file, "w", encoding="utf-8") as f:             # Apre il file in scrittura con codifica UTF-8 per esportare i risultati in formato JSON
        # Scrive i dati del progetto nel file in formato JSON con indentazione di 2 spazi e preservando i caratteri speciali non ASCII. 
        # "const DATI_PROGETTO=" e il ; finale servono per rendere i dati esportati direttamente utilizzabili in un contesto JavaScript.
        f.write("const DATI_PROGETTO=" + json.dumps(pacchetto, indent=2,ensure_ascii=False) + ";")      

risultato1 = calcola_percorso_mezzo(Clienti, "Grande")                         # Calcola il percorso migliore per un singolo mezzo   
risultato2 = dividi_clienti_due_mezzi()                          # Calcola il percorso migliore per due mezzi considerando la divisione dei clienti in due gruppi

esporta_risultati_json(risultato1, risultato2, "risultati.js")
print("Risultati esportati in formato JSON nel file 'risultati.js'.")

risultato1 = calcola_percorso_mezzo(Clienti, "Grande")
if risultato1 is None:
    print("Scenario 1 non fattibile: carico superiore alla portata del mezzo grande.\n")
else:
    print("Tratta mezzo unico:", risultato1["Tratta"]["Sequenza"])
    print("Costo totale 1 mezzo:", risultato1["Costi"]["Costo totale viaggio"], "€", end="\n\n")

risultato2 = dividi_clienti_due_mezzi()
if risultato2 is None:
    print("Scenario 2 non fattibile: impossibile suddividere il carico sui due mezzi piccoli.")
else:
    print("Tratta mezzo 1:", risultato2["Tratta1"]["Tratta"]["Sequenza"])
    print("Tratta mezzo 2:", risultato2["Tratta2"]["Tratta"]["Sequenza"])
    print("Costo totale 2 mezzi:", risultato2["Costi"]["Costo totale viaggio"], "€")

grafo_base = crea_grafo_base()

if risultato1 is not None:
    disegna_grafo_soluzione(
        grafo_base,
        [(risultato1["Tratta"]["Tratte"], "#2563eb", f'Mezzo grande ({risultato1["Tratta"]["Tot kg consegna"]} kg)')],
        "Scenario 1 — Percorso ottimo (1 mezzo grande)",
        "grafo_scenario1.png"
    )

if risultato2 is not None:
    disegna_grafo_soluzione(
        grafo_base,
        [
            (risultato2["Tratta1"]["Tratta"]["Tratte"], "#15803d", f'Furgone 1 ({risultato2["Tratta1"]["Tratta"]["Tot kg consegna"]} kg)'),
            (risultato2["Tratta2"]["Tratta"]["Tratte"], "#c85a32", f'Furgone 2 ({risultato2["Tratta2"]["Tratta"]["Tot kg consegna"]} kg)'),
        ],
        "Scenario 2 — Percorsi ottimi (2 mezzi piccoli)",
        "grafo_scenario2.png"
    )

print("Grafi esportati: 'grafo_scenario1.png' e 'grafo_scenario2.png'.")