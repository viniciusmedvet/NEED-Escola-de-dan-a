/* Professor(a) animado(a): esqueleto 3D desenhado em SVG.
   Leve (≈ 8 KB), roda offline, sem vídeo. Cada passo é uma lista de quadros-chave
   em tempos musicais (contagens) — ver data/src/anim/.

   Convenções (graus):
   - Mundo: x = esquerda da bailarina, y = cima, z = frente (plateia).
   - Pernas  pL…, pR…: d = direção (0 devant, 90 à la seconde, 180 derrière, <0 cruzando),
       h = altura (0 = perna para baixo, 90 = horizontal), r = en dehors (rotação externa),
       k = flexão do joelho, b = plié (dobra equilibrada: coxa, joelho e tornozelo), p = ponta do pé (+) / flex (−).
   - Braços aL…, aR…: d, h (0 baixo, 90 horizontal, 180 em cima), r (rotação), e = cotovelo.
   - Tronco: tf (frente +, cambré −), tl (lateral p/ esquerda +), tt (torção p/ esquerda +), pt (encaixe/contração da pelve),
       cs/cf (deslize das costelas p/ esquerda/frente, cm). Cabeça: hs/hp (deslize, cm). Ombros: oL/oR (sobem, cm).
   - Cabeça: hf (inclina p/ frente), hl (lateral), ht (vira p/ esquerda).
   - Corpo: yaw (giro, + = anti-horário visto de cima → para a esquerda), pit (corpo inteiro p/ frente), rol (p/ esquerda),
       air (altura do salto, m), tx/tz (deslocamento, m), jh (jazz hands 0–1).
   - ap: apoio que fica fixo no chão: 'L' pé esquerdo, 'R' pé direito, 'M' entre os pés, 'P' pelve (chão). */

export type Params = Record<string, number>;
export interface Quadro { t: number; p?: Params; ap?: 'L' | 'R' | 'M' | 'P'; e?: 'l'; f?: number }
export interface Anim { bpm: number; dur: number; kf: Quadro[]; barra?: 1 | 0; cam?: number }
export type Figurino = 'bale' | 'jazz' | 'contemporaneo';

