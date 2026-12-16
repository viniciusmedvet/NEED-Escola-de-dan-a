/* Palco 3D: a Needinha apresenta o passo dentro de uma sala da NEED.
   Mesma interface do player em SVG (Boneco): play/pause, velocidade, ângulo, contagem e fase.
   Um único renderizador WebGL é reaproveitado entre as telas (o celular tem poucos contextos). */
import * as THREE from 'three';
import { Linha, CRIANCA, type Anim, type Figurino, type Params } from '../boneco';
import { Needinha, type Expressao, EXPRESSOES } from './personagem';
import { montarSala, barraMovel, type SalaId, type SalaMontada } from './salas';

/** Expressão do rosto durante a dança — sempre séria (concentrada), alegre ou muito feliz:
    - saltos e momentos de energia (jazz em execução, finalizações) → muito feliz (sorriso aberto);
    - execução de passos técnicos (balé, contemporâneo) → séria, concentrada;
    - preparação e o resto → alegre (sorriso). */
export function expressaoAuto(fig: Figurino, fase: number, p: Params, fim: boolean): keyof typeof EXPRESSOES {
  if ((p.air || 0) > 0.03) return 'muitoFeliz';
  if (fim || fase === 2) return fig === 'contemporaneo' ? 'alegre' : 'muitoFeliz';
  if (fase === 1) return fig === 'jazz' ? 'muitoFeliz' : 'seria';
  return 'alegre';
}

export const SALA_PADRAO: Record<Figurino, SalaId> = { bale: 'consagro', jazz: 'rosa', contemporaneo: 'grande' };

let renderer: THREE.WebGLRenderer | null = null;
const salas = new Map<string, SalaMontada>();
const personagens = new Map<Figurino, Needinha>();

export function webglDisponivel(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch { return false; }
}

/** aparelho modesto: menos pixels e espelho mais leve */
const modesto = () => (navigator.hardwareConcurrency || 4) <= 4 || (window.devicePixelRatio || 1) < 1.5;

function obterRenderer(): THREE.WebGLRenderer {
  if (renderer) return renderer;
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, modesto() ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.className = 'palco3d-canvas';
  renderer.domElement.style.touchAction = 'none';
  return renderer;
}

function obterSala(id: SalaId): SalaMontada {
  const k = id + (modesto() ? ':m' : '');
  if (!salas.has(k)) salas.set(k, montarSala(id, modesto() ? 256 : 512));
  return salas.get(k)!;
}
function obterNeedinha(f: Figurino): Needinha {
  if (!personagens.has(f)) personagens.set(f, new Needinha(f));
  return personagens.get(f)!;
}

export interface OpcoesPalco { fig: Figurino; sala?: SalaId | 'nenhuma'; expressao?: keyof typeof EXPRESSOES | Expressao | 'auto'; aviso?: (contagem: string, fase: number) => void; aoTocar?: () => void }

export class Palco3D {
  private l: Linha;
  private t = 0;
  private ult = 0;
  private raf = 0;
  private vel = 1;
  tocando = false;
  repetir = true;
  aoTerminar?: () => void;
  /** giro automático da câmera (página "Conheça a Needinha") */
  girar = 0;
  private cena = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(36, 1, 0.05, 60);
  private alvo = new THREE.Vector3(0, 0.9, 0);
  private yaw = 35; private el = 10;
  /** nos passos na barra a câmera fica do lado livre (a barra não tampa a perna que trabalha) */
  private lado = 1; private dist = 3.6; private distBase = 3.6;
  private ned: Needinha;
  private sala?: SalaMontada;
  private barra?: THREE.Group;
  private sol: THREE.DirectionalLight;
  private host: HTMLElement;
  private ro?: ResizeObserver;
  private sujo = true;
  private ultDraw = 0;
  private opc: OpcoesPalco;
  private soltar: () => void;
  private fig: Figurino;
  expressao: keyof typeof EXPRESSOES | Expressao | 'auto' = 'auto';

