<div align="center">

<img src="docs/banner.svg" alt="Z-Circuit Studio" width="100%">

**Interaktiver Elektronik-Simulator für Windows und den Browser**

[Windows-Release herunterladen](https://github.com/CLabsWork/Z-Circuit-Studio/releases/tag/v1.0.2)

![Version](https://img.shields.io/badge/Version-1.0.2-38bdf8)
![Platform](https://img.shields.io/badge/Platform-Windows-2563eb)
![License](https://img.shields.io/badge/License-GPL--2.0-green)

</div>

---

## Überblick

Z-Circuit Studio erweitert CircuitJS1 um eine moderne
Benutzeroberfläche, eine Bauteilbibliothek und interaktive
Ansichten für die Elektronik.

Schaltungen lassen sich zeichnen, simulieren und direkt
anhand von Spannungen und Stromverläufen untersuchen.

## Screenshots

![Z-Circuit Studio – Hauptansicht](docs/screenshots/hauptansicht.png)

### Interaktive NE555-Innenansicht

![NE555 mit Live-Oszilloskop](docs/screenshots/ne555.png)

## Funktionen

| Funktion | Beschreibung |
|---|---|
| Dark Theme | Dunkle Oberfläche mit Punktraster |
| Bauteilbibliothek | Schneller Zugriff auf Widerstände, ICs und Logikgatter |
| EU-Schaltzeichen | Europäische Darstellung ausgewählter Bauteile |
| NE555 Inspector | Interaktive Innenansicht mit Live-Spannungen |
| Oszilloskop | Darstellung von Spannungsverläufen |
| Windows-App | Portable EXE mit eigenem Programm-Icon |

## Windows starten

1. Öffne das [Release 1.0.2](https://github.com/CLabsWork/Z-Circuit-Studio/releases/tag/v1.0.2).
2. Lade `Z-Circuit-Studio-1.0.2-portable.exe` herunter.
3. Starte die EXE per Doppelklick.

Die EXE ist derzeit nicht digital signiert.
Windows kann deshalb eine Sicherheitswarnung anzeigen.

## Entwicklung

Voraussetzungen sind Git und eine für das Projekt geeignete
Node.js-Version.

Im Projekt-Hauptordner zunächst die Simulation bauen.

```powershell
cd ts
npm.cmd ci
npm.cmd run build
cd ..
```

Danach die Desktop-App starten.

```powershell
cd desktop
npm.cmd ci
npm.cmd start
```

Portable Windows-EXE erstellen.

```powershell
npm.cmd run build
```

Die EXE liegt anschließend im Ordner `desktop/release/`.

## Projektstruktur

| Ordner | Inhalt |
|---|---|
| `ts/` | TypeScript-Simulator und Benutzeroberfläche |
| `desktop/` | Electron-App und Windows-Build |
| `docs/` | Projektgrafiken und Dokumentation |

## Credits und Lizenz

Z-Circuit Studio basiert auf
[CircuitJS1](https://github.com/pfalstad/circuitjs1)
von Paul Falstad, Iain Sharp und den weiteren Mitwirkenden.

Die ursprünglichen Hinweise und die Build-Dokumentation
findest du in [README-CircuitJS.md](README-CircuitJS.md).

Das Projekt steht unter der GNU General Public License
Version 2. Siehe die Lizenzdatei im Repository.

<div align="center">

**Z-Circuit Studio · CLabsWork**

</div>