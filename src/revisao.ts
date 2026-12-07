// Página só de desenvolvimento: quadros de cada animação para revisão visual.
// /revisao.html?mod=bale&ids=a,b&n=6&cam=35
// ?ref=1 → compara com os quadros públicos do vídeo de referência (YouTube: capa, 25/50/75%)
//          e com o texto das fases. O vídeo NÃO entra no app; é só gabarito de conferência.
import { Linha, desenhar, enquadrar, quadroEm, marcasChao, type Anim, type Figurino } from './boneco';
import videos from '../data/videos.json';
import auditoria from '../data/auditoria-visual.json';
const q = new URLSearchParams(location.search);
const mod = (q.get('mod') || 'bale') as Figurino;
const n = Number(q.get('n') || 6);
const camFixa = q.get('cam') ? Number(q.get('cam')) : null;
const doc = await (await fetch(`./data/${mod}.json`)).json();
const ids = q.get('ids')?.split(',');
const comRef = q.get('ref') === '1';
const so = q.get('so'); // ok | todos
const refDe = (id: string) => {
  const k = `${mod}/${id}`, a = (auditoria as any)[k], v = (videos as any)[k];
  return { yt: a?.yt || v?.yt, ok: a?.v === 'ok', titulo: a?.titulo || v?.titulo || '', nota: a?.nota || '' };
};
const passos = doc.passos.filter((p: any) => p.anim && (!ids || ids.includes(p.id)) && (!comRef || so === 'todos' || refDe(p.id).ok));
if (comRef) document.head.insertAdjacentHTML('beforeend', `<style>.bloco{border-bottom:3px solid #6aa326;padding:4px 0}.ref{display:flex;gap:4px;align-items:flex-start}.ref img{width:240px;height:180px;object-fit:cover;background:#000}.fx{font-size:11px;max-width:600px;margin:2px 0 0 124px}.fx b{color:#4f7b1c}</style>`);
const r = document.getElementById('r')!;
for (const p of passos) {
  const l = new Linha(p.anim as Anim);
  const cam = { yaw: camFixa ?? p.anim.cam ?? 35, el: 14 };
  const qd = enquadrar(l, cam);
  let h = `<div class="linha"><b>${p.nome}<br><small>${p.id} · cam ${cam.yaw}</small></b>`;
  const ts = q.get('t') ? q.get('t')!.split(';').map(Number) : Array.from({ length: n }, (_, i) => (p.anim.dur * i) / n);
  for (const t of ts) {
    const e = l.pose(t);
    const qe = quadroEm(qd, e, cam);
    h += `<div class="q"><svg viewBox="${qe.x} ${qe.y} ${qe.w} ${qe.h}">${marcasChao(qe, cam)}${desenhar(e, mod, cam, { barra: !!p.anim.barra, centro: qd.centro })}</svg><span>t=${t.toFixed(2)} f${e.fase}</span></div>`;
  }
  h += '</div>';
  if (comRef) {
    const rf = refDe(p.id);
    const imgs = rf.yt ? ['sddefault', 'sd1', 'sd2', 'sd3'].map(x => `<img src="https://i.ytimg.com/vi/${rf.yt}/${x}.jpg" onerror="this.src='https://i.ytimg.com/vi/${rf.yt}/${x.replace('sd', 'hq').replace('hqdefault', 'hqdefault')}.jpg'">`).join('') : '<i>sem vídeo de referência</i>';
    h = `<div class="bloco">${h}<div class="ref"><b style="width:120px">ref ${rf.ok ? '✅' : '⚠️'}<br><small>${rf.titulo.slice(0, 60)}</small></b>${imgs}</div>
      <div class="fx">${(p.fases || []).map((f: any, i: number) => `<div><b>f${i} ${f.t}:</b> ${f.txt}</div>`).join('')}</div></div>`;
  }
  r.insertAdjacentHTML('beforeend', h);
}
document.body.dataset.pronto = '1';
