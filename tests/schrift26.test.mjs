// Breitere Schrift, etwa eine eigene Schrift des Telefons oder weitere Buchstabenabstaende: Kein Fenster rollt seitlich,
// und der Weg zurueck bleibt im Bild.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { oeffne, starte } from './spiel.mjs';

let browser;
before(async () => { browser = await starte(); });
after(async () => { await browser?.close(); });

for (const art of ['weit', 'gross']) test('Kein Fenster rollt seitlich, Zurueck bleibt sichtbar: Schrift ' + art, { timeout: 120_000 }, async t => {
  const a = await oeffne(browser, { breite: 320, hoehe: 568, touch: true }), funde = [];
  try {
    await a.seite.evaluate(art => {
      paint13 = () => {}; sound = music = false; const s = new CSSStyleSheet(); s.replaceSync(art === 'weit' ? '*{letter-spacing:.12em!important}' : ''); document.adoptedStyleSheets = [s]; mobile = true; bigUi = art === 'gross'; enterTown(10); learn13.mask = allSteps13; bild(3);
    }, art);
    for (const [width, height] of [[320, 568], [568, 320]]) {
      await a.seite.setViewportSize({ width, height }); await a.seite.waitForFunction(w => innerWidth === w && abs(camera.aspect - innerWidth / innerHeight) < 1e-9, width);
      const r = await a.seite.evaluate(() => {
        const aus = []; let zahl = 0;
        const pruefe = name => {
          zahl++; const f = $('sheet'), mehr = f.scrollWidth - f.clientWidth, schuld = [];
          if (mehr > 1) for (const e of f.querySelectorAll('*')) { const q = e.getBoundingClientRect(); if (e.getClientRects().length && q.right > f.getBoundingClientRect().left + f.clientLeft + f.clientWidth - 2 && !e.children.length) schuld.push((e.id || e.textContent.trim().slice(0, 24)) + ' ' + Math.round(q.right)); }
          if (mehr > 1) aus.push(`${name}: ${mehr} px (${schuld.slice(0, 5)})`);
          for (const e of f.querySelectorAll('button')) {
            if (!e.getClientRects().length) continue; const q = e.getBoundingClientRect(), text = e.textContent.trim();
            if (e.scrollWidth > e.clientWidth + 1) aus.push(`${name}: Beschriftung ragt aus ${text.slice(0, 24)}`);
            if (/^(Zurück|Weiter$|Zum Menü|Schliessen)/.test(text) && e.closest('.choices') && name !== 'Training' && f.scrollHeight <= f.clientHeight + 1 && (q.top < 0 || q.bottom > innerHeight + 1)) aus.push(`${name}: ${text.slice(0, 20)} ausserhalb`);
          }
        };
        const stadt = () => { if (!free) enterTown(10); if (mode !== 'game') change('game'); };
        const alle = { Pause: () => { stadt(); pause(); }, Stadtkarte: () => { stadt(); townMap(); }, 'Sechs Farben': () => { stadt(); sheet19(); }, Spraytour: () => { stadt(); openTour(); }, Spielstand: () => { stadt(); pause(); backup9(); }, Inselschwung: () => { stadt(); brief21(); }, Einzeluebungen: () => { stadt(); choose22(); },
          'Pause im Zeitlauf': () => { stadt(); startRace(0); pause(); }, 'Pause im Inselschwung': () => { stadt(); start21('guide', 2); pause(); }, Auftraege: () => { change('home'); briefing10(); }, Training: () => { change('home'); training(); }, Dachparkour: () => { change('home'); park27(); }, 'Dachparkour aus der Pause': () => { stadt(); pause(); park27(true); }, Info: () => { change('home'); $('info').click(); }, Ziel: () => { begin(); bild(3); finish(); change; } };
        for (const [n, f] of Object.entries(alle)) { f(); pruefe(n); }
        change('home'); help(false); [...$('prefNav').children].forEach((b, i) => { b.click(); pruefe('Optionen ' + (i + 1)); }); change('home');
        return { aus, zahl };
      });
      t.diagnostic(`${width} x ${height}: ${r.zahl} Fenster`); funde.push(...r.aus.map(f => `${width}x${height} ${f}`));
    }
    assert.deepEqual(funde, []); assert.deepEqual(a.probleme, []);
  } finally { await a.schliesse(); }
});
