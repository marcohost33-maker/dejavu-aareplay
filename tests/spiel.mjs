// Gemeinsamer Start fuer die Browserpruefungen.
//   DVA_BROWSER=chromium|firefox|webkit   DVA_DATEI=andere Spieldatei
// Laeuft mit Software-Darstellung und ist kein Beleg fuer echte Geraete.
import { readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { WURZEL } from '../tools/pruefen.mjs';

export const DATEI = process.env.DVA_DATEI ? resolve(process.env.DVA_DATEI)
  : join(WURZEL, readdirSync(WURZEL).find(n => /^DEJA_VU_.*\.html$/.test(n)));
export const BROWSER = process.env.DVA_BROWSER || 'chromium';
const playwright = createRequire(import.meta.url)('playwright');
if (!['chromium', 'firefox', 'webkit'].includes(BROWSER)) throw Error('DVA_BROWSER unbekannt: ' + BROWSER);

export const starte = () => playwright[BROWSER].launch(BROWSER === 'chromium' ? { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } : {});

/** speicher: Eintraege vor dem ersten Laden. takt: Bilder nur auf Anforderung (bild()). vorher: Skript vor dem Spiel. */
export async function oeffne(browser, { speicher = {}, takt = true, vorher, breite = 960, hoehe = 540, touch = false, kontext, optionen = {} } = {}) {
  const eigen = !kontext;
  kontext ??= await browser.newContext({ viewport: { width: breite, height: hoehe }, hasTouch: touch, acceptDownloads: true, ...optionen });
  const seite = await kontext.newPage(), probleme = [];
  seite.setDefaultTimeout(60_000);
  seite.on('pageerror', e => probleme.push('Fehler: ' + e.message));
  seite.on('console', m => { if (m.type() === 'error') probleme.push('Konsole: ' + m.text()); });
  seite.on('request', r => { if (!/^(file|data|blob):/.test(r.url())) probleme.push('Netz: ' + r.url()); });
  await seite.addInitScript(({ speicher, takt }) => {
    try {
      // Nach einem Neuladen fehlt die Marke in Chromium gelegentlich. Dann duerfen die Ausgangsdaten den Stand nicht ersetzen.
      if (performance.navigation?.type !== 1 && !sessionStorage.getItem('gesetzt')) { sessionStorage.setItem('gesetzt', '1'); for (const [k, v] of Object.entries(speicher)) localStorage.setItem(k, v); }
    } catch { /* gesperrter Speicher ist ein eigener Fall */ }
    if (takt) {
      let jetzt = 0;
      const echt = window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame = f => (f.name === 'frame' ? 1 : echt(f));
      window.bild = (n = 1, ms = 1000 / 60) => { while (n-- > 0) frame(jetzt += ms); };
    }
  }, { speicher, takt });
  if (vorher) await seite.addInitScript(vorher);
  await seite.goto(pathToFileURL(DATEI).href);
  await seite.waitForFunction(() => typeof world === 'object' && !!world);
  return { seite, probleme, kontext, schliesse: () => (eigen ? kontext.close() : seite.close()) };
}
