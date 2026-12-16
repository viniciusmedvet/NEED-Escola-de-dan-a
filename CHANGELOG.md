# Histórico de versões – NEED Passos de Dança

Cada versão tem uma tag git (`need-vX.Y.Z`). Para voltar a uma versão: `git checkout need-v0.1.0 -- .` (até a v0.4.1 o app ficava em `need/` no repositório canalespecialistas, que segue como backup).

## v0.7.1 — rosto da Needinha fiel à ilustração
- **Formato do rosto** (`formaRosto`, em `src/needinha/personagem.ts`): rosto redondo com bochechas cheias, maxilar que afina um pouco e testa levemente abaulada.
  - Queixinho com pequena saliência e uma depressão suave acima dele.
  - Entrada entre os olhos (raiz do nariz) e ponte nasal discreta, para dar profundidade.
- **Proporções medidas na ilustração:** olhos na altura do meio do rosto, maiores, afastados e virados para a frente. O nariz e a boca ficaram mais abaixo.
- **Olhos:** cílios pretos grossos com "asinha" e cílios inferiores. A pálpebra não "pesa" mais sobre a íris e a íris mostra um pouco de branco nos cantos.
- **Sem cara de brava:** sobrancelhas em arco suave e simétrico. A expressão "séria" agora é concentrada e serena.
- **Sorriso da ilustração:** largo, mostrando a fileira de dentes de cima, com língua e lábio inferior rosado, nas expressões alegre e muito feliz.
- **Bochechas e nariz:** bochechas maiores e mais rosadas, narizinho delicado com a ponta rosada.
- Cabelo, roupas, orelhas, braços, mãos e corpo foram mantidos, como pedido.
- Auditoria 3D: rodadas 1 a 8 sem problemas (89.856 quadros).

## v0.7.0 — Needinha refeita: corpo de criança, rosto expressivo e auditoria 3D
- **Movimentos idênticos ao protótipo.** A Needinha é o esqueleto do protótipo em escala de criança (`CRIANCA = emEscala(ADULTO, 0,62)`, em `src/boneco.ts`), com a cabeça grande da ilustração (raio de 11,5 cm, o maior que ainda deixa os braços em quinta passarem). Os ângulos de pés, pernas, tronco, braços e cabeça são os mesmos.
- O salto, o deslocamento, os deslizes em cm (costelas, cabeça, ombros) e os volumes de contato com o chão passaram a ser proporcionais ao corpo.
- **Rosto mais fiel à ilustração:**
  - olhos 3D com íris castanha grande, pupila, dois brilhos e linha grossa de cílios;
  - pálpebras que piscam a cada 2 a 5 s e fecham;
  - sobrancelhas que sobem, descem e inclinam;
  - narizinho, bochechas rosadas e boca redesenhada a cada expressão, da boca fechada ao sorriso aberto com dentes e língua.
- **Expressões na dança:** sempre séria (concentrada na execução), alegre (preparação) ou muito feliz (saltos, jazz e finalizações). O motor também tem triste, brava, surpresa e grito, para uso futuro.
- **Roupas refeitas:**
  - balé: tutu de 4 camadas com barra ondulada, cós, sapatilhas com sola, elástico e fitas, e laço maior;
  - jazz: top com tela e alças, calça jogger com cós, cordão e punhos, tênis com cadarço e solado;
  - contemporâneo: saia de tecido que cai com a gravidade nas inversões.
  - Corpo: tronco de criança e mãos com polegar.
- **Correções de física no corpo 3D:**
  - nas posições cruzadas (5ª, sous-sus, détourné), uma perna passa na frente da outra sem atravessar;
  - as mãos na cintura encostam na superfície do tronco;
  - o rabo de cavalo virou uma mola estável.
- **Correções no próprio protótipo** (também valem para o desenho em SVG):
  - a perna que ia da frente para trás "varria" por dentro e atravessava a outra; agora segue o arco mais curto, pela vertical. Isso só vale para esse caso, então o rond de jambe para fora continua igual;
  - o pencil turn agora termina em plié com pés juntos e o charleston começa de pés juntos, como pedem as descrições. Os dois foram reconferidos e carimbados.
- **Auditoria 3D** (`npm run build && npm run auditar:3d`, relatório em `audit/needinha-3d.md`). Cada rodada confere os 234 passos em 48 instantes por passo:
  - mesmos ângulos do protótipo;
  - nada atravessa o chão e nada flutua sem salto;
  - mão e braço não entram na cabeça; mão não entra no tronco; perna não atravessa a outra;
  - correção de perna de no máximo 15°;
  - rabo de cavalo estável e saia caindo com a gravidade;
  - enquadramento da câmera;
  - só expressões permitidas.
  - Rodadas 1 a 4 (frente, 3/4, lado, costas) e 5 a 8 (outros instantes): **0 problemas em 89.856 quadros**. Os problemas encontrados nas rodadas anteriores foram corrigidos e auditados de novo.
- Auditoria visual: prancha com os 234 passos em 3D. Ela revelou a saia "em pé" nas inversões, que foi corrigida e ganhou uma regra automática.
- Folha de modelo atualizada com os 3 figurinos, 8 ângulos do corpo, 4 do rosto e as 3 expressões.

