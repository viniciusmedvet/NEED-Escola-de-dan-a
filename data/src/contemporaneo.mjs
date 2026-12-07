import { P } from './_helper.mjs';
const G = ['wiki-graham', 'wiki-contemp'];
const L = ['wiki-limon', 'wiki-contemp'];
const C = ['wiki-cunningham', 'wiki-contemp'];
const H = ['wiki-horton', 'wiki-contemp'];
const B = ['wiki-contemp'];

export default [
  // ---------------- GRAHAM ----------------
  P('contraction', 'Contraction (contração)', 'contração', '', 'I', 'Técnica Graham',
    'Princípio central da técnica de Martha Graham: na expiração, o abdômen se recolhe e a coluna se curva em um arco côncavo, do cóccix à nuca, com a pélvis encaixada e o peito se esvaziando.',
    ['Preparação: sentado (pernas cruzadas ou solas juntas) ou em pé, coluna alta.', 'Execução: expire e puxe o abdômen para dentro, curvando a coluna de baixo para cima, a pélvis vai para a frente e para baixo; o olhar segue a curva.', 'Finalização: mantenha a contração com sensação de oposição (a cabeça "puxa" para cima enquanto o centro afunda).'],
    ['Nasce da respiração e do centro (abdômen), não dos ombros.', 'A coluna forma um arco contínuo.'],
    ['Só curvar os ombros e a cabeça.', 'Prender a respiração.'],
    { sin: ['contraction', 'contração', 'contract'], dif: 'Release é a fase oposta: a coluna volta a alongar na inspiração.', f: G }),

  P('release', 'Release (liberação)', 'liberação', '', 'I', 'Técnica Graham',
    'Fase de retorno da contração: na inspiração, a coluna se alonga e volta à vertical, vértebra por vértebra, a partir da pélvis.',
    ['Preparação: parta de uma contração.', 'Execução: inspire e desenrole a coluna a partir da pélvis, empilhando as vértebras.', 'Finalização: termine com a coluna alongada e o peito aberto, sem arquear.'],
    ['Movimento sequencial, de baixo para cima.'],
    ['Voltar "em bloco".'],
    { sin: ['release', 'liberação'], dif: 'Não confundir com "release technique", abordagem que busca liberar tensões e usar o peso.', f: G }),

  P('spiral-graham', 'Spiral (espiral)', 'espiral', '', 'M', 'Técnica Graham',
    'Rotação do tronco ao redor do eixo da coluna (cerca de 45°), iniciada na pélvis/costas, com os ombros alinhando-se à diagonal enquanto o quadril permanece de frente.',
    ['Preparação: sentado em quarta posição (Graham) ou em pé, coluna alongada.', 'Execução: gire o tronco a partir da parte de trás da pélvis, subindo pela coluna, até os ombros ficarem na diagonal.', 'Finalização: volte ao centro com controle, mantendo o alongamento.'],
    ['A espiral começa embaixo e sobe (a cabeça é a última).'],
    ['Girar só os ombros.'],
    { sin: ['spiral', 'espiral', 'torção'], f: G }),

  P('bounces', 'Bounces (Graham)', 'quiques', 'báunsis', 'I', 'Técnica Graham',
    'Exercício inicial da aula de Graham: sentado com as solas dos pés juntas, o tronco faz pequenos "quiques" para a frente em direção aos pés, alongando as costas.',
    ['Preparação: sentado com as solas juntas, coluna alta, mãos nos tornozelos.', 'Execução: incline o tronco à frente em três pequenos quiques ritmados, com a coluna alongada.', 'Finalização: volte à vertical e repita.'],
    ['Quiques suaves, sem forçar.'],
    ['Arredondar as costas e forçar o alongamento.'],
    { sin: ['bounces', 'quiques'], f: G }),

  P('breathings', 'Breathings (respirações)', 'respirações', 'brídings', 'I', 'Técnica Graham',
    'Exercício sentado em que a coluna se expande na inspiração e se contrai levemente na expiração, conectando respiração e movimento.',
    ['Preparação: sentado com as solas juntas.', 'Execução: inspire expandindo as costas, expire com uma leve contração.', 'Finalização: repita em ritmo lento.'],
    [], [],
    { sin: ['breathings', 'respiração'], f: G }),

  P('graham-fourth', 'Quarta posição sentada (Graham)', 'sitting fourth', '', 'M', 'Técnica Graham',
    'Posição sentada típica de Graham: uma perna dobrada à frente e a outra dobrada para trás, base para espirais e contrações.',
    ['Preparação: sente-se de lado.', 'Execução: dobre a perna da frente com o joelho apontando para a frente e a de trás com o pé para trás.', 'Finalização: coluna alta, quadril o mais nivelado possível.'],
    [], [],
    { sin: ['sitting fourth', 'graham fourth', 'quarta sentada'], f: G }),

  P('pleadings', 'Pleadings', 'súplicas', 'plídings', 'A', 'Técnica Graham',
    'Exercício de joelhos em que contrações profundas levam o tronco para trás e para a frente, com os braços estendidos em súplica.',
    ['Preparação: de joelhos, coluna alta.', 'Execução: faça uma contração profunda deixando o tronco ir para trás, braços à frente.', 'Finalização: libere e volte à vertical.'],
    [], [],
    { sin: ['pleadings'], f: G }),

  P('graham-fall', 'Queda de Graham (back fall)', 'queda para trás', '', 'A', 'Técnica Graham',
    'Queda controlada para trás iniciada por uma contração: o corpo desce em espiral sobre a lateral da coxa até o chão, sem impacto.',
    ['Preparação: de joelhos ou em pé.', 'Execução: contraia, gire levemente e desça apoiando a lateral da coxa, depois o quadril e as costas.', 'Finalização: chegue ao chão em contração e volte pelo mesmo caminho.'],
    ['Descida sequencial e macia.'],
    ['Cair sentado de uma vez.'],
    { sin: ['back fall', 'graham fall', 'queda'], f: G }),

  P('prances', 'Prances (Graham)', 'saltitos', 'prénsis', 'I', 'Técnica Graham',
    'Exercício de travessia em que os pés trocam rapidamente pela meia-ponta, com os joelhos subindo alternadamente, como um cavalo empinando.',
    ['Preparação: em pé, paralelo.', 'Execução: troque os pés rapidamente passando pela meia-ponta e esticando a ponta no ar.', 'Finalização: desloque-se pela sala mantendo o ritmo.'],
    [], [],
    { sin: ['prances'], f: G }),

  // ---------------- LIMÓN / HUMPHREY ----------------
  P('fall-recovery', 'Fall and recovery (queda e recuperação)', 'queda e recuperação', '', 'I', 'Técnica Limón',
    'Princípio de Doris Humphrey e José Limón: o corpo cede ao peso e "cai" (perde o equilíbrio) e depois se recupera, subindo; o movimento acontece entre esses dois extremos.',
    ['Preparação: em pé, paralelo, corpo relaxado mas alinhado.', 'Execução: deixe o peso do corpo ir para um lado (ou frente) até perder o equilíbrio, usando a gravidade.', 'Finalização: recupere o eixo com um impulso suave, voltando ao ponto de equilíbrio.'],
    ['Respire com o movimento (expirar na queda).', 'Use o peso, não a força.'],
    ['Ficar rígido e com medo de ceder.'],
    { sin: ['fall and recovery', 'queda e recuperação', 'fall', 'recovery'], f: L }),

  P('suspension', 'Suspension (suspensão)', 'suspensão', '', 'M', 'Técnica Limón',
    'Momento em que o corpo fica "suspenso" no ponto mais alto de um movimento (após um swing ou recovery), como se parasse no ar antes de cair.',
    ['Preparação: faça um swing ou recuperação.', 'Execução: no ponto mais alto, sustente o corpo por um instante, com respiração e alongamento.', 'Finalização: deixe cair de novo (fall) ou continue.'],
    [], [],
    { sin: ['suspension', 'suspensão'], f: L }),

  P('rebound', 'Rebound', 'ricochete', 'ribáund', 'M', 'Técnica Limón',
    'Pequeno "quique" de energia que acontece no fim de uma queda ou swing: o corpo ricocheteia naturalmente antes de continuar.',
    ['Preparação: faça uma queda ou swing.', 'Execução: ao chegar no ponto mais baixo, deixe o corpo quicar levemente para cima.', 'Finalização: siga para o próximo movimento.'],
    [], [],
    { sin: ['rebound', 'ricochete'], f: L }),

  P('swing', 'Swing (balanço)', 'balanço', 'suíng', 'I', 'Técnica Limón',
    'Movimento pendular de braços, tronco ou pernas que usa a gravidade: cai, passa pelo ponto mais baixo e sobe do outro lado, com suspensão no alto.',
    ['Preparação: em pé, pés paralelos na largura do quadril, braços em cima.', 'Execução: solte braços e tronco para baixo (dobrando os joelhos) e deixe-os balançar para cima do outro lado.', 'Finalização: suspenda no ponto mais alto e repita.'],
    ['Relaxe e use o peso.'],
    ['Controlar demais e perder o balanço natural.'],
    { sin: ['swing', 'balanço', 'arm swing', 'body swing'], f: L }),

  P('drop-swing', 'Drop swing (queda com balanço)', '', '', 'M', 'Técnica Limón',
    'O tronco "despenca" para a frente a partir da cabeça, com joelhos dobrados, e balança de volta para cima em sequência.',
    ['Preparação: em pé, braços para cima.', 'Execução: solte a cabeça, os braços e o tronco para baixo, dobrando os joelhos.', 'Finalização: suba de volta enrolando a coluna, com balanço.'],
    [], [],
    { sin: ['drop swing', 'drop'], f: L }),

  P('successional', 'Movimento sucessivo (successional)', 'sucessão', '', 'M', 'Técnica Limón',
    'Movimento que percorre o corpo parte por parte, como uma onda (por exemplo, da cabeça aos pés ou do centro às mãos).',
    ['Preparação: corpo relaxado.', 'Execução: inicie o movimento em uma parte e deixe-o passar para a seguinte, em sequência.', 'Finalização: termine na extremidade (mãos ou pés).'],
    [], ['Mover tudo de uma vez.'],
    { sin: ['successional movement', 'sucessivo', 'wave', 'onda'], f: L }),

  // ---------------- CUNNINGHAM ----------------
  P('curve', 'Curve (Cunningham)', 'curva', '', 'I', 'Técnica Cunningham',
    'Flexão da coluna para a frente a partir da parte superior (cabeça, depois torácica), mantendo o quadril alinhado sobre as pernas. Uma das cinco posições básicas das costas de Cunningham (upright, curve, arch, tilt, twist).',
    ['Preparação: em pé, paralelo, coluna "upright".', 'Execução: curve a coluna para a frente começando pela cabeça, até a parte média das costas.', 'Finalização: volte à posição vertical (upright) desenrolando.'],
    ['Só a parte de cima da coluna curva.'],
    ['Dobrar no quadril.'],
    { sin: ['curve', 'curva'], f: C }),

  P('arch', 'Arch (Cunningham)', 'arco', '', 'M', 'Técnica Cunningham',
    'Extensão da parte superior da coluna para cima e para trás, com o peito projetado, mantendo o abdômen ativo.',
    ['Preparação: em pé, upright.', 'Execução: estenda a parte de cima das costas para cima e levemente para trás.', 'Finalização: volte à vertical.'],
    [], ['Arquear a lombar.'],
    { sin: ['arch', 'arco'], f: C }),

  P('tilt', 'Tilt', 'inclinação', '', 'M', 'Técnica Cunningham',
    'Inclinação lateral do tronco em bloco (coluna reta), muitas vezes com a perna oposta subindo para o lado, criando uma linha diagonal.',
    ['Preparação: em pé, peso em uma perna.', 'Execução: incline o tronco reto para o lado enquanto a outra perna sobe para o lado.', 'Finalização: volte ao eixo com controle.'],
    ['Tronco e perna formam uma linha.'],
    ['Curvar o tronco (vira curve lateral).'],
    { sin: ['tilt', 'inclinação lateral', 'tilt jump'], f: C }),

  P('twist', 'Twist (Cunningham)', 'torção', '', 'I', 'Técnica Cunningham',
    'Rotação da coluna ao redor do eixo vertical, com o quadril de frente.',
    ['Preparação: em pé, upright.', 'Execução: gire o tronco para um lado, mantendo o quadril fixo.', 'Finalização: volte ao centro.'],
    [], [],
    { sin: ['twist', 'torção'], dif: 'Semelhante à espiral de Graham, mas com a coluna reta.', f: C }),

  // ---------------- HORTON ----------------
  P('flat-back', 'Flat back', 'costas retas', 'flét bék', 'I', 'Técnica Horton',
    'Tronco inclinado à frente a 90°, costas totalmente retas (paralelas ao chão), braços estendidos na continuação da coluna.',
    ['Preparação: em pé, pés paralelos, braços para cima.', 'Execução: incline o tronco à frente a partir do quadril, mantendo as costas retas, até ficar paralelo ao chão.', 'Finalização: volte à vertical com as costas retas.'],
    ['Coluna alongada da cabeça ao cóccix.'],
    ['Arredondar as costas.'],
    { sin: ['flat back', 'costas retas'], f: H }),

  P('lateral-t', 'Lateral T', 'T lateral', '', 'A', 'Técnica Horton',
    'Equilíbrio em uma perna com o tronco e a outra perna formando uma linha horizontal para o lado (a letra "T" deitada), braços estendidos.',
    ['Preparação: em pé, peso em uma perna.', 'Execução: incline o tronco para o lado enquanto a outra perna sobe para o lado até formar uma linha horizontal.', 'Finalização: volte à vertical com controle.'],
    ['Linha reta da mão ao pé.'],
    ['Deixar o quadril cair.'],
    { sin: ['lateral t', 'lateral', 'T lateral'], f: H }),

  P('coccyx-balance', 'Coccyx balance', 'equilíbrio no cóccix', '', 'M', 'Técnica Horton',
    'Sentado em equilíbrio sobre o cóccix, com as pernas elevadas (dobradas ou esticadas em "V") e os braços estendidos.',
    ['Preparação: sentado, joelhos dobrados.', 'Execução: incline o tronco levemente para trás e eleve as pernas, equilibrando no cóccix.', 'Finalização: estique as pernas em "V" se possível.'],
    ['Abdômen forte, coluna alongada.'],
    [],
    { sin: ['coccyx balance', 'equilíbrio no cóccix'], f: H }),

  P('hinge-contemp', 'Hinge (Horton)', 'dobradiça', 'rindj', 'A', 'Técnica Horton',
    'Inclinação do corpo para trás em linha reta a partir dos joelhos (dobrados), na meia-ponta ou de joelhos, mantendo quadril e tronco alinhados.',
    ['Preparação: em pé na meia-ponta ou ajoelhado.', 'Execução: dobre os joelhos e incline o corpo para trás em bloco.', 'Finalização: volte usando a força das coxas.'],
    [], [],
    { sin: ['hinge', 'dobradiça'], dif: 'Mesmo movimento do hinge do jazz.', f: H }),

  P('fortification', 'Fortification (Horton)', 'fortificação', '', 'A', 'Técnica Horton',
    'Série de exercícios de Lester Horton que combina flat backs, laterais e equilíbrios para fortalecer o corpo.',
    ['Preparação: em pé, paralelo.', 'Execução: alterne flat back, lateral e deep lunge, com braços definidos.', 'Finalização: termine na vertical.'],
    [], [],
    { sin: ['fortification', 'fortificação'], f: H }),

  P('deep-lunge', 'Deep lunge', 'afundo profundo', '', 'I', 'Técnica Horton',
    'Afundo amplo com a perna da frente bem dobrada e a de trás esticada, tronco ereto ou inclinado, alongando o quadril.',
    ['Preparação: em pé.', 'Execução: dê um passo largo e dobre profundamente o joelho da frente.', 'Finalização: tronco ereto e calcanhar de trás no chão (ou elevado).'],
    [], [],
    { sin: ['deep lunge', 'afundo'], f: H }),

  // ---------------- COLUNA E QUALIDADES ----------------
  P('roll-down', 'Roll down (enrolar a coluna)', 'rolar para baixo', 'roul dáun', 'I', 'Coluna e qualidades',
    'A coluna enrola para baixo vértebra por vértebra, começando pela cabeça, até o tronco ficar pendurado à frente das pernas.',
    ['Preparação: em pé, paralelo, joelhos soltos.', 'Execução: solte a cabeça e role a coluna para baixo, vértebra por vértebra.', 'Finalização: fique pendurado com o pescoço solto.'],
    ['Movimento lento e sequencial.'],
    ['Dobrar "em bloco" no quadril.'],
    { sin: ['roll down', 'rolar a coluna'], dif: 'Roll up é o movimento inverso.', f: B }),

  P('roll-up', 'Roll up (desenrolar a coluna)', 'rolar para cima', 'roul âp', 'I', 'Coluna e qualidades',
    'A partir do tronco pendurado, a coluna desenrola de baixo para cima, empilhando as vértebras, e a cabeça é a última a chegar.',
    ['Preparação: tronco pendurado à frente.', 'Execução: empilhe as vértebras a partir da pélvis.', 'Finalização: termine com a cabeça no alto.'],
    [], [],
    { sin: ['roll up', 'desenrolar'], f: B }),

  P('body-wave', 'Body wave (ondulação)', 'onda', '', 'M', 'Coluna e qualidades',
    'Ondulação sequencial da coluna, para a frente ou para o lado, em que cada parte do corpo segue a anterior.',
    ['Preparação: em pé, joelhos soltos.', 'Execução: inicie com a cabeça ou o peito e deixe a onda percorrer o corpo até os joelhos.', 'Finalização: recupere a vertical.'],
    [], [],
    { sin: ['body wave', 'ondulação', 'wave'], f: B }),

  P('collapse', 'Collapse (colapso)', 'colapso', '', 'M', 'Coluna e qualidades',
    'O corpo "desmonta" de repente, perdendo a sustentação muscular de forma controlada (joelhos e tronco cedem juntos), e depois se reorganiza.',
    ['Preparação: em pé.', 'Execução: solte a tensão de uma vez, deixando joelhos e tronco cederem em direção ao chão.', 'Finalização: recupere-se e volte a subir.'],
    ['Soltura, mas com segurança nos joelhos.'],
    [],
    { sin: ['collapse', 'colapso', 'melt'], f: B }),

  P('inversao', 'Inversão (inversion)', 'inversão', '', 'A', 'Coluna e qualidades',
    'Movimento em que o quadril fica acima da cabeça, com apoio de mãos, ombros ou antebraços (ex.: shoulder stand, cartwheel desequilibrado).',
    ['Preparação: aqueça bem punhos e ombros.', 'Execução: apoie as mãos no chão e leve o quadril acima da cabeça.', 'Finalização: desça com controle.'],
    ['Somente sob orientação do professor.'],
    [],
    { sin: ['inversion', 'inversão', 'invert'], f: B }),

  P('off-balance', 'Off-balance (fora do eixo)', 'fora do eixo', '', 'A', 'Coluna e qualidades',
    'Movimento ou giro que acontece com o corpo propositalmente fora do eixo vertical, explorando o desequilíbrio.',
    ['Preparação: em pé.', 'Execução: incline o eixo do corpo e permita que o movimento continue fora do equilíbrio.', 'Finalização: recupere o eixo com segurança.'],
    [], [],
    { sin: ['off balance', 'off-axis', 'fora do eixo'], f: B }),

  // ---------------- GIROS E SALTOS CONTEMPORÂNEOS ----------------
  P('parallel-turn-contemp', 'Giro paralelo (contemporâneo)', 'parallel turn', '', 'M', 'Giros e saltos',
    'Pirueta com as pernas em paralelo e passé paralelo, comum no contemporâneo, muitas vezes com variações de tronco (espiral, tilt).',
    ['Preparação: quarta posição paralela em plié.', 'Execução: suba à meia-ponta com passé paralelo e gire.', 'Finalização: desça em plié.'],
    [], [],
    { sin: ['parallel turn', 'giro paralelo'], f: B }),

  P('spiral-turn', 'Spiral turn', 'giro em espiral', '', 'A', 'Giros e saltos',
    'Giro em que o tronco espiralado conduz o movimento, frequentemente descendo em direção ao chão.',
    ['Preparação: plié.', 'Execução: inicie a espiral no tronco e deixe-a levar o corpo ao giro.', 'Finalização: termine em plié ou descendo ao chão.'],
    [], [],
    { sin: ['spiral turn', 'giro espiral'], f: B }),

  P('tilt-jump', 'Tilt jump (salto inclinado)', 'salto tilt', '', 'A', 'Giros e saltos',
    'Salto em que o tronco inclina para o lado e uma perna sobe lateralmente, formando uma linha diagonal no ar.',
    ['Preparação: passo em plié.', 'Execução: salte inclinando o tronco e subindo a perna lateralmente.', 'Finalização: aterrisse na perna de impulso.'],
    [], [],
    { sin: ['tilt jump', 'tilt leap'], f: B }),

  P('sautes-paralelos', 'Saltos em paralelo', 'jumps in parallel', '', 'I', 'Giros e saltos',
    'Saltos verticais com os pés paralelos, aterrissando em plié com rolamento do pé, base do treino de saltos no contemporâneo.',
    ['Preparação: plié paralelo.', 'Execução: salte esticando pernas e pés.', 'Finalização: aterrisse rolando pela ponta, meio do pé e calcanhar, em plié.'],
    [], [],
    { sin: ['parallel jump', 'saltos paralelos'], f: B }),

  // ---------------- TRABALHO DE CHÃO ----------------
  P('floor-roll', 'Rolamento no chão (log roll)', 'rolamento', '', 'I', 'Trabalho de chão',
    'Rolar pelo chão com o corpo alongado (como um tronco), iniciando pelo quadril ou pelos ombros.',
    ['Preparação: deitado de costas, braços acima da cabeça.', 'Execução: inicie a rotação pelo quadril e role para o lado, mantendo o corpo alongado.', 'Finalização: termine de bruços ou de costas.'],
    [], [],
    { sin: ['log roll', 'rolamento', 'floor roll'], f: B }),

  P('shoulder-roll', 'Shoulder roll (rolamento pelo ombro)', 'rolamento pelo ombro', '', 'M', 'Trabalho de chão',
    'Rolamento diagonal passando por cima de um ombro (não pela cabeça), usado para entrar e sair do chão com segurança.',
    ['Preparação: ajoelhado ou agachado.', 'Execução: apoie o braço e role diagonalmente pelo ombro e pelas costas.', 'Finalização: volte a ficar sentado ou em pé.'],
    ['Cabeça virada para o lado, nunca apoiada.'],
    ['Rolar sobre o pescoço.'],
    { sin: ['shoulder roll', 'rolamento ombro'], f: B }),

  P('spiral-fall', 'Spiral fall (queda em espiral)', 'queda em espiral', '', 'M', 'Trabalho de chão',
    'Queda para o chão em que o corpo espirala, distribuindo o peso pela lateral da perna, quadril e costas.',
    ['Preparação: em pé.', 'Execução: espirale o tronco e desça dobrando os joelhos, apoiando a lateral da perna e o quadril.', 'Finalização: termine deitado e pronto para subir.'],
    [], [],
    { sin: ['spiral fall', 'queda em espiral'], f: B }),

  P('side-fall', 'Queda lateral', 'side fall', '', 'M', 'Trabalho de chão',
    'Queda para o lado em que a perna desliza e o corpo desce em sequência (coxa, quadril, costela, braço).',
    ['Preparação: em pé.', 'Execução: deslize a perna para o lado e desça o corpo lateralmente em sequência.', 'Finalização: termine deitado de lado.'],
    [], [],
    { sin: ['side fall', 'queda lateral'], f: B }),

  P('forward-fall', 'Queda para a frente', 'forward fall', '', 'A', 'Trabalho de chão',
    'Queda para a frente amortecida pelas mãos e braços, descendo em sequência até o chão (como uma flexão controlada).',
    ['Preparação: em pé.', 'Execução: incline-se à frente, apoie as mãos e desça o corpo em sequência.', 'Finalização: termine deitado de bruços.'],
    ['Cotovelos levemente dobrados ao apoiar.'],
    ['Travar os cotovelos.'],
    { sin: ['forward fall', 'queda frente'], f: B }),

  P('knee-drop', 'Knee drop / descida de joelhos', '', '', 'M', 'Trabalho de chão',
    'Descida controlada até os joelhos, com o peso amortecido pelas coxas, sem impacto nos joelhos.',
    ['Preparação: em pé.', 'Execução: dobre os joelhos e desça devagar até tocar o chão com a canela, depois os joelhos.', 'Finalização: fique ajoelhado.'],
    [], ['Cair com impacto nas patelas.'],
    { sin: ['knee drop'], f: B }),

  P('shoulder-stand', 'Shoulder stand (vela)', 'vela', '', 'M', 'Trabalho de chão',
    'Inversão apoiada nos ombros e braços, com o quadril e as pernas elevados para o alto.',
    ['Preparação: deitado de costas.', 'Execução: eleve as pernas e o quadril, apoiando as mãos nas costas.', 'Finalização: desça vértebra por vértebra.'],
    ['Peso nos ombros, não no pescoço.'],
    [],
    { sin: ['shoulder stand', 'vela'], f: B }),

  P('coffee-grinder', 'Coffee grinder (moinho)', 'moedor', '', 'A', 'Trabalho de chão',
    'Movimento de chão vindo das danças urbanas e usado no contemporâneo: com uma mão apoiada no chão, uma perna estendida gira em círculo enquanto o corpo se apoia e passa por cima.',
    ['Preparação: agachado, uma mão no chão.', 'Execução: estique uma perna e gire-a em volta do corpo, saltando com a outra perna e a mão.', 'Finalização: volte à posição agachada.'],
    [], [],
    { sin: ['coffee grinder', 'moinho'], f: B }),

  P('peso-contato', 'Transferência de peso (contato)', 'weight sharing', '', 'M', 'Trabalho de chão',
    'Princípio do contato-improvisação: dois corpos compartilham peso por um ponto de contato, rolando e se apoiando um no outro.',
    ['Preparação: dois dançarinos em contato pelas costas ou ombros.', 'Execução: transfiram o peso aos poucos, escutando o movimento do outro.', 'Finalização: separem-se com controle.'],
    ['Comunicação e segurança acima de tudo.'],
    [],
    { sin: ['contact improvisation', 'contato improvisação', 'weight sharing'], f: ['wiki-ci'] }),
];
