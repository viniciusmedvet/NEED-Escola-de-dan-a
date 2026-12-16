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

/** pele do rosto: bochechas rosadas e sombreados suaves. Olhos, sobrancelhas e boca são peças à parte (expressões). */
export function texturaRosto(): THREE.CanvasTexture {
  const { c, g } = tela();
  g.fillStyle = PELE;
  g.fillRect(0, 0, W, H);
  const sq = g.createLinearGradient(0, H * 0.74, 0, H);
  sq.addColorStop(0, 'rgba(214,150,120,0)'); sq.addColorStop(1, 'rgba(214,150,120,.35)');
  g.fillStyle = sq; g.fillRect(0, H * 0.74, W, H * 0.26);
  // bochechas bem rosadas, como na ilustração
  for (const s of [-1, 1]) {
    const [x, y] = P(s * 0.6, 0.38);
    const rg = g.createRadialGradient(x, y, 4, x, y, 72);
    rg.addColorStop(0, 'rgba(245,118,138,.72)'); rg.addColorStop(0.55, 'rgba(245,118,138,.35)'); rg.addColorStop(1, 'rgba(245,118,138,0)');
    g.fillStyle = rg; g.beginPath(); g.ellipse(x, y, 80, 58, 0, 0, Math.PI * 2); g.fill();
  }
  { const [x, y] = P(0, 0.29); const rg = g.createRadialGradient(x, y, 1, x, y, 16); rg.addColorStop(0, 'rgba(245,130,140,.45)'); rg.addColorStop(1, 'rgba(245,130,140,0)'); g.fillStyle = rg; g.beginPath(); g.arc(x, y, 18, 0, Math.PI * 2); g.fill(); }
  // sombreado suave na raiz do nariz, entre os olhos (profundidade)
  for (const s of [-1, 1]) { const [x, y] = P(s * 0.17, 0.02); const rg = g.createRadialGradient(x, y, 2, x, y, 24); rg.addColorStop(0, 'rgba(205,140,120,.22)'); rg.addColorStop(1, 'rgba(205,140,120,0)'); g.fillStyle = rg; g.beginPath(); g.ellipse(x, y, 16, 28, 0, 0, Math.PI * 2); g.fill(); }
  // sombra suave sob o nariz e no sulco até a boca
  { const [x, y] = P(0, 0.36); const rg = g.createRadialGradient(x, y, 2, x, y, 26); rg.addColorStop(0, 'rgba(205,130,110,.35)'); rg.addColorStop(1, 'rgba(205,130,110,0)'); g.fillStyle = rg; g.beginPath(); g.ellipse(x, y, 30, 18, 0, 0, Math.PI * 2); g.fill(); }
  // sombra suave em arco marcando o queixinho
  { const [x, y] = P(0, 0.76); const rg = g.createRadialGradient(x, y, 4, x, y, 26); rg.addColorStop(0, 'rgba(215,150,130,.16)'); rg.addColorStop(1, 'rgba(215,150,130,0)'); g.fillStyle = rg; g.beginPath(); g.ellipse(x, y, 30, 10, 0, 0, Math.PI * 2); g.fill(); }
  // queixo levemente rosado
  { const [x, y] = P(0, 0.88); const rg = g.createRadialGradient(x, y, 2, x, y, 40); rg.addColorStop(0, 'rgba(245,140,140,.25)'); rg.addColorStop(1, 'rgba(245,140,140,0)'); g.fillStyle = rg; g.beginPath(); g.ellipse(x, y, 44, 30, 0, 0, Math.PI * 2); g.fill(); }
  // sombra suave em volta dos olhos (dá profundidade às órbitas)
  for (const s of [-1, 1]) {
    const [x, y] = P(s * 0.43, 0.03);
    const rg = g.createRadialGradient(x, y, 30, x, y, 70);
    rg.addColorStop(0, 'rgba(200,130,110,.18)'); rg.addColorStop(1, 'rgba(200,130,110,0)');
    g.fillStyle = rg; g.beginPath(); g.ellipse(x, y, 74, 74, 0, 0, Math.PI * 2); g.fill();
  }
  return textura(c);
}

