/* Needinha, a mascote da NEED, em 3D — fiel à ilustração da escola (referencias/needinha/).
   Corpo de criança (cabeça ≈ 1/4 da altura) montado sobre o MESMO esqueleto dos passos
   (src/boneco.ts, proporções CRIANCA): os ângulos de pés, pernas, tronco, braços e cabeça
   são exatamente os do protótipo auditado.
   Rosto expressivo: olhos 3D com pálpebras (piscam e fecham), sobrancelhas que se movem
   e boca redesenhada a cada expressão (séria, alegre, muito feliz…). */
import * as THREE from 'three';
import type { Esqueleto, Figurino } from '../boneco';
import { CRIANCA } from '../boneco';
import { PELE, texturaRosto, texturaIris, desenharBoca, texturaCabelo, texturaFios, texturaTronco, texturaTenis, texturaTule } from './texturas';

type V = [number, number, number];
const UP = new THREE.Vector3(0, 1, 0);
const v3 = (a: V) => new THREE.Vector3(a[0], a[1], a[2]);

/* ---------- expressões ---------- */
export interface Expressao {
  /** 0 = olhos bem abertos … 1 = fechados */ olho: number;
  /** -1 = sobrancelhas tristes (pontas de dentro sobem) … +1 = bravas/concentradas */ sobr: number;
  /** quanto as sobrancelhas sobem (−0,5 … 1) */ ergue: number;
  /** -1 = boca triste … +1 = sorriso */ sorriso: number;
  /** 0 = boca fechada … 1 = bem aberta (grito) */ abre: number;
}
export const EXPRESSOES: Record<string, Expressao> = {
  seria:      { olho: 0.06, sobr: 0.05, ergue: 0.05, sorriso: 0.4, abre: 0 },    // concentrada, mas serena (nunca brava)    // concentrada, foco na técnica
  alegre:     { olho: 0.03, sobr: 0, ergue: 0.25, sorriso: 0.95, abre: 0.55 },      // sorriso mostrando os dentes (como na ilustração)
  muitoFeliz: { olho: 0.02, sobr: 0, ergue: 0.45, sorriso: 1, abre: 0.85 },     // sorriso bem aberto
  serena:     { olho: 0.92, sobr: -0.2, ergue: 0.1, sorriso: 0.5, abre: 0 },
  triste:     { olho: 0.35, sobr: -1, ergue: 0.3, sorriso: -0.8, abre: 0 },
  brava:      { olho: 0.25, sobr: 1, ergue: -0.4, sorriso: -0.5, abre: 0.12 },
  surpresa:   { olho: 0, sobr: -0.2, ergue: 1, sorriso: 0, abre: 0.6 },
  grito:      { olho: 0.15, sobr: 0.6, ergue: 0.4, sorriso: -0.1, abre: 1 }
};

interface Visual { coxa: number; joelho: number; tornozelo: number; cor: Record<string, string> }
const VISUAL: Record<Figurino, Visual> = {
  bale: { coxa: 0.05, joelho: 0.036, tornozelo: 0.025, cor: { roupa: '#f29fb8', perna: '#fbe6e9', pe: '#f3aec0', saia: '#f9c6d5', laco: '#f08fae' } },
  jazz: { coxa: 0.06, joelho: 0.052, tornozelo: 0.046, cor: { roupa: '#1d1d22', perna: '#1e1e23', pe: '#141418', saia: '', laco: '#8b5cc9' } },
  contemporaneo: { coxa: 0.049, joelho: 0.035, tornozelo: 0.024, cor: { roupa: '#3fb2a2', perna: PELE, pe: PELE, saia: '#8fd8cc', laco: '#2f9e8f' } }
};

function mat(cor: string | THREE.Texture, o: THREE.MeshStandardMaterialParameters = {}) {
  return new THREE.MeshStandardMaterial(typeof cor === 'string' ? { color: cor, roughness: 0.72, metalness: 0, ...o } : { map: cor, roughness: 0.72, metalness: 0, ...o });
}
const ESFERA = new THREE.SphereGeometry(1, 40, 24);
const ESFERA_B = new THREE.SphereGeometry(1, 20, 14);

class Seg {
  mesh: THREE.Mesh;
  constructor(rA: number, rB: number, m: THREE.Material, seg = 20) {
    this.mesh = new THREE.Mesh(new THREE.CylinderGeometry(rB, rA, 1, seg, 1, true), m);
    this.mesh.castShadow = true;
  }
  set(a: THREE.Vector3, b: THREE.Vector3) {
    const d = b.clone().sub(a);
    const len = Math.max(1e-4, d.length());
    this.mesh.position.copy(a).addScaledVector(d, 0.5);
    this.mesh.quaternion.setFromUnitVectors(UP, d.divideScalar(len));
    this.mesh.scale.set(1, len, 1);
  }
}
function bola(r: number, m: THREE.Material, geo = ESFERA_B) {
  const b = new THREE.Mesh(geo, m); b.scale.setScalar(r); b.castShadow = true; return b;
}
const _m4 = new THREE.Matrix4();
function base(xAprox: THREE.Vector3, y: THREE.Vector3, alvo: THREE.Quaternion) {
  const Y = y.clone().normalize();
  const X = xAprox.clone().addScaledVector(Y, -xAprox.dot(Y)).normalize();
  const Z = new THREE.Vector3().crossVectors(X, Y);
  _m4.makeBasis(X, Y, Z); alvo.setFromRotationMatrix(_m4);
  return { X, Y, Z };
}
/** ponto na superfície da cabeça unitária: lon (+ = esquerda da personagem), lat (+ = abaixo do equador) */
const naCabeca = (lon: number, lat: number, r = 1) => new THREE.Vector3(Math.sin(lon) * Math.cos(lat) * r, -Math.sin(lat) * r, Math.cos(lon) * Math.cos(lat) * r);
/** formato do rosto da Needinha (ilustração): testa ampla, bochechas cheias e arredondadas,
    maxilar estreitando para um queixo pequeno. Recebe um ponto da esfera unitária. */
