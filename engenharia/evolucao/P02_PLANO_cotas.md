# P02 · Cotas reais e editáveis no 2D · plano (Code 2, 28/11)

Começa depois do OK do Code 1 no teste do P01. Fonte única: `medidas(m)` (P01). O alvo visual é o do Adauto em REFERENCIAS.md (1000 / 1120 / 100 / 950 / 460 / 465 / 350 / 595 / 635 / 310).

**Decisão do Chefe (28/11):**
- a cota principal é a da **caixa**;
- linha "N com tamponamento" só quando houver tamponamento (o padrão verde que já existe);
- as internas partem da caixa;
- a planta fica como está.

## O que já existe e fica

As cotas de hoje do `modSvg` continuam iguais e nada é removido:
- azul `mw`/`mh`, editável por `data-q`;
- verde "com tamponamento";
- vãos `vao|i`;
- `mb`, `modGaps`;
- `rpDims`/`runDims`.

Os testes atuais dessas cotas não mudam.

## O que entra: camada "📐 Cotas" (desenho técnico, igual à referência)

- **Liga e desliga:** botão "📐 Cotas" na barra do 2D, que faz parte da "camada" da vista. É preferência de quem olha, não dado do projeto: abrir ou fechar não muda o arquivo.
- **Filtros:**
  - Externas;
  - Internas;
  - Ambiente: o espaço que sobra até a parede, o teto e a pedra, de `livres`.

**Externas** (fora do móvel, linha de cota com traço oblíquo nas pontas):
- em cima: largura da caixa (`ext.caixa.w`);
- à esquerda: altura total, com o texto girado 90°;
- à direita, embaixo: altura do rodapé (`ext.rodape.h`);
- embaixo: largura interna entre as laterais (Σ dos `int[].larg` + divisórias, ou caixa − 2 × espessura);
- "N com tamponamento" (`ext.total.w`) quando `esq`/`dir` > 0.

**Internas** (dentro de cada vão, linha fina clara com traço curto encostado na peça):
- largura livre no alto de cada vão (`int[i].larg`);
- altura livre de cada espaço, numa linha vertical perto da lateral (`int[i].espacos[].alt`, entre base, prateleiras e topo).

**Legibilidade:**
- o número fica ao lado da linha e a linha não atravessa o número;
- quando não cabe, o número sai para fora com uma linha de chamada;
- sem sobreposição: mesmo arranjo de rótulos do `plDeclutter`, com teste de interseção dos textos;
- legível em 375/430 com dpr 2, pela métrica do `cpMet`;
- mm ou cm pela unidade da tela (`medidas.fmt`), sem décimo nas medidas de corte.

**Editável:**
- tocar no número abre a edição pelo caminho de hoje (`openQ`/`setv`; nada de lógica nova de medida);
- antes de confirmar aparece a **prévia** de qual peça se move e para onde: `medidas` do estado simulado num clone, sem gravar, com a peça realçada no 2D;
- confirmar aplica com ↶;
- quando a medida depende da direção (largura ou altura do vão), a escolha de direção é do P03.

## Testes
- **Externas:** a camada mostra exatamente os números do `medidas` (externas, internas, ambiente) no catálogo inteiro e nas demos, em 1366 e 430.
- **Internas:** reprodução da referência do Adauto, módulo 1000 × 1120 com rodapé 100, 1 divisória e prateleiras. Mostra 1000 / 1120 / 100 / 950 / 460 / 465 / 350 / 595 / 635 / 310 (ou o que o modelo do app der para as mesmas medidas, com a conta mostrada).
- **Legibilidade:** nenhum texto sobrepõe outro texto ou uma linha; tamanho mínimo legível em 375/430.
- **Sem escrita:** ligar, desligar e tocar sem confirmar não mudam o `snapState` nem o histórico.
- **Edição:** digitar pela cota com prévia, confirmar e ↶ voltar bit a bit. A peça que se move é a da prévia.
- **Comparação visual:** print lado a lado com a referência (CLAUDE.md §2).

## Decisões do Chefe (28/11, depois do plano)
- **A camada nasce LIGADA.** O Adauto pediu: "mostrar todas as medidas reais" e "permitir ocultar temporariamente".
- **Botão 📐:** oculta e mostra a camada.
- **Filtros:** Todas / Externas / Internas / Só a seleção / Ambiente.
- **Onde a escolha fica guardada:** é preferência do APARELHO (PR), não do projeto. Abrir ou mudar não altera o arquivo.
- **Pra não poluir:**
  - com o módulo pequeno na tela (zoom longe), só as externas aparecem;
  - as internas entram quando há espaço legível, sem sobrepor.
  - A regra é por tamanho na tela, em px de cada vão, com a métrica do `cpMet`.
- As cotas de hoje ficam iguais.

## Entrega P02a · camada 📐 (Code 2, 29/11) · sem a edição pela cota (fica pro P02b)
- **Onde:** último `<script>` do `editor.html` (`cotasDesenha`, `cotasPref`). A camada `<g id="cotas2">` é desenhada depois do `draw()` de hoje e não mexe em nada dele. O teste confere que o 2D sem a camada é o mesmo com ela ligada ou desligada.
- **Números:** todos saem de `medidas(m,{leve:true})`, que pula a fabricação e fica mais rápido. A camada não faz conta de medida própria; a única conta dela é a folga até o módulo de cima, que é a diferença de duas posições.
- **Externas:**
  - largura da caixa em cima;
  - "N com tamponamento" (verde) quando houver tamponamento. Se não couber na linha, fica só o número verde;
  - altura à esquerda, quando não há vizinho à esquerda ou o módulo está escolhido;
  - rodapé à direita, embaixo;
  - largura interna embaixo.
