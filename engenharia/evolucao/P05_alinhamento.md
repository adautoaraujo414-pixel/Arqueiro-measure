# P05 · Alinhamento inteligente e movimentação (Claude 6)

Pedido do Adauto, 28/11/2026: "Evolução profissional do editor 2D e 3D", prioridade 05.
Aprovação do Chefe em 28/11: ordem dos passos; ímã desligado no 2D e no 3D de parede; frente e fundo = profundidade.
Ramo: `claude/evo-claude6`. Levantamento: `LEVANTAMENTO_alinhamento.md`.

## Regras que valem para todo o P05
- Só o módulo escolhido anda.
- Muda só a posição: `x`, `b` e, em frente/fundo, `zo` (afastamento da parede).
- Não mexe em medida, tamponamento, porta nem em outro móvel (§12). É o mesmo padrão do "↔ Centralizar este móvel na parede".
- A colisão com um vizinho ainda não aceito vira aviso no próprio quadro, com o quê e quanto sobrepõe, e dois botões:
  - "Aplicar mesmo assim": grava o par em `lvok`, igual ao LIB-COMP;
  - "Cancelar": nada muda.
- Quem está travado não anda.
- Desfazer e refazer são os de sempre (`HIST`) e voltam bit a bit.
- Todo o código fica num bloco só no `editor.html`: "P05 · MOVER COM PRECISÃO E ALINHAR". A quantidade de `<script` (205) não mudou.

## O que foi feito

### 1. Passo fino
- O bloco "✥ Mover com precisão e alinhar" fica na aba Estrutura.
  - Vem recolhido por padrão. A pessoa abre pelo título e ele continua aberto enquanto ela trabalha.
  - Ambiente livre: aparece logo depois de "Do chão".
  - Cozinha: aparece depois do "Centralizar".
- Botões ◀ ▶ ▲ ▼ movem 1 mm ou 10 mm.
- As setas do teclado também movem, só no 2D: Shift = 10 mm. Elas não agem com um campo em foco.
- Na parede esquerda espelhada, ◀ é a esquerda da tela.

### 2. Alinhar com parede, piso e teto
- Prévia antes de aplicar: contorno tracejado no 2D e o texto "anda N mm…". Só muda no ✓ Confirmar.
- Parede = o mesmo limite do `confine` (`limX`: folga da parede + 5 mm). A prévia diz "fica a 5 mm da parede (a folga de sempre)".
- Teto = pé-direito − folga do teto. Com desnível, vale o ponto mais baixo em cima do módulo.

### 3. Alinhar com outro módulo
- A pessoa escolhe a referência (a referência fica parada) e o jeito de alinhar:
  - topo, base ou centro na altura;
  - lateral esquerda, lateral direita ou centro na largura;
  - frente ou fundo.
- De onde vem cada medida:
  - laterais: borda de fora, com tamponamento (`extOf`);
  - topo: topo visível (`topVis`);
  - base: `b`;
  - frente e fundo: faces do sólido do 3D, mudando só o `zo`. A profundidade não muda.
- Frente e fundo valem na parede do fundo (vista Frente). Nas outras vistas os dois botões não aparecem e o quadro avisa.
- Na prévia, o escolhido aparece em azul e a referência em laranja.

### 4. 🧲 Ímã desligado = movimentação livre
- Com o ímã desligado:
  - o arrasto no 2D e na Planta anda de 1 em 1 mm, e o 3D de parede também anda 1 mm (`mvSnap`);
  - não gruda em parede, piso, teto nem vizinho (`snapMod`). A colisão `noOverlap` continua;
  - ao soltar, a folga até o vizinho não é fechada sozinha (`gapJoin`/`gapJoinDir`);
  - não empilha aéreo sozinho (`RG.snapTo`).
- Com o ímã ligado, tudo fica como hoje: a prova é o teste, que passa igual na versão anterior.
- O texto dos Ajustes agora diz "no 2D, no 3D e na Planta".

### 5. Linhas-guia no arrasto 2D
- Linha tracejada roxa, com o nome: topo, base, centro, lateral ou "encostado". Aparece quando o alinhamento com um vizinho bate em até 0,5 mm.
- Só desenha: não puxa nada, com ou sem ímã. Some ao soltar.

