/* Auditoria 3D da Needinha (roda no navegador, chamada por scripts/auditar-3d.mjs).
   Para cada um dos 234 passos, amostra a animação inteira no corpo de criança e confere:
   - mesmos movimentos do protótipo: ângulos de articulação idênticos (comparando direções dos ossos
     do esqueleto adulto auditado com as do esqueleto da Needinha);
   - nada atravessa o chão; no chão quando não está no ar (sem flutuar);
   - mãos e antebraços não entram na cabeça; mãos não entram no tronco; pernas não se atravessam;
   - a câmera do passo enquadra o corpo inteiro (ângulo da rodada: frente, 3/4, lado, costas);
   - expressão sempre séria, alegre ou muito feliz; nenhum valor inválido (NaN). */
import * as THREE from 'three';
import { Linha, ADULTO, CRIANCA, type Anim, type Figurino, type Esqueleto } from '../boneco';
import { Palco3D, expressaoAuto } from './palco';
import { Needinha, folgaPernas } from './personagem';

type V = [number, number, number];
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const len = (a: V) => Math.hypot(a[0], a[1], a[2]);
const dir = (a: V, b: V) => { const d = sub(b, a); const l = len(d) || 1; return [d[0] / l, d[1] / l, d[2] / l] as V; };
const ang = (u: V, v: V) => Math.acos(Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1] + u[2] * v[2]))) * 180 / Math.PI;
function distSeg(p: V, a: V, b: V) {
  const ab = sub(b, a), ap = sub(p, a);
  const t = Math.max(0, Math.min(1, (ap[0] * ab[0] + ap[1] * ab[1] + ap[2] * ab[2]) / ((ab[0] ** 2 + ab[1] ** 2 + ab[2] ** 2) || 1)));
  return len(sub(p, [a[0] + ab[0] * t, a[1] + ab[1] * t, a[2] + ab[2] * t]));
}
// ossos comparados com o protótipo (direção no espaço)
const OSSOS: [keyof Esqueleto, number, keyof Esqueleto, number][] = [
  ['quadril', 0, 'joelho', 0], ['quadril', 1, 'joelho', 1], ['joelho', 0, 'tornozelo', 0], ['joelho', 1, 'tornozelo', 1],
  ['calcanhar', 0, 'ponta', 0], ['calcanhar', 1, 'ponta', 1], ['ombro', 0, 'cotovelo', 0], ['ombro', 1, 'cotovelo', 1],
  ['cotovelo', 0, 'punho', 0], ['cotovelo', 1, 'punho', 1]
];
const pt = (e: Esqueleto, k: keyof Esqueleto, i: number): V => {
  const v = e[k] as unknown;
  return (Array.isArray((v as V[])[0]) ? (v as V[])[i] : v) as V;
};

export interface Problema { passo: string; t: number; regra: string; detalhe: string }

