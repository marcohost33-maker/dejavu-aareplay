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
const M = 'tests/module/', H = 'tests/haertung.test.mjs', B = 'tests/browser.test.mjs';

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
  ['Menue nennt eine andere Fassung', 'index.html', 'R11.1</span>', 'R11</span>', M + 'test_pruefen.mjs', 'Die ausgelieferte Datei besteht alle Pruefungen', 'Pruefwerkzeug erkennt: erlaubtes eval'],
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
  ['Zu kleine Menuetasten', 'index.html', 'padding:.4em .3em;min-height:34px;', 'padding:0;min-height:0;height:18px;overflow:hidden;', B, 'Bildschirm quer 844x390: alles im Bild und gross genug', 'Reduzierte Bewegung des Systems schaltet die ruhige Kamera ein'],
  ['Zurueck haftet nicht am Rand', 'index.html', '.choices{position:sticky;bottom:0;background:#0d0b23}', '.choices{background:#0d0b23}', B, 'Bildschirm klein quer 568x320: alles im Bild und gross genug', 'Reduzierte Bewegung des Systems schaltet die ruhige Kamera ein'],
  ['Regler ohne Namen', 'play.js', 'role="region" aria-label="Lizenztexte"', 'role="img"', B, 'Barrierefreiheit: axe in allen Ansichten', 'Reduzierte Bewegung des Systems schaltet die ruhige Kamera ein'],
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
