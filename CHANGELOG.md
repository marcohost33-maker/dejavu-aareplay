# Änderungen · DEJA VU Aareplay

Die Form folgt [Keep a Changelog](https://keepachangelog.com/de/1.1.0/). Die neuste Version steht zuoberst.

## R27 · 2026-12-31 · Dachparkour

### Neu

- Salto: im Stand rückwärts, im Lauf in die Richtung des Sticks, auch zur Seite. Mit **B**, einem Druck auf den linken Stick des Controllers oder der Taste neben dem Sprung auf dem Telefon. Fehlt der Platz zum Landen, bleibt die Figur stehen.
- Dachparkour im Hauptmenü und in der Pause: vier Starts in der Stadt, an der Fassade, auf dem Dach, auf dem Platz und von Dach zu Dach. Eine Zeile am Bildrand sagt, was als Nächstes zu tun ist. Das bisherige Training liegt im selben Blatt.
- Steht am Dachrand etwas im Weg, führt Klettern halten seitlich daneben hinauf. Drei Häuser liessen sich an der gewählten Stelle bisher nicht erklimmen.

### Geändert

- Im freien Spiel klettert, hangelt und steigt die Figur schneller und greift weiter. Am Regenrohr geht es weiterhin am schnellsten hinauf.
- 160 statt 100 Leben. Im freien Spiel ist ein Sturz bis vier Meter frei, darüber kostet er 4 bis 12 Leben. Wer kurz vor dem Boden Tief drückt, landet bis 14 Meter Höhe ohne Schaden. Burger, Bank, Gipfeli und Flow füllen entsprechend mehr.
- Zeitläufe und Nächte rechnen weiter wie in R26, mit demselben Klettern und demselben Anteil an verlorenen Leben. Bestzeiten bleiben vergleichbar.
- Auf dem Telefon heisst die Taste neben dem Sprung im freien Spiel Salto. Den Seitenschritt holst du unter Dachparkour oder Optionen, Steuerung zurück. In Zeitläufen und nachts ist es immer der Seitenschritt.
- Spielstände gelten in beide Richtungen: R27 rechnet alte Leben um, ältere Fassungen lesen neue Stände. Wer einen Stand in R26 speichert und wieder in R27 öffnet, kann dabei einmalig einen Lebenspunkt mehr oder weniger haben, weil R26 nur 100 Stufen kennt.

### Behoben

- Ein Salto an Ort zählt nach einem Dachwechsel nicht mehr zusätzlich als Dachsprung.
- Nach einer Landung steht der ganze Schuh samt schwarzer Umrisslinie auf dem Dach, auch beim Weiterlaufen. Bisher steckte er dort bis zu 4 cm, auf ebenem Boden bis zu 3 cm.

## R26 · 2026-12-31 · Ruhiges Bild in der Pause, Füsse auf dem Dach

### Behoben

- Wer das Telefon in der Pause drehte oder die Fenstergrösse änderte, sah danach einen leeren Hintergrund, auch hinter der Stadtkarte, den Optionen und am Ziel. Dasselbe geschah beim Wechsel von Auflösung oder Grafik in den Optionen. Jetzt zeichnet das Spiel dieselbe Ansicht einmal nach. Zeit und Figur bleiben stehen.
- Im Spiel konnte nach einer neuen Fenstergrösse ein leeres Bild aufblitzen, etwa mit 30 Bildern je Sekunde.
- Bei der Landung auf einem Schrägdach steckte ein Fuss kurz bis zu 18 cm im Dach. Er weicht jetzt schon vor dem Aufsetzen aus.
- Mit weiter gesetzter Schrift rollten die Pause und die Stadtkarte auf kleinen Telefonen seitlich.

## R25 · 2026-12-30 · Vergleichslauf bei zwei offenen Tabs

### Behoben

- Lief das Spiel in zwei Tabs, konnte ein langsamerer Lauf den schnelleren Vergleichslauf im Speicher überschreiben, auch die Zwischenzeiten der Bestzeit. Das geschah, wenn der Browserspeicher zuvor voll war oder der andere Tab während des Laufs einen schnelleren ablegte. Jetzt sieht das Spiel am Ziel noch einmal nach, und nur der schnellste Lauf bleibt.

## R24 · 2026-12-30 · Kompass ohne Aussetzer, Vergleichslauf

### Neu

- Fehlen zur Bestzeit die Zwischenzeiten, etwa weil sie aus einer älteren Fassung stammt, vergleicht der Zeitlauf mit deinem schnellsten Lauf, der welche hat. Die Anzeige nennt ihn «Vergleichslauf». Bisher blieb der Vergleich leer, bis du die Bestzeit geschlagen hast.
- Am Ziel steht, auf welchem Abschnitt du am meisten verloren hast.
- Führt der Weg mehr als 3,1 m hinunter, nennt der Kompass die Taste für eine weiche Landung. Vom Kraftwerkblock kostete der Sprung sonst 17 Leben.
- F oder der Druck auf den rechten Stick dreht die Kamera zuerst hinter die Figur und beim zweiten Mal zum Pfeil des Kompasses, auch beim Schwimmen. Bisher ging das bei goldenen Dosen nur mit einem Tipp auf den Kompass.
- Der Farbweg findet auch von der Insel und vom anderen Ufer zu Fuss zur nächsten Person.

### Behoben

- Der Kompass zeigte während der Wegsuche keinen Pfeil. Wer rannte und die Linie verliess, sah ihn auf langsamen Geräten über viele Sekunden nicht, bei goldenen Dosen seit R23, beim Farbweg seit R20. Jetzt steht er immer da. Während der Suche zeigt er zur nächsten Brücke oder geradeaus zum Ziel.
- Wer die Linie verlässt, wird mit einer kurzen Suche weiter vorne wieder angeschlossen. Eine ganze neue Suche läuft nur noch nebenher, und der bessere Weg gewinnt.
- Aus der Südwestecke der Stadt fand der Kompass keinen Weg. Jetzt kommt sie auch von dort ans Ziel.
- Die Wegsuche geht zielstrebiger vor und prüft beim Begradigen zuerst die weite Sichtlinie. Auf einem sechsfach gebremsten Prozessor dauert die erste Suche im Median 0,7 statt 1,5 Sekunden und höchstens 7 statt 13. Die Wege bleiben praktisch gleich lang.
- War der Browserspeicher beim besten Lauf voll und danach wieder frei, kam nur die Bestzeit nach. Jetzt folgen auch die Zwischenzeiten. Ein beschädigter Eintrag löscht die der anderen Strecken nicht mehr.
- Auf der Stadtkarte sind die Zeitläufe und *Zurück* in jeder Fenstergrösse ohne Rollen erreichbar. Bei 1280 × 720 war *Zurück* angeschnitten.
- Auf kleinen Telefonen mit grosser Schrift ragte die Zwischenzeit aus dem Bild, und einzelne Anzeigen überlappten sich, sobald der Browser die Schrift etwas breiter setzt.
- Mit eingeblendeter Bildrate lief die Statuszeile auf kleinen Telefonen in die Combo-Anzeige und in Hinweise. Sie bleibt jetzt einzeilig, und nur die Bildrate wird gekürzt, wenn alles gleichzeitig kommt.
- Nach dem Malen an der Wand gleitet die Figur nicht mehr nach.
- Leo zeigt auf dieselbe goldene Dose wie der Kompass.

### Geändert

- Die Sicherungsdatei enthält auch den Vergleichslauf. R22 und R23 lesen die Datei weiterhin.
- Der Name der Kompasstaste nennt die Entfernung gerundet, damit eine Sprachausgabe nicht jeden Schritt vorliest.

## R23 · 2026-12-30 · Fussweg, Zwischenzeiten, ruhiges Bild

### Neu

- Der Kompass führt zu Fuss zur nächsten goldenen Dose, auch über beide Brücken. Radar und Stadtkarte zeigen den Weg. Bisher zeigte er nur die Luftlinie, quer durch Häuser und Aare.
  - Am Ende nennt er, was zu tun ist: ans Regenrohr, hinauf, aufs Geländer oder hinüber.
  - Vom Dach zeigt er zum Regenrohr oder, wenn ein Sprung reicht, zum Nachbardach. Von Kisten, Mauern und Balkonen zeigt er zuerst hinunter, in der Aare zu einem Ufer, das du mit der Strömung erreichst.
  - Unterwegs bleibt er bei seiner Dose. Erst wenn du deutlich davon weggehst, wählt er neu.
- Zeitläufe zeigen nach jedem Tor, wie weit du vor oder hinter deinem besten Lauf liegst. Am Ziel stehen alle Zwischenzeiten im Vergleich. Der Vergleich beginnt mit deiner nächsten Bestzeit, weil frühere Fassungen die Zwischenzeiten nicht gespeichert haben.

### Geändert

- Ducken, Rutschen, Aufstehen von der Bank und das Betreten von Rampen von der Seite bewegen Bild und Figur in weichen Schritten. Vorher sprang das Bild dabei um 30 bis 69 cm auf einmal. Die Bewegung selbst, alle Zeiten und Sprungweiten bleiben gleich.
- Auf kleinen Telefonen steht der Hinweis des Kompasses in einer eigenen Zeile unter dem Radar.
- Ein Tipp auf den Kompass dreht den Blick genau dorthin, wohin der Pfeil zeigt, auch auf Dächern und beim Schwimmen.
- Die Sicherungsdatei enthält die Zwischenzeiten. Ältere Dateien lassen sich weiter laden und lassen die eigenen Zwischenzeiten stehen. Passen sie nicht zur Bestzeit, gelten sie nicht.

## R22 · 2026-12-30 · Einzelübungen

- Markise, Regenrohr, Stange und Seil mit Landung lassen sich einzeln starten. Übe geführt oder steuere selbst. Nur der vollständige Zeitlauf zählt für die Bestzeit.
- Der erste Bodenkontakt nach dem Schwung entscheidet. Die Kletterhöhe wird ab dem Griff ans Rohr gemessen. Nach einer falschen Landung lässt sich ein alter Schwung nicht wiederverwenden.
- Ein Wurf aus dem Freilauf ruht während des Inselschwungs. Die Spielartwahl löst die Figur aus laufenden Bewegungen und setzt sie sicher am Kiosk ab.

## R21 · 2026-12-30 · Inselschwung

- Neue Strecke vom Kiosk zur Insel mit fünf Stationen. Der Zeitlauf, die interaktive Übung und die Vorführung teilen dieselbe Bewegungsphysik.
- Die Übung erwartet fünf neue Sprungimpulse. Wer den passenden Schwung verpasst, kann auf die nächste Vorwärtsbewegung warten.
- Die Bestzeit zählt in Simulationstakten von 1/120 s. Der Import einer älteren Datei ohne Inselschwung lässt die bestehende Inselzeit stehen. Eine Sicherung aus R21 enthält auch diesen Wert.
- Die Spielarten der neuen Strecke verbrauchen keine Lebenspunkte. Weder die Übung noch die Vorführung sammeln Bestzeiten oder Boni.

## R20 · 2026-12-30 · Lokale Spielfassung

- Sechs Farben zeigt einen Fussweg mit Abbiegungen auf Radar und Stadtkarte. F, Kompasstaste und rechter Stickdruck richten die Kamera am Weg aus. Ohne berechneten Weg bleibt die Luftlinie gekennzeichnet.
- Der erste aktiv bediente Standardcontroller übernimmt nach einer neutralen Messung. Die Geräteprüfung trennt Kreisbewegungen und Abtastlücken von ruhenden Sticks.
- Beim Weiterspielen erscheint das aktuelle Farbziel. Auf schmalen Hochformaten mit zwei Sticks bleiben Stift und Schritt seitlich. Das Speicherformat bleibt unverändert.

## R19 · 2026-12-30 · Lokale Spielfassung

- Sechs Farben verbindet die sechs Personen der freien Stadt mit einem gemeinsamen Plakat. Die Stadtkarte zeigt Fortschritt und Ziel, das Radar gibt die Richtung an. Das fertige Bild lässt sich mit 1440 × 810 Pixeln als PNG sichern.
- Das Stadtbuch und die Dateisicherung enthalten zwei neue Werte für Fortschritt und Aktivierung. Fehlt der Eintrag in einer Altdatei, beginnt der Farbweg bei null. Ein beschädigter lokaler Eintrag wird mit dem alten Stadtbuch gesichert. Eine externe Datei mit ungültigem Eintrag wird abgelehnt.
- Ein Controllerwechsel setzt eine neutrale Eingabe voraus. Bei Trennung eines aktiven Controllers pausiert das Spiel. Der Gerätetest trennt gleichnamige Anschlüsse und erkennt verlorene Zeigerkontakte. Ein zweiter Finger auf Aktion kann den ersten Wurf nicht übernehmen.
- Senkrechte Markisensprünge nahe an der Fassade erhalten eine kleine seitliche Bewegung. Eigenes Steuern bricht sie ab. Ein gestoppter Aufstieg und der Wechsel in eine Kletteraktion löschen die Hilfe.

## R18 · 2026-12-30

Eine Taste für Menschen und Dinge, eine fürs Klettern und Halten. Auf dem Telefon liegen Spray, Aktion, Klettern und Bücken wie auf einem Würfel über dem rechten Joystick. Beide Joysticks, *Sprung*, *Leise* und *Tief* bleiben genau, wo sie waren. Spielstände, Sicherungsdateien, Sterne und Zeichnungen aus R17 und früher passen unverändert.

### Neu

- *Aktion* (Tastatur **G**, Gamepad Steuerkreuz): Die Taste nennt, was sie gerade tut, und leuchtet, wenn etwas in Reichweite ist. Über dem Ziel steht eine türkise Marke.
  - Sechs Leute sind am Tag unterwegs. Nia weiss, wie weit die Wand ist, Leo zeigt zur nächsten goldenen Dose, Rosa hat Gipfeli, Beat und Mira stoppen die Zeitläufe, Toni verrät, was du noch nicht entdeckt hast. Ein zweiter Druck nimmt ihr Angebot an.
  - An 143 Haustüren kannst du klingeln, 56 Laternen aus- und einschalten und auf Bänken sitzen, bis das Leben wieder voll ist. Am Ufer stehen dafür acht neue Bänke mit Kübel.
  - Ist nichts in Reichweite, wirfst du eine leere Dose. Halten zielt, wegrutschen dreht den Blick, loslassen wirft. Drei Dosen hast du dabei, liegende hebst du wieder auf. Ein Treffer in den Kübel bringt Farbe.
- Nachtpost: Lärm lockt Wachen an. Wer eine Dose oder eine Klingel hört oder eine Laterne ausgehen sieht, geht nachsehen und kehrt danach auf seine Runde zurück. Jede Klingel und jede Laterne wirkt einmal pro Nacht. Rund um eine gelöschte Laterne ist es dunkel genug, um dich zu verstecken.
- *Klettern* (Tastatur **V**, Gamepad **LT**): Tippen greift, was vor dir liegt, und hält. Halten steigt bis ganz hinauf. Das gilt für Hauswände, Regenrohre, Stangen und Drahtseile. Auf Kisten, Mauern, Stämme und Bänke kommst du jetzt auch aus dem Stand, und aus der Aare ziehst du dich ans Ufer. Mit *Sprung* geht alles wie bisher.
- *Bücken* über dem rechten Joystick macht dasselbe wie *Tief* links und heisst im Sprint *Rutschen*, an der Wand *Los*, am Rohr *Runter*.
- Volltreffer zählt für Flow und Entdeckungen. Die Ersten Schritte zeigen die Aktionstaste einmal, auch wenn du die anderen schon kennst.

### Geändert

- *Stift* und *Schritt* stehen auf dem Telefon links neben dem Würfel.
- Im Nachtlauf heisst die alte Taste *Aktion* jetzt *Spray*. Sie sprüht und nimmt Leiter und Zug wie bisher, die neue *Aktion* daneben kann dasselbe.
- In den zwei Zeitläufen ist *Aktion* aus, und *Klettern* greift nur Hauswände, damit alte Bestzeiten vergleichbar bleiben.
- Der Hinweis an der Wand verspricht das Klettern erst, wenn die Hände wirklich hinreichen. Vorher sagt er *Näher an die Wand*.
- Mit *Links und rechts tauschen* stehen Leben, Farbe und Meldungen auf quer gehaltenen Telefonen in einer Zeile, damit die Tasten nichts verdecken.

### Behoben

- Wer von oben auf einem Kamin landete, steckte darin fest und kam nur mit *Zur letzten sicheren Stelle* wieder frei. Jetzt rutschst du zur nächsten freien Seite hinaus.
- Zündetest du in der Nacht eine zweite Laterne an, während eine Wache noch zur ersten ging oder zurücklief, konnte sie den Rückweg verlieren und den Rest der Nacht an einer Hauswand stehen.

## R17 · 2026-12-29

Neue Wege nach oben, quer und hinunter: Regenrohre, Schwungstangen und Markisen. Dazu Wachen, die nach einer Verfolgung getrennt suchen, und Hausschatten, in denen sie dich schlechter sehen. Spielstände, Sicherungsdateien, Sterne und Zeichnungen aus R16 und früher passen unverändert.

### Neu

- Regenrohre: An jedem Haus läuft mindestens eines mit gelben Schellen zum Dach. Hinauf brauchst du im Median 1,3 statt 2,0 Sekunden an der Wand daneben. Loslassen hält dich, *Tief* rutscht hinunter und bremst vor dem Boden, *Sprung* stösst dich ab, auch zur Seite. Vom Dach steigst du mit *Tief* über das Rohr. Wachen hören Klettern kaum, Rutschen weiter.
- Schwungstangen: zwei über den Gassen zwischen Gelato, Kiosk und Wohnhaus, vier hintereinander auf dem Sportplatz. Hineinspringen, Richtung halten, vorn mit *Sprung* loslassen. Es ist ein richtiges Pendel, dein Tempo beim Loslassen zählt. Drückst du zu früh, warten die Hände, bis der Schwung trägt. Wer im Fallen *Tief* hält, landet, statt zu greifen.
- Fünfzehn Markisen an Seitenwänden fangen jeden Sturz auf und werfen dich immer gleich hoch zurück. Mit gehaltenem oder rechtzeitigem *Sprung* geht es höher, bis an die Traufe, mit *Tief* bleibst du leise liegen.
- Hausschatten: Im Schatten der Häuser sehen dich die Wachen erst ab gut der halben Weite, solange du nicht rennst. Neben einer Laterne gilt er nicht. Das Radar zeigt ihn dunkel, und die Zeile daneben sagt *Im Schatten*. Es ist derselbe Schatten wie im Bild und gilt auch, wenn die Schatten in den Optionen aus sind.
- Die Karte zeigt Stangen und Markisen. Rohr, Stange und Markise zählen für Flow und Entdeckungen.

### Geändert

- Nach einer Verfolgung suchen die Wachen getrennt: Jede nimmt eine andere Hausecke in der Nähe der letzten Spur, die erste wenn möglich in deiner Laufrichtung. Am Wasser und am Stadtrand, wo keine Ecke steht, nehmen sie verschiedene Orte rund um die Spur. Vorher liefen beide an denselben Ort. Sie wissen weiterhin nur, was sie gesehen und gehört haben, und kehren danach auf ihre Runde zurück.
- Die Kamera schwenkt zur Wand, aufs Seil und zum Dach hinüber, statt in einem einzigen Bild umzuspringen.

### Behoben

- Wer an der Balkonseite eines Hauses mitten an der Wand zu klettern begann, sprang im ersten Bild um bis zu 86 Zentimeter zur Seite.
- Beim Klettern und Hangeln schaut die Kamera fest zur Wand. Wer dabei am Bild zog oder den rechten Stick bewegte, verdrehte trotzdem unbemerkt die Richtung des linken Sticks. Jetzt bleibt vorwärts vorwärts.

## R16 · 2026-12-29

Mehr Schwung: zwei Sticks auf dem Telefon, Flanken ohne Tempoverlust, Drahtseile, Schwimmen in der Aare und Wachen, denen du davonlaufen kannst. Spielstände, Sicherungsdateien, Sterne und Zeichnungen aus R15 und früher passen unverändert.

### Neu

- Zwei Sticks auf dem Telefon sind jetzt der Normalfall: links laufen, rechts umsehen, beide gleich gross und gleich hoch, die Tasten im Bogen um den rechten Daumen. Ziehen im Bild geht weiterhin, und wer mit dem Daumen von einer Taste wegrutscht, dreht damit den Blick. Abschalten lässt sich der rechte Stick unter *Optionen → Steuerung*.
- Vier Drahtseile, vom Dach auf die Insel, über die Aare und ins Wasser. Unter dem gelben Rahmen springen, um zu greifen, nochmals Sprung springt ab, Tief lässt los. Auf der Insel führt ein Turm aus Kisten zu einem davon. Die Karte zeigt alle vier.
- In der Aare schwimmst du. Bisher kostete jeder Sturz ins Wasser Leben und setzte dich zurück. Die Strömung trägt flussab, mit vollem Stick kraulst du, am Ufer steigst du aus. Im Zeitlauf gilt weiterhin die alte Regel.
- Nachtpost: Entdeckt werden beendet den Lauf nicht mehr. Die Wache rennt dir nach, und du kannst sie abhängen. Gefasst bist du erst auf Armlänge. Der Stern für *nie entdeckt* geht schon mit der Verfolgung verloren.
- Unter *Pause → Spielstand* steht, ob der Browser deinen Stand dauerhaft aufbewahrt, und du kannst ihn darum bitten.
- Der Gerätetest zeichnet zusätzlich mit halber Auflösung und nennt den Engpass: Bildpunkte oder Stadt.

### Geändert

- Überwinden: Im Sprint geht es mit vollem Tempo über Mauern, Stämme, Strohballen und Kisten, je nach Anlauf als Flanke, Katzensprung oder Seitflanke. Vorher bremste jedes Hindernis dich auf 4 bis 7 Meter je Sekunde. Jetzt gehen 78 von 79 gemessenen Fällen bis Brusthöhe, und der Verlust liegt im Median bei 3 Zentimetern.
- Die Stadt braucht auf der Grafikkarte im Mittel gut ein Viertel weniger Zeichenaufrufe, weil Bodenstücke zusammengefasst sind.

### Behoben

- Wer von der Seite unter eine Brückenrampe sprang oder im Sprung an die Kante der Insel oder eines Vorplatzes geriet, fiel durch den Boden. Jetzt ist die Kante im Flug eine Wand, und unter den Rampen kannst du durchgehen, statt aufs Deck gehoben zu werden. Die Brückenpfeiler sind fest.
- Am steilen Hang im Westen sank die Figur beim Springen in den Boden und fiel bis zu 32 Meter tief hindurch. Jetzt steht sie wieder auf, sobald die Füsse den Hang berühren.
- Wer nach einem kurzen Sprung am Rand eines Strohballens, Stamms oder einer Bank landete, konnte für immer festsitzen. Jetzt kommt man von dort immer wieder weg.
- Auf Telefonen unter 320 Punkten Breite lagen Tasten und Anzeigen übereinander.
- Konnte eine neue Bestzeit nicht gespeichert werden, galt gleich wieder die alte, im Menü und in der Sicherungsdatei. Jetzt gilt die neue, bis du die Seite schliesst, und sie wird gespeichert, sobald nach einem Lauf wieder Platz ist.
- Quer auf dem Telefon sassen die beiden Sticks ungleich hoch.
- Die Prozessorgrafik konnte Formen ohne Eckenliste nicht zeichnen und wäre am ersten Wassertropfen stehen geblieben.

## R15 · 2026-12-29

Eine Geschichte über fünf Nächte, eine Figur mit Gewicht und Blick, Stiftneigung im Atelier und ein Gerätetest für alles, was wir ohne Geräte nicht prüfen können. Spielstände, Sicherungsdateien und Zeichnungen aus R14 und früher passen unverändert, auch die Sterne.

### Neu

- Geschichte: Nia und Leo gestalten eine freie Wand am Wasser. Zu den drei bisherigen Aufträgen kommen zwei Nächte dazu. In der *Lichterkette* zündest du vier Laternen an, und jede lockt eine Streife an. Im *Morgenbild* sprühst du drei Felder, und das hört man. Die vierte Nacht öffnet nach den ersten drei, die fünfte nach der vierten.
- Die Wand steht in der Stadt und wächst mit: Skizze, Farbe, Fluss, Lichter, Morgen. Vor und nach jeder Nacht sagen Nia und Leo ein paar Worte. Zum Schluss fährt die Kamera vom Dach hinunter vor das fertige Bild.
- Die Figur schaut zu Wachen, die sie bemerken, zu Zielen in der Nähe und in die Richtung, in die sie läuft.
- Stiftneigung im Atelier: Ein flach gehaltener Stift malt breiter. Abschalten lässt sie sich unter *Optionen → Steuerung*.
- Der Gerätetest prüft neben dem Bild auch Finger, Stift, Controller und Ton, jeden Teil für sich und auch ohne Stadt. Zum Bild nennt er neu den höchsten Wert, Dreiecke, Zeichenaufrufe und die Aufbauzeit der Stadt, dazu die Bildrate aus dem Spielen selbst.

### Geändert

- Bewegung: Die Figur lehnt sich beim Anlaufen und Bremsen, legt sich in die Kurve und tritt beim Anhalten nach, statt in den Stand zu rutschen. Bei einer Wende aus dem Sprint dreht der Rumpf nicht einmal halb so schnell wie vorher, der Ruck ist weg. Wege und Tempo sind gleich geblieben.
- Aus der *Nachtpost* mit der Mappe ist die *Skizzenpost* geworden, die erste der fünf Nächte. Ihre Sterne und Bestzeiten bleiben.
- Nach dem Stromsparen kommt das flüssige Bild schneller zurück: im Mittel nach 26 statt 184 Sekunden, im schlimmsten Fall nach 36 statt 466. Gemessen an nachgestellten Geräten.

### Behoben

- Beim Klettern an Hausecken und beim Sprung an die Wand tauchten die Hände ein, im schlimmsten gemessenen Fall 28 cm tief. Jetzt bleiben sie davor.
- Die Bauprüfung lehnt Funktionsnamen ab, die in zwei Modulen vorkommen. Der zweite hätte den ersten still ersetzt.

## R14 · 2026-12-29

Neue Aufträge, Wachen, die sich absprechen, Klettern mit festen Griffen, ein Atelier mit Vorlagen und zuschaltbare Musik. Spielstände, Sicherungsdateien und Zeichnungen aus R13.1 und früher passen unverändert. Sicherungsdateien aus R14 enthalten zusätzlich die Sterne der Aufträge, Zeichnungen liest auch R13.1.

### Neu

- Zwei neue Nachtaufträge neben der Nachtpost: In der *Farbrunde* sammelst du drei Dosen ein, bei der *Dachpost* trägst du Post über die Dächer in vier Briefkästen. Jeder Auftrag gibt bis zu drei Sterne: zugestellt, nie entdeckt, in der Zielzeit. Sterne und Bestzeiten bleiben.
- Wachen rufen sich. Eine Wache, die dich sicher gesehen hat, greift zum Funk. Das siehst du als Wellen über ihr, du hörst es, und du kannst den Ruf abwenden, indem du aus ihrem Blick verschwindest. Es kommt höchstens eine zweite Wache, nur aus der Nähe und nur bis zur Stelle, an der du zuletzt gesehen wurdest. Danach ist eine Weile Ruhe.
- Acht Vorlagen im Atelier unter *Projekte → Vorlagen*: Aareblitz, Aare, Aarewelle, Krone, Dose, Dachkatze, Reiher und Dächer. Jede besteht aus gewöhnlichen Strichen auf vier Ebenen.
- Stiftdruck in drei Kennlinien: weich, normal, fest. *Normal* entspricht genau der bisherigen. Für Finger und Maus gibt es die Linie *lebendig*: Langsam wird dick, schnell wird dünn, am Ende läuft der Strich aus.
- Musik unter *Optionen → Ton & Spiel*, anfangs aus. Sie wird im Browser gerechnet, ohne Dateien. Im Stehen spielen nur Fläche und Glocken, beim Gehen kommt der Bass dazu, beim Laufen die Trommeln, im Flow eine Melodie. Nachts bleibt sie dunkel und leise und tritt zurück, wenn dich eine Wache bemerkt.

### Geändert

- Klettern: Hände und Füsse greifen feste Punkte an Wand, Balkon und Dachkante und bleiben dort, bis sie nachfassen. Vorher glitten sie über die Wand. Das gilt auch beim Hangeln und beim Hochziehen. Wege und Tempo sind gleich geblieben.
- Die Stadt entsteht schon im Menü, in Schritten von wenigen Millisekunden. *Stadt erkunden* dauert auf dem Prüfrechner danach rund 25 ms statt knapp einer Sekunde. Wer sofort klickt, sieht einen echten Fortschritt statt eines eingefrorenen Bildes. Die Geometrie ist bis auf die letzte Zahl dieselbe wie in R13.1.
- Klang neu abgestimmt, nach Messung: Alles ist rund 10 dB lauter. Sprung, Ausweichen und Zurücksetzen lagen so tief, dass kleine Lautsprecher sie kaum wiedergeben, jetzt haben sie Obertöne. Die Sprühdose übertönt die Schritte nicht mehr, der Warnton der Wachen geht am Ufer nicht mehr im Fluss unter.
- Lädst du eine ältere Sicherungsdatei, die noch keine goldenen Dosen oder Sterne kennt, steht vor dem Ersetzen *0 / 12* und *0 / 9* da. Vorher fehlte die Angabe einfach.

### Behoben

- Atelier: Wer den Stift leicht aufsetzte und dann zudrückte, bekam trotzdem nur einen dünnen Punkt. Beim Abheben konnte am Ende ein Klecks in voller Breite entstehen.
- Spielstand, drei Lücken aus einer Fremdprüfung: Ist der Speicher voll, ersetzt das Spiel erst, nachdem du die eben gesicherte Datei zurückgelesen hast. Ändert sich dein Stand, während eine Datei gelesen wird, bricht es ab. Eine unvollständige Sicherung gilt nicht mehr als Absicherung.
- Mit der Einstellung *Laut* konnten viele gleichzeitige Geräusche übersteuern.

## R13.1 · 2026-12-29

Flüssiger auf schwächeren Geräten, freie Sicht an der Wand und ein sanfter Einstieg. Spielstände und Sicherungsdateien aus R13 und früher passen unverändert.

### Neu

- Erste Schritte in der Stadt: laufen, umsehen, sprayen, springen, sprinten, klettern, goldene Dose. Eine Zeile nach der andern, jede verschwindet, sobald du den Griff kannst. Wer schon gespielt hat, sieht sie nicht. Unter *Optionen → Ton & Spiel* schaltest du sie aus oder beginnst von vorn.
- Gerätetest unter *Optionen → Grafik*: misst in der Stadt, wie lange ein Bild auf deinem Gerät in jeder Stufe dauert, und empfiehlt eine. Das Ergebnis lässt sich kopieren.
- Bildrate wählbar: automatisch (Telefone mit 120 Bildern zeichnen 60, das schont den Akku), wie der Schirm oder höchstens 30. Auf Wunsch steht sie oben links.

### Geändert

- Die Automatik zielt auf 60 Bilder je Sekunde statt auf 22. Sie nimmt nacheinander Leuchten, Auflösung und Schatten zurück, prüft jeden Schritt und macht ihn rückgängig, wenn er nichts bringt. Geht das Licht aus, bleibt es eine Weile aus, statt zu flackern, und bekommt später wieder eine Gelegenheit. Endet der Stromsparmodus, merkt sie es. Was hält, gilt auch beim nächsten Start.
- Mit einem Gamepad nennen die Hinweise dessen Tasten.
- Alle Texturen der Stadt gehen beim Aufbau an die Grafikkarte, nicht erst beim ersten Hinsehen.

### Behoben

- Mit dem Rücken zur Wand fuhr die Kamera in die Figur, in fast jeder zweiten Blickrichtung war sie nicht zu sehen. Jetzt bleibt die Kamera stehen und das Haus im Weg wird ausgeblendet.
- Ein kurzer Sprung beim Hinaufsprinten liess die Figur durchs Dach ins Haus fallen, aus dem sie nicht mehr herauskam. Jetzt landet sie auf dem Dach.
- Der weiche Schatten um die Häuser folgt dem Gelände. Am Hang schwebte er bis zu zwei Meter über dem Boden und legte dunkle Flecken auf die Fassaden.

## R13 · 2026-12-29

Neue Oberfläche, Licht und Schatten, eine Kamera, die mitgeht, und zwei neue Anreize in der Stadt. Spielstände aus R11.1, R12.1 und R12.3 passen unverändert. Eine Sicherungsdatei aus R13 enthält zusätzlich die goldenen Dosen.

### Neu

- Licht: Häuser, Bäume und die Figur werfen Schatten, Laternen erhellen ihre Umgebung, das Wasser bewegt sich und spiegelt den Himmel, Wolken und Sterne stehen darüber, Neon und Fenster leuchten. Unter *Optionen → Grafik* wählst du die Stufe. Der Prozessor und Geräte, die nur WebGL 1 können, zeichnen wie bisher ohne diese Effekte.
- Flow: Verschiedene Manöver in Folge ergeben eine Kette mit Farbe, Leben und Energy als Lohn. Ein Manöver zählt erst wieder, wenn drei andere dazwischen lagen. In Zeitläufen gibt es keinen Flow, in der Nachtpost keinen Lohn.
- Zwölf goldene Dosen auf Dächern, Stapeln und Inseln. Der Kompass zeigt zur nächsten.
- *Weiterspielen* setzt dich dort ab, wo du aufgehört hast. Das Menü zeigt deinen Stand.
- Die Kamera schwenkt hinter die Figur, wenn du dich eine gute Sekunde lang nicht umsiehst. Läufst du auf sie zu, bleibt sie stehen, ebenso in Zeitläufen, in der Luft und auf Dächern. Abschaltbar.
- Touch: Der Laufstick kommt zum Daumen, Ziehen auf der anderen Seite dreht den Blick. Die Tasten liegen im Bogen um einen grossen Sprungknopf. Den zweiten Stick gibt es auf Wunsch.
- Stadtkarte in voller Bildschirmschärfe. Orte und Tore lassen sich antippen.
- Optionen in vier Bereichen, dazu *Grosse Anzeige* und *Vibration*.
- Sportplatz mit Rasen, Linien und Laufbahn, Gärten mit Beeten, Fenster am Kraftwerk.

### Geändert

- Menü, Spielanzeige, Pause und Fenster sind neu gestaltet. Leben und Farbe stehen als Balken da, Tasten als Tastenkappen.
- Die Taste F richtet die Kamera hinter die Figur. *Sicherer Ort* behält die Blickrichtung.

### Behoben

- Die Nachtpost öffnete sich aus dem Hauptmenü vor schwarzem Grund.
- Auf Telefonen im Querformat waren Pause und Training teils abgeschnitten.

## R12.3 · 2026-12-29

Berichtigt Fehler aus R12.1 und schliesst bekannte Lücken. Spielstände aus R11.1 und R12.1 passen unverändert. R12.2 war eine Prüffassung ohne Veröffentlichung. Ihr dreispaltiges Protokoll und ihre Prüfung der gesicherten Datei sind hier übernommen und ergänzt.

### Behoben

- Spielstand laden: Nach einem Abbruch konnte der nächste Start in R12.1 eine spätere Änderung aus einem anderen Tab überschreiben. Jetzt merkt sich das Spiel alten und neuen Wert. Passt der Stand zu keinem von beiden, ändert es nichts und lässt dich entscheiden.
- Bleibt ein Abbruch unklar, sicherst du die Rohdaten, prüfst die Datei und behältst den jetzigen Stand oder lädst einen gesicherten. So kommst du aus jeder Sperre wieder heraus.
- Passen alter und neuer Stand nicht zugleich in den Speicher, lädt das Spiel erst ohne Absicherung, nachdem du den alten als Datei gesichert hast.
- Eine schnellere Bestzeit aus einem anderen Tab wird nicht mehr durch eine langsamere ersetzt.
- Beim Rutschen über Dachschrägen legt sich die Figur in die Schräge. Vorher schwebten die Füsse bis zu 42 cm darüber oder steckten im Dach.
- Nach dem Setzen eines Tags sprang die Figur in R12.1 für zwei Bilder bis zu einem halben Meter zurück, und die Kamera zeigte das fertige Bild nicht mehr.
- Neben niedrigen Kanten stand ein Fuss auf ebenem Boden um bis zu 40 Grad schief. Am Dachrand liegen die Sohlen jetzt auch an.
- Unterbricht ein Anruf den Ton, während das Spiel sichtbar bleibt, kommt er mit der nächsten Eingabe wieder.
- Schaltest du den Ton nach einer Landung ein, hörst du keinen verspäteten Aufprall mehr.
- Zeigt der Bildschirm nur 30 Bilder je Sekunde, etwa beim Stromsparen, bleibt das Bild nach einem Hänger nicht mehr unscharf. Nach einem Wechsel der Grafikart fängt die Auflösung wieder voll an.
- Im Atelier übernimmt die Maus, auch wenn der Stift der Tastatur noch unten ist.
- Das Kraftwerk und zwei Sporthallen schwebten bis zu 1,5 m über dem Boden. Jetzt stehen sie auf Fundamenten, und durch die Betonblöcke am Kraftwerk läuft niemand mehr hindurch.

## R12.1 · 2026-12-29

Ruhigeres Bild, sicherer Stand, Ton und besser geschützte Spielstände. Spielstände aus R11.1 passen unverändert. R12 war eine Prüffassung ohne Veröffentlichung, ihre Härtung des Spielstands ist hier enthalten.

### Neu

- Ton: Schritte je nach Untergrund, Landung, Sprühdose, Fluss, Wind und Stadt. Deine Schritte klingen so laut, wie die Wachen sie hören, und du hörst die Schritte der Wachen aus ihrer Richtung. In den Optionen stellst du die Lautstärke ein. Ohne Ton spielt sich alles gleich.
- Das Blatt im Atelier lässt sich ganz mit der Tastatur bedienen: Pfeile, Leertaste, Umschalt für kleine Schritte.
- Nachtpost: Ist der direkte Weg zur letzten Spur versperrt, geht eine Wache um das Hindernis herum. Sie sucht dabei weder länger noch weiter als vorher.

### Behoben

- Auf Bildschirmen mit 75, 90, 144 oder 165 Hz ruckelte die Bewegung, weil manche Bilder zwei Schritte zeigten und andere keinen. Jetzt ist jeder Schritt gleich gross. Auch die Wachen gehen flüssig statt in 20 Sprüngen je Sekunde.
- Auf sehr langsamen Geräten blieb die adaptive Auflösung auf dem höchsten Wert stehen, also genau dort, wo sie am meisten hilft. Sie springt ausserdem nicht mehr dauernd zwischen zwei Grössen.
- Spielstand laden: Hat inzwischen ein anderer Tab gespeichert, ersetzt das Spiel nichts mehr. Brichst du eine neue Dateiauswahl ab, verschwindet auch die alte Vorschau.
- Bricht der Browser mitten im Laden einer Datei ab, stellt der nächste Start den alten Stand her. Vorher blieb eine Mischung aus beiden zurück.
- Ein zweiter unlesbarer Stand verdrängt die Sicherung des ersten nicht mehr. Auch eine beschädigte Liste der Entdeckungen oder Vorräte wird jetzt als Rohtext gesichert.
- Auf Dachschrägen steckten die Füsse im Dach. Jetzt stehen beide Sohlen auf den Ziegeln.

## R11.1 · 2026-12-29

Erste öffentliche Fassung. Sie härtet R11.

### Neu

- *Info & Lizenzen* und ein Vollbildknopf im Hauptmenü. Den Knopf siehst du nur, wenn dein Browser Vollbild kann.
- Das Hauptmenü und die Dialoge lassen sich mit den Pfeiltasten bedienen.
- Ist JavaScript ausgeschaltet, sagt das Spiel das jetzt, statt leer zu bleiben.

### Behoben

- Ein beschädigter Spielstand wird nicht mehr überschrieben, sondern als Sicherung aufgehoben.
- Ist das Spiel in zwei Tabs offen, überschreibt der ältere Tab nicht mehr den neueren Stand.
- Scheitert das Laden einer Spielstanddatei am vollen Speicher, kommt der alte Stand zurück. Gelingt das nicht ganz, sagt dir das Spiel, was zu tun ist.
- Eine abgefederte Landung ist für die Wachen jetzt leiser als eine normale. Vorher war es umgekehrt.
- Am Kraftwerk verdeckte eine Tafel die halbe Kamera.
- Sehr dichte Zeichnungen halten den Start der Stadt nicht mehr auf.
- Geschlichen wird nur noch mit **C**. Die linke Strg-Taste entfällt, weil sie zusammen mit **W** in vielen Browsern den Tab schliesst.

### Sicherheit

- Auch die Gestaltung ist jetzt per Prüfsumme festgelegt, und Abrufe per Skript sind in der Datei untersagt.

## Frühere Fassungen

Diese Fassungen entstanden vor der Veröffentlichung und liegen hier nicht als Datei.

| Fassung | Neu |
|---|---|
| **R11** · Griffe und Streifen | Die Hände greifen an der sichtbaren Dachkante. Wachen gehen einer Spur nach, suchen und kehren zurück. Nias Funk schlägt einen Weg vor. Ist der Ausstieg aufs Dach versperrt, hangelst du weiter. |
| **R10** · Nachtpost | Auftrag von Nia zu Leo, Wachen mit Blick und Gehör, weiche Landung, Hürden und Gartenmauern. |
| **R9** · Spraytour | Vier Tore mit Radar und Wegweisern, Plakat als Bild, Spielstand als Datei, ohne Position und Optionen. |
| **R8** · Uferlauf | Zwei Zeitläufe, Gruppen im Atelier, gesetzte Tags nachträglich bearbeiten, Grafikstufen. |
| **R7** · Atelier | Vier Ebenen, Auswahl, Zoom, Beispielprojekt. |
| **R6** · Mimik | Neues Gesicht mit Blinzeln und Zwinkern, sechs Projektplätze, Zeichnung als Datei. |
| **R5** · Skizzenbuch | Zwei Steuersticks, eigene Tags zeichnen und in der Welt setzen. |
| **R4** · Wildstyle | Originalgraffiti auf vier Rolltoren, Farbvorrat, Burger und Energy-Drink. |
| **R3** · Uferstadt | Die begehbare Stadt an der Aare mit 145 Häusern, Klettern an Fassaden, Stadtkarte. |
| **R2** · Nachtlauf | Zwei vollständige Routen über die Dächer mit Lernstopps, Darstellung auch ohne WebGL. |
| **R1** · Bewegungen | Die Figur in 3D, die Dachstrecke mit acht Abschnitten und das 3D-Studio. |