/** íris do olho 3D: grande, castanha, com pupila e dois brilhos (u = 0,25 é o centro do olhar) */
export function texturaIris(): THREE.CanvasTexture {
  const w = 512, h = 256, { c, g } = tela(w, h);
  const cx = w * 0.25, cy = h * 0.5, px = w / (2 * Math.PI);
  g.fillStyle = '#fbfbfd'; g.fillRect(0, 0, w, h);
  const ri = 1.02 * px, rix = 0.94 * px, rp = 0.52 * px;
  const ir = g.createLinearGradient(0, cy - ri, 0, cy + ri);
  ir.addColorStop(0, '#2a140a'); ir.addColorStop(0.5, '#5b331c'); ir.addColorStop(0.85, '#a8703f'); ir.addColorStop(1, '#c08850');
  g.fillStyle = ir; g.beginPath(); g.ellipse(cx, cy, rix, ri, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#24110a'; g.lineWidth = 5; g.stroke();
  g.fillStyle = '#140804'; g.beginPath(); g.ellipse(cx, cy + 4, rp * 0.9, rp * 1.05, 0, 0, Math.PI * 2); g.fill();
  // raios da íris
  g.strokeStyle = 'rgba(210,150,90,.35)'; g.lineWidth = 2;
  for (let a = 0; a < Math.PI * 2; a += 0.35) { g.beginPath(); g.moveTo(cx + Math.cos(a) * rp * 1.1, cy + Math.sin(a) * rp * 1.1); g.lineTo(cx + Math.cos(a) * ri * 0.92, cy + Math.sin(a) * ri * 0.92); g.stroke(); }
  g.fillStyle = '#ffffff';
  g.beginPath(); g.ellipse(cx - ri * 0.3, cy - ri * 0.34, ri * 0.34, ri * 0.36, 0, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.ellipse(cx + ri * 0.36, cy + ri * 0.42, ri * 0.13, ri * 0.13, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.ellipse(cx + ri * 0.15, cy - ri * 0.5, ri * 0.07, ri * 0.07, 0, 0, Math.PI * 2); g.fill();
  return textura(c);
}

/** expressão da boca: sorriso (-1 triste … +1 sorrindo) e abertura (0 fechada … 1 bem aberta).
    Aberta, segue a ilustração: sorriso largo com a fileira de dentes de cima, língua e lábio inferior rosado. */
export function desenharBoca(g: CanvasRenderingContext2D, sorriso: number, abertura: number) {
  const w = g.canvas.width, h = g.canvas.height;
  g.clearRect(0, 0, w, h);
  const cx = w / 2, cy = h * 0.2;
  const larg = w * (0.2 + 0.16 * Math.max(0, sorriso) + 0.03 * abertura);
  const canto = -sorriso * h * 0.1;                       // cantos sobem quando sorri
  if (abertura < 0.08) {
    g.strokeStyle = '#a5464c'; g.lineWidth = h * 0.05; g.lineCap = 'round';
    g.beginPath(); g.moveTo(cx - larg * 0.85, cy + canto); g.quadraticCurveTo(cx, cy + sorriso * h * 0.18, cx + larg * 0.85, cy + canto); g.stroke();
    // covinhas nos cantos
    g.lineWidth = h * 0.025; g.strokeStyle = 'rgba(190,110,100,.6)';
    for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * larg * 0.9, cy + canto - h * 0.02, h * 0.05, s > 0 ? -0.6 : Math.PI - 0.4, s > 0 ? 0.6 : Math.PI + 0.6); g.stroke(); }
    return;
  }
  const topo = cy + Math.max(0, sorriso) * h * 0.02;      // lábio de cima quase reto
  const fundo = cy + h * (0.12 + 0.62 * abertura);        // lábio de baixo em "D"
  const contorno = () => {
    g.beginPath();
    g.moveTo(cx - larg, cy + canto);
    g.bezierCurveTo(cx - larg * 0.5, topo - h * 0.02, cx + larg * 0.5, topo - h * 0.02, cx + larg, cy + canto);
    g.bezierCurveTo(cx + larg * 0.85, fundo, cx - larg * 0.85, fundo, cx - larg, cy + canto);
    g.closePath();
  };
  contorno();
  const fundoBoca = g.createLinearGradient(0, topo, 0, fundo);
  fundoBoca.addColorStop(0, '#5a1418'); fundoBoca.addColorStop(1, '#8e2a33');
  g.fillStyle = fundoBoca; g.fill();
  g.save(); contorno(); g.clip();
  // língua
  g.fillStyle = '#ec8c95'; g.beginPath(); g.ellipse(cx + larg * 0.05, fundo - h * 0.04, larg * 0.5, h * 0.17 * Math.min(1, abertura * 2), 0, 0, Math.PI * 2); g.fill();
  // fileira de dentes de cima (branca, levemente sombreada)
  const alturaDentes = h * (0.1 + 0.12 * Math.min(1, abertura * 1.6));
  const dentes = g.createLinearGradient(0, topo, 0, topo + alturaDentes);
  dentes.addColorStop(0, '#ffffff'); dentes.addColorStop(1, '#eef0f3');
  g.fillStyle = dentes;
  g.beginPath();
  g.moveTo(cx - larg, cy + canto - h * 0.02);
  g.bezierCurveTo(cx - larg * 0.5, topo - h * 0.04, cx + larg * 0.5, topo - h * 0.04, cx + larg, cy + canto - h * 0.02);
  g.lineTo(cx + larg * 0.8, cy + canto + alturaDentes * 0.6);
  g.bezierCurveTo(cx + larg * 0.4, topo + alturaDentes * 1.05, cx - larg * 0.4, topo + alturaDentes * 1.05, cx - larg * 0.8, cy + canto + alturaDentes * 0.6);
  g.closePath(); g.fill();
  g.strokeStyle = 'rgba(180,180,190,.35)'; g.lineWidth = 1.5;
  for (let k = -2; k <= 2; k++) { const x = cx + k * larg * 0.24; g.beginPath(); g.moveTo(x, topo + h * 0.01); g.lineTo(x, topo + alturaDentes * 0.85); g.stroke(); }
  g.restore();
  // lábio de baixo rosado e linha do lábio de cima
  g.strokeStyle = '#e48a91'; g.lineWidth = h * 0.06; g.lineCap = 'round';
  g.beginPath(); g.moveTo(cx - larg * 0.8, cy + canto + h * 0.06); g.bezierCurveTo(cx - larg * 0.5, fundo + h * 0.035, cx + larg * 0.5, fundo + h * 0.035, cx + larg * 0.8, cy + canto + h * 0.06); g.stroke();
  g.strokeStyle = '#b5545b'; g.lineWidth = h * 0.028;
  contorno(); g.stroke();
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
/** tronco inteiro (u: 0 frente, 0,25 lado esquerdo, 0,5 costas; v: 0 virilha → 1 base do pescoço).
    collant: decote em U e alças finas; jazz: calça com cós, barriga de fora e top cropped com tela. */
export function texturaTronco(tipo: Roupa, cor: string): THREE.CanvasTexture {
  const w = 512, h = 512, { c, g } = tela(w, h);
  const Y = (f: number) => h * (1 - f);
  g.fillStyle = PELE; g.fillRect(0, 0, w, h);
  const decote = (u: number) => {
    const d = Math.min(u, 1 - u), costas = Math.abs(u - 0.5);
    if (d < 0.14) return 0.8 + 0.06 * (d / 0.14);
    if (costas < 0.14) return 0.83 + 0.04 * (costas / 0.14);
    return 0.9;
  };
  const alca = (u: number) => [0.165, 0.335, 0.665, 0.835].some(a => Math.abs(u - a) < 0.02);
  for (let x = 0; x < w; x++) {
    const u = x / w;
    if (tipo === 'jazz') {
      g.fillStyle = '#1c1c21'; g.fillRect(x, Y(0.44), 1, h - Y(0.44));
      g.fillStyle = '#1d1d22'; g.fillRect(x, Y(decote(u) - 0.02), 1, Y(0.66) - Y(decote(u) - 0.02));
      if (alca(u)) g.fillRect(x, 0, 1, Y(0.66));
    } else {
      g.fillStyle = cor; g.fillRect(x, Y(decote(u)), 1, h - Y(decote(u)));
      if (alca(u)) g.fillRect(x, 0, 1, Y(decote(u)) + 1);
    }
  }
  if (tipo === 'jazz') {
    g.fillStyle = '#30303a'; g.fillRect(0, Y(0.44), w, 12);
    g.fillStyle = '#d9d9df'; for (const u of [0.02, 0.98]) g.fillRect(u * w - 3, Y(0.44) + 12, 6, 40); // cordão
    g.fillStyle = 'rgba(255,220,200,.28)';
    for (let x = 0; x < w; x += 6) for (let y = Y(0.86); y < Y(0.76); y += 6) g.fillRect(x, y, 2, 2);
    g.fillStyle = '#2e2e36'; g.fillRect(0, Y(0.68), w, 8);
  } else {
    const lg = g.createLinearGradient(0, Y(0.8), 0, Y(0.45));
    lg.addColorStop(0, 'rgba(255,255,255,.14)'); lg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = lg; g.fillRect(0, Y(0.8), w, Y(0.45) - Y(0.8));
    g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(0, Y(0.12), w, 4); // cava da perna
  }
  return textura(c);
}

/** tênis: cabedal preto com cadarços brancos */
export function texturaTenis(): THREE.CanvasTexture {
  const { c, g } = tela(256, 128);
  g.fillStyle = '#17171b'; g.fillRect(0, 0, 256, 128);
  g.strokeStyle = '#e9e9ee'; g.lineWidth = 4;
  for (let k = 0; k < 5; k++) { const x = 64 - 14 + (k % 2) * 28, y = 22 + k * 12; g.beginPath(); g.moveTo(52, y); g.lineTo(76, y + 6); g.stroke(); void x; }
  g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(0, 96, 256, 32);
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
