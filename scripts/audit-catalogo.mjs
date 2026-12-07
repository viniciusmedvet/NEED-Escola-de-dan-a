// Auditoria de cobertura: compara o catálogo com as listas de referência e gera audit/catalogo.md
import fs from 'node:fs';
import path from 'node:path';
import url from 'node:url';
const raiz = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '..');
const ref = f => JSON.parse(fs.readFileSync(path.join(raiz, 'audit/referencias', f), 'utf8'));
const dados = m => JSON.parse(fs.readFileSync(path.join(raiz, 'public/data', m + '.json'), 'utf8'));
const sem = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();

// termos dos glossários que não são passos (história, figurino, funções, conceitos gerais)
const NAO_PASSO = new Set(['ballerina', 'ballerino', 'ballet', 'ballet technique', 'balletomane', 'bravura', 'coda', 'corps de ballet', 'coryphee', 'danseur', 'danseur noble', 'danseuse', 'entree', 'entree de ballet', 'etoile', 'grand pas', 'pas de deux', 'pas de trois', 'pas de quatre', 'tights', 'tutu', 'variation', 'virtuoso', 'barre', 'adagio', 'allegro', 'partnering', 'pointe technique', 'pointe work', 'battement', 'batterie', 'battu', 'pas', 'demi', 'double', 'en', 'quatre', 'dessous', 'dessus', 'devant', 'derriere', 'en arriere', 'en avant', 'arriere en', 'avant en', 'cote de', 'croix en', 'en croix', 'cloche en', 'face en', 'pointe en', 'en pointe', 'ouvert ouverte', 'ferme fermee', 'arrondi', 'allonge', 'aplomb', 'ballon', 'pulling up', 'sickle', 'positions of the body', 'positions of the feet', 'positions of the arms', 'mime', 'mazurka mazurek', 'polonaise', 'news information offers', 'learn', 'scafuri', 'hortensia', 'triple runs', 'turnout', 'waltz', 'split', 'tournant en', 'air en l', 'diagonale en', 'derriere', 'porte portee', 'pointes sur les', 'demi pointes sur les', 'face en', 'promenade tour de', 'pieds cinq positions des five postions of the feet', 'bras positions des', 'pas de cheval', 'pas de poisson', 'royale', 'couru', 'piqué turn', 'fouetté jeté', 'ferme fermee', 'ouvert ouverte', 'en diagonale', 'porte portee']); // adjetivos e direções, não passos

function cobertura(mod, termos) {
  const ps = dados(mod).passos;
  const indice = ps.map(p => ({ id: p.id, nome: p.nome, alvos: [p.nome, p.id.replace(/-/g, ' '), p.pt || '', ...(p.sin || [])].map(sem) }));
  const linhas = [];
  let ok = 0, falta = 0, ign = 0;
  for (const t of termos) {
    // "jeté, grand" → "grand jeté"; "dedans, en" → "en dedans"
    const t2 = /^[^,]+, [^,]+$/.test(t) && !/\(/.test(t) ? t.split(', ').reverse().join(' ') : t;
    const n = sem(t2);
    if (!n || NAO_PASSO.has(n)) { ign++; continue; }
    const achou = indice.find(i => i.alvos.some(a => a === n || a.includes(n) || (n.length > 5 && n.includes(a) && a.length > 4)));
    if (achou) { ok++; linhas.push(`| ${t} | ✅ ${achou.nome} |`); }
    else { falta++; linhas.push(`| ${t} | ❌ **faltando** |`); }
  }
  return { ok, falta, ign, linhas, total: ps.length };
}

let md = `# Auditoria do catálogo – ${new Date().toISOString().slice(0, 10)}\n\nCompara cada termo das listas de referência com os passos do app (nome, sinônimos, tradução). Termos que não são passos (figurino, funções, história) são ignorados.\n`;
const grupos = [
  ['bale', 'Balé – Wikipedia (Glossary of ballet)', ref('bale-wikipedia.json').termos],
  ['bale', 'Balé – ABT Ballet Dictionary', ref('bale-abt.json').termos],
  ['jazz', 'Jazz – checklist de vocabulário', ref('jazz-checklist.json').termos],
  ['contemporaneo', 'Contemporâneo – checklist de vocabulário', ref('contemporaneo-checklist.json').termos]
];
const resumo = [];
for (const [mod, titulo, termos] of grupos) {
  const r = cobertura(mod, termos);
  resumo.push(`| ${titulo} | ${r.total} | ${r.ok} | ${r.falta} | ${Math.round(100 * r.ok / (r.ok + r.falta))}% |`);
  md += `\n## ${titulo}\n\nCobertura: **${r.ok}/${r.ok + r.falta}** (${r.ign} termos ignorados por não serem passos)\n\n| Termo de referência | No app |\n|---|---|\n${r.linhas.join('\n')}\n`;
}
md = md.replace('\n## ', `\n## Resumo\n\n| Referência | Passos no app | Cobertos | Faltando | Cobertura |\n|---|---|---|---|---|\n${resumo.join('\n')}\n\n## `);
fs.writeFileSync(path.join(raiz, 'audit/catalogo.md'), md);
console.log(resumo.join('\n'));
