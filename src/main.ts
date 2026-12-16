// fontes embutidas no app (só o subconjunto latino, que cobre o português): nada vem da internet
import '@fontsource/montserrat/latin-700.css';
import '@fontsource/montserrat/latin-800.css';
import '@fontsource/poppins/latin-400.css';
import '@fontsource/poppins/latin-500.css';
import '@fontsource/poppins/latin-600.css';
import './styles/tokens.css';
import './styles/app.css';
import Fuse from 'fuse.js';
import { Capacitor } from '@capacitor/core';
import type { Modalidade, ModalidadeId, Passo } from './types';
import { config, salvar, aplicar, alternarFavorito, registrarRecente, limparDados } from './settings';
import { htmlDemo, ligarDemo } from './demo';
import { registerSW } from 'virtual:pwa-register';

const NATIVO = Capacitor.isNativePlatform();

// No app instalado (APK) os arquivos já estão no aparelho: não precisa de service worker.
// Na versão web ele continua guardando o app para uso offline.
if (!NATIVO) registerSW({ immediate: true });

// No app nativo, os links externos (site, Instagram, WhatsApp) abrem fora do app,
// no navegador ou no aplicativo correspondente.
if (NATIVO) {
  document.addEventListener('click', ev => {
    const a = (ev.target as HTMLElement | null)?.closest?.('a[href^="http"]') as HTMLAnchorElement | null;
    if (!a) return;
    ev.preventDefault();
    window.location.href = a.href;
  });
}
aplicar();

const MODS: { id: ModalidadeId; nome: string; frase: string }[] = [
  { id: 'bale', nome: 'Balé Clássico', frase: 'Técnica, postura e leveza' },
  { id: 'jazz', nome: 'Jazz', frase: 'Energia, estilo e movimento' },
  { id: 'contemporaneo', nome: 'Dança Contemporânea', frase: 'Expressão, liberdade e conexão' }
];

const app = document.getElementById('app')!;
const cache = new Map<ModalidadeId, Promise<Modalidade>>();
const indices = new Map<ModalidadeId, Fuse<{ p: Passo }>>();

const esc = (s = '') => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
const sem = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const img = (id: ModalidadeId) => `${import.meta.env.BASE_URL}needinha/${id}.png`;

function carregar(id: ModalidadeId): Promise<Modalidade> {
  if (!cache.has(id)) {
    cache.set(id, fetch(`${import.meta.env.BASE_URL}data/${id}.json`).then(r => r.json()).then((m: Modalidade) => {
      // campos normalizados (sem acento, minúsculos) para a busca
      const docs = m.passos.map(p => ({ p, n: sem(p.nome), s: (p.sin || []).map(sem).join(' | '), t: sem(p.pt || ''), c: sem(p.cat) }));
      indices.set(id, new Fuse(docs as any, {
        keys: [{ name: 'n', weight: 3 }, { name: 's', weight: 2 }, { name: 't', weight: 1.5 }, { name: 'c', weight: .5 }],
        threshold: 0.38, ignoreLocation: true, includeScore: true
      }) as any);
      return m;
    }));
  }
  return cache.get(id)!;
}

async function buscar(q: string, ids: ModalidadeId[]): Promise<{ p: Passo; m: ModalidadeId; s: number }[]> {
  await Promise.all(ids.map(carregar));
  const out: { p: Passo; m: ModalidadeId; s: number }[] = [];
  for (const id of ids) for (const r of indices.get(id)!.search(sem(q), { limit: 40 })) out.push({ p: r.item.p, m: id, s: r.score ?? 1 });
  return out.sort((a, b) => a.s - b.s);
}

const nomeExib = (p: Passo) => config.idioma === 'pt' && p.pt ? `${p.pt}` : p.nome;
const subExib = (p: Passo) => config.idioma === 'pt' && p.pt ? p.nome : (p.pt || '');

