/* As salas da NEED, recriadas a partir das fotos da escola (referencias/escola/):
   - consagro: piso de linóleo cinza com faixas, parede clara com barra verde-água,
     frase "Senhor! A ti consagro a minha dança", quadro de certificados, porta de madeira,
     treliça preta com refletores no teto, barras de inox e espelho → aulas de Balé;
   - rosa: parede rosa com barras duplas, piso de madeira, cortinas brancas, espelho → Jazz;
   - grande: piso cinza, logo NEED com a bailarina, barra rosa embaixo, barras móveis,
     paredes de espelho e cortinas → Contemporâneo.
   Tudo procedural (canvas + formas simples): leve e offline. */
import * as THREE from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import '@fontsource/great-vibes/latin-400.css';

export type SalaId = 'consagro' | 'rosa' | 'grande';
export const SALAS: Record<SalaId, string> = { consagro: 'Sala Consagro', rosa: 'Sala Rosa', grande: 'Sala Grande' };

const L = 12, P = 10, A = 3.6; // largura (x), profundidade (z), altura
const lam = (cor: string | THREE.Texture, o: THREE.MeshLambertMaterialParameters = {}) =>
  new THREE.MeshLambertMaterial(typeof cor === 'string' ? { color: cor, ...o } : { map: cor, ...o });

function canvas(w: number, h: number) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  return { c, g: c.getContext('2d')! };
}
function tex(c: HTMLCanvasElement, rx = 1, ry = 1) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (rx !== 1 || ry !== 1) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); }
  return t;
}

