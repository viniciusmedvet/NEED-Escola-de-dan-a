// Mini-linguagem para descrever os passos como quadros-chave do boneco (src/boneco.ts).
// Tempos em contagens musicais. Cada quadro só lista o que muda; o resto continua igual.
const RAD = Math.PI / 180;
const PERNA = 0.875; // comprimento da perna até o chão (m)

/** junta objetos de parâmetros */
export const $ = (...o) => Object.assign({}, ...o.filter(Boolean));

/** perna: lado 'L' | 'R', {d,h,r,k,b,p} */
export const perna = (lado, o) => Object.fromEntries(Object.entries(o).map(([k, v]) => ['p' + lado + k, v]));
/** braço: lado 'L' | 'R', {d,h,r,e} */
export const braco = (lado, o) => Object.fromEntries(Object.entries(o).map(([k, v]) => ['a' + lado + k, v]));
export const outro = l => (l === 'L' ? 'R' : 'L');

/** coloca o pé no chão em (para dentro, para frente) metros a partir do quadril */
export const comprimento = (b = 0) => Math.sqrt(0.44 ** 2 + 0.43 ** 2 + 2 * 0.44 * 0.43 * Math.cos(b * RAD)) + 0.005;
export function pe(lado, dentro, frente, r = 0, extra = {}) {
  const dist = Math.hypot(dentro, frente);
  const h = Math.asin(Math.min(1, dist / comprimento(extra.b || 0))) / RAD; // plié encurta a perna
  const d = dist < 1e-6 ? 0 : Math.atan2(-dentro, frente) / RAD;
  return perna(lado, { d, h, r, k: 0, b: 0, p: 0, ...extra });
}

export const EN_DEHORS = 62;
/** posições dos pés do balé. frente = pé que está na frente */
export function posicao(n, frente = 'R', r = EN_DEHORS) {
  const tr = outro(frente);
  switch (n) {
    case 1: return $(pe('L', 0.075, 0, r), pe('R', 0.075, 0, r));
    case 2: return $(pe('L', -0.13, 0, r), pe('R', -0.13, 0, r));
    case 3: return $(pe(frente, 0.09, 0.035, r), pe(tr, 0.08, -0.035, r));
    case 4: return $(pe(frente, 0.09, 0.17, r), pe(tr, 0.09, -0.17, r));
    case 5: return $(pe(frente, 0.105, 0.05, r), pe(tr, 0.105, -0.05, r));
    case 6: return $(pe('L', 0.04, 0, 0), pe('R', 0.04, 0, 0));
    case 'paralela': return $(pe('L', 0, 0, 0), pe('R', 0, 0, 0)); // pés na largura do quadril
    case '2p': return $(pe('L', -0.12, 0, 0), pe('R', -0.12, 0, 0)); // segunda paralela/aberta sem en dehors
  }
}

/** posições de braços (escola francesa/RAD) */
const B = {
  bas: { d: 10, h: 12, r: -50, e: 26 },
  1: { d: 12, h: 62, r: -78, e: 48 },
  2: { d: 78, h: 72, r: -25, e: 14 },
  5: { d: 14, h: 158, r: -70, e: 42 },
  ds: { d: 70, h: 45, r: -15, e: 10 },      // demi-seconde
  baixo: { d: 0, h: 4, r: 0, e: 6 },        // solto ao lado do corpo
  jazz2: { d: 90, h: 88, r: 0, e: 0 },      // segunda reta do jazz
  frente: { d: 0, h: 90, r: 0, e: 0 },
  cima: { d: 10, h: 172, r: 0, e: 0 },
  cintura: { d: 70, h: 30, r: -80, e: 110 }, // mãos na cintura
  arab: { d: 5, h: 95, r: 0, e: 6 },        // braço à frente em arabesque
  arabT: { d: 120, h: 90, r: 0, e: 6 },     // braço de trás/lado em arabesque
  barra: { d: 72, h: 45, r: -20, e: 25 }    // mão apoiada na barra (lado esquerdo)
};
export const bracos = (n, n2 = n) => $(braco('L', B[n] || n), braco('R', B[n2] || n2));
export const bracoN = (lado, n) => braco(lado, B[n] || n);

/** cria a animação. kf: [tempo, {...params, ap?, f?, e?}] */
export function anim({ bpm = 80, barra = 0, cam, kf }) {
  const out = kf.map(([t, o = {}]) => {
    const { ap, f, e, ...p } = o;
    const q = { t };
    const pr = {};
    for (const [k, v] of Object.entries(p)) pr[k] = Math.round(v * (Math.abs(v) < 2 && /^(air|tx|tz|jh)$/.test(k) ? 1000 : 10)) / (Math.abs(v) < 2 && /^(air|tx|tz|jh)$/.test(k) ? 1000 : 10);
    if (Object.keys(pr).length) q.p = pr;
    if (ap) q.ap = ap;
    if (f != null) q.f = f;
    if (e) q.e = e;
    return q;
  });
  return { bpm, dur: kf[kf.length - 1][0], ...(barra ? { barra: 1 } : {}), ...(cam != null ? { cam } : {}), kf: out };
}

/* ---------- vocabulário de pernas ---------- */
export const R0 = EN_DEHORS;
export const TENDU = 27;              // ponta do pé esticada tocando o chão
export const tendu = (l, d, r = R0) => perna(l, { d, h: TENDU, r, k: 0, b: 0, p: 85 });
export const noAr = (l, d, h, r = R0, x = {}) => perna(l, { d, h, r, k: 0, b: 0, p: 85, ...x });
export const retire = (l, r = R0) => perna(l, { d: 78, h: 72, r: r + 10, k: 140, b: 0, p: 75 });
export const retireParalelo = l => perna(l, { d: 0, h: 85, r: 0, k: 105, b: 0, p: 70 });
export const cdp = (l, onde = 'f') => onde === 'f'
  ? perna(l, { d: 62, h: 30, r: R0, k: 82, b: 0, p: 78 })
  : perna(l, { d: 120, h: 26, r: R0, k: 88, b: 0, p: 78 });
export const attitude = (l, onde = 't', h = 88) => onde === 't'
  ? perna(l, { d: 180, h, r: R0, k: 72, b: 0, p: 80 })
  : perna(l, { d: 0, h: h - 8, r: R0, k: 55, b: 0, p: 80 });
export const plie = (b, ...lados) => $(...lados.map(l => perna(l, { b })));
export const relevePe = (p, ...lados) => $(...lados.map(l => perna(l, { p })));
export const MEIA = 55, PONTA = 88;

/** giro com "spot" (a cabeça fica olhando para a frente e depois chicoteia).
 *  y0 = orientação inicial, ang = quanto gira (− = para a direita / en dehors com perna direita) */
export function giro(t0, dur, y0, ang, fim = {}) {
  const k = (u, ht) => [t0 + dur * u, { yaw: y0 + ang * u, ht, e: 'l' }];
  return [k(0.2, -ang * 0.2), k(0.5, ang * 0.15), k(0.75, ang * 0.25), [t0 + dur, { yaw: y0 + ang, ht: 0, e: 'l', ...fim }]];
}
/** desloca quadros-chave no tempo */
export const em = (t0, lista) => lista.map(([t, o]) => [t0 + t, o]);