function item(p: Passo, m: ModalidadeId): string {
  return `<li><a class="passo-item" href="#/passo/${m}/${p.id}">
    <span class="dot ${m}"></span>
    <span class="nome"><b>${esc(nomeExib(p))}</b><small>${esc(subExib(p))}</small></span>
    <span class="meta">${p.anim ? '▶' : ''}<em class="nivel">${esc(p.nivel)}</em></span>
  </a></li>`;
}

/* ---------- telas ---------- */

async function telaInicio(): Promise<void> {
  marcarTab('inicio');
  const recentes = config.recentes.map(r => r.split('/') as [ModalidadeId, string]);
  app.innerHTML = `
  <section class="hero">
    <img class="logo-hero" src="logo-nadia-essada.png" alt="Nadia Essada Escola de Dança" width="267" height="150" />
    <p class="kicker">Arte • Disciplina • Movimento • Transformação</p>
    <h1>Qual passo você<br/><span>quer ver hoje?</span></h1>
    <label class="busca"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M10 2a8 8 0 0 1 6.3 12.9l5.4 5.4-1.4 1.4-5.4-5.4A8 8 0 1 1 10 2zm0 2a6 6 0 1 0 0 12 6 6 0 0 0 0-12z"/></svg>
      <input id="q" type="search" placeholder="Digite o nome do passo… ex.: plié, pirueta" autocomplete="off" enterkeyhint="search" aria-label="Buscar passo em todas as modalidades" /></label>
  </section>
  <ul id="res" class="lista"></ul>
  <section class="mods">
    ${MODS.map(m => `<a class="mod-card ${m.id}" href="#/${m.id}">
      <img src="${img(m.id)}" alt="" width="96" height="144" />
      <span><b>${m.nome}</b><small>${m.frase}</small><em id="n-${m.id}">ver passos →</em></span></a>`).join('')}
  </section>
  <a class="needinha-card" href="#/needinha"><img src="${import.meta.env.BASE_URL}needinha/bale.png" alt="" width="90" height="120" /><span><b>Conheça a Needinha</b><small>A mascote da NEED em 3D: gire 360° e veja os figurinos.</small><em>abrir →</em></span></a>
  ${recentes.length ? `<section class="bloco"><h2>Vistos recentemente</h2><ul class="lista" id="recentes"></ul></section>` : ''}
  <footer class="rodape"><img class="logo-rodape" src="logo-nadia-essada.png" alt="" width="134" height="75" /><br/><b>Nadia Essada Escola de Dança</b><br/>Dance. Viva. Transforme.</footer>`;

  const q = app.querySelector<HTMLInputElement>('#q')!;
  const res = app.querySelector('#res')!;
  let t = 0;
  q.addEventListener('input', () => {
    clearTimeout(t);
    t = window.setTimeout(async () => {
      const v = q.value.trim();
      if (v.length < 2) { res.innerHTML = ''; return; }
      const r = await buscar(v, MODS.map(m => m.id));
      res.innerHTML = r.length ? r.slice(0, 25).map(x => item(x.p, x.m)).join('') : `<li class="vazio-lista">Nenhum passo encontrado para “${esc(v)}”.</li>`;
    }, 120);
  });

  if (recentes.length) {
    const ul = app.querySelector('#recentes')!;
    const itens = await Promise.all(recentes.map(async ([m, id]) => { const d = await carregar(m); const p = d.passos.find(x => x.id === id); return p ? item(p, m) : ''; }));
    ul.innerHTML = itens.join('');
  }
  for (const m of MODS) carregar(m.id).then(d => { const e = document.getElementById(`n-${m.id}`); if (e) e.textContent = `${d.passos.length} passos →`; });
}

