import type { Passo } from './types';
import { config } from './settings';

/* Player leve: mostra só a miniatura (≈15 KB). A API do YouTube só é baixada
   quando o aluno toca em "assistir". Trecho do passo em loop + velocidade. */

declare global {
  interface Window { YT?: any; onYouTubeIframeAPIReady?: () => void }
}

let apiPromise: Promise<any> | null = null;
function carregarAPI(): Promise<any> {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (!apiPromise) {
    apiPromise = new Promise(resolve => {
      window.onYouTubeIframeAPIReady = () => resolve(window.YT);
      const s = document.createElement('script');
      s.src = 'https://www.youtube.com/iframe_api';
      document.head.appendChild(s);
    });
  }
  return apiPromise;
}

const esc = (s = '') => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));

export function htmlPlayer(p: Passo): string {
  if (p.video_escola) {
    return `<div class="player"><video src="${esc(p.video_escola)}" controls playsinline ${config.repetir ? 'loop' : ''} preload="none"></video></div>`;
  }
  const v = p.video;
  if (!v?.yt || v.status === 'pendente') {
    return `<div class="player vazio"><div><b>Vídeo em breve</b><p>Este passo ainda está em curadoria pela equipe da escola. Enquanto isso, siga a explicação por fases abaixo.</p></div></div>`;
  }
  const trecho = v.ini != null ? `<span class="chip">trecho ${fmt(v.ini)}–${fmt(v.fim ?? v.ini + 15)}</span>` : '';
  return `<div class="player" data-yt="${esc(v.yt)}" data-ini="${v.ini ?? 0}" data-fim="${v.fim ?? ''}">
    <button class="player-capa" aria-label="Assistir ao passo ${esc(p.nome)}">
      <img src="https://i.ytimg.com/vi/${esc(v.yt)}/hqdefault.jpg" alt="" loading="lazy" width="480" height="360" />
      <span class="play" aria-hidden="true"><svg viewBox="0 0 24 24" width="34" height="34"><path fill="#fff" d="M8 5v14l11-7z"/></svg></span>
      ${trecho}
    </button>
  </div>
  <div class="velocidades" role="group" aria-label="Velocidade">
    ${[0.5, 0.75, 1].map(x => `<button data-vel="${x}" class="${x === config.velocidade ? 'on' : ''}">${x}x</button>`).join('')}
  </div>
  ${v.canal ? `<p class="credito">Vídeo de referência: ${esc(v.titulo || '')} — ${esc(v.canal)} (YouTube)</p>` : ''}`;
}

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

export function ligarPlayer(raiz: HTMLElement): void {
  const box = raiz.querySelector<HTMLElement>('.player[data-yt]');
  if (!box) return;
  let player: any = null;
  let timer = 0;
  const ini = Number(box.dataset.ini || 0);
  const fim = box.dataset.fim ? Number(box.dataset.fim) : 0;

  box.querySelector('.player-capa')?.addEventListener('click', async () => {
    box.classList.add('carregando');
    const YT = await carregarAPI();
    const alvo = document.createElement('div');
    box.innerHTML = ''; box.appendChild(alvo);
    player = new YT.Player(alvo, {
      host: 'https://www.youtube-nocookie.com',
      videoId: box.dataset.yt,
      playerVars: { start: ini, end: fim || undefined, autoplay: 1, playsinline: 1, rel: 0, mute: 1, origin: location.origin },
      events: {
        onReady: (e: any) => { e.target.setPlaybackRate(config.velocidade); e.target.playVideo(); },
        onStateChange: (e: any) => {
          // loop do trecho do passo
          if (e.data === YT.PlayerState.ENDED && config.repetir) { e.target.seekTo(ini, true); e.target.playVideo(); }
        }
      }
    });
    if (fim) {
      timer = window.setInterval(() => {
        if (player?.getCurrentTime && player.getCurrentTime() >= fim) {
          if (config.repetir) player.seekTo(ini, true); else player.pauseVideo();
        }
      }, 250);
    }
  }, { once: true });

  raiz.querySelectorAll<HTMLButtonElement>('[data-vel]').forEach(b => b.addEventListener('click', () => {
    const vel = Number(b.dataset.vel);
    raiz.querySelectorAll('[data-vel]').forEach(x => x.classList.toggle('on', x === b));
    player?.setPlaybackRate?.(vel);
  }));

  // limpa o loop ao sair da tela
  window.addEventListener('hashchange', () => { clearInterval(timer); player?.destroy?.(); }, { once: true });
}
