/* Texturas pintadas em canvas (nada é baixado): rosto, cabelo e roupas da Needinha.
   Projeção equirretangular das esferas do three.js: u = 0,25 é a frente (+z),
   u cresce para a esquerda da personagem (direita de quem olha), v = 0 é o topo. */
import * as THREE from 'three';

const W = 1024, H = 512;
const FRENTE = W * 0.25;      // coluna da frente do rosto
const PX = W / (2 * Math.PI);  // pixels por radiano

function tela(w = W, h = H) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return { c, g: c.getContext('2d')! };
}
function textura(c: HTMLCanvasElement, rep = false): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
/** posição na textura a partir de (longitude a partir da frente, latitude a partir do equador), em radianos */
const P = (lon: number, lat: number): [number, number] => [FRENTE + lon * PX, H / 2 + lat * PX];

export const PELE = '#f7d3bf';
export const CABELO = '#5b3322';

/** rosto no estilo da ilustração: olhos grandes castanhos com brilho, cílios, bochechas rosadas, sorriso aberto */
export function texturaRosto(): THREE.CanvasTexture {
  const { c, g } = tela();
  g.fillStyle = PELE;
  g.fillRect(0, 0, W, H);
  // leve sombreado no queixo/pescoço
  const sq = g.createLinearGradient(0, H * 0.72, 0, H);
  sq.addColorStop(0, 'rgba(214,150,120,0)'); sq.addColorStop(1, 'rgba(214,150,120,.35)');
  g.fillStyle = sq; g.fillRect(0, H * 0.72, W, H * 0.28);

  // bochechas
  for (const s of [-1, 1]) {
    const [x, y] = P(s * 0.6, 0.36);
    const rg = g.createRadialGradient(x, y, 2, x, y, 46);
    rg.addColorStop(0, 'rgba(244,135,150,.55)'); rg.addColorStop(1, 'rgba(244,135,150,0)');
    g.fillStyle = rg; g.beginPath(); g.ellipse(x, y, 52, 34, 0, 0, Math.PI * 2); g.fill();
  }
  // olhos
  for (const s of [-1, 1]) {
    const [x, y] = P(s * 0.37, 0.12);
    const rx = 42, ry = 52;
    // esclera discreta
    g.fillStyle = '#ffffff';
    g.beginPath(); g.ellipse(x, y + 1, rx + 4, ry + 2, 0, 0, Math.PI * 2); g.fill();
    // íris castanha com degradê
    const ir = g.createLinearGradient(x, y - ry, x, y + ry);
    ir.addColorStop(0, '#2a150c'); ir.addColorStop(0.55, '#5a3520'); ir.addColorStop(1, '#a06a3e');
    g.fillStyle = ir; g.beginPath(); g.ellipse(x, y + 2, rx, ry, 0, 0, Math.PI * 2); g.fill();
    // pupila
    g.fillStyle = '#1a0c06'; g.beginPath(); g.ellipse(x, y + 4, rx * 0.5, ry * 0.52, 0, 0, Math.PI * 2); g.fill();
    // brilhos
    g.fillStyle = '#ffffff';
    g.beginPath(); g.ellipse(x - s * 2 - 14, y - 19, 15, 17, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(x + 15, y + 22, 7, 7, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(255,255,255,.55)';
    g.beginPath(); g.ellipse(x + 8, y - 16, 3, 3, 0, 0, Math.PI * 2); g.fill();
    // pálpebra superior e cílios
    g.strokeStyle = '#1b0f0a'; g.lineCap = 'round';
    g.lineWidth = 9;
    g.beginPath(); g.ellipse(x, y + 4, rx + 6, ry + 3, 0, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
    g.lineWidth = 4;
    const ext = x + s * (rx + 4);
    g.beginPath(); g.moveTo(ext, y - 22); g.quadraticCurveTo(ext + s * 12, y - 32, ext + s * 20, y - 30); g.stroke();
    g.beginPath(); g.moveTo(ext - s * 8, y - 33); g.quadraticCurveTo(ext + s * 2, y - 45, ext + s * 11, y - 45); g.stroke();
    // linha inferior suave
    g.strokeStyle = 'rgba(120,70,50,.45)'; g.lineWidth = 2;
    g.beginPath(); g.ellipse(x, y + 3, rx + 1, ry + 2, 0, Math.PI * 0.2, Math.PI * 0.8); g.stroke();
    // sobrancelha
    const [bx, by] = P(s * 0.38, -0.3);
    g.strokeStyle = '#6b3d26'; g.lineWidth = 5;
    g.beginPath(); g.moveTo(bx - s * 26, by + 6); g.quadraticCurveTo(bx, by - 8, bx + s * 26, by + 2); g.stroke();
  }
  // nariz
  const [nx, ny] = P(0, 0.35);
  g.strokeStyle = 'rgba(200,120,95,.7)'; g.lineWidth = 3;
  g.beginPath(); g.arc(nx, ny, 7, Math.PI * 0.15, Math.PI * 0.85); g.stroke();
  // sorriso aberto
  const [mx, my] = P(0, 0.5);
  g.fillStyle = '#9c3b3f';
  g.beginPath(); g.moveTo(mx - 30, my - 4); g.quadraticCurveTo(mx, my + 34, mx + 30, my - 4); g.quadraticCurveTo(mx, my + 4, mx - 30, my - 4); g.fill();
  g.fillStyle = '#ffffff';
  g.beginPath(); g.moveTo(mx - 24, my - 2); g.quadraticCurveTo(mx, my + 8, mx + 24, my - 2); g.quadraticCurveTo(mx, my + 3, mx - 24, my - 2); g.fill();
  g.fillStyle = '#e8838b';
  g.beginPath(); g.ellipse(mx, my + 17, 12, 6, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#7a2c30'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(mx - 30, my - 4); g.quadraticCurveTo(mx, my + 34, mx + 30, my - 4); g.stroke();
  return textura(c);
}

/** linha do cabelo (latitude em rad a partir do topo) para cada longitude a partir da frente */
function linhaCabelo(lon: number, estilo: 'coque' | 'rabo' | 'baixo'): number {
  const a = Math.abs(lon);
  // frente alta (testa), sobe um pouco nas têmporas, passa acima das orelhas, desce na nuca
  const pts: [number, number][] = [[0, 0.3], [0.3, 0.315], [0.62, 0.365], [0.95, 0.43], [1.25, 0.455], [1.5, 0.435], [1.72, 0.45], [2.05, 0.55], [2.5, 0.63], [Math.PI, estilo === 'baixo' ? 0.7 : 0.66]];
  for (let i = 1; i < pts.length; i++) {
    if (a <= pts[i][0]) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
      const u = (a - x0) / (x1 - x0), s = u * u * (3 - 2 * u);
      return (y0 + (y1 - y0) * s) * Math.PI;
    }
  }
  return 0.66 * Math.PI;
}

/** cabelo com recorte (alpha) e fios penteados para o alto */
export function texturaCabelo(estilo: 'coque' | 'rabo' | 'baixo'): THREE.CanvasTexture {
  const { c, g } = tela();
  const img = g.createImageData(W, H);
  const base = [0x5b, 0x33, 0x22];
  for (let x = 0; x < W; x++) {
    let lon = (x - FRENTE) / PX;
    if (lon > Math.PI) lon -= 2 * Math.PI;
    const lim = linhaCabelo(lon, estilo);
    const fio = 0.82 + 0.18 * Math.sin(x * 0.9) * Math.sin(x * 0.23 + 1.3);
    for (let y = 0; y < H; y++) {
      const th = (y / H) * Math.PI;
      const i = (y * W + x) * 4;
      if (th > lim) { img.data[i + 3] = 0; continue; }
      // brilho em faixa (estilo ilustração) e escurecido perto da linha
      const brilho = Math.max(0, 1 - Math.abs(th - 0.2 * Math.PI) / (0.06 * Math.PI)) * (0.6 + 0.4 * Math.sin(x * 0.05));
      const borda = Math.min(1, (lim - th) / 0.05);
      const k = fio * (0.85 + 0.15 * borda) + brilho * 0.22;
      img.data[i] = Math.min(255, base[0] * k + brilho * 18);
      img.data[i + 1] = Math.min(255, base[1] * k + brilho * 12);
      img.data[i + 2] = Math.min(255, base[2] * k + brilho * 8);
      img.data[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  // risca no meio da testa até o alto da cabeça
  g.strokeStyle = 'rgba(232,180,150,.55)'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(FRENTE, 0.3 * H - 2); g.lineTo(FRENTE, 0.12 * H); g.stroke();
  // mechas puxadas da risca para trás, dos dois lados
  for (const s of [-1, 1]) for (let k = 0; k < 9; k++) {
    g.strokeStyle = k % 2 ? 'rgba(40,20,12,.45)' : 'rgba(140,85,55,.4)'; g.lineWidth = 2;
    const y0 = 0.14 * H + k * 0.018 * H;
    g.beginPath(); g.moveTo(FRENTE + s * 3, y0);
    g.bezierCurveTo(FRENTE + s * 60, y0 + 20 + k * 3, FRENTE + s * 150, y0 + 10, FRENTE + s * 230, y0 - 20 - k * 4);
    g.stroke();
  }
  return textura(c);
}

/** textura de fios para coque / rabo de cavalo */
export function texturaFios(): THREE.CanvasTexture {
  const { c, g } = tela(256, 128);
  g.fillStyle = CABELO; g.fillRect(0, 0, 256, 128);
  for (let i = 0; i < 90; i++) {
    g.strokeStyle = i % 3 ? 'rgba(40,20,12,.35)' : 'rgba(150,95,65,.35)';
    g.lineWidth = 1 + (i % 2);
    const x = (i * 37) % 256;
    g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 20, 40, x - 20, 90, x + 8, 128); g.stroke();
  }
  return textura(c, true);
}

export type Roupa = 'collant' | 'jazz';
/** altura (m, a partir da pelve) → linha da textura do tronco */
export const TRONCO_Y0 = -0.13, TRONCO_Y1 = 0.47;
/** tronco inteiro: collant (decote em U, alças finas) ou, no jazz, calça + barriga de fora + top cropped */
export function texturaTronco(tipo: Roupa, cor: string): THREE.CanvasTexture {
  const w = 512, h = 512, { c, g } = tela(w, h);
  const Y = (alt: number) => h * (1 - (alt - TRONCO_Y0) / (TRONCO_Y1 - TRONCO_Y0));
  g.fillStyle = PELE; g.fillRect(0, 0, w, h);
  // u: 0 = frente, 0,25 = lado esquerdo, 0,5 = costas, 0,75 = lado direito
  const decote = (u: number) => {
    const d = Math.min(Math.abs(u), Math.abs(u - 1)); // distância da frente
    const costas = Math.abs(u - 0.5);
    if (d < 0.14) return 0.31 + 0.03 * (d / 0.14);   // decote da frente
    if (costas < 0.14) return 0.33 + 0.02 * (costas / 0.14);
    return 0.37;
  };
  const alca = (u: number) => [0.17, 0.33, 0.67, 0.83].some(a => Math.abs(u - a) < 0.022);
  for (let x = 0; x < w; x++) {
    const u = x / w;
    if (tipo === 'jazz') {
      g.fillStyle = '#1c1c21'; g.fillRect(x, Y(0.09), 1, h - Y(0.09));            // calça
      g.fillStyle = '#1d1d22'; g.fillRect(x, Y(decote(u) + 0.01), 1, Y(0.25) - Y(decote(u) + 0.01)); // top cropped
      if (alca(u)) g.fillRect(x, 0, 1, Y(0.25));
    } else {
      g.fillStyle = cor;
      g.fillRect(x, Y(decote(u)), 1, h - Y(decote(u)));
      if (alca(u)) g.fillRect(x, 0, 1, Y(decote(u)) + 1);
    }
  }
  if (tipo === 'jazz') {
    g.fillStyle = '#2d2d34'; g.fillRect(0, Y(0.09), w, 10);                       // cós
    g.fillStyle = 'rgba(255,220,200,.25)';                                          // tela no peito
    for (let x = 0; x < w; x += 6) for (let y = Y(0.36); y < Y(0.3); y += 6) g.fillRect(x, y, 2, 2);
  } else {
    const lg = g.createLinearGradient(0, Y(0.3), 0, Y(0.1));
    lg.addColorStop(0, 'rgba(255,255,255,.12)'); lg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = lg; g.fillRect(0, Y(0.3), w, Y(0.1) - Y(0.3));
  }
  return textura(c);
}

/** tule: pontinhos para dar textura de tecido */
export function texturaTule(cor: string): THREE.CanvasTexture {
  const { c, g } = tela(128, 128);
  g.fillStyle = cor; g.fillRect(0, 0, 128, 128);
  g.fillStyle = 'rgba(255,255,255,.35)';
  for (let x = 0; x < 128; x += 4) for (let y = (x / 4) % 2 ? 2 : 0; y < 128; y += 4) g.fillRect(x, y, 1, 1);
  const t = textura(c, true);
  t.repeat.set(8, 2);
  return t;
}