## v0.6.0 — Needinha em 3D apresentando os passos dentro da escola
- **A Needinha, mascote da NEED, agora apresenta os 234 passos em 3D** (three.js/WebGL). Ela usa o mesmo esqueleto e os mesmos quadros-chave auditados (`src/boneco.ts`), então todas as animações continuam valendo.
- **Personagem** (`src/needinha/personagem.ts`, `texturas.ts`), modelada a partir das ilustrações da escola (`referencias/needinha/`):
  - rosto com olhos grandes castanhos com brilho, cílios, bochechas rosadas e sorriso;
  - cabelo com risca no meio e linha do cabelo recortada acima das orelhas;
  - tronco contínuo que acompanha a pelve e o peito.
- **Figurinos:**
  - balé: coque com laço rosa, collant, tutu de tule em 3 camadas, meia e sapatilhas com fitas;
  - jazz: rabo de cavalo com elástico roxo que balança com o movimento, top preto, jogger e tênis;
  - contemporâneo: coque baixo, collant verde-água, saia fluida e pés descalços.
- **Salas da escola** (`src/needinha/salas.ts`), recriadas a partir das fotos (`referencias/escola/`):
  - **Consagro** (balé): frase "Senhor! A ti consagro a minha dança", certificados, porta de madeira, treliça com refletores;
  - **Rosa** (jazz): parede rosa com barras duplas, piso de madeira, cortinas, relógio;
  - **Grande** (contemporâneo): logo NEED com a bailarina, faixa rosa, barras móveis, placas "NEED" e "DANCA".
  - Em todas: piso, ventiladores e espelho de verdade, em que a Needinha aparece refletida.
- **Câmera 360°:** arrastar gira em volta dela e olha de cima ou de baixo; dois dedos aproximam; botões Frente, 3/4, Lado e Costas. Nos passos na barra, a câmera fica do lado livre.
- **Tela "Conheça a Needinha"** (`#/needinha`): giro 360°, troca de figurino e de sala, giro automático e vistas de cima e de baixo.
- **Folha de modelo 3D** (`referencias/needinha/folha-de-modelo-3d.png`): os 3 figurinos em 8 ângulos do corpo e 5 do rosto.
- Os retratos da Needinha substituem os bonecos antigos nos cartões das modalidades.
- **Economia:**
  - o 3D carrega só na tela do passo, em módulo separado;
  - um único contexto WebGL é reaproveitado;
  - em aparelhos modestos, menos pixels e espelho mais leve;
  - a animação para fora da tela;
  - opção nas Configurações para voltar ao desenho em SVG, que também é usado automaticamente sem WebGL.

## v0.5.0 — aplicativo Android que roda inteiro no celular
- **App nativo (APK) com Capacitor 9.** O build web vai empacotado dentro do APK (`android/`). Os 234 passos, as animações, as ilustrações e as fontes ficam no aparelho. Não usa servidor nem internet.
- **Fontes embutidas** (Montserrat e Poppins via `@fontsource`, só o subconjunto latino). O Google Fonts saiu, então nem a versão web depende mais da internet.
- No APK o service worker fica desligado, porque os arquivos já estão no aparelho. Os links externos (site, Instagram, WhatsApp) abrem fora do app.
- **Ícones e tela de abertura** do Android gerados a partir do ícone e do logo da escola (`assets/`, `@capacitor/assets`).
- **Versão única:** o `versionName` e o `versionCode` do APK vêm do `package.json` (0.5.0 → 500).
- **Compilação automática** (`.github/workflows/android.yml`): todo push na main roda o build com a auditoria e compila o APK. Se a versão é nova, cria a release `need-vX.Y.Z` com o APK anexado.
- **Assinatura:** a chave oficial fica fora do repositório (segredos `NEED_KEYSTORE_BASE64` e `NEED_KEYSTORE_PASSWORD`). Sem ela, o APK sai assinado com uma chave de teste.
- A versão web (PWA) continua existindo, para iPhone ou para uso pelo navegador.

## v0.4.2 — repositório próprio
- O app foi migrado para `viniciusmedvet/NEED-Escola-de-dan-a`, com todo o histórico de versões preservado (os commits e as tags `need-v*` vêm do repositório antigo).
- Os arquivos agora ficam na raiz do repositório. O CI da auditoria (`.github/workflows/auditoria.yml`) roda em todo push e pull request.
- Deploy na Vercel (`vercel.json`). O workflow do GitHub Pages não foi trazido.

