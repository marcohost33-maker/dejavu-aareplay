# Wohin es geht

## Nächste Prüfungen nach R27

1. **Geräte.** Den eingebauten Gerätetest auf kleinem Telefon, Tablet und Laptop ausführen. Den Stift bei zwei Neigungen, den Ton an Lautsprechern und die Steuerung mit zwei baugleichen Controllern prüfen. Bei Trennung während des Zielens müssen Pause und Wurfabbruch greifen. Ein erneuter Anschluss mit ausgelenktem Stick darf keine Bewegung auslösen.
2. **Wegfindung.** Die sechs Orte liegen im erweiterten Suchbereich des Farbwegs. In Spielrunden die engen Kurven und die Rückrichtung Rosa → Beat beobachten. Insbesondere Abweichungen beim Sprint, das Wiederfinden nach einer Dachpassage und die Lesbarkeit bei 30 Bildern pro Sekunde messen. Seit R23 führt der Kompass auch zu den zwölf goldenen Dosen, über beide Brücken, von Dächern hinunter und aus der Aare ans Ufer. Ein Testläufer, der nur dem Kompass folgt, sammelt alle zwölf ein. Seit R24 steht der Pfeil auch während der Suche, und wer die Linie verlässt, wird weiter vorne wieder angeschlossen. Der Farbweg nutzt dieselbe Suche. Offen: ob Menschen die kurzen Hinweise am Ende des Wegs sofort verstehen, und wie lange die erste Suche auf echten alten Telefonen dauert. Mit sechsfach gebremstem Prozessor waren es im Median 0,7 und im ungünstigsten Fall 7 Sekunden, in denen der Pfeil nur die grobe Richtung kennt.
3. **Markisen.** Mit und ohne gehaltenen Sprung bei 30, 45 und 69 cm Abstand an beiden Fassadenseiten ausprobieren. Prüfen, ob die seitliche Bewegung bei senkrechtem Start natürlich wirkt und die eigene Richtung sofort Vorrang hat.
4. **Inselschwung.** In R21 sind die fünf Stationen, die Vorführung und die Übung spielbar. Bei unbegleiteten Runden je Station die Versuche bis zum ersten Erfolg, den Kamerabedarf und Abbrüche beobachten. Insbesondere den Absprung zum Seil und das Auffinden des Rohrs vergleichen. Mit R22 die vier Einzelübungen mit und ohne Führung vergleichen. Festhalten, wie oft nach der Übung der erste Versuch im vollständigen Lauf gelingt. Die Zeitwertung bleibt an den vollständigen Weg gebunden.

## Bestehende Ziele

Reihenfolge, kein Zeitplan. Neues kann dazukommen, Geplantes wegfallen.