export function formaRosto(x: number, y: number, z: number): [number, number, number] {
  let X = x, Y = y * 0.97, Z = z * 0.95;
  const t = THREE.MathUtils.clamp((-y - 0.2) / 0.8, 0, 1), sm = t * t * (3 - 2 * t);
  X *= 1.03 * (1 - 0.13 * sm);                         // rosto redondo; maxilar afina pouco até o queixo
  if (z < 0) Z *= 1 - 0.12 * sm;
  const frente = Math.max(0, z);
  // queixinho: pequena saliência arredondada na frente, embaixo…
  const queixo = Math.exp(-((x / 0.22) ** 2 + ((y + 0.82) / 0.15) ** 2)) * frente;
  Z += 0.085 * queixo; Y -= 0.035 * queixo;
  // …e uma leve depressão logo acima, que separa o queixo da boca (como na ilustração)
  const sulco = Math.exp(-((x / 0.3) ** 2 + ((y + 0.64) / 0.07) ** 2)) * frente;
  Z -= 0.025 * sulco;
  for (const s of [-1, 1]) {                           // bochechas fofas
    const g = Math.exp(-(((x - s * 0.58) / 0.34) ** 2 + ((y + 0.42) / 0.32) ** 2)) * frente;
    X += s * 0.09 * g; Z += 0.06 * g; Y -= 0.02 * g;
  }
  const testa = Math.exp(-((x / 0.6) ** 2 + ((y - 0.35) / 0.35) ** 2)) * frente;
  Z += 0.03 * testa;                                   // testa levemente abaulada
  // entrada suave entre os olhos (raiz do nariz) e ponte nasal discreta logo abaixo:
  // dá a profundidade do rosto da ilustração (olhos levemente encaixados, nariz projetado)
  const raiz = Math.exp(-((x / 0.15) ** 2 + ((y - 0.0) / 0.13) ** 2)) * frente;
  Z -= 0.06 * raiz;
  const ponte = Math.exp(-((x / 0.07) ** 2 + ((y + 0.2) / 0.1) ** 2)) * frente;
  Z += 0.025 * ponte;
  return [X, Y, Z];
}
/** ponto na superfície do rosto (já com o formato) a partir de lon/lat */
const naFace = (lon: number, lat: number, r = 1) => { const p = naCabeca(lon, lat, 1); return new THREE.Vector3(...formaRosto(p.x, p.y, p.z)).multiplyScalar(r); };
function deformar(geo: THREE.BufferGeometry, escala = 1) {
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) / escala, y = p.getY(i) / escala, z = p.getZ(i) / escala;
    const [X, Y, Z] = formaRosto(x, y, z);
    p.setXYZ(i, X * escala, Y * escala, Z * escala);
  }
  geo.computeVertexNormals();
}

/** orienta um objeto para "olhar" para fora da cabeça no ponto dado */
function naSuperficie(o: THREE.Object3D, p: THREE.Vector3) {
  const Z = p.clone().normalize();
  const X = new THREE.Vector3().crossVectors(UP, Z).normalize();
  const Y = new THREE.Vector3().crossVectors(Z, X);
  _m4.makeBasis(X, Y, Z); o.quaternion.setFromRotationMatrix(_m4);
  o.position.copy(p);
}

// texturas compartilhadas (a mesma menina nos três figurinos)
let _rosto: THREE.Texture | null = null, _iris: THREE.Texture | null = null, _fios: THREE.Texture | null = null, _tenis: THREE.Texture | null = null;
const _cabelo: Partial<Record<string, THREE.Texture>> = {};