### 6. Alinhar prateleira com a do vizinho
- Vale para a prateleira interna do vão, no módulo clássico. No editor por vãos ainda não aparece.
- A pessoa escolhe a prateleira deste módulo e depois a prateleira do vizinho. A deste módulo fica na mesma altura (face de cima, do chão, lida no `partsOf`).
- Usa a regra do arrasto da prateleira que já existe (`data-ish`): o vão de cima e o de baixo trocam a medida, a soma fica igual, e cada um tem no mínimo 120 mm.
- Prévia: linha azul tracejada na altura do alvo e o texto "desce N mm: vão de cima A → B, vão de baixo C → D". Só muda no Confirmar.
- Se não cabe: aviso, sem o botão Confirmar, e nada muda.
- As peças de corte não mudam. A "Decoração" (enfeite `noCut` do nicho) acompanha o vão, como no arrasto.

### Já existia e foi conferido
- Distâncias em tempo real: `modGaps` e as cotas `ml/mr/mt/mb/mp` no 2D; `MDRG.lab` no 3D.

## Testes (bateria `EditorWebKitTests.swift`)

Todos falham na versão anterior e passam depois em 1366, 430 e 375.

| Teste | Passo |
|---|---|
| `testP05_PassoFinoMoveSoOEscolhido1mmTecladoTravaColisaoEDesfazBitABit` | 1 |
| `testP05_AlinharComParedePisoETetoComPreviaSoOEscolhidoEDesfazBitABit` | 2 |
| `testP05_AlinharComOutroModuloTopoBaseCentroLateraisFrenteFundoSoOEscolhido` | 3 |
| `testP05_ImaDesligadoMoveLivre1mmSemGrudeNo2DE3DELigadoIgualAoDeHoje` | 4 (as chaves "…Ligado" passam também na versão anterior) |
| `testP05_LinhasGuiaNoArrastoSoDesenhamENaoPuxamNada` | 5 |
| `testP05_AlinharPrateleiraComADoVizinhoPreviaLimiteEDesfaz` | 6 |

## Erros meus, achados e corrigidos antes da integração
- **Nome repetido.** No `b1c2693` o `window.pfHtml` do P05 tomava o lugar do `pfHtml` das paredes da obra (`obraHtml`).
  - Correção: os nomes do P05 agora são `p05*`.
  - O teste do passo fino confere que o `pfHtml` das paredes continua o dele.
- **Botão empurrado pra fora da tela.** Com o bloco aberto, na cozinha, o "Copiar este módulo" saía da tela e o foco rolava o painel.
  - Isso fazia `testDepoisDeDigitarOPrimeiroToqueNoBotaoPegaAPaginaNaoDesceNoMeioDoToque` falhar.
  - Correção: o bloco fica recolhido por padrão. O teste passa de novo em 1366, 430 e 375.
- **Tamponamento mexido.** A 1ª versão usava a posição digitada (`setv`), que reavalia o tamponamento automático da junta (B05).
  - Encostar na parede tirava o tamponamento.
  - Correção: o P05 só muda a posição (§12).

## Achados (não mexidos)
- **Risco (§12).** No soltar do arrasto do 3D com o ímã ligado, ao encostar no vizinho, o TAMP-JUNTA tira o tamponamento automático do vizinho (`tl`/`tlAuto`).
  - No 2D, a mesma situação vira sugestão.
  - O P05 não muda o ímã ligado. O teste do passo 4 registra o comportamento atual.
- **Comportamento antigo.** O desfazer grava o projeto já passado pelo `loadState`, que normaliza `wing: undefined → 0`.
  - Os testes do P05 comparam bit a bit a partir desse formato.

## Pendente
- Alinhar vários de uma vez com a seleção múltipla do Claude 3. A interface está combinada (`SELM_ids()`), aguardando a resposta dele.
- Alinhar prateleira no editor por vãos (`m.rg`), que tem outro modelo de dados.
- 7.4 (distribuir com espaçamento igual) e 7.9 (coordenadas X/Y/Z): esperam o P01 validado pelo Code 1.
- Linhas-guia no arrasto do 3D: hoje o rótulo do `mvSnap` já diz "alinhado" e "topo alinhado".
