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
