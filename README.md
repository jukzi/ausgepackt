# Ausgepackt

Ein Weihnachtsspiel für Handy und Computer: Geschenke aufreißen, Tolles nach rechts behalten, Unnützes nach links umtauschen.

**Spielen:** https://jukzi.github.io/ausgepackt/

## Vollbild

- **iPhone:** Seite öffnen, „Teilen“ und „Zum Home-Bildschirm“ wählen, dann über das neue Symbol starten.
- **Android und Computer:** Knopf mit den vier Ecken auf der Startseite.

## Am Computer

Im Querformat füllt das Bild das ganze Fenster. Aufreißen mit Mausklick oder Leertaste, sortieren mit den Pfeiltasten oder den Knöpfen. Musik und Geräusche lassen sich oben rechts und in der Pause getrennt ausschalten.

## Gegenstände

303 verschiedene Dinge stecken in den Päckchen. Jeder Lauf packt aus einer eigenen Kiste mit gut 60 davon aus, deshalb müssen nie alle Bilder auf einmal geladen werden. Der Tageslauf hat für alle dieselbe Kiste.

## Omas Verfolgungsjagd

Wer ein Päckchen von Oma wegwirft, muss durch den Hausflur flüchten: zur Seite wischen zum Ausweichen, nach oben zum Springen, nach unten zum Ducken. Am Computer gehen die Pfeiltasten.

## Wunderkammer

Zwischen den Geschenken stecken 42 echte Stücke der Weltgeschichte mit 362 Fakten. Jeder Fund legt neue Fakten frei, gelesen wird in Ruhe außerhalb des Laufs. Die Fakten sind selbst formuliert und mit den verlinkten Wikipedia-Artikeln abgeglichen (`fund.js`).

## Rangliste

Die 8.411 Mitspieler sind KI-Mitspieler: Namen und Punkte entstehen im Browser (`rang.js`), es werden keine Daten übertragen. Sie sammeln nach der Uhr weiter, auch zwischen zwei Besuchen.

## Technik

Reines HTML, CSS und JavaScript ohne Build-Schritt. Zum lokalen Starten genügt `python3 -m http.server` in diesem Ordner. Der Spielstand liegt nur im Browser, die Seite lädt nichts von anderen Anbietern.

## Quellen

- Materialien und Möbel: [Poly Haven](https://polyhaven.com) (CC0)
- Geräusche: SFX Kit von Wyzowl (CC0)
- Instrumente: [tonejs-instruments](https://github.com/nbrosowsky/tonejs-instruments) (CC BY 3.0), bearbeitet und neu abgemischt
- Fakten: abgeglichen mit Wikipedia, der Artikel ist bei jedem Fundstück verlinkt
- Bilder der Fundstücke: eigene 3D-Modelle, vereinfachte Nachbildungen
- Schriften: Figtree und Unbounded (SIL Open Font License, siehe `schrift/`)
- Lied: „God Rest Ye Merry, Gentlemen“, traditionell
