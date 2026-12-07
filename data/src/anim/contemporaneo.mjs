// Animações da Dança Contemporânea. Convenção: perna de trabalho = direita (R), apoio = esquerda (L); pés paralelos.
// f = índice da fase da ficha técnica (0 preparação, 1 execução, 2 finalização).
// Chão: ap 'P' fixa a pelve; deitado de costas = pit −90; de bruços = pit 90; rolamentos = rol 90 + pit variando.
import {
  anim as A, $, perna, pe, posicao as P, bracos, bracoN, plie, relevePe, MEIA, giro, noAr, retireParalelo, comprimento, outro
} from './_dsl.mjs';

const ZERO = {
  yaw: 0, tf: 0, tl: 0, tt: 0, pt: 0, hf: 0, hl: 0, ht: 0, hs: 0, hp: 0, cs: 0, cf: 0, oL: 0, oR: 0,
  jh: 0, air: 0, pit: 0, rol: 0, tx: 0, tz: 0
};
const PAR = P('paralela');
const pp = (l, frente = 0, dentro = 0, x = {}) => pe(l, dentro, frente, 0, x);
const pl = b => plie(b, 'L', 'R');
const BX = bracos('baixo'), J2 = bracos('jazz2'), FR = bracos('frente'), CIMA = bracos('cima');
const ABERTO = bracos({ d: 80, h: 75, r: 0, e: 12 });
const SOLTO = bracos({ d: 5, h: 8, r: 0, e: 12 });
const I = $(PAR, BX, ZERO);
const salto = h => ({ air: h });
const chao = { air: 0 };
const ambas = o => $(perna('L', o), perna('R', o));
/** sentado com as solas dos pés juntas (borboleta) */
const BORBOLETA = ambas({ d: 30, h: 100, r: 105, k: 145, b: 0, p: 10 });
/** sentado com as pernas cruzadas */
const CRUZADO = ambas({ d: 20, h: 90, r: 105, k: 150, b: 0, p: 10 });
/** quarta posição sentada de Graham: perna da frente dobrada à frente, a de trás dobrada para trás */
const QUARTA_G = $(perna('R', { d: 15, h: 92, r: 105, k: 125, b: 0, p: 30 }), perna('L', { d: 95, h: 88, r: 0, k: 110, b: 0, p: 40 }));
/** sentado com os joelhos para cima e os pés no chão */
const JOELHOS_UP = ambas({ d: 0, h: 125, r: 0, k: 125, b: 0, p: 20 });
const AJOELHADO = ambas({ d: 0, h: 0, r: 0, k: 90, b: 0, p: 85 });
const ESTICADAS = ambas({ d: 0, h: 0, r: 0, k: 0, b: 0, p: 30 });
const CONTRACAO = { tf: 40, pt: 14, hf: 24 };
const LIBERA = { tf: 0, pt: 0, hf: 0 };
function afundo(l, F, b, x = {}) {
  const Lf = comprimento(b), hF = Math.asin(Math.min(1, F / Lf));
  const Y = Lf * Math.cos(hF);
  const Bk = Math.sqrt(Math.max(0, 0.875 ** 2 - Y ** 2));
  return $(pp(l, F, 0, { b }), pp(outro(l), -Bk, 0, { p: 25 }), x);
}
/** quadrupedia (quatro apoios): tronco paralelo ao chão, joelhos e mãos no chão */
const QUATRO = $(ambas({ d: 0, h: 90, r: 0, k: 90, b: 0, p: 85 }), FR, { pit: 88, ap: 'P' });

