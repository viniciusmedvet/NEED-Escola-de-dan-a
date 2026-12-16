/* "Conheça a Needinha": a mascote em 3D, de todos os ângulos (360°, de cima e de baixo),
   nos três figurinos e nas três salas da escola. */
import type { Anim, Figurino } from '../boneco';
import { Palco3D, SALA_PADRAO } from './palco';
import type { EXPRESSOES } from './personagem';
import { SALAS, type SalaId } from './salas';

// pernas em 1ª posição (en dehors 62°) — mesmos valores do gerador dos passos (data/src/anim/_dsl.mjs)
const PRIMEIRA = { pLd: -90, pLh: 4.9, pLr: 62, pRd: -90, pRh: 4.9, pRr: 62 };
const BAS = { aLd: 10, aLh: 12, aLr: -50, aLe: 26, aRd: 10, aRh: 12, aRr: -50, aRe: 26 };
const PRIM = { aLd: 8, aLh: 60, aLr: -85, aLe: 72, aRd: 8, aRh: 60, aRr: -85, aRe: 72 };
const SEG = { aLd: 78, aLh: 72, aLr: -25, aLe: 14, aRd: 78, aRh: 72, aRr: -25, aRe: 14 };
const DEMI = { aLd: 70, aLh: 45, aLr: -15, aLe: 10, aRd: 70, aRh: 45, aRr: -15, aRe: 10 };

/** apresentação: a Needinha cumprimenta (abre os braços e faz uma reverência) */
export const APRESENTACAO: Anim = {
  bpm: 60, dur: 8,
  kf: [
    { t: 0, p: { ...PRIMEIRA, ...BAS, ht: 0, hf: 0, tf: 0 }, ap: 'M' },
    { t: 1.6, p: { ...PRIM, ht: -8, hl: 4 } },
    { t: 3.2, p: { ...SEG, ht: 12, hl: -5, hf: -4 } },
    { t: 4.4, p: { ...DEMI, tf: 16, hf: 14, ht: 0, hl: 0, pLb: 18, pRb: 18 } },
    { t: 5.8, p: { ...DEMI, tf: 0, hf: 0, pLb: 0, pRb: 0 } },
    { t: 8, p: { ...BAS } }
  ]
};

const EXPR: [keyof typeof EXPRESSOES | 'auto', string][] = [['auto', 'Dançando'], ['seria', 'Séria'], ['alegre', 'Alegre'], ['muitoFeliz', 'Muito feliz']];
const FIGS: [Figurino, string][] = [['bale', 'Balé'], ['jazz', 'Jazz'], ['contemporaneo', 'Contemporâneo']];
const VISTAS: [string, number, number][] = [['Frente', 0, 8], ['3/4', 35, 10], ['Lado', 90, 6], ['Costas', 180, 8], ['Cima', 20, 70], ['Baixo', 20, -40]];

