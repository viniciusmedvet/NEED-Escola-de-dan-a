// Valida os vídeos publicados (status 'ok') em public/data/*.json:
//  1. cada vídeo aprovado passou por revisão visual (data/auditoria-visual.json);
//  2. o vídeo ainda existe e é incorporável (oEmbed do YouTube);
//  3. não há o mesmo vídeo em passos diferentes, a não ser glossários compartilhados (listados abaixo).
// Uso: npm run validate   (rode depois de npm run data)
import fs from 'node:fs';

const MODS = ['bale', 'jazz', 'contemporaneo'];
// vídeos de glossário que mostram vários passos rotulados (uso compartilhado intencional)
const COMPARTILHADOS = new Set(['1fSa3ESmA1s', 'S5HwZJQ8NuA', 'RGzbXwrtyuA']);
const auditoria = JSON.parse(fs.readFileSync(new URL('../data/auditoria-visual.json', import.meta.url), 'utf8'));

const usados = new Map();
const erros = [];
let n = 0;

async function oembed(id) {
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(`https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v=${id}`);
      return r.status;
    } catch { await new Promise(r => setTimeout(r, 1000 * (i + 1))); }
  }
  return 0;
}

for (const m of MODS) {
  const doc = JSON.parse(fs.readFileSync(new URL(`../public/data/${m}.json`, import.meta.url), 'utf8'));
  for (const p of doc.passos) {
    const v = p.video;
    if (!v || v.status !== 'ok') continue;
    n++;
    const chave = `${m}/${p.id}`;
    if (auditoria[chave]?.v !== 'ok') erros.push(`${chave}: publicado sem revisão visual 'ok'`);
    if (!COMPARTILHADOS.has(v.yt)) {
      if (usados.has(v.yt)) erros.push(`${chave}: vídeo ${v.yt} repetido (também em ${usados.get(v.yt)})`);
      usados.set(v.yt, chave);
    }
    const st = await oembed(v.yt);
    if (st !== 200) erros.push(`${chave}: vídeo ${v.yt} indisponível/não incorporável (HTTP ${st})`);
    process.stdout.write('.');
  }
}
console.log(`\n${n} vídeos publicados verificados.`);
if (erros.length) { console.error(erros.join('\n')); process.exit(1); }
console.log('Tudo certo ✅');
