# Professores animados: produção na Higgsfield (Kling)

Esta pasta tem o pacote para gerar, na Higgsfield, o vídeo de cada professor executando cada passo.

`producao.json` é gerado por `node scripts/higgsfield-pack.mjs`, depois de rodar `npm run data`. Ele contém:

- **`personagens`**: o prompt da folha de personagem (frente, lado e costas) de cada professor:
  - **Balé:** professora de collant rosa, saia de tule, coque e sapatilha de ponta.
  - **Jazz:** professor de regata roxa, calça jazz preta e sapato de jazz.
  - **Contemporâneo:** professora de vestido fluido verde-azulado, descalça.
- **`passos`**: 234 itens. Cada item traz:
  - o prompt de movimento, montado a partir das fases, da técnica e dos erros da ficha didática;
  - o **vídeo de referência aprovado na revisão visual**, quando existe;
  - a pergunta de controle de qualidade.

## Situação atual: bloqueado por créditos

A conta Higgsfield conectada está no **plano gratuito, com 2 créditos**. A análise de vídeo (`video_analysis_create`) respondeu "Out of credits". Por isso nenhum vídeo foi gerado ainda.

Sem créditos, a auditoria dos vídeos do YouTube foi feita de outra forma:

- Revisei os **quadros automáticos** de cada vídeo (`i.ytimg.com/vi/ID/hq1..hq3.jpg`, a cerca de 25, 50 e 75% do vídeo).
- Comparei cada quadro com a ficha técnica do passo.
- Usei `scripts/quadros.cjs` para gerar as folhas de contato.
- Os vereditos ficam em `data/auditoria-visual.json`. **O app só publica vídeos com veredito `ok`.**

## Custos (cotação feita com a ferramenta `estimate_video_cost`)

| Item | Créditos |
|---|---|
| Kling 3.0 Turbo, 5 s, 720p (por passo) | 7,5 |
| 234 passos + 30% de refações | **≈ 2.282** |
| Folhas de personagem (3) | ≈ 12 |
| Análise de qualidade com IA (opcional, 1 por vídeo) | ≈ 3 cada |

O modelo padrão da Higgsfield (seedance 2.5) custa 35 créditos por vídeo, quase 5 vezes mais. Por isso recomendo o Kling 3.0 Turbo.

## Como produzir, quando houver créditos

1. **Piloto: 3 passos por modalidade, cerca de 70 créditos.**
   - Balé: `demi-plie`, `battement-tendu`, `pirouette-en-dehors`.
   - Jazz: `kick-ball-change`, `jazz-square`, `pencil-turn`.
   - Contemporâneo: `contraction` e mais 2 passos com referência aprovada.
2. **Gerar a folha de personagem** de cada professor com o preset `/character-sheet` e o prompt de `personagens`. Aprovar visualmente os figurinos.
3. **Gerar o vídeo de cada passo:**
   - Se o passo tem `referencia_movimento`, usar `motion_control` (Kling 3.0) com `image_id` (a folha do professor) e `motion_video_id` (trecho importado do vídeo de referência). O professor copia o movimento real em vez de "inventar" o passo.
   - Se não tem referência, usar texto para vídeo com `prompt_kling`. Esses vídeos pedem revisão humana obrigatória, de preferência pela professora da escola.
4. **Controle de qualidade:**
   - Rodar `video_analysis_create` no vídeo gerado com a pergunta `controle_qualidade`.
   - Reprovado: refazer uma vez. Se reprovar de novo, deixar "vídeo em breve".
5. **Publicar.** Hospedar o MP4 aprovado fora do app (CDN, YouTube não listado ou GitHub Releases) e colocar a URL em `data/videos.json` → `"escola": "<url>"`. O app passa a mostrar o vídeo do professor no lugar do YouTube.

> Antes do lote completo: aprovar o piloto e o orçamento com a escola. Quando a escola gravar os próprios vídeos, eles têm prioridade sobre os dois tipos.