export function telaNeedinha(app: HTMLElement): () => void {
  let fig: Figurino = 'bale';
  let sala: SalaId | 'nenhuma' = SALA_PADRAO[fig];
  app.innerHTML = `
  <article class="needinha-pag">
    <h1>Conheça a <span>Needinha</span></h1>
    <p class="lead">A mascote da Nadia Essada Escola de Dança. É ela quem apresenta os passos do app, dentro das salas da NEED.</p>
    <div class="demo-palco em3d needinha-palco"><div class="palco3d"></div></div>
    <p class="demo-nota">Arraste para girar 360° (e olhar de cima ou de baixo). Use dois dedos para aproximar.</p>
    <div class="demo-ctrl">
      <div class="seg" role="group" aria-label="Figurino">${FIGS.map(([f, n]) => `<button type="button" data-fig="${f}" class="${f === fig ? 'on' : ''}">${n}</button>`).join('')}</div>
      <div class="seg" role="group" aria-label="Ângulo">${VISTAS.map(([n, y, e], i) => `<button type="button" data-vista="${i}" class="${i === 1 ? 'on' : ''}" aria-label="Ver ${n}">${n}</button>`).join('')}</div>
      <div class="seg" role="group" aria-label="Sala">${(Object.keys(SALAS) as SalaId[]).map(s => `<button type="button" data-sala="${s}" class="${s === sala ? 'on' : ''}">${SALAS[s]}</button>`).join('')}<button type="button" data-sala="nenhuma">Sem fundo</button></div>
      <div class="seg" role="group" aria-label="Expressão">${EXPR.map(([k, n]) => `<button type="button" data-expr="${k}" class="${k === 'auto' ? 'on' : ''}">${n}</button>`).join('')}</div>
      <button type="button" class="btn-sec" id="girar" aria-pressed="false">Girar sozinha</button>
    </div>
    <section class="bloco"><h2>Os figurinos</h2>
      <ul class="figurinos">
        <li><b>Balé</b> Coque com laço rosa, collant rosa, tutu de tule, meia-calça e sapatilhas com fitas. Apresenta na Sala Consagro.</li>
        <li><b>Jazz</b> Rabo de cavalo com elástico roxo, top preto, calça jogger e tênis. Apresenta na Sala Rosa.</li>
        <li><b>Contemporâneo</b> Coque baixo, collant verde-água, saia fluida e pés descalços. Apresenta na Sala Grande, com espelhos.</li>
      </ul>
      <p class="sin">Lembrete da Needinha: coque no balé, rabo de cavalo no jazz e garrafinha de água sempre! 💧</p>
    </section>
  </article>`;
  const host = app.querySelector<HTMLElement>('.palco3d')!;
  const palco = new Palco3D(host, APRESENTACAO, { fig, sala });
  palco.setVista(35, 10);
  palco.play();
  (window as unknown as { __needinha?: Palco3D }).__needinha = palco;

  const marcar = (sel: string, el: HTMLElement) => app.querySelectorAll<HTMLElement>(sel).forEach(b => b.classList.toggle('on', b === el));
  app.querySelectorAll<HTMLElement>('[data-fig]').forEach(b => b.addEventListener('click', () => {
    fig = b.dataset.fig as Figurino; marcar('[data-fig]', b); palco.setFigurino(fig);
    if (sala !== 'nenhuma') { sala = SALA_PADRAO[fig]; palco.setSala(sala); marcar('[data-sala]', app.querySelector<HTMLElement>(`[data-sala="${sala}"]`)!); }
  }));
  app.querySelectorAll<HTMLElement>('[data-vista]').forEach(b => b.addEventListener('click', () => {
    const [, y, e] = VISTAS[Number(b.dataset.vista)];
    marcar('[data-vista]', b);
    // olhar de baixo só faz sentido sem o piso da sala
    if (e < -14 && sala !== 'nenhuma') { sala = 'nenhuma'; palco.setSala(sala); marcar('[data-sala]', app.querySelector<HTMLElement>('[data-sala="nenhuma"]')!); }
    palco.setVista(y, e);
  }));
  app.querySelectorAll<HTMLElement>('[data-sala]').forEach(b => b.addEventListener('click', () => {
    sala = b.dataset.sala as SalaId | 'nenhuma'; marcar('[data-sala]', b); palco.setSala(sala);
  }));
  app.querySelectorAll<HTMLElement>('[data-expr]').forEach(b => b.addEventListener('click', () => {
    marcar('[data-expr]', b); palco.expressao = b.dataset.expr as typeof palco.expressao; palco.render();
  }));
  const gb = app.querySelector<HTMLButtonElement>('#girar')!;
  gb.addEventListener('click', () => {
    const on = !palco.girar; palco.girar = on ? 30 : 0; gb.setAttribute('aria-pressed', String(on)); gb.classList.toggle('on', on);
    palco.pause(); palco.play();
  });
  return () => { palco.destruir(); delete (window as unknown as { __needinha?: Palco3D }).__needinha; };
}