- **Internas:** largura de cada vão no alto e altura de cada espaço (entre base, prateleiras e topo) perto da lateral.
  - Só aparecem com o módulo ≥ 60 px na tela, o vão ≥ 44 px e o espaço ≥ 28 px.
  - O zoom e o arrasto (`setVB`) redesenham a camada no quadro seguinte.
- **Ambiente:** a folga até o teto, ou até o móvel de cima quando houver um. A linha não atravessa outro móvel.
- **Legibilidade:**
  - número com 11 px de tela, ao lado da linha;
  - na vertical, girado e do lado de fora; deitado quando a linha é curta.
- **Sem sobreposição.** As cotas entram por prioridade: externas, depois rodapé e largura interna, depois internas, depois ambiente. Uma cota sai quando o número:
  - bate em texto do 2D de hoje;
  - fica embaixo do selo "Cotas em mm" ou dos botões 🔓 🗑 🧮;
  - sai da área visível;
  - bate em outro número ou na linha de outra cota.

  Antes de sair, a externa tenta 1 ou 2 passos pra fora. A deitada ainda tenta o número a ¼ ou ¾ da linha.
- **Módulos de outra parede** (os de lado na vista do fundo) ficam fora da camada. As cotas deles aparecem na vista da parede deles.
- **Botão 📐** ao lado do Centralizar. Abre: Ocultar/Mostrar, Todas, Externas, Internas, Só a seleção e Ambiente. A escolha fica em `PR.cotas`, preferência do aparelho, e não vai no arquivo nem no histórico.
- **Correção no P01:** `livres.cima` do aéreo pegava `modGaps().pedra`, que é a folga da pedra (embaixo) até o aéreo, e dava 700 na demo. Agora `cima` é até o teto (390). A folga até a pedra ficou em `livres.pedra` (700). Os balcões não mudam (cima = teto, como antes).
- **Referência do Adauto:** módulo 1000 × 1120, esp 25, rodapé 100, divisória no meio, 1 prateleira em cada vão. A camada mostra:
  - 1000 / 1120 / 100 / 950;
  - 1060 com tamponamento;
  - 1580 até o teto;
  - internas 462,5 + 462,5 e 472,5 ×4.

  O app reparte a prateleira por igual no vão. Os 350/595 e 635/310 da ilustração são de exemplo; a posição livre da prateleira no vão não existe hoje. Na divisória: 462,5 + 25 + 462,5 = 950.
- **Testes:**
  - `testP02_CamadaDeCotasMostraOsNumerosDoMedidasSemSobreporNoCatalogoEDemos`: 144 cenas, 156 módulos. Confere:
    - todo número sai do `medidas`;
    - 0 em cima de texto ou linha;
    - 0 menores que 10 px;
    - a largura de todo módulo aparece na tela;
    - o 2D de hoje fica igual.
  - `testP02_ReferenciaDoAdautoFiltrosPreferenciaDoAparelhoESemEscrita`: referência, filtros, ocultar e mostrar, sem escrita no projeto ou histórico, preferência fora do arquivo, "só a seleção" e aéreo 390/700.

## Entrega P02b · tocar no número, com prévia (Code 2, 29/11)
- Os números da camada que dá pra editar têm `data-q`, o mesmo caminho das cotas de hoje, e abrem o `openQ` de sempre:
  - largura da caixa (`mw`);
  - altura (`mh`);
  - largura do vão (`vao|i`), só com divisória: no vão único, a largura vem do módulo;
  - "até o teto" (`mt`), só no aéreo: o balcão fica no chão.
- Tocar no número de outro módulo escolhe esse módulo (como tocar nele).
- **Prévia** (Largura, Altura, Vão), acima do campo, a cada tecla. Diz o que anda e quanto, a folga que sobra e os vãos novos. No 2D aparecem o contorno novo tracejado e a peça que se move em laranja:
  - lateral direita de quem olha (também na parede esquerda espelhada);
  - topo;
  - divisória.
  
  É calculada num CLONE do módulo pelo mesmo caminho (`setVao` exposto como `window.setVao`; largura e altura iguais ao `setv`). Nada é gravado: o projeto e o histórico não mudam até o ✓.
- **"Até o teto"** já tem, depois do ✓, a escolha de hoje "como aplicar?" (Mover o módulo / Redimensionar / Cancelar), e ela é a prévia desse caso.
- **✓** aplica pelo caminho de sempre, com ↶. **Cancelar** não muda nada.
- **Trena:** o número da camada também não fica em cima da trena (fita amarela e alças). O `testDesenhoSemTextoEmCimaDeTexto` pegou isso na sala, com "1770 X trena", no 322804a6.
- **Teste** `testP02b_TocarNaCotaEditaComPreviaDaPecaQueMoveConfirmaEDesfaz`, em 1366 e 430. Confere:
  - a prévia é igual ao resultado (x/w/b/h);
  - nada muda antes do ✓;
  - a prévia sai depois;
  - ↶ volta bit a bit;
  - Cancelar não muda nada.

  Casos: largura, altura, vão (462,5 → 500: a divisória 1 anda +37,5, vãos 500 · 425), até o teto no aéreo (Mover → 300) e largura na parede esquerda.
