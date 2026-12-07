// Folha de quadros para checagem visual: capa + quadros automáticos do YouTube a 25/50/75% do vídeo.
// Uso: node scripts/quadros.cjs <saida.jpg> <rotulo=id> [rotulo=id ...]   (até ~6 vídeos por folha)
const { chromium } = require('playwright');
(async () => {
  const [saida, ...itens] = process.argv.slice(2);
  const linhas = itens.map(x => { const i = x.lastIndexOf('='); return { rot: x.slice(0, i), id: x.slice(i + 1) }; });
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1000, height: 10 + linhas.length * 152 } });
  const html = `<body style="margin:0;background:#111;color:#fff;font:13px sans-serif">${linhas.map(l => `<div style="display:flex;align-items:center;gap:3px;height:150px;margin-bottom:2px"><div style="width:150px;padding:4px;word-break:break-word">${l.rot}</div>${['hqdefault', 'hq1', 'hq2', 'hq3'].map(q => `<img src="https://i.ytimg.com/vi/${l.id}/${q}.jpg" style="width:200px;height:150px;object-fit:cover">`).join('')}</div>`).join('')}</body>`;
  await p.setContent(html, { waitUntil: 'networkidle' });
  await p.screenshot({ path: saida, type: 'jpeg', quality: 72 });
  await b.close();
})();