/** piso de linóleo de dança (marley) cinza com fitas */
function pisoMarley(): THREE.Texture {
  const { c, g } = canvas(1024, 1024);
  g.fillStyle = '#727076'; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${i % 2 ? 255 : 0},${i % 2 ? 255 : 0},${i % 2 ? 255 : 0},.025)`; g.fillRect(Math.random() * 1024, Math.random() * 1024, 2, 2); }
  // reflexo suave das luzes
  const lg = g.createLinearGradient(0, 0, 1024, 0);
  lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(0.5, 'rgba(255,255,255,.04)'); lg.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = lg; g.fillRect(0, 0, 1024, 1024);
  // fitas entre as mantas (a cada 1,6 m → 4 por textura de 6,4 m)
  g.fillStyle = '#8e8c92';
  for (let x = 0; x < 1024; x += 256) g.fillRect(x + 120, 0, 12, 1024);
  return tex(c, L / 6.4, P / 6.4);
}

/** piso de madeira (sala rosa) */
function pisoMadeira(): THREE.Texture {
  const { c, g } = canvas(1024, 1024);
  const tabua = 1024 / 8;
  for (let r = 0; r < 8; r++) {
    let x = -((r * 397) % 600);
    while (x < 1024) {
      const w = 500 + ((r * 131 + x) % 300);
      const t = 0.85 + (((r * 7 + Math.abs(x)) % 13) / 13) * 0.25;
      g.fillStyle = `rgb(${Math.round(118 * t)},${Math.round(92 * t)},${Math.round(74 * t)})`;
      g.fillRect(x, r * tabua, w, tabua);
      for (let k = 0; k < 14; k++) {
        g.strokeStyle = `rgba(60,40,28,${0.08 + (k % 3) * 0.04})`; g.lineWidth = 1.5;
        const y = r * tabua + 8 + k * 8.5;
        g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + w * 0.3, y + 3, x + w * 0.6, y - 3, x + w, y + 1); g.stroke();
      }
      g.fillStyle = 'rgba(40,26,18,.6)'; g.fillRect(x, r * tabua, 2, tabua);
      x += w;
    }
    g.fillStyle = 'rgba(40,26,18,.6)'; g.fillRect(0, r * tabua, 1024, 2);
  }
  return tex(c, L / 4, P / 4);
}

/** parede com faixa inferior e rodapé branco */
function parede(cima: string, baixo: string, alturaFaixa = 1.08, comprimento = L): THREE.Texture {
  const { c, g } = canvas(512, 512);
  g.fillStyle = cima; g.fillRect(0, 0, 512, 512);
  const yf = 512 * (1 - alturaFaixa / A);
  g.fillStyle = baixo; g.fillRect(0, yf, 512, 512 - yf);
  g.fillStyle = '#f4f4f2'; g.fillRect(0, 512 * (1 - 0.1 / A), 512, 512 * 0.1 / A);
  g.fillStyle = 'rgba(0,0,0,.05)'; g.fillRect(0, yf, 512, 2);
  return tex(c, comprimento / 4, 1);
}

/** cortina branca com pregas, iluminada por trás (janela) */
function cortina(): THREE.Texture {
  const { c, g } = canvas(512, 256);
  for (let x = 0; x < 512; x++) {
    const v = 0.86 + 0.1 * Math.sin(x * 0.19) + 0.04 * Math.sin(x * 0.53);
    g.fillStyle = `rgb(${Math.round(250 * v)},${Math.round(250 * v)},${Math.round(247 * v)})`;
    g.fillRect(x, 0, 1, 256);
  }
  return tex(c, 4, 1);
}

function plano(w: number, h: number, m: THREE.Material) { return new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); }

/** barra de inox fixa na parede (simples ou dupla) */
function barraParede(comp: number, dupla: boolean): THREE.Group {
  const g = new THREE.Group();
  const inox = new THREE.MeshStandardMaterial({ color: '#b9bcc0', metalness: 0.75, roughness: 0.3 });
  const alturas = dupla ? [0.85, 1.08] : [1.0];
  for (const y of alturas) {
    const tubo = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, comp, 12), inox);
    tubo.rotation.z = Math.PI / 2; tubo.position.set(0, y, 0); g.add(tubo);
  }
  const topo = alturas[alturas.length - 1];
  for (let x = -comp / 2 + 0.2; x <= comp / 2 - 0.1; x += 1.6) {
    const poste = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, topo, 10), inox);
    poste.position.set(x, topo / 2, 0); g.add(poste);
    const pe = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.012, 14), inox);
    pe.position.set(x, 0.006, 0); g.add(pe);
  }
  return g;
}

/** barra móvel (de chão), usada nos passos "na barra" */
export function barraMovel(): THREE.Group {
  const g = new THREE.Group();
  const inox = new THREE.MeshStandardMaterial({ color: '#c3c6ca', metalness: 0.75, roughness: 0.28 });
  for (const y of [0.8, 1.0]) {
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.6, 12), inox);
    t.rotation.x = Math.PI / 2; t.position.y = y; g.add(t);
  }
  for (const z of [-0.65, 0.65]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.0, 10), inox); p.position.set(0, 0.5, z); g.add(p);
    const pe = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.6, 10), inox); pe.rotation.z = Math.PI / 2; pe.position.set(0, 0.03, z); g.add(pe);
    for (const x of [-0.3, 0.3]) { const d = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.02, 12), inox); d.position.set(x, 0.01, z); g.add(d); }
  }
  g.traverse(o => { o.castShadow = true; });
  return g;
}

/** ventilador de parede (as hélices giram durante a aula) */
function ventilador(): THREE.Group {
  const g = new THREE.Group();
  const preto = lam('#1f1f22');
  const grade = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.008, 6, 40), preto); g.add(grade);
  for (let i = 0; i < 12; i++) {
    const r = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.6, 0.004), preto); r.rotation.z = (i * Math.PI) / 12; r.position.z = 0.02; g.add(r);
  }
  const helices = new THREE.Group(); helices.name = 'helices';
  for (let i = 0; i < 3; i++) {
    const h = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), lam('#2a2a2e'));
    h.scale.set(0.07, 0.17, 0.01); h.position.set(0, 0.14, 0);
    const piv = new THREE.Group(); piv.rotation.z = (i * 2 * Math.PI) / 3; piv.add(h); helices.add(piv);
  }
  helices.position.z = -0.02; g.add(helices);
  const motor = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.16, 16), preto);
  motor.rotation.x = Math.PI / 2; motor.position.z = -0.1; g.add(motor);
  const braco = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.3), preto); braco.position.set(0, 0, -0.27); g.add(braco);
  return g;
}

/** frase da parede: "Senhor!" em letra cursiva e "A TI CONSAGRO A MINHA DANÇA" (letras de acrílico preto e espelhado) */
function placaConsagro(): THREE.Mesh {
  const { c, g } = canvas(2048, 640);
  const t = tex(c);
  const desenhar = () => {
    g.clearRect(0, 0, 2048, 640);
    g.textAlign = 'center';
    g.fillStyle = '#111';
    g.font = '300px "Great Vibes", "Dancing Script", cursive';
    g.fillText('Senhor!', 1024, 330);
    g.font = '600 112px Montserrat, Poppins, sans-serif';
    const frase = 'A TI CONSAGRO A MINHA DANÇA';
    const gr = g.createLinearGradient(640, 0, 1300, 0);
    gr.addColorStop(0, '#111'); gr.addColorStop(0.35, '#2a2a2a'); gr.addColorStop(0.5, '#c9a74a'); gr.addColorStop(0.62, '#3a3a3a'); gr.addColorStop(1, '#111');
    g.fillStyle = gr;
    g.fillText(frase, 1024, 540);
    t.needsUpdate = true;
  };
  desenhar();
  document.fonts?.load('300px "Great Vibes"').then(desenhar).catch(() => {});
  document.fonts?.ready.then(desenhar).catch(() => {});
  const m = plano(5.2, 1.625, new THREE.MeshLambertMaterial({ map: t, transparent: true }));
  return m;
}

/** logo NEED com a bailarina estilizada (sala grande) */
function logoNeed(): THREE.Mesh {
  const { c, g } = canvas(1600, 600);
  const t = tex(c);
  const desenhar = () => {
    g.clearRect(0, 0, 1600, 600);
    g.fillStyle = '#121212';
    g.font = '800 260px Montserrat, sans-serif';
    g.textAlign = 'left';
    g.fillText('NEED', 120, 400);
    // bailarina em traços (arabesque estilizado)
    g.strokeStyle = '#121212'; g.lineCap = 'round';
    g.lineWidth = 16;
    g.beginPath(); g.moveTo(1050, 120); g.bezierCurveTo(1150, 160, 1180, 260, 1150, 360); g.stroke();
    g.lineWidth = 10;
    g.beginPath(); g.moveTo(1150, 360); g.bezierCurveTo(1120, 440, 1180, 520, 1250, 560); g.stroke();
    g.beginPath(); g.moveTo(1150, 300); g.bezierCurveTo(1260, 240, 1380, 230, 1470, 150); g.stroke();
    g.beginPath(); g.moveTo(1120, 200); g.bezierCurveTo(1060, 160, 990, 170, 940, 120); g.stroke();
    g.beginPath(); g.arc(1040, 95, 26, 0, Math.PI * 2); g.fillStyle = '#121212'; g.fill();
    t.needsUpdate = true;
  };
  desenhar();
  document.fonts?.ready.then(desenhar).catch(() => {});
  return plano(4, 1.5, new THREE.MeshLambertMaterial({ map: t, transparent: true }));
}

/** quadro de certificados emoldurados */
function quadroCertificados(): THREE.Mesh {
  const { c, g } = canvas(256, 512);
  g.fillStyle = '#1f2224'; g.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 12; i++) {
    const x = 18 + (i % 3) * 78, y = 20 + Math.floor(i / 3) * 120;
    g.fillStyle = '#6b5a3a'; g.fillRect(x, y, 64, 90);
    g.fillStyle = '#efe9dc'; g.fillRect(x + 5, y + 5, 54, 80);
    g.fillStyle = 'rgba(60,60,60,.5)'; for (let k = 0; k < 6; k++) g.fillRect(x + 12, y + 18 + k * 10, 40 - (k % 2) * 12, 2);
  }
  return plano(1.0, 2.0, lam(tex(c)));
}

/** porta de madeira com batente preto */
function porta(): THREE.Group {
  const { c, g } = canvas(256, 512);
  for (let x = 0; x < 256; x += 32) {
    const t = 0.9 + ((x * 13) % 7) / 30;
    g.fillStyle = `rgb(${Math.round(170 * t)},${Math.round(98 * t)},${Math.round(52 * t)})`; g.fillRect(x, 0, 32, 512);
    g.fillStyle = 'rgba(70,35,15,.4)'; g.fillRect(x, 0, 2, 512);
  }
  const gr = new THREE.Group();
  const folha = plano(1.0, 2.2, lam(tex(c))); folha.position.y = 1.1; gr.add(folha);
  const bat = lam('#141414');
  for (const x of [-0.53, 0.53]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.3, 0.06), bat); b.position.set(x, 1.15, 0); gr.add(b); }
  const t2 = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.06, 0.06), bat); t2.position.y = 2.3; gr.add(t2);
  return gr;
}

/** relógio de parede */
function relogio(): THREE.Mesh {
  const { c, g } = canvas(256, 256);
  g.fillStyle = '#fafafa'; g.beginPath(); g.arc(128, 128, 120, 0, Math.PI * 2); g.fill();
  g.lineWidth = 12; g.strokeStyle = '#1a1a1a'; g.stroke();
  g.fillStyle = '#1a1a1a'; g.font = '700 28px Poppins, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let h = 1; h <= 12; h++) { const a = (h / 12) * Math.PI * 2; g.fillText(String(h), 128 + Math.sin(a) * 92, 128 - Math.cos(a) * 92); }
  g.lineWidth = 8; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + 40, 128 - 30); g.stroke();
  g.lineWidth = 5; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 - 10, 128 - 80); g.stroke();
  return new THREE.Mesh(new THREE.CircleGeometry(0.17, 32), lam(tex(c)));
}

/** placa de carro decorativa ("NEED", "DANCA") */
function placa(txt: string, azul: boolean): THREE.Mesh {
  const { c, g } = canvas(512, 160);
  const t = tex(c);
  const d = () => {
    g.fillStyle = azul ? '#f7f7f7' : '#151515'; g.fillRect(0, 0, 512, 160);
    if (azul) { g.fillStyle = '#1f4fb3'; g.fillRect(0, 0, 512, 34); }
    g.strokeStyle = '#222'; g.lineWidth = 8; g.strokeRect(4, 4, 504, 152);
    g.fillStyle = azul ? '#151515' : '#f2f2f2'; g.font = '700 86px Montserrat, sans-serif'; g.textAlign = 'center';
    g.fillText(txt, 256, 130); t.needsUpdate = true;
  };
  d(); document.fonts?.ready.then(d).catch(() => {});
  return plano(0.6, 0.19, lam(t));
}

/** teto preto com tubos de LED (e treliça com refletores na Sala Consagro) */
function teto(trelica: boolean): THREE.Group {
  const g = new THREE.Group();
  const forro = plano(L, P, lam('#151517', { side: THREE.DoubleSide }));
  forro.rotation.x = Math.PI / 2; forro.position.y = A; g.add(forro);
  const luz = new THREE.MeshBasicMaterial({ color: '#f4f7ff' });
  for (const [x, z, r] of [[-3, -2, 0.6], [2.5, -2.5, -0.5], [-2, 2, -0.4], [3, 1.5, 0.5], [0, 0, 0]] as const) {
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.4, 8), luz);
    t.rotation.z = Math.PI / 2; t.rotation.y = r; t.position.set(x, A - 0.04, z); g.add(t);
  }
  if (trelica) {
    const preto = lam('#0d0d0f');
    const tr = new THREE.Group();
    for (const [y, z] of [[0, 0], [0, 0.3], [0.3, 0], [0.3, 0.3]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(L * 0.7, 0.03, 0.03), preto); b.position.set(0, y, z); tr.add(b); }
    for (let x = -L * 0.35; x < L * 0.35; x += 0.4) { const d = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.42, 0.02), preto); d.position.set(x, 0.15, 0); d.rotation.z = 0.8; tr.add(d); const d2 = d.clone(); d2.position.z = 0.3; tr.add(d2); }
    for (let x = -3; x <= 3; x += 1.5) {
      const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 0.22, 14), preto); sp.position.set(x, -0.15, 0.15); sp.rotation.x = 0.5; tr.add(sp);
      const lente = new THREE.Mesh(new THREE.CircleGeometry(0.08, 14), new THREE.MeshBasicMaterial({ color: '#ffe9c0' }));
      lente.position.set(x, -0.26, 0.21); lente.rotation.x = Math.PI / 2 + 0.5; tr.add(lente);
    }
    tr.position.set(0, A - 0.5, -2.2); tr.rotation.y = 0.12; g.add(tr);
  }
  return g;
}

/** espelho de verdade: a Needinha aparece refletida, como numa aula */
function espelho(w: number, h: number, qualidade: number): THREE.Group {
  const g = new THREE.Group();
  const r = new Reflector(new THREE.PlaneGeometry(w, h), { textureWidth: qualidade, textureHeight: Math.round((qualidade * h) / w), color: 0xc9cdd1, clipBias: 0.003 });
  r.position.y = h / 2; g.add(r);
  const moldura = lam('#121214');
  for (const y of [0, h]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, 0.07, 0.05), moldura); b.position.set(0, y, 0.02); g.add(b); }
  for (let x = -w / 2; x <= w / 2 + 0.01; x += w / Math.max(1, Math.round(w / 1.6))) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.012, h, 0.03), moldura); b.position.set(x, h / 2, 0.012); g.add(b); }
  return g;
}

export interface SalaMontada { grupo: THREE.Group; ventiladores: THREE.Object3D[]; piso: THREE.Mesh }

/** monta a sala inteira. espelhoQualidade = 0 desliga o reflexo (aparelhos fracos) */
export function montarSala(id: SalaId, espelhoQualidade = 512): SalaMontada {
  const g = new THREE.Group();
  const vent: THREE.Object3D[] = [];
  const piso = plano(L, P, lam(id === 'rosa' ? pisoMadeira() : pisoMarley()));
  piso.rotation.x = -Math.PI / 2; piso.receiveShadow = true; g.add(piso);
  g.add(teto(id === 'consagro'));

  const cores = {
    consagro: { cima: '#e9e3e0', baixo: '#d4ebe8', fundo: '#e9e3e0', faixa: 1.08 },
    rosa: { cima: '#dcdbe0', baixo: '#dcdbe0', fundo: '#d99aab', faixa: 0.1 },
    grande: { cima: '#dfdee3', baixo: '#efcdd3', fundo: '#dfdee3', faixa: 1.0 }
  }[id];
  // parede do fundo (atrás da Needinha quando vista de frente), laterais e parede da frente
  const fundo = plano(L, A, lam(parede(cores.fundo, id === 'rosa' ? cores.fundo : cores.baixo, cores.faixa)));
  fundo.position.set(0, A / 2, -P / 2); g.add(fundo);
  const frente = plano(L, A, lam(parede(cores.cima, cores.baixo, cores.faixa)));
  frente.position.set(0, A / 2, P / 2); frente.rotation.y = Math.PI; g.add(frente);
  const esq = plano(P, A, lam(parede(cores.cima, cores.baixo, cores.faixa, P)));
  esq.position.set(-L / 2, A / 2, 0); esq.rotation.y = Math.PI / 2; g.add(esq);
  const dir = plano(P, A, lam(parede(cores.cima, cores.baixo, cores.faixa, P)));
  dir.position.set(L / 2, A / 2, 0); dir.rotation.y = -Math.PI / 2; g.add(dir);

  const addVent = (x: number, y: number, z: number, ry: number) => { const v = ventilador(); v.position.set(x, y, z); v.rotation.y = ry; v.rotation.x = 0.25; g.add(v); vent.push(v.getObjectByName('helices')!); };

  if (id === 'consagro') {
    const pl = placaConsagro(); pl.position.set(0.6, 2.35, -P / 2 + 0.01); g.add(pl);
    const cert = quadroCertificados(); cert.position.set(-2.9, 1.45, -P / 2 + 0.012); g.add(cert);
    const pt = porta(); pt.position.set(-4.4, 0, -P / 2 + 0.03); g.add(pt);
    const b = barraParede(7.5, false); b.position.set(0.9, 0, -P / 2 + 0.35); g.add(b);
    const b2 = barraParede(6, false); b2.rotation.y = -Math.PI / 2; b2.position.set(L / 2 - 0.35, 0, -0.5); g.add(b2);
    // janelinha de vidro com batente verde
    const jan = plano(0.4, 1.9, lam('#cfe3e6')); jan.position.set(L / 2 - 0.01, 1.6, -3.6); jan.rotation.y = -Math.PI / 2; g.add(jan);
    const bat = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.98, 0.48), lam('#a8d43a')); bat.position.set(L / 2 - 0.02, 1.6, -3.6); g.add(bat);
    jan.position.x = L / 2 - 0.045;
    addVent(L / 2 - 0.45, 2.9, -4.2, -Math.PI / 2 - 0.6);
    if (espelhoQualidade) { const e = espelho(6.4, 2.2, espelhoQualidade); e.position.set(-L / 2 + 0.02, 0.1, -0.6); e.rotation.y = Math.PI / 2; g.add(e); }
  } else if (id === 'rosa') {
    const b = barraParede(9, true); b.position.set(0, 0, -P / 2 + 0.35); g.add(b);
    for (const x of [-3.5, -0.5, 2.5]) addVent(x, 2.85, -P / 2 + 0.3, 0);
    // cortinas na lateral direita com barra dupla na frente
    const ct = plano(P * 0.8, 2.6, lam(cortina(), { emissive: new THREE.Color('#ffffff'), emissiveIntensity: 0.25 }));
    ct.position.set(L / 2 - 0.05, 1.45, 0); ct.rotation.y = -Math.PI / 2; g.add(ct);
    const b2 = barraParede(7, true); b2.rotation.y = -Math.PI / 2; b2.position.set(L / 2 - 0.45, 0, 0); g.add(b2);
    const rl = relogio(); rl.position.set(-L / 2 + 0.02, 2.4, 2.6); rl.rotation.y = Math.PI / 2; g.add(rl);
    if (espelhoQualidade) { const e = espelho(7, 2.3, espelhoQualidade); e.position.set(-L / 2 + 0.02, 0.15, -0.4); e.rotation.y = Math.PI / 2; g.add(e); }
  } else {
    const lg = logoNeed(); lg.position.set(-0.6, 2.55, -P / 2 + 0.012); g.add(lg);
    const pd = placa('DANCA', false); pd.position.set(-3.6, 2.9, -P / 2 + 0.012); g.add(pd);
    const pn = placa('NEED', true); pn.position.set(3.3, 2.9, -P / 2 + 0.012); g.add(pn);
    const b = barraParede(10, false); b.position.set(0, 0, -P / 2 + 0.35); g.add(b);
    for (const x of [-4.4, 1.3, 4.6]) addVent(x, 2.9, -P / 2 + 0.3, 0);
    const ct = plano(P * 0.9, 2.7, lam(cortina(), { emissive: new THREE.Color('#ffffff'), emissiveIntensity: 0.25 }));
    ct.position.set(L / 2 - 0.05, 1.5, 0); ct.rotation.y = -Math.PI / 2; g.add(ct);
    // barras móveis encostadas nas cortinas
    for (const z of [-2, 0.5]) { const bm = barraMovel(); bm.position.set(L / 2 - 0.6, 0, z); g.add(bm); }
    if (espelhoQualidade) { const e = espelho(8.5, 2.4, espelhoQualidade); e.position.set(-L / 2 + 0.02, 0.12, 0); e.rotation.y = Math.PI / 2; g.add(e); }
    // cadeira preta de aço (como nas fotos)
    const cad = new THREE.Group();
    const couro = lam('#1b1b1e'), aco = new THREE.MeshStandardMaterial({ color: '#d0d2d6', metalness: 0.85, roughness: 0.25 });
    const as = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.08, 0.5), couro); as.position.y = 0.45; cad.add(as);
    const enc = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.45, 0.07), couro); enc.position.set(0, 0.72, -0.22); cad.add(enc);
    for (const x of [-0.25, 0.25]) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.012, 6, 20, Math.PI), aco); t.rotation.y = Math.PI / 2; t.position.set(x, 0.25, 0); cad.add(t); }
    cad.position.set(-L / 2 + 0.7, 0, 3.2); cad.rotation.y = Math.PI / 2; g.add(cad);
  }
  return { grupo: g, ventiladores: vent, piso };
}