  constructor(host: HTMLElement, anim: Anim, opc: OpcoesPalco) {
    this.host = host; this.opc = opc;
    this.l = new Linha(anim, CRIANCA);
    const r = obterRenderer();
    host.appendChild(r.domElement);

    // luz: céu claro + chão acinzentado, "janela" principal com sombra suave e luz de recorte
    this.cena.add(new THREE.HemisphereLight('#ffffff', '#8d8a90', 1.25));
    this.sol = new THREE.DirectionalLight('#fff6ec', 1.6);
    this.sol.position.set(2.2, 4.5, 3.2);
    this.sol.castShadow = true;
    this.sol.shadow.mapSize.set(1024, 1024);
    const sc = this.sol.shadow.camera; sc.left = -2; sc.right = 2; sc.top = 2.5; sc.bottom = -1; sc.near = 0.5; sc.far = 12;
    this.sol.shadow.bias = -0.0008; this.sol.shadow.radius = 4;
    this.cena.add(this.sol, this.sol.target);
    const recorte = new THREE.DirectionalLight('#ffe2ee', 0.5); recorte.position.set(-3, 3, -4); this.cena.add(recorte);

    this.ned = obterNeedinha(opc.fig);
    this.cena.add(this.ned.grupo);
    this.setSala(opc.sala ?? SALA_PADRAO[opc.fig]);
    if (anim.barra) { this.barra = barraMovel(); this.cena.add(this.barra); this.lado = -1; }
    this.fig = opc.fig;

    // enquadramento: afasta a câmera quando o passo é alto (saltos, braços em cima)
    let topo = 0, alcance = 0;
    for (let i = 0; i <= 24; i++) {
      const e = this.l.pose((anim.dur * i) / 24);
      topo = Math.max(topo, e.cabeca[1] + 0.25, e.mao[0][1], e.mao[1][1]);
      alcance = Math.max(alcance, Math.abs(e.ponta[0][0] - e.raiz[0]), Math.abs(e.ponta[1][0] - e.raiz[0]), Math.abs(e.ponta[0][2] - e.raiz[2]), Math.abs(e.ponta[1][2] - e.raiz[2]));
    }
    this.distBase = this.dist = Math.max(2.9, topo * 1.9, alcance * 3.6);
    this.alvo.y = Math.min(0.85, 0.15 + topo * 0.4);
    const e0 = this.l.pose(0);
    if (this.barra) {
      // barra na altura da mão que se apoia nela (mão esquerda, lado +x)
      const hm = e0.mao[0][1];
      this.barra.scale.setScalar(Math.max(0.55, (hm - 0.01) / 1.0));
      this.barra.position.set(e0.mao[0][0] + 0.03, 0, e0.raiz[2]);
    }
    if (opc.expressao) this.expressao = opc.expressao;
    this.alvo.x = e0.raiz[0]; this.alvo.z = e0.raiz[2];

    this.soltar = this.ligarGestos(r.domElement);
    this.ro = new ResizeObserver(() => { this.ajustar(); this.render(); });
    this.ro.observe(host);
    this.ajustar();
    this.setVista(anim.cam ?? 35);
  }

  setSala(id: SalaId | 'nenhuma') {
    if (this.sala) this.cena.remove(this.sala.grupo);
    this.sala = id === 'nenhuma' ? undefined : obterSala(id);
    if (this.sala) this.cena.add(this.sala.grupo);
    this.cena.background = id === 'nenhuma' ? null : new THREE.Color('#d9d7dc');
    this.sujo = true; this.render();
  }

  setFigurino(f: Figurino) {
    this.fig = f;
    this.cena.remove(this.ned.grupo);
    this.ned = obterNeedinha(f);
    this.cena.add(this.ned.grupo);
    this.sujo = true; this.render();
  }

