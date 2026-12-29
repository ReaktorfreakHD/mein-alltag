# Mein Alltag

Persönlicher Alltagsplaner für den Home-Bildschirm: Aufgaben, Kalender, Listen, Haushalt, Finanzen, Urlaub, Scans.

- Läuft nach dem ersten Öffnen ohne Internet.
- Alle Einträge und Bilder liegen nur auf dem Gerät (IndexedDB). Es gibt keinen Server und keine Auswertung. Die Seite darf keine Daten verschicken (Content-Security-Policy, `connect-src 'none'`).
- In diesem Projekt stehen keine persönlichen Daten.

## Aufbau

- `quelle/`: Quelltext
- `bauen.py`: setzt daraus `docs/` zusammen (`python3 bauen.py`)
- `docs/`: fertige App, dieser Ordner wird bereitgestellt

Schrift: Red Hat Display und Red Hat Text, SIL Open Font License, siehe `schrift/OFL.txt`.