type V = [number, number, number];
type M = number[];
const RAD = Math.PI / 180;
const rx = (g: number): M => { const a = g * RAD, c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
const ry = (g: number): M => { const a = g * RAD, c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
const rz = (g: number): M => { const a = g * RAD, c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
const mul = (A: M, B: M): M => {
  const R = new Array(9);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) R[i * 3 + j] = A[i * 3] * B[j] + A[i * 3 + 1] * B[3 + j] + A[i * 3 + 2] * B[6 + j];
  return R;
};
const m = (...ms: M[]) => ms.reduce(mul);
const ap = (A: M, v: V): V => [A[0] * v[0] + A[1] * v[1] + A[2] * v[2], A[3] * v[0] + A[4] * v[1] + A[5] * v[2], A[6] * v[0] + A[7] * v[1] + A[8] * v[2]];
const add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sc = (a: V, k: number): V => [a[0] * k, a[1] * k, a[2] * k];
const lerpV = (a: V, b: V, u: number): V => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
const S: M = [-1, 0, 0, 0, 1, 0, 0, 0, 1]; // espelho (membros direitos)

/** medidas do corpo (m). Os passos são ângulos de articulação: o mesmo passo vale para qualquer proporção. */
export interface Proporcoes {
  QUADRIL: number; COXA: number; CANELA: number; LOMBAR: number; TORAX: number; OMBRO: number; OMBRO_Y: number;
  BRACO: number; ANTEB: number; MAO: number; CABECA: number; RAIO_CABECA: number;
  PE: { calc: V; meia: V; ponta: V };
}
/** professora adulta ~1,65 m (protótipo e auditoria) */
export const ADULTO: Proporcoes = {
  QUADRIL: 0.08, COXA: 0.44, CANELA: 0.43, LOMBAR: 0.2, TORAX: 0.24, OMBRO: 0.165, OMBRO_Y: -0.035, BRACO: 0.28, ANTEB: 0.25, MAO: 0.08,
  CABECA: 0.165, RAIO_CABECA: 0.1,
  PE: { calc: [0, -0.06, -0.045], meia: [0, -0.065, 0.12], ponta: [0, -0.06, 0.18] }
};
/** mesmas proporções do protótipo, em escala (os movimentos ficam geometricamente idênticos) */
export function emEscala(pr: Proporcoes, k: number, extra: Partial<Proporcoes> = {}): Proporcoes {
  const e = (v: V): V => [v[0] * k, v[1] * k, v[2] * k];
  return {
    QUADRIL: pr.QUADRIL * k, COXA: pr.COXA * k, CANELA: pr.CANELA * k, LOMBAR: pr.LOMBAR * k, TORAX: pr.TORAX * k, OMBRO: pr.OMBRO * k,
    OMBRO_Y: pr.OMBRO_Y * k, BRACO: pr.BRACO * k, ANTEB: pr.ANTEB * k, MAO: pr.MAO * k, CABECA: pr.CABECA * k, RAIO_CABECA: pr.RAIO_CABECA * k,
    PE: { calc: e(pr.PE.calc), meia: e(pr.PE.meia), ponta: e(pr.PE.ponta) }, ...extra
  };
}
/** Needinha: o protótipo em escala de criança (~1,05 m) com a cabeça grande da ilustração.
    Raio 11,5 cm = o maior que ainda deixa os braços em quinta passarem por cima da cabeça
    em todos os 234 passos (medido por scripts/auditar-3d.mjs). */
export const CRIANCA: Proporcoes = emEscala(ADULTO, 0.62, { CABECA: 0.14, RAIO_CABECA: 0.115 });

export interface Esqueleto {
  raiz: V; quadril: [V, V]; joelho: [V, V]; tornozelo: [V, V]; calcanhar: [V, V]; meia: [V, V]; ponta: [V, V];
  cintura: V; pescoco: V; ombro: [V, V]; cotovelo: [V, V]; punho: [V, V]; mao: [V, V];
  cabeca: V; frenteCabeca: V; cimaCabeca: V; eixoCintura: V; eixoOmbro: V; corpo: M; jh: number;
}

const g = (p: Params, k: string) => p[k] || 0;

/** cinemática direta, com a raiz na origem (antes de apoiar no chão) */
function cinematica(p: Params, pr: Proporcoes = ADULTO): Esqueleto {
  const { QUADRIL, COXA, CANELA, LOMBAR, TORAX, OMBRO, BRACO, ANTEB, MAO, PE } = pr;
  const cm = pr.COXA / ADULTO.COXA / 100; // deslizes em cm, proporcionais ao corpo
  const B = m(ry(g(p, 'yaw')), rx(g(p, 'pit')), rz(-g(p, 'rol')));
  const raiz: V = [0, 0, 0];
  const perna = (lado: 'L' | 'R') => {
    const q = (k: string) => g(p, 'p' + lado + k);
    const d = q('d'), h = q('h'), r = q('r'), k = q('k'), b = q('b'), pp = q('p');
    const Mc = m(ry(d), rx(-h), ry(r - d), rx(-b / 2));
    const Mb = lado === 'L' ? mul(B, Mc) : m(B, S, Mc, S);
    const sx = lado === 'L' ? 1 : -1;
    const quad = ap(B, [sx * QUADRIL, 0, 0]);
    const joelho = add(quad, ap(Mb, [0, -COXA, 0]));
    const Ms = mul(Mb, rx(k + b));
    const torn = add(joelho, ap(Ms, [0, -CANELA, 0]));
    const Mf = mul(Ms, rx(pp - b / 2));
    return { quad, joelho, torn, calc: add(torn, ap(Mf, PE.calc)), meia: add(torn, ap(Mf, PE.meia)), ponta: add(torn, ap(Mf, PE.ponta)) };
  };
  const L = perna('L'), R = perna('R');
  const tf = g(p, 'tf'), tl = g(p, 'tl'), tt = g(p, 'tt');
  const M1 = m(B, rx(-g(p, 'pt')), rx(tf * 0.4), rz(-tl * 0.4), ry(tt * 0.4));
  const cintura = ap(M1, [0, LOMBAR, 0]);
  const M2 = m(M1, rx(tf * 0.6), rz(-tl * 0.6), ry(tt * 0.6));
  // cs/cf: deslize das costelas (cm, isolamento), em relação à pelve
  const pescoco = add(add(cintura, ap(M2, [0, TORAX, 0])), ap(B, [g(p, 'cs') * cm, 0, g(p, 'cf') * cm]));
  const braco = (lado: 'L' | 'R') => {
    const q = (k: string) => g(p, 'a' + lado + k);
    const sx = lado === 'L' ? 1 : -1;
    const ombro = add(pescoco, ap(M2, [sx * OMBRO, pr.OMBRO_Y + g(p, 'o' + lado) * cm, 0])); // oL/oR: ombro sobe (cm)
    const Mc = m(ry(q('d')), rx(-q('h')), ry(q('r') - q('d')));
    const Ma = lado === 'L' ? mul(M2, Mc) : m(M2, S, Mc, S);
    const cot = add(ombro, ap(Ma, [0, -BRACO, 0]));
    const Mo = mul(Ma, rx(-q('e')));
    const punho = add(cot, ap(Mo, [0, -ANTEB, 0]));
    return { ombro, cot, punho, mao: add(punho, ap(Mo, [0, -MAO, 0])) };
  };
  const aL = braco('L'), aR = braco('R');
  const Mh = m(M2, rx(g(p, 'hf')), rz(-g(p, 'hl')), ry(g(p, 'ht')));
  return {
    raiz, quadril: [L.quad, R.quad], joelho: [L.joelho, R.joelho], tornozelo: [L.torn, R.torn],
    calcanhar: [L.calc, R.calc], meia: [L.meia, R.meia], ponta: [L.ponta, R.ponta],
    cintura, pescoco, ombro: [aL.ombro, aR.ombro], cotovelo: [aL.cot, aR.cot], punho: [aL.punho, aR.punho], mao: [aL.mao, aR.mao],
    cabeca: add(add(pescoco, ap(Mh, [0, pr.CABECA, 0])), ap(M2, [g(p, 'hs') * cm, 0, g(p, 'hp') * cm])), /* hs/hp: deslize da cabeça (cm) */ frenteCabeca: ap(Mh, [0, 0, 1]), cimaCabeca: ap(Mh, [0, 1, 0]),
    eixoCintura: ap(M1, [1, 0, 0]), eixoOmbro: ap(M2, [1, 0, 0]), corpo: B, jh: g(p, 'jh')
  };
}

function todosPontos(e: Esqueleto, pr: Proporcoes = ADULTO): [V, number][] {
  const r: [V, number][] = [];
  const k = pr.COXA / ADULTO.COXA; // volumes do corpo proporcionais (k = 1 no adulto)
  for (let i = 0; i < 2; i++) {
    r.push([e.calcanhar[i], 0], [e.meia[i], 0], [e.ponta[i], 0], [e.joelho[i], 0.045 * k], [e.quadril[i], 0.07 * k],
      [e.cotovelo[i], 0.03 * k], [e.mao[i], 0.02 * k], [e.ombro[i], 0.06 * k]);
  }
  r.push([e.raiz, 0.08 * k], [e.cintura, 0.08 * k], [e.pescoco, 0.06 * k], [e.cabeca, pr.RAIO_CABECA]);
  return r;
}

function mover(e: Esqueleto, d: V): Esqueleto {
  const f = (v: V) => add(v, d);
  const f2 = (a: [V, V]): [V, V] => [f(a[0]), f(a[1])];
  return {
    ...e, raiz: f(e.raiz), quadril: f2(e.quadril), joelho: f2(e.joelho), tornozelo: f2(e.tornozelo), calcanhar: f2(e.calcanhar),
    meia: f2(e.meia), ponta: f2(e.ponta), cintura: f(e.cintura), pescoco: f(e.pescoco), ombro: f2(e.ombro),
    cotovelo: f2(e.cotovelo), punho: f2(e.punho), mao: f2(e.mao), cabeca: f(e.cabeca)
  };
}

const ancora = (e: Esqueleto, a: string): V =>
  a === 'L' ? e.meia[0] : a === 'R' ? e.meia[1] : a === 'M' ? lerpV(e.meia[0], e.meia[1], 0.5) : e.raiz;

const _alturaEmPe = new Map<Proporcoes, number>();
function alturaEmPe(pr: Proporcoes): number {
  if (!_alturaEmPe.has(pr)) { let mn = Infinity; for (const [v, r] of todosPontos(cinematica({}, pr), pr)) mn = Math.min(mn, v[1] - r); _alturaEmPe.set(pr, -mn); }
  return _alturaEmPe.get(pr)!;
}

const suave = (u: number) => u * u * (3 - 2 * u);

/** Linha do tempo pré-calculada de uma animação */
export class Linha {
  estados: Params[] = [];
  apoios: string[] = [];
  offsets: V[] = [];
  anim: Anim;
  readonly pr: Proporcoes;
  constructor(anim: Anim, pr: Proporcoes = ADULTO) {
    this.anim = anim;
    this.pr = pr;
    let atual: Params = {};
    let apoio = 'M';
    for (const q of anim.kf) {
      atual = { ...atual, ...(q.p || {}) };
      this.estados.push(atual);
      apoio = q.ap || apoio;
      this.apoios.push(apoio);
    }
    // continuidade quando o apoio muda (pé que fica plantado)
    let C: V = [0, 0, 0];
    for (let i = 0; i < anim.kf.length; i++) {
      if (i > 0 && this.apoios[i] !== this.apoios[i - 1]) {
        const e = cinematica(this.estados[i], pr);
        const a = ancora(e, this.apoios[i - 1]), b = ancora(e, this.apoios[i]);
        C = [C[0] - a[0] + b[0], 0, C[2] - a[2] + b[2]];
      }
      this.offsets.push(C);
    }
  }
  params(t: number): { p: Params; i: number } {
    const kf = this.anim.kf;
    let i = 0;
    while (i < kf.length - 1 && kf[i + 1].t <= t) i++;
    const A = this.estados[i];
    if (i >= kf.length - 1) return { p: A, i };
    const Bp = this.estados[i + 1];
    const u0 = (t - kf[i].t) / (kf[i + 1].t - kf[i].t);
    const u = kf[i + 1].e === 'l' ? u0 : suave(u0);
    const p: Params = {};
    for (const k of new Set([...Object.keys(A), ...Object.keys(Bp)])) p[k] = (A[k] || 0) + ((Bp[k] || 0) - (A[k] || 0)) * u;
    // perna que troca de lado (ex.: da frente para trás, d 0 → −180): interpolar d e h separados faria a
    // perna "varrer" por dentro, atravessando a outra. Nesses casos a coxa segue o arco mais curto no espaço
    // (passa pela vertical), como no corpo real. Transições menores ficam exatamente como antes.
    for (const L of ['L', 'R']) {
      const dA = A['p' + L + 'd'] || 0, dB = Bp['p' + L + 'd'] || 0;
      // só quando o caminho linear passa por dentro (d ≈ −90°, cruzando a outra perna); rond de jambe para fora fica igual
      if (Math.abs(dB - dA) <= 120 || !(Math.min(dA, dB) <= -90 && Math.max(dA, dB) >= -90)) continue;
      const vec = (d: number, h: number): V => [Math.sin(h * RAD) * Math.sin(d * RAD), -Math.cos(h * RAD), Math.sin(h * RAD) * Math.cos(d * RAD)];
      const a = vec(dA, A['p' + L + 'h'] || 0), b = vec(dB, Bp['p' + L + 'h'] || 0);
      const cos = Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
      const om = Math.acos(cos);
      if (om < 1e-4) continue;
      const wa = Math.sin((1 - u) * om) / Math.sin(om), wb = Math.sin(u * om) / Math.sin(om);
      const v: V = [a[0] * wa + b[0] * wb, a[1] * wa + b[1] * wb, a[2] * wa + b[2] * wb];
      const h = Math.acos(Math.max(-1, Math.min(1, -v[1] / Math.hypot(v[0], v[1], v[2])))) / RAD;
      // perto da vertical a direção não importa: troca de d no ponto mais baixo do arco
      const d = Math.hypot(v[0], v[2]) < 1e-3 ? (u < 0.5 ? dA : dB) : Math.atan2(v[0], v[2]) / RAD;
      // mantém d no mesmo "ramo" da interpolação original para r (rotação) continuar coerente
      p['p' + L + 'h'] = h;
      p['p' + L + 'd'] = d + 360 * Math.round(((u < 0.5 ? dA : dB) - d) / 360);
    }
    return { p, i };
  }
  /** esqueleto no mundo, já apoiado no chão */
  pose(t: number): Esqueleto & { fase: number } {
    const { p, i } = this.params(t);
    let e = cinematica(p, this.pr);
    let min = Infinity;
    for (const [v, raio] of todosPontos(e, this.pr)) min = Math.min(min, v[1] - raio);
    const a = ancora(e, this.apoios[i]);
    const C = this.offsets[i];
    // fix: pose sustentada (ex.: pelo parceiro no pas de deux) — não procura o chão
    const k = this.pr.COXA / ADULTO.COXA; // escala (criança)
    let y = g(p, 'fix') > 0.5 ? 0.95 * k : -min;
    // no ar, o quadril nunca fica abaixo da altura em pé (saltos com pernas abertas/dobradas)
    // salto e deslocamento proporcionais ao corpo (k = 1 no adulto)
    const air = g(p, 'air') * k;
    if (air > 0 && g(p, 'fix') <= 0.5) y += Math.min(1, air / (0.15 * k)) * Math.max(0, alturaEmPe(this.pr) - y);
    e = mover(e, [C[0] - a[0] + g(p, 'tx') * k, y + air, C[2] - a[2] + g(p, 'tz') * k]);
    let fase = -1;
    for (let j = 0; j <= i; j++) if (this.anim.kf[j].f != null) fase = this.anim.kf[j].f!;
    return { ...e, fase };
  }
}

/* ---------- desenho ---------- */
const CORES: Record<Figurino, Record<string, string>> = {
  bale: { pele: '#f1cfb4', cabelo: '#4a2e22', tronco: '#e48aa6', perna: '#f6d5de', pe: '#e7a0b5', saia: '#fbe3ea', braco: '#f1cfb4' },
  jazz: { pele: '#c98e6b', cabelo: '#2b1d16', tronco: '#7b3fe4', perna: '#2a2a2e', pe: '#111114', saia: '', braco: '#c98e6b' },
  contemporaneo: { pele: '#e8bd9b', cabelo: '#5a3a26', tronco: '#2f9e8f', perna: '#e8bd9b', pe: '#e2b391', saia: '#3fb3a3', braco: '#e8bd9b' }
};

function escurece(hex: string, f: number): string {
  const n = parseInt(hex.slice(1), 16);
  const c = [n >> 16, (n >> 8) & 255, n & 255].map(x => Math.round(x * (1 - f)));
  return '#' + c.map(x => x.toString(16).padStart(2, '0')).join('');
}

interface Camera { yaw: number; el: number }
const proj = (c: Camera, v: V): [number, number, number] => {
  const a = -c.yaw * RAD, ca = Math.cos(a), sa = Math.sin(a);
  const x = ca * v[0] + sa * v[2], z = -sa * v[0] + ca * v[2];
  const e = c.el * RAD;
  return [x, -(v[1] * Math.cos(e) - z * Math.sin(e)), z * Math.cos(e) + v[1] * Math.sin(e)];
};

type Item = { z: number; svg: string };

/** gera o SVG (conteúdo) de um quadro */
export function desenhar(e: Esqueleto, fig: Figurino, cam: Camera, extras: { barra?: boolean; centro: V }): string {
  const C = CORES[fig];
  const P = (v: V) => proj(cam, v);
  const itens: Item[] = [];
  const zRaiz = P(e.raiz)[2];
  const tom = (cor: string, z: number) => (z < zRaiz - 0.02 ? escurece(cor, 0.16) : cor);
  const seg = (a: V, b: V, w: number, cor: string) => {
    const A = P(a), Bp = P(b), z = (A[2] + Bp[2]) / 2;
    itens.push({ z, svg: `<line x1="${A[0].toFixed(3)}" y1="${A[1].toFixed(3)}" x2="${Bp[0].toFixed(3)}" y2="${Bp[1].toFixed(3)}" stroke="${tom(cor, z)}" stroke-width="${w}" stroke-linecap="round"/>` });
  };
  const poli = (pts: V[], cor: string, extra = '', zFix?: number) => {
    const Q = pts.map(P);
    const z = zFix ?? Q.reduce((s, q) => s + q[2], 0) / Q.length;
    itens.push({ z, svg: `<polygon points="${Q.map(q => q[0].toFixed(3) + ',' + q[1].toFixed(3)).join(' ')}" fill="${cor}" ${extra}/>` });
  };
  const circ = (c: V, r: number, cor: string, dz = 0) => {
    const Q = P(c);
    itens.push({ z: Q[2] + dz, svg: `<circle cx="${Q[0].toFixed(3)}" cy="${Q[1].toFixed(3)}" r="${r}" fill="${cor}"/>` });
  };

  // chão: sombra
  const chao = P([e.raiz[0], 0, e.raiz[2]]);
  const alt = Math.min(1.1, Math.max(0, Math.min(...e.meia.map(v => v[1]), ...e.calcanhar.map(v => v[1]))));
  const fundo: string[] = [];
  fundo.push(`<ellipse cx="${chao[0].toFixed(3)}" cy="${chao[1].toFixed(3)}" rx="${(0.28 - alt * 0.2).toFixed(3)}" ry="${((0.28 - alt * 0.2) * Math.sin(cam.el * RAD) + 0.01).toFixed(3)}" fill="#1e241b" opacity="${(0.16 - alt * 0.12).toFixed(3)}"/>`);
  if (extras.barra) {
    const bx = extras.centro[0] + 0.5, by = 1.0;
    seg([bx, by, extras.centro[2] - 0.7], [bx, by, extras.centro[2] + 0.7], 0.035, '#b08a5a');
    seg([bx, 0, extras.centro[2] - 0.6], [bx, by, extras.centro[2] - 0.6], 0.03, '#9aa39a');
    seg([bx, 0, extras.centro[2] + 0.6], [bx, by, extras.centro[2] + 0.6], 0.03, '#9aa39a');
  }

  // pernas
  for (let i = 0; i < 2; i++) {
    const wC = fig === 'jazz' ? 0.105 : 0.088, wP = fig === 'jazz' ? 0.09 : 0.066;
    seg(e.quadril[i], e.joelho[i], wC, C.perna);
    seg(e.joelho[i], e.tornozelo[i], wP, C.perna);
    const A = P(e.calcanhar[i]), Bm = P(e.meia[i]), Pt = P(e.ponta[i]);
    const z = (A[2] + Bm[2] + Pt[2]) / 3;
    itens.push({ z: z + 0.001, svg: `<polyline points="${[A, Bm, Pt].map(q => q[0].toFixed(3) + ',' + q[1].toFixed(3)).join(' ')}" fill="none" stroke="${tom(C.pe, z)}" stroke-width="0.05" stroke-linecap="round" stroke-linejoin="round"/>` });
    seg(e.tornozelo[i], e.meia[i], 0.05, C.pe);
  }
  // tronco
  const xc = e.eixoCintura, xo = e.eixoOmbro;
  const cinL = add(e.cintura, sc(xc, 0.075)), cinR = add(e.cintura, sc(xc, -0.075));
  const omL = add(e.ombro[0], sc(xo, 0.01)), omR = add(e.ombro[1], sc(xo, -0.01));
  const qL = add(e.quadril[0], sc(xc, 0.03)), qR = add(e.quadril[1], sc(xc, -0.03));
  poli([qL, qR, cinR, cinL], fig === 'jazz' ? C.perna : C.tronco);
  poli([cinL, cinR, omR, omL], C.tronco);
  // saias
  if (fig === 'bale') {
    const pts: V[] = [];
    for (let a = 0; a < 360; a += 30) pts.push(add(e.raiz, ap(e.corpo, [Math.cos(a * RAD) * 0.24, 0.02, Math.sin(a * RAD) * 0.24])));
    poli(pts, C.saia, 'opacity=".9" stroke="#f0b6c8" stroke-width="0.012"', zRaiz + 0.005);
  } else if (fig === 'contemporaneo') {
    const mL = lerpV(e.quadril[0], e.joelho[0], 0.55), mR = lerpV(e.quadril[1], e.joelho[1], 0.55);
    poli([cinL, cinR, add(qR, sc(xc, -0.03)), add(mR, sc(xc, -0.04)), add(mL, sc(xc, 0.04)), add(qL, sc(xc, 0.03))], C.saia, 'opacity=".95"', zRaiz + 0.004);
  }
  // braços
  for (let i = 0; i < 2; i++) {
    seg(e.ombro[i], e.cotovelo[i], 0.058, C.braco);
    seg(e.cotovelo[i], e.punho[i], 0.048, C.braco);
    seg(e.punho[i], e.mao[i], 0.042, C.pele);
    if (e.jh > 0.05) {
      const c = P(e.mao[i]);
      let raios = '';
      for (let k = -2; k <= 2; k++) {
        const a = (k * 28 - 90) * RAD, l = 0.06 * e.jh;
        raios += `<line x1="${c[0].toFixed(3)}" y1="${c[1].toFixed(3)}" x2="${(c[0] + Math.cos(a) * l).toFixed(3)}" y2="${(c[1] + Math.sin(a) * l).toFixed(3)}" stroke="${C.pele}" stroke-width="0.016" stroke-linecap="round"/>`;
      }
      itens.push({ z: c[2] + 0.002, svg: raios });
    }
  }
  // pescoço e cabeça
  seg(e.pescoco, add(e.cabeca, sc(e.cimaCabeca, -0.07)), 0.05, C.pele);
  const fz = P(add(e.cabeca, e.frenteCabeca))[2] - P(e.cabeca)[2]; // >0: rosto para a câmera
  circ(e.cabeca, 0.1, C.pele);
  const cab = add(add(e.cabeca, sc(e.frenteCabeca, -0.03)), sc(e.cimaCabeca, 0.012));
  circ(cab, 0.1, C.cabelo, fz > 0 ? -0.004 : 0.004);
  if (fig === 'bale') circ(add(add(e.cabeca, sc(e.frenteCabeca, -0.085)), sc(e.cimaCabeca, 0.06)), 0.045, C.cabelo, -0.01);
  if (fig === 'contemporaneo') seg(add(e.cabeca, sc(e.frenteCabeca, -0.07)), add(add(e.cabeca, sc(e.frenteCabeca, -0.08)), sc(e.cimaCabeca, -0.2)), 0.11, C.cabelo);
  // nariz: indica para onde o rosto aponta
  const nz = P(add(e.cabeca, sc(e.frenteCabeca, 0.1)));
  if (fz > -0.02) itens.push({ z: nz[2] + 0.02, svg: `<circle cx="${nz[0].toFixed(3)}" cy="${nz[1].toFixed(3)}" r="0.018" fill="${escurece(C.pele, 0.18)}"/>` });

  itens.sort((a, b) => a.z - b.z);
  return fundo.join('') + itens.map(i => i.svg).join('');
}

export const VISTAS = { frente: 0, tres: 35, lado: 90 } as const;

/** limites do quadro para a animação inteira (enquadramento estável) */
export interface Enquadramento { x: number; y: number; w: number; h: number; centro: V; seguir?: { min: number; max: number; x0: number; x1: number } }
export function enquadrar(l: Linha, cam: Camera): Enquadramento {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  const passos = 40;
  let centro: V = [0, 0, 0];
  for (let i = 0; i <= passos; i++) {
    const e = l.pose((l.anim.dur * i) / passos);
    if (i === 0) centro = [e.raiz[0], 0, e.raiz[2]];
    for (const [v, r] of todosPontos(e)) {
      const q = proj(cam, v);
      x0 = Math.min(x0, q[0] - r - 0.2); x1 = Math.max(x1, q[0] + r + 0.2);
      y0 = Math.min(y0, q[1] - r - 0.1); y1 = Math.max(y1, q[1] + r);
    }
  }
  y1 += 0.12;
  if (l.anim.barra) { const q = proj(cam, [centro[0] + 0.5, 1, centro[2]]); x1 = Math.max(x1, q[0] + 0.2); x0 = Math.min(x0, q[0] - 0.2); }
  // tamanho mínimo, para a figura não "crescer" em passos parados
  const W = Math.max(x1 - x0, 1.9), H = Math.max(y1 - y0, 2.05);
  const cx = (x0 + x1) / 2;
  // o chão fica sempre na base do quadro (poses baixas não "flutuam" no meio)
  if (W > H * 1.25 && !l.anim.barra) {
    // passo com deslocamento: em vez de encolher a figura para caber o trajeto todo,
    // a câmera acompanha o bailarino (e o chão ganha marcas para mostrar o avanço)
    const lado = Math.max(H, 2.2);
    return { x: cx - lado / 2, y: y1 - lado, w: lado, h: lado, centro, seguir: { min: x0, max: x1 - lado, x0, x1 } };
  }
  const lado = Math.max(W, H);
  return { x: cx - lado / 2, y: y1 - lado, w: lado, h: lado, centro };
}

/** posição horizontal do quadro que acompanha a figura (passos com deslocamento) */
export function quadroEm(q: Enquadramento, e: Esqueleto, cam: Camera): Enquadramento {
  if (!q.seguir) return q;
  const rx = proj(cam, e.raiz)[0];
  const x = Math.min(q.seguir.max, Math.max(q.seguir.min, rx - q.w / 2));
  return { ...q, x };
}

/** marcas no chão a cada 50 cm, para o aluno perceber o deslocamento quando a câmera acompanha */
export function marcasChao(q: Enquadramento, cam: Camera): string {
  if (!q.seguir) return '';
  let out = '';
  for (let wx = -6; wx <= 6; wx += 0.5) for (let wz = -6; wz <= 6; wz += 0.5) {
    const a = proj(cam, [wx, 0, wz]);
    if (a[0] < q.x - 0.1 || a[0] > q.x + q.w + 0.1 || a[1] < q.y + q.h * 0.72 || a[1] > q.y + q.h) continue;
    out += `<ellipse cx="${a[0].toFixed(3)}" cy="${a[1].toFixed(3)}" rx="0.03" ry="${(0.03 * Math.sin(cam.el * RAD) + 0.004).toFixed(3)}" fill="#1e241b" opacity="0.22"/>`;
  }
  return out;
}

/** player: anima no <svg>, avisa contagem e fase */
export class Boneco {
  private l: Linha;
  private t = 0;
  private ult = 0;
  private raf = 0;
  private vel = 1;
  private cam: Camera = { yaw: VISTAS.tres, el: 14 };
  private quadro!: Enquadramento;
  tocando = false;
  /** false: toca uma vez e para no fim (configuração "repetir") */
  repetir = true;
  aoTerminar?: () => void;
  private svg: SVGSVGElement;
  private fig: Figurino;
  private aviso?: (contagem: string, fase: number) => void;
  constructor(svg: SVGSVGElement, anim: Anim, fig: Figurino, aviso?: (contagem: string, fase: number) => void) {
    this.svg = svg; this.fig = fig; this.aviso = aviso;
    this.l = new Linha(anim);
    this.setVista(anim.cam ?? VISTAS.tres);
  }
  setVista(yaw: number) {
    this.cam = { yaw, el: 14 };
    this.quadro = enquadrar(this.l, this.cam);
    this.render();
  }
  setVel(v: number) { this.vel = v; }
  seek(t: number) { this.t = ((t % this.l.anim.dur) + this.l.anim.dur) % this.l.anim.dur; this.render(); }
  get duracao() { return this.l.anim.dur; }
  get tempo() { return this.t; }
  play() {
    if (this.tocando) return;
    if (!this.repetir && this.t >= this.l.anim.dur - 0.01) this.t = 0;
    this.tocando = true;
    this.ult = performance.now();
    const loop = (agora: number) => {
      const dt = Math.min(0.1, (agora - this.ult) / 1000);
      this.ult = agora;
      const nt = this.t + dt * this.vel * (this.l.anim.bpm / 60);
      if (nt >= this.l.anim.dur && !this.repetir) {
        this.t = this.l.anim.dur - 1e-3; this.render(); this.pause(); this.aoTerminar?.(); return;
      }
      this.t = nt % this.l.anim.dur;
      this.render();
      if (this.tocando) this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }
  pause() { this.tocando = false; cancelAnimationFrame(this.raf); }
  render() {
    const e = this.l.pose(this.t);
    const q = quadroEm(this.quadro, e, this.cam);
    this.svg.setAttribute('viewBox', `${q.x.toFixed(3)} ${q.y.toFixed(3)} ${q.w.toFixed(3)} ${q.h.toFixed(3)}`);
    this.svg.innerHTML = marcasChao(q, this.cam) + desenhar(e, this.fig, this.cam, { barra: !!this.l.anim.barra, centro: this.quadro.centro });
    if (this.aviso) {
      const n = Math.floor(this.t) + 1;
      this.aviso(this.t % 1 >= 0.5 ? `${n} e` : String(n), e.fase);
    }
  }
}