1. **Echte Geräte.** Abnahme auf Telefon, Tablet und Laptop mit Touch, Controller, Druckstift und Lautsprecher. Das kommt vor allem anderen, weil unsere Prüfungen bisher ohne echte Grafikkarte und ohne Ohren laufen. Seit R15 führt der Gerätetest unter *Optionen → Grafik* durch alle vier Teile und fasst sie in einem Text zusammen. Es fehlen die Geräte.
2. **Ruhiges Bild.** Offen: Schatten, Licht und Aufbau an echten Grafikkarten messen. Der Gerätetest nennt für jede Stufe Zeit, Dreiecke und Zeichenaufrufe, dazu die Aufbauzeit der Stadt, die Bildrate beim Spielen und seit R16 den Engpass. Bremst die Stadt, folgen weitere zusammengefasste Bauteile, bremsen die Bildpunkte, eine sparsamere Lichtstufe.
3. **Wachen.** Sie umgehen Hindernisse, rufen sich per Funk und rennen seit R16 hinterher. Gemessen: Alle fünf Nächte sind mit drei Sternen schaffbar, und wer blind drauflos sprintet, entkommt in gut der Hälfte der Fälle. Ob es fair wirkt, müssen Spieler sagen. Seit R17 suchen sie nach einer Verfolgung getrennt, und im Hausschatten sehen sie weniger weit. Seit R18 lassen sie sich mit geworfenen Dosen und Türklingeln weglocken, und gelöschte Laternen geben Deckung. Offen: ob das die Nächte spannender macht oder zu leicht.
4. **Geschichte.** Fünf Nächte führen seit R15 zu einem Wandbild. Offen: Ob sie trägt und ob Sterne, goldene Dosen und Flow motivieren, müssen Spieler zeigen. Danach entscheidet sich, ob eine zweite Wand dazukommt.
5. **Atelier.** Druck und Neigung des Stifts gibt es. Ab welchem Winkel der Strich breiter wird, ist geschätzt. Offen: am echten Druckstift abstimmen.
6. **Ton.** Klang und Musik sind nach Messwerten abgestimmt. Offen: mit Ohren, an Telefonen, Kopfhörern und Lautsprechern.
7. **Bewegung.** Anlaufen, Bremsen, Wenden und Blicke sind seit R15 weich, seit R16 kommen Überwinden mit Schwung, Drahtseile und Schwimmen dazu, seit R17 Regenrohre, Schwungstangen und Markisen, seit R18 eine eigene Taste zum Klettern und Halten, seit R27 der Salto und schnelleres Klettern im freien Spiel. Ob dieses Tempo auf einem Telefon noch gut zu steuern ist, muss ein Gerät zeigen. Offen: ob es sich beim Spielen gut anfühlt und ob die vier Tasten über dem rechten Joystick auch mit kleinen Händen gut liegen. Der Inselschwung verbindet seit R21 Markise, Rohr, Stange und Seil zu einem Lauf gegen die Uhr. In den beiden älteren Zeitläufen sind sie gesperrt, damit alte Bestzeiten vergleichbar bleiben.

8. **Menschen und Dinge.** Seit R18 gibt es dafür die Aktionstaste. Seit R19 führt ein gemeinsamer Auftrag durch die Stadt. Offen bleiben unterschiedliche persönliche Bitten und weitere interaktive Gegenstände.

## Geprüft und zurückgestellt

Diese Vorschläge haben wir für R16 durchgerechnet oder nachgelesen. Sie kosten derzeit mehr, als sie bringen.

- **Neuere three.js-Version oder WebGPU.** Seit r161 gibt es die Bibliothek nicht mehr als einzelnes Skript, seit r163 kein WebGL 1 mehr, und das Licht rechnet anders. Wir müssten Schattierer, Prüfungen und die Prozessorgrafik neu bauen, ohne dass das Bild besser oder schneller würde. Wieder ein Thema, wenn der Gerätetest auf echten Telefonen die Zeichenaufrufe als Engpass nennt.
- **BVH und Wegnetz aus fremden Bibliotheken.** Unsere Häuser sind Quader in einem Raster. In 1238 Stürzen mit bis zu 50 Metern je Sekunde ging keiner durch ein Dach oder den Boden, und die Wachen finden ihren Weg.
- **Andere Rechenart für den Sprung (Verlet).** Der Unterschied liegt bei 3,5 Zentimetern Höhe. Dafür passten geübte Wege nicht mehr.
- **IndexedDB statt localStorage.** Der Stand ist klein, und beim Schliessen eines Tabs ist das einfache Schreiben sicherer. Der Schutz vor dem Aufräumen gilt für beide.
- **Passanten, die herumlaufen.** Erst wenn echte Geräte zeigen, wie viel Luft bleibt. Sechs Leute mit festem Platz gibt es seit R18.
- **Wege der Lernhilfe beschränken.** Eine Linie auf Karte und Radar kann das Kennenlernen der Stadt bremsen, das legen Studien zu Minikarten nahe. Dagegen steht, dass ohne Weg die Dosen am anderen Ufer kaum zu finden waren. Wir zeigen Pfeil, Text und eine dünne Linie, aber keine Spur im Bild selbst. Ein Schalter kommt, wenn Spieler ihn wünschen.
- **Geisterläufer in den Zeitläufen.** Für R23 abgewogen. Zwischenzeiten sagen an jedem Tor, wo Zeit liegen bleibt, und brauchen nur wenige Zahlen im Spielstand. Ein Geist verdeckt auf schmalen Wegen Ringe und Landestellen und müsste jede Bewegung aufzeichnen. Wieder ein Thema, wenn Spieler ihn vermissen.