  setVista(yaw: number, el = 10) { this.yaw = yaw * this.lado; this.el = el; this.dist = this.distBase; this.sujo = true; this.render(); }
  setVel(v: number) { this.vel = v; }
  seek(t: number) { this.t = ((t % this.l.anim.dur) + this.l.anim.dur) % this.l.anim.dur; this.sujo = true; this.render(); }
  get duracao() { return this.l.anim.dur; }

  play() {
    if (this.tocando) return;
    if (!this.repetir && this.t >= this.l.anim.dur - 0.01) this.t = 0;
    this.tocando = true;
    this.ult = performance.now();
    this.agendar();
  }
  pause() { this.tocando = false; }

  /** laço de desenho: roda enquanto toca, gira ou a câmera está se movendo */
  private agendar() {
    if (this.raf) return;
    const loop = (agora: number) => {
      this.raf = 0;
      const dt = Math.min(0.1, (agora - this.ult) / 1000);
      this.ult = agora;
      if (this.tocando) {
        const nt = this.t + dt * this.vel * (this.l.anim.bpm / 60);
        if (nt >= this.l.anim.dur && !this.repetir) {
          this.t = this.l.anim.dur - 1e-3; this.tocando = false; this.sujo = true; this.render(dt); this.aoTerminar?.(); return;
        }
        this.t = nt % this.l.anim.dur;
        this.sujo = true;
      }
      if (this.girar) { this.yaw += this.girar * dt; this.sujo = true; }
      if (this.sujo) this.render(dt);
      if (this.tocando || this.girar || this.arrastando) this.raf = requestAnimationFrame(loop);
    };
    this.ult = performance.now();
    this.raf = requestAnimationFrame(loop);
  }

  private ajustar() {
    const r = obterRenderer();
    const w = Math.max(1, this.host.clientWidth), h = Math.max(1, this.host.clientHeight);
    r.setSize(w, h, false);
    r.domElement.style.width = '100%'; r.domElement.style.height = '100%';
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.sujo = true;
  }

  render(dt = 1 / 60) {
    const r = obterRenderer();
    if (r.domElement.parentElement !== this.host) return; // outra tela assumiu o renderizador
    const e = this.l.pose(this.t);
    if (this.expressao === 'auto') {
      const { p } = this.l.params(this.t);
      this.ned.expressar(expressaoAuto(this.fig, e.fase, p, this.t > this.l.anim.dur - 0.6));
    } else this.ned.expressar(this.expressao);
    this.ned.pose(e, dt);
    // câmera acompanha a bailarina com suavidade (passos com deslocamento)
    const k = this.tocando ? Math.min(1, dt * 3) : 1;
    this.alvo.x += (e.raiz[0] - this.alvo.x) * k;
    this.alvo.z += (e.raiz[2] - this.alvo.z) * k;
    const a = THREE.MathUtils.degToRad(this.yaw), el = THREE.MathUtils.degToRad(this.el);
    this.camera.position.set(this.alvo.x + Math.sin(a) * Math.cos(el) * this.dist, this.alvo.y + Math.sin(el) * this.dist, this.alvo.z + Math.cos(a) * Math.cos(el) * this.dist);
    this.camera.lookAt(this.alvo);
    this.sol.position.set(this.alvo.x + 2.2, 4.5, this.alvo.z + 3.2);
    this.sol.target.position.set(this.alvo.x, 0.6, this.alvo.z);
    if (this.sala && this.tocando) for (const v of this.sala.ventiladores) v.rotation.z += dt * 9;
    r.render(this.cena, this.camera);
    this.sujo = false;
    this.ultDraw = performance.now();
    if (this.opc.aviso) {
      const n = Math.floor(this.t) + 1;
      this.opc.aviso(this.t % 1 >= 0.5 ? `${n} e` : String(n), e.fase);
    }
  }