export interface Perna { quad: THREE.Vector3; jo: THREE.Vector3; to: THREE.Vector3; calc: THREE.Vector3; meia: THREE.Vector3; ponta: THREE.Vector3 }
const _a = new THREE.Vector3(), _b = new THREE.Vector3();
/** pontos mais próximos entre os segmentos AB e CD */
function maisProximos(A: THREE.Vector3, B: THREE.Vector3, C: THREE.Vector3, D: THREE.Vector3) {
  let best = { d: Infinity, s: 0, t: 0 };
  for (let i = 0; i <= 10; i++) {
    const s = i / 10; _a.copy(A).lerp(B, s);
    const cd = _b.copy(D).sub(C);
    const t = THREE.MathUtils.clamp(_a.clone().sub(C).dot(cd) / (cd.lengthSq() || 1), 0, 1);
    const d = _a.distanceTo(C.clone().lerp(D, t));
    if (d < best.d) best = { d, s, t };
  }
  return { ...best, p: A.clone().lerp(B, best.s), q: C.clone().lerp(D, best.t) };
}
/** distância mínima entre os eixos das pernas desenhadas (abaixo da virilha) */
export function folgaPernas(P: Perna[]) {
  const pares: [THREE.Vector3, THREE.Vector3, THREE.Vector3, THREE.Vector3, string][] = [
    [P[0].quad, P[0].jo, P[1].quad, P[1].jo, 'coxas'], [P[0].jo, P[0].to, P[1].jo, P[1].to, 'canelas'],
    [P[0].jo, P[0].to, P[1].quad, P[1].jo, 'canela×coxa'], [P[1].jo, P[1].to, P[0].quad, P[0].jo, 'canela×coxa']];
  let pior = { d: Infinity, nome: '' };
  for (const [a, b, c, d, nome] of pares) {
    const m = maisProximos(a, b, c, d);
    // perto da virilha as coxas se encontram naturalmente (escondido pelo tronco/saia)
    if (nome === 'coxas' && m.s < 0.25 && m.t < 0.25) continue;
    if (m.d < pior.d) pior = { d: m.d, nome };
  }
  return pior;
}
export function separarPernas(P: Perna[], vis: Visual | number): number {
  // contato de pele é permitido (eixos a ~1,5 raio); só desfaz quando uma perna entraria na outra
  const minimo = 1.5 * Math.min(0.037, typeof vis === 'number' ? vis : vis.joelho); // calça larga do jazz também se amassa
  let total = 0;
  for (let it = 0; it < 24; it++) {
    const f = folgaPernasDet(P);
    if (f.d >= minimo) break;
    // pernas em X (5ª, sous-sus): passam uma na frente da outra → separa na normal ao plano das duas
    const d0 = f.b0.clone().sub(f.a0).normalize(), d1 = f.b1.clone().sub(f.a1).normalize();
    let n = new THREE.Vector3().crossVectors(d0, d1); n.y = 0;
    const pq = f.p.clone().sub(f.q); pq.y = 0;
    if (n.lengthSq() < 0.04) n = pq.lengthSq() > 1e-8 ? pq : P[0].quad.clone().sub(P[1].quad).setY(0);
    else if (n.dot(pq) < 0 || (pq.lengthSq() < 1e-6 && n.dot(P[0].meia.clone().sub(P[1].meia)) < 0)) n.negate();
    n.normalize();
    const falta = (minimo - f.d) / 2 + 5e-4;
    total = Math.max(total, falta);
    // empurra mais embaixo (tornozelo/pé) do que no joelho: a coxa quase não gira
    for (const [i, sinal] of [[0, 1], [1, -1]] as const) {
      const pesoJ = f.noJoelho[i] ? 1 : 0.5;
      P[i].jo.addScaledVector(n, sinal * falta * pesoJ);
      for (const k of ['to', 'calc', 'meia', 'ponta'] as const) P[i][k].addScaledVector(n, sinal * falta);
    }
  }
  return total;
}
/** pior aproximação entre as pernas, com os pontos e se ela acontece na altura do joelho */
function folgaPernasDet(P: Perna[]) {
  const pares: [THREE.Vector3, THREE.Vector3, THREE.Vector3, THREE.Vector3, boolean, boolean][] = [
    [P[0].quad, P[0].jo, P[1].quad, P[1].jo, true, true], [P[0].jo, P[0].to, P[1].jo, P[1].to, false, false],
    [P[0].jo, P[0].to, P[1].quad, P[1].jo, false, true], [P[0].quad, P[0].jo, P[1].jo, P[1].to, true, false]];
  let pior = { d: Infinity, p: new THREE.Vector3(), q: new THREE.Vector3(), noJoelho: [false, false], a0: P[0].jo, b0: P[0].to, a1: P[1].jo, b1: P[1].to };
  for (const [a, b, c, d, coxa0, coxa1] of pares) {
    const m = maisProximos(a, b, c, d);
    if (coxa0 && coxa1 && m.s < 0.25 && m.t < 0.25) continue;
    if (m.d < pior.d) pior = { d: m.d, p: m.p, q: m.q, noJoelho: [coxa0 && m.s > 0.6, coxa1 && m.t > 0.6], a0: a, b0: b, a1: c, b1: d };
  }
  return pior;
}

interface Olho { grupo: THREE.Group; palpebra: THREE.Group; lado: number }

export class Needinha {
  grupo = new THREE.Group();
  readonly fig: Figurino;
  static readonly RAIO = CRIANCA.RAIO_CABECA;
  private seg: Record<string, Seg> = {};
  private juntas: Record<string, THREE.Mesh> = {};
  private tronco!: THREE.Mesh;
  private repouso!: Float32Array; private pesos!: Float32Array;
  private qP = new THREE.Quaternion(); private qT = new THREE.Quaternion();
  private cabeca = new THREE.Group();
  private rosto = new THREE.Group();   // cabeça unitária (escala = raio)
  private olhos: Olho[] = [];
  private sobrancelhas: THREE.Group[] = [];
  private boca!: { g: CanvasRenderingContext2D; tex: THREE.CanvasTexture; chave: string };
  private pes: THREE.Group[] = [];
  private maos: THREE.Group[] = [];
  private dedos: THREE.Group[] = [];
  private saia?: THREE.Object3D;
  private rabo?: THREE.Group;
  private raboVel = new THREE.Vector2(); private raboAng = new THREE.Vector2(); private cabecaAnt = new THREE.Vector3();
  /** expressão atual (interpolada) e alvo */
  expr: Expressao = { ...EXPRESSOES.alegre };
  alvoExpr: Expressao = { ...EXPRESSOES.alegre };
  private piscar = 0; private proxPiscar = 2.5; private relogio = 0;
  /** piscadinha: fecha só um olho (−1 direito, +1 esquerdo) */
  piscadinha = 0;
  /** desligado nas fotos da folha de modelo */
  piscarAtivo = true;

