# P03 · Direção de crescimento com prévia (Code 2, 29/11)

Pedido: "direção de crescimento (E/D/centro; cima/baixo/centro; frente/trás/centro) com prévia" (CONTROLE_EVOLUCAO_PRO, P03; Chefe 29/11). Vem em cima do P02b, que é a prévia da medida.

## Como fica
- **Onde aparece.** Ao digitar Largura, Altura ou Profundidade no painel (Estrutura › Dimensões), ou ao tocar no número no 2D, a prévia mostra "Cresce pra:" com 3 botões. Vale também para as cotas azuis de hoje do módulo escolhido e para a camada 📐.
  - Largura: ◀ Esquerda / ↔ Centro / Direita ▶ (padrão).
  - Altura: ▲ Cima (padrão) / ↕ Centro / ▼ Baixo.
  - Profundidade: Frente (padrão) / Centro / Trás.
- **O padrão é o de hoje.** Sem escolher nada, tudo fica igual:
  - a largura cresce pra direita de quem olha, nas 3 paredes;
  - a altura deixa a base no lugar;
  - a profundidade deixa o fundo no lugar.
- **A escolha não fica guardada.** Vale só pra essa medida; a próxima edição começa no padrão. Também não vai no projeto.
- **Mesma conta na prévia e no ✓.** Uma só função (`desloca`) faz as duas: primeiro o caminho de hoje (`setv`), depois o deslocamento da direção.
  - Largura: `x`. Na parede esquerda o 2D é espelhado e a esquerda é a de quem olha.
  - Altura: `b`.
  - Profundidade: o afastamento da parede (`zo`).
  - A prévia faz isso num clone, sem gravar. O ✓ faz no módulo, no mesmo passo de ↶.
- **Quando não cabe.** A prévia avisa "⚠ Pra esse lado não cabe" se o módulo:
  - entra no vizinho;
  - passa da parede ou do fim da pedra (os mesmos limites de hoje, `limX`);
  - passa do chão ou do teto;
  - entra na parede de trás (afastamento < 0).

  Nesse caso o ✓ não muda nada e avisa. O app nunca muda a medida nem a posição sozinho.
- **A prévia não cobre o campo.** Fica acima do campo e do teclado, com a largura da tela.
- **Na camada 📐:** o módulo escolhido não repete as cotas azuis de hoje (largura, altura, largura interna, "com tamponamento", até o teto). A camada continua com rodapé e internas. A prévia e a direção também valem para as azuis.
- **Alça em cima do número:** quando a bolinha da alça (`data-h`) fica em cima do número da camada, o toque abre a medida de baixo, como a regra de hoje (CAMPO-NUM).

## Testes
- `testP03_DirecaoDeCrescimentoComPreviaNasTresParedesEDesfaz`, ok em 1366 e 430. Cobre:
  - fundo: largura Esquerda e Centro, altura Baixo e Centro, profundidade Trás e Centro;
  - parede esquerda (espelhada) e direita: largura Esquerda e Centro.

  Cada caso confere que a prévia é igual ao resultado (x/w/b/h; na profundidade, o afastamento), o que anda na tela, que nada muda antes do ✓, que ↶ volta bit a bit e que a prévia não cobre o campo. Também confere 2 casos "não cabe" (profundidade Trás sem afastamento; largura Esquerda encostada na parede): a prévia avisa e nada muda.
- `testP02b_…`: a expectativa ganhou a linha "Cresce pra:" e a folga com o lado, com comentário da mudança. Os números são os mesmos.
- `testP02_CamadaDeCotas…`: o total de cotas passou de "mais de 400" para "mais de 200", com comentário (no 430 a camada desenha 242). É porque o módulo escolhido não repete as azuis. O resto da conferência não mudou (0 fora do medidas, 0 em cima, a largura de todo módulo na tela, o 2D de hoje igual).

## Ajuste (29/11, depois do 5a57816d)
- **Na direção de hoje, quando não cabe,** a prévia não diz mais "nada muda". Ela diz: "Escolha outra direção acima; confirmando assim, vale a regra de hoje: o app procura um lugar livre pro módulo ou não aplica". Nesse caso o ✓ vai pelo caminho de sempre, que tenta encaixar (`placeFree`) ou recusa.
- **Na direção escolhida,** continua "nada muda", porque aí quem recusa é o P03.
- **Teste:** caso novo "fundo largura padrão sem lugar".
- **ACHADO, pré-existente e separado** (já estava em a1668500 + ecea8b92, sem a camada): aéreo de 450 em x 1920 numa parede de 2400; largura 550 pelo `setv`.
  - O módulo fica com x 1915, w 550, ou seja, passa da parede (limite 2370).
  - Mesmo assim aparece o aviso "não cabe onde está… Nenhuma medida foi alterada".
  - Pelo campo do painel, o resultado é x 1815 (cabe).
  - O teste não confere essa posição. Foi pro Chefe decidir.
- **Prints** (dpr 2) em `engenharia/evolucao/prints/`:
  - P02a, demo e referência, 1366 e 430;
  - P02b, prévia, 1366;
  - P03, direção no painel, 430.
