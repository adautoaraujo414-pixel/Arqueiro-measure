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
- Vale para a prateleira interna do vão no módulo clássico (`v.int`, mínimo 120 mm) e para a prateleira da divisão horizontal no editor por vãos (`m.rt`).
- No editor por vãos usa a mesma regra do arrasto dele (`rgDivPut`, mínimo 40 mm). Dá pra alinhar entre os dois modelos (clássico com por vãos).
- No editor por vãos, o bloco do P05 aparece na aba Estrutura, no fim da seção Medidas. Antes ele não aparecia nesses módulos.
- A pessoa escolhe a prateleira deste módulo e depois a prateleira do vizinho. A deste módulo fica na mesma altura (face de cima, do chão, lida no `partsOf`).
- Usa a regra do arrasto da prateleira que já existe (`data-ish`): o vão de cima e o de baixo trocam a medida, a soma fica igual, e cada um tem no mínimo 120 mm.
- Prévia: linha azul tracejada na altura do alvo e o texto "desce N mm: vão de cima A → B, vão de baixo C → D". Só muda no Confirmar.
- Se não cabe: aviso, sem o botão Confirmar, e nada muda.
- As peças de corte não mudam. A "Decoração" (enfeite `noCut` do nicho) acompanha o vão, como no arrasto.

### 7. Alinhar vários (seleção múltipla do Claude 3)
- Lê `window.SELM_ids()` (uids na ordem do toque; o 1º é a referência) e o evento `selm:change`. A interface foi combinada com o Claude 3 em 28/11.
- O bloco só aparece com 2 ou mais selecionados. Sem a seleção dele, não existe botão.
- Topo, base, centros, laterais, frente e fundo pela referência, que fica parada.
- A prévia lista o que cada módulo faz. Travado não anda (a prévia diz). Quem não está selecionado não muda. Um passo só de desfazer.
- Os mesmos botões aparecem também na faixa da seleção do Claude 3 (`#selmacts`), com uma prévia curta e Confirmar/Cancelar; o detalhe fica no quadro do P05.
- Conferido numa cópia local juntando o `claude/evo-claude3` (9b4ecd4) com este ramo: o `testSELM_…` dele e os 7 testes P05 passam.

### 7.4 Distribuir com espaço igual (depois do P01, Chefe 29/11)
- Com 3 ou mais selecionados na mesma parede (seleção múltipla do Claude 3, `SELM_ids`), o bloco "Alinhar os N selecionados" ganha dois botões: "⇿ Na largura" e "⇕ Na altura".
- A medida vem do P01: `medidas(m).ext.total` (largura e altura de fora, com tamponamento) e `ext.pos`. É a mesma fonte das cotas e da lista.
- Os das pontas ficam parados. Um travado no meio também fica parado e vira ponta do seu trecho; cada trecho entre pontas fica com espaço igual.
- Prévia antes, como no alinhar vários ("espaço igual de N mm", o que cada um anda, sobreposição com quem não está selecionado). Só os selecionados andam, a medida não muda, e é um passo só de ↶.
- Se não cabem com espaço positivo, a prévia avisa. Os que estão em outra parede ficam de fora, com aviso.

### 7.9 Coordenadas X, Y e Z com referência explícita
- Seção "⌖ Coordenadas" no quadro "✥ Mover com precisão e alinhar". Cada campo diz de onde até onde se mede:
  - "X · parede esquerda → borda esquerda (com tamponamento)" ou "X · parede direita → borda direita", escolhido por botão (na parede do lado: "começo da parede → borda do módulo");
  - "Y · piso → base do módulo";
  - "Z · parede → costas do módulo".
- Digitar move só este módulo, pelo mesmo caminho do passo fino: trava, piso, colisão com prévia. Z negativo APLICA e avisa "Entra N mm na parede" (Chefe 29/11, regra do Adauto: nunca impedir, só avisar).
- As ferramentas de mover do P05 (passo fino, coordenadas, alinhar, distribuir) movem o CONJUNTO, como o Movimentar 3D (marca `mv3Conj`, Chefe 29/11): subir o balcão não tira o rodapé, a travessa nem a moldura; de volta ao piso a marca sai. O arrasto 2D antigo fica como era.

Teste: `testP07_DistribuirComEspacoIgualECoordenadasXYZComReferenciaEscrita`. Falha em 14aabda e passa em 1366, 430 e 375.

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
| `testP05_AlinharVariosPelaSelecaoMultiplaReferenciaParadaUmPassoDeDesfazer` | 7 (seleção simulada no formato combinado; faixa `#selmacts`) |
| `testP05_AlinharPrateleiraNoEditorPorVaosERegraDoArrastoDele` | 6 (editor por vãos) |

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

- **Id trocado ao abrir o quadro (achado pela bateria completa no `4287a22`).** A `testIdentidadeUnicaModuloEPeca…` falhava.
  - Causa: ao listar os vizinhos, o quadro chamava `modUid(o,true)`, que cria um id novo quando o id está repetido. Só abrir o painel mudava o projeto.
  - Correção: uma chave só de leitura (`chave`/`acha`: o uid, se for único, ou a posição na lista). O `modUid(…,true)` ficou só no "Aplicar mesmo assim", que é ação da pessoa, como no LIB-COMP.
  - Teste: `abrirNaoTrocaId` no teste do alinhar com outro módulo. Falha no `4287a22` e passa depois.

## Achados (não mexidos)
- **Risco (§12) → corrigido à parte.** No soltar do arrasto do 3D com o ímã ligado, ao encostar no vizinho, o TAMP-JUNTA tirava o tamponamento automático do vizinho (`tl`/`tlAuto`).
  - No 2D, a mesma situação já virava sugestão.
  - A correção está no ramo `claude/etapa2-claude6-tamp` (pedido do Chefe, para a atualização em homologação).
  - O P05 não muda o ímã ligado.
- **Comportamento antigo.** O desfazer grava o projeto já passado pelo `loadState`, que normaliza `wing: undefined → 0`.
  - Os testes do P05 comparam bit a bit a partir desse formato.

## Pendente
- 7.4 (distribuir com espaçamento igual) e 7.9 (coordenadas X/Y/Z): esperam o P01 validado pelo Code 1.
- Linhas-guia no arrasto do 3D: hoje o rótulo do `mvSnap` já diz "alinhado" e "topo alinhado".
