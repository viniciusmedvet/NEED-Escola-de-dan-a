// Curadoria automática de vídeos do YouTube por passo.
// Busca vídeos didáticos, pontua pelo título/canal/duração e grava em data/videos.json.
// status 'ok'  = título nomeia exatamente o passo, é didático e o vídeo é incorporável
// status 'pendente' = candidato duvidoso → revisão humana / análise visual (Higgsfield)
// Uso: node scripts/curate-videos.mjs [modalidade] [--refazer]
import fs from 'node:fs';
import path from 'node:path';
import url from 'node:url';

const raiz = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '..');
const arqVideos = path.join(raiz, 'data/videos.json');
const arqCand = path.join(raiz, 'audit/candidatos.json');
const videos = JSON.parse(fs.readFileSync(arqVideos, 'utf8'));
const candidatos = fs.existsSync(arqCand) ? JSON.parse(fs.readFileSync(arqCand, 'utf8')) : {};
const so = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : null;
const refazer = process.argv.includes('--refazer');

const sem = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
const SUFIXO = { bale: 'ballet', jazz: 'jazz dance', contemporaneo: 'contemporary dance' };
const DIDATICO = /tutorial|how to|technique|tecnica|aula|class|lesson|step by step|passo a passo|explained|dictionary|glossary|beginner|tips|breakdown|demonstration|demo|como fazer|correct/i;
const CANAIS_CONFIAVEIS = /royal opera|royal ballet|american ballet theatre|\babt\b|kathryn morgan|ballet academy|national ballet|paris opera|bolshoi|english national|ballet with|dance with|ballet hub|ballet beautiful|dancetutorials|steezy|broadway dance center|dance spirit|graham|limon|horton|marquee|oregon ballet|pacific northwest|houston ballet|san francisco ballet|boston ballet|joffrey|vaganova|rad\b|royal academy of dance/i;

// termos que, se aparecerem sem o nome do passo, indicam confusão
const VIZINHOS = ['assemble', 'sissonne', 'jete', 'glissade', 'changement', 'echappe', 'pas de chat', 'pirouette', 'fouette', 'chaine', 'pique', 'tendu', 'degage', 'frappe', 'fondu', 'developpe', 'grand battement', 'rond de jambe', 'plie', 'releve', 'arabesque', 'attitude', 'cabriole', 'entrechat', 'brise', 'ballonne', 'pas de bourree', 'balance', 'chasse'];

function termoBusca(p) {
  const base = p.nome.replace(/\(.*?\)/g, '').split('/')[0].trim();
  return base;
}

async function buscar(q, tent = 0) {
  try { return await buscar1(q); } catch (e) { if (tent < 3) { await dorme(2000 * (tent + 1)); return buscar(q, tent + 1); } throw e; }
}
async function buscar1(q) {
  const u = `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}&hl=en&gl=US`;
  const r = await fetch(u, { headers: { 'accept-language': 'en-US,en;q=0.9', 'user-agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/124 Safari/537.36' } });
  const h = await r.text();
  const m = h.match(/var ytInitialData = (\{.*?\});<\/script>/s);
  if (!m) return [];
  const data = JSON.parse(m[1]);
  const out = [];
  const visitar = o => {
    if (!o || typeof o !== 'object') return;
    if (o.videoRenderer) {
      const v = o.videoRenderer;
      const dur = v.lengthText?.simpleText || '';
      const seg = dur.split(':').reduce((a, x) => a * 60 + Number(x), 0);
      out.push({ yt: v.videoId, titulo: v.title?.runs?.map(x => x.text).join('') || '', canal: v.ownerText?.runs?.[0]?.text || '', dur: seg });
      return;
    }
    for (const k in o) visitar(o[k]);
  };
  visitar(data);
  return out.slice(0, 15);
}

async function incorporavel(id) {
  const r = await fetch(`https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v=${id}`);
  return r.ok;
}

function pontuar(c, p) {
  const t = sem(c.titulo);
  const nomes = [termoBusca(p), ...(p.sin || [])].map(sem).filter(n => n.length >= 3);
  const principal = sem(termoBusca(p));
  let s = 0; const motivos = [];
  const casaPrincipal = t.includes(principal);
  const casaSin = nomes.some(n => t.includes(n));
  if (casaPrincipal) { s += 50; motivos.push('título contém o nome do passo'); }
  else if (casaSin) { s += 35; motivos.push('título contém sinônimo'); }
  if (DIDATICO.test(c.titulo)) { s += 20; motivos.push('didático'); }
  if (CANAIS_CONFIAVEIS.test(c.canal)) { s += 15; motivos.push('canal de referência'); }
  if (c.dur > 0 && c.dur <= 300) { s += 10; motivos.push('curto'); }
  else if (c.dur > 900) { s -= 20; motivos.push('longo (aula inteira)'); }
  const vizinhos = VIZINHOS.filter(v => t.includes(v) && !principal.includes(v) && !nomes.some(n => n.includes(v)));
  if (vizinhos.length) { s -= 15 * vizinhos.length; motivos.push('cita outros passos: ' + vizinhos.join(', ')); }
  if (/compilation|fail|funny|reaction|vs\b|challenge|tiktok|music for|playlist|piano|song|instrumental|asmr/i.test(c.titulo + ' ' + c.canal)) { s -= 30; motivos.push('não didático'); }
  return { s, motivos, casa: casaPrincipal || casaSin, vizinhos: vizinhos.length };
}

const dorme = ms => new Promise(r => setTimeout(r, ms));

for (const mod of ['bale', 'jazz', 'contemporaneo']) {
  if (so && so !== mod) continue;
  const doc = JSON.parse(fs.readFileSync(path.join(raiz, 'public/data', mod + '.json'), 'utf8'));
  for (const p of doc.passos) {
    const chave = `${mod}/${p.id}`;
    if (!refazer && videos[chave]?.status === 'ok') continue;
    if (!refazer && candidatos[chave]) continue;
    const q = `${termoBusca(p)} ${SUFIXO[mod]} tutorial`;
    let lista = [];
    try { lista = await buscar(q); } catch (e) { console.log('erro busca', chave, e.message); await dorme(3000); continue; }
    const pont = lista.map(c => ({ ...c, ...pontuar(c, p) })).sort((a, b) => b.s - a.s);
    let escolhido = null;
    for (const c of pont.slice(0, 4)) {
      if (await incorporavel(c.yt)) { escolhido = c; break; }
    }
    candidatos[chave] = { busca: q, top: pont.slice(0, 5).map(({ yt, titulo, canal, dur, s, motivos }) => ({ yt, titulo, canal, dur, s, motivos })) };
    if (escolhido) {
      const aprovado = escolhido.casa && escolhido.vizinhos === 0 && escolhido.s >= 70 && escolhido.dur > 0 && escolhido.dur <= 900;
      videos[chave] = { yt: escolhido.yt, titulo: escolhido.titulo, canal: escolhido.canal, dur: escolhido.dur, status: aprovado ? 'ok' : 'pendente', verificacao: aprovado ? 'titulo+canal+incorporavel' : 'revisar', ...(videos[chave]?.escola ? { escola: videos[chave].escola } : {}) };
    }
    console.log(`${videos[chave]?.status === 'ok' ? '✅' : '⚠️ '} ${chave} → ${escolhido ? escolhido.titulo + ' [' + escolhido.canal + '] s=' + escolhido.s : 'nada'}`);
    fs.writeFileSync(arqVideos, JSON.stringify(videos, null, 1));
    fs.writeFileSync(arqCand, JSON.stringify(candidatos, null, 1));
    await dorme(700);
  }
}
