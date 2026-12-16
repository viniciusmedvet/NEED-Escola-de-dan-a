# NEED – Passos de Dança

App (PWA) da **Nadia Essada Escola de Dança** (Londrina/PR) para consulta de passos de **Balé Clássico, Jazz e Dança Contemporânea** pelo nome, com **demonstração animada do professor da modalidade** (gerada no aparelho, gratuita e offline), explicação didática por fases e legenda sincronizada com o movimento. Repositório: https://github.com/viniciusmedvet/NEED-Escola-de-dan-a (até a v0.4.1 o app ficava na pasta `need/` do repositório canalespecialistas, mantida como backup).

O app não mostra vídeos do YouTube: os vídeos servem só como **gabarito interno** para conferir as animações.

## Rodar
```bash
npm install
npm run data      # monta public/data/*.json a partir de data/src (fichas + animações)
npm run auditar   # auditoria dos 234 passos (roda também dentro do build e no CI)
npm run dev       # desenvolvimento
npm run build     # produção (pasta dist/)
```

## Onde editar
| O quê | Arquivo |
|---|---|
| Passos e fichas técnicas | `data/src/*.mjs` (helper `P(...)` em `_helper.mjs`) |
| Animações | `data/src/anim/*.mjs` |
| Vídeos de referência (internos, não publicados) | `data/videos.json` + vereditos em `data/auditoria-visual.json` |
| Carimbos da conferência das animações | `data/auditoria-animacoes.json` |
| Pontos técnicos e erros comuns complementares | `data/src/complementos.mjs` (só preenchem campos vazios) |
| Fontes cruzadas verificadas por passo | `data/fontes-cruzadas.json` (chaves definidas em `scripts/build-data.mjs`) |
| Cores e fontes | `src/styles/tokens.css` |
| Professores | `public/professores/*.svg` |


## Animações dos passos
- Cada passo tem uma animação em `data/src/anim/<modalidade>.mjs`: quadros-chave em contagens musicais, escritos com a mini-linguagem de `data/src/anim/_dsl.mjs`. O campo `f` marca a fase da ficha (0 preparação, 1 execução, 2 finalização).
- O motor é `src/boneco.ts`: um esqueleto 3D desenhado em SVG, com figurino por modalidade.
- Para revisar, rode `npm run dev` e abra `/revisao.html?mod=bale&ids=plie,assemble&n=8`. A página mostra os quadros de cada passo e só existe em desenvolvimento.
- Para comparar com o gabarito: `/revisao.html?ref=1&so=todos&mod=jazz&ids=chasse,shimmy` mostra, lado a lado, os quadros da animação, os quadros públicos do vídeo de referência e o texto das fases.
- `npm run data` junta as animações aos JSON publicados.

## Auditoria permanente (`npm run auditar`)
Roda a cada `npm run build` e a cada push/PR (`.github/workflows/need-auditoria.yml`). Qualquer ❌ barra o build. O relatório fica em `audit/passos.md`.

Para cada passo, confere:
1. **É real:** o nome consta dos glossários de referência, há fontes citadas (2 ou mais é o ideal) e não há nome repetido.
2. **Está completo:** descrição, no mínimo 3 fases com explicação suficiente, pontos técnicos e erros comuns.
3. **A animação bate com a descrição:** regras por palavra-chave do texto, medidas na pose a cada 0,05 contagem. Exemplos: "salte" exige sair do chão, "relevé" exige calcanhar alto, "plié" exige joelho dobrado, "retiré" exige pé na altura do joelho, "gire" exige rotação, além de chão, braços em quinta, mãos na cintura e segunda posição. Também exige que toda fase escrita apareça na animação.
4. **Física plausível:** nada abaixo do chão, joelho dentro do limite humano, altura dos pés compatível e nenhum valor inválido.
5. **Conferência humana carimbada:** guarda quem conferiu, quando e o *hash* da animação + fases. Se a animação ou o texto mudarem, o passo volta para "reconferir".

Comandos:
```bash
npm run auditar -- --avisos                                     # lista também os avisos
npm run auditar -- --aprovar jazz/chasse --por "Prof. Fulana"   # carimba após conferir
npm run auditar -- --corrigir jazz/chasse --nota "braços errados"  # reprova (vira ❌)
npm run auditar -- --isentar bale/en-dehors:giro --motivo "verbete de direção, não é giro"
```
Uma isenção só vale para a regra citada, exige motivo e fica registrada em `data/auditoria-animacoes.json`.

Outros relatórios em `audit/`: cobertura do catálogo e vídeos de referência.

## Auditoria 3D da Needinha (`npm run auditar:3d`)

Depois do `npm run build`, roda os 234 passos no corpo 3D da Needinha em rodadas de 4 ângulos (frente, 3/4, lado, costas). Confere ângulos iguais ao protótipo, chão, flutuação, colisões, enquadramento, cabelo, saia e expressões. Relatório em `audit/needinha-3d.md`; para outras rodadas: `node scripts/auditar-3d.mjs 5 4`.

## App Android (APK, roda inteiro no celular)

O app é empacotado com [Capacitor](https://capacitorjs.com) e não precisa de internet nem de servidor.

- **Baixar:** página *Releases* do repositório, arquivo `NEED-Passos-vX.Y.Z.apk`. Abra o arquivo no celular e permita "instalar apps desta fonte".
- **Gerar uma versão nova:** suba a versão no `package.json`, registre no `CHANGELOG.md` e faça push na `main`. O workflow `android.yml` roda a auditoria, compila e publica a release `need-vX.Y.Z` com o APK.
- **Local** (precisa de Android SDK e Node 24): `npm run android`, depois `cd android && ./gradlew assembleRelease`.
- **Assinatura:** segredos do GitHub `NEED_KEYSTORE_BASE64` (o arquivo `.jks` em base64) e `NEED_KEYSTORE_PASSWORD`, com o alias `need`. Guarde a chave com cuidado: sem ela, as atualizações exigem desinstalar o app antes.

## Deploy (Vercel, plano gratuito)
`vercel.json` já traz tudo: `npm ci`, `npm run build` (dados → auditoria → tsc → vite) e saída em `dist/`, com `sw.js` sem cache para as atualizações do app chegarem.
- Pelo painel: vercel.com → Add New → Project → importar `viniciusmedvet/NEED-Escola-de-dan-a` (Framework: Vite). Cada push na `main` publica uma versão nova.
- Pela CLI: `npx vercel deploy --prod`.
