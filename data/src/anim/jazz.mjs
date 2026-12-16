// Animações do Jazz. Convenção: perna de trabalho = direita (R), apoio = esquerda (L); pés paralelos (r = 0).
// f = índice da fase da ficha técnica (0 preparação, 1 execução, 2 finalização).
// Isolamentos usam cs/cf (costelas), hs/hp (cabeça), oL/oR (ombros) e o deslize de quadril qd().
import {
  anim as A, $, perna, pe, posicao as P, bracos, bracoN, braco, plie, relevePe, MEIA, giro, noAr,
  retire, retireParalelo, attitude, comprimento, outro
} from './_dsl.mjs';

const RAD = Math.PI / 180;
const ZERO = {
  yaw: 0, tf: 0, tl: 0, tt: 0, pt: 0, hf: 0, hl: 0, ht: 0, hs: 0, hp: 0, cs: 0, cf: 0, oL: 0, oR: 0,
  jh: 0, air: 0, pit: 0, rol: 0, tx: 0, tz: 0
};
const PAR = P('paralela');
/** pé paralelo no chão: frente (+) / trás (−), dentro (+ cruza) / fora (−) */
const pp = (l, frente = 0, dentro = 0, x = {}) => pe(l, dentro, frente, 0, x);
const pl = b => plie(b, 'L', 'R');
const meia = (...l) => relevePe(MEIA, ...l);
const BX = bracos('baixo'), J2 = bracos('jazz2'), FR = bracos('frente'), CIMA = bracos('cima'), CINT = bracos('cintura');
const V = bracos({ d: 40, h: 140, r: 0, e: 0 });
const DIAG = bracos({ d: 60, h: 40, r: 0, e: 5 });
const PREP = $(bracoN('R', { d: 5, h: 80, r: -60, e: 60 }), bracoN('L', 'jazz2')); // preparação de giro do jazz
const B1 = bracos({ d: 15, h: 70, r: -65, e: 40 });
const I = $(PAR, BX, ZERO);
const salto = h => ({ air: h });
const chao = { air: 0 };
/** deslize do quadril: dx > 0 direita, dz > 0 frente (pernas inclinam, costelas compensam) */
const qd = (dx, dz = 0) => ({ rol: -6 * dx, tl: 6 * dx, cs: 9 * dx, pit: 6 * dz, tf: -6 * dz, cf: -9 * dz });
/** afundo (lunge): perna l à frente dobrada (b), a outra esticada atrás, pés no chão */
function afundo(l, F, b, x = {}) {
  const Lf = comprimento(b), hF = Math.asin(Math.min(1, F / Lf));
  const Y = Lf * Math.cos(hF);
  const Bk = Math.sqrt(Math.max(0, 0.875 ** 2 - Y ** 2));
  return $(pp(l, F, 0, { b }), pp(outro(l), -Bk, 0, { p: 25 }), x);
}
/** caminhada: n passos a partir de t0, alternando o pé plantado (apoio troca a cada passo) */
function anda(t0, n, { comp = 0.3, b = 0, cruza = 0, dt = 1, prim = 'R', r = 0, alt = () => ({}), meiaP = 0, k = 50 } = {}) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const l = i % 2 ? outro(prim) : prim, o = outro(l);
    const t = t0 + (i + 1) * dt;
    out.push([t - dt / 2, $(perna(l, { d: 0, h: 22, r, k, b, p: 40 }), pe(o, 0, 0, r, { b, p: meiaP }))]);
    out.push([t, $(pe(l, cruza, comp / 2, r, { b, p: meiaP }), pe(o, 0, -comp / 2, r, { b, p: 35 }), { ap: l }, alt(i, l))]);
  }
  return out;
}
/** pirueta: preparação em 4ª paralela, relevé com a perna de trabalho na pose dada, giro e final em 4ª */
function pirueta(pose, { voltas = 1, bpm = 100, bracosGiro = B1, cam = 30, fim = null } = {}) {
  const g = 1.2 * voltas;
  return A({ bpm, cam, kf: [
    [0, $(I, J2, { ap: 'L', f: 0 })],
    [1, $(pp('L', 0.12, 0, { b: 45 }), pp('R', -0.22, 0, { b: 25, p: 20 }), PREP)],
    [2, $(pp('L', 0, 0, { p: MEIA }), pose, bracosGiro, { f: 1 })],
    ...giro(2, g, 0, -360 * voltas),
    [2 + g + 0.6, $(pp('L', 0.12, 0, { b: 40 }), pp('R', -0.22, 0, { b: 25, p: 20 }), J2, { f: 2 })],
    [2 + g + 1.6, fim || $(PAR, BX)], [2 + g + 2.2, {}]] });
}

