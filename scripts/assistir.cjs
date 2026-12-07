// "Assiste" vídeos do YouTube pelo player incorporado (headless) e gera uma folha de quadros
// para checagem visual do movimento. Uso: node scripts/assistir.cjs <saida-dir> <id1:ini:fim> [id2...]
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const [dir, ...alvos] = process.argv.slice(2);
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  for (const a of alvos) {
    const [id, ini = '0', fimArg] = a.split(':');
    const p = await b.newPage({ viewport: { width: 480, height: 270 } });
    const errs = [];
    try {
      // página com origem própria (o YouTube exige referrer para embeds – erro 153)
      await p.route('https://need.local/**', r => r.fulfill({ contentType: 'text/html', body: `<body style="margin:0"><iframe id="f" width="480" height="270" referrerpolicy="strict-origin-when-cross-origin" allow="autoplay" src="https://www.youtube.com/embed/${id}?autoplay=1&mute=1&controls=0&start=${ini}&rel=0&playsinline=1&origin=https://need.local"></iframe></body>` }));
      await p.goto('https://need.local/', { timeout: 30000 });
      await p.waitForTimeout(5000);
      const fr = p.frames().find(f => f.url().includes('/embed/'));
      await p.mouse.click(240, 135).catch(() => {});
      await p.waitForTimeout(1500);
      const dur = fr ? await fr.evaluate(() => { const v = document.querySelector('video'); return v ? v.duration : 0; }) : 0;
      const fim = Math.min(Number(fimArg || dur || 30), dur || 30);
      const n = 8, frames = [];
      for (let i = 0; i < n; i++) {
        const t = Number(ini) + (fim - Number(ini)) * (i + 0.5) / n;
        if (fr) await fr.evaluate(t => { const v = document.querySelector('video'); if (v) { v.pause(); v.currentTime = t; } document.querySelectorAll('.ytp-chrome-top,.ytp-gradient-top,.ytp-pause-overlay,.ytp-watermark').forEach(e => e.remove()); }, t);
        await p.waitForTimeout(1200);
        frames.push({ t: Math.round(t), png: (await p.screenshot({ type: 'jpeg', quality: 60 })).toString('base64') });
      }
      const html = `<body style="margin:0;background:#111;display:grid;grid-template-columns:repeat(4,240px);gap:2px;font:11px sans-serif;color:#fff">${frames.map(f => `<div style="position:relative"><img src="data:image/jpeg;base64,${f.png}" width=240><span style="position:absolute;left:4px;top:2px;background:#000a;padding:1px 4px">${f.t}s</span></div>`).join('')}</body>`;
      const q = await b.newPage({ viewport: { width: 966, height: 272 } });
      await q.setContent(html); await q.waitForTimeout(200);
      await q.screenshot({ path: path.join(dir, `${id}.jpg`), type: 'jpeg', quality: 70 });
      await q.close();
      console.log(JSON.stringify({ id, dur: Math.round(dur), ok: dur > 0 }));
    } catch (e) { console.log(JSON.stringify({ id, erro: e.message.slice(0, 80) })); }
    await p.close();
  }
  await b.close();
})();
