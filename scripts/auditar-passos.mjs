// Auditoria permanente dos passos — roda a cada build (npm run auditar) e no CI.
// Confere, para CADA passo:
//   1. é real: nome/sinônimo nas listas de referência (glossários) e fontes citadas;
//   2. está completo: descrição, ≥3 fases, pontos técnicos, erros comuns;
//   3. a animação faz o que a descrição diz (regras por palavra-chave, medidas no motor real);
//   4. a física é plausível (nada abaixo do chão, articulações dentro dos limites, sem NaN);
//   5. a conferência visual (animação × vídeo de referência × fases) está carimbada e atual (hash).
// ❌ = erro (o build falha)   ⚠️ = aviso (precisa de atenção, não bloqueia)   ✅ = ok
//
// Uso:
//   node --experimental-strip-types scripts/auditar-passos.mjs
//   node --experimental-strip-types scripts/auditar-passos.mjs --aprovar bale            (carimba todos da modalidade)
//   node --experimental-strip-types scripts/auditar-passos.mjs --aprovar jazz/jazz-walk,jazz/chasse --por "Prof. Fulana"
//   node --experimental-strip-types scripts/auditar-passos.mjs --corrigir jazz/jazz-walk --nota "braços errados"
//   node --experimental-strip-types scripts/auditar-passos.mjs --isentar bale/en-dehors:giro --motivo "verbete de direção; não é um giro"
import fs from 'node:fs';
import path from 'node:path';
import url from 'node:url';
import crypto from 'node:crypto';
import { Linha } from '../src/boneco.ts';

