# Wohin es geht

Reihenfolge, kein Zeitplan. Neues kann dazukommen, Geplantes wegfallen.

1. **Echte Geräte.** Abnahme auf Telefon, Tablet und Laptop mit Touch, Controller, Druckstift und Lautsprecher. Das kommt vor allem anderen, weil unsere Prüfungen bisher ohne echte Grafikkarte und ohne Ohren laufen. Seit R15 führt der Gerätetest unter *Optionen → Grafik* durch alle vier Teile und fasst sie in einem Text zusammen. Es fehlen die Geräte.
2. **Ruhiges Bild.** Offen: Schatten, Licht und Aufbau an echten Grafikkarten messen. Der Gerätetest nennt für jede Stufe Zeit, Dreiecke und Zeichenaufrufe, dazu die Aufbauzeit der Stadt, die Bildrate beim Spielen und seit R16 den Engpass. Bremst die Stadt, folgen weitere zusammengefasste Bauteile, bremsen die Bildpunkte, eine sparsamere Lichtstufe.
3. **Wachen.** Sie umgehen Hindernisse, rufen sich per Funk und rennen seit R16 hinterher. Gemessen: Alle fünf Nächte sind mit drei Sternen schaffbar, und wer blind drauflos sprintet, entkommt in gut der Hälfte der Fälle. Ob es fair wirkt, müssen Spieler sagen. Seit R17 suchen sie nach einer Verfolgung getrennt, und im Hausschatten sehen sie weniger weit. Seit R18 lassen sie sich mit geworfenen Dosen und Türklingeln weglocken, und gelöschte Laternen geben Deckung. Offen: ob das die Nächte spannender macht oder zu leicht.
4. **Geschichte.** Fünf Nächte führen seit R15 zu einem Wandbild. Offen: Ob sie trägt und ob Sterne, goldene Dosen und Flow motivieren, müssen Spieler zeigen. Danach entscheidet sich, ob eine zweite Wand dazukommt.
5. **Atelier.** Druck und Neigung des Stifts gibt es. Ab welchem Winkel der Strich breiter wird, ist geschätzt. Offen: am echten Druckstift abstimmen.
6. **Ton.** Klang und Musik sind nach Messwerten abgestimmt. Offen: mit Ohren, an Telefonen, Kopfhörern und Lautsprechern.
7. **Bewegung.** Anlaufen, Bremsen, Wenden und Blicke sind seit R15 weich, seit R16 kommen Überwinden mit Schwung, Drahtseile und Schwimmen dazu, seit R17 Regenrohre, Schwungstangen und Markisen, seit R18 eine eigene Taste zum Klettern und Halten. Offen: ob es sich beim Spielen gut anfühlt und ob die vier Tasten über dem rechten Joystick auch mit kleinen Händen gut liegen. Danach: ein Lauf gegen die Uhr, der Rohre, Stangen, Seile und Markisen verbindet. In den beiden heutigen Zeitläufen sind sie gesperrt, damit alte Bestzeiten vergleichbar bleiben.

8. **Menschen und Dinge.** Seit R18 gibt es dafür die Aktionstaste. Danach: kleine Bitten der sechs Leute, die über die Stadt führen, und mehr Dinge zum Anfassen.

## Geprüft und zurückgestellt

Diese Vorschläge haben wir für R16 durchgerechnet oder nachgelesen. Sie kosten derzeit mehr, als sie bringen.

- **Neuere three.js-Version oder WebGPU.** Seit r161 gibt es die Bibliothek nicht mehr als einzelnes Skript, seit r163 kein WebGL 1 mehr, und das Licht rechnet anders. Wir müssten Schattierer, Prüfungen und die Prozessorgrafik neu bauen, ohne dass das Bild besser oder schneller würde. Wieder ein Thema, wenn der Gerätetest auf echten Telefonen die Zeichenaufrufe als Engpass nennt.
- **BVH und Wegnetz aus fremden Bibliotheken.** Unsere Häuser sind Quader in einem Raster. In 1238 Stürzen mit bis zu 50 Metern je Sekunde ging keiner durch ein Dach oder den Boden, und die Wachen finden ihren Weg.
- **Andere Rechenart für den Sprung (Verlet).** Der Unterschied liegt bei 3,5 Zentimetern Höhe. Dafür passten geübte Wege nicht mehr.
- **IndexedDB statt localStorage.** Der Stand ist klein, und beim Schliessen eines Tabs ist das einfache Schreiben sicherer. Der Schutz vor dem Aufräumen gilt für beide.
- **Passanten, die herumlaufen.** Erst wenn echte Geräte zeigen, wie viel Luft bleibt. Sechs Leute mit festem Platz gibt es seit R18.