  /** arrastar = girar 360° (e olhar de cima/baixo); pinça ou roda = zoom; toque curto = tocar/pausar */
  private arrastando = false;
  private ligarGestos(el: HTMLCanvasElement): () => void {
    const pts = new Map<number, { x: number; y: number }>();
    let movido = 0, pinca0 = 0, dist0 = 0;
    const down = (ev: PointerEvent) => {
      el.setPointerCapture(ev.pointerId);
      pts.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
      if (pts.size === 1) movido = 0;
      if (pts.size === 2) { const [p1, p2] = [...pts.values()]; pinca0 = Math.hypot(p1.x - p2.x, p1.y - p2.y); dist0 = this.dist; }
      this.arrastando = true; this.agendar();
    };
    const move = (ev: PointerEvent) => {
      const p = pts.get(ev.pointerId);
      if (!p) return;
      const dx = ev.clientX - p.x, dy = ev.clientY - p.y;
      p.x = ev.clientX; p.y = ev.clientY;
      if (pts.size === 1) {
        movido += Math.abs(dx) + Math.abs(dy);
        this.yaw -= dx * 0.45;
        this.el = THREE.MathUtils.clamp(this.el + dy * 0.3, -14, 82);
      } else if (pts.size === 2) {
        const [p1, p2] = [...pts.values()];
        const d = Math.hypot(p1.x - p2.x, p1.y - p2.y);
        if (pinca0 > 0) this.dist = THREE.MathUtils.clamp(dist0 * (pinca0 / d), 1.4, 7);
        movido += 10;
      }
      this.sujo = true;
    };
    const up = (ev: PointerEvent) => {
      if (!pts.has(ev.pointerId)) return;
      pts.delete(ev.pointerId);
      if (pts.size === 0) {
        this.arrastando = false;
        if (movido < 8 && ev.type === 'pointerup') this.opc.aoTocar?.();
        this.agendar();
      }
    };
    const wheel = (ev: WheelEvent) => { ev.preventDefault(); this.dist = THREE.MathUtils.clamp(this.dist * (1 + ev.deltaY * 0.001), 1.4, 7); this.sujo = true; this.agendar(); };
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', wheel, { passive: false });
    return () => {
      el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); el.removeEventListener('wheel', wheel);
    };
  }

  /** para de animar e devolve o renderizador (as salas e a Needinha ficam em cache) */
  destruir() {
    this.pause();
    this.girar = 0;
    cancelAnimationFrame(this.raf); this.raf = 0;
    this.ro?.disconnect();
    this.soltar();
    this.cena.remove(this.ned.grupo);
    if (this.sala) this.cena.remove(this.sala.grupo);
    const r = obterRenderer();
    if (r.domElement.parentElement === this.host) this.host.removeChild(r.domElement);
  }

  /** altura do centro da cabeça no quadro atual (para enquadrar o rosto) */
  /** auditoria: quanto (0…1) o corpo passa da borda da tela no quadro atual */
  foraDoQuadro(): number {
    this.render();
    let pior = 0;
    for (const { c, r } of this.ned.partes()) {
      for (const d of [[r, 0, 0], [-r, 0, 0], [0, r, 0], [0, -r, 0]]) {
        const v = c.clone().add(new THREE.Vector3(d[0], d[1], d[2])).project(this.camera);
        pior = Math.max(pior, Math.abs(v.x) - 1, Math.abs(v.y) - 1);
      }
    }
    return Math.max(0, pior / 2);
  }

  set piscar(v: boolean) { this.ned.piscarAtivo = v; }
  alturaCabeca(): number { return this.l.pose(this.t).cabeca[1]; }

  /** para a folha de modelo: posiciona a câmera (altura do foco opcional) e devolve a imagem */
  foto(yaw: number, el: number, dist?: number, focoY?: number): string {
    this.yaw = yaw; this.el = el; if (dist) this.dist = dist; if (focoY != null) this.alvo.y = focoY;
    this.render();
    return obterRenderer().domElement.toDataURL('image/png');
  }
}
