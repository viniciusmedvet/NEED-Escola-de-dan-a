// Monta public/data/<modalidade>.json a partir de data/src/*.mjs + data/videos.json
import fs from 'node:fs';
import path from 'node:path';
import url from 'node:url';

const raiz = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '..');
const srcDir = path.join(raiz, 'data/src');
const out = path.join(raiz, 'public/data');
fs.mkdirSync(out, { recursive: true });

const videos = JSON.parse(fs.readFileSync(path.join(raiz, 'data/videos.json'), 'utf8'));
// Revisão visual humana/IA: só é publicado o vídeo com veredito 'ok'. Sem veredito → não publica.
const auditoria = JSON.parse(fs.readFileSync(path.join(raiz, 'data/auditoria-visual.json'), 'utf8'));

const FONTES = {
  bale: {
    abt: { titulo: 'ABT Ballet Dictionary', url: 'https://www.abt.org/explore/learn/ballet-dictionary/' },
    wiki: { titulo: 'Glossary of ballet (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Glossary_of_ballet' },
    grant: { titulo: 'Gail Grant – Technical Manual and Dictionary of Classical Ballet', url: 'https://openlibrary.org/search?q=Technical+Manual+and+Dictionary+of+Classical+Ballet' }
  },
  jazz: {
    kraines: { titulo: 'Kraines & Pryor – Jump into Jazz', url: 'https://openlibrary.org/search?q=Jump+into+Jazz+Kraines' },
    'wiki-jazz': { titulo: 'Jazz dance (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Jazz_dance' },
    'wiki-moves': { titulo: 'Glossary of dance moves (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Glossary_of_dance_moves' }
  },
  contemporaneo: {
    'wiki-graham': { titulo: 'Graham technique (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Graham_technique' },
    'wiki-limon': { titulo: 'José Limón (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Jos%C3%A9_Lim%C3%B3n' },
    'wiki-cunningham': { titulo: 'Merce Cunningham (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Merce_Cunningham' },
    'wiki-horton': { titulo: 'Lester Horton (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Lester_Horton' },
    'wiki-contemp': { titulo: 'Contemporary dance (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Contemporary_dance' },
    'wiki-ci': { titulo: 'Contact improvisation (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Contact_improvisation' }
  }
};

const META = {
  bale: { nome: 'Balé Clássico', slogan: 'Técnica, postura e leveza para todas as idades.', professor: { nome: 'Professora de Balé', figurino: 'collant rosa, saia de tule, meia-calça e sapatilhas de ponta, coque' } },
  jazz: { nome: 'Jazz', slogan: 'Energia, estilo e movimento.', professor: { nome: 'Professor de Jazz', figurino: 'regata roxa, calça jazz preta e tênis de jazz' } },
  contemporaneo: { nome: 'Dança Contemporânea', slogan: 'Expressão, liberdade e conexão.', professor: { nome: 'Professora de Contemporâneo', figurino: 'vestido fluido verde-água e pés descalços' } }
};

let total = 0;
for (const id of Object.keys(META)) {
  const arquivos = fs.readdirSync(srcDir).filter(f => f.startsWith(id === 'bale' ? 'bale' : id) && f.endsWith('.mjs')).sort();
  let passos = [];
  for (const f of arquivos) passos = passos.concat((await import(url.pathToFileURL(path.join(srcDir, f)))).default);
  for (const p of passos) {
    const v = videos[`${id}/${p.id}`];
    const a = auditoria[`${id}/${p.id}`];
    let yt = v ? (({ escola, ...r }) => r)(v) : null;
    if (v?.escola) p.video_escola = v.escola;
    if (a?.yt) yt = { yt: a.yt, titulo: a.titulo, canal: a.canal };
    if (yt?.yt) {
      yt.status = a?.v === 'ok' ? 'ok' : 'pendente';
      yt.verificacao = a ? `visual-quadros: ${a.v} — ${a.nota}` : 'aguardando revisão visual';
      delete yt.dur;
      p.video = yt;
    } else p.video = null;
  }
  const animPath = path.join(srcDir, 'anim', id + '.mjs');
  const anims = fs.existsSync(animPath) ? (await import(url.pathToFileURL(animPath) + '?v=' + Date.now())).default : {};
  for (const p of passos) if (anims[p.id]) p.anim = anims[p.id];
  const doc = { id, ...META[id], fontes: FONTES[id], passos };
  fs.writeFileSync(path.join(out, `${id}.json`), JSON.stringify(doc));
  total += passos.length;
  console.log(`${id}: ${passos.length} passos (${passos.filter(p => p.video?.status === 'ok').length} com vídeo aprovado, ${passos.filter(p => p.anim).length} animados)`);
}
console.log('total', total);
