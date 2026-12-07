// Helper de autoria do catálogo.
// P(id, nome, pt, pron, nivel, cat, desc, fases, tecnica, erros, extra)
//  - fases: ["Título: texto", ...]  (preparação → execução → finalização)
//  - extra: { sin: [...], dif: '...', f: ['chave-fonte', ...] }
export const N = { I: 'iniciante', M: 'intermediário', A: 'avançado' };

export function P(id, nome, pt, pron, nivel, cat, desc, fases = [], tecnica = [], erros = [], extra = {}) {
  return {
    id, nome,
    ...(pt ? { pt } : {}),
    ...(pron ? { pron } : {}),
    nivel: N[nivel] || nivel,
    cat,
    ...(extra.sin?.length ? { sin: extra.sin } : {}),
    desc,
    fases: fases.map(f => {
      const i = f.indexOf(': ');
      return i > 0 ? { t: f.slice(0, i), txt: f.slice(i + 2) } : { t: '', txt: f };
    }),
    tecnica, erros,
    ...(extra.dif ? { dif: extra.dif } : {}),
    fontes: extra.f || [],
    video: null,
    video_escola: null
  };
}
