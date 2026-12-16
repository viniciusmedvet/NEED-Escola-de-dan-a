/* Needinha, a mascote da NEED, modelada em 3D a partir das ilustrações da escola.
   Monta sobre o MESMO esqueleto auditado dos passos (src/boneco.ts): cada quadro
   recebe as posições das articulações e cada parte do corpo é encaixada nelas.
   Figurinos: balé (coque com laço, collant rosa, tutu, meia e sapatilha),
   jazz (rabo de cavalo, top preto, calça jogger, tênis) e contemporâneo (coque baixo, collant verde-água, saia fluida, pés descalços). */
import * as THREE from 'three';
import type { Esqueleto, Figurino } from '../boneco';
import { PELE, CABELO, texturaRosto, texturaCabelo, texturaFios, texturaTronco, texturaTule, TRONCO_Y0, TRONCO_Y1 } from './texturas';

type V = [number, number, number];
const UP = new THREE.Vector3(0, 1, 0);
const v3 = (a: V) => new THREE.Vector3(a[0], a[1], a[2]);

interface Visual { pernaC: number; pernaJ: number; pernaT: number; cor: Record<string, string> }
const VISUAL: Record<Figurino, Visual> = {
  bale: { pernaC: 0.072, pernaJ: 0.05, pernaT: 0.036, cor: { roupa: '#f29fb8', perna: '#fbe3e7', pe: '#f3aec0', saia: '#f9c6d5', laco: '#f08fae' } },
  jazz: { pernaC: 0.085, pernaJ: 0.07, pernaT: 0.058, cor: { roupa: '#1d1d22', perna: '#1e1e23', pe: '#141418', saia: '', laco: '#8b5cc9' } },
  contemporaneo: { pernaC: 0.07, pernaJ: 0.048, pernaT: 0.034, cor: { roupa: '#3fb2a2', perna: PELE, pe: PELE, saia: '#8fd8cc', laco: '#2f9e8f' } }
};

function mat(cor: string | THREE.Texture, o: THREE.MeshStandardMaterialParameters = {}) {
  return new THREE.MeshStandardMaterial(typeof cor === 'string' ? { color: cor, roughness: 0.72, metalness: 0, ...o } : { map: cor, roughness: 0.72, metalness: 0, ...o });
}

const ESFERA = new THREE.SphereGeometry(1, 40, 24);
const ESFERA_B = new THREE.SphereGeometry(1, 20, 14);

/** membro cônico entre duas articulações */
class Seg {
  mesh: THREE.Mesh;
  constructor(rA: number, rB: number, m: THREE.Material) {
    this.mesh = new THREE.Mesh(new THREE.CylinderGeometry(rB, rA, 1, 20, 1, true), m);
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
  const b = new THREE.Mesh(geo, m);
  b.scale.setScalar(r);
  b.castShadow = true;
  return b;
}

/** base ortonormal a partir de um eixo lateral (x) e um eixo "para cima" (y) */
const _m4 = new THREE.Matrix4();
function base(xAprox: THREE.Vector3, y: THREE.Vector3, alvo: THREE.Quaternion) {
  const Y = y.clone().normalize();
  const X = xAprox.clone().addScaledVector(Y, -xAprox.dot(Y)).normalize();
  const Z = new THREE.Vector3().crossVectors(X, Y);
  _m4.makeBasis(X, Y, Z);
  alvo.setFromRotationMatrix(_m4);
  return { X, Y, Z };
}

// texturas compartilhadas (a mesma menina nos três figurinos)
let _rosto: THREE.Texture | null = null;
const _cabelo: Partial<Record<string, THREE.Texture>> = {};
let _fios: THREE.Texture | null = null;

export class Needinha {
  grupo = new THREE.Group();
  readonly fig: Figurino;
  private seg: Record<string, Seg> = {};
  private juntas: Record<string, THREE.Mesh> = {};
  private tronco: THREE.Mesh;
  private repouso!: Float32Array;   // vértices do tronco em pé (relativos à pelve)
  private pesos!: Float32Array;     // 0 = segue a pelve, 1 = segue o peito
  private qP = new THREE.Quaternion(); private qT = new THREE.Quaternion();
  private cabeca = new THREE.Group();
  private pes: THREE.Group[] = [];
  private maos: THREE.Mesh[] = [];
  private dedos: THREE.Group[] = [];
  private saia?: THREE.Object3D;
  private rabo?: THREE.Group;
  private raboVel = new THREE.Vector2();
  private raboAng = new THREE.Vector2();
  private cabecaAnt = new THREE.Vector3();
  static readonly RAIO = 0.172;

