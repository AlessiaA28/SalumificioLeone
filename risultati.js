const DATI_PROGETTO={
  "azienda": {
    "ragioneSociale": "Salumificio Leone s.r.l.",
    "sede": "Polo Logistico Le Mose, Piacenza (PC)",
    "articoli": [
      "Coppa Piacentina DOP",
      "Salame Piacentino DOP",
      "Pancetta Piacentina DOP"
    ],
    "catenaFreddo": "Trasporto con furgoni ATP (0-4 °C) per salumi interi o porzionati, confezionati sottovuoto",
    "oraPartenza": "07:00",
    "minutiScarico": 20
  },
  "destinazioni": {
    "Sede": {
      "nome": "Sede centrale Polo Logistico Le Mose (Piacenza)",
      "tipo": "Sede",
      "TotKg": 0,
      "lat": 45.0398,
      "lon": 9.7548
    },
    "CSG": {
      "nome": "Castel San Giovanni",
      "tipo": "Salumeria",
      "TotKg": 280,
      "lat": 45.0593,
      "lon": 9.4357
    },
    "RIV": {
      "nome": "Rivergaro",
      "tipo": "Trattoria/Ristorante",
      "TotKg": 140,
      "lat": 44.9096,
      "lon": 9.5993
    },
    "FIO": {
      "nome": "Fiorenzuola d'Arda",
      "tipo": "Supermercato",
      "TotKg": 330,
      "lat": 44.9288,
      "lon": 9.9136
    },
    "PDO": {
      "nome": "Ponte dell'Olio",
      "tipo": "Gastronomia Bottega Storica",
      "TotKg": 80,
      "lat": 44.8689,
      "lon": 9.6421
    },
    "BOB": {
      "nome": "Bobbio",
      "tipo": "Osteria",
      "TotKg": 150,
      "lat": 44.7752,
      "lon": 9.3849
    }
  },
  "parametri": {
    "FurgoneGrandeKg": 1000,
    "FurgonePiccoloKg": 550,
    "MinutiSosta": 20,
    "CostoFissoGrande": 110,
    "CostoKmGrande": 0.6,
    "CostoFissoPiccolo": 60,
    "CostoKmPiccolo": 0.3,
    "CostoAutistaOra": 20.0
  },
  "scenario1": {
    "Valutazione": [
      307.0,
      252
    ],
    "Tratta": {
      "Sequenza": [
        "Sede",
        "FIO",
        "PDO",
        "RIV",
        "BOB",
        "CSG",
        "Sede"
      ],
      "Clienti": [
        "FIO",
        "PDO",
        "RIV",
        "BOB",
        "CSG"
      ],
      "Tratte": [
        {
          "da": "Sede",
          "a": "FIO",
          "km": 22,
          "minuti": 25
        },
        {
          "da": "FIO",
          "a": "PDO",
          "km": 29,
          "minuti": 33
        },
        {
          "da": "PDO",
          "a": "RIV",
          "km": 11,
          "minuti": 14
        },
        {
          "da": "RIV",
          "a": "BOB",
          "km": 26,
          "minuti": 25
        },
        {
          "da": "BOB",
          "a": "CSG",
          "km": 55,
          "minuti": 55
        },
        {
          "da": "CSG",
          "a": "Sede",
          "km": 27,
          "minuti": 33
        }
      ],
      "Km totali": 170,
      "Minuti guidati": 185,
      "Minuti totali compreso soste": 285,
      "Minuti rientro in sede": 33,
      "Minuti totali fino all'ultima consegna": 252,
      "Tot kg consegna": 980
    },
    "Costi": {
      "Costo fisso mezzi": 110,
      "Costo km": 102.0,
      "Costo autista": 95.0,
      "Costo totale viaggio": 307.0
    }
  },
  "scenario2": {
    "Valutazione": [
      293.2,
      129
    ],
    "Tratta1": {
      "Valutazione": [
        156.67,
        128
      ],
      "Tratta": {
        "Sequenza": [
          "Sede",
          "CSG",
          "BOB",
          "Sede"
        ],
        "Clienti": [
          "CSG",
          "BOB"
        ],
        "Tratte": [
          {
            "da": "Sede",
            "a": "CSG",
            "km": 27,
            "minuti": 33
          },
          {
            "da": "CSG",
            "a": "BOB",
            "km": 55,
            "minuti": 55
          },
          {
            "da": "BOB",
            "a": "Sede",
            "km": 48,
            "minuti": 45
          }
        ],
        "Km totali": 130,
        "Minuti guidati": 133,
        "Minuti totali compreso soste": 173,
        "Minuti rientro in sede": 45,
        "Minuti totali fino all'ultima consegna": 128,
        "Tot kg consegna": 430
      },
      "Costi": {
        "Costo fisso mezzi": 60,
        "Costo km": 39.0,
        "Costo autista": 57.67,
        "Costo totale viaggio": 156.67
      }
    },
    "Tratta2": {
      "Valutazione": [
        136.53,
        129
      ],
      "Tratta": {
        "Sequenza": [
          "Sede",
          "RIV",
          "PDO",
          "FIO",
          "Sede"
        ],
        "Clienti": [
          "RIV",
          "PDO",
          "FIO"
        ],
        "Tratte": [
          {
            "da": "Sede",
            "a": "RIV",
            "km": 22,
            "minuti": 22
          },
          {
            "da": "RIV",
            "a": "PDO",
            "km": 11,
            "minuti": 14
          },
          {
            "da": "PDO",
            "a": "FIO",
            "km": 29,
            "minuti": 33
          },
          {
            "da": "FIO",
            "a": "Sede",
            "km": 22,
            "minuti": 25
          }
        ],
        "Km totali": 84,
        "Minuti guidati": 94,
        "Minuti totali compreso soste": 154,
        "Minuti rientro in sede": 25,
        "Minuti totali fino all'ultima consegna": 129,
        "Tot kg consegna": 550
      },
      "Costi": {
        "Costo fisso mezzi": 60,
        "Costo km": 25.2,
        "Costo autista": 51.33,
        "Costo totale viaggio": 136.53
      }
    },
    "Costi": {
      "Costo fisso mezzi": 120,
      "Costo km": 64.2,
      "Costo autista": 109.0,
      "Costo totale viaggio": 293.2
    }
  }
};