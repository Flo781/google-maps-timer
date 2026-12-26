# Google Maps Timer

Chrome-Erweiterung, die misst, wie viel Zeit du auf Google Maps verbringst.

![Links die Gesamtzeit, rechts der Verlauf der letzten sieben Tage (Beispieldaten)](screenshot.jpg)

## Funktionen

- Gesamtzeit und Dauer der aktuellen Sitzung
- Verlauf der letzten sieben Tage als Balkendiagramm
- Zählt nur, wenn der Maps-Tab im aktiven Fenster vorn ist
- Alle Zeiten bleiben lokal im Browser, es wird nichts verschickt
- Zurücksetzen mit einem Klick

## Installation

1. Oben auf **Code → Download ZIP** klicken und die Datei entpacken.
2. In Chrome `chrome://extensions` öffnen.
3. Oben rechts den **Entwicklermodus** einschalten.
4. **Entpackte Erweiterung laden** wählen und den entpackten Ordner auswählen.

## Technik

JavaScript ohne Abhängigkeiten, Manifest V3. `background.js` misst die Zeit, `popup.html` und `popup.js` zeigen sie an.

## Lizenz

[MIT](LICENSE)

Kein offizielles Produkt von Google.