  constructor(fig: Figurino) {
    this.fig = fig;
    const vis = VISUAL[fig];
    const pele = mat(PELE, { roughness: 0.6 });
    const roupa = mat(vis.cor.roupa, { roughness: fig === 'jazz' ? 0.85 : 0.55 });
    const perna = fig === 'contemporaneo' ? pele : mat(vis.cor.perna, { roughness: fig === 'jazz' ? 0.9 : 0.5 });

    // tronco contínuo (quadril → cintura → peito → base do pescoço), deformado entre a pelve e o peito
    this.tronco = this.criarTronco(mat(texturaTronco(fig === 'jazz' ? 'jazz' : 'collant', vis.cor.roupa), { roughness: fig === 'jazz' ? 0.8 : 0.55 }));
    this.grupo.add(this.tronco);

    // membros (pernas, braços, pescoço, trapézio)
    const S = (nome: string, rA: number, rB: number, m: THREE.Material) => { this.seg[nome] = new Seg(rA, rB, m); this.grupo.add(this.seg[nome].mesh); };
    const J = (nome: string, r: number, m: THREE.Material) => { this.juntas[nome] = bola(r, m); this.grupo.add(this.juntas[nome]); };
    for (const l of ['L', 'R']) {
      S('coxa' + l, vis.pernaC, vis.pernaJ, perna);
      S('canela' + l, vis.pernaJ * 0.98, vis.pernaT, perna);
      J('joelho' + l, vis.pernaJ, perna);
      J('quadril' + l, vis.pernaC, fig === 'jazz' ? perna : roupa);
      J('tornozelo' + l, vis.pernaT * 1.02, perna);
      S('braco' + l, 0.046, 0.036, pele);
      S('antebraco' + l, 0.034, 0.027, pele);
      S('trapezio' + l, 0.04, 0.047, pele);
      J('ombro' + l, 0.05, pele);
      J('cotovelo' + l, 0.035, pele);
      J('punho' + l, 0.027, pele);
      const mao = bola(1, pele, ESFERA_B);
      this.maos.push(mao); this.grupo.add(mao);
      // dedos para as jazz hands
      const dg = new THREE.Group();
      for (let k = 0; k < 5; k++) {
        const d = new THREE.Mesh(new THREE.CapsuleGeometry(0.008, 0.045, 3, 6), pele);
        const a = (k - 2) * 0.33;
        d.position.set(Math.sin(a) * 0.03, 0.03 + Math.cos(a) * 0.02, 0);
        d.rotation.z = -a;
        dg.add(d);
      }
      dg.visible = false;
      this.dedos.push(dg); this.grupo.add(dg);
      this.pes.push(this.criarPe(fig, vis));
    }
    S('pescoco', 0.036, 0.034, pele);

    if (fig === 'bale') this.saia = this.criarTutu(vis.cor.saia);
    if (fig === 'contemporaneo') this.saia = this.criarSaiaFluida(vis.cor.saia);
    if (this.saia) this.grupo.add(this.saia);

    this.criarCabeca(fig, vis, pele);
    this.grupo.add(this.cabeca);
  }

  /** perfil de criança: quadril arredondado, cintura marcada, peito e ombros; seção elíptica */
  private criarTronco(m: THREE.Material): THREE.Mesh {
    const perfil: [number, number][] = [
      [-0.135, 0.0], [-0.13, 0.05], [-0.11, 0.095], [-0.07, 0.122], [-0.02, 0.132], [0.03, 0.13], [0.08, 0.118], [0.13, 0.102],
      [0.18, 0.098], [0.23, 0.106], [0.28, 0.118], [0.33, 0.124], [0.375, 0.122], [0.41, 0.108], [0.435, 0.078], [0.452, 0.045], [0.46, 0.036], [0.48, 0.034]
    ];
    const geo = new THREE.LatheGeometry(perfil.map(([y, r]) => new THREE.Vector2(r, y)), 40);
    const pos = geo.attributes.position, uv = geo.attributes.uv;
    this.repouso = new Float32Array(pos.count * 3);
    this.pesos = new Float32Array(pos.count);
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      const prof = y < 0.2 ? 0.78 : 0.7; // mais achatado na frente/costas
      const x = pos.getX(i), z = pos.getZ(i) * prof;
      this.repouso.set([x, y, z], i * 3);
      const u = THREE.MathUtils.clamp((y - 0.1) / 0.18, 0, 1);
      this.pesos[i] = u * u * (3 - 2 * u);
      uv.setY(i, (y - TRONCO_Y0) / (TRONCO_Y1 - TRONCO_Y0));
    }
    const mesh = new THREE.Mesh(geo, m);
    mesh.castShadow = true;
    mesh.frustumCulled = false;
    return mesh;
  }