export async function auditar3d(rodada: number, host: HTMLElement): Promise<{ passos: number; quadros: number; problemas: Problema[] }> {
  const VISTA = [0, 35, 90, 180][(rodada - 1) % 4];
  const problemas: Problema[] = [];
  let quadros = 0, total = 0;
  const R = CRIANCA.RAIO_CABECA;
  const neds: Partial<Record<Figurino, Needinha>> = {};
  for (const mod of ['bale', 'jazz', 'contemporaneo'] as Figurino[]) {
    const dados = await fetch(`${import.meta.env.BASE_URL}data/${mod}.json`).then(r => r.json()) as { passos: { id: string; anim?: Anim; fases?: unknown[] }[] };
    for (const p of dados.passos) {
      if (!p.anim) continue;
      total++;
      const id = `${mod}/${p.id}`;
      const A = new Linha(p.anim, ADULTO), C = new Linha(p.anim, CRIANCA);
      const ned = neds[mod] ??= new Needinha(mod);
      const add = (t: number, regra: string, detalhe: string) => { if (problemas.filter(x => x.passo === id && x.regra === regra).length < 1) problemas.push({ passo: id, t: +t.toFixed(2), regra, detalhe }); };
      const n = 48, desloc = ((rodada - 1) * 0.618034) % 1; // cada rodada amostra instantes diferentes (razão áurea: nunca repete)
      for (let i = 0; i < n; i++) {
        const t = Math.min(p.anim.dur - 1e-6, ((i + desloc) / n) * p.anim.dur);
        const ea = A.pose(t), ec = C.pose(t);
        const { p: par } = C.params(t);
        quadros++;
        // 1. mesmos movimentos do protótipo
        for (const [k1, i1, k2, i2] of OSSOS) {
          const d = ang(dir(pt(ea, k1, i1), pt(ea, k2, i2)), dir(pt(ec, k1, i1), pt(ec, k2, i2)));
          if (d > 2) add(t, 'movimento diferente do protótipo', `${String(k1)}→${String(k2)} difere ${d.toFixed(1)}°`);
        }
        const dT = ang(dir(ea.raiz, ea.pescoco), dir(ec.raiz, ec.pescoco)), dH = ang(ea.frenteCabeca as V, ec.frenteCabeca as V);
        if (dT > 2 || dH > 2) add(t, 'movimento diferente do protótipo', `tronco ${dT.toFixed(1)}° / cabeça ${dH.toFixed(1)}°`);
        // 2. valores válidos
        const pts: V[] = [ec.raiz, ec.cabeca, ...ec.mao, ...ec.ponta, ...ec.calcanhar, ...ec.joelho];
        if (pts.some(v => v.some(x => !Number.isFinite(x)))) add(t, 'valor inválido', 'NaN na pose');
        // 3. chão
        const raios: [V, number][] = [[ec.cabeca, R], [ec.mao[0], 0.0124], [ec.mao[1], 0.0124], [ec.joelho[0], 0.028], [ec.joelho[1], 0.028], [ec.raiz, 0.05],
          [ec.calcanhar[0], 0], [ec.calcanhar[1], 0], [ec.ponta[0], 0], [ec.ponta[1], 0], [ec.meia[0], 0], [ec.meia[1], 0], [ec.cotovelo[0], 0.0186], [ec.cotovelo[1], 0.0186]];
        const minY = Math.min(...raios.map(([v, r]) => v[1] - r));
        if (minY < -0.025) add(t, 'atravessa o chão', `${(minY * 100).toFixed(1)} cm abaixo`);
        const noAr = (par.air || 0) > 0.005 || (par.fix || 0) > 0.5;
        if (!noAr && minY > 0.03) add(t, 'flutuando', `${(minY * 100).toFixed(1)} cm acima do chão sem salto`);
        // 4. colisões do corpo
        for (let s = 0; s < 2; s++) {
          const dm = len(sub(ec.mao[s], ec.cabeca));
          if (dm < R * 0.92) add(t, 'mão dentro da cabeça', `${(dm * 100).toFixed(1)} cm do centro`);
          const da = distSeg(ec.cabeca, ec.cotovelo[s], ec.punho[s]);
          if (da < R * 0.8) add(t, 'braço atravessa a cabeça', `${(da * 100).toFixed(1)} cm do centro`);
        }
        // mãos como são DESENHADAS (encostadas na superfície do tronco quando preciso)
        ned.pose(ec, 1 / 30);
        for (let s = 0; s < 2; s++) {
          const dtr = distSeg(ned.maosRender[s].toArray() as V, ec.raiz, ec.pescoco);
          if (dtr < 0.085) add(t, 'mão dentro do tronco', `${(dtr * 100).toFixed(1)} cm do eixo`);
        }
        // pernas como são DESENHADAS (com o afastamento automático)
        const f = folgaPernas(ned.pernasRender);
        if (f.d < 0.045) add(t, 'pernas se atravessam', `${f.nome}: ${(f.d * 100).toFixed(1)} cm entre os eixos`);
        if (ned.saiaGravidade < 0.1) add(t, 'saia contra a gravidade', `barra da saia aponta ${(ned.saiaGravidade).toFixed(2)} (deveria cair)`);
        if (ned.raboInclinacao > 0.42) add(t, 'cabelo instável', `rabo de cavalo inclinado ${ned.raboInclinacao.toFixed(2)} rad`);
        if (ned.correcaoPernas > 0.05) add(t, 'afastamento das pernas grande demais', `${(ned.correcaoPernas * 100).toFixed(1)} cm`);
        for (let s = 0; s < 2; s++) {
          const L = ned.pernasRender[s];
          const dAng = Math.max(ang(dir(ec.quadril[s], ec.joelho[s]), dir(L.quad.toArray() as V, L.jo.toArray() as V)), ang(dir(ec.joelho[s], ec.tornozelo[s]), dir(L.jo.toArray() as V, L.to.toArray() as V)));
          if (dAng > 15) add(t, 'perna desenhada longe do protótipo', `${dAng.toFixed(1)}°`);
        }
        // 5. expressão permitida
        const ex = expressaoAuto(mod, ec.fase, par, t > p.anim.dur - 0.6);
        if (!['seria', 'alegre', 'muitoFeliz'].includes(ex)) add(t, 'expressão fora do combinado', ex);
      }
      // 6. enquadramento real com o palco 3D (sem sala, só a personagem)
      const palco = new Palco3D(host, p.anim, { fig: mod, sala: 'nenhuma' });
      palco.setVista(VISTA);
      for (let i = 0; i < 6; i++) {
        const t = ((i + ((rodada - 1) * 0.618034) % 1) / 6) * p.anim.dur % p.anim.dur;
        palco.seek(t);
        const fora = palco.foraDoQuadro();
        if (fora > 0.02) add(t, 'sai do enquadramento', `${(fora * 100).toFixed(0)}% fora da tela na vista ${VISTA}°`);
      }
      palco.destruir();
      await new Promise(r => setTimeout(r, 0));
    }
  }
  return { passos: total, quadros, problemas };
}

export { THREE };

/** auditoria visual: foto de um passo num instante (fração da duração), na sala do figurino */
export async function fotoPasso(host: HTMLElement, mod: Figurino, id: string, frac: number, yaw?: number): Promise<string> {
  const dados = await fetch(`${import.meta.env.BASE_URL}data/${mod}.json`).then(r => r.json()) as { passos: { id: string; anim?: Anim }[] };
  const p = dados.passos.find(x => x.id === id);
  if (!p?.anim) return '';
  const palco = new Palco3D(host, p.anim, { fig: mod });
  if (yaw != null) palco.setVista(yaw);
  palco.seek(p.anim.dur * frac);
  for (let i = 0; i < 12; i++) palco.render(0.08);
  const url = palco.foto(yaw ?? (p.anim.cam ?? 35), 10);
  palco.destruir();
  return url;
}
