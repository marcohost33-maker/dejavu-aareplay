// Prueft die ausgelieferte Spieldatei ohne Abhaengigkeiten. Exit 1 bei Abweichung.
//   node tools/pruefen.mjs [ordner]
// Fassung und Dateiname folgen aus dem Titel, es steht hier keine Nummer.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const WURZEL = fileURLToPath(new URL('..', import.meta.url));
// Adressen, die nur als Text vorkommen: Projektseite, zwei aus den Lizenzen, XML-Namensraum in three.js.
const TEXTADRESSEN = ['https://github.com/marcohost33-maker/dejavu-aareplay', 'http://scripts.sil.org/OFL', 'https://github.com/jpt/barlow', 'http://www.w3.org/1999/xhtml'];
const hash = (roh, form) => createHash('sha256').update(roh).digest(form);
const spiele = ordner => (existsSync(ordner) ? readdirSync(ordner) : []).filter(n => /^DEJA_VU_.*\.html$/.test(n)).sort();

export function fassung(html) {
  return html.match(/<title>[^<]*\b(R\d+(?:\.\d+)*)\b[^<]*<\/title>/)?.[1] ?? null;
}

export function richtlinie(html) {
  const metas = [...html.matchAll(/<meta\b[^>]*http-equiv="Content-Security-Policy"[^>]*>/gi)];
  if (metas.length !== 1) throw Error(`${metas.length} statt 1 Content-Security-Policy`);
  const erstes = html.search(/<(script|style)\b/i);
  if (erstes >= 0 && metas[0].index > erstes) throw Error('Content-Security-Policy steht hinter dem ersten Inhalt');
  const aus = {};
  for (const teil of metas[0][0].match(/content="([^"]*)"/)[1].split(';')) {
    const [name, ...werte] = teil.trim().split(/\s+/);
    if (name) aus[name] = werte;
  }
  return aus;
}

export function cspFehler(html) {
  let p;
  try { p = richtlinie(html); } catch (e) { return [e.message]; }
  const schlecht = [], wert = n => (p[n] ?? []).join(' ');
  for (const n of ['default-src', 'connect-src', 'base-uri', 'form-action']) if (wert(n) !== "'none'") schlecht.push(`${n} ist nicht 'none'`);
  const skripte = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].map(m => `'sha256-${hash(m[1], 'base64')}'`);
  if (!skripte.length || wert('script-src') !== skripte.join(' ')) schlecht.push('script-src passt nicht zum Skript');
  const stile = [...html.replace(/<script\b[\s\S]*?<\/script>/g, '').matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)].map(m => `'sha256-${hash(m[1], 'base64')}'`);
  if (wert('style-src') !== stile.join(' ')) schlecht.push('style-src passt nicht zum Stil');
  for (const [n, werte] of Object.entries(p)) for (const w of werte) {
    if (!/^('none'|'sha256-[A-Za-z0-9+/=]+'|data:)$/.test(w)) schlecht.push(`${n} erlaubt ${w}`);
  }
  const geruest = html.replace(/(<(script|style)\b[^>]*>)[\s\S]*?<\/\2>/g, '$1');
  if (/<script\b[^>]*\ssrc|<link\b|<(iframe|object|embed|base)\b/i.test(geruest)) schlecht.push('nachgeladene Datei');
  if (/<[^>]*\son[a-z]+\s*=/i.test(geruest)) schlecht.push('Ereignis-Attribut im HTML');
  return schlecht;
}

export function adressFehler(html) {
  const funde = html.match(/\b(?:https?|wss?|ftp):\/\/[^\s"'<>)`]*/g) ?? [];
  return [...new Set(funde.map(a => a.replace(/[.,;]+$/, '')))].filter(a => !TEXTADRESSEN.includes(a)).map(a => 'Netzadresse ' + a);
}

export function fassungsFehler(html, datei) {
  const f = fassung(html), schlecht = [];
  if (!f) return ['keine Fassung im Titel'];
  if (datei !== `DEJA_VU_Aareplay_${f.replaceAll('.', '_')}.html`) schlecht.push(`Dateiname passt nicht zu ${f}`);
  const koerper = html.slice(html.indexOf('<body')).replace(/<script\b[\s\S]*?<\/script>/g, '').replace(/<[^>]*>/g, ' ');
  const genannt = [...new Set(koerper.match(/\bR\d+(?:\.\d+)*\b/g) ?? [])];
  if (!genannt.includes(f)) schlecht.push(`${f} ist im Menue nicht sichtbar`);
  for (const g of genannt) if (g !== f) schlecht.push(`Menue nennt ${g} statt ${f}`);
  return schlecht;
}

export function summenFehler(ordner) {
  const liste = join(ordner, 'SHA256SUMS.txt');
  if (!existsSync(liste)) return ['SHA256SUMS.txt fehlt'];
  const dateien = [...spiele(ordner), ...spiele(join(ordner, 'archiv')).map(n => 'archiv/' + n)].sort();
  const soll = dateien.map(n => `${hash(readFileSync(join(ordner, n)), 'hex')}  ${n}\n`).join('');
  return readFileSync(liste, 'utf8') === soll ? [] : ['SHA256SUMS.txt passt nicht zu den Dateien'];
}

export function pruefe(ordner = WURZEL) {
  const namen = spiele(ordner);
  if (namen.length !== 1) return [['Spieldatei', [`${namen.length} statt 1 Spieldatei im Wurzelordner`]]];
  const html = readFileSync(join(ordner, namen[0]), 'utf8'), f = fassung(html);
  const texte = ['README.md', 'index.html', 'CHANGELOG.md'].filter(n => existsSync(join(ordner, n)));
  return [
    ['Sicherheitsrichtlinie', cspFehler(html)],
    ['Netzadressen', adressFehler(html)],
    ['Fassung ' + f, fassungsFehler(html, namen[0])],
    ['Fassung in Begleittexten', texte.filter(n => !new RegExp(`\\b${f?.replaceAll('.', '[._]')}(?![\\d.]*\\d)`).test(readFileSync(join(ordner, n), 'utf8'))).map(n => `${n} nennt ${f} nicht`)],
    ['Pruefsummen', summenFehler(ordner)],
  ];
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  for (const [name, fehler] of pruefe(process.argv[2] ? resolve(process.argv[2]) : WURZEL)) {
    console.log(fehler.length ? `FEHLER  ${name}: ${fehler.join('; ')}` : `ok      ${name}`);
    if (fehler.length) process.exitCode = 1;
  }
}
