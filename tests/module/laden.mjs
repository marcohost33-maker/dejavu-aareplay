// Fuehrt eine Pruefung im selben Geltungsbereich aus wie die Spielquellen in quelle/.
// Die Module teilen sich im Spiel einen gemeinsamen Bereich, darum werden sie hier ebenso verkettet.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';

const QUELLE = new URL('../../quelle/', import.meta.url);
const THREE = createRequire(import.meta.url)('../../quelle/three.min.js');

export const quelle = name => readFileSync(new URL(name, QUELLE), 'utf8');
export const weg = name => JSON.parse(quelle(name + '.json'));
export const STADT = ['shade', 'hero', 'climb', 'gait', 'course', 'pieces', 'aare', 'banks', 'roam', 'ink'];

/** module: Namen aus quelle/ oder {text}. vorspann: was sonst play.js bereitstellt. werte: Eingaben. */
export function rechne(module, pruefung, { vorspann = '', werte = {} } = {}) {
  const code = module.map(m => (typeof m === 'string' ? quelle(m + '.js') : m.text)).join('\n');
  return new Function('THREE', 'assert', 'werte', `${vorspann}\n${code}\nreturn (${pruefung})()`)(THREE, assert, werte);
}
export const BLICK = 'let yaw=0,pitch=.22;function clear(){}';
