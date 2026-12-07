// Gera audit/videos.md: veredito da revisão visual de cada passo, por modalidade.
// Uso: node scripts/relatorio-videos.mjs  (depois de npm run data)
import fs from 'node:fs';
const MODS = { bale: 'Balé Clássico', jazz: 'Jazz', contemporaneo: 'Dança Contemporânea' };
const a = JSON.parse(fs.readFileSync(new URL('../data/auditoria-visual.json', import.meta.url), 'utf8'));
const ICONE = { ok: '✅', duvidoso: '⚠️', errado: '❌' };
let md = `# Auditoria dos vídeos (revisão visual)\n\nGerado em ${new Date().toISOString().slice(0, 10)} por \`scripts/relatorio-videos.mjs\`.\n\n` +
  `**Como foi feito:**\n\n` +
  `1. Para cada passo, a curadoria automática (\`scripts/curate-videos.mjs\`) buscou vídeos didáticos no YouTube e pontuou cada um por título, canal, duração e passos vizinhos.\n` +
  `2. Cada vídeo aprovado foi conferido **visualmente**: revisei os quadros automáticos do YouTube (a cerca de 25, 50 e 75% do vídeo) e comparei com a ficha técnica do passo.\n` +
  `3. Só vídeos ✅ são publicados no app. Os vídeos ⚠️ (duvidosos) e ❌ (errados) ficam como "vídeo em breve" até que se encontre uma substituição ou a escola grave o próprio vídeo.\n\n`;
const tot = { ok: 0, duvidoso: 0, errado: 0, sem: 0 };
for (const [m, nome] of Object.entries(MODS)) {
  const doc = JSON.parse(fs.readFileSync(new URL(`../public/data/${m}.json`, import.meta.url), 'utf8'));
  const linhas = doc.passos.map(p => {
    const r = a[`${m}/${p.id}`];
    const v = r?.v; tot[v || 'sem']++;
    const vid = p.video?.yt ? `[${(p.video.titulo || p.video.yt).replace(/\|/g, '/').slice(0, 60)}](https://youtu.be/${p.video.yt})` : '—';
    return `| ${p.nome} | ${v ? ICONE[v] : p.video?.yt ? '⏳ reprovado na triagem automática' : '⏳ sem vídeo candidato'} | ${vid} | ${r?.nota || ''} |`;
  });
  const ok = doc.passos.filter(p => p.video?.status === 'ok').length;
  md += `## ${nome}: ${ok} de ${doc.passos.length} passos com vídeo publicado\n\n| Passo | Veredito | Vídeo | Observação |\n|---|---|---|---|\n${linhas.join('\n')}\n\n`;
}
md += `---\nTotal: ✅ ${tot.ok} · ⚠️ ${tot.duvidoso} · ❌ ${tot.errado} · ⏳ ${tot.sem}\n`;
fs.writeFileSync(new URL('../audit/videos.md', import.meta.url), md);
console.log(tot);
