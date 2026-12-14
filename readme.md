Grupa: Mietki

Temat: Gra wyścigowa "Ciężka jazda"

Lider: Łukasz Baraniak

Członkowie:
- Łukasz Baraniak
- Maciej Kułakowski
- Roman Saienko
- Igor Nalewajko
- Jakub Borkowski

Technologia: Silnik 3D three.js

Pomysły (fundamentalne oraz opcjonalne, jak potencjalnie może wyglądać gra):
- Obsługa wyznaczonych tras
- OSów (przystanków)
- serwisów
- tablica graczy
- Zdobywanie pieniędzy
- ulepszanie i kupowanie nowych pojazdów
- Technologia wykonania mapy - JSON - przykładowo:
  {
    "name": "Testowa mapa",
    "sceneryType": "city",
    "startingPoint": {
      "position": [0, 0],
      "rotation": 0
    },
    "racingCurve": {
      "controlPoints": [
        [0, 0],
        [10, 5],
        [20, 10],
        [30, 0]
      ]
    }
  }
- tryb free play
- przewożenie pasażerów
- arena

Wykorzystanie GET i POST:
- GET: wybór pojazdu i mapy, szczegóły danego pojazdu/mapy
- POST: logowanie użytkowników [?], poruszanie się po mapie, wyniki wyścigu
