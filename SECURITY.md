# Sicherheit

DEJA VU Aareplay ist eine einzelne HTML-Datei ohne Server und ohne Netzwerkzugriff. Die Sicherheitsrichtlinie in der Datei erlaubt nur das eigene, per Prüfsumme festgelegte Skript und keine Abrufe per Skript.

Eingaben von aussen gibt es drei: eine Spielstanddatei, eine Skizzendatei und den Speicher des Browsers. Alle drei werden vor der Übernahme geprüft.

Unterstützt wird die neuste Version, die im [README](README.md) zuoberst steht.

Wenn du eine Sicherheitslücke findest, melde sie bitte **nicht** in einem öffentlichen Issue, sondern über
**[Private vulnerability reporting](https://github.com/marcohost33-maker/dejavu-aareplay/security/advisories/new)**.
Wir antworten so bald wie möglich. Dafür darfst du die Datei auf deinem eigenen Gerät untersuchen.