  private criarPe(fig: Figurino, vis: Visual): THREE.Group {
    const g = new THREE.Group();
    if (fig === 'jazz') {
      // tênis: cabedal preto + solado branco
      const cab = bola(1, mat('#16161a', { roughness: 0.6 }), ESFERA); cab.scale.set(0.05, 0.045, 0.13); cab.position.set(0, 0.0, 0.035); g.add(cab);
      const sola = bola(1, mat('#ececee', { roughness: 0.8 }), ESFERA); sola.scale.set(0.054, 0.018, 0.14); sola.position.set(0, -0.032, 0.035); g.add(sola);
    } else {
      const m = fig === 'bale' ? mat(vis.cor.pe, { roughness: 0.35 }) : mat(PELE, { roughness: 0.6 });
      const p = bola(1, m, ESFERA); p.scale.set(0.04, 0.036, 0.12); p.position.set(0, 0, 0.04); g.add(p);
      if (fig === 'bale') {
        // fitas cruzadas da sapatilha no tornozelo
        const fita = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.005, 6, 24), mat('#f6c0ce', { roughness: 0.3 }));
        fita.rotation.x = Math.PI / 2; fita.position.set(0, 0.07, -0.03); g.add(fita);
        const f2 = fita.clone(); f2.position.y = 0.1; f2.rotation.x = Math.PI / 2 + 0.25; g.add(f2);
      }
    }
    g.traverse(o => { o.castShadow = true; });
    this.grupo.add(g);
    return g;
  }

  private criarTutu(cor: string): THREE.Group {
    const g = new THREE.Group();
    const camadas = [
      { pts: [[0.125, 0.055], [0.19, 0.035], [0.27, -0.02], [0.33, -0.07]], op: 0.92, rot: 0 },
      { pts: [[0.13, 0.04], [0.2, 0.02], [0.29, -0.035], [0.355, -0.085]], op: 0.7, rot: 0.2 },
      { pts: [[0.135, 0.02], [0.21, 0.0], [0.3, -0.055], [0.37, -0.105]], op: 0.55, rot: 0.4 }
    ];
    const tule = texturaTule(cor);
    for (const c of camadas) {
      const geo = new THREE.LatheGeometry(c.pts.map(([x, y]) => new THREE.Vector2(x, y)), 64);
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i), z = pos.getZ(i), r = Math.hypot(x, z);
        if (r > 0.22) { const a = Math.atan2(z, x); pos.setY(i, pos.getY(i) + 0.012 * Math.sin(a * 11 + c.rot * 7) * (r - 0.22) / 0.12); }
      }
      geo.computeVertexNormals();
      const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tule, color: '#ffffff', transparent: true, opacity: c.op, side: THREE.DoubleSide, roughness: 0.95, depthWrite: c.op > 0.9 }));
      m.rotation.y = c.rot; m.castShadow = true;
      g.add(m);
    }
    return g;
  }

  private criarSaiaFluida(cor: string): THREE.Group {
    const g = new THREE.Group();
    const geo = new THREE.CylinderGeometry(0.125, 0.27, 0.34, 40, 6, true);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i), y = pos.getY(i), a = Math.atan2(z, x);
      const k = (0.17 - y) / 0.34; // 0 em cima, 1 na barra
      const ond = 1 + 0.07 * k * Math.sin(a * 9);
      pos.setX(i, x * ond); pos.setZ(i, z * ond);
    }
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: cor, transparent: true, opacity: 0.82, side: THREE.DoubleSide, roughness: 0.8 }));
    m.position.y = -0.13; m.castShadow = true;
    g.add(m);
    return g;
  }

  private criarCabeca(fig: Figurino, vis: Visual, pele: THREE.Material) {
    const R = Needinha.RAIO;
    const estilo = fig === 'bale' ? 'coque' : fig === 'jazz' ? 'rabo' : 'baixo';
    _rosto ??= texturaRosto();
    _cabelo[estilo] ??= texturaCabelo(estilo);
    _fios ??= texturaFios();
    const rosto = new THREE.Mesh(ESFERA, mat(_rosto, { roughness: 0.55 }));
    rosto.scale.set(R, R * 0.95, R * 0.97);
    const cab = new THREE.Mesh(ESFERA, new THREE.MeshStandardMaterial({ map: _cabelo[estilo]!, alphaTest: 0.5, roughness: 0.45, side: THREE.FrontSide }));
    cab.scale.set(R * 1.045, R * 1.0, R * 1.02);
    const fios = mat(_fios, { roughness: 0.45 });
    this.cabeca.add(rosto, cab);
    // orelhas
    for (const s of [-1, 1]) { const o = bola(1, pele); o.scale.set(0.016, 0.034, 0.026); o.position.set(s * R * 0.99, -0.012, -0.006); this.cabeca.add(o); }
    if (estilo === 'coque') {
      const coque = bola(1, fios, ESFERA); coque.scale.set(0.088, 0.075, 0.088);
      coque.position.set(0, R * 0.98, -R * 0.32); this.cabeca.add(coque);
      // laço rosa na base do coque
      const laco = new THREE.Group();
      const ml = mat(vis.cor.laco, { roughness: 0.4 });
      for (const s of [-1, 1]) {
        const alca = bola(1, ml, ESFERA); alca.scale.set(0.055, 0.034, 0.02); alca.position.set(s * 0.05, 0, 0); alca.rotation.z = s * 0.25; laco.add(alca);
        const ponta = bola(1, ml, ESFERA); ponta.scale.set(0.012, 0.035, 0.008); ponta.position.set(s * 0.022, -0.035, 0.004); ponta.rotation.z = s * 0.35; laco.add(ponta);
      }
      laco.add(bola(0.02, ml));
      laco.position.set(0, R * 0.92, R * 0.02); laco.rotation.x = -0.55;
      this.cabeca.add(laco);
    } else if (estilo === 'rabo') {
      // rabo de cavalo alto e ondulado, com elástico roxo; balança com o movimento da cabeça
      this.rabo = new THREE.Group();
      this.rabo.position.set(0, R * 0.78, -R * 0.68);
      const n = 18;
      for (let i = 0; i < n; i++) {
        const u = i / (n - 1);
        const b = bola(1, fios, ESFERA);
        const r = 0.055 * (1 - u * 0.65);
        b.scale.set(r * 1.05, r * 1.25, r);
        b.position.set(Math.sin(u * 7) * 0.025 * u, -u * 0.36 + 0.02, -0.03 - u * 0.06 + Math.sin(u * 3.5) * 0.02);
        this.rabo.add(b);
      }
      const elastico = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.014, 8, 20), mat(vis.cor.laco, { roughness: 0.5 }));
      elastico.rotation.x = Math.PI / 2 - 0.6; elastico.position.set(0, 0.01, -0.005);
      this.rabo.add(elastico);
      this.cabeca.add(this.rabo);
    } else {
      const coque = bola(1, fios, ESFERA); coque.scale.set(0.075, 0.065, 0.06);
      coque.position.set(0, -R * 0.38, -R * 0.98); this.cabeca.add(coque);
      const el = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.01, 8, 20), mat(vis.cor.laco));
      el.position.set(0, -R * 0.34, -R * 0.93); el.rotation.x = 0.4; this.cabeca.add(el);
    }
    this.cabeca.traverse(o => { o.castShadow = true; });
  }

  /** encaixa o corpo no esqueleto do quadro atual */
  pose(e: Esqueleto, dt = 1 / 60) {
    const q = (a: V) => v3(a);
    const raiz = q(e.raiz), cin = q(e.cintura), pes = q(e.pescoco);
    const xC = q(e.eixoCintura), xO = q(e.eixoOmbro);

    // tronco: cada vértice mistura o referencial da pelve (embaixo) e o do peito (em cima)
    const bP = base(xC, cin.clone().sub(raiz), this.qP);
    const bT = base(xO, pes.clone().sub(cin), this.qT);
    const pos = this.tronco.geometry.attributes.position as THREE.BufferAttribute;
    const a = new THREE.Vector3(), b = new THREE.Vector3();
    const LOMBAR = 0.2;
    for (let i = 0; i < pos.count; i++) {
      const x = this.repouso[i * 3], y = this.repouso[i * 3 + 1], z = this.repouso[i * 3 + 2], w = this.pesos[i];
      a.set(x, y, z).applyQuaternion(this.qP).add(raiz);
      b.set(x, y - LOMBAR, z).applyQuaternion(this.qT).add(cin);
      a.lerp(b, w);
      pos.setXYZ(i, a.x, a.y, a.z);
    }
    pos.needsUpdate = true;
    this.tronco.geometry.computeVertexNormals();
    if (this.saia) { this.saia.quaternion.copy(this.qP); this.saia.position.copy(raiz).addScaledVector(bP.Y, 0.045); }

    for (let i = 0; i < 2; i++) {
      const l = i ? 'R' : 'L';
      const quad = q(e.quadril[i]), jo = q(e.joelho[i]), to = q(e.tornozelo[i]);
      this.seg['coxa' + l].set(quad, jo);
      this.seg['canela' + l].set(jo, to);
      this.juntas['quadril' + l].position.copy(quad);
      this.juntas['joelho' + l].position.copy(jo);
      this.juntas['tornozelo' + l].position.copy(to);
      // pé
      const calc = q(e.calcanhar[i]), meia = q(e.meia[i]), ponta = q(e.ponta[i]);
      const Z = ponta.clone().sub(calc).normalize();
      const Yp = to.clone().sub(meia);
      const Y = Yp.addScaledVector(Z, -Yp.dot(Z)).normalize();
      const X = new THREE.Vector3().crossVectors(Y, Z);
      _m4.makeBasis(X, Y, Z);
      const pe = this.pes[i];
      pe.quaternion.setFromRotationMatrix(_m4);
      pe.position.copy(calc).lerp(meia, 0.45).addScaledVector(Y, 0.018);
      // braço
      const om = q(e.ombro[i]), co = q(e.cotovelo[i]), pu = q(e.punho[i]), ma = q(e.mao[i]);
      this.seg['braco' + l].set(om, co);
      this.seg['antebraco' + l].set(co, pu);
      this.seg['trapezio' + l].set(pes.clone().addScaledVector(bT.X, (i ? -1 : 1) * 0.055).addScaledVector(bT.Y, -0.02), om);
      this.juntas['ombro' + l].position.copy(om);
      this.juntas['cotovelo' + l].position.copy(co);
      this.juntas['punho' + l].position.copy(pu);
      const mao = this.maos[i];
      const bM = base(bT.X, ma.clone().sub(pu), mao.quaternion);
      mao.position.copy(pu).lerp(ma, 0.5);
      const abre = e.jh;
      mao.scale.set(0.028 + abre * 0.012, 0.045, 0.016);
      const dg = this.dedos[i];
      dg.visible = abre > 0.25;
      if (dg.visible) { dg.quaternion.copy(mao.quaternion); dg.position.copy(mao.position).addScaledVector(bM.Y, 0.0); dg.scale.setScalar(0.6 + abre * 0.5); }
    }

    // cabeça
    const cima = q(e.cimaCabeca), frente = q(e.frenteCabeca);
    const centro = q(e.cabeca).addScaledVector(cima, 0.06);
    _m4.makeBasis(new THREE.Vector3().crossVectors(cima, frente).normalize(), cima, frente);
    this.cabeca.quaternion.setFromRotationMatrix(_m4);
    this.cabeca.position.copy(centro);
    this.seg['pescoco'].set(pes.clone().addScaledVector(bT.Y, -0.02), centro.clone().addScaledVector(cima, -Needinha.RAIO * 0.7));

    // rabo de cavalo: mola simples que reage ao movimento da cabeça
    if (this.rabo) {
      const vel = centro.clone().sub(this.cabecaAnt).divideScalar(Math.max(dt, 1 / 120));
      this.cabecaAnt.copy(centro);
      if (vel.length() > 20) vel.set(0, 0, 0); // primeiro quadro / salto de tempo
      const inv = this.cabeca.quaternion.clone().invert();
      vel.applyQuaternion(inv);
      const alvo = new THREE.Vector2(THREE.MathUtils.clamp(vel.z * 0.35, -0.6, 0.6), THREE.MathUtils.clamp(-vel.x * 0.35, -0.6, 0.6));
      this.raboVel.addScaledVector(alvo.sub(this.raboAng), 60 * dt).multiplyScalar(Math.exp(-6 * dt));
      this.raboAng.addScaledVector(this.raboVel, dt * 8);
      this.rabo.rotation.set(this.raboAng.x, 0, this.raboAng.y);
    }
  }

  dispose() {
    this.grupo.traverse(o => {
      const m = o as THREE.Mesh;
      if (m.geometry && m.geometry !== ESFERA && m.geometry !== ESFERA_B) m.geometry.dispose();
    });
  }
}

export { CABELO };
