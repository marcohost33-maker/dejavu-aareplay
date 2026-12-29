// Das Pruefwerkzeug selbst: die echte Datei besteht, jede eingebaute Abweichung faellt auf.
import { cpSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
import { WURZEL, adressFehler, cspFehler, fassung, fassungsFehler, pruefe } from '../../tools/pruefen.mjs';

const datei = readdirSync(WURZEL).find(n => /^DEJA_VU_.*\.html$/.test(n));
const html = readFileSync(join(WURZEL, datei), 'utf8');
const TEXTE = ['Startseite', 'Begleittexte'];
const tausche = (alt, neu) => { assert(html.includes(alt), 'Stelle fehlt: ' + alt); return html.replace(alt, () => neu); };

test('Die ausgelieferte Datei besteht alle Pruefungen', () => {
  for (const [name, fehler] of pruefe()) if (!TEXTE.includes(name)) assert.deepEqual(fehler, [], name);
});
test('Startseite und Begleittexte sind vollstaendig', () => {
  const erg = pruefe().filter(([name]) => TEXTE.includes(name));
  assert.equal(erg.length, 2);
  for (const [name, fehler] of erg) assert.deepEqual(fehler, [], name);
});

test('Bau: ein Funktionsname in zwei Modulen wird abgelehnt, statt dass der zweite den ersten still ersetzt', () => {
  const ordner = mkdtempSync(join(tmpdir(), 'dva-bau-')), [programm, ...vorab] = process.env.PYTHON ? [process.env.PYTHON] : process.platform === 'win32' ? ['py', '-3.12'] : ['python3'];
  try {
    cpSync(join(WURZEL, 'quelle'), join(ordner, 'quelle'), { recursive: true });
    const baue = () => spawnSync(programm, [...vorab, '-B', join(ordner, 'quelle', 'build.py')], { encoding: 'utf8', input: '' });
    const heil = baue(); assert.equal(heil.status, 0, heil.stderr);
    writeFileSync(join(ordner, 'quelle', 'dawn.js'), readFileSync(join(ordner, 'quelle', 'dawn.js'), 'utf8') + 'function look15(){}\n');
    const doppelt = baue(); assert.notEqual(doppelt.status, 0, 'baut trotzdem'); assert.match(doppelt.stderr, /look15 \(gait, dawn\)/);
  } finally { rmSync(ordner, { recursive: true, force: true }); }
});

const faelle = {
  'veraendertes Skript': [cspFehler, () => tausche("'use strict';", "'use strict' ;"), /script-src passt nicht/],
  'gelockerte Netzregel': [cspFehler, () => tausche("connect-src 'none'", 'connect-src https:'), /connect-src/],
  'erlaubtes eval': [cspFehler, () => tausche('script-src ', "script-src 'unsafe-eval' "), /unsafe-eval/],
  'veraenderter Stil': [cspFehler, () => tausche('body{margin:0', 'body{margin:1px'), /style-src passt nicht/],
  'fehlende Richtlinie': [cspFehler, () => tausche('http-equiv="Content-Security-Policy"', 'name="csp"'), /0 statt 1/],
  'nachgeladenes Skript': [cspFehler, () => tausche('</head>', '<script src="x.js"></script></head>'), /nachgeladene Datei/],
  'Ereignis-Attribut': [cspFehler, () => tausche('<main id="home">', '<main id="home" onclick="x()">'), /Ereignis-Attribut/],
  'fremde Adresse': [adressFehler, () => tausche("'use strict';", "'use strict';fetch('https://example.org/a')"), /example\.org/],
  'Menue nennt andere Fassung': [h => fassungsFehler(h, datei), () => tausche(`${fassung(html)}</span>`, 'R1</span>'), /nennt R1 statt/],
};
for (const [name, [pruefung, baue, muster]] of Object.entries(faelle)) {
  test('Pruefwerkzeug erkennt: ' + name, () => assert.match(pruefung(baue()).join('; '), muster));
}

// Eigene Begleittexte, damit die Faelle unabhaengig vom echten Wortlaut bleiben.
const f = fassung(html), leer = createHash('sha256').update('p{margin:0}').digest('base64');
const seite = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; connect-src 'none'; style-src 'sha256-${leer}'; base-uri 'none'; form-action 'none'"><style>p{margin:0}</style><a href="${datei}">${f}</a>`;
const texte = { 'README.md': f, 'CHANGELOG.md': f, 'index.html': seite, 'LICENSE.md': 'Bedingungen', 'THIRD_PARTY_LICENSES.md': 'Lizenzen' };
function inKopie(arbeit) {
  const ordner = mkdtempSync(join(tmpdir(), 'dva-pruefen-'));
  try {
    for (const n of [datei, 'SHA256SUMS.txt']) cpSync(join(WURZEL, n), join(ordner, n));
    for (const [n, t] of Object.entries(texte)) writeFileSync(join(ordner, n), t);
    const fehler = () => pruefe(ordner).flatMap(([, f]) => f).join('; ');
    assert.equal(fehler(), '', 'Kontrolle');
    arbeit(ordner, fehler);
  } finally { rmSync(ordner, { recursive: true, force: true }); }
}
test('Pruefwerkzeug erkennt: fehlende und leere Begleittexte', () => inKopie((ordner, fehler) => {
  for (const [n, t] of Object.entries(texte)) {
    rmSync(join(ordner, n)); assert(fehler().includes(n + ' fehlt'), n);
    writeFileSync(join(ordner, n), ' \n'); assert(fehler().includes(n + ' ist leer'), n);
    writeFileSync(join(ordner, n), t);
  }
}));
test('Pruefwerkzeug erkennt: Abweichungen auf der Startseite', () => inKopie((ordner, fehler) => {
  for (const [alt, neu, muster] of [
    ['p{margin:0}</style>', 'p{margin:1px}</style>', /style-src passt nicht/],
    ["connect-src 'none'", 'connect-src *', /connect-src/],
    ['<style>', '<script>1</script><style>', /Skript auf der Startseite/],
    ['</a>', '</a><img src="https://example.org/b.png">', /example\.org/],
    ['</a>', '</a><img src="//example.org/b.png">', /example\.org/],
    [`href="${datei}"`, 'href="DEJA_VU_Aareplay_R1.html"', /fehlende Datei/],
  ]) {
    assert(seite.includes(alt), alt); writeFileSync(join(ordner, 'index.html'), seite.replace(alt, () => neu)); assert.match(fehler(), muster);
  }
}));

test('Pruefwerkzeug erkennt: Summe, Dateiname und zweite Spieldatei', () => inKopie((ordner, fehler) => {
    writeFileSync(join(ordner, datei), html + '\n');
    assert.match(fehler(), /SHA256SUMS\.txt passt nicht/);
    writeFileSync(join(ordner, datei), html);
    writeFileSync(join(ordner, 'README.md'), 'Spiel R1');
    assert.match(fehler(), /README\.md nennt/);
    renameSync(join(ordner, datei), join(ordner, 'DEJA_VU_Aareplay_R1.html'));
    assert.match(fehler(), /Dateiname passt nicht/);
    writeFileSync(join(ordner, datei), html);
    assert.match(fehler(), /2 statt 1/);
}));