const raiz = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '..');
const MODS = ['bale', 'jazz', 'contemporaneo'];
const NOME_MOD = { bale: 'Balé', jazz: 'Jazz', contemporaneo: 'Contemporâneo' };
const ler = f => JSON.parse(fs.readFileSync(path.join(raiz, f), 'utf8'));
const sem = s => (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
const ARQ_CARIMBO = 'data/auditoria-animacoes.json';
const carimbos = fs.existsSync(path.join(raiz, ARQ_CARIMBO)) ? ler(ARQ_CARIMBO) : {};
const videos = ler('data/videos.json'), visual = ler('data/auditoria-visual.json');

const REFS = {
  bale: [...ler('audit/referencias/bale-wikipedia.json').termos, ...ler('audit/referencias/bale-abt.json').termos, ...ler('audit/referencias/bale-complementar.json').termos],
  jazz: ler('audit/referencias/jazz-checklist.json').termos,
  contemporaneo: ler('audit/referencias/contemporaneo-checklist.json').termos
};
const geral = ler('audit/referencias/danca-geral-wikipedia.json').termos || [];
const termosRef = Object.fromEntries(MODS.map(m => [m, [...REFS[m], ...geral].map(t => sem(/^[^,]+, [^,]+$/.test(t) ? t.split(', ').reverse().join(' ') : t)).filter(t => t.length > 2)]));

export const hashPasso = p => crypto.createHash('sha1').update(JSON.stringify({ anim: p.anim, fases: p.fases })).digest('hex').slice(0, 12);

/* ---------- medidas da animação (no motor real do app) ---------- */
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
function medir(anim) {
  const l = new Linha(anim);
  const M = { fases: new Set(), air: 0, minY: Infinity, nan: false, peMax: 0, peAlto: 0, relevé: false, plie: false, retire: false,
    yawMin: Infinity, yawMax: -Infinity, raizMin: Infinity, maoAcimaCabeca: false, maosCintura: false, pesAfastados: 0, pesJuntos: Infinity,
    joelho: [Infinity, -Infinity], pernaAlta: 0, troncoInclina: 0, rolChao: false };
  for (let t = 0; t <= anim.dur + 1e-9; t += 0.05) {
    const e = l.pose(Math.min(t, anim.dur - 1e-6));
    const { p } = l.params(Math.min(t, anim.dur - 1e-6));
    M.fases.add(e.fase);
    const pts = [...e.calcanhar, ...e.meia, ...e.ponta, ...e.mao, ...e.joelho, e.raiz, e.cabeca, ...e.cotovelo];
    for (const v of pts) { if (v.some(x => !Number.isFinite(x))) M.nan = true; M.minY = Math.min(M.minY, v[1]); }
    const air = p.air || 0;
    M.air = Math.max(M.air, air);
    const peY = [0, 1].map(i => Math.min(e.meia[i][1], e.calcanhar[i][1], e.ponta[i][1]));
    const maoNoChao = Math.min(e.mao[0][1], e.mao[1][1]) < 0.08;
    if (!maoNoChao) M.peAlto = Math.max(M.peAlto, Math.min(...peY)); else M.peAltoApoio = Math.max(M.peAltoApoio || 0, Math.min(...peY));
    M.peMax = Math.max(M.peMax, ...e.ponta.map(v => v[1]));
    for (let i = 0; i < 2; i++) {
      // relevé: bola do pé no chão e calcanhar levantado
      if (air < 0.01 && e.meia[i][1] < 0.04 && e.calcanhar[i][1] - e.meia[i][1] > 0.04) M.relevé = true;
      // retiré/passé: ponta do pé na altura do joelho da perna de apoio, joelho de trabalho dobrado
      const outro = e.joelho[1 - i];
      if (e.ponta[i][1] > outro[1] - 0.16 && e.ponta[i][1] < outro[1] + 0.12 && dist(e.ponta[i], outro) < 0.26) M.retire = true;
      // retiré também no ar (pas de chat, ballotté): coxa elevada e joelho bem dobrado
      const L = i ? 'R' : 'L';
      if ((p['p' + L + 'k'] || 0) >= 90 && (p['p' + L + 'h'] || 0) >= 40) M.retire = true;
      M.pernaAlta = Math.max(M.pernaAlta, e.ponta[i][1] - e.raiz[1]);
    }
    for (const k of ['pLk', 'pRk']) { const v = (p[k] || 0) + (p[k[0] + k[1] + 'b'] || 0); M.joelho[0] = Math.min(M.joelho[0], v); M.joelho[1] = Math.max(M.joelho[1], v); }
    // plié: joelho flexionado com o pé apoiado no chão
    for (let i = 0; i < 2; i++) { const L = i ? 'R' : 'L'; if (air < 0.01 && peY[i] < 0.03 && ((p['p' + L + 'b'] || 0) > 15 || (p['p' + L + 'k'] || 0) > 25)) M.plie = true; }
    M.yawMin = Math.min(M.yawMin, p.yaw || 0); M.yawMax = Math.max(M.yawMax, p.yaw || 0);
    M.raizMin = Math.min(M.raizMin, e.raiz[1]);
    if (Math.max(e.mao[0][1], e.mao[1][1]) > e.cabeca[1]) M.maoAcimaCabeca = true;
    if (dist(e.mao[0], e.cintura) < 0.22 && dist(e.mao[1], e.cintura) < 0.22) M.maosCintura = true;
    const dp = Math.hypot(e.meia[0][0] - e.meia[1][0], e.meia[0][2] - e.meia[1][2]);
    const dt = Math.hypot(e.tornozelo[0][0] - e.tornozelo[1][0], e.tornozelo[0][2] - e.tornozelo[1][2]);
    if (air < 0.01 && peY[0] < 0.03 && peY[1] < 0.03) { M.pesAfastados = Math.max(M.pesAfastados, dp); M.pesJuntos = Math.min(M.pesJuntos, dt); }
    M.troncoInclina = Math.max(M.troncoInclina, Math.abs(p.tf || 0) + Math.abs(p.pit || 0) + Math.abs(p.pt || 0), Math.abs(p.tl || 0) + Math.abs(p.rol || 0), 1.5 * Math.abs(p.cf || 0));
  }
  return M;
}

/* ---------- regras descrição → animação ---------- */
// cada regra: [nome, regex no texto das fases/descrição, teste nas medidas, mensagem]
const REGRAS = [
  ['salto', /\b(salte|salta|saltando|saltar|salto|pule|pula|pular|pulo)\b/, M => M.air > 0.04, 'a descrição pede salto, mas a animação não sai do chão'],
  ['relevé', /\b(meia ponta|meia pontas|releve|sous sus|sur les pointes|na ponta dos pes|nas pontas|sobre as pontas)\b/, M => M.relevé || M.air > 0.04, 'a descrição pede meia-ponta/relevé, mas o calcanhar não sobe'],
  ['plié', /\b(plie|joelhos dobrados|dobre os joelhos|flexione os joelhos|joelhos flexionados)\b/, M => M.plie, 'a descrição pede plié, mas os joelhos não dobram com o pé no chão'],
  ['retiré', /\b(retire|ao passe|em passe)\b/, M => M.retire, 'a descrição pede retiré/passé, mas o pé não chega à altura do joelho'],
  ['giro', /\b(gire|girar|girando|gira|giro|giros|pirueta|piruetas|pirouette|tour|tours|meia volta|uma volta|voltas|volta completa|volta inteira)\b(?! (as|os|o|a) (pernas|perna|coxas|coxa|tronco|pes|pe|quadril|cabeca|ombros|bracos|costelas|torax))(?! (para dentro|para fora|levemente))/, M => M.yawMax - M.yawMin >= 150, 'a descrição pede giro, mas o corpo não gira'],
  ['chão', /\b(deite|deitar|deitado|deitada|sente|sentar|sentado|sentada|ajoelhe|ajoelhado|ajoelhada|de joelhos|quatro apoios|rolamento|role|rolar)\b|\b(desca|desce|descer|caia|cai|cair|va|vai|ir|chegue|chegar|ate) (ate |ao |para o |no )?chao\b/, M => M.raizMin < 0.55, 'a descrição pede ir ao chão, mas a pelve não desce'],
  ['braços acima', /\b(bracos em quinta|braco em quinta|acima da cabeca|bracos para cima|braco para cima|bracos em cima|en haut)\b/, M => M.maoAcimaCabeca, 'a descrição pede braço acima da cabeça, mas as mãos não sobem'],
  ['mãos na cintura', /\b(maos na cintura|mao na cintura)\b/, M => M.maosCintura, 'a descrição pede mãos na cintura'],
  ['segunda posição', /\b(segunda posicao|em segunda|a la seconde)\b/, M => M.pesAfastados > 0.22 || M.pernaAlta > -0.75, 'a descrição pede segunda posição/à la seconde, mas as pernas não abrem'],
  ['pés juntos', /\b(pes juntos|pes unidos|pes colados|pernas juntas|pernas unidas)\b/, M => M.pesJuntos < 0.16 || M.air > 0.04, 'a descrição pede pés juntos, mas os pés ficam afastados'],
  ['inclinação', /\b(incline o tronco|inclina o tronco|inclinando o tronco|tronco inclinado|cambre|arqueie|curve o tronco|curvar o tronco|tilt|penche|contracao|contraia|arqueado|arqueada)\b/, M => M.troncoInclina >= 12, 'a descrição pede inclinar/curvar o tronco, mas o tronco fica reto']
];
const NEG = /\b(sem|nao|nunca|evite)\s+(\w+\s+){0,2}$/;
function exige(re, texto) {
  // ignora menções negadas ("sem saltar", "não gire")
  for (const m of texto.matchAll(new RegExp(re.source, 'g'))) if (!NEG.test(texto.slice(Math.max(0, m.index - 25), m.index))) return texto.slice(Math.max(0, m.index - 30), m.index + m[0].length + 20).trim();
  return '';
}

/* ---------- auditoria ---------- */
function auditar(mod) {
  const doc = ler(`public/data/${mod}.json`);
  const vistos = new Map();
  return doc.passos.map(p => {
    const chave = `${mod}/${p.id}`;
    const erros = [], avisos = [];
    // 1. real
    if (vistos.has(sem(p.nome))) erros.push(`nome duplicado de ${vistos.get(sem(p.nome))}`);
    vistos.set(sem(p.nome), p.id);
    const fontes = (p.fontes || []).filter(f => doc.fontes[f]);
    if ((p.fontes || []).length !== fontes.length) erros.push('fonte citada não existe na lista da modalidade');
    if (!fontes.length) erros.push('nenhuma fonte de referência citada');
    else if (fontes.length < 2) avisos.push('só 1 fonte (meta: 2 cruzadas)');
    const alvos = [p.nome, p.id.replace(/-/g, ' '), p.pt, ...(p.sin || [])].map(sem).filter(Boolean);
    const naRef = termosRef[mod].some(t => alvos.some(a => a === t || (t.length > 4 && a.includes(t)) || (a.length > 4 && t.includes(a))));
    if (!naRef) avisos.push('nome não encontrado nas listas de referência (conferir grafia/sinônimo)');
    // 2. completo
    if (!p.desc || p.desc.length < 40) erros.push('descrição didática ausente ou curta');
    if (!p.fases || p.fases.length < 3) erros.push('menos de 3 fases descritas');
    else if (p.fases.some(f => !f.txt || f.txt.length < 18)) erros.push(`fase com explicação curta demais para ensinar («${p.fases.find(f => !f.txt || f.txt.length < 18).txt}»)`);
    if (!(p.tecnica || []).length) avisos.push('sem pontos técnicos');
    if (!(p.erros || []).length) avisos.push('sem erros comuns');
    // 3 e 4. animação
    let hash = null;
    if (!p.anim) erros.push('sem animação');
    else {
      hash = hashPasso(p);
      const M = medir(p.anim);
      if (M.nan) erros.push('animação gera coordenada inválida (NaN)');
      if (M.minY < -0.03) erros.push(`parte do corpo atravessa o chão (${M.minY.toFixed(2)} m)`);
      if (M.peAlto > 1.6) erros.push(`pés altos demais (${M.peAlto.toFixed(2)} m do chão)`);
      if ((M.peAltoApoio || 0) > 2.1) erros.push(`pés altos demais mesmo com apoio das mãos (${M.peAltoApoio.toFixed(2)} m)`);
      if (M.joelho[0] < -8 || M.joelho[1] > 175) erros.push(`joelho fora do limite humano (${M.joelho.map(x => x.toFixed(0)).join('…')}°)`);
      const nf = (p.fases || []).length;
      for (let i = 0; i < nf; i++) if (!M.fases.has(i)) erros.push(`fase ${i + 1} ("${p.fases[i].t}") não aparece na animação`);
      const texto = sem([p.desc, ...(p.fases || []).map(f => f.txt)].join(' '));
      const isentas = carimbos[chave]?.isentar || {};
      for (const [nome, re, ok, msg] of REGRAS) {
        const trecho = exige(re, texto);
        if (trecho && !ok(M) && !isentas[nome]) avisos.push(`${nome}: ${msg} («${trecho}»)`);
      }
    }
    // 5. conferência visual carimbada
    const c = carimbos[chave];
    let conferencia;
    if (!c || !c.v) { conferencia = 'pendente'; avisos.push('conferência visual pendente'); }
    else if (c.v !== 'ok') { conferencia = 'corrigir'; erros.push(`conferência visual reprovou: ${c.nota || 'corrigir'}`); }
    else if (c.hash !== hash) { conferencia = 'reconferir'; avisos.push(`animação/fases mudaram depois da conferência de ${c.data} — reconferir`); }
    else conferencia = 'ok';
    const ref = visual[chave]?.v === 'ok' ? (visual[chave].yt || videos[chave]?.yt) : null;
    return { chave, mod, id: p.id, nome: p.nome, erros, avisos, conferencia, hash, ref };
  });
}

/* ---------- carimbo (conferência humana) ---------- */
const args = process.argv.slice(2);
const arg = k => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const alvo = arg('--aprovar') || arg('--corrigir');
if (alvo) {
  const todos = MODS.flatMap(auditar);
  const sel = alvo.split(',').flatMap(a => a.includes('/') ? todos.filter(r => r.chave === a) : todos.filter(r => r.mod === a));
  if (!sel.length) { console.error('nenhum passo encontrado para', alvo); process.exit(2); }
  const hoje = new Date().toISOString().slice(0, 10);
  for (const r of sel) carimbos[r.chave] = { ...(carimbos[r.chave]?.isentar ? { isentar: carimbos[r.chave].isentar } : {}), v: arg('--aprovar') ? 'ok' : 'corrigir', data: hoje, por: arg('--por') || 'revisão visual', hash: r.hash, ref: r.ref || null, ...(arg('--nota') ? { nota: arg('--nota') } : {}) };
  const ord = Object.fromEntries(Object.keys(carimbos).sort().map(k => [k, carimbos[k]]));
  fs.writeFileSync(path.join(raiz, ARQ_CARIMBO), JSON.stringify(ord, null, 1) + '\n');
  console.log(`${sel.length} passo(s) carimbado(s) como ${arg('--aprovar') ? 'ok' : 'corrigir'}`);
  process.exit(0);
}

// isenção de regra (falso positivo verificado por pessoa): --isentar bale/en-dehors:giro --motivo "texto"
const isen = arg('--isentar');
if (isen) {
  const motivo = arg('--motivo');
  if (!motivo) { console.error('--isentar exige --motivo "por que a regra não se aplica"'); process.exit(2); }
  for (const item of isen.split(',')) {
    const [chave, regra] = item.split(':');
    if (!REGRAS.some(r => r[0] === regra)) { console.error('regra desconhecida:', regra); process.exit(2); }
    carimbos[chave] = { ...(carimbos[chave] || {}), isentar: { ...(carimbos[chave]?.isentar || {}), [regra]: motivo } };
  }
  const ord = Object.fromEntries(Object.keys(carimbos).sort().map(k => [k, carimbos[k]]));
  fs.writeFileSync(path.join(raiz, ARQ_CARIMBO), JSON.stringify(ord, null, 1) + '\n');
  console.log(`isenção registrada: ${isen}`);
  process.exit(0);
}

/* ---------- relatório ---------- */
const res = MODS.flatMap(auditar);
const icone = r => r.erros.length ? '❌' : r.avisos.length ? '⚠️' : '✅';
const conta = (lista, f) => lista.filter(f).length;
let md = `# Auditoria dos passos — ${new Date().toISOString().slice(0, 10)}\n\n` +
  'Gerado por `npm run auditar` (roda em todo build e no CI). Para cada passo confere: **é real** (glossários + fontes), ' +
  '**está completo** (descrição, fases, técnica, erros), **a animação faz o que a descrição diz** (medido no motor do app), ' +
  '**física plausível** e **conferência visual carimbada** (animação × vídeo de referência × fases; volta a pendente se a animação mudar).\n\n' +
  '❌ erro (bloqueia o build) · ⚠️ aviso · ✅ ok\n\n## Resumo\n\n| Modalidade | Passos | ✅ | ⚠️ | ❌ | Conferência visual ok | Pendente/reconferir |\n|---|---|---|---|---|---|---|\n';
for (const m of MODS) {
  const l = res.filter(r => r.mod === m);
  md += `| ${NOME_MOD[m]} | ${l.length} | ${conta(l, r => icone(r) === '✅')} | ${conta(l, r => icone(r) === '⚠️')} | ${conta(l, r => icone(r) === '❌')} | ${conta(l, r => r.conferencia === 'ok')} | ${conta(l, r => r.conferencia === 'pendente' || r.conferencia === 'reconferir')} |\n`;
}
const tipos = {};
for (const r of res) for (const a of [...r.erros, ...r.avisos]) { const k = a.split(/[:(—]/)[0].replace(/fase \d+ .*/, 'fase não aparece na animação').trim(); tipos[k] = (tipos[k] || 0) + 1; }
md += '\n## Ocorrências por tipo\n\n| Ocorrência | Passos |\n|---|---|\n' + Object.entries(tipos).sort((a, b) => b[1] - a[1]).map(([k, n]) => `| ${k} | ${n} |`).join('\n') + '\n';
for (const m of MODS) {
  md += `\n## ${NOME_MOD[m]}\n\n| | Passo | Conferência | Observações |\n|---|---|---|---|\n`;
  for (const r of res.filter(r => r.mod === m)) md += `| ${icone(r)} | ${r.nome} \`${r.id}\` | ${r.conferencia} | ${[...r.erros.map(e => '❌ ' + e), ...r.avisos.map(a => '⚠️ ' + a)].join('<br>') || '—'} |\n`;
}
fs.mkdirSync(path.join(raiz, 'audit'), { recursive: true });
// fontes de referência: quantos passos citam cada uma
md += '\n## Fontes de referência\n\n| Modalidade | Fonte | Passos que citam |\n|---|---|---|\n';
for (const m of MODS) {
  const doc = ler(`public/data/${m}.json`);
  for (const [k, f] of Object.entries(doc.fontes)) md += `| ${NOME_MOD[m]} | [${f.titulo}](${f.url}) | ${doc.passos.filter(p => (p.fontes || []).includes(k)).length} |\n`;
}
fs.writeFileSync(path.join(raiz, 'audit/passos.md'), md);
const nErr = conta(res, r => r.erros.length > 0);
console.log(`auditoria: ${res.length} passos · ✅ ${conta(res, r => icone(r) === '✅')} · ⚠️ ${conta(res, r => icone(r) === '⚠️')} · ❌ ${nErr} · relatório em audit/passos.md`);
if (args.includes('--detalhe')) for (const r of res) if (r.erros.length || (args.includes('--avisos') && r.avisos.length)) console.log(icone(r), r.chave, [...r.erros, ...(args.includes('--avisos') ? r.avisos : [])].join(' | '));
if (nErr) { for (const r of res.filter(r => r.erros.length)) console.error('❌', r.chave, '—', r.erros.join(' | ')); process.exit(1); }
