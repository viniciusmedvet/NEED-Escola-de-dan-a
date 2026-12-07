# NEED – Passos de Dança

App (PWA) da **Nadia Essada Escola de Dança** (Londrina/PR) para consulta de passos de **Balé Clássico, Jazz e Dança Contemporânea** pelo nome, com **demonstração animada do professor da modalidade** (gerada no aparelho, gratuita e offline), explicação didática por fases e, quando verificado, o vídeo real de referência.

## Rodar
```bash
cd need
npm install
npm run data      # monta public/data/*.json a partir de data/src + data/videos.json
npm run dev       # desenvolvimento
npm run build     # produção (pasta dist/)
```

## Onde editar
| O quê | Arquivo |
|---|---|
| Passos e fichas técnicas | `data/src/*.mjs` (helper `P(...)` em `_helper.mjs`) |
| Vídeos de cada passo | `data/videos.json` — chave `modalidade/id` → `{ yt, ini, fim, canal, titulo, status }` |
| Vídeo próprio da escola | `data/videos.json` → campo `escola` com a URL do MP4 (tem prioridade sobre o YouTube) |
| Cores e fontes | `src/styles/tokens.css` |
| Professores | `public/professores/*.svg` |

Vídeos com `status` diferente de `ok` aparecem como "Vídeo em breve" — nunca publicamos um vídeo não auditado.

## Animações dos passos
- Cada passo tem uma animação em `data/src/anim/<modalidade>.mjs`: quadros-chave em contagens musicais, escritos com a mini-linguagem de `data/src/anim/_dsl.mjs`. O campo `f` marca a fase da ficha (0 preparação, 1 execução, 2 finalização).
- O motor é `src/boneco.ts`: um esqueleto 3D desenhado em SVG, com figurino por modalidade.
- Para revisar, rode `npm run dev` e abra `/revisao.html?mod=bale&ids=plie,assemble&n=8`. A página mostra os quadros de cada passo e só existe em desenvolvimento.
- `npm run data` junta as animações aos JSON publicados.

## Auditoria
Relatórios em `audit/` (cobertura do catálogo e checagem dos vídeos).
