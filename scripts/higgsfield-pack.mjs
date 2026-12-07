// Gera o pacote de produção dos professores (Higgsfield / Kling) a partir das fichas técnicas.
// Saída: audit/higgsfield/producao.json (prompts por passo) e audit/higgsfield/README.md (custos e passos)
import fs from 'node:fs';
import path from 'node:path';
import url from 'node:url';
const raiz = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '..');

const PROF = {
  bale: { nome: 'Professora de Balé', sheet: 'Full-body character sheet of a friendly Brazilian female ballet teacher in her 30s, hair in a neat bun, pink camisole leotard, short pink tulle practice skirt, pink tights, pink pointe shoes; front, side and back views; neutral pose in first position; bright white dance studio with light wood floor, ballet barre and soft green accents (#6AA326); clean even lighting, realistic, consistent identity' },
  jazz: { nome: 'Professor de Jazz', sheet: 'Full-body character sheet of an energetic Brazilian male jazz dance teacher in his 30s, short dark hair, fitted purple tank top (#7B3FE4), black flared jazz pants, black split-sole jazz shoes; front, side and back views; neutral parallel stance; bright white dance studio, light wood floor, soft green accents (#6AA326); clean even lighting, realistic, consistent identity' },
  contemporaneo: { nome: 'Professora de Contemporâneo', sheet: 'Full-body character sheet of a graceful Brazilian female contemporary dance teacher in her 30s, loose wavy hair, flowing teal-green midi dress (#2F9E8F) over a nude leotard, barefoot; front, side and back views; neutral parallel stance; bright white dance studio, light wood floor, soft green accents (#6AA326); clean even lighting, realistic, consistent identity' }
};

const itens = [];
for (const mod of Object.keys(PROF)) {
  const doc = JSON.parse(fs.readFileSync(path.join(raiz, 'public/data', mod + '.json'), 'utf8'));
  for (const p of doc.passos) {
    const v = p.video; // já com o veredito da revisão visual aplicado pelo build-data
    const fases = (p.fases || []).map((f, i) => `${i + 1}) ${f.t}: ${f.txt}`).join(' ');
    itens.push({
      chave: `${mod}/${p.id}`, passo: p.nome, professor: PROF[mod].nome,
      referencia_movimento: v?.status === 'ok' ? `https://www.youtube.com/watch?v=${v.yt}` : null,
      modo: v?.status === 'ok' ? 'motion_control (Kling 3.0) com o vídeo de referência' : 'text-to-video (Kling 3.0 Turbo) a partir da ficha técnica — revisar com mais rigor',
      prompt_kling: `${PROF[mod].nome} (same character as the reference sheet) demonstrates the ${mod === 'bale' ? 'ballet' : mod === 'jazz' ? 'jazz dance' : 'contemporary dance'} step "${p.nome}" slowly and correctly, full body visible, camera static at a 3/4 front angle, bright dance studio. Movement, in order: ${fases} Technique: ${(p.tecnica || []).join(' ')} Avoid: ${(p.erros || []).join(' ')}`,
      controle_qualidade: `Does the dancer perform exactly "${p.nome}" as described: ${p.desc} ${p.dif ? 'It must NOT look like: ' + p.dif : ''} Answer yes/no and list deviations.`
    });
  }
}
fs.writeFileSync(path.join(raiz, 'audit/higgsfield/producao.json'), JSON.stringify({ personagens: PROF, passos: itens }, null, 1));
const comRef = itens.filter(i => i.referencia_movimento).length;
const C = { video: 7.5, analise: 3, sheet: 4 };
console.log(`passos: ${itens.length}, com vídeo de referência aprovado: ${comRef}`);
console.log(`custo estimado (Kling 3.0 Turbo 5s 720p a ${C.video} créditos + 30% refações): ${Math.ceil(itens.length * C.video * 1.3)} créditos`);