export default {
  /* ---------- Fundamentos ---------- */
  'jazz-paralela': A({ bpm: 60, cam: 0, kf: [[0, $(P(6), BX, ZERO, { f: 0 })], [2, $(PAR, { f: 1 })], [3, pl(18)], [4, { f: 2 }], [6, pl(0)], [7, P(6)], [8, {}]] }),
  'jazz-plie': A({ bpm: 70, cam: 35, kf: [[0, $(I, CINT, { f: 0 })], [1, pl(8)], [3, $(pl(78), { f: 1 })], [4, {}], [6, $(pl(0), { f: 2 })], [7, pl(78)], [8, {}], [10, pl(0)]] }),
  'jazz-hands': A({ bpm: 90, cam: 0, kf: [
    [0, $(I, { f: 0 })], [1, J2], [1.6, { jh: 1, f: 1 }], [3, $(V, { jh: 1 })], [4, { f: 2, jh: 0.55 }], [4.25, { jh: 1 }], [4.5, { jh: 0.55 }],
    [4.75, { jh: 1 }], [5, { jh: 0.55 }], [5.25, { jh: 1 }], [6, $(BX, { jh: 0 })]] }),
  'jazz-bracos': A({ bpm: 90, cam: 0, kf: [
    [0, $(I, { f: 0 })], [1, $(FR, { f: 1 })], [2, {}], [2.6, J2], [3.6, {}], [4.2, V], [5.2, {}], [5.8, CIMA], [6.8, { f: 2 }],
    [7.4, bracos({ d: 90, h: 40, r: 0, e: 0 })], [8.4, {}], [9, BX]] }),
  'isolamento-cabeca': A({ bpm: 80, cam: 20, kf: [
    [0, $(I, CINT, { f: 0 })], [1, { hs: 5, f: 1 }], [2, { hs: -5 }], [3, { hs: 0 }], [4, { hp: 5 }], [5, { hp: -4 }], [6, { hp: 0, f: 2 }],
    [6.5, { hs: 4, hp: 0, e: 'l' }], [7, { hs: 0, hp: 4, e: 'l' }], [7.5, { hs: -4, hp: 0, e: 'l' }], [8, { hs: 0, hp: -4, e: 'l' }],
    [8.5, { hs: 4, hp: 0, e: 'l' }], [9.2, { hs: 0 }]] }),
  'isolamento-ombros': A({ bpm: 80, cam: 0, kf: [
    [0, $(I, { f: 0 })], [1, { oR: 9, f: 1 }], [2, { oR: 0 }], [3, { oL: 9 }], [4, { oL: 0 }], [5, { oL: 9, oR: 9 }], [6, { oL: 0, oR: 0 }],
    [7, { tt: 10, f: 2 }], [7.25, { tt: -10, e: 'l' }], [7.5, { tt: 10, e: 'l' }], [7.75, { tt: -10, e: 'l' }], [8, { tt: 10, e: 'l' }],
    [8.25, { tt: -10, e: 'l' }], [8.75, { tt: 0 }]] }),
  'isolamento-costelas': A({ bpm: 80, cam: 20, kf: [
    [0, $(I, pl(15), CINT, { f: 0 })], [1, { cs: 9, f: 1 }], [2, { cs: -9 }], [3, { cs: 9 }], [4, { cs: 0 }], [5, { cf: 8 }], [6, { cf: -8 }], [7, { cf: 0, f: 2 }],
    [7.5, { cs: 8, cf: 0, e: 'l' }], [8, { cs: 0, cf: 8, e: 'l' }], [8.5, { cs: -8, cf: 0, e: 'l' }], [9, { cs: 0, cf: -8, e: 'l' }],
    [9.5, { cs: 8, cf: 0, e: 'l' }], [10.2, { cs: 0 }]] }),
  'isolamento-quadril': A({ bpm: 80, cam: 20, kf: [
    [0, $(I, pl(22), CINT, { ap: 'M', f: 0 })], [1, $(qd(1), { f: 1 })], [2, qd(-1)], [3, qd(1)], [4, qd(0)], [5, qd(0, 1)], [6, qd(0, -1)], [7, $(qd(0), { f: 2 })],
    [7.5, $(qd(1), { e: 'l' })], [8, $(qd(0, 1), { e: 'l' })], [8.5, $(qd(-1), { e: 'l' })], [9, $(qd(0, -1), { e: 'l' })], [9.5, $(qd(1), { e: 'l' })], [10.2, qd(0)]] }),
  'hip-roll': A({ bpm: 80, cam: 25, kf: [
    [0, $(I, pl(25), CINT, { ap: 'M', f: 0 })], [1, $(qd(1), { f: 1 })],
    ...[[0.7, 0.7], [0, 1], [-0.7, 0.7], [-1, 0], [-0.7, -0.7], [0, -1], [0.7, -0.7], [1, 0]].map(([x, z], i) => [1.5 + i * 0.5, $(qd(x, z), { e: 'l' })]),
    ...[[0.7, -0.7], [0, -1], [-0.7, -0.7], [-1, 0], [-0.7, 0.7], [0, 1], [0.7, 0.7], [1, 0]].map(([x, z], i) => [5.5 + i * 0.5, $(qd(x, z), { e: 'l', ...(i === 0 ? { f: 2 } : {}) })]),
    [10, qd(0)]] }),
  'body-roll': A({ bpm: 70, cam: 85, kf: [
    [0, $(I, pl(10), { f: 0 })], [1, { cf: 6, tf: -12, hp: 3, hf: -8, f: 1 }], [2, $(pl(25), { cf: 0, tf: 22, pt: 15, hp: 0, hf: 12 })],
    [3, $(pl(45), { pit: 6, tf: 12, pt: 8, cf: -4 })], [4, $(pl(50), { pit: 0, tf: 0, pt: 0, cf: 0, hf: 0, f: 2 })], [5, pl(10)],
    [6, { cf: 6, tf: -12, hp: 3, hf: -8 }], [7, $(pl(25), { cf: 0, tf: 22, pt: 15, hp: 0, hf: 12 })], [8, $(pl(45), { pit: 6, tf: 12, pt: 8, cf: -4 })],
    [9, $(pl(50), { pit: 0, tf: 0, pt: 0, cf: 0, hf: 0 })], [10, pl(10)]] }),
  'chest-pop': A({ bpm: 90, cam: 85, kf: [
    [0, $(I, pl(12), bracos({ d: 40, h: 30, r: 0, e: 30 }), { f: 0 })],
    ...[1, 2, 3, 4].flatMap(n => [[n - 0.15, { cf: 0, tf: 0 }], [n, { cf: 9, tf: -9, hf: -5, e: 'l', ...(n === 1 ? { f: 1 } : {}) }], [n + 0.4, { cf: -4, tf: 12, hf: 6, ...(n === 3 ? { f: 2 } : {}) }]]),
    [5.2, { cf: 0, tf: 0, hf: 0 }]] }),
  'shimmy': A({ bpm: 100, cam: 30, kf: [
    [0, $(I, pl(12), bracos({ d: 75, h: 55, r: 0, e: 20 }), { f: 0 })],
    ...Array.from({ length: 16 }, (_, i) => [1 + i * 0.25, { tt: i % 2 ? -12 : 12, oL: i % 2 ? 0 : 2, oR: i % 2 ? 2 : 0, e: 'l', ...(i === 0 ? { f: 1 } : i === 10 ? { f: 2 } : {}) }]),
    [5.5, { tt: 0, oL: 0, oR: 0 }]] }),
  'contracao-jazz': A({ bpm: 70, cam: 85, kf: [
    [0, $(I, pl(30), J2, { f: 0 })], [2, $(bracos({ d: 5, h: 80, r: 0, e: 30 }), { tf: 26, pt: 22, hf: 18, f: 1 })], [3, {}],
    [5, $(J2, { tf: -10, pt: 0, hf: -12, f: 2 })], [6, { tf: 0, hf: 0 }], [7, {}]] }),

  /* ---------- Passos e deslocamentos ---------- */
  'jazz-walk': A({ bpm: 100, cam: 60, kf: [
    [0, $(I, pl(35), bracos({ d: 55, h: 35, r: 0, e: 15 }), { tf: 8, ap: 'L', f: 0 })],
    ...anda(0, 4, { comp: 0.36, b: 35, cruza: 0.07, alt: (i, l) => ({ tt: l === 'R' ? -8 : 8, ...qd(l === 'R' ? 0.5 : -0.5), tf: 8, ...(i === 0 ? { f: 1 } : {}) }) }),
    [5, $(pp('L', 0, 0, { b: 35 }), pp('R', 0, 0, { b: 35 }), qd(0), { tf: 8, tt: 0, ap: 'M', f: 2 })], [6, $(pl(10), { tf: 0 })]] }),
  'jazz-run': A({ bpm: 120, cam: 75, kf: [
    [0, $(I, pl(30), bracos({ d: 30, h: 40, r: 0, e: 70 }), { tf: 10, ap: 'L', f: 0 })],
    ...anda(0, 4, { comp: 0.4, b: 30, dt: 0.5, k: 80, meiaP: 30, alt: (i, l) => ({ tt: l === 'R' ? -6 : 6, ...(i === 0 ? { f: 1 } : {}) }) }),
    [2.6, $(pp('L', 0, 0, { b: 45 }), pp('R', 0.05, 0, { b: 45 }), { tt: 0, ap: 'M', f: 2 })], [3.6, $(pl(10), { tf: 0 })]] }),
  'jazz-chasse': A({ bpm: 100, cam: 0, kf: [
    [0, $(I, pl(30), J2, { ap: 'L', f: 0 })],
    [1, $(pp('R', 0, -0.2, { b: 30 }), pp('L', 0, 0.02, { b: 10 }), { ap: 'R', f: 1 })],
    [1.5, $(pp('L', 0, 0.03, { p: 85 }), pp('R', 0, 0.03, { p: 85 }), salto(0.22))],
    [2, $(pp('L', 0, 0, { b: 35 }), pe('R', -0.12, 0, 0, { p: 60 }), chao, { ap: 'L' })],
    [2.6, $(pp('R', 0, -0.2, { b: 30 }), pp('L', 0, 0.04, { b: 5, p: 40 }), { ap: 'R' })],
    [3.1, $(pp('L', 0, 0.03, { p: 85 }), pp('R', 0, 0.03, { p: 85 }), salto(0.22))],
    [3.6, $(pp('L', 0, 0, { b: 35 }), pe('R', -0.12, 0, 0, { p: 60 }), chao, { ap: 'L', f: 2 })],
    [4.3, $(pp('R', 0, -0.2, { b: 30 }), pp('L', 0, 0.04), { ap: 'R' })], [5.2, $(PAR, pl(10), { ap: 'M' })]] }),
  'jazz-pas-de-bourree': A({ bpm: 90, cam: 30, kf: [
    [0, $(I, pl(20), J2, { ap: 'L', f: 0 })], [0.6, perna('R', { d: 0, h: 12, r: 0, k: 70, b: 0, p: 50 })],
    [1, $(pp('R', -0.12, 0.1, { p: MEIA }), pp('L', 0.03, 0, { b: 10 }), { ap: 'R', f: 1 })],
    [1.5, $(pp('L', 0, -0.2, { p: MEIA }), pp('R', 0, 0.02, { p: MEIA }), { ap: 'L' })],
    [2, $(pp('R', 0.1, 0, { b: 35 }), pp('L', -0.02, -0.12, { b: 35 }), { ap: 'R', f: 2 })], [3, {}],
    [3.6, perna('L', { d: 0, h: 12, r: 0, k: 70, b: 0, p: 50 })],
    [4, $(pp('L', -0.12, 0.1, { p: MEIA }), pp('R', 0.03, 0, { b: 10 }), { ap: 'L' })],
    [4.5, $(pp('R', 0, -0.2, { p: MEIA }), pp('L', 0, 0.02, { p: MEIA }), { ap: 'R' })],
    [5, $(pp('L', 0.1, 0, { b: 35 }), pp('R', -0.02, -0.12, { b: 35 }), { ap: 'L' })], [6, $(PAR, pl(15), { ap: 'M' })]] }),
  'ball-change': A({ bpm: 100, cam: 40, kf: [
    [0, $(I, pl(20), DIAG, { ap: 'L', f: 0 })],
    [1, $(pp('R', -0.16, 0, { p: MEIA }), pp('L', 0.02, 0, { b: 10 }), { ap: 'R', tt: -6, f: 1 })],
    [1.5, $(pp('L', 0.02, 0, { b: 35 }), pp('R', -0.12, 0, { p: 30 }), { ap: 'L', tt: 0, f: 2 })], [2.5, $(PAR, pl(20))],
    [3.5, $(pp('R', -0.16, 0, { p: MEIA }), pp('L', 0.02, 0, { b: 10 }), { ap: 'R', tt: -6 })],
    [4, $(pp('L', 0.02, 0, { b: 35 }), pp('R', -0.12, 0, { p: 30 }), { ap: 'L', tt: 0 })], [5, $(PAR, pl(20))]] }),
  'kick-ball-change': A({ bpm: 100, cam: 40, kf: [
    [0, $(I, pl(15), J2, { ap: 'L', f: 0 })], [0.6, $(perna('R', { d: 0, h: 30, r: 0, k: 60, b: 0, p: 60 }))],
    [1, $(noAr('R', 0, 95, 0), perna('L', { b: 12 }), { e: 'l', f: 1 })],
    [1.5, $(pp('R', -0.14, 0, { p: MEIA }), pp('L', 0.02, 0, { b: 10 }), { ap: 'R' })],
    [2, $(pp('L', 0.02, 0, { b: 35 }), pp('R', -0.1, 0, { p: 25 }), { ap: 'L', f: 2 })], [2.8, $(PAR, pl(15))],
    [3.6, perna('R', { d: 0, h: 30, r: 0, k: 60, b: 0, p: 60 })], [4, $(noAr('R', 0, 95, 0), perna('L', { b: 12 }), { e: 'l' })],
    [4.5, $(pp('R', -0.14, 0, { p: MEIA }), pp('L', 0.02, 0, { b: 10 }), { ap: 'R' })],
    [5, $(pp('L', 0.02, 0, { b: 35 }), pp('R', -0.1, 0, { p: 25 }), { ap: 'L' })], [6, $(PAR, pl(15))]] }),
  'step-ball-change': A({ bpm: 100, cam: 40, kf: [
    [0, $(I, pl(10), DIAG, { ap: 'L', f: 0 })],
    [1, $(pp('R', 0.12, 0, { b: 30 }), pp('L', -0.14, 0, { p: 30 }), { ap: 'R', f: 1 })],
    [1.5, $(pp('L', -0.12, 0, { p: MEIA }), pp('R', 0.06, 0, { b: 10 }), { ap: 'L' })],
    [2, $(pp('R', 0.06, 0, { b: 35 }), pp('L', -0.14, 0, { p: 25 }), { ap: 'R', f: 2 })], [3, $(PAR, pl(15), { ap: 'M' })],
    [4, $(pp('L', 0.12, 0, { b: 30 }), pp('R', -0.14, 0, { p: 30 }), { ap: 'L' })],
    [4.5, $(pp('R', -0.12, 0, { p: MEIA }), pp('L', 0.06, 0, { b: 10 }), { ap: 'R' })],
    [5, $(pp('L', 0.06, 0, { b: 35 }), pp('R', -0.14, 0, { p: 25 }), { ap: 'L' })], [6, $(PAR, pl(15), { ap: 'M' })]] }),
  'jazz-square': A({ bpm: 90, cam: 30, kf: [
    [0, $(I, pl(15), DIAG, { ap: 'L', f: 0 })],
    [1, $(pp('R', 0.16, 0.16, { b: 20 }), pp('L', 0, 0, { b: 15 }), { ap: 'R', tt: 10, f: 1 })],
    [2, $(pp('L', -0.18, 0, { b: 20 }), pp('R', 0.02, 0.08, { b: 15 }), { ap: 'L', tt: 0 })],
    [3, $(pp('R', 0, -0.2, { b: 20 }), pp('L', 0, 0, { b: 15 }), { ap: 'R' })],
    [4, $(pp('L', 0.18, 0, { b: 20 }), pp('R', 0, -0.04, { b: 15 }), { ap: 'L', f: 2 })], [5, $(PAR, pl(15), { ap: 'M' })], [6, {}]] }),
  'grapevine': A({ bpm: 100, cam: 0, kf: [
    [0, $(I, pl(10), J2, { ap: 'L', f: 0 })],
    [1, $(pp('R', 0, -0.2, { b: 15 }), pp('L', 0, 0.02, { b: 10 }), { ap: 'R', f: 1 })],
    [2, $(pp('L', -0.12, 0.16, { b: 15 }), pp('R', 0, 0, { b: 15 }), { ap: 'L', tt: -10 })],
    [3, $(pp('R', 0, -0.2, { b: 15 }), pp('L', 0, 0.02, { b: 10 }), { ap: 'R', tt: 0 })],
    [4, $(pp('L', 0.12, 0.16, { b: 15 }), pp('R', 0, 0, { b: 15 }), { ap: 'L', tt: 10, f: 2 })], [5, $(PAR, pl(10), { ap: 'M', tt: 0 })], [6, {}]] }),
  'triplet-jazz': A({ bpm: 100, cam: 60, kf: [
    [0, $(I, DIAG, { ap: 'L', f: 0 })],
    [1, $(pp('R', 0.14, 0, { b: 45 }), pp('L', -0.12, 0, { b: 20, p: 40 }), { ap: 'R', f: 1 })],
    [2, $(pp('L', 0.14, 0, { p: MEIA }), pp('R', -0.08, 0, { p: MEIA }), { ap: 'L' })],
    [3, $(pp('R', 0.14, 0, { p: MEIA }), pp('L', -0.08, 0, { p: MEIA }), { ap: 'R' })],
    [4, $(pp('L', 0.14, 0, { b: 45 }), pp('R', -0.12, 0, { b: 20, p: 40 }), { ap: 'L', f: 2 })],
    [5, $(pp('R', 0.14, 0, { p: MEIA }), pp('L', -0.08, 0, { p: MEIA }), { ap: 'R' })],
    [6, $(pp('L', 0.14, 0, { p: MEIA }), pp('R', -0.08, 0, { p: MEIA }), { ap: 'L' })], [7, $(PAR, pl(10), { ap: 'M' })]] }),

  /* ---------- Giros ---------- */
  'pivot-turn': A({ bpm: 90, cam: 0, kf: [
    [0, $(I, J2, { ap: 'L', f: 0 })],
    [1, $(pp('R', 0.22, 0, { b: 15 }), pp('L', -0.08, 0, { b: 10 }), { ap: 'M', f: 1 })],
    [1.5, $(pp('R', 0.15, 0, { p: MEIA }), pp('L', -0.15, 0, { p: MEIA }))],
    [2.5, $(pp('R', -0.15, 0, { p: MEIA }), pp('L', 0.15, 0, { p: MEIA }), { yaw: 180, ht: 0 })],
    [3, $(pp('L', 0.1, 0, { b: 25 }), pp('R', -0.18, 0, { p: 30 }), { ap: 'L', f: 2 })],
    [4, $(pp('R', 0.22, 0, { b: 15 }), pp('L', -0.08, 0, { b: 10 }), { ap: 'M' })],
    [4.5, $(pp('R', 0.15, 0, { p: MEIA }), pp('L', -0.15, 0, { p: MEIA }))],
    [5.5, $(pp('R', -0.15, 0, { p: MEIA }), pp('L', 0.15, 0, { p: MEIA }), { yaw: 360 })],
    [6, $(pp('L', 0.1, 0, { b: 25 }), pp('R', -0.18, 0, { p: 30 }), { ap: 'L' })], [7, $(PAR, { ap: 'M' })]] }),
  'paddle-turn': A({ bpm: 100, cam: 0, kf: [
    [0, $(I, pl(20), bracos({ d: 70, h: 70, r: -20, e: 25 }), { ap: 'L', f: 0 })],
    [1, $(pp('R', -0.03, -0.2, { p: MEIA, b: 10 }), pp('L', 0, 0.02, { b: 30 }), { f: 1 })],
    ...[0, 1, 2, 3].flatMap(i => [
      [1.5 + i, $(perna('R', { d: -80, h: 14, r: 0, k: 30, b: 0, p: 50 }), { yaw: 90 * i + 50, e: 'l' })],
      [2 + i, $(pp('R', -0.03, -0.2, { p: MEIA, b: 10 }), { yaw: 90 * (i + 1), e: 'l', ...(i === 3 ? { f: 2 } : {}) })]]),
    [6, $(PAR, pl(30), J2, { ap: 'M' })], [7, pl(10)]] }),
  'jazz-pirouette': pirueta(retireParalelo('R')),
  'pencil-turn': pirueta(perna('R', { d: 0, h: 3, r: 0, k: 0, b: 0, p: 85 }), { bracosGiro: bracos({ d: 5, h: 172, r: 0, e: 0 }), fim: $(P(6), pl(20), BX) }), // termina em plié com pés juntos, como pede a descrição
  'coupe-turn': pirueta(perna('R', { d: 0, h: 30, r: 0, k: 85, b: 0, p: 75 })),
  'attitude-turn-jazz': pirueta(attitude('R', 't', 80), { bracosGiro: bracos({ d: 70, h: 150, r: 0, e: 15 }, 'jazz2'), bpm: 90 }),
  'jazz-chaine': A({ bpm: 110, cam: 0, kf: [
    [0, $(I, J2, { ap: 'M', f: 0 })],
    [1, $(pp('L', 0, 0.03, { p: MEIA }), pp('R', 0, 0.03, { p: MEIA }), B1, { f: 1 })],
    ...Array.from({ length: 8 }, (_, i) => [1.5 + i * 0.5, { yaw: -180 * (i + 1), tx: -0.14 * (i + 1), ht: i % 2 ? 0 : 60, e: 'l' }]),
    [5.8, $(pp('L', 0.05, -0.05, { b: 40 }), pp('R', -0.05, -0.08, { b: 40 }), J2, { ht: 0, f: 2 })], [7, pl(10)]] }),
  'a-la-seconde-turn-jazz': A({ bpm: 100, cam: 0, kf: [
    [0, $(I, J2, { ap: 'L', f: 0 })],
    [1, $(pe('L', 0.04, 0.12, 50, { b: 45 }), pe('R', 0.04, -0.2, 50, { b: 25 }), PREP)],
    [2, $(pe('L', 0, 0, 50, { p: MEIA }), retire('R'), B1, { f: 1 })],
    [2.6, $(noAr('R', 90, 90, 50), J2, { yaw: -180, e: 'l' })],
    ...[0, 1, 2].flatMap(k => [
      [3.1 + k, $(perna('L', { b: 22, p: 0 }), { yaw: -360 * (k + 1), ht: 0, e: 'l' })],
      [3.6 + k, $(perna('L', { b: 0, p: MEIA }), { yaw: -360 * (k + 1) - 180, ht: 0, e: 'l' })]]),
    [6.1, $(retire('R'), B1, { yaw: -1440, e: 'l', f: 2 })],
    [6.8, $(pe('L', 0.04, 0.12, 50, { b: 40 }), pe('R', 0.04, -0.2, 50, { b: 25 }), J2)], [7.8, $(P(1), BX)]] }),
  'fouette-jazz': A({ bpm: 100, cam: 0, kf: [
    [0, $(I, J2, { ap: 'L', f: 0 })],
    [1, $(pe('L', 0.04, 0.12, 50, { b: 45 }), pe('R', 0.04, -0.2, 50, { b: 25 }), PREP)],
    [2, $(pe('L', 0, 0, 50, { p: MEIA }), retire('R'), B1)], [2.8, { yaw: -360, e: 'l' }],
    ...[0, 1].flatMap(k => [
      [3.3 + k * 1.6, $(perna('L', { b: 25, p: 0 }), noAr('R', 0, 85, 50), J2, { yaw: -360 * (k + 1), ...(k === 0 ? { f: 1 } : {}) })],
      [3.8 + k * 1.6, $(noAr('R', 90, 85, 50))],
      [4.2 + k * 1.6, $(perna('L', { b: 0, p: MEIA }), retire('R'), B1, { yaw: -360 * (k + 1) - 180, e: 'l' })],
      [4.6 + k * 1.6, { yaw: -360 * (k + 2), e: 'l' }]]),
    [7.6, { yaw: -360 * 4, e: 'l', f: 2 }], [8.3, $(pe('L', 0.04, 0.12, 50, { b: 40 }), pe('R', 0.04, -0.2, 50, { b: 25 }), J2)],
    [9.3, $(P(1), BX)]] }),
  'barrel-turn': A({ bpm: 90, cam: 20, kf: [
    [0, $(I, J2, { ap: 'L', f: 0 })],
    [1, $(pp('R', 0, -0.2, { b: 40 }), pp('L', 0, 0.05, { b: 10 }), { ap: 'R', f: 1 })],
    [1.6, $(pp('R', 0, 0, { b: 25, p: 30 }), noAr('L', 160, 50, 0, { k: 50 }), { tf: 38, tl: -8, yaw: -100, e: 'l' })],
    [2.4, { yaw: -280, e: 'l' }],
    [3, $(pp('L', 0, 0.05, { b: 40 }), pp('R', 0, -0.1, { b: 35 }), { tf: 0, tl: 0, yaw: -360, ap: 'M', f: 2 })], [4, $(PAR, pl(10))]] }),
  'illusion-turn': A({ bpm: 80, cam: 85, kf: [
    [0, $(I, J2, { ap: 'L', f: 0 })], [1, $(noAr('R', 0, 105, 0), perna('L', { b: 10 }), { f: 1 })],
    [2, $(perna('L', { d: 0, h: 72, r: 0, k: 0, b: 12, p: 0 }), noAr('R', 180, 100, 0), FR, { pit: 72, tf: 12, hf: -20, yaw: -180, e: 'l' })],
    [3, $(perna('L', { d: 0, h: 0, r: 0, k: 0, b: 10, p: 0 }), noAr('R', 0, 95, 0), J2, { pit: 0, tf: 0, hf: 0, yaw: -360, e: 'l', f: 2 })],
    [4, $(PAR, BX)], [5, {}]] }),
  'axel-turn': A({ bpm: 90, cam: 20, kf: [
    [0, $(I, J2, { ap: 'L', f: 0 })],
    [1, $(pp('R', 0.22, 0, { b: 40 }), pp('L', -0.12, 0, { p: 30 }), { ap: 'R', f: 1 })],
    [1.5, $(perna('L', { d: 0, h: 90, r: 0, k: 95, b: 0, p: 70 }), pp('R', 0, 0, { p: 85 }), CIMA, salto(0.32), { ap: 'P', yaw: 150, e: 'l' })],
    [1.9, $(perna('R', { d: 0, h: 40, r: 0, k: 90, b: 0, p: 70 }), salto(0.36), { yaw: 280, e: 'l' })],
    [2.4, $(pp('L', 0, 0, { b: 45 }), perna('R', { d: 0, h: 35, r: 0, k: 80, b: 0, p: 70 }), J2, chao, { yaw: 360, ap: 'L', f: 2 })],
    [3.4, $(PAR, BX, { ap: 'M' })]] }),

  /* ---------- Chutes e linhas ---------- */
  'jazz-kick': A({ bpm: 100, cam: 75, kf: [
    [0, $(I, pl(10), J2, { ap: 'L', f: 0 })], [0.7, perna('L', { b: 18 })],
    [1, $(noAr('R', 0, 125, 0), perna('L', { b: 8 }), { e: 'l', f: 1 })], [1.8, $(pp('R', 0, 0, { b: 10 }), perna('L', { b: 10 }))],
    [2.7, perna('L', { b: 18 })], [3, $(noAr('R', 0, 125, 0), perna('L', { b: 8 }), { e: 'l' })],
    [3.8, $(pp('R', 0, 0, { b: 10 }), perna('L', { b: 10 }), { f: 2 })], [4.8, {}]] }),
  'fan-kick': A({ bpm: 90, cam: 10, kf: [
    [0, $(I, J2, { ap: 'L', f: 0 })], [0.8, noAr('R', -40, 45, 0)],
    [1.2, $(noAr('R', -35, 85, 0), { f: 1 })], [1.6, noAr('R', 5, 125, 10)], [2, noAr('R', 60, 95, 30)], [2.4, noAr('R', 90, 50, 30)],
    [3, $(pp('R', 0, -0.1), { f: 2 })], [3.6, PAR], [4.4, {}]] }),
  'hitch-kick': A({ bpm: 90, cam: 75, kf: [
    [0, $(I, J2, { ap: 'L', f: 0 })], [0.8, perna('L', { b: 35 })],
    [1.2, $(noAr('R', 0, 85, 0), { f: 1 })],
    [1.5, $(pp('R', 0, 0, { p: 85 }), noAr('L', 0, 95, 0), salto(0.35), { ap: 'P', e: 'l' })],
    [2, $(pp('R', 0, 0, { b: 40 }), noAr('L', 0, 45, 0), chao, { ap: 'R', f: 2 })], [3, $(PAR, BX, { ap: 'M' })], [3.8, {}]] }),
  'layout': A({ bpm: 70, cam: 85, kf: [
    [0, $(I, J2, { ap: 'L', f: 0 })], [1, $(perna('L', { b: 25 }), pp('R', 0.15, 0, { p: 85 }))],
    [2, $(noAr('R', 0, 110, 0), perna('L', { b: 15 }), bracos({ d: 0, h: 170, r: 0, e: 0 }), { tf: -48, hf: -22, f: 1 })], [3.2, {}],
    [4.2, $(pp('R', 0, 0), perna('L', { b: 0 }), J2, { tf: 0, hf: 0, f: 2 })], [5.2, BX]] }),
  'jazz-split': A({ bpm: 60, cam: 85, kf: [
    [0, $(I, J2, { ap: 'L', f: 0 })],
    [1, $(pp('R', 0.4, 0, { p: 85 }), pp('L', -0.15, 0, { b: 70 }), { ap: 'M' })],
    [2.5, $(perna('R', { d: 0, h: 90, r: 0, k: 0, b: 0, p: 85 }), perna('L', { d: 180, h: 88, r: 0, k: 85, b: 0, p: 80 }), { ap: 'P', f: 1 })],
    [4, $(FR, { tf: 40, hf: -15, f: 2 })], [5.5, {}], [6.5, $(J2, { tf: 0, hf: 0 })],
    [8, $(pp('R', 0.4, 0, { p: 85 }), pp('L', -0.15, 0, { b: 70 }), { ap: 'M' })], [9, $(PAR, BX)]] }),
  'hinge': A({ bpm: 60, cam: 85, kf: [
    [0, $(ZERO, perna('L', { d: 0, h: 0, r: 0, k: 90, b: 0, p: 85 }), perna('R', { d: 0, h: 0, r: 0, k: 90, b: 0, p: 85 }), FR, { ap: 'M', f: 0 })],
    [2, $(perna('L', { k: 130 }), perna('R', { k: 130 }), { pit: -40, hf: 18, f: 1 })], [3.5, {}],
    [5, $(perna('L', { k: 90 }), perna('R', { k: 90 }), { pit: 0, hf: 0, f: 2 })], [6.5, {}]] }),
  'jazz-lunge': A({ bpm: 70, cam: 75, kf: [
    [0, $(I, { ap: 'L', f: 0 })], [1.5, $(afundo('R', 0.45, 75), V, { ap: 'R', f: 1 })], [3, { tf: 18, f: 2 }], [4, {}],
    [5.5, $(PAR, BX, { tf: 0, ap: 'M' })], [6, {}]] }),

  /* ---------- Saltos ---------- */
  'jazz-leap': A({ bpm: 90, cam: 85, kf: [
    [0, $(I, J2, { ap: 'L', f: 0 })], [1, $(pp('L', 0, 0, { b: 40 }), pp('R', 0.18, 0, { p: 40 }))],
    [1.5, $(noAr('R', 0, 90, 0), noAr('L', 180, 75, 0), bracos({ d: 5, h: 100, r: 0, e: 0 }, 'jazz2'), salto(0.4), { ap: 'P', f: 1 })],
    [1.9, $(noAr('L', 180, 82, 0), salto(0.45))],
    [2.4, $(pp('R', 0, 0, { b: 40 }), noAr('L', 180, 40, 0), J2, chao, { ap: 'R', f: 2 })], [3.4, $(PAR, BX, { ap: 'M' })]] }),
  'stag-leap': A({ bpm: 90, cam: 85, kf: [
    [0, $(I, J2, { ap: 'L', f: 0 })], [1, $(pp('L', 0, 0, { b: 40 }), pp('R', 0.18, 0, { p: 40 }))],
    [1.5, $(perna('R', { d: 0, h: 85, r: 0, k: 95, b: 0, p: 80 }), noAr('L', 180, 75, 0), bracos({ d: 5, h: 100, r: 0, e: 0 }, 'jazz2'), salto(0.4), { ap: 'P', f: 1 })],
    [1.9, $(noAr('L', 180, 82, 0), salto(0.45))],
    [2.4, $(pp('R', 0, 0, { b: 40 }), noAr('L', 180, 40, 0), J2, chao, { ap: 'R', f: 2 })], [3.4, $(PAR, BX, { ap: 'M' })]] }),
  'switch-leap': A({ bpm: 80, cam: 85, kf: [
    [0, $(I, J2, { ap: 'L', f: 0 })], [1, $(pp('L', 0, 0, { b: 40 }), pp('R', 0.15, 0, { p: 40 }))],
    [1.4, $(noAr('R', 0, 70, 0), pp('L', 0, 0, { p: 85 }), salto(0.25), { ap: 'P', f: 1 })],
    [1.8, $(perna('R', { d: 0, h: 10, r: 0, k: 40, b: 0, p: 80 }), salto(0.4))],
    [2.2, $(noAr('R', 180, 85, 0), noAr('L', 0, 90, 0), bracos({ d: 5, h: 100, r: 0, e: 0 }, 'jazz2'), salto(0.45))],
    [2.7, $(pp('L', 0, 0, { b: 40 }), noAr('R', 180, 40, 0), J2, chao, { ap: 'L', f: 2 })], [3.7, $(PAR, BX, { ap: 'M' })]] }),
  'toe-touch': A({ bpm: 90, cam: 0, kf: [
    [0, $(I, J2, { ap: 'M', f: 0 })], [1, $(pl(50), bracos({ d: 20, h: 20, r: 0, e: 30 }))],
    [1.5, $(noAr('L', 90, 95, 65), noAr('R', 90, 95, 65), bracos({ d: 80, h: 105, r: 0, e: 0 }), salto(0.45), { ap: 'P', f: 1 })], [1.8, salto(0.5)],
    [2.3, $(PAR, pl(50), J2, chao, { ap: 'M', f: 2 })], [3.3, $(pl(0), BX)]] }),
  'c-jump': A({ bpm: 90, cam: 85, kf: [
    [0, $(I, J2, { ap: 'M', f: 0 })], [1, pl(50)],
    [1.5, $(perna('L', { d: 160, h: 25, r: 0, k: 95, b: 0, p: 80 }), perna('R', { d: 160, h: 25, r: 0, k: 95, b: 0, p: 80 }), bracos({ d: 30, h: 160, r: 0, e: 0 }), salto(0.45), { ap: 'P', tf: -32, hf: -25, f: 1 })],
    [1.8, salto(0.5)], [2.3, $(PAR, pl(50), J2, chao, { ap: 'M', tf: 0, hf: 0, f: 2 })], [3.3, $(pl(0), BX)]] }),
  'calypso': A({ bpm: 80, cam: 30, kf: [
    [0, $(I, J2, { ap: 'L', f: 0 })], [1, $(pp('R', 0.2, 0, { b: 45 }), pp('L', -0.12, 0, { p: 30 }), { ap: 'R' })],
    [1.5, $(perna('L', { d: 0, h: 85, r: 0, k: 95, b: 0, p: 80 }), pp('R', 0, 0, { p: 85 }), V, salto(0.35), { ap: 'P', yaw: 90, tf: -10, e: 'l', f: 1 })],
    [2, $(attitude('R', 't', 85), salto(0.42), { yaw: 180, tf: -28, hf: -15, e: 'l' })],
    [2.5, $(pp('L', 0, 0, { b: 45 }), perna('R', { d: 180, h: 45, r: 30, k: 60, b: 0, p: 80 }), J2, chao, { tf: 0, hf: 0, ap: 'L', f: 2 })],
    [3.5, $(PAR, BX, { ap: 'M' })], [4.5, { yaw: 360 }]] }),
  'tour-jete-jazz': A({ bpm: 80, cam: 30, kf: [
    [0, $(I, J2, { ap: 'L', f: 0 })], [1, $(pp('R', 0.2, 0, { b: 45 }), pp('L', -0.12, 0, { p: 30 }), { ap: 'R' })],
    [1.5, $(noAr('L', 0, 95, 0), pp('R', 0, 0, { p: 85 }), CIMA, salto(0.35), { ap: 'P', yaw: 90, e: 'l', f: 1 })],
    [1.9, $(noAr('L', 0, 30, 0), noAr('R', 180, 60, 0), salto(0.42), { yaw: 180, e: 'l' })],
    [2.3, $(pp('L', 0, 0, { b: 45 }), noAr('R', 180, 80, 0), bracos('arab', 'arabT'), chao, { ap: 'L', f: 2 })],
    [3.3, {}], [4, $(PAR, BX, { ap: 'M' })], [5, { yaw: 360 }]] }),
  'sissonne-jazz': A({ bpm: 90, cam: 75, kf: [
    [0, $(P(6), BX, ZERO, { ap: 'M', f: 0 })], [1, $(pl(50), J2)],
    [1.5, $(noAr('R', 0, 60, 0), noAr('L', 180, 60, 0), salto(0.4), { ap: 'P', f: 1 })],
    [2.1, $(pp('R', 0, 0, { b: 45 }), noAr('L', 180, 45, 0), chao, { ap: 'R', f: 2 })], [2.9, $(P(6), pl(20), { ap: 'M' })], [3.7, $(pl(0), BX)]] }),

  /* ---------- Estilos ---------- */
  'fosse-walk': A({ bpm: 90, cam: 30, kf: [
    [0, $(I, pl(15), bracos({ d: 25, h: 18, r: 0, e: 5 }), { tf: 10, hf: 8, ap: 'L', f: 0 })],
    ...anda(0, 4, { comp: 0.22, b: 20, r: -18, k: 25, alt: (i, l) => ({ ...qd(l === 'R' ? 0.7 : -0.7), tf: 10, jh: 1, ...(i === 0 ? { f: 1 } : {}) }) }),
    [5, $(pe('L', 0.02, 0, -18, { b: 15 }), pe('R', 0.02, 0.05, -18, { b: 25, p: 40 }), qd(-0.8), bracos({ d: 40, h: 30, r: 0, e: 10 }), { jh: 1, hf: -5, ht: 20, ap: 'M', f: 2 })],
    [6.5, {}]] }),
  'charleston': A({ bpm: 110, cam: 30, kf: [
    [0, $(P(6), BX, ZERO, pl(12), { ap: 'L', f: 0 })], // pés juntos, joelhos soltos
    ...[0, 4].flatMap(t0 => [
      [t0 + 1, $(pe('R', 0, 0.18, -30, { b: 15 }), pe('L', 0, -0.05, 30, { b: 10 }), bracos({ d: 0, h: 40, r: 0, e: 20 }, { d: 180, h: 40, r: 0, e: 20 }), { ap: 'R', ...(t0 ? {} : { f: 1 }) })],
      [t0 + 2, $(noAr('L', 0, 45, 30), pe('R', 0, 0, 30, { b: 15 }), bracos({ d: 180, h: 40, r: 0, e: 20 }, { d: 0, h: 40, r: 0, e: 20 }))],
      [t0 + 3, $(pe('L', 0, -0.05, -30, { b: 15 }), pe('R', 0, 0.12, -30, { b: 10 }), bracos({ d: 0, h: 40, r: 0, e: 20 }, { d: 180, h: 40, r: 0, e: 20 }), { ap: 'L', ...(t0 ? { f: 2 } : {}) })],
      [t0 + 4, $(pe('R', 0, -0.3, 30, { p: 70 }), pe('L', 0, 0, 30, { b: 15 }), bracos({ d: 180, h: 40, r: 0, e: 20 }, { d: 0, h: 40, r: 0, e: 20 }))]]),
    [9, $(PAR, pl(12), BX, { ap: 'M' })]] }),
  'suzie-q': A({ bpm: 100, cam: 15, kf: [
    [0, $(I, pl(20), bracos({ d: 30, h: 60, r: -40, e: 70 }), { tf: 6, ap: 'M', f: 0 })],
    ...Array.from({ length: 8 }, (_, i) => [1 + i * 0.5, $(perna('L', { r: i % 2 ? -40 : 40 }), perna('R', { r: i % 2 ? 40 : -40 }), { tx: 0.06 * (i + 1), tt: i % 2 ? -6 : 6, ...(i === 0 ? { f: 1 } : i === 6 ? { f: 2 } : {}) })]),
    [5.5, $(perna('L', { r: 0 }), perna('R', { r: 0 }), { tt: 0 })]] }),
  'cakewalk': A({ bpm: 100, cam: 75, kf: [
    [0, $(I, bracos({ d: 60, h: 50, r: -40, e: 95 }), { tf: -12, hf: -8, ap: 'L', f: 0 })],
    ...[0, 1, 2, 3].flatMap(i => {
      const l = i % 2 ? 'L' : 'R', o = outro(l);
      return [[0.5 + i, $(noAr(l, 0, 70, 0, { k: 35 }), pp(o, 0, 0), { tf: -12, ...(i === 0 ? { f: 1 } : {}) })],
        [1 + i, $(pp(l, 0.18, 0), pp(o, -0.18, 0, { p: 40 }), { ap: l })]];
    }),
    [5, $(PAR, V, { tf: -6, hf: -10, jh: 1, ap: 'M', f: 2 })], [6, {}]] }),
  'knee-slide': A({ bpm: 100, cam: 85, kf: [
    [0, $(I, J2, { ap: 'L', f: 0 })],
    ...anda(0, 2, { comp: 0.45, b: 25, dt: 0.6 }),
    [2.2, $(perna('L', { d: 0, h: 10, r: 0, k: 95, b: 0, p: 85 }), perna('R', { d: 0, h: 10, r: 0, k: 95, b: 0, p: 85 }), { ap: 'P', tf: -10, f: 1 })],
    [3.2, $(perna('L', { h: 0, k: 90 }), perna('R', { h: 0, k: 90 }), V, { tz: 0.55, tf: -35, hf: -20 })],
    [4.2, { tz: 0.6, f: 2 }], [5.5, {}]] }),
  'jazz-fall': A({ bpm: 70, cam: 85, kf: [
    [0, $(I, J2, { ap: 'L', f: 0 })], [1, pp('R', -0.25, 0, { p: 85 })],
    [2, $(perna('L', { d: 0, h: 0, r: 0, k: 0, b: 105, p: 0 }), perna('R', { d: 180, h: 15, r: 0, k: 110, b: 0, p: 85 }), FR, { tf: 25, f: 1 })],
    [3, $(perna('L', { b: 80 }), perna('R', { d: 0, h: 70, k: 20 }), bracos({ d: 30, h: 20, r: 0, e: 0 }), { ap: 'P', pit: -45, tf: 15 })],
    [4, $(perna('L', { d: 0, h: 20, k: 40, b: 0, p: 60 }), perna('R', { d: 0, h: 15, k: 0, b: 0, p: 85 }), bracos({ d: 80, h: 100, r: 0, e: 0 }), { pit: -90, tf: 0, hf: 30, f: 2 })],
    [5.5, {}], [7, $(perna('L', { d: 0, h: 80, k: 120, b: 0 }), perna('R', { d: 0, h: 80, k: 120, b: 0 }), FR, { pit: -30, tf: 25, hf: 0 })],
    [8.5, $(I, J2, { ap: 'M' })]] }),
  'catch-step': A({ bpm: 110, cam: 75, kf: [
    [0, $(I, pl(15), DIAG, { ap: 'R', f: 0 }, pp('R', 0.15, 0, { b: 20 }), pp('L', -0.15, 0, { p: 40 }))],
    ...[0, 1, 2].flatMap(i => [
      [0.5 + i, $(pp('L', -0.04, 0, { p: MEIA }), pp('R', 0.06, 0, { b: 10, p: 20 }), { ap: 'L', ...(i === 0 ? { f: 1 } : {}) })],
      [1 + i, $(pp('R', 0.2, 0, { b: 25 }), pp('L', -0.12, 0, { p: 40 }), { ap: 'R', ...(i === 2 ? { f: 2 } : {}) })]]),
    [4, $(PAR, pl(15), { ap: 'M' })]] }),
  'shorty-george': A({ bpm: 100, cam: 30, kf: [
    [0, $(P(6), pl(75), bracos({ d: 10, h: 35, r: 0, e: 15 }), ZERO, { tf: 18, ap: 'L', f: 0 })],
    ...anda(0, 4, { comp: 0.18, b: 75, cruza: 0.04, k: 85, alt: (i, l) => ({ ...qd(l === 'R' ? 1.1 : -1.1), tf: 18, tt: l === 'R' ? -10 : 10, ...(i === 0 ? { f: 1 } : i === 3 ? { f: 2 } : {}) }) }),
    [5, $(P(6), pl(75), qd(0), { tf: 18, tt: 0, ap: 'M' })], [6, $(pl(10), { tf: 0 })]] }),
  'flick-kick': A({ bpm: 100, cam: 75, kf: [
    [0, $(I, J2, { ap: 'L', f: 0 })], [1, $(perna('R', { d: 0, h: 60, r: 0, k: 105, b: 0, p: 80 }), perna('L', { b: 12 }), { f: 1 })],
    [1.35, $(noAr('R', 0, 65, 0), { e: 'l' })], [1.8, $(perna('R', { k: 105 }), { f: 2 })], [2.5, {}],
    [2.85, $(noAr('R', 0, 65, 0), { e: 'l' })], [3.3, perna('R', { k: 105 })], [4.2, $(pp('R', 0, 0), perna('L', { b: 0 }))]] }),
  'fall-off-the-log': A({ bpm: 90, cam: 20, kf: [
    [0, $(I, J2, { ap: 'L', f: 0 })],
    [1, $(pp('R', 0.12, 0.18, { b: 15 }), pp('L', 0, 0, { b: 10 }), { tt: 10 })],
    [1.6, $(pp('R', 0, 0.05, { b: 30 }), noAr('L', 120, 40, 0, { k: 30 }), { ap: 'R', rol: 22, tl: -8, hl: 12, f: 1 })],
    [2.4, $(pp('L', 0, -0.2, { b: 30 }), pp('R', 0, 0.04, { b: 10 }), { ap: 'L', rol: 0, tl: 0, hl: 0, tt: 0, f: 2 })],
    [3.4, $(pp('L', 0.12, 0.18, { b: 15 }), pp('R', 0, 0, { b: 10 }), { ap: 'R', tt: -10 })],
    [4, $(pp('L', 0, 0.05, { b: 30 }), noAr('R', 120, 40, 0, { k: 30 }), { ap: 'L', rol: -22, tl: 8, hl: -12 })],
    [4.8, $(pp('R', 0, -0.2, { b: 30 }), pp('L', 0, 0.04, { b: 10 }), { ap: 'R', rol: 0, tl: 0, hl: 0, tt: 0 })], [5.8, $(PAR, BX, { ap: 'M' })]] })
};
