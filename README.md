# Apex Rush

Ein Arcade-Rennspiel aus der Vogelperspektive. Starte im gelbgrünen Wagen von Platz sechs und überhole fünf Computergegner auf dem Rundkurs Pine Valley. Nach drei Runden zählt die Platzierung. Deine schnellste Gesamtzeit wird lokal gespeichert, sofern dein Browser das erlaubt.

## Spielen

Öffne index.html in einem aktuellen Browser. Das Spiel funktioniert offline ohne Installation oder Konto.

| Aktion | Tastatur |
| --- | --- |
| Gas | W oder ↑ |
| Lenken | A und D oder ← und → |
| Bremsen, dann rückwärts | S oder ↓ |
| Pause und weiter | P oder Esc |
| Start | Eingabe oder Leertaste |

Auf Touchscreens gibt es Bildschirmtasten. Der grüne Pfeil markiert deinen Wagen. Fahre am Start nach links. Die Karte oben rechts zeigt die nächsten Kurven. Auf dem Grün verlierst du Tempo.

## Auf GitHub veröffentlichen

1. Erstelle ein Repository und lade index.html und README.md direkt in dessen Hauptverzeichnis hoch.
2. Öffne Settings → Pages und wähle unter Source die Option Deploy from a branch.
3. Wähle main und / (root), speichere und öffne nach dem Deployment die dort angezeigte Adresse.

Für einen Download kannst du zusätzlich unter Releases einen Release mit dem Tag v1.0.0 erstellen und ApexRush.zip anhängen.

## Technik

Canvas 2D, CSS und JavaScript in einer Datei. Alle Grafiken entstehen beim Start im Browser. Keine externen Bibliotheken oder Netzwerkanfragen.
