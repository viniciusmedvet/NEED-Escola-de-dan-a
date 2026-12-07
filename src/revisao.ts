// Página só de desenvolvimento: quadros de cada animação para revisão visual.
// /revisao.html?mod=bale&ids=a,b&n=6&cam=35
import { Linha, desenhar, enquadrar, type Anim, type Figurino } from './boneco';
const q = new URLSearchParams(location.search);
const mod = (q.get('mod') || 'bale') as Figurino;
const n = Number(q.get('n') || 6);
const camFixa = q.get('cam') ? Number(q.get('cam')) : null;
const doc = await (await fetch(`./data/${mod}.json`)).json();
const ids = q.get('ids')?.split(',');
const passos = doc.passos.filter((p: any) => p.anim && (!ids || ids.includes(p.id)));
const r = document.getElementById('r')!;
for (const p of passos) {
  const l = new Linha(p.anim as Anim);
  const cam = { yaw: camFixa ?? p.anim.cam ?? 35, el: 14 };
  const qd = enquadrar(l, cam);
  let h = `<div class="linha"><b>${p.nome}<br><small>${p.id} · cam ${cam.yaw}</small></b>`;
  const ts = q.get('t') ? q.get('t')!.split(';').map(Number) : Array.from({ length: n }, (_, i) => (p.anim.dur * i) / n);
  for (const t of ts) {
    const e = l.pose(t);
    h += `<div class="q"><svg viewBox="${qd.x} ${qd.y} ${qd.w} ${qd.h}">${desenhar(e, mod, cam, { barra: !!p.anim.barra, centro: qd.centro })}</svg><span>t=${t.toFixed(2)} f${e.fase}</span></div>`;
  }
  r.insertAdjacentHTML('beforeend', h + '</div>');
}
document.body.dataset.pronto = '1';