async function telaModalidade(id: ModalidadeId): Promise<void> {
  marcarTab(id);
  app.innerHTML = `<div class="carregando-tela">Carregando…</div>`;
  const m = await carregar(id);
  const cats = [...new Set(m.passos.map(p => p.cat))];
  app.innerHTML = `
  <section class="mod-topo ${id}">
    <img src="${img(id)}" alt="${esc(m.professor.nome)}" width="88" height="132" />
    <div><h1>${esc(m.nome)}</h1><p>${esc(m.slogan)}</p><small>${m.passos.length} passos catalogados</small></div>
  </section>
  <label class="busca"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M10 2a8 8 0 0 1 6.3 12.9l5.4 5.4-1.4 1.4-5.4-5.4A8 8 0 1 1 10 2zm0 2a6 6 0 1 0 0 12 6 6 0 0 0 0-12z"/></svg>
    <input id="q" type="search" placeholder="Buscar em ${esc(m.nome)}…" autocomplete="off" aria-label="Buscar passo" /></label>
  <div class="filtros" role="group" aria-label="Filtros">
    <select id="f-nivel" aria-label="Nível"><option value="">Todos os níveis</option><option>iniciante</option><option>intermediário</option><option>avançado</option></select>
    <select id="f-cat" aria-label="Categoria"><option value="">Todas as categorias</option>${cats.map(c => `<option>${esc(c)}</option>`).join('')}</select>
  </div>
  <ul id="lista" class="lista"></ul>`;

  const q = app.querySelector<HTMLInputElement>('#q')!;
  const fn = app.querySelector<HTMLSelectElement>('#f-nivel')!;
  const fc = app.querySelector<HTMLSelectElement>('#f-cat')!;
  const ul = app.querySelector('#lista')!;
  const render = async () => {
    let ps = q.value.trim().length >= 2 ? (await buscar(q.value.trim(), [id])).map(r => r.p)
      : [...m.passos].sort((a, b) => nomeExib(a).localeCompare(nomeExib(b), 'pt'));
    if (fn.value) ps = ps.filter(p => p.nivel === fn.value);
    if (fc.value) ps = ps.filter(p => p.cat === fc.value);
    ul.innerHTML = ps.length ? ps.map(p => item(p, id)).join('') : `<li class="vazio-lista">Nenhum passo encontrado.</li>`;
  };
  q.addEventListener('input', render); fn.addEventListener('change', render); fc.addEventListener('change', render);
  render();
}

let pararDemo: () => void = () => {};
async function telaPasso(mid: ModalidadeId, pid: string): Promise<void> {
  marcarTab(mid);
  const m = await carregar(mid);
  const p = m.passos.find(x => x.id === pid);
  if (!p) { app.innerHTML = `<p class="vazio-lista">Passo não encontrado.</p>`; return; }
  registrarRecente(`${mid}/${pid}`);
  const fav = config.favoritos.includes(`${mid}/${pid}`);
  const lista = (t: string, xs?: string[]) => xs?.length ? `<section class="bloco"><h2>${t}</h2><ul class="marcadores">${xs.map(x => `<li>${esc(x)}</li>`).join('')}</ul></section>` : '';
  app.innerHTML = `
  <a class="voltar" href="#/${mid}">← ${esc(m.nome)}</a>
  <article class="passo ${mid}">
    <header class="passo-topo">
      <img src="${img(mid)}" alt="${esc(m.professor.nome)}" width="64" height="96" />
      <div>
        <p class="kicker">${esc(p.cat)} · ${esc(p.nivel)}</p>
        <h1>${esc(p.nome)}</h1>
        ${p.pron ? `<p class="pron">pronúncia: <i>${esc(p.pron)}</i></p>` : ''}
        ${p.pt ? `<p class="trad">${esc(p.pt)}</p>` : ''}
      </div>
      <button class="icon-btn fav ${fav ? 'on' : ''}" id="fav" aria-pressed="${fav}" aria-label="Favoritar">★</button>
    </header>
    ${htmlDemo(p, m.professor.nome)}
    <section class="bloco fala"><h2>${esc(m.professor.nome)} explica</h2><p>${esc(p.desc)}</p></section>
    ${p.fases?.length ? `<section class="bloco"><h2>Passo a passo</h2><ol class="fases">${p.fases.map(f => `<li><b>${esc(f.t)}</b><span>${esc(f.txt)}</span></li>`).join('')}</ol></section>` : ''}
    ${lista('Pontos técnicos', p.tecnica)}
    ${lista('Erros comuns', p.erros)}
    ${p.dif ? `<section class="bloco"><h2>Não confunda</h2><p>${esc(p.dif)}</p></section>` : ''}
    ${p.sin?.length ? `<p class="sin">Também chamado: ${p.sin.map(esc).join(', ')}</p>` : ''}
    ${p.fontes?.length ? `<p class="fontes">Fontes: ${p.fontes.map(k => m.fontes[k] ? `<a href="${esc(m.fontes[k].url)}" target="_blank" rel="noopener">${esc(m.fontes[k].titulo)}</a>` : '').filter(Boolean).join(' · ')}</p>` : ''}
    <button class="btn-sec" id="compartilhar">Compartilhar passo</button>
  </article>`;
  pararDemo = ligarDemo(app, p, mid);
  app.querySelector('#fav')!.addEventListener('click', e => {
    const on = alternarFavorito(`${mid}/${pid}`);
    const b = e.currentTarget as HTMLElement; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on));
  });
  app.querySelector('#compartilhar')!.addEventListener('click', async () => {
    const url = location.href;
    if (navigator.share) navigator.share({ title: `${p.nome} – NEED`, text: `Veja o passo ${p.nome} no app NEED`, url }).catch(() => {});
    else { await navigator.clipboard?.writeText(url); alert('Link copiado!'); }
  });
}

