// Animações do Balé Clássico. Convenção: perna de trabalho = direita (R), apoio = esquerda (L).
// f = índice da fase da ficha técnica (0 preparação, 1 execução, 2 finalização).
import {
  anim, $, perna, pe, posicao as P, bracos, bracoN, R0, tendu, noAr, retire, cdp, attitude, plie,
  relevePe, MEIA, PONTA, giro, em
} from './_dsl.mjs';

const BAS = bracos('bas');
const P5 = P(5), P1 = P(1);
const BR = n => $(bracoN('L', 'barra'), bracoN('R', n));        // barra à esquerda, braço direito livre
const I5 = $(P5, BAS, { yaw: 0, tf: 0, tl: 0, tt: 0, hf: 0, ht: 0, hl: 0, air: 0, tx: 0, tz: 0 });
const IB = $(P5, BR('bas'), { yaw: 0, tf: 0, hf: 0, ht: 0, air: 0 });
const salto = (h = 0.24) => ({ air: h });
const chao = { air: 0 };
const pernasEsticadas = $(perna('L', { b: 0, k: 0, p: 85 }), perna('R', { b: 0, k: 0, p: 85 }));
const rel = (...l) => relevePe(MEIA, ...l);
const fechaR5 = pe('R', 0.105, 0.05, R0);        // pé direito fecha na frente em 5ª
const fechaR5t = pe('R', 0.105, -0.05, R0);      // pé direito fecha atrás em 5ª
const A = (cfg) => anim(cfg);