export default {
  /* ---------- Técnica Graham ---------- */
  'contraction': A({ bpm: 60, cam: 80, kf: [
    [0, $(ZERO, BORBOLETA, bracos({ d: 30, h: 58, r: 0, e: 30 }), { ap: 'P', f: 0 })], [1, {}],
    [3, $(bracos({ d: 10, h: 70, r: 0, e: 35 }), CONTRACAO, { f: 1 })], [4.5, { f: 2 }], [6, $(LIBERA, bracos({ d: 30, h: 58, r: 0, e: 30 }))], [7, {}]] }),
  'release': A({ bpm: 60, cam: 80, kf: [
    [0, $(ZERO, BORBOLETA, bracos({ d: 10, h: 70, r: 0, e: 35 }), CONTRACAO, { ap: 'P', f: 0 })], [1, {}],
    [3, $(LIBERA, { tf: 0, f: 1 })], [4, $(bracos({ d: 60, h: 80, r: 0, e: 10 }), { tf: -6, hf: -10, f: 2 })], [5.5, {}],
    [7, $(bracos({ d: 10, h: 70, r: 0, e: 35 }), CONTRACAO)]] }),
  'spiral-graham': A({ bpm: 60, cam: -40, kf: [
    [0, $(ZERO, QUARTA_G, bracos({ d: 60, h: 60, r: 0, e: 15 }), { ap: 'P', f: 0 })], [1, {}],
    [3, $(bracos({ d: 40, h: 75, r: 0, e: 15 }, { d: 100, h: 75, r: 0, e: 15 }), { tt: 55, ht: 20, tf: -4, f: 1 })], [4.5, {}],
    [6, $(bracos({ d: 60, h: 60, r: 0, e: 15 }), { tt: 0, ht: 0, tf: 0, f: 2 })], [7, {}]] }),
  'bounces': A({ bpm: 80, cam: 75, kf: [
    [0, $(ZERO, BORBOLETA, bracos({ d: 30, h: 58, r: 0, e: 30 }), { ap: 'P', f: 0 })], [1, {}],
    ...[0, 1, 2].flatMap(i => [[1.6 + i * 0.7, { tf: 28 + i * 8, e: 'l', ...(i === 0 ? { f: 1 } : {}) }], [1.9 + i * 0.7, { tf: 20 + i * 8 }]]),
    [4.5, { tf: 0, f: 2 }], [5.5, {}]] }),
  'breathings': A({ bpm: 50, cam: 75, kf: [
    [0, $(ZERO, BORBOLETA, bracos({ d: 30, h: 58, r: 0, e: 30 }), { ap: 'P', f: 0 })], [1, {}],
    [3, { cf: -2, tf: -4, hf: -8, f: 1 }], [5, { tf: 12, pt: 10, hf: 10, cf: 0 }], [7, { tf: -4, pt: 0, hf: -8, f: 2 }], [9, { tf: 12, pt: 10, hf: 10 }], [10.5, LIBERA]] }),
  'graham-fourth': A({ bpm: 60, cam: 20, kf: [
    [0, $(ZERO, JOELHOS_UP, bracos({ d: 70, h: 30, r: 0, e: 20 }), { ap: 'P', f: 0 })], [1, {}],
    [3, $(QUARTA_G, { f: 1 })], [4, $(bracos({ d: 70, h: 60, r: 0, e: 15 }), { tf: -3, hf: -5, f: 2 })], [6, {}]] }),
  'pleadings': A({ bpm: 60, cam: 85, kf: [
    [0, $(ZERO, AJOELHADO, BX, { ap: 'M', f: 0 })], [1, {}],
    [3, $(perna('L', { k: 125 }), perna('R', { k: 125 }), bracos({ d: 5, h: 95, r: 0, e: 15 }), { pit: -32, tf: 28, pt: 25, hf: 15, f: 1 })], [4.5, {}],
    [6, $(AJOELHADO, BX, { pit: 0, tf: 0, pt: 0, hf: 0, f: 2 })], [7, {}]] }),
  'graham-fall': A({ bpm: 60, cam: 30, kf: [
    [0, $(ZERO, AJOELHADO, bracos({ d: 60, h: 60, r: 0, e: 15 }), { ap: 'M', f: 0 })], [1, {}],
    [2, $(CONTRACAO, { tt: 20, f: 1 })],
    [3.5, $(perna('L', { d: 40, h: 60, r: 40, k: 110 }), perna('R', { d: 20, h: 50, r: 30, k: 100 }), { ap: 'P', rol: -30, tf: 20, tt: 25 })],
    [5, $(ambas({ d: 0, h: 50, r: 0, k: 80, b: 0, p: 40 }), bracos({ d: 40, h: 150, r: 0, e: 0 }), { pit: -80, rol: 0, tf: 22, pt: 20, tt: 0, f: 2 })], [6, {}],
    [7.5, $(perna('L', { d: 40, h: 60, r: 40, k: 110 }), perna('R', { d: 20, h: 50, r: 30, k: 100 }), bracos({ d: 60, h: 60, r: 0, e: 15 }), { pit: 0, rol: -30, tf: 20, tt: 25 })],
    [9, $(AJOELHADO, LIBERA, { ap: 'M', rol: 0, tt: 0 })]] }),
  'prances': A({ bpm: 110, cam: 70, kf: [
    [0, $(I, bracos({ d: 60, h: 45, r: 0, e: 10 }), { ap: 'L', f: 0 })],
    ...Array.from({ length: 8 }, (_, i) => {
      const l = i % 2 ? 'L' : 'R', o = outro(l);
      return [[0.75 + i * 0.5, $(perna(l, { d: 0, h: 35, r: 0, k: 60, b: 0, p: 85 }), pp(o, 0.03, 0, { p: MEIA, b: 10 }), { tz: 0.06 * i + 0.03, ...(i === 0 ? { f: 1 } : i === 6 ? { f: 2 } : {}) })],
        [1 + i * 0.5, $(pp(l, 0.03, 0, { p: MEIA, b: 15 }), perna(o, { d: 0, h: 12, r: 0, k: 20, b: 0, p: 85 }), { ap: l, tz: 0.06 * (i + 1) })]];
    }).flat(),
    [5.2, $(PAR, pl(15), { ap: 'M' })], [6, pl(0)]] }),

  /* ---------- Técnica Humphrey-Limón ---------- */
  'fall-recovery': A({ bpm: 60, cam: 20, kf: [
    [0, $(I, SOLTO, { ap: 'L', f: 0 })], [1, {}],
    [2.5, $(perna('L', { b: 25 }), noAr('R', 90, 35, 0, { p: 30 }), bracos({ d: 70, h: 40, r: 0, e: 15 }), { rol: 18, tl: 14, hl: 10, f: 1 })],
    [3.3, $(pp('R', 0, -0.32, { b: 45 }), perna('L', { b: 0, p: 30 }), { ap: 'R', rol: 6, tl: 8 })],
    [4.5, $(pp('L', 0, 0.06, { b: 15 }), pp('R', 0, -0.05, { b: 15 }), bracos({ d: 60, h: 150, r: 0, e: 5 }), { rol: 0, tl: 0, hl: 0, tf: -6, hf: -10, ap: 'M', f: 2 })],
    [5.5, $(PAR, SOLTO, { tf: 0, hf: 0 })], [6.5, {}]] }),
  'suspension': A({ bpm: 60, cam: 80, kf: [
    [0, $(I, SOLTO, { ap: 'M', f: 0 })], [1.2, $(pl(40), bracos({ d: 0, h: 25, r: 0, e: 20 }), { tf: 40, hf: 20 })],
    [2.4, $(pl(0), relevePe(MEIA, 'L', 'R'), bracos({ d: 20, h: 165, r: 0, e: 5 }), { tf: -10, hf: -15, f: 1 })], [3.6, { tf: -12 }],
    [4.6, $(pl(40), bracos({ d: 0, h: 25, r: 0, e: 20 }), relevePe(0, 'L', 'R'), { tf: 40, hf: 20, f: 2 })], [5.8, $(pl(0), SOLTO, { tf: 0, hf: 0 })]] }),
  'rebound': A({ bpm: 70, cam: 80, kf: [
    [0, $(I, CIMA, { ap: 'M', f: 0 })], [1.2, $(pl(55), bracos({ d: 0, h: 20, r: 0, e: 15 }), { tf: 55, hf: 25, f: 1 })],
    [1.6, $(pl(35), bracos({ d: 0, h: 50, r: 0, e: 15 }), { tf: 35 })], [2, $(pl(55), bracos({ d: 0, h: 20, r: 0, e: 15 }), { tf: 55 })],
    [3, $(pl(0), CIMA, { tf: 0, hf: 0, f: 2 })], [4, {}]] }),
  'swing': A({ bpm: 70, cam: 80, kf: [
    [0, $(I, CIMA, { ap: 'M', f: 0 })], [1, {}],
    [2, $(pl(50), bracos({ d: 0, h: 5, r: 0, e: 10 }), { tf: 75, hf: 20, f: 1 })],
    [3, $(pl(10), bracos({ d: 0, h: 150, r: 0, e: 5 }, { d: 0, h: 150, r: 0, e: 5 }), { tf: -8, hf: -10, f: 2 })], [3.4, {}],
    [4.4, $(pl(50), bracos({ d: 0, h: 5, r: 0, e: 10 }), { tf: 75, hf: 20 })],
    [5.4, $(pl(0), CIMA, { tf: 0, hf: 0 })], [6, {}]] }),
  'drop-swing': A({ bpm: 70, cam: 80, kf: [
    [0, $(I, CIMA, { ap: 'M', f: 0 })], [1, {}],
    [1.8, $(pl(45), bracos({ d: 0, h: 10, r: 0, e: 10 }), { tf: 95, hf: 30, f: 1 })], [2.4, $(pl(55), { tf: 105 })],
    [3.6, $(pl(30), bracos({ d: 0, h: 60, r: 0, e: 15 }), { tf: 50, hf: 15, f: 2 })], [4.8, $(pl(0), CIMA, { tf: 0, hf: 0 })], [5.5, {}]] }),
  'successional': A({ bpm: 70, cam: 0, kf: [
    [0, $(I, SOLTO, { f: 0 })], [1, {}],
    [1.5, $(bracoN('R', { d: 80, h: 20, r: 0, e: 10 }), { oR: 4, f: 1 })], [2, bracoN('R', { d: 85, h: 60, r: 0, e: 40 })],
    [2.5, bracoN('R', { d: 90, h: 90, r: 0, e: 20 })], [3, $(bracoN('L', { d: 85, h: 60, r: 0, e: 40 }), bracoN('R', { d: 90, h: 100, r: 0, e: 0 }), { oR: 0, oL: 4 })],
    [3.5, bracoN('L', { d: 90, h: 90, r: 0, e: 15 })], [4, $(bracoN('L', { d: 90, h: 100, r: 0, e: 0 }), { oL: 0, f: 2 })], [5, {}], [6, SOLTO]] }),

  /* ---------- Técnica Horton / Cunningham ---------- */
  'curve': A({ bpm: 60, cam: 80, kf: [
    [0, $(I, SOLTO, { f: 0 })], [1, {}], [2, { hf: 35, f: 1 }], [3, { tf: 35, hf: 40 }], [4, { f: 2 }], [5, { tf: 0 }], [6, { hf: 0 }], [7, {}]] }),
  'arch': A({ bpm: 60, cam: 80, kf: [
    [0, $(I, SOLTO, { f: 0 })], [1, {}], [3, $(bracos({ d: 70, h: 40, r: 0, e: 10 }), { tf: -18, hf: -22, cf: 3, f: 1 })], [4, {}], [5.5, $(SOLTO, { tf: 0, hf: 0, cf: 0, f: 2 })], [6.5, {}]] }),
  'tilt': A({ bpm: 60, cam: 0, kf: [
    [0, $(I, J2, { ap: 'L', f: 0 })], [1, {}],
    [3, $(noAr('R', 90, 80, 0, { p: 60 }), perna('L', { d: 90, h: 32 }), { rol: 32, tl: 8, hl: 5, f: 1 })], [4.5, {}], [6, $(pp('R', 0, 0), pp('L', 0, 0), { rol: 0, tl: 0, hl: 0, f: 2 })], [7, {}]] }),
  'twist': A({ bpm: 60, cam: -40, kf: [
    [0, $(I, J2, { f: 0 })], [1, {}], [2.5, { tt: 50, ht: 15, f: 1 }], [3.5, {}], [5, { tt: 0, ht: 0, f: 2 }], [6.5, { tt: -50, ht: -15 }], [7.5, {}], [9, { tt: 0, ht: 0 }]] }),
  'flat-back': A({ bpm: 60, cam: 80, kf: [
    [0, $(I, CIMA, { f: 0 })], [1, {}], [3, $(pl(8), { pit: 90, f: 1 }, perna('L', { d: 0, h: 90, r: 0 }), perna('R', { d: 0, h: 90, r: 0 }))],
    [4.5, {}], [6.5, $(PAR, { pit: 0, f: 2 })], [7.5, {}]] }),
  'lateral-t': A({ bpm: 60, cam: 0, kf: [
    [0, $(I, CIMA, { ap: 'L', f: 0 })], [1, {}],
    [3, $(perna('L', { d: 90, h: 86, r: 0, k: 0, b: 0, p: 0 }), noAr('R', 90, 85, 0, { p: 60 }), { rol: 88, f: 1 })], [4.5, {}],
    [6.5, $(PAR, { rol: 0, f: 2 })], [7.5, {}]] }),
  'coccyx-balance': A({ bpm: 60, cam: 80, kf: [
    [0, $(ZERO, JOELHOS_UP, bracos({ d: 10, h: 40, r: 0, e: 20 }), { ap: 'P', f: 0 })], [1, {}],
    [2.5, $(ambas({ d: 0, h: 110, r: 0, k: 100, b: 0, p: 50 }), FR, { pit: -35, tf: 10, f: 1 })],
    [4, $(ambas({ d: 15, h: 125, r: 10, k: 0, b: 0, p: 80 }), bracos({ d: 70, h: 90, r: 0, e: 0 }), { pit: -45, tf: 15, f: 2 })], [5.5, {}],
    [7, $(JOELHOS_UP, bracos({ d: 10, h: 40, r: 0, e: 20 }), { pit: 0, tf: 0 })]] }),
  'hinge-contemp': A({ bpm: 60, cam: 85, kf: [
    [0, $(ZERO, AJOELHADO, J2, { ap: 'M', f: 0 })], [1, {}],
    [3, $(perna('L', { k: 135 }), perna('R', { k: 135 }), FR, { pit: -45, hf: 20, f: 1 })], [4.5, {}],
    [6, $(AJOELHADO, J2, { pit: 0, hf: 0, f: 2 })], [7, {}]] }),
  'fortification': A({ bpm: 70, cam: 30, kf: [
    [0, $(I, CIMA, { ap: 'M', f: 0 })], [1, {}],
    [2.5, $(ambas({ d: 0, h: 90, r: 0, k: 0, b: 8, p: 0 }), { pit: 90, f: 1 })], [3.5, {}],
    [5, $(PAR, J2, { pit: 0, ap: 'L' })], [6, $(noAr('R', 90, 80, 0, { p: 60 }), perna('L', { d: 90, h: 35 }), { rol: 35, tl: 8 })], [7, {}],
    [8, $(pp('R', 0, 0), pp('L', 0, 0), { rol: 0, tl: 0 })], [9.5, $(afundo('R', 0.5, 95), bracos({ d: 0, h: 90, r: 0, e: 0 }, { d: 180, h: 70, r: 0, e: 0 }), { ap: 'R' })], [10.5, {}],
    [12, $(PAR, CIMA, { ap: 'M', f: 2 })], [13, {}]] }),
  'deep-lunge': A({ bpm: 60, cam: 75, kf: [
    [0, $(I, { ap: 'L', f: 0 })], [2, $(afundo('R', 0.55, 100), J2, { ap: 'R', f: 1 })], [3, { f: 2 }], [4.5, {}],
    [6, $(PAR, BX, { ap: 'M' })], [7, {}]] }),

  /* ---------- Release e coluna ---------- */
  'roll-down': A({ bpm: 50, cam: 80, kf: [
    [0, $(I, SOLTO, { f: 0 })], [1, pl(10)], [2, { hf: 40, f: 1 }], [3.5, { tf: 45 }], [5, $(pl(25), { tf: 95, pt: 10, hf: 45 })],
    [6, $(bracos({ d: 0, h: 15, r: 0, e: 5 }), { tf: 110, f: 2 })], [7.5, {}], [9, $(pl(10), SOLTO, { tf: 45, pt: 0 })], [10, { tf: 0, hf: 0 }], [10.6, pl(0)]] }),
  'roll-up': A({ bpm: 50, cam: 80, kf: [
    [0, $(I, pl(25), bracos({ d: 0, h: 15, r: 0, e: 5 }), { tf: 110, pt: 10, hf: 45, f: 0 })], [1.5, {}],
    [3, $(pl(15), SOLTO, { tf: 70, pt: 0, f: 1 })], [4.5, { tf: 30 }], [5.5, { tf: 0, hf: 30 }], [6.5, $(pl(0), { hf: 0, f: 2 })], [7.5, {}],
    [9, $(pl(25), bracos({ d: 0, h: 15, r: 0, e: 5 }), { tf: 110, pt: 10, hf: 45 })]] }),
  'body-wave': A({ bpm: 70, cam: 85, kf: [
    [0, $(I, pl(10), SOLTO, { f: 0 })], [1, { hp: 4, hf: -10, f: 1 }], [1.6, { hp: 0, hf: 5, cf: 6, tf: -10 }],
    [2.2, $(pl(25), { cf: 0, tf: 15, pt: 12 })], [2.8, $(pl(45), { pit: 6, tf: 10, pt: 5, cf: -4 })], [3.6, $(pl(10), { pit: 0, tf: 0, pt: 0, cf: 0, hf: 0, f: 2 })], [4.6, {}]] }),
  'collapse': A({ bpm: 70, cam: 75, kf: [
    [0, $(I, J2, { ap: 'M', f: 0 })], [1, {}],
    [1.6, $(pl(105), SOLTO, { tf: 50, hf: 30, f: 1 })], [2.5, $(AJOELHADO, bracos({ d: 0, h: 20, r: 0, e: 10 }), { tf: 70, hf: 30 })], [3.5, {}],
    [5, $(pl(70), PAR, { tf: 30, f: 2 }, pl(70))], [6.2, $(PAR, J2, { tf: 0, hf: 0 })]] }),
  'inversao': A({ bpm: 60, cam: 85, kf: [
    [0, $(I, CIMA, { ap: 'M', f: 0 })], [1, {}],
    [2, $(pl(60), FR, { pit: 70, tf: 10, hf: -20, f: 1 })],
    [3.2, $(ambas({ d: 0, h: 30, r: 0, k: 90, b: 0, p: 85 }), bracos({ d: 0, h: 175, r: 0, e: 0 }), { ap: 'P', pit: 150, tf: 5, hf: -30 })],
    [4.5, $(ambas({ d: 0, h: 10, r: 0, k: 20, b: 0, p: 85 }), { pit: 172 })], [5.5, { f: 2 }],
    [6.5, $(ambas({ d: 0, h: 60, r: 0, k: 100, b: 0, p: 70 }), { pit: 120 })],
    [7.5, $(pl(70), FR, { ap: 'M', pit: 50, tf: 20 })], [8.7, $(PAR, CIMA, { pit: 0, tf: 0, hf: 0 })]] }),
  'off-balance': A({ bpm: 60, cam: 20, kf: [
    [0, $(I, SOLTO, { ap: 'L', f: 0 })], [1, {}],
    [2.5, $(perna('L', { p: MEIA }), noAr('R', 95, 60, 0, { p: 30 }), bracos({ d: 80, h: 110, r: 0, e: 5 }, { d: 70, h: 60, r: 0, e: 15 }), { rol: -28, tl: -10, hl: -12, f: 1 })],
    [3.4, $(pp('R', 0, -0.35, { b: 40 }), perna('L', { p: 30 }), { ap: 'R', rol: -10, tl: -4 })],
    [4.6, $(pp('L', 0, 0.05, { b: 10 }), pp('R', 0, -0.05, { b: 10 }), SOLTO, { rol: 0, tl: 0, hl: 0, ap: 'M', f: 2 })], [5.6, PAR]] }),

  /* ---------- Giros e saltos ---------- */
  'parallel-turn-contemp': A({ bpm: 90, cam: 30, kf: [
    [0, $(I, J2, { ap: 'L', f: 0 })],
    [1, $(pp('L', 0.12, 0, { b: 45 }), pp('R', -0.22, 0, { b: 25, p: 20 }), bracos({ d: 5, h: 80, r: -60, e: 60 }, 'jazz2'))],
    [2, $(pp('L', 0, 0, { p: MEIA }), retireParalelo('R'), bracos({ d: 15, h: 70, r: -65, e: 40 }), { f: 1 })],
    ...giro(2, 1.2, 0, -360),
    [3.8, $(pp('L', 0.12, 0, { b: 40 }), pp('R', -0.22, 0, { b: 25, p: 20 }), J2, { f: 2 })], [4.8, $(PAR, BX)]] }),
  'spiral-turn': A({ bpm: 80, cam: 30, kf: [
    [0, $(I, pl(30), J2, { ap: 'L', f: 0 })], [1, $(pp('L', 0, 0, { b: 40 }), pp('R', 0, -0.1, { b: 30 }), { tt: 35, ht: 20 })],
    [2, $(pp('L', 0, 0, { p: MEIA }), perna('R', { d: 0, h: 20, r: 0, k: 45, b: 0, p: 40 }), bracos({ d: 30, h: 100, r: 0, e: 25 }), { tt: -25, ht: -30, yaw: -120, e: 'l', f: 1 })],
    [2.8, { tt: -10, ht: 30, yaw: -300, e: 'l' }],
    [3.6, $(pp('L', 0, 0, { b: 70 }), perna('R', { d: 180, h: 40, r: 0, k: 70, b: 0, p: 40 }), SOLTO, { tt: 0, ht: 0, yaw: -360, tf: 30, f: 2 })],
    [4.8, $(PAR, BX, { tf: 0, ap: 'M' })]] }),
  'tilt-jump': A({ bpm: 80, cam: 0, kf: [
    [0, $(I, J2, { ap: 'L', f: 0 })], [1, $(pp('L', 0, 0, { b: 45 }), pp('R', 0, -0.12, { p: 30 }))],
    [1.5, $(pp('L', 0, 0, { p: 85 }), perna('L', { d: 90, h: 28 }), noAr('R', 90, 90, 0, { p: 70 }), salto(0.35), { rol: 30, tl: 8, ap: 'P', f: 1 })], [1.8, salto(0.4)],
    [2.3, $(pp('L', 0, 0, { b: 45 }), noAr('R', 90, 40, 0, { p: 60 }), chao, { rol: 0, tl: 0, ap: 'L', f: 2 })], [3.3, $(PAR, BX, { rol: 0, ap: 'M' })]] }),
  'sautes-paralelos': A({ bpm: 90, cam: 75, kf: [
    [0, $(I, SOLTO, { ap: 'M', f: 0 })], [1, pl(45)],
    [1.5, $(pl(0), relevePe(85, 'L', 'R'), salto(0.25), { f: 1 })],
    [2, $(pl(45), relevePe(0, 'L', 'R'), chao, { f: 2 })], [2.5, $(pl(0), relevePe(85, 'L', 'R'), salto(0.25))],
    [3, $(pl(45), relevePe(0, 'L', 'R'), chao)], [4, pl(0)]] }),
  'triplet-contemp': A({ bpm: 100, cam: 65, kf: [
    [0, $(I, bracos({ d: 60, h: 50, r: 0, e: 15 }), { ap: 'L', f: 0 })],
    ...[0, 3].flatMap(t0 => {
      const [a, b] = t0 ? ['L', 'R'] : ['R', 'L'];
      return [
        [t0 + 1, $(pp(a, 0.14, 0, { b: 45 }), pp(b, -0.12, 0, { b: 20, p: 40 }), { ap: a, tf: 12, ...(t0 ? {} : { f: 1 }) })],
        [t0 + 2, $(pp(b, 0.14, 0, { p: MEIA }), pp(a, -0.08, 0, { p: MEIA }), { ap: b, tf: -4 })],
        [t0 + 3, $(pp(a, 0.14, 0, { p: MEIA }), pp(b, -0.08, 0, { p: MEIA }), { ap: a, tf: 0, ...(t0 ? { f: 2 } : {}) })]];
    }),
    [7, $(PAR, pl(10), { ap: 'M' })]] }),
  'pendulum': A({ bpm: 70, cam: 80, kf: [
    [0, $(I, J2, { ap: 'L', f: 0 })], [1, {}],
    [2, $(noAr('R', 0, 70, 0, { p: 50 }), { tf: -10, f: 1 })], [3, $(noAr('R', 180, 55, 0, { p: 50 }), { tf: 18 })],
    [4, $(noAr('R', 0, 80, 0, { p: 50 }), { tf: -12, f: 2 })], [4.8, {}], [6, $(pp('R', 0, 0), { tf: 0 })]] }),
  'cartwheel-contemp': A({ bpm: 70, cam: 0, kf: [
    [0, $(I, bracos({ d: 70, h: 160, r: 0, e: 0 }), { ap: 'L', f: 0 })],
    [1, $(pp('L', 0, -0.25, { b: 30 }), pp('R', 0, 0.05), { rol: 15, ap: 'L' })],
    [1.8, $(noAr('L', 90, 45, 0), noAr('R', 90, 45, 0), { rol: 90, ap: 'P', tx: 0.35, e: 'l', f: 1 })],
    [2.6, { rol: 180, tx: 0.7, e: 'l' }], [3.4, { rol: 270, tx: 1.05, e: 'l' }],
    [4.2, $(pp('R', 0, -0.25, { b: 30 }), pp('L', 0, 0.05), { rol: 345, tx: 1.35, ap: 'R', f: 2 })], [5.2, $(PAR, BX, { rol: 360, ap: 'M' })]] }),
  'weight-shift': A({ bpm: 60, cam: 0, kf: [
    [0, $(I, SOLTO, { ap: 'M', f: 0 })], [1, {}],
    [2.5, $(pp('L', 0, 0.05, { b: 20 }), pp('R', 0, -0.12, { b: 5 }), { rol: 8, tl: -8, cs: -12, ap: 'L', f: 1 })], [3.5, {}],
    [5, $(PAR, { rol: 0, tl: 0, cs: 0, ap: 'M', f: 2 })],
    [6.5, $(pp('R', 0, 0.05, { b: 20 }), pp('L', 0, -0.12, { b: 5 }), { rol: -8, tl: 8, cs: 12, ap: 'R' })], [7.5, {}], [9, $(PAR, { rol: 0, tl: 0, cs: 0, ap: 'M' })]] }),
  'head-tail': A({ bpm: 60, cam: 80, kf: [
    [0, $(ZERO, QUATRO, { f: 0 })], [1, {}],
    [2.5, { tf: 25, pt: 20, hf: 30, f: 1 }], [4, { tf: -22, pt: -18, hf: -35 }], [5.5, { tf: 25, pt: 20, hf: 30 }], [7, { tf: 0, pt: 0, hf: 0, f: 2 }], [8, {}]] }),

  /* ---------- Chão ---------- */
  'floor-roll': A({ bpm: 60, cam: 10, kf: [
    [0, $(ZERO, ESTICADAS, CIMA, { rol: 90, pit: -90, ap: 'P', f: 0 })], [1, {}],
    [2.5, { pit: -10, tt: 20, f: 1 }], [4, { pit: 88, tt: 0 }], [5, { f: 2 }], [6.5, { pit: -10 }], [8, { pit: -90 }]] }),
  'shoulder-roll': A({ bpm: 60, cam: 80, kf: [
    [0, $(ZERO, AJOELHADO, bracos({ d: 30, h: 50, r: 0, e: 20 }), { ap: 'M', f: 0 })], [1, {}],
    [2, $(bracos({ d: 60, h: 120, r: 0, e: 10 }, { d: 20, h: 70, r: 0, e: 20 }), { pit: 70, tt: 35, tf: 20, hf: 30, ap: 'P', f: 1 })],
    [3, $(ambas({ d: 0, h: 110, r: 0, k: 100, b: 0, p: 60 }), { pit: 150, tt: 20 })],
    [4, $(ambas({ d: 0, h: 120, r: 0, k: 80, b: 0, p: 60 }), { pit: 230, tt: 0 })],
    [5, $(ambas({ d: 0, h: 85, r: 0, k: 120, b: 0, p: 50 }), FR, { pit: 330, tf: 25 })],
    [6, $(AJOELHADO, bracos({ d: 30, h: 50, r: 0, e: 20 }), { pit: 360, tf: 0, hf: 0, ap: 'M', f: 2 })], [7, {}]] }),
  'spiral-fall': A({ bpm: 60, cam: 30, kf: [
    [0, $(I, J2, { ap: 'M', f: 0 })], [1, {}],
    [2, $(pl(50), { tt: 40, ht: 25, f: 1 })], [3, $(perna('L', { d: 30, h: 40, r: 50, k: 110, b: 0 }), perna('R', { d: 0, h: 30, r: 20, k: 100, b: 0 }), { tt: 50, rol: -25, ap: 'P' })],
    [4.5, $(ESTICADAS, bracos({ d: 80, h: 150, r: 0, e: 0 }), { pit: -88, rol: 0, tt: 0, ht: 0, f: 2 })], [5.5, {}],
    [7, $(perna('L', { d: 30, h: 40, r: 50, k: 110, b: 0 }), perna('R', { d: 0, h: 30, r: 20, k: 100, b: 0 }), J2, { pit: 0, tt: 50, rol: -25 })],
    [8.5, $(PAR, { tt: 0, rol: 0, ap: 'M' })]] }),
  'side-fall': A({ bpm: 60, cam: 0, kf: [
    [0, $(I, J2, { ap: 'L', f: 0 })], [1, {}],
    [2, $(pe('R', -0.35, 0, 0, { p: 60 }), perna('L', { b: 60 }), bracos({ d: 80, h: 140, r: 0, e: 5 }), { tl: 10, f: 1 })],
    [3.2, $(perna('L', { d: 0, h: 30, r: 0, k: 100, b: 0, p: 40 }), noAr('R', 90, 30, 0, { p: 60 }), { rol: -50, ap: 'P', tl: 0 })],
    [4.5, $(perna('L', { d: 0, h: 10, k: 30 }), noAr('R', 90, 5, 0, { p: 60 }), bracos({ d: 90, h: 175, r: 0, e: 0 }), { rol: -88, f: 2 })], [5.5, {}],
    [7, $(perna('L', { d: 0, h: 30, r: 0, k: 100, b: 0, p: 40 }), noAr('R', 90, 30, 0, { p: 60 }), J2, { rol: -50 })], [8.5, $(PAR, { rol: 0, ap: 'M' })]] }),
  'forward-fall': A({ bpm: 60, cam: 80, kf: [
    [0, $(I, J2, { ap: 'M', f: 0 })], [1, {}],
    [2, $(FR, { pit: 30, f: 1 })], [3, $(pl(30), bracos({ d: 0, h: 120, r: 0, e: 5 }), { pit: 60, tf: -10, hf: -25 })],
    [4, $(ESTICADAS, bracos({ d: 20, h: 135, r: -40, e: 90 }), { pit: 88, tf: -8, hf: -20, ap: 'P', f: 2 })], [5.5, {}],
    [7, $(QUATRO, { tf: 0, hf: 0 })], [8.5, $(PAR, J2, { pit: 0, ap: 'M' })]] }),
  'knee-drop': A({ bpm: 60, cam: 75, kf: [
    [0, $(I, J2, { ap: 'M', f: 0 })], [1, {}],
    [2.2, $(pl(100), relevePe(MEIA, 'L', 'R'), { tf: -8, f: 1 })], [3.4, $(ambas({ d: 0, h: 8, r: 0, k: 100, b: 0, p: 70 }), { tf: -12 })],
    [4.4, $(AJOELHADO, { tf: 0, f: 2 })], [5.5, {}], [6.4, $(ambas({ d: 0, h: 8, r: 0, k: 100, b: 0, p: 70 }), { tf: -12 })],
    [7.3, $(ambas({ d: 0, h: 0, r: 0, k: 0, b: 90, p: MEIA }), { tf: -6 })], [8.4, $(PAR, BX, { tf: 0 })]] }),
  'shoulder-stand': A({ bpm: 50, cam: 80, kf: [
    [0, $(ZERO, ESTICADAS, BX, { pit: -90, ap: 'P', f: 0 })], [1, {}],
    [2.5, $(ambas({ d: 0, h: 90, r: 0, k: 0, b: 0, p: 70 }), FR, { f: 1 })],
    [4, $(ambas({ d: 0, h: 5, r: 0, k: 0, b: 0, p: 85 }), bracos({ d: 0, h: 120, r: 0, e: 100 }), { pit: -165, hf: 70 })], [5.5, { f: 2 }],
    [7, $(ambas({ d: 0, h: 90, r: 0, k: 0, b: 0, p: 70 }), BX, { pit: -90, hf: 0 })], [8.5, ESTICADAS]] }),
  'coffee-grinder': A({ bpm: 80, cam: 20, kf: [
    [0, $(ZERO, perna('L', { d: 0, h: 85, r: 0, k: 130, b: 0, p: 20 }), perna('R', { d: 0, h: 85, r: 0, k: 130, b: 0, p: 20 }), bracoN('R', { d: 90, h: 0, r: 0, e: 0 }), bracoN('L', 'jazz2'), { pit: 30, tl: 10, ap: 'P', f: 0 })], [1, {}],
    [1.6, $(noAr('L', 90, 80, 0, { p: 60 }), { f: 1 })],
    // a perna estendida varre o chão em círculo; a outra perna e a mão saltam por cima dela
    ...[1, 2, 3, 4].flatMap(i => [[1.3 + i * 0.6, { yaw: -90 * i + 45, air: i % 2 ? 0.07 : 0, e: 'l' }], [1.6 + i * 0.6, { yaw: -90 * i, air: 0, e: 'l' }]]),
    [4.6, $(perna('L', { d: 0, h: 85, r: 0, k: 130, b: 0, p: 20 }), { yaw: -360, f: 2 })], [5.6, {}]] }),
  'peso-contato': A({ bpm: 50, cam: 80, kf: [
    [0, $(I, SOLTO, { ap: 'M', f: 0 })], [1, {}],
    [2.5, $(pp('L', 0.14, 0, { b: 25 }), pp('R', 0.14, 0, { b: 25 }), bracos({ d: 60, h: 30, r: 0, e: 20 }), { pit: -14, hf: 10, f: 1 })], [4, {}],
    [5.5, $(pl(45), { pit: -22, tf: 8 })], [7, $(PAR, SOLTO, { pit: 0, tf: 0, hf: 0, f: 2 })], [8, {}]] }),
  'x-roll': A({ bpm: 60, cam: 10, kf: [
    [0, $(ZERO, ambas({ d: 25, h: 0, r: 0, k: 0, b: 0, p: 40 }), bracos({ d: 35, h: 160, r: 0, e: 0 }), { rol: 90, pit: -90, ap: 'P', f: 0 })], [1, {}],
    [2, $(bracoN('R', { d: -30, h: 150, r: 0, e: 0 }), { pit: -40, tt: 25, f: 1 })], [3.5, { pit: 40, tt: 10 }],
    [5, $(bracos({ d: 35, h: 160, r: 0, e: 0 }), { pit: 88, tt: 0, f: 2 })], [6, {}],
    [7, $(perna('R', { d: -20, h: 15 }), { pit: 40 })], [8.5, $(ambas({ d: 25, h: 0, r: 0 }), { pit: -90 })]] }),
  'floor-slide': A({ bpm: 60, cam: 80, kf: [
    [0, $(ZERO, JOELHOS_UP, bracos({ d: 30, h: 20, r: 0, e: 10 }), { ap: 'P', f: 0 })], [1, {}],
    [2, $(bracos({ d: 40, h: 10, r: 0, e: 0 }), perna('R', { h: 90, k: 0 }), { tf: -8, tz: 0.25, f: 1 })], [3, { tz: 0.6 }],
    [4, $(perna('R', { h: 125, k: 125 }), { tf: 0, f: 2 })], [5, {}]] })
};
