# NEED – Passos de Dança

App (PWA) da **Nadia Essada Escola de Dança** (Londrina/PR) para consulta de passos de **Balé Clássico, Jazz e Dança Contemporânea** pelo nome, com vídeo demonstrativo e explicação didática por fases.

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

## Auditoria
Relatórios em `audit/` (cobertura do catálogo e checagem dos vídeos).