export default {
  /* ---------- Posições e fundamentos ---------- */
  'primeira-posicao': A({ bpm: 60, cam: 0, kf: [[0, $(P(6), BAS, { f: 0 })], [2, $(P1, { f: 1 })], [4, { f: 2 }], [6, P(6)]] }),
  'segunda-posicao': A({ bpm: 60, cam: 0, kf: [[0, $(P1, BAS, { f: 0 })], [2, $(P(2), { f: 1 })], [4, { f: 2 }], [6, P1]] }),
  'terceira-posicao': A({ bpm: 60, cam: 20, kf: [[0, $(P1, BAS, { f: 0 })], [2, $(P(3), { f: 1 })], [4, { f: 2 }], [6, P1]] }),
  'quarta-posicao': A({ bpm: 60, cam: 40, kf: [[0, $(P5, BAS, { f: 0 })], [2, $(P(4), { f: 1 })], [4, { f: 2 }], [6, P5]] }),
  'quinta-posicao': A({ bpm: 60, cam: 20, kf: [[0, $(P1, BAS, { f: 0 })], [2, $(P5, { f: 1 })], [4, { f: 2 }], [6, P1]] }),
  'sexta-posicao': A({ bpm: 60, cam: 0, kf: [[0, $(P1, BAS, { f: 0 })], [2, $(P(6), { f: 1 })], [4, { f: 2 }], [6, P1]] }),
  'bras-bas': A({ bpm: 60, cam: 0, kf: [[0, $(P5, bracos('baixo'), { f: 0 })], [2, $(BAS, { f: 1 })], [4, { f: 2 }], [6, bracos('baixo')]] }),
  'primeira-posicao-bracos': A({ bpm: 60, cam: 0, kf: [[0, $(P5, BAS, { f: 0 })], [2, $(bracos(1), { f: 1 })], [4, { f: 2 }], [6, BAS]] }),
  'segunda-posicao-bracos': A({ bpm: 60, cam: 0, kf: [[0, $(P5, BAS, { f: 0 })], [2, bracos(1)], [4, $(bracos(2), { f: 1 })], [6, { f: 2 }], [8, BAS]] }),
  'terceira-posicao-bracos': A({ bpm: 60, cam: 0, kf: [[0, $(P5, BAS, { f: 0 })], [2, bracos(1)], [4, $(bracos(1, 2), { ht: -15, f: 1 })], [6, { f: 2 }], [8, $(BAS, { ht: 0 })]] }),
  'quarta-posicao-bracos': A({ bpm: 60, cam: 0, kf: [[0, $(P5, BAS, { f: 0 })], [2, bracos(1, 2)], [4, $(bracos(5, 2), { hf: -10, f: 1 })], [6, { f: 2 }], [8, $(BAS, { hf: 0 })]] }),
  'quinta-posicao-bracos': A({ bpm: 60, cam: 0, kf: [[0, $(P5, BAS, { f: 0 })], [2, bracos(1)], [4, $(bracos(5), { hf: -12, f: 1 })], [6, { f: 2 }], [8, $(bracos(2), { hf: 0 })], [10, BAS]] }),
  'en-dehors': A({ bpm: 60, cam: 0, kf: [[0, $(P(6), BAS, { f: 0 })], [2, $(P1, { f: 1 })], [4, $(plie(60, 'L', 'R'), { f: 2 })], [6, plie(0, 'L', 'R')], [8, P(6)]] }),
  'en-dedans': A({ bpm: 60, cam: 35, kf: [
    [0, $(P1, BAS, { ap: 'L', f: 0 })], [1, $(tendu('R', 180), bracos('ds'), { f: 1 })], [2, tendu('R', 90)], [3, tendu('R', 0)],
    [4, $(pe('R', 0.075, 0, R0), { f: 2 })], [5, tendu('R', 180)], [6, tendu('R', 90)], [7, tendu('R', 0)], [8, $(pe('R', 0.075, 0, R0), BAS)]] }),
  'epaulement': A({ bpm: 60, cam: 0, kf: [
    [0, $(P5, bracos('ds'), { yaw: 0, f: 0 })], [2, { yaw: 45 }], [4, { tt: -12, ht: -35, hl: -8, f: 1 }], [6, { f: 2 }],
    [8, { tt: 0, ht: 0, hl: 0 }], [10, { yaw: 0 }]] }),
  'croise': A({ bpm: 60, cam: 0, kf: [
    [0, $(I5, { ap: 'L', f: 0 })], [2, { yaw: 45 }], [4, $(tendu('R', 0), bracos(5, 2), { ht: -30, f: 1 })], [6, { f: 2 }],
    [8, $(fechaR5, BAS, { ht: 0 })], [10, $(tendu('L', 180), bracos(2, 5), { ap: 'R', ht: -30, f: 1 })], [12, { f: 2 }],
    [14, $(pe('L', 0.105, -0.05, R0), BAS, { ht: 0 })], [16, { yaw: 0 }]] }),
  'efface': A({ bpm: 60, cam: 0, kf: [
    [0, $(I5, { ap: 'L', f: 0 })], [2, { yaw: -45 }], [4, $(tendu('R', 0), bracos(2, 5), { tf: -8, ht: 25, hl: 8, f: 1 })], [6, { f: 2 }],
    [8, $(fechaR5, BAS, { tf: 0, ht: 0, hl: 0 })], [10, $(tendu('L', 180), bracos(5, 2), { ap: 'R', tf: 8, ht: 25, f: 1 })], [12, { f: 2 }],
    [14, $(pe('L', 0.105, -0.05, R0), BAS, { tf: 0, ht: 0 })], [16, { yaw: 0 }]] }),
  'ecarte': A({ bpm: 60, cam: 0, kf: [
    [0, $(I5, { ap: 'L', f: 0 })], [2, { yaw: 45 }], [4, $(tendu('R', 90), bracos(2, 5), { f: 1 })],
    [6, $(noAr('R', 90, 90), { ht: -30, hf: -15, tl: 8, f: 2 })], [8, {}], [10, $(tendu('R', 90), { hf: 0, tl: 0 })],
    [12, $(fechaR5, BAS, { ht: 0 })], [14, { yaw: 0 }]] }),
  'en-face': A({ bpm: 60, cam: 0, kf: [[0, $(I5, { yaw: 40, ht: -25, f: 0 })], [2, { yaw: 0, ht: 0, f: 1 }], [4, $(bracos('ds'), { f: 2 })], [6, BAS], [8, { yaw: 40, ht: -25 }]] }),
  'sur-le-cou-de-pied': A({ bpm: 60, cam: 35, kf: [
    [0, $(I5, { ap: 'L', f: 0 })], [2, $(cdp('R', 'f'), bracos('ds'), { f: 1 })], [4, { f: 2 }], [5, fechaR5t],
    [6, $(cdp('R', 't'), { f: 1 })], [8, { f: 2 }], [9, fechaR5], [10, BAS]] }),
  'retire': A({ bpm: 60, cam: 35, kf: [
    [0, $(I5, { ap: 'L', f: 0 })], [2, $(retire('R'), bracos(1), { f: 1 })], [4, $(rel('L'), { f: 2 })], [6, {}],
    [7, perna('L', { p: 0 })], [8, $(fechaR5, BAS)]] }),
  'demi-pointe': A({ bpm: 60, cam: 60, kf: [
    [0, $(P1, BAS, { f: 0 })], [1, bracos(1)], [2, $(rel('L', 'R'), bracos(2), { f: 1 })], [4, { f: 2 }], [6, relevePe(0, 'L', 'R')], [7, BAS]] }),

  /* ---------- Barra ---------- */
  'demi-plie': A({ bpm: 60, barra: 1, cam: 25, kf: [
    [0, $(P1, BR('bas'), { f: 0 })], [1, BR(1)], [2, BR(2)], [4, $(plie(70, 'L', 'R'), BR('ds'), { f: 1 })],
    [6, $(plie(0, 'L', 'R'), BR(2), { f: 2 })], [8, BR('bas')]] }),
  'grand-plie': A({ bpm: 60, barra: 1, cam: 25, kf: [
    [0, $(P1, BR(2), { f: 0 })], [2, $(plie(70, 'L', 'R'), { f: 1 })],
    [4, $(perna('L', { b: 135, p: 45 }), perna('R', { b: 135, p: 45 }), BR('bas'), { hf: 15 })],
    [6, $(plie(70, 'L', 'R'), relevePe(0, 'L', 'R'), BR(1), { hf: 0 })], [8, $(plie(0, 'L', 'R'), BR(2), { f: 2 })], [9, {}]] }),
  'battement-tendu': A({ bpm: 60, barra: 1, cam: 35, kf: [
    [0, $(IB, { ap: 'L', f: 0 })], [1, BR(2)], [2, $(tendu('R', 0), { f: 1 })], [3, $(fechaR5, { f: 2 })],
    [4, $(tendu('R', 90), { f: 1 })], [5, $(fechaR5t, { f: 2 })], [6, $(tendu('R', 180), { f: 1 })], [7, $(fechaR5t, { f: 2 })],
    [8, tendu('R', 90)], [9, fechaR5], [10, BR('bas')]] }),
  'battement-degage': A({ bpm: 90, barra: 1, cam: 35, kf: [
    [0, $(IB, BR(2), { ap: 'L', f: 0 })], [1, $(tendu('R', 0), { f: 1 })], [1.5, noAr('R', 0, 45)], [2, tendu('R', 0)], [3, $(fechaR5, { f: 2 })],
    [4, tendu('R', 90)], [4.5, noAr('R', 90, 45)], [5, tendu('R', 90)], [6, fechaR5t], [7, tendu('R', 180)], [7.5, noAr('R', 180, 45)],
    [8, tendu('R', 180)], [9, fechaR5t], [10, fechaR5]] }),
  'rond-de-jambe-a-terre': A({ bpm: 60, barra: 1, cam: 50, kf: [
    [0, $(P1, BR(2), { ap: 'L', f: 0 })], [1, tendu('R', 0)], [2, $(tendu('R', 90), { f: 1 })], [3, tendu('R', 180)],
    [4, $(pe('R', 0.075, 0, R0), { f: 2 })], [5, tendu('R', 0)], [6, $(tendu('R', 90), { f: 1 })], [7, tendu('R', 180)],
    [8, $(pe('R', 0.075, 0, R0), { f: 2 })]] }),
  'rond-de-jambe-en-l-air': A({ bpm: 60, barra: 1, cam: 20, kf: [
    [0, $(IB, BR(2), { ap: 'L', f: 0 })], [1, tendu('R', 90)], [2, $(noAr('R', 90, 60), { f: 1 })],
    [2.7, perna('R', { d: 100, k: 85, p: 70 })], [3.3, perna('R', { d: 80, k: 45 })], [4, perna('R', { d: 90, k: 0, p: 85 })],
    [4.7, perna('R', { d: 100, k: 85, p: 70 })], [5.3, perna('R', { d: 80, k: 45 })], [6, $(perna('R', { d: 90, k: 0, p: 85 }), { f: 2 })],
    [7, tendu('R', 90)], [8, fechaR5]] }),
  'battement-fondu': A({ bpm: 60, barra: 1, cam: 35, kf: [
    [0, $(IB, BR(2), { ap: 'L', f: 0 })], [1, $(cdp('R', 'f'), perna('L', { b: 50 }), BR(1))],
    [3, $(noAr('R', 0, 45), perna('L', { b: 0 }), BR(2), { f: 1 })], [5, $(cdp('R', 'f'), perna('L', { b: 50 }), BR(1))],
    [7, $(noAr('R', 90, 45), perna('L', { b: 0 }), BR(2), { f: 2 })], [8, tendu('R', 90)], [9, fechaR5]] }),
  'battement-frappe': A({ bpm: 90, barra: 1, cam: 35, kf: [
    [0, $(IB, BR(2), { ap: 'L', f: 0 })], [1, perna('R', { d: 62, h: 30, r: R0, k: 82, b: 0, p: -15 })],
    [1.5, $(noAr('R', 90, 30), { f: 1, e: 'l' })], [2.5, $(perna('R', { d: 62, h: 30, k: 82, p: -15 }), { f: 2 })],
    [3, $(noAr('R', 90, 30), { e: 'l' })], [4, perna('R', { d: 62, h: 30, k: 82, p: -15 })], [5, fechaR5]] }),
  'double-frappe': A({ bpm: 90, barra: 1, cam: 35, kf: [
    [0, $(IB, BR(2), { ap: 'L', f: 0 })], [1, perna('R', { d: 62, h: 30, r: R0, k: 82, b: 0, p: -15 })],
    [1.5, $(perna('R', { d: 120, h: 26, k: 88 }), { f: 1 })], [2, perna('R', { d: 62, h: 30, k: 82 })],
    [2.5, $(noAr('R', 90, 30), { e: 'l' })], [3.5, $(perna('R', { d: 62, h: 30, k: 82, p: -15 }), { f: 2 })], [4, perna('R', { d: 120, h: 26, k: 88 })],
    [4.5, perna('R', { d: 62, h: 30, k: 82 })], [5, $(noAr('R', 90, 30), { e: 'l' })], [6, tendu('R', 90)], [7, fechaR5]] }),
  'petit-battement': A({ bpm: 100, barra: 1, cam: 35, kf: [
    [0, $(IB, BR(2), { ap: 'L', f: 0 })], [1, cdp('R', 'f')],
    ...[1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5].map((t, i) => [t, $(i % 2 ? cdp('R', 'f') : perna('R', { d: 95, k: 95, h: 28 }), i === 0 ? { f: 1 } : i === 7 ? { f: 2 } : {})]),
    [6, fechaR5]] }),
  'developpe': A({ bpm: 60, barra: 1, cam: 35, kf: [
    [0, $(IB, BR(2), { ap: 'L', f: 0 })], [1, cdp('R', 'f')], [2, $(retire('R'), BR(1), { f: 1 })],
    [3, perna('R', { d: 20, h: 85, r: R0, k: 70, p: 80 })], [4, $(noAr('R', 0, 90), BR(2), { f: 2 })], [5, {}],
    [6, tendu('R', 0)], [7, fechaR5], [8, cdp('R', 'f')], [9, retire('R')], [10, perna('R', { d: 90, h: 85, k: 70 })],
    [11, noAr('R', 90, 90)], [12, {}], [13, tendu('R', 90)], [14, fechaR5]] }),
  'enveloppe': A({ bpm: 60, barra: 1, cam: 35, kf: [
    [0, $(IB, BR(2), { ap: 'L', f: 0 })], [1, tendu('R', 90)], [2, noAr('R', 90, 90)], [3, {}],
    [4, $(perna('R', { d: 90, h: 85, k: 70, p: 80 }), { f: 1 })], [5, retire('R')], [6, $(cdp('R', 'f'), { f: 2 })], [7, fechaR5], [8, {}]] }),
  'grand-battement': A({ bpm: 80, barra: 1, cam: 35, kf: [
    [0, $(IB, BR(2), { ap: 'L', f: 0 })], [1, $(tendu('R', 0), { f: 1 })], [1.5, noAr('R', 0, 100)], [2.2, tendu('R', 0)], [3, $(fechaR5, { f: 2 })],
    [4, tendu('R', 90)], [4.5, noAr('R', 90, 100)], [5.2, tendu('R', 90)], [6, fechaR5t], [7, tendu('R', 180)], [7.5, noAr('R', 180, 80)],
    [8.2, tendu('R', 180)], [9, fechaR5t], [10, fechaR5]] }),
  'grand-battement-en-cloche': A({ bpm: 70, barra: 1, cam: 80, kf: [
    [0, $(P1, BR(2), { ap: 'L', f: 0 })], [1, tendu('R', 0)], [2, $(noAr('R', 0, 90), { f: 1 })], [3, pe('R', 0.075, 0, R0)],
    [4, $(noAr('R', 180, 80), { tf: 12 })], [5, $(pe('R', 0.075, 0, R0), { tf: 0 })], [6, noAr('R', 0, 90)],
    [7, pe('R', 0.075, 0, R0)], [8, $(noAr('R', 180, 80), { tf: 12, f: 2 })], [9, $(tendu('R', 180), { tf: 0 })], [10, pe('R', 0.075, 0, R0)]] }),
  'releve': A({ bpm: 60, barra: 1, cam: 50, kf: [
    [0, $(P1, BR(2), { f: 0 })], [1, plie(60, 'L', 'R')], [2, $(plie(0, 'L', 'R'), rel('L', 'R'), { f: 1 })], [3, { f: 2 }],
    [4, relevePe(0, 'L', 'R')], [5, plie(60, 'L', 'R')], [6, $(plie(0, 'L', 'R'), rel('L', 'R'))], [7, {}], [8, relevePe(0, 'L', 'R')]] }),
  'eleve': A({ bpm: 60, barra: 1, cam: 50, kf: [
    [0, $(P1, BR(2), { f: 0 })], [2, $(rel('L', 'R'), { f: 1 })], [4, { f: 2 }], [6, relevePe(0, 'L', 'R')], [7, {}]] }),
  'battement-releve-lent': A({ bpm: 60, barra: 1, cam: 35, kf: [
    [0, $(IB, BR(2), { ap: 'L', f: 0 })], [1, tendu('R', 0)], [4, $(noAr('R', 0, 90), { f: 1 })], [5, {}],
    [8, $(tendu('R', 0), { f: 2 })], [9, fechaR5], [10, tendu('R', 90)], [13, noAr('R', 90, 90)], [14, {}], [17, tendu('R', 90)], [18, fechaR5]] }),
  'battement-soutenu': A({ bpm: 60, barra: 1, cam: 35, kf: [
    [0, $(IB, BR(2), { ap: 'L', f: 0 })], [2, $(tendu('R', 0), perna('L', { b: 55 }), BR(1), { f: 1 })],
    [4, $(pe('R', 0.17, 0.035, R0, { p: MEIA }), perna('L', { b: 0, p: MEIA, h: 6, d: -110 }), BR(2), { ap: 'M', f: 2 })], [5, {}],
    [6, $(fechaR5, P5, { ap: 'L' })], [7, {}]] }),
  'port-de-bras': A({ bpm: 60, cam: 0, kf: [
    [0, $(P5, BAS, { f: 0 })], [2, $(bracos(1), { ht: 0, f: 1 })], [4, $(bracos(5), { hf: -12 })], [6, $(bracos(2), { hf: 0, ht: -20 })],
    [8, $(BAS, { ht: 0, f: 2 })], [9, {}]] }),
  'cambre': A({ bpm: 60, barra: 1, cam: 85, kf: [
    [0, $(P5, BR(2), { f: 0 })], [2, BR(5)], [4, $(BR(5), { tf: 85, hf: 15, f: 1 })], [6, $({ tf: 0, hf: 0 })],
    [8, $(BR(5), { tf: -35, hf: -30, pt: -5, f: 2 })], [10, { tf: 0, hf: 0, pt: 0 }], [11, BR(2)]] }),

  /* ---------- Centro e adágio ---------- */
  'temps-lie': A({ bpm: 60, cam: 40, kf: [
    [0, $(I5, { ap: 'L', f: 0 })], [1, $(plie(50, 'L', 'R'), bracos(1))], [2, $(tendu('R', 0), perna('L', { b: 50 }), { f: 1 })],
    [3, $(pe('R', 0.09, 0.32, R0, { b: 50 }), pe('L', 0.09, -0.02, R0, { b: 50 }), bracos(5, 2), { ap: 'L' })],
    [4, $(pe('R', 0.09, 0, R0), tendu('L', 180), { ap: 'R' })], [5, $(pe('L', 0.105, -0.05, R0), BAS, { f: 2 })], [6, {}]] }),
  'arabesque': A({ bpm: 60, cam: 80, kf: [
    [0, $(I5, { ap: 'L', f: 0 })], [1, tendu('R', 180)], [3, $(noAr('R', 180, 90, 40), bracoN('R', 'arab'), bracoN('L', 'arabT'), { tf: 10, f: 1 })],
    [5, { f: 2 }], [6, tendu('R', 180)], [7, $(fechaR5t, BAS, { tf: 0 })]] }),
  'arabesque-penchee': A({ bpm: 50, cam: 85, kf: [
    [0, $(I5, { ap: 'L', f: 0 })], [1, $(noAr('R', 180, 90, 40), bracoN('R', 'arab'), bracoN('L', 'arabT'), { tf: 10 })],
    [3, $(noAr('R', 180, 165, 40), { tf: 80, hf: -25, f: 1 })], [4, { f: 2 }], [6, $(noAr('R', 180, 90, 40), { tf: 10, hf: 0 })],
    [7, tendu('R', 180)], [8, $(fechaR5t, BAS, { tf: 0 })]] }),
  'attitude': A({ bpm: 60, cam: 60, kf: [
    [0, $(I5, { ap: 'L', f: 0 })], [1, cdp('R', 't')], [2, $(retire('R'), bracos(1, 1))], [3, $(attitude('R', 't'), bracos(2, 5), { tf: 6, ht: 25, f: 1 })], [5, { f: 2 }],
    [6, cdp('R', 't')], [7, $(fechaR5t, BAS, { tf: 0, ht: 0 })]] }),
  'a-la-seconde': A({ bpm: 60, cam: 0, kf: [
    [0, $(I5, { ap: 'L', f: 0 })], [1, $(bracos(2), tendu('R', 90))], [3, $(noAr('R', 90, 90), { f: 1 })], [5, { f: 2 }], [6, tendu('R', 90)], [7, $(fechaR5, BAS)]] }),
  'a-la-quatrieme': A({ bpm: 60, cam: 80, kf: [
    [0, $(I5, { ap: 'L', f: 0 })], [1, $(bracos(2), tendu('R', 0))], [3, $(noAr('R', 0, 90), { f: 1 })], [4, { f: 2 }], [5, tendu('R', 0)], [6, fechaR5t],
    [7, tendu('R', 180)], [9, $(noAr('R', 180, 90), { tf: 8, f: 1 })], [10, { f: 2 }], [11, $(tendu('R', 180), { tf: 0 })], [12, $(fechaR5, BAS)]] }),
  'promenade': A({ bpm: 60, cam: 35, kf: [
    [0, $(I5, { ap: 'L', f: 0 })], [1, cdp('R', 't')], [2, $(attitude('R', 't'), bracos(2, 5), { tf: 6 })],
    [3, { yaw: 0, f: 1 }], [5, { yaw: -120, e: 'l' }], [7, { yaw: -240, e: 'l' }], [9, { yaw: -360, e: 'l', f: 2 }],
    [10, cdp('R', 't')], [11, $(fechaR5t, BAS, { tf: 0, yaw: 0 })]] }),
  'fouette-adagio': A({ bpm: 60, cam: 30, kf: [
    [0, $(I5, { ap: 'L', f: 0 })], [1, tendu('R', 0)], [2, $(noAr('R', 0, 90), bracos(5))], [3, { yaw: 0, f: 1 }],
    [4, $(noAr('R', 180, 90, 40), bracoN('R', 'arab'), bracoN('L', 'arabT'), rel('L'), { yaw: 180, tf: 10 })], [5, { f: 2 }],
    [6, $(tendu('R', 180), perna('L', { p: 0 }), { tf: 0 })], [7, $(fechaR5t, BAS)], [8, $(rel('L', 'R'), { yaw: 360 })], [9, relevePe(0, 'L', 'R')]] }),
  'renverse': A({ bpm: 60, cam: 20, kf: [
    [0, $(I5, { ap: 'L', yaw: 45, f: 0 })], [2, $(attitude('R', 't'), rel('L'), bracos(2, 5), { ht: -20, f: 1 })],
    [3, { tf: -35, hf: -25, yaw: 0, e: 'l' }], [4, $(fechaR5t, rel('L', 'R'), { yaw: -135, e: 'l' })], [5, { yaw: -255, e: 'l', f: 2 }],
    [6, $(relevePe(0, 'L', 'R'), plie(40, 'L', 'R'), BAS, { tf: 0, hf: 0, ht: 0, yaw: -315 })], [7, $(plie(0, 'L', 'R'), fechaR5, { yaw: -315 })]] }),
  'balancoire': A({ bpm: 70, cam: 85, kf: [
    [0, $(P1, bracos(2), { ap: 'L', f: 0 })], [1, $(noAr('R', 0, 75), { tf: -15, f: 1 })], [2, $(noAr('R', 180, 75), { tf: 30 })],
    [3, $(noAr('R', 0, 75), { tf: -15 })], [4, $(noAr('R', 180, 75), { tf: 30, f: 2 })], [5, $(pe('R', 0.075, 0, R0), { tf: 0 })], [6, BAS]] }),
  'grand-rond-de-jambe': A({ bpm: 60, cam: 35, kf: [
    [0, $(I5, { ap: 'L', f: 0 })], [1, $(tendu('R', 0), bracos(1))], [2, $(noAr('R', 0, 90), bracos(2))], [4, $(noAr('R', 90, 90), { f: 1 })],
    [6, $(noAr('R', 180, 90), { tf: 8 })], [7, { f: 2 }], [8, $(tendu('R', 180), { tf: 0 })], [9, $(fechaR5t, BAS)], [10, fechaR5]] }),
  'pas-marche': A({ bpm: 70, cam: 75, kf: [
    [0, $(P5, bracos('ds'), { ap: 'L', f: 0 })], [1, $(tendu('R', 0), { f: 1 })],
    [2, $(pe('R', 0.06, 0, R0), pe('L', 0.06, -0.33, R0, { p: 60 }), { ap: 'R' })], [3, tendu('L', 0)],
    [4, $(pe('L', 0.06, 0, R0), pe('R', 0.06, -0.33, R0, { p: 60 }), { ap: 'L' })], [5, tendu('R', 0)],
    [6, $(pe('R', 0.06, 0, R0), pe('L', 0.06, -0.33, R0, { p: 60 }), { ap: 'R', f: 2 })], [7, pe('L', 0.105, -0.05, R0)], [8, {}]] }),
  'reverence': A({ bpm: 60, cam: 0, kf: [
    [0, $(P1, BAS, { ap: 'L', f: 0 })], [1, $(tendu('R', 90), bracos(2), { f: 1 })], [2, $(pe('R', 0.0, 0, R0), pe('L', -0.25, 0, R0, { p: 85, h: 25 }), { ap: 'R' })],
    [3, $(tendu('L', 180), { ap: 'R' })], [4, $(perna('R', { b: 60 }), bracos('ds'), { hf: 25, tf: 10, f: 2 })], [6, $(perna('R', { b: 0 }), BAS, { hf: 0, tf: 0 })],
    [7, pe('L', 0.075, 0, R0)], [8, {}]] }),

  /* ---------- Giros ---------- */
  'pirouette-en-dehors': A({ bpm: 60, cam: 30, kf: [
    [0, $(P(4, 'L'), bracos(1, 2), { ap: 'M', yaw: 0, f: 0 })], [1, plie(50, 'L', 'R')],
    [1.6, $(plie(0, 'L', 'R'), rel('L'), retire('R'), bracos(1), { ap: 'L', f: 1 })],
    ...giro(1.6, 1.4, 0, -360), [3.4, $(perna('L', { p: 0, b: 40 }), fechaR5t, perna('R', { b: 40 }), bracos(2), { ap: 'M', f: 2 })],
    [4.5, plie(0, 'L', 'R')], [5, $(P(4, 'L'), bracos(1, 2), { yaw: 0 })]] }),
  'pirouette-en-dedans': A({ bpm: 60, cam: 30, kf: [
    [0, $(P(4, 'R'), bracos(2, 1), { ap: 'M', yaw: 0, f: 0 })], [1, plie(50, 'L', 'R')],
    [1.6, $(plie(0, 'L', 'R'), rel('L'), retire('R'), bracos(1), { ap: 'L', f: 1 })],
    ...giro(1.6, 1.4, 0, 360), [3.4, $(perna('L', { p: 0, b: 40 }), fechaR5, perna('R', { b: 40 }), bracos(2), { ap: 'M', f: 2 })],
    [4.5, plie(0, 'L', 'R')], [5, $(P(4, 'R'), bracos(2, 1), { yaw: 0 })]] }),
  'pirouette-a-la-seconde': A({ bpm: 60, cam: 20, kf: [
    [0, $(P(4, 'L'), bracos(1, 2), { ap: 'M', yaw: 0, f: 0 })], [1, plie(50, 'L', 'R')],
    [1.6, $(plie(0, 'L', 'R'), rel('L'), noAr('R', 90, 90), bracos(2), { ap: 'L', f: 1 })],
    ...giro(1.6, 1.6, 0, -360), [3.5, $(retire('R'), bracos(1), { yaw: -360, f: 2 })], ...giro(3.5, 0.9, -360, -360),
    [5.0, $(perna('L', { p: 0, b: 40 }), fechaR5t, perna('R', { b: 40 }), bracos(1, 2), { ap: 'M' })],
    [5.8, plie(0, 'L', 'R')], [6.4, $(P(4, 'L'), bracos(1, 2), { yaw: 0 })]] }),
  'pirouette-en-attitude': A({ bpm: 60, cam: 30, kf: [
    [0, $(P(4, 'L'), bracos(1, 2), { ap: 'M', yaw: 0, f: 0 })], [1, plie(50, 'L', 'R')],
    [1.6, $(plie(0, 'L', 'R'), rel('L'), attitude('R', 't'), bracos(2, 5), { ap: 'L', f: 1 })],
    ...giro(1.6, 1.6, 0, -360), [3.8, $(perna('L', { p: 0, b: 40 }), fechaR5t, perna('R', { b: 40 }), bracos(2), { ap: 'M', f: 2 })],
    [4.6, plie(0, 'L', 'R')], [5.2, $(P(4, 'L'), bracos(1, 2), { yaw: 0 })]] }),
  'pirouette-en-arabesque': A({ bpm: 60, cam: 30, kf: [
    [0, $(P(4, 'L'), bracos(1, 2), { ap: 'M', yaw: 0, f: 0 })], [1, plie(50, 'L', 'R')],
    [1.6, $(plie(0, 'L', 'R'), rel('L'), noAr('R', 180, 85, 40), bracoN('R', 'arab'), bracoN('L', 'arabT'), { tf: 10, ap: 'L', f: 1 })],
    ...giro(1.6, 1.6, 0, 360), [3.8, $(perna('L', { p: 0, b: 40 }), fechaR5t, perna('R', { b: 40 }), bracos(2), { tf: 0, ap: 'M', f: 2 })],
    [4.6, plie(0, 'L', 'R')], [5.2, $(P(4, 'L'), bracos(1, 2), { yaw: 0 })]] }),
  'fouette-en-tournant': A({ bpm: 70, cam: 20, kf: [
    [0, $(P(4, 'L'), bracos(1, 2), { ap: 'L', yaw: 0, f: 0 })], [0.5, $(perna('L', { b: 45 }), noAr('R', 0, 45), bracos(1))],
    [1, $(noAr('R', 90, 85), bracos(2), { f: 1 })], [1.4, $(perna('L', { b: 0, p: MEIA }), retire('R'), bracos(1), { yaw: -40, e: 'l' })],
    [2, { yaw: -320, e: 'l' }], [2.2, $(perna('L', { b: 45, p: 0 }), noAr('R', 0, 45), { yaw: -360, e: 'l' })],
    [2.7, $(noAr('R', 90, 85), bracos(2))], [3.1, $(perna('L', { b: 0, p: MEIA }), retire('R'), bracos(1), { yaw: -400, e: 'l' })],
    [3.7, { yaw: -680, e: 'l' }], [3.9, $(perna('L', { b: 45, p: 0 }), fechaR5t, perna('R', { b: 45 }), bracos(2), { yaw: -720, e: 'l', ap: 'M', f: 2 })],
    [4.8, $(plie(0, 'L', 'R'), P(4, 'L'), bracos(1, 2))]] }),
  'chaines': A({ bpm: 80, cam: 0, kf: [
    [0, $(P1, bracos(2), { ap: 'M', yaw: 0, tx: 0, f: 0 })], [1, $(rel('L', 'R'), bracos(1), { f: 1 })],
    ...[1.5, 2, 2.5, 3, 3.5, 4].map((t, i) => [t, { yaw: -180 * (i + 1), tx: -0.16 * (i + 1), ht: i % 2 ? 0 : 60, e: 'l' }]),
    [4.6, $(relevePe(0, 'L', 'R'), plie(45, 'L', 'R'), bracos(2), { ht: 0, f: 2 })], [5.5, plie(0, 'L', 'R')]] }),
  'pique-turn-en-dedans': A({ bpm: 70, cam: 0, kf: [
    [0, $(I5, bracos(2), { ap: 'L', f: 0 })], [0.7, $(perna('L', { b: 45 }), noAr('R', 90, 40))],
    [1.3, $(pe('R', 0.02, 0, R0, { p: MEIA }), perna('L', { b: 0 }), retire('L'), bracos(1), { tx: -0.3, ap: 'R', f: 1 })],
    ...giro(1.3, 1.2, 0, -360), [2.9, $(pe('L', 0.105, -0.05, R0, { b: 45 }), perna('R', { p: 0, b: 45 }), bracos(2), { ap: 'L', f: 2 })],
    [3.6, $(perna('L', { b: 45 }), noAr('R', 90, 40), { yaw: -360 })],
    [4.2, $(pe('R', 0.02, 0, R0, { p: MEIA }), perna('L', { b: 0 }), retire('L'), bracos(1), { tx: -0.6, ap: 'R' })],
    ...giro(4.2, 1.2, -360, -360), [5.8, $(pe('L', 0.105, -0.05, R0, { b: 45 }), perna('R', { p: 0, b: 45 }), bracos(2), { ap: 'L' })],
    [6.6, $(plie(0, 'L', 'R'), fechaR5)]] }),
  'pique-en-dehors': A({ bpm: 70, cam: 0, kf: [
    [0, $(I5, bracos(2), { ap: 'L', f: 0 })], [0.7, $(perna('L', { b: 45 }), noAr('R', 90, 40))],
    [1.3, $(pe('R', 0.02, 0, R0, { p: MEIA }), perna('L', { b: 0 }), retire('L'), bracos(1), { tx: -0.3, ap: 'R', f: 1 })],
    ...giro(1.3, 1.2, 0, 360), [2.9, $(pe('L', -0.12, 0, R0, { b: 45 }), perna('R', { p: 0, b: 0 }), noAr('R', 90, 40), bracos(2), { ap: 'L', f: 2 })],
    [3.8, $(perna('L', { b: 0 }), fechaR5)]] }),
  'soutenu-en-tournant': A({ bpm: 60, cam: 0, kf: [
    [0, $(I5, bracos(2), { ap: 'L', yaw: 0, f: 0 })], [1, $(tendu('R', 90), perna('L', { b: 50 }))],
    [2, $(pe('R', 0.17, 0.03, R0, { p: MEIA }), pe('L', 0.17, -0.03, R0, { p: MEIA }), bracos(1), { ap: 'M', f: 1 })],
    [3, { yaw: 360, e: 'l' }], [4, $(relevePe(0, 'L', 'R'), P(5, 'L'), bracos(2), { yaw: 360, f: 2 })],
    [5, $(tendu('L', 90), perna('R', { b: 50 }), { ap: 'R' })], [6, $(pe('L', 0.17, 0.03, R0, { p: MEIA }), pe('R', 0.17, -0.03, R0, { p: MEIA }), bracos(1), { ap: 'M' })],
    [7, { yaw: 0, e: 'l' }], [8, $(relevePe(0, 'L', 'R'), P5, bracos(2), { yaw: 0 })]] }),
  'detourne': A({ bpm: 60, cam: 0, kf: [
    [0, $(I5, bracos('ds'), { ap: 'M', yaw: 0, f: 0 })], [1, $(rel('L', 'R'), { f: 1 })], [2.5, $({ yaw: 360, e: 'l' })],
    [3, $(relevePe(0, 'L', 'R'), P(5, 'L'), { yaw: 360, f: 2 })], [4, rel('L', 'R')], [5.5, { yaw: 0, e: 'l' }], [6, $(relevePe(0, 'L', 'R'), P5)]] }),
  'tour-en-l-air': A({ bpm: 60, cam: 0, kf: [
    [0, $(I5, bracos(1, 2), { ap: 'M', yaw: 0, f: 0 })], [1, plie(60, 'L', 'R')],
    [1.4, $(plie(0, 'L', 'R'), relevePe(85, 'L', 'R'), P(5, 'R'), relevePe(85, 'L', 'R'), bracos(1), salto(0.34), { yaw: -60, f: 1, e: 'l' })],
    [2.1, $({ yaw: -360, e: 'l' })], [2.4, $(P(5, 'L'), relevePe(0, 'L', 'R'), plie(60, 'L', 'R'), bracos(2), chao, { yaw: -360, f: 2 })],
    [3.4, $(plie(0, 'L', 'R'), bracos(1, 2), { yaw: -360 })], [4.4, plie(60, 'L', 'R')],
    [4.8, $(plie(0, 'L', 'R'), relevePe(85, 'L', 'R'), bracos(1), salto(0.34), { yaw: -300, e: 'l' })], [5.5, { yaw: 0, e: 'l' }],
    [5.8, $(P5, relevePe(0, 'L', 'R'), plie(60, 'L', 'R'), bracos(2), chao, { yaw: 0 })], [6.8, $(plie(0, 'L', 'R'), BAS)]] }),
  'fouette-a-la-seconde': A({ bpm: 70, cam: 0, kf: [
    [0, $(P(4, 'L'), bracos(1, 2), { ap: 'L', yaw: 0, f: 0 })], [0.6, $(plie(45, 'L', 'R'))],
    [1.2, $(plie(0, 'L', 'R'), rel('L'), noAr('R', 90, 90), bracos(2), { f: 1 })],
    [2, { yaw: -360, e: 'l' }], [2.2, $(perna('L', { p: 0, b: 30 }), { yaw: -360 })], [2.5, $(perna('L', { p: MEIA, b: 0 }), { yaw: -380, e: 'l' })],
    [3.3, { yaw: -720, e: 'l' }], [3.5, $(perna('L', { p: 0, b: 30 }), { yaw: -720 })], [3.8, $(perna('L', { p: MEIA, b: 0 }), retire('R'), bracos(1), { yaw: -740, e: 'l', f: 2 })],
    [4.6, { yaw: -1080, e: 'l' }], [5, $(perna('L', { p: 0, b: 40 }), fechaR5t, perna('R', { b: 40 }), bracos(2), { ap: 'M' })], [5.8, $(plie(0, 'L', 'R'), P(4, 'L'), bracos(1, 2))]] }),
  'manege': A({ bpm: 80, cam: 0, kf: [
    [0, $(P1, bracos(2), { ap: 'M', yaw: 0, tx: 0, tz: 0, f: 0 })], [1, $(rel('L', 'R'), bracos(1), { f: 1 })],
    ...Array.from({ length: 8 }, (_, i) => {
      const a = ((i + 1) / 8) * 2 * Math.PI;
      return [1 + (i + 1) * 0.75, { yaw: -360 * (i + 1), tx: -0.9 * Math.sin(a), tz: 0.9 * (1 - Math.cos(a)) - 0.0, e: 'l', ...(i === 7 ? { f: 2 } : {}) }];
    }),
    [7.6, $(relevePe(0, 'L', 'R'), plie(45, 'L', 'R'), bracos(2))], [8.4, plie(0, 'L', 'R')]] }),

  /* ---------- Pequenos saltos ---------- */
  'saute': A({ bpm: 70, cam: 30, kf: [
    [0, $(P1, BAS, { ap: 'M', f: 0 })], [1, plie(60, 'L', 'R')], [1.5, $(pernasEsticadas, salto(), { f: 1 })], [2, $(plie(60, 'L', 'R'), relevePe(0, 'L', 'R'), chao, { f: 2 })],
    [2.5, $(pernasEsticadas, salto())], [3, $(plie(60, 'L', 'R'), relevePe(0, 'L', 'R'), chao)], [4, plie(0, 'L', 'R')]] }),
  'changement': A({ bpm: 70, cam: 0, kf: [
    [0, $(P5, BAS, { ap: 'M', f: 0 })], [1, plie(60, 'L', 'R')], [1.3, $(pernasEsticadas, salto(0.18), { f: 1 })],
    [1.5, $(P(5, 'L'), relevePe(85, 'L', 'R'), salto(0.26))], [2, $(P(5, 'L'), plie(60, 'L', 'R'), chao, { f: 2 })],
    [2.3, $(pernasEsticadas, salto(0.18))], [2.5, $(P5, relevePe(85, 'L', 'R'), salto(0.26))], [3, $(P5, plie(60, 'L', 'R'), chao)], [4, plie(0, 'L', 'R')]] }),
  'echappe-saute': A({ bpm: 70, cam: 0, kf: [
    [0, $(P5, BAS, { ap: 'M', f: 0 })], [1, $(plie(60, 'L', 'R'), bracos(1))], [1.4, $(pernasEsticadas, salto(0.22), { f: 1 })],
    [2, $(P(2), plie(60, 'L', 'R'), bracos(2), chao)], [2.4, $(P(2), pernasEsticadas, salto(0.22))], [3, $(P5, plie(60, 'L', 'R'), BAS, chao, { f: 2 })], [4, plie(0, 'L', 'R')]] }),
  'echappe-releve': A({ bpm: 70, cam: 0, kf: [
    [0, $(P5, BAS, { ap: 'M', f: 0 })], [1, $(plie(55, 'L', 'R'), bracos(1))], [1.6, $(P(2), rel('L', 'R'), bracos(2), { f: 1 })], [2.6, {}],
    [3.2, $(P5, plie(55, 'L', 'R'), BAS, { f: 2 })], [4, plie(0, 'L', 'R')]] }),
  'soubresaut': A({ bpm: 70, cam: 75, kf: [
    [0, $(P5, bracos(1), { ap: 'M', tz: 0, f: 0 })], [1, plie(60, 'L', 'R')], [1.5, $(pe('R', 0.16, 0.04, R0, { p: 85 }), pe('L', 0.16, -0.04, R0, { p: 85 }), salto(0.26), { tz: 0.1, tf: -13, hf: -8, f: 1 })],
    [2, $(P5, plie(60, 'L', 'R'), chao, { tz: 0.2, tf: 0, hf: 0, f: 2 })], [3, $(plie(0, 'L', 'R'), { tz: 0.2 })]] }),
  'assemble': A({ bpm: 70, cam: 0, kf: [
    [0, $(P(5, 'L'), BAS, { ap: 'L', f: 0 })], [1, $(plie(55, 'L', 'R'), bracos(1))], [1.4, $(noAr('R', 90, 45), bracos(2), { f: 1 })],
    [1.7, $(perna('L', { b: 0, p: 85 }), salto(0.24))], [1.9, $(P5, relevePe(85, 'L', 'R'), salto(0.26))], [2.3, $(P5, plie(55, 'L', 'R'), BAS, chao, { ap: 'M', f: 2 })],
    [3.3, $(plie(55, 'L', 'R'), bracos(1), { ap: 'R' })], [3.7, $(noAr('L', 90, 45), bracos(2))], [4, $(perna('R', { b: 0, p: 85 }), salto(0.24))],
    [4.2, $(P(5, 'L'), relevePe(85, 'L', 'R'), salto(0.26))], [4.6, $(P(5, 'L'), plie(55, 'L', 'R'), BAS, chao, { ap: 'M' })], [5.6, $(plie(0, 'L', 'R'), { ap: 'L' })]] }),
  'sissonne-simple': A({ bpm: 70, cam: 30, kf: [
    [0, $(P5, BAS, { ap: 'L', f: 0 })], [1, $(plie(55, 'L', 'R'), bracos(1))], [1.4, $(pernasEsticadas, salto(0.22), { f: 1 })],
    [1.9, $(perna('L', { b: 50, p: 0 }), cdp('R', 't'), bracos(1, 2), chao)], [2.9, $(fechaR5t, perna('L', { b: 0 }), BAS, { f: 2 })], [3.6, fechaR5]] }),
  'sissonne-ouverte': A({ bpm: 70, cam: 0, kf: [
    [0, $(P5, BAS, { ap: 'L', f: 0 })], [1, $(plie(55, 'L', 'R'), bracos(1))], [1.4, $(pernasEsticadas, salto(0.24), { f: 1 })],
    [1.8, $(perna('L', { b: 0, p: 85 }), noAr('R', 90, 60), bracos(2), salto(0.2))], [2.2, $(perna('L', { b: 50, p: 0 }), chao)],
    [3.2, $(fechaR5, perna('L', { b: 50 }), perna('R', { b: 50 }), BAS, { ap: 'M', f: 2 })], [4, $(plie(0, 'L', 'R'), { ap: 'L' })]] }),
  'sissonne-fermee': A({ bpm: 70, cam: 0, kf: [
    [0, $(P(5, 'R'), BAS, { ap: 'L', tx: 0, f: 0 })], [1, $(plie(55, 'L', 'R'), bracos(1))],
    [1.4, $(perna('L', { b: 0, p: 85 }), noAr('R', 90, 45), bracos(2), salto(0.2), { tx: 0.15, f: 1 })],
    [1.8, $(perna('L', { b: 50, p: 0 }), chao, { tx: 0.3 })], [2.1, $(pe('R', 0.105, -0.05, R0, { b: 50 }), { ap: 'M', tx: 0.3, f: 2 })],
    [3, $(plie(0, 'L', 'R'), BAS, { tx: 0.3 })], [3.6, { tx: 0 }]] }),
  'glissade': A({ bpm: 70, cam: 0, kf: [
    [0, $(P(5, 'R'), BAS, { ap: 'L', tx: 0, f: 0 })], [1, plie(50, 'L', 'R')], [1.5, $(tendu('R', 90), perna('L', { b: 50 }), bracos('ds'), { f: 1 })],
    [1.8, $(perna('L', { b: 0, p: 85 }), salto(0.06), { tx: -0.12 })], [2.1, $(pe('R', 0.02, 0, R0, { b: 50 }), tendu('L', 90), chao, { ap: 'R', tx: -0.12 })],
    [2.5, $(pe('L', 0.105, -0.05, R0, { b: 50 }), BAS, { ap: 'M', f: 2 })], [3.2, plie(0, 'L', 'R')],
    [4, plie(50, 'L', 'R')], [4.5, $(tendu('L', 90), perna('R', { b: 50, p: 0 }), bracos('ds'), { ap: 'R' })],
    [4.8, $(perna('R', { b: 0, p: 85 }), salto(0.06), { tx: 0.0 })], [5.1, $(pe('L', 0.02, 0, R0, { b: 50 }), tendu('R', 90), chao, { ap: 'L' })],
    [5.5, $(pe('R', 0.105, 0.05, R0, { b: 50 }), BAS, { ap: 'M' })], [6.2, plie(0, 'L', 'R')]] }),
  'jete': A({ bpm: 70, cam: 0, kf: [
    [0, $(P(5, 'L'), BAS, { ap: 'L', f: 0 })], [1, $(plie(55, 'L', 'R'), bracos(1))], [1.4, $(noAr('R', 90, 45), bracos(1, 2), { f: 1 })],
    [1.8, $(perna('L', { b: 0, p: 85 }), salto(0.22), { tx: -0.1 })], [2.2, $(pe('R', 0.03, 0, R0, { b: 50 }), cdp('L', 't'), chao, { ap: 'R', tx: -0.15, f: 2 })],
    [3, {}], [3.4, $(noAr('L', 90, 45), bracos(2, 1))], [3.8, $(perna('R', { b: 0, p: 85 }), salto(0.22), { tx: -0.05 })],
    [4.2, $(pe('L', 0.03, 0, R0, { b: 50 }), cdp('R', 't'), chao, { ap: 'L', tx: 0 })], [5, {}], [5.6, $(fechaR5t, perna('L', { b: 0 }), BAS)]] }),
  'jete-battu': A({ bpm: 70, cam: 0, kf: [
    [0, $(P(5, 'L'), BAS, { ap: 'L', f: 0 })], [1, $(plie(55, 'L', 'R'), bracos(1))], [1.4, $(noAr('R', 90, 45), bracos(1, 2), { f: 1 })],
    [1.7, $(perna('L', { b: 0, p: 85 }), salto(0.24), { tx: -0.08 })], [1.9, $(pe('R', 0.17, 0.04, R0, { p: 85 }), pe('L', 0.17, -0.04, R0, { p: 85 }), salto(0.27))],
    [2.05, $(pe('R', 0.17, -0.04, R0, { p: 85 }), pe('L', 0.17, 0.04, R0, { p: 85 }), salto(0.24))],
    [2.4, $(pe('R', 0.03, 0, R0, { b: 50 }), cdp('L', 't'), chao, { ap: 'R', tx: -0.15, f: 2 })], [3.4, $(fechaR5, perna('R', { b: 0 }), pe('L', 0.105, -0.05, R0), BAS, { ap: 'M' })], [4, { tx: 0 }]] }),
  'pas-de-chat': A({ bpm: 70, cam: 0, kf: [
    [0, $(P(5, 'L'), bracos(1), { ap: 'L', tx: 0, f: 0 })], [1, plie(55, 'L', 'R')], [1.4, $(perna('R', { d: 80, h: 65, k: 125, b: 0, p: 75 }), bracos(1, 2), { f: 1 })],
    [1.8, $(perna('L', { d: 80, h: 60, k: 120, b: 0, p: 75 }), salto(0.26), { tx: -0.18 })],
    [2.2, $(pe('R', -0.02, 0, R0, { b: 50 }), chao, { ap: 'R', tx: -0.25 })], [2.5, $(pe('L', 0.105, 0.05, R0, { b: 50 }), pe('R', 0.105, -0.05, R0, { b: 50 }), BAS, { ap: 'M', f: 2 })],
    [3.4, plie(0, 'L', 'R')], [4.2, { tx: 0 }]] }),
  'ballonne': A({ bpm: 70, cam: 0, kf: [
    [0, $(P5, BAS, { ap: 'L', f: 0 })], [1, $(plie(55, 'L', 'R'), bracos(1))], [1.4, $(noAr('R', 90, 50), bracos(2), { f: 1 })],
    [1.7, $(perna('L', { b: 0, p: 85 }), salto(0.2), { tx: -0.08 })], [2.1, $(perna('L', { b: 50, p: 0 }), cdp('R', 'f'), bracos(1, 2), chao, { tx: -0.12, f: 2 })],
    [2.6, noAr('R', 90, 50)], [2.9, $(perna('L', { b: 0, p: 85 }), salto(0.2), { tx: -0.2 })], [3.3, $(perna('L', { b: 50, p: 0 }), cdp('R', 'f'), chao, { tx: -0.24 })],
    [4.2, $(fechaR5, perna('L', { b: 0 }), BAS)], [4.8, { tx: 0 }]] }),
  'ballotte': A({ bpm: 70, cam: 85, kf: [
    [0, $(P5, bracos(1), { ap: 'L', f: 0 })], [1, plie(55, 'L', 'R')], [1.4, $(retire('R'), retire('L'), salto(0.28), { f: 1 })],
    [1.9, $(pe('L', 0.0, 0, R0, { b: 50 }), noAr('R', 0, 45), bracos(2), chao, { tf: -15, ap: 'L' })], [2.8, $(retire('R'), retire('L'), salto(0.28), { tf: 0 })],
    [3.3, $(pe('R', 0.0, 0, R0, { b: 50 }), noAr('L', 180, 45), chao, { tf: 15, ap: 'R', f: 2 })], [4.2, $(pe('L', 0.105, -0.05, R0, { b: 50 }), perna('R', { b: 50 }), bracos(1), { tf: 0, ap: 'M' })], [5, $(P5, { ap: 'L' })]] }),
  'brise': A({ bpm: 70, cam: 30, kf: [
    [0, $(P(5, 'L'), BAS, { ap: 'L', tx: 0, f: 0 })], [1, $(plie(55, 'L', 'R'), bracos(1))], [1.4, $(noAr('R', 60, 40), bracos(1, 2), { f: 1 })],
    [1.7, $(perna('L', { b: 0, p: 85 }), salto(0.22), { tx: -0.12 })], [1.85, $(pe('R', 0.17, -0.04, R0, { p: 85 }), pe('L', 0.17, 0.04, R0, { p: 85 }), salto(0.25))],
    [2, $(P5, relevePe(85, 'L', 'R'), salto(0.22))], [2.3, $(P5, plie(55, 'L', 'R'), BAS, chao, { ap: 'M', tx: -0.22, f: 2 })], [3.2, plie(0, 'L', 'R')], [4, { tx: 0 }]] }),
  'brise-vole': A({ bpm: 70, cam: 80, kf: [
    [0, $(P5, bracos(1), { ap: 'L', f: 0 })], [1, plie(55, 'L', 'R')], [1.4, $(noAr('R', 180, 40), salto(0.24), { f: 1 })],
    [1.6, $(pe('R', 0.17, 0.04, R0, { p: 85 }), pe('L', 0.17, -0.04, R0, { p: 85 }), salto(0.27))],
    [2, $(pe('L', 0, 0, R0, { b: 50 }), noAr('R', 0, 45), bracos(2, 'arab'), chao, { tf: -10 })],
    [2.8, $(perna('L', { b: 0, p: 85 }), salto(0.24))], [3, $(pe('R', 0.17, -0.04, R0, { p: 85 }), pe('L', 0.17, 0.04, R0, { p: 85 }), salto(0.27))],
    [3.4, $(pe('L', 0, 0, R0, { b: 50, p: 0 }), noAr('R', 180, 45), bracoN('R', 'arab'), chao, { tf: 12, f: 2 })], [4.3, $(fechaR5t, perna('L', { b: 0 }), bracos(1), { tf: 0 })], [5, fechaR5]] }),
  'entrechat-quatre': A({ bpm: 70, cam: 10, kf: [
    [0, $(P5, BAS, { ap: 'M', f: 0 })], [1, plie(60, 'L', 'R')], [1.35, $(pe('R', 0.12, 0.04, R0, { p: 85 }), pe('L', 0.12, -0.04, R0, { p: 85 }), salto(0.22), { f: 1 })],
    [1.55, $(pe('R', 0.17, -0.04, R0, { p: 85 }), pe('L', 0.17, 0.04, R0, { p: 85 }), salto(0.28))], [1.75, $(pe('R', 0.12, 0.04, R0, { p: 85 }), pe('L', 0.12, -0.04, R0, { p: 85 }), salto(0.22))],
    [2.05, $(P5, plie(60, 'L', 'R'), chao, { f: 2 })], [3, plie(0, 'L', 'R')]] }),
  'royale': A({ bpm: 70, cam: 10, kf: [
    [0, $(P5, BAS, { ap: 'M', f: 0 })], [1, plie(60, 'L', 'R')], [1.35, $(pe('R', 0.1, 0.04, R0, { p: 85 }), pe('L', 0.1, -0.04, R0, { p: 85 }), salto(0.22), { f: 1 })],
    [1.55, $(pe('R', 0.17, 0.04, R0, { p: 85 }), pe('L', 0.17, -0.04, R0, { p: 85 }), salto(0.27))],
    [1.8, $(P(5, 'L'), relevePe(85, 'L', 'R'), salto(0.2))], [2.05, $(P(5, 'L'), plie(60, 'L', 'R'), chao, { f: 2 })], [3, plie(0, 'L', 'R')],
    [4, plie(60, 'L', 'R')], [4.35, $(pe('L', 0.1, 0.04, R0, { p: 85 }), pe('R', 0.1, -0.04, R0, { p: 85 }), salto(0.22))],
    [4.55, $(pe('L', 0.17, 0.04, R0, { p: 85 }), pe('R', 0.17, -0.04, R0, { p: 85 }), salto(0.27))], [4.8, $(P5, relevePe(85, 'L', 'R'), salto(0.2))],
    [5.05, $(P5, plie(60, 'L', 'R'), chao)], [6, plie(0, 'L', 'R')]] }),
  'entrechat-trois': A({ bpm: 70, cam: 10, kf: [
    [0, $(P5, BAS, { ap: 'L', f: 0 })], [1, plie(60, 'L', 'R')], [1.35, $(pe('R', 0.12, 0.04, R0, { p: 85 }), pe('L', 0.12, -0.04, R0, { p: 85 }), salto(0.22), { f: 1 })],
    [1.55, $(pe('R', 0.17, -0.04, R0, { p: 85 }), pe('L', 0.17, 0.04, R0, { p: 85 }), salto(0.27))],
    [1.95, $(pe('L', 0.0, 0, R0, { b: 55, p: 0 }), cdp('R', 't'), bracos(1, 2), chao, { f: 2 })], [2.9, $(fechaR5t, perna('L', { b: 0 }), BAS)], [3.5, fechaR5]] }),
  'entrechat-six': A({ bpm: 70, cam: 10, kf: [
    [0, $(P5, BAS, { ap: 'M', f: 0 })], [1, plie(65, 'L', 'R')], [1.3, $(pe('R', 0.12, 0.04, R0, { p: 85 }), pe('L', 0.12, -0.04, R0, { p: 85 }), salto(0.25), { f: 1 })],
    [1.45, $(pe('R', 0.17, -0.04, R0, { p: 85 }), pe('L', 0.17, 0.04, R0, { p: 85 }), salto(0.31))],
    [1.6, $(pe('R', 0.17, 0.04, R0, { p: 85 }), pe('L', 0.17, -0.04, R0, { p: 85 }), salto(0.33))],
    [1.75, $(pe('R', 0.17, -0.04, R0, { p: 85 }), pe('L', 0.17, 0.04, R0, { p: 85 }), salto(0.28))],
    [2.1, $(P(5, 'L'), plie(60, 'L', 'R'), chao, { f: 2 })], [3, plie(0, 'L', 'R')]] }),
  'emboite': A({ bpm: 80, cam: 70, kf: [
    [0, $(P5, bracos(1, 2), { ap: 'L', tz: 0, f: 0 })], [1, plie(55, 'L', 'R')],
    [1.4, $(perna('L', { b: 0, p: 85 }), perna('R', { d: 0, h: 45, r: R0, k: 60, b: 0, p: 80 }), salto(0.2), { tz: 0.08, f: 1 })],
    [1.8, $(pe('R', 0.03, 0, R0, { b: 50 }), perna('L', { d: 0, h: 45, r: R0, k: 60, b: 0, p: 80 }), chao, { ap: 'R', tz: 0.12 })],
    [2.2, $(perna('R', { b: 0, p: 85 }), salto(0.2), { tz: 0.2 })],
    [2.6, $(pe('L', 0.03, 0, R0, { b: 50 }), perna('R', { d: 0, h: 45, r: R0, k: 60, b: 0, p: 80 }), chao, { ap: 'L', tz: 0.24 })],
    [3, $(perna('L', { b: 0, p: 85 }), salto(0.2), { tz: 0.32 })],
    [3.4, $(pe('R', 0.03, 0, R0, { b: 50 }), perna('L', { d: 0, h: 45, r: R0, k: 60, b: 0, p: 80 }), chao, { ap: 'R', tz: 0.36, f: 2 })],
    [4.2, $(pe('L', 0.105, -0.05, R0, { b: 0 }), perna('R', { b: 0 }), BAS, { ap: 'M' })], [5, { tz: 0 }]] }),
  'coupe': A({ bpm: 60, cam: 30, kf: [
    [0, $(P5, bracos(1, 2), { ap: 'L', f: 0 })], [1, $(perna('L', { b: 50 }), noAr('R', 90, 35))], [2, $(cdp('R', 't'), { f: 1 })],
    [2.6, $(pe('R', 0.03, -0.02, R0, { b: 50 }), cdp('L', 'f'), { ap: 'R', f: 2 })], [3.4, noAr('L', 0, 40)], [4.2, cdp('L', 'f')],
    [5, $(pe('L', 0.105, 0.05, R0), perna('R', { b: 0 }), { ap: 'M' })], [5.8, $(P5, { ap: 'L' })]] }),
  'chasse': A({ bpm: 70, cam: 75, kf: [
    [0, $(P5, bracos(1, 2), { ap: 'M', tz: 0, f: 0 })], [1, plie(55, 'L', 'R')],
    [1.7, $(pe('R', 0.09, 0.2, R0, { b: 50 }), pe('L', 0.09, -0.12, R0, { b: 50 }), { tz: 0.12, f: 1 })],
    [2.1, $(pe('R', 0.16, 0.04, R0, { p: 85 }), pe('L', 0.16, -0.04, R0, { p: 85 }), salto(0.18), { tz: 0.32 })],
    [2.5, $(P5, plie(55, 'L', 'R'), chao, { tz: 0.42 })], [3.2, $(pe('R', 0.09, 0.2, R0, { b: 50 }), pe('L', 0.09, -0.12, R0, { b: 50 }), { tz: 0.55, f: 2 })],
    [4.2, $(pe('R', 0.09, 0.2, R0), pe('L', 0.09, -0.12, R0, { p: 85, h: 20 }), bracos(2), { tz: 0.6 })], [5, $(P5, BAS, { tz: 0 })]] }),
  'pas-de-basque': A({ bpm: 70, cam: 0, kf: [
    [0, $(P5, BAS, { ap: 'L', tx: 0, f: 0 })], [1, $(plie(50, 'L', 'R'), bracos(1))], [1.6, $(perna('R', { d: 0, h: TENDU0(), r: R0, k: 0, b: 0, p: 85 }), perna('L', { b: 50 }))],
    [2, $(tendu('R', 90), bracos(2), { f: 1 })], [2.4, $(perna('L', { b: 0, p: 85 }), salto(0.1), { tx: -0.12 })],
    [2.7, $(pe('R', 0.0, 0, R0, { b: 50 }), tendu('L', 90), chao, { ap: 'R', tx: -0.18 })],
    [3.2, $(pe('L', 0.075, 0, R0), perna('R', { b: 0 }))], [3.6, $(pe('L', 0.09, 0.2, R0, { b: 50 }), perna('R', { b: 50 }), { f: 2 })],
    [4.2, $(pe('R', 0.105, -0.05, R0, { b: 0 }), pe('L', 0.105, 0.05, R0, { b: 0 }), BAS, { ap: 'L' })], [5, { tx: 0 }]] }),
  'pas-de-bourree': A({ bpm: 70, cam: 30, kf: [
    [0, $(P5, bracos(1, 2), { ap: 'L', tx: 0, f: 0 })], [1, $(perna('L', { b: 50 }), cdp('R', 't'))],
    [1.5, $(pe('R', 0.12, -0.06, R0, { p: MEIA }), perna('L', { b: 0 }), cdp('L', 'f'), { ap: 'R', f: 1 })],
    [2, $(pe('L', -0.12, 0, R0, { p: MEIA }), { ap: 'L', tx: 0.12 })], [2.5, $(pe('R', 0.105, 0.05, R0, { b: 50, p: 0 }), perna('L', { b: 50, p: 0 }), pe('L', 0.105, -0.05, R0, { b: 50 }), { ap: 'M', f: 2 })],
    [3.4, $(plie(0, 'L', 'R'), BAS)], [4, { tx: 0 }]] }),
  'balance': A({ bpm: 90, cam: 0, kf: [
    [0, $(P5, BAS, { ap: 'L', tx: 0, f: 0 })], [0.6, $(perna('L', { b: 40 }), noAr('R', 90, 30), bracos(1))],
    [1, $(pe('R', -0.12, 0, R0, { b: 50 }), pe('L', 0.12, 0, R0), bracos(1, 2), { ap: 'R', tx: -0.12, tt: -10, ht: -20, f: 1 })],
    [2, $(pe('L', 0.17, -0.06, R0, { p: MEIA }), perna('R', { b: 0, p: MEIA }), { ap: 'L' })], [3, $(perna('R', { p: 0, b: 50 }), perna('L', { p: 0 }), cdp('L', 't'), { ap: 'R', f: 2 })],
    [3.6, $(noAr('L', 90, 30), perna('R', { b: 40 }))], [4, $(pe('L', -0.12, 0, R0, { b: 50 }), pe('R', 0.12, 0, R0), bracos(2, 1), { ap: 'L', tx: 0.0, tt: 10, ht: 20 })],
    [5, $(pe('R', 0.17, -0.06, R0, { p: MEIA }), perna('L', { b: 0, p: MEIA }), { ap: 'R' })], [6, $(perna('L', { p: 0, b: 50 }), perna('R', { p: 0 }), cdp('R', 't'), { ap: 'L' })],
    [6.6, $(P5, BAS, { tt: 0, ht: 0 })]] }),
  'pas-de-valse': A({ bpm: 90, cam: 40, kf: [
    [0, $(P5, BAS, { ap: 'L', tz: 0, f: 0 })], [0.6, $(perna('L', { b: 40 }), noAr('R', 0, 30))],
    [1, $(pe('R', 0.06, 0, R0, { b: 50 }), pe('L', 0.06, -0.25, R0, { p: 40 }), bracos(2, 5), { ap: 'R', tl: -8, f: 1 })],
    [2, $(pe('L', 0.06, 0.02, R0, { p: MEIA }), perna('R', { b: 0, p: MEIA }), { ap: 'L' })], [3, $(pe('R', 0.06, 0.12, R0, { p: MEIA }), { ap: 'R' })],
    [3.6, $(perna('R', { b: 40, p: 0 }), noAr('L', 0, 30))], [4, $(pe('L', 0.06, 0, R0, { b: 50 }), pe('R', 0.06, -0.25, R0, { p: 40 }), bracos(5, 2), { ap: 'L', tl: 8 })],
    [5, $(pe('R', 0.06, 0.02, R0, { p: MEIA }), perna('L', { b: 0, p: MEIA }), { ap: 'R' })], [6, $(pe('L', 0.06, 0.12, R0, { p: MEIA }), { ap: 'L', f: 2 })],
    [6.8, $(P5, BAS, { tl: 0, ap: 'M' })]] }),
  'temps-leve': A({ bpm: 70, cam: 30, kf: [
    [0, $(P5, bracos(1, 2), { ap: 'L', f: 0 })], [1, $(perna('L', { b: 50 }), cdp('R', 'f'))], [1.4, $(perna('L', { b: 0, p: 85 }), salto(0.18), { f: 1 })],
    [1.8, $(perna('L', { b: 50, p: 0 }), chao, { f: 2 })], [2.2, $(perna('L', { b: 0, p: 85 }), salto(0.18))], [2.6, $(perna('L', { b: 50, p: 0 }), chao)],
    [3.4, $(fechaR5, perna('L', { b: 0 }))]] }),
  'tombe': A({ bpm: 60, cam: 70, kf: [
    [0, $(P5, bracos(1), { ap: 'L', tz: 0, f: 0 })], [1, $(rel('L'), noAr('R', 0, 45), bracos(5, 'arab'))],
    [2, $(pe('R', 0.06, 0.0, R0, { b: 55, p: 0 }), pe('L', 0.06, -0.6, R0, { p: 40 }), bracos(2, 'arab'), { ap: 'R', tf: 10, f: 1 })],
    [3, $(perna('L', { d: 180, h: 30, r: R0, k: 0, b: 0, p: 85 }), { f: 2 })], [4, $(pe('L', 0.105, -0.05, R0), perna('R', { b: 0 }), BAS, { tf: 0, ap: 'M' })], [5, { ap: 'L' }]] }),
  'failli': A({ bpm: 70, cam: 0, kf: [
    [0, $(P5, BAS, { ap: 'M', yaw: 40, f: 0 })], [1, $(plie(55, 'L', 'R'), bracos(1))],
    [1.4, $(pe('R', 0.16, 0.04, R0, { p: 85 }), pe('L', 0.16, -0.04, R0, { p: 85 }), salto(0.24), { yaw: -30, f: 1 })],
    [1.8, $(pe('R', 0.03, 0, R0, { b: 50, p: 0 }), noAr('L', 180, 35), bracos('arab', 2), chao, { ap: 'R', yaw: -40 })],
    [2.4, $(pe('L', 0.075, 0, R0, { b: 30 }))], [2.9, $(pe('L', 0.09, 0.2, R0, { b: 50 }), pe('R', 0.09, -0.12, R0, { b: 50 }), bracos(1, 2), { ap: 'L', f: 2 })],
    [3.8, $(P5, plie(0, 'L', 'R'), BAS, { ap: 'M', yaw: 40 })]] }),
  'gargouillade': A({ bpm: 70, cam: 0, kf: [
    [0, $(P(5, 'L'), bracos(1), { ap: 'L', f: 0 })], [1, plie(55, 'L', 'R')], [1.3, $(perna('R', { d: 90, h: 45, r: R0, k: 0, b: 0, p: 85 }), bracos(1, 2), { f: 1 })],
    [1.5, $(perna('R', { d: 100, h: 45, k: 80 }), salto(0.15))], [1.7, $(perna('R', { d: 80, h: 50, k: 100 }), perna('L', { d: 90, h: 45, r: R0, k: 0, b: 0, p: 85 }), salto(0.27))],
    [1.9, $(perna('L', { d: 100, h: 45, k: 80 }), salto(0.24))], [2.1, $(pe('R', 0.0, 0, R0, { b: 50 }), perna('L', { d: 80, h: 50, k: 100 }), chao, { ap: 'R' })],
    [2.5, $(pe('L', 0.105, 0.05, R0, { b: 50 }), pe('R', 0.105, -0.05, R0, { b: 50 }), BAS, { ap: 'M', f: 2 })], [3.4, plie(0, 'L', 'R')]] }),
  'temps-de-cuisse': A({ bpm: 70, cam: 0, kf: [
    [0, $(P5, BAS, { ap: 'L', tx: 0, f: 0 })], [1, $(noAr('R', 90, 20), bracos(1), { f: 1 })], [1.5, $(fechaR5t, plie(55, 'L', 'R'))],
    [2, $(perna('L', { b: 0, p: 85 }), noAr('R', 90, 45), bracos(2), salto(0.2), { tx: 0.12, f: 2 })], [2.4, $(perna('L', { b: 50, p: 0 }), chao, { tx: 0.24 })],
    [2.7, $(fechaR5, perna('R', { b: 50 }), { ap: 'M' })], [3.6, $(plie(0, 'L', 'R'), BAS, { ap: 'L' })], [4.2, { tx: 0 }]] }),
  'flic-flac': A({ bpm: 80, barra: 1, cam: 35, kf: [
    [0, $(IB, BR(2), { ap: 'L', f: 0 })], [1, noAr('R', 90, 45)], [1.6, $(perna('R', { d: 40, h: 25, k: 70, p: 30 }), { f: 1 })],
    [2, $(perna('R', { d: 70, h: 28, k: 80, p: 20 }))], [2.4, perna('R', { d: 110, h: 25, k: 75, p: 30 })], [3, $(noAr('R', 90, 45), { f: 2 })], [4, tendu('R', 90)], [5, fechaR5]] }),

  /* ---------- Pontas ---------- */
  'sous-sus': A({ bpm: 70, cam: 30, kf: [
    [0, $(P5, BAS, { ap: 'M', tz: 0, f: 0 })], [1, $(plie(55, 'L', 'R'), bracos(1))],
    [1.6, $(pe('R', 0.11, 0.03, R0, { p: PONTA }), pe('L', 0.11, -0.03, R0, { p: PONTA }), bracos(5), { tz: 0.08, f: 1 })], [3, {}],
    [3.6, $(P5, plie(55, 'L', 'R'), bracos(1), { f: 2 })], [4.4, $(plie(0, 'L', 'R'), BAS, { tz: 0.08 })], [5, { tz: 0 }]] }),
  'pas-de-bourree-couru': A({ bpm: 120, cam: 0, kf: [
    [0, $(pe('R', 0.11, 0.03, R0), pe('L', 0.11, -0.03, R0), bracos(2), { ap: 'M', tx: 0, f: 0 })], [1, $(relevePe(PONTA, 'L', 'R'), bracos('ds'), { f: 1 })],
    ...Array.from({ length: 8 }, (_, i) => [1.5 + i * 0.5, { ...perna(i % 2 ? 'L' : 'R', { k: 7 }), ...perna(i % 2 ? 'R' : 'L', { k: 0 }), tx: -0.07 * (i + 1) }]),
    [6, $(perna('L', { k: 0 }), perna('R', { k: 0 }), { tx: -0.6, f: 2 })], [7, $(relevePe(0, 'L', 'R'), plie(45, 'L', 'R'), bracos(2))], [8, $(plie(0, 'L', 'R'), { tx: 0 })]] }),
  'releve-pointes': A({ bpm: 60, barra: 1, cam: 55, kf: [
    [0, $(P1, BR(2), { f: 0 })], [1, plie(55, 'L', 'R')], [2, $(plie(0, 'L', 'R'), relevePe(PONTA, 'L', 'R'), { f: 1 })], [3, {}],
    [4, $(relevePe(0, 'L', 'R'), plie(55, 'L', 'R'), { f: 2 })], [5, plie(0, 'L', 'R')]] }),
  'echappe-pointes': A({ bpm: 70, cam: 0, kf: [
    [0, $(P5, BAS, { ap: 'M', f: 0 })], [1, $(plie(55, 'L', 'R'), bracos(1))], [1.6, $(P(2), relevePe(PONTA, 'L', 'R'), bracos(2), { f: 1 })], [2.6, {}],
    [3.2, $(P5, plie(55, 'L', 'R'), BAS, { f: 2 })], [4, plie(0, 'L', 'R')]] }),
  'pique-arabesque': A({ bpm: 60, cam: 75, kf: [
    [0, $(P5, bracos(1), { ap: 'L', tz: 0, f: 0 })], [1, $(perna('L', { b: 50 }), noAr('R', 0, 30))],
    [1.8, $(pe('R', 0.03, 0, R0, { p: PONTA }), perna('L', { b: 0 }), noAr('L', 180, 90, 40), bracoN('L', 'arab'), bracoN('R', 'arabT'), { ap: 'R', tz: 0.15, tf: 10, f: 1 })],
    [3, { f: 2 }], [3.8, $(perna('R', { p: 0, b: 50 }), tendu('L', 180), bracos(1), { tf: 0 })], [4.6, $(pe('L', 0.105, -0.05, R0), perna('R', { b: 0 }), BAS, { ap: 'M' })], [5.2, { tz: 0, ap: 'L' }]] }),
  'pose': A({ bpm: 60, cam: 60, kf: [
    [0, $(P5, bracos(1), { ap: 'L', tz: 0, f: 0 })], [1, $(perna('L', { b: 50 }), noAr('R', 0, 30))],
    [1.8, $(pe('R', 0.03, 0, R0, { p: PONTA }), perna('L', { b: 0 }), retire('L'), bracos(5), { ap: 'R', tz: 0.15, f: 1 })], [3, {}],
    [3.8, $(perna('R', { p: 0, b: 50 }), pe('L', 0.105, -0.05, R0, { b: 50 }), bracos(1), { ap: 'M', f: 2 })], [4.6, $(plie(0, 'L', 'R'), BAS, { tz: 0, ap: 'L' })]] }),

  /* ---------- Grandes saltos ---------- */
  'grand-pas-de-chat': A({ bpm: 60, cam: 80, kf: [
    [0, $(P5, bracos(1), { ap: 'L', tz: 0, f: 0 })], [1, $(perna('L', { b: 55 }), tendu('R', 0))],
    [1.5, $(perna('R', { d: 0, h: 80, r: R0, k: 115, b: 0, p: 80 }), bracos(5, 2), { f: 1 })],
    [1.8, $(noAr('R', 0, 85), perna('L', { d: 180, h: 70, r: R0, k: 60, b: 0, p: 80 }), salto(0.45), { tz: 0.35 })],
    [2.3, $(pe('R', 0.03, 0, R0, { b: 55 }), noAr('L', 180, 45), bracos('arab', 2), chao, { ap: 'R', tz: 0.55, f: 2 })],
    [3.3, $(pe('L', 0.105, -0.05, R0), perna('R', { b: 0 }), BAS, { ap: 'M' })], [4, { tz: 0, ap: 'L' }]] }),
  'grand-jete': A({ bpm: 60, cam: 85, kf: [
    [0, $(P(4, 'R'), bracos(1), { ap: 'L', tz: 0, f: 0 })], [1, $(perna('L', { b: 55 }), tendu('R', 0))],
    [1.4, $(noAr('R', 0, 95), bracos('arab', 2), { tz: 0.1, f: 1 })], [1.8, $(perna('L', { b: 0 }), noAr('L', 180, 90), salto(0.5), { tz: 0.45 })],
    [2.25, $(pe('R', 0.03, 0, R0, { b: 55, p: 0 }), noAr('L', 180, 70), chao, { ap: 'R', tz: 0.8, f: 2 })], [3.2, $(perna('R', { b: 0 }), tendu('L', 180))],
    [4, $(pe('L', 0.105, -0.05, R0), BAS, { ap: 'M' })], [4.8, { tz: 0, ap: 'L' }]] }),
  'grand-jete-en-tournant': A({ bpm: 60, cam: 40, kf: [
    [0, $(P5, bracos(1), { ap: 'L', yaw: 0, f: 0 })], [1, $(perna('L', { b: 55 }), tendu('R', 0), bracos(2))],
    [1.5, $(noAr('R', 0, 95), bracos(5), { yaw: 60, f: 1 })], [1.9, $(perna('L', { b: 0, p: 85 }), noAr('R', 180, 90), noAr('L', 0, 90), salto(0.45), { yaw: 180 })],
    [2.3, $(pe('R', 0.03, 0, R0, { b: 55, p: 0 }), noAr('L', 180, 80), bracoN('L', 'arab'), bracoN('R', 'arabT'), chao, { ap: 'R', yaw: 180, f: 2 })],
    [3.3, $(perna('R', { b: 0 }), pe('L', 0.105, -0.05, R0), BAS, { ap: 'M' })], [4, $(rel('L', 'R'), { yaw: 360, e: 'l' })], [4.6, relevePe(0, 'L', 'R')]] }),
  'saut-de-basque': A({ bpm: 60, cam: 0, kf: [
    [0, $(P5, bracos(2), { ap: 'L', yaw: 0, tx: 0, f: 0 })], [1, $(pe('R', -0.12, 0, R0, { b: 55 }), perna('L', { b: 0 }), { ap: 'R', tx: -0.15 })],
    [1.5, $(noAr('L', 0, 90), bracos(5), { yaw: -90, tx: -0.3, f: 1 })],
    [1.9, $(perna('R', { b: 0, p: 85 }), retire('R'), noAr('L', 0, 30), salto(0.45), { yaw: -270, tx: -0.55, e: 'l' })],
    [2.3, $(pe('L', 0.03, 0, R0, { b: 55, p: 0 }), retire('R'), bracos(1), chao, { ap: 'L', yaw: -360, tx: -0.7, f: 2 })],
    [3.2, $(perna('L', { b: 0 }), fechaR5, bracos(2), { ap: 'M' })], [4, { tx: 0, yaw: -360 }]] }),
  'cabriole': A({ bpm: 60, cam: 85, kf: [
    [0, $(P5, bracos(1), { ap: 'L', tz: 0, f: 0 })], [1, $(perna('L', { b: 55 }), tendu('R', 0))], [1.4, $(noAr('R', 0, 65), bracos('arab', 2), { f: 1 })],
    [1.7, $(perna('L', { d: 0, h: 55, r: R0, k: 0, b: 0, p: 85 }), salto(0.42), { tz: 0.15, tf: -8 })],
    [1.95, $(perna('L', { d: 0, h: 20 }), noAr('R', 0, 70), salto(0.35))],
    [2.3, $(pe('L', 0.0, 0, R0, { b: 55, p: 0 }), noAr('R', 0, 60), chao, { tz: 0.25, tf: 0, f: 2 })], [3.2, tendu('R', 0)], [4, $(fechaR5, perna('L', { b: 0 }), BAS, { tz: 0 })]] }),
  'grand-assemble-en-tournant': A({ bpm: 60, cam: 0, kf: [
    [0, $(P5, bracos(2), { ap: 'L', yaw: 0, f: 0 })], [1, $(perna('L', { b: 55 }), tendu('R', 90), bracos(1))],
    [1.4, $(noAr('R', 90, 90), bracos(5), { yaw: -90, f: 1 })], [1.8, $(P5, relevePe(85, 'L', 'R'), salto(0.45), { yaw: -270, e: 'l' })],
    [2.2, $(P5, plie(55, 'L', 'R'), bracos(2), chao, { ap: 'M', yaw: -360, f: 2 })], [3, plie(0, 'L', 'R')], [3.6, { ap: 'L' }]] }),
  'temps-leve-arabesque': A({ bpm: 60, cam: 80, kf: [
    [0, $(P5, bracos(1), { ap: 'L', f: 0 })], [1, $(perna('L', { b: 50 }), noAr('R', 180, 80, 40), bracoN('R', 'arab'), bracoN('L', 'arabT'), { tf: 10 })],
    [1.4, $(perna('L', { b: 0, p: 85 }), salto(0.2), { f: 1 })], [1.8, $(perna('L', { b: 50, p: 0 }), chao, { f: 2 })], [2.2, $(perna('L', { b: 0, p: 85 }), salto(0.2))],
    [2.6, $(perna('L', { b: 50, p: 0 }), chao)], [3.6, $(fechaR5t, perna('L', { b: 0 }), BAS, { tf: 0 })]] }),
  'sissonne-tombee': A({ bpm: 60, cam: 70, kf: [
    [0, $(P5, BAS, { ap: 'L', tz: 0, f: 0 })], [1, $(plie(55, 'L', 'R'), bracos(1))], [1.4, $(pernasEsticadas, salto(0.25), { f: 1 })],
    [1.8, $(perna('L', { b: 50, p: 0 }), noAr('R', 0, 40), chao)],
    [2.4, $(pe('R', 0.06, 0, R0, { b: 55, p: 0 }), pe('L', 0.06, -0.36, R0, { p: 60 }), bracos('arab', 2), { ap: 'R', tz: 0.3, f: 2 })],
    [3.4, $(pe('L', 0.105, -0.05, R0, { p: 0 }), perna('R', { b: 0 }), BAS, { ap: 'M' })], [4, { tz: 0, ap: 'L' }]] }),
  'fish-dive': A({ bpm: 50, cam: 85, kf: [
    [0, $(P5, bracos(2), { ap: 'L', fix: 0, f: 0 })], [1, $(attitude('R', 'f'), bracos(5), { f: 1 })],
    [2.5, $(perna('R', { d: 0, h: 70, r: 20, k: 110, p: 80 }), noAr('L', 180, 75, 20), bracos(2), { fix: 1, pit: 55, tf: -30, hf: -25 })],
    [4, { f: 2 }], [5, $(P5, bracos(2), { fix: 0, pit: 0, tf: 0, hf: 0 })], [6, BAS]] }),
  'revoltade': A({ bpm: 60, cam: 30, kf: [
    [0, $(P5, bracos(2), { ap: 'L', yaw: 0, f: 0 })], [1, $(perna('L', { b: 55 }), noAr('R', 0, 90), bracos(5), { f: 1 })],
    [1.5, $(perna('L', { b: 0, p: 85 }), noAr('L', 30, 80), salto(0.5), { yaw: -180, e: 'l' })], [1.9, $(noAr('R', 0, 40), noAr('L', 180, 80), salto(0.4), { yaw: -330, e: 'l' })],
    [2.3, $(pe('R', 0.03, 0, R0, { b: 55, p: 0 }), noAr('L', 180, 60), bracoN('R', 'arab'), bracoN('L', 'arabT'), chao, { ap: 'R', yaw: -360, f: 2 })],
    [3.3, $(perna('R', { b: 0 }), pe('L', 0.105, -0.05, R0), bracos(2), { ap: 'M' })], [4, { ap: 'L' }]] }),
  'saut-de-chat': A({ bpm: 60, cam: 85, kf: [
    [0, $(P(4, 'R'), bracos(1), { ap: 'L', tz: 0, f: 0 })], [1, $(perna('L', { b: 55 }), retire('R'))],
    [1.4, $(perna('R', { d: 0, h: 90, r: R0, k: 90, b: 0, p: 80 }), bracos('arab', 2), { tz: 0.1, f: 1 })],
    [1.8, $(noAr('R', 0, 95), perna('L', { b: 0 }), noAr('L', 180, 90), salto(0.5), { tz: 0.45 })],
    [2.25, $(pe('R', 0.03, 0, R0, { b: 55, p: 0 }), noAr('L', 180, 70), chao, { ap: 'R', tz: 0.8, f: 2 })], [3.2, $(perna('R', { b: 0 }), tendu('L', 180))],
    [4, $(pe('L', 0.105, -0.05, R0), BAS, { ap: 'M' })], [4.8, { tz: 0, ap: 'L' }]] }),
  'pas-couru': A({ bpm: 110, cam: 80, kf: [
    [0, $(P5, bracos('ds'), { ap: 'L', tz: 0, f: 0 })],
    ...Array.from({ length: 6 }, (_, i) => {
      const l = i % 2 ? 'L' : 'R', o = i % 2 ? 'R' : 'L';
      return [1 + i * 0.5, $(pe(l, 0.06, 0.12, R0, { p: 30, b: 25 }), pe(o, 0.06, -0.12, R0, { p: 60 }), { ap: l, tz: 0.18 * (i + 1), ...(i === 0 ? { f: 1 } : {}) })];
    }),
    [4.2, $(pe('R', 0.06, 0.25, R0, { b: 55 }), pe('L', 0.06, -0.1, R0), bracos(1), { ap: 'R', f: 2 })], [5, $(P5, BAS, { tz: 0, ap: 'L' })]] }),
  'coupe-jete-en-tournant': A({ bpm: 70, cam: 0, kf: [
    [0, $(P5, bracos(2), { ap: 'L', yaw: 0, tx: 0, f: 0 })], [1, $(perna('L', { b: 50 }), cdp('R', 'f'), bracos(1), { yaw: -90 })],
    [1.5, $(noAr('R', 0, 90), bracos(5), { yaw: -150, tx: -0.2, f: 1 })], [1.9, $(perna('L', { b: 0 }), noAr('L', 180, 80), salto(0.42), { yaw: -200, tx: -0.45 })],
    [2.3, $(pe('R', 0.03, 0, R0, { b: 55 }), noAr('L', 180, 60), bracos(2, 'arab'), chao, { ap: 'R', yaw: -270, tx: -0.6 })],
    [2.8, $(pe('L', 0.03, 0, R0, { b: 50 }), cdp('R', 'f'), bracos(1), { ap: 'L', yaw: -450 })], [3.3, $(noAr('R', 0, 90), bracos(5), { yaw: -510, tx: -0.8 })],
    [3.7, $(perna('L', { b: 0 }), noAr('L', 180, 80), salto(0.42), { yaw: -560, tx: -1.05 })],
    [4.1, $(pe('R', 0.03, 0, R0, { b: 55 }), noAr('L', 180, 60), bracos(2, 'arab'), chao, { ap: 'R', yaw: -630, tx: -1.2, f: 2 })],
    [5, $(perna('R', { b: 0 }), pe('L', 0.105, -0.05, R0), bracos(2), { ap: 'M', yaw: -720 })], [5.6, { tx: 0 }]] }),
  'grand-ecart': A({ bpm: 50, cam: 85, kf: [
    [0, $(P(4, 'R'), bracos(2), { ap: 'P', f: 0 })], [1, $(pe('R', 0.06, 0.35, R0, { b: 30 }), pe('L', 0.06, -0.35, R0, { p: 60 }))],
    [3, $(noAr('R', 0, 90, 30, { p: 85 }), noAr('L', 180, 90, 30, { p: 85 }), { f: 1 })], [5, { f: 2 }], [6, $(bracos(5), { tf: -10 })], [7, { tf: 0 }],
    [9, $(pe('R', 0.06, 0.35, R0, { b: 30 }), pe('L', 0.06, -0.35, R0, { p: 60 }))], [10, $(P(4, 'R'), BAS)]] })
};

function TENDU0() { return 27; }
