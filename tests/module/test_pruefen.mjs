// Das Pruefwerkzeug selbst: die echte Datei besteht, jede eingebaute Abweichung faellt auf.
import { cpSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
import { WURZEL, adressFehler, cspFehler, fassung, fassungsFehler, pruefe } from '../../tools/pruefen.mjs';

const datei = readdirSync(WURZEL).find(n => /^DEJA_VU_.*\.html$/.test(n));
const html = readFileSync(join(WURZEL, datei), 'utf8');
const tausche = (alt, neu) => { assert(html.includes(alt), 'Stelle fehlt: ' + alt); return html.replace(alt, () => neu); };

test('Die ausgelieferte Datei besteht alle Pruefungen', () => {
  for (const [name, fehler] of pruefe()) assert.deepEqual(fehler, [], name);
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

test('Pruefwerkzeug erkennt: Summe, Dateiname und zweite Spieldatei', () => {
  const ordner = mkdtempSync(join(tmpdir(), 'dva-pruefen-'));
  try {
    const fehler = () => pruefe(ordner).flatMap(([, f]) => f).join('; ');
    for (const n of [datei, 'SHA256SUMS.txt']) cpSync(join(WURZEL, n), join(ordner, n));
    writeFileSync(join(ordner, datei), html + '\n');
    assert.match(fehler(), /SHA256SUMS\.txt passt nicht/);
    writeFileSync(join(ordner, datei), html);
    writeFileSync(join(ordner, 'README.md'), 'Spiel R1');
    assert.match(fehler(), /README\.md nennt/);
    rmSync(join(ordner, 'README.md'));
    renameSync(join(ordner, datei), join(ordner, 'DEJA_VU_Aareplay_R1.html'));
    assert.match(fehler(), /Dateiname passt nicht/);
    writeFileSync(join(ordner, datei), html);
    assert.match(fehler(), /2 statt 1/);
  } finally { rmSync(ordner, { recursive: true, force: true }); }
});
