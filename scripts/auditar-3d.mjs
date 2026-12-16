// Auditoria 3D da Needinha: roda os 234 passos no corpo 3D, em rodadas (cada rodada usa outro ângulo de câmera
// e outros instantes da animação). Uso: npm run build && node scripts/auditar-3d.mjs [primeira] [quantas]
// Gera audit/needinha-3d.md. Sai com erro se alguma rodada encontrar problema.
import { createRequire } from 'node:module';
// playwright: o do projeto, se houver; senão o instalado no sistema
const { chromium } = createRequire(import.meta.url)('playwright');
import { spawn } from 'node:child_process';
import fs from 'node:fs';

const ini = Number(process.argv[2] || 1), qtd = Number(process.argv[3] || 4);
const srv = spawn('npx', ['vite', 'preview', '--port', '4179', '--strictPort', '--bypass-lock'], { stdio: 'ignore' });
// espera o servidor responder (até 30 s)
for (let i = 0; i < 60; i++) { try { if ((await fetch('http://localhost:4179/')).ok) break; } catch {} await new Promise(r => setTimeout(r, 500)); }
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const linhas = [];
let falhou = false;
try {
  for (let r = ini; r < ini + qtd; r++) {
    const p = await b.newPage();
    const erros = [];
    p.on('pageerror', e => erros.push(e.message));
    p.on('console', m => { if (m.type() === 'error') erros.push(m.text()); });
    const t0 = Date.now();
    await p.goto(`http://localhost:4179/#/auditoria3d/${r}`);
    await p.waitForFunction(() => window.__aud3d, null, { timeout: 900000 });
    const res = await p.evaluate(() => window.__aud3d);
    const vista = ['frente', '3/4', 'lado', 'costas'][(r - 1) % 4];
    const n = res.problemas.length + erros.length;
    if (n) falhou = true;
    console.log(`rodada ${r} (vista ${vista}): ${res.passos} passos, ${res.quadros} quadros, ${res.problemas.length} problemas, ${erros.length} erros de página — ${((Date.now() - t0) / 1000).toFixed(0)} s`);
    linhas.push(`## Rodada ${r} — vista ${vista}`, '', `${res.passos} passos · ${res.quadros} quadros · **${n ? `❌ ${n} problema(s)` : '✅ sem problemas'}**`, '');
    for (const x of res.problemas) linhas.push(`- \`${x.passo}\` (t=${x.t}): **${x.regra}** — ${x.detalhe}`);
    for (const e of erros) linhas.push(`- erro de página: ${e}`);
    linhas.push('');
    await p.close();
  }
} finally {
  await b.close(); srv.kill();
}
const cab = `# Auditoria 3D da Needinha\n\nGerado por \`scripts/auditar-3d.mjs\` em ${new Date().toISOString().slice(0, 16).replace('T', ' ')}.\nRegras: mesmos ângulos do protótipo, chão, flutuação, colisões (mão/braço × cabeça, mão × tronco, perna × perna), enquadramento e expressões (séria, alegre, muito feliz).\n\n`;
const arq = 'audit/needinha-3d.md';
const ant = ini > 1 && fs.existsSync(arq) ? fs.readFileSync(arq, 'utf8') : cab;
fs.writeFileSync(arq, ant + linhas.join('\n') + '\n');
process.exit(falhou ? 1 : 0);
