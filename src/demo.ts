import type { ModalidadeId, Passo } from './types';
import { Boneco, VISTAS, type Figurino } from './boneco';
import { config } from './settings';

/* Demonstração principal do passo: a Needinha, mascote da NEED, em 3D (WebGL),
   dançando dentro de uma sala da escola. Sem WebGL (ou com o modo econômico ligado),
   cai para o desenho esquemático em SVG. Os dois usam os mesmos quadros-chave auditados.
   Gratuito, leve (os quadros-chave vêm no JSON da modalidade) e funciona offline.
   Os vídeos do YouTube servem apenas de referência interna para conferir o movimento
   (ver revisao.html); o aluno aprende só pela animação + descrição por fases. */

const esc = (s = '') => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
const VELS = [0.25, 0.5, 0.75, 1];
const ANGULOS: [string, number][] = [['Frente', VISTAS.frente], ['3/4', VISTAS.tres], ['Lado', VISTAS.lado], ['Costas', 180]];

function temWebGL(): boolean {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}
const usar3d = () => config.demo3d && temWebGL();

export function htmlDemo(p: Passo, professor: string): string {
  if (!p.anim) return `<div class="demo-vazia"><b>Demonstração em preparação</b><p>Siga a explicação por fases abaixo.</p></div>`;
  const velIni = VELS.includes(config.velocidade) ? config.velocidade : 1;
  const camIni = p.anim.cam ?? VISTAS.tres;
  // ângulo inicial: o botão mais próximo do ângulo pensado para o passo
  const angIni = ANGULOS.reduce((a, b) => (Math.abs(b[1] - camIni) < Math.abs(a[1] - camIni) ? b : a))[1];
  return `
  <section class="demo" aria-label="Demonstração animada de ${esc(p.nome)}">
    <div class="demo-palco" role="button" tabindex="0" aria-label="Tocar ou pausar a demonstração">
      <svg class="demo-svg" role="img" aria-label="${esc(professor)} demonstrando ${esc(p.nome)}" preserveAspectRatio="xMidYMid meet"></svg>
      <div class="palco3d" role="img" aria-label="Needinha demonstrando ${esc(p.nome)} em 3D" hidden></div>
      <span class="demo-conta" aria-hidden="true">1</span>
      <span class="demo-fase"></span>
    </div>
    <p class="demo-legenda" aria-live="polite"></p>
    <div class="demo-ctrl">
      <button class="demo-play" type="button" aria-label="Pausar">${ICON_PAUSA}</button>
      <div class="seg" role="group" aria-label="Velocidade">
        ${VELS.map(v => `<button type="button" data-vel="${v}" class="${v === velIni ? 'on' : ''}" aria-pressed="${v === velIni}">${v === 0.25 ? '¼' : v === 0.5 ? '½' : v === 0.75 ? '¾' : '1'}x</button>`).join('')}
      </div>
      <div class="seg" role="group" aria-label="Ângulo de visão">
        ${ANGULOS.map(([n, y]) => `<button type="button" data-cam="${y}" class="${y === angIni ? 'on' : ''}" aria-pressed="${y === angIni}">${n}</button>`).join('')}
      </div>
    </div>
    <p class="demo-nota">${usar3d() ? 'Arraste para girar a Needinha 360° e use dois dedos para aproximar. ' : ''}Demonstração em contagens musicais, conferida com vídeos de referência e com a descrição técnica do passo. Use ¼x e os ângulos para estudar cada fase.</p>
  </section>`;
}

interface Player {
  play(): void; pause(): void; render(): void; seek(t: number): void;
  setVista(yaw: number): void; setVel(v: number): void;
  repetir: boolean; aoTerminar?: () => void;
}

const ICON_PLAY = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M8 5v14l11-7z"/></svg>';
const ICON_PAUSA = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';

