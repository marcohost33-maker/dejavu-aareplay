// Gegenprobe: baut auf einer Kopie je einen Fehler ein. Der zustaendige Test muss mit einer
// verletzten Zusicherung rot werden, der Nachbartest muss gruen bleiben. Absturz, Zeitueberschreitung
// und nicht gelaufene Tests zaehlen als ungueltig. Eine unveraenderte Kontrolle muss ganz gruen sein.
//   node tests/gegenprobe.mjs                 alles
//   DVA_TEIL=1/3 node tests/gegenprobe.mjs    erster von drei gleich grossen Teilen (beliebig teilbar)
//   DVA_NUR=text                              nur Faelle, deren Name den Text enthaelt
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, symlinkSync, unlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const WURZEL = fileURLToPath(new URL('..', import.meta.url));
const PYTHON = process.env.PYTHON ? [process.env.PYTHON] : process.platform === 'win32' ? ['py', '-3.12'] : ['python3'];
const M = 'tests/module/', H = 'tests/haertung.test.mjs', B = 'tests/browser.test.mjs', S = 'tests/sicherung.test.mjs', O = 'tests/oberflaeche.test.mjs';

// [Name, Datei in quelle/, alt, neu, Testdatei, zustaendiger Test, Nachbartest]
const RECHNEN = [
  ['Griff ohne Hindernispruefung', 'roam.js', ' return !blockTown(x,z,y,1.93,.22,false,w.h)\n}\nfunction canPull11', ' return true\n}\nfunction canPull11', M + 'test_obstacles.mjs', 'Hindernis am Griff: abgewiesen, seitlich umgangen, dann aufs Dach', 'Weiche Landung nur mit bewusstem Tief'],
  ['Schleichen federt die Landung ab', 'roam.js', 'if(!p.ground&&p.vy< -2&&low&&!i.softLow&&!p.wasLow10)', 'if(!p.ground&&p.vy< -2&&low&&!p.wasLow10)', M + 'test_obstacles.mjs', 'Weiche Landung nur mit bewusstem Tief', 'Hindernis am Griff: abgewiesen, seitlich umgangen, dann aufs Dach'],
  ['Gruppendrehung rundet immer neu', 'atelier.js', ' for(let l of output)precise10.set(l,state);\n', '', M + 'test_precision.mjs', 'Atelier: wiederholtes Drehen und Skalieren verschiebt keinen Punkt', 'Gegenprobe: das Verfahren aus R9 verschiebt Punkte'],
  ['Spaetsprung ohne Frist', 'course.js', 'p.coy=max(0,p.coy-H)', 'p.coy=p.coy', M + 'test_physics.mjs', 'Physik: Kein Spaetsprung nach 14 Takten', 'Physik: Spaetsprung nach 8 Takten'],
  ['Umgekehrte Hysterese am Stick', 'pads.js', "(old==='quiet'?.36:.30)", "(old==='quiet'?.30:.36)", M + 'test_analog.mjs', 'Stick: 72 Richtungen, Totzone, stetiges Tempo, Hysterese', null],
  ['Wegstuecke ohne Hindernispruefung', 'trail.js', "if(!segment9(p,{x,z},p===from?.28:.41))return;", '', M + 'test_graph.mjs', 'Wegsuche: alle Torpaare, Dach und Rueckkehr, Nachschub', null],
  ['Weiche Landung laut wie Rutsche', 'watch.js', 'p.slide&&!p.hush?6.8:p.hush?p.land>.06?2:.65:', 'p.slide?6.8:', M + 'test_landung.mjs', 'Weiche Landung ist fuer Wachen nie lauter und nie laenger hoerbar als eine normale'],
  ['Kamera uebersieht die Tafeln', 'roam.js', '}else if(h.box&&(cam||!h.view)&&dx<', '}else if(h.box&&!h.view&&dx<', M + 'test_camera.mjs', 'Kamera am Kraftwerk: keine Tafel zwischen Bild und Figur', 'Kamera bleibt in beiden Innenraumhaeusern ausserhalb der Waende'],
  ['Richtlinie erlaubt Netzverbindungen', 'index.html', "connect-src 'none'", 'connect-src https:', M + 'test_pruefen.mjs', 'Die ausgelieferte Datei besteht alle Pruefungen', 'Pruefwerkzeug erkennt: erlaubtes eval'],
  ['Netzadresse im Code', 'play.js', 'let repaint=true,', "const spur='https://example.org/z';let repaint=true,", M + 'test_pruefen.mjs', 'Die ausgelieferte Datei besteht alle Pruefungen', 'Pruefwerkzeug erkennt: fremde Adresse'],
  ['Menue nennt eine andere Fassung', 'index.html', 'R14</span>', 'R11</span>', M + 'test_pruefen.mjs', 'Die ausgelieferte Datei besteht alle Pruefungen', 'Pruefwerkzeug erkennt: erlaubtes eval'],
  ['Kette zaehlt Wiederholungen', 'flow.js', ' if(f.past.includes(name))return;\n', '', M + 'test_gold.mjs', 'Flow: nur Abwechslung zaehlt, die Frist laeuft am Boden, Lohn kommt in Stufen', 'Taten: gueltige Staende kommen zurueck, kaputte bleiben als Rohtext erhalten'],
  ['Goldene Dose durch die Decke', 'flow.js', '||p.y<c.y-.6', '', M + 'test_gold.mjs', 'Jede goldene Dose ist mit Spieleingaben erreichbar', 'Taten: gueltige Staende kommen zurueck, kaputte bleiben als Rohtext erhalten'],
  ['Hochzug zaehlt nicht', 'flow.js', "if(f.mode==='pull'&&!p.mode)", "if(f.mode==='zug'&&!p.mode)", M + 'test_gold.mjs', 'Flow entsteht aus echten Manoevern: Rutschen, Weitsprung, Hochzug, Dachsprung', 'Taten: gueltige Staende kommen zurueck, kaputte bleiben als Rohtext erhalten'],
  ['Halbe Drehung kostet alle Dosen', 'flow.js', 'abs(s[3])<=3.142', 'abs(s[3])<=PI', M + 'test_gold.mjs', 'Taten: gueltige Staende kommen zurueck, kaputte bleiben als Rohtext erhalten', 'Jede goldene Dose ist mit Spieleingaben erreichbar'],
  ['Versetzen verschluckt den Rekord', 'roam.js', "if(typeof endFlow13==='function')endFlow13();", '', M + 'test_gold.mjs', 'Flow: nur Abwechslung zaehlt, die Frist laeuft am Boden, Lohn kommt in Stufen', 'Taten: gueltige Staende kommen zurueck, kaputte bleiben als Rohtext erhalten'],
  ['Loslassen zaehlt als Weitsprung', 'flow.js', ' if(f.mode&&!p.mode&&!p.ground){f.x=p.x;f.s=p.s}\n', '', M + 'test_gold.mjs', 'Hangeln und Loslassen ist kein Weitsprung', 'Taten: gueltige Staende kommen zurueck, kaputte bleiben als Rohtext erhalten'],
  ['Regler gibt bei langen Bildern auf', 'pace.js', "mode!=='game'||dt<=0||document.hidden", "mode!=='game'||dt<=0||dt>.115||document.hidden", M + 'test_regler.mjs', 'Regler: sehr langsame Bilder senken schneller, ein einzelner Haenger senkt nichts', 'Bildrate: Telefone zeichnen hoechstens rund 60 Bilder, auf Wunsch 30, am Schirm mit 60 oder 90 faellt keines aus'],
  ['Regler lernt nichts aus dem Rueckschritt', 'pace.js', 'patience=min(90,patience*2);', 'patience=4;', M + 'test_regler.mjs', 'Regler: kein Flackern, Schatten gehen hoechstens einmal probeweise an, freie Leistung wird genutzt', 'Geraetetest: Empfehlung laesst dem Spiel ein Viertel der Zeit'],
  ['Zwischenbild zeigt den rohen Takt', 'glide.js', 'glide.share=clamp(left/H)', 'glide.share=1', M + 'test_gleiten.mjs', 'Zwischenbilder: gleichmaessig bei 60 bis 240 Hz, nie voraus, Rechnung unveraendert', null],
  ['Zwischenbild gleitet ueber die Karte', 'glide.js', 'b[2]-a[2])>.5){show();return}', 'b[2]-a[2])>500){show();return}', M + 'test_gleiten.mjs', 'Zwischenbilder: kein Hineingleiten nach Rueckkehr, Sprung ueber die Karte oder halber Drehung', 'Zwischenbilder: gleichmaessig bei 60 bis 240 Hz, nie voraus, Rechnung unveraendert'],
  ['Wachen springen von Gedanke zu Gedanke', 'glide.js', 'clamp((ticks%6+glide.share)/6)', '1', M + 'test_gleiten.mjs', 'Zwischenbilder: Wachen gehen gleichmaessig statt in 20 Spruengen je Sekunde', 'Zwischenbilder: gleichmaessig bei 60 bis 240 Hz, nie voraus, Rechnung unveraendert'],
  ['Fuesse stecken im Dach', 'hero.js', '  if(!height)return;\n  let able=', '  return;\n  let able=', M + 'test_stand.mjs', 'Fuesse stehen auf Dachschraegen, eben bleibt alles wie zuvor', null],
  ['Wache bleibt am Hindernis stehen', 'watch.js', 'if(investigate&&!g.seen)detour10(g);', '', M + 'test_umweg.mjs', 'Wache sucht um das Hindernis herum, kennt nur die letzte Spur und findet zurueck', null],
  ['Neustart ueberschreibt eine spaetere fremde Aenderung', 'ink.js', '||now!==v&&(size===2||now!==w))', ')', M + 'test_wechsel.mjs', 'Eine spätere fremde Änderung bleibt bei einem Neustart stehen', 'Regulärer Wechsel und erneuter Aufruf ohne Änderungen'],
  ['Offenes Protokoll wird verdraengt', 'save.js', 'return s.getItem(journal12)!==null&&!free(journal12)||', 'return ', M + 'test_wechsel.mjs', 'Ein noch ausstehender Wechsel darf nicht verdrängt werden', 'Regulärer Wechsel und erneuter Aufruf ohne Änderungen'],
  ['Speichern trotz ungeklaertem Wechsel', 'ink.js', '&&localStorage.getItem(journal12)===null}', '}', M + 'test_wechsel.mjs', 'Fehlgeschlagene Rücknahme sperrt auch automatische Speicherungen', 'Regulärer Wechsel und erneuter Aufruf ohne Änderungen'],
  ['Doppelte Ziele erlaubt', 'ink.js', 'new Set(l.map(a=>a[0])).size!==l.length', 'false', M + 'test_wechsel.mjs', 'Doppelte Ziele werden vor der ersten Änderung abgewiesen', 'Regulärer Wechsel und erneuter Aufruf ohne Änderungen'],
  ['Rohsicherung als Ziel erlaubt', 'ink.js', 'targets12.has(a[0])&&a.slice', 'a.slice', M + 'test_wechsel.mjs', 'Rohsicherungen sind keine Spielstandziele', 'Regulärer Wechsel und erneuter Aufruf ohne Änderungen'],
  ['Leeres Protokoll sperrt', 'ink.js', "if(raw==='[]')", "if(raw==='[ ]')", M + 'test_wechsel.mjs', 'Leeres Protokoll aus R12.1 sperrt nichts', 'Regulärer Wechsel und erneuter Aufruf ohne Änderungen'],
  ['Rutschen bleibt waagrecht', 'hero.js', 'if(slide){', 'if(false){', M + 'test_stand.mjs', 'Fuesse stehen auf Dachschraegen, eben bleibt alles wie zuvor', null],
  ['Betonbloecke am Kraftwerk durchlaessig', 'roam.js', 'for(let k=0;k<5;k++)for(let z of [17,47])put', 'for(let k=0;k<0;k++)for(let z of [17,47])put', M + 'test_camera.mjs', 'Kein Haus schwebt, am Kraftwerk sind die Betonbloecke fest', 'Kamera am Kraftwerk: keine Tafel zwischen Bild und Figur'],
  ['Bordstein gilt als Schraege', 'hero.js', 'p*q>0?abs(p)<abs(q)?p:q:0', '(p+q)/2', M + 'test_stand.mjs', 'Bordsteine kippen keinen Fuss, am Dachrand liegt er an', null],
  ['Bei 30 Hz bleibt das Bild unscharf', 'pace.js', 'if(r>=0)setRung13(r);', '', M + 'test_regler.mjs', 'Regler: ein Schirm mit 30 Bildern oder ein bremsender Prozessor kostet kein Bild', 'Bildrate: Telefone zeichnen hoechstens rund 60 Bilder, auf Wunsch 30, am Schirm mit 60 oder 90 faellt keines aus'],
  ['Schatten gehen dauernd an und aus', 'pace.js', 'p.top=l.findIndex(r=>r[0]===light);', 'p.top=0;', M + 'test_regler.mjs', 'Regler: kein Flackern, Schatten gehen hoechstens einmal probeweise an, freie Leistung wird genutzt', 'Geraetetest: Empfehlung laesst dem Spiel ein Viertel der Zeit'],
  ['Telefon zeichnet 120 Bilder', 'pace.js', "rate13==='auto'&&mobile?10.4:0", '0', M + 'test_regler.mjs', 'Bildrate: Telefone zeichnen hoechstens rund 60 Bilder, auf Wunsch 30, am Schirm mit 60 oder 90 faellt keines aus', 'Geraetetest: Empfehlung laesst dem Spiel ein Viertel der Zeit'],
  ['Geraetetest empfiehlt zu viel', 'pace.js', 'if(t<=12)best=i', 'if(t<=17)best=i', M + 'test_regler.mjs', 'Geraetetest: Empfehlung laesst dem Spiel ein Viertel der Zeit', 'Bildrate: Telefone zeichnen hoechstens rund 60 Bilder, auf Wunsch 30, am Schirm mit 60 oder 90 faellt keines aus'],
  ['Sprung am Dach versinkt im Haus', 'roam.js', '&&(p.vy<=0||steep)&&', '&&p.vy<=0&&', M + 'test_roof.mjs', 'Kurzer Sprung beim Hinaufsprinten landet auf dem Dach, nicht im Haus', 'Giebelsprung gelingt aus zehn Anlauflaengen'],
  ['Kamera klebt zwischen einem und zwei Metern', 'roam.js', '(h,h===town.cut?3:2.6)', '(h,h===town.cut?1.6:1.15)', M + 'test_camera.mjs', 'In jedem Abstand von der Wand bleibt die Kamera weit genug weg und springt nicht', 'Kein Haus schwebt, am Kraftwerk sind die Betonbloecke fest'],
  ['Kraftwerk faellt aus dem Bild', 'roam.js', 'h.solid&&!h.base&&d>0', 'h.solid&&d>0', M + 'test_camera.mjs', 'In jedem Abstand von der Wand bleibt die Kamera weit genug weg und springt nicht', 'Kein Haus schwebt, am Kraftwerk sind die Betonbloecke fest'],
  ['Nach dem Stromsparen bleiben 30 Bilder', 'pace.js', '(p.again-=spent)<=0', '(p.again-=spent)<=-1e9', M + 'test_regler.mjs', 'Regler: nach dem Stromsparen kommt das fluessige Bild von selbst zurueck, nach einer Pause sofort', 'Geraetetest: Empfehlung laesst dem Spiel ein Viertel der Zeit'],
  ['Pause verraet den Schirm nicht', 'pace.js', 'if(p.idle>20)', 'if(p.idle>2e6)', M + 'test_regler.mjs', 'Regler: nach dem Stromsparen kommt das fluessige Bild von selbst zurueck, nach einer Pause sofort', 'Geraetetest: Empfehlung laesst dem Spiel ein Viertel der Zeit'],
  ['Stoerung kostet das Licht fuer immer', 'pace.js', 'if(p.top&&(p.dark-=spent)<=0)p.top=0;', '', M + 'test_regler.mjs', 'Regler: wechselnde Last laesst das Licht nicht flackern, eine kurze Stoerung kostet es nicht fuer immer', 'Geraetetest: Empfehlung laesst dem Spiel ein Viertel der Zeit'],
  ['Kamera faehrt an der Wand in die Figur', 'roam.js', '&&d>0&&d<reach', '&&d>99&&d<reach', M + 'test_camera.mjs', 'Mit dem Ruecken zur Wand bleibt die Figur im Bild, das Haus im Weg macht Platz', 'Kein Haus schwebt, am Kraftwerk sind die Betonbloecke fest'],
  ['Kraftwerk schwebt', 'aare.js', 'box(x,-4,z,119,9,17,', 'box(x,.5,z,119,4.5,17,', M + 'test_camera.mjs', 'Kein Haus schwebt, am Kraftwerk sind die Betonbloecke fest', 'Kamera am Kraftwerk: keine Tafel zwischen Bild und Figur'],
  ['Hand rutscht beim Halten', 'climb.js', 'return {y:at+go*lap-way,', 'return {y:at+go*lap-way*.98,', M + 'test_klettern.mjs', 'Klettern: Haende und Fuesse halten feste Punkte an Wand, Balkon und Dachkante, kein Gelenk springt', 'Klettern: der Weg der Figur ist derselbe wie ohne Zeichnung'],
  ['Gelenke springen', 'climb.js', 'if(turn>30*dt)', 'if(turn>3000*dt)', M + 'test_klettern.mjs', 'Klettern: Haende und Fuesse halten feste Punkte an Wand, Balkon und Dachkante, kein Gelenk springt', 'Klettern: der Weg der Figur ist derselbe wie ohne Zeichnung'],
  ['Klettern ohne Hoehe teilt durch null', 'climb.js', 'lap=climbs?rise/max(1,Math.round(rise/wall14.stride)):1', 'lap=rise/max(1,Math.round(rise/wall14.stride))', M + 'test_klettern.mjs', 'Klettern: auch ohne Hoehenunterschied und an der flachen Kante des Dachlaufs hat jede Haltung Zahlen', 'Klettern: der Weg der Figur ist derselbe wie ohne Zeichnung'],
  ['Funkruf ohne Vorlauf', 'jobs.js', 'if(c.t<call14.takes)continue;', '', M + 'test_auftraege.mjs', 'Funkruf: braucht Sicht und Zeit, bricht ab, nennt nur den letzten Ort, macht niemanden schneller sicher', 'Sterne: bleiben je Auftrag die besten, auch neben einem anderen Fenster, und kaputte Staende werden aufgehoben'],
  ['Funkruf laesst sich nicht abbrechen', 'jobs.js', 'if(c.gap>call14.gap)', 'if(c.gap>99)', M + 'test_auftraege.mjs', 'Funkruf: braucht Sicht und Zeit, bricht ab, nennt nur den letzten Ort, macht niemanden schneller sicher', 'Sterne: bleiben je Auftrag die besten, auch neben einem anderen Fenster, und kaputte Staende werden aufgehoben'],
  ['Gerufene kennt den wahren Ort', 'jobs.js', '  const c=g.call;\n', '  const c=g.call;if(g.order){g.lastX=P.x;g.lastZ=-P.s;g.way=g.look=null}\n', M + 'test_auftraege.mjs', 'Funkruf: braucht Sicht und Zeit, bricht ab, nennt nur den letzten Ort, macht niemanden schneller sicher', 'Sterne: bleiben je Auftrag die besten, auch neben einem anderen Fenster, und kaputte Staende werden aufgehoben'],
  ['Funkende Wache wird nicht sicherer', 'watch.js', '  g.level=g.seen?min(1,g.level+dt*gain)', '  if(g.call)gain=0;g.level=g.seen?min(1,g.level+dt*gain)', M + 'test_auftraege.mjs', 'Funkruf: braucht Sicht und Zeit, bricht ab, nennt nur den letzten Ort, macht niemanden schneller sicher', 'Sterne: bleiben je Auftrag die besten, auch neben einem anderen Fenster, und kaputte Staende werden aufgehoben'],
  ['Rufe ohne Pause', 'jobs.js', 'g.call=null;n.hush14=call14.pause;', 'g.call=null;n.hush14=0;', M + 'test_auftraege.mjs', 'Funkruf: braucht Sicht und Zeit, bricht ab, nennt nur den letzten Ort, macht niemanden schneller sicher', 'Sterne: bleiben je Auftrag die besten, auch neben einem anderen Fenster, und kaputte Staende werden aufgehoben'],
  ['Rueckkehr unter das Dach', 'jobs.js', 'q.roof?100:town.map.ground(q.x,q.z)+1.2', 'town.map.ground(q.x,q.z)+1.2', M + 'test_auftraege.mjs', 'Auftraege: jeder ist zu Ende spielbar, fehlerfrei und mit allen Sternen, Kontrollpunkte sind sicher', 'Sterne: bleiben je Auftrag die besten, auch neben einem anderen Fenster, und kaputte Staende werden aufgehoben'],
  ['Dose meldet sich dauernd', 'jobs.js', "findIndex((q,i)=>!((n.got||0)>>i&1)&&there14(q))", "findIndex((q,i)=>there14(q))", M + 'test_auftraege.mjs', 'Auftraege: jeder ist zu Ende spielbar, fehlerfrei und mit allen Sternen, Kontrollpunkte sind sicher', 'Sterne: bleiben je Auftrag die besten, auch neben einem anderen Fenster, und kaputte Staende werden aufgehoben'],
  ['Schlechterer Lauf ueberschreibt den besseren', 'jobs.js', '[min(a[0],b[0]),a[1]|b[1]]', '[b[0],a[1]|b[1]]', M + 'test_auftraege.mjs', 'Sterne: bleiben je Auftrag die besten, auch neben einem anderen Fenster, und kaputte Staende werden aufgehoben', null],
  ['Sterne eines anderen Fensters gehen verloren', 'jobs.js', '[ticks,stars]);readNights14();', '[ticks,stars]);nights14[p.key]=best14(nights14[p.key],loose14[p.key]);', M + 'test_auftraege.mjs', 'Sterne: bleiben je Auftrag die besten, auch neben einem anderen Fenster, und kaputte Staende werden aufgehoben', null],
  ['Normaler Druck anders als bisher', 'sketch.js', '**[.55,1,1.7]', '**[.55,1.2,1.7]', M + 'test_strich.mjs', 'Stiftdruck und Linie: normal wie bisher, weich und fest geordnet, Werte bleiben im alten Format, Vorlagen gueltig'],
  ['Klecks beim Abheben', 'sketch.js', 'if(!(e.pressure>0))return before??100;', 'if(!(e.pressure>0))return 100;', M + 'test_strich.mjs', 'Stiftdruck und Linie: normal wie bisher, weich und fest geordnet, Werte bleiben im alten Format, Vorlagen gueltig'],
  ['Auslaufen unter das Format', 'sketch.js', 'v[k]=max(28,Math.round(', 'v[k]=max(0,Math.round(', M + 'test_strich.mjs', 'Stiftdruck und Linie: normal wie bisher, weich und fest geordnet, Werte bleiben im alten Format, Vorlagen gueltig'],
  ['Vorlage ausserhalb des Formats', 'stencils.js', 'clamp(Math.round(q),28,145)', 'Math.round(q*1.02)', M + 'test_strich.mjs', 'Stiftdruck und Linie: normal wie bisher, weich und fest geordnet, Werte bleiben im alten Format, Vorlagen gueltig'],
  ['G gegen Gis', 'beat.js', 'if(root===40&&n%12===7)n++;', '', M + 'test_musik.mjs', 'Partitur: wiederholbar, in der Tonart, Schichten nach Lage, nachts ohne Trommeln, kein Takt zweimal nacheinander'],
  ['Trommeln in der Nacht', 'beat.js', " if(mood==='night'){", " if(mood==='night'&&heat<2){", M + 'test_musik.mjs', 'Partitur: wiederholbar, in der Tonart, Schichten nach Lage, nachts ohne Trommeln, kein Takt zweimal nacheinander'],
];
const NACHBAR = 'Nicht gespeicherte Bestzeit der Dachstrecke wird benannt';
const BROWSER = [
  ['Vorlage braucht einen Namen', 'save.js', "k==='draft'||k==='template')", "k==='draft')", H, 'Vorlage ohne Namen verhindert die Sicherung nicht', NACHBAR],
  ['Ungueltige Tags in der Sicherung', 'save.js', 'l.filter(validPlacement9).slice(-24)', 'l.slice(-24)', H, 'Ein ungueltiger Tag wird ausgelassen und gemeldet, der Rest gesichert', NACHBAR],
  ['Unlesbares Buch wird ueberschrieben', 'ink.js', 'catch{townSaved=false;rescue(book,raw)}', 'catch{townSaved=false}', H, 'Unlesbares Stadtbuch und ungueltige Tags bleiben als Rohtext erhalten', NACHBAR],
  ['Schreiben trotz misslungener Kopie', 'ink.js', 'catch{locked.add(key)}', 'catch{}', H, 'Gelingt die Rohtextkopie nicht, bleibt der alte Stand unangetastet', NACHBAR],
  ['Veralteter Tab schreibt weiter', 'ink.js', 'return !outdated&&!locked.has(key)', 'return !locked.has(key)', H, 'Zwei Tabs: der veraltete schreibt nicht mehr und sagt es', NACHBAR],
  ['Ruecknahme bricht beim ersten Fehler ab', 'save.js', 'if(s.getItem(k)!==old)stuck++}catch{stuck++}', "if(s.getItem(k)!==old)stuck++}catch{stuck++;break}", H, 'Scheitert auch das Zurueckschreiben, wird der Rest trotzdem zurueckgesetzt und gemeldet', NACHBAR],
  ['Skizzenname als HTML', 'sketch.js', "load.textContent=(i+1)+'  ·  '+(q?q.name:'Leer')", "load.innerHTML=(i+1)+'  ·  '+(q?q.name:'Leer')", H, 'HTML in Skizzennamen bleibt Text, ungueltige Skizzen aendern das Blatt nicht', NACHBAR],
  ['Schleichen bricht den Tag ab', 'play.js', 'heldInput.low&&!heldInput.softLow||heldInput.jump', 'heldInput.low||heldInput.jump', H, 'Automatisches Schleichen bricht den Tag nicht ab, bewusstes Tief schon', NACHBAR],
  ['Strg als Tief', 'play.js', "KeyC:'low',", "KeyC:'low',ControlLeft:'low',", H, 'Strg ist keine Spieltaste, C bleibt Tief', NACHBAR, ["((e.metaKey||e.ctrlKey)&&mode!=='sketch')", "(e.metaKey&&mode!=='sketch')"]],
  ['Tags werden in einem Stueck gezeichnet', 'sketch.js', ' drawQueue(250)\n', ' drawQueue(Infinity)\n', H, 'Vierundzwanzig dichte Tags halten den Stadtstart nicht auf und gehen nicht verloren', NACHBAR],
  ['Fassadentags in einem Stueck gezeichnet', 'ink.js', ' drawQueue(250);\n', ' drawQueue(Infinity);\n', H, 'Dicht beschriebene Fassadentags halten den Stadtstart nicht auf', NACHBAR],
  ['Fensterwechsel laeuft weiter', 'play.js', 'if(document.hidden)unfocus();last=0', 'last=0', B, 'Stadt: laufen, springen, Pause haelt die Zeit an, Fensterwechsel pausiert', 'Vollbildknopf nur, wenn der Browser es kann'],
  ['Fokus kehrt nicht zurueck', 'play.js', "(opener?.matches('#home button:enabled')?opener:$('play'))", "$('play')", B, 'Menue nur mit der Tastatur: Pfeile, Eingabe, Escape, Fokus kehrt zurueck', 'Reduzierte Bewegung des Systems schaltet die ruhige Kamera ein'],
  ['Bewegungswunsch ignoriert', 'play.js', "calm=matchMedia('(prefers-reduced-motion: reduce)').matches", 'calm=false', B, 'Reduzierte Bewegung des Systems schaltet die ruhige Kamera ein', 'Vollbildknopf nur, wenn der Browser es kann'],
  ['Vollbildknopf ohne Merkmalstest', 'play.js', "$('voll').hidden=!canFullscreen", "$('voll').hidden=false", B, 'Vollbildknopf nur, wenn der Browser es kann', 'Reduzierte Bewegung des Systems schaltet die ruhige Kamera ein'],
  ['Zu kleine Menuetasten', 'face.css', '#more13 button{flex:1;', '#home #more13 button{flex:1;padding:0;min-height:0;height:18px;overflow:hidden;', B, 'Bildschirm quer 844x390: alles im Bild und gross genug', 'Reduzierte Bewegung des Systems schaltet die ruhige Kamera ein'],
  ['Zurueck haftet nicht am Rand', 'index.html', '.choices{position:sticky;bottom:0;background:#0d0b23}', '.choices{background:#0d0b23}', B, 'Bildschirm klein quer 568x320: alles im Bild und gross genug', 'Reduzierte Bewegung des Systems schaltet die ruhige Kamera ein'],
  ['Regler ohne Namen', 'play.js', 'role="region" aria-label="Lizenztexte"', 'role="img"', B, 'Barrierefreiheit: axe in allen Ansichten', 'Reduzierte Bewegung des Systems schaltet die ruhige Kamera ein'],
  ['Import trotz neuerem Stand', 'save.js', "if(expected&&expected.get(k)!==old)return 'conflict';", '', S, 'Vorschau erkennt eine Änderung auch vor dem storage-Ereignis', 'Voller Speicher – Schreibfehler hinterlässt denselben Zustand'],
  ['Zweite Sicherung verdraengt die erste', 'ink.js', "const k=dest.find(k=>localStorage.getItem(k)===null);", 'const k=dest[0];', S, 'Zweiter defekter Stand lässt die erste Sicherung intakt', 'Voller Speicher – Schreibfehler hinterlässt denselben Zustand'],
  ['Laden ohne Protokoll', 'save.js', 'const raw=guarded&&changes.length?', 'const raw=false?', S, 'Abbruch nach jedem Schreibschritt – der nächste Start hat den alten oder den neuen Stand, nie eine Mischung', 'Voller Speicher – Schreibfehler hinterlässt denselben Zustand'],
  ['Gesperrter Altstand sperrt den Import fuer immer', 'save.js', 'released12=actual;', '', S, 'Belegte Sicherungsplätze sperren den Import nur, bis der Altstand gesichert ist', 'Voller Speicher – Schreibfehler hinterlässt denselben Zustand'],
  ['Unklares Protokoll ohne Ausgang', 'save.js', 'keep.hidden=!Object.hasOwn(actual,journal12);', '', S, 'Unklares Protokoll: nichts wird angefasst, der Spieler kommt mit beiden Wegen wieder heraus', 'Voller Speicher – Schreibfehler hinterlässt denselben Zustand'],
  ['Voller Speicher ohne Ausgang', 'save.js', 'tight=guarded;', 'tight=false;', S, 'Zu wenig Platz für die Absicherung: ersetzt wird erst, wenn die gesicherte Datei zurückgelesen ist', 'Voller Speicher – Schreibfehler hinterlässt denselben Zustand'],
  ['Menue-Tab gilt als veraltet', 'play.js', 'if(outdated||!town&&!readyWorlds.size||', 'if(outdated||', S, 'Ein Tab im Menü übernimmt den neuen Stand und speichert danach selbst', 'Voller Speicher – Schreibfehler hinterlässt denselben Zustand'],
  ['Langsamere Bestzeit ueberschreibt die schnellere', 'play.js', ' readRecord();let t=P.time', ' let t=P.time', S, 'Eine bessere Bestzeit aus einem anderen Tab bleibt stehen', 'Voller Speicher – Schreibfehler hinterlässt denselben Zustand'],
  ['Figur springt nach dem Setzen zurueck', 'play.js', 'if(writing){glide.at=null;', 'if(writing){', B, 'Nach dem Setzen eines Tags bleibt die Figur stehen, und die Kamera zeigt das Bild', 'Vollbildknopf nur, wenn der Browser es kann', ['last=0;glide.at=null', 'last=0']],
  ['Maus tot, solange der Tastaturstift unten ist', 'sketch.js', "if(active?.id==='keys'&&e.pointerId!=='keys')end(keyPoint('blur'));", '', B, 'Skizze nur mit der Tastatur: ansetzen, ziehen, absetzen, verschieben und in die Stadt setzen', 'Vollbildknopf nur, wenn der Browser es kann'],
  ['Ton bleibt nach einem Anruf stumm', 'play.js', "for(let e of ['pointerup','keydown'])window.addEventListener(e,rouse12,true);", '', B, 'Ton kommt nach einem Anruf mit der naechsten Eingabe wieder, ein haengender Kanal wird ersetzt', 'Vollbildknopf nur, wenn der Browser es kann'],
  ['Blatt ohne Tastatur', 'sketch.js', "!arrow&&e.code!=='Space')return;", "!arrow||e.code!=='Space')return;", B, 'Skizze nur mit der Tastatur: ansetzen, ziehen, absetzen, verschieben und in die Stadt setzen', 'Vollbildknopf nur, wenn der Browser es kann'],
  ['Stadt rauscht in der Pause weiter', 'play.js', "if(m==='game')wake12();else quiet12();", 'wake12();', B, 'Ton: Schritte so laut wie das Gehoer der Wachen, Stille in der Pause, Lautstaerke bleibt gemerkt', 'Vollbildknopf nur, wenn der Browser es kann'],
  ['Spiel zeichnet nur ganze Takte', 'play.js', 'else between12(acc,()=>draw(dt))', 'else draw(dt)', B, 'Im Spiel: Zwischenbilder auf schnellen Schirmen, Regler auf langsamen, Fuesse auf dem Dach', 'Vollbildknopf nur, wenn der Browser es kann'],
  ['Schattierer kennt den Kameraort nicht', 'light.js', 'light13.uEye.value.copy(camera.position);', '', O, 'Licht: Schatten der Stadt und der Figur, Leuchten, ohne Fehler der Grafikschnittstelle', 'Sicherungsdatei traegt die goldenen Dosen, aeltere Dateien laden weiterhin'],
  ['Schatten fehlen nach dem Wiedereinschalten', 'light.js', 's.at=null;return}', 'return}', O, 'Licht: Schatten der Stadt und der Figur, Leuchten, ohne Fehler der Grafikschnittstelle', 'Sicherungsdatei traegt die goldenen Dosen, aeltere Dateien laden weiterhin'],
  ['Schatten fehlen nach Kontextverlust', 'play.js', 'lost=false;shades13.at=null;', 'lost=false;', O, 'Kommt der Grafikkontext zurueck, sind auch die Schatten wieder da', 'Sicherungsdatei traegt die goldenen Dosen, aeltere Dateien laden weiterhin'],
  ['Stadt unsichtbar ohne WebGL 2', 'light.js', 'if(!r.capabilities.isWebGL2)return;', '', O, 'Nur WebGL 1: die Stadt bleibt sichtbar, einfach ohne Licht', 'Sicherungsdatei traegt die goldenen Dosen, aeltere Dateien laden weiterhin'],
  ['Kamera kaempft gegen das Umsehen', 'deck.js', 'viewOwner!==null||drag)f.idle=0;', 'viewOwner!==null||drag)f.idle+=0;', O, 'Kamera folgt nach einer Sekunde, haelt beim Umsehen und beim Laufen zur Kamera still', 'Sicherungsdatei traegt die goldenen Dosen, aeltere Dateien laden weiterhin'],
  ['Stick kommt nicht zum Daumen', 'deck.js', "pad.style.transform='translate('+(x-b.x)+'px,'+(y-b.y)+'px)';", '', O, 'Touch: der Stick kommt zum Daumen, die andere Seite dreht den Blick, auch gespiegelt', 'Sicherungsdatei traegt die goldenen Dosen, aeltere Dateien laden weiterhin'],
  ['Karte rechnet mit falschem Randmass', 'deck.js', '/k)/.89,z=', '/k)/.6,z=', O, 'Karte: scharf, antippbar, zeigt fehlende Dosen; Kompass fuehrt zur naechsten', 'Sicherungsdatei traegt die goldenen Dosen, aeltere Dateien laden weiterhin'],
  ['Menue vergisst den Ort', 'deck.js', "known?'Weiterspielen':", "known&&town?'Weiterspielen':", O, 'Menue zeigt den Stand und setzt am letzten Ort fort', 'Sicherungsdatei traegt die goldenen Dosen, aeltere Dateien laden weiterhin'],
  ['Anzeige bleibt im Nachtlauf', 'play.js', "$('vitals13').hidden=$('flow13').hidden=true;$('state')", "$('state')", O, 'Anzeige: Balken und Kette in der Stadt, nichts davon im Nachtlauf, Nachtpost mit Hintergrund', 'Sicherungsdatei traegt die goldenen Dosen, aeltere Dateien laden weiterhin'],
  ['Kamera-Option nicht gespeichert', 'river.js', 'padOpacity,followCam,viewPad', 'padOpacity,viewPad', O, 'Optionen: neue Schalter wirken und bleiben, Unsinn im Speicher aendert nichts', 'Sicherungsdatei traegt die goldenen Dosen, aeltere Dateien laden weiterhin'],
  ['Sicherung ohne goldene Dosen', 'save.js', ',deeds:{...deeds,spot:null},nights', ',nights', O, 'Sicherungsdatei traegt die goldenen Dosen, aeltere Dateien laden weiterhin', 'Optionen: neue Schalter wirken und bleiben, Unsinn im Speicher aendert nichts'],
  ['Kamera schwenkt im Zeitlauf und auf dem Dach', 'deck.js', "&&!P.race&&P.surface!=='Dach'", '', O, 'Giebelsprung gelingt nach Anleitung auch mit folgender Kamera', 'Sicherungsdatei traegt die goldenen Dosen, aeltere Dateien laden weiterhin'],
  ['Warnung geht im Weiterspielen unter', 'play.js', 'if(resume13()&&!warned)', 'if(resume13())', O, 'Halbe Drehung: goldene Dosen ueberstehen Menue, Neuladen und Sicherung', 'Sicherungsdatei traegt die goldenen Dosen, aeltere Dateien laden weiterhin'],
  ['Statuszeile liegt auf den Balken', 'face.css', '#hud #side13 #vitals13,#hud #side13 #state{position:static;', '#hud #side13 #vitals13{position:static;', O, 'Anzeige ueberlappt sich in keiner Groesse: frei', 'Sicherungsdatei traegt die goldenen Dosen, aeltere Dateien laden weiterhin'],
  ['Haus im Weg wird trotzdem gezeichnet', 'light.js', 'gl_Position.z=-2.*gl_Position.w;', '', O, 'Mit dem Ruecken zur Wand gibt das Haus den Blick frei: gpu', 'Sicherungsdatei traegt die goldenen Dosen, aeltere Dateien laden weiterhin'],
  ['Haus im Weg bleibt beim Prozessor stehen', 'raster.js', 'f|=64;', 'f|=0;', O, 'Mit dem Ruecken zur Wand gibt das Haus den Blick frei: cpu', 'Sicherungsdatei traegt die goldenen Dosen, aeltere Dateien laden weiterhin'],
  ['Boden haengt halb gezeichnet vor der Figur', 'light.js', 'if(h&&inside(h,p[k+3],p[k+5])&&inside(h,p[k+6],p[k+8]))', 'if(h)', O, 'Faellt ein Haus aus dem Bild, verdeckt auch der Boden davor die Figur nicht: gpu', 'Sicherungsdatei traegt die goldenen Dosen, aeltere Dateien laden weiterhin'],
  ['Schattenfleck schwebt am Hang', 'banks.js', 'p.setZ(i,map.ground(X+p.getX(i),Z-p.getY(i))+.082)', 'p.setZ(i,map.ground(x,z)+.082)', O, 'Die weichen Schatten der Haeuser liegen auf dem Boden, auch am Hang', 'Sicherungsdatei traegt die goldenen Dosen, aeltere Dateien laden weiterhin'],
  ['Kamera springt nach dem Sprayen', 'roam.js', 'room13(f,angle,tilt,dist,dt,!p.mode)', 'room13(f,angle,tilt,dist,dt,!p.mode&&!(p.mark&&p.after>0))', O, 'Sprayen mit dem Ruecken zum Tor: die Kamera schwenkt ohne Sprung', 'Sicherungsdatei traegt die goldenen Dosen, aeltere Dateien laden weiterhin'],
  ['Haken laeuft beim Klettern ab', 'learn.js', 'if(!P.mode)l.ok=', 'l.ok=', O, 'Erste Schritte: Haken auch nach dem Sprayen und Klettern, Taste leuchtet, Gamepad heisst Gamepad, im Nachtlauf Ruhe', 'Sicherungsdatei traegt die goldenen Dosen, aeltere Dateien laden weiterhin'],
  ['Stick pulsiert im Nachtlauf', 'play.js', "$('hud').dataset.learn='';", '', O, 'Erste Schritte: Haken auch nach dem Sprayen und Klettern, Taste leuchtet, Gamepad heisst Gamepad, im Nachtlauf Ruhe', 'Sicherungsdatei traegt die goldenen Dosen, aeltere Dateien laden weiterhin'],
  ['Gamepad liest Tastennamen', 'play.js', 'usingPad=padTalk13=true', 'usingPad=true', O, 'Erste Schritte: Haken auch nach dem Sprayen und Klettern, Taste leuchtet, Gamepad heisst Gamepad, im Nachtlauf Ruhe', 'Sicherungsdatei traegt die goldenen Dosen, aeltere Dateien laden weiterhin'],
  ['Zweite Messung verstellt die Groesse', 'pace.js', '&&!document.hidden&&q.run===run', '&&!document.hidden', O, 'Geraetetest: misst, empfiehlt, laesst sich kopieren und hinterlaesst nichts', 'Sicherungsdatei traegt die goldenen Dosen, aeltere Dateien laden weiterhin'],
  ['Erste Schritte draengeln weiter', 'learn.js', 'if(++l.rounds>2)', 'if(++l.rounds>2e6)', O, 'Erste Schritte: eins nach dem andern, weg sobald gekonnt, gemerkt, abschaltbar', 'Sicherungsdatei traegt die goldenen Dosen, aeltere Dateien laden weiterhin'],
  ['Erste Schritte auch fuer Kenner', 'learn.js', 'known?allSteps13:0', '0', O, 'Wer schon gespielt hat, bekommt die Ersten Schritte nicht', 'Sicherungsdatei traegt die goldenen Dosen, aeltere Dateien laden weiterhin'],
  ['Geraetetest verstellt die Aufloesung', 'pace.js', 'dyn=keptSize;', '', O, 'Geraetetest: misst, empfiehlt, laesst sich kopieren und hinterlaesst nichts', 'Sicherungsdatei traegt die goldenen Dosen, aeltere Dateien laden weiterhin'],
  ['Tore laden erst beim Hinsehen', 'ink.js', 'upload13(town.root)', 'void 0', O, 'Beim Spielen wird kein Bild mehr nachgeladen', 'Sicherungsdatei traegt die goldenen Dosen, aeltere Dateien laden weiterhin'],
  ['Karte rechnet quer mit falschem Randmass', 'deck.js', '/k)/.89,z=', '/k),z=', O, 'Karte: scharf, antippbar, zeigt fehlende Dosen; Kompass fuehrt zur naechsten', 'Sicherungsdatei traegt die goldenen Dosen, aeltere Dateien laden weiterhin'],
  ['Karte rechnet hoch mit falschem Randmass', 'deck.js', '/k)/.89;', '/k);', O, 'Karte: scharf, antippbar, zeigt fehlende Dosen; Kompass fuehrt zur naechsten', 'Sicherungsdatei traegt die goldenen Dosen, aeltere Dateien laden weiterhin'],
  ['Sicherung ohne Sterne', 'save.js', ',nights:{...nights14}},omitted', '},omitted', O, 'Sicherungsdatei traegt die Sterne der Nachtauftraege, aeltere Dateien laden weiterhin', 'Sicherungsdatei traegt die goldenen Dosen, aeltere Dateien laden weiterhin'],
  ['Auswahl startet immer denselben Auftrag', 'watch.js', "()=>start10(pick14)", "()=>start10('post')", B, 'Auftraege: waehlen, Wache ruft per Funk, Dosen einsammeln, Sterne bleiben nach dem Neuladen', 'Nachtpost: Auftrag starten, Nia treffen, Pause, verlassen'],
  ['Funkruf ohne Anzeige', 'watch.js', "caller?caller.role+' ruft Hilfe':", '', B, 'Auftraege: waehlen, Wache ruft per Funk, Dosen einsammeln, Sterne bleiben nach dem Neuladen', 'Nachtpost: Auftrag starten, Nia treffen, Pause, verlassen'],
  ['Altes Protokoll ueberschreibt eine neuere Bestzeit', 'ink.js', '(size===2||now!==w)', 'now!==w&&size===3', S, 'Altes Protokoll ohne Zielwert überschreibt keine neuere Bestzeit', 'Voller Speicher – Schreibfehler hinterlässt denselben Zustand'],
  ['Ersetzt nach einer veralteten Sicherung', 'save.js', '||JSON.stringify(now.save)!==proof', '', S, 'Ändert sich der Stand nach der Sicherung, wird ohne Absicherung nichts ersetzt', 'Voller Speicher – Schreibfehler hinterlässt denselben Zustand'],
  ['Halbe Stadt im Menue sichtbar', 'banks.js', ' root.visible=false;', '', B, 'Die Stadt entsteht im Menue: in kleinen Schritten, unsichtbar, ohne den Spielstand zu lesen, und dieselbe wie am Stueck', 'Wer sofort spielen will, sieht den Fortschritt; im Spiel wird nicht gebaut; ein Fehler im Aufbau sperrt nichts'],
  ['Falsche Schrittzahl im Fortschritt', 'ahead.js', 'const steps14=436;', 'const steps14=500;', B, 'Die Stadt entsteht im Menue: in kleinen Schritten, unsichtbar, ohne den Spielstand zu lesen, und dieselbe wie am Stueck', 'Wer sofort spielen will, sieht den Fortschritt; im Spiel wird nicht gebaut; ein Fehler im Aufbau sperrt nichts'],
  ['Vorgebaute Stadt bleibt liegen', 'ahead.js', 'try{slice14(Infinity)}catch(e){drop14();throw e}', 'ahead14=null;try{slice14(Infinity)}catch(e){drop14();throw e}', B, 'Die Stadt entsteht im Menue: in kleinen Schritten, unsichtbar, ohne den Spielstand zu lesen, und dieselbe wie am Stueck', 'Wer sofort spielen will, sieht den Fortschritt; im Spiel wird nicht gebaut; ein Fehler im Aufbau sperrt nichts'],
  ['Umentschieden und doch in die Stadt geworfen', 'ahead.js', " if(mode!=='home'){quit();return}\n", '', B, 'Wer sofort spielen will, sieht den Fortschritt; im Spiel wird nicht gebaut; ein Fehler im Aufbau sperrt nichts', 'Reduzierte Bewegung des Systems schaltet die ruhige Kamera ein'],
  ['Fokus auf dem falschen Auftrag', 'play.js', "&&!(a.type==='radio'&&!a.checked)", '', B, 'Auftraege: waehlen, Wache ruft per Funk, Dosen einsammeln, Sterne bleiben nach dem Neuladen', 'Reduzierte Bewegung des Systems schaltet die ruhige Kamera ein'],
  ['Unterbrochener Stiftstrich laeuft aus', 'sketch.js', "!['pen','keys'].includes(active.by)", "active.by!=='keys'", B, 'Atelier: Stift ansetzen und nachdruecken, Kennlinie waehlen, lebendige Linie, Vorlage nehmen und zuruecknehmen', 'Reduzierte Bewegung des Systems schaltet die ruhige Kamera ein'],
  ['Radierer wird mit dem Finger ungleich', 'sketch.js', 'if(!feel14.hand||even||', 'if(!feel14.hand||', B, 'Atelier: Stift ansetzen und nachdruecken, Kennlinie waehlen, lebendige Linie, Vorlage nehmen und zuruecknehmen', 'Reduzierte Bewegung des Systems schaltet die ruhige Kamera ein'],
  ['Sterne ohne Speicher verschwinden', 'jobs.js', ' for(const k in loose14)nights14[k]=best14(nights14[k],loose14[k])\n', '', O, 'Sicherungsdatei traegt die Sterne der Nachtauftraege, aeltere Dateien laden weiterhin', 'Sicherungsdatei traegt die goldenen Dosen, aeltere Dateien laden weiterhin'],
  ['Merkzettel der Sterne bleibt liegen', 'jobs.js', ' for(const k in loose14)delete loose14[k];\n', '', M + 'test_auftraege.mjs', 'Sterne: bleiben je Auftrag die besten, auch neben einem anderen Fenster, und kaputte Staende werden aufgehoben', null],
  ['Nachtmusik hoert die Suche nicht', 'beat.js', "||g.state==='search'", "||g.mode==='search'", M + 'test_auftraege.mjs', 'Funkruf: braucht Sicht und Zeit, bricht ab, nennt nur den letzten Ort, macht niemanden schneller sicher', 'Sterne: bleiben je Auftrag die besten, auch neben einem anderen Fenster, und kaputte Staende werden aufgehoben'],
  ['Aufbau waehrend des Spiels', 'ahead.js', "['game','studio','sketch','place'].includes(mode)", "['studio','sketch','place'].includes(mode)", B, 'Wer sofort spielen will, sieht den Fortschritt; im Spiel wird nicht gebaut; ein Fehler im Aufbau sperrt nichts', 'Die Stadt entsteht im Menue: in kleinen Schritten, unsichtbar, ohne den Spielstand zu lesen, und dieselbe wie am Stueck'],
  ['Reste nach einem Fehler im Aufbau', 'ahead.js', "function drop14(){ahead14=null;scene.getObjectByName('Aare')?.removeFromParent()}", 'function drop14(){ahead14=null}', B, 'Wer sofort spielen will, sieht den Fortschritt; im Spiel wird nicht gebaut; ein Fehler im Aufbau sperrt nichts', 'Die Stadt entsteht im Menue: in kleinen Schritten, unsichtbar, ohne den Spielstand zu lesen, und dieselbe wie am Stueck'],
  ['Punkt waechst nicht mit dem Druck', 'sketch.js', "if(p.pointerType==='pen'&&p.pressure>0)v[v.length-1]=max(v.at(-1),penPress14(p.pressure));", '', B, 'Atelier: Stift ansetzen und nachdruecken, Kennlinie waehlen, lebendige Linie, Vorlage nehmen und zuruecknehmen'],
  ['Kennlinie nicht gemerkt', 'river.js', 'if([0,1,2].includes(a.penFeel14))feel14.pen=a.penFeel14;', '', B, 'Atelier: Stift ansetzen und nachdruecken, Kennlinie waehlen, lebendige Linie, Vorlage nehmen und zuruecknehmen'],
  ['Musik von selbst an', 'river.js', "music=bool('music',false)", "music=bool('music',true)", B, 'Musik: anfangs aus, wechselt mit dem Lauf, holt nichts nach, tritt bei Warnungen zurueck und aendert das Spiel nicht', 'Ton: Schritte so laut wie das Gehoer der Wachen, Stille in der Pause, Lautstaerke bleibt gemerkt'],
  ['Musik holt Versaeumtes nach', 'beat.js', 'if(m.time>=t-.01)for', 'for', B, 'Musik: anfangs aus, wechselt mit dem Lauf, holt nichts nach, tritt bei Warnungen zurueck und aendert das Spiel nicht', 'Ton: Schritte so laut wie das Gehoer der Wachen, Stille in der Pause, Lautstaerke bleibt gemerkt'],
  ['Musik zu laut', 'beat.js', 'level:.11}', 'level:.3}', B, 'Musik: anfangs aus, wechselt mit dem Lauf, holt nichts nach, tritt bei Warnungen zurueck und aendert das Spiel nicht', 'Ton: Schritte so laut wie das Gehoer der Wachen, Stille in der Pause, Lautstaerke bleibt gemerkt'],
  ['Musik spielt in der Pause weiter', 'tone.js', 'music14(rig,rig.ctx.currentTime,false)}', '}', B, 'Musik: anfangs aus, wechselt mit dem Lauf, holt nichts nach, tritt bei Warnungen zurueck und aendert das Spiel nicht', 'Ton: Schritte so laut wie das Gehoer der Wachen, Stille in der Pause, Lautstaerke bleibt gemerkt'],
  ['Musik uebertoent die Warnung', 'beat.js', 'g.setTargetAtTime(.32,t,.025);', '', B, 'Musik: anfangs aus, wechselt mit dem Lauf, holt nichts nach, tritt bei Warnungen zurueck und aendert das Spiel nicht', 'Ton: Schritte so laut wie das Gehoer der Wachen, Stille in der Pause, Lautstaerke bleibt gemerkt'],
  ['Sprung am Telefon unhoerbar', 'tone.js', 'ping(185,.11,400,.045);ping(555,.1,1200,.045);air(1500,.07,.07)', 'ping(185,.11,400,.045)', B, 'Musik: anfangs aus, wechselt mit dem Lauf, holt nichts nach, tritt bei Warnungen zurueck und aendert das Spiel nicht', 'Ton: Schritte so laut wie das Gehoer der Wachen, Stille in der Pause, Lautstaerke bleibt gemerkt'],
  ['Lauter Ton uebersteuert', 'tone.js', 'limit.connect(half);half.connect(bend);bend.connect(ctx.destination);', 'limit.connect(ctx.destination);', B, 'Ton: Schritte so laut wie das Gehoer der Wachen, Stille in der Pause, Lautstaerke bleibt gemerkt', 'Musik: anfangs aus, wechselt mit dem Lauf, holt nichts nach, tritt bei Warnungen zurueck und aendert das Spiel nicht'],
];

