import type { ModalidadeId, Passo } from './types';
import { Boneco, VISTAS, type Figurino } from './boneco';
import { config } from './settings';
import { htmlPlayer, ligarPlayer } from './player';

/* Demonstração principal do passo: professor(a) esquemático(a) animado(a) em SVG.
   Gratuito, leve (os quadros-chave vêm no JSON da modalidade) e funciona offline.
   O vídeo real do YouTube fica como opção ("Ver vídeo real"), só quando verificado. */

const esc = (s = '') => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
const VELS = [0.25, 0.5, 0.75, 1];
const ANGULOS: [string, number][] = [['Frente', VISTAS.frente], ['3/4', VISTAS.tres], ['Lado', VISTAS.lado]];

export function htmlDemo(p: Passo, professor: string): string {
  const temVideo = !!p.video_escola || (p.video?.yt && p.video.status === 'ok');
  if (!p.anim) return htmlPlayer(p);
  const velIni = VELS.includes(config.velocidade) ? config.velocidade : 1;
  const camIni = p.anim.cam ?? VISTAS.tres;
  // ângulo inicial: o botão mais próximo do ângulo pensado para o passo
  const angIni = ANGULOS.reduce((a, b) => (Math.abs(b[1] - camIni) < Math.abs(a[1] - camIni) ? b : a))[1];
  return `
  <section class="demo" aria-label="Demonstração animada de ${esc(p.nome)}">
    <div class="demo-palco" role="button" tabindex="0" aria-label="Tocar ou pausar a demonstração">
      <svg class="demo-svg" role="img" aria-label="${esc(professor)} demonstrando ${esc(p.nome)}" preserveAspectRatio="xMidYMid meet"></svg>
      <span class="demo-conta" aria-hidden="true">1</span>
      <span class="demo-fase" aria-live="polite"></span>
    </div>
    <div class="demo-ctrl">
      <button class="demo-play" type="button" aria-label="Pausar">${ICON_PAUSA}</button>
      <div class="seg" role="group" aria-label="Velocidade">
        ${VELS.map(v => `<button type="button" data-vel="${v}" class="${v === velIni ? 'on' : ''}" aria-pressed="${v === velIni}">${v === 0.25 ? '¼' : v === 0.5 ? '½' : v === 0.75 ? '¾' : '1'}x</button>`).join('')}
      </div>
      <div class="seg" role="group" aria-label="Ângulo de visão">
        ${ANGULOS.map(([n, y]) => `<button type="button" data-cam="${y}" class="${y === angIni ? 'on' : ''}" aria-pressed="${y === angIni}">${n}</button>`).join('')}
      </div>
    </div>
    <p class="demo-nota">Demonstração esquemática em contagens musicais. Ajuste a velocidade e o ângulo para estudar cada fase.</p>
  </section>
  ${temVideo ? `<details class="video-real"><summary>Ver vídeo real${p.video_escola ? ' da escola' : ' (YouTube)'}</summary>${htmlPlayer(p)}</details>` : ''}`;
}

const ICON_PLAY = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M8 5v14l11-7z"/></svg>';
const ICON_PAUSA = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';

/** liga a demonstração; devolve uma função que encerra (para ao sair da tela) */
export function ligarDemo(raiz: HTMLElement, p: Passo, mid: ModalidadeId): () => void {
  const detalhes = raiz.querySelector<HTMLDetailsElement>('details.video-real');
  if (detalhes) detalhes.addEventListener('toggle', () => { if (detalhes.open) ligarPlayer(detalhes); }, { once: true });
  const svg = raiz.querySelector<SVGSVGElement>('.demo-svg');
  if (!svg || !p.anim) { ligarPlayer(raiz); return () => {}; }

  const conta = raiz.querySelector<HTMLElement>('.demo-conta')!;
  const faseEl = raiz.querySelector<HTMLElement>('.demo-fase')!;
  const playBtn = raiz.querySelector<HTMLButtonElement>('.demo-play')!;
  const itens = [...raiz.querySelectorAll<HTMLElement>('ol.fases > li')];
  let faseAtual = -2;
  const b = new Boneco(svg, p.anim, mid as Figurino, (c, f) => {
    conta.textContent = c;
    if (f !== faseAtual) {
      faseAtual = f;
      itens.forEach((li, i) => li.classList.toggle('agora', i === f));
      faseEl.textContent = p.fases?.[f]?.t ?? '';
    }
  });
  const camBtn = raiz.querySelector<HTMLElement>('.demo-ctrl [data-cam].on');
  if (camBtn) b.setVista(Number(camBtn.dataset.cam));
  b.setVel(VELS.includes(config.velocidade) ? config.velocidade : 1);
  b.repetir = config.repetir;

  let querTocar = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  let visivel = true;
  const sync = () => {
    playBtn.innerHTML = querTocar ? ICON_PAUSA : ICON_PLAY;
    playBtn.setAttribute('aria-label', querTocar ? 'Pausar' : 'Tocar');
    if (querTocar && visivel && !document.hidden) b.play(); else b.pause();
  };
  b.aoTerminar = () => { querTocar = false; sync(); };
  const alterna = () => { querTocar = !querTocar; sync(); };
  playBtn.addEventListener('click', alterna);
  const palco = raiz.querySelector<HTMLElement>('.demo-palco')!;
  palco.addEventListener('click', alterna);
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
  return () => { b.pause(); io?.disconnect(); document.removeEventListener('visibilitychange', vis); };
}