/** liga a demonstração; devolve uma função que encerra (para ao sair da tela) */
export function ligarDemo(raiz: HTMLElement, p: Passo, mid: ModalidadeId): () => void {
  const svg = raiz.querySelector<SVGSVGElement>('.demo-svg');
  if (!svg || !p.anim) return () => {};

  const conta = raiz.querySelector<HTMLElement>('.demo-conta')!;
  const faseEl = raiz.querySelector<HTMLElement>('.demo-fase')!;
  const legenda = raiz.querySelector<HTMLElement>('.demo-legenda')!;
  const playBtn = raiz.querySelector<HTMLButtonElement>('.demo-play')!;
  const itens = [...raiz.querySelectorAll<HTMLElement>('ol.fases > li')];
  let faseAtual = -2;
  const aviso = (c: string, f: number) => {
    conta.textContent = c;
    if (f !== faseAtual) {
      faseAtual = f;
      itens.forEach((li, i) => li.classList.toggle('agora', i === f));
      const fa = p.fases?.[f];
      faseEl.textContent = fa?.t ?? '';
      legenda.innerHTML = fa ? `<b>${esc(fa.t)}:</b> ${esc(fa.txt)}` : '';
    }
  };
  // começa com o desenho (instantâneo) e troca pela Needinha 3D assim que o módulo carregar
  let b: Player = new Boneco(svg, p.anim, mid as Figurino, aviso);
  let encerrado = false;
  const camBtn = raiz.querySelector<HTMLElement>('.demo-ctrl [data-cam].on');
  const configurar = () => {
    if (camBtn) b.setVista(Number(raiz.querySelector<HTMLElement>('.demo-ctrl [data-cam].on')?.dataset.cam ?? camBtn.dataset.cam));
    b.setVel(Number(raiz.querySelector<HTMLElement>('.demo-ctrl [data-vel].on')?.dataset.vel ?? (VELS.includes(config.velocidade) ? config.velocidade : 1)));
    b.repetir = config.repetir;
    b.aoTerminar = () => { querTocar = false; sync(); };
  };

  let querTocar = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  let visivel = true;
  const sync = () => {
    playBtn.innerHTML = querTocar ? ICON_PAUSA : ICON_PLAY;
    playBtn.setAttribute('aria-label', querTocar ? 'Pausar' : 'Tocar');
    if (querTocar && visivel && !document.hidden) b.play(); else b.pause();
  };
  configurar();
  const alterna = () => { querTocar = !querTocar; sync(); };
  playBtn.addEventListener('click', alterna);
  const palco = raiz.querySelector<HTMLElement>('.demo-palco')!;
  palco.addEventListener('click', ev => { if (!(ev.target as HTMLElement).closest('.palco3d')) alterna(); });
  palco.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); alterna(); } });

  const grupo = (sel: string, fn: (el: HTMLElement) => void) => raiz.querySelectorAll<HTMLElement>(sel).forEach(el => el.addEventListener('click', () => {
    el.parentElement!.querySelectorAll('button').forEach(x => { x.classList.toggle('on', x === el); x.setAttribute('aria-pressed', String(x === el)); });
    fn(el);
  }));
  grupo('.demo-ctrl [data-vel]', el => b.setVel(Number(el.dataset.vel)));
  grupo('.demo-ctrl [data-cam]', el => b.setVista(Number(el.dataset.cam)));

  // economia de bateria: só anima quando a demonstração está na tela e a aba está visível
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => { visivel = es[0].isIntersecting; sync(); }) : null;
  io?.observe(palco);
  const vis = () => sync();
  document.addEventListener('visibilitychange', vis);
  sync();
  if (!querTocar) b.render();

  if (usar3d()) {
    const host = raiz.querySelector<HTMLElement>('.palco3d')!;
    import('./needinha/palco').then(({ Palco3D }) => {
      if (encerrado) return;
      const novo = new Palco3D(host, p.anim!, { fig: mid as Figurino, aviso, aoTocar: alterna });
      const t = (b as Boneco).tempo ?? 0;
      b.pause();
      b = novo;
      configurar();
      novo.seek(t);
      (window as unknown as { __palcoAtual?: unknown }).__palcoAtual = novo; // conferência visual automatizada
      host.hidden = false;
      svg.style.visibility = 'hidden';
      palco.classList.add('em3d');
      sync();
    }).catch(() => { /* sem 3D: continua o desenho */ });
  }
  return () => { encerrado = true; b.pause(); (b as { destruir?: () => void }).destruir?.(); io?.disconnect(); document.removeEventListener('visibilitychange', vis); };
}