## v0.4.1 — descrições técnicas completas e fontes verificadas
- **Pesquisa de material técnico:** glossários de escolas e universidades, apostila de educação estadual (Connecticut, NSW), glossário clínico de dança (APTA), livro didático aberto (LibreTexts), livros de referência (Gail Grant, Kraines & Pryor, *The Dance Technique of Lester Horton*) e páginas de técnica.
- **101 passos completados** (`data/src/complementos.mjs`): pontos técnicos e erros comuns escritos para todos os passos que ainda não tinham.
- **Fontes cruzadas verificadas** (`data/fontes-cruzadas.json`): cada fonte só foi associada a um passo depois de conferido o trecho que o define. Os falsos positivos de palavras genéricas foram descartados.
- O relatório `audit/passos.md` ganhou a seção "Fontes de referência", com quantos passos cada fonte sustenta.
- **Auditoria:** 234 passos, ✅ 233, ⚠️ 1, ❌ 0. O único aviso é `contemporaneo/knee-drop`, que tem uma fonte só.
- **Notas honestas:**
  - As citações de Gail Grant em 10 passos de balé vêm do conteúdo conhecido do dicionário, não de texto baixado.
  - Os PDFs brasileiros (Aracati, CAPES) estavam fora do ar (erro 503).
  - O site contemporary-dance.org foi descartado por não ser confiável.

## v0.4.0 — só a professora animada ensina + auditoria permanente
- **YouTube fora do app.** O app não carrega nada do YouTube. Os vídeos viraram gabarito interno, usado junto com a descrição técnica para conferir e corrigir as animações.
- **Legenda didática sincronizada:** a tela do passo mostra "Fase: explicação" acompanhando o movimento.
- **Câmera que acompanha** os passos com deslocamento (pas couru, grand jeté, coupé jeté) e chão pontilhado para mostrar o avanço.
- **Comparação animação × vídeo de referência × fases**, passo a passo, nas três modalidades. Correções:
  - primeira posição de braços;
  - pés colados no sous-sus e no bourrée couru;
  - tombé (pé de apoio flutuava);
  - fish dive (atravessava o chão);
  - knee drop (joelho além do limite);
  - pirouette à la seconde;
  - chest pop e isolamento de costelas;
  - contração e release sentados (quase não apareciam);
  - ângulos de câmera de shimmy, Suzie Q, espiral e twist, para o movimento ficar visível.
- 48 explicações de fase reescritas com mais detalhe didático.
- **Auditoria permanente** (`npm run auditar`, dentro do build e no CI `need-auditoria.yml`): confere se cada passo é real, completo, com animação compatível com a descrição e física plausível, e se a conferência humana carimbada (por hash) ainda vale. Resultado: 234 passos, 0 ❌, todos conferidos. Os avisos restantes são de conteúdo (pontos técnicos, erros comuns e segunda fonte).

## v0.3.0 — professores animados (gratuitos, sem Kling)
- **Todos os 234 passos têm demonstração animada completa**: 123 de balé, 60 de jazz e 51 de contemporâneo. Um professor esquemático em 3D, desenhado em SVG no próprio aparelho, executa o passo inteiro, fase por fase, com o figurino da modalidade. Não há custo nem provedor pago, e funciona offline.
- O movimento é descrito por quadros-chave em contagens musicais (`data/src/anim/*.mjs`), com uma pequena linguagem (`_dsl.mjs`): posições de pés e braços, en dehors e paralelo, plié, relevé, giros com spot, saltos, isolamentos (cabeça, ombros, costelas e quadril) e trabalho de chão.
- O motor (`src/boneco.ts`) usa cinemática direta, mantém o pé de apoio plantado ao trocar o peso, apoia o corpo no chão e, nos saltos, eleva o quadril de forma realista.
- **Tela do passo:**
  - a animação é a demonstração principal;
  - controles de tocar/pausar, velocidade (¼, ½, ¾ e 1x) e ângulo (frente, 3/4 e lado);
  - contagem musical;
  - a fase atual fica destacada no "Passo a passo".
- O vídeo real do YouTube (só os verificados) ficou como opção em "Ver vídeo real".
- **Leveza:** os dados completos das três modalidades (textos e animações dos 234 passos) somam cerca de 79 KB (gzip). A animação pausa quando sai da tela ou quando a aba fica oculta, e respeita "reduzir movimento".
- **Revisão:** cada passo foi conferido quadro a quadro com a ficha técnica (`revisao.html`, que só roda em desenvolvimento).
- **Removido:** o plano de produção Higgsfield/Kling (`audit/higgsfield`, `scripts/higgsfield-pack.mjs`), já que agora tudo é feito de forma gratuita.

## v0.2.0 — auditoria visual dos vídeos
- **Só vídeos conferidos visualmente são publicados.** Cada vídeo do YouTube foi revisado pelos quadros automáticos (~25/50/75% do vídeo) e comparado com a ficha técnica do passo. Os vereditos ficam em `data/auditoria-visual.json` e o relatório em `audit/videos.md`.
  - ✅ 134 vídeos publicados: balé 80/123, jazz 37/60, contemporâneo 17/51.
  - ⚠️ 43 duvidosos e ❌ 13 errados (ex.: entrechat trois mostrava entrechat quatre; hip roll era bachata; paddle turn era sapateado). Esses passos mostram "Vídeo em breve" e mantêm a explicação por fases.
  - Substituições: as posições de pés e de braços passaram a usar o glossário oficial do Royal Ballet, e o pirouette à la seconde também.
- O player agora só toca vídeos com status `ok`.
- `npm run validate`: confere se o vídeo foi revisado, se continua no ar e incorporável, e se não há vídeos repetidos.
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
