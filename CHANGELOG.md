# Histórico de versões – NEED Passos de Dança

Cada versão tem uma tag git (`need-vX.Y.Z`). Para voltar a uma versão: `git checkout need-v0.1.0 -- need/`.

## v0.2.0 — auditoria visual dos vídeos
- **Só vídeos conferidos visualmente são publicados.** Cada vídeo do YouTube foi revisado pelos quadros automáticos (~25/50/75% do vídeo) e comparado com a ficha técnica do passo. Os vereditos ficam em `data/auditoria-visual.json` e o relatório em `audit/videos.md`.
  - ✅ 134 vídeos publicados: balé 80/123, jazz 37/60, contemporâneo 17/51.
  - ⚠️ 43 duvidosos e ❌ 13 errados (ex.: entrechat trois mostrava entrechat quatre; hip roll era bachata; paddle turn era sapateado). Esses passos mostram "Vídeo em breve" e mantêm a explicação por fases.
  - Substituições: as posições de pés e de braços passaram a usar o glossário oficial do Royal Ballet, e o pirouette à la seconde também.
- O player agora só toca vídeos com status `ok`.
- `npm run validate`: confere se o vídeo foi revisado, se continua no ar e incorporável, e se não há vídeos repetidos.
- `audit/higgsfield/README.md`: plano de produção dos professores animados (Kling), com custos, piloto e controle de qualidade. Está bloqueado por falta de créditos.
- Removidas as ferramentas que não funcionavam neste ambiente (storyboard e assistir).

## v0.1.1 — logo oficial da escola
- Logo oficial **Nadia Essada Escola de Dança** (fonte: site da escola) aplicado no topo, na tela inicial, no rodapé e em Configurações › Sobre a escola. Em temas escuros, o logo fica sobre uma placa branca para manter a legibilidade.
- Ícones do app (PWA, favicon, apple-touch) refeitos a partir do logo oficial.
- Auditoria do catálogo (Wikipedia/ABT: 97–100%) e passos adicionados em jazz e contemporâneo; curadoria automática de vídeos (scripts/curate-videos.mjs) e pacote de produção Higgsfield/Kling (em andamento).

## v0.1.0
- Base do app PWA (Vite + TypeScript, sem framework, ~17 KB gzip).
- Identidade visual da Nadia Essada Escola de Dança (verde #6AA326, Montserrat/Poppins, tema "Espetáculo" roxo NEED).
- Três professores ilustrados (Balé, Jazz, Contemporâneo) com figurino próprio.
- Catálogo inicial: 123 passos de Balé, 55 de Jazz, 44 de Contemporâneo, cada um com ficha técnica (descrição didática, fases, pontos técnicos, erros comuns, "não confunda" e fontes).
- Busca sem acento e tolerante a erros (Fuse.js), filtros por nível/categoria, favoritos, recentes, compartilhar.
- Configurações: tema, tamanho do texto, velocidade e repetição do vídeo, idioma dos nomes, tela inicial.