  constructor(fig: Figurino) {
    this.fig = fig;
    const vis = VISUAL[fig];
    const pele = mat(PELE, { roughness: 0.6 });
    const perna = fig === 'contemporaneo' ? pele : mat(vis.cor.perna, { roughness: fig === 'jazz' ? 0.92 : 0.45 });
    this.criarTronco(mat(texturaTronco(fig === 'jazz' ? 'jazz' : 'collant', vis.cor.roupa), { roughness: fig === 'jazz' ? 0.8 : 0.5 }));

    const S = (n: string, rA: number, rB: number, m: THREE.Material) => { this.seg[n] = new Seg(rA, rB, m); this.grupo.add(this.seg[n].mesh); };
    const J = (n: string, r: number, m: THREE.Material) => { this.juntas[n] = bola(r, m); this.grupo.add(this.juntas[n]); };
    for (const l of ['L', 'R']) {
      S('coxa' + l, vis.coxa, vis.joelho, perna);
      S('canela' + l, vis.joelho * 0.97, vis.tornozelo, perna);
      J('joelho' + l, vis.joelho, perna);
      J('quadril' + l, vis.coxa, fig === 'jazz' ? perna : mat(vis.cor.roupa, { roughness: 0.5 }));
      J('tornozelo' + l, vis.tornozelo, perna);
      S('braco' + l, 0.034, 0.027, pele);
      S('antebraco' + l, 0.026, 0.02, pele);
      S('trapezio' + l, 0.03, 0.036, pele);
      J('ombro' + l, 0.038, pele);
      J('cotovelo' + l, 0.027, pele);
      J('punho' + l, 0.02, pele);
      this.maos.push(this.criarMao(pele));
      this.dedos.push(this.criarDedos(pele));
      this.pes.push(this.criarPe(fig, vis));
      if (fig === 'jazz') {
        // barra da calça jogger (punho elástico no tornozelo)
        const punho = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.016, 8, 20), mat('#26262c', { roughness: 0.9 }));
        punho.name = 'punho' + l; punho.castShadow = true; this.grupo.add(punho);
      }
    }
    S('pescoco', 0.03, 0.028, pele);
    if (fig === 'bale') this.saia = this.criarTutu(vis.cor.saia);
    if (fig === 'contemporaneo') this.saia = this.criarSaiaFluida(vis.cor.saia);
    if (this.saia) this.grupo.add(this.saia);
    this.criarCabeca(fig, vis, pele);
    this.grupo.add(this.cabeca);
  }

  /* ---------- corpo ---------- */
  private criarTronco(m: THREE.Material) {
    // perfil de criança: barriguinha, cintura pouco marcada, peito pequeno, ombros arredondados
    const perfil: [number, number][] = [
      [-0.1, 0.0], [-0.097, 0.04], [-0.082, 0.072], [-0.055, 0.092], [-0.02, 0.1], [0.02, 0.099], [0.06, 0.093], [0.1, 0.088],
      [0.14, 0.09], [0.18, 0.094], [0.215, 0.095], [0.245, 0.09], [0.27, 0.078], [0.286, 0.058], [0.296, 0.036], [0.305, 0.028], [0.33, 0.027]
    ];
    // perfil desenhado para pescoço a 0,295 m; ajusta à altura real do tronco do esqueleto
    const ky = (CRIANCA.LOMBAR + CRIANCA.TORAX) / 0.295, kr = 0.95;
    const Y0 = -0.1 * ky, Y1 = 0.33 * ky;
    const geo = new THREE.LatheGeometry(perfil.map(([y, r]) => new THREE.Vector2(r * kr, y * ky)), 40);
    const pos = geo.attributes.position, uv = geo.attributes.uv;
    this.repouso = new Float32Array(pos.count * 3);
    this.pesos = new Float32Array(pos.count);
    const L = CRIANCA.LOMBAR;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      const prof = y < L ? 0.8 + 0.08 * Math.max(0, Math.min(1, (0.06 - y) / 0.1)) : 0.72;
      this.repouso.set([pos.getX(i), y, pos.getZ(i) * prof], i * 3);
      const u = THREE.MathUtils.clamp((y - (L - 0.07)) / 0.13, 0, 1);
      this.pesos[i] = u * u * (3 - 2 * u);
      uv.setY(i, (y - Y0) / (Y1 - Y0));
    }
    this.tronco = new THREE.Mesh(geo, m);
    this.tronco.castShadow = true; this.tronco.frustumCulled = false;
    this.grupo.add(this.tronco);
  }

  private criarMao(pele: THREE.Material): THREE.Group {
    const g = new THREE.Group();
    const palma = bola(1, pele, ESFERA); palma.scale.set(0.021, 0.03, 0.011); palma.position.y = 0.018; g.add(palma);
    const ded = bola(1, pele, ESFERA); ded.scale.set(0.018, 0.022, 0.009); ded.position.y = 0.045; g.add(ded);
    const pol = new THREE.Mesh(new THREE.CapsuleGeometry(0.0065, 0.016, 3, 8), pele); pol.position.set(0.018, 0.02, 0.006); pol.rotation.z = -0.6; g.add(pol);
    g.traverse(o => { o.castShadow = true; });
    this.grupo.add(g);
    return g;
  }
  private criarDedos(pele: THREE.Material): THREE.Group {
    // jazz hands: dedos abertos em leque
    const g = new THREE.Group();
    for (let k = 0; k < 5; k++) {
      const d = new THREE.Mesh(new THREE.CapsuleGeometry(0.0055, 0.03, 3, 6), pele);
      const a = (k - 2) * 0.36;
      d.position.set(Math.sin(a) * 0.026, 0.03 + Math.cos(a) * 0.02, 0); d.rotation.z = -a;
      g.add(d);
    }
    g.visible = false; this.grupo.add(g);
    return g;
  }

  private criarPe(fig: Figurino, vis: Visual): THREE.Group {
    const g = new THREE.Group();
    if (fig === 'jazz') {
      _tenis ??= texturaTenis();
      const cab = bola(1, mat(_tenis, { roughness: 0.55 }), ESFERA); cab.scale.set(0.042, 0.036, 0.1); cab.position.set(0, 0.006, 0.028); g.add(cab);
      const sola = bola(1, mat('#f0f0f2', { roughness: 0.8 }), ESFERA); sola.scale.set(0.045, 0.014, 0.106); sola.position.set(0, -0.024, 0.028); g.add(sola);
      const lingua = bola(1, mat('#202026'), ESFERA); lingua.scale.set(0.024, 0.02, 0.02); lingua.position.set(0, 0.035, -0.01); g.add(lingua);
    } else {
      const m = fig === 'bale' ? mat(vis.cor.pe, { roughness: 0.28, metalness: 0.05 }) : mat(PELE, { roughness: 0.6 });
      const p = bola(1, m, ESFERA); p.scale.set(0.031, 0.027, 0.088); p.position.set(0, 0, 0.032); g.add(p);
      if (fig === 'bale') {
        // elástico e fitas cruzadas no tornozelo, sola de couro
        const fitaM = mat('#f7c4d1', { roughness: 0.25 });
        const el = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.0035, 6, 24), fitaM); el.rotation.x = Math.PI / 2 + 0.3; el.position.set(0, 0.012, -0.002); g.add(el);
        for (const s of [-1, 1]) { const f = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.003, 6, 24), fitaM); f.rotation.set(Math.PI / 2, s * 0.35, 0); f.position.set(0, 0.05 + (s + 1) * 0.012, -0.03); g.add(f); }
        const sola = bola(1, mat('#d58aa0', { roughness: 0.8 }), ESFERA); sola.scale.set(0.024, 0.006, 0.06); sola.position.set(0, -0.024, 0.04); g.add(sola);
      }
    }
    g.traverse(o => { o.castShadow = true; });
    this.grupo.add(g);
    return g;
  }

  private criarTutu(cor: string): THREE.Group {
    // tutu de tule em 4 camadas, macio, até o meio da coxa, com barra ondulada (como na ilustração)
    const g = new THREE.Group();
    const tule = texturaTule(cor);
    const camadas = [
      { pts: [[0.092, 0.04], [0.14, 0.03], [0.2, -0.005], [0.245, -0.05], [0.262, -0.08]], op: 0.95, rot: 0 },
      { pts: [[0.094, 0.028], [0.15, 0.015], [0.21, -0.02], [0.255, -0.065], [0.272, -0.1]], op: 0.72, rot: 0.17 },
      { pts: [[0.096, 0.014], [0.155, 0.0], [0.215, -0.035], [0.26, -0.085], [0.278, -0.12]], op: 0.58, rot: 0.33 },
      { pts: [[0.098, 0.0], [0.16, -0.015], [0.22, -0.05], [0.262, -0.1], [0.28, -0.14]], op: 0.45, rot: 0.5 }
    ];
    for (const c of camadas) {
      const geo = new THREE.LatheGeometry(c.pts.map(([x, y]) => new THREE.Vector2(x, y)), 72);
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i), z = pos.getZ(i), r = Math.hypot(x, z);
        if (r > 0.15) { const a = Math.atan2(z, x); const k = (r - 0.15) / 0.13; pos.setY(i, pos.getY(i) + 0.014 * k * Math.sin(a * 13 + c.rot * 9)); const f = 1 + 0.03 * k * Math.sin(a * 7 + c.rot * 3); pos.setX(i, x * f); pos.setZ(i, z * f); }
      }
      geo.computeVertexNormals();
      const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tule, color: '#ffffff', transparent: true, opacity: c.op, side: THREE.DoubleSide, roughness: 0.95, depthWrite: c.op > 0.9 }));
      m.rotation.y = c.rot; m.castShadow = true;
      g.add(m);
    }
    // cós do tutu
    const cos = new THREE.Mesh(new THREE.TorusGeometry(0.094, 0.008, 8, 40), mat(cor, { roughness: 0.6 })); cos.rotation.x = Math.PI / 2; cos.position.y = 0.04; g.add(cos);
    return g;
  }

  private criarSaiaFluida(cor: string): THREE.Group {
    const g = new THREE.Group();
    const geo = new THREE.CylinderGeometry(0.095, 0.2, 0.25, 48, 8, true);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i), y = pos.getY(i), a = Math.atan2(z, x);
      const k = (0.125 - y) / 0.25;
      const ond = 1 + 0.09 * k * Math.sin(a * 9);
      pos.setX(i, x * ond); pos.setZ(i, z * ond);
    }
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: cor, transparent: true, opacity: 0.8, side: THREE.DoubleSide, roughness: 0.8 }));
    m.position.y = -0.09; m.castShadow = true;
    g.add(m);
    return g;
  }

  /* ---------- cabeça e rosto ---------- */
  private criarCabeca(fig: Figurino, vis: Visual, pele: THREE.Material) {
    const R = Needinha.RAIO;
    const estilo = fig === 'bale' ? 'coque' : fig === 'jazz' ? 'rabo' : 'baixo';
    _rosto ??= texturaRosto(); _iris ??= texturaIris(); _fios ??= texturaFios();
    _cabelo[estilo] ??= texturaCabelo(estilo);
    this.rosto.scale.setScalar(R);
    this.cabeca.add(this.rosto);
    // cabeça no formato do rosto da ilustração
    const geo = new THREE.SphereGeometry(1, 72, 48);
    deformar(geo);
    const cranio = new THREE.Mesh(geo, mat(_rosto, { roughness: 0.55 }));
    this.rosto.add(cranio);
    const cab = new THREE.Mesh(ESFERA, new THREE.MeshStandardMaterial({ map: _cabelo[estilo]!, alphaTest: 0.5, roughness: 0.42 }));
    cab.scale.set(1.045, 1.0, 1.02); this.rosto.add(cab);
    // volume do cabelo nas laterais (puxado para trás)

    // olhos 3D: globo com íris, pálpebra que fecha, linha de cílios grossa e cílios na ponta
    const peleClara = mat(PELE, { roughness: 0.55 });
    const cilio = mat('#1b0f0a', { roughness: 0.5 });
    for (const s of [-1, 1]) {
      const g = new THREE.Group();
      // proporções medidas na ilustração: olhos na altura do meio do rosto, afastados e virados para a frente
      naSuperficie(g, naFace(s * 0.43, 0.03, 0.86));
      g.rotateY(-s * 0.22);
      const globo = new THREE.Mesh(ESFERA, mat(_iris, { roughness: 0.12 }));
      globo.scale.set(0.255, 0.29, 0.19); // a frente (+z) da esfera é u = 0,25 da textura: centro da íris
      g.add(globo);
      const palp = new THREE.Group();
      const casca = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), peleClara);
      casca.scale.set(0.268, 0.302, 0.2); palp.add(casca);
      const linha = new THREE.Mesh(new THREE.TorusGeometry(1, 0.17, 8, 32, Math.PI), cilio);
      linha.scale.set(0.272, 0.205, 0.26); linha.rotation.x = Math.PI / 2; palp.add(linha);
      // "asinha" dos cílios no canto de fora
      for (const k of [0, 1, 2]) {
        const c = new THREE.Mesh(new THREE.ConeGeometry(0.03 - k * 0.006, 0.16 - k * 0.025, 6), cilio);
        c.position.set(s * (0.26 + k * 0.012), 0.05 + k * 0.045, 0.03 - k * 0.02); c.rotation.z = -s * (1.0 + k * 0.35);
        palp.add(c);
      }
      g.add(palp);
      // cílios inferiores, finos e castanhos
      const inf = new THREE.Mesh(new THREE.TorusGeometry(1, 0.05, 6, 24, Math.PI * 0.8), mat('#6b3a26', { roughness: 0.6 }));
      inf.scale.set(0.245, 0.28, 0.2); inf.rotation.z = Math.PI * 1.1; inf.position.z = 0.06; g.add(inf);
      this.rosto.add(g);
      this.olhos.push({ grupo: g, palpebra: palp, lado: s });
      // sobrancelha: tubo fino arqueado
      const curva = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.17, -0.02, 0), new THREE.Vector3(0, 0.035, 0.01), new THREE.Vector3(0.18, -0.025, 0)]);
      const sob = new THREE.Group();
      const incl = new THREE.Group(); incl.name = 'incl'; sob.add(incl);
      const tubo = new THREE.Mesh(new THREE.TubeGeometry(curva, 14, 0.022, 6), mat('#6a3a22', { roughness: 0.7 }));
      tubo.scale.x = s; incl.add(tubo);
      naSuperficie(sob, naFace(s * 0.42, -0.42, 1.005));
      sob.userData.base = sob.position.clone();
      this.rosto.add(sob);
      this.sobrancelhas.push(sob);
    }
    // narizinho
    // narizinho arredondado com a ponta rosada (como na ilustração)
    const nariz = bola(1, mat('#f7c3ae', { roughness: 0.45 }), ESFERA); nariz.scale.set(0.07, 0.05, 0.045);
    nariz.position.copy(naFace(0, 0.3, 0.99)); this.rosto.add(nariz);
    // boca: retalho da superfície com textura redesenhada quando a expressão muda
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128;
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    const bocaGeo = new THREE.SphereGeometry(1.005, 32, 16, Math.PI / 2 - 0.5, 1.0, Math.PI / 2 + 0.46, 0.44);
    deformar(bocaGeo, 1.005); // segue o formato do rosto
    const boca = new THREE.Mesh(bocaGeo, new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -2 }));
    this.rosto.add(boca);
    this.boca = { g: cv.getContext('2d')!, tex, chave: '' };
    // orelhas
    for (const s of [-1, 1]) { const o = bola(1, pele); o.scale.set(0.1, 0.22, 0.16); o.position.set(s * 0.99, -0.06, -0.04); this.rosto.add(o); }

    const fios = mat(_fios, { roughness: 0.42 });
    if (estilo === 'coque') {
      const coque = bola(1, fios, ESFERA); coque.scale.set(0.5, 0.42, 0.5); coque.position.set(0, 1.0, -0.3); this.rosto.add(coque);
      // laço rosa grande na base do coque
      const laco = new THREE.Group(); const ml = mat(vis.cor.laco, { roughness: 0.35 });
      for (const s of [-1, 1]) {
        const alca = bola(1, ml, ESFERA); alca.scale.set(0.2, 0.13, 0.07); alca.position.set(s * 0.17, 0.01, 0); alca.rotation.z = s * 0.28; laco.add(alca);
        const dobra = bola(1, mat('#e57da0', { roughness: 0.4 }), ESFERA); dobra.scale.set(0.07, 0.06, 0.075); dobra.position.set(s * 0.08, 0, 0.01); laco.add(dobra);
        const ponta = bola(1, ml, ESFERA); ponta.scale.set(0.06, 0.2, 0.03); ponta.position.set(s * 0.1, -0.2, 0.02); ponta.rotation.z = s * 0.4; laco.add(ponta);
      }
      laco.add(bola(0.09, ml));
      laco.scale.setScalar(1.25); laco.position.set(0, 0.97, 0.08); laco.rotation.x = -0.45; this.rosto.add(laco);
    } else if (estilo === 'rabo') {
      this.rabo = new THREE.Group(); this.rabo.position.set(0, 0.8, -0.62);
      const n = 20;
      for (let i = 0; i < n; i++) {
        const u = i / (n - 1);
        const b = bola(1, fios, ESFERA); const r = 0.34 * (1 - u * 0.6);
        b.scale.set(r * 1.1, r * 1.3, r);
        b.position.set(Math.sin(u * 7) * 0.15 * u, -u * 2.1 + 0.1, -0.2 - u * 0.35 + Math.sin(u * 3.5) * 0.12);
        this.rabo.add(b);
      }
      const el = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.09, 8, 20), mat(vis.cor.laco, { roughness: 0.5 })); el.rotation.x = Math.PI / 2 - 0.6; el.position.set(0, 0.05, -0.03);
      this.rabo.add(el); this.rosto.add(this.rabo);
    } else {
      const coque = bola(1, fios, ESFERA); coque.scale.set(0.45, 0.4, 0.36); coque.position.set(0, -0.4, -0.98); this.rosto.add(coque);
      const el = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.06, 8, 20), mat(vis.cor.laco)); el.position.set(0, -0.36, -0.93); el.rotation.x = 0.4; this.rosto.add(el);
    }
    this.cabeca.traverse(o => { o.castShadow = true; });
    this.aplicarExpressao(0);
  }

  /** define a expressão a seguir (interpola suavemente) */
  expressar(nome: keyof typeof EXPRESSOES | Expressao) {
    this.alvoExpr = typeof nome === 'string' ? { ...EXPRESSOES[nome] } : nome;
  }

  private aplicarExpressao(dt: number) {
    const k = dt > 0 ? 1 - Math.exp(-dt * 7) : 1;
    for (const c of Object.keys(this.expr) as (keyof Expressao)[]) this.expr[c] += (this.alvoExpr[c] - this.expr[c]) * k;
    // piscar natural a cada 2–5 s
    this.relogio += dt;
    if (!this.piscarAtivo) this.relogio = 0;
    if (this.relogio > this.proxPiscar) { this.piscar = 1; this.relogio = 0; this.proxPiscar = 2 + Math.random() * 3; }
    this.piscar = Math.max(0, this.piscar - dt * 7);
    const pisc = Math.sin(Math.min(1, this.piscar) * Math.PI);
    const e = this.expr;
    for (const o of this.olhos) {
      const pis = this.piscadinha && Math.sign(this.piscadinha) === o.lado ? 1 : 0;
      const fecha = Math.min(1, Math.max(e.olho, pisc, pis));
      // pálpebra: aberta fica recolhida para cima; fechada cobre o globo
      o.palpebra.rotation.x = THREE.MathUtils.lerp(-1.12, 0.42, fecha);
    }
    for (let i = 0; i < 2; i++) {
      const s = this.sobrancelhas[i], lado = this.olhos[i].lado;
      s.position.copy(s.userData.base as THREE.Vector3).addScaledVector(UP, e.ergue * 0.07 - Math.max(0, e.sobr) * 0.03);
      // bravas/sérias: ponta de dentro desce; tristes: ponta de dentro sobe
      s.getObjectByName('incl')!.rotation.z = -lado * e.sobr * 0.35;
    }
    const chave = `${e.sorriso.toFixed(2)}|${e.abre.toFixed(2)}`;
    if (chave !== this.boca.chave) { desenharBoca(this.boca.g, e.sorriso, e.abre); this.boca.tex.needsUpdate = true; this.boca.chave = chave; }
  }

  /** encaixa o corpo no esqueleto do quadro atual */
  pose(e: Esqueleto, dt = 1 / 60) {
    const q = (a: V) => v3(a);
    const raiz = q(e.raiz), cin = q(e.cintura), pes = q(e.pescoco);
    const xC = q(e.eixoCintura), xO = q(e.eixoOmbro);
    const bP = base(xC, cin.clone().sub(raiz), this.qP);
    const bT = base(xO, pes.clone().sub(cin), this.qT);
    const pos = this.tronco.geometry.attributes.position as THREE.BufferAttribute;
    const a = new THREE.Vector3(), b = new THREE.Vector3();
    const L = CRIANCA.LOMBAR;
    for (let i = 0; i < pos.count; i++) {
      const x = this.repouso[i * 3], y = this.repouso[i * 3 + 1], z = this.repouso[i * 3 + 2], w = this.pesos[i];
      a.set(x, y, z).applyQuaternion(this.qP).add(raiz);
      b.set(x, y - L, z).applyQuaternion(this.qT).add(cin);
      pos.setXYZ(i, a.x + (b.x - a.x) * w, a.y + (b.y - a.y) * w, a.z + (b.z - a.z) * w);
    }
    pos.needsUpdate = true;
    this.tronco.geometry.computeVertexNormals();
    if (this.saia) {
      this.saia.position.copy(raiz).addScaledVector(bP.Y, 0.035);
      if (this.fig === 'contemporaneo') {
        // saia de tecido leve: cai com a gravidade (de cabeça para baixo ela tomba para o tronco)
        const solta = THREE.MathUtils.clamp((0.55 - bP.Y.y) / 1.1, 0, 1);
        const qG = new THREE.Quaternion();
        base(bP.X, new THREE.Vector3(0, 1, 0).lerp(bP.Y, 0.15).normalize(), qG);
        this.saia.quaternion.copy(this.qP).slerp(qG, solta);
      } else this.saia.quaternion.copy(this.qP); // tutu armado acompanha o quadril
    }

    // pernas: nas posições cruzadas (5ª, sous-sus, détourné…) os eixos do protótipo se encostam;
    // com volume 3D isso viraria uma perna atravessando a outra. Afasta só o necessário (na horizontal).
    const P = [0, 1].map(i => ({ quad: q(e.quadril[i]), jo: q(e.joelho[i]), to: q(e.tornozelo[i]), calc: q(e.calcanhar[i]), meia: q(e.meia[i]), ponta: q(e.ponta[i]) }));
    this.correcaoPernas = separarPernas(P, VISUAL[this.fig]);
    this.pernasRender = P;
    for (let i = 0; i < 2; i++) {
      const l = i ? 'R' : 'L';
      const { quad, jo, to } = P[i];
      this.seg['coxa' + l].set(quad, jo); this.seg['canela' + l].set(jo, to);
      this.juntas['quadril' + l].position.copy(quad); this.juntas['joelho' + l].position.copy(jo); this.juntas['tornozelo' + l].position.copy(to);
      const { calc, meia, ponta } = P[i];
      const Z = ponta.clone().sub(calc).normalize();
      const Yp = to.clone().sub(meia);
      const Y = Yp.addScaledVector(Z, -Yp.dot(Z)).normalize();
      const X = new THREE.Vector3().crossVectors(Y, Z);
      _m4.makeBasis(X, Y, Z);
      const pe = this.pes[i];
      pe.quaternion.setFromRotationMatrix(_m4);
      pe.position.copy(calc).lerp(meia, 0.45).addScaledVector(Y, 0.014);
      const punho = this.grupo.getObjectByName('punho' + l);
      if (punho) { punho.position.copy(to).lerp(jo, 0.12); punho.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), jo.clone().sub(to).normalize()); }
      // braço
      const om = q(e.ombro[i]), co = q(e.cotovelo[i]), pu = q(e.punho[i]), ma = q(e.mao[i]);
      // mãos na cintura/quadril: no protótipo a mão fica dentro do volume do tronco; encosta na superfície
      const eixo = maisProximos(ma, ma, raiz, pes);
      const minT = 0.098;
      if (eixo.d < minT) {
        const n = ma.clone().sub(eixo.q); if (n.lengthSq() < 1e-8) n.copy(bT.X).multiplyScalar(i ? -1 : 1); n.normalize();
        const falta = minT - eixo.d;
        ma.addScaledVector(n, falta); pu.addScaledVector(n, falta); co.addScaledVector(n, falta * 0.4);
      }
      this.maosRender[i] = ma.clone();
      this.seg['braco' + l].set(om, co); this.seg['antebraco' + l].set(co, pu);
      this.seg['trapezio' + l].set(pes.clone().addScaledVector(bT.X, (i ? -1 : 1) * 0.04).addScaledVector(bT.Y, -0.015), om);
      this.juntas['ombro' + l].position.copy(om); this.juntas['cotovelo' + l].position.copy(co); this.juntas['punho' + l].position.copy(pu);
      const mao = this.maos[i];
      // palma voltada para dentro (polegar para a frente), seguindo o antebraço
      const Ym = ma.clone().sub(pu).normalize();
      const fora = bT.X.clone().multiplyScalar(i ? -1 : 1);
      base(fora, Ym, mao.quaternion);
      if (i) mao.scale.set(-1, 1, 1); else mao.scale.set(1, 1, 1);
      mao.position.copy(pu);
      const abre = e.jh;
      const dg = this.dedos[i];
      dg.visible = abre > 0.25;
      mao.visible = !dg.visible;
      if (dg.visible) { const q2 = new THREE.Quaternion(); base(bT.Z.clone().negate(), Ym, q2); dg.quaternion.copy(q2); dg.position.copy(pu); dg.scale.setScalar(0.7 + abre * 0.4); }
    }

    // cabeça (centro do esqueleto = centro da cabeça)
    const cima = q(e.cimaCabeca), frente = q(e.frenteCabeca);
    const centro = q(e.cabeca);
    _m4.makeBasis(new THREE.Vector3().crossVectors(cima, frente).normalize(), cima, frente);
    this.cabeca.quaternion.setFromRotationMatrix(_m4);
    this.cabeca.position.copy(centro);
    this.seg['pescoco'].set(pes.clone().addScaledVector(bT.Y, -0.015), centro.clone().addScaledVector(cima, -Needinha.RAIO * 0.75));

    if (this.rabo) {
      // mola estável: velocidade limitada (saltos de tempo/seek não "jogam" o cabelo para cima)
      const h = Math.min(Math.max(dt, 1 / 120), 1 / 30);
      const vel = centro.clone().sub(this.cabecaAnt).divideScalar(h);
      this.cabecaAnt.copy(centro);
      if (vel.length() > 4) vel.setLength(0);
      vel.applyQuaternion(this.cabeca.quaternion.clone().invert());
      const alvo = new THREE.Vector2(THREE.MathUtils.clamp(-vel.z * 0.18, -0.35, 0.35), THREE.MathUtils.clamp(vel.x * 0.18, -0.35, 0.35));
      // amortecimento crítico
      const w = 9;
      const acc = alvo.clone().sub(this.raboAng).multiplyScalar(w * w).addScaledVector(this.raboVel, -2 * w);
      this.raboVel.addScaledVector(acc, h);
      this.raboAng.addScaledVector(this.raboVel, h);
      this.raboAng.clampScalar(-0.4, 0.4);
      this.rabo.rotation.set(this.raboAng.x, 0, this.raboAng.y);
    }
    this.aplicarExpressao(dt);
  }

  /** auditoria: pernas como foram desenhadas e o maior afastamento aplicado (m) */
  pernasRender: Perna[] = [];
  maosRender: THREE.Vector3[] = [new THREE.Vector3(), new THREE.Vector3()];
  correcaoPernas = 0;
  /** auditoria: barra da saia fluida em relação ao chão (1 = caindo para baixo, −1 = apontando para cima) */
  get saiaGravidade() { return this.saia && this.fig === 'contemporaneo' ? new THREE.Vector3(0, 1, 0).applyQuaternion(this.saia.quaternion).y : 1; }
  /** auditoria: inclinação atual do rabo de cavalo (rad) */
  get raboInclinacao() { return this.rabo ? Math.max(Math.abs(this.rabo.rotation.x), Math.abs(this.rabo.rotation.z)) : 0; }

  /** caixas para a auditoria 3D: centro e raio de cada parte, no mundo */
  partes(): { nome: string; c: THREE.Vector3; r: number }[] {
    const out: { nome: string; c: THREE.Vector3; r: number }[] = [];
    for (const [n, j] of Object.entries(this.juntas)) out.push({ nome: n, c: j.position.clone(), r: j.scale.x });
    out.push({ nome: 'cabeca', c: this.cabeca.position.clone(), r: Needinha.RAIO });
    this.maos.forEach((m, i) => out.push({ nome: 'mao' + (i ? 'R' : 'L'), c: m.position.clone().add(new THREE.Vector3(0, 0, 0)), r: 0.03 }));
    this.pes.forEach((p, i) => out.push({ nome: 'pe' + (i ? 'R' : 'L'), c: p.position.clone(), r: 0.028 }));
    return out;
  }
}