async function telaFavoritos(): Promise<void> {
  marcarTab('favoritos');
  const favs = config.favoritos.map(f => f.split('/') as [ModalidadeId, string]);
  const itens = await Promise.all(favs.map(async ([m, id]) => { const d = await carregar(m); const p = d.passos.find(x => x.id === id); return p ? item(p, m) : ''; }));
  app.innerHTML = `<h1 class="titulo-tela">Meus favoritos</h1>
  <ul class="lista">${itens.join('') || '<li class="vazio-lista">Toque na ★ de um passo para guardá-lo aqui.</li>'}</ul>`;
}

function telaConfig(): void {
  marcarTab('');
  const opt = (v: string, atual: string, rot: string) => `<option value="${v}" ${v === atual ? 'selected' : ''}>${rot}</option>`;
  app.innerHTML = `<h1 class="titulo-tela">Configurações</h1>
  <form class="config" id="cfg">
    <label>Tema<select name="tema">${opt('claro', config.tema, 'Claro (cores da escola)')}${opt('escuro', config.tema, 'Escuro')}${opt('espetaculo', config.tema, 'Espetáculo (roxo NEED)')}${opt('sistema', config.tema, 'Igual ao celular')}</select></label>
    <label>Tamanho do texto<input type="range" name="fonte" min="14" max="22" step="1" value="${config.fonte}" /></label>
    <label>Velocidade inicial da demonstração<select name="velocidade">${['0.5', '0.75', '1'].map(v => opt(v, String(config.velocidade), v + 'x')).join('')}</select></label>
    <label class="linha"><input type="checkbox" name="repetir" ${config.repetir ? 'checked' : ''} /> Repetir o passo automaticamente</label>
    <label class="linha"><input type="checkbox" name="demo3d" ${config.demo3d ? 'checked' : ''} /> Needinha em 3D nas salas da escola (desligue para economizar bateria)</label>
    <label>Nome dos passos<select name="idioma">${opt('original', config.idioma, 'Original (francês / inglês)')}${opt('pt', config.idioma, 'Tradução em português primeiro')}</select></label>
    <label>Abrir o app em<select name="inicial">${opt('', config.inicial, 'Início')}${MODS.map(m => opt(m.id, config.inicial, m.nome)).join('')}</select></label>
    <button type="button" class="btn-sec" id="limpar">Limpar favoritos e histórico</button>
  </form>
  <section class="bloco sobre">
    <h2>Sobre a escola</h2>
    <img class="logo-sobre" src="logo-nadia-essada.png" alt="Nadia Essada Escola de Dança" width="200" height="112" />
    <p><b>Nadia Essada Escola de Dança</b> — 37 anos formando bailarinos em Londrina/PR. Balé Clássico, Jazz e Dança Contemporânea para todas as idades.</p>
    <p>Rua Pia XII, 888 — Centro, Londrina/PR<br/>(43) 99633-4928 · nadiaessadaballet@gmail.com</p>
    <p class="links"><a href="https://www.nadiaessadaescoladedanca.com.br/" target="_blank" rel="noopener">Site</a>
      <a href="https://www.instagram.com/nadiaessadaescoladedanca/" target="_blank" rel="noopener">Instagram</a>
      <a href="https://www.facebook.com/nadiaessadaescoladedanca" target="_blank" rel="noopener">Facebook</a>
      <a href="https://wa.me/5543996334928" target="_blank" rel="noopener">WhatsApp</a></p>
    <p class="versao">NEED Passos de Dança v${__APP_VERSION__}</p>
  </section>`;
  const f = app.querySelector<HTMLFormElement>('#cfg')!;
  f.addEventListener('input', () => {
    const d = new FormData(f);
    config.tema = d.get('tema') as any;
    config.fonte = Number(d.get('fonte'));
    config.velocidade = Number(d.get('velocidade'));
    config.repetir = d.get('repetir') === 'on';
    config.demo3d = d.get('demo3d') === 'on';
    config.idioma = d.get('idioma') as any;
    config.inicial = d.get('inicial') as any;
    salvar();
  });
  app.querySelector('#limpar')!.addEventListener('click', () => { if (confirm('Apagar favoritos e histórico?')) limparDados(); });
}

