// Baixa a "storyboard" (folha de quadros-chave) de um vídeo do YouTube para checagem visual.
// Uso: node scripts/storyboard.mjs <videoId> <arquivo-saida.jpg>
import fs from 'node:fs';
const [id, saida] = process.argv.slice(2);
const UA = { 'user-agent': 'Mozilla/5.0 (X11; Linux x86_64) Chrome/124 Safari/537.36', 'accept-language': 'en-US' };
const h = await (await fetch(`https://www.youtube.com/watch?v=${id}&hl=en`, { headers: UA })).text();
const m = h.match(/"playerStoryboardSpecRenderer":\{"spec":"([^"]+)"/);
if (!m) { console.error('sem storyboard'); process.exit(2); }
const spec = m[1].replace(/\\u0026/g, '&').split('|');
const base = spec[0];
// nível mais detalhado disponível com folha única pequena: usa o nível 2 (L2) se houver, senão o último
const niveis = spec.slice(1).map((s, i) => { const [w, hh, n, cols, rows, , nome, sigh] = s.split('#'); return { i, w: +w, h: +hh, n: +n, cols: +cols, rows: +rows, nome, sigh }; });
const nv = niveis.find(x => x.i === 1) || niveis[niveis.length - 1];
const u = base.replace('$L', nv.i).replace('$N', nv.nome.replace('$M', '0')) + '&sigh=' + nv.sigh;
const r = await fetch(u, { headers: UA });
if (!r.ok) { console.error('falha', r.status); process.exit(3); }
fs.writeFileSync(saida, Buffer.from(await r.arrayBuffer()));
console.log(JSON.stringify({ quadros: nv.n, grade: `${nv.cols}x${nv.rows}`, tam: `${nv.w}x${nv.h}` }));
