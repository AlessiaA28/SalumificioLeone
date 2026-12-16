# Dashboard Logistica — Salumificio Leone s.r.l.
**Dashboard online:** [https://alessiaa28.github.io/SalumificioLeone/](https://alessiaa28.github.io/SalumificioLeone/)

Sviluppo di un codice in Python per la pianificazione e il confronto economico dei percorsi di consegna di un'impresa agroalimentare del territorio piacentino (distribuzione di salumi DOP a temperatura controllata ATP 0–4 °C).

Il progetto confronta due scenari logistici — **1 furgone grande (1000 kg)** contro **2 furgoni piccoli (2 × 550 kg)** — bilanciando i costi operativi e il mantenimento della catena del freddo (tempo di permanenza della merce sui mezzi fino all'ultima consegna).

## Funzionalità principali
* **Motore di ottimizzazione (Python):** esplora tutte le combinazioni e permutazioni ammissibili tramite ricerca esaustiva (`itertools`), determinando i percorsi ottimi nel rispetto dei vincoli di portata.
* **Visualizzazione geografica dei grafi:** genera automaticamente le mappe dei percorsi ottimi in formato PNG (`grafo_scenario1.png` e `grafo_scenario2.png`) tramite `NetworkX` e `Matplotlib` su sfondo cartografico OpenStreetMap.
* **Dashboard web interattiva:** legge i risultati esportati in `risultati.js` e permette di simulare in tempo reale variazioni di costi fissi, costi chilometrici, costo orario autista e traffico tramite slider.
* **Grafici SVG:** mostra la scomposizione dei costi (barre impilate) e l'analisi di sensibilità al variare del parametro selezionato, senza dipendenze da librerie grafiche esterne.

## Struttura del progetto
* `python_code.py` — Motore di calcolo dei percorsi ottimi, esportazione dati e generazione dei grafi PNG.
* `risultati.js` — Output JSON/JS generato dallo script Python e letto dalla dashboard.
* `index.html`, `style.css`, `app.js` — Interfaccia web responsive, logica di simulazione e grafici SVG.
* `mappa.jpg`, `grafo_scenario1.png`, `grafo_scenario2.png` — Cartografia di sfondo e grafi generati.

## Come eseguirlo
1. **Rigenerare calcoli e grafi (opzionale, i file di output sono già inclusi):**
   Librerie necessarie: `networkx` e `matplotlib`:
   ```bash
   pip install networkx matplotlib
   python python_code.py
   ```