declare const __APP_VERSION__: string;

function marcarTab(t: string): void {
  document.querySelectorAll<HTMLElement>('.tabbar a').forEach(a => a.classList.toggle('on', a.dataset.tab === t));
}

/* ---------- roteador ---------- */
let primeira = true;
async function rota(): Promise<void> {
  const h = location.hash.replace(/^#\/?/, '').split('/');
  if (primeira && !h[0] && config.inicial) { primeira = false; location.hash = `#/${config.inicial}`; return; }
  primeira = false;
  pararDemo(); pararDemo = () => {};
  window.scrollTo(0, 0);
  if (h[0] === 'passo' && h[1] && h[2]) await telaPasso(h[1] as ModalidadeId, h[2]);
  else if (h[0] === 'bale' || h[0] === 'jazz' || h[0] === 'contemporaneo') await telaModalidade(h[0]);
  else if (h[0] === 'favoritos') await telaFavoritos();
  else if (h[0] === 'config') telaConfig();
  else if (h[0] === 'auditoria3d') {
    // usado só por scripts/auditar-3d.mjs (não há link no app)
    app.innerHTML = '<div style="width:400px;height:400px;position:relative" id="aud3d"></div>';
    const { auditar3d } = await import('./needinha/auditoria');
    if (h[1] === 'foto') { const { fotoPasso } = await import('./needinha/auditoria'); (window as unknown as { __foto?: unknown }).__foto = (m: string, id: string, f: number, y?: number) => fotoPasso(document.getElementById('aud3d')!, m as ModalidadeId, id, f, y); }
    else (window as unknown as { __aud3d?: unknown }).__aud3d = await auditar3d(Number(h[1] || 1), document.getElementById('aud3d')!);
  }
  else if (h[0] === 'needinha') { marcarTab('inicio'); app.innerHTML = '<div class="carregando-tela">Chamando a Needinha…</div>'; const { telaNeedinha } = await import('./needinha/pagina'); pararDemo = telaNeedinha(app); }
  else await telaInicio();
  app.focus({ preventScroll: true });
}
document.getElementById('btn-config')!.addEventListener('click', () => { location.hash = '#/config'; });
window.addEventListener('hashchange', rota);
rota();