const ordner = mkdtempSync(join(tmpdir(), 'dva-gegenprobe-'));
for (const n of ['quelle', 'tests', 'tools']) cpSync(join(WURZEL, n), join(ordner, n), { recursive: true });
const pakete = join(ordner, 'node_modules');
if (existsSync(join(WURZEL, 'node_modules'))) symlinkSync(join(WURZEL, 'node_modules'), pakete, 'junction');

function baue() {
  const r = spawnSync(PYTHON[0], [...PYTHON.slice(1), join(ordner, 'quelle', 'build.py')], { encoding: 'utf8', input: '' });
  if (r.status !== 0) throw Error('Bau: ' + (r.stderr || r.stdout));
}
const maske = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** Ergebnis je Testname: gruen, rot (verletzte Zusicherung) oder ungueltig. */
function laufe(datei, namen) {
  const r = spawnSync(process.execPath, ['--test', '--test-reporter=tap', '--test-concurrency=1', ...namen.map(n => `--test-name-pattern=^${maske(n)}$`), datei],
    { cwd: ordner, encoding: 'utf8', timeout: 60_000 + 30_000 * namen.length, env: { ...process.env, DVA_DATEI: '', NODE_TEST_CONTEXT: undefined } });
  const aus = {}, zeilen = (r.stdout || '').split('\n');
  zeilen.forEach((z, i) => {
    const t = z.match(/^(not ok|ok) \d+ - (.*?)(\s+# SKIP.*)?\s*$/);
    if (!t) return;
    const name = t[2].replaceAll('\\#', '#'), ende = zeilen.findIndex((x, k) => k > i && /^\s*\.\.\.\s*$/.test(x));
    const block = zeilen.slice(i, ende).join('\n');
    aus[name] = t[3] ? 'ungueltig' : t[1] === 'ok' ? 'gruen' : /code: 'ERR_ASSERTION'/.test(block) && !/testTimeoutFailure|cancelledByParent/.test(block) ? 'rot' : 'ungueltig';
  });
  return namen.map(n => aus[n] ?? 'ungueltig');
}

const teil = process.env.DVA_TEIL, nur = process.env.DVA_NUR;
let faelle = [...RECHNEN, ...BROWSER];
if (teil) {
  const [n, von] = teil.split('/').map(Number), stelle = i => Math.round(faelle.length * i / von);
  if (!(n >= 1 && n <= von)) throw Error('DVA_TEIL erwartet etwa 1/3, nicht ' + teil);
  faelle = faelle.slice(stelle(n - 1), stelle(n));
}
if (nur) faelle = faelle.filter(f => f[0].includes(nur));
const zahl = { gefangen: 0, blind: 0, ungueltig: 0 };
try {
  baue();
  const kontrolle = new Map();
  for (const [, , , , datei, test, nachbar] of faelle) kontrolle.set(datei, new Set([...(kontrolle.get(datei) ?? []), test, ...(nachbar ? [nachbar] : [])]));
  for (const [datei, namen] of kontrolle) {
    const erg = laufe(datei, [...namen]), schlecht = [...namen].filter((_, i) => erg[i] !== 'gruen');
    console.log(`${schlecht.length ? 'FEHLER   ' : 'gruen    '} Kontrolle ${datei} (${namen.size})${schlecht.length ? ': ' + schlecht.join('; ') : ''}`);
    if (schlecht.length) throw Error('Die unveraenderte Kontrolle ist nicht gruen');
  }
  for (const [name, datei, alt, neu, testdatei, test, nachbar, weitere] of faelle) {
    const pfad = join(ordner, 'quelle', datei), original = readFileSync(pfad, 'utf8');
    let text = original;
    for (const [a, n] of [[alt, neu], ...(weitere ? [weitere] : [])]) {
      if (text.split(a).length !== 2) throw Error(`${name}: Stelle ${text.split(a).length - 1}-mal in ${datei}`);
      text = text.replace(a, () => n);
    }
    let art, info = '';
    try {
      writeFileSync(pfad, text); baue();
      const paar = nachbar ? [test, nachbar] : [test];
      let [a, b] = laufe(testdatei, paar);
      if (a === 'ungueltig' || b === 'ungueltig') [a, b] = laufe(testdatei, paar); // ein zweiter Versuch, etwa bei ausgelastetem Rechner
      art = a === 'rot' && (!nachbar || b === 'gruen') ? 'gefangen' : a === 'gruen' ? 'blind' : 'ungueltig';
      info = `${a}${nachbar ? ', Nachbar ' + b : ''}`;
    } catch (e) { art = 'ungueltig'; info = e.message.slice(0, 200); } finally { writeFileSync(pfad, original); }
    zahl[art]++;
    console.log(`${art.padEnd(9)} ${name} -> ${test} (${info})`);
  }
} finally {
  if (existsSync(pakete)) unlinkSync(pakete); // zuerst die Verknuepfung, nie ihr Ziel
  rmSync(ordner, { recursive: true, force: true, maxRetries: 10, retryDelay: 500 });
}
console.log(JSON.stringify(zahl));
process.exitCode = zahl.blind || zahl.ungueltig || !zahl.gefangen ? 1 : 0;
