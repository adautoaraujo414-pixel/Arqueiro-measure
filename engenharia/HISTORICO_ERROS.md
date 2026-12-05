# Histórico de erros

Erro relatado pelo Adauto ou achado na bateria. Cada um tem teste quando dá para automatizar.
Status possíveis: **resolvido** (reproduzido antes, validado depois, com teste), **mitigado** (sem causa raiz), **pendente** e **não reproduzido**.

Fontes:
- Mensagens do Adauto.
- Commits.
- As notas de trabalho das sessões, que não estão versionadas. O que veio só das notas está marcado "(notas)".

Começou em 16/11/2026. Os erros anteriores a essa data estão aqui só quando a causa e a correção estão confirmadas.

---

## GOLA-001: perfil G espelhado (abertura dos dedos para dentro)
- **Relatado:** 16/11/2026 às 00:58, com print: "Puxador gola invertido pra dentro… sobra mal feita… deve mostrar a característica real".
- **Afeta:** 3D do puxador gola horizontal (porta, gaveta e aéreo), gola vertical (porta comum) e gola lateral do editor por vãos.
- **Esperado:** abertura para a frente, parede de 42 atrás abraçando 13 mm, sem placa. Referência de 12/11 às 01:30.
- **Errado:** parede de 42 na frente, abertura virada para dentro do móvel e placa escura fechando o vão. Na ponta, parecia um tubo fechado.
- **Reproduzir:** pôr gola num balcão, abrir o 3D e ver a porta aberta por dentro, ou rodar `testPerfilGolaAberturaPraFrente…` na versão anterior, que dá `parede atrás 0 · frente maior 42`.
- **Causa raiz:** no commit 41fab29 (12/11), o desenho técnico foi lido com a frente do lado errado. A mesma seção foi copiada para o gola lateral e o vertical (b3760c8, 205603a).
- **Arquivos:** `app/src/main/assets/editor.html`, em `pxParts` (bloco `t==='g'`) e na função `G_` do gola lateral.
- **Correção:** seção espelhada em relação ao meio da porta e placa removida. Descontos, comprimentos, materiais e salvamento não mudaram.
- **Testes:** `testPerfilGolaAberturaPraFrenteParedeDe42AtrasSemPlacaEmPortaGavetaAereoEGolaVertical` (novo) e mais 2 expectativas atualizadas de 12 para 10 peças, por causa da placa removida.
- **Evidência:** imagens antes e depois (frente, por trás, lateral, ponta, porta aberta e gola vertical) e seção desenhada a partir das caixas reais do 3D. Estão no relatório de 16/11.
- **Risco de voltar:** baixo, porque o teste falha se a orientação inverter.
- **Status:** resolvido no simulador e na bateria. **Não testado em aparelho real.** A "sobra malfeita" ainda depende da confirmação do Adauto (ver `especificacoes/puxador-gola.md`, pendência 7).

## TAMP-SETA: tamponamento não aumentava pela seta do 3D (vídeo de 16/11 às 08:30)
- **Relatado:** vídeo no tablet. Com 2 toques no tamponamento, apareciam as setas. Arrastando, o rótulo subia ("Profundidade 95… 310… 675 mm · tampou até o fundo"), mas a peça não mudava. Ao soltar, ficava igual.
- **Reproduzido:** no editor atual e na versão do iPhone (97b6eef).
  - Aéreo com tamponamento de 80 mm: o toque escolhe `Tamponamento esquerdo (régua)#1`.
  - A seta grava o ajuste nessa chave. Rótulo 155, peça 750×80, 3D 80.
- **Causa raiz:**
  - O PEDIDO 37 (15/11) fez o toque na régua do tamponamento escolher só a régua, pra poder apagar só ela.
  - Só que a régua é um pedaço do desenho, não uma peça da lista (`partsOf`).
  - O quadro da peça sumia (`e3Part` nulo). As setas (`e3Handles`, chamadas a cada redesenho) apareciam mesmo assim.
  - O arraste gravava `m.po['… (régua)#1']`, que nenhuma peça lê.
- **Correção** (`editor.html`, perto de `e3Fine` e `e3Bounds`):
  - `e3K()`: esticar, digitar a medida e "Original" sempre mexem na peça de verdade (o tamponamento inteiro, `SEL3.ppk`).
  - O 🗑 continua apagando só a régua (PEDIDO 37) e agora diz "Só esta régua".
  - A seta só grava se a peça existir na lista.
- **Achados na mesma investigação (mesma ferramenta de setas):**
  - **Módulo na parede da esquerda ou da direita:** o 3D gira o módulo, mas as setas usavam o eixo do mundo. A seta de profundidade mudava a largura, e o rótulo mostrava uma medida que não era a da peça. O tamponamento desses módulos não tinha seta de profundidade. Corrigido com `e3Ax` e `e3LAx`.
  - **Módulo travado (🔒):** as setas do 3D esticavam a peça mesmo travado. Agora avisam "Módulo travado", igual às outras edições.
  - **Puxando pra trás passava da parede do fundo.** Agora para na parede ("tampou até o fundo").
- **Testes (falham na versão anterior e passam agora):**
  - `testTamponamentoDoAereoEsticaPelaSetaDo3DMesmoTocandoNaReguaListaCorteE3DReabre`: 4 falhas antes.
  - `testTamponamentoDoAereoAfastadoDaParedeEsticaAteOFundoPelaSeta`: 4 falhas antes.
  - `testSetasDo3DNaParedeLateralMexemNaMedidaCertaEModuloTravadoNaoEstica`: 5 falhas antes.
  - O que eles conferem: o toque de verdade na régua, a seta arrastada, a lista de peças, o 3D, o plano de corte (`cutLines`), salvar e reabrir, e o 🗑 da régua.
- **Status:** corrigido no Chromium. **Não testado no aparelho.** Falta o Adauto conferir no tablet.

## GEL-TRAVA: travar a geladeira (pedido de 16/11 às 08:32)
- **Pedido:** "opção de travar geladeiras também, pra não ficar mexendo; aí só abre normal mas não mexe". Veio com print do 2D: os módulos têm cadeado e a geladeira não.
- **O que já existia:** o campo `lock` do eletro era respeitado no arraste do 3D e nos números do 3D, mas não havia botão pra travar, e o 2D não conferia.
- **Feito:**
  - Botão 🔓 Travar / 🔒 Travada no quadro da geladeira no 2D e no 3D.
  - Cadeado no desenho do 2D.
  - Travada, nada mexe nela:
    - 2D: arrastar, as bolinhas de esticar, os campos digitados (quadro e painel), centralizar, girar e remover;
    - 3D: setas, 2 toques pra mudar de lugar, girar e tirar.
  - A porta abre e fecha normal.
- **Teste:** `testGeladeiraTravadaNaoSaiDoLugarNemMudaDeMedidaMasAbreNormal`. Na versão anterior, a geladeira "travada" saía do lugar arrastando (de 2000 pra 0) e pelo número digitado.
- **Status:** feito no Chromium. **Não testado no aparelho.**

## GOLA-002: madeira aparecendo dentro do perfil G (perfil parecia transparente)
- **Relatado:** 16/11 às 07:45, com a referência do perfil sólido: "não pode só encostar no corpo do armário, ficar transparente e mostrando as costas do armário".
- **Causa raiz** (auditoria das 07:38):
  - A parede de trás do perfil (1,5 mm) fica no mesmo plano da frente da travessa, porque a porta encosta na caixa. As duas superfícies disputavam o pixel e apareciam listras da travessa.
  - O perfil claro (inox, branco) recebia o granulado do MDF (`matTx` = 6).
- **Correção:** o perfil é desenhado numa passada própria, por cima do que coincide com ele (`GB.g` + `polygonOffset(-1,-2)`), e sem textura de MDF. Geometria, porta, caixa, descontos e dobradiças não mudaram.
- **Teste:** `testPerfilGolaSolidoPassadaPropriaSemGranuladoAbertoEFechado` (antes: `não · 0 peças`; agora: `sim · 40 peças`).
- **Status:** resolvido no Chromium, nos testes do gola e do 3D (bateria completa: ver o relatório de 16/11). **Não testado em aparelho real.** A interferência física de 1,5 mm continua pendente (`especificacoes/puxador-gola.md`, pendência 1).

## DOB-3D-FURD: dobradiça no 3D não segue a distância do furo de Ajustes (achado em 16/11)
- **Medido:** com `furD = 120` em Ajustes, o plano de corte fura a 120 das pontas da porta, e o 3D desenha a 100.
- **Causa:** `hinges3` usa `off = 100` fixo (ou 20% da altura em porta com menos de 300 mm). Não lê `STD().furD` nem `p.fur`.
- **Com o padrão (100):** os dois batem, com externo, cava e gola.
- **Correção (16/11, junto com o padrão de 120 pedido às 08:07):** o 3D desenha a dobradiça no centro do furo da lista (`p.fur.pos`), na porta comum e na basculante. Sem furo (porta de vidro ou furo desligado), usa a distância de Ajustes.
- **Status:** resolvido no Chromium. Teste: `testFuracaoPadrao120NoCentroDoCanecoAjustavelEInstalacaoAntigaFicaCom100` (antes: `com110 … 3D 100, 605`). **Não testado em aparelho real.**

## DOB-DIVISORIA: calço da dobradiça entra na divisória no 3D (achado em 16/11)
- Em 16 modelos com divisória ou montante entre portas, o calço da dobradiça fixado na divisória entra nela no 3D. É igual com 100 e com 120.
- **Status:** pendente. Só no 3D.

## TESTE-FAIXA-WEBKIT: testes da faixa da parede falhavam só no CI do iPhone (16/11)
- `testTrocaDeParedeSoPeloCabecalhoDo2DSempreVisivelEPainelGuardado`: o teste é anterior ao PEDIDO 61 e não esperava o botão "—" de minimizar. Também falhava no Chromium. Expectativa atualizada, com comentário do pedido e da data.
- `testFaixaDaParedeMinimizaEAbreDeNovo`: o Safari devolve um espaço a mais no fim do `innerText` ("— ", "Paredes "). O teste agora compara sem o espaço sobrando. O app não mudou.

## IOS-ABRE-20S: `testEditorAbreComoNoAppSemTelaBranca` passa do limite de 20 s no CI
- 13/11: falhou com 43 s e passou na repetição com 3 s. Em outras rodadas passou com 14 a 22 s.
- 16/11 (1730073): 24,7 s.
- É o primeiro teste a abrir o editor no simulador (início a frio). **Não mexi no limite** (regra: não afrouxar teste). **Pendente:** ver se repete nas próximas rodadas.

## 3D-045: módulo criado no 2D não aparece no 3D (iOS)
- **Relatado:** 15/11 às 10:36 e 16/11 às 00:45/00:53. Fechar e abrir o projeto de novo fazia o módulo aparecer.
- **Verificado:** no Chrome, no simulador iOS e sem WebGL os módulos aparecem. Nos prints de 16/11 às 00:45, as paredes e a pedra aparecem e os módulos não. **Não é perda do contexto WebGL**, porque com o contexto perdido nada apareceria.
- **Mitigação (commit e3d68b8):**
  - Cada módulo é montado separado no 3D (`ERR3`).
  - O app aponta quando um módulo ficou sem caixas.
  - O 3D refaz a partir do projeto salvo e avisa.
  - Há o botão "🔎 Diagnóstico do 3D".
- **Status:** mitigado. **Causa raiz desconhecida.** Para achar, falta o texto do diagnóstico ou o backup do projeto.

- **Investigação de 16/11:**
  - Versão que estava no iPhone dele (TestFlight do commit 97b6eef): cada um dos 119 módulos do catálogo de cozinha, criado sozinho e aberto no 3D, apareceu (0 falhas).
  - Mesma versão, cena dos prints de 00:44 (gaveteiro + balcão 1 porta + balcão forno + pedra + aéreo, com "Só ele no 2D" e voltar): todos aparecem.
  - A mesma cena na versão atual também aparece.
  - **Não reproduzido.** Hipótese, não comprovada: algum campo do módulo recém-criado ficava inválido até o projeto ser reaberto (a reabertura normaliza os dados). O diagnóstico e o refazer automático do commit e3d68b8 ainda não estão no iPhone dele, porque é preciso subir uma versão nova, e isso depende de autorização.
## WEBGL-001: perda do contexto gráfico não era tratada
- **Achado:** auditoria de 16/11. O código não escutava `webglcontextlost` nem `webglcontextrestored`.
- **Reproduzido no Chromium:** depois de `WEBGL_lose_context.loseContext()` e `restoreContext()`, o 3D ficava de uma cor só, mesmo fechando e abrindo o 3D. Só recarregar o app resolvia.
- **Correção** (autorizada em 16/11 às 05:43):
  - O app segura o contexto (`preventDefault`).
  - Quando o contexto volta, refaz shader, texturas e buffers e desenha de novo.
  - Não mexe no projeto (`S`), na câmera nem na edição.
  - Código: logo depois de `glInit()` em `editor.html`.
- **Teste:** `test3DVoltaSozinhoQuandoOSistemaTiraEDevolveOContextoGrafico`.
  - Na versão anterior: `voltou false · depois apagado · reabre3D apagado`.
  - Agora: `desenha`, mesmo projeto, mesmas caixas, foto do padrão de volta.
- **Status:** resolvido no Chromium e no CI. **Não testado em aparelho real.** Para testar no aparelho, é preciso forçar a perda de memória gráfica.

## TAMP-ENGROSSO: engrosso do tamponamento entrando no módulo
- **Relatado:** 16/11 às 00:55 ("erro gravíssimo").
- **Verificado:** todos os módulos do catálogo, mais o caso do balcão com forno, mantêm o tamponamento por fora (`testTamponamentoSempreForaDoModuloEmTodosOsModelosComReguasDe80`).
- **Status:** não reproduzido. Falta saber em qual módulo e de que lado.
- **Atualização 22/11:** reproduzido no tamponamento de **25 mm** (ver TAMP-25-3D). O teste de 16/11 só usava 30.

## FORNO-3MM: folga em cima do forno embutido
- **Relatado:** 16/11 às 00:55 e 01:02. A folga entre a parte de cima e o forno tem que ser de 3 mm.
- **Correção (e3d68b8):** forno novo fica a 3 mm da travessa. O bloco do forno não deixa sair `NaN`. Teste `testFornoEmbutidoNoBalcaoA3mmDaTravessaESemNaN`.
- **Status:** resolvido para forno novo. Forno de projeto antigo mantém o valor salvo (o app não muda nada sozinho).

## CANTO-3MM: portas do armário de canto em L batendo
- **Pedido:** 15/11 às 21:50, folga de 3 mm entre as folhas.
- **Correção:** 97b6eef e anteriores. Teste `testArmarioDeCantoFolgaDe3mmEntreAsFolhasAbreUmaDepoisAOutra`.
- **Status:** resolvido.

## TESTE-45-WEBKIT: teste do PEDIDO 45 dava resultado diferente no Safari
- **Causa real:** o teste dispara um erro olhando se `DRM` está na pilha de chamadas. O Chrome guarda só 10 chamadas (`Error.stackTraceLimit=10`). Como o `partsOf` é embrulhado 18 vezes, `DRM` sai da pilha e o erro não cai dentro das peças. O Safari guarda mais e cai.
- Comprovado: no Chromium, com `Error.stackTraceLimit=Infinity`, o resultado fica igual ao do iPhone.
- **Correção (só no teste):** pilha sem limite durante o teste e expectativa com os 2 erros ("(peças)" e o geral), igual nos dois. O app não mudou.

## TESTE-CANTO-67: armário de canto do guarda-roupa abria 67° em vez de 70° no CI do iPhone
- **Causa real:** o teste lia o ângulo da animação em 3,5 s fixos. No simulador do iPhone (WebView fora da tela) os quadros de animação vêm espaçados, e a folha do lado ainda estava abrindo.
  - O alvo do app é calculado por fórmula (`cnAng_`) e é 70°.
  - Reproduzido no Chromium com quadros a cada 1,2 s: o teste antigo leu 0.
- **Correção (só no teste):** espera a animação chegar ao alvo, até 10 s, continuando a conferir que as folhas não se cruzam. Com quadros a cada 1,2 s agora dá 90/70. O app não mudou.

## BAT-FLAKY: testes que falham só com carga
- `testSoOModulo3DE2DComPortaGavetaEDivisoriaSoNele`: falhou na bateria de 16/11 (e3d68b8) e passou rodando sozinho, com resultado igual ao da versão anterior.
- `testOrganizacao3DClienteEModoPessoa` (clv/ro) e `testRodape…` (amort): o mesmo comportamento (notas).
- Falhas aceitas e conhecidas, que vêm das notas: `onl`, `pinkR` e `depois`.
- **Status:** pendente. É instabilidade de tempo no harness com 3 processos em paralelo, não do app. Antes de declarar uma falha, sempre rodar o teste sozinho de novo.

## BAT-SILENCIO: bateria pulava teste com erro (notas)
- Os scripts de conferência pulavam em silêncio o teste que não devolvia JSON.
- **Corrigido:** agora imprimem "SEM RESULTADO" e contam como falha.

## TAMPA-CEGA: tampa cega virava porta comum no "2D só dele" (notas, p119)
- **Causa:** `soloOn → rgConvert` não levava o `v.fixa`.
- **Correção:** a árvore do editor por vãos guarda `p.fx`.
- **Teste:** `testTampaCegaContinuaCegaNoEditorPorVaosNaoAbreSemDobradicaNemPuxador`.
- **Status:** resolvido.

## TECLADO-TOQUE: primeiro toque perdido depois do teclado (notas)
- **Causa:** ao fechar o teclado, a página descia no meio do toque.
- **Status:** resolvido, com teste.

## VALORES-FERRAGEM: tabela Material sem linha da corrediça oculta e do facetado (notas, p153)
- **Status:** resolvido. Teste `testTelaValoresTodaFerragemQueEntraNoTotalTemLinhaNaTabela`.

## FITA-08: porta do aéreo encosta 0,8 mm na fita de borda da caixa (achado em 16/11)
- **Medido no 3D:** no aéreo, a porta vai de `z = 356` a `z = 371`, e a fita de borda das laterais e da base vai de `z = 356` a `z = 356,8`. A porta entra 0,8 mm na fita. No balcão isso não acontece, porque a porta fica na frente da travessa.
- Só no 3D. O plano de corte não muda.
- **Status:** pendente. Precisa de decisão: a porta do aéreo deve ficar na frente da fita? Isso muda a posição de todas as portas do aéreo no 3D.

## TAMP-XP: tamponamento da torre marcado, contado na medida e sem a peça (print de 16/11 às 09:15 · pedido prioritário 09:32)
- **Relatado:** torre 800 × 2600 com forno e micro-ondas. Aba Tamponamentos: direito com "Usar (já existe)" marcado, medida "890 com tamponamento", mas sem a linha "Peça:" e sem "Inverter". Marcar de novo não punha a peça.
- **Módulo:** torre (achado), mas o mecanismo é de todos os módulos com tamponamento.
- **Reproduzir:** tamponamento direito marcado → 1 toque na peça → 🗑 (ou ✏️ no 3D → 🗑). Resultado antigo: `tr true · rt 30 · sem peça · tiradas 1`; desmarcar e marcar "Usar" continuava sem peça.
- **Causa raiz:** o 🗑 "apaga só a peça" (`pcDelAt`) põe qualquer peça na lista de peças tiradas `m.xp`, que o `partsOf` esconde do 2D, 3D, lista, corte e orçamento. Para o tamponamento, a marcação `m.tr` continuava ligada, e é ela que a medida (`lt`/`rt`), o encaixe na parede e os vizinhos usam. Duas fontes de verdade: a marcação contava, a lista de tiradas escondia. A caixinha "Usar" não limpava a lista.
- **Arquivos e funções:** `editor.html`: `pcDelAt`, filtro `partsOf_xp`, `lt`/`rt`, handler `data-c`, `tampOpt`, `tampHtml`.
- **Outros afetados (investigados):**
  - tamponamento esquerdo, de cima e de baixo: mesmo erro comprovado;
  - lado do canto: a peça sumia e a marcação ficava;
  - régua/engrosso do tamponamento: o 🗑 tira só a régua, de propósito (PEDIDO 37), e continua igual.
  - Catálogo inteiro com o 🗑 em cada tamponamento: ver o teste universal.
- **Correção:**
  - O 🗑 num tamponamento passa a ser o mesmo que desmarcar "Usar" (`tpDesliga`), pelo mesmo caminho da caixinha: sai a peça e sai a espessura da medida, o módulo volta o que tinha sido empurrado, e ↶ desfaz.
  - Marcar ou desmarcar "Usar" limpa da lista de tiradas o que era daquele tamponamento (`tpXpLimpa`): marcou, a peça existe de verdade.
  - Projeto antigo que já ficou assim não muda sozinho: a aba mostra o aviso (`tpApagadaNota`) e a pessoa decide.
- **Testes:**
  - `testTamponamentoDaTorreNoLixoDesmarcaAMedidaSegueAPecaEProjetoAntigoSoAvisa`: 2D, 3D, desfazer, projeto antigo, desmarcar/marcar, lista, corte, 3D, salvar/reabrir, superior e canto.
  - `testMedidaComTamponamentoEhAPontaDasPecasEmTodoOCatalogo`: regra universal com o 🗑.
  - Os dois falham na versão anterior (`editor.pre204`) e passam depois.
- **Status:** resolvido na bateria (Chromium). **Não testado em aparelho real.** Commit: ver o log ("Tamponamento: 🗑 = desmarcar…").

## TB-MED: "aumentar comprimento" do tamponamento de baixo contava na medida sem peça (achado na investigação do TAMP-XP, 16/11)
- **Reproduzir:** balcão com tamponamento inferior marcado e "aumentar à direita" 100. Resultados:
  - medida +100 com a caixinha desmarcada;
  - medida +100 em módulo com base, que não gera a peça;
  - medida +100 em módulo sem base no chão, onde a peça fica entre as laterais e não estica.
  - Antes: `rt 100` nos três.
- **Causa raiz:** `lt`/`rt` somavam `tbL`/`tbR` em todo módulo de baixo, sem olhar se a peça existe e se estica. A peça só estica quando o módulo de baixo não tem base e está suspenso (`partsOf`, 'Tamponamento de baixo', `sus_`).
- **Correção:** `tbEstica(o)` (de baixo, marcado, sem base, sem canto, suspenso) decide se `tbL`/`tbR` contam. No suspenso nada muda (peça 1000 = 900 + 100, medida +100). Aéreo continua igual (já não contava).
- **Projetos antigos:** a medida só diminui onde não havia peça. Nenhum módulo é empurrado, porque a restrição de espaço só fica mais folgada.
- **Teste:** `testMedidaComTamponamentoEhAPontaDasPecasEmTodoOCatalogo` (875 cenários do catálogo; mais de 200 deles com 🗑). Falha antes com 3 grupos de cenários e passa depois.
- **Status:** resolvido na bateria. **Não testado em aparelho real.**

## TB-BASE: tamponamento inferior marcado em módulo de baixo COM base não gera peça nenhuma (achado em 16/11)
- 83 módulos do catálogo (balcões, gaveteiros, torres, guarda-roupas). A caixinha diz "Usar (fica abaixo da base)", mas a lista não tem a peça.
- Mesmo assim, os tamponamentos laterais descem mais 30 mm (`tEnd`), e até o TB-MED a medida contava o "aumentar comprimento".
- **Decisão (16/11 10:56):** onde existe peça real, ela entra no modelo, no 3D, na lista e no corte; onde não se aplica, a opção fica desligada sem prejudicar projeto antigo.
- **Correção:**
  - `tbAplica`, `tbBaseSusp` e `tbPeca` decidem.
  - Módulo com base, **suspenso e sem rodapé**: gera a peça, que fecha por baixo da base e das laterais (mesma conta do módulo sem base suspenso).
  - **No chão com base** e **canto em L**: a caixinha fica desligada, com o motivo escrito.
  - Projeto antigo que já estava marcado continua marcado (dá pra desmarcar), mas não gera peça.
  - O tamponamento lateral não desce mais 30 mm por causa de peça que não existe (`tEnd`), e a profundidade externa não soma 25 (`dimExt`).
- **Teste:** `testTamponamentoDeBaixoSoOndeViraPecaComBaseSuspensoTemPecaNoChaoNaoSeAplica`.
  - Antes: no chão, a lateral passava de 720 para 750 sem a peça; suspenso, "sem peça".
  - Depois: no chão a lateral fica igual; suspenso, a peça vai na lista, no corte e no 3D, e o "aumentar comprimento" estica a peça e a medida juntos.
- **Varredura:** 196 cenários.
  - No chão: 76 módulos com base ficam sem peça e sem efeito.
  - Suspensos: todos com peça.
  - `testMedidaComTamponamentoEhAPontaDasPecasEmTodoOCatalogo` continua sem diferença.
- **Status:** resolvido na bateria.

## XP-PK: mexer num vão faz a peça apagada de outro vão voltar, e o ajuste do 3D pular de porta (achado em 16/11)
- **Reproduzir:** guarda-roupa 2 vãos. Apagar (🗑) a porta esquerda do vão 2 e trocar o vão 1 de 2 portas pra 1. A porta apagada volta e a direita do vão 2 some.
  - Varredura: 33 de 183 casos de balcões, aéreos, torres e guarda-roupas.
  - Mesmo jeito com o ajuste do 3D (`m.po`): a porta do vão 2 encurtada 100 mm em cima passa o ajuste para a outra porta.
- **Causa raiz:** a peça é identificada por `pk` = nome + número de ordem no módulo inteiro (`Porta#3`). A lista de tiradas (`m.xp`), os ajustes do 3D (`m.po`) e outros mapas usam essa chave. Quando um vão ganha ou perde peça, a numeração dos outros muda. O editor por vãos (`isRg`) já segue as peças (`rgPoFollow`), o módulo comum não.
- **Correção (autorizada às 10:56):** `clPoFollow` faz no módulo comum o mesmo que o `rgPoFollow` faz no editor por vãos.
  - Cada peça é reconhecida pelo objeto do vão dela (continua o mesmo quando outro vão muda ou ganha divisória) e pela ordem dentro do vão.
  - Quando a numeração muda, andam junto com a peça: a lista de tiradas (`m.xp`, inclusive o `vi`), os ajustes (`po`), as cores (`pc`) e as fitas (`pf`).
  - Peça que sai guarda o que era dela na sessão e, se voltar, volta com ela.
  - O formato do arquivo não mudou.
- **Projetos:** abrir, desenhar e abrir o 3D não muda nada nos dados. A 1ª vez só guarda as chaves; o teste confere `xp` e `po` iguais.
- **Testes:**
  - `testPecaApagadaEAjusteDo3DSeguemAPecaQuandoOutroVaoMuda`. Antes, a porta apagada voltava e a encurtada perdia o ajuste; depois, ficam certas mesmo depois de dividir o vão e de salvar e reabrir.
  - Varredura de 183 casos: antes 33 com erro, agora 0.
- **Status:** resolvido na bateria.

## XP-ESTRUTURAL: o 🗑 tira lateral, base ou divisória e as outras peças continuam descontando ela (risco, 16/11)
- O 🗑 aceita lateral, base, base superior, divisória, rodapé e travessa. A peça sai, mas as vizinhas não mudam (a base continua `largura − 2 × 15` sem a lateral).
- A regra "lateral não se desliga em módulo pronto" (Laterais do módulo) contradiz isso.
- **Decisão (16/11 10:56):** recalcular quando a remoção vale construtivamente; senão bloquear e explicar; oferecer "sem lateral" quando dá.
- **Correção:** `pcEstrutural`, chamado pelo `pcDelAt` (2D e 3D).
  - **Lateral com módulo encostado** (mesma altura de começo, cobrindo a altura e a profundidade): vira "sem lateral" (`semLE`/`semLD`). O módulo usa a lateral do vizinho, e base, teto, travessas e prateleiras vão até a ponta. Ex.: prateleira 570 → 585.
  - **Lateral sem vizinho**, vizinho também sem lateral ou vizinho que não cobre: não sai, e a mensagem diz o porquê.
  - **Lateral do canto em L:** não sai.
  - **Base de baixo:** módulo sem base, igual a desmarcar "Base inferior". No canto saem os 2 lados.
  - **Base de cima:** não sai e explica. Em balcão, sugere travessas.
  - **Divisória:** os 2 vãos viram 1; no editor por vãos, pelo `rgDelDiv`.
- **Teste:** `testLateralBaseEDivisoriaSaemPelaRegraDoMovelOuNaoSaemComMotivo`. Antes, tudo saía "só a peça"; depois, sai pela regra ou não sai com motivo, sem fantasma no 3D nem no corte, e continua certo depois de salvar e reabrir.
- **Status:** resolvido na bateria.

## RGQK-LARGA: "2 toques no vão" do editor por vãos não abria o menu rápido em tela larga (CI do Windows, 16/11)
- **Achado:** a bateria do Windows falhava em `testEditorPorVaosDoisToquesNoVaoAbreMenuRapidoComAsAbasEBotoesDoPainel` desde d9b9240. As execuções anteriores tinham sido canceladas.
- O script da bateria caía ao imprimir "▦" no console cp1252 e escondia o motivo da falha.
- **Reproduzido** no Chromium com tela 1366 × 768 e cliques de mouse de verdade: o 1º clique deixa o vão rosa e o 2º não abre o menu.
  - No celular (440 de largura) abre.
  - Afeta Windows e, provavelmente, tablet deitado. **No iPad, não verificado.**
- **Causa raiz:** em tela larga, o 1º toque escolhe o vão e o desenho é refeito antes de o detector de 2 toques rodar. O alvo do toque já saiu da página, `closest('#svg …')` dá nulo e o toque não é contado.
- **Correção:**
  - `editor.html`, detector do PEDIDO 62: com o alvo fora da página, acha o vão pelo ponto do toque (`elementsFromPoint`), como já fazia quando o alvo era outra coisa do desenho.
  - `tools/bateria_editor.py`: imprime em UTF-8.
- **Teste:** o mesmo teste do PEDIDO 62.
  - Antes, com tela larga: "não abriu".
  - Depois: abre com as 7 abas na tela larga e no celular.
- **Status:** resolvido no Chromium. **Falta confirmar no CI do Windows** (próximo push).

## FUNDO-LIXO: o fundo mostrava "🗑 Só esta peça" no 3D e não saía (print de 16/11 às 10:07 · pedido "peças que não podem ser removidas")
- **Reproduzir:**
  - No 3D, 1 toque no fundo e "🗑 Só esta peça". Resposta: "Essa peça não sai sozinha (ela faz parte de um conjunto)". O fundo continuava no 2D, no 3D e no corte.
  - Igual em todo módulo com fundo, inclusive no editor por vãos e no "Fundo (lado do canto)".
- **Causa raiz:**
  - O fundo não é peça do `partsOf`. Ele sai da regra "Fundo" do módulo (`m.fundo`, `fundoDims`).
  - O quadro do 3D monta uma peça de mentira pro fundo (`e3Part`, que oferece o 🗑).
  - O 🗑 (`pcDelAt`) procura a peça no `partsOf`, não acha e recusa.
- **Correção:** o 🗑 no fundo faz o mesmo que desmarcar "Fundo" na aba Fundos (`m.fundo=false`, `fundoMan`). Sai do 2D, 3D, lista e corte, e ↶ desfaz.
  - No canto em L o fundo é uma regra só, então saem os 2 lados. O botão diz "🗑 Tirar o fundo (os 2 lados)".
  - A mensagem de recusa que sobrou explica o motivo e manda pra aba do módulo.
- **Teste:** `testToPecaQueO3DOfereceApagarSaiDe2D3DListaECorteSemFantasma` (fundo, corte, salvar e reabrir).
- **Status:** resolvido na bateria. **Não testado em aparelho.**

## GAV-FANTASMA: lateral ou contra-frente da caixa da gaveta apagada continuava no 3D com a chave da vizinha (achado em 16/11)
- **Reproduzir:** gaveteiro 3 gavetas, 🗑 na contra-frente da 1ª gaveta. Ela sai da lista e do corte, mas o 3D continua com 65 caixas e a chave `#3` aparece 2 vezes. Com a lateral é igual.
- **Causa raiz:** o 3D desenhava a caixa da gaveta inteira (2 laterais, contra-frente e traseira) a partir da 1ª peça que aparecia, e a chave da traseira era "a próxima" (`#n+1`). Sem uma das peças, a vizinha virava a de referência.
- **Correção:**
  - As peças da caixa da gaveta ganharam marca de lado e de gaveta (`cgS`, `cgVi`, `cgDq`, `cgD`, `cgH`; não vão pro arquivo do projeto, são calculadas).
  - O 3D desenha cada lado só se a peça dele está na lista, com a chave dela. Vale pro módulo comum e pro editor por vãos, com corrediça normal e oculta.
- **Teste:** o mesmo. Antes: 65 → 65 caixas, `#3×2`. Depois: 65 → 64, chaves únicas.
- **Status:** resolvido na bateria.

## CANTO-FANTASMA: peça do lado do canto em L apagada continuava no 3D (achado em 16/11)
- **Afeta:** base inferior, base superior, lateral do fim do lado e prateleira do lado.
- **Causa raiz:** o 3D do canto desenha as peças do lado por conta própria e acha a chave pelo nome (`pkFix3`). Com a peça tirada, o nome não estava na lista e a caixa ganhava a chave da peça do fundo.
- **Correção:** `pkFix3` acha a chave certa também para as peças tiradas, e nenhuma caixa cuja peça está na lista de tiradas (`m.xp`) é desenhada, em nenhum módulo.
- **Teste:** o mesmo (22 → 20 caixas, a base do fundo continua com 2).
- **Status:** resolvido na bateria.

## E3-EIXO-ALA: no módulo da parede lateral, o quadro da peça no 3D mostrava as medidas trocadas (print de 16/11 às 10:07)
- **Reproduzir:** balcão na parede esquerda, 1 toque no fundo. Mostrava "6 × 820 × 600"; o certo é "600 × 820 × 6". A lateral mostrava 560 × 690 × 15.
  - Digitar em "Larg." mexia na largura usando a profundidade como base.
  - O print do fundo "161 × 999 × 965" é esse caso: Larg. e Prof. trocadas.
- **Causa raiz:** `e3DimsOf` e o texto do quadro usavam as medidas do mundo. O módulo da parede lateral é girado: a largura dele é o eixo z do mundo.
- **Correção:** `e3Loc` devolve Larg., Alt. e Prof. da peça, com o giro desfeito no módulo da parede lateral. Digitar a medida usa a mesma conta.
- **Teste:** `testQuadroDaPecaNoModuloDaParedeLateralMostraAsMedidasDaPeca`. Falha antes e passa depois.
- **Status:** resolvido na bateria.

## Auditoria do 🗑 (16/11): o que foi conferido
- **Como:** catálogo inteiro, no módulo comum (193 peças) e no editor por vãos (104 peças). Cada peça que o 3D deixa escolher passou pelo 🗑 do quadro do 3D.
- **O que foi conferido:**
  - sai da lista, sai do 3D, sem peça repetida, sem mexer nas outras;
  - no fundo, sai do corte e continua fora depois de salvar e reabrir.
- **Resultado depois das correções:**
  - **Nenhuma peça "não sai" e nenhuma fantasma.**
  - Prateleira interna: as 2 partes viram 1, como no pedido anterior.
- **Riscos que dependem de decisão** (o 🗑 tira a peça e só ela; as vizinhas não são recalculadas):
  - XP-ESTRUTURAL (lateral, base, divisória, rodapé);
  - XP-PK (mexer num vão pode trocar qual peça fica apagada);
  - "Corte do forno" e "Nicho do micro-ondas (aberto)", que somem do desenho mas o aparelho continua.

## SAIA-ALTURA: com saia na pedra, o armário ia até embaixo da pedra e a saia ficava na frente da porta (pedido de 16/11 às 10:34, resposta "A" às 10:39)
- **Antes:** bancada com o embaixo da pedra a 820, pedra de 30 e saia de 100. A saia fica de 750 a 850, mas o módulo ia até 820 e a porta até 815, atrás da saia, que bate nela ao abrir.
- **Regra confirmada:** opção A às 10:39 e regra definitiva às 10:56.
  - O armário inteiro (caixa e frentes) fica embaixo da saia, com 15 mm de folga (`STFOLGA_SAIA`, aplicada uma vez só), e a pedra fica por cima.
  - No exemplo, a saia vai até 750, o armário até 735, a porta até 730 e a gaveta até 725 (folgas normais).
  - Sem saia: até 820, sem a folga.
  - Mudar a altura da saia, a espessura da pedra, tirar ou pôr a saia: o armário encaixado acompanha (`stAdapta`, limite guardado por pedra). Mudar a altura da pedra continua como era.
- **Código:**
  - `stArmTop(st)` calcula o embaixo da saia, com a mesma conta do desenho da saia (`stSaiaGeo`).
  - `stAdapta` passa a usar esse limite, inclusive no canto em L de baixo, só quando há saia nova.
  - `underStone` aceita o módulo que vai até a saia, então a moldura não aparece.
  - Esticar no 3D respeita o mesmo limite.
- **Projetos antigos:**
  - Pedra com saia de projeto antigo não muda sozinha. A regra vale quando a saia é ligada ou tem a altura escolhida (`st.saiaArm`).
  - Em projeto antigo, basta tocar de novo no tamanho da saia na aba Pedra.
- **Teste:** `testComSaiaNaPedraOArmarioInteiroVaiAteEmbaixoDaSaia`. Falha antes e passa depois. Cobre:
  - portas e gavetas;
  - folga medida no 3D (15);
  - lateral na lista e no corte;
  - saia de 7 cm e pedra de 40;
  - tirar e pôr a saia;
  - salvar e reabrir;
  - sem saia;
  - projeto antigo;
  - canto em L.
- **Status:** resolvido na bateria. **Não testado em aparelho real.**
- **Pendente:** a frente do armário continua parando atrás da saia na profundidade (PEDIDO 59). Com o armário inteiro embaixo da saia, a porta poderia vir mais pra frente, mas isso não foi pedido e não mudou.

## GAV-MARCA-GDQ: a marca nova da caixa da gaveta usava o nome `gdq`, que já era do gola lateral (achado na bateria de b3c1e74, 16/11)
- **Sintoma:** a contra-frente da 1ª gaveta ia pra altura da porta (y 5, h 705) e entrava na travessa e no batente. Acusado por `testBateriaNovaCatalogoSalvarReabrirPecaNaoEntraEmPecaECorteIgualAo3D` (pecaDentroDeOutra).
- **Causa:** `stkParts` trata peça com `gdq` como perfil gola lateral: copia a altura da porta e, no maleiro embaixo de porta inteira, tira a peça.
- **Correção:** as marcas viraram `cgS`, `cgVi`, `cgDq`, `cgD` e `cgH`, nomes que não existiam no editor.
- **Status:** corrigido e conferido no teste que acusou. Só ficou no commit b3c1e74 (não publicado).

## BAT-FLAKY (16/11, continuação): testes que falham só com o computador carregado
- **Causa comum:** o teste espera um tempo fixo (150 a 900 ms) depois de um clique que abre 3D, "só ele no 2D" ou o projeto do cliente. Com 3 navegadores ao mesmo tempo em 2 processadores, o tempo não basta.
- **Correção (só nos testes):** esperar o estado chegar (até 5 s) em vez do relógio. As expectativas não mudaram.
  - `testSoOModulo3DE2DComPortaGavetaEDivisoriaSoNele`: solo e backSolo.
  - `testOrganizacao3DClienteEModoPessoa`: clv e ro.
  - `testAereoFechamentoAteOTetoEmCimaDaBaseEmbutirMuduloDeCimaListaETirarMolduraAntiga`: a caixa do fechamento.
- **Continua intermitente:** `testRodapeIgualPintarPorDentroEletroSemAzulEPortaAmortecida` (amort). Ele mede o tempo da animação da porta com amostras a cada 40 ms; com carga, as amostras ficam espaçadas. Corrigir sem afrouxar exige medir a curva do amortecedor pela própria animação. Fica pendente; passa rodando sozinho.

## XP-PK-SOLO: entrar e sair do "2D só dele" apagava a cor, o ajuste do 3D e a peça tirada das portas (bateria do Windows em 93495d1, 16/11)
- **Achado:** `testOlharTocarEAbrirTelasNaoMudaOProjetoSozinho` falhou na bateria do Windows de 93495d1: "2D só dele no módulo 9 → mód 9 [pc]". Nunca foi publicado (93495d1 é só de desenvolvimento).
- **Reproduzir:** Armário alto 2 portas com cor por peça. Tocar em ✏️ Só ele no 2D e depois em ↩ Projeto todo. As cores das 2 portas somem (15 → 13 chaves). O mesmo vale para o ajuste do 3D (`po`) e para a porta tirada pelo 🗑 (`xp`), que voltava.
- **Módulos afetados (varredura do catálogo, 142 modelos):** 34. São os que passam pelo editor por vãos ao entrar no "só ele":
  - armários altos e despenseiro;
  - torres (cozinha, guarda-roupa, prateleiras, banheiro, sapateira);
  - guarda-roupas de 2, 3 e 4 vãos e closets;
  - armário sem lateral.
  - Balcões, aéreos e gabinetes não mudavam.
- **Causa raiz:** o XP-PK (93495d1) reconhece cada peça pelo objeto do vão. Entrar no "só ele" passa o módulo alto pelo editor por vãos (`soloOn` → `rgConvert` → `rgInit`), que troca `m.v` por cópias iguais. O vão era o mesmo, mas o objeto era outro. `clPoFollow` entendia que as peças tinham saído: guardava a cor, o ajuste e a tirada como "peça que saiu" e tirava do projeto.
- **Correção:** `clPoFollow` guarda também o objeto de cada vão por posição. Objeto novo na mesma posição do vão que sumiu é tratado como o mesmo vão: as peças continuam as mesmas e nada é movido nem guardado. Divisão, troca de porta por gaveta e mudança de vão continuam como antes.
- **Testes:**
  - `testOlharTocarEAbrirTelasNaoMudaOProjetoSozinho` (existente): falhava em 93495d1 e passa.
  - `testEntrarESairDoSoEleNoCatalogoNaoMudaCorAjusteNemPecaTirada` (novo): catálogo inteiro com cor em todas as peças, ajuste numa porta e uma peça tirada. Resultado: 93495d1 → 34 mudam sozinhos; b3c1e74 → 0; agora → 0.
  - `testPecaApagadaEAjusteDo3DSeguemAPecaQuandoOutroVaoMuda` continua passando.
- **Status:** resolvido na bateria.

## TB-ROTULO: o texto do tamponamento de baixo mudou sem pedido (bateria do Windows em 93495d1, 16/11)
- **Achado:** `testTamponamentoInferiorReconheceACavaSozinhoSemSecaoPosCava` mostrava "Usar (fica abaixo da base, módulo suspenso)". O esperado é "Usar (fica abaixo da base)".
- **Causa:** no TB-BASE eu acrescentei ", módulo suspenso" ao texto da caixinha. Isso não foi pedido.
- **Correção:** o texto voltou ao que era. A caixinha continua travada com a nota quando a peça não se aplica.
- **Status:** resolvido na bateria.

## TB-INV-NUM: conferência do tamponamento invertido com 9 modelos a mais no lado de baixo (bateria do Windows em 93495d1, 16/11)
- **Achado:** `testTamponamentoInvertidoNaoMudaTamanhoDeNadaEmTodoOCatalogo` dava 36 conferidos no lado de baixo. O esperado era 27.
- **Causa:** o TB-BASE (pedido das 10:56, item 3) fez a peça existir de verdade nos módulos com base suspenso. Por isso eles entraram na conferência:
  - Gabinete 2 portas, Gabinete com gavetas, Gabinete suspenso 2 gavetas e Gabinete 1 porta + gavetas;
  - Rack do zero, Rack suspenso (2 modelos) e Rack suspenso basculante;
  - Aparador suspenso 2 gavetas.
  - Inverter não muda o tamanho de nada em nenhum deles ("problemas" continua 0).
- **Correção:** a expectativa do número foi atualizada, com comentário citando o pedido e a data. As outras expectativas do teste não mudaram.
- **Status:** resolvido na bateria.

## TORRE-GEL-PORTA: trocar a porta de cima da caixa da geladeira fazia uma porta do teto ao chão, tampando a geladeira (vídeo de 16/11 às 13:34)
- **Relatado:** "troquei as portas de cima do armário acima da geladeira, e a porta alterou foi do móvel todo, até tampando a geladeira". Também com a porta fechada.
- **Reproduzir:** Caixa da geladeira side by side. Na aba Portas, tocar no "1 porta" da seção geral (embaixo dos puxadores), ou 2 toques no vão e "1 porta" em "Frente do vão inteiro".
  - Antes: porta 944 × 2515 (mais alta que o tamponamento de 2500), sem nicho e sem a prateleira de cima da geladeira, no 2D, no 3D e no corte.
  - Certo: porta 944 × 652 só em cima da geladeira.
- **Causa raiz:** no modelo de dados, não no desenho.
  - A caixa da geladeira é 1 vão com `k:'gel'`. O aéreo de cima, a prateleira e o nicho saem de `partsOf` a partir desse tipo e da altura da geladeira (`gh`).
  - Os botões gerais de porta (aba Portas, `data-door` e `data-slide`; menu do vão, `vk=door1`, `door2` e `slide`) trocam o tipo do vão inteiro para `door` ou `slide`. A porta passa a ser do vão inteiro, do teto ao chão.
  - A aba mostrava os dois blocos de "1 porta / 2 portas": o da geladeira (certo) e o geral, com uma nota de que "trocam a caixa toda".
- **Correção** (`editor.html`):
  - Na caixa da geladeira, a seção geral de portas não aparece. O menu do vão não mostra 1 porta, 2 portas nem correr na "frente do vão inteiro". As portas são as do quadro "Portas do aéreo": 1, 2 ou sem porta.
  - Se ainda chegar um clique de porta geral: 1 e 2 mexem só nas portas de cima; 3, 4 e correr são recusados com aviso.
  - Gavetas, prateleiras, forno, livre e divisórias continuam trocando a caixa toda pelo menu do vão, com o aviso que já existia.
  - Projeto em que a caixa já virou porta inteira não muda ao abrir. A aba Portas mostra o aviso com "↺ Voltar a caixa da geladeira (porta só em cima)".
- **Família investigada:** o mesmo mecanismo existe nas torres de forno e micro-ondas (9 modelos), no balcão de forno embutido e no porta-tempero. Nesses, "1 porta" da seção geral troca a torre toda; nas torres há a nota "trocam a torre toda". **Não mexido** (risco identificado, depende de decisão).
- **Testes:**
  - `testTorreDaGeladeiraTrocarAPortaMexeSoNaPortaDeCimaETamponamentoSegueATorre`. Cobre a porta de cima, os tamponamentos até o chão, a aba Portas, o menu do vão, a altura da geladeira, a altura da torre, o 🗑 e o ↺, o 2D, o 3D, o corte e salvar e reabrir. Falha em 9f3dc3e (porta 2515) e passa agora.
  - `testTorreDaGeladeiraQueJaVirouPortaInteiraAvisaENaoMudaSozinho`. Falha em 9f3dc3e.
  - Conferidos também: `testCaixaDaGeladeiraPrateleiraSoNoNichoDeCimaEmTodosOsCaminhos`, `testTorreDoFornoTrocaAPortaDeCadaVaoEGeladeira`, os 3 testes de pedra com geladeira e `testOlharTocarEAbrirTelasNaoMudaOProjetoSozinho`.
- **Status:** resolvido na bateria. **Não testado no aparelho.**

## TAMP-2D-ALVO: mexer na altura do tamponamento externo pelo 2D jogava o móvel pra cima e apagava a base (vídeo de 16/11 às 13:48)
- **Relatado:** "vou mexer na altura do tamponamento externo, pelo 2D, e ele joga o móvel pra fora e elimina a base". O Adauto disse que já tinha comentado antes; nas conversas antigas que consegui pesquisar não achei esse mesmo relato. Achei as regras combinadas do ajuste do tamponamento por toque (alinhado com a cava ou com o tamponamento, +2 mm).
- **Reproduzir:** 2 balcões e um gaveteiro embaixo da pedra, tamponamento direito ligado, outro módulo escolhido. Encostar o dedo no tamponamento e arrastar pra cima.
  - Antes: o módulo subiu (b 0 → 1410) e saiu de baixo da pedra. Rodapé (4 → 0), travessa e moldura foram apagados.
  - Ao descer de volta pro chão, rodapé e moldura não voltavam. A porta ficou 100 mm mais alta (805) e o plano de corte perdeu o rodapé desse módulo.
- **Causas (3), todas em `editor.html`:**
  1. **Toque sem alvo único** (`pointerdown` do `#svg`). O arrasto da altura do tamponamento (`drag 'tp'`) só valia com o módulo já escolhido e o dedo exatamente na chapa. Com o módulo não escolhido, ou na régua do engrosso, o toque caía no "mover o módulo inteiro" (`drag 'm'`), inclusive na vertical.
  2. **Erguer apagava dado.** No cálculo das peças (normalização perto de `tbW`/`fundoMm`), o módulo de baixo com `b>0` tinha `rod`, `trav` e `mold` gravados como `false`. Era sem volta: um arrasto acidental destruía a configuração.
  3. **O tamponamento passava do chão.** O arrasto aceitava até 600 mm pra baixo, sem limite no piso.
- **Correção:**
  1. Toque no tamponamento (chapa, face ou régua do engrosso):
     - módulo não escolhido: só escolhe, com aviso;
     - módulo escolhido: muda só a altura do tamponamento.
     - O móvel não se mexe.
  2. Erguer o módulo guarda o que ele tinha no chão (`m._noChao`). Voltar pro chão devolve rodapé, travessa e moldura. Projeto antigo já erguido não muda ao abrir, porque não tem o que devolver.
  3. No módulo de baixo, o tamponamento desce no máximo até o chão.
- **Comportamento que continua (decisão pendente):** arrastar o corpo do módulo pra cima ainda ergue o módulo (é assim que se faz um módulo suspenso). A trava de posição pros módulos de baixo que estão embaixo da pedra é a fase 2 da proposta e depende de aprovação.
- **Teste:** `testTamponamentoNo2DMudaSoAAlturaDeleNaoMoveOMovelNemApagaABase`. É a sequência real, com toques de verdade no 2D:
  - toque com o módulo não escolhido;
  - esticar até o chão e encurtar;
  - erguer e descer o módulo;
  - 3D com a base e o rodapé contínuos embaixo;
  - porta;
  - plano de corte;
  - salvar e reabrir.
  - Falha em 9f3dc3e (b1410, rodapé 0) e passa agora.
- **Status:** resolvido na bateria. **Não testado no aparelho.**

## AMB-RD: a profundidade do ambiente ficava presa no maior comprimento já digitado na parede do lado (auditoria de 16/11, 14:29)
- **Achado na auditoria** (não relatado assim). Ponto de partida: as medidas da imagem de 14:29 (parede direita 3170, altura 3400 no fundo e na frente, rebaixos 3170 e 1000). A imagem não veio anexada; usei as medidas escritas no pedido.
- **Reproduzir:** editor do ambiente no 3D, parede da direita, digitar 31700 no comprimento e corrigir pra 3170. Cada número digitado conta (o campo grava a cada tecla).
  - Antes: a sala ficava com 31700 de profundidade, mesmo depois de corrigir. Encurtando a parede pra 2000 também continuava 31700.
- **Causa:** `setV` (`editor.html`), ramo do comprimento da parede do lado: `if(n>(+S.RD||0))S.RD=n`. Só aumentava, nunca voltava.
- **Correção:** a profundidade passa a ser a maior entre a que você tinha e as duas paredes do lado.
  - A sua fica guardada enquanto a parede passa dela (`S.RDw`), e volta quando a parede encurta.
  - Mexer no campo "Profundidade" apaga essa lembrança: vale o que você digitou.
- **Limite conhecido:** `S.RDw` não é gravado no arquivo. Depois de reabrir, a profundidade fica a que estava (não muda nada sozinho). Pra diminuir, é pelo campo Profundidade.
- **Teste:** `testAmbienteParedeDoLadoProfundidadeNaoFicaPresaERebaixoNaoPassaDaParede`. Falha em 9f3dc3e (31700) e passa agora (3170; parede 2000 → 2600).

## AMB-TZ: rebaixo do teto passava do fim da parede no 3D (auditoria de 16/11, 14:29)
- **Achado na auditoria.** Parede da direita 3170 com rebaixo 1 (0 + 3170) e rebaixo 2 (2400 + 1000).
  - Antes: o rebaixo 2 ia até 3400 no 3D, 230 mm pra fora da parede. Encurtando a parede pra 2500, os dois continuavam até 3170 e 3400.
- **Causa:** `zs()` e `tzGeo()` (`editor.html`, rebaixo do teto) desenhavam `x + w` sem olhar o comprimento da parede.
- **Correção:** na hora de desenhar e medir, o rebaixo é cortado no fim da parede (`tzClamp`).
  - A medida guardada não muda. Se a parede volta a crescer, o rebaixo volta.
  - Rebaixo que fica todo fora da parede não é desenhado, mas também não é apagado.
- **Teste:** o mesmo de AMB-RD. Falha em 9f3dc3e (fim 3400) e passa agora (3170; parede 2500 → 2500; guardado 0+3170 e 2400+1000).
- **Família conferida:** 81 testes da bateria que mexem em paredes, profundidade, rebaixo, painel na parede e vista da parede.

## Auditoria de integridade (16/11, tarde): achados ainda sem correção
Detalhes, reprodução e sondas em `AUDITORIA_INTEGRIDADE.md` e `tools/sondas/`. **Nada corrigido ainda: depende de aprovação.**
- **DRAW-CATRACA (P1-A):** o desenho (`confineAll`, `roomClamp`, `placeFree`, `stFitApply`, `sanM`, `sanBase`) grava posição e medida quando a entrada muda, e o dado não volta quando a entrada volta.
  - Exemplos: torre 2400 → 2300 depois de mexer no pé-direito; forno 600 → 606 depois de mudar a espessura.
- **TAMP-CAMINHO (P1-B):** pelo campo digitado, a mesma posição dá resultados diferentes conforme o valor anterior, e fica vão de até 35 mm sem tamponamento junto à parede. Pelo arrasto real: determinístico.
- **ABRIR-REGRAVA / ENGROSSO-APARELHO (P1-C):** abrir o projeto regrava o arquivo e muda `updated`. Com `egOn=0` no aparelho (padrão), o `egL/egR` do projeto é zerado e gravado.
- **3D-045 (P1-D, provável causa):** `ST3ONLY` ("👁 Só a pedra no 3D") fica ligado entre projetos até recarregar o editor.
- **DIV-OUTRO-MODULO (P1-E):** arrastar a divisória de um módulo não escolhido muda a do módulo escolhido.
- **ARQ-VAZIO (P1-F):** `projects.json` vazio grava `[]` por cima do `localStorage` (linha 3085).
- **BKP-RESTAURA (P0):** Android e Windows apagam os dados antes de extrair o backup. Falha no meio = estado misturado (notas somem). Backup só com a marca apaga tudo. No iOS, `projects.json` vazio passa na validação.
- **SEL-ENTRE-PROJETOS (P1-G):** a escolha de divisória em A faz o 🗑 apagar a divisória do B.
- **CATALOGO-SOBREPOE (I7):** módulo novo do catálogo em parede cheia entra por cima dos vizinhos.
- **TAMP-2D-ALVO-PARCIAL:** o teste do 38ed268 falha em 1366×768. Erguer até uma altura que atravessa a pedra faz o módulo pular 875 mm de lado ao soltar (`confineAll`→`stPush`).
- **VAO-3D-ABERTO:** trocar o vão por gavetas com o 3D aberto não atualiza o 3D.


## P0-01 / ARQ-VAZIO: projects.json vazio ou quebrado apagava a cópia boa do navegador (corrigido em 16/11, commit 73ec2f3)
- **Como reproduzir:** navegador com projetos, `projects.json` = `[]`. Ao abrir, a lista fica vazia e o navegador é sobrescrito com `[]` (sonda s08a: 1 → 0).
- **Causa raiz:** na abertura o arquivo vencia sempre que era uma lista, mesmo vazia (`PJS`). Depois, a linha 3085 copiava o arquivo para o `localStorage` quando a lista estava vazia.
- **Correção** (`editor.html`, `pjsEscolhe`/`pjsDecide`/`pjsCopia`):
  - arquivo com projetos vale como antes;
  - arquivo vazio, ilegível, que não é lista ou ausente, com o navegador cheio: vale o navegador, e a próxima gravação devolve a lista ao arquivo;
  - os dois vazios: vazio de verdade;
  - a cópia do arquivo ilegível não sobrescreve a anterior.
- **Testes:** `testArquivoDeProjetosVazioOuQuebradoNaoApagaACopiaBoaDoNavegador`. Falha antes, passa depois. Sonda s08a agora dá 1 → 1.
- **Outros módulos:** `prices.json` e `apmodels.json` só são copiados quando o `localStorage` não tem nada. Não sobrescrevem dado bom.

## P0-03 / ENGROSSO-APARELHO: engrosso do projeto zerado pelo ajuste do aparelho (corrigido em 16/11, commit 37c9915)
- **Como reproduzir:** projeto com `egL=1`, ajuste "Engrosso" desligado no aparelho (é o padrão). Desenhar, abrir ou reabrir grava `egL=0`, e religar não devolve.
- **Causa raiz:** `defs()` (274) e `partsOf()` (509) faziam `m.egL=0;m.egR=0` com `!ENGON()`. O ajuste é do aparelho, não do projeto.
- **Correção:** o dado fica. `egEf(m,lado)` dá 0 com o ajuste desligado e é usado em `vaoRanges`, nas peças de engrosso e na conversão para o editor por vãos.
- **Regra de fabricação não mudou:** com o ajuste desligado não sai peça de engrosso e os vãos têm a medida de sem engrosso.
- **Testes:** `testEngrossoDoProjetoNaoSomeComOAjusteDesligadoNoAparelho`. Falha antes (egL 1 → 0 gravado), passa depois. Sonda s08b: arquivo 30 → 30.

## P0-03 (continuação) / ABRIR-REGRAVA: abrir sem mexer regravava e mudava a data (corrigido em 16/11, commit 0e353e3)
- **Causa raiz:** o `draw()` da abertura chama `schedSave()`, e o `SVSIG` era nulo ou de outro projeto.
- **Correção:** quando o que é aberto é igual ao guardado do projeto atual, `SVSIG` passa a ser o do projeto aberto. Desfazer, refazer e mexidas gravam como antes.
- **Teste:** `testAbrirProjetoSemMexerNaoRegravaNemMudaAData`. Falha antes (1–2 gravações e `updated` mudado), passa depois.

## P0-02 / BKP-RESTAURA: restauração de backup destrutiva no Android e no Windows (corrigido em 16/11, commit f96b3e5)
- **Como reproduzir** (código real, `tools/sondas/backup`):
  - falha de escrita no meio da extração: projetos trocados e notas apagadas;
  - backup só com a marca: tudo apagado.
- **Causa raiz:** `applyPending` apagava as pastas antes de extrair, sem cópia, e engolia o erro. O `stage` só conferia a marca.
- **Correção:**
  - `check()` confere o ZIP inteiro (índice, CRC, caminhos, lista de projetos, não vazio);
  - extração em `restore_staging`;
  - `swapIn()` guarda o estado atual em `restore_previous_<hora>`, que não é apagado e não entra no backup, com volta em qualquer falha;
  - recuperação se o app fechar no meio da troca;
  - recusa avisada, sem cair na restauração antiga;
  - resultado avisado ao reabrir.
- **iOS:** já tinha área de preparo e volta. Agora recusa backup sem nenhuma nota e sem nenhum projeto, e guarda o anterior em `files.restore-previous-<hora>`.
- **Testes:**
  - 13 casos JVM passando;
  - 2 testes novos em `BackupSafetyTests`, **não executados aqui** (sem Xcode);
  - compilação completa do Android e do Windows **não feita aqui**: o servidor dl.google.com está bloqueado na rede deste ambiente.

## GEO-AVISA: o ambiente modificava os móveis (regra aprovada em 16/11; corrigido em 16/11, commit desta entrada)
- **Como reproduzir:** P1-A da auditoria (s11, s13).
  - pé-direito −400 e volta: torre 2400 → 2300 e aéreos subidos;
  - parede −300 e volta: torre da parede lateral +30;
  - espessura +3 e volta: forno 600 → 606;
  - alargar e voltar: vizinho e pedra empurrados.
- **Causa raiz:** as passadas de restrição (`confineAll`: `confine`, `stPush`, `placeFree`; `roomClamp`), o `wallFollow` (aéreo no teto) e o `sanM` (largura mínima do forno) gravavam medida e posição a cada desenho, e só num sentido.
- **Correção:** guarda de fabricação no fim do `editor.html`.
  - **Medidas:** largura, altura e profundidade nunca mudam por essas passadas.
  - **Posição:** x e b só mudam no módulo que a pessoa está mexendo, no eixo mexido, ou no módulo recém-criado, na própria criação.
  - **Pedra e móveis soltos:** não são cortados pela parede.
  - **`wallFollow`:** não move o aéreo.
  - **Forno:** não alarga.
  - **Conflito:** vira aviso pelo toast existente, com módulo, medida, disponível, diferença e "Nenhuma medida foi alterada". `fgConflitos()` lista os conflitos.
  - **Fica igual (regra aprovada):** o armário embaixo da pedra acompanha a saia e a espessura (`stAdapta`).
- **Mudança de comportamento:** alargar um módulo contra o vizinho não empurra mais o vizinho. A regra que já existia ("medida não aplicada, diminua ou mova o vizinho primeiro") passa a aparecer.
- **Teste:** `testAmbienteNaoModificaOsMoveisSoAvisa`. Falha antes, passa depois.
- **Não coberto ainda:**
  - painéis "até o teto" que acompanham o pé-direito (`wallFollow`, parte dos painéis): ver a pergunta no relatório;
  - `confine` chamado direto no arrasto do módulo (só o módulo arrastado);
  - `sanBase` (`trav=false`).


## Fase 2 · seleção inteligente (16/11, noite) — branch `claude/arquemestre-fase2-selecao` (de `9ec0869`)
### SEL-DIV: divisória ou prateleira de outro módulo mexia na do módulo escolhido (commit d77ff63)
- **Reproduzir:** dois balcões, A escolhido; arrastar a alça de divisória do B (A.div 0,5 → 0,876); com a aba Divisões, arrastar a prateleira do B (A.shv 0,5 → 0,907).
- **Causa raiz:** as alças (`data-d`/`data-s`) ficam fora do grupo do módulo e só têm o número da peça; o toque armava `drag {t:'d'|'s', i}` sem o módulo e o arrasto aplicava em `S.m` (linhas 1225/1226); a camada 12181 escolhia a alça mais perto do dedo e calculava o deslocamento com `circle[data-d=i]` entre TODOS os módulos (o 1º do DOM era o do outro módulo).
- **Correção:** cada alça leva o módulo dono (`data-dm`); tocar na de outro módulo escolhe o dono (`S.m`, `S.sv=0`) e o arrasto guarda o dono (`drag.mo`); o movimento só age no dono; a camada 12181 só olha as alças do módulo escolhido.
- **Testes:** `testSelecaoDivisoriaDeOutroModuloSoEscolheEleENaoMexeEmNinguem` (inclui o arrasto no próprio módulo) e `testSelecaoPrateleiraDeOutroModuloMexeSoNela`: falham em 9ec0869, passam agora. Família: 27 testes de divisória/prateleira passando.

### SEL-PROJ / SEL-ESTADO: escolha de tela do projeto A agindo no B (commits 7db71af e d612d17)
- **Reproduzir:** tocar numa divisória em A, abrir o B pela lista do editor, tocar no 🗑 → apagava a divisória do B. Ficavam do A: `LAST`, `DIVI`, `PSEL`, `S.selS`, `ST3ONLY`.
- **Causa raiz:** escolha de tela em variáveis globais e em `S`, e o `loadState` não limpava.
- **Correção:** `loadState` de OUTRO projeto (CUR mudou, fora do desfazer) zera `LAST`, `DIVI`, `PSEL`, `SEL3`, `FOC3`, `RPSEL`, `SELAP`, `ST3ONLY`, alvo armado do 🗑 e `S.selS` (null, como no resto do editor), e o vão escolhido; desfazer/refazer/recarga só descartam escolha que não existe mais. Dados do projeto não mudam.
- **Regressão achada e corrigida no caminho (d612d17):** com `S.selS=-1` o 2D tratava como prateleira escolhida e perdia o 1º toque (`testDoisToquesNoVaoDeCima…`). Agora `null`.
- **Testes:** `testSelecaoLixeiraNaoUsaPecaEscolhidaNoOutroProjeto`, `testSelecaoEscolhasDeTelaZeramAoAbrirOutroProjeto`: falham em 9ec0869, passam agora. Sondas s21/s22 (abrindo como o app: `CUR=p.id; loadState`).

### SEL-VAO: vão escolhido inválido depois de escolher outro módulo pelo 3D (commit 7a95037)
- **Reproduzir:** A com 3 vãos e o 3º escolhido; tocar no B (1 vão) pelo 3D → `S.sv=2`. Ler o vão escolhido nesse estado criava vãos fantasma no B (sonda s42: 1 → 3 em 9ec0869).
- **Causa raiz:** o caminho do 3D troca `S.m` dentro do bloco do 3D sem conferir `S.sv`.
- **Correção:** acessor em `S.m` — trocou o módulo escolhido (qualquer caminho), `S.sv` é conferido contra divisórias + 1 do módulo novo. `S.sv` é estado de tela.
- **Risco que fica (para aprovação):** `gv(i)` com `i` fora de divisórias + 1 ainda cria vãos (s42, `gv(5)`: 1 → 6). O caminho comprovado que chegava lá está fechado; nenhum modelo do catálogo tem vãos além de divisórias + 1.
- **Teste:** `testSelecaoVaoEscolhidoExisteNoModuloEscolhidoDepoisDoToqueNo3D`: falha em 9ec0869, passa agora.

### SEL-TORRE: porta de cima virava a torre inteira (opção A aprovada pelo Adauto; commit desta entrada)
- **Reproduzir:** nos 9 modelos de torre de forno/micro-ondas, tocar na porta de cima e escolher 1 ou 2 portas (aba Portas ou 2 toques no vão "1 porta") → uma porta de 2100 mm, forno/micro/nichos somem (27 erros).
- **Causa raiz:** a torre é um vão `k:'oven'`; os comandos gerais de porta trocam o tipo do vão inteiro. Mesmo mecanismo já corrigido na geladeira (TORRE-GEL-PORTA).
- **Correção (opção A):** `torreForno(m,v)` = vão 'oven' em módulo de baixo com 1500 mm ou mais. Na torre, a seção geral de portas da aba Portas e "1 porta / 2 portas / correr" do menu do vão não aparecem; clique geral que ainda chegue é recusado com aviso ("Nada foi alterado"). A porta de cada vão se troca pelos botões que já existem ("Só este vão da torre"; torre antiga pelo "🚪 Trocar a porta", que é a conversão manual existente — nada é convertido sozinho). Balcão de forno (mais baixo) continua como era (frente com recorte).
- **Testes:** `testSelecaoPortaDeCimaDaTorreMudaSoAPortaDeCima` (9 torres × 3 caminhos; falha em 9ec0869, passa agora) e `testSelecaoTorrePortaDeCimaPeloVaoDaTorreMudaSoEla` (o caminho certo: só a porta de cima vira 2 folhas, forno/micro no lugar, medidas externas iguais, outras portas iguais, 3D e corte com as mesmas portas, desfazer/refazer e reabrir certos — passa nas duas versões, é garantia do caminho certo).
- **Correção de contagem:** o diagnóstico dizia 10 modelos; são 9.

## GV-P1: ler um vão que não existe gravava vãos fantasma (aprovado pelo Adauto em 17/11; branch `claude/arquemestre-fase2-selecao`)
- **Módulo:** todos os módulos com vãos (`m.v`), em todas as famílias.
- **Reproduzir:** `gv(99)` num balcão sem divisórias → `m.v` 1 → 100 (s42/s44). Também `gv(divisórias + 1)` em inferior, superior, torre, guarda-roupa, rack e estante (1 → 7, 2 → 8, 3 → 9). `gv(undefined)` devolvia `undefined` (erro em quem usasse).
- **Causa raiz:** `gv(i)` preenchia `m.v` até `i` sem conferir se o vão `i` existe (0 a divisórias). Investigação completa em `engenharia/GV_INVESTIGACAO.md`, proposta em `GV_PROPOSTA.md`.
- **Arquivos e funções:** `editor.html`, `gv` (linha 274), nova `gvPadrao` (o mesmo vão padrão de antes).
- **Correção:**
  - índice que não existe (negativo, quebrado, `NaN`, vazio, ou ≥ divisórias + 1) não grava nada e devolve um vão padrão solto (editar ele não muda o projeto e nenhum outro vão é usado no lugar);
  - fica anotado em `window.__gvInvalidos` (últimos 50) e no console;
  - índice que existe: igual a antes.
  - Sem migração: a sobra que já está gravada em projeto antigo fica como está.
- **Uso normal:** cozinha demo (todos os módulos, vãos e abas), os 142 modelos do catálogo (vãos × abas, peças, corte) e 3D → 0 chamadas inválidas, 0 erros.
- **Testes:**
  - falham em `9561fcd` e passam com a correção: `testGvVaoQueNaoExisteSemDivisoriasNaoGravaNada`, `testGvVaoQueNaoExisteComTresDivisoriasNaoGravaNadaEOsQueExistemSaoOsCertos` e `testGvVaoQueNaoExisteNaoGravaNadaEmTodaAFamiliaDeModulos`;
  - de garantia, passam nas duas versões: `testGvLimparDivisoesDesfazerRefazerEPorDeNovoNaoTrazVaoAntigo`, `testGvTrocarDeModuloPeloDoisDETresDNaoCriaVao`, `testGvProjetoAntigoComVaosSobrandoAbreSalvaEReabreSemMudarNada` e `testGvEditarVaoQueExisteSemConfiguracaoGravadaContinuaValendo`.
- **Não aparece para o usuário:** sem linha nova em `.github/novidades.txt`.

## GV-C: vão escolhido inválido depois de "Limpar divisões" (aprovado pelo Adauto em 17/11; commit separado da P1)
- **Reproduzir:** 3 vãos, o 3º escolhido, aba Divisões → Limpar divisões → `S.sv=2` num módulo de 1 vão até trocar de aba. Com a P1, ler esse vão devolve o padrão solto e fica anotado (1 chamada inválida); antes da P1, lia a sobra parada em `m.v[2]`.
- **Causa raiz:** o botão `#clr` zera `div/shv/dr/sr` e não ajusta o vão escolhido.
- **Correção:** `S.sv=0` no próprio botão (sem divisórias só existe o vão 1). É estado de tela: não muda peça, medida, configuração nem o que é gravado. `m.v` não é cortado, então o desfazer continua igual.
- **Fora do escopo autorizado (fica como risco):** outras camadas que mudam `m.div` direto no mesmo módulo. Com a P1, ler um vão que não existe nelas não grava nada.
- **Teste:** `testGvLimparDivisoesVoltaOVaoEscolhidoProPrimeiroNaHora` falha só com a P1 (`vão escolhido 2 de 1`, 1 inválida) e passa com o C.

## BKP-PONTOS: restaurar backup recusava o backup inteiro se algum arquivo tivesse ".." no nome (achado na validação da publicação, 17/11) — corrigido (autorizado pelo Adauto em 17/11)
- **Módulo:** backup completo, Android e Windows (`DataBackup.check`, introduzido na correção P0-02 de 16/11). iOS não tem: lá a entrada com ".." é só pulada, como antes.
- **Como apareceu:** a CI do Windows em modo teste (run 141, código do `5a468bf`) falhou em `DesktopCompatTest.backupCompletoERestauracao`. Esse teste passava na versão pública win-140 (`9f3dc3e`).
- **Reproduzido aqui:** `gradle test --tests '*DesktopCompatTest*'` com o cache `win-dev-deps`. Rodando sozinho ele passa; com a classe inteira ele falha.
- **Causa raiz comprovada:**
  - outro teste (`ponteDoEditorDeMoveis`) deixa na pasta de dados o arquivo `moveis-teste/.._fora.txt`. É um nome válido: a ponte do editor troca `../` por `.._`;
  - `check` recusa qualquer entrada cujo nome **contenha** `..` (`n.contains("..")`). Com isso o backup inteiro sai como "caminho inválido" e `stage` devolve false;
  - antes de 16/11 a proteção era por caminho canônico (só bloqueava sair da pasta).
- **Efeito para o usuário:** backup feito num aparelho que tenha qualquer arquivo com ".." no nome (ex.: "foto..jpg") não pode ser restaurado ("Nada foi alterado"). Não apaga nada, mas impede a restauração.
- **Correção proposta (mínima):** recusar só quando um **pedaço** do caminho for exatamente `..` (`n.split('/', '\\').any { it == ".." }`), mantendo as outras proteções, nos dois `DataBackup.kt`. Teste novo: backup com `notas/foto..jpg` restaura, e backup com `../fora.txt` continua recusado.
- **Publicação:** interrompida em Android, Windows e iOS até a autorização da correção.
- **Correção (autorizada em 17/11):** nos dois `DataBackup.kt` (Android e Windows), `n.contains("..")` virou `n.split('/', '\\').any { it == ".." }`. As outras proteções (raiz, `\\`, `:`, caminho canônico na extração, conferência do ZIP inteiro) ficam como estavam. iOS sem mudança.
- **Testes:**
  - `BackupCaminhoTest` (Android e Windows): nomes com pontos aceitos; `../`, `files/../..`, `files\\..\\`, `..`, `files/..`, raiz, `\\` e `C:` recusados;
  - sonda `tools/sondas/backup`: `nomesComPontosRestauram`, `projetoAntigoComFotoDePontosRestauraIgual` e `travessiasContinuamRecusadas`.
  - Antes da correção: `nomesComPontosSaoAceitos`, `nomesComPontosRestauram`, `projetoAntigoComFotoDePontosRestauraIgual` e `DesktopCompatTest.backupCompletoERestauracao` falham. Depois: sonda 16/16 e Windows JVM 134/134. Android JVM: na CI.

## TESTE-CUBA-PAREDE: expectativa velha contra a regra GEO-AVISA (achado na CI do iOS, 17/11)
- **Como apareceu:** a CI do iOS do `a17bcbf` (run 597) foi a primeira a compilar desde `9561fcd`. Dos 348 testes, 347 passaram no iPhone. Falhou só `testCubaArrastaNoTouchTecladoSomaLixeiraEParedeEncolhida`, nas duas tentativas: pedra em 2950 e lixeira em 2955 com a parede encolhida a 2400. O teste esperava as duas em 2400 ou menos.
- **Causa raiz:** comportamento mudado de propósito pela regra GEO-AVISA (Adauto, 16/11): "pedra e móveis soltos não são cortados pela parede".
  - Reproduzido aqui com o mesmo código do teste: em `0aa152c` (antes da regra) dá 2400/2400; no atual, 2950/2955.
  - A bateria daqui não lia esse formato (`(enc?["stFim"] as? Double) ?? 9e9`). Por isso o GEO-AVISA não atualizou a expectativa.
  - Medido: das 3.334 verificações dos testes, 380 só são conferidas pelo Xcode.
- **Correção (só o teste):** a expectativa passa a ser a regra aprovada: a pedra e a lixeira ficam **exatamente** onde estavam (2950 e 2955). O comentário do teste cita a regra e a data. O app não muda.
- **Risco registrado, não corrigido:** com a pedra ou a lixeira fora da parede encolhida, o app **não avisa** (`fgConflitos` só confere módulos). A regra GEO-AVISA pede aviso. É do editor, compartilhado com Android (apk-632) e Windows (win-143), e fica para decisão do Adauto.
- **Decisão do Adauto (17/11):**
  - a geometria atual da pedra, da lixeira e dos móveis soltos não muda;
  - a falta do aviso de objeto fora da parede fica como **melhoria pendente para as três plataformas**, fora desta homologação;
  - a correção do teste vale desde que o comportamento real siga a regra aprovada (a CI do iOS confere).

## P0-PAREDE: digitar a parede ou o pé-direito esmagava os móveis e cortava a pedra (autorizado pelo Adauto em 17/11; branch `claude/arquemestre-p0-parede`)
- **Versões afetadas:** públicas Android 1.0.632 e Windows win-143, e as anteriores. A homologação de 16/11 não pegou porque as sondas mudavam a parede pelo `setv`, sem passar pela cota.
- **Como reproduzir (versão pública):** cozinha demo, cota da parede no 2D, digitar 320 e depois 3600.
  - Todos os módulos ficam com largura 500 e x 0, e não voltam.
  - O aviso diz "Nenhuma medida foi alterada" (falso).
  - O mesmo com pé-direito 1500 ou 260, com "até o teto" sem pé-direito medido, e com guarda-roupa de 2400 e pé-direito 2000 (fica 2000).
  - O desfazer precisava de 2 toques.
- **Causa raiz (3 pontos):**
  1. `change` dos campos W/H/stT (`editor.html` ~2391): depois do `setv`, um laço gravava `o.w`, `o.x`, `o.h` e `o.b` de todos os módulos e cortava `S.stW`, fora da guarda GEO-AVISA.
  2. `stFollowAll`, chamado no `draw`: a conta do encaixe da pedra (`stFitCalc`) limita a pedra à parede. Mudar só a parede recalculava a pedra, que era cortada; a cuba andava e o fundo da pia trocava de módulo (`baseSemFundo`).
  3. Guarda do `roomClamp`: devolvia só largura e posição da pedra, não as pernas do L/U (`widA`/`widB`/`lenA`/`lenB`) nem a posição das cubas.
- **Correção:**
  1. Laço tirado. O mínimo de 500 mm do ambiente continua, mas avisa.
  2. A pedra acompanha só os módulos: assinatura `stModSig` dos módulos e móveis soltos; se só a parede mudou, a pedra não é recalculada.
  3. A guarda devolve a pedra inteira (pernas e cubas).
- **O que não mudou:** a regra aprovada "a pedra acompanha os módulos" (mexer nos módulos ainda reencaixa a pedra), os outros caminhos de parede, layout e fórmulas.
- **Testes:** os 3 falham na versão pública e passam agora.
  - `testP0ParedeEPeDireitoDigitadosNaoMexemNosMoveis`: 7 caminhos — cota W 320/1500, cota H 1500/260, "até o teto", `setv` e campo da parede do ambiente;
  - `testP0ParedeMenorQueOsMoveisSoAvisa`: nada muda, o aviso do mínimo e o de conflito aparecem;
  - `testP0ParedeDesfazRefazReabreEGuardaRoupa`: desfazer, refazer, salvar/reabrir, voltar a parede, guarda-roupa de 2400 com pé-direito 2000.
- **Contorno na versão pública até atualizar:** ↶ Desfazer antes de fechar o projeto.
- **Regressão achada e corrigida na homologação:** a 1ª assinatura (`6a319d7`) só tinha medidas e posição dos módulos, então ligar o tamponamento não fazia mais a pedra crescer 30 (`testTamponamentoNaoEntraNaPedraNemEmOutroModuloESemEspacoNaoLiga`). Agora a assinatura leva tudo que o `stFitCalc` lê, menos a parede: tamponamentos, recuo, fundo, nicho, lava-louças solta e as outras pedras. Os 36 testes de pedra e de P0 passam.
- **Homologação da P0 (`b9da40b`, 17/11):**
  - **Bateria:** 349 de 351. As 2 falhas não são da P0:
    - tamponamento b590 × b1410: já documentada, falha igual na versão pública;
    - `testFitaDaBaseEmbaixoDaPortaPintaPeloToque`: oscila neste ambiente. Com a máquina livre, 3 rodadas seguidas falharam 3/3 na versão pública `7c939bc`, 2/3 na P0 antiga e 3/3 na atual. Passou na CI do iOS (iPhone). Fica como teste instável, para investigar à parte.
  - **Sondas:** 25 de 29 idênticas às de `d669be5`. As diferentes: s10 e s25 só nos números de linha (+7); s21 só em horários e ids; s24 só nos tempos, com os contadores de vazamento iguais.
  - **Backup:** 16 de 16.
  - **Custo da assinatura da pedra:** 0,06 ms por desenho com 36 módulos.

## F3-TOQUE: o 1º toque num módulo não escolhido movia o módulo (Fase 3 item 1; decisão do Adauto em 17/11; branch `claude/arquemestre-fase3-precisao`)
- **Reproduzir (versão pública):** 2 balcões, A escolhido. Encostar o dedo no B e deslizar 60 px. B fica escolhido e já sobe 290 mm (vertical) ou anda 290 mm de lado (horizontal).
- **Causa:** `pointerdown` do 2D (`editor.html` ~1246–1250). Com o módulo não escolhido (`!was`), o app escolhia e armava `drag={t:'m'}` no mesmo gesto.
- **Correção:** com `!was`, o resto do gesto vira `drag={t:'pan'}`, o mesmo do toque no fundo, e só rola a vista. Com o módulo já escolhido, arrastar move como antes.
- **Testes:**
  - `testF3PrimeiroToqueEmModuloNaoEscolhidoSoEscolheNuncaMove`: falha na versão pública e passa agora.
  - **Expectativa adaptada (pedido do Adauto de 17/11):** o ajudante `drag2` de `testImaDoTopoAlinhaAereo…`, `testTocarOuSegurarOModulo…` e `testModuloNaoFazNadaSozinho…` agora escolhe o módulo antes de medir e arrastar. O que eles verificam (ímã, encostar, não fechar folga) não muda, e eles passam nas duas versões.
  - 20 testes de toque e arrasto passam nas duas versões.

## F3-SEL: divisória escolhida sem tocar nela, 2 toques que não abrem o menu e tremida que move (Fase 3 itens 2, 3 e 5; decisão do Adauto em 17/11)
- **Reproduzir (versão pública, 2 balcões de 2 vãos):**
  - toque a 16 px da divisória escolhe a divisória em qualquer zoom (o alcance era 22 px, e a área da divisória crescia com o zoom: 40 px no VB 450, 78 px no VB 225);
  - 2 toques no vão com 460 ms de um soltar ao outro não abrem o menu (limite 430 ms, contando o tempo do dedo apertado);
  - 2 toques a 16 px da divisória: o 1º escolhe a divisória e o menu não abre;
  - tremida de 8 px no módulo escolhido anda 15 mm; 7 px no 1º de 2 toques cancela os 2 toques.
- **Causa:** limites soltos e em unidades diferentes: `tapCount` (430 ms, 34 px), `pointerup` (6 unidades do SVG), zona morta do arrasto (6 px), alça da divisória `Math.max(18, …40 px…)` e a camada da divisória (22 px fixos).
- **Correção (`editor.html`):** uma constante `SEL` em px de tela: toque até 10 px; 2 toques até 500 ms de um soltar ao outro e 40 px; divisória só dentro da própria área (12 px de cada lado, nunca mais que metade do vão menor); o 2º de 2 toques no vão não vira divisória. Sem mudança de layout, peça ou medida.
- **Outros módulos (§11.2):** o mecanismo é o mesmo para todos os módulos do 2D comum (inferiores, superiores, torres, painéis). O editor por vãos (guarda-roupa, armário alto) tem a sua própria seleção (~9 px) e não foi mexido.
- **Testes:** `testF3SelecaoDivisoriaDoisToquesETremidaIguaisEmQualquerZoom` (relógio controlado no teste): falha na versão pública em 5 de 6 conferências e passa agora.
- **Expectativa adaptada (pedido do Adauto de 17/11):** o ajudante `drag2` de `testImaDoTopoAlinhaAereo…`, `testModuloNaoFazNadaSozinho…` e `testTocarOuSegurarOModulo…` tinha a zona morta antiga (6,5 px) escrita no teste. Agora lê `SEL.mov` do app (10 px; 6 na versão pública). O que eles conferem não muda, e passam nas duas versões.

## F3-MED: medida digitada fora do limite trocada em silêncio e campo arredondado (Fase 3 item 6; decisão do Adauto em 17/11: recusar com aviso)
- **Reproduzir (versão pública, Balcão 2 portas 900×820×560):** digitar largura 3 → vira 100; altura 3 → 290; profundidade 99999 → 1200; largura 99999 → 3160 (encaixa na parede). Nenhum aviso, e o campo mostra o que foi digitado. Largura 605,5 grava 605,5, mas o campo mostra 606.
- **Causa:** o `sanM` corta a medida no limite (`c('w',100,6000)`, `c('d',100,1200)`, altura mínima pelas peças) a cada desenho, sem avisar; `inp`/`syncInputs` usam `Math.round`.
- **Correção (`editor.html`):** `setv` testa a medida numa **cópia** do módulo com o próprio `sanM` (mesma conta, sem segunda regra de limite). Se o `sanM` mudaria o valor, a medida é recusada: nada muda, nenhum passo novo no desfazer, aviso com o mínimo ou o máximo, e o campo volta a mostrar o valor gravado. Enquanto digita (tecla a tecla) não avisa; avisa no OK ou ao sair do campo. O campo mostra o décimo gravado.
- **Fica igual:** medidas válidas, décimo virando folga na peça, a parede e o pé-direito (P0, outra branch), "Do chão" e o encaixe na parede de largura válida (perguntas 8 da Fase 3, sem decisão).
- **Outros módulos (§11.2):** o caminho é o mesmo para todos os módulos que usam os campos do painel (`data-k` w/h/d e as medidas externas wE/hE/dE).
- **Teste:** `testF3MedidaInvalidaRecusadaComAvisoECampoMostraODecimo`: falha na versão pública (6 de 8 conferências) e passa agora.

## F3-SETA: seta de trás do 3D não diminui depois de "tampou até o fundo" (Fase 3 item 7)
- **Reproduzir (versão pública):** aéreo afastado 300 mm da parede, tamponamento esquerdo; puxar a seta de trás até "tampou até o fundo" (681). Empurrar a seta pra dentro ~60 mm: a peça continua 681.
- **Causa:** `pointermove` das setas do 3D (`editor.html`, seta `ek`): qualquer posição até 120 mm da parede grudava na parede, também empurrando pra dentro.
- **Correção:** só gruda na parede quando o dedo puxa em direção a ela (ou se passaria da parede). Empurrando pra dentro, diminui.
- **Teste:** `testF3SetaDeTrasDo3DDiminuiDepoisDeTamparAteOFundo`: falha na versão pública (fica 681) e passa agora (621). Puxar de novo continua grudando no fundo.

## F3-REGN: "Réguas por lado (camadas: 1 a 3)" aceitava qualquer número (Fase 3 item 7)
- **Reproduzir (versão pública):** aéreo com engrosso cava; digitar 4 → grava 4 e gera 3; 0 → grava 0 e gera 2; 1,5 → grava 1,5. Sem aviso.
- **Correção:** só 1, 2 ou 3 são gravados; outro número avisa, não muda nada e o campo volta ao valor que vale.
- **Teste:** `testF3CamadasDoEngrossoCavaSo1a3ComAviso`: falha na versão pública e passa agora.

## F3-MENU: menus mudando de lugar entre os módulos (Fase 3 item 1; decisão do Adauto em 17/11: ordem fixa)
- **Reproduzir (versão pública):**
  - abas do editor por vãos: Divisões › Gavetas › Internos › Portas › Eletros › Estrutura › Cores, diferente do editor normal (Cores › Estrutura › Divisões › Portas › Internos › … › Eletros);
  - menu de 2 toques: "1 porta" a 31 px do topo no balcão, 260 px no armário alto e 316 px no guarda-roupa, porque o quadro "Por dentro deste vão" entra antes dos botões de frente.
- **Correção:** abas do editor por vãos na ordem do editor normal (Gavetas junto de Divisões); o quadro "Por dentro / Só esta parte" vai para depois dos botões de frente. Nenhum botão novo ou tirado.
- **Não reproduzido:** o vazamento da aba Portas para o editor por vãos (FASE3 1.B). Na sonda, entrar no editor por vãos com a aba Portas aberta não mostrou "Modelo da porta" fora da aba Portas. Fica como risco.
- **Teste:** `testF3MenusNaMesmaOrdemEmTodosOsModulos`: falha na versão pública e passa agora.
- **Expectativa adaptada (pedido do Adauto de 17/11, ordem fixa):** a ordem das abas no menu rápido de `testDoisToques…` (linha com "abas:").

## F3-AZUL: azul de seleção forte (Fase 3 item 4; decisão do Adauto em 17/11: mais suave sem perder a identificação)
- **Mudança:** módulo escolhido no 3D (Tamanho) de 40% para 25% de azul; divisórias do editor por vãos sem escolha de 0,35 para 0,22 de opacidade. A divisória escolhida continua vermelha e a cor continua #2f6be0.
- **Não mexido:** botões escolhidos (`.sel`), contorno do módulo no 2D e tamponamento. Se o azul forte for outro, um print resolve.
- **Teste:** só visual (imagens antes e depois no relatório). Nenhum teste da bateria depende dessas opacidades.

## PLANO DE CORTE (Adauto 17/11): peça tirada por identidade, toque longo, rodapé fora do corte (opção A) e brancos juntos — branch `claude/arquemestre-plano-corte`
- **Como era (versão pública):**
  - "− tirar" guardava em `S.cutOff` só tipo|material|cor|nome|medida com uma contagem. Duas peças iguais (a lateral de dois balcões iguais) não tinham como sair uma específica: saía "uma delas".
  - Não havia toque longo nem clique direito na peça do plano.
  - Não havia como tirar o rodapé do corte. O rodapé contínuo (módulos encostados) é uma peça só, ligada a todos os módulos do trecho.
  - Cor de fora branca (ex.: Branco Supremo) ia para chapas separadas da caixa branca (`sameFin` era calculado e não usado).
- **Identidade (PC-ID, decisão do Adauto: uma só, compartilhada):** `uid` do módulo (o `m.uid` que já existia, usado no empilhamento) + `pk` da peça + nº da ocorrência dessa `pk` no módulo (o fundo grande de guarda-roupa sai em 2 peças com o mesmo `pk`: achado em 6 modelos do catálogo). Sem índice de módulo. Cópia de módulo com o mesmo `uid`: só o primeiro fica com ele (mesma regra do `stkSync`) e a cópia não herda o que foi tirado. O `uid` só é criado quando a pessoa tira uma peça (nenhum projeto muda ao abrir).
- **`S.cutOff` reaproveitado:** chave nova `@uid|pk|n` (valor 1) ao lado das chaves antigas de contagem, que continuam valendo. Mesmo `offAdd`, mesmo "Fora do plano · ↩ Voltar". Passa pelo desfazer (histórico por estado). Orçamento usa `sheetPlan(1)`, que já ignora o que foi tirado: não muda.
- **Toque longo (PC-TOQUE):** 1,5 s parado (até 10 px) abre o menu com a peça, o módulo, 🗑 Remover peça (pede confirmação) e Cancelar; o clique direito abre o mesmo menu. Rolar, arrastar ou soltar antes não abre; o "click" depois do toque longo não vira 3D nem "cortada".
- **Rodapé (PC-ROD, opção A):** aba Estrutura › Rodapé: "Incluir no plano de corte · todos os rodapés deste módulo" e, com um rodapé escolhido no 2D ou no 3D, "· só este". Rodapé contínuo com o trecho de um módulo fora: o corte fica com os trechos que sobraram (3 balcões 800+600+700: 2100 → 800 e 700), frente e trás separados. 2D, 3D e medidas não mudam.
- **Brancos (PC-BRANCO):** peça de cor branca (qualquer branco, pelo nome) vai para as chapas da caixa quando a caixa é branca; sem caixa branca, os brancos de cor se juntam entre si. As chaves antigas de "− tirar" continuam com o tipo original (não reaparecem peças tiradas).
- **Testes (falham na versão pública e passam agora):** `testPlanoDeCorteToqueLongoTiraSoAquelaPecaPelaIdentidade`, `testPlanoDeCorteRodapeForaDoCorteRodapeContinuoFicaSoComOsTrechos`, `testPlanoDeCortePecaBrancaDeQualquerBrancoVaiProMesmoGrupoDaCaixaBranca`. Os 4 testes antigos do plano de corte passam nas duas versões.
- **Pendente / risco:** rodapé corrido das fileiras em L (`cutGroups_lr`): tirar um trecho só tira o rodapé inteiro quando todos os trechos estão fora (não divide). Peça grande dividida em partes ("em n partes"): cada parte tem a própria ocorrência.

## TESTE-RECUO: testes novos não compilavam no iOS (CI 604, 17/11)
- **Erro:** `insufficient indentation of next N lines in multi-line string literal`. O JavaScript dos testes novos começava na coluna 0; no Swift, o texto entre `#"""` e `"""#` tem que estar pelo menos tão recuado quanto o `"""#`. A bateria do Windows/Chromium lê o JS direto e não acusa.
- **Correção:** só recuo (8 espaços) nas linhas do JS dos testes novos. Nenhuma conferência mudou.
- **Prevenção:** conferir o recuo dos blocos `#"""` antes de cada commit de teste (script na pasta de rascunho da sessão).
- **Bateria do Windows (run 41, 17/11):** 349/351.
  - `testTamponamentoNo2D…` também falha na versão pública.
  - `testOpcaoMarcadaSempreMudaAlgumaCoisa` acusou o "Incluir no plano de corte" do rodapé como opção que não muda nada. Esse teste só olhava peças, `cutLines` e custo, e a opção muda o plano de corte (`S.cutOff`).
  - **Expectativa adaptada (pedido do Adauto 17/11):** o teste também olha o `S.cutOff`. Continua exigindo que toda opção marcada mude algo. Passa nas duas versões.

## F3-SEL-REGRESSÃO: 2 pares de toques viravam 4 toques (podia travar o módulo) e a divisória não pegava logo depois de arrastar (achado na bateria final da Fase 3, 17/11)
- **Testes que pegaram:** `testDoisToquesNoVaoDeCimaAteOTetoRipadoPainelOuFechamento` (versão pública 3/3; F3-SEL 0 a 1 de 3, intermitente) e `testDivisoriaArrastaComODedoEmQualquerProjetoECaminho` (12 px do lado não arrastava).
- **Causa 1 (commit 469c0d0):** a janela dos 2 toques passou a 500 ms contados de soltar a soltar. Dois pares de 2 toques com ~450 ms entre eles somavam 3 e 4 toques (4 toques travam o módulo).
  - **Correção:** contar do 1º soltar ao 2º encostar, até 350 ms (é o número da proposta aprovada). O tempo do dedo apertado não conta, e pares separados não se somam.
- **Causa 2:** arrastar uma divisória contava como toque. O toque seguinte, em até 500 ms, virava "2º toque" e não pegava a divisória.
  - **Correção:** se a divisória andou, o soltar não conta como toque.
- **Causa 3:** a área da divisória ficou estreita demais em vão estreito: só até metade do vão menor, e com 12 px exatos de fora por arredondamento.
  - **Correção:** até 12 px de cada lado, contando a borda. Em vão estreito, até 35% do espaço entre as divisórias, como no pedido antigo do dedo que errava a divisória.
- **Teste F3 ajustado:**
  - "2 toques com o dedo apertado 150 ms e 330 ms entre soltar e encostar" abre o menu (falha na versão pública);
  - "2 pares com 400 ms entre eles" não trava o módulo.

## SEG-NOMES — iOS pulava no backup, e as 3 plataformas na sincronização, arquivos com ".." no nome (17/11/2026, auditoria geral, P0)
- **Defeito:**
  - **Backup no iOS:** `ios/Arquemestre/Data/Backup.swift` restaurava pulando, **sem avisar**, todo nome com ".." (`contains("..")`). Uma foto `foto..jpg`, vinda do backup do Android, sumia no iPhone.
  - **Sincronização Wi-Fi:** `safeName` (SyncCore no Android, no Windows e no iOS) recusava qualquer nome com "..". A foto não era enviada nem recebida.
- **Causa:** a regra confundia "dois pontos seguidos no nome" com "subir uma pasta".
  - O Android e o Windows já tinham corrigido isso no backup (BKP-PONTOS: só um pedaço do caminho igual a ".." é travessia).
  - O iOS e a sincronização não acompanharam.
- **Correção (decisão do Adauto em 17/11: aceitar nomes válidos e bloquear só caminhos inseguros):**
  - **Backup do iOS:** recusa só um pedaço do caminho igual a "..", ou caminho que começa por "/" ou "\". A conferência de que o arquivo cai dentro da pasta de restauração continua.
  - **Sincronização:** o nome é de um arquivo só. Recusa vazio, mais de 120 caracteres, barra, contrabarra e os nomes "." e ".." sozinhos.
- **Testes (commit `a215f60`, antes da correção):**
  - **iOS:** `BackupSafetyTests.testRestoreKeepsNamesWithDoubleDotsAndStillBlocksTraversal` restaura `foto..jpg`, `a..b/c.json` e `projeto..v2.json` com o conteúdo certo. `files/../fora.txt` e `files/projects/../../../fora2.txt` não são gravados fora.
  - **iOS:** `SyncInteropTests.testCodigoDaTelaEPacoteInvalido` confere `safeName`.
  - **Android e Windows:** `SyncTest`, "foto com dois pontos seguidos no nome passa" (mesmos bytes) e ".." recusado.
- **Prova:** CI no `a215f60` (só os testes), que deve falhar, e no commit da correção, que deve passar.

## N03 — gravação do arquivo dos projetos que falhava sem aviso e fazia voltar o projeto velho (17/11/2026, auditoria geral, P0)
- **Reproduzido** na versão publicada, com o teste `testGravacaoDoArquivoDeProjetosQueFalhaAvisaENaoVoltaOProjetoVelhoAoAbrir`:
  1. O aparelho recusa gravar o `projects.json` (sem espaço).
  2. Nenhum aviso aparece.
  3. Na abertura seguinte, o app carrega o arquivo velho (v1) por cima do que foi feito (v2), que ficou só na cópia do navegador.
  4. O próximo salvamento automático grava o velho de novo.
- **Causa:**
  - Os 3 nativos engoliam o erro do `putFile`:
    - Android: `runCatching` sem retorno;
    - Windows: devolvia `""`;
    - iOS: `try?` assíncrono.
  - Na abertura, o `pjsEscolhe` sempre prefere o arquivo quando ele tem projetos.
- **Correção:**
  - **Android:** `putFile` devolve Boolean.
  - **Windows:** responde `"true"`/`"false"` e a ponte usa `B('putFile')`.
  - **iOS:** o `projects.json` passa pelo canal síncrono e responde `"ok"`. Os outros arquivos seguem assíncronos, para não pesar no toque.
  - **Editor:** quando a gravação falha, avisa uma vez e guarda uma marca (`arque.projects.v1.pend`) com a assinatura do arquivo velho. Na abertura:
    - se a marca existe e o arquivo é o mesmo de então, vale a cópia mais nova do navegador;
    - se o arquivo mudou por fora (restauração de backup), vale o arquivo, como sempre.

    A marca sai quando uma gravação dá certo.
- **Teste:** falha na versão publicada e passa na correção.
- **Ainda não testado:** a falha real de espaço no aparelho. O retorno nativo é conferido na compilação e no fluxo de teste do Windows.
- **Aviso à pessoa:** é um texto curto (toast). Não muda o layout.

## N04 — dados do projeto que não iam no arquivo salvo (17/11/2026, auditoria geral, P0)
- **Reproduzido:** sonda e teste `testDadosDoAmbienteEEscolhasDo3DVoltamDepoisDeSalvarEReabrir`. Ao salvar e abrir de novo, 7 dados voltavam ao padrão:
  - `S.pw`: medidas do gerador de painéis de parede;
  - `S.RDw` e `S.RDs`: profundidade original da sala quando a parede lateral a estica;
  - `S.rodLast`: última altura do rodapé, usada ao religar;
  - `S.deco`, `S.tvLogo` e `S.tvAnim`: escolhas do 3D.
- **Também:** o desfazer não voltava a escolha de decoração.
- **Causa:** esses campos não estavam no `snapState` (nem nos embrulhos dele). Enquanto o app ficava aberto, eles continuavam na memória e passavam até para o próximo projeto aberto.
- **Não afeta:** peças, móveis e painéis já criados (`S.rp`), que sempre foram salvos.
- **Correção:** mais um embrulho de `snapState`/`loadState`, no mesmo padrão dos outros (`tz`, `pxk`…).
  - **Ao salvar:** o campo vai junto só quando existe, então projeto antigo não ganha nada.
  - **Ao abrir:** volta o que está no arquivo e apaga o que vier do projeto anterior.
- **Teste:** falha antes (commit do teste) e passa depois.

## N13 — vídeos do editor fora do backup no Android e no Windows (17/11/2026, auditoria geral, P0)
- **Encontrado na auditoria:** no iOS, cada vídeo do editor (IndexedDB `arque-photos`, `kind:"video"`) é copiado para `video_<id>.json` pelo `EditorMediaBackup.js` e entra no backup completo. No Android e no Windows o script não era carregado e a ponte não tinha `putVideo`. O vídeo ficava só no IndexedDB do WebView, fora do backup, e se perdia ao trocar de aparelho ou restaurar.
- **Causa:** o espelhamento dos vídeos foi feito só no iOS. Fotos já iam pelos três (`photo_<id>.json`).
- **Correção (sem mudar o editor):**
  - **Script:** o mesmo `EditorMediaBackup.js` fica agora também em `app/src/main/assets/`, com cópia idêntica conferida por teste.
  - **Vídeos grandes:** vídeo acima de 64 MB fica no aparelho, com o aviso "não vai no backup". No iOS, com `window.__mediaKeepBig` ausente, nada muda.
  - **Android:** `MoveisBridge.putVideo` → `EditorVideo.save`; o script é injetado no `onPageFinished`.
  - **Windows:** a ponte ganha `putVideo:B('putVideo')`, o script vai no `editorHtml()` e o asset entra no `build.gradle.kts`.
  - **`EditorVideo.save`:**
    - id só `[A-Za-z0-9_-]`, até 120 caracteres;
    - `kind` precisa ser `"video"`;
    - `data:` precisa estar em base64 válido;
    - até 64 MB;
    - gravação atômica (temporário + troca de nome).
- **Testes:**
  - `EditorVideoTest` (Android e Windows): vídeo válido grava; id que sobe pasta, id com barra, outro tipo, base64 quebrado e texto que não é JSON não gravam nada; o script é igual ao do iPhone.
  - `DesktopCompatTest.ponteDoEditorDeMoveis`: a ponte responde true/false.
- **Validação:** CI Android 641 e Windows 150 (commit 2089f26).
- **Pendente:** teste de ponta a ponta no aparelho (gravar vídeo no editor → backup → restaurar em outro aparelho). Precisa de aparelho real; ainda não verificado.

## GAV-SET e GAV-EXCESSO — altura da lateral da gaveta vale pro conjunto todo (pedido do Adauto, 18/11)
- **Pedido:** mudar a altura da lateral de uma gaveta muda as laterais de todas as gavetas do mesmo conjunto (acima e abaixo), não só as duas da gaveta tocada.
- **Reproduzido:**
  - gaveteiro de 4: a lateral da gaveta 3 em 100 deixava só a gaveta 3 com 100; as outras continuavam com 57;
  - corte antes: 2× 107, 2× 57, 2× 100, 2× 70.
- **Causa:** o ajuste à mão (`m.po` da lateral) entra só na caixa daquela gaveta (`gbOv` soma as 2 laterais da mesma gaveta).
- **Achado junto (GAV-EXCESSO):** pedir mais que o máximo da frente guardava o excesso (pediu 120, ficou 107,8, mas guardou +63). A redução seguinte saía errada (pediu 70, dava 83,8). Já acontecia com 1 gaveta, antes deste pedido.
- **Correção:** `gavSetSync`, ligado no `poAlign`, que já roda depois de digitar, dos botões finos e do arrasto no 3D.
  - Lê a altura que o `partsOf` deu e põe o mesmo ajuste de altura em todas as gavetas do mesmo vão do mesmo módulo, inclusive a editada, com a diferença exata.
  - Não mexe em frente, largura, profundidade, posição, folgas nem corrediça.
  - Se alguma não cabe, o conjunto volta pra altura anterior e avisa.
  - Desfazer e refazer: uma operação só.
  - Quando a altura pedida passa do máximo em todas, todas ficam no máximo, como já era com 1 gaveta.
- **Teste:** `testLateralDeUmaGavetaMudaTodasAsGavetasDoConjunto`.
  - Cobre 2, 3, 4 e 5 gavetas, mexendo na primeira, numa do meio e na última; aumentar, passar do máximo e diminuir; desfazer e refazer; frentes; salvar e reabrir; plano de corte; outro conjunto do mesmo módulo; outro módulo.
  - Falha antes (fab3d8b) e passa depois (0f45970).
- **Fora deste pedido (sugestão):** a altura da frente/costa da gaveta também é altura da caixa e não foi ligada ao conjunto. A caixa interna do guarda-roupa (caixote) usa outras peças.

## DUPLO-TOQUE — 2 toques não funcionavam na geladeira e nas torres altas (pedido do Adauto, 18/11)
- **Auditoria:** 2 toques em todos os itens do catálogo (567 itens, um editor novo por item).
  - Falhavam 8: as 2 caixas da geladeira, a Torre do banheiro e 5 torres da sala (torre 2 portas, torre 1 porta, armário alto de correr, cristaleira, estante torre).
  - Os demais abrem o que já era aprovado: menu do vão, ajustes das gavetas, configuração da porta de correr.
- **Causa (2 classes, mesmo mecanismo):** o `pointerup` dos 2 toques procura o módulo com `closest('#mod')`. Dois desenhos ficam por cima do módulo, fora do grupo dele:
  - o eletro no nicho (`data-ap`, a geladeira);
  - o puxador invisível da prateleira interna do módulo selecionado (`data-ish`, faixa de 20 px).
- **Correção:** só para os 2 toques, quando o toque cai num desses dois, vale o módulo que está embaixo (`elementsFromPoint`).
  - 1 toque continua igual: pega a geladeira ou a prateleira.
  - 4 toques não travam por cima.
  - Sem tratamento por tipo de móvel.
- **Teste:** `testDoisToquesFuncionamNaGeladeiraENasTorresComPrateleira`, com toque e mouse, zoom normal e com zoom; o módulo não sai do lugar. Falha antes (7a2b277) e passa depois (f18e74f).
- **Regressão:** auditoria por categoria antes e depois, sem nenhum item que funcionava parando de funcionar.

## CANTO-SOZINHO — abrir o projeto empurrava o móvel da parede do lado (achado no pedido das paredes, 18/11, P0)
- **Reproduzido:** projeto salvo com o balcão da parede da esquerda a 49 mm do canto. Só de abrir e esperar 0,25 s, ele ia de 630 para 581 e ficava salvo assim.
  - Em 15 projetos gerados (abrir, tocar, trocar de parede), 7 tinham móveis mudando sozinhos. Um armário foi de 1034 para 558 e uma geladeira de 100 para 715.
- **Causa:** o encosto no canto entre paredes (A55, 15/11: "chegou perto, encostam") não sabia quem foi mexido. Na 1ª conferência depois de abrir, empurrava o módulo da parede do lado (ou o do fundo).
  - Isso fere a decisão de 16/11: o app nunca muda posição sozinho.
- **Correção:** cada módulo tem a posição anotada.
  - Abrir o projeto e desfazer só anotam onde cada um está.
  - Só o módulo que mudou de posição ou medida, ou acabou de entrar, anda até encostar.
- **Testes:**
  - `testTrocarDeParedeEMexerNaGeladeiraNaoMoveNenhumMovel`: abrir; geladeira com 1 e 2 toques; fundo → esquerda → direita → fundo pela barra; escolher um módulo na esquerda e trocar; salvar e reabrir. Nada muda. Falha antes (84e7db9) e passa depois (062a536).
  - O `testModulosDeParedesDiferentesEncostamNoCantoSemEntrar` (A55) continua passando.
  - Sonda com 15 projetos: 0 mudanças depois da correção.
- **Risco anotado:** posição digitada perto do canto ainda encosta (a pessoa mexeu). Fica pra decisão do Adauto se a posição digitada deve valer exatamente.

## PAREDE-ESPELHADA — a parede da esquerda aparece invertida no 2D (pedido do Adauto, 18/11) · corrigido na representação
- **Medido:** no 3D o fundo fica em z = 0. Olhando a parede da esquerda de dentro do ambiente, o canto do fundo fica à **direita**. O 2D mostrava o canto à esquerda: **invertido**. Fundo e direita estavam certos.
- **Causa raiz:** as paredes do lado guardam x a partir do canto do fundo. O `draw()` desenha x = 0 à esquerda da tela nas duas paredes laterais; na da esquerda devia ser o contrário.
- **1ª tentativa (revertida, `c10930d`):** virar as coordenadas (`wvFlipE`) e espelhar o 3D por dentro.
  - Quebrou 4 testes aprovados: pedra, encosto entre paredes, canto em L e espaçador.
  - No 3D isolado, deu 32 sobreposições de módulo dentro de módulo.
- **Decisão do Adauto (18/11):** "Manter físico, corrigir nomes". O 3D, as posições, os dados e o corte não mudam. Só o 2D da parede esquerda é desenhado como visto de dentro, e os nomes dos lados no painel seguem quem olha.
- **Correção (só representação, bloco no fim do `editor.html`):**
  - Depois de `draw()`, na parede `e` (fora do "Só ele no 2D"), o conteúdo do `#svg` vai pro grupo `#wvmir` com `matrix(-1 0 0 1 900 0)`. Espelha o quadro inteiro (0–900), então o que cabe no desenho normal cabe no espelhado.
  - Cada texto é desvirado em volta do próprio centro e continua legível.
  - `px(ev)` devolve o ponto espelhado. Toque, 2 toques no vão e arrasto usam as contas de sempre, a partir do canto.
  - Nomes: o painel (`#bd`) troca esquerdo↔direito nos móveis da parede esquerda (`ladoNaEsquerda`). Não troca nomes de parede, nem "lado do canto", nem os seletores de parede.
- **Ajuste (18/11):** a 1ª versão espelhava em volta da parede (eixo `2·OX + W·K`). Com o móvel no fim da parede, o "⚠ pé-direito não medido" do móvel saía 108 px pra fora do quadro.
  - Medir o texto e empurrar o desenho não serve: o aviso some e aparece conforme o móvel escolhido, e o desenho andava entre o 1º e o 2º toque (o 2º toque caía fora do vão).
  - Correção: eixo fixo 900, a largura do quadro (`setVB`).
- **Ajuste 2 (18/11, CI iOS 630):** o eixo fixo 900 tirava a parede esquerda da vista no celular, que enquadra a vista na parede.
  - **Sintoma:** no iPhone, `testDoisToquesNoVaoDeCima…` não achou o vão ("nenhum"). Reproduzido na janela 440x956.
  - **Correção:** volta o eixo da própria parede. Só o texto que passaria da borda esquerda (como o aviso do pé-direito) vai pro outro lado da sua linha, no espaço acima do móvel. O desenho não anda.
  - O teste do arrasto passou a usar a distância na escala da tela (800 mm). No iPhone e no iPad, 150 px fixos batiam no limite, inclusive na parede do fundo.
  - **Validação:** passa em 440x956, 1032x1376 e notebook.
  - **Commits:** `a6d7cc1` (teste), `7d7fd3c` (correção).
- **Não mudou:** `S.mods`, `m.x`, `m.wing`, `tl`/`tr`, `pk`, o ajuste por peça (`po`), `partsOf`, `cutLines`, lista, plano de corte, orçamento e 3D.
- **Fica com o nome guardado (pendente de decisão):** a lista e o plano de corte. Lá o nome da peça faz parte da chave da marca "✓ cortada" (`offKey`/`ck`), e trocar apagaria marcas já salvas.
- **Testes:**
  - `testParedeDaEsquerdaNaoFicaEspelhadaNo2DNemNo3D`: ordem 2D × 3D, tamponamento, texto legível, dados e corte iguais.
  - `testParedeEsquerdaToqueDoisToquesEArrastoSeguemODesenho`
  - `testParedeEsquerdaNomesDosLadosSeguemQuemOlha`
  - `testProjetoAntigoComMoveisNaParedeEsquerdaAbreIgual`: posições, peças, corte, pedra com cuba, orçamento, 3D caixa a caixa, salvar e reabrir.
  - `testParedeEsquerdaAvisoNaoSaiDoQuadroEDesenhoNaoAndaAoEscolher`
  - Cada um falha antes da sua correção e passa depois. Os 4 testes que quebraram na 1ª tentativa passam.
- **Risco visual anotado:** na parede esquerda o desenho fica mais à direita do quadro. Com parede larga, a ponta da cota "Parede X" passa por baixo dos botões flutuantes (cadeado, lixeira, calculadora), como já acontece com o lado direito no desenho normal.
- **Commits:** `19ae71e`, `df6ea18`, `e2c1272`, `8896510`, `4460b2e`, `44553aa`, `4079a63`, `6bcdf6e`.

## AUDITORIA-GEOMETRIA e CENARIO-COMPLETO — itens 9 e 11 do pedido de 18/11 (auditoria, sem defeito novo)
- **Item 9, motor geométrico e plano de corte** (`testCatalogoInteiroMesmaPecaNo2DNo3DENoCorteSemDecimo`): no catálogo inteiro (142 modelos, 2971 peças de corte), nenhum problema:
  - nenhuma peça de corte com medida zero;
  - nenhuma com décimo (peça só em mm inteiro);
  - nenhuma fora do plano de corte;
  - nenhuma do corte fora do 3D;
  - nenhuma caixa do 3D sem peça de origem.
  - Comportamento correto conferido: o tamponamento de 30 mm do aéreo sai no corte como 2 réguas de 15 (chave "(régua)"); face e engrosso são partes da mesma peça.
  - O guarda da fita (`374faea`, "não aplicar desconto da fita de 1 mm no corte") continua valendo.
  - Teste de guarda: não houve defeito pra reproduzir antes.
- **Item 11, cenário completo** (`testCenarioCompletoDoClienteAoBackupTudoCoerente`), passando em notebook, 440x956 (iPhone) e 1032x1376 (iPad). Passos:
  1. cliente e projeto, paredes medidas;
  2. 4 módulos;
  3. gaveteiro pra parede esquerda;
  4. balcão da pia por vãos (basculante e 2 gavetas) e torre em 3 partes;
  5. tamponamento de cima e esquerdo;
  6. medida interna (vão 1170 = 1200 − 2×15);
  7. 3D sem peça faltando nem inventada;
  8. corte sem décimo;
  9. salvar, fechar e reabrir com peças e corte iguais;
  10. backup lido e restaurado com peças e corte iguais;
  11. o projeto original continua.
- **Regra que já existia, registrada (decisão do Adauto se quiser mudar):** ao passar um móvel pra outra parede, o lado que fica exposto ganha o tamponamento automático (`tlAuto`/`trAuto`). Medida e posição não mudam; só entra essa peça.

## VAOS-BALCAO — editor por vãos também no balcão de pia (pedido do Adauto, 18/11, item 8; resposta: "Aplicar isso para balcões de pia também")
- **Pedido (item 8):** escolher qualquer vão e pôr porta (comum ou basculante), gaveta (uma ou conjunto), prateleira (com engrosso ou sem recuo), divisória e puxador. Cada mudança só no vão escolhido. Exemplo dele: no balcão da pia, gaveta no vão de baixo e basculante no de cima.
- **Antes:** o editor por vãos (`rgFrom`/`rgInit`/`rgParts`) só ligava em torres (`soloOn`: altura ≥ 1500 ou "em cima").
- **Medido (18/11):** converter um balcão com a conta da torre mudava peças de fabricação:
  - porta 705 → 650;
  - "Moldura de acabamento" de 30 mm a mais;
  - em Balcão da pia, Balcão 2 portas e Balcão 1 porta.
- **Causa raiz:**
  - **Porta:** no editor normal, com travessa frontal a frente sobe e cobre a travessa (`tX_`/`tXv_` no `partsOf`); o `doorBox` do editor por vãos não aplicava essa regra.
  - **Moldura:** `moldFr` (tem frente?) só olhava `m.v`, e no editor por vãos as frentes ficam na árvore `m.rt`.
- **Correção (só balcão: não superior, abaixo de 1500, não "em cima"; torre não muda):**
  - `rgBalTx`: a frente de cima sobe com a mesma conta do editor normal (inclui rack/moldura e cava).
  - `moldFr` enxerga porta e gaveta na árvore.
  - Resultado: corte e posição de cada peça idênticos ao converter (Balcão da pia, 2 portas, 1 porta).
- **Entrada:** `soloOn` ("Editar só ele no 2D") converte o **balcão de pia**: `m.pia` (o "Balcão da pia") ou cuba na pedra em cima dele (`rgBalPia`). Só fica convertido se o corte (medidas, espessura, nome) e a posição de cada peça forem idênticos (`rgBalTenta`); senão volta e avisa. Sem mexer, sair do 2D volta igual (RGAUTO).
- **Não muda:** balcão que não é de pia, aéreo e o editor de hoje.
- **Teste:** `testBalcaoDaPiaNoEditorPorVaosGavetaEmbaixoBasculanteEmCima`.
  - Verifica: entrar sem mudar peça, sair igual, o exemplo do pedido (basculante em y 10 cobrindo a travessa; 2 gavetas por fora terminando em 710, como a porta normal), corte, outro balcão sem mudar, salvar e reabrir, balcão comum fica no editor de hoje, torre continua.
  - Falha em `e39e655` e passa na correção.
- **Não verificado:** balcão de pia com cuba na pedra (só o `m.pia` está no teste); aéreo (não pedido).
- **Commits:** `6a21984` (teste), `6a3b26f` (correção). Ramo `claude/arquemestre-vaos-balcao`.

## TAMP-DESCE — 2 toques na ponta do tamponamento de cima descem um tamponamento livre (pedido do Adauto, 18/11, item 7)
- **Pedido:** "Eu seleciono o lado que quero descer um tamponamento clicando na ponta duas vezes no 2D e o app pergunta descer tamponamento direito ou esquerdo, opção de inverter, aumentar ou diminuir ele também ao selecionar pelo arrasto".
- **Esclarecimento dele (18/11):**
  - "Tamponamento lateral é um tamponamento livre descendo esquerda ou direita";
  - "não mudar forma que já existe, apenas implementar";
  - "inverter é o mesmo dos outros já existente";
  - "procure ferramentas que já estão funcionando e agregue".
- **1ª versão (`7a54293`, substituída):** descer ligava o tamponamento esquerdo/direito do próprio móvel (`tl`/`tr`). Não era isso.
- **Correção (bloco TAMP-DESCE no fim do `editor.html`):** 2 toques no "Tamponamento de cima" no 2D abrem `#ttq`.
  - **Descer esquerdo/direito:** cria o **tamponamento solto que já existe** (`S.geo`, tipo `tamp`, o mesmo do "Tamponamento criado · arraste pra mover" do 3D), que já entra no corte (`geoCutPieces`, 30 mm = 2 × 15) e no 3D.
  - Ele fica encostado na ponta do de cima (posição tirada das caixas do 3D, `__build`), com a mesma profundidade, do topo do de cima até a base do móvel.
  - O tamponamento do móvel e o móvel não mudam. Tocar de novo tira.
  - **Inverter:** o `tpInvSet` que já existe, no de cima.
  - **Aumentar/diminuir:** no 2D, o tamponamento livre que desceu ganha uma alça por cima do desenho. A ponta de baixo anda com o dedo e o topo fica no lugar.
  - Os outros tamponamentos soltos continuam só desenho no 2D.
  - 2 toques no corpo do móvel continuam abrindo o vão.
- **Ajuste (18/11, "ela começa por baixo do tamponamento superior"):** o lateral livre começa embaixo do de cima e vai do fundo dele até a base do móvel (no aéreo 2 portas: h750, não 780).
  - O de cima passa por cima do livre também: a conta dele (`if(m.tt)` no `partsOf`), que já somava os laterais do móvel, soma `ttExL`/`ttExR`, a espessura do livre. Exemplo: de 1000 vai a 1030 com o esquerdo e a 1060 com os dois.
  - Tirar o livre apaga o campo e o de cima volta ao que era.
  - Falha em `2d50eaa` e passa na correção. Os 38 testes de tamponamento, o cenário e a auditoria passam em notebook e 440x956.
- **Ajuste 2 (18/11):** "A ideia é criar um tamponamento flutuante ou separado do corpo do módulo, como se fosse uma extensão que vira mesa" e "Livre eu controlo como quiser, sem dependência, sem puxar o outro".
  - Saiu o esticamento automático do de cima (`ttExL`/`ttExR`, do ajuste anterior). O de cima e o móvel não mudam.
  - O livre começa embaixo do de cima e, no 2D, é independente: pelo meio anda pra qualquer lado; pelas pontas de cima ou de baixo muda o tamanho.
  - Só não entra dentro de um móvel (peça sólida, CLAUDE.md §4).
  - Tocar de novo no menu tira o livre daquele lado, mesmo depois de movido (marca `dm` do móvel).
  - Falha em `efa5aaa` e passa na correção. Os 47 testes (tamponamento, peças soltas, cenário, catálogo) passam em notebook e 440x956.
- **Plano de corte em tempo real (conferido em 18/11, teste `testTamponamentoLivreSobeEAtualizaNaHoraNoPlanoDeCorte`):** `cutGroups` soma `geoCutPieces` a cada chamada, e o plano de chapas (`sheetPlan`), a lista de corte (`cutAll`) e o número de chapas do orçamento (`budget().nC`) leem dele.
  - Num balcão 2 portas:

    | Momento | Corte | Peças | Chapas na cor |
    |---|---|---|---|
    | Antes | — | 19 | 1 |
    | Desceu | 2×820x585 | 21 | 2 |
    | Encolheu 200 | 2×620x585 | 21 | 2 |
    | Tirou | — | 19 | 1 |

  - **Fita no orçamento:** a fita de borda da peça solta não entrava nos metros de fita do orçamento. O Adauto decidiu (18/11): "Fita de borda no orçamento pode aplicar sim do tamponamento".
    - **Regra:** a mesma do tamponamento do móvel (`mCost`/`edgeMm`): 4 bordas, 2 × (comprimento + largura). Com 25 mm ou mais vai na fita larga 35 mm; mais fino, na fita da cor. Só tamponamento, não a placa.
    - **Validação:** livre 820 × 585 de 30 mm dá +2,81 m de fita larga; encolhido 620 dá +2,41 m; tirado volta a 0; livre de 15 mm 700 × 500 dá +2,4 m na fita da cor.
    - Falha antes (0 m) e passa depois.
- **Limite:** só na parede do fundo, porque o tamponamento solto só é desenhado no 2D da parede do fundo. Na parede do lado o app avisa.
- **Teste:** `testDoisToquesNaPontaDoTamponamentoDeCimaDesceOLateralEInverte`.
  - Verifica: pergunta, sem menu do vão, livre com x1170, w30, z6, d375, b1750, h780 e móvel igual, corte 2×780x375, inverter, direito, arrasto aumenta com o topo no lugar e o móvel parado, tocar tira, corpo abre o vão, salvar e reabrir.
  - Falha em `7907232` e em `7a54293`; passa na correção.
  - Os 36 testes de tamponamento e o do cenário completo passam em notebook e 440x956.
- **Commits:** `2b1ba4c`, `7907232` e o teste do esclarecimento; `7a54293` (1ª versão) e a correção do tamponamento livre.

## TORRE-DIRETO — torre / armário alto por vãos: painel por vãos sem ir pro 2D isolado (pedido do Adauto, 18/11, 2 fotos)
- **Pedido:** "Ao clicar em torre/armário alto não aparece somente essa cabeçalho lateral… aparecer esse [painel] sem precisar de ir pro 2D isolado dele". Escolha dele (18/11): **painel por vãos + vão tocável no desenho do projeto**; 1 dedo arrastando continua movendo o móvel.
- **Antes:** numa torre que já é por vãos (editada antes no 2D isolado, ou "montar do zero"), o painel do projeto só mostrava o quadro "Este módulo é montado por vãos no desenho… ✏️ Editar só ele no 2D" (o "cabeçalho"). O editor por vãos (`rgOverlay`, `tabsHtml`/`body`, menu de 2 toques) só ligava com `window.SOLO2 === m`, e 2 toques entravam no 2D isolado.
- **Correção:**
  - `window.rgDir(m)`: torre por vãos escolhida no projeto (sem 2D isolado, sem Planta, sem só-leitura). Liga o painel por vãos, com "✏️ Editar só ele no 2D" no topo, e os vãos tocáveis.
  - No projeto, os retângulos dos vãos ficam num grupo `#mod` do móvel (`data-rgdir`): o arrasto de 1 dedo move o móvel, e o toque sem arrastar escolhe o vão.
  - 2 toques no vão abrem o menu do vão (`#rgqk`), sem entrar no 2D isolado.
- **Tentativa descartada (`e4992a8`, revertida em `e39e655`):** converter sozinha toda torre comum ao ser tocada.
  - A bateria deu 359/373, com 14 falhas: o editor normal das torres (torre por dentro, abas, modelos reais) mudava, e só olhar o 2D isolado passou a mudar 32 modelos.
  - **Torre comum continua com o editor de hoje** e só vira por vãos pelo 2D isolado, como antes.
- **Risco identificado (já existia, não mexido):** a conversão pro editor por vãos (`rgFrom`/`rgInit`) muda peças em 27 modelos do catálogo, entre eles guarda-roupas, cantos retos e torres da sala (medido em 18/11). Acontece ao editar esses modelos no 2D isolado. Fica pra decisão do Adauto.
- **Testes:**
  - `testTorreTocadaNoProjetoMostraPainelPorVaosSemIrPro2DIsolado`: painel, vão tocável, botão do 2D isolado, corte e gravação iguais, sem passo no desfazer, vão rosa, menu de 2 toques, arrasto move, sair igual, balcão normal, torre comum sem conversão. Falha em `635299a` e passa na correção.
  - `testOlharTocarEAbrirTelasNaoMudaOProjetoSozinho`: o roteiro passou a refazer o painel ao escolher o módulo (como o toque). Passa antes e depois.
- **Commits:** ramo `claude/arquemestre-torre-direto`.
  - Testes: `b58b769`, `40d987e`, `d6b9aed`.
  - Correção: `e4992a8` e `e39e655`.

## PORTA-CAVA — porta cava na aba Portas das torres (pedido do Adauto, 18/11, foto do iPad)
- **Pedido:** "Adicionar portas cava aqui também", na aba Portas do editor por vãos (torre 780 × 2600 × 560).
- **Situação:** as portas do vão (`n.p`) já eram calculadas com a cava do móvel (`m.v[0].cava`: `doorBox` com cava, nota "cava usinada a 30°", sem marca de puxador). A torre já herdava a cava do módulo original ao virar "por vãos". Faltava só a opção na tela.
- **Correção:** "Porta cava" (`data-rgc="dcava"`) na aba Portas, que liga e desliga `m.v[0].cava`.
  - Vale pra todas as portas e frentes do móvel, porque a conta é por móvel.
  - Não aparece em basculante, vidro ou tampa cega.
  - Com gola marcada, a gola vale; a conta já fazia assim.
- **Teste:** `testPortaCavaNaAbaPortasDoEditorPorVaos`, cobrindo ligar, plano de corte, salvar e reabrir, desligar, basculante e vidro. Falha antes e passa depois.
- **Risco anotado:** escolher o puxador "cava" pro projeto todo (Ajustes) não chega nas torres por vãos, porque a regra da linha 1764 só olha vãos `door`, `drawers`, `tempero` e `free`; a torre é `rt`. Fica pra decisão do Adauto se deve chegar.

## MENU-ARRASTA — menu rápido do vão arrasta pro lado e minimiza (pedido do Adauto, 18/11, foto do iPad)
- **Pedido:** "Opção de arrastar pro lado ou minimizar para não atrapalhar a visão", no quadro "Vão escolhido" (`#rgqk`, menu de 2 toques do editor por vãos, PEDIDO 62) que cobre o desenho.
- **Correção (no código do próprio menu):**
  - Faixa do título com ⠿: segurar e arrastar move o quadro, sempre dentro da tela. O lugar fica guardado enquanto o app está aberto, e o menu abre ali da próxima vez.
  - `▁` minimiza (fica só a faixa) e `▢ abrir` mostra tudo de novo. Ao abrir de novo com 2 toques, abre inteiro.
- **Componente compartilhado:** o minimizar dos outros 9 quadros (`IDS` da linha "▁ minimizar: todo quadro…") não foi modificado, pela regra do Adauto. O menu usa o mesmo jeito (`▁` / `▢ abrir`).
- **Teste:** `testMenuRapidoDoVaoArrastaPraLadoEMinimiza`, em 1366×768 e 390×844.
  - Confere: arrasta junto com o dedo, fica dentro da tela, não fecha, não mexe no móvel; minimiza; abre de novo; reabre inteiro no lugar escolhido; as abas continuam funcionando.
  - Falha antes e passa depois.
  - O `testEditorPorVaosDoisToquesNoVaoAbreMenuRapido…` continua passando.
- **Achado na bateria do Windows (51–53), corrigido:** com o quadro arrastado até embaixo, o `▢ abrir` e o abrir de novo com 2 toques punham o quadro inteiro em lugares diferentes (8 px).
  - **Causa:** um usava 8 px de margem da borda de baixo e o outro 0.
  - **Correção:** a mesma regra nos dois.
  - **Teste:** cenário "arrastado até embaixo" (antes 306 × 314, depois igual).
  - **Validação:** Windows 54 com 366/366 e local com 366/366.
- **CI:** a bateria do Windows ganhou o filtro opcional `so` no disparo manual, pra investigar um teste sem rodar os 366.

## N07/N10 — etapa do iPhone/iPad vermelha sem nenhuma conferência falhar (CI 613–626) · causa achada em 18/11
- **Sintoma:** o app de teste "caía" no começo da bateria do editor e o xcodebuild repetia e passava, mas marcava a etapa como falha.
  - Na 618 caiu duas vezes e o resto não contou (só 181 testes, N10).
  - O `SubscriptionTests.test05` não tinha nada a ver: passou 10/10 na 621.
- **Como achei:** a CI passou a guardar o resumo do xcresult no `ci/ios-resultados` (6725aa4). Na 626 ele disse: "Test exceeded execution time allowance of 2 minutes" em `testAbrirPortasEGavetasFuncionaEmTodoJeitoDeModuloDoCatalogo`.
- **Causa:** esse teste abre e fecha um módulo de cada jeito de abrir do catálogo, com esperas fixas da animação. Levava 113 s no Chromium, e o limite do iOS é 120 s por teste (`-default-test-execution-time-allowance 120`). No simulador carregado passava do limite, o sistema derrubava o app de teste e a queda aparecia no teste seguinte (`testArmarioDeCanto…`).
- **Correção:** o teste foi dividido em 2 partes, com as mesmas conferências e os mesmos itens (54 s e 61 s). Nada foi afrouxado.
- **Risco anotado:** outros testes de varrer o catálogo estão entre 91 e 94 s. Um deles (`testNadaDeEnfeiteTelaPrincipal3D…`) caiu na 618. Dividir do mesmo jeito se algum passar de 100 s ou cair de novo.

## SEM-AVISO-ERRO — tirar o aviso de erro de código que abria sozinho (pedido do Adauto, 18/11)
- **Pedido:** "Remova também o texto de aviso"; na pergunta, ele respondeu "Aviso sobre erro de códigos no app". É o quadro amarelo com "Copiar diagnóstico" que aparece numa das fotos dele.
- **O que abria sozinho:**
  - o quadro do PEDIDO 45, com "⚠ 3D: N módulo(s) sem aparecer" ou "🔄 3D refeito…" e "Copiar diagnóstico";
  - o mesmo quadro quando o desenho do 3D falhava;
  - o aviso "⚠ 3D: erro no … · mande um print desse aviso".
- **Mudança:**
  - nada disso abre mais sozinho;
  - o 3D continua se refazendo sozinho quando um módulo não aparece;
  - o erro continua guardado (`ERR3`, `__diag3Antes`);
  - o diagnóstico continua no botão 🔎 do menu, quando a pessoa pede.
- **Testes:** `testModuloQueNaoApareceNo3DViraAvisoERefazSozinho` e `testErroNoMontarUmModuloNo3D…`, com as expectativas atualizadas por este pedido. Falham antes e passam depois. O diagnóstico manual foi conferido.

## PAREDE-ESPELHADA (N20) — em andamento (18/11), branch `claude/arquemestre-parede-espelhada`, NÃO integrar
- **Defeito comprovado** (`testParedeDaEsquerdaNaoFicaEspelhadaNo2DNemNo3D`, falha antes):
  - na parede da esquerda, o 3D põe o lado "esquerdo" do móvel (tamponamento, dobradiça, ordem dos vãos) à direita de quem olha a parede;
  - o 2D mostra o canto do fundo à esquerda da tela.
  - Fundo e direita estão certos.
  - O espelhamento é só de projeção: os dados guardam x a partir do canto do fundo, e peças e corte estão certos.
- **Feito no commit em andamento:**
  - 3D: em `wingX`, o móvel da parede esquerda é espelhado por dentro em volta do meio dele (ocupa o mesmo trecho). O teste novo confirma.
  - 2D: `wvFlipE` inverte o x na tela (inclusive a cuba e o cooktop da pedra), e `extOf` e a linha do canto usam o lado direito do móvel na esquerda.
- **Quebrou 4 testes aprovados** (passam na base): `testPedraEmQualquerParede…`, `testModulosDeParedesDiferentesEncostam…`, `testCantoEmLProfundidade…`, `testEspacadorDeCanto…`.
  - **Causa:** com o x invertido na tela, as regras que contam a partir do canto passaram a contar a partir da frente: onde o módulo novo nasce, onde a pedra nova nasce, profundidade do canto em L, espaçador do canto e encosto no canto. Os módulos criados no teste ficaram em outra posição nos dados.
- **Próximo passo (escolher um):**
  - **(a) recomendado:** manter toda a conta da parede esquerda em "a partir do canto", como era, e inverter só o desenho e o toque. Isso exige espelhar a posição de cada grupo do desenho (sem espelhar o móvel por dentro nem os textos) e o x do toque/arrasto.
  - **(b):** manter o x invertido e inverter junto cada regra que conta a partir do canto.
- **Depois:** rodar a bateria inteira, conferir projeto antigo da parede esquerda (o tamponamento/dobradiça "esquerdo" passa a aparecer do lado da frente da sala no 3D; peças e corte iguais) e mostrar imagens das 3 paredes.

## B24 — mudar medida e voltar não devolvia o móvel igual (corrigido 20/11)
- **Módulo:** rack (folga) e qualquer módulo empurrado ao mudar largura, altura, profundidade ou base; família: todos (inferiores, superiores, torres, guarda-roupas, demais).
- **Reproduzir:** rack com espessura +3 e voltar; módulo 3 da cozinha demo com largura +100 e voltar. A folga do rack e o `x` não voltavam.
- **Causa raiz:** (1) a regra do rack subia a folga até a espessura e não lembrava a folga anterior (catraca); (2) ao aumentar uma medida o módulo era empurrado pra caber e, voltando a medida, ficava no lugar empurrado.
- **Correção (`editor.html`):** a folga do rack guarda a original (`_fgR`/`_fgR0`) e volta quando a espessura volta. Um invólucro de `setv` guarda o `x` de antes do empurrão (WeakMap), mas só nas mudanças de w, h, d e b. Ele devolve esse `x` só quando o lugar está livre e os outros módulos não mudaram. Não altera nenhuma medida.
- **Testes:** `testMudarMedidaEVoltarDeixaOMovelExatamenteComoEra` (catálogo inteiro + demo; comparação sem depender da ordem das chaves). Falhou antes (d43552c/83f7714), passa depois (470e4de).

## B22/B23 — móvel novo do catálogo encolhia sozinho ou entrava por cima (corrigido 20/11)
- **Decisão do Adauto (20/11):** "não redimensionar móveis existentes nem encolher automaticamente móveis novos. Avisar quando não houver espaço e solicitar decisão do usuário".
- **Módulo:** colocação de móvel novo do catálogo (`fitNew`/`newTpl`); todas as famílias que entram pelo catálogo.
- **Reproduzir:** parede cheia, sobrando 1310 mm, e pôr um balcão de 1600. Ele entrava encolhido, ou por cima dos vizinhos.
- **Causa raiz:** `fitNew` tinha tentativas que encolhiam o módulo (85% / mínimo) e aceitava a última tentativa mesmo sem caber.
- **Correção:** as tentativas que encolhem só rodam com `window.FITENCOLHE`, que fica ligado apenas quando a pessoa escolhe. Se não couber, o móvel novo não fica. O app mostra "Usar N mm" (o maior espaço livre, simulado sem mexer em ninguém) e "Não colocar". Os móveis existentes não mudam.
- **Testes:** `testMovelNovoNaoEncolheSozinhoNemEntraPorCimaEPerguntaQuandoNaoCabe` (pergunta "Usar 1310 mm / Não colocar", entra com 1310 só depois de escolher, com espaço livre entra 1600 sem pergunta). Falhou antes (488ed65), passa depois (fb972ec). Bateria completa: 364 passaram direto e 18 falharam só pela pergunta nova; com o jeito antigo os 18 passam. Esses 18 usam a colocação só como preparação e passaram a fazer como quem escolhe "Usar N mm" (0e3143e). Resultado: 382/382.

## ETAPA B — móvel livre no meio da sala (implementado 20/11)
- **Pedido:** "móvel livre, com posicionamento independente das paredes e rotação de 0°, 90°, 180° e 270°", na Planta 2D e no 3D, com seleção, movimentação, salvamento e reabertura; arquitetura pronta pra outros ângulos.
- **Representação:** `m.wing='L'`, `m.lx`/`m.lz` (canto de trás-esquerdo no chão, mm) e `m.rot` em graus (`ang(m)`). As peças continuam vindo de `partsOf(m)` e não mudam. Só o 3D gira e posiciona as caixas (`lvX`, depois do `DRM`). Na Planta aparece a pegada com uma linha vermelha na frente; o móvel some das vistas de parede.
- **Defeitos achados e corrigidos durante a etapa (causa → correção):**
  1. Tamponamento do livre desligava ao mudar a parede ou o pé-direito. `autoTamp` é local e o invólucro global não pegava → o livre fica de fora do laço do `autoTamp`, como canto, nicho, TV e travado. O tamponamento dele é só manual.
  2. Fita da frente (0,8 mm) ficava sempre em z1, atrás depois de 180° → passa a ir na face que ficou de frente (`lvFt`).
  3. A divisão do tamponamento de 30 em face de 15 + réguas de 80 era feita no mundo. Depois de 180° a face de fora ia pra dentro e a régua "#1 frente" ficava atrás, e apagar a régua da frente apagaria a de trás → o livre divide no próprio referencial (`lvLoc`) e volta pro mundo.
  4. A colisão e o ímã usavam só o corpo (sem portas e tamponamento, que saem 31 mm). Dois livres de frente podiam entrar um no outro → passam a usar o sólido real do 3D (`real(m)`).
- **Regras mantidas:** base e rodapé corridos entre balcões vizinhos na parede (o livre sai da corrida e volta a ter as próprias peças); nada muda sozinho nos outros móveis.
- **Limitações (risco registrado):** as tiras finas do cava (1×3 mm) não aparecem no 3D fora da parede do fundo. Já era assim nas paredes do lado; é só visual, e o corte está certo.
- **Testes:** `testMovelLivreNoMeioDaSalaGiraArrastaSalvaENaoMexeEmNinguem`. Confere:
  - botão "Livre (no meio da sala)";
  - peças iguais ao passar pra livre;
  - 3D com as mesmas peças;
  - fora da vista da parede;
  - 180° com o 3D no espelho exato e a régua da frente na frente;
  - 270° com a pegada girada;
  - Planta: aparece, arrasta 300 mm, bloqueia ao bater;
  - dois balcões de costas encostados pelo ímã (folga 0);
  - parede e pé-direito não mexem no livre;
  - salvar e reabrir iguais;
  - 0 erros.

  Falhou antes (0909fe9, `lvIs` não existe), passa depois. Bateria completa com a Etapa B: 383/383 (365 direto + os 18 do B22 com a preparação "Usar N mm").
## B22/B23 · iOS — `testTudoNoEditorSemErro` com 10 armários no quarto (21/11)
- **Onde:** `ios/ArquemestreTests/EditorAppPathTests.swift` (abre o editor pelo caminho do app). O executor local não roda esse arquivo, então a falha só apareceu no iOS CI 44844711866 (gavetas-paredes bd26713) e 44844714225 (vaos-balcao 262a9b7). Falhou no iPhone e no iPad, nas duas tentativas.
- **Causa comprovada (mesma da B22):** o teste enche o quarto com 40 itens do catálogo.
  - Antes da B22 (e655aa9^): entravam 40.
  - Agora: 10 entram direto e 30 abrem a pergunta "Não tem espaço livre… Usar N mm". Nenhum some sem pergunta, e "Usar" coloca com a medida do espaço livre.
  - Com `FITENCOLHE=1`: 40 de novo, 0 erros.
- **Ajuste:** só a preparação, igual aos 18 testes (commit do teste). A expectativa (>=20) continua a mesma.
- **Outra falha no mesmo CI, que não é erro:** `testEditorAbreComoNoAppSemTelaBranca` levou 32,9 s para abrir no iPad (limite 20 s) e passou na repetição. É lentidão do simulador e o teste não mudou.
- **Também não é erro:** `testMaoDeObra…` (N15) falhou uma vez no iPhone e passou na repetição, como já registrado.

## R-CANTO — pôr "Canto L guarda-roupa" empurra os armários da parede (erro comprovado, anterior; **corrigido 21/11**)
- **Reproduzir:** quarto vazio, 3 armários (x = 35, 335, 935), depois "Canto L guarda-roupa · esquerdo". Os 3 vão para x = 1060, 1360, 1960 (+1025 mm) e o canto fica em x = 0. Com a parede cheia, a fileira inteira troca de ordem (espelho). O "· direito" desfaz.
- **Não foi causado pela B22 nem pela Etapa B:** o resultado é igual em e655aa9^ (antes da B22) e na versão atual.
- **Conflito:** a regra de 16/11 diz "o app nunca altera sozinho medida ou posição de fabricação".
- **Situação em 20/11:** não corrigido, aguardando decisão.
- **Decisão do Adauto (21/11):** "O módulo Canto L nunca poderá empurrar, deslocar, inverter, redimensionar ou reorganizar móveis existentes automaticamente." Sem espaço: "Usar espaço disponível" ou "Não colocar"; a primeira só se o canto adaptado continuar válido; sem espaço pra um canto válido, não coloca e explica.
- **Causa raiz:** `cornerPack` (chamado só ao criar o canto: catálogo `newTpl` e botão da Planta `mkCorner`) encostava a fileira do lado do canto mudando o `x` dos vizinhos. `mkCorner` e o botão "Módulo de canto" do painel também empurravam os módulos da parede lateral pra depois do canto. Com a parede cheia, os empurrões seguidos invertiam a ordem.
- **Família investigada:** inferiores (canto de base pelo botão da Planta e do painel), superiores (canto aéreo esquerdo/direito), guarda-roupas (canto L esquerdo/direito). Torres e demais não têm canto L.
- **Correção (`editor.html`):** `cornerPack` não mexe em ninguém (devolve 0). `cnChk` mede sem mexer o espaço até o 1º vizinho da mesma altura (com a folga da parede de `limX`) e o lado. Os 3 caminhos passam por ela.
  - Cabe: entra com a medida do catálogo.
  - Não cabe mas o canto adaptado é válido: pergunta "Usar espaço disponível (N mm)" / "Não colocar".
  - Sem espaço pra canto válido, ou já tem canto daquele lado: explica o mínimo e não coloca.
  - "Não colocar" deixa o projeto igual (inclusive o desfazer).
  - Canto válido (regra que a construção já usa no lado: W2 = máx(prof. + 200, cw2); espelhada no fundo): fundo ≥ prof. do lado + 200; lado ≥ prof. + 200. **A confirmar pelo Adauto** (`DECISOES_TECNICAS.md`).
  - Tamponamento AUTOMÁTICO da ponta da fileira virado pro canto: sai quando o canto encosta (regra que já existe pra qualquer módulo que encosta). Então "usar o espaço" vai até o corpo do vizinho e tira esse tamponamento antes, pra não deixar vão. Sem isso, outra regra levava o canto pra outro vão. Tamponamento escolhido pela pessoa conta sempre.
- **Testes:** `testCantoLNuncaEmpurraOsMoveisPerguntaOuImpedeEmParedeVaziaParcialECheia`.
  - Paredes vazia, com espaço, com espaço curto, cheia e lateral ocupada; base, aéreo e guarda-roupa, esquerdo e direito; catálogo, Planta e painel.
  - Confere: ninguém muda; sem sobrepor; peças iguais às do canto da mesma medida na parede vazia; salvar e reabrir.
  - Falha antes (7e0c5b1) e passa depois (7d0476b).
- **Testes que mudaram por esta decisão:** `testCantoEncostaPlantaEmAnguloComPedraECooktopPorCimaDo3D` e `testListaDeMoveisNoOrcamento` punham o canto onde já tinha módulo e contavam com o empurrão. Agora a preparação deixa o lugar livre; as conferências continuam (9aa2afd).
- **Projetos salvos:** não mudam (`cornerPack` só rodava ao criar o canto).

## CAVA NO LIVRE — linha fina do cava sumia fora da parede do fundo (pedido do Adauto 21/11; corrigido)
- **Pedido:** "Corrigir as faixas da cava no móvel livre em todas as orientações."
- **Reproduzir:** balcão de 2 portas com cava. Na parede do fundo saem 75 caixas finas; na parede do lado e no livre (0/90/180/270) saem 73. Faltam as 2 linhas de sombra do cava (0,6 × 3 mm na frente de cada porta).
- **Causa raiz:** a passada do fim (`build_cava`) achava a porta pelo perfil `b.poly`. Fora da parede do fundo, o giro (`lvX` no livre, `wingX` nas paredes do lado) já tinha trocado `poly` por `pf`, e a linha não saía. O chanfro continuava certo; só a linha faltava.
- **Correção:**
  - A conta da linha virou `cvLinha(b)`.
  - Fora da parede do fundo ela roda no referencial do módulo antes do giro (`cavaLin`, chamado no DRM), e o giro leva a linha junto.
  - Parede do fundo: 3D idêntico (cozinha demo com cava: 566 caixas, mesmo hash). Peças e corte não mudam.
  - Paredes do lado: mesmo defeito, mesma família, corrigido no componente compartilhado.
- **Teste:** `testCavaDoMovelLivreTemALinhaNasQuatroPosicoesENasParedesDoLado`.
  - Cada linha no livre e nas paredes do lado é a da parede do fundo levada pela conta do giro (1 mm), no balcão e no gaveteiro.
  - Falha antes (0/2 e 0/3) e passa depois (cfcbdb0 → b5594a5).

## ETAPA C — segurar o móvel 2 s abre o menu de edição (pedido do Adauto 21/11; implementado)
- **Decisão do Adauto (21/11, perguntas):** abre o mesmo menu dos toques; mouse só segurando o botão esquerdo.
- **Implementação:** bloco próprio no fim do `editor.html`, na captura da janela. A conta do vão dos 2 toques virou `vaoNoPonto` (mesma conta). `__modAt3` expõe o `modAt` do 3D. Ver `GESTOS_CONTROLES.md`.
- **Defeitos achados no caminho e corrigidos antes de fechar:**
  1. Na Planta o segurar não armava quando outro tratador redesenhava a planta no mesmo toque: o alvo do toque saía da página. Agora vale o elemento que está no ponto.
  2. No 3D, soltar depois do menu contava como 1 toque (o canvas não olha o tempo) e abria a porta embaixo do dedo. Agora o soltar vira cancelado pro 2D/3D.
  3. O clique que o navegador manda logo depois de soltar caía num botão do menu (o menu abre perto do dedo) e mudava o vão. Agora esse clique não chega. Provado: sem o bloqueio, o teste mostra "vão mudou".
- **Teste:** `testSegurarOMovel2SegundosAbreOMenuSemMexerEPreservaToqueEArrasto`.
  - 2D com inferior, gaveteiro, aéreo, torre e guarda-roupa; Planta; 3D.
  - Confere: dedo tremendo; soltar; clique depois; segurar pouco; arrastar; 2 toques; 2 dedos; mouse esquerdo e direito; 1 e 3 toques do 3D.
  - Falha antes (7e0c5b1: segurar não abre nada) e passa depois.
- **Registro:** o `GESTOS_CONTROLES.md` dizia "1 toque no módulo abre o quadro" no 3D. No código, 1 toque escolhe e 3 toques abrem. Corrigido no inventário.

## PROJETO-SEM-SHV — projeto antigo/mínimo sem a lista de prateleiras soltas não abria (achado 21/11; corrigido)
- **Como achei:** simulando o teste de atualização (abrir os projetos do backup de referência no editor).
- **Reproduzir:** `loadState` de um módulo `{id,x,w,h,d,b,div,v}` sem `shv`. O `partsOf` dá `TypeError ... reading 'forEach'` e o projeto não abre. Igual na 7e0c5b1.
- **Causa raiz:** `defs` (o que completa os campos de projeto antigo ao abrir) não tinha a lista `shv`, e o resto do código conta com ela. A 3.0.12 sempre grava `shv`, então afeta projeto mínimo ou antigo.
- **Correção:** `defs` completa `shv`, `div` e `v` vazios quando faltam. Lista vazia é o que o campo ausente significa. Medidas e arquivo salvo não mudam.
- **Teste:** `testProjetoAntigoSemPrateleirasSoltasAbreComAsMesmasMedidasEGeraPecas`. Falha antes e passa depois (50344d7 → 8f644d4).

## BACKUP-REF — notas do backup de referência em formato que nenhum app abre (achado 21/11; corrigido no gerador)
- `tools/gerar_backup_referencia.py` (N06, 17/11) gravava a medida da nota como `x1/y1/value` e a foto sem `cx/cy/w/h`. Android (`Json.kt`) e iOS (`JsonCodec.swift`) exigem `a`, `b`, `color`, `width` e `cx`, `cy`, `w`, `h`. Servia só pra conferir arquivos por hash.
- Agora grava no formato real, com os mesmos ids, nomes, fotos e vínculo. ZIP e manifesto foram gerados juntos (31b761c). Os testes de restauração e atualização das 3 plataformas comparam com o manifesto, então seguem valendo.

## ATUALIZACAO-IOS-ABRE — teste de atualização do iOS abre os projetos no editor (pedido do Adauto 21/11)
- `AtualizacaoAbreProjetosTests` (só com `ARQ_ATUALIZACAO=1`): depois de instalar por cima da 3.0.12, abre o editor como o app, lendo os arquivos que ficaram, e abre cada projeto pelo `arqueOpenClient`. Confere:
  - medidas e posições iguais às salvas;
  - peças e corte em todo módulo, sem erro;
  - foto da galeria de volta;
  - notas abertas pelo `Store` com as medidas e a foto.
- Nada é gravado no aparelho. O script confere os arquivos de novo depois (passo 6) (0e25f29).
- Simulado antes no Chromium com a ponte do app e o backup de referência: p1 com 2 módulos e p2 com 1, medidas iguais, 13 peças e 7 linhas de corte por módulo, 1 foto do p1, só `prices.json` gravado ao abrir.

## N15 / animação — falhas intermitentes do iOS (investigação 21/11)
- **testMaoDeObra…:** a falha do CI (linha 8973) é `janelaNaoDesceNoMeioDoToque`, não o `botaoPega`.
  - Hipótese: a janela ainda está subindo com o teclado. A animação dura 0,15 s e há reajustes em 60…1200 ms depois de abrir o campo; o teste mede 90 ms depois. Não comprovada: só acontece no simulador do iOS.
  - O teste agora mostra y antes/depois, transform e ms desde que o campo abriu. Nenhuma espera foi acrescentada, pra não esconder defeito real: no iOS, tocar num botão não tira o foco do campo, e um reajuste atrasado mexeria a janela debaixo do dedo.
- **testAbrirPortasEGavetas… parte 1:** gaveta que não abriu e porta que não fechou depois da espera de até 10 s pela animação; passa na repetição.
  - Hipótese: o simulador segura os quadros de animação quando está carregado.
  - O teste agora diz se a espera esgotou e se a animação andou ou ficou parada.
- As conferências são as mesmas (49aca08). Classificação: **não foi possível verificar** até o próximo CI do iOS trazer o detalhe.

## Ferramenta da bateria local — editor velho do cache (21/11)
- O Chrome da bateria local tem perfil fixo e às vezes servia o `editor.html` antigo do cache: um teste falhava com o código já corrigido.
- A partir daqui as rodadas locais usam endereço único (`?v=...`). As provas de "falha antes" usaram a porta 8836 (editor fixo da 7e0c5b1), sem esse problema. O CI do Windows abre um navegador novo e não é afetado.

## ETAPA C · MENU DO 3D — segurar 2 s no 3D abre menu de 8 opções (pedido do Adauto 21/11; implementado)
- **Pedido:** girar 90°/−90°/180°, tirar da parede, vincular à parede, mover livremente, editar medidas e excluir com confirmação. Módulo destacado, ninguém mais muda, sem sobrepor (com alternativa), salva sozinho, sem sistema novo de movimento.
- **Decisões do Adauto (perguntas de 21/11):** girar só no móvel livre (no de parede fica apagado com "Tire da parede para girar"); 2D e Planta seguem com o menu do vão.
- **Reuso (nada novo de geometria):**

  | Opção | Função usada |
  |---|---|
  | Girar | `lvGira` (em volta do centro, `bate`/`imanta`) |
  | Tirar da parede | `lvSolta` |
  | Vincular | o tratador dos botões "Em qual parede" do painel (`modHit`/`modSlide`) |
  | Mover | a Planta (arrasto com as regras de colisão) |
  | Medidas | `mz3Open` |
  | Excluir | `delMod` com `LAST='mod'`, como no quadro do 3D |

- **Destaque:** caixa azul translúcida sem nome de peça e com `nol`. Não é pega pelo `pickFace`/`tap3`, não entra em `solidos`, lista nem corte. Hook `build_lp3` dentro do 3D, ao lado do `__size3`.
- **Mudança de expectativa (pedido de 21/11):** `testSegurarOMovel2…` esperava o quadro dos 3 toques no 3D; agora espera o menu. Os 3 toques continuam abrindo o quadro (o mesmo teste confere).
- **Teste:** `testMenuDoSegurarNo3DGiraTiraVinculaMoveMedeExcluiSemMexerEmNinguem`.
  - O catálogo inteiro abre o menu com destaque, e nada muda.
  - Segurar de verdade em 9 tipos (balcão, gaveteiro, geladeira, canto L aéreo e de guarda-roupa, torre, aéreo, guarda-roupa, rack, livre).
  - Ações:
    - girar: centro no lugar; medidas, peças e corte iguais; vizinho igual;
    - girar que bateria: não gira e oferece mover;
    - vincular: sem sobrepor;
    - medidas e mover;
    - excluir: só confirmando; o travado não sai;
    - salva sozinho.
  - Falha antes (`lp3Open` não existe) e passa depois (5566d98 → 60b4b4f).
- **Detalhe do teste:** a comparação dos vizinhos ignora a ordem das chaves do JSON (como no da B24). Uma regra tira e põe de volta o mesmo campo com o mesmo valor; campo por campo, nada muda.

## DEMO-B22 — cozinha de exemplo das capturas com 6 módulos e a pergunta aberta (achado 21/11; corrigido)
- **Como achei:** na captura do menu do 3D, a pergunta "Não tem espaço livre" aparecia atrás do menu.
- **Reproduzir:** `demoScene()` (usada por `?demo3d=1`, `demoCores`, `demoCorte`, `demo2D`, pelas capturas da loja e por vários testes).
  - Antes da B22: 9 módulos (900, 1200, 600, 860, 860, 800 e 3 aéreos de 1000).
  - Desde a B22 (já na 7e0c5b1): 6 módulos e a pergunta aberta.
- **Causa raiz:** o exemplo contava com o encolher automático dos balcões da lateral (900 → 860/860/800), que a B22 tirou.
- **Correção:** `demoScene` monta o exemplo com `FITENCOLHE` ligado só durante a montagem, como quem escolhe "Usar N mm", e volta o valor de antes. `demoSala`, `demoCloset` e `demoLed` não mudaram. A B22 continua pra quem põe móvel.
- **Teste:** `testCenaDeExemploDasCapturasIgualAntesDaB22SemPergunta`. Falha antes e passa depois (165c82e → fb8b789).
- **Efeito nos testes:** os testes que usam a cozinha de exemplo voltam a ver os 9 módulos de antes da B22, que é o que tinham sido escritos pra ver.

## ETAPA C2 — Mover no 3D com encaixe magnético (pedido do Adauto 21/11; ramo `claude/arquemestre-etapa-c-arraste3d`, separado da homologação)
- **Auditoria antes de fazer:**
  - Arrasto do 3D (`MDRG`): move o módulo de parede ao longo dela e na altura, com `mvSnap`, `stoneLim` e colisão. No móvel livre não funcionava (mexe no `x` da parede).
  - O livre só andava na Planta (`lvTenta`: `bate` + `imanta`). O `imanta` puxava pras paredes da sala a 25 mm.
  - Pedra: corpo = pedra − 40 (`dSobPedra`) ao criar.
  - Achado: no 3D, o móvel da parede **esquerda** é guardado espelhado. Medido: livre de costas pra ela tem a porta à esquerda; como módulo da esquerda, à direita. É a decisão de 18/11 (manter físico, corrigir nomes).
- **Decisões do Adauto (perguntas de 21/11):**
  - encaixa só de costas pra parede (nada gira sozinho);
  - só a pedra da parede;
  - puxado mais de 20 mm sai da parede;
  - ímã liga/desliga nos Ajustes, guardado;
  - parede esquerda: só fundo e direita encaixam/soltam arrastando; na esquerda continua "Vincular à parede" do menu.
- **Implementação (reuso):**
  - "Mover no 3D" no menu dos 2 s.
  - Livre:
    - anda no chão com `lvTenta` em mm inteiros, sem bater, com ímã entre móveis (no arrasto do 3D o `imanta` não puxa pras paredes: `__lvSemParede`; Planta igual);
    - guia azul a até 20 mm, medida no sólido real do 3D;
    - ao soltar, vira módulo da parede no mesmo lugar e confere colisão no sólido do 3D e com `modOverlaps`. Se bater, volta e diz em quem.
  - Pedra: confere o fundo ≤ pedra − 40 e a altura até a pedra; se não couber, explica e não muda.
  - De parede: o arrasto de sempre; puxado mais de 20 mm pra fora vira livre de costas (`__mdrgStop` para o arrasto de sempre).
  - Canto L: não encaixa arrastando (precisa ficar no canto; R-CANTO).
  - Barra com X/Z (livre) ou "da parede" (`setv('x')`) em mm.
  - Ímã: `PR.ima` (o `LVSNAP` da Etapa B passa a ler dele).
- **Defeito achado no caminho:** a função nova `alvo(m)` tinha o mesmo nome da `alvo(ev)` do segurar 2 s, no mesmo bloco, e tomava o lugar dela: o segurar parou de abrir o menu. Renomeada `paredeAlvo`. Pego pelos testes da Etapa C antes do commit.
- **Teste:** `testMoverNo3DEncaixaNaParedeAte20mmSoDeCostasSemMexerEmNinguem` (19/20/21 mm, orientação, esquerda, colisão, pedra cabe/não cabe, soltar, arrasto real, posição digitada, ímã desligado e guardado, lado a lado, desfazer/refazer, reabrir, tipos). Falha antes (`__mv3` não existe) e passa depois (cd0cb1f → 6b8cbf2).
- **Riscos registrados:**
  - ~~A colisão do livre (`bate`) só olha módulos, não a pedra (já era assim na Etapa B).~~ Resolvido em PEDRA-LIVRE (21/11).
  - No 3D, o módulo de parede ainda anda pelo arrasto de sempre ("segure um instante e arraste").
## FOTO-BANCO-LENTO — foto da galeria do editor sumia quando o banco das fotos abria devagar (achado 21/11 no teste de atualização do iOS; corrigido)
- **Como achei:** `AtualizacaoAbreProjetosTests` (CIs 44906277546, 44909214405, 44910617585). Depois de atualizar por cima da 3.0.12, a foto do `photo_f900.json` não voltava pro editor, nem esperando 10 s.
- **Diagnóstico no iOS (CI 44910617585):** a ponte lista e lê o arquivo (192 bytes, com imagem), o banco abre, e gravar a foto à mão funciona (0 → 1). O defeito era só na volta automática.
- **Causa raiz:** `phDB` espera o IndexedDB 1,5 s e depois usa a memória (`PHMEM`). Quando o banco abre atrasado, ele passa a ser usado, mas o que ficou em `PHMEM` nunca ia pra ele, e `phAll` lia só do banco.
- **Afeta:** fotos da galeria do editor devolvidas do backup ao abrir, e foto tirada nesse intervalo num aparelho lento (o arquivo nativo fica; some da lista naquela sessão).
- **Família:** só as fotos do editor usam `phDB`. Os vídeos (`EditorMediaBackup.js`) passam pelo mesmo `phPut`/`phAll` e ficam cobertos pela correção.
- **Correção:** ao abrir atrasado, copia `PHMEM` pro banco; até terminar, `phAll` junta banco e memória sem repetir. Nada é apagado.
- **Teste:** `testFotoGuardadaComOBancoDasFotosLentoNaoSomeDaLista` (banco real abrindo em 2,2 s). Falha antes e passa depois. Os 5 testes de foto passam.

## PEDRA-LIVRE — móvel livre atravessava a pedra e passava do recuo de 40 mm (pedido do Adauto 21/11; corrigido)
- **Pedido:** "corrija o movimento do módulo livre para respeitar a pedra, os móveis existentes e o recuo de 40 mm, sem alterar medidas ou posições de outros módulos".
- **Como reproduzir (antes):** pedra 2400 × 606 a 820 mm; livre de 900 mm de altura arrastado pra baixo dela → entrava na pedra. Livre de 820 mm com o corpo indo até 570 ou 590 mm → passava do recuo (limite 606 − 40 = 566).
- **Módulo:** bloco ETAPA B (`lvTenta`, `lvSolta`), usado pela Planta, pelo arrasto do 3D, pelas caixas X/Z do Mover no 3D e pelo girar.
- **Causa raiz:** `bate` só olhava as caixas dos módulos (`nm` `índice:peça`); a pedra (`sid`, sem `nm`) ficava de fora. O recuo só era conferido no encaixe na parede (`pedra(m,s)` da C2), não no movimento livre.
- **Correção:** `porque(m)` = outro móvel → parede → pedra. Pedra: a placa e a cuba do 3D são sólidas (altura); embaixo da placa o corpo (`lvFoot`) fica até a frente − 40 (a mesma regra do encaixe), com a frente do lado da sala (fundo → z; perna do L → x). Bloqueia e mostra o motivo (`__lvMotivo`) no toast da Planta, na barra do Mover no 3D e no girar. Só confere: nenhum móvel, pedra ou medida muda.
- **Família:** módulo de parede embaixo da pedra já tinha `stoneLim`/`stLimX` (não mudou). Superior acima da pedra: não conta (fica em cima). Ilha sem parede: só a colisão, sem recuo.
- **Teste:** `testMovelLivreNaoEntraNaPedraERespeitaORecuoDe40mm` (fora, rente, 30 mm, 566/570 mm sem ímã, 900 mm de altura, girado 90°, caixa Z, outro módulo/peças/corte/pedra iguais). Falha antes e passa depois; 39 testes de pedra e de livre passam.
- **Commits:** `0893a57` (teste), `7d5acdf` (correção).

## LIVRE-PAREDE — girar o livre levava as costas pra dentro da parede (achado na revisão do arraste, 21/11; corrigido)
- **Como reproduzir (antes):** livre de 900 mm encostado na parede do fundo, girar 90° → gira em volta do meio e fica com as costas 185 mm dentro da parede. Arrastar sem ímã também passava das paredes.
- **Causa raiz:** nenhuma conferência de parede no movimento livre (só o ímã puxava pra ela).
- **Correção:** `naParede(m)`: parede do fundo e paredes do lado (quando existem, `sideWalls`) são sólidas. No ambiente livre (sem paredes) não há limite. Giro bloqueado fica como estava e diz o motivo.
- **Teste:** `testMovelLivreNaoEntraNaParedeAoArrastarOuGirar`. Falha antes e passa depois.
- **Projeto antigo:** nada é conferido ao abrir; um livre que já estava dentro da parede ou da pedra continua igual até a pessoa mover.
- **Commits:** `0893a57` (teste), `7d5acdf` (correção).

## ABERTURA-LENTA — editor levando 25,6 s / 39,4 s / mais de 60 s pra abrir nos testes do iOS (medido 21/11; falta aparelho real)
- **Visto:** `testEditorAbreComoNoAppSemTelaBranca` no iPad do CI (25,6 s na homologação, 39,4 s na C2; limite 20 s) e `testTamponamentoInferiorReconheceACava…` no iPhone (passou de 60 s). Os dois passaram só na repetição automática do CI (`-retry-tests-on-failure`), e o resumo do xcresult mostra "0 failed".
- **Medido aqui (Chromium, mesmo editor.html de 2,9 MB):** 0,3–0,7 s; com a CPU 6× mais lenta, 2,4–3,1 s. O código do editor sozinho não explica 25–60 s.
- **Diagnóstico ligado (`840aa74`):** `ABERTURA-DIAG` mede quando a página começou a rodar e quando o DOM ficou pronto. O CI agora lista como aviso todo teste que só passou na repetição (pedido do Adauto 21/11: "não esconda falhas com repetição automática"). O critério dos testes não mudou.
- **Resultado do diagnóstico (iOS CI 44933773950, `840aa74`):** só a **primeira** abertura depois que o simulador liga é lenta. iPhone: página começou em 8,30 s, DOM pronto em 13,99 s (editor sozinho 5,79 s). iPad: 8,12 s / 11,98 s (3,89 s). Da 2ª abertura em diante: página em 0,4–1,3 s, editor sozinho 0,4–0,7 s. Na bateria, um único teste passou de 8 s (9,02 s). Nenhum teste do editor precisou de repetição nessa rodada.
- **Causa provável (risco identificado, não comprovado em aparelho):** os ~8 s antes da página começar são o simulador criando o processo do WebKit a frio; os 4–6 s seguintes são o primeiro parse/compilação do editor.html (2,9 MB) com cache frio. Os 25–60 s eram esse começo a frio com a máquina do CI mais carregada. Não é laço nem travamento no editor (depois de aquecido ele abre em ~1 s).
- **Correção:** nenhuma no app nesta etapa (não há defeito comprovado no código). A repetição automática continua, mas agora todo teste que só passou na repetição aparece como aviso no CI.
- **Pendente:** medir a primeira abertura no iPhone/iPad real pela build de teste do TestFlight. Se lá passar de ~3 s, investigar o tamanho do editor.html (carregamento em partes).
- **Visto também:** `SubscriptionTests.test05_CancelarMantemAcessoAteOFimDoPeriodo` (StoreKit no simulador) falhou na 1ª tentativa por tempo (22,6 s esperando "renovação desligada") e passou na repetição (1,5 s). É o ambiente de teste do StoreKit; o aviso de repetidos ainda não lê esse log.

## TESTFLIGHT-VERSAO — build de teste da C2 recusada pela Apple (22/11)
- **Visto:** iOS CI 44952837633 (`d85c6d8`, `testflight=true`). Os 466 testes passaram, sem nenhuma repetição, e o archive saiu. O `exportArchive` foi recusado pelo App Store Connect com "CFBundleShortVersionString [1.0.0] ... must contain a higher version than ... [3.0.12]", "train version '1.0.0' is closed" e "version 3.0.9 ... a later version has been closed".
- **Causa:** `ios/project.yml` está com `MARKETING_VERSION: "1.0.0"` nesse ramo, e a loja só aceita versão maior que a 3.0.12 publicada.
- **Resultado:** nada chegou ao TestFlight e nada foi pra App Store.
- **Pendente:** o número da versão é decisão do Adauto. A auditoria de 19/11 cita a 3.0.13 como candidata. Não mudei.

## PAREDE-ESQ-NOVO — móvel novo da parede esquerda saía espelhado pra quem olha (pedido do Adauto 22/11: "Resolva o espelhamento da parede esquerda, sem prejudicar as outras paredes"; resposta: "Só móveis novos")
- **Módulo:** todos os módulos de parede na parede esquerda (inferiores, superiores, torres, guarda-roupas e closets, demais). O canto (corner) fica de fora, porque o lado do canto é da parede.
- **Como reproduzir (antes):** colocar "Balcão porta + gavetas" na parede esquerda. No 2D e no 3D as gavetas ficavam à esquerda de quem olha e a porta à direita, o contrário do fundo e da direita. O plano de corte chamava de "esquerdo" o tamponamento que o marceneiro vê à direita. No 3D, a esquerda não encaixava nem soltava arrastando.
- **Causa raiz:** as paredes do lado guardam x a partir do canto. Na esquerda, o canto fica à direita de quem olha, então o lado guardado como esquerdo do móvel aparecia à direita. A decisão de 18/11 ("manter físico, corrigir nomes") trocou só os nomes no painel.
- **Correção (`editor.html`, bloco PAREDE-ESQ-NOVO):**
  - Móvel criado a partir desta versão leva a marca `espN`. Enquanto ele está na parede esquerda, os dados ficam guardados virados (`espE`):
    - tamponamento escolhido ou do modelo (o automático, do lado exposto, é do lugar e não vira);
    - tamponamento de baixo, engrosso, "sem lateral";
    - ordem dos vãos e divisórias (`1 − r`, com o valor original guardado pra voltar exato);
    - árvore de vãos, dobradiça (1 folha, grupo ímpar, camarão, torre), folhas de correr e corrediça do porta-tempero;
    - ajuste por peça (`po`) e peça fora do corte (`xp`), que acham a mesma peça pela posição espelhada.
  - As contas (colisão, pedra, canto, corte) não mudaram: leem um móvel virado.
  - O nome de quem olha só aparece na saída (`cutLines`: plano de corte, lista, orçamento). Dentro do app o nome guardado continua, porque várias contas leem o lado pelo nome.
  - Troca de parede: vira e desvira sozinho, e os dados voltam iguais.
  - Móvel que aparece por outro caminho (duplicar, completar fileira): fica como nasceu (`espE` sem virar).
  - Móvel ANTIGO (sem `espN`): fica exatamente como era. O painel mostra o aviso e o botão manual "Desespelhar", com desfazer.
  - Mover no 3D: encaixa e solta na esquerda só o móvel novo (270°, x = lz − largura).
- **Não muda de propósito:** forno e micro-ondas (eletrodoméstico de verdade). A divisória do pedestal, quando duas divisórias do módulo estão à mesma distância do meio, fica embaixo da primeira (mesma medida e corte).
- **Achado no caminho e corrigido:** na 1ª versão a virada trocava também o tamponamento automático. O `autoTamp` refazia a conta e o `rowJoin` empurrava o móvel 60 mm (rastreado no `testParedeEsquerdaToqueDoisToquesEArrasto…`). Agora o automático fica no lugar.
- **Testes:**
  - `testParedeEsquerdaMovelNovoSemEspelhoAntigoIgualComDesespelhar` confere:
    - catálogo inteiro (587 itens): esquerda = espelho da direita;
    - medidas iguais e nome do lado = lado de quem olha;
    - antigo igual, aviso, Desespelhar, desfazer e tamponamento automático no lugar;
    - salvar e reabrir, ida e volta de parede, `po`/`xp`;
    - encaixar e soltar no 3D;
    - ordem dos vãos no 2D (novo e antigo).
  - Na versão anterior (`e3f34cc`) ele falha: 55 itens espelhados, 2341 nomes de lado errados, sem aviso, sem encaixe e 2D invertido.
  - Adaptados, com comentário do pedido de 22/11: `testMoverNo3D…` e `testParedeEsquerdaNomesDosLados…`. A regra antiga continua conferida num móvel antigo, e entrou a conferência do novo.
- **Projetos:** nenhum projeto salvo muda ao abrir. Projeto salvo nesta versão e aberto numa versão anterior mostra o móvel novo com o mesmo desenho. Só o nome do lado no corte volta a ser o guardado.
- **Pendente:** aparelho real; ordem "Vão 1, Vão 2" no painel do móvel novo da esquerda continua contando a partir do canto.

## PAREDE-ESQ-TEMPO (22/11/2026) · teste longo derrubava a bateria do iOS
- **Módulo:** bateria iOS (`ios/ArquemestreTests/EditorWebKitTests.swift`). O app não foi alterado.
- **Como apareceu:** no iOS CI 649 (`24a91b8`), o teste novo `testParedeEsquerdaMovelNovoSemEspelhoAntigoIgualComDesespelhar` (catálogo inteiro, 587 itens) levou 161 s no iPhone e 136 s no iPad, e o limite é 2 min por teste. O XCTest reiniciou o app de teste logo depois, durante `testPedraDivididaNoFogao`, e a bateria saiu como falha. Esse teste é inocente. No Chrome o teste inteiro levava 40 s.
- **Causa raiz:** o tempo de um único teste passava do limite do XCTest. Evidência: `QUEDAS.txt` no ramo `ci/ios-resultados`.
- **Correção:** o teste foi dividido em 4: o catálogo em 3 terços (`i%3`, mínimo de 167 itens por terço, somando o catálogo inteiro) e o resto num teste próprio. As conferências e as expectativas são as mesmas (commits `8e50530` e `3f1c3a5`). O `8e50530` deixou um fechamento `"""#)` duplicado que quebrou a compilação no CI 650, corrigido no `3f1c3a5`.
- **Validação:** local, 4 de 4 passaram, com cerca de 12 s cada. iOS CI 651: 470 testes (397 do editor), 0 falhas no iPhone e no iPad, nenhum teste repetido, StoreKit OK.
- **Prevenção:** teste que percorre o catálogo inteiro tem que caber em menos de 2 min no simulador. Medir no Chrome e multiplicar por cerca de 4.
## FT-REBAIXO — fita de 0,8 mm do rebaixo da lateral desenhada dentro da travessa frontal no 3D (17/11/2026)
- **Pedido:** Adauto, 17/11: correção cirúrgica só do defeito visual, com teste antes e depois.
- **Causa:** o `build_ft` põe uma tira de 0,8 mm na frente de cada caixa da lateral. A caixa de cima (o rebaixo, z até 551) ganha a tira de 551 a 551,8, dentro da travessa (de 551 a 566). Sobreposição de 15 × 70 × 0,8 mm.
- **Correção:** a tira que cairia dentro de uma Travessa, Travessão ou Frontal do mesmo módulo não é desenhada. Peças, lista e corte iguais aos da versão publicada (assinaturas no teste `testFitaDoRebaixoNaoFicaDentroDaTravessaNo3DEPecasECorteNaoMudam`).
- **Bateria local completa:** 347/349.
  - `testTamponamentoNo2D…` é a falha antiga; a correção dela está na branch do P0.
  - `testToPecaQueO3DOfereceApagarSaiDe2D3DListaECorteSemFantasma` **aguarda decisão do Adauto**:
    - O teste confere pelo **total de caixas** do módulo no 3D. Com a correção há 2 caixas a menos (as tiras escondidas), então "caixas 65 → 64" vira "63 → 62".
    - Ao apagar a travessa, a frente do rebaixo fica descoberta e as 2 tiras voltam a aparecer. O total cai menos do que o teste espera, e ele acusa "saiu da lista e ficou no 3D".
    - Conferido peça a peça: depois de apagar, a travessa sai do 3D (0 caixas) e as duas versões ficam **idênticas** (112 caixas, 5 tiras).
    - **O teste não foi alterado.**

## FT-PORTA — fita de 0,8 mm desenhada dentro da porta/frente fechada no 3D (17/11/2026)
- **Pedido:** Adauto, 17/11: investigar e corrigir cirurgicamente só a representação visual. Separado da branch da travessa e do frontal.
- **Reproduzido** na versão publicada `7c939bc`:
  - a frente do corpo fica em z = profundidade + 6, e a porta/frente fechada começa exatamente ali;
  - a tira de topo (`build_ft`) é desenhada de z1 a z1 + 0,8, ou seja, dentro da folha;
  - as tiras afetadas: 3 no Balcão 2 portas, 4 no Aéreo 2 portas, 6 no Guarda-roupa 3 vãos (laterais, bases, divisórias).
- **Causa:** desenho só. A posição da porta não considera a espessura da fita, e mudar a posição da porta está fora do escopo.
- **Correção (`editor.html`, `ftClipAll`, depois do `build_ft`):**
  - uma passada por desenho, agrupada por módulo;
  - recorta das tiras a parte que fica atrás de uma folha fechada (Porta, Frente ou Basculante, com pelo menos 50 × 50 × 10 mm);
  - a parte que aparece continua;
  - com a porta aberta, a folha sai da frente e a tira volta inteira; ao fechar, o recorte volta.
- **O que não muda:** peças, lista, corte, medidas, posição e movimento das portas. As assinaturas do teste são da versão publicada.
- **Teste novo:** `testFitaNaoFicaDentroDaPortaOuFrenteFechadaNo3D`. Falha na publicada e passa depois. Confere:
  - 7 módulos, com a área da tira visível idêntica;
  - abrir e fechar pelo toque.
- **Desempenho** (40 módulos, `__build`, Chromium headless): mediana de 52 ms passou para 56–61 ms. A primeira versão, que filtrava as caixas por tira, ia a ~127 ms e foi descartada.
- **Efeito num teste existente: aguarda decisão do Adauto.**
  - `testFitaDaBaseEmbaixoDaPortaPintaPeloToque` pega a **primeira** caixa da fita da base (`[0]`). Com o recorte, essa é a lasca de 9 mm na ponta, então o teste toca outro lugar.
  - No mesmo ponto real (centro da tirinha embaixo da porta), o app faz igual nas duas versões: pega a fita da base e oferece "Era a peça «Porta»?".
  - Com o teste escolhendo o pedaço embaixo do centro da porta, **todas as conferências dele passam** na correção.
  - **O teste não foi alterado.**
  - Na publicada, ele continua com a falha instável antiga (linha 13, `click` em `null`).
- **Fora do escopo, só registrado:** canto em L (prateleira/base de um braço dentro da do outro braço, base superior dentro da moldura).
- **Bateria local completa (`1454596`):** 346/349.
  - `testTamponamentoNo2D…`: falha antiga. A correção está na branch do P0.
  - `testFitaDaBaseEmbaixoDaPortaPintaPeloToque`: o teste pega a primeira caixa da tira, que agora é a lasca da ponta. **Aguarda decisão do Adauto.**
  - `testToPecaQueO3DOfereceApagar…`: total de caixas 65 → 71, porque as tiras viram pedaços. Corrigido **só no teste**, com a mesma mudança autorizada para a branch da fita do rebaixo (`288e0e2`, `1a499eb`, por cherry-pick): conferência pela identidade da peça e totais tirados da geometria da versão testada. Passa nesta branch.

## Junção FT-REBAIXO + FT-PORTA (Etapa 3, 19/11/2026) · expectativas de 2 testes ajustadas (aprovado pelo Adauto, opção a)
- **Bateria da junção 2 (`829d64b`):** 378/380. As 2 falhas vinham das duas correções juntas, cada teste calibrado na sua branch sem a outra. O app não muda.
- **Conferido pela geometria** (variante temporária com só o corte do FT-REBAIXO desligado, fora do repositório):
  - sem o corte: nos 3 módulos com travessa (Balcão 2 portas, Gaveteiro 3 gavetas, Balcão porta + gavetas) há 2 tiras dentro da travessa, Lateral esquerda e direita, 15 × 70 × 0,8 mm, 1050 mm² visíveis cada = 2100 mm²;
  - com o corte: 0 tiras dentro da travessa e a área visível exatamente 2100 mm² menor; aéreos, guarda-roupa e torre iguais;
  - assinaturas de peças+corte idênticas nas duas e iguais às da versão publicada guardadas nos testes.
- **`testFitaNaoFicaDentroDaPortaOuFrenteFechadaNo3D`:** m0 22360 → 20260, m1 15320,5 → 13220,5, m6 21750,5 → 19650,5; abrir/fechar (Lateral esquerda do Balcão 2 portas) 6630/10350/6630 → 5580/9300/5580, −1050 mm² = a tira do rebaixo dessa lateral, atrás da travessa com a porta aberta ou fechada.
- Na 1ª leitura só vi o começo das mensagens de falha (cortadas); a lista completa saiu do JSON da bateria e foi conferida com a mesma geometria.
- **`testFitaDoRebaixoNaoFicaDentroDaTravessaNo3D…`:** número de caixas de fita m0 3 → 7, m1 4 → 12, m2 3 → 9, m3 4 → 8, m4 4 → 7, m5 8 → 11, m6 6 → 24, m7 igual (o FT-PORTA corta a mesma tira em pedaços em volta das folhas fechadas).
- Nenhuma conferência saiu; o motivo está no comentário de cada teste.

## ETAPA 3 (nova) · integração e auditoria de 22/11/2026 · ramo `claude/arquemestre-etapa3-precisao` (base `d7d9ee3` = app publicado `c561120`)
- **Junções recuperadas da antiga Etapa 3:**
  - FT-REBAIXO: `b12b6e0`.
  - FT-PORTA: `72c36d0`.
  - PC-ID, PC-TOQUE, PC-ROD e PC-BRANCO: `35a1d7b`.
  - Conflitos resolvidos mantendo os dois lados (encaixe do móvel livre + corte da fita).
  - Bateria local completa no `c7429ea`: 399/399.
- **LAT-MEIO (junção 4) não integrada:** muda regra de fabricação, e as perguntas 2, 3 e 4 de 17/11 continuam sem resposta.

### PC-ESQ · plano de corte da parede esquerda
- **Defeito 1 (rótulo):** no móvel novo da parede esquerda (`espE`), o plano mostrava o nome guardado ("Tamponamento esquerdo") e a lista mostrava o de quem olha ("direito").
  - Também acontece na versão publicada. Só o nome; as medidas estão certas.
- **Defeito 2 (identidade):** peça tirada do plano pela identidade (PC-ID) voltava ao plano quando o móvel antigo era desespelhado (38 → 39 peças).
- **Causa:**
  - o `sheetPlan` monta o rótulo pelo pk;
  - o `vira()` remapeava `po` e `xp`, mas não o `S.cutOff` (uid|pk|ocorrência).
- **Correção:**
  - `pcNomeVe` deixa o rótulo com o nome de quem olha; a chave da contagem antiga continua com o nome guardado;
  - o `vira()` passa a remapear também o `S.cutOff` do módulo.
- **Teste:** `testPlanoDeCorteParedeEsquerdaNomeDeQuemOlhaEPecaTiradaSegueAoDesespelhar` (`c6419b9`, falha antes) · correção `c7429ea`.

### PX-SEL · bolinha do puxador engolia o toque
- **Defeito:** com o puxador bola ou externo, tocar no puxador de um móvel não escolhido não o escolhia (só o aviso "Segure a bolinha…"). Os 2 toques em cima dele não abriam o menu do vão.
  - Afeta 68 de 138 modelos com o puxador bola; no padrão, as 6 torres que já usam bola.
- **Causa:** o círculo de arrastar (raio ≥ 13 px) parava o pointerdown e o pointerup. O desenho não escolhia o módulo nem contava os toques.
- **Correção:**
  - o toque curto escolhe o módulo dono da bolinha (`data-gm`) e segue para o desenho;
  - arrastar continua igual;
  - com o móvel escolhido, o toque curto continua só avisando.
  - Ficam de fora os pontos em cima da área da divisória: lá o toque escolhe a divisória (regra de 18/11).
- **Testes:**
  - `testPuxadorBolaNaoEngoleOToqueNemOsDoisToquesDoMovel` (`c2dce6e`, falha 5 de 5 antes) · correção `d54721d`;
  - `testPuxadorArrastaABolinha…` adaptado (pedido 22/11).

### VAO-ESQ · numeração dos vãos do móvel novo da parede esquerda
- **Defeito:** "Vão 1" era o vão da direita de quem olha. Aparecia no painel, no menu dos 2 toques, no Editar só ele, nos títulos de prateleiras e divisórias do vão e nos avisos.
- **Causa:** os dados do móvel novo ficam guardados virados (PAREDE-ESQ-NOVO), e a tela numerava pelo índice guardado.
- **Correção:** `vaoN(m,i)` = N − i quando `espE`, com os botões na ordem de quem olha. Só a tela muda. Fundo, lados e móvel antigo ficam iguais.
- **Teste:** `testParedeEsquerdaMovelNovoNumeraOsVaosDaEsquerdaPraDireitaDeQuemOlha` (`f9588eb`) · correção `f46fae7`.

### GAV-TORRE e GAV-FUNDO · gaveta no 3D diferente do corte
- **Auditoria corte × 3D:** a lista de corte final comparada com a geometria 3D de cada peça em 284 cenários (catálogo em cozinha e quarto, 7826 peças).
- **GAV-TORRE:** na torre com gavetas (`v.tw`), as laterais das gavetas estavam no corte e não no 3D.
  - Causa: o passo da torre renumerava o `dq` (`j*10+dq`) e não o `cgDq` da contra-frente. O 3D não achava as laterais da gaveta e montava a caixa sem elas.
- **GAV-FUNDO:** o fundo da gaveta no 3D era 3 mm mais estreito que a peça (526 × 529).
  - Causa: o 3D não usava o "a mais por lado" dos Ajustes (regra de 09/11).
  - Correção: usa a largura da própria peça (`partsOf`).
- Corte e medidas não mudam.
- **Teste:** `testLateralDeGavetaDoCorteApareceNo3DEmTodoOCatalogoTambemNaTorre` (`97f515f`, falha antes: 4 laterais e 74 fundos) · correção `aa2060f`.
- **Achados da mesma auditoria ainda abertos:**
  - fundo do lado do canto do Canto L guarda-roupa: corte 2400 × 3D 2300 (pergunta ao Adauto);
  - "Sapateira · aparador": está no corte e não no 3D (depende da pergunta da prateleira inclinada);
  - gaveta interna desenhada como bloco (já conhecida).

### Auditoria de colisões
- 2208 cenários: paredes do fundo, esquerda (novo e antigo) e direita; móvel livre a 0°, 90°, 180° e 270°; portas fechadas e abertas.
- Nenhuma porta, gaveta ou peça do corpo entra em outra.
- Só a ferragem da dobradiça (o braço reto) passa 1 mm pelo canto da frente da lateral ou da divisória (A05).
  - É cosmético, sem peça nem corte.
- **Desfazer 3× e refazer 3×** em 142 modelos: corte igual. A única diferença nos dados é `wing` vazio → `0`, tratados igual em todo o código.
## CANTO-FOLHA: folha do lado do canto em L não cobria a lateral do fim (fotos do Adauto, 17/11)
- **Reproduzir (versão pública, Canto em L (aéreo) · esquerdo 700×750×350):** no 3D, a lateral do fim ocupa z 685–700. A folha do lado (319) vai de z 359 a 678: começa 3 mm atrás da frente da caixa do fundo e para 7 mm antes da lateral. A borda de 15 mm da lateral fica à mostra.
- **Causa:** a regra antiga da folha do lado era "vão − 10, vai até 3 mm do armário" (`partsOf0`, porta de canto). No 3D, `z0 = D + 3`.
- **Correção (pedido do Adauto):** a folha do lado começa 4 mm atrás da frente da caixa do fundo e cobre 5 mm da lateral do fim.
  - Largura: `vão + 1`. No exemplo: 330 (360 → 690). Canto de baixo: 309 → 320.
  - No 3D: `z0 = D + 4`.
  - A folha do fundo não muda: 3 mm da folha do lado.
- **Família:** os 4 cantos em L de cozinha (aéreo e baixo, esquerdo e direito; altura < 1500). O **canto do guarda-roupa** pegava a mesma conta e foi deixado como estava (416 + 419).
- **Abrir:** as duas folhas abrem 165/165 sem bater (teste de colisão do 3D).
- **Expectativas atualizadas (pedido do Adauto 17/11, comentário em cada teste):**
  - `testPortaDeCantoMarcacao…`;
  - `testPortasDeCantoRobocop…`: lado 320; começa 4 mm;
  - `testArmarioDeCantoFolgaDe3mm…`: baixo 306 + 320, aéreo 316 + 330, guarda-roupa igual;
  - `testCantoEmLProfundidade…`: Porta 326.
  - Elas falham na versão pública e passam agora. Os outros 12 testes de canto passam nas duas.

- **Junção 6 (22/11/2026), branch `claude/arquemestre-juncao6`, base `db35ceb`:**
  - Integração: testes c6b1975 (4 falham na base, 13 de canto passam); código 3e33ec2.
  - **Risco achado na integração e corrigido:** como foi escrita em 17/11, a regra mudava a folha do lado de **todo** canto de cozinha, inclusive de projeto antigo. Ficava 309 → 320 no corte, sem aviso.
    - Isso contraria a regra do Adauto de 22/11: "projetos antigos … só recebem as novas medidas mediante confirmação do usuário".
  - **Correção (b8b5399):** a regra nova vale só para o canto criado a partir desta versão, que leva a marca `m.cnP` (`newTpl` e `mkCorner`).
    - O canto antigo continua com vão − 10.
    - Ele mostra o aviso "Canto de antes da atualização" com as duas medidas e o botão "Atualizar portas do canto", que tem desfazer; o aviso mostra o antes e o depois de cada peça de porta que muda (ex.: folha do lado 309×650 → 320×650).
  - **Teste:** `testCantoFolhaNovaSoNoCantoNovoOAntigoAvisaEAtualizaComConfirmacao` (864c52c). No 3e33ec2 o canto antigo ia sozinho a 320.
    - Cobre: novo pelo catálogo e pelo botão; antigo igual e com aviso; botão; desfazer; salvar e reabrir; guarda-roupa inalterado.
  - **Marca e botão únicos (acordo Code 1 + Code 2 pedido pelo Code 3, 22/11):** `m.cnP` e "Atualizar portas do canto" (`window.cnPAtualiza`, `#cnpbox`, `[data-cnpup]`) servem para TODAS as regras novas das portas do canto; o antes/depois é calculado comparando `partsOf` com e sem a marca.
  - **Coordenação:** o Code 2 prepara a correção completa das portas do canto (altura, cava, textura, painel cego, dobradiça) em branch isolada, sobre esta junção.
    - O botão e a marca podem ser os mesmos.


## TAMP-JUNTA — tamponamento automático escondido entre dois módulos encostados (22/11/2026)
- **Relatado:** Adauto 22/11, com foto: balcão aberto (sem porta) à esquerda do balcão do forno embutido, com pedra, e 4 faixas verticais na junta. Confirmou que o tamponamento apareceu sozinho (automático).
- **Módulo:** tamponamento automático (`autoTamp`, `tlAuto`/`trAuto`), todos os módulos de parede.
- **Como reproduzir:** forno sozinho em x=1500 (ganha o automático no lado esquerdo exposto); balcão aberto pelo catálogo, longe à esquerda; levar o aberto até o forno (arraste no 2D ou posição digitada), arrastar o forno no 3D até o aberto, ou encaixar na parede um móvel livre do 3D (`__mv3.encaixa`) encostado no forno.
- **Causa raiz (comprovada):** o automático só era decidido na criação do módulo (`ATGO`, armado no `newTpl`). Mudar o módulo de lugar não reavaliava a junta:
  - 2D: `pointerup`, `gapJoinDir`;
  - 3D: fim do `MDRG`, `gapJoin`;
  - posição digitada: `setv('x')`, o B05 só tirava o automático do próprio módulo;
  - encaixe do 3D: `encaixa`.
  O lado que tinha ficado exposto continuava com o automático depois de encostar.
- **As 4 faixas:** face de 15 do tamponamento esquerdo do forno + réguas de 80 (engrosso), por fora do forno (não entram no módulo).
  - São peças reais: `partsOf`, lista (`cutLines`: face 720×585 + réguas 720×80 e 425×80), plano de corte, 3D e orçamento (2,61 m de fita por tamponamento).
  - No arraste e no encaixe ficavam os dois automáticos na junta (60–62 mm).
  - Digitando a posição, o aberto era empurrado de 900 pra 870.
- **Correção:** `tampJunta(m,dir,x0)` ao lado do `autoTamp`, chamada no fim de cada movimento feito pela pessoa (2D, 3D, posição digitada, encaixe):
  - encostou → sai o automático dos dois lados da junta (`tampNbOf`, mesma regra de vizinho da criação);
  - o módulo arrastado encosta no vizinho, fechando só a folga do tamponamento que saiu (o vizinho não anda; se entraria em outro, fica onde soltou);
  - separou → volta o automático no lado que ficou exposto (`tampExposed`);
  - nunca mexe em manual (`tlM`/`trM`), do modelo, travado, canto, nicho, painel de TV, livre, nem com o ajuste "automático" desligado;
  - projeto aberto não muda; aviso na tela quando tira ou põe.
- **Decisões:** DECISOES_TECNICAS 22/11 (~20:25, ~21:10 e ~21:40 UTC).
- **Família conferida:** aéreos (sai), torre quente + balcão (o tamponamento do modelo da torre fica, o automático do balcão sai), guarda-roupas (do modelo, não muda), remover e recolocar pelo catálogo.
- **Testes:** `testTamponamentoAutomaticoSaiDaJuntaQuandoOModuloEncostaNoOutroEOManualFica` (84fb89c, ampliado em fd72cce) · correção a6712f1.
  - Falha antes em 8 conferências.
  - Cobre 2D, 3D, digitado, encaixe, manual, aviso, orçamento (só os dois tamponamentos), desfazer/refazer, salvar e reabrir, separar, projeto antigo.
- **Pendente:** aparelho real; CI das 3 plataformas na branch `claude/arquemestre-tamp-junta` (não integrada à candidata).

## TAMP-25-3D — engrosso do tamponamento de 25 mm entrando 5 mm no módulo no 3D (22/11/2026)
- **Achado:** na investigação do TAMP-JUNTA (provável origem do TAMP-ENGROSSO de 16/11).
- **Causa raiz (comprovada):** o 3D (`build_eng3`) dividia em camadas de 15 qualquer tamponamento de 25 a 45 mm (`n=round(th/15)`).
  - O de 25 virava face 15 + réguas 15 = 30, dentro de uma caixa de 25.
  - As réguas ficavam em 990..1005, com a lateral do módulo em 1000.
  - O corte é chapa única de 25: o 3D mostrava réguas que não estão no corte.
- **Correção:** o 3D só divide quando a espessura é múltipla de 15, a mesma regra do corte (`mat%15===0`). O de 30 continua face + moldura, duas de 15.
- **Regra (Adauto 22/11):** tamponamento só de 15, 25 (chapa única) e 30 (duas de 15). Não existe 35 (pedido de 35 cancelado pelo Adauto; nada de 35 entrou no código).
- **Teste:** `testTamponamentoDe25No3DIgualAoCorteSemEntrarNoModulo` (fd72cce, falha antes: 975..1005, entra no módulo) · correção a6712f1.

## CPAN-DUPLO — "Panelas no cooktop" e "Panelas e louça" com o mesmo atributo no ＋ Criar (23/11/2026, relato do Code 2)
- **Reproduzir:** Balcão 2 portas + pedra + cooktop → 3D → ＋ Criar.
- **Defeito:**
  - "🍲 Panelas no cooktop" punha um item decorativo (`S.fr` +1) e não ligava as panelas do cooktop;
  - a seção "Panelas e louça" sumia quando havia cooktop.
- **Causa:**
  - os dois usavam `data-cpan`, com o cooktop em `"1"` e a louça com o índice do item;
  - o tratador da louça, em captura com `stopImmediatePropagation`, pegava o toque do cooktop;
  - a guarda da seção da louça ("se já tem `[data-cpan]` não monta") achava o do cooktop e não montava.
- **Correção (001bf4e):** a louça passa a usar `data-clou`. O `data-cpan` fica só no cooktop. Nenhum botão some.
- **Família (§11):** varridos os 33 `data-*` do `#crp3`. Os repetidos são valores da mesma ferramenta; não há outra colisão entre ferramentas diferentes.
- **Teste:** `testFASE4_PanelasDoCooktopEPanelasELoucaNoMenuCriarSemConflito` (6905651, falha antes).

## FASE4 · M1 — menu ＋ Criar em 2×3 (23/11/2026)
- **Pedido:** Adauto, com a imagem `engenharia/referencias/menu-criar-aprovado-2026-11-22.jpg`. Plano do Code 2 (PLANO_MENU_CRIAR_ESPELHOS_LED.md §2/§7/§8).
- **Feito (8657f4d):** um bloco no fim do `editor.html` mais um `MutationObserver` no `#crp3`. Não mexe no `crpRender` nem nos 12 embrulhos.
  - **Grade 2×3:** Móveis | LED · Espelhos | Pedras · Paredes | Outros, com cartão preto, botões #242424 e o "+" de Outros em cinza.
  - **Categoria:** cada uma abre as ferramentas dela com "‹ Voltar".
  - **🔎:** procura em todas as categorias.
  - **Classificação:** pelo título da seção. O que não casa cai em Outros, então nada some.
  - **Pedras:** recebe "Só a pedra" (o mesmo botão, movido), ilha/península e cozinha viva.
  - **Espelhos:** o espelho que já existe na folha de correr (`slideCfgOpen`). Sem porta de correr no projeto, oferece criar o guarda-roupa de correr.
  - **Outros:** sofás e consultório.
- **Conferido:**
  - 34 `data-*` iguais em 3 ciclos de abrir e fechar;
  - 0 `__build` ao abrir e ao trocar de categoria;
  - a ferramenta funciona a 1 toque;
  - capturas em iPhone 390, iPad 820, Tab S9 FE 800 e Windows 1366 (Chromium, não aparelho real).
- **Diferença para a imagem:** o título continua "＋ Criar no 3D", com ▁ e ✕ (regra §0, não tirar nada). A imagem tem "+ Criar" com chevron.
- **Teste:** `testFASE4_MenuCriarSeisCategoriasNenhumaFerramentaSome` (69a6002, falha antes).

## FASE3 · móvel livre: câmera, Planta, 3D e ilha (23/11/2026, branch `claude/fase3-editor-livre`, base `3b99c01`)
- **Pedido:** Adauto, 23/11: Fase 3, editor livre (mover e girar sem afetar os outros, câmera 2D que nunca mexe móvel, 3D na hora, preservar os vínculos e a regra de nada entrar em nada).
- **Levantamento:** o que já existia — `lv*` (Etapa B), `isl*`, `__mv3`, Planta e câmera pelo viewBox. A partir dele foram achados e **comprovados** 6 defeitos.
- **CAM-MOVE:** na Planta, o arrasto do livre (`DG`) não olhava o `pointerId`.
  - Efeito: um segundo dedo (pinça ou arraste da vista) movia o móvel (659 mm no teste).
  - Correção: o segundo dedo cancela o arrasto e devolve o móvel.
- **LV-3D-ARRASTO:** no 3D, segurar e arrastar um livre caía no arrasto de módulo de parede (`MDRG`).
  - Efeito: mexia só no `m.x` interno (2675), e o móvel não andava.
  - Correção: um bloco próprio leva o livre pelo chão, com `lvTenta` (colisão e ímã). O de parede fica igual.
- **PL-FANTASMA:** o desenho de parede da Planta (`plantaSvg`, função `TF` sem o ramo `'L'`) e o `plExtrude3` desenhavam o livre também como módulo de parede (`[data-pm]`).
  - Na Planta plana: 1 polígono no lugar antigo da parede. Na Planta em ângulo: 76 faces marcadas como de parede.
  - Esse fantasma respondia ao arrasto de parede.
  - Correção: a Planta plana pula o livre; em ângulo, as faces dele viram `[data-lv]`.
- **PL-ANGULO:** o arrasto do livre na Planta em ângulo não desfazia a inclinação, e o móvel fugia do dedo. Correção: usar `px()`, a mesma conta do resto da Planta.
- **PL-SEGURA:** segurar 2 s no livre da Planta não abria o menu, porque só procurava `[data-pm]`. Correção: aceita também `[data-lv]`.
- **LV-ILHA:** a ilha (`S.isl`) não entrava em `solidos()`.
  - Efeito: o livre entrava dentro da ilha, e a ilha arrastada (`IDRG`) passava por cima do livre.
  - Correção: a ilha passa a ser sólida para o livre (colisão e ímã). A ilha para no último lugar livre.
- **Testes:**
  - `testFASE3_MovelLivreCameraNaoMexePlantaSemFantasmaArrastoNo3DESegurar` (0004c96, falha antes) · correção 191eb5b;
  - `testFASE3_MovelLivreNaoEntraNaIlhaNemAIlhaNele` (f032fa5, falha antes) · correção c5862be.
- **Não mexido:** `partsOf`, `build`/`cornerBoxes`, `snapState`/`loadState`, plano de corte.
- **Pendente:**
  - rotação em ângulo livre (hoje só 90°; aguarda o Adauto escolher entre 45° e qualquer ângulo);
  - teste em aparelho real (pinça com dedos de verdade).

## FASE3 · ROTAÇÃO 45° e ângulo livre do móvel livre (23/11/2026, branch `claude/fase3-rotacao`, base `f8e40ab`)
- **Pedido (Adauto, 23/11):** "Preservar os comandos atuais de 90° e acrescentar 45° e rotação livre de 0° a 360°, com campo para digitar o ângulo exato… respeitando colisões e limites do ambiente. Não movimentar outros móveis automaticamente."
- **Antes:** o livre só girava de 90 em 90 (`lvGira`, `lvFoot`, `lvX` arredondavam cos/sin). Não existia `lvAng` nem botão de 45°.
- **Implementado:**
  - Planta: barra do livre com ⟲/⟳ 90° (os de sempre), ⟲/⟳ 45° e campo do ângulo (`[data-lvang]` + "° Girar").
  - 3D: menu do segurar com ↺/↻ 45° e o campo (`[data-l3ang]`), só no móvel livre; o de parede fica igual.
  - `window.lvAng(m,graus)`: ângulo exato, pelo mesmo `lvGira` (mesma colisão, mesmo centro).
  - Ângulo oblíquo (não múltiplo de 90): `lvFt/lvLoc/lvX` usam o caminho de 0°, e um envoltório do `build` dentro do fechamento do 3D gira todas as caixas do módulo com `rotY` em volta de (lx, lz). Múltiplos de 90 seguem o caminho de sempre (0 caixas giradas).
  - Colisão do oblíquo pelo contorno real girado (`__lvPoly`, teste SAT): pode encostar a quina a 2 mm do balcão; 60 mm pra dentro bloqueia; parede, pedra, ilha e outros móveis bloqueiam; nada é empurrado. Sem ímã no oblíquo.
  - Planta desenha o oblíquo como polígono (frente em vermelho). Sem alça ↕ fantasma de esticar no livre selecionado (família PL-FANTASMA).
- **Peças:** `partsOf` igual em qualquer ângulo (rotação é só posição).
- **Testes:** `testFASE3_MovelLivreGira45EAnguloExatoSemBaterNemMexerNosOutros` e `testFASE3_MovelLivreBotoes45ECampoDeAnguloNaPlantaENo3D` (3190a88, falham antes: `lvAng` não existe; botão 45° não existe) · implementação c6cda87.
- **Não mexido:** `partsOf`, `cornerBoxes`, `snapState`/`loadState` (o `m.rot` já era salvo), plano de corte.
- **Risco identificado:** versões publicadas antes desta arredondam ângulo que não é de 90 ao abrir o projeto (só o desenho; peças iguais). Projeto com livre a 45° aberto num app antigo aparece girado errado.
- **Pendente:** aparelho real (iPhone, Tab S9 FE).

## FASE4 · ESPELHO NA PAREDE (23/11/2026, branch `claude/fase4-espelhos-parede`, base `6341a22`)
- **Pedido (Adauto, 23/11):** "Implementar espelhos independentes nas paredes, com largura, altura, espessura e posição editáveis, visualização correta em 2D/3D e persistência no projeto. Preservar integralmente os espelhos existentes nas portas de correr."
- **Formato:** item da parede em `S.fr` (`t:'espelho'`, `w`, `h`, `d` = espessura, `x`, `b`, `wall` 'e'/'d' ou sem = fundo). `S.fr` já vai no `snapState`/`loadState`, no desfazer e na vista 2D de cada parede: não foi preciso mexer em salvar/abrir.
- **Implementado:**
  - `APM.espelho` com 4 modelos (60×90, 50×70, 80×120, corpo inteiro 50×160 a 300 do chão); nasce no meio da parede.
  - 3D (`espW3`, via `ap3model`): placa de vidro `#d3dde3` (`mir`) com borda lapidada, igual ao espelho da folha de correr; na parede lateral vira com `frWall3` de sempre.
  - 2D: mesmo desenho do espelho da folha (`slMir2d`), com rótulo e medidas.
  - Editor de medidas (3D e 2D): "Espessura (mm)" no lugar de profundidade, passo de 1 mm, de 2 a 50 mm (o mínimo de 20 dos eletros não vale para o espelho). Parede: fundo, esquerda, direita. Sem girar e sem acabamento.
  - ＋ Criar · Espelhos: nova seção "Espelho na parede" (um botão por modelo); a seção do espelho da porta de correr continua igual.
- **Testes:** `testFASE4_EspelhoNaParedeMedidasParede2D3DSalvarEPortaDeCorrerIntacta` (666b222, falha antes: botão não existe) · implementação 42a33eb.
- **Regressão pega pela bateria e corrigida:** o catálogo monta um item por modelo de `APM`, e a regra do catálogo é todo item com foto (`testCatalogoComFotoDeCadaModuloEEletro`: 7 sem foto, máximo 3). Correção 2ce6c40: o espelho de parede fica fora do catálogo; entra pelo ＋ Criar · Espelhos e pela aba Eletrodomésticos.
- **Comportamento correto (não é erro):** o Desfazer junta mudanças feitas em menos de 0,7 s (`histTick`, vale para todos os itens).
- **ESP-APP-ANTIGO (erro comprovado e corrigido, 23/11):**
  - **Medição** (pedido do Chefe, no editor publicado c561120, links gerados no editor novo): com `t:'espelho'` em `fr`, o link de corte e o de cliente **não abrem**. Aparece "Não consegui abrir o plano de corte", o modo corte não liga, e o `draw` quebra em `APM[t].n` (o módulo some do 2D). Os mesmos links sem espelho abrem normal.
  - **Causa:** o app antigo desenha todo item de `fr` e lê `APM[f.t].n`, que não existe pra tipo novo.
  - **Correção evolutiva:** envoltório de `snapState`/`loadState` no fim do arquivo (padrão dos outros, sem mexer no corpo). Salvo, o espelho vai em `frx`, campo que o app antigo não lê; ao abrir no app novo, volta pro `S.fr` (sem duplicar). Projeto com espelho dentro do `fr` continua abrindo. Na memória nada muda.
  - **Depois, no c561120:** corte e cliente com espelho abrem normal (modo corte ligado, 2D e 3D ok, peças iguais, 0 erro), só sem o espelho. No app novo os links trazem os 2 espelhos. Salvar, fechar e reabrir mantém as medidas e a parede.
  - **Limite conhecido:** projeto aberto e salvo de novo num app antigo perde o `frx` naquela cópia (o app antigo não conhece o campo). Não trava nem estraga o resto.
  - **Teste:** `testFASE4_EspelhoNaParedeSalvoForaDoFrPraAppAntigoEVoltaAoAbrir` (1fd4a2e, falha antes) · correção ccd2274.
- **Não mexido:** espelho da folha de correr (`v.esp`, `slideCfgOpen`), `partsOf`, plano de corte. `snapState`/`loadState` só ganharam o envoltório do `frx`.
- **Sugestão (não feita):** espelho de parede na lista de materiais e no orçamento (m²), como o da porta de correr.
- **Pendente:** aparelho real (iPhone, Tab S9 FE).

## FASE3 · PL-ANG-GIRADO — móvel girado com peças sobrepostas na Planta "Ângulo" (23/11/2026, branch `claude/fase3-rotacao`)
- **Relato:** print do Adauto (23/11): gaveteiro livre a 45° na Planta "Ângulo" com gavetas, laterais e caixa em blocos sobrepostos. O 3D estava certo. Na captura `rot45_planta_angulo` da entrega da rotação o defeito já aparecia, e eu não percebi.
- **Causa raiz (comprovada):**
  - `plExtrude3` só sabia desenhar caixa reta e contorno girado (`pf`). O prisma do `rotY` (`b.gp`: base `a` + vetor `d`) caía no caso da caixa reta e virava a caixa em volta de cada peça (488 de 488 arestas alinhadas com a sala).
  - `plDepthSort` ordenava pela mesma caixa reta.
- **Correção:**
  - `plExtrude3` desenha as faces do prisma (lados visíveis pela mesma regra `fv` e o topo, de trás pra frente).
  - `plDepthSort` separa peça girada pelo contorno real no chão (`pdHull`/`pdProj`, eixos das arestas das duas peças). Peça reta com peça reta continua na conta de antes.
- **Família conferida:** a geladeira na parede direita (prisma do `frWall3`) e os módulos da parede esquerda (`wingX`) passam pelo mesmo caminho. Comparação antes/depois numa cozinha em L: só alguns pixels de borda na geladeira; o desenho é o mesmo.
- **Não mexido:** medidas, `partsOf`, plano de corte, DXF, 3D.
- **Teste:** `testFASE3_PlantaAnguloDesenhaMovelGiradoPelaFormaRealSemSobrepor` (68a8543, falha antes: 488 arestas alinhadas) · correção 17d8418. Confere forma, frente de gaveta por cima da lateral e salvar/reabrir.
- **Evidência:** antes = print do Adauto; depois = captura do Chromium. Aparelho real pendente.

## DIG-TECLADO + DIG-SAIDA — valor digitado perdido / preço zerado (23/11/2026, branch `claude/digitacao-toques`, base `8ec9118`)
- **Pedido:** Adauto, 23/11, "AUDITORIA GERAL DE DIGITAÇÃO" (prioridade crítica): "ao adicionar um módulo e tentar digitar um número no campo de dimensões, a edição fecha automaticamente".
- **Reprodução do relato:** a imagem citada não chegou. O fluxo descrito foi refeito com toque emulado de tablet (Chromium): adicionar pelo catálogo, no 2D e no ＋ Criar do 3D, e digitar logo em seguida (250 ms) no teclado do app e no físico. Nesse ambiente o campo **não fechou**. **Não foi possível verificar** no iPhone/iPad/Tab S9 FE.
- **Auditoria automática** (Playwright, digitação de verdade, uma tecla por vez, conferindo a cada tecla se o campo é o mesmo, tem o foco e acumula o valor; Tab no fim e conferência se o valor chegou ao projeto ou aos ajustes):
  - painel 2D (todas as abas, 2 tipos de módulo, seções abertas): 55 campos;
  - janelas Cliente, Valores, ArqueCut, Trena, Ajustes e caixa do eletro: 136;
  - 3D (caixa do módulo, peça, geladeira, móvel livre): 15;
  - total: **206 campos**, 0 perdendo foco nem fechando durante a digitação.
- **Erro comprovado 1 · DIG-TECLADO (teclado físico: Windows, tablet com teclado):**
  - Efeito: o valor digitado se perdia ao sair do campo (Tab ou toque em outro campo) e o Enter não confirmava.
  - Medido antes: 51 de 55 campos do painel 2D; Valores 6 de 8; Ajustes 84 de 106; ArqueCut (chapa, serra).
  - Causa: o teclado do app segura o `input` de cada tecla (pra não aplicar 7 → 75 → 750). O `change` de verdade do navegador (Tab/Enter) zerava o "pendente" achando que já tinha aplicado. O painel 2D aplica no `input`, então nada era aplicado, e ao sair do campo não havia mais nada pendente.
  - Correção: o `change` de verdade com valor pendente fica pendente e é aplicado ao sair, pelo mesmo `commit` do OK. Enter = OK.
- **Erro comprovado 2 · DIG-SAIDA (preço zerado):**
  - Efeito: nos preços do Ajustes (`data-stdp`), digitar e tocar no campo de baixo sem OK (teclado do app) **zerava o preço** (PR = 0, campo vazio). Com teclado físico + Tab, idem.
  - Causa: o "saiu do campo" do preço (`money(PR[...])`) rodava antes do "saiu do campo" do teclado e voltava o valor antigo antes de aplicar.
  - Correção: o do teclado roda na captura, antes dos outros.
- **Comportamento correto (conferido):**
  - valor inválido continua recusado com aviso (ex.: altura 123 mm, "mínimo 290");
  - eletrodoméstico com medida do modelo ("troque o modelo");
  - geladeira presa pela regra da pedra;
  - Cliente/Trena/peça avulsa do ArqueCut aplicam no botão.
- **Testes:** `testDigitacaoTecladoFisicoTabEnterEPrecoAoSairDoCampoNaoPerdeValor` (4dd6540, falha antes) · correção 68f13ff · bateria 431/431.
- **Observação (não mexido):** a geladeira volta sozinha pro fim da parede quando o valor digitado a colocaria embaixo da pedra, sem aviso. É a regra física de sempre; fica a sugestão de avisar.

## TOQ-TAMP — tamponamento quase impossível de tocar com o dedo (23/11/2026, mesma branch)
- **Pedido:** Adauto, 23/11, "precisão absoluta na seleção… tamponamentos confundidos com outros elementos".
- **Medição:**
  - com a parede inteira no 2D, o tamponamento de 15 mm tem 4,7 px na tela;
  - toque a até 3 px do centro acerta;
  - a 6 px pra dentro cai na porta; a 6 px pra fora cai no fundo vazio;
  - arrastar a 8 px pra fora não fazia nada.
- **Causa:** o 2D escolhe pelo elemento embaixo do ponto (sem tolerância) e o alvo é menor que a ponta do dedo.
- **Correção:** o toque que cairia no **fundo vazio** (nada tocável embaixo) a até 12 px de um tamponamento é repassado pra ele, e segue o TAMP-2D-ALVO de sempre (não escolhido só escolhe; escolhido muda só a altura). Dentro do móvel nada muda: porta, frente e vão continuam com prioridade.
- **Conferido sem mudança (comportamento correto):**
  - pinça em cima do módulo escolhido só dá zoom; peças e seleção ficam;
  - 1 dedo arrastando + 2º dedo vira pinça sem mover nada;
  - arrastar a porta de módulo escolhido move o módulo (regra F3-TOQUE).
- **Testes:** `testToqueNoTamponamentoFinoTemToleranciaSoPraForaSemMexerEmOutraPeca` (e9cb775, falha antes) · correção d96a38d.
- **Pendente:** aparelho real (dedo de verdade); toque no 3D não auditado nesta etapa.

## CODE 2 · registro consolidado das correções de 22–23/11/2026 (CLAUDE.md §8.9/§11.1)
Cada item: pedido → causa → correção → teste (falha antes) → evidência. Lista completa com status em `ENTREGA_CODE2_2026-11-23.md`.
- **CANTO-PORTA-L (22–23/11, Adauto 23:01):** porta do canto em L com 650 mm (retas 705), sem cobrir a travessa, cava sem chanfro no 3D. Causa: a folha do canto não usava a regra vertical das retas. Correção `f9c5cc7`/`e130848`: mesma regra (705, sobe 5 mm, cava), canto novo com `m.cnP`, antigo com aviso + prévia + botão (estrutura única da junção 6 do Code 1). Teste `testPortasDoCantoEmLAlinhadasComAsRetasNovoEAntigo`.
- **PAINEL-CEGO (23/11 00:38):** painel cego tratado como porta (dobradiça Ø35, altura da porta). Correção `f7a242f`: peça fixa alinhada com a porta ao lado, sem furo; antigo só confirmando. Teste `testPainelCegoAlinhadoComAPortaSemFuroDeDobradicaNovoEAntigo`.
- **FASE2 gaveta (gf6):** fundo de gaveta 2 × 1,5 mm mais largo que o rebaixo de 6 (entrava 7,5 em cada lateral). Correção `bf2abf6`/`78e05ab`: módulo novo (`m.gf6`, por todo caminho de criação e ilha) entra exatamente o rebaixo; antigo e ilha antiga com aviso + prévia + "Atualizar fundo das gavetas" + desfazer. Testes `testFASE2_*`. iOS CI 674: expectativa calculada em Swift ainda era caixa − 15 → `68783b4` (novo − 18, antigo − 15).
- **FASE2 rodapé do encontro:** rodapé lateral do encontro entre balcões com rodapé contínuo saía do corte/3D mas ficava na lista (orçamento). Correção `bf2abf6`: sai do `partsOf`. Nenhuma exportação lê o `partsOf0` cru (conferido 23/11; não existe exportação CSV).
- **FASE5 DXF:** exportador novo (contornos, furos, rasgos, cavilhas, camadas por operação; não inventa furação). `a923d59`; `testFASE5_*`; validação ezdxf em `FASE5_DXF_CNC.md`. Aspire não validado.
- **3D-ACABAMENTO (z-fighting):** fita de 0,8 mm desenhada dentro de outro sólido (só recortada atrás de porta ≥ 50 mm do mesmo módulo) e fundo de gaveta coplanar dentro da lateral. Correção `5080d78` (FT-GLOBAL + rebaixo desenhado), `4a56268` (peça girada `gp` fora do recorte). Testes `test3D_SemSolidoDentroDeOutroFitaERebaixo`, `test3D_CatalogoSemCaixaInvalidaSelecaoTexturaEGirado` (591 modelos: 0 caixa inválida/invertida, toda peça com chave, textura com medida real, móvel 45° com textura).
- **PEDRA-L-2D (23/11 07:11):** a elevação da parede lateral não mostrava o braço da pedra em L. Causa: na vista de parede só entravam as pedras daquela parede. Correção `235f4f7`/`5c838a6`: trecho que encosta na parede pelas mesmas contas do 3D, com saia, rodobanca, lateral, cuba e textura real; também nas Vistas. Teste `testPedraEmLApareceNaParedeDoLado2DIgualAo3D`.
- **ID-PAREDE (intermitente `testPaineisDiferentesEmCadaParede…`):** id novo de painel/eletro na vista de parede só conferido contra a lista daquela parede → podia repetir o de outra (peça na parede errada no 3D, projeto com id duplicado). Correção `278e643`: confere todas as paredes. Teste `testIdNovoNaVistaDaParedeNaoRepeteODeOutraParede` (relógio fixo: falha sempre antes).
- **GEL-LAT (23/11 09:31):** caixa da geladeira com a lateral do armário descendo até o chão junto com o tamponamento. Correção `b45a408`: com tamponamento, a lateral fica só no aéreo; caixa antiga com aviso + prévia + botão + desfazer. Teste `testCaixaDaGeladeiraLateralSoNoAereoTamponamentoAteOChao`.
- **MED-PAREDE (23/11 10:11):** trena do 2D na parede esquerda ia pro lado do espelho ao arrastar/soltar (redesenho fora do `#wvmir`) e a do fundo aparecia espelhada na esquerda. Correção `d8173fe`: entra no grupo espelhado; medidas por parede. Teste `testTrenaNaParedeEsquerdaEspelhadaECadaParedeComAsMedidasDela`.
- **ÁREA MOLHADA (AM-1..4) e PIA-1 (pedido 16/11 14:41, especificação de 16/11):** placa lisa mais escura por cima da pedra ("mancha"), sem degrau, cilindros/frisos fictícios, rebaixo padrão 8; cantos do furo da cuba sem textura. Correção `775fcf0`: mesma pedra rebaixada o dp guardado (novo 20; antigo fica), cantos de pedra, cuba no nível de baixo, aviso se o rebaixo não cabe; canto do furo no grupo `stc`. Teste `testAreaMolhadaMesmaPedraRebaixadaComDegrauECantoDoFuroComTextura`. Pendente com o Adauto: rebaixo maior que a pedra e faixa do campo.
- **VAO-LIVRE (D27):** editor normal não mostrava a medida livre do vão. `59129eb`; teste `testVaoEscolhidoMostraAMedidaLivreReal`.
- **Conferidos sem defeito (com teste):** textura da folha do canto e das portas na parede lateral (`f32837f`, `testPortaDoCantoEDaParedeLateralComATexturaRealDasRetas`: a auditoria suspeitava do `matTx`, mas o `pfFill` usa `woodT`); rodapé fora do corte em L (`testPlanoDeCorteRodapeForaDoCorteNaCozinhaEmL`); projetos montados sem sobreposição (`FASE2_LEVANTAMENTO_MONTADOS_2026-11-23.md`).
- **Ferramenta:** bateria do Chromium confere asserts com expressão Swift e os testes com JS em `static let` (`8f21fa0`: 3728 → 4166 asserts conferidos).
- **PAREDES A–F (23/11, "Faça todos"):** abertura com peitoril (antes: vão com "do chão" > 0 deixava buraco embaixo no 3D), meia parede com altura editável (antes fixa 1100), remover/restaurar fundo e laterais (antes o 🗑 da lateral apagava as portas dela; o fundo não saía), menu EDITAR PAREDE, Soltar sem mexer. Detalhes, commits e testes em `PAREDES_ETAPAS_A_F_2026-11-23.md`; compatibilidade com o app publicado medida (nada se perde ao salvar no app antigo).
- **JUNÇÃO 5 · TRAVESSÃO (23/11):** `a849a43`, `testJuncao5TravessaoDuasReguasDe80PorCimaDasLaterais`. Regra do a862927 (Code 1, 17/11) refeita sem depender da LAT-MEIO; padrão 80 mm.

## Pendências da candidata 5bd11f5 (23/11/2026, branch `claude/abertos-1`)
- **testFASE3_PlantaAngulo (298 × 274 arestas):** a contagem depende de quantas caixas o 3D gera, e subiu com a auditoria do 3D do Code 2. O teste passa a conferir "desenhadas · alinhadas 0" e reabrir com as mesmas arestas. Continua falhando antes da PL-ANG-GIRADO. Commit 9d0c48a.
- **iOS CI 674, testFASE3_MovelLivreCameraNaoMexe… — "embaixo do dedo false": comportamento correto, não é defeito.**
  - Reproduzido em 390×844 (tela do iPhone): 80 px de dedo dão 1620 mm. O móvel bate na parede direita e para ("ele entraria na parede direita").
  - Medido: dedo 80,40 px; móvel 50,25 px.
  - O teste passa a arrastar 40% da largura do móvel na tela.
  - O arrasto 3D confere andou/b/rot/m.x, sem o ponto exato.
  - Conferido em 390×844, 375×667, 820×1180, 1024×1366 e 1366×768. Commit 31e55b7.
- **Revisão dos testes do Code 1 nas telas do iPhone e do iPad** (verificador que extrai o JS e as asserções do Swift e roda com Playwright): FASE3_* e FASE4_* passam. O testToqueNoTamponamento (claude/digitacao-toques) dependia da tela e foi corrigido no 6d6ab18.
- **CANTO-ESPELHO (erro comprovado, achado pelo Code 2):**
  - Efeito: na parede esquerda, o `cantoEncosta` redesenhava pelo `d0` guardado antes do envoltório PAREDE-ESPELHADA. O 2D ficava sem espelho e o `WVMIRX` velho, e o toque convertia errado.
  - Repro: balcão no canto, `wvGo('e')`, módulo novo em x=606 → encosta em 630 → `#wvmir` some.
  - Correção: redesenhar por `window.draw`, com `busy`.
  - Teste `testCantoEncostaNaParedeEsquerdaMantemOEspelhoDo2D` (7670248, falha antes) · correção 9fd337d.
- **testFornoDaTorrePorVaosAbreNoToqueEmQualquerPonto (intermitente): era do teste, não do app.**
  - Medido: com 60 ms entre fechar e tocar, o toque caía no meio da animação de fechar (ângulo ~0,85). Com a máquina carregada, fechar + toque se anulavam (ângulo ficava 1).
  - Em todas as rodadas o toque mudou o forno.
  - O teste agora espera fechar (até 3 s), toca e espera abrir (até 3 s). Continua falhando se o toque não abrir.
  - 6/6 rodadas (antes 1/6). Commit 2f52a83.
- **GEL-TAMP (23/11, "Só o tamponamento"):** caixa nova da geladeira já nasce com tamponamento dos dois lados terminando 100 mm acima do piso. `5a48d40`; `testCaixaDaGeladeiraNovaComTamponamentoCemMilimetrosAcimaDoPiso`. Caixa antiga não muda sozinha.
- **CSV (23/11):** não existia exportação CSV. `988986e`: botão no plano de corte, mesmas linhas do PDF (lê o `partsOf`, não o cru), UTF-8 com BOM, ";" e compartilhar nativo. `testPlanoDeCorteListaEmCSVMesmasLinhasDoPDF`.
- **CHURRASQUEIRA QUADRADA (pedido 16/11, padrões aprovados 23/11):** não existia o modelo. `2cc652d`: 900 × pé-direito × 600, boca 680 × 520, moldura 45°, 2D/3D/quadro pela mesma geometria. Defeito achado no caminho: `apSvg` chama `churSvg` com `f=null` e desenhava a forma padrão → procura pelo nome. `testChurrasqueiraQuadradaDeEmbutirComMolduraA45`.
- **MOLDURA/FRONTAL (23/11):** painel na ordem Moldura → Travessão → Frontal e 3D = corte. `0714b18`; `testMolduraTravessaoFrontalTresDIgualCorteEOrdemNoPainel`.
- **PINTAR COMPACTO (D44, decisão 17/11):** cabeçalho alto, sem cor, opções sem rolagem própria, "#1" sempre visível. `e314a8b`: cabeçalho fixo em 2 linhas com a cor, rolagem interna, 2 colunas a partir de 700 px, "#1" só some da tela quando a peça é única; ordem dinâmica e todas as opções iguais. `testPintarCompactoCabecalhoDuasLinhasRolagemEDuasColunasSemPerderOpcao` (falha antes). Ajustado `testAcabamentoNaoMudaAoAbrirPortaEFitaPeloToque` (título sem o "#1").
- **FITA 1 mm · CORTE × ACABADA (decisão 17/11):** o quadro da peça só mostrava uma medida. `a283ce6`: corte do MDF (igual ao plano, sem desconto) e acabada com a fita de 1 mm por borda (MDF 560 + 1 = 561). `testQuadroDaPecaMostraCorteEAcabadaComFitaDe1mmSemMudarOCorte` (falha antes).
- **AQRENDER (23/11, "Acabamento realista", opção desligada):** `4445cf2`. Defeitos achados ao trazer o protótipo de 16/11: o motor passou a usar buffers tipados (`F.concat is not a function` → convertido), a luz de lado fazia a parede lateral sombrear o móvel em diagonal (luz quase de frente) e a parede de raspão ficava listrada (sombra some em `ndl` baixo). Desligado o 3D é idêntico (imagem igual byte a byte no teste). `testAcabamentoRealistaOpcaoDesligadaPorPadraoSoMudaAAparencia`.

## ESP-FORMAS · ESP-VAO · LED-LIVRE (23/11/2026, branch `claude/espelhos-d33`, base `d33886f`)
- **Pedido:** Adauto, 23/11: "LED completo e o resto dos espelhos (formatos, espelho no vão, girar, acabamentos, orçamento de vidro)", confirmado direto com ele: fazer agora.
- **Respostas dele (23/11):**
  - LED: os modelos de LED que já existem, barra de 2 m; o LED de hoje fica igual (o novo é a mais); fonte por botão, rasgo deixa no mínimo 3 mm, usinagem por metro (R$ 0).
  - Espelhos: preços em branco; ornamental quando ele mandar o desenho.
- **ESP-FORMAS** (94095e3 teste · 7555e0f código):
  - espelho de parede (`S.fr` t:'espelho') com formato retangular/quadrado, redondo/oval ou arco (contorno de verdade, 72 pontos no oval);
  - girar 0/90/180/270 ou ângulo digitado;
  - prata, bronze ou fumê; borda lapidada ou bisotê; moldura 3 ou 5 cm atrás do vidro (sem faces no mesmo plano);
  - duplicar;
  - 2D desenha o contorno;
  - orçamento de vidraçaria separado do MDF: m² pela área real por acabamento; lapidação, bisotê e moldura por metro; 6 preços novos no Ajustes (R$ 0). Não entra no plano de corte.
  - Espelho sem as opções novas desenha igual.
- **ESP-VAO** (2fd941a teste · 60e5dc8 código):
  - "Espelho no vão escolhido" no ＋ Criar;
  - medida e lugar vêm do vão: `vaoRanges`, base de baixo/de cima e frente do fundo pelas caixas do 3D, menos o recuo 0/10/20/50;
  - preso ao módulo pelo `uid` (outro módulo entrando ou saindo não troca o dono);
  - anda e acompanha a medida; não muda peça; "Soltar do vão" deixa ele solto na parede;
  - por enquanto só módulos da parede do fundo (avisa nos outros).
- **LED-LIVRE** (e4202d3 teste · ddfb3b7 código):
  - "Adicionar LED numa peça" no ＋ Criar · LED: toque na peça → o LED vai na face tocada, preso pelo `pk` (anda com o módulo);
  - quadro com lado, comprimento, posições, girar 90°, sobreposto/embutido, cor, perfil, acender, duplicar e tirar;
  - embutido: rasgo de 12 mm anotado na peça (deixa ≥ 3 mm); a medida da peça não muda;
  - orçamento: perfil em barras de 2 m, fita, fonte (1 por botão / 1 por módulo), usinagem (m);
  - o LED de sempre não muda (os 4 testes antigos de LED passam).
- **Testes:** os 3 falham antes. A expectativa do ＋ Criar passou de 35 para 37 chaves (`data-cespv`, `data-cledl`), com comentário; nenhuma antiga saiu.
- **Não feito (fica registrado):**
  - espelho ornamental (aguarda desenho);
  - espelho em painel/ripado e espelho com LED;
  - espelho no vão de módulo de parede lateral;
  - LED magnético (não há perfil magnético entre os modelos de hoje);
  - zonas proibidas de ferragem (dobradiça, corrediça, sistema 32) na colisão do LED;
  - LED livre em peça girada (gp) do móvel livre.
- **Compatibilidade:** app antigo ignora `m.leds` (abre o projeto sem o LED livre; salvar de novo naquela cópia perde ele). Os campos novos do espelho vão dentro do item, já salvo em `frx`.
- **POLÍTICA B · LED livre e espelho (bloqueador pedido pelo Adauto, 23/11):**
  - O link do cortador e o do cliente de projeto com LED livre ou espelho saem como `arque-corte-v2`/`arque-cliente-v2`. A versão publicada recusa ("Não consegui abrir"), em vez de abrir sem o LED, sem o rasgo do embutido ou sem o espelho.
  - Antes de mandar aparece a mesma janela de confirmação das peças livres. Este app abre normal. Sem LED livre nem espelho, nada muda.
  - **Limite que não tem como corrigir:** projeto copiado à mão (backup/arquivo) pra um aparelho com app antigo ainda abre sem o LED. App antigo não pode ser mudado; a saída é atualizar.
  - Teste `testPoliticaBLedLivreEEspelhoNaoAbremEmVersaoAntigaSemAviso` (4ee3da8, falha antes) · correção 316d3c8.
- **JUNÇÃO 4 · LAT-MEIO (Adauto 23/11):** `21daeffd` (sobre a LAT-MEIO do Code 1, `3991175`). Travessa em uma peça por vão (7,5 mm de cada lado do rebaixo, mm inteiro com a folga no encontro); montante junto das gavetas vira lateral inteira; recuo traseiro mantido. Achado: a peça com décimo quebrava a regra do corte em mm inteiro (testes do catálogo) → corrigido antes do commit. `testJuncao4TravessaEmPecasRebaixoMeioAMeioRecuoMontanteSemSobreposicao`.
- **BATENTE CAVA (23/11):** `9dde42f5`. Régua por régua, batente superior, conferência pela geometria (5 mm mínimo, sem colisão nova), restaurar a automática do modelo, editor por vãos (não tinha campo). `testBatenteCavaReguaPorReguaComLimitesRestaurarEEditorPorVaos`.
- **BASE INTEIRA/DIVIDIDA/PERSONALIZADA (23/11):** `a9049cd3`. `testBaseInteiraDivididaOuPersonalizadaPorModuloComDivisoriaDescendo`.
- **GAVETAS QUE NÃO CABEM (23/11):** colisão que já existia (cava com muitas gavetas num vão baixo: caixa/régua na travessa ou na outra caixa). `b07085a4`: o + não aceita, módulo antigo avisa com botão. `testGavetasQueNaoCabemNaoEntramEModuloAntigoAvisaComBotao`.
- **Ferramenta:** rodar sonda ou teste no mesmo Chromium em que a bateria completa está rodando derruba testes aleatórios (a bateria pega a 1ª aba do editor). Sempre um navegador só pra bateria.

## AUDITORIA GERAL · espelhos e LED (23/11/2026, branch `claude/auditoria-1`, base `bfae688`)
Pedido: "ESPELHOS ULTRARREALISTAS E AUDITORIA GERAL" (Claude 1 audita). Testes `e341bef` (falham antes) · código `d9fc207`.
- **AUD-ESP-SOLIDO — espelho atravessando móvel (ponto 1, erro comprovado).**
  - Reproduzir: espelho de parede com altura/posição que cai sobre um módulo → antes ficava dentro do módulo.
  - Causa: `itSet`/troca de parede/formato/giro/moldura e `espWallAdd` não conferiam colisão com as caixas dos módulos.
  - Correção: `espBate(f)` (caixas do espelho × caixas do 3D; espelho no vão fica fora de propósito). Edição que levaria pra dentro volta e avisa ("Nada mudou"); espelho que já estava dentro pode ser editado. Criação nasce no lugar de sempre e, se cair num módulo, só avisa qual (CLAUDE.md §4 — a 1ª versão subia/removia sozinha e quebrava 3 testes antigos; trocada no mesmo dia).
- **AUD-LED-GIRO — LED livre no móvel livre girado (ponto 8, erro comprovado).**
  - Causa: `lvlHost` pulava peças `gp` (prisma girado) → LED sumia/não achava face.
  - Correção: `lvlRot`/`lvlDesgira` desfazem o giro, `lvlDraw1` desenha reto e gira junto; `lvlPickFace` aceita peça girada.
- **AUD-LED-FERRAGEM — LED atravessando dobradiça/corrediça (ponto 7, erro comprovado).**
  - Correção: `lvlFerragem` na face de dentro da lateral: faixa das corrediças (altura das laterais de gaveta) e faixa da dobradiça (porta do lado, 95 mm da frente). Recusa com aviso ao criar e ao mudar campo.
- **AUD-ANGULO-ENTER — ângulo digitado só valia no botão (ponto 6, erro comprovado).** Espelho, móvel livre na Planta e no 3D aplicam no Enter/ao sair.
- **Comportamento correto:** reflexo não invertido (2); toque/seleção do espelho (5); digitação nos quadros novos (6).
- **Defeitos repassados ao Code 2:** espelho em parede lateral sem reflexo e com linha escura (9); espelho redondo jateado com emenda vertical (3).
- **Compatibilidade (10):** Política B cobre LED livre e espelho nos links; backup copiado à mão pra app antigo perde o LED (não corrigível, aviso registrado).
- **Não verificado:** FPS/memória em aparelho real, iPhone/iPad/Android/Windows reais (só Chromium e viewports).

## PROJ-SEM-MODULO — abrir projeto sem módulo apagava obra e esquadro ao salvar (23/11/2026, branch `claude/loadstate-sem-modulo`)
- **Achado na auditoria final da candidata 20c11b0**; já existia na versão publicada `c561120`. Classificação: erro comprovado (perda de dado do projeto, CLAUDE.md §3).
- **Reproduzir:** projeto sem módulo (só espelho, pedra…) com trava de obra (`S.obra`) e esquadro do ambiente (`S.amb`) → abrir pela lista de projetos → salvar → `obra` some e `amb` vira `{}`.
- **Causa:** `loadState` fazia `defs(S.m)` e `S.m.sup` sem módulo → TypeError no meio; as camadas seguintes do `loadState` (obra, amb, pxm, Hm/Wm, pxk/pxo, tz, pw/RDw/deco…) e o `showBox/draw/panel` não rodavam; o salvamento seguinte gravava sem eles.
- **Correção:** guarda mínima (`if(S.m)defs(S.m)`, `S.m&&S.m.sup`). Projeto com módulo não muda. Efeito: `newProjFor`/`arqueNewProject` agora chegam ao `ATGO=2` (com 0 módulo o autoTamp não faz nada).
- **Teste:** `testAbrirProjetoSemModuloNaoPerdeObraNemAmbiente` (d80c925, falha antes) · correção a4148a2.
- **Autorização:** Adauto 23/11 ("Sim, colocar agora") para entrar nesta candidata.


## PROVENÇAL e CONCHA (23/11/2026, branch `claude/portas-provencal-concha`, base `28e24535`)
- **Pedido:** Adauto, 23/11 14:40, com 6 fotos (ver `REFERENCIAS.md`): portas provençais e puxador concha.
- **Entrega inicial:** `057f8722`.
  - Estilos de porta na aba Portas. Régua ou moldura aplicadas viram peças reais de MDF 6 mm; CNC vira frisos no DXF.
  - Concha com 7 modelos e furação pelo modelo.
  - Testes: `testPortaProvencalReguasAplicadasPecasReaisCorteEDxf`, `testPortaProvencalUsinadaCncFrisosNoDxfEConflitoComDobradica`, `testEstilosDePortaPreviaAplicarEmMassaUmDesfazerESalvar`, `testConchaSeteModelosFuracaoPorModeloECorPorEscopo`.
- **PROV-BORDA (print das 15h21):** "réguas na borda direta, sem essa interferência".
  - **Causa:** padrão de 50/40 mm de distância da borda. Era escolha minha, não do pedido.
  - **Correção:** `09f18b40`. Distância padrão 0; veio deitado nas réguas horizontais (`pfFill`, `vr`); portas de canto em L pela medida real da folha (`estCanto`).
  - **Teste:** `testProvencalNaBordaConchaDesviradaEPortasDeCantoAlinhadas`.
- **PROV-TOPO (print das 15h37):** "até o topo em cima também".
  - **Causa:** do lado da cava usinada a régua começava a 21 mm, para não cobrir a cava.
  - **Correção:** `a34e2d9e`. Vai até a borda; a nota avisa que cobre a cava. Teste do CNC atualizado.
- **CONCHA-DESVIRADA (print das 15h21):** "puxadores estão invertido, é contrário".
  - **Antes:** borda reta em cima e arco embaixo, que é o que as fotos 1, 2 e 4 mostram.
  - **Correção:** `09f18b40` passou para arco em cima e borda reta embaixo. Parafusos na altura dos furos do DXF; antes ficavam 0,16 × altura acima do centro, um desvio entre 3D e fabricação achado nessa mesma correção.
  - **⚠ Pendente:** confirmar com o Adauto. O pedido dele sobre o print contraria as fotos de referência (ver `REFERENCIAS.md`).
- **CONCHA-ESCOPO:** a cor "só este puxador" ficava presa quando o vão trocava para outro puxador. Achado no meu código, antes de entregar.
  - **Correção:** `09f18b40`. O escopo vale só na concha.
  - **Teste:** `testEscopoDaCorSoNaConchaEPortaEscolhidaDentroDoVao`.
- **Arquivos:** `app/src/main/assets/editor.html`. Módulo PORTAS PROVENÇAIS no fim, mais ganchos em `px3` (5 chamadas), `cornerBoxes`, `pfFill`, linha do 2D e `pxSvg`.
- **Status:** resolvido na bateria (485/485 em `8eab70a3`). Orientação da concha pendente de confirmação. **Não testado em aparelho real.**

## PASSANTE (23/11/2026)
- **Pedido:** Adauto, 23/11: "puxador passante… em configurações… o quanto a pessoa coloca passando do módulo".
- **Implementado:** `b1a167ba`.
  - Novo tipo "Passante", sem ferragem.
  - `pasAplica` no `partsOf`: a porta passa da borda do módulo o tanto de `pasMm` (Configurações › Puxadores). No balcão e na torre passa em cima; no aéreo, embaixo. No gaveteiro só a frente da ponta passa.
  - Desenho vetorial do botão em `PXF.passante`.
- **Defeito achado no caminho:** a primeira conta media o excesso a partir da borda normal da porta (que já fica uns mm dentro), e não da borda do módulo. Corrigido antes do commit.
- **Padrão `pasMm = 20`:** foi escolha minha e o **Adauto confirmou em 23/11** (via Code 1). Cada marceneiro ainda pode mudar em Configurações › Puxadores.
- **Testes:**
  - `testPuxadorPassantePortaPassaDoModuloPeloAjuste` (novo);
  - `testGolaVerticalEHorizontalEDesenhoDeCadaPuxador`: lista de puxadores +1, com comentário.
- **Status:** resolvido na bateria; padrão confirmado.

## PEÇA LIVRE: 2 toques, Duplicar, ímã e puxador no 3D (23/11/2026)
- **Pedidos do Adauto, 23/11:**
  - "ao clicar duas vezes na peça… duplicar… arrastar… imã alinhado as faces";
  - "Duplicar no 3D… barra minimizar";
  - "dois cliques sobre o puxador, reposicionar… reposicionando um reposiciona todos";
  - "ao selecionar qualquer peça… duplicar".
- **Implementado:**
  - `8a678565`: 2D com menu Duplicar / Medidas / Apagar e ímã de 15 mm. Porta e frente só servem de ímã se a peça estiver na frente delas.
  - `c15faffc`: 3D com ⧉ Duplicar na barra e 2 toques no puxador de barra, bola ou concha (`S.pxa`, todas seguem).
  - `e4f0528c`: Duplicar em qualquer peça; a cópia vira peça livre de MDF 15 com a medida de corte.
- **Defeito IMÃ-ENCOSTO, achado pela bateria completa:**
  - `testEstruturaPeca15SegurarCriaArrastaEncostaEMedidaExata` deu "encostou 5, esperado 0": a peça parava encostada na parede e o ímã puxava 5 mm para a borda do módulo.
  - **Correção:** `8eab70a3`. O ímã só age no eixo em que a peça chegou onde foi solta.
  - No mesmo teste, "arrasta 100" passou a dar 99: a borda da peça encaixou na borda da porta, a 1 mm. Expectativa mudada, com comentário (aceita pelo Code 1).
- **Defeito do teste:** o 2 toques numa peça livre caía no puxador de cava atrás dela (`pickFace` com filtro). Corrigido para usar a face da frente e só puxadores que mudam de lugar.
- **Setas de mover no 3D:** feitas em `cf4c9aae` e **tiradas a pedido do Adauto** (revert `0cf24e8f`). Retirada confirmada por ele em 23/11 (via Code 1).
- **Testes:** `testPecaLivreDoisToquesDuplicarEImaAlinhaAsFaces`, `testNo3DDuplicarPecaEDoisToquesNoPuxadorReposicionaTodos`, `testNo3DDuplicarQualquerPecaViraPecaLivre`.
- **Arquivos:** `editor.html`, no bloco PEÇA LIVRE (fim), em `e3Render` (barra do 3D) e no despacho de toques do 3D (`lastTap.pxm`).
- **Status:** resolvido na bateria.

## ESP-FAIXA: faixa jateada do espelho LED sumia de longe e em ângulo (auditoria do Code 1, 23/11)
- **Relatado:** Code 1, na candidata 20c11b0. Com zoom 1,05 e yaw −0,5 a faixa ficava cinza. Valia de dia e à noite, nas 3 qualidades.
- **Reproduzir:** S.W 4600, `espWallAdd(4)`, `a.x = 150`, `__cam(-.5,.12,1.05)`. Dá 0 de 24 pontos da faixa acesos.
- **Causa raiz:** o passe normal desenha com `polygonOffset(+1,+1)`, que empurra a faixa para trás conforme a inclinação. O vidro do espelho vai no passe do espelho, depois e sem empurrão, e ganhava a profundidade.
  - Não era a espessura de 0,3 mm: subir a resolução de profundidade não resolveu.
  - Tirar o corpo do vidro resolvia, o que confirma a causa.
- **Correção:** `13419b70`. A faixa (`espLed`='fr'/'frs') vai no passe puxado para a câmera (o do gola, −1,−2). O espelho não sai do lugar e nenhuma medida muda.
- **Teste:** `testFaixaDoEspelhoLedApareceDeLongeEEmAngulo`. Pior caso 0/24 antes e 24/24 depois, em dia/noite × auto/equil/alta × 4 vistas.
- **Status:** resolvido na bateria. Falta o Code 1 reauditar a cena com balcão e 2 espelhos à noite.

## ESP-LEVE e RECUO SWIFT (23/11)
- **ESP-LEVE:** `85411be3`.
  - **Relatado:** achados do Chefe no CI. O iOS foi barrado no `appstore_check` pela palavra "Android" na regex de celular. O WebView2 sem GPU caiu na bateria do Windows.
  - **Correção:** regex `/Andr[o]id|…/`; no automático, sem reflexo planar com renderizador por software ou depois de perder o contexto WebGL.
  - A causa da queda do WebView2 **não foi comprovada**: a mudança é uma proteção.
  - **Teste:** `testEspelhoLeveNoAutomaticoSemGpuEContextoPerdido`. Os 3 testes de reflexo pedem 'equil', com comentário.
- **RECUO SWIFT:**
  - **Relatado:** achado do Chefe. Em `testBatenteCavaReguaPorRegua…`, uma linha começava na coluna 0 dentro de `#"""…"""#`. O iOS não compila; o Chromium não pega.
  - **Correção:** `2ec82605` em `claude/juncao4-batente`.
  - **Prevenção:** daqui pra frente, verificador de recuo antes de cada entrega.

## CONCHA-PRUMO e ESCOLHA POR PUXADOR (Adauto, prompt oficial de 23/11, via Code 1)
- **Pedido:**
  - concha com a parte reta EM CIMA, curva embaixo, abertura por baixo, como nas fotos;
  - porta EM PÉ perto da lateral que abre; gaveta deitada e no meio;
  - "respeitar a orientação física correta de cada modelo";
  - escolha individual de modelo, cor, posição, orientação e medidas, aplicando só na peça ou em todas as compatíveis com confirmação;
  - mudar a cor de um puxador não muda os outros;
  - DXF sem furação inventada.
- **Erro corrigido:** a 09f18b40 tinha virado a concha (arco em cima) por causa do print das 15h21. Estava de cabeça para baixo em relação às fotos.
- **Decisão sem resposta do Adauto: para que lado vai a parte reta na porta em pé.**
  - Decidi pela construção física.
  - A parte reta é o lado fechado da concha (onde a chapa encosta e os dedos fazem força). A curva é a boca, por onde os dedos entram.
  - Abrindo a porta, o puxador anda num arco em volta da dobradiça: primeiro para fora, depois para o lado da dobradiça. A mão puxa a parede fechada para esse lado.
  - Então **a parte reta fica do lado da dobradiça e a boca do lado que abre**. A mão chega pelo lado que abre, que é o natural.
  - **Fontes consultadas** (guias de instalação; nenhuma norma diz o lado da boca na vertical):
    - os puxadores vão no lado oposto à dobradiça;
    - na vertical, a concha fica no meio do montante;
    - na horizontal, a boca fica para baixo para os dedos engancharem.
  - Links: housedigest.com "The Right Way To Mount Cup Pulls…", vandykes.com "How to Execute Cabinet Hardware Placement", onton.com "Cabinet knob and pull placement", kitchencabinetkings.com/guides/cabinet-pull-placement.
  - **A confirmar com o Adauto quando ele puder.** Se for o contrário, é inverter o sinal `O.sg` em `chmOri`.
- **Correções:**
  - `7fe0047a`:
    - geometria num sistema próprio (`conchaPartes3` + `chmOri`), posta em pé ou deitada;
    - parafusos na linha dos furos do DXF;
    - porta com régua aplicada: concha no meio do montante quando cabe;
    - por puxador: automática / deitada / em pé, modelo, cor e medidas;
    - padrão "Apenas este puxador"; os outros escopos pedem confirmação com a contagem (só concha);
    - 3D: "Só este puxador" (`v.chuQ`) ou "Todas as portas" (com confirmação).
  - `f9507178`: o DXF só fura a concha com a furação confirmada. Os entre-furos 64/96/76 dos modelos eram escolha minha (medidas comerciais comuns), o que é furação sem especificação. Até confirmar: sem furo e FALTA no aviso.
- **Testes:**
  - `testConchaRetaEmCimaEmPeNaPortaDeitadaNaGavetaEEscolhaIndividual` (novo, falha na 3933f94f).
  - Atualizados com comentário, todos desta mesma entrega e ainda não homologados: ConchaSete (modelos conferidos deitados e com furação confirmada; escopos com confirmação), ProvencalNaBorda (reta em cima), No3DDuplicar… ("Todas as portas" + confirmação).
- **Arquivos:** `editor.html`, nos blocos CONCHA e escolha por puxador (módulo das provençais), `px3Panel` (lugar de um puxador) e o despacho dos 2 toques (`PXSEL`).
- **Status:** resolvido na bateria. Falta o Adauto confirmar o lado da parte reta na porta em pé.

## PB-PORTAS — link de projeto com portas provençais/puxadores novos abria na versão antiga sem eles (23/11/2026, branch `claude/politica-b-portas`)
- **Achado na auditoria do Code 1** da integração 259fef0 + `claude/portas-provencal-concha` b3cf2f3 (erro comprovado, mesma família do bloqueador do LED livre).
- **Reproduzir:** projeto com régua/moldura provençal (`v.est`/`v.estQ`), concha com modelo (`v.chm`/`v.chmQ`), porta passante (`px:'passante'`) ou cor de um puxador só (`v.pxcQ`, `v.chuQ`) → `cutEncode(cutPayload())` saía `arque-corte`. A versão publicada abriria e recalcularia as peças sem as réguas (8 peças de MDF 6 mm num balcão 2 portas) e com a porta passante na medida antiga (705 em vez de 735).
- **Causa:** a Política B do LED/espelho só contava `m.leds` e espelhos.
- **Correção:** `conta` da Política B também conta vãos com porta/puxador novo (`portaNova`); link sai `arque-corte-v2`/`arque-cliente-v2` e a mesma janela avisa antes ("Projeto com portas e puxadores novos"). Concha sem modelo, porta lisa e puxadores de sempre: tipo de sempre, sem janela. Este app abre o link novo com tudo.
- **Teste:** `testPoliticaBPortasProvencaisEPuxadoresNovosNaoAbremEmVersaoAntiga` (falha antes).
- **Limite (igual ao LED):** backup copiado à mão pra app antigo abre sem esses campos; app antigo não tem como ser corrigido.

## CONCHA-GAVETA (Adauto, print das 19:56 de 23/11)
- **Relatado:** "Puxador concha as gavetas estão de cabeça pra baixo, rês usar isso, opção de mexer somente neles, colocar inverter e movimentar". Os prints mostram as gavetas com a parte reta em cima e a curva embaixo (versão 7fe0047a).
- **Conflito registrado:** o prompt oficial (via Code 1) pedia "reta em cima" para a concha. Olhando o app, o Adauto disse que **nas gavetas** isso está de cabeça para baixo. Vale a instrução mais nova, só para as gavetas. As portas em pé não mudam (ele não reclamou delas).
- **Correção:** `2885dcc8`.
  - Frente de gaveta deitada vem invertida: curva em cima, reta embaixo.
  - ⇅ Inverter por puxador (`md.inv`), na aba (escopos de sempre + "Todas as gavetas", com confirmação) e no 3D (só ele).
  - Os 2 toques no puxador da gaveta abrem a bolinha para mover (antes só porta): só este, ou todas as gavetas com confirmação.
  - Os furos do DXF continuam no centro da concha.
- **Achado no caminho:** o puxador da frente de gaveta aparece na aba **Internos** (id 2), não em Portas. É comportamento de sempre do app, mantido.
- **Teste:** `testConchaDaGavetaInverterEMoverSoElas` (falha na b3cf2f3b). A expectativa da gaveta em `testConchaRetaEmCima…` foi atualizada, com comentário.
- **Status:** resolvido na bateria. Falta o Adauto conferir no aparelho.

## PEÇA-2TOQUES-ARRASTE (Code 3 no CI iOS da candidata 5c56454, via Code 1, 24/11)
- **Relatado:** `testEstruturaPeca15SegurarCriaArrastaEncostaEMedidaExata` falhou no iPhone e no iPad com "encostou 154, esperado 0". Android e Windows passaram. No Chromium reproduz com `--janela 430x900`.
- **Efeito real:** no celular, arrastar a peça livre, soltar e pegar de novo em menos de meio segundo abria o menu de 2 toques em vez de arrastar.
- **Causa raiz:** `8a678565`. O 1º toque (`TQ`) era gravado em todo pointerdown, mesmo quando aquele toque virava arraste. Na tela de 430 px os 99 mm andados viram ~7 px (< 14), então o 2º pointerdown contava como 2º toque, abria o menu (preventDefault) e a peça não andava.
- **Correção:** o toque fica armado no pointerdown, cai se o dedo andar mais de 4 px e só vale quando solta parado. O 2º toque tem que vir até 450 ms depois de soltar. As duas funções ficam (arrastar e 2 toques); o teste antigo não mudou.
- **Mesmo mecanismo conferido:**
  - os 2 toques do 3D (puxador de porta e gaveta, peça) contam no pointerup e só com menos de 10 px de movimento: arraste e giro de câmera não contam;
  - o ímã não usa toque.
- **Teste:** `testPecaLivreArrastarDeNovoLogoNaoAbreMenuEDoisToquesParadosAbrem`. Falha antes ("true false", menu aberto) e passa depois, em 1366 e em 430×900.
- **Nota de processo:** nas rodadas parciais no mesmo navegador, a página antiga pode ficar em cache. Desde agora uso a URL com `&v=<hora>`. As baterias completas sempre rodaram num perfil novo.

## FECHAMENTO CODE 1 (24/11/2026, ramo `claude/fechamento-code1`, base `ed041eb`) — ordem do Adauto via Chefe: fechar tudo, corrigir na hora (§0, §11)
- **B21 — 3D aberto atrasado** (erro comprovado, sonda s23: parede, vão em gavetas e apagar módulo).
  - Causa: o 3D só remontava nos comandos que chamavam `re3`; os que só redesenham (`draw`) deixavam o 3D velho.
  - Correção: com o 3D aberto, o `draw` agenda uma montagem (≤ 1 por quadro; pula se o comando já montou). 3D fechado: nada muda.
  - Teste `testB21Com3DAbertoParedeGavetasEApagarAtualizamNaHora` (29bc3ba/3f7e893, falha antes) · código f91429c · s23: 11/11 na hora.
- **B24 — digitar posição e voltar não devolvia igual** (erro comprovado, s27: 70 modelos).
  - Causa: o wrapper do B05 tirava o tamponamento automático dos dois lados antes de aplicar a posição e só devolvia quando um vizinho se afastava.
  - Correção: depois de aplicar, o automático que já existia volta no lado que continua exposto (regra da criação). Nada novo liga sozinho; manual e TAMP-JUNTA iguais. `tampExposed` exposto em `window`.
  - Teste `testB24DigitarPosicaoEVoltarDevolveOTamponamentoAutomaticoDoLadoExposto` (eddb30d, falha antes) · código 700a81c · s27: 0 diferenças de verdade (o texto difere só na ordem das chaves).
- **B23 — módulo novo entrando no vizinho** (erro comprovado, s20 I7: 12).
  - Causa: o `autoTamp` da criação chamava `rowJoin` na fileira inteira e fechava vãos ≤ 70 mm andando com móveis que ninguém tocou (a sapateira andou 100 mm e entrou embaixo do aéreo). Achado junto: com vão do tamanho do tamponamento, o `tampExposed` oscilava a cada desenho.
  - Correção: `rowJoin`/`wingJoin` com âncora opcional (`fixo`): no `autoTamp` só anda quem teve o tamponamento decidido e o recém-criado; `tampExposed` vê o vizinho como se o tamponamento daquele lado já estivesse (igual à parede).
  - Teste `testB23CriarModuloNovoNaoAndaComOsQueJaExistem` (44e5781 + a23584c, falha antes) · código 17df4a5 + 8a19010 · s20: I7 0, I2 0.
- **N14 — Android: cópia antes-de-usar só no onStop** (risco P0, achado 17/11).
  - Correção: `DataBackup.versionCopyIfNew` também no `onCreate` (thread; só acrescenta zip em Download). onStop igual.
  - Teste: `.github/scripts/teste_atualizacao_android.sh` confere a cópia ao abrir (0614832) · código 414b523 · roda no workflow `android-atualizacao.yml` (disparo manual).
- **B05** confirmado pelos caminhos da pessoa: digitar 25 → 25 (s13, s06 com setv); arrastar até a parede → 35 com tamponamento preenchendo. O "5→35 sem tamponamento" do s06 vem de `a.x=` direto (não é caminho do app).
- **B22** confirmado: o novo nasce com a medida do catálogo; em parede cheia não cria e avisa (s29). Achados: aviso duplicado "não tem espaço" + "foi ajustado pra caber (170 mm)" quando não cria (texto, risco); "Balcão com laterais até o piso" 870 no catálogo nasce 820 (pergunta ao Adauto).

## AUDITORIA TÉCNICA COMPLETA — Code 1 (24/11/2026, ramo `claude/fechamento-code1`)
- **PRECOS-RESTAURO (P0, perda de dados do cliente; já existia na publicada 3f1c3a58/c561120).**
  - Reproduzir: aparelho novo com o backup restaurado (arquivos lá, banco do navegador vazio) → abrir o editor → o `prices.json` do backup é sobrescrito com os padrões (4192 → 2600 bytes): preços e "Meus modelos" somem.
  - Causa: a inicialização (`STD0_`) chama `prSave()` antes da leitura do `prices.json`; o `prSave` grava no banco e no arquivo.
  - Correção: o 1º `prSave` da sessão, com o banco vazio, lê o arquivo antes de gravar (arquivo por cima dos padrões — a regra da leitura de sempre). Uso normal (banco cheio) igual.
  - Teste `testBackupRestauradoNaoPerdePrecosNemMeusModelosNaAbertura` (falha antes) · código 70f5130. Prova: com os arquivos do backup rico, publicada e ed041eb mudam o prices.json ao abrir; a candidata deixa os 4 arquivos iguais.
- **AUD-INT-GAVETA (erro nº 10 do protocolo).** Vão de portas com internos (caixote, maleiro, cabideiro) trocado pra gavetas continuava gerando os internos (4 frentes de caixote + 8 corrediças no corte, dentro das gavetas). Correção no `partsOf`: com o vão em gavetas os internos não entram; os dados ficam e voltam com as portas. Teste `testVaoDePortasComCaixoteViraGavetasSemCaixoteFantasmaEVoltaAoTrocar` · 8e8522a.
- **AUD-RODAPE-TRASEIRO (toque).** No 2D de frente o rodapé traseiro era desenhado por cima do da frente (mesma camada) e o toque no rodapé que se vê escolhia o de trás (51 modelos, 1366 e 430). Peça traseira vai pra camada do fundo. Teste `testToqueNoRodapeDaFrenteEscolheEleEnaoOTraseiroEmTodoOCatalogo` · 514fa78.
- **2 toques no 3D nos testes (instabilidade investigada).** `testNo3DDuplicarPecaEDoisToques…` falhou 1× na bateria. Com a CPU 4× mais lenta: o ajudante do teste esperava 80 ms DEPOIS do 1º toque terminar (145–183 ms) → 2º toque a 470–520 ms > janela de 420 ms; a base falha igual. O app usa `e.timeStamp` (não sofre isso no aparelho). Correção só nos 3 testes (intervalo contado do início do 1º toque), expectativas iguais · 9964d11, 596f7d6.
- **Passante (Code 2), crítico:** 2P+Gav Ext com passante: frente de gaveta virava 585×1944; dobradiça entrava na travessa. Enviado ao Code 2 com repro.
- **Preservação na atualização:** backup de referência rico gerado pelo editor publicado (tests/backup-referencia-rico); Android, iOS (iPhone e iPad) e Windows conferem os dois backups; `testProjetoGravadoPelaVersaoPublicadaAbreComOMesmoPlanoDeCorte` em toda CI; sonda s45 (139 projetos, corte igual contra as duas publicadas) · 843213f, d413b48.
- **Conferido sem defeito:** catálogo inteiro (142 modelos, 907 verificações) com portas/gavetas iguais por vão, sem sobreposição nem frente entrando na caixa, mm inteiro, DXF = lista; lado de abertura das portas; digitação (foco, décimo, vazio e texto inválido); abertura a frio 0,4 s (CPU 6×: 2,7 s); desempenho (draw 13 ms, 3D 23 ms, 2039 caixas) igual à base.

## PASSANTE-PONTA (auditoria técnica do Code 1 em ed041eb, 24/11)
- **Relatado:**
  1. Na torre "2P+Gav Ext 600mm" com passante, a frente de gaveta de baixo ia de 585 × 167 para 585 × 1944 e entrava nas portas no 3D.
  2. No "Balcão 2 portas", a dobradiça de cima subia com a porta e entrava na travessa frontal.
- **Causa raiz (`b1a167ba`):**
  - `pasAplica` esticava a 1ª frente de cada vão até a borda do módulo, mesmo com o vão longe da borda (gavetas embaixo das portas, nicho aberto acima, moldura do rack).
  - O furo da dobradiça (`p.fur.pos`) é medido da borda de cima da porta. A porta crescia em cima e o furo ia junto: 3D e DXF.
- **Correção:**
  - Só passa a frente da ponta: sem outra frente entre ela e a borda, e rente à borda. No catálogo as frentes das pontas ficam de −5 a 10 mm da borda; o rack com moldura fica a 32, o nicho aberto a 1053. O limite é 15.
  - A frente que não passa fica como estava e a nota diz por quê.
  - A porta que cresce em cima leva o furo junto (+d). Assim o copo fica no mesmo lugar da caixa, no 3D e no DXF.
  - No aéreo, que cresce embaixo, nada muda: o furo já ficava no lugar.
- **Não é defeito do passante:** as outras frentes de gaveta passarem de 167 para 181 (e a contra-frente de 66 para 99) é a regra de sempre de puxador sem cava. É igual com "toque" e "nenhum".
- **Teste:** `testPassanteCatalogoInteiroSoAFrenteDaBordaCresceDobradicaNoLugarE3DIgualCorte`. Percorre os 142 modelos e compara passante × toque nos 3 invariantes do Code 1, mais o caso da torre, a dobradiça × travessa e o DXF. Falha antes. Na mesma varredura achou também:
  - portas das torres de forno uma dentro da outra;
  - frentes das torres por vãos fora do corte.

  Passa depois: 168 frentes passam, 147 portas com furo no lugar, 0 em cada invariante.

## SANBASE (B25 / defeito 82, auditoria 24/11) e a regressão que a bateria pegou
- **Defeito:**
  - virar aéreo (sup) apagava a travessa;
  - voltar pra baixo não devolvia (sonda s05, "Módulo livre baixo · montar do zero").
- **Correção (`14ef6aac`):** o sanBase guarda `_travSB` quando apaga a travessa por ser aéreo e devolve ao voltar. Só pela troca de aéreo; módulo alto que fica baixo continua como antes.
- **Regressão no mesmo commit, achada na bateria completa do ramo de auditoria:**
  - o commit também "devolvia" travessa e moldura do rack suspenso sempre que as duas estavam desligadas;
  - isso religava a travessa de rack que não tem (Rack de TV erguido);
  - falharam `testBasculanteComCavaSemEngrossoFolga4NoTopo` (60 ≠ 4), `testMedidaDePecaSemDecimo…` (6315 ≠ 6308) e `testPlanoDeCorteTodaPeca…` (12844 ≠ 12836).
  - Bisseção pelos 5 commits: entrou em `14ef6aac`.
- **Correção da regressão:**
  - a parte do rack saiu;
  - o liga/desliga do "rack" da s05 não tem caminho pela tela (só o catálogo liga o rack), então ficou como era;
  - o teste passou a `testAereoIdaEVoltaDevolveATravessa`;
  - os 3 testes voltam a passar.
## VIS-MAT — acabamentos do 3D padrão (Adauto, revisão visual completa da biblioteca 3D, 24/11)
- **Pedido:** mais realismo nos acabamentos (metais, eletros, puxadores, pedras, madeira, estofados) sem pesar o app e sem mudar medida, geometria, posição, furação ou corte.
- **O que entrou:**
  - programa WebGL à parte (`__GPV`, e `__GPRV` no reflexo), com shader enxuto, só para as peças classificadas por `vizMat`;
  - **metal**: aspereza pelo acabamento do puxador (cromado 0, prata .12, dourado .2, inox .32, grafite .55, preto fosco .92…), reflexo do ambiente e dois brilhos;
  - **eletros** (geladeira, forno, micro-ondas, coifa, depurador, lava-louças, airfryer, churrasqueira, lixeira, TV): inox escovado; painel e vidro preto brilhante;
  - torneira cromada; perfil gola e alumínio anodizado;
  - **tecido** em sofá, poltrona e cama;
  - **veio** em mesa, cadeira e banco de madeira;
  - **pedra** da bancada com brilho de polida.
  - Sem textura nova: nenhuma imagem, nenhum arquivo, nenhum byte de download.
- **Fica igual:**
  - parede, piso, MDF dos módulos, foto do padrão, vidro e espelho;
  - o "Acabamento realista" (AQ), que tem caminho próprio.
  - O teste confere: pixel da parede igual, caixas do 3D com as mesmas coordenadas, peças e corte iguais.
- **Erros achados no caminho:**
  - 1ª versão com os ramos novos no shader comum: quadro de 113 → 176 ms (+55%) no renderizador por software (Windows sem GPU). Por isso o programa separado.
  - Coifa com pintinha de pedra: as faces laterais (`pfFill`) zeravam o tipo.
  - Cromado mais escuro que antes: ambiente baixo demais na metade de baixo da tela. Base recentrada em 1,0.
  - Tabela de aspereza vazia: `hex()` não é global e o `try` engolia o erro. Todo puxador caía no padrão .35. Agora com leitor de cor próprio.
- **Desempenho** (SwiftShader, pior caso, cozinha com 761 caixas, 10 rodadas alternadas):
  - quadro: base 130,7 ms → 135,6 ms (≈ +4%, dentro da variação de ±10 ms entre rodadas);
  - montagem: 5,7–9,3 ms nas duas;
  - heap JS: 15–18 MB nas duas.
- **Teste:** `testAcabamentoVisualMetalTecidoMadeiraPedraSemMudarGeometria`. Falha antes (`vizMat` não existe) e passa depois.
- **Capturas:** `diagnosticos/visual_materiais_3d_2026-11-24/` (antes em cima, depois embaixo).

## TESTE-2TOQUES-CARGA (pedido do Code 1, 24/11): `testPedraVistaDeCima…` e `testDoisToquesNaPontaDoTamponamento…` falharam na bateria de 430 do VIS-MAT e passavam sozinhos
- **Protocolo**, a 430, na base `ed041eb2` e no VIS-MAT `13bb4e47`, alternados:
  - 5× sozinhos;
  - 5× com os 30 testes anteriores da bateria;
  - CPU 4× (5×) e 10× (3×).
- **Resultado:**
  - CPU 4× e 10×: 0 falhas, nas duas versões.
  - Com vizinhos: a **base** falhou uma vez (`testDoisToquesNaPontaDoTamponamento…`, mesmo erro da bateria, `Cannot read properties of null (reading 'click')`: o menu de 2 toques não abriu).
  - A rodada 4 do VIS-MAT com vizinhos não vale: rodei uma sonda no mesmo navegador ao mesmo tempo ("socket is already closed").
  - **Não é o VIS-MAT.**
- **Causa (mesmo padrão que o Code 1 achou em 3 testes de 2 toques do 3D):**
  - o ajudante dos 2 toques esperava 120 ms **depois** de o 1º toque terminar;
  - com a máquina carregada, o tempo do 1º toque soma no intervalo e o 2º pode sair da janela de 450 ms do app;
  - no aparelho o intervalo vem do `e.timeStamp` do toque.
- **Correção, só no teste:**
  - o intervalo conta do início do 1º toque: `W(max(0, 120 − tempo do 1º toque))`;
  - as expectativas são as mesmas e nenhum limite aumentou;
  - os dois passam em 1366 e 430.

## DECISÕES DO ADAUTO 24/11 (itens 1, 2, 4, 5, 6, 8 e 9; Code 2, ramo `claude/decisoes-2411-code2`)
- **1 · forno/micro-ondas (`aac3afb5`):**
  - o 🗑 não tira "Corte do forno", "Nicho do forno (aberto)", "Corte do micro-ondas" nem "Nicho do micro-ondas (aberto)" sozinhos, e mostra o motivo;
  - tocar de novo em até 4 s tira o conjunto: no balcão o vão fica livre, na torre fica "sem", na torre por vãos sai o vão dele;
  - catálogo: 17 peças, 0 "só a peça".
- **2 · rodapé e travessa (`aac3afb5`, teste `2ee42fbc`):**
  - o 🗑 é o mesmo que desmarcar a caixinha do módulo, e as peças dependentes recalculam (base de cima, moldura e porta, como na caixinha);
  - a travessa que segura módulo sem base de cima não sai;
  - o teste antigo do 🗑 na travessa (regra de 17/11, "outras iguais") agora confere que as outras ficam **iguais às da caixinha**.
- **4 · dobradiça (`dcd57685`), só no 3D:**
  - o caneco ficava 1 mm dentro da peça que a porta cobre: 1178 partes em 74 modelos;
  - com a porta fechada, o caneco é cortado depois da montagem (`cupTrim`);
  - furação, medida e DXF iguais.
  - Achado: o caso "16 modelos na divisória" de 16/11 já não existia; o que restava era o caneco na lateral, na divisória e no montante.
- **5 e 8 · perfis × caixa (`0976fb27`):**
  - o rebaixo sai das caixas reais do 3D que desenham o perfil (`pxCarve`): o tamanho exato da parte do perfil em cada peça;
  - G: travessa 440 × 37 × 1,5 (a "pendência 1" da especificação). GV: travessa e base. Facetado: 300 × 10,5 × 10, mais as ponteiras;
  - a nota vai na peça (lista), a camada `REBAIXO_P…` no DXF, e a medida de corte fica igual;
  - móvel de antes (sem `rbP`): aviso e botão, nada muda sozinho;
  - varredura dos 9 puxadores × 142 modelos: 0 interseção nova (antes: facetado 236, G 549, GV 349, perfil 1).
  - `testPerfilGAfastamentoERebaixo…` passa de "entra 1,5 mm" para "entra 0 mm".
  - **Desempenho:** a 1ª versão montava o 3D dentro do `draw()` (desenho 11 → 37 ms). Agora o desenho 2D não monta o 3D, e lista/corte/DXF montam uma vez. Desenho e montagem ficam iguais à base.
- **6 · fita do aéreo:** sem mudança de código. Já resolvido: 0 de 1629 fitas dentro de porta ou frente; porta na posição de fabricação.
- **9 · curvos:** adiados pelo Adauto (checklist N25).

## CUSTOS FIXOS (pedido do Adauto 24/11, via Chefe; Code 2)
- **Pedido:** cadastrar custos fixos no orçamento.
  - Nome, descrição e valor; vários; recorrentes reaproveitados; editar, excluir, ativar e desativar.
  - Entram no valor sem duplicar. PDF discriminado ou embutido. Persistência.
  - Mais 5 garantias: biblioteca não mexe em projeto existente; R$ e %; base explícita; interno nunca aparece; a margem não muda.
- **Feito:** ver `DECISOES_TECNICAS.md` (24/11, custos fixos). Tela: Valores do projeto › "Custos fixos deste orçamento" e "Custos recorrentes (biblioteca)".
- **Conferido:**
  - Projeto sem custos: os mesmos números da versão de antes, até o float sem arredondar. Margem 2, campos antigos, desconto de 7% e valor fechado: `[889.6282213822807, 1145.1282213822806, 1064.97, 1064.97, "640.7/504.43", 3000, 3000]` nas duas.
  - PDF: embutido 773,43 + 608,94 = 1382,37; discriminado 577,61 + 454,76 + 350,00 = 1382,37.
  - Os testes "nada de enfeite" pediram resposta no toque da opção que já está escolhida (aviso curto).
- **Testes:**
  - `testCustosFixosAdicionarEditarDesativarExcluirRecorrenteSalvarReabrirEDuplicar`;
  - `testCustosFixosPdfDiscriminadoEmbutidoMesmoTotalInternoNuncaApareceNoPdfNemNoLink`;
  - `testCustosFixosSemDuplicidadeComCamposAntigosProjetoAntigoMesmoValorEBibliotecaNaoMudaProjeto`.

  Os três falham antes e passam depois.
- **Nota de ambiente:** `testDigitacaoTecladoFisico…` e `testMaoDeObra…` falharam no navegador de sondas (aba extra aberta toma o foco). Falham igual em todas as versões, inclusive nas que passaram na bateria. Num navegador novo passam.

## DECISÕES DO ADAUTO 24/11 — parte do Code 1 (ramo `claude/fechamento-code1`)
Pedido via Chefe: itens 3 e 7, arrasto confinado, B26, D23, o quarto item aberto e as 3 falhas de 430 da base. Cada um: teste que falha antes, família, projeto antigo intacto, sem limite aumentado.

### TOQUE-430 (falha de 430 da base: testSegurarOMovel2Segundos…) — erro comprovado, do app
- **Reproduzir:** 430×900, Planta com 5 módulos: o guarda-roupa (y 328–351) fica embaixo dos botões flutuantes 🔓 🗑 🧮 (até y 344) e não pega o toque ("sem módulo na planta").
- **Causa:** a margem de cima do desenho (OY 50 unidades) vale 21 px em 430 (0,42 px/unidade); os botões ocupam 42 px.
- **Correção (ed3571b):** `topoLivre()` mede até onde vão os botões; frente e planta descem só o que cabe no espaço vazio de baixo. Em 1366 a conta dá menos que a margem: nada muda (mesmas posições conferidas).
- **Teste:** o próprio `testSegurarOMovel2Segundos…` (falha antes em 430, passa depois).

### TRENA-ESCALA (falha de 430 da base: testTrenaNaParedeEsquerda…) — defeito do teste, com prova
- Texto da trena igual nas duas larguras ("820 mm", girado 90°, sem espelhar). Matriz na tela: [0, 0.423, −0.423, 0] em 430 e [0, 1.086, −1.086, 0] em 1366. A regra comparava |b| com 0,5 absoluto (depende de px por unidade).
- **Correção (d6d5c97, só teste):** mesma regra normalizada pela escala. Expectativa igual.

### LED-DENSIDADE (falha de 430 da base: testFaixaDoEspelhoLed…) — risco identificado (não é do app nos aparelhos)
- Com densidade 1 em 430×900 a faixa jateada tem ~1,3 px e some em 6 de 24 ângulos (12/24 no ponto exato; 18/24 lendo a largura da faixa). Com densidade 2 (todo celular; o iOS roda a mesma bateria a 430×900 com densidade 3) e em 1366: 24/24 em todos os casos. Sonda radial: a faixa está acesa nas 8 direções nas duas densidades.
- **Sem mudança no teste nem no app.** A bateria passou a aceitar a densidade (`--janela 430x900x2`, f23373b). Densidade 1 em 430 só existe em janela de computador estreitada: registrado como risco.

### FITA-BASE-MIRA (defeito 89) — decisão do Adauto 24/11: tocar na porta pega a porta; fita só no modo ▭ Fita
- **Antes:** fora do modo Fita, toque até 8 px da fita da base pegava a fita (mesmo em cima da porta).
- **Correção (ff41ff3):** `paintPick` fora do modo Fita devolve a peça (se o raio bateu na fita, a peça dela). No modo Fita nada muda. É o que o botão já dizia ("Fita desligado · o toque pega a peça inteira").
- **Testes (ec2296a):** `testFitaDaBaseEmbaixoDaPortaPintaPeloToque` ganhou a conferência sem o modo Fita (4, 12, 40 mm e meio da porta → Porta, sem oferecer fita; falha antes) e liga o modo Fita nas conferências de fita; `testCavaSemFaixaPreta…` idem. Expectativas mudadas por decisão (comentário no teste).

### ARRASTO-CONFINADO (B15 / defeito 45, parte do arrasto) — erro comprovado em 2D e 3D
- **Reproduzir (2D):** parede encolhida pra 800 (regra: o ambiente não mexe nos móveis); arrastar o balcão de 900 → ficava com 730 (`confine`: `m.w=room`). Com dois módulos e a parede encolhida, arrastar o que ficou fora → era puxado pra dentro por cima do outro (265..1195 sobre 150..1050) pelo `noOverlap('m')` do `snapMod` e pelo `confine` do desenho.
- **Reproduzir (3D):** o mesmo no soltar do arrasto do 3D (`tidy → noOverlap`, `confineAll`): 565..1465 sobre 5..905.
- **Correção (b1fa11e, 8b0bf44):** no arrasto do módulo (2D: `drag.t==='m'` no `S.m`; 3D: `window.__ARR` só durante o soltar) o `confine` não encolhe e trazer pra dentro da parede não pode sobrepor (fica onde estava). Fora do arrasto nada muda (criação e tamponamento que desloca a fileira: 5 testes conferidos).
- **Testes (bcd3603, afd988a):** `testArrastoFicaNoAmbienteSemMudarMedidaNemEntrarEmOutro` (balcão, gaveteiro, aéreo, torre, guarda-roupa; falhava em 4 das 5) e `testArrastoNo3DFicaNoAmbienteSemMudarMedidaNemEntrarEmOutro` (falha antes: "SOBREPÔS"). Família: 20 testes de arrasto passando.

### B26 (peça flutuante) — investigado: nenhuma peça de fabricação solta
- Sonda no 3D do catálogo inteiro (138 modelos, 15.654 caixas): toda peça de corte encosta em outra, no chão ou na parede. O que apareceu solto é desenho de eletro (moldura do forno/micro-ondas, `noCut`) e o cabideiro do "Armário sem laterais", que entre dois guarda-roupas se apoia nas laterais dos vizinhos (conferido).
- **Validação nova:** `testNenhumaPecaDeFabricacaoFicaSoltaNo3DEmTodoOCatalogo` (bcd3603).

### A31 — decisão do Adauto 24/11: altura da régua espaçadora do canto e do rodapé editável dentro do limite construtivo
- **Reproduzir:** régua (8 modelos): a seta de altura do 3D não mexia (a altura vinha sempre da porta; a régua é montada depois do passo que aplica o ajuste `po`). Rodapé (qualquer módulo com pedestal, inclusive "laterais até o piso"): a seta esticava só a peça (até 340), que entrava na base (100–115), e as portas ficavam iguais.
- **Correção (d51fa62):** régua: `poOne` aplicado nela; não sai do módulo; mínimo 50; corte acompanha. Rodapé: `rodPoFix` converte a seta de altura em `rodMm` do módulo (base sobe, portas e gavetas recalculam); limite = o que o app já exige pra caixa (folga + 3 espessuras + travessa + 60), mínimo 1. Só na ação da pessoa: projeto antigo não muda sozinho.
- **Teste (a22988f):** `testA31AlturaDaReguaEspacadoraEDoRodapePelaSetaDo3D` (falha antes nos dois).

### Quarto item aberto do checklist = defeito 45 (GEO-AVISA), parte "painéis até o teto" — depende do Adauto
- As 4 linhas ABERTO do checklist: B15, B26, D23 e o defeito 45 ("igual à B15"). Do 45 sobra o `wallFollow` dos painéis: mudar o pé-direito/parede muda a altura/largura do painel que ia até o teto/parede (com aviso "Parede mudou: N painel até o teto acompanhou").
- **Conflito de regras aprovadas:** a regra de 16/11 ("o ambiente não modifica os móveis") × pedidos explícitos em que o painel acompanha o teto e o gesso (`testRebaixoDoTeto…`, "o gesso morre na altura digitada e os painéis acompanham"). Não mudei: pergunta objetiva ao Adauto no relatório.

### D23 (identidade única de módulo e peça) — não feito nesta rodada
- Mudança de arquitetura (identidade persistente em editor, 3D, corte, duplicar, salvar/reabrir, desfazer e projeto antigo). Exige migração de dados com backup e teste de projeto antigo (§3). Não cabia com segurança nesta rodada; segue pendente.

### Vídeo do cliente na atualização (N13) — pedido do Chefe
- **Windows (70f7782):** coberto no CI (25a6867): win-166 gravou pelo seletor do editor, atualizou por cima, `video_*.json` igual byte a byte, o editor novo acha, lista e toca.
- **Android (dc4892b):** CDP no WebView do apk-660 (debug). 1ª rodada: botões em inglês no emulador (corrigido); 2ª: falha de infraestrutura (download do emulador). Reexecutado.
- **iOS (69aca94):** teste de interface montado só na compilação do simulador em cima de 3f1c3a58 (o app não muda). 1ª rodada: chegou à Fototeca e tocou na aba "Vídeos" do editor em vez do item do seletor (corrigido).

## A05-GIRADO (achado na bateria completa do ramo de decisões, 24/11)
- **Falhou:** `testMovelLivreNoMeioDaSalaGiraArrastaSalvaENaoMexeEmNinguem`, "3D fora" no giro de 180°. Passava na base.
- **Causa:** o recorte do caneco (`dcd57685`) corta no eixo x e no sentido da porta. No móvel girado (livre, ou na parede do lado), as caixas já estão giradas: o corte saía no lado errado e o contorno ficava fora do lugar.
- **Correção:** no móvel girado (`m.wing`) o caneco não é recortado. Lá fica como era antes (1 mm dentro da lateral, só no 3D).
- **Pendente (registrado):** recorte do caneco também no móvel girado. Teste do móvel livre e da dobradiça: ok em 1366 e em 430.

### Auditoria do Code 1 — CUSTOS FIXOS (Code 2, ca930f4; pedido do Adauto 24/11 + 5 garantias)
Sondas independentes (`pcfx1/2/3`), Chromium. Resultado: **nenhum defeito encontrado**.
- **Sem custo novo, mesmo valor (garantia 5):** cozinha de exemplo com preços de chapa, fita e dobradiça; 4 cenários (padrão, 3 campos antigos 350,55/120,33/77,77, margem 2,37, desconto 7,5%) — `sale0`, `sale`, total e itens do orçamento **idênticos** entre b9f4476 (antes) e a versão nova.
- **Centavos:** 6 custos (R$ 123,456 → 123,46; R$ 250; 7,33% dos materiais; 3,17% do preço com margem; 5,55% e 2,2% do valor final). Soma das linhas = total dos custos; valor = preço com margem + extras; os % do valor final batem ao centavo com o valor final (525,17 e 208,18), sem conta circular. Embutido = discriminado = 9.462,52 (soma dos itens do discriminado também); com desconto 8.752,83 nos dois.
- **Margem dos itens:** `sale0` igual antes e depois de pôr os custos.
- **Sigilo (garantia 4):** nome e descrição dos custos internos não aparecem no orçamento embutido, no discriminado nem no link do cliente (`clientPayload`). O CSV do editor é o do plano de corte (sem preço).
- **Biblioteca (garantia 1):** mudar o valor na biblioteca não muda o orçamento que já tem a cópia.
- **Salvar/reabrir/desfazer/desativar:** reabrir pelo estado salvo dá o mesmo valor e os 7 custos; Desfazer tira o custo; desativar tira o valor (e os % do valor final se recalculam).
- **Limite:** % do valor final somando ≥ 90% → aviso e esses custos não entram (observação: todos os de % do valor final saem juntos, com aviso na tela).
- **430×900 (densidade 2):** tocar em "+ Adicionar custo fixo", digitar "150,75", Salvar — campos visíveis, valor certo, gravado no projeto.
- **Não verificado nesta sonda:** botão Duplicar clicado (o custo está no estado salvo do projeto, que é o que a duplicação copia); PDF renderizado em aparelho.

## D23 · IDENTIDADE ÚNICA (Code 2, 24/11; ramo `claude/d23-identidade` a partir de `claude/fechamento-code1`)
- **Feito:** ver `DECISOES_TECNICAS.md` (24/11, D23).
- **Conferido:**
  - **s45 (139 projetos gravados pela publicada `3f1c3a58`):** corte igual em todos; lista igual em 138. A diferença conhecida é a cozinha de exemplo (rodapé lateral do encontro, FASE2), a mesma de antes.
  - **Editor PUBLICADO (`3f1c3a58`) abrindo projeto com `uid` nos módulos:** 142 modelos; peças e corte iguais com e sem `uid`; o `uid` continua depois do `snapState` dele; 0 erros (roteiro em `diagnosticos/d23_identidade/publicado_abre_uid.js`).
  - `testAbrirProjetoSemMexerNaoRegrava…`, `testProjetoGravadoPelaVersaoPublicada…`, plano de corte, histórico, Meus modelos e backup: ok.
- **Achado no caminho:** abrir projeto com id repetido. O `loadState` desenha por dentro e o `stkSync` trocava o id da 2ª cópia sozinho. Agora o id repetido que vem do arquivo fica, com aviso.
- **Teste:** `testIdentidadeUnicaModuloEPecaMesmaChaveNo3DListaCorteEDxfCopiaSalvarDesfazer`. Falha antes, passa depois.

- **Atualização (Chefe, 24/11):** o pendente de cima foi resolvido.
  - Juntei o MOVEL-GIRADO do Code 1 (`78e7d62`: no módulo girado, o corte vai no eixo da largura da porta, do lado oposto à peça que encosta).
  - O contorno do caneco (`pf.pts`) agora também é cortado no mesmo eixo. Antes, a 90° e 270° só a borda era cortada.
  - A trava de `a79780b7` (sem recorte no móvel girado) saiu.
  - Varredura de 81 modelos com porta × (livre a 0/90/180/270° + paredes esquerda e direita) = 486 cenas: 11.404 → 0.
  - `testMovelLivre…`, `testCanecoDaDobradicaIgualEmQualquerParede` (do Code 1) e `testDobradicaNoMovelGiradoENasParedesLateraisVarreduraZeroInterseccao` passam juntos.
- **Custos fixos × link do cliente (Chefe, 24/11):** o link do cliente não leva valor nenhum, nem total (é assim desde antes: "ele só vê, não vê valores").
  - Não existe total do link para divergir.
  - O teste confere: tela = PDF ao centavo, com e sem desconto, embutido e discriminado, com custos internos R$ e %. E o link sem preço, desconto, custo ou total.

- **Bateria completa do `d687d0a9`:** 1366 527/528 e 430 526/528.
  - A falha nova nas duas foi `testMoverNo3DEncaixaNaParede…` ("vizinho mudou"). O teste comparava o vizinho da cena 5 com o da cena 1. Com o D23, cada módulo novo tem o seu id, então o vizinho de outra cena nunca é igual.
  - **Correção, só no teste:** o vizinho é comparado com ele mesmo, na mesma cena, antes e depois do encaixe. É a intenção do teste ("sem mexer em ninguém"), igualmente estrita.
  - O outro de 430 (`testFaixaDoEspelhoLed…`) é da base.

## INTEGRAÇÃO FINAL DO CODE 1 (24/11, ramo `claude/fechamento-code1`)
- **Juntado e auditado:** decisões do Code 2 (`7d257c1`, `3ae2216`), D23 (`e6e95ba`), giro do caneco + contorno (`c0865d3` e correção), teste do vizinho (`dae8a33`).
  - No merge do `33b6512` o editor veio inteiro do outro lado e perdeu correções minhas (4 testes vermelhos). Refeito: o meu editor + só o bloco do contorno `pf.pts` do Code 2. Sem teste repetido.
  - Teste do vizinho (`d0a715db`): compara o mesmo módulo, na mesma cena, antes e depois. Mesma força do anterior.
- **FASE4 (achado na bateria 1366 do `78e7d62`, 526/527):** `testFASE4_EspelhoNaParede…` falhava às vezes. O botão de minimizar do painel (`qmn`) só aparece no quadro seguinte ao abrir. O teste perguntava no mesmo quadro (diagnóstico: `qmn 0→1`).
  - **Correção, só no teste (`3dbbd50`):** espera 2 quadros depois de abrir. A expectativa (37) não mudou. Não foi aumento de tempo limite.
- **Baterias completas, editor `7835d4b390bd` (= HEAD), Swift do `3dbbd50`:** 1366 528/529 e 430 528/529.
  - A única falha nas duas é `testMoverNo3DEncaixaNaParede…`, da versão do teste anterior ao `d0a715db`.
  - Rodado de novo no HEAD, junto com FASE4, caneco, giro e D23: 11/11 em 1366 e 11/11 em 430.
- **Vídeo na atualização do iOS: coberto em 25/11 (`02e5269`, run 27).** iPhone 17 Pro Max e iPad Pro 13 (iOS 26.5, simulador). O app não mudou em nenhuma rodada: só o teste.
  - Causas no teste, achadas rodada a rodada pelo log:
    1. O seletor do iOS 26 abre com o aviso "Location Is Included · Learn More…" por cima da grade. O teste tocava no ícone do aviso (`PickerOnboardingHeaderViewIcon`). Agora fecha no "Close".
    2. A miniatura do vídeo (seletor = outro processo) não é "hittable". O toque vai pela posição.
    3. No iPad o seletor abre nos álbuns. O teste abre o álbum "Videos" do seletor.
    4. `isHittable` num elemento sem área dá erro do XCTest. Só pergunta a quem tem área.
    5. O teste do editor novo abria em `.nonPersistent`, onde o vídeo restaurado não chegava ao banco do editor. No Chromium o mesmo caminho acha o vídeo em 315 ms. Agora usa um armazenamento de verdade, novo e vazio, como o app.
  - Resultado nos dois: a versão publicada gravou pelo seletor (`video_*.json`), 12/12 arquivos iguais depois da atualização, o editor novo acha o vídeo igual byte a byte (sha f1723490…) e toca ("tocou até 0,78 s de 2,00 s"). Falhas 0.
- **Android e Windows no editor final (`7751eeb`):** apk-660 → 90031, falhas 0, vídeo igual byte a byte e tocando; win-166 verde.
- **Aparelho real: não testado.**

- **Vídeo na atualização do iOS: ainda não coberto.**
  - Dados: iPhone e iPad iguais (8/8 e 4/4), projetos abrem iguais.
  - Vídeo (run 19, `ee1e152`): iPhone e iPad chegam ao seletor e tocam no vídeo. O seletor fecha, mas o editor publicado não grava (nenhum `video_*.json`).
  - Causa ainda não comprovada. Hipótese: o `app.tap()` no meio da tela fecha o balão do iPad antes da escolha.
  - Rodada `7751eeb`: sem esse toque, com a tela registrada no seletor aberto e depois do toque.
- **FUNDO-15 (Code 2, 24/11), achados durante o trabalho:**
  - 1º aviso de vizinho pegava a maior entrada entre peças. A porta (cerca de 15 mm na frente) já encostava antes, e isso escondia os 9 mm novos da caixa. Corrigido para o contorno do módulo (com as portas), só entre paredes diferentes ou com o canto, com "antes X mm" no texto.
  - 1º aviso de pedra disparava na cozinha de exemplo. Mas a pedra encaixada acompanha a frente sozinha (regra de hoje, `stFitCalc`/`stFitEq`, igual na base `553745a1`). Agora só avisa da pedra que a pessoa deixou com medida própria, e a prévia mostra a pedra encaixada que acompanha (606 → 615).
  - O nome do módulo no aviso vinha "Módulo N": `modLabel` está fora do escopo global. Passou a usar o mesmo nome da lista de corte.
  - Ambiente: o servidor local foi bloqueado pela permissão desta sessão. Bateria, s46 e PNGs rodaram com o editor aberto por file:// (mesmo arquivo).
- **ZOOM-CORTE e CORTE-LEGÍVEL (Code 2, 24/11), achados durante o trabalho:**
  - O zoom pela roda andava 0,4 px do cursor a 430: a conta usava a caixa do SVG com a borda de 6 px. Passou a usar a transformação real (`getScreenCTM`). O teste mede em pixels da tela (1 px).
  - O zoom se perdia quando o plano se redesenhava sozinho (o otimizador termina 1 a 2 s depois de abrir). Agora o zoom de cada chapa volta no desenho novo (com assert no teste).
  - `sheetPlan(1)` muda sozinho logo depois de abrir o plano (o rápido e depois o otimizador fundo), e o desenho grava `no` nas peças do cache. Isso já era assim antes. O teste espera o plano parar e compara sem o `no`.
  - Na 1ª versão da conta, 103 textos ficavam em cima de outro texto (número da sobra deitado × em pé; "furo dobradiça" × nome da porta). Corrigido e incluído no teste.
  - 45 peças muito estreitas (réguas, molduras de 30 com fita) ficavam sem nada legível dentro. Ganharam etiqueta ao lado, com linha.
  - Bateria: o Chromium da bateria parou no limite de 30 min do segundo plano (eu não tinha dado tempo maior). A rodada de 1366 do `f66075bf` parou em 228 ok, 0 falha real. Refeita no SHA final com o navegador no limite de 2 h.
- **Conta da legibilidade ampliada (ordem final do Adauto: "nenhuma linha sobrepõe ou esconde medida"):** passou a valer para toda linha do desenho, não só a fita. Isso pegou 258 casos: furos da dobradiça/sistema 32 debaixo do #n e das medidas; linha da etiqueta passando por cima de outra peça; número da sobra. Correções:
  - furos e linhas da furação/recorte são obstáculo pros textos;
  - a linha da etiqueta procura caminho livre e, sem ele, vai por baixo das peças (o fundo opaco da peça cobre);
  - número da sobra com halo da cor do fundo da chapa;
  - #n da peça com recorte em plaquinha branca;
  - o bloco do meio do recorte encolhe quando o recorte é baixo (só aparecia no PDF).
  - A conta do contorno tracejado do recorte passou a olhar segmento por segmento (antes tratava o retângulo como cheio).
- **Veio:** com caixa amadeirada e veio, os fundos altos (torre e guarda-roupa) não cabem sem girar e ficam como "maior que a chapa", fora da contagem. É igual às portas altas na cor, que já ficavam assim. Não mudei a regra do veio; pergunta enviada.
- **Ampliar (achado pelo Chefe no 94a5f412):** eu tinha trocado os níveis do Ampliar (60–1600%, passos de 25/50) pelos do motor novo (100–1200%, ×1,25). Era perda de função (§0). Os níveis de antes voltaram, ligados ao motor novo. Também: chapa ampliada no plano ia ampliada pra impressão. Agora imprime a chapa inteira e o zoom volta depois. Os dois casos estão no teste.
- **ORC-AMB (Code 2, 25/11):**
  - Na 1ª versão, uma chave repetida no objeto do ambiente fazia a descrição dos móveis sair com o número do desconto. Corrigido e coberto pelo teste.
  - No teste da bateria, a ponte do navegador não pode ser trocada; os métodos do app simulado entram no objeto que já existe.
  - Ambiente: o Gradle local não baixa as dependências (Maven Central 429, Google Maven bloqueado pela rede). Os testes nativos vão pelo CI.
- **DESC-CENTAVO, defeito (achado pelo Code 2 em 25/11; o Chefe classificou como defeito; Adauto: "corrija todos os erros", "tela = PDF ao centavo"):**
  - Sintoma: o valor com desconto podia diferir 1 centavo entre a tela do editor e o PDF do app. Exemplo: R$ 830,55 com 10% dava 747,50 na tela e 747,49 no PDF.
  - Causa: duas contas para a mesma coisa.
    - Tela (vlFin): arredondava valor × (1 − d).
    - App (QuoteMath, o documento do cliente): desconto arredondado em centavos, depois valor − desconto.
    - Na varredura de R$ 0,01 a 1.000,00 × 1..50%, as duas divergiam em 135.928 de 5.000.000 casos.
  - Correção na causa, uma regra só: `descAplica` (a do QuoteMath), usada na tela e nos ambientes do orçamento de vários ambientes. Sem 2ª conta.
  - O que não muda: orçamentos e PDFs já salvos (o app sempre usou a regra do QuoteMath). O orçamento individual dos 141 projetos da s45 sai igual.
  - Testes:
    - `testDescontoDoProjetoTelaIgualAoPdfAoCentavo…` (bateria; falha antes);
    - `QuoteAmbientesTest.descontoUmaRegraSo…` (JVM);
    - `CoreTests.testDescontoUmaRegraSo…` (iOS);
    - a mesma soma da varredura nos três: 186.251.793.425 centavos.
  - Expectativa alterada com o pedido e a data no comentário: `testMaoDeObra…` (descontoDe10: de valor × 0,9 para a regra do PDF).
- **ORC-AMB, bateria de 430 (41a0842d):** `testNadaDeEnfeite3DEValoresParteB…` achou a caixinha da lista de projetos sem efeito visível (marcar só valia ao tocar em "Adicionar os marcados"). Agora o botão conta os marcados ("Adicionar 2 marcados"). Teste sem mudança; 10/10 em 1366 e 430.

## AUDITORIA DO CODE 1: FUNDO 15, ZOOM E LEGIBILIDADE DO PLANO, ORÇAMENTO DE VÁRIOS AMBIENTES (25/11, Code 2 até `4f60b3e`, juntado em `b0143b7`)
Sondas independentes em `scratchpad` (Chromium). Editor de antes = `553745a1`.

- **Fundo 15 nos 139 modelos do catálogo** (fundo 6 → 15 pelo botão):
  - Nos 135 que não são de canto, nenhuma peça interna muda, as medidas externas ficam iguais e o fundo atrás vai de 6 → 15 (D = d + fundo). **Correto.**
  - Nos 4 de canto em L (aéreo e guarda-roupa, esquerdo e direito), a medida externa fica igual e todas as peças de dentro que mudam perdem exatamente 9 mm (opção A do Adauto).
  - Exceção: os tamponamentos do guarda-roupa de canto crescem 9 mm (581 → 590) pra cobrir a profundidade maior. É a regra do canto de antes, igual em `553745a1`.
  - Nos módulos comuns, o tamponamento só acompanha o fundo com o ajuste `tpFundo` ligado (+9 em balcão, guarda-roupa e canto, igual ao editor de antes). Sem ele vale d + avanço, como sempre. **Correto.**
- **Projeto antigo com fundo de 15 ou 18 mm digitado** (o campo numérico já existia):
  - Total, peças, corte, plano e DXF iguais ao editor de antes.
  - Muda só a divisão do valor entre os módulos (ex.: 291,04/143,99 → 260,05/174,98), porque o fundo passa a contar como chapa da caixa, que é onde o plano já o colocava.
  - Orçamento salvo (cópia no app) não muda. **Risco identificado, sem perda.** O total do cliente é o mesmo.
- **Veio:**
  - Com veio e caixa amadeirada, 0 peças com veio giradas.
  - **Erro pré-existente comprovado, igual em `553745a1`, que o fundo de 15 aumenta:** com a chapa padrão 1840 × 2750, o comprimento da peça vai no lado de 1840. As peças altas (portas de 2300 e, com o fundo de 15, fundos de 2200/2400) ficam em "maior que a chapa", fora do plano e da contagem de chapas do orçamento.
  - Regra de cálculo: **não mudei**, depende do Adauto (§5).
- **Orçamento de vários ambientes:**
  - A conta da tela (`orcTotais`/`descAplica`) e a do app (`QuoteMath.kt`) são iguais: desconto do ambiente em centavos → subtotal → desconto geral em centavos, mesma ordem e mesmo arredondamento.
  - Calcular outro ambiente não muda o projeto aberto (estado, seleção, CUR, `__edited`) nem a lista de projetos.
  - A única gravação no período (aprendizado do projeto aberto, `brain`) acontece igual sem o cálculo. **Correto.**
- **Testes:**
  - `testMaoDeObra…` (`descontoDe10`): a nova expectativa é a regra do PDF, não ficou mais frouxa.
  - O teste dos custos fixos ainda conferia `base × 0,9`. Trocado pela regra do PDF, escrita sem a função do editor (`2d86496`). Passa.
- **CI:** os pacotes de teste agora ficam só como artefato do Actions (sem release pública). A trava de publicação não mudou.
- **Baterias completas, editor `639199fa`:**
  - 1366: 538/538.
  - 430: 537/538. A única falha é `testFaixaDoEspelhoLed…`, só na densidade 1; 3/3 a 430 × 2.
- **CIs no SHA juntado `2d86496` (25/11):**
  - Android CI, Windows CI e os 3 testes de atualização (Android, Windows, iOS iPhone + iPad, com vídeo): verdes.
  - **iOS CI 690: vermelho.** Duas falhas, repetidas duas vezes cada:
    1. `testNadaDeEnfeite3DEValoresParteB…`, no iPhone e no iPad. No 688 (`41a0842d`, Code 2) a mensagem foi: a caixinha de marcar ambiente (`#orcamb [data-oapk]`) e os campos Nome/Descrição do custo fixo (`#cfxform [data-cfxi]`) "não fazem nada".
    2. `testPlanoDeCorteLegivel…`, só no iPad. No 688: "641" e "125" da contra-frente do caixote (641 × 125, guarda-roupa 4 vãos) cruzam o contorno da peça.
  - Nos dois casos passa no Chromium, inclusive no tamanho do iPad (1032 × 1376, ×1 e ×2). A diferença é do WebKit. **Erro comprovado no iOS, causa não identificada** (sem WebKit no ambiente do Code 1).
  - As duas baterias do iOS também estouraram o limite de 75 min do passo, então parte dos testes não rodou no 690. Não aumentei o limite.
- **iOS CI no 41a0842d:** os testes de unidade passaram (146, 0 falhas), incluindo o orçamento de vários ambientes e o desconto (mesma soma da varredura). Na bateria do editor, duas falhas:
  - `testNadaDeEnfeite3DEValoresParteB…`, no iPhone e no iPad:
    - a caixinha da lista de projetos não mudava nada visível (corrigido no 4f60b3ed: o botão conta os marcados);
    - os campos Nome e Descrição do custo fixo também não mudavam nada visível. No Chromium passava; no WebKit não. Agora o botão Salvar mostra o que vai ser salvo enquanto se digita.
  - `testPlanoDeCorteLegivel…`, só no iPad, nas duas tentativas. O catálogo inteiro num teste só leva 35 s no iPhone, e a mesma rodada mostra outro teste longo estourando o limite de 2 min. Foi dividido em três terços, como os outros testes de catálogo inteiro. Nenhuma expectativa de zero mudou; só os mínimos de cenas/peças/textos de cada parte.
- **iOS CI 689 no 189feb04 (25/11):** os testes de unidade passaram (146, 0 falhas). No iPhone, Nada de enfeite e os três terços de `testPlanoDeCorteLegivel…` passaram. Dois achados:
  - **iPad, `testPlanoDeCorteLegivel…SegundoTerco`, nas duas tentativas.** Não era tempo, como suposto no 688: é defeito. No Guarda-roupa 4 vãos (2 cabideiros + torre de gavetas), chapa 2, os textos "641" e "125" da peça Caixote · gaveta · contra-frente/traseira 641 × 125 cruzam o contorno da peça (6 casos).
    - Aqui não reproduz: Chromium com tela do iPad 1024×1366, CPU até 8× mais lenta, tempo do arranjo rápido simulado de 1 a 400×, e as duas orientações com todas as fitas dessa peça (folga mínima de 5 unidades).
    - Hipóteses ainda abertas: arranjo diferente no iPad, métrica do texto no WebKit ou a conta de tela do WebKit.
    - A mensagem de falha agora traz a geometria exata (fonte, posição, caixa do texto, peça, viewBox, largura na tela e zoom), pra corrigir a causa no próximo iOS CI. A expectativa de zero não muda.
  - **iPhone, `testRebaixoDoPerfilGGola…`:** a varredura dos puxadores × catálogo levou 166 s, acima do limite de 2 min (aqui leva 42 s). Dividida em três terços, como os outros testes de catálogo inteiro: cada terço exige mais de 43 modelos, juntos mais de 130 como antes. As conferências do G, gola, facetado e móvel de antes ficam no 1º terço, iguais. O Chefe aprovou a divisão em 25/11.
- **Rodada seguinte (25/11), Code 2 juntado até `ed6b650d`, editor `555deaba`:**
  - Baterias do editor: 1366 542/542. 430 540/542:
    - LED na densidade 1, o caso de sempre.
    - `testNo3DDuplicarPeca…`: instável, causa comprovada. Passa 5/5 isolado. Com a CPU 4–6× mais lenta, o teste perde o toque duplo, porque os toques que ele cria por código saem com mais de 420 ms de intervalo. O editor mede pelo `e.timeStamp` do toque, certo para o toque real. **Não é defeito do app; teste não mudou.**
  - Android CI, Windows CI e atualizações do Android e do Windows: verdes.
  - Atualização do iOS (iPhone e iPad, com vídeo): verde no run 33 (`4c879a79`), depois de corrigir só o teste de interface:
    - rolagem na direção do botão (página rolada pra baixo);
    - espera pelo editor da versão publicada;
    - toque pela posição (`isHittable` falha no WebKit);
    - álbum "Videos" no iPad.
  - iOS CI 692 (`7f1d9fb`):
    - "Nada de enfeite" resolvido pelo Code 2.
    - **Abertura do iPhone 10,36 s.** Os 47 s do 690 eram do ambiente: mesmo app, e no run 29 até a 3.0.13 publicada demorou a abrir no mesmo tipo de runner.
    - **Continua aberto: legibilidade no iPad** ("641"/"125" da contra-frente do caixote, guarda-roupa 4 vãos). Correção com o Code 2.
    - As baterias cortaram no limite do passo (o Code 2 subiu o do iPad para 100 min em `8b8e444c`).
- **`testFaixaDoEspelhoLedApareceDeLongeEEmAngulo` a 430×900 (pior 12 a 13, esperado ≥ 20), 25/11, pendência do Code 1 assumida pelo Code 2.** A causa é a amostragem do teste, não o app.
  - A 430 o espelho de 700 mm aparece com ~60 px e a faixa jateada de 40 mm fica com 2 a 3 px.
  - Em todos os pontos que falhavam há pixel aceso da faixa a 1 px, às vezes pra dentro, às vezes pra fora: é o arredondamento da projeção, não deslocamento da faixa.
  - Nas capturas ampliadas (/tmp, 430 e 1366) a faixa aparece contínua.
  - Correção no teste:
    - cada ponto conta se ele ou um vizinho a 1 px estiver aceso;
    - os mesmos 24 pontos, as mesmas câmeras e qualidades, dia e noite;
    - o limite ≥ 20 não muda.
  - Prova de que o teste continua pegando o defeito: com a faixa desligada no app, dá 0 de 24 a 430 e a 1366.
  - Antes: 12–13 a 430 (falha). Depois: passa a 430 e a 1366, e os 15 testes de espelho passam nos dois tamanhos.
  - Visto de passagem e NÃO alterado: a linha de contorno escura do vidro de dentro passa na borda interna da faixa e, de longe, come parte dela. A faixa é jateada no mesmo vidro, então essa linha não existe de verdade. Fica registrado como possível melhoria.

## REVISÃO DO CODE 2 NAS CORREÇÕES DO CODE 1 (25/11 tarde): achados e correções
- **A31, três defeitos comprovados.** Teste `testA31ReguaNaoSai…` (`7ad4af82`), que falha antes nos três; correção `87b0e9ec`.
  1. Régua encurtada até o mínimo de 50 saía do módulo (50 em 747 num aéreo de 750). Causa: o mínimo era aplicado depois do limite do topo.
  2. Rodapé pela seta chegava a 630 num balcão de 820, dentro da lateral de gaveta. Causa: o limite só via folga + espessuras.
     - Agora inclui a régua do aéreo (regra do `sanM`).
     - Subindo, o rodapé para antes de entrar em outra peça do módulo, pela geometria do 3D.
  3. **Projeto antigo mudava** (rodMm 100→160, portas 705→645) ao mexer na seta da porta. Causa: `rodPoFix(m)` convertia todos os rodapés do módulo. Agora `rodPoFix(m,K)` só converte a peça do gesto.
  - Conferido também pelas sondas s48 do Claude 3 (projeto antigo mexendo na lateral: igual; limites no catálogo: nada entra).
- **TOQUE-430 parcial, comprovado:** na cena funda, 12 de 35 pontos do móvel caíam embaixo de 🔓🗑🧮. Teste `testPlantaFunda…` (`db9b0de5`), que falha antes; correção `87b0e9ec`.
  - Causa: a planta só descia no espaço que sobrava e a escala era fixa (440).
  - Agora desce até sair dos botões e a escala diminui só o que faltar (`window.PLH`); com espaço sobrando, igual a antes.
  - Na sonda do Claude 3 (paredes de 3000 a 8000), nenhum ponto nos botões. Os pontos que não pegam o móvel caem no fundo da planta, fora do desenho dele.
- **B26:** nenhuma peça de fabricação solta (138 modelos; 690 variações do Code 2). O caso do Code 2 (altura × 0,75, 2 mm) é o desenho da dobradiça. Ela é ferragem desenhada e as partes se chamam "Porta", presas na lateral pelo braço. **Risco baixo, sem correção.**
- **Vídeo na atualização:** verde no HEAD do teste (run 33, `4c879a79`). Depois disso o editor mudou: nova rodada no SHA final.
- **Baterias, editor `21470d8d`** (`d29d3d44`: A31/TOQUE + LED 4fb5695a + liberdade 257195a8): 1366 546/547 e 430 546/547.
  - A única falha nas duas é `testNichoDaParedeDoLado…` ("campoX 100, esperado 1300"). Vem do ramo da liberdade de composição: falha igual no editor dele sozinho e passa no `450ec24b`.
  - **Achado para o Code 2:** a medida digitada que entra no vizinho já fica aplicada ANTES da resposta à pergunta (x = 100 com interseção). Se a pessoa sair sem responder, a sobreposição fica sem confirmação.
  - O teste não está na lista de expectativas que o Code 2 avisou que mudaria.
- **iPad, `testPlanoDeCorteLegivel…SegundoTerco` (iOS CI 694, 25/11): causa achada e corrigida.** A mensagem com a geometria mostrou o seguinte:
  - No iPad o texto "641" (fonte 28,5) tem caixa de 40,1 de altura e subida de 32,8 acima da linha de base, ou seja 1,15 da letra.
  - O plano reservava 0,95 de subida e 0,26 de descida, então o número da peça estreita (Caixote 641 × 125) passava 0,7 do contorno.
  - O iPhone passa porque o WebKit em modo celular usa outra "sans-serif"; o iPad abre em modo computador. No Chromium (Android, Windows) a fonte mede 0,91/0,22.
  - Correção pela causa: `cpMet()` mede uma vez a subida e a descida da fonte de verdade do aparelho e o plano usa a maior entre a medida e a de antes. No Chromium o plano fica idêntico.
  - Com as medidas do iPad forçadas no Chromium, os três terços dão 0 cruzamentos e 0 peças sem identificação, a 1032×1376 e a 440×956.
  - No mesmo commit, o mínimo de cobertura dos terços foi corrigido (o Chefe achou afrouxado): >33/>333/>1666 por terço, que somam o >100/>1000/>5000 do teste inteiro de antes. Medido aqui: 47/1082/4459, 47/1436/5948 e 49/1541/6549.
  - iPhone 694: `testTomadasRegistro…TVComLogo` e `testToqueNoVaoComoNoIPhone…` (editor demorou mais de 60 s pra abrir) falharam na 1ª tentativa e passaram na repetição. É intermitente do simulador, fora destas mudanças.
- **iPad, `testPlanoDeCorteLegivel…SegundoTerco` (iOS CI 697, 25/11): a correção do 694 não chegou no iPad.**
  - A geometria da falha é idêntica à do 694: o "641", com fonte 28,5, tem a caixa em y 1582.8 e a peça começa em 1582. Ou seja, o plano continuou com a métrica de antes (0,95/0,26), e o `cpMet()` não valeu no iPad.
  - Causa provável: a medida não deu caixa (página ainda escondida ou sem layout) e o resultado vazio ficou guardado.
  - Correção:
    - Sem medida, nada é guardado e o plano usa a métrica alta conservadora (1,16/0,30), que cobre a do iPad (1,15/0,30). A próxima chamada mede de novo.
    - Com medida, fica igual a antes: no Chromium o plano é idêntico, os 22 testes de plano passam a 1366 e a 430, com `__cpMetInfo.ok` = 2.
    - No Chromium, com a medida forçada a falhar, os três terços passam a 1032×1376 e a 440×956.
  - A mensagem de falha dos três terços agora traz `__cpMetInfo` (mediu ou não, quantas vezes) e a métrica usada, pra confirmar no próximo iOS. As expectativas não mudam.
  - iPhone 697: `testSalvarSozinhoSoGravaQuandoMudaERespondeRapido` falhou com o editor levando 24 s pra abrir (no mesmo log, outro teste levou 43 s). É lentidão do simulador, a conferir no próximo iOS.
- **SHA final em teste: `b4a45134`** (editor `ac9d8eda`: + iPad legível `23acd260` + liberdade de composição `aae4ef93`).
  - Baterias do editor: **1366 547/547 · 430 547/547**.
  - Android CI, Windows CI e atualizações do Android e do Windows (com vídeo): verdes.
  - **Abertura lenta do iPhone, causa comprovada:** no 695 a 1ª abertura deu "página começou em 42,97 s · editor sozinho 13,30 s". Noutro teste: página 43,52 s, editor 1,99 s.
    - A demora está antes do editor: o simulador frio subindo o processo da página (WebContent).
    - O mesmo app abriu em 10,4 s no 692.
    - **Ambiente, não regressão.** Aquecimento do simulador do iPhone no `ios.yml` (`4b7ade52`), como no iPad; nenhum limite muda.
  - **89b ("só a fita, sem a peça atrás") não reproduz.** Sonda nos toques de fita em 5 modelos, bordas e cantos, a 1366 e 430: 0 de 855 escolhem a fita fora do modo Fita.
    - Controle: com o modo Fita, 855 de 855.
    - **Comportamento correto.**
  - O teste do nicho (`testNichoDaParedeDoLado…`), que o ramo da liberdade quebrava, passa no `aae4ef93` sem mudança no teste: o Code 2 corrigiu o comportamento.
- **iOS CI 696 (`b4a45134`):**
  - iPhone com aquecimento: 1ª abertura 9,21 s (página 5,33 s, editor 3,88 s). A lentidão está resolvida.
  - iPad: bateria completa, 628 testes. As 4 falhas são `testPlanoDeCorteLegivel…SegundoTerco` (2 testes × 2 tentativas): "641" a 0,8 do contorno, com a correção do Code 2 (`23acd260`) junta.
  - O iPhone parou de novo no limite de 75 min do passo, com a bateria incompleta (só o iPad tem 100 min autorizado).
- **CORTE-LEGÍVEL no iPad, causa comprovada e corrigida:** teste `testEtiquetaDeMedida…`, que falha antes; correção `c1682687`.
  - As etiquetas vermelhas de medida das sobras ficavam em y+fs+4 e x+fs+2, conta da fonte do Chromium.
  - Agora usam `max(1, cpMet().AS)`, na posição, na faixa de cima e no espaço reservado pros nomes. No Chromium a conta é idêntica.
  - Plano de corte e sobras: 48/48 a 1366 e a 430. **Falta conferir no iPad real do CI.**
- **Atualização do iOS:**
  - Run 33 (`4c879a79`): verde.
  - Run 34 (`b4a45134`): iPad verde; no iPhone o seletor fechou e o vídeo não chegou ao editor publicado. Instável, causa não comprovada (sem o log do simulador).
  - Run 35: cancelada na fila (sem máquina Mac).

## UNIDADE (25/11): unidade de medida mm/cm nos Ajustes (pedido do Adauto, via Chefe) — Claude 4
- **Pedido:** escolher mm (padrão) ou cm nos Ajustes do app; vale no editor (2D, Medir, campos), lista de peças, plano de corte, documentos impressos e nota nova do caderno. Internamente tudo em mm.
- **Onde:** `editor.html` (script UNIDADE logo depois do de idioma: `UN.num/len/parse/u`, campos de medida com sufixo, rótulo "Cotas em …"); teclado do app (`V/SV`: o teclado mexe no texto do campo, quem lê o `.value` recebe mm); **conversão só na origem** (decisão do Chefe 25/11: nada de converter por padrão de texto, nem no DOM nem na saída do SVG): 129 pontos — dimH/dimV/dimS, cotas `qtx` da vista de frente, cpTxt (dW/dH), medSeg, sobras do plano, totais/vão livre/janelas/eletrodomésticos/pedra/cuba, planta, corte lateral, prévias dos Ajustes, dimf e cabeçalhos "Comp × Larg (un)", chapa/sobras, módulo/parede, gaveta, vão, tamponamento. Nativo: `UnitPref` em `Units.kt` (Android e Windows) e `Units.swift`; `files/unidade.json`; item "Unidade de medida" nos Ajustes das 3 plataformas; `?un=` na URL do editor.
- **Regras:** em cm é o mm com a vírgula andando (695 → 69,5; 634,5 → 63,45), por texto, sem ponto flutuante: alternar quantas vezes quiser não muda nada. Digitar 69,5 ou 69.5 em cm grava 695. Número com #, %, °, R$, "1/1", ×quantidade e número de ordem ("Base 1", "Vão 2") nunca é medida.
- **Caderno:** notas antigas com a unidade delas; nota nova segue os Ajustes, sem escolha = mm (decisão do Adauto; antes nascia em cm). A unidade M do caderno continua.
- **Testes:** bateria `testUNIDADE_*` (5, mais os 3 terços de `testPlanoDeCorteLegivel…EmCm`; o 5º varre o catálogo inteiro em mm e em cm: 0 cota do desenho no número em mm, 0 palavra mudada, 0 nº de peça/litros/%/°/nº de módulos mudado — pegou "912 × 716" antes da correção). Os 5 falham na base `claude/fechamento-code1` porque a função não existe e passam: 69,5/1,5/3,5 e digitado → 695; alternar 20× byte a byte; projeto antigo igual; catálogo inteiro com partsOf/corte/orçamento/DXF idênticos em mm e cm; lista e corte em cm; preço/%/quantidade/nº/nomes iguais. JVM `UnitsTest` (Android e Windows) e XCTest `UnitPrefTests`: conversão, vírgula/ponto, ida e volta 0..100000 mm sem perda, formato do arquivo, padrão mm, arquivo dentro de files/ (backup).
- **Pendências (não convertidas, continuam em mm):** textos de ajuda/notas do painel com número sem unidade (ex.: "Folga… 57 da borda", furação dos puxadores "192 · 288", catálogo de eletrodomésticos com medidas no nome), nomes de peça com número ("engrosso 80"), "MDF 15" (nome do material). As explicações das peças na lista e no corte ganham "mm:" na frente quando a tela está em cm. DXF R12 não tem `$INSUNITS`.
- **Erro meu achado e corrigido no caminho:** uma troca deixou a string do rótulo "lateral … maior" (planta) sem aspas (`SyntaxError` no bloco das paredes, pego pela bateria completa: `errs` 1 em vários testes). Corrigido em `8fb9763`; agora confiro `node --check` em todos os blocos `<script>` depois de cada troca.

## REG12-FILA e MENU-F3 (25/11): 5 falhas na bateria completa do claude/menus-por-tipo (e7f1cb1f), as mesmas a 1366 e a 430 — Code 2
- **Bisseção** (140d2a4b passa tudo):
  - O f94fe1b5 quebra `testMenuDoVaoDoBalcaoDaCozinhaSemQuadroRepetidoELixeiraNaLista` e `testF3MenusNaMesmaOrdemEmTodosOsModulos`.
  - O 7c47847e quebra `testCenarioCompletoDoClienteAoBackupTudoCoerente`, `testProjetoAntigoComMoveisNaParedeEsquerdaAbreIgual` e `testMoverNo3DEncaixaNaParedeAte20mmSoDeCostasSemMexerEmNinguem`. Quebra também `testPainelSolidoNuncaDentroDoMovelNaCozinha` e `testProjetoNaoSomeAoTrocarDeParedeOuAmbienteEHistoricoRestaura`.
- **Causa 1 (f94fe1b5):** o menu de 2 toques do vão era reordenado por tipo de móvel. Isso contraria o F3 (menus na mesma ordem em todo módulo, com a porta no mesmo lugar).
  - **Correção:** a ordem fica a de sempre. O que antes sumia continua em "Mais opções".
- **Causa 2 (7c47847e):** o embrulho do rowJoin desfazia também o que o autoTamp faz quando o draw o chama, na criação e na abertura (`draw.__at`). Esse autoTamp liga o tamponamento E acomoda o mesmo módulo num passo só. Desfazer só a posição deixava o módulo pela metade: tamponamento ligado sem a posição.
  - **Correção:** o embrulho não age dentro do `draw.__at`. Continua valendo no gesto (tirar e pôr tamponamento: `tpDesliga`, caixas tl/tr, largura).
  - **O diagnóstico do e7f1cb1f (opção A) estava incompleto.** O aéreo se mover na criação vem desse autoTamp, que já existia antes da varredura. O e7f1cb1f foi revertido: os 2 testes de painel voltam aos valores originais (1045x870 e 1 painel).
  - **Pendente (decisão do Chefe):** levar a §12 para o autoTamp da criação nos vizinhos. Tem que desfazer tamponamento e posição JUNTOS, como sugestão.
- **Status:** resolvido para as 7 falhas.
## ESP-FAIXA-430, ARQ-CORROMPIDO e B26-ALTURA (Code 3, 25/11, áreas dadas pelo Chefe; ramo `claude/c3-revisao`)
### ESP-FAIXA-430: faixa jateada do espelho LED com falhas de longe (achado do Code 3 na revisão do 4fb5695a)
- **Reproduzir:** 430×900 com densidade 1, `espWallAdd(4)`, `a.x=150`, `__cam(-.5,.12,1.05)`. Varredura radial: 9 de 360 direções sem nenhum pixel aceso da faixa, de dia e à noite, nas 3 qualidades (54 no total).
- **Causa raiz (comprovada):** no `espDraw3`, com faixa (`J_`), o centro espelhado é uma peça separada (`espPts(f,-(J_.off+J_.w))`). Era a única camada do espelho com LED sem `nol=1`. A linha de contorno dela caía exatamente na borda de dentro da faixa e, de longe, apagava a faixa em alguns ângulos. A faixa é jateada no mesmo vidro: essa borda não existe no espelho de verdade.
  - Prova: só com `nol=1` nessa peça, as direções apagadas caem de 9 para 0. Nada mais muda.
- **Correção:** `nol=1` no centro espelhado quando há faixa. O contorno de fora, as medidas, o lugar e a profundidade não mudam.
- **Família:** todas as formas (retangular, redondo/oval, arco), bordas e molduras passam pelo mesmo `espDraw3`. Espelho sem faixa: igual. Os 26 testes de espelho/LED passam a 430 d1, 430x2 e 1366.
- **Teste:** `testFaixaDoEspelhoLedContinuaNasTrezentasESessentaDirecoes`, com varredura radial de 360 direções × 24 vistas e controle (LED desligado = 360 apagadas).
  - Antes: 54 apagadas a 430 d1. Depois: 0 a 430 d1, 430x2 e 1366.
  - Com o ESP-FAIXA de volta (faixa fora do passe GOL): 1217 a 6480 apagadas. A margem saiu de 15/20 do teste de pontos pra mais de mil.
  - O `testFaixaDoEspelhoLedApareceDeLongeEEmAngulo` não mudou.
- **Projeto antigo:** nada é gravado; só o desenho do 3D.

### ARQ-CORROMPIDO: prices.json ilegível gravado por cima sem cópia (P0, achado do Code 3 na revisão do 70f5130)
- **Reproduzir:** `prices.json` com JSON quebrado ou texto que nem é base64, banco do navegador vazio, abrir o editor. O 1º `prSave` grava os padrões por cima. Preços e Meus modelos (`PR.myMods`) ilegíveis somem sem cópia.
- **Causa:** o `prSave` grava o arquivo sem olhar o que está lá. O PRECOS-RESTAURO lê o arquivo, mas, se o `JSON.parse` falha, segue e grava por cima.
- **Correção (camada, sem mexer no caminho do PRECOS-RESTAURO):**
  - `arqCorrCopia(nome, valido)`: arquivo ilegível → cópia como está, pela mesma ponte (`<nome>.corrompido-AAAAMMDD-HHMMSS.json`, conferida byte a byte) e aviso.
  - A mesma cópia não se repete.
  - Se a cópia não grava, `__prBloq` impede gravar o `prices.json` nesta sessão: o arquivo fica intacto e o aviso pede backup.
  - Nunca apaga. Roda na 1ª gravação da sessão.
- **Família:**
  - `projects.json`: já guardava `projects.corrompido.json`, mas calado. Agora avisa, e a checagem ficou em `window.pjsCorrGuard` (mesmo código, chamado na abertura como antes).
  - Meus modelos ficam no `prices.json`: cobertos.
  - **Risco identificado, não mexido (fora das áreas):** `apmodels.json` (eletros com medida própria). Ilegível na abertura, o texto quebrado vai pro banco do navegador e o `JSON.parse` lança dentro do mesmo `try` que restaura as fotos depois (as fotos não voltariam nessa abertura). Gravar um modelo de eletro grava por cima sem cópia.
- **Teste:** `testArquivoIlegivelGuardaCopiaEAvisaAntesDeGravarPorCima`.
  - Antes: cópias 0 e arquivo mexido.
  - Depois: cópia byte a byte e aviso nos 2 tipos de quebra, sem repetir; cópia que falha deixa o arquivo intacto.
  - Backup restaurado (PRECOS-RESTAURO) e uso normal iguais, sem cópia nem aviso. `projects.json`: cópia e aviso.
  - `testBackupRestaurado…` e `testProjetoGravadoPelaVersaoPublicada…` passam iguais.

### B26-ALTURA: peça fora do lugar que ainda encosta de lado (pedido do Chefe, a partir da revisão do Code 3)
- O `testNenhumaPecaDeFabricacaoFicaSoltaNo3D…` (Code 1, sem mudança) confere ligação: peça subida 10 mm que encosta de lado passa.
- Só pela geometria não dá pra saber se ela está fora do lugar: 317 tamponamentos e 4434 portas do catálogo não têm nada embaixo, presos de lado como na montagem de verdade.
- **Teste novo `testCadaPecaNo3DFicaNaAlturaDoPartsOfEmTodoOCatalogo`:** a altura de cada peça de fabricação no 3D (y0/y1) tem que ser a do `partsOf` (topo − y − h / topo − y), com 1,5 mm, em todo o catálogo (138 modelos, 2089 peças).
  - Fora só o que corre por dentro (gaveta, gaveta interna, caixote de gaveta, porta-tempero: o desenho de frente deles não é a posição) e a prateleira inclinada da sapateira.
  - Controle interno: prateleira e tamponamento subidos 10 mm são acusados.
  - Prova no app: editor com o 3D subindo prateleira e tamponamento 10 mm. O teste do Code 1 passa; o novo acusa ("Tamponamento esquerdo 10/10" em todos os balcões).
- **Resultado no catálogo:** nenhuma peça fora da altura. Nenhum defeito pra mandar ao Code 1.
- **Visto e não mexido (risco de identidade, D23):**
  - No aéreo com tamponamento de 30 + cava, o `partsOf` tem "Tamponamento esquerdo#1" (750 × 80) e o 3D tem só as réguas com `pk` "Tamponamento esquerdo (régua)#1/#2". O `pk` da peça não acha caixa no 3D (o "localizar no 3D" do plano de corte pode não achar).
  - Sapateira · aparador e as peças da gaveta interna também não têm caixa 3D com o mesmo `pk`.

## ARQ-CORROMPIDO (2ª parte) e LOC-REGUA (Code 3, 25/11, pedidos do Chefe; ramo `claude/c3-revisao`)
### ARQ-CORROMPIDO, outros arquivos da ponte
- **Varredura dos arquivos que o editor grava pela ponte:**

| Arquivo | Ilegível na leitura | Gravado por cima sem cópia? | Situação |
|---|---|---|---|
| `apmodels.json` (eletros com medida própria) | o texto quebrado ia pro banco do navegador; o `JSON.parse` lançava no mesmo `try` que restaura as fotos | sim, ao salvar um eletro | **corrigido** |
| `hist_<projeto>.json` (histórico de versões) | vira lista vazia | sim, na próxima versão: o histórico inteiro sumia | **corrigido** |
| `trash.json` (lixeira) | `fget` devolve nada: lixeira vazia | sim, no próximo excluir ou restaurar | **corrigido** |
| `guard.json` (senha) | volta pela cópia do navegador | sim | **corrigido** (mesma guarda do `fput`) |
| `cur_<projeto>.json` (recuperação de queda) | pulado | sim, na próxima edição do projeto | **corrigido**: sem a cópia, vai pela gravação inteira |
| `photo_<id>.json` | cada um no seu `try`, pulado | não (só grava a mesma foto de novo) | sem o risco |
| `video_<id>.json` (iOS, `EditorMediaBackup.js`) | cada um no seu `try` | não (id novo; apaga só quando a pessoa apaga o vídeo) | sem o risco |
| notas | gravadas pelo app nativo, fora do editor | — | não verificado (fora do editor) |

- **Reproduzir (antes, f02a19b):**
  - Com o mesmo bloco de abertura, `apmodels.json` quebrado faz a foto não voltar; com ele bom, a foto volta.
  - `hist_` e `trash.json` quebrados: a gravação seguinte grava por cima, sem cópia.
- **Correção:**
  - `arqCorrAntes(nome, valido)`, que usa o `arqCorrCopia`: na 1ª gravação de cada arquivo na sessão, se ele estiver ilegível, guarda uma cópia byte a byte e avisa. Se a cópia não grava, não grava por cima.
  - Ligado em `apSaveModel`, no `store` do histórico, no `fput` (lixeira e senha) e no `svLeve` (`cur_`).
  - A abertura (`window.__arqBoot`, chamada como antes) ficou com um `try` por passo: o `apmodels.json` quebrado não entra no banco do navegador e não impede as fotos.
  - Nunca apaga.
- **Teste:** `testOutrosArquivosIlegiveisGuardamCopiaEFotosVoltam`.
  - Fotos voltam com o `apmodels.json` quebrado.
  - Cópia byte a byte e aviso em eletros, histórico e lixeira.
  - Sem a cópia, o histórico fica intacto (com aviso).
  - Arquivos bons: igual, sem cópia nem aviso.
  - Antes: cópias 0 nos 3.
- `cur_` e `guard.json` passam pelo mesmo ajudante, sem teste próprio.

### LOC-REGUA: localizar no 3D pela chave do partsOf
- **No app real** (plano de corte → tocar a peça → 3D em rosa), a peça é encontrada nos 3 casos:
  - aéreo com tamponamento de 30 + cava: 4 réguas, porque o plano já usa a chave das réguas;
  - Sapateira · aparador: na prateleira inclinada;
  - gaveta interna: na frente.
  - Os dois últimos já eram ligados pelo `hlResolve`.
  - Os 2 caminhos de "mostrar no 3D" (plano ou lista geral, e lista do módulo) acham as 8150 chaves dos 138 modelos.
- **Defeito pela chave do partsOf (a da identidade D23):** o tamponamento que o 3D desenha em réguas não achava caixa. São 48 chaves: aéreos com tamponamento de 30 e cava, aéreo canto cego, fechamento e passagem livre. "Tamponamento esquerdo#1" contra "Tamponamento esquerdo (régua)#1/#2".
- **Correção, só no mapeamento:** no `hlResolve`, a chave do tamponamento sem caixa própria aponta para as réguas dele (`any`). Peças, medidas, corte e o código do D23 não mudam.
- **Teste:** `testLocalizarNo3DAchaTodaPecaDoCatalogoPelosTresCaminhos`, com 11463 chaves (plano, lista do módulo e `partsOf`) nos 138 modelos.
  - Antes: 48 sem caixa. Depois: 0.
  - Exceções, com o motivo no teste: só os registros fora do corte, que não são peça de fabricação. São eles: Vão da torre N, Nicho do forno, do micro-ondas e da geladeira, Decoração e o lado do canto em L com porta articulada.

## DECO-MANUAL: enfeite do 3D só por escolha (pedido do Adauto 25/11, via Chefe; Code 3, ramo `claude/c3-revisao`)
- **Pedido:**
  - Ao pôr prateleira, cabideiro ou porta-temperos, nada de enfeite automático.
  - Projeto de antes continua igual.
  - Opção manual de pôr e tirar em cada componente.
  - Enfeite nunca é peça.
  - Biblioteca de objetos: cada objeto entra e sai um por um.
  - Regra §12: nada que já existe muda sozinho.
- **Inventário (antes):** 37 modelos do catálogo ganhavam enfeite sozinhos no 3D (`deco3`, a partir das entradas "Decoração" do `partsOf`, sem corte, sem 2D e sem valor):
  - `fold`: roupa dobrada em prateleira e maleiro, 100 vezes;
  - `hang`: roupa no cabideiro, 28;
  - `shoes`: sapatos na sapateira, 9;
  - `drawer`: gaveta interna, 5.
  - Só fora da cozinha e do banho, e com "Mostrar decoração no 3D" ligado.
  - **Porta-temperos:** não gera enfeite nenhum, nem automático; o 3D só desenha a estrutura. Pôr enfeite nele exigiria desenho novo: pergunta ao Adauto, não feito.
- **Implementação, só no desenho do 3D (o `partsOf` fica idêntico em JSON):**
  - Cada entrada "Decoração" leva `dsrc`, uma função que devolve o componente (`v.int[k]` ou o nó da torre). O `JSON.stringify` ignora funções.
  - O desenho pergunta ao `decoMostra(m,p)`:
    - "Mostrar decoração no 3D" desligado → nada;
    - `deco=1` → mostra, e `deco=0` → esconde;
    - móvel com marca `dv` ou componente com `dv` → não mostra;
    - sem marca → a regra de antes (fora da cozinha e do banho).
  - Marca de formato `dv=1`, pelo mesmo jeito do `espN` (22/11):
    - o móvel criado a partir desta versão (catálogo, do zero, cópia) leva a marca;
    - num móvel de antes, só o componente novo (prateleira, cabideiro, gaveta, sapateira) leva a marca;
    - ao abrir nada é marcado (a abertura só registra o que existe).
  - Manual: no quadro da parte tocada, "🧺 Enfeite no 3D · Pôr enfeite / Tirar enfeite"; também `window.decoPoe(m, componente, on)`, com desfazer.
  - Na torre por vãos, o botão fica pro menu do vão, área do Code 2 (pedido mandado); a função já está pronta.
- **Prova (sondas s48/deco, Chromium):**
  - 139 projetos do catálogo + cozinha de exemplo + 4 dos backups de referência, gravados no editor de antes (483d83c) e abertos no novo: `partsOf`, corte (`cutGroups` com medidas), enfeite no 3D (caixas do enfeite), orçamento e DXF iguais nos 143.
  - O estado salvo difere só na normalização da abertura (`wing` 0, `amb` {}), que o editor de antes faz igual.
  - Catálogo novo: os 37 modelos nascem sem enfeite, com peças e valores iguais. "Armário livre · montar do zero" depende do móvel criado antes, também no editor de antes.
- **Testes:**
  - `testEnfeiteDo3DSoPorEscolhaNovoSemAntigoIgualPorETirar`:
    - 37 modelos com enfeite: novos 0, de antes 37;
    - peças, corte, orçamento e DXF iguais nos 37, com enfeite automático, sem enfeite e com todos postos à mão;
    - componente novo em móvel de antes nasce sem enfeite e com a marca.
    - Antes: novos 37 e componente com enfeite.
  - `testEnfeiteDo3DPorETirarAMaoComDesfazerSalvarEReabrir`: botão do quadro põe, desfaz, salva e reabre igual, e tira. Antes: sem botão.
  - `testObjetosDaBibliotecaPoeETiraUmPorUm` (17 objetos):
    - nenhum entra sozinho, no catálogo inteiro, no quarto e na cozinha;
    - cada um põe, aparece no 3D, valores iguais, sai pelo 🗑 e some;
    - os 17 juntos: salvar, reabrir, tirar um por um e desfazer.
    - Já passava antes: a biblioteca já era manual e removível um por um. É a prova que faltava, não correção.
- **Não verificado:** com dezenas de `loadState` seguidos no mesmo teste, o desfazer logo depois perdeu o passo (a pilha foi zerada por algo atrasado). Isolado, funciona. Por isso a parte manual tem teste próprio.
## CI-ESTAB (25/11): intermitentes e lentidão do CI (pendência do Chefe) — Claude 4
- **FOCO-3D (app), causa do "chips[1] undefined" do testSoOModulo3DE2D… sob carga.**
  - Causa: 900 ms depois de abrir o 3D, o autodiagnóstico do PEDIDO 45 (wrapper do `open3D`) contava os módulos escondidos de propósito pelo foco "só o módulo" (FOC3) como 3D quebrado. Também rodava com o 3D já fechado. Aí relia o projeto: `loadState` → `limpa` → FOC3/SOLO2 perdidos, e o "✏️ 2D só ele" não fazia nada.
  - Como foi achado: armadilha no `window.FOC3`; a pilha deu `limpa < loadState < setTimeout 900 ms do open3D`.
  - Reproduz sem carga: abrir o 3D e focar ou fechar antes de 0,9 s. Com a CPU 6× mais lenta, 5 de 5 falham.
  - Correção: o diagnóstico só confere o módulo focado e não confere com o 3D fechado. O reparo do 3D quebrado de verdade continua (teste do PEDIDO 45).
  - Teste `testFOCO3D_…`: falha antes, passa depois. Depois da correção: 15 de 15 a 6× e 4 de 4 a 12×.
- **TZ-ID (app), causa do testRebaixoDoTetoComDente intermitente** (bateria 1366 do Code 2, aae4ef93: `esq` veio "2800+600@2600").
  - Causa: o id do rebaixo do teto era relógio + sorteio (0..996). Zonas criadas a poucos ms podiam repetir o id, e o "dente" saía da 1ª zona com aquele id (o dente anterior).
  - Reproduzido com o relógio e o sorteio presos: o mesmo "2800+600@2600", com 2 ids únicos em 4 zonas.
  - Correção: `tzUid()`, igual ao `rpUid()` dos painéis: pula id que já existe.
  - Mesma família: 2 lugares de painel (placa do lado e cópia) ainda usavam relógio + sorteio; agora usam `rpUid()`.
  - Risco identificado, não alterado (sem defeito reproduzido): ids de nível (`L`, relógio%1e9 + sorteio) e da pedra (relógio%1e6). Projeto antigo com id repetido não muda sozinho.
  - Teste `testTZID_…`: falha antes ("2800+600@2600"), passa depois.
- **iOS (lentidão da abertura no CI):** o log do WebKit no run 695 mostra o tempo antes da página começar.
  - Processos levando 14 a 300 s pra lançar e 1186 "Failed to terminate process".
  - Cerca de 27 s parado no WebPrivacy sem listas.
  - O editor sozinho leva de 1 a 2 s.
  - Mudança aprovada pelo Chefe: um armazenamento do WebKit compartilhado e limpo antes de cada teste (`WebKitCompartilhado`, com o teste `testISOLAMENTO_…`) e aquecimento do WebKit medido à parte ("ABERTURA-DIAG WebKit frio"). Os mesmos 20 s na 1ª abertura do editor.

## UNIDADE-2 (25/11): medidas que ainda ficavam em mm, sem unidade, no modo cm (achado do Claude 3 na revisão do pre-final 436ac8f2) — Claude 4
- **Reproduzir:** `?un=cm` (ou `arqueUnidade('cm')`), `loadState(initLimpo());demoScene();draw()`, pedra selecionada.
  - 2D: cotas da pedra `sT`/`sR`/`sL` = 820 e 865; rótulo da cuba "fundo 100 · frente 106"; "frontão N".
  - Lista: cabeçalho "Base 1 · 900 × 820 × 560" e a tabela de ferragens "900 × 820 × 560".
  - 3D: título dos quadros (eletro "616 × 1700 × 691", pedra "2735 × 606", cooktop, cuba, caixa, módulo, paredes/piso), os rótulos de arrastar (largura/altura no 3D, painel, módulo, tamanho) e o texto da parede no 3D.
- **Causa:** pontos de origem que montavam o texto com o número em mm direto (`m.w+' × '+…`), fora do `UN.num/UN.len` da 1ª rodada.
- **Correção (na origem, sem mexer em texto pronto):** `UN.med(t)`, que em mm devolve o mesmo texto e em cm converte e escreve "cm". Onde já havia " mm", `UN.len`. Também o card do catálogo, o rótulo da caixa no 2D, "Encostou…", "Editando só…", Meus modelos e os avisos de cópia, nicho e lava-louças.
- **Em mm nada muda:** o teste confere o texto em mm igual ao de antes.
- **Teste:** `testUNIDADE_CotasDaPedraCubaListaEQuadrosDo3DEmCmEMmIgualAntes`. No 436ac8f2 falha em todos os pontos (ex.: "820 | 865 → 820 | 865"); agora "820 | 865 → 82 | 86,5". Os 6 `testUNIDADE_*` passam a 1366 e a 430.
- **Ficou como está (já tem unidade escrita, em mm):** o relatório de medidas da planta (`cmmm`, "… mm") e a nota do rebaixo do perfil na lista. Não convertidos.
- **2ª parte (Claude 3: o "3384" era o campo "Da parede esquerda" do quadro do eletro):** os campos dos quadros do 3D (eletro, pedra, cuba, caixa, módulo, peça, LED) não têm `<label>` (o rótulo é um `<span>`), então a camada UN não os via como medida. Na origem: `UN.lab(rótulo)` põe o rótulo no campo (`data-lab`) e `UN.rot` faz o "(mm)" do texto seguir os Ajustes. Em cm o eletro mostra 61,6 · 170 · 69,1 · 298,4 · 0, o código continua lendo 616 · 1700 · 691 · 2984 · 0, e digitar 61,5 na pedra grava 615. Mesmo teste, que falha no 436ac8f2.

## TOQUE-2X (25/11): `testNo3DDuplicarPecaEDoisToquesNoPuxadorReposicionaTodos` intermitente (bateria completa do pre-final 436ac8f2, 1366) — Claude 4
- **Achado:** falhou 1 vez na bateria a 1366 (botao false, dup 1). Repetido sozinho: pre-final 1/2 e depois 4/4 falhando com as 2 baterias rodando; 5/5 ok com a máquina livre. No fechamento-code1 (base) também falha: 2/5. **Não é da integração.**
- **Causa (comprovada):** o app conta o duplo toque pelo `e.timeStamp` (no aparelho é a hora do toque), com limite de 420 ms. O teste só criava o 2º toque depois que o 1º acabava de rodar (≈170–250 ms medidos; mais com a máquina carregada), então o `timeStamp` do 2º passava de 420 ms. Os toques do teste ficavam 236–275 ms separados, não os 80 pretendidos.
  - Prova: com o 1º toque preso 450 ms de propósito, o teste antigo dá exatamente a falha (botao false, dup 1) e o novo passa. Controle: com 500 ms entre os toques, o novo continua falhando (não é duplo toque).
- **Correção (só no teste, expectativas iguais):** os 2 toques nascem com 80 ms de diferença, como o dedo, e depois são entregues. O mesmo em `testNo3DDuplicarQualquerPecaViraPecaLivre` e `testConchaDaGavetaInverterEMoverSoElas`, que usam o mesmo toque duplo. Nenhum limite muda.
- **Validação:** 3/3 a 1366 e a 430; 5/5 no fechamento-code1, onde o antigo falhava 2/5. O app não mudou.

## SOOID (25/11): `testIdentidadeUnica…` falhava em "abrir o projeto antigo só soma o id" (opção a do Chefe; passou do Code 1 pro Claude 4) — Claude 4
- **Causa:** a comparação via `wing` ausente (projeto antigo) contra `wing: 0` (o `loadState` põe 0 no módulo sem parede), nos módulos e no `m`. Antes o reparo do 3D de 900 ms relia o projeto e normalizava os dois lados. O FOCO-3D tirou esse reparo espúrio.
- **Correção (só no teste, só nesse campo, com comentário):** na comparação do `soOId`, `wing` ausente = 0. `loadState` não muda.
- **Prova pedida pelo Chefe:** no mesmo cenário, o projeto antigo aberto e o original fabricam igual: peças (`partsOf`), corte (`cutLines`), orçamento (`budget` tot/venda) e DXF (`dxfPecas`), sem os ids. Controle: 10 mm a mais num módulo muda a comparação.
- **Validação:** passa a 1366 e a 430.

## CORTE-PRIORIDADE (25/11): peça sem identificação no plano com a métrica do iPad (achado do Claude 3 no 47324009; vem do c1682687) — Claude 4
- **Reproduzir:** `window.__cpMet={AS:1.16,DS:.30}` (a métrica do iPad), "Guarda-roupa de sala 2 vãos (cabideiro + prateleiras)" sozinho, plano de corte. A régua espaçadora 815 × 30 #2 fica sem texto e sem callout. `…TerceiroTerco` e `…TerceiroTercoEmCm` falham, a 1366 e a 430.
- **Causa:** a etiqueta de medida da sobra ("161") cresce com a subida real da fonte (c1682687, certo pra não passar do contorno) e entra como obstáculo no `cpCallouts`. Sem outro lugar, a régua não ganha callout. Além disso, o desenho e o `cpCallouts` chamavam `cpMet()` cada um por si, e as caixas da etiqueta eram calculadas duas vezes.
- **Correção (pedido do Chefe):**
  - Um retrato só da métrica por chapa (`MT_`), usado pelas etiquetas das sobras, pelo `cpTxt` e pelo `cpCallouts`.
  - As etiquetas das sobras viram lista (`SOB_`, com a caixa de cada uma) e entram no lugar delas no fim. O `cpCallouts` usa essas mesmas caixas.
  - **Prioridade:** a identificação da peça é obrigatória. Se o callout não acha lugar, procura de novo sem as etiquetas das sobras e tira só a que ficaria embaixo dele.
- **Sem conflito nada muda:** com a métrica normal, o SVG do plano das 24 cenas do catálogo inteiro (903 etiquetas, 38 callouts) é idêntico byte a byte ao de antes. Com a métrica do iPad também, exceto o único caso de conflito, onde sai só a etiqueta "161". O segundo terço (o 641 × 125) dá o mesmo SVG antes e depois nas duas métricas.
- **Testes:**
  - `testCORTEPRIORIDADE_PecaSempreIdentificadaEtiquetaDaSobraCedeLugarComMetricaDoIPad`: antes "sem identificação 1 (Caixote · régua espaçadora 30 · 815 × 30)"; agora 0, sem callout em cima de etiqueta.
  - Os 6 terços passam a 1366 e a 430, com a métrica normal e com a do iPad forçada.
  - Os testes de corte, sobra e chapa passam.


## REG12-CRIACAO (25/11): o que a bateria achou no caminho — Code 2
- **1ª versão (6d269a40), revertendo a cada desenho:** a bateria completa deu 7 falhas, as mesmas a 1366 e a 430. Duas eram defeito de verdade:
  - **Módulo do catálogo recusado:** ao pôr um módulo encostado, o tamponamento da junta passa do existente pro novo. Com o existente voltando, os dois tamponamentos se sobrepunham e o `modGuard` tirava o novo ("Não tem espaço livre…").
  - **Artefatos das várias passadas de desenho de uma mesma criação:** o novo andava 30 mm pra dentro do tamponamento do vizinho, e a sugestão não dava o de antes.
- **Correção (desenho novo):**
  - A criação roda igual e a comparação é feita UMA vez, no fim da ação (`atInicio`/`atFim`), só nos campos de posição, largura e tamponamento, e só em ação que criou módulo.
  - O S.m nunca volta, e o novo se acomoda se ficar entrando no vizinho.
  - A sugestão guarda o estado final de cada módulo e o toque volta exatamente ele.
  - O `loadState` zera a ação.
- **Testes:**
  - Os 29 relacionados passam a 1366.
  - A s45 dá igual à da candidata.
  - Os testes que criavam passo a passo e esperavam o vizinho ajustado tocam na sugestão e conferem os mesmos valores: desfazer/refazer, valores das chapas, mão de obra, fechamento até o teto, "Usar N mm", peças livres e os 9 de tamponamento.
- **Correção na causa (c006b9d9; decisão do Chefe 25/11):** o "desfaz no fim da ação" (a348ee31) foi trocado pela proposta calculada numa cópia. Nada é escrito nos existentes durante a criação; o espião no `testReg12…` prova.
- **RISCO registrado (não corrigido, a pedido do Chefe):** num redesenho comum, módulo que a PESSOA pôs fora do lugar válido fica onde está, mas pelo padrão escreve-e-desfaz:
  - `confineAll` (editor.html ~1297, pelo embrulho ~13428) escreve x (ex.: 3900→3265);
  - `roomClamp` (~3231) escreve b (ex.: 2100→1950);
  - o `guarda` (~13110–13114) devolve os dois.

  Se algum caminho chamar `confineAll`/`roomClamp` fora do `guarda`, a mudança fica.

## QUEDA-PARALELO (25/11): as quedas do app de teste no iOS ("Restarting after…") — causa comprovada pelo RECURSO-DIAG do iOS 701 — Claude 4
- **Descartado com medida:**
  - harness: WKWebView vivos 0 em todo teste, 0 de 503 criados;
  - vazamento no app de teste: memória de 69 a 84 MB a bateria toda;
  - acúmulo de processos: 1 WebContent, às vezes 2.
- **Causa:** o passo do iPhone tem 75 min e acaba por tempo (701: 22:53:49), mas o `xcodebuild` do iPhone **não morre** e continua rodando junto com o iPad. São dois simuladores, dois apps de teste e WebContent de até 1 GB no mesmo Mac.
  - O Mac troca memória com o disco: o amostrador, que dorme 60 s, atrasa para 74–133 s, e a memória residente de todos os processos cai a quase nada.
  - O teste do momento passa de 120 s e o Xcode reinicia o app.
  - As 2 quedas do 701 (≈22:58 e 23:14) e as do 699 (21:06 e 21:24) estão dentro dessa sobreposição. O `testTamanhoDoModuloInteiroNo3DAoVivo…` leva 3,5–11 s em toda execução e levou 167 s só nessa janela.
- **Correção (CI, nenhum limite muda):** antes do iPad, o `ios.yml` encerra o `xcodebuild` e o amostrador que sobraram do iPhone, desliga os simuladores ligados e avisa quando isso aconteceu.
- **Pendente (decisão do Chefe):** a bateria do iPhone não cabe nos 75 min do passo, então ele sai incompleto. O iPad tem 100 min.
- **BATERIA-2-PASSOS (decisão do Chefe 25/11: não aumentar o passo do iPhone, nenhum limite muda):**
  - O iPhone roda em 2 passos, A e B, com os mesmos 75 min e a mesma tolerância por teste. O B usa `test-without-building` e encerra o que sobrou do A antes de começar.
  - `ios/scripts/metade_testes.py` divide o `EditorWebKitTests` ao meio pela lista do código. As outras classes ficam no A, e a SubscriptionTests segue no passo dela.
  - Prova da contagem: 669 testes = A 376 + B 293, sem repetir. Contra o log do 701, nenhum teste que rodou fica fora da lista, e os 5 que faltam no 701 são os criados depois dele. O passo B imprime "começaram X de 669".
  - O iPad virou job próprio (outro Mac, os mesmos 100 min), então os 2 simuladores nunca ficam juntos. Os resultados vão pra `ci/ios-resultados-<ramo>-ipad`.

## ATU-IOS-37 (26/11): atualização do iOS falhou no iPad (iOS-atualização 37, 7cf195eb) — Claude 4
- **No iPhone passou tudo:** projetos, notas e fotos iguais; o vídeo da versão publicada voltou igual byte a byte e tocou no editor novo. No iPad passou o "backup rico".
- **Falha 1, iPad, "backup referência":** "Exceeded timeout of 90 seconds… editor aberto pelo esquema do app". Era a 1ª abertura do editor no iPad, com o WebKit frio; depois ele abriu e conferiu tudo igual. O 2º teste do iPad, logo depois, abriu em 28 s.
  - É o mesmo WebKit frio já tratado no `EditorWebKitTests`.
  - Correção: `WebKitCompartilhado.aquece(store:rotulo:)` aquece o armazenamento do próprio teste antes de abrir. Não apaga dados; só lê a lista e abre about:blank. Nenhum limite muda.
- **Falha 2, iPad, vídeo:** o roteiro que grava o vídeo **na versão publicada** caiu antes da versão nova entrar. Com o seletor de fotos aberto, listar os botões da página passou do tempo da consulta do XCUITest (176 s).
  - Correção (11ª rodada do roteiro): os botões da página são lidos antes de abrir o seletor, com a página parada.

## CPMET-IPAD (26/11): o "641" do caixote 641×125 encostava no contorno no iPad (…SegundoTerco, iOS 694/697/701/704) — Claude 4
- **Medido:** no iPad o `cpMet` mediu (`ok:2`) e deu 0,95/0,26, mas no plano a caixa do "641" (fonte 28,5, chapa de 2810 mostrada em 398 px, ~4 px na tela) sobe 1,15.
- **1ª tentativa (a532a142, revertida):** medir também a 40 e a 16 px e usar a maior pra tudo.
  - No Chromium a escala pequena também cresce (1,00/0,30) e o plano mudou: o Claude 3 achou o nome "Lateral gaveta" saindo de 6 peças.
  - Eu achei a porta 390×2300 da cozinha de exemplo sem identificação nenhuma e a do Aparador só com "#20". O mesmo acontece com a métrica do iPad forçada (1,16).
  - Inflar o espaço reservado do layout piora.
- **Correção (CPMET-IPAD):**
  - O espaço reservado continua o de sempre (AS/DS a 400 px).
  - **Só no iPad** (WebKit em modo computador: `Macintosh` + toque) o `cpMet` mede também a 40 e a 16 px (ASr/DSr), e o texto da peça só centraliza a linha de base com essa medida. A caixa real fica no meio do espaço reservado, em vez de deslocada pra cima até o contorno.
- **Fora do iPad, o plano é idêntico ao do 71915d90**: SVG do catálogo inteiro (24 cenas) igual byte a byte, métrica 0,95/0,26, 38 callouts.
- **iPad simulado no Chromium** (agente de navegador do iPad + toque; ASr 1,00/DSr 0,30):
  - os 61 testes de corte passam a 1366 e a 430;
  - as portas do Aparador e da cozinha de exemplo mantêm "497 × 330 #20 Porta" e "2300 × 390 #22 Porta".
  A medida real do iPad (1,15) só se confere no iOS CI.
- **iOS 706 (7dcd8b3e):** só centralizar a linha de base não bastou. O iPad mediu ASr 1,13 / DSr 0,26 (a subida cresce, a descida não), e os 6 terços falharam com o texto empurrado pra baixo.
- **Correção final:**
  - **CPMET-IPAD:** no iPad o plano usa a medida em escala pequena (como o fallback 1,16/0,30 do c624f1c6, que passa os terços). Fora do iPad nada muda.
  - **ID-SEMPRE** (regra do Chefe, "a identificação da peça nunca some"): toda peça que fica sem texto e sem callout ganha "medida #n" ou "#n" num lugar livre dentro dela, sem bater em furo nem linha. Na métrica do iPad, as portas 290/326×2300 do "2P c/ Cab" ficavam sem nada.
- **Validação no Chromium:**
  - os 61 testes de corte passam a 1366 e a 430, e a 1366 com o iPad simulado;
  - com a medida do iPad forçada (1,13/0,26), os 8 de legibilidade passam a 1032×1376 e a 430;
  - peças sem "#n" no catálogo com a métrica do iPad: 16 → 12, menos que as 14 da métrica normal.

## NOME-IPAD (26/11): com a métrica do iPad, nomes de peça sumiam do plano de corte (achado do Claude 3 no 955db9b0) — Claude 4
- **Erro:** com o agente de navegador do iPad, "Lateral gaveta" sumia no Gaveteiro 3 gavetas e no Balcão porta + gavetas. A Porta 497×330 do Aparador suspenso ficava só "#20" (antes "497 × 330 #20 Porta"). Regra do Chefe: "Se o nome não couber dentro da peça, ele vai junto no callout ou abreviado de forma legível. Nunca some".
- **Causa raiz:** `cpTxt` (editor.html) ficava com o 1º tamanho em que medidas e "#n" cabiam, mesmo sem lugar pro nome.
  - Com a subida maior do iPad, esse tamanho não deixava espaço pro nome.
  - Na faixa estreita, a linha com o nome batia nas dobradiças no tamanho máximo e caía direto pra só "#n".
  - O callout (`cpCallouts`) levava só "#n medida".
- **Correção (só no iPad, marcada por `cpMet().ip`, que só existe quando a métrica em escala pequena do iPad é aplicada):**
  - no bloco "completo", se o nome não cabe, tenta os tamanhos menores (até 12, o mínimo legível) e só fica sem nome se nenhum servir;
  - na faixa estreita, a linha com o nome tenta os tamanhos menores antes das sem nome;
  - no callout, tenta "#n medida · nome" e, se não couber, o de antes.
- **Fora do iPad (Chromium, Android, Windows):** o mesmo plano do 955db9b0, byte a byte (24 cenas, hash rikh02). A única diferença em relação ao 71915d90 é o ganho do ID-SEMPRE: duas peças 2300×326 que não tinham texto ganharam "2300×326 #9". As posições das peças são idênticas.
- **Validação (Chromium, 24 cenas, 3098 peças):**
  - nomes na métrica normal: 2743, igual ao 71915d90;
  - com o iPad simulado: 2826, contra 2743 no 71915d90 e 2817 no 955db9b0;
  - peças que perdem o nome em relação ao 71915d90: 0, tanto no normal quanto no iPad.
- **Teste novo:** `testNOMEIPAD_ComAMetricaDoIPadOsNomesDasPecasNaoSomem` (métrica 1,00/0,30 e 1,13/0,30 com `ip`). No 955db9b0 falha: 246 com nome e "Lateral de gaveta" perdida. Com a correção: 271, sem perda.
- **iOS 708 (d8f36ead): o iPad falhou em 3 testes.** O iPhone passou nos passos A e B.
  - **1 e 2.** "furo dobradiça" em cima de "705" (Balcão 2 portas) e "roldana" em cima de "906" (porta de correr), nos terços 1 e 2 (mm e cm).
    - **Causa:** o `cpObs` calcula as caixas que a medida precisa evitar. Para os textos do desenho, ele usava a métrica fixa do Chromium: subida 0,95 e ±0,62 no texto centralizado. Mesmo no Chromium, o rótulo centralizado mede 0,65 para cima e 0,48 para baixo. No iPad a fonte sobe 1,13, e com os nomes em letra menor a medida passou a caber justo no espaço que, pela conta errada, estava livre.
    - **Correção (só no iPad, `ip`):** o `cpMet` mede também a subida e a descida do texto centralizado (MU/MD) nas mesmas escalas pequenas. O `cpObs` recebe a métrica da chapa e usa AS/DS/MU/MD. Fora do iPad, continua 0,95 e ±0,62 (SVG do Chromium igual, hash rikh02).
    - **Teste novo:** `testNOMEIPAD_RotuloDeFuroERoldanaNaoFicaEmCimaDaMedidaNoIPad`, com as caixas calculadas na métrica do iPad. No d8f36ead falha: 705, 906 nas 2 portas e 8 na cena de exemplo. Com a correção: 0.
  - **3.** `testCORTEPRIORIDADE…`, cenário "normal": no iPad deu 23 etiquetas de sobra, quando o esperado eram 25.
    - **Causa:** o cenário apagava a métrica forçada, e no iPad a medida real já é a do iPad, então ele não era o "normal".
    - **Correção:** a normal passa a ser forçada em 0,95/0,26, com comentário no teste. Entrou um cenário próprio para a métrica do iPad medida (1,13/0,26 com `ip`), que dá os mesmos 23 do iPad real, com identificação 0 e callout em cima de etiqueta 0.

## ETAPA 2 · item 21 (Adauto 26/11): bases unidas sozinhas ao encostar módulos — Code 2
- **Erro:** dois ou mais módulos criados separados e encostados ficavam com a base inferior, o rodapé (frente e trás), a travessa da frente ("régua corrida") e a moldura UNIDOS sozinhos numa peça só (corte, lista, orçamento e 3D).
- **Causa:** três mecanismos juntavam por geometria (folga ≤ 1 mm, sem tamponamento entre os módulos, mesma profundidade e altura):
  - `moldRuns` (mold/base) e o embrulho do rodapé (~5465);
  - `lrRows` (travessa e rodapé em fileira e no L);
  - o corte, a lista e o 3D, que seguiam esses grupos (`baseRunOf`/`rodRunOf`/`rodSkip`/`cutGroups`).
- **Auditoria:** o catálogo inteiro, dois de cada modelo encostados contra afastados. Antes, 74 de 99 modelos uniam peças sozinhos; depois, 0 de 99.
- **Correção (na causa):** `unPode(p,m,key)` em todos os mecanismos.
  - Só une se os dois módulos tiverem a mesma marca manual `une` (item 2, "Unir": base inferior e rodapé, até 2700 mm, divide acima). Separar e desfazer funcionam.
  - Ou se os dois forem de projeto antigo (sem `unV`, vindos do arquivo): esses ficam como estavam.
  - Módulo novo ganha `unV=1` e nunca une sozinho.
  - Projeto antigo com peça unida: aviso "Separar as peças" na barra e na Estrutura, com desfazer.
- **Testes:**
  - novo: `testEtapa2BasesNaoSeUnemSozinhasUnirESepararManualEProjetoAntigo`, que falha antes e passa depois;
  - 6 testes antigos que esperavam a união automática agora unem pela opção manual e conferem os MESMOS valores;
  - 67/67 testes relacionados passam a 1366 e a 430.
- **Evidência:** `engenharia/diagnosticos/etapa2/code2/i21_corte_{antes,depois}.png`.

## ETAPA 2 · itens 22, 32, 33 e 34 (Adauto 27/11): "adicionar a travessa" sobe a tela e não põe nada; travessa trocava o teto — Code 2
- **Sintomas:**
  - Tocar em "Travessa frontal" no aéreo ou no armário alto não punha peça nenhuma e a caixa voltava vazia.
  - No balcão, ligar a travessa tirava o teto, subia as laterais 15 mm e crescia as portas (650 → 705).
  - O painel pulava (1039 → 190) e o controle tocado saía da tela.
- **Causa:**
  - A caixinha antiga era "travessa NO LUGAR do teto" (`m.trav`). No aéreo e no alto, `sanBase` desfazia na hora, pela regra "sempre tem base em cima".
  - O redesenho do painel não guardava a rolagem. Depois, o scroll anchoring do navegador e os blocos que outros embrulhos põem acima do controle mexiam na posição.
- **Correção (na causa):**
  - Marcas independentes `travT`, `travOff`, `tetoAdd` e `tetoOff`, aplicadas num embrulho do `partsOf`. A lista, o 3D, o corte, o DXF e o orçamento usam a mesma peça.
  - Caixinhas novas `data-tt`, com tratador próprio antes do tratador antigo do `data-rc`.
  - `sanBase` e a geometria antiga não mudaram.
  - Painel: `overflow-anchor:none` e ajuste ao controle tocado, depois de todos os embrulhos.
- **Conferência:**
  - Catálogo inteiro: 266 trocas, todas mexem só na própria peça e voltam iguais, sem sobreposição nova no 3D.
  - 6 modelos com gaveta no lugar recusam, com o motivo.
  - Todos os controles da Estrutura de 5 tipos de módulo, a 1366 e a 430.
- **Teste:** `testEtapa2TravessaETetoIndependentesSoAPropriaPecaTelaNaoPula`, que falha antes (não existe a caixinha nova; no aéreo, nenhuma peça) e passa depois.
- **Escapou da entrega do item 21 (a74b6387), achado agora pela bateria completa e pelo Claude 3:**
  - **Bug real: encaixar no 3D mudava o vizinho.**
    - Causa: `__mv3.encaixa` chama `draw()`, e o tamponamento automático tirava o tamponamento DO VIZINHO na junta (fere a REG12).
    - Antes, a base unida fazia a colisão aparecer e o encaixe era recusado antes disso. Sem a união, a peça do vizinho sumia e a colisão também.
    - Correção: no encaixe, os outros módulos voltam exatamente como estavam antes da conferência de colisão. Só o móvel encaixado muda.
    - Teste: `testMoverNo3DEncaixaNaParedeAte20mmSoDeCostasSemMexerEmNinguem` (sem mudança).
  - **10 testes montavam projeto com módulos encostados e contavam peças unidas pela regra antiga.** Passam em 02c69024 e falham em a74b6387. Na época rodei só os 67 relacionados; o certo era a bateria completa. Ajustes, sem afrouxar nenhuma conferência:
    - unem pela opção manual "Unir" e conferem os MESMOS valores: `testEstruturaAfastamento…`, `testTamponamentoAutomatico…` e `testCenarioCompleto…`;
    - volta como projeto antigo (a travessa corrida só existe no projeto antigo) e confere o mesmo: `testValoresCobra…`;
    - `testPlanoDeCortePecaBranca…`: a travessa corrida em cor virou 2 travessas, porque o "Unir" junta só base e rodapé. Valores novos, com comentário;
    - contagens novas, com o valor antigo no comentário: `testMedidaDePeca…`, `testPlanoDeCorteTodaPeca…`, `testFASE5_EtiquetaDoDxf…` e `testNOMEIPAD_ComAMetrica…`. As conferências de qualidade (0 problemas, 0 sobreposições, nenhum nome perdido) continuam iguais;
    - seção nova "Bases unidas" (item 2): `testEdicaoAmbiente3D…` e `testSetinhaDoTitulo…`.
  - Desta vez, bateria completa nas duas larguras antes de entregar.
## DOB-METAL (ETAPA 2 item 3, R3, 26/11): dobradiça na cor da porta — Claude 3
- **Módulo:** 3D, todas as portas com dobradiça de caneco (balcão, aéreo, torre, guarda-roupa) e o basculante.
- **Reproduzir:** pintar a porta com a ferramenta Pintar (madeira com textura) e abrir a porta no 3D. Calço, braço, caneco e parafusos saem na madeira da porta.
- **Causa raiz:** `hinges3`/`basHw3_` desenham a ferragem com o nome e a chave da porta (`CURN`/`CURK` = "N:Porta", `Porta#k`). Depois, o passo de pintura do 3D (`build_pc`, `pcOf`/`modMatId`) troca a cor e põe a textura (`mid`) em toda caixa com essa chave.
- **Correção:** toda caixa criada por `hinges3`/`basHw3_` ganha a marca `ferr`, e o passo de pintura pula as caixas `ferr`. As cores metálicas que o desenho já tinha ficam. Geometria, furação, lista, corte e DXF ficam iguais.
- **Família conferida:** balcão e aéreo, com a porta fechada e aberta: nenhuma caixa da dobradiça dentro de lateral, tampo ou base.
- **Teste:** `testE2ITEM3_DobradicaMetalicaNaoPegaACorDaPortaENaoAtravessa`. No 3174dbd8 dá "metal false · sem textura false"; agora passa.

## CANTO-165 (ETAPA 2 item 5, pedido do Adauto 26/11): portas do canto paravam em 90° sem obstáculo e abriam juntas — Claude 3
- **Módulo:** 3D, canto em L (baixo, aéreo, guarda-roupa; esquerdo e direito) e canto cego (balcão e aéreo; na esquerda e na direita).
- **Reproduzir:** canto em L com um vizinho faceado ao lado: a folha do fundo parava em 90°. Abrir só a folha do lado também abria a do fundo. A porta do canto cego abria só 90°.
- **Causa raiz:** `cnAng_` tratava qualquer vizinho encostado como obstáculo, mesmo faceado. O `partsOf` do canto marcava a folha do fundo aberta quando só a do lado (`od[1]`) estava aberta. A porta do canto cego usava o 90° fixo da porta comum.
- **Correção:**
  - `cnObs_` e `cgObs` listam só o que sai de fato para a frente da face das portas: tamponamento com avanço > 16,5 mm, vizinho mais fundo, tamponamento do vizinho que avança e puxador de barra do vizinho.
  - Sem obstáculo a abertura é 165°. Com obstáculo é 90°, e a folha do lado fica no limite que já existia, com aviso técnico (`ambMsg`) dizendo o quê e quanto, uma vez por mudança.
  - Cada folha abre sozinha (`od[0]` só para a do fundo). A do lado só espera a do fundo quando as duas estão abrindo juntas (aí uma cruza a outra).
  - Os botões de ângulo do canto e do canto cego são 90, 120 e 165. Corte, lista e 2D ficam iguais.
- **Observação:** o tamponamento automático da ponta tem `tpAv` 25, ou seja, avança 9 mm na frente da porta. Com ele a porta para em 90° com aviso, o que é correto pelo pedido. Faceado (`tpAv` 16), abre 165°.
- **Testes:**
  - novo `testE2ITEM5_PortasDoCantoAbrem165EmLECegoEsquerdaEDireita`: no 3174dbd8 dá "0 de 6" e o canto cego falha; agora passa;
  - ajustado `testPortasDeCantoRobocop…`: a folha do lado abre sozinha, com comentário do pedido;
  - `testArmarioDeCantoFolga…`: as duas juntas continuam em ordem, bateu 0;
  - `testFitaDeTopo…`: o filtro da porta tira a dobradiça (`ferr`, item 3).

## V1-FORNO (ETAPA 2 · V1, vídeo do Adauto 26/11): porta do forno embutido no balcão "atravessando" — Claude 3 · NÃO REPRODUZIDO
- **Módulo:** 3D, balcão com forno embutido (embaixo do cooktop), entre dois balcões.
- **O que foi conferido (Chromium):**
  - a frente fechada nasce em cima da base (frente y 137, pé da lateral 115);
  - porta a meio e toda aberta em 20 cenas: base, tamponamento com engrosso que avança 40, vizinho mais fundo (650), pedra/cooktop, vizinhos com a porta aberta e as 15 medidas de nicho dos fornos do catálogo;
  - 0 cruzamentos com lateral, base, rodapé, tamponamento, pedra ou porta do vizinho.
- **Leitura da referência:** o "y 97" anotado antes é a porta toda aberta, deitada na frente do rodapé (z > 596), e não a frente fechada. Nos quadros do vídeo, a porta aberta fica na altura da borda de baixo das portas vizinhas, 15 mm na frente delas, e de perto parece cruzar.
- **Correção:** nenhuma no código, porque o defeito não se reproduziu. Não foi feita mudança "por via das dúvidas".
- **Teste de proteção:** `testE2V1_PortaDoFornoNoBalcaoNaoCruzaNadaNasVariantes`.
- **Pendente:** conferir em aparelho real (iPad, acabamento realista) com o projeto do vídeo.

## MOV-23 (ETAPA 2 item 23, PRIORIDADE, pedido do Adauto 27/11): movimentos contrários com parede espelhada — Claude 3
- **Pedido:** mover para a direita vai para a direita de quem olha, em todas as paredes. O espelho não inverte a coordenada real. Conferir arrasto, posição, rotação, vincular/desvincular, edição de peças e salvar/reabrir.
- **Matriz conferida (Chromium), fundo / esquerda espelhada / direita:**

| Comando | Antes (3174dbd8) | Depois |
|---|---|---|
| Arrasto no 2D | certo nas 3 (tela e 3D) | certo (teste de proteção) |
| Mover no 3D (segurar e arrastar), móvel da parede do lado | **pulava para a parede do fundo e andava contra o dedo** (E: dedo ← → móvel →; D: dedo → → móvel ←) | fica na parede, nunca anda contra o dedo |
| Peça livre: campo "Da esquerda do módulo", móvel virado (`espE`) da parede esquerda | **30 ficava à direita de quem olha** | 30 fica à esquerda (mostra e recebe a partir da esquerda de quem olha; dados iguais) |
| Peça de parede (prateleira, painel, ripado) na parede esquerda: "Da esquerda da parede" | **maior ia para a esquerda de quem olha** (x conta do canto do fundo) | rótulo "Da parede do fundo", como janela/porta das laterais (dados iguais) |
| Desvincular | mesmo trecho, gaveta do mesmo lado, 3 paredes | igual |
| Salvar e reabrir | igual | igual |
| "Só ele no 2D" | espelhado e coerente com a sala e o 3D | igual |
| Setas ◀▶▲▼ dos itens da pedra | planta (vista de cima), rótulos "Pro fundo"/"Pra frente": coerentes | igual |
| Móvel livre (girado) e paredes criadas no 3D | arrasto pelo chão (`lvTenta` com dx/dz do chão): segue o dedo por construção | igual |

- **Causas:**
  1. Arrasto do 3D na parede do lado: o deslocamento `wo` (chão embaixo do dedo − começo do móvel) era preso entre 0 e a largura. Com o dedo no corpo do móvel, o chão embaixo dele fica atrás do móvel, o `wo` virava 0, e no 1º movimento o móvel saltava para esse ponto e passava do canto (`Z < wingStart−80`), indo para a parede do fundo. Correção: `wo` real, sem prender, e a volta para o fundo só quando o **móvel** passa do canto.
  2. O bloco PAREDE-ESQ-NOVO vira os dados do móvel da parede esquerda (`espE`), mas o campo da peça livre (`valDe` / `change` de `data-empk`) lia o x cru. Correção: no `espE` o campo converte (`m.w − x − largura`); a largura cresce para a direita de quem olha.
  3. Peça de parede com `wall:'e'` guarda x a partir do canto do fundo. Correção: rótulo `rpXLbl` em `pratEdit`, painel (aba 8), campos do 3D e etiqueta do arrasto.
- **Teste:** `testE2ITEM23_MovimentoSegueQuemOlhaEmTodasAsParedes`. No 3174dbd8 falha em a3d (pulou para o fundo), peca (direita de quem olha) e rp (rótulo); agora passa.
- **Riscos identificados (não corrigidos):**
  - Na vista 2D da parede esquerda aparece o painel/prateleira da parede do FUNDO (sem `wall`), espelhado junto. É anterior e fica para decisão.
  - Lista/corte mantêm os nomes guardados (decisão de 18/11, chave da marca ✓ cortada).
- **Pendente:** aparelho real (iPhone/iPad com toque).

## ESP-VIDRO (ETAPA 2 item 1, Chefe 26/11): vidro, bisotê/lapidação, reflexo e aro do botão — Claude 3
- **Pedido:** melhorar o vidro, a borda (lapidação/bisotê visível), o reflexo e o aro do botão sem perder desempenho, com antes/depois.
- **Mudança (só desenho do 3D):**
  - shader 12/13: tom de vidro na face, brilho diagonal suave e refração do bisotê 0,006 → 0,010, sem passada nova;
  - faces do bisotê com fatores [1,1, 0,93, 0,8, 0,7] (antes [1,16, 1,07, 0,98, 0,9]) e lapidação [1,08, 0,8] (antes [1,1, 0,96]): antes a 1ª face estourava no branco;
  - botão: borda escura, anel cromado, lábio e centro (antes anel cinza e centro).
- **Não muda:** projeto, peças, corte, orçamento e DXF.
- **Desempenho:** render 2,2 ms → 2,4–2,8 ms no mesmo cenário (variação da medição; só 2 discos a mais por espelho com LED).
- **Teste:** `testE2ITEM1_EspelhoVidroBisoteEAroDoBotaoMelhores`. No 37ad1152 falha (contraste 0,26/0,14, 2 discos, sem shader); agora passa.
- **Print:** `tools/sondas/etapa2_c3/item1_vidro_bisote_aro_antes_depois.png`.

## CRUZA-3D-ID (achado do Code 1, 27/11; correção Claude 3, 28/11): peça desenhada no 3D com a chave de outra peça
- **Erro:** a peça é cortada certa, mas no 3D aparece com a identidade de outra peça. Tocar nela na lista não acendia a própria peça no 3D.
  - Gaveta interna (2 modelos do catálogo, todas as gavetas): lateral, contra-frente/traseira e fundo de 6 eram um bloco só, 520 × 188,5 × 445, com a chave da `Gaveta interna · frente#n`.
  - Sapateira (4 modelos): a tira de 40 do aparador saía com a chave da `Sapateira · prateleira inclinada#n`.
- **Causa raiz:** no `build` do 3D a frente da gaveta interna desenhava a caixa inteira (`B(...,'#f4f2ee')`) com `CURN/CURK` da frente. As peças da caixa são `noDraw` no `partsOf`. O ramo `p.sap` desenhava a tira do aparador (que é `noDraw`) com a chave da prateleira. O `hlResolve` só mandava o toque na lista para a peça vizinha, uma 2ª lógica tapando o problema.
- **Correção (só o 3D; peças, corte e medidas iguais):**
  - gaveta interna: cada peça do `partsOf` daquela gaveta (2 laterais, contra-frente, traseira e fundo) vira a sua caixa, com o seu nome e a sua chave, na medida de corte e no mesmo espaço do bloco. O fundo entra 6 mm no rebaixo das laterais;
  - a marca `gfk` faz tocar na caixa abrir a gaveta como antes;
  - aparador: a tira sai com o nome e a chave da peça `Sapateira · aparador`;
  - o `hlResolve` fica como rede (agora a caixa própria existe).
- **Ajustes depois da família (124 testes; 4 auditorias do catálogo passaram a ver as peças com a sua chave):**
  - a lateral tem o rebaixo de 6 × 6 do fundo, então o fundo não entra nela;
  - a corrediça vai até a lateral da caixa, que deixa de ficar solta;
  - o aparador fica na frente da ponta da prateleira inclinada, sem entrar nela;
  - o aparador tirado pela 🗑 não fica no 3D;
  - no teste de altura do partsOf, o aparador entra na exceção da prateleira inclinada, porque fica em pé na ponta dela com 40 de altura. Comentário do pedido no teste.
- **Teste:** `testCRUZA3DID_GavetaInternaESapateiraComAChaveDeCadaPecaNo3D` (catálogo inteiro, 6 modelos). No HEAD falha (aparador sem caixa própria, bloco com a chave da frente); agora passa.

## TEX-METAL (ETAPA 2 item 4, Chefe 27/11): texturas e materiais de eletros e ferragens sem perder desempenho — Claude 3
- **Antes:** o `vizMat` (VIS-MAT) mandava ao material de metal só puxador, gola, alumínio e os eletros soltos (`S.fr`). Ficavam lisos, sem brilho de metal: forno/micro/cooktop embutidos no módulo, dobradiças (`ferr`), corrediças e cabideiros. Medido no cenário da sonda: dobradiça 0/360, forno 0/75, cabideiro 0/5, corrediça 0/4.
- **Mudança (só a classificação do material; nenhuma caixa, medida ou posição muda):**
  - dobradiça: níquel escovado;
  - corrediça, cabideiro e suportes: zincado;
  - inox do forno/micro/cooktop/coifa do módulo: escovado; painel preto: brilhante.
  - Vidros e puxadores já tinham material próprio (vidro 8,5; puxador pelo acabamento) e ficam como estão.
- **Teste:** `testE2ITEM4_FerragensEEletroEmbutidoComMaterialDeMetalSemMudarCaixa` (também liga e desliga o VIS-MAT e compara todas as caixas). Falha no 33ffaf05; agora passa.
- **Print:** `tools/sondas/etapa2_c3/item4_metal_forno_dobradica_antes_depois.png`.
## ETAPA 2 itens 10 e 11 (26/11): ordem da aba Divisões e modelos de porta — Claude 4
- **Item 10 (R6).** Na aba Divisões, o bloco "÷ Dividir por igual (módulos lado a lado)" aparecia antes das divisões.
  - Agora a ordem é: vão, prateleiras, divisórias, Avançado e, por último, "Dividir por igual".
  - Muda só a ordem (`modBar(semEq)` na aba 1 e o `eqHtml()` no fim da aba). Nas outras abas o bloco fica onde estava.
  - Teste `testDIVORDEM_…`: falha no 3174dbd8 e passa agora.
- **Item 11, tela (R7).** Na aba Portas, "Modelo da porta" agora mostra os 9 modelos com miniatura. Os 3 Provençal só existiam em "Estilos de porta"; o botão deles é o mesmo `data-est` do quadro, então aplica pela prévia, em uma porta ou em todas, como hoje.
  - "Usados recentemente": até 6 modelos, guardados em `PR.portaRec` (prices.json). O Provençal entra na lista só quando a pessoa confirma em Aplicar.
  - Ordem: tudo o que é da porta vem antes; "2 · Puxador da porta" e "🔧 Puxadores (alça e ponto)" vão para o fim. Nada saiu; os botões são os mesmos, com 3 `data-est` a mais na grade.
  - Teste `testPORTAMODELOS_…`: falha no 3174dbd8 e passa agora.
  - Dois testes antigos fixavam a ordem anterior e tiveram a expectativa atualizada, com comentário do pedido e da data: `testAbaPortasSimplesEMinimizarQuadros` (puxador na posição 9 → 12) e `testEstilosDePortaPreviaAplicarEmMassaUmDesfazerESalvar` (Estilos agora vem antes do puxador).
- **Evidência:** `engenharia/evidencias/etapa2/item10_antes_depois.png` e `item11_antes_depois.png`.
- **Item 12 (Adauto 26/11; "pós-cava" = Tamponamento inferior, confirmado).** Na aba Tamponamentos a ordem agora é: esquerdo, direito, engrosso cava, inferior, superior, peças.
  - Só muda a ordem da concatenação em `tampHtml`: os controles são os mesmos (mesmo hash no teste) e não há seção "Pós cava".
  - Teste `testTAMPORDEM_…`: falha no bd2de0db e passa agora.
  - `testTamponamentoInvertido…` tinha a ordem das opções "Inverter" na tela; a expectativa mudou de "tt tb" para "tb tt", com comentário do pedido.
  - Os 40 testes de tamponamento passam.

## ETAPA 2 item 19 (26–27/11): composição da frente nos módulos de baixo — Claude 4
- **B (aa723095):** no `DRW_`, o campo `v.gf` reparte as frentes pela proporção. O total, as folgas, as réguas do cava e a regra da caixa ficam os de hoje. Sem `gf`, os 142 modelos do catálogo saem iguais bit a bit (hash `115l8ej`), e os 180 testes de gaveta passam.
- **C (9e80e24a):** vão misto "1 gaveta + basculante", feito como espelho do vão de porta com gavetas embaixo (`gx`). A travessa entra como "Prateleira fixa (embaixo da gaveta)".
  - **Achado no caminho:** a porta usava o `tX_` (travessa frontal do topo do módulo) e subia por cima da gaveta. Agora, só nesse vão, o `tX_` fica zerado durante a porta e é restaurado depois.
- **Tela (este commit):** seção "Composição da frente" na aba Estrutura, só nos módulos de baixo. Padrões nos Ajustes; `fcMisto`/`fcAplica`.
- **Teste `testFRENTECOMP_ComposicoesDaFrente…`:** cobre os 14 erros de sincronização no vão misto.
  - partsOf = 3D (altura de cada peça) = lista = corte = plano = orçamento;
  - salvar/reabrir, duplicar e ↶;
  - trocar de composição não deixa peça velha;
  - um vão não mexe no outro (medida, posição e nota);
  - Ajustes valem só para composição nova; cada módulo muda a dele; livre montagem e ↶.
- **Risco identificado (comportamento que já existia, não mudou):** a chave da peça (`pk`) é numerada por nome no módulo inteiro. Pôr uma frente de gaveta num vão renumera as frentes dos outros vãos ("#1" vira "#2"). O mesmo acontece hoje ao trocar porta por gavetas pelo menu do vão.
- **Item 11 (9225834e):** o `data-pmod` mudava a assinatura dos botões de modelo, e `testMenusPorTipoInventario…` os acusava como sumidos. Saiu.
- **Teste de inventário:** a lista de "novas" ganhou os 5 botões de composição, com comentário do pedido.

## TOQUE-JANELA (ETAPA 2 item 25, Adauto 27/11): no desenho de frente, a janela arrastava no primeiro contato do dedo — Claude 4
- **Antes (toque real pelo CDP, Chromium a 430):** o `pointerdown` em `[data-op2]` já iniciava o arrasto (`snap()` e `drag={t:'op'}`), então o dedo que tremia movia a janela. 1 toque não selecionava e 2 toques não abriam nada.
- **Correção:** vale para janela, porta, abertura e vão da parede (mesmo `data-op2`).
  - 1 toque (ao soltar, sem arrasto e sem pinça) seleciona e mostra o contorno azul.
  - 2 toques abrem a configuração dela: aba Ambiente, quadro dela em destaque.
  - Arrastar só com ela já selecionada, depois do limite de toque (`SEL.mov`); o desfazer só é gravado quando o arrasto começa de verdade.
  - Tocar fora tira a seleção.
  - Usa o mesmo `tapCount`/`SEL` do módulo.
- **Teste novo:** `testTOQUEJANELA_…`, com eventos de dedo (`pointerType: 'touch'`), a 430 e com o iPad simulado. A sonda com toque real do CDP dá o mesmo resultado.
- **Teste atualizado:** `testFocarSoNoModuloEArrastarJanelaNo2D` agora toca antes de arrastar, com comentário do pedido. Ele também passou a buscar a janela de novo depois do toque, porque o desenho é refeito.

## TOQUE-ALCA (ETAPA 2 itens 26/27, Adauto 27/11): no módulo do 2D, tremida e pinça mexiam na medida e na posição — Claude 4
- **Como reproduzir (toque real pelo CDP, Chromium a 430, "Balcão 2 portas + 4 gavetas" com zoom no módulo):**
  - tremida de 5 px na bolinha da lateral (alça de medida `data-h`): largura 1200→1180, x 600→620;
  - tremida de 5 px na divisória (`data-d`): posição 0,667→0,681;
  - pinça com 1 dedo em cima de um botão do desenho (zoom) e o outro na alça: o módulo andava com o movimento do outro dedo (x 600→830);
  - pinça em cima da porta escolhia a peça ("Peça escolhida: Porta"), como se fosse toque.
- **Causa raiz (`editor.html`, `pointermove`/`pointerup` do `#svg`):**
  - os arrastos `h` (alça), `d` (divisória), `s` (prateleira) e `tp` (tamponamento) não tinham a zona morta `SEL.mov`, que o arrasto do módulo (`m`) e da janela (`op`) já tinham;
  - o `pointermove` não conferia qual dedo começou o arrasto: o 1º dedo que caiu fora do desenho não entrava em `ptrs`, o desenho via só 1 dedo e qualquer movimento arrastava;
  - o `pointerup` do contador de toques não sabia que tinha havido pinça.
- **Correção (componente compartilhado, sem lógica paralela):**
  - `DN0` guarda o dedo e o ponto do `pointerdown`;
  - alça, divisória, prateleira e tamponamento só andam depois de `SEL.mov` px (depois seguem o dedo como antes);
  - o movimento de outro dedo desfaz o que andou (o mesmo `drag.m` que a pinça já usava) e para o arrasto;
  - `PZG` marca gesto de 2 dedos, e pinça ou arrasto não contam como toque.
- **Comportamento mantido:** arrasto de verdade na alça, na divisória e no módulo; 1 toque escolhe a peça; 2 toques no meio do vão abrem o acesso rápido; 4 toques travam.
- **Teste novo:** `testTOQUEALCA_TremidaPincaEOutroDedoNaoMexemNoModulo`, com eventos de dedo (`pointerType: 'touch'`).
  - Falha na 3ca951db em 4 pontos: tremidaAlca, tremidaDivisoria, pincaDedoFora, pincaNaPorta (que dava x 850 e peça escolhida).
  - Passa depois a 430 e a 1366.
- **Módulos semelhantes:** a alça, a divisória e o tamponamento são os mesmos para inferiores, superiores, torres e guarda-roupas (mesmo `drag`). O arrasto do módulo e da janela já tinham a zona morta.
- **Mesma família, achado na auditoria (toque real, antes da correção):** a tremida de 5 px movia a geladeira 50 mm (x 300→350), a alça da geladeira mudava a largura (700→750), o painel ripado andava (1500→1550) e a alça do painel mudava a largura, e o recorte do forno da torre quente descia (ot 60→63).
  - Causa: os arrastos `ap`, `aph`, `rp` e `ov` também não tinham a zona morta.
  - Correção: a mesma zona morta.
  - Teste: `testTOQUEALCA_EletroPainelEFornoNaoAndamComTremida`. Falha na 3ca951db (geladeira 355, alça 755, painel 1555/645, forno andou) e passa depois a 430, a 1366 e no iPad simulado.
- **Observações da auditoria (sem correção, para decidir):**
  - a alça da geladeira tem 6 px na tela com o ambiente inteiro à vista, menor que um dedo (risco identificado);
  - a bolinha da alça (raio 15 no desenho) fica em cima da lateral e do tamponamento: 1 ou 2 toques na lateral não chegam na peça;
  - 2 toques na lateral também giram o engrosso (EGT), e isso mexe no projeto.

## TOQUE-PECA (ETAPA 2 item 26, Adauto 27/11, decidido pelo Chefe 28/11): 2 toques em qualquer peça do módulo abriam só o acesso rápido — Claude 4
- **Antes (toque real pelo CDP, 430, "Balcão 2 portas + 4 gavetas"):**
  - 2 toques na porta, na base ou no rodapé abriam o acesso rápido do vão. Não existia edição da peça no 2D.
  - A bolinha da alça de medida (raio 15) cobria a lateral e o tamponamento: 1 ou 2 toques ali não chegavam na peça.
  - 2 toques na lateral giravam o engrosso, mexendo no projeto.
  - 2 toques na alça da divisória não abriam nada.
- **Pedido:** "2 toques no MEIO do módulo abrem o acesso rápido que JÁ EXISTE…; 2 toques numa peça específica abrem a edição dela".
- **Decisão do Chefe (28/11):**
  - 2 toques no meio do vão, inclusive em cima da porta ou frente, abrem o acesso rápido.
  - 2 toques em peça da estrutura abrem a aba onde ela é editada, com o campo destacado.
  - O giro do engrosso vira o botão "Girar engrosso" no painel.
  - A alça fica na borda de fora.
- **Correção (`editor.html`):**
  - No contador de 2 toques do `#svg` (o mesmo `tapCount`), `pcEdAlvo` decide pela peça tocada:
    - lateral e base → Estrutura, campo "Espessura das chapas";
    - tamponamento e engrosso cava → Tamponamentos, na seção da peça;
    - divisória e prateleira → Divisões;
    - rodapé → Estrutura, seção Rodapé (abre se estiver fechada);
    - travessa → Altura da travessa;
    - fundo → Fundos.
  - A porta cobre a lateral (sobra de 1 a 2 px). Por isso, a faixa da borda de fora (no mínimo `SEL.div`, no máximo 1/6 da largura) conta como lateral. O tamponamento tem prioridade.
  - `pcEdOpen` escolhe a peça (o mesmo `pcSel`), vai pra aba, destaca o campo (`data-pcfoco`) e põe o cabeçalho "✏️ Editando: …".
  - `window.egGira` é o mesmo código do engrosso de antes (snap, conta e aviso), agora no botão `data-pcgira`.
  - Alças `data-h` na borda de fora, depois do tamponamento (`lt`/`rt`), com o mesmo raio.
  - Abrir não muda nada no projeto.
- **Teste novo:** `testTOQUEPECA_DoisToquesNoMeioAcessoRapidoNaPecaEdicaoDela`, com eventos de dedo.
  - Falha na f51cc698 e passa a 430, a 1366 e no iPad simulado.
  - Os testes de toque TOQUEALCA (2) e TOQUEJANELA continuam passando.
- **Risco identificado:** agora a alça da borda de fora fica em cima da lateral do vizinho encostado. Tocar ali pega a alça do módulo escolhido, não o vizinho.
- **Bateria:** a 3ca951db teve 2 falhas, ambas tratadas na mesma entrega:
  - `testSetinhaDoTituloDaSecao…` contava 51 seções e há 52, por causa da "Composição da frente" do item 19. A expectativa foi atualizada com comentário do pedido;
  - `testNadaDeEnfeiteAbasDoModuloParte1b` também falha na referência antiga (8811, antes das entregas) e com outros botões a cada rodada. É **pré-existente e instável** (Estilos de porta: est=c|regua, j|45, rw|50).

## PALMA-CANETA (ETAPA 2 item 36, Adauto 27/11): com a caneta em uso, a palma mexia no projeto — Claude 4
- **Antes (caneta real `pointerType:'pen'` pelo CDP + toque real, 430, 53344a39):**
  - com a caneta encostada, 2 toques da palma na porta abriam o acesso rápido;
  - a palma que arrastava antes da caneta encostar continuava e deixava o módulo em x 840 (era 600).
  - Não havia nenhum tratamento de caneta (`pointerType 'pen'`, `touchType 'stylus'`).
- **Correção (`editor.html`, primeiro script da página, antes de todos os ouvintes):** `window.PALMA`.
  - A caneta está "em uso" quando está encostada ou mexeu/pairou há menos de `PALMA.ms` (800 ms).
  - Enquanto isso, os eventos de dedo/palma são cortados na fase de captura da janela (`stopImmediatePropagation` + `preventDefault`): pointer `touch`, `touchstart/move/end` sem `touchType 'stylus'`, `click`/`dblclick`/`contextmenu` de toque e `gesture*` do iOS.
  - Por isso não selecionam, não abrem, não movem, não medem, não adicionam, não apagam, não dão zoom e não chegam no 3D.
  - Quando a caneta encosta, o gesto que a palma já fazia para e o que ela mexeu volta (mesmo `drag.m` da pinça; a vista volta).
  - A caneta funciona como sempre. O toque longo da caneta continua abrindo o menu, porque é gesto intencional.
  - O mouse nunca é bloqueado.
- **Teste novo:** `testPALMACANETA_PalmaNaoMexeEnquantoACanetaEstaEmUso`, com eventos `pen` e `touch`, no 2D e no 3D.
  - Falha na 53344a39 e passa a 430, a 1366 e no iPad simulado.
  - TOQUEPECA, TOQUEALCA e TOQUEJANELA continuam passando.
- **Não verificado:** aparelho real com Apple Pencil, S Pen e caneta do Windows. O WebKit do iPad entrega `pointerType 'pen'` para o Pencil; vale conferir no aparelho.

## CAMPO-NUM (ETAPA 2 item 37, Adauto 27/11): campo numérico sem Cancelar; espessuras trocadas caladas — Claude 4
- **Auditoria com toque real (CDP, 430):** em cada campo `data-calc` das abas Estrutura, Portas, Tamponamentos, Fundos e Ripado: tocar, digitar 123 nas teclas do app, OK, conferir o projeto e o desfazer.
  - 12 de 15 certos: abre, não fecha digitando, valor exato, 1 desfazer, desfaz volta. Em cm, 123 virou 1230 mm e 12,5 virou 125 mm.
- **Erros comprovados:**
  1. Não havia **Cancelar**: sair do campo aplicava o digitado.
  2. **Espessura das chapas** 123 virava 50 calado, e o campo mostrava 123. Causa: `def()` faz `c('esp',3,50,15)` em toda passada.
  3. **Espessura do fundo** 123 virava 6 calado, e o campo mostrava 123. Causa: `def()` volta `fundoMm` fora de 2–30 para 6.
- **Correção:**
  - Tecla "✕ Cancelar" no teclado do app: volta o valor de antes (`data-kpv`), fecha e não aplica nada.
  - Na entrada dos campos `data-r`, usa o mesmo `medLim`/`medRecusa` que a largura e a altura já usavam (simula no `sanM`), sem tabela própria (§4). O que o `sanM` mudaria gera o aviso "⚠ … não pode: o mínimo/máximo é … mm. Nada foi alterado.", nada muda e o campo volta.
  - Quando o `sanM` volta para o padrão em vez de segurar no limite (fundo fora de 2–30 vira 6), o limite do aviso é achado por busca no próprio `medLim` (30, e não 6). Os campos `data-k` (largura, profundidade) já passavam por `medLim`.
  - O `def()` não mudou: ele também abre projetos antigos (§3).
- **Teste novo:** `testCAMPONUM_TecladoOkCancelarValorExatoEForaDaFaixaAvisa`, com toque nas teclas. Falha na 53344a39 e passa a 430, a 1366 e no iPad simulado. Os outros 13 testes de digitação continuam passando.
- **Achado sem correção (decidir):** "Desconto na altura (mm)" da aba Portas grava nos Ajustes gerais (`STD().cvDesc`), vale para o projeto todo e **não tem desfazer**, porque os Ajustes não entram no `snapState`. Colocar os Ajustes no desfazer mexe no formato do histórico.
- **Botões "⬚ Fechar Vão"** (espaço até a parede, o teto e o chão, e atrás quando afastado): todos testados no balcão e no aéreo. Fazem a peça do tamanho do vão, e o desfazer volta. Comportamento correto.
- **Medidas do 2D (mesma família, auditoria com toque real):** tocar em cada medida (`text[data-q]`), digitar 250 no teclado do app, OK, conferir a distância e o desfazer.
  - **Erro comprovado (pré-existente, já na f51cc698):** com o ambiente inteiro na tela, a bolinha da alça (`data-h`, raio 45) cobre a largura do módulo (mw), a altura (mh) e a distância à esquerda (ml). O toque caía na alça e nada abria.
  - **Correção:** toque parado (até `SEL.mov`, sem pinça) na alça abre a medida que está embaixo. Abre depois do `click` que cai na bolinha, senão ele tira o foco e fecha o teclado. Arrastar a alça segue igual.
  - **Erro comprovado:** tocar no vão único não fazia nada (`if(!S.m.div.length)return`). Agora avisa de onde vem a largura.
  - **Comportamento correto:** até o teto, do chão, distância à esquerda (exata: 250), largura, altura e vão 1/2 aplicam com desfazer. Valor fora do possível avisa e não aplica. Parede menor que 500 avisa "ficou 500".
  - **Teste novo:** `testCAMPONUM_MedidaEmbaixoDaAlcaAbreComToqueEArrastoContinua`. Passa a 430, a 1366 e no iPad simulado. Os 46 testes de medida, toque e alça passam.

## MEDIDA-OPC (ETAPA 2 item 38, Adauto 27/11): distância digitada no 2D — o app escolhia sozinho mover o módulo — Claude 4
- **Antes:** ao digitar a distância até a esquerda, a direita, o teto ou da pedra (`#qebox`, `data-mq`), o `modGapSet` sempre **movia** o módulo. O pedido: "separe redimensionar, reposicionar, só o espaçamento e só a peça; quando der pra entender de mais de um jeito, mostre as opções e não escolha sozinho".
- **Correção (`editor.html`, bloco MEDIDA-OPC):** no campo da tela, antes de aplicar, abre o quadro `#medopc` com o resultado de cada opção:
  - "Mover o módulo (só o espaçamento)": a medida fica, mostra quanto anda e pra onde. É o `modGapSet` de sempre.
  - "Redimensionar (só a peça)": o outro lado fica parado (ex.: 1200 → 1290). Passa pelo `medLim`; se não dá, aparece desligado com o motivo.
  - "Cancelar": nada muda.
  - A escolha grava 1 desfazer. O `modGapSet` direto (testes, outras telas) continua aplicando na hora.
- **Peças:** mover não muda nenhuma peça (`partsOf` igual). Redimensionar dá as mesmas peças de um módulo com a largura digitada (base, travessas, portas e gavetas).
- **Teste novo:** `testMEDIDAOPC_DistanciaDigitadaMostraMoverOuRedimensionar`. Falha na 53344a39 e passa a 430, a 1366 e no iPad simulado.
- **Teste atualizado:** `testCAMPONUM_MedidaEmbaixoDaAlca…` escolhe "mover" no quadro, com comentário do pedido (38, 28/11).
- **Evidência:** `engenharia/evidencias/etapa2/item38_opcoes_da_medida.png`.
- **Não feito (perguntar):** largura e altura digitadas (mw/mh e o campo do painel) seguem a convenção de sempre (esquerda e chão parados). Também dá para perguntar de que lado cresce.

## BOTAO-VAZIO (ETAPA 2 item 34, parte do Claude 4, Adauto 27/11): botões de interface acionados um a um — Claude 4
- **Como:** com toque real (CDP, 430), cada botão foi acionado e medi se mudou alguma coisa: Ajustes, projeto, tela, janela ou aviso.
  - Barras (24 botões), acesso rápido do vão (11) e Ajustes (594, sendo 480 amostras de cor). Nos Ajustes, o painel foi reaberto do zero antes de cada botão.
- **Erros comprovados e corrigidos:**
  1. "−" (afastar) com a parede inteira na tela e "⌂" com a vista já no começo não faziam nada, calados. Agora avisam.
  2. Ajustes › Paredes da obra › "A diferença fica: na esquerda / na direita": o valor mudava, mas o destaque ficava em "metade em cada lado" (o `panel()` não redesenha os Ajustes) e o toque parecia morto.
     - Agora o destaque acompanha.
     - A troca grava desfazer, porque `S.amb` faz parte do projeto.
- **Comportamento correto:**
  - As 480 amostras de cor dos Ajustes: 478 mudam o ajuste e 2 já eram a escolhida.
  - Os outros 104 botões dos Ajustes, as barras e o acesso rápido funcionam.
  - "Laterais por dentro" e "▙▟ U" já eram a opção escolhida.
- **Não foi possível verificar (precisa do aparelho):** Cliente 3D, Nota, Pronto e Fechar chamam o app nativo (`ArqueApp.shareStart`, `A.openNoteOf`, `A.close`).
- **Pré-existente e instável (não mexi):** `testNadaDeEnfeiteAbasDoModuloParte1b` (Estilos de porta, botões diferentes a cada rodada; falha também na referência antiga).

## Regressões da 53344a39 achadas na bateria completa (corrigidas) — Claude 4
- `testNenhumBotaoFicaNaFrenteDeOutro` (6 casos a 430, 20 a 1366): com a alça na borda de fora, a bolinha cobria os números de largura e altura, que ficam no meio da borda. Agora a alça continua na borda de fora, mas a 72% da altura (laterais) e da largura (em cima).
- `testDoisToquesFuncionamNaGeladeiraENasTorresComPrateleira`: o `pointerdown` no puxador da prateleira interna (`data-ish`) para antes do ouvinte do desenho. O `DN0` ficava com o ponto de um toque antigo e o toque era descartado como arrasto.
  - Agora `DN0` e `PZG` são marcados na captura da janela, que roda antes de tudo.
  - Toque primário zera o mapa de dedos, e entradas com mais de 5 s não contam.
  - Toques "por cima" (puxador da prateleira, eletro) seguem a regra DUPLO-TOQUE de 18/11: 2 toques abrem o acesso rápido do módulo de baixo.
- `testDoisToquesNaPontaDoTamponamentoDeCimaDesceOLateralEInverte` (1366): mesma causa, corrigida junto.
- Os 11 testes de toque, medida, caneta e campo passam a 430 e a 1366. A sonda com toque real foi refeita e está certa.

## DESFAZ-PUXADOR e opção já escolhida (Chefe 28/11, itens 37/34) — Claude 4
- **"Desconto na altura" / "Furação" do puxador (aba Portas):** gravam nos Ajustes gerais (`STD().cvDesc/gDesc/fcDesc/chFur`) e não tinham desfazer, porque os Ajustes não entram no histórico.
  - Agora só a cópia do histórico leva esses 4 valores: `snapState` marca `pxStd` só durante o `histTick`, e o `loadState` do ↶/↷ devolve.
  - O projeto salvo não muda de formato, e abrir um projeto não mexe nos Ajustes.
  - Sonda: 0 → 7 → ↶ 0 → ↷ 7, e o salvo continua sem `pxStd`.
- **"Régua aplicada" / "50" (Estilos de porta), acusados pelo NadaDeEnfeite Parte1b:** conferidos de verdade.
  - Não estão mortos: são as opções **já escolhidas** por padrão. Tocar nelas não mudava nada e ficava calado; tocar em outra opção troca normalmente.
  - O teste falhava ou passava conforme a ordem em que tocava.
  - Agora o toque na opção já escolhida confirma ("✓ Já está escolhido: …"). O NadaDeEnfeite Parte1b passou 2 vezes seguidas.
- **Provas pedidas pelo Chefe (28/11):** o projeto salvo (`saveNow`/`pLoadAll`) não leva `pxStd`; reabrir não mexe nos Ajustes; um snapshot antigo sem o campo, no histórico, restaura o projeto como hoje e deixa o Ajuste; nenhum outro Ajuste muda por tabela.
- **Teste novo:** `testDESFAZPUXADOR_DescontoTemDesfazerEOpcaoJaEscolhidaConfirma`. Falha na 6ae7f4af e passa depois. Os 20 testes de desfazer passam.

## ITEM 41 (achados da auditoria de toques, Chefe 28/11) — Claude 4
- **Como foi testado:** com toque real (CDP), conferi qual jeito move o módulo no 3D.
  - Arrastar direto gira a vista e não move.
  - Segurar o dedo e arrastar move.
  - 2 toques no módulo e depois 2 toques no chão ou na parede movem.
- **Erros comprovados e corrigidos:**
  1. **Dica do 3D:** o 1 toque no módulo dizia "arraste pra mover", contradizendo as outras dicas. Agora diz "segure o dedo nele e arraste pra mover".
  2. **2 toques num lugar sem chão/parede válidos:** o módulo ia para "a NaN mm" (depois x 0, trocando de parede).
     - O `mdDropAt` agora usa 6000 quando o `roomD()` é inválido, e se a posição não for número nada muda: "⚠ não deu pra achar o lugar nesse ponto".
     - Risco identificado, sem mexer: ao trocar de parede, o módulo também troca a divisão e a ordem dos vãos (0,667 → 0,333). Pode ser o espelhamento do módulo de parede lateral. Fica para o dono do 3D decidir.
  3. **Alça da geladeira:** tinha raio 7 do desenho (6 px na tela). Agora tem a área de toque transparente do tamanho do dedo, igual à das alças do módulo. O painel ripado já tinha 17.
  4. **Alça sobre o vizinho:** a alça na borda de fora fica em cima da lateral do vizinho encostado.
     - Toque parado nela, sem medida embaixo, escolhe o vizinho.
     - Arrastar continua mudando a medida do escolhido. Crescer para dentro do vizinho continua impedido, porque módulo é sólido.
- **Teste novo:** `testITEM41_DicaDo3DDropSemNaNAlcaDaGeladeiraEAlcaSobreOVizinho`. Falha na 6ae7f4af nos 4 pontos e passa a 430, a 1366 e no iPad simulado. Os 34 testes de toque, medida e geladeira passam.

## CRUZA-3D-ID: peça cortada e desenhada no 3D com a identidade de outra peça (Code 1, 27/11, auditoria ETAPA 2 itens 24/40)
- **Achado:** cruzamento automático dos 138 modelos do catálogo (em mm e em cm, Chromium a 1366). Por modelo, compara:
  - campos do painel × dado do módulo;
  - `partsOf` × grupos do corte (`cutGroups().map[*].src`, por `pk`);
  - `partsOf` × caixas do 3D (`__boxes()`, por `pk`), com presença e medida;
  - salvar e reabrir (`snapState` → `loadState`);
  - mudar a largura e o botão ↶ (`#und`).
- **Erro comprovado** (identidade; a medida e o corte estão certos):
  - **Gaveta interna** (10 modelos, ex. "2P c/ Cab+Gav Int 600mm"): `Gaveta interna · lateral#n`, `· frente/costa#n` e `Fundo de gaveta interna (6 mm)#n` estão no `partsOf` e no corte, mas o 3D desenha a gaveta como um bloco 520 × 188,5 × 445 com o `pk` da `Gaveta interna · frente#n`. Nenhuma caixa do 3D leva o `pk` dessas peças: tocar nelas na lista não acende nada no 3D.
  - **Aparador da sapateira** (18 modelos, ex. "Closet aberto · cabideiro + prateleiras (sem porta)"): `Sapateira · aparador#n` (577,5 × 15) está no `partsOf` e no corte; o 3D desenha a tira 577,5 × 40 × 15 com o `pk` da `Sapateira · prateleira inclinada#n`.
  - **Área:** 3D (`build`), encaminhado ao Chefe. Não mexido aqui.
- **Comportamento correto** (diferença técnica identificada, igual no corte e no 3D):
  - Tamponamento 30 mm = face de 15 + engrosso (`… · engrosso 80#n`); no aéreo, a régua de 30 mm = 2 × 15 (`Tamponamento … (régua)#n`).
  - O fundo (`Fundo#n`, `Fundo (lado do canto)#n`) entra no corte e no 3D, montado fora do `partsOf` do módulo, com os mesmos `pk` nos dois.
  - Lateral de gaveta 57,8 no desenho e 57 no corte e no 3D (§5: o décimo vira folga). A nota da peça mostra a conta com decimal ("57,8 − 15 = 42,8").
  - Itens `noCut` sem caixa no 3D: Decoração, Vão da torre, Nicho do forno/micro/geladeira, lado do canto L. São marcações, não peças.
  - Salvar e reabrir: igual nos 138. Mudar a largura e ↶: volta igual nos 138.
  - Campos a 1366 em mm: iguais ao dado nos 138. Em cm, a tela mostra 90 / 82 / 56 cm pro balcão 900 × 820 × 560 (print). O campo escondido que a sonda lia guarda mm.
- **Não foi possível verificar aqui:** DXF (desligado, DXF_OFF); aparelho real.
## ITEM 13 (ETAPA 2, Adauto 26/11): custos fixos na biblioteca de preços — Claude 5 (commit 364c88b)
- **Pedido:** custos fixos na BIBLIOTECA DE PREÇOS, junto dos materiais; vários (nome, descrição, R$ ou %); escolher por serviço com a % daquele serviço e a base à vista; editar, ativar/desativar, excluir; soma certa sem duplicar entre ambientes e o consolidado; orçamento guarda cópia; biblioteca nova só com o OK; fora do PDF, CSV e link.
- **Antes:** o motor de 24/11 (`PR.cfxLib` + cópia `S.cfx`, `cfxCalc`, 5 garantias) já existia, mas a biblioteca só aparecia em Valores do projeto, sem ativar/desativar; e um custo fixo em R$ aplicado em dois ambientes do mesmo cliente somava duas vezes no orçamento de vários ambientes (cada ambiente leva o valor do próprio projeto).
- **Feito (o mesmo motor, nenhum sistema novo):**
  - tela de preços: caixa "Custos fixos" (`#cfxlibbox`, embrulho do `prRender`) com adicionar, editar, ativar/desativar (`tgl`) e excluir; editar não reativa sozinho; desativado não oferece "Aplicar";
  - custo em R$ ganha o escopo **por ambiente** (padrão, igual a antes) ou **uma vez por serviço** (`esc:'srv'`, só gravado quando escolhido). Custo em % é proporcional: somado nos ambientes dá o mesmo % do total, não duplica;
  - orçamento de vários ambientes: o 2º ambiente em diante não soma de novo o custo "uma vez por serviço" com o mesmo nome (`__cfxExcl` no `cfxCalc`, regra: o primeiro ambiente da lista que tem o custo fica com ele). A prévia do ↻ usa a mesma regra. Remover o ambiente que tinha o custo avisa e não muda outro ambiente sozinho (o ↻ com prévia volta a pôr);
  - a linha do custo em % mostra a base e o valor dela ("8% do preço com margem (R$ X) = R$ Y");
  - cada mudança de custo entra no desfazer na hora (`histTick` no fim da ação).
- **Testes:** `testCustosFixosNaBibliotecaDePrecosPorServicoUmaVezNoConsolidadoForaDoPdfCsvLink` (26 asserts). No c38c9ba falha ("sem [data-cfx=adlp|]"); depois passa. Os 3 testes dos custos fixos de 24/11 continuam passando.
- **Família/semelhantes:** CSV (`csvTexto`) só tem peças (conferido no teste); link do cliente sem valores (conferido); PDF do projeto com o mesmo total (conferido); orçamento consolidado ao centavo (conferido).
- **Risco identificado:** o app grava o orçamento de ambientes sem campos extras, então a regra "uma vez por serviço" fica congelada no valor de cada ambiente (é cópia, como o resto); a nota "já contado em outro ambiente" some depois de reabrir pelo app (o valor não).

## ITEM 20 (ETAPA 2, Adauto 26/11): fita manual por lado no ArqueCut — Claude 5 (commit 7a90dce)
- **Pedido:** a pessoa escolhe em quais lados de cada peça vai fita; o automático de hoje continua o padrão; reflete na lista, nas linhas verdes do plano, nos metros de fita e no orçamento; desfazer; projeto antigo igual.
- **Feito:** botão "✎ lados" em cada linha da lista do plano de corte (projeto e ArqueCut avulso) abre a escolha: frente, trás, ponta esquerda, ponta direita, as peças da linha (marcar quais) e "Automático".
  - Projeto: `m.fitaMan = {pk: 'LRTB'…}` no módulo (vai junto ao salvar, duplicar e desfazer). Avulso: `p.f` na lista do ArqueCut.
  - Uma leitura só: `edgeSidesOf(m,p)` / `edgeMmOf(m,p)` / `fitaSrc(src)` → linhas verdes (`planHtml`), lista (`fitaCel`), metros de fita (`mCost` → orçamento) e quadro do 3D (`fitaAcab`). Sem escolha, tudo igual a antes (mesma função `edgeSides`).
- **Testes:** `testFitaManualPorLadoNoArqueCutListaPlanoMetrosOrcamentoDesfazerEAvulso` (17 asserts). No c38c9ba falha (não há o botão); depois passa. Evidência: `engenharia/referencias/item20/` (janela e lista a 430).
- **Não muda (risco identificado):** a coluna "Fita" do CSV é a cor, não os lados (igual a antes); o desenho da fita no 3D (bordas pintadas) continua pela regra automática.

## ITEM 30 / N11 (27/11): plano de corte diferente com a máquina carregada — Claude 5 (commit 44475b2)
- **Erro original:** "Estante torre aberta com gavetas embaixo" dava outro HTML de plano sob carga e o mesmo 6/6 isolado.
- **Causa raiz (comprovada):** o otimizador parava pelo relógio: `packG` (laços de `opt` e `max`: `Date.now()-t0<120/40…`), `packTight` (`Date.now()-t0>TM`) e o "melhor aproveitamento" em segundo plano (`deepStep`, tempo somado em `st.t1/st.t2`). Máquina carregada = menos tentativas = outro plano.
- **Reprodução (sonda `tools/sondas/s49_corte_deterministico.js`, 142 modelos):** relógio "carregado" (cada leitura anda 40 ms) muda o plano direto em 119, o rápido em 95 e o de segundo plano em 114; com o relógio parado (só o limite de tentativas) nenhum muda → o resultado normal é o do limite de tentativas.
- **Correção:** o limite passa a ser de **trabalho**: cada tentativa conta as peças que arruma; `CUTK` (packOnce) e `CUTK2` (packMax) peças valem "1 ms" dos limites de antes. O relógio só reparte o segundo plano em fatias (tela), sem mudar o resultado.
- **Validação:** s49 depois: normal = parado = carregado nos 142 (0/0/0), e igual ao código antigo sem carga nos 3 caminhos (0 diferenças). Custo medido (Chromium deste PC): obra grande (151 peças na chapa) 270 → ~400 ms no plano direto, 1,4 → 2,0 s no segundo plano; um módulo e cozinha sem mudança perceptível.
- **Teste:** `testPlanoDeCorteNaoDependeDoRelogioMaquinaCarregadaMesmoPlanoN11`. No c38c9ba falha (≠ sob carga nos 3 modelos); depois passa.

## ITEM 31 (27/11): confineAll/roomClamp escreviam e desfaziam nos módulos — Claude 5 (commit 787f485)
- **Risco original:** o `guarda` deixava as passadas (`confine`, `stPush`, `placeFree`, `roomClamp`) gravarem x/b/w/h/d e depois devolvia o que não era autorizado.
- **Correção:** durante a passada, x/b/w/h/d de cada módulo existente viram uma sombra (mesmo objeto: quem lê vê o que a passada propôs, então a conta é a mesma). No fim, cada campo volta a ser dado com o valor decidido: o proposto (autorizado) ou o de antes, que nunca foi trocado. Campo que o módulo não tinha: como antes.
- **Validação:** sonda `tools/sondas/s50_guarda_sem_escrita.js` (120 modelos postos fora do lugar + cozinha sobreposta; desenhar, 3D, campo, parede menor): projeto e avisos iguais ao código antigo, bit a bit. Desempenho do `draw`/`partsOf` igual.
- **Teste:** `testConfineAllRoomClampNaoEscrevemNosModulosMesmoResultado` (espião nos campos). No c38c9ba: 8 escritas em x e 10 em b; agora 0, mesmo lugar e mesmos avisos.
- **Fora (classificação):** o `sanM` (dentro do `partsOf`) regrava o mesmo valor (não muda nada) — comportamento correto. Pedra e móveis soltos no `roomClamp` ainda usam escrever-e-desfazer (mesmo mecanismo) — risco identificado, não pedido.
- **Correção (Chefe 28/11): "Unir" sem travessa e sem moldura fazia função sumir (§0).** O "Unir" manual agora une também a travessa/régua corrida e a moldura corrida, com escolha por peça.
  - `testPlanoDeCortePecaBranca…` e `testValoresCobra…` montam a união pelo "Unir", com base, rodapé, travessa e moldura marcadas, e voltaram aos valores ORIGINAIS.
  - Prova das contagens que subiram: com o "unir sozinho" antigo forçado numa cópia do editor, `testMedidaDePeca…`, `testPlanoDeCorteTodaPeca…`, `testFASE5…` e `testNOMEIPAD…` voltam exatamente a 6308, 12836, 284/142 e 281/257/271. A diferença é só a união.
  - Testes novos: `testEtapa2UnirManualTravessaEMolduraCorridaPeloBotaoComCorte` e `testEtapa2VizinhoIgualBitABitEmTodoCaminhoDeMoverCriarCopiarEncaixar`.

## CEGO-ESTRUTURA (ETAPA 2 item 7, Adauto/Chefe 27/11, R12/R13/R15 descritas pelo Chefe): canto cego E e D — Claude 3
- **Pedido:** balcão canto cego com:
  - laterais E e D inteiras, base e fundo;
  - travessa da frente e de trás deitadas: embutidas entre as laterais OU apoiadas em cima (regra do item 6);
  - painel cego do lado do canto, régua vertical entre o cego e a porta, porta com 2 dobradiças, espelhamento E/D;
  - medidas de fora iguais e lista = 3D;
  - projeto antigo igual, com "Atualizar estrutura" e desfazer.
- **Antes:** o canto cego tinha só a travessa frontal em pé (70, no rebaixo das laterais). Faltava a de trás e a opção embutida/apoiada.
- **Implementação (bloco CANTO CEGO no fim do editor; embrulho do partsOf, sem mexer no núcleo; combinado com o Code 2):**
  - marca `m.cgTrav` ('emb' | 'apo'), só no balcão com painel cego (`temCego`, !sup, !corner);
  - 'emb': laterais inteiras e travessas `Travessa deitada · frente#1` e `· trás#1` de W − 2e × `cnTravMm` (80), entre as laterais;
  - 'apo': laterais 1 espessura mais baixas e travessas de W × 80 por cima;
  - a travessa em pé sai e a lateral fica sem o rebaixo dela no 3D;
  - 3D pelo `cxz`, com a chave de cada peça;
  - o módulo novo do catálogo nasce com 'emb' (é criação);
  - sem a marca nada muda; a aba Estrutura mostra "Atualizar estrutura" e, com a marca, "Embutidas/Apoiadas", a largura e "Voltar à estrutura antiga". Tudo com snap/desfazer;
  - o `ttParts` do Code 2 (item 22) já exclui `m.cgTrav`.
- **Não muda:** aéreo canto cego (regra: base em cima e embaixo), painel cego, régua espaçadora, porta (2 dobradiças), 165° e E/D.
- **Divisória interna, parametrizada** (decisão do Adauto pendente, Chefe 28/11): por padrão fica como era (620). A opção "Divisória interna sobe até a travessa" (`m.cgDivTopo`) leva a 675, encostada embaixo da travessa deitada. Com desfazer.
- **Teste:** `testE2ITEM7_CantoCegoComTravessasDaFrenteEDeTrasEmbutidasOuApoiadas`. No HEAD anterior falha (sem a estrutura nem o botão); agora passa.

## PV2D (ETAPA 2 item 9, Adauto/Chefe 27/11, V2/V3): perspectiva livre como modo a mais do editor 2D — Claude 3 · 1ª parte
- **Pedido:** câmera em perspectiva livre dentro do 2D, girando em volta dos módulos (frente/cima/lado/diagonal), com a mesma geometria do partsOf.
  - Na mesma vista: tocar seleciona, 2 toques configuram, alças, cota até a parede, pôr do catálogo ao lado.
  - Gestos: 1 dedo edita/arrasta; 2 dedos giram; pinça dá zoom; a câmera nunca move peça; mouse meio/direito gira e a roda dá zoom; caneta com palma.
  - Todas as vistas e ferramentas do 2D continuam.
- **1ª parte (feita):**
  - botão "🧊 Perspectiva" na barra do 2D: a mesma cena do 3D (as caixas do partsOf) encaixada no quadro do desenho; o painel ao lado e a barra de baixo continuam;
  - barra própria: Frente, Cima, Lado, Diagonal e "↩ 2D";
  - `PV2D` nos tratadores do 3D:
    - 2 dedos giram e a pinça dá zoom; 1 dedo nunca move a câmera; mouse do meio/direito gira, a roda dá zoom (a de sempre);
    - 1 dedo no móvel arrasta na hora (sem segurar 350 ms);
    - 1 toque escolhe com contorno (`LP3MI`); 2 toques abrem as configurações pelo `pcEdOpen` do Claude 4;
    - a caneta usa o `window.PALMA` do Claude 4, que já cobre o 3D.
  - Fechar volta ao 2D. O projeto não muda por abrir, girar ou fechar.
- **Ajuste (Chefe 28/11, mesma regra do TOQUE-ALCA do Claude 4):** o arrasto do móvel só começa depois de `SEL.mov` px, então a tremida de 5 px não move. Caindo um 2º dedo com o arrasto já começado (pinça em cima do móvel), o móvel volta para onde estava e o desfazer não ganha passo. Teste `testE2ITEM9_TremidaEPincaNaoMovemOMovelNaPerspectiva`: no a8e75134 a pinça deixava o móvel fora do lugar.
- **2ª parte (feita):** na barra da perspectiva:
  - cota do módulo escolhido até a parede/vizinho de cada lado, na mesma parede e na mesma faixa de altura;
  - "↔ Tamanho" liga o modo Tamanho do 3D: o toque abre as alças e o quadro de medidas de sempre;
  - "＋ Ao lado" abre o catálogo, e o módulo novo encosta do lado do escolhido que tem espaço (`modHit`). Os vizinhos nunca andam; sem espaço, avisa e fica onde o catálogo pôs. Se o próprio catálogo recusar por falta de espaço, nada muda.
  - Teste `testE2ITEM9_PerspectivaCotaAlcasEModuloAoLadoSemMexerNoVizinho` (falha antes, passa agora). Print: `tools/sondas/etapa2_c3/item9_perspectiva_tamanho_cota.png`.
- **Teste:** `testE2ITEM9_PerspectivaLivreNo2DGestosSemACameraMoverPeca` (falha antes, passa agora). Print: `tools/sondas/etapa2_c3/item9_perspectiva_no_2d.png`.

## BAS-DOB (achado do Claude 5, Chefe 28/11): porta basculante cobra as dobradiças e o 3D não desenhava — Claude 3
- **Erro:** o aéreo basculante e os racks basculantes cobram, no orçamento (`hwOf`), 2 ou 4 "Dobradiça 35 mm (caneco)", mas com a porta fechada o 3D não desenhava nenhuma. Aberta, desenhava também compasso/pistão, que não estão nas ferragens nem no orçamento.
- **Causa raiz:** no `build` do 3D, a porta basculante pulava o `hinges3` (`!vD_.bas`), e o `basHw3` só era chamado com a porta aberta (`th_ > 0.05`). O `basHw3_` desenhava o compasso/pistão sempre que abria.
- **Correção (só o 3D):**
  - porta basculante fechada: `basHw3(…, 0, …)` desenha as dobradiças (calço, caneco e braço) no lugar, metálicas (`ferr`, item 3); aberta, continua como antes, abrindo com a porta;
  - o compasso/pistão só aparece se estiver no `hwOf` do módulo (`__BASPIS`). Hoje nenhum basculante tem, então nada inventado aparece.
- **Teste:** `testBASDOB_BasculanteDesenhaAsDobradicasQueOOrcamentoCobra` (3 modelos: aéreo basculante e os 2 racks). No HEAD anterior a porta fechada tinha 0 dobradiças; agora 2, 4 e 4, igual ao orçamento. A família de basculante, dobradiça, ferragem, aéreo e rack: 38/38.
## PLANTA-TAMP (achado do Code 1, CRUZA-PROJETO, Chefe 28/11): a planta desenhava o módulo sem o tamponamento — Claude 4
- **Antes:** na planta o módulo terminava em 2705, e no 3D, na lista, no corte e na pedra em 2735 (tamponamento de 30). Medi pelas caixas do 3D (`__boxes`): o tamponamento esquerdo ocupa x 1475..1505 e vai do fundo até 25 mm à frente do corpo (z 6..591).
- **Correção (`plantaSvg` e o desenho do móvel livre):** a planta desenha, vista de cima, a união das caixas do 3D de cada "Tamponamento esquerdo/direito" (o engrosso entra no mesmo nome).
  - Mesma posição e espessura do 3D, sem conta nova.
  - Nas paredes, o mapa da planta P(x,z) é o mesmo do 3D. No móvel livre as caixas já vêm no lugar e giradas.
  - Só desenho (`pointer-events:none`): nenhum dado muda.
- **Teste novo:** `testPLANTATAMP_PlantaDesenhaOTamponamentoIgualAo3D`, comparando planta e 3D:
  - nas paredes do fundo, esquerda e direita;
  - sem marcar tamponamento (a ponta exposta ganha o tamponamento automático, igual ao 3D);
  - com engrosso;
  - com o móvel livre deslocado e girado 90°.
  - Falha na 6ae7f4af e passa a 430 e a 1366. Os 11 testes da planta passam.

## LATMEIO-PAREDE (risco achado pelo Claude 4 na troca de parede; decisão do Chefe 28/11) — Claude 4
- **Investigação:** a inversão da divisão ao trocar de parede (0,667 → 0,333) **não é erro**. É o PAREDE-ESQ-NOVO (Adauto 22/11): na parede esquerda o móvel novo é guardado virado para ficar igual para quem olha. Medido na vista da parede esquerda: gavetas a 83% da esquerda de quem olha, igual ao fundo.
- **Erro de verdade achado na mesma sonda:** o mesmo balcão (dado igual, só o `wing` muda) saía com outra construção nas paredes laterais, esquerda e direita.
  - Fundo: "Lateral do meio" 690 com rebaixo, travessas 795 + 405 (LAT-MEIO, Adauto 23/11).
  - Laterais: "Divisória 1" 620 e travessa única de 1200.
  - Causa: `latMeioFam` tinha `!m.wing`, que a proposta aprovada (PROPOSTA_LATERAL_INTEIRA) não pede. Fere §4.
- **Correção (decisão do Chefe, opção b, sem gravar nada ao abrir):**
  - `latMeioFam` vale para módulo fora de parede lateral ou com `latMeioW===1`.
  - O módulo novo ganha `latMeioW=1` na criação (`newTpl` e `newMod`) e é igual em qualquer parede.
  - O módulo de antes (sem o campo) abre e salva igual bit a bit e segue a construção de antes.
  - Na parede lateral, o painel mostra "⚠ Construção diferente do fundo" com a prévia (sai Divisória…, entra Lateral do meio…) e o botão "Igualar ao fundo", com desfazer. O botão grava o campo.
- **Teste novo:** `testLATMEIOPAREDE_ModuloNovoIgualEmQualquerParedeAntigoNaoMuda`. Confere: novo na lateral = fundo (corte e 3D); antigo abre e salva igual e não muda; aviso com prévia; botão iguala; desfazer volta. Passa a 430 e a 1366.
- **Teste ajustado:** `testPlanoDeCorteParedeEsquerda…` monta o "móvel antigo" apagando também o `latMeioW` (o de antes não tem o campo), com comentário. A expectativa (38) não mudou.

## Bateria 1366 da 6de21157 (com a integração 48b46033): 607/620 — Claude 4
- **13 falhas.** 12 falham também na integração pura (48b46033), sem nenhum commit meu depois. São **pré-existentes da integração** (outros ramos). Na maioria são contagens de peças que subiram, ligadas ao "Bases unidas" e ao CRUZA-3D-ID:
  - testEdicaoAmbiente3DParedeNo2DEAbasLimpas, testVisorComNumerosNoFornoMicroEGeladeira, testMedidaDePecaSemDecimoEPartesSomamAPecaInteira, testPlanoDeCorteTodaPecaEntraUmaVez…, testValoresCobraAChapaPeloQueFoiUsado…, testCenarioCompletoDoClienteAoBackup…;
  - testMoverNo3DEncaixaNaParede…, testPlanoDeCortePecaBrancaDeQualquerBranco…, testTamponamentoAutomaticoSaiDaJunta…, testEstruturaAfastamentoDaParedeEmCm…, testFASE5_EtiquetaDoDxf…, testNOMEIPAD_ComAMetricaDoIPad….
  - Ficam para os donos.
- **1 era minha:** `testTocarEmQualquerMedidaDoVaoEDigitar`. Com a alça na borda de fora (item 26), a bolinha tapava a medida do vão no armário por vãos.
  - Correção: as medidas pequenas (`[data-q]`, filhas diretas do svg) passam a ser desenhadas por cima das alças. Só muda a ordem do desenho: a medida abre com toque e o resto da bolinha arrasta.
  - Os 11 testes de toque e medida passam a 430 e a 1366.

## ESTAVEL (Chefe 28/11): testes intermitentes NadaDeEnfeite Parte1b / ParteB — causa achada — Claude 4
- **Causa da intermitência (os 7 NadaDeEnfeite):** depois da lista inicial, o teste explorava os controles que aparecem no caminho (sub-vistas) só até estourar um **tempo** (`ORC=8000` ms). Quantos controles entravam dependia da velocidade da rodada. Um botão com problema real só às vezes era alcançado, e o teste passava ou falhava conforme a rodada.
- **Problemas reais que o tempo escondia:**
  - Parte1b: "Régua aplicada"/"50" (opção já escolhida e calada). Corrigido em cd593377.
  - ParteB, com exploração completa, achou 9 controles do 3D "sem função":
    - setas ▲◀▼▶ e "Em pé"/"Agachar" da vista em primeira pessoa, e o ▤ das opções da peça: só respondiam a `pointerdown`, então o clique sem ponteiro (teclado, Enter, leitor de tela, `click()`) não fazia nada;
    - a setinha de puxar ⟷: só arrasto.
- **Correção do app (BOTAO-CLIQUE):** o clique sem ponteiro aciona o mesmo caminho do toque (`pointerdown`/`pointerup` do próprio botão; nas setas, um passo curto). Toque real recente não repete. A setinha de puxar avisa "Puxe a setinha pra esticar ou diminuir".
- **Correção do teste (mais rígido, não mais frouxo):** `ORC=Infinity` nos 7, testando **todos** os controles das vistas extras. A fila é finita, porque cada controle entra uma vez.
  - Com exploração completa os 7 passam: 580 s no total, o maior 182 s (ParteB), dentro dos 300 s por teste.
- **Provas:**
  - 10 rodadas isoladas com o app corrigido: Parte1b 10/10, ParteB 10/10.
  - As rodadas em família e o PesDeMetal estão abaixo.
- **ESTAVEL (cont.):** com exploração completa, a 1366 a ParteB também achou "Isométrica" e "Lado" (vistas prontas do 3D) calados quando a câmera já estava nessa vista. Agora avisam "Já está na vista … · gire com o dedo pra mudar". ParteB e PesDeMetal juntos passam.

### CRUZA-PROJETO (Code 1, 27–28/11, item 40, parte projeto × 2D × 3D × planta)
- **Cenário:** cozinha de exemplo (`demoScene`). 9 módulos: fundo, parede esquerda (`wing:'e'`), parede direita (`wing:'d'`), aéreos.
- **Comportamento correto:**
  - **3D × dado:** posição de cada módulo, nas 3 paredes. Na parede esquerda, `x` ao longo da parede = `z` do 3D (x 900 → z 900..1760).
  - **Planta × 3D:** o corpo de cada módulo bate ao milímetro (escala 0,1507 px/mm).
  - **Mover e desfazer:** +100 mm no módulo da parede esquerda move o 3D (z 900 → 1000) e a planta (196 → 211 px). O ↶ volta os três.
  - **Lados na parede esquerda:** a peça interna `Lateral esquerda#1` do módulo 3 fica junto da parede do fundo (z 908). A lista do corte chama essa peça de "Lateral direita", que é o lado de quem olha a parede de dentro. Bate com a decisão de 25/11 e com `testParedeEsquerdaNomesDosLadosSeguemQuemOlha`.
  - **Base corrida:** a `Base inferior` do módulo 1 vai de 905 a 2705, por baixo do módulo 2. É a base unida. Esse assunto é do item 2/21 (Code 2).
- **Risco identificado (diferença não identificada como intencional):**
  - Na planta (`plantaSvg`), o polígono do módulo é só o corpo, sem os tamponamentos. Exemplo: o módulo 2 termina em 2705 na planta, e no 3D, na lista e no corte o tamponamento direito de 30 mm vai até 2735. A pedra, na mesma planta, vai até 2735.
  - Quem mede pela planta vê o móvel 30 mm menor do que ele ocupa.
  - **Não mexido:** precisa da decisão do Adauto (planta com ou sem tamponamento).
- **Coberto por testes existentes (passaram 587/587 em 28/11):** sentido do arrasto e do toque no 2D da parede esquerda, nomes dos lados, projeto antigo na parede esquerda, trena e plano de corte da parede esquerda (12 testes `testParedeEsquerda*`/`testParedeDaEsquerda*`). Identidade de módulo e peça: D23 (`testIdentidadeUnica`).

## INTEGRAÇÃO 28/11 · testValoresCobraAChapaPeloQueFoiUsadoNaoAChapaInteira "linhasDeChapaComOMesmoPreco: 0 · esperado 1" — Claude 5
- **Reproduzido** na integração 48b46033 (a 1366); no ramo do Claude 5 (itens 13/20/30/31) passava.
- **Causa (não é o item 13):** o teste precisa de 2 linhas de chapa com o mesmo preço; vinham da "Travessa frontal (régua corrida)" de 2700 (sem nome de cor, 2º grupo de chapa de cor). O item 21 (a74b638, aprovado) não une mais travessa sozinho e o "Unir" manual une só base e rodapé; a régua corrida continua só no projeto antigo (módulos sem `unV`).
- **Correção (só o cenário do teste, a conferência é a mesma):** os balcões vêm de um arquivo antigo (salvo sem `unV`, reaberto), como o item 21 manda deixar. Comentário no teste com o pedido e a data. Passa 13/13; os 9 testes de custos, fita, N11, confineAll, item 34 e ambientes também passam no integrado.

## ITEM 40 (A) · corrediça do caixote de gavetas fora do orçamento — Claude 5 (aprovado pelo Chefe 28/11)
- **Erro (achado da sonda s52):** a gaveta do CAIXOTE (guarda-roupas, torres, closet) tem o par de corrediça telescópica nas peças ("Corrediça telescópica (caixote)") e no 3D, mas o orçamento contava 0. É o erro 3 do §11 (no 3D e fora da lista/orçamento).
- **Causa:** o `mCost` conta a corrediça pelo nome exato da frente ("Frente de gaveta", "Frente (porta tempero)", "Gaveta interna · frente"); a frente do caixote se chama "Frente de gaveta (caixote)".
- **Família:** catálogo inteiro (s52 + teste): 12 modelos com caixote (50 gavetas) ficavam sem corrediça; nos outros, frentes = pares no orçamento.
- **Conta (Estante torre aberta com gavetas embaixo, preço médio da corrediça R$ 35, × 2,5):**
  - antes: corrediças 0 · material R$ 556,35 · valor R$ 1.390,87;
  - depois: corrediças 3 pares × R$ 35 = R$ 105 · material R$ 661,35 · valor R$ 1.653,37.
- **Correção:** "Frente de gaveta (caixote)" conta 1 par de corrediça telescópica (`r.drw`). Orçamentos já salvos (cópias) não mudam.
- **Teste:** `testItem40CorredicaDoCaixoteDeGavetasEntraNoOrcamento` (no código de antes: 0 pares e 12 modelos com diferença; depois: 3 pares e o catálogo inteiro bate).

### Item 34 · salvar/reabrir e desfazer controle por controle (Chefe 28/11) — Claude 5
- A sonda s51 (agora com salvar/desfazer/reabrir) aciona cada controle e, se ele mudou o projeto: espera o salvamento automático e confere que o arquivo é o estado da tela; toca ↶ e confere que volta ao estado de antes; reabre o arquivo e confere igual. Se mudou preços: confere que ficou gravado.
- Resultado a 1366: Valores 23 controles que mudam o projeto, Preços 77, Plano de corte 61, ArqueCut 8 → todos salvam, desfazem e reabrem iguais; preços gravados. Clientes: nenhum controle muda o projeto aberto (cria/abre outro).
- 1ª rodada acusou "não desfaz" por erro da sonda (reabria antes de desfazer e mexia no histórico); corrigida a ordem.

## SCRIPT-INTEIRO (integração 2, 1dbf2cb4, 28/11): bloco de código fora de <script> — Claude 4
- **Erro:** no merge, a linha `<script>` do bloco TOQUE-PECA sumiu, porque o bloco vizinho da integração terminava em `</script>` no mesmo lugar (200 aberturas, 201 fechamentos).
  - O código virou texto da página. O bloco não rodava, então 2 toques na peça caíam no acesso rápido; e `egL` de indefinido no teste, porque o desfazer voltava até antes da criação.
  - A string `<button data-pcgira>↻ Girar engrosso</button>` do código foi lida como HTML e virou um botão solto, sem função, na tela principal (o NadaDeEnfeite ParteA acusou).
- **Correção:** a linha `<script>` voltou (merge 6ffd6e27 + correção). São 203/203 e nenhum código fora de script.
- **Teste-guarda novo:** `testSCRIPTINTEIRO_NenhumBlocoDeCodigoFicaForaDeScript` confere 3 coisas:
  - aberturas = fechamentos;
  - nenhum bloco `/* =====`/função fora de `<script>`;
  - nenhum botão solto, e as funções dos blocos existem.
  - Falha na 1dbf2cb4 (200/201, TOQUE-PECA fora) e passa depois. TOQUEPECA e ParteA passam a 1366.

## ESTAVEL — PesDeMetal (Chefe 28/11, falha vista pelo Claude 5) — causa achada — Claude 4
- **Reprodução:** a falha veio idêntica (altura 150, tubo 40 e borda 60 não chegavam: "alt 100 · 50×50") quando a página do navegador estava **sem foco do sistema** (`document.hasFocus()` false).
  - Isso acontece quando outra conexão ou sessão no mesmo navegador leva o foco (aqui, um script meu conectado na mesma porta; no ambiente do Claude 5, rodadas concorrentes).
  - Sem foco, o `focus()` do teste deixa o campo ativo, mas o navegador não dispara `focusin`. O teclado do app só abria no `focusin`, então o `digita` do teste via o teclado fechado e o valor não chegava.
  - Por isso passava ou falhava conforme a rodada, e passava na bateria completa (página com foco).
- **Correção do app:**
  - tocar ou clicar num campo numérico abre o teclado se ele estiver fechado ou em outro campo. Cobre também o campo que já estava focado (que não dispara `focusin` de novo) e janela sem foco;
  - `focusin` no mesmo campo com o teclado fechado (fechado por outro caminho, que deixava `cur` apontando pro campo) abre de novo.
- **Correção da bateria (`tools/bateria_editor.py`):** `Emulation.setFocusEmulationEnabled` no começo. A página se comporta sempre como focada, qualquer que seja a janela ativa.
- **Provas (página sem foco que falhava 100%):**
  - PesDeMetal (os 2): 10 × 2 = 20/20 isolados e 3 de 3 na família PesDeMetal|Rodape|Pedestal (17 testes).
  - Os 18 testes de digitação e teclado passam.
- **Subconjunto do Claude 5** ('PlanoDeCorte|Corte|N11|Sobra|ArqueCut|Fita|Chapa|Valores', 1366) na e856b3e: 73/76. As 3 falhas são as já conhecidas da integração, e o PesDeMetal passou.
- **Resumo ESTAVEL:** Parte1b, ParteB e os 2 PesDeMetal, 10/10 isolados cada; Parte1b em família 5/5 (a série foi interrompida por falta de memória). Os 7 NadaDeEnfeite com exploração completa passam.
## TAMP-JUNTA · ponto 3 (Chefe 28/11): posição digitada tirava sozinho o tamponamento da junta do próprio módulo — Code 2
- **Causa:** o `setv('x')` desligava o automático dos dois lados do módulo editado e só devolvia o lado que continuava exposto. O lado encostado ficava sem tamponamento, sem a pessoa decidir. O arraste já seguia a §12, porque passava pelo embrulho do `tampJunta`.
- **Correção:** o lado da junta volta ligado no próprio módulo, e a retirada entra na sugestão "Tirar tamponamento da junta", com prévia e desfazer. O botão novo vale para o arraste e para a posição digitada.
- **Testes:**
  - novo: `testEtapa2MovidoMantemTamponamentoDaJuntaSugestaoTirarComPreviaEDesfazer` (digitar, arrastar, aplicar, desfazer, projeto antigo);
  - `testB24…` v5 atualizado com comentário: antes "tr0", agora "tra".

## ZOOM-ROLADA (item 34, achado do pacote de evidências; Chefe 28/11): o ⌂ ficava calado com a página rolada — Claude 4
- **Como reproduzir:** a 1366 × 768, a barra do desenho (−, +, ⌂) fica abaixo da dobra. Para tocar nela é preciso rolar a página. Com a página rolada e a vista já no começo, o ⌂ não fazia nada e não avisava. Toque real pelo CDP, página rolada 107 px.
  - Acontecia no c38c9ba e no e98e8187.
  - A 430, sem rolar, o aviso aparecia.
- **Causa raiz:** no `onclick` do `#zr`, o aviso "A vista já está no começo" tinha a condição `!(window.scrollY>4)`. Com a página rolada, a função caía no `VB={…};setVB()`, que não muda nada quando a vista já está no começo.
- **Correção (`editor.html`, `$('zr').onclick`):** a condição da rolagem saiu.
  - O ⌂ avisa em qualquer rolagem e não rola a página.
  - Layout e posição da barra não mudaram, porque o Adauto não autorizou mexer no layout.
  - O − e o + já funcionavam rolados; o teste prova.
- **Teste:** `testZOOMROLADA_BotoesDaVistaFuncionamComAPaginaRolada`. Cobre ⌂ no começo, − com a parede inteira, +, ⌂ com zoom e "a página não rola sozinha", sem rolar e com a página rolada.
  - Falha antes ("⌂ CALADO" só com a página rolada).
  - Passa depois a 1366 e a 430.
- **Evidência:** `engenharia/evidencias/etapa2/pacote_claude4/i34_1366.jpg` (quadros 3 e 4).
- **Regressão achada na bateria e corrigida antes da entrega:** na primeira versão do ponto 3, a posição digitada encostada na PAREDE também mantinha o tamponamento (`testPosicaoDigitadaPertoDaParede…`: x=35 em vez de 25). O ponto 3 vale só para a junta com OUTRO módulo (`tampNbOf`); encostado na parede, o automático sai como sempre.
## CORRER-TRILHO · folhas de correr abertas entrando uma na outra no mesmo trilho — Claude 3 (varredura visual 3D, Chefe 28/11)
- **Módulo:** 3D (desenho das portas de correr). Família investigada: todos os 8 itens do catálogo com 2+ folhas de correr (guarda-roupas, armário da sala, portas de correr avulsas).
- **Reproduzir:** Guarda-roupa correr 3 folhas → abrir todas → 3D. Folhas 1 e 3 (trilho da frente) iam as duas para x 828..1642 (uma dentro da outra).
- **Causa raiz:** o 3D corria toda folha aberta (largura − 30) para o seu lado sem olhar as outras folhas do mesmo trilho. Com 2 folhas (trilhos diferentes) não aparece; com 3 folhas, a 1 e a 3 dividem o trilho da frente.
- **Correção (só 3D, sem caixa nem medida):** em editor.html, no desenho de 'Porta de correr': folha cujo caminho cruza uma folha de número menor já aberta no mesmo trilho fica fechada; e a folha que corre para até encostar na folha parada do mesmo trilho (antes entrava 30 mm nela). partsOf, lista, corte e orçamento não mudam.
- **Teste:** testCORRERTRILHO_FolhasAbertasNaoEntramUmaNaOutraNoMesmoTrilho (catálogo inteiro; também confere que as peças não mudam). Falha antes (HEAD 949e3f0c: "cruzando: Guarda-roupa correr 3 folhas 1"), passa depois. Nos outros 7 itens com correr, posição das folhas idêntica antes/depois.
- **Evidência:** tools/sondas/etapa2_c3/correr_trilho_antes_depois.png (1366 e 430). Render 8–12 ms.

## MEDOBJ · objeto do catálogo desenhado no 3D com medida diferente da cadastrada — Claude 3 (varredura visual 3D; decisão do Chefe 28/11)
- **Regra (Chefe, pela regra do Adauto "o número mostrado corresponde ao real"):** a medida cadastrada (a que aparece no campo e no catálogo) é a verdade; o 3D desenha o objeto nela, sem deformar o desenho. O que passa de propósito (cabo do pendente, alças, pedal, manivela, tampa aberta, torneira, puxador/botões da frente) fica como detalhe, com nota no quadro do objeto.
- **Módulo:** 3D dos objetos soltos (S.fr): mobília, decoração, lixeiras, luminárias, cadeiras de escritório, sofás, eletros, churrasqueiras, elétrica. Família: todos os 234 itens do APM.
- **Reproduzir:** pôr no projeto "Banqueta de madeira com encosto" (950) → 3D desenha 1210; "Roupas no cabide" (1000) → 390; banquetas 380 → 340; giratórias 1000/1050 → 940; panela Ø240 → 158; frigideira 400 → 252; copos 170 → 146; vaso 350 → 252; lixeira basculante 700 → 730; cadeira fixa 560 → 500; longarinas 600 → 550; sofá orgânico 1000 → 939; registro de gás 55 → 38. Ao todo 41 itens fora (± 4% ou 12 mm).
- **Causas (cada desenho):**
  - banqueta3: raio do assento w/2−20;
  - banqueta com encosto: encosto em cima da altura cadastrada;
  - cad3: rodízios fora da base e encosto limitado a 940;
  - decoObj3: roupas com comprimentos fixos de 150 a 390 mm, folhas do vaso em 0,6 do Ø, copos em 0,76, armação do escorredor baixa;
  - panelas: raio −40 e cabo da frigideira na largura;
  - lixeira basculante: tampa acima da altura;
  - airfryer: puxador 40 mm fora;
  - sofOrg: as pontas do arco não chegavam à profundidade;
  - el3 (registro): profundidade fixa.
- **Correção:** cada desenho passa a usar a medida cadastrada. Detalhes reais marcados na caixa 3D (b.det) e listados em window.apDetNota(f), que o quadro do objeto mostra ("A medida não inclui: …"). Nenhuma medida cadastrada mudou; nenhum projeto muda (só o desenho).
- **Teste:** testMEDOBJ_ObjetoDoCatalogoNaMedidaCadastradaNo3D, no catálogo inteiro. Confere três coisas: corpo = medida cadastrada; todo detalhe marcado está na nota; a nota aparece no quadro. Falha antes (HEAD fb78ca4d: "fora da medida 41") e passa depois.
- **Evidência:** tools/sondas/etapa2_c3/medobj_objetos_antes_depois.png. Render 4–6 ms.
### Item 30 · tempo depois da correção (Chefe 28/11: "o Adauto não aceita atraso") — Claude 5
- **Problema:** o 44475b2 trocou o relógio por um limite de trabalho que deixava obra grande e o "melhor aproveitamento" (segundo plano) mais lentos. Medido: obra grande direto ~315–360 ms e segundo plano ~2,5 s, contra ~320 ms e ~1,3 s sem o item 30.
- **Causa:** o trabalho contava 1 por peça, mas o custo de cada tentativa cresce com o quadrado das peças. Além disso, a busca "já no mínimo de chapas" (que antes parava em 60–200 ms sem mudar o plano) ia até o limite de tentativas.
- **Correção (sem relógio, determinística):**
  - cada tentativa conta peças²/50 (`cutU`), com `CUTK=1000` (packOnce) e `CUTK2=400` (packMax) por "ms" dos limites antigos;
  - o aperto da chapa conta peças com `CUTKT=500`;
  - acima de 70 peças na chapa, o nº máximo de tentativas cai na proporção do quadrado (`cutCap`).
- **Mesmo plano:** sonda s49 nos 142 modelos: igual ao código sem o item 30 com o relógio parado (o resultado "sem carga"), e igual com relógio normal, parado e carregado (0 diferenças nos 3 caminhos).
- **Tempo (Chromium desta máquina, mediana de 3 rodadas, ms):**

| Tela | Obra | Direto: sem item 30 / 44475b2 / agora | Rápido (abrir): idem | Segundo plano: idem |
|---|---|---|---|---|
| 1366 | pequena (1 módulo) | 43 / 40 / 46 | 8 / 7 / 8 | 244 / 343 / 304 |
| 1366 | cozinha (9 módulos) | 155 / 158 / 120 | 42 / 40 / 35 | 573 / 1126 / 565 |
| 1366 | grande (40 módulos) | 324 / 315 / 168 | 68 / 56 / 67 | 1302 / 2508 / 850 |
| 430 | pequena | 50 / 44 / 47 | 8 / 8 / 8 | 240 / 352 / 250 |
| 430 | cozinha | 161 / 161 / 133 | 41 / 40 / 46 | 581 / 1019 / 586 |
| 430 | grande | 322 / 361 / 163 | 74 / 59 / 63 | 1262 / 2642 / 812 |

- **Leitura:** direto e rápido iguais ou mais rápidos; segundo plano igual ou mais rápido, menos a obra pequena a 1366 (+60 ms em segundo plano, a tela não espera). Em aparelho real: não medido.

## AUDITORIA DO CODE 2 · E2, E3 e R1 (Chefe 28/11) — Claude 5
- **E2 · erro comprovado, já existia (corrigido):** a profundidade digitada num módulo de baixo mudava a de TODOS os módulos de baixo (`propagate('d')` copiava pra `baixoComum`), sem aviso.
  - Reproduzido: 3 balcões de 560, digitar 600 no do meio → 600/600/600, igual no c38c9ba.
  - **Correção:** só o módulo digitado muda. Os outros de baixo com outra profundidade viram sugestão na barra que já existia (`libSugere`, tipo `prof`): "Profundidade: N módulos de baixo têm outra medida (560 → 600). Aplicar aos vizinhos", com prévia de cada um. O botão aplica; ↶ desfaz.
  - A pedra (stD) continua como era: regra aprovada antes (stAdapta).
  - **Teste:** `testVizinhoIgualProfundidadeDigitadaSoNoModuloEPosicaoDigitadaPerguntaSemMoverCalado`. No código de antes: 600/600/600 e sem sugestão; depois: 560/600/560, sugestão, aplicar e desfazer (1366 e 430).
- **E3 · NÃO era erro (falso positivo da sonda s53):** a sonda chamava `setv('x','100')` com TEXTO; `"100"+900` vira texto e o `confine` levava o móvel para o fim da parede. A tela passa número (`+t.value`) e, com número, o app já pergunta "Assim o módulo entra dentro do vizinho · Aplicar mesmo assim / Cancelar" sem mover nada. O mesmo teste ficou de proteção desse comportamento (passa antes e depois).
- **R1 · risco (sem correção):** o desenho grava `m.wing=0` na memória (campo padrão); medido: o arquivo NÃO é regravado, a data não muda, o projeto não fica "alterado" e o histórico não ganha passo. Só o estado do desfazer guarda `wing:0` (dado igual). Igual no c38c9ba.

## TECLADO-ABAS (28/11): 2 testes de teclado falham quando o Chromium da bateria tem mais de uma aba — AMBIENTE, não código — Claude 5
- **Testes:** `testDepoisDeDigitarOPrimeiroToqueNoBotaoPegaAPaginaNaoDesceNoMeioDoToque` e `testDigitacaoTecladoFisicoTabEnterEPrecoAoSairDoCampoNaoPerdeValor`.
- **Prova:** isolados, 5× no c38c9ba e 5× no HEAD c123537:
  - Chromium com 2 abas abertas (a do editor + outra): 20/20 FALHAM, iguais nos dois códigos ("teclado do app: FECHOU…", "tecladoAbreComAFolga: false"…);
  - Chromium novo com 1 aba só (a do editor): 20/20 PASSAM nos dois códigos.
- **Causa provável:** com outra aba aberta, a aba do teste não é a que tem o foco; foco, teclado e eventos de campo não chegam como no app (só nesses testes, que dependem do foco real do campo).
- **Como rodar:** a bateria precisa de um Chromium com UMA aba, a do editor (`curl -X PUT ".../json/new?<editor>"` e fechar o `about:blank`). Nada no código muda.

## REGUA-PAREDE (item 39, Adauto 28/11: "a régua aparece na parede errada") — Claude 4
- **Pedido:** reproduzir a criação de réguas em todas as paredes e por todos os caminhos, corrigir a causa e provar com prints.
- **Varredura feita** (sondas no navegador, todas as paredes):
  - todo o catálogo, 1182 casos, criado com o 2D na esquerda e na direita: em que parede cada coisa nova fica;
  - todos os modelos com réguas, tamponamentos, engrossos, travessa e régua do aéreo ligados, no fundo, na esquerda, na direita e no ambiente livre (530 casos): no 3D, cada peça fica no corpo do próprio módulo;
  - régua livre ("+ Criar Régua"): mesmo lado no 2D e no 3D no fundo, na direita e na esquerda guardada virada (espE);
  - módulo de outra parede com x encostado não muda as peças do vizinho (todas as combinações de 5 modelos);
  - 2D de cada parede (só os módulos dela);
  - canto em L com módulos nas duas paredes; canto cego;
  - desfazer, salvar e reabrir com a vista do lado aberta;
  - catálogo e botões de parede com o 2D na parede do lado.
- **Erro comprovado: o que era mandado pra outra parede com o 2D na parede do lado aberto não ia.**
  - Casos: catálogo "Módulo na lateral direita/esquerda" e os botões Fundo/Esquerda/Direita/Livre do módulo. O módulo ficava na parede da vista e o botão não fazia nada (item 34).
  - Reproduzir: 2D na parede esquerda → "Módulo na lateral direita" → volte pro fundo: o módulo está na esquerda.
  - Causa raiz: ao voltar pro projeto, `toCanon` carimbava a parede da vista em tudo que estava na lista dela, inclusive no que foi mandado de propósito pra outra parede.
  - Correção:
    - `toCanon` mantém a parede escolhida de propósito durante a vista. Cópia ou peça nova sem parede continua na parede da vista, como antes.
    - `wvMandados()`, depois de cada toque, tira na hora do desenho da vista o que foi pra outra parede.
  - Arquivos: `app/src/main/assets/editor.html` (`toCanon`, `wvMandados`).
- **Não reproduzido pela interface:** tamponamento automático (com as réguas de 80) mudando ao trocar a parede do 2D.
  - Numa chamada direta (`wvGo` logo depois do `newTpl`, sem o desenho da criação) o tamponamento da ponta do canto ligava na vista da lateral e desligava no fundo.
  - Pelo caminho real (catálogo, espera e botões do cabeçalho; com e sem módulo no fundo) fica igual nas vistas, no 3D e depois de ida e volta.
  - Uma correção no `tampExposed` (d3862cee) foi desfeita: ela contrariava testes aprovados (`testPedraEmQualquerParede…`, `testDoisToquesNoVaoDeCimaAteOTeto…`, `testParedeEsquerdaNomesDosLados…`), que esperam o tamponamento na ponta do canto do módulo criado no 2D da lateral.
- **Comportamento correto:** réguas, tamponamentos e engrossos de cada módulo ficam no módulo e na parede dele em todas as sondas. Não achei régua de uma parede desenhada em outra.
- **Teste:** `testREGUAPAREDE_ParedeEscolhidaNaVistaDoLadoEOlharAsParedesNaoMuda`. Confere botões de parede e catálogo da outra lateral (falham no 154591e0), olhar as paredes não muda o projeto, e salvar e reabrir. Passa a 1366 e a 430.
- **Evidência:** `engenharia/evidencias/etapa2/item39_regua_parede/` (ANTES 154591e0 × DEPOIS; direita a 1366 e 430, esquerda a 1366).
- **Não verificado:**
  - paredes criadas no 3D: módulo não encosta nelas; painéis em outra parede já saem da vista antes de mudar (`rwAsk` → `wvExit`);
  - "Unir" (régua corrida) entre paredes diferentes: a união só existe no fundo (`unViz` ignora asa e canto).

## VISTA-3D (Chefe 28/11): «Isométrica», «Cima» e «Lado» do ⋯ Mais do 3D "sem função" na ParteB — Claude 4
- **Reproduzir:** `testNadaDeEnfeite3DEValoresParteB` a 1366 (integração 3 e 154591e0) dá "1 a 3 botões de vista sem função".
- **Causa raiz:** os botões giram a câmera (yaw/pitch), e os screenshots mudam. Mas `org3api.cam()` devolvia só zoom e deslocamento, então quem acompanha a câmera não via a troca de vista:
  - o laço que redesenha as medidas por cima do 3D (`tick`) só acertava na volta seguinte;
  - a sonda da bateria via "nada mudou".
  - Quando a vista já estava na tela, o aviso "Já está na vista…" aparecia e o teste passava. Por isso a falha oscilava conforme a ordem.
- **Correção (no app, não no teste):** `org3api.cam()` devolve a câmera inteira (`yaw`, `pitch`). Quem usa: o `tick` do 3D e as sondas NadaDeEnfeite.
- **Resultado:** ParteB passa a 1366 (168 s, antes da divisão).

## NADA-DIVIDIDO (Chefe 28/11): ParteB e Ajustes passavam de 120 s a 430 com a exploração completa — Claude 4
- **Pedido:** dividir em partes abaixo de ~90 s a 430, sem aumentar limite, cobrindo juntas os mesmos controles, e provar a soma.
- **Como:** cada parte recebe `window.PARTE[tela] = {setas, r:[[raiz_de, raiz_ate, sub_de, sub_ate]]}`.
  - raiz = controle da lista inicial da tela;
  - sub = controles do 1º nível que aparecem a partir daquela raiz; os de baixo vão junto do pai.
  - Uma raiz pesada é tocada em todas as partes que a dividem (é ela que faz os filhos aparecerem).
  - As setas de cada tela ficam numa parte só.
- **Partes e tempos a 430:**
  - ParteB1 3D sem o Pintar: 44 s, 54 controles;
  - ParteB2 Pintar, 1º nível 0–3: 29 s, 45;
  - ParteB3 Pintar, 4 em diante: 31 s, 5;
  - ParteB4 Valores: 42 s, 62;
  - AjustesParte1: 57 s, 36;
  - AjustesParte2 "Começar", 1º nível 2 em diante: 59 s, 70;
  - AjustesParte3: 26 s, 37.
  - A 1366: tempos iguais (44 / 29 / 30 / 41 / 58 / 58 / 25 s).
- **Prova da soma (430, chave = tela › controle):**
  - ParteB inteira: 125 controles. Soma das partes: 165 (as partes acham 40 cores do Pintar que o inteiro não alcança depois do modo Ambiente). Do inteiro, falta 1: o «▁» (`minb`) de Ambiente › Teto.
  - Esse «▁» oscila também na mesma sequência: a ParteB1 rodada 2 vezes a 430 alcançou numa e não na outra; a 1366 alcança. É da descoberta por exploração, não da divisão.
  - Ajustes inteiro: 121. Soma das partes: 122, faltando 0.
- **testouBastante:** mínimo de cada parte (40, 4, 4, 45 · 25, 40, 28). A soma passa dos 30/40 dos testes inteiros. Comentário NADA-DIVIDIDO nos testes.

## MINB-JA (Chefe 28/11): o «▁» de Ambiente › Teto ora entrava, ora não, na ParteB1 — Claude 4
- **Causa raiz:** o botão de minimizar dos quadros (`[data-minb]`) é posto por um `setInterval(scan, 500)`.
  - Quando um toque redesenha o quadro (aba Teto do it4), o «▁» some e só volta na próxima volta, em até 500 ms.
  - A sonda lê a tela 90 ms depois do toque: às vezes ele já estava, às vezes não. Para a pessoa, o «▁» piscava.
- **Correção (app):** depois de cada clique, change e input (na captura, porque o toque que redesenha costuma parar a propagação), o scan roda logo em seguida (`setTimeout(scan,0)`). O intervalo de 500 ms continua.
- **Prova:**
  - medido no navegador: o «▁» presente a 0 e a 90 ms depois de "Teto" (antes: ausente);
  - ParteB1 a 430, 3 de 3 rodadas com o «▁» pelo mesmo caminho (Ambiente › Teto › «▁»), 55 controles;
  - os 12 NadaDeEnfeite passam a 1366.

## MOVE-750 e TAMP-NEAR (ETAPA 3.1, Chefe 28/11, sonda s54 do Claude 5) — Claude 4
- **MOVE-750 (erro comprovado):** no 3D, escolher o tamponamento (2 toques) e tocar de novo nele mudava o módulo de lugar (x 5 → 800), sem aviso, no livre e na cozinha.
  - Causa raiz: toda escolha de peça arma o "mudar de lugar" pendente (`MDMV`, 12 s). No toque seguinte, `lbtRay` ignora as caixas do próprio módulo: o raio atravessava o módulo, batia no chão ou na parede de trás, e isso valia como "lugar novo" (`mdDropAt`).
  - Correção: se a superfície visível no ponto (`pickFace`) é do próprio módulo, não é lugar novo. O toque segue como escolha normal.
  - O gesto de mudar de lugar (2 toques no chão ou na parede) continua.
- **TAMP-NEAR (erro comprovado):** tocando a lateral, a porta, o rodapé, o fundo, a frente ou a travessa perto do tamponamento, o tamponamento "roubava" o toque.
  - Causa raiz: `tampNear` mede a distância até o retângulo da tela da placa. Uma placa fina vista de lado tem retângulo que cobre as peças do lado, então distância 0 e a peça escondida atrás ganhava.
  - Correção: a ajuda pra pegar o tamponamento fino só vale quando o toque não acertou peça nenhuma (toque no vazio, raio 18 px).
- **Teste:** `testETAPA3_ToqueNoMesmoModuloNaoMoveEPecaDaFrenteGanhaDoTamponamento`.
  - Confere tocar de novo no tamponamento (livre e cozinha) e o gesto pelo chão.
  - Confere 17 pontos inequívocos de peças em volta do tamponamento (iso, frente e lado), com a verdade dada pelo raio, como na s54.
  - No ANTES (cópia b780ebf0, sem estas duas correções): x 5→800 e 8 pontos errados. Depois: passa a 1366 e a 430.

## TOQUE-FINA e COOK-375 (telas de 375, matriz do Code 1, Chefe 28/11) — Claude 4
- **TOQUE-FINA (erro comprovado a 375×667):** 2 toques na base davam o acesso rápido em vez da edição dela (`testTOQUEPECA…`).
  - Causa raiz: a 375 a base fica com 3 px na tela, e a porta sobreposta (desenhada por cima) cobria o meio dela por arredondamento (a 430 a base ficava por cima).
  - Correção (`pcEdAlvo`): peça da estrutura desenhada mais fina que `SEL.div` (12 px) ganha uma faixa de 12 px em volta do meio dela nos 2 toques de editar. É a mesma ideia do `latBorda` da lateral. O meio do vão continua abrindo o acesso rápido.
  - Prova: TOQUEPECA passa a 375 e a 430. Rodado com a máquina livre: sob carga 28 ele levou 220 s e trocou os passos.
- **COOK-375 (erro comprovado a 375×667):** o toque no vidro fora das bocas não abria o quadro do cooktop (`isx2` null).
  - Causa raiz: `onBurner` dava no mínimo 12 px de raio por boca. A 375 a boca desenhada tem 9 px e fica a 12–16 px do meio do vidro, então o mínimo engolia o meio.
  - Correção: o mínimo do dedo vai até 70% da distância da boca ao meio do vidro. A 1366 nada muda (raio desenhado 16 px).
  - Prova: os 7 testes de cooktop passam a 375, 430 e 1366.

## GELA-375 (tela de 375, Chefe 28/11) — Claude 4
- **Erro comprovado a 375×667:** 2 toques na geladeira duplex dentro da caixa não abriam nada (`testDoisToquesFuncionamNaGeladeira…`, e o `doisToques` do `testTrocarDeParedeEMexerNaGeladeira…`).
- **Causa raiz:** depois do 1º toque a geladeira fica escolhida e ganha a alça de medida (`circle data-aph="w"`). A 375 a geladeira tem 37 px na tela e a alça cobre o meio dela. Os 2 toques caíam na alça, que não é eletro nem prateleira, e o handler não achava o módulo de baixo.
- **Correção:** nos 2 toques, a alça do eletro conta igual ao eletro e ao puxador da prateleira (regra DUPLO-TOQUE de 18/11): vale o módulo de baixo. 1 toque e arrasto na alça seguem iguais.
- **Prova:** os 15 testes com geladeira passam a 375, 430 e 1366.

## AMB-MIN-375 (tela de 375, Chefe 28/11) — Claude 4
- **Erro comprovado a 375×667:** minimizado, o quadro "✏️ Edição ambiente 3D" ficava com 76 px (`testEdicaoAmbiente3DParedeNo2DEAbasLimpas`, `min` falso, limite 70 px).
- **Causa raiz:** o título tem `min-width:120px`. A 360 px de largura útil, título e três botões não cabem numa linha e a barra quebrava em duas.
- **Correção:** só minimizado, o título pode encolher com reticências. Aberto continua igual.
- **Prova:** passa a 375, 430 e 1366.
- **Tentativas desfeitas (não estão no código):**
  - TOPO-375 (diminuir a escala do 2D pra sair de baixo do 🔓): quebrava `testRebaixoDoTetoEPainelAcompanha` a 375, porque o rótulo do rebaixo encurtava.
  - RIPADO-RAIO: não reproduzi o caso que ele corrigiria.

## ALTURA-667 (iPhone SE 375×667, Chefe 28/11: "confira se o controle fica fora de alcance… só ajuste o teste com prova") — Claude 4
- **Testes:** `testTocarEmQualquerMedidaDoVaoEDigitar`, `testToqueNoVaoComoNoIPhone…`, `testEtapa2VizinhoIgualBitABit…` (passam a 375×900, falham a 375×667).
- **Conferência (comportamento correto do app):** com a peça escolhida, a 375×667 o desenho começa em y 660. A medida "Vão de cima" fica em y 722, abaixo da dobra.
  - A página rola (altura 1638 px). Rolada até ela, a medida fica em y 324 e o toque pega a própria medida (`text data-q="rgv|0;r;0;A"`).
  - Não fica embaixo de botão nem fora de alcance.
  - Os testes tocavam ou arrastavam num ponto fora da tela, onde `elementFromPoint` dá nulo.
- **Ajuste dos testes (comentário ALTURA-667 em cada um):** rolar até o alvo antes de tocar ou arrastar, como a pessoa faria. Nenhuma expectativa mudou.
- **Prova:** os 3 passam a 375×667, 430 e 1366.

## PASSO-375 (tela de 375, Chefe 28/11) — Claude 4
- **Teste:** `testLiberdadeDeComposicaoMoverNo3DECanto…`. A 375 "ao soltar sem pergunta": o módulo nem andava.
- **Conferência (comportamento correto do app):** o mesmo arrasto (1400 mm, começando na porta do módulo 1) com toque real (CDP `dispatchTouchEvent`) anda e pergunta ao soltar:
  - 375: passos de 9,1 e 2,3 px;
  - 430: passos de 10,4 e 2,6 px;
  - 1366: passos de 16,3 e 4,1 px;
  - com mouse (CDP), a 1366: passos de 16,3 e 4,1 px.
  - Só os eventos de ponteiro sintéticos do teste, sem o toque por trás, precisam do 1º passo acima de `SEL.mov` (10 px). A 375 os 1400 mm são 91 px, e 10 passos de 9,1 px não engatavam.
- **Ajuste do teste (comentário PASSO-375):** nos arrastos longos o passo fica com pelo menos 11 px. O destino é o mesmo e nenhuma expectativa mudou.
- **Prova:** passa a 375, 430 e 1366.

## LED no ripado a 375 e vão de cima embaixo do 🔓 (Chefe 28/11) — Claude 4 · pendente de decisão
- `testLedNoRipado…` ("toque fora"): a 375, de perto, o ponto do teste (x 20, 45% da altura) cai na peça lateral do ripado (o raio acerta uma caixa dele). Não é "fora do ripado", então o app trata certo e escolhe o vão mais perto. O teste supõe parede nesse ponto, o que só vale a partir de 430. Ajuste proposto: o teste procurar um ponto onde o raio acerte a parede fora do ripado.
- `testDoisToquesNoVaoDeCimaAteOTeto…` (aéreo encostado na direita): a 375 o meio do vão de cima (7 px de altura) fica embaixo do 🔓 `#lockAll`. O resto da faixa continua alcançável.
  - Opção A: diminuir a escala do 2D a 375 pra parede sair de baixo dos botões. Testada e desfeita: quebra `testRebaixoDoTetoEPainelAcompanha`, porque o rótulo do rebaixo encurta.
  - Opção B: o teste tocar na parte livre da faixa.

## TIPO-SEGUE (item 24, Chefe 28/11, matriz do Code 1) — Claude 4
- **Erro comprovado:** com o balcão escolhido no 3D (`sel3`), o título "Editor de Móveis · Tipo: Superior" e o painel continuavam no aéreo, mesmo depois de fechar o 3D. É informação contraditória.
- **Causa raiz:** o título é escrito à mão em cada caminho de escolha (mais de 15 lugares). O `sel3` do 3D troca o `S.m` sem escrever o título e sem refazer o painel.
- **Correção (uma fonte só):**
  - depois de todo `panel()`, o título vem do `S.m`;
  - ao fechar o 3D, se o módulo escolhido mudou lá dentro, o painel é refeito.
  - Os caminhos de sempre não mudam.
- **Teste:** `testTIPOSEGUE_TituloEPainelSeguemOModuloEscolhidoNo3D`. Falha no `b780ebf0` ("título Superior · escolhido balcão") e passa a 375, 430 e 1366. NadaDeEnfeiteTelaPrincipal passa nas três.

## VAO-LIVRE (Chefe 28/11, decisão B para o vão de cima a 375) — Claude 4
- **Decisão do Chefe:** o layout não muda. O teste toca na parte livre da faixa (alcançável) e prova que o 🔓 e o vão não se confundem.
- **Teste `testDoisToquesNoVaoDeCimaAteOTeto…`:** os 2 toques vão no 1º ponto livre da faixa (o desenho, não um botão), a partir do meio. Onde o meio está livre, é o meio, como antes.
- **Prova nova (`cadeadoXvao`):** o toque no 🔓 não abre o vão e muda só o cadeado; os 2 toques na faixa livre abrem o vão e não mexem no cadeado.
- **Resultado:** passa a 375, 430 e 1366.
- O caso do LED no ripado fica com o ajuste do Claude 3 (db5c08d9).

## PECA-NO-TOQUE (Chefe 28/11: "exponha o que está no sel3 como window.pecaNoToque(x,y), a mesma lógica, sem copiar") — Claude 4
- **API:** `window.pecaNoToque(x,y)` → `{mi, pk, ppk, nm, face, ponto:[x,y,z], via, ambig:[{mi,pk}]}` ou `null`.
  - x,y em px do canvas do 3D.
  - `face`: 'esq' | 'dir' | 'baixo' | 'cima' | 'tras' | 'frente'.
  - `via`: 'face' (superfície da frente) ou 'tampNear' (ajuda do tamponamento fino no vazio).
  - `ambig`: outras peças a até 8 px.
  - Não seleciona nem muda nada.
- **Sem cópia:**
  - a escolha do `sel3` base virou `peca3(cx,cy)`, usada pelo próprio `sel3` e pela `pecaNoToque`;
  - o wrapper TAMP-NEAR usa a `pecaNoToque`;
  - `rayHits` passou a guardar também o ponto e a face do acerto (campos novos, quem já usava não muda).
- **Mesma ordem do toque:** sem peça no ponto exato e com parede no ponto, devolve `null`, porque o toque vai pra parede (escolha de porta/janela, que vem antes na cadeia do `sel3`).
- **Teste:** `testPECANOTOQUE_MesmaEscolhaDoToqueSemMudarNada`.
  - Grade proporcional à tela, nas vistas iso, frente e lado, com balcão e aéreo.
  - Toda resposta é igual à escolha do `__sel3` no mesmo ponto, com formato completo, e não muda o projeto.
  - Passa a 1366, 430 e 375.
- Os 159 testes de 3D, seleção e tamponamento a 1366: 158 passam. A única falha é a `PosicaoDigitadaPertoDaParede…`, já conhecida e vinda do Code 2.

## TOQUE-FINA, ajuste (achado do Claude 3, 28/11) — Claude 4
- **Erro comprovado (regressão do e8b5de4e):** `testPuxadorBolaNaoEngoleOToqueNemOsDoisToquesDoMovel` falhava a 1366. Os 2 toques no puxador bola do "Rack suspenso basculante" (módulo não escolhido) não abriam o menu do vão.
  - Busca por commits: c1cc2616 passa, e8b5de4e falha. A causa não foi a `peca3` do 3D.
- **Causa raiz:** a faixa de 12 px da peça fina (`finaBorda`) pegava os 2 toques no puxador, que fica perto de uma peça fina. Além disso, ela percorria as peças de todos os módulos e lia pelo índice do `partsOf` do módulo tocado.
- **Correção:**
  - a faixa só vale quando o dedo cai num retângulo de peça (a porta que cobre a base de 3 px); puxador e outros elementos seguem a regra deles;
  - só as peças do próprio módulo entram.
- **Prova:** os 18 testes de puxador e TOQUEPECA passam a 1366, 430 e 375.
- **2º ajuste (mesmo dia):** `testParedeEsquerdaToqueDoisToquesEArrasto…` falhava a 430 desde o e8b5de4e.
  - Os 2 toques no meio do vão das gavetas (sobre a frente de gaveta) pegavam a "Travessa frontal", que fica atrás das frentes. Isso abria a edição; o painel rolava e o resto do roteiro caía fora da tela.
  - Correção: a faixa só vale pra peça fina que aparece em algum ponto (a base a 375 aparece numa tira embaixo da porta). Peça toda coberta não ganha faixa, e o meio do vão volta a ser o acesso rápido.
  - Prova: ParedeEsquerdaToque, PuxadorBola, TOQUEPECA e ToqueNoVao passam a 430, 375 e 1366.
- **PASSO-375, revisto (28/11):** fica a correção do Code 2 (bbe5e688), que manda todos os pointermove ao canvas, como o toque real faz, e não depende da zona morta. O ajuste do passo ≥ 11 px (da053985) foi desfeito neste ramo. Sem o bbe5e688, o teste falha a 375 neste ramo sozinho; integrado, passa.

## RAIO-EXATO (ETAPA 3.1, Chefe 28/11: zerar as seleções inequívocas erradas) — Claude 4
- **Achado (s54 dos projetos, com os acertos do raio de cada falha):**
  - o raio do app aceita 0,5 mm de tolerância na borda de cada caixa;
  - a verdade (o que se vê) não tem tolerância;
  - a borda da porta, do lado de fora dela, a menos de 0,5 mm, ganhava da lateral, do fundo ou da travessa que aparecem ali de verdade;
  - de duas laterais encostadas na mesma profundidade, ganhava a do vizinho.
  - Entre esses casos estão os 3 que o Claude 3 viu na escolha do LED (lateral do aéreo em P1; lateral e fundo do nicho em P3).
- **Correção (`rayHits` + `pickFace`):** o `rayHits` marca o acerto exato (`ws`). O `pickFace` prefere a peça exata mais perto; sem acerto exato (peça fina), segue a tolerância de sempre.
- **Resultado (s54, só projetos):** 96,8% → 99,1%, vizinho 3 → 0, inequívocos 100% (352/352).
  - Os 6 que sobram são a régua do engrosso do tamponamento, escolhida sozinha pela regra A50 (é a caixa da frente no ponto).
  - A s54 agrupa a régua com o tamponamento principal e conta erro. Isso é critério da sonda; avisado ao Claude 5.
- Regressão (3D, seleção, toque, porta, gaveta a 1366) e a s54 do catálogo inteiro estão rodando.
- **Regressão (265 testes de 3D, seleção, toque, porta e gaveta a 1366):** 263 passam. Uma falha é a `PosicaoDigitada…` (Code 2). A outra, `testToqueNo3DAchaAPecaCertaEBordaFina` (bad 5), vem da "verdade" do teste (`__rayMod` → `lbtRay`), que tinha a mesma tolerância de 0,5 mm.
  - Nos pontos que divergem, a escolha nova bate com a verdade exata. Ex.: vista [1.1, 0.4], ponto 676,202: o `__rayMod` dizia "Porta", e a escolha e o raio exato dizem "Lateral esquerda".
  - Correção do oráculo, não do teste: o `lbtRay` ganha o modo exato (opcional, só o `__rayMod` usa); os outros usos não mudam.
  - Os 18 testes de toque no 3D, LED e lbt passam a 1366 e a 430.

## MOVE-ELETRO e eletro na frente (s54 do catálogo inteiro, 28/11) — Claude 4
- **s54 de falhas de seleção com o RAIO-EXATO (catálogo inteiro, 1366):**
  - todas as peças 95,1% → 97,4%; vizinho 3 → 0; pequenas 93,4% → 97,5%; p95 11,6 ms.
  - Inequívocos: 99,4%. As 15 que sobram são todas da "Caixa da geladeira" (side by side e duplex).
- **Causa nas 15:**
  - (a) Onde a geladeira está na frente do tamponamento, a verdade da s54 (só caixas de módulo) apontava o tamponamento escondido. O toque, certo, vai pra geladeira.
  - (b) O toque seguinte da sonda caía no "mudar a geladeira de lugar" que o toque anterior deixou armado (a limpeza da sonda não desarma o `FRMV`).
- **Erro comprovado do app (família do MOVE-750):** escolher a geladeira e tocar de novo nela dava "📍 Geladeira mudou de lugar · Em cima, na altura 2500 mm" e gravava um passo no desfazer. Ela não sai do lugar (fica presa na caixa), então o aviso é falso.
  - Causa: o raio do "lugar novo" (`lbtRay`) ignora as caixas do próprio eletro e bate no que está atrás.
  - Correção: se a superfície da frente no ponto é o próprio eletro, ele continua escolhido e o app avisa "já está escolhido · toque 2 vezes onde quer ele".
- **`pecaNoToque`:** se o que está na frente no ponto não é peça de módulo (eletro, pedra, painel), devolve `null`, como o toque. Antes devolvia a peça escondida atrás.
- **Teste:** `testMOVEELETRO_TocarDeNovoNoEletroNaoMudaDeLugarEPecaAtrasNaoE`. Falha no f4f6c34e ("DIZ QUE MUDOU DE LUGAR"; "devolveu peça escondida") e passa depois. Os 31 testes de geladeira, eletro, ETAPA3 e PECANOTOQUE passam a 1366 e a 430.
- **Para a s54 (Claude 5):** a verdade precisa contar eletros na frente, e a limpeza entre toques precisa desarmar o "mudar eletro de lugar".
## Fita na régua de engrosso de 80 (decisão do Adauto 28/11, 3): o plano desenhava 4 lados e o orçamento cobrava 0 — Code 2
- **Causa:** as réguas de 80 só existem na lista de corte (`cutLines` divide o tamponamento de 30 em face + réguas). O plano pintava a fita pelo nome (`edgeSides`: "Tamponamento…" = 4 lados), e o orçamento (`mCost`) só via as peças do módulo, onde a régua não existe.
- **Correção:**
  - `edgeSides` dá "sem fita" para "… · engrosso 80" (o padrão que o orçamento cobrava).
  - `mCost` soma a fita marcada à mão nas réguas (`m.fitaMan`, pelo pk da régua), com a medida da régua.
  - Uma fonte só para lista, plano e orçamento.
- **Teste:** `testEtapa2FitaNaReguaDeEngrosso80BordaPorBordaListaPlanoEOrcamentoIguais` (padrão, marcar a frente de UMA régua = +0,720 m, orçamento igual, desfazer, projeto antigo).
- **E1 (430):** o controle tocado no fim do painel pulava 44 px, porque a rolagem batia no fim. Um espaço temporário no fim do painel corrige. Conferido em `testEtapa2TravessaETeto…` (`telaNoFim`), a 1366 e a 430.
## ITEM2-ATRAVESSADA (28/11): base atravessada no canto L e no canto cego (qual passa inteira, A ou B) — Claude 5
- **Pedido:** Adauto 28/11 (DECISOES "5 pendências", nº 1). No canto cego vale a leitura do Chefe de 28/11, a opção (c). O botão é do Code 2.
- **Contrato com o Code 2:** `m.cnPassa = {base:'A'|'B', rod:'A'|'B'}`, gravado no módulo do canto (canto L ou cego). Sem o campo, tudo fica como sempre foi. Leitura: `cnPassa(m,key)`. Par do cego: `cnPassaCego(m)`, nos dois sentidos. Motivo de não aplicar: `cnPassaInfo(m)`.
- **Canto L (`m.corner`, `partsOf0` + `BX` do 3D):** antes, a parte do fundo passava sempre inteira. Agora o B é o espelho exato das contas do A, trocando fundo ↔ lado. Base e rodapé têm escolhas separadas.
  - Medidas com 900/900/560, chapa 15, fundo 6, nesta ordem: base fundo/lado · rodapé frente fundo/lado · rodapé trás fundo/lado.
    - A: 894/334 · 364/349 · 864/834;
    - B: 334/894 · 349/364 · 834/864.
- **Canto cego:** são 2 módulos retos (o cego e o 1º da parede lateral). Hoje não se encostam. Só funciona com o "Unir" (as duas marcas `m.une` iguais).
  - **Rodapé, pelo recuo do lado (`rodLados`):** frente, trás, fechamento, divisória e travessas do pedestal acompanham.
    - A: o do cego passa inteiro e o da asa vai até encostar no rodapé da frente dele (+84 mm, ou +105 depois de a asa encostar na régua espaçadora).
    - B: o da asa passa inteiro até o rodapé traseiro do cego (fica no recuo de trás, como todo rodapé) e o do cego encurta onde ela cruza.
  - **Base: não aplicada.** O painel cego e a porta descem na frente da base, cobrindo 5 mm da borda, e a régua espaçadora sai 40 mm para a frente. A base da asa só passaria entrando neles (a sonda mostrou a sobreposição). Fica como está e `cnPassaInfo` diz o porquê. Perguntado ao Chefe/Adauto.
  - **Tamponamento da asa entre os dois, ou laterais até o piso:** não mexe e avisa.
- **Erro encontrado ao fazer (corrigido):** o encaixe automático do canto (CANTO-SOZINHO: o módulo mexido anda até encostar, medido pelo contorno no 3D) passou a ver o rodapé atravessado. Com o B, mexer 10 mm no módulo da parede lateral fazia ele pular sozinho para 1216. Correção: o rodapé atravessado por escolha não entra nesse contorno (`ext()`). Provado: sem a correção, 1216; com ela, 621.
- **Risco identificado (anterior, não mexido):** o 1º módulo da parede lateral criado junto de um canto cego anda sozinho de 600 para 621 ~1 s depois (CANTO-SOZINHO encostando na régua espaçadora de 40 mm). Isso também acontece no código de antes. Se está certo é decisão do Chefe (§12: é criação, não alteração).
- **Testes** (os dois falham no código de antes e passam depois):
  - `testCantoLBaseAtravessadaLadoAouBBaseERodapeEspelhadoSemSobreposicao`: E/D × A/B, base e rodapé separados, partsOf = 3D = corte, mesma área no orçamento, 0 sobreposição, laterais por fora, salvar/reabrir, desfazer.
  - `testCantoCegoRodapeAtravessadoLadoAouBEncostaOuPassaInteiroSemSobreposicao`: E/D × sem escolha/A/B, 0 sobreposição entre TODAS as peças dos dois (portas, régua, laterais, fundo), partsOf = 3D = corte, base fica e avisa, não anda sozinho, tamponamento, sem Unir, salvar/reabrir, desfazer.
- **Outros módulos:** o aéreo não tem base nem rodapé. O canto do guarda-roupa usa o mesmo bloco do canto L. Os pés de metal ficam de fora porque não têm peça corrida. As corridas (`moldRuns`/`lrRows`) leem `cl`/`rodLados`, então acompanham.

## Matriz de dispositivos (Code 1, 28/11): 3 achados do Chefe para o Code 2 — Code 2
- **(1) S.teto={} gravado só por trocar de aba no 🧱 Ambiente.**
  - Causa: o tratador de cliques do painel fazia `S.teto=S.teto||{}` antes de saber se algum valor do teto ia mudar.
  - Correção: o S.teto nasce só ao escolher um valor (ligar/esconder, cor, veio, rebaixo).
  - Varredura dos outros painéis (🧱 Ambiente e abas, abas do módulo, Ajustes, Valores, Plano de corte, Preços, todos os botões do cabeçalho): nenhum outro grava nada só por abrir ou fechar.
  - Teste: `testEtapa2AbrirEFecharPaineisNaoMudaOProjetoNemCriaTeto`. Antes falha com "teto:undefined→{}"; depois passa.
- **(2) Liberdade de composição, mover no 3D a 375, "não pergunta ao soltar".** Não é defeito do app.
  - O teste mandava só o 1º movimento ao canvas e os demais ao #v3. A 375 o 1º passo (9,1 px) não passa a zona morta de 10 px, e o arraste nunca começava. A 430 o passo é 10,4 px.
  - No toque de verdade, todo movimento vai ao elemento onde o dedo encostou. Com isso, a 375 o móvel anda e a pergunta aparece.
  - Teste ajustado (todos os movimentos no canvas), com comentário. Passa a 375×667, 430 e 1366.
- **(3) Plano de corte a 375×2: 4 textos cruzando o contorno (o "#11" da torre por vãos).**
  - Causa: com densidade 2, o plano sai pequeno na tela e a fonte desce mais (≈0,35 da letra) do que a métrica medida a 100 px (0,26). Era o mesmo efeito do iPad (CPMET-IPAD), que só ligava no iPad.
  - Correção: a mesma medida em escala pequena vale para densidade ≥ 2. O computador (densidade 1) fica idêntico.
  - Conferido: plano legível (3 terços, cm/mm), CORTEPRIORIDADE, NOMEIPAD e zoom passam 10/10 a 375×667×2, 430×900×3 e 1366.
## CANTO-NASCE (28/11): o 1º módulo da parede lateral criado junto do canto cego andava SOZINHO até encostar — Claude 5
- **Erro** (era risco no ITEM2-ATRAVESSADA; o Chefe classificou como erro em 28/11 pela regra "o app não mexe uma vírgula"): ao criar o 1º módulo da parede lateral junto de um canto cego, ele nasce em 600 e, ~1 s depois, anda sozinho para 621 (E) ou 651 (D), encostando na régua espaçadora do cego.
- **Reproduzir:** Balcão canto cego + "módulo na lateral" (addWing). Espere 1,5 s: x passa de 600 para 621/651 sem nenhum toque. Sonda p8c no código de antes: 600 → 651.
- **Causa:** CANTO-SOZINHO (`rodar`, no IIFE de `cantoEncosta`) faz andar até encostar quem "foi mexido ou acabou de entrar" (POS sem anotação). O módulo recém-criado contava como mexido.
- **Correção:**
  - O módulo que ACABOU DE NASCER (`!POS.has`) não anda. Fica onde nasceu e vira a sugestão `libSugere(...,'encosta')`: "Canto: dá pra encostar o módulo no módulo do canto (x 600 → 621 mm)", botão "Encostar no canto", desfazer.
  - Quem a pessoa arrastou ou digitou continua encostando como sempre.
  - Sugestão velha (o módulo já saiu da posição) some.
  - Ao abrir um projeto a assinatura (`SIG`) é zerada: um projeto com o mesmo desenho do anterior não era conferido, e por isso a sugestão aparecia só às vezes.
- **Teste:** `testCantoNasceModuloNovoNaParedeLateralNaoAndaSozinhoViraSugestaoComDesfazer` (E e D, 2 vezes seguidas, aplicar, desfazer, reabrir, mexido). Falha antes e passa depois. O `testCantoCegoRodape…` passou a encostar pelo botão.
- **Ampliado (Chefe 28/11, o risco virou erro):** NENHUM módulo anda sozinho até encostar. Mexer nele não faz andar, seja posição de arrasto ou digitada, troca de tamponamento ou mudança de largura. Ele fica onde a pessoa deixou e aparece "Encostar no canto". A prévia é refeita quando a folga muda (ex.: tamponamento 621 ↔ 651), sem mover nada. O botão leva ao x da prévia, e o ↶ desfaz.
  - O teste confere x = 610 bit a bit (`Object.is`) nas três mudanças, nos dois lados.
  - O `testCantoCegoRodape…` mexido +10 agora fica em 631 (antes voltava a 621). Expectativa mudada por esse pedido do Chefe, de 28/11.

## ITEM2-ATRAVESSADA · base do canto cego (Chefe 28/11, opção b) — Claude 5
- A base da asa vai até a face do 1º obstáculo real do cego que cruza com ela: porta, painel cego ou régua espaçadora (descem 5 mm na frente da base). Ela não entra nesse obstáculo.
  - E: a régua cruza a asa, face em 621. A base fica 900 com a asa encostada (antes da escolha ela entrava 21 na régua quando a asa estava em 600).
  - D: a régua não cruza a asa e a face da porta está em 581, então a base estica +40.
- No B a base da asa também não passa por baixo da porta (entraria 5 mm): fica igual ao A, e `cnPassaInfo` diz o porquê. A base do cego não muda.
- A base atravessada também sai do contorno da CANTO-SOZINHO (senão o módulo andaria ao ser mexido).

## CANTO-NASCE · as duas versões (Chefe 28/11, aguardando o Adauto · conflito com o PEDIDO 52) — Claude 5
- **Conflito:** o PEDIDO 52 diz "chegando perto, encostam certinho" (ímã automático). A regra de 27/11 diz "o app não altera uma vírgula sozinho". O Chefe levou ao Adauto e pediu que o cdfe7a8 não seja integrado até a resposta.
- **Chave `window.CANTO_IMA_ARRASTO`:**
  - **A (false, padrão hoje):** nada encosta sozinho, nem no arrasto; tudo vira "Encostar no canto".
  - **B (true, leitura do Chefe):** o ímã vale só no ARRASTO da própria pessoa. O gesto é detectado assim: o x ou a parede do módulo escolhido mudou entre encostar e soltar o dedo (`pointerdown`/`pointerup` em captura). Ele encosta e o ↶ desfaz o gesto inteiro. Criar, trocar tamponamento, mudar largura e digitar continuam só sugerindo, com o x igual bit a bit.
- **Teste:** `testCantoImaDuasVersoesArrastoDaPessoaEncostaSoNaVersaoBORestoSoSugere` cobre as duas versões. Se o Adauto escolher B: basta pôr a chave em `true` e acrescentar ao teste do PEDIDO 52 os casos com gesto ("encostados", como era).

## CANTO-NASCE · VERSÃO B autorizada pelo Adauto (28/11) — Claude 5
- **Decisão do Adauto (28/11), com condições:**
  - o ímã vale só no arrasto manual, no 2D e no 3D;
  - a pessoa pode ligar e desligar o ímã;
  - o encaixe é preciso, sem sobreposição e respeitando os tamponamentos;
  - nenhum vizinho muda;
  - criar módulo ou mudar medida, porta, tamponamento ou parede só sugere;
  - todo encaixe desfaz e refaz;
  - projeto antigo fica como foi salvo;
  - a pessoa põe o módulo onde quiser.
- **Implementação** (`editor.html`, bloco "canto entre paredes"):
  - **Chave:** `CANTO_IMA_ARRASTO` passa a ser `true` por padrão. A versão A continua alcançável com `false`.
  - **O que conta como arrasto:** o dedo encosta em `#svg`, `#plan`, `#ambplan` ou `#cv3`, anda pelo menos 4 px, e o x ou a parede de **um** módulo muda entre encostar e soltar. Botão, campo e toque parado não contam.
  - **Liga/desliga:** usa a opção que já existia, "🧲 Ímã" dos Ajustes (`PR.ima`, guardada). A nota da opção agora explica o canto.
  - **Desfazer/refazer:** o encaixe é um passo próprio do histórico (`histTick` + `LASTT=0` antes de mover). O 1º ↶ volta onde a pessoa soltou, o 2º desfaz o arrasto, e o ↷ refaz os dois passos.
  - **Só o arrastado anda:** a condição `__arrasto.m===anda` garante isso.
- **Erro achado nos testes novos, dependência B (comprovado):**
  - **O que acontecia:** na vista da parede lateral, o `confineAll` põe o módulo escolhido que andou no começo da parede (`WV.st.ws + lt`, 630). Isso desfazia o encaixe do ímã no balcão (621, o encosto real pelo 3D, o mesmo do botão "Encostar no canto"), que ficava afastado 9 mm sem aviso.
  - **Correção:** o redesenho logo depois do encaixe é feito com `S.m=null`, então não conta como "o escolhido andou". A trava continua igual no arrasto e em todo o resto.
  - **Aéreo:** não era afetado.
- **Testes:**
  - `testCantoImaDuasVersoesArrastoDaPessoaEncostaSoNaVersaoBORestoSoSugere`, reescrito. As expectativas mudaram por este pedido; o comentário do teste diz qual pedido e a data. Cobre:
    - versão A e B;
    - arrasto no 2D e no 3D;
    - vizinho igual bit a bit;
    - ↶↶↷↷ (610/600/610/621);
    - salvar e reabrir igual, inclusive projeto salvo afastado;
    - tamponamento e largura (x igual, só sugere);
    - gesto fora do 2D/3D, toque parado e ímã desligado (só sugere).
  - `testModulosDeParedesDiferentesEncostamNoCantoSemEntrar` (PEDIDO 52): ganhou 6 casos de arrasto. Aéreos e balcões, cantos E e D, ficam "encostados · fundo igual"; o caso longe fica "afastados 489 mm · fundo igual". Os casos sem arrasto continuam "sugere encostar" e o botão encosta.
  - **Antes da correção** (mesmo teste, 28/11): `arrastoBalcoesEsquerdo`/`Direito` = "afastados 9 mm", e `Barrasto` = "610 · x 610 → 621" com o gesto fora da superfície.

## AUDITORIA 3.9 (Adauto 28/11): trocar de parede/câmera — Code 2
- Detalhe completo em `engenharia/AUDITORIA_3_9_TROCA_DE_PAREDE.md`. Dois defeitos corrigidos:
  - régua/peça da parede esquerda desenhada fora do espelho (`#emov`/`#emlp` por fora do `#wvmir`);
  - virar canto deixava molduras que sumiam ao reabrir (`cnVira` sem a regra do canto).
- Troca de parede, câmera e reabrir: iguais bit a bit nos ambientes L e cantos cegos.
- Para decisão: a perna do canto não aparece na vista lateral (igual no publicado).

## Canto cego (Adauto 28/11): a divisória ia até o fundo e atrapalhava a prateleira — Code 2
- Antes: divisória com a profundidade toda (560), e a prateleira em 2 pedaços (um por vão).
- Agora (módulo novo, ou pelo botão no antigo): divisória de 80 encostada na frente e prateleira inteira atrás.
- Projeto antigo intacto.
- Teste: `testEtapa2CantoCegoDivisoria8cmPrateleiraInteiraAtras`. Cobre catálogo inteiro E/D/inferior/superior/torre sem sobreposição no 3D, corte e fita, editar, digitar, desfazer/refazer, reabrir, duplicar, antigo e botão.
- Prints: `diagnosticos/etapa2/code2/cego_div8_{antes,depois}.png`.

## LED-QLK · botões do quadro do LED no 3D travavam o módulo (28/11) — Claude 4
- **Módulo:** quadro do LED no 3D (`#it4`) do módulo, da prateleira e da ilha. Todo botão dele: ligar/desligar, perfil, onde fica e cor.
- **Como reproduzir (68b49b78):** aéreo com LED → 3D → abrir o quadro do LED → tocar em "💡 Apagar" ou num perfil.
  - O LED não muda.
  - O módulo fica travado (🔒) sem a pessoa pedir.
- **Causa raiz:** o cadeado do cabeçalho é `data-qlk="1"`. O tratador dele (captura em `it4Box`, `if(d.qlk)`) pegava qualquer `data-qlk`, e os botões do LED também usam `data-qlk` (`on`, `k`, `c`, `pf`, `pos`). Ele parava o evento e trocava `o.lock`.
- **Correção:** o tratador do cadeado só age com `d.qlk==='1'`. Os botões do LED voltam para o tratador deles (o mesmo de sempre).
- **Outros módulos conferidos:**
  - LED livre (`data-lvl`), barra do ripado (`data-rlon`), espelho (`data-qorg`) e "todos" (`data-clon`) não usam `data-qlk`: não eram afetados.
  - O cadeado do módulo, da peça e da geladeira continua no mesmo botão.
- **Teste:** `testLEDESTADO_LigaDesligaMostraOEstadoEAAcaoEmTodoLugarSemMudarAFuncao` (`modulo`, `prateleira`, `moduloSemTravar` e `perfilMuda`). Falha no 68b49b78 e passa depois.
## PISTAO · pistão/articulador da basculante fora das ferragens e do orçamento — Claude 3 (decisão do Adauto 28/11, DECISOES_TECNICAS @888603db)
- **Pedido:** o pistão entra nas ferragens (hwOf) e no orçamento; quantidade e valor unitário editáveis; sem duplicar; desenho 3D religado, metálico, abrindo com a porta; vale no aéreo basculante e nos racks basculantes; lista = orçamento = 3D.
- **Antes:** só o desenho existia, guardado e desligado (BAS-DOB). Ele só apareceria se o hwOf tivesse pistão, e o hwOf nunca tinha. O orçamento não cobrava. O item manual 'Pistão / articulador' de Outros materiais existia, sem quantidade automática.
- **Uma conta só (window.pisDe):**
  - cada 'Porta' do partsOf em vão basculante leva pisQ(vão) peças: padrão 2, um de cada lado, igual ao desenho;
  - abre pra cima = pistão a gás, abre pra baixo = articulador;
  - quem usa a conta: hwOf (lista), mCost.pis → budget (hw: pis × PR.pistao), prAuto (linha 'Pistão a gás / articulador (basculante)' com preço editável, em PRLIST) e o 3D (window.__BASPIS = pisQ do vão; caixas marcadas b.pist, fechada e aberta).
- **Quantidade editável:** −/＋ "Pistões por porta" no vão, nos dois painéis.
  - Painel antigo: m.v[i].pisQ.
  - Editor por vãos: n.p.pisQ, levado para p.basv.
- **Duplicidade:** a linha automática avisa quando o item manual 'Pistão / articulador' também tem quantidade no projeto (não apaga nada sozinha).
- **Preço:** começa em R$ 0, como os preços novos (LED-LIVRE).
- **Projeto antigo:** nada é gravado; vale o padrão 2.
- **Testes:**
  - testPISTAO_BasculanteListaOrcamentoE3DComQuantidadeEPrecoEditaveis: aéreo, 2 racks e editor por vãos; −, desfazer, salvar e reabrir. Falha antes (HEAD 888603db: sem linha 'pistao') e passa depois.
  - testBASDOB: expectativa mudou pelo pedido (comentário com a data).
- **Evidência:** tools/sondas/etapa2_c3/pistao_basculante_antes_depois.png. Render 4–5 ms.

## DIV-CEGO-LIVRE · divisória do canto cego: opção "sobe até a travessa" jogava fora a altura editada; medida digitada saía 1 mm menor — Claude 3 (decisão do Adauto 28/11, DECISOES_TECNICAS @888603db)
- **Pedido:** manter o funcionamento atual com a opção de subir até a travessa, com liberdade total de dimensão e posição, sem interferência automática.
- **Erro 1 (comprovado):**
  - Reproduzir: editar a altura da divisória no 3D (500) e ligar "Divisória interna sobe até a travessa". A altura voltava a 675.
  - Causa: o wrapper cgDivTopo recalculava p.y/p.h depois do poOne, por cima das bordas do usuário (m.po).
  - Correção: a opção sobe a medida-base (p.base) e mantém as bordas por cima. Altura 500 + 55 da subida = 555; desligar volta a 500.
- **Erro 2 (comprovado):**
  - Reproduzir: no editor de peça, digitar 480 na profundidade da divisória dava corte 479.
  - Causa: e3Type partia do desenho (560,8, com décimo) e não do corte (560).
  - Correção: quando o desenho tem décimo, a conta parte de RNDC (corte). O número digitado vira a medida de corte. Vale para qualquer peça (componente compartilhado); peças com medida inteira não mudam.
- **Teste:** testDIVCEGO_DivisoriaDoCantoCegoLivreComOpcaoDeSubirAteATravessa, cego E e D. Cobre: campos do editor (altura, profundidade), andar 30, opção ligada/desligada, lista = 3D, salvar/reabrir e desfazer. Falha antes (prof 479; sobe 675) e passa depois.
- **Ajuste pela decisão do Chefe/Adauto (28/11, "o número digitado é a medida"):** sem deslocamento.
  - Ligar "sobe até a travessa" põe a altura que encosta na travessa (675) e guarda a altura digitada antes (m.cgDivMem).
  - Desligar volta ao último valor digitado (500).
  - Digitar a altura com a opção ligada (campo ou ajuste fino; gancho cgDivEdit em e3Type/e3Fine) vale o número exato (450) e desliga a opção. O quadro mostra "(desligada pela edição da altura)" (m.cgDivEd).
  - testDIVCEGO ajustado: ligar 675 → desligar 500 → ligar 675 → digitar 450 = 450 com a opção desligada → reabrir 450 → desfazer.

## ETAPA 3 · 3.3/3.5 (parte 1) · LED recusado no balcão; LED entrando no vizinho / atravessando peças / maior que a face; destaque errado; corrediça sem pk — Claude 3 (Chefe 28/11, sonda s54 do Claude 5)
- **LED-QUALQUER (comprovado):** "＋ No módulo escolhido" e o "💡 Pôr LED" do quadro recusavam balcão, gaveteiro e canto.
  - Causa: ledOk (só aéreos, cristaleira, vidro) usado como trava, contra a regra "sem limitação artificial".
  - Correção: qualquer módulo; ledOk fica só no "todos embaixo dos aéreos", que é o menu que facilita.
  - Teste: testLEDQUALQUER.
- **LED-CAIXA (comprovado):** lvlAdd criava o LED na face inteira (u20, L = face − 40), sem olhar o resto.
  - Na face encostada no vizinho, entrava na lateral dele.
  - Na lateral de dentro de uma estante, atravessava as 5 prateleiras.
  - Na borda de 6 mm do fundo, o perfil de 12 mm passava da face.
  - Correção (lvlFit, na criação): o LED nasce só no trecho livre da face.
    - Obstáculo = qualquer caixa, do módulo ou de outro, na faixa do perfil × 10 mm na frente da face.
    - Trecho escolhido: o que contém o ponto tocado (4º parâmetro de lvlAdd, a ligar no pecaNoToque do Claude 4); sem ponto, o maior.
    - Sem trecho de 50 mm ou face mais estreita que o perfil: aviso, e nada é criado.
    - Depois de criado, o LED é livre (só pela mão da pessoa).
  - Teste: testLEDCAIXA.
- **DESTAQUE-FIM (comprovado):** tamponamento, travessa e batente não acendiam; porta e frente acendiam o módulo inteiro.
  - Causa: o laranja era pintado no meio do build (passada única por módulo). Peças desenhadas depois não acendiam e as que copiam a cor da frente copiavam o laranja.
  - Correção: uma passada no fim do build (último wrapper do escopo) acende as caixas com pk igual ou ppk = peça-mãe (engrossos do tamponamento).
  - Teste: testDESTAQUE, 5 modelos com 100% (antes: balcão 11/16, gaveteiro 12/19, aéreo 5/9).
- **IDS-CORR (comprovado):** a corrediça telescópica tinha 18 caixas sem pk e sem marca (gaveteiro de 3).
  - Correção revista: dar pk de peça quebrou a regra "o 3D não inventa peça" (testCatalogoInteiroMesmaPeca e testToPecaQueO3DOfereceApagar). Ferragem não é peça. A corrediça fica sem pk, identificada pelo nome e marcada ferr=1, como a dobradiça.
  - testDESTAQUE: caixa sem pk só se for ferragem marcada.
- **Auditoria de LED do catálogo (antes × depois, normal e espelhado):** rodando. A tabela vai para o Chefe e para o Claude 5 medir.

## LED-FORA · "toque fora do ripado abre o LED do vão 8" a 375 (matriz do Code 1) — Claude 3 (Chefe 28/11)
- **Reproduzido** a 375×812: o teste toca em (20 px, 45%) achando que é parede. Nessa largura o ripado chega na borda da tela: rled3api.at(20, …) acha o vão 0 (centro em x 39), e o toque cai em cima da 1ª ripa.
- **Comportamento do app: correto** (regra do LED no ripado: o dedo não precisa acertar os 15 mm do vão; troca para o vão tocado). O vão foi de 9 para 0. A mensagem "Vão 8" era a anterior, que continuou na tela. O LED não foi para outro lugar: foi para onde o dedo tocou.
- **Teste:** o toque "fora" agora procura um ponto da tela sem ripado embaixo (rled3api.at nulo). A expectativa é a mesma de antes ("Toque num vão do ripado", nada criado), em qualquer largura. Comentário no teste com pedido e data.
- **Validação:** os 3 testes LedNoRipado passam a 375 e a 1366.
- **Mensagem desatualizada (Chefe/Adauto 28/11; comprovado):**
  - Antes: trocar de vão pelo toque não dizia nada, e a mensagem do vão anterior ficava na tela ("Vão 8" com o vão 10 aberto, ou com o vão 1).
  - Correção: cada troca de vão mostra "💡 Vão N" do vão atual.
  - Teste: LedNoRipadoDoisToques confere msgOutroVao e msgVao0. Falha antes e passa depois, a 375 e a 1366.

## LED-TOQUE · "💡 Toque na peça" com a escolha comum do toque, ponto tocado, destino aceso e escolha simples — Claude 3 (Etapa 3 · 3.3/3.5, Chefe 28/11)
- **Antes:**
  - O toque do LED usava a escolha própria do LED (lvlPickFace), diferente da seleção.
  - O LED pegava a face inteira, sem olhar o ponto tocado.
  - Nada mostrava o destino.
- **Agora:**
  - Usa window.pecaNoToque (Claude 4, claude/etapa2-claude4 @b3029da7), a mesma escolha do toque: superfície da frente, sem atravessar.
  - O ponto tocado (ponto[x,y,z]; desgirado no móvel girado) vai para o lvlFit e decide o trecho do LED (o vão tocado).
  - O destino acende (SEL3) e a mensagem diz a peça e a face.
  - Com ambig (2+ peças a até 8 px), aparece uma escolha simples ("Em qual peça vai o LED?", um botão por peça; o destino acende ao passar). Nada é criado até escolher.
  - Sem pecaNoToque (ramo sozinho), segue o lvlPickFace antigo.
- **Teste:** testLEDTOQUE, estante aberta.
  - Toque na quina: 4 opções, nenhum LED, destino aceso; escolher a 2ª cria o LED no fundo.
  - Toque claro na face de dentro da lateral, no 2º vão: LED em y 436..729 (vão 434..731) e a lateral acesa.
  - Passa no editor juntado (meu ramo + Claude 4). No meu ramo sozinho acusa "pecaNoToque FALTA (vem do Claude 4)": vale na integração.

## LED-DESTINO · "＋ No módulo escolhido" mostra o destino antes de criar — Claude 3 (Etapa 3 · 3.5, decisão do Chefe 28/11)
- **Decisão:** o botão continua sendo o LED de módulo (o que ele cria não muda, §0/§1). Antes de criar, mostra o destino e acende o lugar; só cria no "Pôr aqui".
- **Antes:** o LED era criado na hora, sem mostrar onde.
- **Agora:**
  - Prévia "💡 O LED vai no rodapé do Base N" (base) ou "embaixo do Superior N (luz na bancada)" (aéreo), com a peça acesa (Rodapé do pedestal ou Base inferior). Botões [Pôr aqui] e [Cancelar].
  - Canto em L: antes era recusado com "Toque num módulo primeiro" (motivo falso). Agora diz que o LED de módulo não vai no canto em L e aponta o "💡 Toque na peça".
- **s54 (6):** passa a medir o "Toque na peça" (combinado com o Claude 5).
- **Teste:** testLEDQUALQUER confere a prévia, o lugar aceso, que nada é criado antes do OK e o LED aceso depois. Comentário com pedido e data.

## LED-HOST · LED na porta caía na dobradiça; frente de gaveta não criava LED nem avisava — Claude 3 (s54 do Claude 5, 28/11)
- **Reproduzir:** Aéreo 2 portas, lvlAdd(0,'Porta#1',1).
  - No 5067fec, o LED era criado em cima da dobradiça, calado.
  - Depois do LED-CAIXA, era recusado com "tem 12 mm e o perfil precisa de 12 mm" (43 das 44 recusas da s54).
  - Gaveteiro: lvlAdd na Frente de gaveta não criava nada e não avisava.
- **Causa:** lvlHost pegava a 1ª caixa com o pk (na porta, a dobradiça: b.ferr, 12×48×38) e pulava caixas com perfil (pf/poly; frente com cava). O aviso da face estreita exigia PW+1.
- **Correção:**
  - lvlHost usa a CHAPA: a maior caixa com o pk que não é ferragem. Peça com perfil usa a caixa que envolve o perfil. Sem chapa, avisa.
  - O aviso aceita face = perfil (12 mm cabe).
  - A dobradiça da própria peça conta como obstáculo no lvlFit.
  - Projetos antigos: o dado do LED não muda; o desenho passa a ficar na chapa da porta (onde ele está vinculado).
- **Teste:** testLEDHOST. Porta (frente e dentro) e frente de gaveta criam na chapa sem bater em nada; borda de 6 mm recusa com o aviso certo. Falha antes e passa depois.

## DESTAQUE-FIM (parte 2) · os 76 casos de destaque que sobraram na s54 (99,3%) — Claude 3 (28/11)
- **Levantados** com uma s54 que lista só as falhas de destaque. Três padrões:
  - **A (46):** "Tamponamento direito (régua)#1" (nichos abertos, módulo superior livre, cristaleira) acendia também a base inferior, as laterais e a base superior. Causa: o build_eng3 (réguas e engrossos do tamponamento) ainda pintava o laranja no meio do build (mk: c.c=laranja), e o caixote do nicho copiava a cor da 1ª régua.
  - **B (27):** Porta#2 do canto em L (aéreo, guarda-roupa, P4) acendia a base e a travessa. Causa: o pós-processo do canto (po das peças do canto) também pintava no meio do build.
  - **C (3):** "Frente com recorte" do forno e do micro (Torre por vãos) não acendia nada. Causa: as caixas dela são nol (moldura sem contorno) e a passada final pulava nol.
- **Correção:**
  - Tiradas as 5 pinturas de laranja do meio do build (réguas, canto em L, módulo livre, os 2 fundos); só a passada final acende.
  - A passada final só pula o brilho do LED (ledl), não as caixas nol.
- **Teste:** testDESTAQUE com a régua da s54 (só caixas com o pk ou ppk escolhido) e os modelos dos achados.
  - Antes: canto em L 6/7 (Porta#2 → base); torre 21/23 (frentes com recorte → nada).
  - Depois: 100% nos 8 modelos.

## LED-AMBIG · "Toque na peça" pedia escolha em 57% dos toques — Claude 3 (decisão do Chefe/Adauto 28/11)
- **Antes:** qualquer peça a até 8 px (pecaNoToque.ambig) abria a escolha. Prévia da s54: 176/310 toques.
- **Regra:** a peça da frente pelo pecaNoToque vai direto. A escolha só aparece quando o ponto é de verdade de outra peça: amostras a ±1 px, a peça do centro aparece em no máximo 1 das 4 e outra domina (2 ou mais). Peça fina vista de lado (2–3 px) vai direto.
- **Alvo:** a peça-mãe (ppk), como a seleção; o engrosso do tamponamento leva para o tamponamento. A ferragem nunca é alvo (LED-HOST).
- **Medições** (s54 P1–P5, editor juntado com o Claude 4):
  - ±2 px: 66/310 escolhas (21%), peça 100%;
  - ±1 px: 37/310 (11,9%), peça 99,6%;
  - regra do centro: medindo.
- **Teste:** testLEDTOQUE, com 3 partes: a quina vai direto na peça da frente; o toque claro põe o LED no 2º vão; com pecaNoToque simulado, a emenda pede escolha e a peça fina não. As chamadas usam window.pecaNoToque, o contrato combinado com o Claude 4.

## PAREDE-3D · ORDEM-CHAVES · RP-VISTA (auditoria 3.9 de troca de parede, parte 3D, pedido do Chefe 28/11) — Claude 3
- **Pedido:** com o 3D aberto durante a troca de parede e girando a câmera, snapState, partsOf e caixas do 3D iguais bit a bit; paredes laterais e espelhada (esquerda), paredes criadas no 3D, L e canto cego, régua/ripado na parede certa. Base: sonda do Code 1 (`tools/sondas/troca_parede_code1.js` @a3fd122a), adaptada no scratchpad (4 cenários: cantos, demo, closet, lateral) + cenário "fora do padrão" (sobreposições, fora da parede, painel sobre painel, aéreo dentro da torre).
- **Erro 1 — PAREDE-3D (comprovado).** Com o 3D aberto, `wvGo('e'|'d')` rodava `toView` e o 3D redesenhava só os módulos daquela parede (cozinha: 79 caixas em vez de 616; teste: 213/80). Causa: na vista lateral `S.mods` só tem os módulos da parede, e o `build` lê `S.mods`. O `open3D` já fazia `toCanon`, mas a troca com o 3D já aberto não. **Correção:** o `build` do 3D roda sempre no canônico (wrapper `build_wv`, último do escopo do 3D: `toCanon` → build → `toView` da parede, o mesmo jeito do `snapState`). A troca de parede com o 3D aberto continua funcionando (o 2D fica na parede; criar móvel na lateral com o 3D aberto segue igual — 1ª tentativa, que só guardava a escolha, quebrava os 3 testes `testParedeEsquerdaMovelNovoCatalogo*` e foi desfeita, §0). Na tela real o 3D cobre os botões de parede (conferido em 1366×900 e 390×844); a troca com o 3D aberto vem por código. **Ajuste (bateria completa):** o wrapper só age com o 3D de tela cheia visível (`#v3` sem `hidden`): as Vistas da perspectiva do 2D (`EM.mvVista`) na parede do lado usam o mesmo `build` e devem desenhar a vista da parede (`testPedraEmLApareceNaParedeDoLado2DIgualAo3D` pegou: 19 em vez de 8 com textura).
- **Erro 2 — ORDEM-CHAVES (comprovado).** `toView` apaga `wing`/`wall` e `toCanon` põe de volta no fim do objeto: o projeto salvo depois de trocar de parede tinha os mesmos dados com o JSON em outra ordem (não era igual bit a bit). **Correção:** `toView` guarda a ordem das chaves (`st.KO`) e `toCanon` devolve a chave pro mesmo lugar (`koFix`). Valores não mudam.
- **Erro 3 — RP-VISTA (comprovado, §12).** A regra "painel é sólido" (`rpForaDoMovel`, roda em todo `draw`) não mexe em painel de parede lateral (`a.wall!=='f'`), mas na vista lateral o painel fica sem `wall` e era recortado: SÓ DE OLHAR a parede, ripado 1500/0 100×2000 virava 1535/820 65×930; no cenário fora do padrão, 3 painéis cortados (rq1, rq3, rq4). **Correção:** na vista lateral (`body.wv`) a regra não roda — o painel da lateral fica como a pessoa fez, igual a quando a vista é o fundo. Avisos de "não cabe" continuam (sem mexer em medida).
- **Comportamento correto / não é da troca:** `wing` undefined→0 ao reabrir acontece também salvando no fundo (normalização do `loadState`, mesmo significado). `S.mi`/`S.m` (módulo selecionado) muda com a vista: é seleção da tela, não dado do móvel. Relógio do forno/micro no 3D segue a hora do aparelho (a sonda fixa `__RELOGIO_FIXO`).
- **Risco identificado (fora do 3.9, decisão do Chefe/Adauto):** `rpNoOverlap`/`rpClampWall`/`rpForaDoMovel` ainda mudam painel sozinhos no `draw` do fundo (painel sobre painel, passando do teto/parede, em cima de módulo). Pelo §12 isso deveria virar aviso + botão. Não mexi.
- **Não verificado aqui:** "Canto em L (aéreo)" e "Balcão 2 portas" em x=2100 na parede esquerda não entram ("Não tem espaço livre") — fluxo de criação, lado da estrutura (Code 2).
- **Testes:** `testPAREDE3D_TrocaDeParedeCom3DAbertoNaoMudaNadaBitABit` e `testRPVISTA_OlharParedeLateralNaoRecortaPainelNemMexeEmNada` — falham na versão anterior (3/9 iguais, JSON diferente; "e MUDOU" rq1) e passam depois. Sonda: todas as trocas "igual" nos 4 cenários + fora do padrão.
- **Erro 4 — PIS-ESPELHO (comprovado, meu, do PISTAO a06c0316).** `testParedeEsquerdaMovelNovoCatalogoPrimeiroTerco` falhava no HEAD 5a243b37 (`cat_3d` 1: Rack suspenso basculante). O compasso (abre pra baixo, 5 mm) do lado direito usava o recuo do pistão a gás (x1−28, 8 mm): ficava 3 mm fora do espelho. **Correção:** recuo pela largura de cada um (`x1−20−wP_`); pistão a gás não muda. Só posição de desenho 3D; nenhuma medida.
- **Bateria:** PAREDE3D, RPVISTA, ParedeEsquerdaMovelNovoCatalogo (3 terços), PISTAO, BASDOB passam; PAREDE3D/RPVISTA/PrimeiroTerco falham na versão anterior.
- **Expectativa atualizada (§6):** `testOrganizacao3DClienteEModoPessoa` `ledBase` false → true, por pedido aprovado LED-QUALQUER (Etapa 3 · 3.3, Chefe 28/11: LED em qualquer módulo). Comentário no teste.

## CUP-GRADE (desempenho do toque, pedido do Chefe 28/11, achado do Code 1 na 3.7) — Claude 3
- **Problema:** no projeto grande o toque ficou +13 a +20% mais lento (CPU 6×). Medido aqui (39 módulos, ~3100 caixas, 999 canecos): `cupTrim` = 1/3 do `build` que roda a cada toque — compara cada caneco com TODAS as caixas. `fitaColOf` pesa pouco (1,3 ms por build a 1×, 257 chamadas).
- **Correção:** grade na planta (x,z, 200 mm) entrega pra cada caneco só as caixas que podem encostar, **na mesma ordem** (índice crescente) e com **a mesma conta por par**; caixa grande/sem número entra sempre. Sem cache (nada pode ficar velho). `window.__CUPLENTO=1` volta pro caminho antigo (só pra teste).
- **Prova:** catálogo inteiro em 12 cenas (paredes laterais e giro, 7518 canecos): `JSON.stringify(__boxes())` idêntico grade × antigo. A CPU 6×: build 424–502 → 326–346 ms; cupTrim 147–174 → 40–46 ms por build (sem cupTrim nenhum: 281 ms). O toque inteiro no Chromium sem GPU (SwiftShader) é dominado pelo desenho (~2,5 s a 6×) e não serve de régua; o número do Code 1 (410 ms) é de outro ambiente.
- `fitaColOf` não mexido (custo pequeno; cache só traria risco de cor velha).

## RLED-VAZIO (pedido do Chefe 28/11, achado do Code 1) — Claude 3
- **Erro comprovado:** ripado SEM LED: tocar "Tirar", uma cor da luz, uma cor do perfil ou 💡 criava `S.rp[i].rled={c,pf,on,v:{}}` vazio, com `snap()` (13 passos de desfazer) e projeto "alterado" (autosave). Fere "o app não mexe uma vírgula sozinho".
- **Causa:** `rledSet`/`rledClick` faziam `if(!a.rled)a.rled=rledNew()` antes de saber se havia LED.
- **Correção:** `rledTem(a)` (tem vão com LED). Sem LED: "Tirar" não grava; cor/perfil ficam só na escolha da tela (`LK`) e valem no 1º LED; 💡 avisa que ainda não tem LED. A barra mostra a escolha (`rledVer`). Com LED: igual a antes.
- **Teste:** `testRLEDVAZIO_RipadoSemLedNaoGravaNadaAoTocarOsControles` — antes: rled gravado, snap 13, projeto mudou; depois: 14 controles × 2 (sem vão / com vão escolhido) sem gravar, snap 0; 1º LED com a cor e o perfil escolhidos; com LED cor/perfil/apagar/tirar como hoje. Testes de LED do ripado (29) passam (LEDTOQUE só na integração com o Claude 4).

## RP-SUGESTAO · RP-PAREDE (painel existente não muda sozinho; pedido do Chefe 28/11 pela regra §12 do Adauto) — Claude 3
- **Pedido:** o draw não altera mais x/y/w/h de painel existente, em nenhuma parede; aviso técnico (o quê, onde, quanto); botão "Ajustar painel" com prévia e desfazer usando a MESMA conta; criação continua encaixando; projeto antigo reabre idêntico. Família: ripado, liso, com LED, 3 paredes.
- **Reprodução (sonda + teste):** projeto antigo com ripado em cima do balcão, liso sobre liso, painel passando da parede/teto, começando antes da parede, prateleira com LED dentro do balcão, ripado com LED e fileira com ±junta, nas 3 paredes. Só de ABRIR, 7 painéis mudavam e um virava 2 (25→26).
- **Causas (todas comprovadas com armadilha no setter):** `rpForaDoMovel` (recorta em volta do módulo), `rpNoOverlap` (empurra/encurta o vizinho), `rpRowRepair` chamado no `loadState` (fileira ±junta, com toast "Placas corrigidas"), `rpMagnet` dentro do `roomClamp` (gruda junta −60…+40 mm e parede 1 mm em placa parada). `rpClampWall`/`roomClamp` já respeitavam o `rpConhecido` (REG12-PAINEIS 25/11).
- **Correção:** as 4 regras não mexem em painel conhecido (`rpConhecido`) que não está sendo arrastado; `loadState` não chama mais o `rpRowRepair` (fica atrás de `__RPROWAUTO`, desligado). Arrasto continua grudando e painel novo continua nascendo encaixado. Avisos novos (`rpAvisos`, somados ao `fgForaParede`): painel sobre painel (quanto), painel dentro do móvel (quanto, qual módulo), fileira ±junta. Botão 🔧 Ajustar painel no quadro do painel (2D): aparece quando o painel está num aviso; a prévia roda a conta de antes numa cópia e devolve os mesmos objetos; Aplicar = `snap()` + a conta (rpRowRepair da fileira, rpNoOverlap, rpClampWall, roomClamp, rpForaDoMovel) com o painel e os que encostam nele tratados como novos (`__RPAJ`); ↶ desfaz.
- **Erro achado no caminho — RP-PAREDE (comprovado):** o `rpMagnet` juntava placas de paredes DIFERENTES com o mesmo x (placa do fundo encurtada 15 mm por uma da parede esquerda). Agora só da mesma parede (arrasto e junta).
- **Teste:** `testRPSUGESTAO_PainelExistenteNaoMudaSozinhoAvisoEBotaoAjustar` — abrir/olhar e,d,f/3D/salvar-reabrir: igual; prévia = ajuste antigo (ripado 500/0 900×2200 → 570/820 830×680 +1 placa; liso 2400 600 → 2615 385; 1315 585 → 1345 570); aplicar e desfazer volta igual; 8 avisos de sobreposição e 4 de móvel.
- **Mudança de comportamento (pedido aprovado):** arrastar/esticar um painel por cima de outro que já existia não empurra mais o vizinho; soltar um painel existente em cima do móvel não recorta mais. Fica aviso + botão.
- **Não verificado:** o botão no quadro do painel do 3D (rp3b) — por enquanto só no 2D.

## TOQUE-RAPIDO (desempenho do toque em projeto grande, pedido do Chefe/Adauto 28/11: "respostas imediatas aos toques") — Claude 3
- **Problema medido (CPU 6×, 39 módulos, ~3100 caixas):** escolher uma peça no 3D (`sel3`) refazia a cena inteira (`build`, ~280 ms) só pra trocar o laranja do destaque; o toque de escolher peça levava ~420 ms.
- **Causa:** o destaque (DESTAQUE-FIM) é pintado no fim do `build`; não havia como trocar a peça acesa sem refazer tudo.
- **Correção:** o destaque guarda a cor de antes de cada caixa acesa (`HI_`); `__hiFast()` devolve essas cores e acende as novas com a MESMA regra, sem refazer a cena. Só quando nada mudou desde o último build: `snap` (toda mudança passa por ele), abrir/desfazer, troca de parede, mudança na assinatura da geometria (posição/medida dos módulos, quantidade de painéis/pedras/objetos/aberturas/paredes, passos do desfazer), o minuto do relógio do forno, e modos de pintura/LED/foco/só a pedra/desenho → build cheio como antes. Usado no `sel3` (escolher e soltar a peça).
- **Dependência achada e tirada:** a régua de engrosso da peça-mãe escolhida ganhava a cor da frente no meio do build (regra `SL_`); na tela não aparecia (o destaque pinta de laranja por cima, `ppk===K`), mas deixava a cor de baixo depender da seleção. Removida: o build cheio ficou idêntico ao anterior nas 121 seleções comparáveis (a cena 3 do catálogo varia entre dois carregamentos da MESMA versão: ids do relógio).
- **Prova:** catálogo inteiro (12 cenas, paredes laterais e giro), 132 seleções: caminho rápido × build cheio idênticos (`JSON.stringify(__boxes())`), rápido usado nas 132. CPU 6×: destaque 280 → 2 ms; escolher peça (`__sel3` inteiro, com desenho e quadro da peça) 420 → 89 ms.
- **Teste:** `testTOQUERAPIDO_SelecaoNoTresDeSemRefazerACenaIgualAoBuildCheio` (4 cenas, 44 comparações; depois de mudar, refaz tudo; o toque real passa pelo rápido).
- **Achado para o próximo passo (não mexido):** um toque em porta/frente abre a porta com animação e refaz a cena a cada quadro (3 a 6 builds por toque, ~300 ms cada a 6×), e um `re3` agendado depois do `draw` (linha ~15681) refaz de novo. A geometria muda de verdade (porta abrindo), então a solução é refazer só o módulo da porta — refatoração maior, precisa de autorização.

## DIV-CEGO-LIVRE × divisória de 8 cm (conflito de integração, Claude 3, 28/11)
- **Erro comprovado (na integração):** `testDIVCEGO` — com o embrulho do Code 2 (m.cgDivP, divisória de 8 cm encostada na frente), a profundidade DIGITADA na divisória (480) voltava pra 80: o embrulho gravava `cw=D` por cima do que o editor da peça guarda (`ek/ef` sobre a medida mostrada). Fere §4 (medida é do marceneiro) e o pedido "todas as peças editáveis".
- **Correção (as duas funções valem, §0):** a divisória continua nascendo com 80 e encostada na frente; com medida digitada, `cw = 80 + ek + ef` (480), e a prateleira de trás usa a profundidade real da divisória. Expectativa do padrão 560 → 80 atualizada no teste (pedido do Adauto, Code 2 88887e3a).
- **Testes:** 32 de canto cego/divisória passam (os do Code 2 inclusive).

## NOME-ELETRO-TOQUE · 2 toques na peça embaixo do nome da geladeira não faziam nada (2D, 28/11) — Claude 4
- **Módulo:** caixa da geladeira side by side (laterais + aéreo), no desenho 2D.
- **Como reproduzir (68b49b78):** modelo sozinho, nada escolhido → 2 toques no meio da "Prateleira fixa (em cima da geladeira)" ou das laterais, na altura do nome "Geladeira 912 × 1780". Nada abre.
- **Causa raiz:**
  - o nome do eletro (`tx(...)` no desenho dos eletros, "APM[t].n + medida") é desenhado por cima do módulo, sem `pointer-events="none"`;
  - o toque caía no `<text>`, que não está dentro do `#mod`;
  - o `pointerup` do `#svg` saía em "!g_" (nada).
- **Correção:** só esse nome ganha `pointer-events="none"`. É só informação; o desenho não muda.
  - O `tx()` geral não mudou, porque textos dentro de grupos com `data-*` precisam do toque.
- **Achado pela sonda `tools/sondas/s55_selecao_2d.js`** (nova), com o catálogo inteiro e os projetos do s54, a 1366, 430 e 375, nos zooms 1×, 2,5× e 6×, sem nada escolhido e com o próprio módulo escolhido. Peça de estrutura, ponto do centro:

  | Tela | Antes | Depois |
  |---|---|---|
  | 1366 | 99,9% | 100% |
  | 430 | 99,8% | 100% |
  | 375 | 99,9% | 100% (5685/5685) |

  - **Frentes:** abrem o menu do vão do módulo certo em 100%.
  - **Vizinho:** 0.
  - **Toque mudou o projeto:** 0.
- **Zona de controle:** ponto embaixo da alça da divisória (`data-d`) abre a divisória. É controle de arrastar a divisória, com a largura do dedo; fica registrado como zona de controle, não como erro.
- **Teste:** `testNOMEELETROTOQUE_DoisToquesNaPecaEmbaixoDoNomeDaGeladeiraAbremAPeca`, com 2 toques de verdade (pointer events). Falha no 68b49b78 e passa depois.

## FERR-TOQUE · tocar na ferragem no 3D não escolhia nada (28/11) — Claude 4
- **Módulo:** seleção 3D (`peca3`, base de todos os toques: `sel3`, `pecaNoToque`, LED na peça).
- **Como reproduzir (68b49b78):** fila balcão + gaveteiro + balcão → 3D de cima (pitch 1.5, o máximo do dedo) → tocar onde a corrediça aparece na frente da lateral. Nada é escolhido.
- **Causa raiz:** `pickFace` devolve a caixa mais perto, que é a corrediça (ferragem, sem `pk`). Sem `pk`, o `peca3` devolve "sem peça".
- **Correção:** `ferrB`/`semFerr`. Ferragem sem `pk` (b.ferr ou nome Corrediça/Dobradiça/Pistão/Puxador/Suporte/Trilho/Pé) é transparente para o toque, que fica com a peça de trás no mesmo raio (exata primeiro, igual ao `pickFace`).
  - Peça com `pk` não muda.
  - Puxador com `pk`/`ppk` não muda.
- **Achado pela s54 do Claude 5 rodada em 6 vistas extremas** (de baixo, rasante, de cima, laterais) × 3 zooms nos projetos:
  - antes: 99,7% e inequívoco 100%;
  - as outras falhas eram da sonda (verdade sem caixa `nol`, que é desenhada), com sugestão passada ao Claude 5.
- **Teste:** `testFERRTOQUE_FerragemNaFrenteNo3DPassaPraPecaDeTras`. Acha sozinho os pontos de corrediça na frente (de cima, 1× e 2,6×) e confere que a porta de frente continua igual. Falha no 68b49b78 e passa depois.
## BASE-MONTAGEM (Adauto 28/11, aprovado) + risco latPiso sem latFora — Claude 5
- **Pedido:** 3 modelos de montagem da base, com cartões e ilustração 3D própria:
  - nos Ajustes (padrão do módulo novo);
  - minimizado no painel de cada módulo, fechado por padrão;
  - a mesma lógica em guarda-roupa, closet, multiuso e torres;
  - nada muda sozinho, com desfazer, e projeto antigo intacto.
- **Implementação** (`editor.html`, bloco "BASE-MONTAGEM", sem segunda lógica):
  - os modelos só ligam `latPiso`/`latFora`/`rodMm`, que o `partsOf`, o 2D, o 3D, a lista, o corte e o orçamento já usavam;
  - linha compacta na aba Estrutura, antes de "Regras do módulo";
  - cartões nos Ajustes, antes de "Base dos módulos de baixo…", que fica igual;
  - campos de altura e de recuo da frente do rodapé.
- **RISCO comprovado (latPiso sem latFora):**
  - **Prova:** guarda-roupa 2 vãos com `latPiso=true` e `latFora=false`. A lateral esquerda (y 0→2400) atravessa a Base inferior de 1800: o sólido do 3D se sobrepõe em 15×15 mm.
  - **Quem cria esse estado hoje:** nenhum caminho; criar, `baseTodos` e "Aplicar em todos" ligam `latFora` junto. Só projeto antigo ou dado editado ficaria assim.
  - **Correção:** aviso no painel + botão "Pôr a base entre as laterais" (vira o modelo 1, com ↶). Nada sozinho.
- **Testes:**
  - `testBaseMontagemTresModelosEmTodaAFamiliaEDSemSobreporListaIgual3DComDesfazer`: 8 modelos × fundo/E/D × 3 bases = 72 casos, sem lateral dentro da base, lista = 3D, lateral começando no lugar certo, base com a largura certa, (3) com o rodapé dos Ajustes, cartão do painel, ↶/↷ e modelos misturados.
  - `testBaseMontagemAjustesProjetoAntigoSugestaoDoAutoCorteOrcamentoERiscoLateralNaBase`: Ajustes sem mexer no existente, módulo novo, balcão fora, (3) com sugestão/botão/↶, projeto antigo bit a bit, salvar e reabrir, copiar módulo, bases unidas, corte e orçamento voltando ao centavo, e o risco.
  - No a3dfc00 (sem a implementação) os dois falham.
- **Achado à parte (comportamento antigo, não mexido):** abrir um projeto normaliza `wing: undefined → 0` (igual no a3dfc00).

## BASE-MONTAGEM em todo módulo com base (Adauto 28/11, substitui a regra por tipo) + canto em L — Claude 5
- **Decisão do Adauto:** nada de restrição por altura ou por categoria. Os 3 modelos valem para todo módulo que pode ter base. `vale(m)` = não é aéreo, não é caixa da geladeira e tem "Base inferior" no `partsOf`. `m.baseFam` continua gravado, mas não filtra.
- **Levantamento família × modelo** (sólido do 3D, todas as peças menos ferragens, comparado com o módulo como nasce hoje): nenhuma sobreposição nova em balcões, gabinetes (inclusive suspenso), racks (inclusive suspenso), cômoda, criado-mudo, escrivaninha, penteadeira, estante, sapateira, canto cego, torres, guarda-roupas, gola e tamponamentos.
- **ERRO COMPROVADO, corrigido: no canto em L o modelo (1) não descia a lateral até o chão.**
  - **Causa:** o bloco do canto no `partsOf` não usava `latPiso`.
  - **Correção:** com `latPiso` e rodapé de MDF (sem pés), as duas laterais do fim (`Lateral direita/esquerda` e `Lateral do canto (fim do lado)`) passam a ter `Lh + rodapé` e chegam ao chão. O 3D segue a peça (`Y(p)`).
  - O rodapé do canto já terminava 1 espessura antes do fim (entre as laterais) e a base já parava na lateral com `latFora`.
  - Conferido em cozinha E/D, com base atravessada A e B, e no canto do guarda-roupa E/D: lista 805 = 3D 0→805, sem sobreposição.
- **Como nasce hoje** (sem padrão nos Ajustes, nada muda na criação): todo módulo nasce (2) "lateral sobre base". Só os modelos do catálogo que já vêm com laterais até o piso nascem (1).
- **Teste:** `testBaseMontagemTodasAsFamiliasComBaseSemSobreporNadaEBasesIndependentes`:
  - 30 casos × 3 modelos;
  - 2/3/4 balcões e guarda-roupas encostados, cada um com 1 base e 1 rodapé próprios, nada unido.
- As expectativas de `tipo` e `balcao` nos outros 2 testes mudaram por esta decisão; o comentário do teste diz qual decisão e a data.
## CABEC-MEDIDA · "Editando: Base · L × A × P" ficava com a medida velha (item 24, 28/11) — Claude 4
- **Achado:** Code 1, `claude/etapa2-code1` @b8066fc2.
- **Como reproduzir:** balcão 900 → digitar Largura 600 no painel. O cabeçalho continua "Base · 900 × 820 × 560", agora e depois do change.
- **Causa raiz:**
  - o cabeçalho era escrito uma vez só, dentro do `modBar()`, quando o painel é montado;
  - enquanto se digita o painel não remonta (para não perder o campo);
  - depois do change ele também não remonta na aba 0.
- **Correção:** o texto vem de uma função só (`modHdrTx`), e o `<b data-modhdr>` é relido de `S.m` a cada `draw()`. O `draw` roda em toda mudança: digitar, setas, arrastar 2D/3D, ↶/↷, abrir projeto. Nada mais muda.
- **Família conferida** (digitar, comparar o cabeçalho com a medida):
  - "✏️ Editando só" (barra do módulo sozinho): já atualizava;
  - quadros do 3D (módulo, eletro): já atualizavam;
  - edição da peça ("✏️ Editando: Base inferior"): mostra só o nome, sem medida;
  - porta, vão e painel: não têm cabeçalho com medida;
  - listas de corte: são montadas ao abrir.
- **Teste:** `testCABECMEDIDA_EditandoMostraAMedidaAtualEmQualquerMudanca`. Cobre largura, altura, profundidade (digitando e depois), ↶, ↷, arrastar a alça no 2D, ＋10 no quadro 3D e reabrir projeto antigo (sem gravar). Falha no 68b49b78 e passa depois.

## SELM · 7.1 seleção múltipla (Evolução Pro, Adauto 28/11) — Claude 3
- **Pedido:** selecionar vários módulos por toque e por área, como entrada do alinhar (Claude 6) e das próximas ferramentas (7.2, 7.3, 7.5, 7.10).
- **Feito:** botão "☑ Vários" na barra do 2D. Ligado: toque no módulo (2D e 3D) marca/desmarca; arrastar no vazio do 2D marca por área (retângulo). Lista por **uid** (não índice), na ordem do toque (1º = referência). Realce: contorno azul tracejado no 2D (referência mais grosso) e o azul suave da escolha no 3D. Faixa "☑ N módulos marcados · Limpar · Concluir" com `#selmacts` pras ações dos outros. Interface: `SELM_ids()`, `SELM_mis()`, `SELM_set()`, `SELM_clear()`, `SELM_toggle(mi)`, `SELM_modo(v)`, evento `selm:change`.
- **Regras:** só seleção da tela — não entra no projeto, não grava desfazer, não muda medida/posição. Módulo apagado sai da lista; abrir outro projeto limpa; desfazer mantém o que ainda existe. Desligado, os toques e gestos são os de sempre.
- **Teste:** `testSELM_SelecaoMultiplaPorToqueEAreaSemMudarOProjeto` (falha antes: SELM_modo não existe; passa depois).
- **Pendente:** peças e painéis na seleção (hoje só módulos), seleção por área no 3D.
## PORTA-RAPIDA (1) (toque em porta com o 3D aberto; Chefe/Adauto 28/11, timebox 1h30) — Claude 3
- **Medido (CPU 6×, 39 módulos):** cada toque em porta montava a cena 4 vezes (≈1,1–1,6 s de build): a animação da porta (`anim3`, build por quadro) e, depois, o B21 (re3 agendado depois do `draw`) montava mais uma vez, porque a animação chama `build()` direto e o B21 só sabia do `re3`.
- **Correção (1):** os builds são contados (`__B3N`); o re3 agendado pelo B21 não roda se a cena já foi refeita depois do último desenho. Mudança pelo 2D com o 3D aberto continua aparecendo na hora (B21).
- **Resultado:** 4 → 3 builds por toque em porta; build por toque ≈1,1–1,6 s → ≈0,85–1,4 s a 6×. Teste `testPORTARAPIDA_ToqueNaPortaNaoMontaACenaDeNovoDepoisDaAnimacao` (antes: re3 extra 1; depois: 0; quadro final igual ao build cheio; 2D → 3D na hora).
- **Pendente (2):** refazer só o módulo da porta durante a animação. O build tem passadas globais (cupTrim entre vizinhos, pintura, LED, paredes/chão); não ficou provado bit a bit dentro do timebox — não entrou.

## FERRTOQUE-375 · o teste do FERR-TOQUE não achava pontos em tela de celular (28/11) — Claude 4
- **Reprovação do Code 1 (016f6d01):** `testFERRTOQUE_…` dava "poucos pontos: 0" a 375 e 430 e passava a 1366. O iPhone do CI (440×956×3) também falharia.
- **Causa: enquadramento do teste, não o app.** No canvas de 375×489, de cima e com zoom 1×, a corrediça tem 1–2 px de largura e a grade de 6 px passava por cima. Medido a 375:
  - zoom 1×: 0 pontos com grade de 6 px, 17 com grade de 2 px;
  - zoom 2,6×: 30 pontos com grade de 3 px;
  - zoom 5×: 28 pontos com grade de 6 px;
  - em todos os pontos, o toque escolheu a peça de trás.
- **Correção do teste, sem afrouxar:** zoom 2,6× e 5×, e a grade acompanha a tela (2 px a 375, 6 px a 1366). A exigência é a mesma: ≥ 6 pontos com ferragem na frente, todos no mesmo módulo e na peça de trás, e a porta de frente igual.
- **Prova:**
  - passa a 375×667×2, 430×900×3, 440×956×3 e 1366×768;
  - sem o FERR-TOQUE (68b49b78), falha a 375 com "nada";
  - os outros 8 testes meus (NOMEELETROTOQUE, CABECMEDIDA, LEDESTADO, MICROTRAVA, PECANOTOQUE, MOVEELETRO, TIPOSEGUE, REGUAPAREDE) passam a 375×667×2 e a 440×956×3.

## BASE-MENU-GAVETA (Code 2 achou, Chefe 28/11): a linha "Montagem da base" entrava no menu rápido da Gaveta do editor por vãos — Claude 5
- **Sintoma:** `testEditorPorVaosDoisToquesNoVaoAbreMenuRapidoComAsAbasEBotoesDoPainel` → "gav · botões 13" (esperado 12).
- **Causa (minha):** o wrapper do `panel()` do BASE-MONTAGEM punha a linha antes de "Regras do módulo" e, quando não achava essa seção, no FIM do `#bd`. A aba Gaveta do editor por vãos não tem a seção, e o menu rápido (`rgQuickOpen`) copia todos os botões visíveis do painel. Por isso o botão da base entrava ali.
- **Correção:** sem a seção "Regras do módulo", a linha não entra. Ela aparece só no painel Estrutura do módulo.
- **Teste:** o próprio teste do menu rápido (falha antes, passa depois) e os 3 testes das bases continuam passando. Nenhuma expectativa mudou.


## PX-ROTULO (Code 1 achou, Chefe 28/11): o quadro do puxador dizia "Cava de perfil · no topo" e "0 mm mais baixa" pra quase todo puxador — Claude 7
- **Sintoma:** aba Portas, balcão novo: o cartão marcado é "Cava usinada 30°" (certo: `STD().pux='cava'`, porta +30 em `partsOf`), mas o quadro embaixo dizia "Cava de perfil · no topo" e "A peça fica 0 mm mais baixa e o perfil completa a altura".
- **Reproduzir:** Balcão 2 portas › aba Portas; escolher cava usinada, gola vertical, barra, bola, passante, fecho toque ou sem puxador.
- **Causa raiz:**
  - `pxCard` só tinha título próprio pra concha, `g` e facetado; o resto caía em "Cava de perfil";
  - `pxInfo` montava a frase do desconto com `pxDsc`, que só conhece `g`, `perfil` e facetado (o resto dá 0).
  - Estado, peças e 3D estavam certos: era só o texto.
- **Correção (`editor.html`: `pxCard` e `pxInfo`, só texto):**
  - título = o mesmo nome do cartão (`PXT`) de cada tipo;
  - a frase e as contas por peça só aparecem em `g`, `perfil` e facetado, com o número do `pxDsc`;
  - o campo `data-pxd` continua (nos tipos sem perfil próprio ele muda o `cvDesc`, desconto da cava de perfil), com o nome dizendo isso: "Desconto na altura da cava de perfil (mm) · não muda este puxador".
  - `pxDsc`, `partsOf` e 3D não mudaram.
- **Família conferida:** os 11 puxadores com foto (`PXF`): cava, facetado, concha, g, gv, perfil, externo, bola, passante, toque, nenhum.
- **Teste:** `testPXROTULO_QuadroDoPuxadorComONomeDoCartaoESemFraseContraditoria`. Falha antes (8 títulos errados e a frase em 10 tipos); passa depois. Os 34 testes de puxador, gola, concha, facetado e cava continuam passando.
## TAMP3D-§12 · no soltar do arrasto 3D o tamponamento do vizinho saía sozinho (28/11) — Claude 6
- **Achado:** bateria do P05 (Claude 6), passado pelo Chefe para esta atualização. Fere o §12: o app mudava um módulo que já existia.
- **Como reproduzir:**
  1. Dois balcões com tamponamento automático, separados.
  2. No 3D, segurar o balcão 1 e arrastar até encostar no 2.
  3. Ao soltar, o balcão 2 perdia o `tl` (aviso "Tamponamento automático tirado da junta…"), sem sugestão.
  4. No 2D a mesma coisa vira sugestão.
  5. Depende do caminho do arrasto: só acontece quando o soltar encosta de verdade.
- **Causa raiz comprovada:**
  - O bloco do 3D (`<script>` que começa com `(function(){` perto da linha 4026) tem um `function tampJunta` local. A versão global, `window.tampJunta`, é exportada dele.
  - O §12 embrulhou só a `window.tampJunta`: o que mudaria nos outros módulos vira sugestão.
  - O soltar do arrasto 3D (`MDRG`, `pointerup`) chamava o nome solto `tampJunta`, ou seja, a cópia local sem o embrulho.
  - Prova: um espião na `window.tampJunta` não é chamado no soltar, e a pilha do `tl=false` vai direto do listener do 3D para a função original.
- **Correção (mínima, sem segunda lógica):** o soltar do 3D chama `window.tampJunta`, o mesmo caminho do 2D.
- **Outros pontos conferidos:** dentro do bloco do 3D não há outra chamada ao `tampJunta` local. O encaixe do "Mover no 3D" (fora do bloco) já usa a versão global.
- **Teste:** `testTAMP3D_SoltarNo3DEncostadoNaoTiraTamponamentoDoVizinhoViraSugestaoComoNo2D`. Confere:
  - o vizinho fica intacto;
  - a sugestão mostra o que sairia (1: `tr`, 2: `tl`);
  - o botão aplica;
  - ↶ volta bit a bit, primeiro a sugestão e depois o arrasto.
  - Falha antes nos três tamanhos (1366, 430 e 375) e passa depois.
## BASE-PRSAVE (bateria do 332dea8, 28/11): instalação nova com furação 100 em vez de 120 — Claude 5
- **Sintoma:** `testFuracaoPadrao120NoCentroDoCanecoAjustavelEInstalacaoAntigaFicaCom100` → instalacaoNova 100 (esperado 120). Passa no 6743ae6a, antes das bases.
- **Causa (minha):** o wrapper do `prSave()` do BASE-MONTAGEM chamava `STD()` para ver se a altura do rodapé dos Ajustes mudou. O próprio `STD()` chama `prSave()` lá dentro (migração das folgas), então virava `STD()` dentro de `STD()`. A chamada de dentro rodava a migração da furação com o `std` já preenchido e gravava 100 ("já usava"). Na carga, o `STD()` também era chamado para ler o valor inicial.
- **Correção:**
  - a conferência roda depois do `prSave` (`setTimeout 0`, uma por vez);
  - o valor inicial é lido direto de `PR.std.rodMm`/`STDD`, sem `STD()`.
  - A sugestão do (3) continua na 1ª gravação da sessão (100 → 140 conferido).
- **Testes:** furação, os 3 das bases e o menu rápido passam. Nenhuma expectativa mudou.
- **À parte:** `testETAPA3_ReguaCriadaEmCadaParedeNasceEFicaOndeTocou` falha a 430 também no 6743ae6a (antes das bases): não é das bases.

- **Efeito comprovado em outro teste.** `testDESFAZERTODOS_EspelhoEMoverNo3D` arrastava o balcão pra cima do gaveteiro encostado.
  - Antes da correção, o soltar "mudava" o projeto só porque o tamponamento do vizinho saía sozinho e o balcão pulava pro outro lado do vizinho (`placeFree`).
  - Com a correção, a mudança vira sugestão e o balcão fica onde estava (ARRASTO-CONFINADO), igual ao 2D.
  - O teste agora arrasta o gaveteiro, que tem lugar livre. Continua conferindo mudança, desfazer e refazer bit a bit, e o comentário diz o porquê.
- **Famílias:** 217 testes (tamp, junta, arrasto, 3D, LIB-COMP, sugestão, §12). 216 passaram; a única falha era essa, adaptada e passando em 1366, 430 e 375.
## DESTAQUE nas vistas extremas (s54 do Claude 4, 016f6d01) · DESTAQUE-FERR — Claude 3 (Chefe 28/11)
- **Relato:** 94 casos de Travessa frontal/tamponamento pequeno sem laranja e porta acendendo a travessa, a 1366, com câmeras extremas (cam:0:-0.2, 0.6:-0.2, 0:0, 0:1.5, ±1.5:0.3).
- **Reproduzido com a MESMA sonda e semente:** 016f6d01 → destaque 77,6% (1488/1918). No integrado 169691cd → **100% (1918/1918)**. O 016f6d01 ainda não tinha o DESTAQUE-FIM (68af586e, orange numa passada só no fim do build), que é a correção desses casos. Evidência: engenharia/evidencias/etapa3/s54_vistas_extremas_169691cd.txt.
- **Erro achado na varredura do catálogo (4323 escolhas pela caixa tocada):** a ferragem com o pk da peça-mãe acendia junto — porta da basculante acendia a "Ferragem da basculante" (pistão/articulador) e as dobradiças; frente da gaveta interna acendia a corrediça. **Correção:** o destaque pula caixas `ferr`. Mesma regra no build cheio e no caminho rápido.
- **Teste:** `testDESTAQUEFERR_PecaEscolhidaAcendeSoElaSemFerragem` — antes: "Porta→ferragem" 17 casos; depois: nada; nenhuma escolha sem laranja.

## CI iOS 715 (9de2591e) · falhas só do WebKit, iPhone e iPad (28/11) — Claude 4
1. **`testMEDOBJ_ObjetoDoCatalogoNaMedidaCadastradaNo3D`: era o teste, com uma parte do app.**
   - A expectativa em `#"…"#` nunca rodou na bateria do Chromium: o leitor de asserts dela só confere texto entre aspas simples. É o único assert assim no arquivo.
   - O Chromium dá exatamente o mesmo texto que o iPhone/iPad:
     - a chave tem 24 letras ("Banqueta alta (bancada 9");
     - a ordem é a do APM;
     - a giratória vinha com 598 de profundidade.
   - O 598 era do app (MEDOBJ-RODIZIO): o rodízio era um cilindro de 10 lados, que alcança o raio na largura e só 0,951 do raio na profundidade, e o pé ficava 2 mm menor que o cadastro (600).
   - Correção: 12 lados, com vértice nos 4 eixos. Agora dá 600 × 1000 × 600, igual ao cadastro.
   - A expectativa ficou com o texto real, comentada; a exigência de medida não mudou.
2. **`testSCRIPTINTEIRO_NenhumBlocoDeCodigoFicaForaDeScript`: era o ambiente.**
   - No WKWebView por `file://`, o `fetch` da própria página dá "TypeError: Load failed".
   - O teste do iOS lê o `editor.html` do pacote do app (o mesmo arquivo carregado) e entrega em `window.__fonteHTML`. No Chromium continua o `fetch`.
   - Conferência nova: a fonte lida é o editor inteiro (> 1 MB). As checagens são as mesmas.
3. **`testMontaVariosArmariosSemSobreporECortePreciso`, "lento" (só iPad): tempo do simulador do CI.**
   - Passo "quarto": o plano de corte levou 4,4–5,0 s no iPad contra o limite de 4 s; o 3D e o 2D ficaram < 0,2 s.
   - No Chromium, o mesmo passo leva 0,26 s.
   - No iPhone do mesmo CI (mesmo código), o teste passa. O teste inteiro levou 48 s no iPad e 35 s no iPhone.
   - O limite não foi mexido.

## RÉGUA-8 · régua em pé de 8 cm no módulo novo + régua tirada que ficava no corte (28/11) — Claude 6
- **Pedido do Adauto (com print, via Chefe):** "olhe esse módulo ao ser criado do 0, essa régua interna de 8cm dentro do móvel…". Depois: "selecionei a peça já, a régua está dentro do móvel, não quero ela, procure e remova, nascer sem ela".
- **Qual é a peça:** a régua em pé de 80 mm da moldura do tamponamento de 30 mm, frente e fundo (`Tamponamento … · engrosso 80#1/#2`).
  - Ela nasce pelo `autoTamp`, com o padrão dos Ajustes `tamp=30`.
  - No 3D fica entre a lateral e a face (x 1505–1520 com a lateral em 1490–1505 e a face em 1520–1535), ou seja, fora da caixa. Não é erro de posição.
  - Levantamento em `diagnosticos/etapa2/regua8_claude6/LEVANTAMENTO.md`. A divisória de 8 cm do canto cego segue certa e só existe nos cantos.
- **Decisão (Adauto + Chefe):** todo módulo novo nasce sem essa régua: `newMod` (+ Inferior / + Superior) e `newTpl` (catálogo, inclusive "montar do zero"). Antes, 112 dos 138 itens do catálogo nasciam com ela.
- **Correção:**
  - O módulo novo nasce com a marca `m.tpSemPe=1`.
  - O build do engrosso no 3D pula a régua em pé (no mesmo ponto onde pula a peça tirada pelo 🗑) e o corte tira a linha "· engrosso 80".
  - A face de 15, as réguas de cima e de baixo (pontas) e a medida de fora ficam iguais.
  - Projeto antigo (sem a marca) não muda sozinho. No fim da aba Tamponamentos aparece o aviso com "Tirar a régua de dentro". Depois de tirar, aparece "Pôr as réguas em pé de volta", e a régua continua disponível. ↶ desfaz.
  - 1ª versão (descartada antes de integrar): usava o `m.xp` (lista do 🗑). Ela poluía o "peças tiradas" do módulo novo e o espelhamento trocava o lado das entradas.
- **Erro comprovado no mesmo mecanismo (família nº 3/4, "no 3D e fora da lista"):** régua do engrosso tirada pelo 🗑 (`m.xp`) saía do 3D, mas continuava no corte.
  - Causa: o `cutLines` do engrosso divide a peça depois do filtro do `m.xp`.
  - Correção: o corte tira as peças cujos pks estão no `m.xp` e baixa a quantidade. Assim 3D e corte ficam iguais.
- **Teste:** `testREGUA8_ModuloNovoNasceSemAReguaEmPeDoTamponamentoCorteIgual3DEAntigoSoNoBotao` (inclui o caso do 🗑). Falha antes (`c637f92`) e passa depois em 1366, 430 e 375.
- **Testes antigos afetados (consequência direta do pedido):**
  - 24 testes conferem outras coisas com a moldura completa no módulo novo (contagens de peças, preços, DXF, réguas no 3D). Eles ganham `window.REGUA8_NASCE=0` no começo, com o comentário do pedido e da data; as expectativas não mudaram.
  - `testTAMPORDEM_…`: +1 controle no fim da aba (o botão novo), com comentário.
- **Cobertura do padrão novo (Chefe 28/11):** o `testREGUA8_` confere o módulo novo no padrão.
  - Lista (grupos do plano) = 3D = corte, sem a régua em pé.
  - Orçamento ao centavo: 492,94 sem a régua contra 502,91 com ela; o valor sem é igual ao do mesmo módulo com as 2 réguas apagadas pelo 🗑.
  - Também cobre salvar e reabrir, duplicar (a cópia leva a marca) e ↶.
  - A chave `REGUA8_NASCE` só é lida quando vale 0; nenhum código do app grava ela, e sem valor o padrão é nascer sem a régua.
## TAMP-INF-VAZIO + SEC-GRUPO + BOTAO-VAZIO-SEL (Adauto 28/11, print do iPhone; Chefe: prioridade máxima) — Claude 7
- **Sintoma (print):** balcão "Tipo: Base", 1465 × 570, aba Tamponamentos, 30 mm, tamponamento direito ligado: "Tamponamento inferior do módulo" com ⌃ e vazio. Pedido: "todos os módulos tem que ter… verificar se tem mais funções desse jeito, que está marcando ali na tela mas não abre, ou botões vazios, tudo tem que funcionar".
- **Reproduzir:** Balcão 2 portas, suspenso sem rodapé (b = 200, rodapé desligado) › aba Tamponamentos.
- **Causa 1 (comprovada):** dois mecanismos brigando.
  - O embrulho antigo `panel_ntb` (l. ~8302: "módulo de baixo não tem tamponamento embaixo: esconde a opção") escondia a caixinha "Usar" e o "aumentar comprimento" em todo módulo de baixo com base.
  - Depois veio a regra TB-BASE (`tbAplica`, 16/11): no chão com base, caixinha desligada + aviso "Não se aplica…"; suspenso sem rodapé, a caixinha vale.
  - No módulo de baixo suspenso, o `tbAplica` não punha aviso e o embrulho antigo escondia a caixinha: seção vazia. Varredura: 111 casos no catálogo.
- **Correção 1:** o `panel_ntb` não esconde mais a caixinha nem os campos (só a faixa antiga "Embaixo (azul)", se existir). Quem decide é o `tbAplica`: ligada onde vira peça, desligada com o aviso onde não se aplica. Fabricação, peças e projeto antigo não mudam.
- **Causa 2 (comprovada pela varredura):** Estrutura › "Posição e tipo do módulo" (262 casos) é título de grupo, e as subseções vêm logo embaixo. A setinha recolhia "até a próxima seção", ou seja, nada: mostrava ⌃/⌄ e não abria nem fechava.
- **Correção 2:** o título vira grupo (`data-secgrp`) e as subseções dele ganham `data-secsub` (Módulo de canto, Em qual parede, Posição do módulo, Tipo do módulo). A setinha do grupo recolhe e abre as subseções; o que a pessoa fechou numa subseção continua fechado quando o grupo abre de novo.
- **Causa 3 (varredura de ~2.340 controles, 15 tipos × 6 abas):** tocar na opção que já está escolhida não dava resposta nenhuma:
  - Vão (Divisões, Internos, Portas);
  - espessura do tamponamento (canto);
  - "Livre" e "Sem porta" (painel).
- **Correção 3 (BOTAO-VAZIO-SEL):** mesma regra do BOTAO-VAZIO (ETAPA 2 item 34). Se o toque não mudou nada (projeto, painel e aba iguais, nenhum aviso), aparece "✓ Já está escolhido: … · toque em outra opção pra trocar". Depois disso a varredura dá 0 controles calados.
- **Varredura sem achados:** abas do ambiente (7 cômodos × 5 abas) e editor por vãos (60 itens × 7 abas × 3 seleções): nenhuma seção aberta vazia.
- **Canto em L aéreo (decisão do Chefe/Adauto 28/11: "todos os módulos têm que ter"; §12):** a caixinha do tamponamento de baixo e a de cima sumiam e ficava só o aviso. Agora ficam à mostra, desligadas, com o aviso "não existe no canto em L aéreo (não gera peça)" embaixo. A regra de fabricação não muda: `tbAplica` dá falso no canto em L. Marcada num projeto antigo, a caixinha continua como estava.
- **Testes:**
  - `testTAMPINF_NenhumaSecaoAbertaVaziaEmNenhumTipoEAbaETamponamentoInferiorEmTodos`: catálogo inteiro no chão e suspenso, 6 abas do módulo, abas do ambiente, editor por vãos, opção de tamponamento inferior em todos e o grupo.
  - `testBOTAOVAZIOSEL_TodoControleDasAbasDoModuloFazAlgumaCoisa`.
  - Os dois falham em 5e2bf68 e passam depois.
  - `testTamponamentoInferiorEmModuloSemBase`: "escondida" → "aparece" (desligada com o aviso), pelo pedido do Adauto.
  - `testSetinhaDoTituloDaSecaoFechaEAbreEmTodasAsAbas`: o bloco do teste usa a regra de grupo do app.
- **Prints:** `engenharia/diagnosticos/TAMPINF_430_susp_antes_depois.png` e `TAMPINF_430_chao_antes_depois.png`.

## CLIP-WEBKIT (Chefe 29/11, CI iOS 719 no d0a26119): testItem34ColarLinkCancelado… estourava os 2 min no iPhone — Claude 5
- **Reproduzir:** CI iOS 719, job iphone: o teste "exceeded execution time allowance of 2 minutes" (log-iphone-final.txt, L3448). No Chromium, passa.
- **Causa (provável, pelo código; não comprovada em WebKit aqui, só há Chromium neste ambiente):**
  - "📥 Colar o link e abrir" chama `arquePasteAsk`, que usa `navigator.clipboard.readText()` quando existe.
  - No WKWebView, ler a área de transferência sem um toque de verdade pede a permissão de colar (o balão "Colar" do iOS). A página fica esperando a pessoa tocar.
  - No XCTest o clique é sintético e ninguém toca, então o teste trava.
  - No Chromium headless o readText é recusado, o app cai no `prompt` e o teste passa.
- **App:** no aparelho, o toque da pessoa é um toque de verdade: o balão aparece, ela toca "Colar" (ou fora dele) e a promessa resolve. Não foi mudado (§1).
  - **Risco** para o Code 1 conferir num iPhone real: o balão "Colar" aparece ao tocar no botão.
- **Correção (só no teste):** o teste controla a área de transferência (`navigator.clipboard` próprio, restaurado no fim) e confere as duas respostas do app:
  - recusada → `prompt` (as conferências de antes, sem mudança);
  - com um link → "Abrir o link copiado?" → abre, sem o `prompt` (conferência nova).
- **Família:** nenhum outro teste usa `data-cpaste` ou `readText`; o app tem um único `clipboard.readText`.
- **Validação:** os 4 testItem34 a 1366 e 430 no Chromium. iPhone: espera o CI.

## ORTO-PICK (29/11, achado ao fazer a ISO-TECNICA): na câmera sem perspectiva do P08, o toque no eletro escolhia o módulo — Claude 5
- **Reproduzir:** isométrica técnica (ou 📐 ligado) + geladeira side by side solta. Dois toques no meio da frente da geladeira:
  - esperado "já está escolhida";
  - veio "Pra mudar o módulo de lugar" (`testMOVEELETRO_…` com a Isométrica nova).
  - O raio nas caixas do 3D confirma que a geladeira está na frente.
- **Causa raiz:** o P08 trocou a profundidade do `rayHits` para `PM3.D`. Os outros pickers continuavam usando o `w = P.W·c` da projeção como profundidade. Na câmera orto o W é constante, então a peça de trás empatava com a da frente.
  - `pickFace0`, `pickBox`, `pickIn`, `lvlPickFace`: `S2.push([x, y, w])`;
  - `pick3`, `pickRpd`, `pickRpid0`, `pickOp`: `dm = min(w)`;
  - `ledPick`: `d`;
  - visibilidade da linha 7209: `wc` comparado com `hv.w` do raio.
- **Correção:** a profundidade passa a ser `(P.D||P.W)·c` nesses pontos.
  - Na perspectiva `PM3.D` é o mesmo W4, então a conta não muda.
  - A projeção na tela (divisão por w) continua com o W.
- **Testes:** `testMOVEELETRO_…` (agora na isométrica técnica), `testISOTECNICA_…` (toque 100% contra o raio na isométrica, 1366/430), `testEVO_P08_…` (6 vistas).
- **Família:** todos os usos de `W[0]*` do editor revistos. Ficam com o W, por serem só projeção: `proj3`, `floorAt` (raio contra o piso, conta linear certa nas duas câmeras) e o w das projeções.

## ORC-CORTE (Adauto 29/11, via Chefe): no orçamento, o valor de cada módulo bate com o plano de corte — Claude 5
- **Pedido:** a divisão do orçamento por módulo igual ao corte, com o TOTAL sem mudar. Orçamento salvo (cópia) não muda sozinho.
- **Como era:**
  - o total sempre foi certo: as chapas cobradas são as do plano (`sheetPlan`);
  - mas a divisão por módulo usava a área de `mCost`, que somava as peças do `partsOf` com regras próprias.
- **Diferenças comprovadas (sonda no catálogo inteiro):**
  - **142 de 142 modelos divergiam do corte.**
  - (a) Réguas de engrosso de 80 do tamponamento de 30 mm: existem só no corte. Faltavam de 0,032 a 0,18 m² na cor por módulo.
  - (b) Fundo do lado do canto L: `mCost` usava (d+200 ou 900) × altura sem descontar o fundo. O corte corta 694. Diferença de 0,0045 m².
  - (c) Fundo de 6 mm da gaveta do caixote: o corte põe na chapa de fundo, `mCost` punha no MDF da caixa (13 modelos).
  - (d) Base do aéreo na cor (demos): o corte é na cor, `mCost` era no branco.
- **Correção (uma fonte só):**
  - a área de cada módulo em `mCost` passa a ser a das linhas do `cutLines` dele, com a mesma regra do plano (até 9 mm = chapa de fundo; acabamento da linha; 30 mm = 2 camadas de 15);
  - contagens e fita continuam como estavam;
  - medida do fundo do canto num helper único (`fundoCantoDims`), usado pelo corte.
- **Prova:**
  - área de cada módulo = corte em 142/142 modelos e em 43 módulos de 6 demos + uma cozinha de 14 módulos;
  - TOTAL e venda iguais ao centavo em 146 casos, versão 1f88707 × nova;
  - `testORCCORTE_…` falha no 1f88707 (catálogo, demos, canto L) e passa agora, a 1366 e 430.
- **Testes com a divisão fixada** (expectativa mudada pelo pedido, comentário no teste; totais iguais):
  - `testTamponamentoAutomaticoSaiDaJunta…`: área −0,962 → −1,329 m²;
  - `testCustosFixosSemDuplicidade…`: 640,70/504,43 → 647,63/497,50;
  - `testFundo15Orcamento…`: 255,25/200,19/628,81 → 251,57/193,25/639,43.
- **Orçamento salvo:** é a cópia JSON entregue ao app no "Salvar" (`makeQuote`); o editor não refaz nem reenvia.

## PAINEL-LEVE · a rolagem do painel numa microtarefa quebrou a edição da peça (evolução, 28/11) — Claude 4
- **Erro meu, achado pela bateria completa do ramo da evolução** (77349da4): `testTOQUEPECA_DoisToquesNoMeioAcessoRapidoNaPecaEdicaoDela` falhou a 1366 e 430. Os 2 toques na base e na divisória não mostravam mais "✏️ Editando: …".
- **Prova:** passa no bf157487 (sem o PAINEL-LEVE) e falha no 77349da4.
- **Causa:** o foco da edição da peça lê e ajusta a rolagem do painel na mesma volta. Com a rolagem devolvida depois, numa microtarefa, ela desfazia o foco.
- **Correção:** a rolagem volta na hora, como antes. Do PAINEL-LEVE fica só a vista de cima sem a chamada síncrona do `plDeclutter`; o observador arruma no próximo quadro.
- **Teste:** TOQUEPECA e os testes da vista de cima/planta passam, 15/15 a 1366 e 430.
- **Ganho:** o ~2 ms do panel() vinha da parte desfeita, então não conta mais. A medida de antes × agora ficou sem comparação justa, porque a junção c4dc1dad trouxe conteúdo novo no painel (bases).

## P09 · CORTE TRANSVERSAL (Chefe 28/11, evolução) — Claude 5
- **O que é:** "✂ Corte" em ⋯ Mais do 3D.
  - Plano em Profundidade, Largura ou Altura; barra pra andar com o plano; ⇄ outro lado; ✕ desliga.
  - Lista das peças cortadas com a medida do `partsOf`.
- **Como:** `build_cut3`, penúltimo embrulho do build (ordem combinada com o Claude 4: wv → explodida → corte → oculto).
  - Tira as caixas do lado escondido e recorta no plano as que atravessam, com o mesmo nm/pk (o toque e o 🙈 continuam certos).
  - Peça cortada avermelhada.
  - Só com o 3D aberto; não é salvo; fechar o 3D tira o corte.
- **Limite assumido:** caixas de contorno (perfil/polígono: `pf`, `poly`, `gp`, `gq`) não são recortadas, pra não inventar geometria. Ficam inteiras se o centro está do lado que aparece; senão saem.
- **Teste:** `testEVO_P09_…` a 1366 e 430. Confere:
  - nada passa do plano;
  - nm/pk iguais aos da caixa original;
  - medidas da lista = partsOf;
  - toque 100% contra o raio;
  - largura e outro lado;
  - barra;
  - 🙈 junto;
  - desligar e fechar devolvem as caixas iguais;
  - dados bit a bit.

## GIZMO-ACIMA · setas do Movimentar tapadas pelo quadro no celular (Code 1, 29/11)
- **Erro:** a 430×900 e 375, o quadro da peça (#e3, z 4) e o do módulo (#mz3, z 5) ficavam por cima das setas, que estavam na camada das bolinhas (H3, z 3). O toque caía no quadro e a seta não andava.
- **Teste frouxo:** o testGIZMO minimizava o quadro (▁) antes de tocar, e o hasPrefix("só no eixo, ") aceitava "null mm". Falhava 6/8 no a1668500.
- **Causa:** camada das setas abaixo dos quadros.
- **Correção:**
  - as setas ganharam camada própria `#gz3` (z 6, acima dos quadros), com `pointer-events` só no traço da seta;
  - o quadro e os 6 campos continuam iguais e visíveis.
- **Teste:**
  - o testGIZMO não minimiza mais o quadro;
  - exige toque na seta ("seta") e deslocamento ≠ null e ≠ 0 nos 3 eixos.
  - Antes: falha 2/2 a 430 e a 375 ("seta tapada").
  - Depois: 8/8 a 430×900 e 8/8 a 375; GIZMO/MOV3D/MOV3DTIPOS/EXPLODIDA/TOQUERAPIDO 8/8 testes em 1366, 430 e 375.
- **Efeito conhecido:** onde a seta cruza um botão do quadro (ex.: Ajuste fino), o toque no traço da seta vai pra seta; fora do traço, o botão funciona.

## TRENA-CAMPO · trena e aviso diferentes do campo de largura (achado no P03, 29/11) — Code 2
- **Achado na prévia do P03** (pré-existente, já estava em a1668500 + ecea8b92): aéreo de 450 em x 1920 numa parede de 2400, largura 550.
  - Pelo campo do painel, o app encaixa a fileira (`rowFix` no `change`): fica em x 1845, cabe.
  - Pela 📏 Trena ("Módulo selecionado › Largura do módulo"), que chama `setv` direto, ficava em x 1915, passando da parede.
  - Nos dois caminhos aparecia "Atenção: … não cabe onde está … precisaria andar 70 mm. **Nenhuma medida foi alterada.**", com a largura mudada e, no campo, o módulo já encaixado.
- **Alcance:** a pessoa chega nisso pela trena: abrir 📏 Trena, ler a medida, tocar em "Largura do módulo". O `setv` direto não é só um helper interno.
- **Correção mínima** (sem regra nova):
  1. `lzMed`: a leitura da trena na largura e na altura do módulo segue o mesmo caminho do campo (`setv` e depois `rowFix`).
  2. O aviso da guarda (`fgConflitos`) muda só durante a digitação de um campo que o app encaixa depois: largura, altura ou posição, mais a leitura da trena. Nesse caso ele sai no fim da ação. Se o módulo do aviso mudou na mesma ação, o desenho seguinte decide. Fora disso o aviso sai na hora, como sempre.
     - O `testAmbienteNaoModificaOsMoveisSoAvisa`, que lê o aviso logo depois do `setv('H')`, continua igual e passa.
     - Os 10 testes que falam do aviso ou da trena passam em 1366 e 430.
- **Teste:** `testTRENACAMPO_TrenaIgualAoCampoDaLarguraSemAvisoQueNaoBate`. Falha antes ("trena x 1915"; o aviso "Nenhuma medida foi alterada" nos dois) e passa depois. Também confere que o aviso de conflito de verdade continua (parede diminuída com o módulo passando dela) e que ↶ volta.
- **Família:** os outros alvos da trena são parede (W/H), pedra e lados da pedra, e já iam pelo caminho deles. O `setv` com `x` do quadro de posição (P05) não passa pelo `rowFix` de propósito.
## EQGO-DUPLO + P13-VAZIO (Chefe 29/11, pergunta do Code 1 sobre o "nada" da aba Portas) — Claude 7
- **Pergunta:** no "faz o anunciado" do `testP13_AbaPortas…`, est=t|…, eqm, eqgo, sv=0 e estdq davam "nada". Já escolhido, prévia ou botão vazio (§12)?
- **Reproduzido (a1668500, 2 balcões, aba Portas, cada controle numa página nova):** o teste só olhava o projeto. Olhando também o painel e os avisos:
  - est=t|simples/det/dupla: montam o rascunho do Estilo (Construção, régua/moldura) até o Aplicar; o projeto não muda, mas o painel muda. **Comportamento correto.**
  - eqm: marca e desmarca o módulo no "÷ Dividir por igual"; o painel muda. **Correto.**
  - estdq=1: troca a Porta 1 / Porta 2 do quadro de estilos; o painel muda. **Correto.**
  - sv=0 e door=2 (já escolhidos): já mostravam "✓ Já está escolhido". **Correto.**
  - est=t|lisa e estdq=0 já escolhidos: nenhuma resposta. **Botão vazio comprovado.** Causa: o clique do quadro de estilos fica em captura no document, com stopImmediatePropagation, e a regra BOTAO-VAZIO-SEL (também no document) não chegava nele.
  - eqgo: no teste dava "nada" porque o EQOFF (marcados do ÷) passava de um caso pro outro, e o botão ficava desligado. Corrigindo isso, apareceu o **erro comprovado EQGO-DUPLO**.
- **EQGO-DUPLO (erro comprovado):**
  - Sintoma: o "÷ Dividir por igual (módulos lado a lado)" (`data-eqgo="1"`, `eqApply`) também caía no handler do "Dividir o vão em partes iguais" (aba Divisões › Inserção múltipla, `data-eq` / `data-eqgo`). Resultado: punha uma divisória vertical no módulo escolhido (div [0.5] e um vão a mais) sem a pessoa pedir.
  - Lado inverso: o "Aplicar" do vão também rodava o `eqApply` e igualava as larguras dos módulos lado a lado.
  - Causa: os dois botões usam o mesmo atributo `data-eqgo`, e os dois handlers aceitavam qualquer `data-eqgo`.
  - Correção: o handler do vão só aceita `data-eqgo` sem valor; o do `eqApply` só aceita `data-eqgo="1"`. Os dois continuam funcionando.
- **P13-VAZIO (correção):** a mesma regra do BOTAO-VAZIO-SEL, registrada na janela (antes da captura do document), para `data-est` e `data-estdq` já escolhidos. Não muda nada no projeto nem no que o botão já faz.
- **Testes:**
  - `testEQGODUPLO_DividirModulosPorIgualNaoPoeDivisoriaEAplicarDoVaoContinua` (novo). Na versão anterior falha: ÷ → `800 div[0.5]`, e o Aplicar do vão iguala as larguras. Depois passa.
  - `testP13_AbaPortas…`: o "nada" diz o que o toque faz (painel, aviso, janela, prévia), e o EQOFF/ESTDQ é zerado entre os casos. Na versão anterior falha (eqgo `0:div.0,0:dr,0:v.1`). O comentário do teste tem o pedido e a data.
  - Também: `testDIVORDEM_…`.
- **Família:** a aba Internos (l. ~13166) só move o bloco do ÷; não roda handler. **Risco não verificado:** outros atributos data-* repetidos entre handlers diferentes. Não varri.
## TRAVA · 7.5 bloquear (Evolução Pro, Adauto 28/11: "bloquear contra movimentações e alterações acidentais") — Claude 3
- **Furos comprovados (Fase 0):** campo digitado (`setv`: largura, altura, profundidade, posição, externas) mudava módulo travado; o 🗑 do 2D com o módulo escolhido apagava módulo travado (o teclado e o 3D já conferiam); o lote (puxador em todas `pxApplyAll`, laterais até o piso `latall`, padrões `stdApplyAll`) passava por cima da trava.
- **Correção:** `setv` (embrulho de fora, pega todos os caminhos) recusa as chaves do módulo travado (x, b, r, t, w, h, d, wE, hE, dE) e mostra "🔒 Módulo travado: destrave pra mudar" com 🔓 (o mesmo `lockToggle`, com ↶); campo do ambiente (W, H, pedra) continua. 🗑 não apaga módulo travado. Lote pula os travados e avisa "N módulos travados ficaram de fora". Projeto antigo: nada muda ao abrir.
- **Teste:** `testTRAVA75_ModuloTravadoNaoMudaPorCampoLixeiraNemLote` (falha antes, passa depois); 30 testes de trava/puxador/seleção passam.
- **Observado (não é da trava):** a 1ª abertura de um projeto normaliza `wing` → 0 (já registrado na auditoria 3.9); a 2ª é idêntica.

## COPIAR · 7.2 copiar/colar/duplicar (Evolução Pro, Adauto 28/11) — Claude 3
- **Já existia:** ⧉ Copiar este módulo (`modCopy`): cópia ao lado, sem trava e sem união; o id novo só vinha no próximo desenho (`garante()` do D23).
- **Feito:** `modCopy` dá id próprio NA HORA (`uidNovo()`); na faixa da seleção: ⧉ Duplicar (cada marcado, mesma conta do `modCopy`, um passo de ↶, as cópias ficam marcadas), 📋 Copiar (guarda na memória do app, sem id e sem trava; vale depois de abrir outro projeto) e 📥 Colar (id novo, primeiro lugar livre pelo `placeFree`; sem lugar, avisa e não cola). Sem nada marcado, age no módulo escolhido. Nada muda nos outros módulos.
- **Teste:** `testCOPIAR72_DuplicarCopiarColarComIdNovoNaHora` (falha antes, passa depois); 44 testes de cópia/id/seleção/trava passam.
- **Ajuste §12 (Chefe/Adauto 29/11):** "sem lugar, avisa e não cola" limitava a pessoa. Agora o 📥 Colar sem lugar livre abre a MESMA pergunta do catálogo (`#fitq`): **Usar N mm** (mesma conta do `placeFree` que encolhe; o teste confere que é o mesmo N que o catálogo oferece no mesmo lugar), **Colocar mesmo assim** (na posição do original + uma largura, trazido pra dentro da parede, no tamanho dele, por cima: `FORC` + `aceita`, marcado `lvx`, aviso de interseção) ou **Cancelar** (nada muda). Os que já estão não mudam (conferido bit a bit); ↶ volta bit a bit. Função: `window.FITQ_cola` (no mesmo bloco do "Colocar mesmo assim" do catálogo e do ⧉ Copiar). Expectativa do teste mudada com comentário do pedido e data; falha na versão anterior (sem pergunta), passa agora; 22 testes da família (cópia, seleção, trava, espelhar, mesmo assim, B22, vizinho bit a bit, unir) passam.
- **Achado (virou erro comprovado e corrigido):** o Cancelar da pergunta do catálogo trocava `tl`/`tr` do módulo que já estava. Ver CANCELAR-TAMP abaixo.

## ESPELHAR · 7.3 espelhar módulo (Evolução Pro, Adauto 28/11) — Claude 3
- **Já existia:** só o espelho automático por parede (PAREDE-ESQ-NOVO: `espVira`/`viraDados`, móvel novo na parede esquerda) e o "Desespelhar" de móvel antigo. Nenhum botão manual.
- **Feito:** ↔ Espelhar na faixa da seleção (marcados, ou o módulo escolhido) com a MESMA conta (`espVira`): tamponamentos, ordem dos vãos, dobradiças/abertura, divisórias, árvore de vãos, ajustes por peça, peça tirada do corte. Medidas e posição não mudam; o automático por parede não é tocado (só age quando o móvel troca de parede). Travado fica de fora (aviso); canto não espelha; um passo de ↶. Ordem das chaves preservada (`semLD`/`semLE` voltam pro lugar): espelhar 2× = bit a bit.
- **Prova (sonda, catálogo inteiro, 138 modelos):** corte igual em 138; 2× bit a bit em 138; espelho geométrico exato no 3D em 129. **Limitação identificada (mesma do automático da parede esquerda):** em 9 modelos com porta de correr/porta-tempero, a folha da frente/puxadores das folhas e o trilho do porta-tempero continuam do mesmo lado — o app avisa ao espelhar, não muda nada calado. Fica como pendência (dados das folhas de correr não são virados pelo `viraDados`).
- **Teste:** `testESPELHAR73_ModuloEspelhadoExatoCorteIgualEDuasVezesVolta` (falha antes, passa depois); 40 testes de espelho/parede/seleção/cópia/trava passam.
- **Complemento (Chefe/Adauto 29/11: espelhar "considerando portas, dobradiças, puxadores... componentes internos"):** a limitação acima foi resolvida na causa. **Causa raiz comprovada:** o que o desenho decide pelo lado e a conta `viraDados` não guarda nos dados (folha da frente `trk` da porta de correr, nota do trilho, para onde a folha corre ao abrir no 3D, lado da corrediça do porta-tempero) lia só `m.espE` (o automático da parede esquerda), então o ↔ Espelhar (`m.espM`) não chegava lá. **Correção:** uma função só, `espLado(m) = espE xor espM`, nas 3 linhas de geometria (partsOf da porta de correr, corrediça do porta-tempero e deslocamento da folha aberta). É a MESMA regra do automático, que continua igual (projeto sem `espM` dá o mesmo resultado). Numeração dos vãos, nomes de quem olha e o campo "da esquerda" da parede esquerda continuam só no `espE` (são de apresentação daquela parede, não do móvel). **Erro semelhante achado e corrigido na mesma linha:** a nota da folha ("trilho da frente/de trás") era calculada pelo `qs` e não pelo `trk`, e dizia o trilho errado no móvel espelhado da parede esquerda; agora diz o mesmo `trk` (só texto; medidas e corte iguais). Aviso "continuam do mesmo lado" retirado (não é mais verdade).
- **Canto (pendência):** o app tem a troca de canto (`cnVira`), mas ela refaz o canto (portas, divisórias, tamponamentos) e leva o móvel pra outra ponta da parede: não é espelho. O ↔ Espelhar deixa o canto de fora e avisa "N canto(s) de fora: o canto ainda não espelha".
- **Prova nova (sonda, catálogo inteiro):** espelho geométrico exato no 3D em **138/138** (antes 129), corte igual 138, 2× bit a bit 138. Teste ampliado (8 modelos, inclui correr 2 e 3 folhas e porta-tempero; folha da frente 0:0:T,1:1:F → 0:1:F,1:0:T; folha aberta espelhada); falha na versão anterior (exato 6/8, correr igual, aberta não espelhada), passa agora.

## HISTÓRICO · 7.11 cada ação é um passo do ↶/↷ (Evolução Pro, Adauto 28/11) — Claude 3
- **Levantamento:** o ↶/↷ de verdade é o `HIST`/`FUT` do projeto inteiro (`histTick` no fim do `draw`, `histGo` no ↶/↷). Mudanças com menos de 700 ms entre si viram um passo só (feito pro arrasto e pra digitação). O 3D refeito pelo diagnóstico (`diag3`) já guarda e devolve o `HIST`; abrir outro projeto ou restaurar backup zera (esperado: é outro projeto). `snap()` é só a pilha antiga do módulo.
- **Erro comprovado:** duas ações diferentes em menos de 700 ms (↔ Espelhar e logo ⧉ Duplicar e 📥 Colar; ou ↔ e logo "Colocar mesmo assim") viravam UM passo: o ↶ desfazia as três de uma vez e o ↷ não refazia uma por uma. Reproduzido: 3 ações seguidas = +1 passo.
- **Causa:** o agrupamento por tempo não sabe onde começa uma ação de botão.
- **Correção:** `histCorta()` (ao lado do `histTick`): fecha o passo atual e faz a próxima mudança abrir um passo novo. Não grava nada no projeto. Chamado no começo de ↔ Espelhar (`SELM_espelha`), ⧉ Duplicar (`SELM_dup`), 📥 Colar (`CLIP_cola`) e no "Usar N mm"/"Colocar mesmo assim" do colar. Exposto em `window.histCorta` pro Alinhar/Distribuir (Claude 6) e pro lote (7.10). Arrasto e digitação continuam agrupados como antes.
- **Teste:** `testHISTORICO711_CadaAcaoUmPassoDoDesfazerERebuildNaoApaga`: 3 ações seguidas = 3 passos; ↶ um por um volta bit a bit (chave do histórico) a cada estado anterior; ↷ refaz na ordem; "mesmo assim" logo depois de espelhar = passo próprio; abrir o 3D, `re3()`, diagnóstico e ✕ Fechar não mexem no `HIST`/`FUT` e o ↶ continua. Falha na versão anterior (+1 passo; ↶ colar/duplicar false), passa agora.
- **Alinhar (P05, Claude 6) na integração:** reproduzido o mesmo erro: ↔ Espelhar e logo "⇹ Alinhar pelo 1º · Topo · ✓ Confirmar" saíam num ↶ só. Correção sem mexer no código do alinhar: um ouvinte de clique em captura no `[data-pfok]` (✓ Confirmar / Aplicar mesmo assim) chama `histCorta()` antes. Teste do 7.11 ganhou o caso (falha sem o ouvinte, passa com ele). Distribuir (7.4) ainda não está na integração; quando entrar, usa o mesmo `histCorta()`.
- **Risco identificado (fora do pedido, não mexido):** as outras ações de botão que já existiam (⧉ Copiar este módulo, 🗑, pôr do catálogo, 🔒) também se juntam se feitas em menos de 700 ms uma da outra. Dá pra usar o mesmo `histCorta()` nelas: fica como sugestão.

## CANCELAR-TAMP · pergunta do catálogo mexia no tamponamento do módulo escolhido (§12) — Claude 3, 29/11
- **Erro:** com um módulo ESCOLHIDO, pôr do catálogo um módulo que não cabe abre a pergunta "Não tem espaço livre" (Usar N mm / Colocar mesmo assim / Cancelar). Já na pergunta, o módulo escolhido tinha o tamponamento automático trocado (ex.: `tl`+`tlAuto` → `tr`+`trAuto`); o Cancelar deixava assim, e "Usar"/"Mesmo assim" também. Fere o §12 ("o app não altera uma vírgula sozinho").
- **Como reproduzir:** parede 1000; balcão em x=0 com 700 mm escolhido (S.m); pôr "Balcão 2 portas" do catálogo; Cancelar. Sem módulo escolhido não aparece (por isso não reproduzia isolado).
- **Causa raiz comprovada:** a criação arma o `ATGO` (REG12-CRIACAO) e o `autoTamp` da criação protege os que já existem por `EXI_(m)`, que exclui o `S.m` (o que está chegando). O novo não coube, saiu, e o `S.m` voltou a ser o módulo escolhido com a criação ainda armada: os `draw()` seguintes tratavam o escolhido como "o que está chegando" e trocavam o tamponamento dele. Prova: depois de devolver os dados, o `draw()` trocava de novo; o resto do estado (snapState) era idêntico.
- **Arquivos/funções:** `editor.html`, embrulho do `newTpl` do bloco da pergunta (§12 "Colocar mesmo assim"): ramo "pergunta aberta" e ramo "saiu menor que o do catálogo".
- **Correção:** `semCria(K)`: os que já estavam voltam exatamente como eram (`volta(K)`) e, até a próxima criação (`atArm`) ou o fim desta (`atFim`), o `S.m` não conta como "o que acabou de ser criado" (`window.__atSemNovo` no `EXI_` do `autoTamp`). A conta da criação (`ATGO`, `ACT_K`, sugestões) fica igual. "Usar N mm" e "Colocar mesmo assim" armam uma criação nova como sempre.
- **Primeira tentativa descartada (bateria pegou):** desarmar a criação (`ATGO` → 0 + `atFim`) no meio da ação mudava a conta das criações seguintes no mesmo instante (o `testUNIDADE_CatalogoInteiroDesenhoSemMedidaEmMmNaTelaEmCm` montava cenas diferentes em mm e em cm). Com o `__atSemNovo` as cenas voltam a ser as de antes (sonda: 7 ambientes, mesma quantidade e posição em mm e cm, igual à versão anterior).
- **Módulos investigados:** inferior (balcão), aéreo e gaveteiro: os 3 erravam antes (pergunta, Cancelar, Usar e Mesmo assim) e passam agora. O colar (7.2) não arma criação (`CLIP_cola` não chama `atArm`); o "mesmo assim" do colar e do ⧉ chamam `atArm` com o novo já dentro (ele é o S.m).
- **Teste:** `testCANCELARTAMP_PerguntaDoCatalogoNaoMexeNoModuloEscolhido` (3 tipos × pergunta/Cancelar/Usar/Mesmo assim, bit a bit e `histKey` do projeto). Falha antes (tudo false), passa depois.

## LOTE · 7.10 edição em lote com prévia (Evolução Pro; escopo do Chefe/Adauto 29/11) — Claude 3
- **Pedido (escopo):** só os 5 campos de medida e posição (largura, altura, profundidade, do chão, da esquerda), "= valor" (padrão) ou "± mm"; puxador, cor, tamponamento e portas ficam no "aplicar em todos" de hoje. Entrar no vizinho: aviso (o quê, onde, quanto) + "Aplicar mesmo assim", sem empurrar ninguém (§12). Travado fica de fora com aviso.
- **Feito:** "✎ Em lote" na faixa da seleção (☑ Vários) abre o painel `#lotep`. Cada campo de cada módulo marcado vai pelo MESMO caminho de editar um por um: `setv` (com o limite de medida `medLim` de sempre); se entraria no vizinho (`novos`), só com "Aplicar mesmo assim", que é o mesmo do campo digitado (`FORC` + `sv1` + `aceita`, `lvx`). `window.LOTE_roda(mods, ops, forca)` e `window.LOTE_previa(mods, ops)`: a prévia roda a MESMA conta numa caixa de areia (sem passo no ↶, sem aviso na tela, a sugestão que estava fica) e devolve o projeto como era (módulos bit a bit, resto do `S`). Avisos: limite de medida, fica por cima de quem (quantos mm), passa da parede/teto/chão, peça maior que a chapa. Um passo só de ↶ (`histCorta`). Leitura do número por `medidas.le` (P01: vírgula ou ponto, mm/cm), formatação por `medidas.fmt`.
- **Teste:** `testLOTE710_EdicaoEmLoteComPreviaIgualAUmPorUm`: prévia não muda o projeto nem o histórico; prévia = resultado; não marcado e travado bit a bit; partsOf/corte (cutLines, cutGroups)/orçamento iguais a editar um por um pelo `setv`; ↶ bit a bit; "± mm"; vizinho: aviso com quanto, sem ✓, "Aplicar mesmo assim" põe por cima e o vizinho fica igual; ↶. Passa em 1366 e 430; falha na versão anterior (não existia). Prints: `engenharia/diagnosticos/LOTE710_previa_1366.png` e `_430.png` (375 conferido).
- **Teste do P05 ajustado (consequência do 7.11 aceito pelo Chefe 29/11):** `testP05_AlinharComOutroModulo…` e `testP05_AlinharComParedePiso…` faziam 8 e 4 alinhamentos confirmados seguidos e esperavam UM ↶ voltando todos. Com o `histCorta` no ✓ Confirmar, cada um é um passo: o teste agora dá ↶ um por um (no máximo 8 / 4) até o estado de antes, bit a bit, e ↷ o mesmo número até o final, bit a bit. Não afrouxa: confere o mesmo estado, com passos separados. Comentário no teste com o pedido e a data. P05: 8/8.
- **Observação:** o nome do módulo na prévia sai como "módulo N" (o app não tem nome por módulo além do tipo); dá pra trocar pelo nome do catálogo se o Adauto quiser.

## P06 · avisos: sobreposição, fora do ambiente, maior que a chapa, porta/gaveta que bate (Evolução Pro; Chefe 29/11) — Claude 3
- **Fase 0 (o que já existia):**
  - `fgConflitos`/`fgFalta` (l.~14028, CF do confineAll/roomClamp): "não cabe onde está, precisaria andar N mm", em toast depois do `draw`.
  - `fgForaParede` (l.~14022): pedra, objetos e painéis além da parede.
  - "Colocar/Aplicar mesmo assim" + pares aceitos `lvok` (`libColide`, `libPar`, `libCol3`): pergunta 1× ao soltar/confirmar e marca a sobreposição.
  - `medLim`/`medRecusa`: limite de medida.
  - Lote 7.10: avisos na prévia.
  - mov3d: "parou antes".
  - Painel liso maior que a chapa: emendas em placas.
  - "A gaveta bate na porta fechada" (l.~4580): só animação interna.
  - **Faltava:** um lugar que liste tudo com o quê, onde e quanto; sobreposição de módulos como lista; módulo passando do teto/chão; peça de módulo maior que a chapa; porta/gaveta que bate em OUTRO módulo ao abrir; sugestão com prévia e ↶ pra esses casos.
- **Feito (só o que faltava, no fim do editor):**
  - `window.p06Avisos()` só lê. Usa as mesmas fontes do `window.medidas` (P01): `libCol3`/`fp3` (colisão e pegada 3D), `extOf` (externas), `cutLines` (o mesmo corte do `medidas().fab[].corte` e do plano), `partsOf` (portas e gavetas; o curso da gaveta é o comprimento da "Lateral de gaveta").
  - Chip "⚠ N avisos" ao lado do ☑ Vários. Atualiza depois do desenho, nunca no meio do arrasto. Não abre nada sozinho e não pergunta nada.
  - Painel `#p06p`: cada aviso com o quê, onde e quanto.
  - Sugestão com botão só quando dá pra resolver mudando a POSIÇÃO do próprio módulo, sem mexer em outro: "Afastar" (anda o mínimo pra não ficar por cima, sem passar da parede, sem a porta bater) ou "Ajustar a altura" (teto/chão). 👁 prévia em texto → ✓ Aplicar pelo mesmo `setv` do campo (travado recusa) → um passo de ↶ (`histCorta`).
  - Peça maior que a chapa: só informa, com o botão "📋 Ver no plano de corte" (nunca muda a peça).
  - Sobreposição confirmada (par aceito): listada à parte ("não pergunta de novo") e não entra na contagem.
- **Teste:** `testP06_AvisosOQueOndeQuantoSoLeitura`. Confere:
  - projeto "antigo" montado à mão abre igual; nada abre sozinho;
  - textos com quanto: 200 × 820 × 566 mm, 150 mm do teto, gaveta "abre só 59 mm de 460 mm", peça 2800 × 585 passa 50 mm da chapa;
  - detectar, abrir o painel e ver a prévia não mudam projeto, partsOf, corte nem orçamento;
  - "Afastar" aplica, os outros ficam bit a bit, +1 passo, ↶ bit a bit;
  - par confirmado fica `conf` e fora do chip.

  Falha na 36b4b7f0 (não existia); passa em 1366 e 430. Prints: `engenharia/diagnosticos/P06_avisos_{1366,430,375}.png`.
- **Custo:** 29 ms por conta com 40 módulos (draw 79 ms), uma vez 250 ms depois do último desenho, nunca no arrasto.
- **Limites (conferidos, não são erro):**
  - Interferência só pra porta de abrir e gaveta; porta de correr e basculante não varrem a frente.
  - Móvel livre (girado) e canto não entram na conta da porta.
  - "Afastar" só oferece pra módulo da parede do fundo; nas laterais avisa sem botão.

## COTAS-UNIDADE e COTAS-PUXADOR · 2 falhas da bateria completa do 8a4f3eaa (29/11) — Code 2
Bateria completa do 8a4f3eaa, 734 testes, 3 partes: 1366 → 732 ok e 2 falhas; 430 → 733 ok e 1 falha. As duas falhas são minhas, da camada 📐 (P02).

**1. `testUNIDADE_CatalogoInteiroDesenhoSemMedidaEmMmNaTelaEmCm`** (1366 e 430)
- **O que deu:** "palavras 5460 (900 → 90 cm…)" e "naoMedida 108".
- **Causa:** a camada escrevia "900" em mm e "90 cm" em cm, com a unidade. As cotas de hoje escrevem só o número (`UN.num`). Além disso, o texto em cm é mais estreito, então a arrumação tirava outros números. A lista de textos do desenho mudava de tamanho e desalinhava a comparação mm × cm.
- **Correção:**
  - o número sai como nas cotas de hoje (`UN.num`, sem unidade);
  - a arrumação é feita com o texto em mm, então são os mesmos números nas duas unidades, e só no fim o texto vira o da tela;
  - a prévia do P02b/P03 também usa a unidade da tela.

**2. `testPuxadorBolaNaoEngoleOToqueNemOsDoisToquesDoMovel`** (só 1366)
- **O que deu:** "1 sem menu (não escolhido)". Passa no ecea8b92 e falha desde o 322804a6.
- **Causa:** depois do 1º toque, o módulo fica escolhido e a camada redesenha. Um número editável dela ficava em cima da bolinha do puxador, e o 2º toque abria a medida em vez do menu do vão.
- **Correção:** número editável da camada em cima de algo que já se toca hoje (bolinha do puxador, alça, trena ou cota azul) continua visível, mas o toque vai pra coisa de baixo.

**Testes:** os 2 testes passam em 1366 e 430. Também passam os 4 do P02/P03 e o `testCAMPONUM_MedidaEmbaixoDaAlca`.


## P02-IPAD · filtro "Internas" vazio no CI do iPad (execução 721, 3ad2a366, 29/11) — Code 2
- **Falha:** `testP02_ReferenciaDoAdautoFiltrosPreferenciaDoAparelhoESemEscrita` falhou nas 2 iterações do iPad: `{"ext":"ext,tamp","int":"","amb":"amb","todas":"amb,ext,tamp"}`. O iPhone 375 e o Chromium passavam.
- **Causa:** o teste, não o app.
  - O WKWebView do teste tem 430 × 900. No zoom de abrir, o módulo de referência fica com 74 px e cada vão com cerca de 34 px.
  - A regra "internas só com espaço legível" (Chefe 28/11: vão ≥ 44 px) não desenha as internas. Isso está CERTO: é o que a pessoa vê com o módulo pequeno na tela.
  - No Chromium a 430, a bateria passava porque a área do 2D sai maior.
  - Reproduzido no Playwright a 430 × 900 × 2: mesmo resultado do iPad.
  - No iPad de verdade (1024 de largura ou mais), o módulo fica grande e as internas aparecem: conferido a 1024 × 1366 × 2, 820 × 1180 × 2 e paisagem.
- **Correção (só no teste, expectativa igual):** os filtros são conferidos com as internas legíveis.
  - O teste aproxima em passos, centralizado no módulo e com o teto à vista, até o módulo ter 100 px (no 430 é 1 passo; a 1366 nenhum).
  - Depois volta o zoom de abrir pro resto do teste.
  - Nos dois ambientes que reproduzem (430 × 900 × 2 do Playwright e o 1366), o resultado é `{"ext":"ext,tamp","int":"int","amb":"amb","todas":"amb,ext,int,tamp"}`.
- **Validação:** testP02_Referencia e testP02_CamadaDeCotas, ok em 1366, 430 e 1024 × 1366 × 2.
## P13-MSAVE-IPAD (CI iOS 721, iPad Pro 13" M5, 3ad2a366 · Chefe 29/11) — Claude 7
- **Sintoma:** `testP13_AbaPortas…` falhou nas 2 iterações do iPad. Veio "button[msave=1] nada painel janela" e o esperado era "nada janela". O iPhone e o Chromium passavam.
- **Investigação (Chromium em 1366×768, 1032×1376×2, 430×932×3 e outros 7 tamanhos de iPad, com e sem atraso de rAF de 45 e 120 ms):**
  - o Salvar nos meus modelos (`mySaveOpen` → box/render, janela #mysv no body) não muda nada no #bd: MutationObserver com 0 mutações em 500 ms, mesmo innerHTML;
  - a cadeia do Salvar não chama panel, focus nem scroll.
- **Causa provável (não reproduzida, sem WebKit aqui):** o teste detectava "painel" por `bd.innerText`, que depende do layout e do motor. Com o DOM igual, o WebKit do iPad deu innerText diferente depois de abrir a janela.
- **Correção (só no teste, sem afrouxar):**
  - o "painel" agora compara o DOM (`textContent` + lista de `.sel`), que não depende de layout;
  - a mesma expectativa de antes, idêntica nos 3 tamanhos;
  - novo `diagQuais`: fixa quais toques mudam o painel, com o trecho exato do que mudou na mensagem. Se o iPad mudar o DOM de verdade, o CI mostra o quê.
- **Pendente:** confirmar no CI do iPad.

## PLANTA-TUDO · a planta mostra toda peça vista de cima (decisão do Adauto 29/11: "A planta mostra tudo") — Claude 3
- **Fase 0 (o que a planta desenhava, `plantaSvg` l.~1889):**
  - o contorno de cada módulo (largura × profundidade, `data-pm`);
  - a linha da frente, o arco das portas de abrir, o tracejado de gaveta/basculante;
  - os tamponamentos esquerdo/direito com engrosso (PLANTA-TAMP 28/11, `tpPl` pelas caixas do 3D);
  - pedra, cuba/cooktop, portas e janelas, ilha, móvel livre (`[data-lv]`), canto em L.
- **Faltava:**
  - o tamponamento superior (`tt`, "Tamponamento de cima") e o inferior;
  - laterais, travessas, base, prateleira, fundo, frentes de porta/gaveta, divisórias, molduras… vistas de cima;
  - os tamponamentos do módulo de canto.
- **Feito (só desenho, nenhum dado muda):**
  - `__plPCB()` agrupa as caixas do 3D (`__boxes`, que saem do `partsOf`) pela peça (`pk`). O corpo de cada peça é o conjunto das caixas ≥ 5% da maior caixa daquela peça (fica sem as tirinhas de fita e as ferragens pequenas). A peça é desenhada pelo x/z desse corpo, visto de cima.
  - Aparece se algum ponto dela não fica embaixo de uma peça mais alta da mesma camada: base com base, aéreo com aéreo (na planta o aéreo é o tracejado por cima). Assim o rodapé contínuo, que passa por baixo do vizinho, também fica coberto.
  - `pcPl` desenha as peças que aparecem (`data-plpc`/`data-plpk`, com x/z): por cima do contorno, sem pegar toque.
  - Os tamponamentos E/D continuam no `tpPl` de sempre, que agora também vale pro módulo de canto. `window.plPecas(mi)` serve pra conferir.
- **Teste:** `testPLANTATUDO_PlantaMostraTodaPecaVistaDeCima`, no catálogo inteiro (cada modelo sozinho) + `demoScene`/`demoSala`/`demoCloset`. Confere:
  - toda peça desenhada é do `partsOf`/corte (pelo nome);
  - fica dentro das caixas 3D da mesma peça;
  - toda peça que chega no topo do módulo aparece;
  - todo tamponamento que se vê de cima aparece;
  - abrir a planta não muda o projeto, o partsOf, o corte nem o orçamento;
  - aéreo com tamponamento de cima mostra o tamponamento.

  "Rack do zero (você monta)" abre no Só ele no 2D, onde a planta não abre (de sempre): fica de fora da conta e é contado à parte. Falha na e6260829, passa em 1366 e 430.
- **Custo:** a planta com 40 módulos leva 295 ms (antes 294; o `__build` já existia aqui). A conta nova leva 21 ms.
- **Prints:** `engenharia/diagnosticos/PLANTA_TUDO_{1366,430,375}.png`.
- **Fora (não é peça):** puxadores e dobradiças não entram (ferragem pequena da caixa da porta). A planta já mostrava o arco da porta e o tracejado da gaveta.

## FUNDO 6/15/18 · fundo do painel ripado e 18 mm no módulo, com 3 toques na lista (pedido do Adauto 29/11) — Claude 3
- **Fase 0:**
  - **Módulo:** FUNDO-15 (l.~16660, `fundoEsp`/`fundoPrevia`/`fundoTodos`, `m.fundoMm`) com 3/6/15, sobreposto, D = d + fundo, com aviso de pedra, parede e vizinho. O 15 vai na chapa da caixa de 15 na cor do fundo (`b|15`). O 6 e o 3 vão na chapa de fundo (`f|6`).
  - **Painel:** não tinha peça "fundo". O ripado é feito de ripas sobre uma placa ("Chapa base do ripado"), com espessura fixa em `rpBt(a)` (6 no ripado, 18 no liso). O `rpBt` é a fonte de 18 lugares: 3D, profundidade na parede, planta, lista, plano.
  - **Chapa por cor/espessura:** o app não tem cadastro de que espessura existe em cada cor (`MATBY` não guarda espessura; Valores tem só "Chapa MDF branco/na cor/amadeirado/25/de fundo"). O plano cria o grupo da peça sozinho.
- **Respostas do Adauto:**
  - A) o fundo do painel é a PLACA do RIPADO, painel por painel, em 6/15/18; o liso fica como está.
  - B) escolha livre; fita e ripas como hoje; profundidade = placa + ripa.
  - C) 18 mm em todo módulo, com a mesma regra do 15.
- **Feito:**
  - `rpBt(a)` lê a escolha do painel (`a.fe` = 6/15/18; sem `a.fe` fica 6, igual a antes). No painel do ripado aparece "Placa do fundo (atrás das ripas): 6 / 15 / 18 mm". `window.rpFundoEsp(a,mm)`: travado não troca; `histCorta` + `snap`; desenho, 3D e lista/plano refeitos na hora.
  - 18 mm entra no `OPC` do FUNDO-15 e no STD `fundoMm`. O "Aplicar a todos" aceita o 18 (o Claude 7 foi avisado).
  - 3 toques rápidos no mesmo lugar, começando numa linha/peça "Fundo" (módulo) ou "Chapa base do ripado" (painel) da lista ou do plano, abrem a escolha da espessura. O 1º toque continua mostrando a peça no 3D; no 3º, o 3D fecha e a lista volta. A troca vai pelo mesmo caminho da aba/painel, e a lista e o plano se refazem na hora.
  - Com a lista aberta, trocar na aba Fundos também refaz a lista.
  - `fundoEsp` de móvel travado não troca.
- **Chapa:** fundo/placa de 6 → chapa de fundo `f|6`; 15 → `b|15`; 18 → `b|18`. É a mesma regra do fundo 15 de hoje, no acabamento de hoje.
- **Teste:** `testFUNDO61518_ModuloEPainelRipadoTrocaNaHoraCorteOrcamento3DDesfazTravado`. Falha na 482bad08, passa em 1366 e 430. Confere:
  - módulo 6→15→18→6: linha do corte, grupo do plano (1 vez), espessura no 3D, área do orçamento;
  - ↶ por passo; salvar e reabrir; travado;
  - 3 toques na linha (opções 3/6/15/18; troca na hora, a lista diz MDF 15);
  - os 5 painéis ripados do catálogo 6→15→18→6: corte, plano, 3D, ↶; os 4 lisos sem a escolha;
  - chapas f|6 / b|15 / b|18;
  - 3 toques na placa do ripado (6/15/18);
  - projeto antigo = 6; painel travado não troca.
- **Prints:** `engenharia/diagnosticos/FUNDO_PAINEL_{1366,430,375}.png`.
- **Pendências pro Adauto:**
  1. A placa do ripado vai hoje na chapa BRANCA (`fin 'b'`), e o Adauto disse "placa da mesma cor". Não mudei, porque mudaria o plano de projetos que já existem. Se for pra ir na cor do painel, é uma troca de regra que precisa do "sim" dele.
  2. Não existe cadastro de "chapa de 6 mm nessa cor", então o aviso "sem chapa cadastrada" não tem com o que comparar. O plano cria o grupo da espessura na cor, como já faz com o fundo 15. Se ele quiser cadastro de espessura por cor, é função nova.

## CANTO-SOMBRA (Adauto 29/11, foto do iPad): tira escura na borda das portas do canto em L — Claude 5
- **Erro:** no 3D, as portas do canto em L mostravam uma tira fina escura ao longo da borda da cava (em cima no balcão, embaixo no aéreo) que "parece detalhe que não é do armário". As portas retas não mostram.
- **Módulo:** 3D (desenho), `cnFolha` (CANTO-PORTA-L 22–23/11).
- **Como reproduzir:**
  - canto em L (balcão da demoScene, aéreo E/D) e Visão 3D;
  - existem 12 caixas `cvl` nos cantos;
  - a da Porta 1 fica em z 581–581,6, com a face em 581.
- **Causa raiz:**
  - o `cnFolha` desenhava a linha do cava NA FACE da folha (3 mm, 0,6 pra fora, cor × 0,55);
  - na porta reta da parede, o `build_cava` calcula a mesma linha pelo poly antes do recuo do fundo sobreposto (`fBack`), e ela fica 6 mm dentro da porta, sem aparecer;
  - por isso só o canto mostrava a linha.
- **Correção:**
  - o `cnFolha` não desenha mais a linha na face; o chanfro da cava (perfil) fica;
  - o `cavaLin` do móvel livre e o `build_cava` das retas não mudaram.
- **Outros módulos conferidos:**
  - canto cego balcão/aéreo E/D, CR E/D 1 e 2 portas e canto L guarda-roupa E/D: nenhuma linha na face;
  - a "Régua espaçadora do canto" (15 × altura × 40, sai 40 mm à frente das portas) é peça do partsOf e não mudou;
  - no canto em L, a faixa ao lado da porta é a frente da lateral, que é peça real.
- **Risco registrado:** com fundo encaixado (`fBack` = 0), a linha da porta reta fica na face e aparece. É o mesmo desenho de antes; não mexi.
- **Teste:** `testCANTOSOMBRA`. As linhas dos cantos são 0 e as 81 das retas continuam.
  - Os hashes saem iguais aos do 482bad08:
    - partsOf + cutLines + cutGroups + budget, sem o uid;
    - venda com preço, ao centavo, em 12 cenas;
    - desenho das outras peças;
    - resto do canto.
  - Antes, falha com "canto 12".
- **Prints:** `engenharia/evidencias/canto_sombra/`.
- **Mesmo defeito nas retas (Chefe 29/11, §11), corrigido junto:**
  - **Causa:** com fundo encaixado (`rasgoL`) ou sem fundo, `fBack` = 0 e a porta reta não recua (sem `fs`). Por isso a linha que o `build_cava` tira do perfil caía NA FACE: 17 linhas no projeto de teste.
  - **Correção:** em `build_cava`, quando a porta não tem `fs`, a linha recua `fundoMm` (6) para dentro da porta, como já acontece no sobreposto. Isso vale para a caixa (`z0`/`z1`) E para o perfil desenhado (`pf.pts`).
    - Na 1ª tentativa só a caixa recuou, e o print do iPad saiu igual. O teste agora confere também o perfil.
    - O chanfro não muda, e o `cavaLin` (móvel livre) não mudou.
  - **Teste:** caso novo no `testCANTOSOMBRA`, com projeto antigo de fundo encaixado salvo e reaberto (antes 17 na face, agora 0). As linhas do sobreposto ficam iguais (hash), e dados e venda também ficam iguais.
  - **Conferido no print:** fundo sobreposto, com e sem a linha, dá 0 pixel de diferença (não aparece). Fundo encaixado: antes, tira escura na borda; depois, 0 pixel de diferença com ou sem a linha.
  - **Print:** `ipad_porta_reta_fundo_encaixado_antes_depois.png`.
## F15-JA + F15-FORA + F15-TRAVA (Adauto 29/11, print do iPhone; cliente: "Não está funcionando a opção de aplicar em todos") — Claude 7
- **Onde:** aba Fundos, Superior 1500 × 380 × 400, Fundo ☑, 6 mm, botão "Aplicar 6 mm a todos os móveis do ambiente…" (FUNDO-15).
- **Reprodução (Chromium, 482bad08, 1366 clique / 430 e 375 toque real):** o botão funciona. Escolher 3 mm e aplicar a todos muda todos os de fundo sobreposto, com prévia e ↶. Nada cobre a prévia (nem com o teclado de calculadora aberto). Nenhuma guarda engole o toque. **O erro do jeito relatado não foi reproduzido.** Falta o print do depois e a versão do cliente.
- **O que parece quebrado (comprovado):** com tudo já em 6 mm (o padrão), o botão dizia "Aplicar 6 mm a todos…" e a prévia "Nenhum móvel com fundo pra mudar", com o Aplicar cinza.
- **Erro comprovado (F15-TRAVA):** o `alvo()` não olhava a trava. O "Aplicar a todos" mudava o fundo de módulo 🔒 travado, e o resto do app não deixa mudar módulo travado.
- **Correção (sugestão aprovada pelo Chefe 29/11):**
  - `alvo()`: módulo com fundo e `m.lock` fica de fora (lista `trav`);
  - `fundoPrevia`: devolve os nomes de quem fica de fora;
  - `modal()`: "✓ Todos os móveis com fundo já estão com N mm · escolha outra espessura acima para aplicar em todos" quando não há o que mudar. Quem fica de fora aparece com o motivo, uma linha cada (sem fundo, rasgo do tipo antigo, 🔒 travado, outro cômodo);
  - o rótulo do botão diz a mesma frase quando não há o que mudar; o toque faz o mesmo de antes, abre a prévia;
  - fundoEsp, fundoTodos, fundoDesfaz e avisos: sem mudança.
- **Teste:** `testF15JA_AplicarFundoATodosDizQuandoJaEstaTudoIgualEQuemFicaDeFora`.
  - Falha no 482bad08 (o botão e a prévia antigos; o travado mudava: "3,6,3,3🔒,6,3"). Passa depois.
  - Confere partsOf igual a aplicar um a um, e ↶ bit a bit.
  - Mesmo resultado em 1366, 430 e 375. Os 17 testes de fundo de antes passam.
- **§11, outros "a todos":** todo botão "todos/todas" das 7 abas, em 430 (puxador em todas, estilo deste móvel / modelo / ambiente / projeto, fundo). Todos aplicam. **Não verifiquei** se o puxador e o estilo respeitam a trava.

## F15-RASGO + F15-MARQUE + EST-TRAVA ("abriu e não mudou", Adauto 29/11 · Chefe: §11 da trava) — Claude 7
- **O cliente:** a prévia abriu e os móveis não mudaram.
- **Casos testados (482bad08 + e48008d, Chromium, 1366/430/375):**
  - (a) tudo já com 6 mm: coberto pelo F15-JA;
  - (b) **projeto antigo com fundo no rasgo:** todo módulo de rasgo ficava de fora, e a prévia não deixava fazer nada. Agora cada um aparece com o motivo e o mesmo "Passar pra sobreposto" da aba do módulo (`data-fti="sobre"`: snap, `fundoTipo='sobre'`, um toque, ↶). Só o tocado passa, e entra na prévia. Nada se converte sozinho;
  - (d) **só nicho pra mudar** (entra desmarcado): o Aplicar ficava ligado e o toque só dizia "Nenhum móvel pra mudar". Agora fica desligado com "Marque pelo menos um móvel pra aplicar"; marcar liga;
  - (e) outro cômodo: linha na prévia (F15-FORA).
- **Varredura:** 140 modelos do catálogo com fundo. O `fundoTodos(3)` muda a linha do fundo na `cutLines` em todos. Nenhum tipo em que ele marque e não mude.
- **Ajuste:** o "✓ Todos os móveis com fundo já estão com N mm" só aparece quando não há rasgo nem travado de fora (senão seria mentira).
- **Inventário de controles:** o botão "nada a mudar" usa uma classe (`f15nada`), não um data-*. Assim, continua o mesmo controle `f15all=1` no `testMenusPorTipoInventario…`.
- **EST-TRAVA (erro comprovado, §11):** o estilo da porta "Todas do mesmo modelo / do ambiente / do projeto" mudava o módulo 🔒 travado.
  - Causa: `alvos()` (editor.html ~16345) percorria `S.mods` sem olhar `m.lock`.
  - Correção: o travado fica de fora (como no `pxApplyAll`, 7.5 TRAVA), e a prévia diz "🔒 N móvel travado não muda".
  - Também conferidos: puxador "em todas" e cor/modelo da concha em "Todos do projeto/modelo" já deixavam o travado de fora (`lkFora`). **Não verificado:** "Pôr o mesmo em todos os superiores" (`rptall`), que não aparece no aéreo comum.
- **Correção do teste F15JA:** o "igual a um a um" comparava o `partsOf`, que não tem a peça Fundo. Agora compara a `cutLines`.
- **Testes:** `testF15JA_…` (casos b e d juntos) e `testESTTRAVA_EstiloDaPortaEmTodasDeixaOTravadoDeFora`. Os dois falham no 482bad08 e passam depois. Mais 36 testes de fundo, estilo e trava: 38/38.

## FUNDO parte 2 · placa do ripado na cor/branca, chapa de fundo 3 mm, rasgo e gaveteiro (pedido do Adauto 29/11, via Chefe) — Claude 3
- **Pedido:** (1) placa do ripado com escolha por painel "Na cor do painel / Branca" (novo nasce na cor, antigo fica branca); (2) "Chapa de fundo 3 mm" nos Preços e o 3 mm em chapa própria no plano; (3) fundo no rasgo: o botão diz o motivo e leva ao "Passar pra sobreposto" que já existe; (4) gaveteiro sem 2 chapas de fundo cobradas.
- **Antes:** a placa do ripado ia sempre como branca (`fin:'b'`). O plano já separava 3 e 6 mm por espessura (`t|mat|cor`), mas os dois usavam o preço `fundo`. Com fundo no rasgo, os botões de espessura ficavam `disabled` (mudos).
- **Correção (editor.html):**
  - `rpNew` grava `bc:'cor'` no painel novo. Painel sem `bc` (antigo) continua branco. `rpCutPieces` faz `fin:(a.bc==='cor'?'c':'b')`.
  - Botões `data-rpbc` no painel e `window.rpFundoCor(a,v)` (trava, `histCorta`/`snap`, ↶ de um passo, redesenha corte aberto).
  - `sheetPlan`: peça ≤ 9 mm com `fin 'c'` vai pra chapa da cor dessa espessura (`c|6|cor`), e não pra chapa de fundo. Varredura do catálogo: só as placas novas do ripado têm ≤ 9 mm na cor, então nenhum projeto antigo muda.
  - Preço `fundo3` ("Chapa de fundo 3 mm") no PRLIST e no orçamento. `priceKey('f',3)` usa `fundo3` quando gravado. Sem preço gravado, vale o `fundo` de hoje, e o campo mostra esse valor (nenhum orçamento muda sozinho).
  - Rasgo: os botões ficam ativos e apagados (`data-f15rasgo`). O toque não muda nada: mostra o motivo (`rasgoTxt`) e uma nota, e rola até o `[data-fti="sobre"]` existente. Depois de passar pra sobreposto, troca normal.
  - Gaveteiro: com o padrão (6 mm), só uma chapa `f|6` é cobrada. Corpo 3 mm com gavetas 6 mm dá duas chapas porque são duas espessuras reais, cada uma no seu preço. É o comportamento certo, não é duplicação.
- **Teste:** `testFUNDO61518_…` ganhou placa cor/branca/antigo, 3 mm (grupo e preço), gaveteiro padrão, rasgo e depois sobreposto. Expectativa mudada com comentário: painel novo 6 mm → `c|6`. Falha no 9cc7bd3f (`rpFundoCor is not defined`) e passa em 1366 e 430.
- **Não verificado:** a cor da placa no 3D continua o tom escuro de hoje (#4a3420), porque o pedido foi sobre a chapa no plano e no orçamento. A peça 6 mm na cor usa o preço da chapa de cor (`mdfC`), como as de 15 e 18.

## FUNDO-TOQUE3 · 3º toque abria o 3D, deixava a marca de cortada e, no celular, mexia em outro móvel (achado do Claude 4 no ff198651, 29/11) — Claude 3
- **Erro comprovado 1 (desenho do plano, `[data-cp]`):** o listener dos 3 toques (captura no document) não parava o 3º clique. Ele chegava no handler do plano (editor.html ~8196), que armava o `show3D` de 460 ms, e o 3D abria junto com a escolha e ficava aberto. A marca de cortada que o 2º toque põe/tira também ficava.
  - Reproduzido com toque real (CDP Input) em 1366 e 430: `3D true · marca true (era false)`, e o ↶ ficava com 2 passos.
- **Erro comprovado 2 (linhas no celular, 430/375):** o 1º toque na linha abria o 3D por cima da lista. O 2º e o 3º caíam no 3D: selecionavam outro móvel (`S.m` = Aéreo) e gastavam 1 passo de ↶. Reproduzido com toque real em 430.
- **Causa:** o 3º toque não parava a propagação. O handler da linha abria o 3D na hora.
- **Correção (Chefe 29/11):**
  - O 3º toque faz `stopPropagation`/`preventDefault`, chama o `window.cutTapCancel()` (cancela os timers do plano e da linha) e devolve a marca ao que era antes do 1º toque.
  - Só nas linhas de Fundo (`window.fundoLinha`) o 3D abre 460 ms depois do toque. As outras linhas abrem na hora.
  - Marca órfã: ao trocar a espessura, a peça muda de chapa e a chave do plano muda. A marca de cortada da chave antiga sai, no mesmo passo do ↶ da troca. O ↶ volta a espessura e a marca.
- **Achado no merge 04e2a94e:** a resolução do conflito tirou o `}` que fecha o `testFUNDO61518`, e o `testCANTONUM` ficava aninhado dentro dele. A chave foi recolocada. Conferido que o resto do merge bate com o diff do 8e9b884b.
- **Teste:** `testFUNDOTOQUE3_TerceiroToqueNaoAbre3DNemMexeNaMarcaNemEmOutroMovel` cobre o plano sem marca e com marca (troca + ↶), a linha com 3 toques, 1 toque na linha de Fundo (3D em 460 ms) e outra linha (3D na hora).
  - Falha no ff198651 e passa em 1366/430/375.
  - Também com toque real (CDP) em 1366/430/375: escolha aberta, 3D fechado, marca igual, nenhum outro móvel mudou, HIST +0 nos toques e +1 na troca.

## PUX-PONTOS ("ao adicionar puxadores aparecem no 3D esses pontos flutuantes", Adauto 29/11, print do iPhone, app da App Store) — Claude 4
- **O que o Adauto viu:** balcão de 2 portas com alça barra preta deitada, 3D em toque Normal. Apareciam 4 pontinhos pretos soltos: 2 na parede e 2 no chão, longe do móvel.
- **Como reproduzir (Chromium, 1366/430/375; ee6c0903 publicado e 5f995f92):** balcão 2 portas na **parede direita ou esquerda** (`m.wing='d'|'e'`), puxador `externo` (barra) ou `bola`, em pé ou deitado. Os pés da alça aparecem perto da parede do fundo, no x onde estariam se o móvel estivesse na parede do fundo. Na parede do fundo não acontece.
- **Causa raiz (comprovada):** `build` da parede lateral (editor.html ~4186, loop `for(var i=n0;i<boxes.length;i++)` que gira x↔z). Ele converte `poly`, `pf` de eixo x, `pf` de eixo y e `gp`, mas **não tinha o caso `pf` de eixo z** (contorno em x,y estendido em z). Essa é a geometria dos pés da barra e das peças da bola. A caixa x0..z1 girava e o contorno ficava no referencial da parede do fundo. O 3D desenha pelo contorno, então a peça ia parar solta no ambiente. Lista, corte e R$ não usam isso, por isso só o desenho errava.
- **Correção:** no mesmo loop, `pf` eixo z vira `pf` eixo x com contorno [z,y] = [x antigo, y]. É o mesmo mapeamento dos outros casos (X = wx±z, Z = x). Só muda o desenho.
- **Prova de dados iguais:** 414 casos (catálogo × 3 paredes × modelos de puxador, em pé/deitado). O hash de partsOf + cutLines + budget + sheetPlan é igual antes e depois (973841988).
- **§11, família:**
  - Inferiores, superiores, torres, gaveteiros e frentes de gaveta: o teste roda o catálogo inteiro (o gaveteiro também errava nas frentes de gaveta). 270 peças fora antes, 0 depois.
  - Outros transformadores de caixa: `shiftZ` (~4698) não precisa do caso z; `rotY` (~5406) e o deslocamento da explodida (~8094) tratam os 3 eixos.
  - **Risco identificado, não corrigido (fora do pedido, não acontece com puxador de módulo):** ~4700 (algo das paredes e/d), ~5490 (aberturas giradas) e ~6239 (churrasqueira com altura) só tratam `pf` eixo y. Se um dia uma peça com `poly`, `pf` x ou z passar por eles, o mesmo erro volta.
- **Teste:** `testPUXPONTOS_PeDoPuxadorNaoFicaSoltoNo3DEmNenhumaParede`. Catálogo inteiro × fundo/esquerda/direita × modelos de puxador (todos no balcão 2 portas), em pé e deitado. Cada peça desenhada pelo contorno fica dentro do móvel + 80 mm e perto da própria caixa. Falha no ee6c0903 ("270: Gaveteiro 4 gavetas · d · externo…") e passa depois, em 1366, 430 e 375.
- **Evidência:** `engenharia/evidencias/pux_pontos/pux_antes_depois_430.png` (antes: 4 pontos soltos perto da parede do fundo; depois: some, e os pés ficam na porta).
- **Não verificado:** aparelho real (iPhone).

## CHURR-COIFA (§11 do PUX-PONTOS, verificação dos 3 riscos pedida pelo Chefe 29/11) — Claude 4
- **Risco ~4700 (`opWall3`, aberturas nas paredes laterais):** é **comportamento correto** hoje. Janela, porta, porta de vidro, blindex, vão e abertura, nas paredes e/d, só geram caixa e `pf` y, que já são convertidos. 0 peça fora do lugar.
- **Risco ~5490 (`xopDraw`, aberturas na parede extra):** é **comportamento correto** hoje, com os mesmos 6 tipos. 0 peça fora do lugar. Continua sendo risco se um dia uma abertura usar `poly`, `pf` x ou z.
- **Risco ~6239 (`frWall3`, churrasqueira afastada da parede, `f.y>0`): erro comprovado.** A coifa é `poly` [z,y] e não andava com o deslocamento. Ficava desenhada na parede, 300/900 mm atrás da churrasqueira.
  - Correção: no mesmo laço, `poly` e `pf` x também recebem +f.y no z.
  - Só muda o desenho: a churrasqueira é eletro, não entra em lista, corte nem R$.
- **Teste:** `testCHURRCOIFA_CoifaAndaComAChurrasqueiraAfastadaDaParede`. Falha antes ("y300 poly Δ300 | y900 poly Δ900") e passa em 1366, 430 e 375. O testPUXPONTOS continua passando.

## SEC-FICA · recolher ou abrir uma seção do painel fazia a tela pular e o título saía de baixo do dedo (Adauto/Chefe 29/11, medido pelo Code 1) — Claude 3
- **Erro (já na versão publicada, tablet e iPad):** com o painel rolado até o meio, tocar a setinha ⌃ de uma seção fazia o conteúdo pular 154–185 px e o título tocado saía de baixo do dedo.
- **Reproduzido no ab729de1** (clique na setinha de cada título de 3 módulos × 6 abas, com o título no meio da área visível):
  - 1280×800 e 1024×1366: até 214 px. Exemplos: "Regras do módulo" 214, "Excluir a pedra" 165, "Peças de tamponamento" 119.
  - 430: até 446 px.
  - Abrir de novo não devolvia a posição.
- **Causa raiz (duas):**
  1. O clique do título só escondia o bloco (`poe`). Fechar perto do fim encolhe o conteúdo, a rolagem de `#bd` batia no fim e puxava tudo pra baixo.
  2. Comprovada com MutationObserver: o espaço do fim do painel (`[data-pnesp]`, do mecanismo "controle tocado fica no mesmo lugar") era irmão depois do último título. O `bloco()` contava ele como conteúdo da seção, e o `aplica` (vigia do painel) escondia o espaço junto, com a tela pulando um instante depois.
- **Correção (editor.html, bloco da setinha ⌃):**
  - O clique guarda a posição do título antes. `fica(h,y0)` corrige a rolagem da área que rola (a mais próxima com overflow auto/scroll, senão a página).
  - Quando a rolagem bate no fim, põe uma folga embaixo da área que rola (`padding-bottom`, sem elemento novo no painel). A folga de um fechar anterior sai antes, então não acumula. Trocar de módulo ou de aba tira a folga.
  - Primeira versão usava um `[data-pnesp]` novo. O `testSetinhaDoTituloDaSecao` acusou "mexeu em outra seção" (um elemento visível a mais no painel), e por isso virou padding.
  - O `bloco()` não inclui `[data-pnesp]`.
  - Só a tela muda: o projeto (`histKey`) fica igual.
- **Troca de aba (conferido, sem mudança):** não pula nem volta ao topo depois do toque. A aba nova abre com a mesma rolagem da anterior (ou no fim, se for mais curta), igual no ab729de1. Ficou para o Chefe decidir se a aba nova deve abrir no topo.
- **Teste:** `testSECFICA_RecolherOuAbrirSecaoNaoTiraOTituloDeBaixoDoDedo` (pior ≤ 2 px, projeto igual).
  - Falha no ab729de1 (214 px em 1280×800, 175 px em 430).
  - Passa em 1280×800, 1024×1366 e 430.

## OPB-ORFAO (Chefe 29/11: testNadaDeEnfeite3DEValoresParteB1_3DSemPintar intermitente) — Claude 7
- **Sintoma do teste:** «✕» em "🚪 Porta blindex 1000 × 2100 … 🔓 (dentro de button)" / "Porta 800 × 2100 … 🔓 Travar ✕". Tocar no ✕ não mudava nada. Dependia do sorteio.
- **Reprodução (todas as portas e janelas):**
  - tocado direto, o ✕ fecha o quadro em todas: lisa, blindex, vidro, vão, janela e travadas;
  - com o quadro aberto no 3D, se a porta/janela some (↶, apagada no 2D, estado recarregado), o quadro continuava mostrando a porta que não existe mais, e o ✕ não fazia nada;
  - o explorador do B1 cai nisso quando cria uma porta e depois desfaz.
- **Causa:** o clique do quadro (OPB) começa com `if(!o)return`, então sem a porta nenhum botão responde. E nada chamava o `opBoxShow` (que já esconde quando não acha a porta) depois do ↶ ou da troca de estado.
- **Não é** o 🔓 do TRAVA-TODOS: o sorteio é que passou a cair nesse caminho.
- **Correção:**
  - no clique do OPB, sem a porta, o quadro fecha (`OPSEL=0; opBoxShow()`);
  - no `re3`, se o quadro está aberto e a porta dele sumiu, fecha junto.
- **Teste:** `testOPBORFAO_QuadroDaPortaOuJanelaNo3DFechaComOXESomeQuandoElaSome`, com 8 variações × (✕, ↶, apagar, ✕ sem a porta).
  - Falha no ab729de1 ("quadro ÓRFÃO", "MORTO") e passa depois.
  - 85/85 junto com as partes do NadaDeEnfeite3DEValores e os testes de porta e janela.

## MEDIDAS-CACHE · travamento no app publicado (482bad08), achado do Code 1 (29/11) — Code 2
- **Relato:** o Adauto relatou travamento.
- **Medição do Code 1** (abrir a demoScene, Chromium 1024 × 1366 × 2):
  - `medidas()` 169× (141 da camada 📐 + 28 do `ext01`/coordenadas);
  - `cutGroups` 56×, porque cada chamada completa montava a lista 2×;
  - `partsOf` 255 → 1654;
  - abrir o projeto 466 → 1451 ms.
- **Causa:**
  - a camada 📐 chamava `medidas(m,{leve})` em todo módulo a cada desenho, e o modo leve ainda montava as linhas de corte (`cutLines`);
  - cada chamada completa refazia o `cutGroups` duas vezes (trechos e naLista);
  - nada era reaproveitado entre chamadas iguais.
- **Correção** (o resultado não muda):
  1. `medidas()` guarda o resultado pela versão do estado: o texto do projeto inteiro + ajustes + unidade + parede vista. Mudou qualquer coisa, refaz. Quem lê recebe uma cópia.
  2. O `cutGroups` é feito uma vez por versão do estado (trechos e naLista usam o mesmo).
  3. O modo leve não monta as linhas de corte.
  4. O `ext01` (coordenadas, do Claude 6) pede o modo leve: só usa `ext.total` e `ext.pos`, que são iguais.
  5. A camada só pede medidas dos módulos que aparecem na tela. O 1º desenho de cada tarefa desenha a camada na hora; os outros da mesma tarefa (montar a demo, abrir um projeto) deixam pra uma vez só no fim da tarefa.
- **Prova de que nada mudou:** os `c1`–`c8` do `confere()` e o `medidas()` completo e leve de todo módulo, nas 6 demos e nos 138 modelos do catálogo, saem iguais ao 482bad08 caractere por caractere (fora o id gerado).
- **Números** (abrir a demoScene, Chromium 1366):

  | | partsOf | cutGroups | abrir |
  |---|---|---|---|
  | camada ligada, antes | 1985 | 56 | 904–1507 ms |
  | camada ligada, agora | 615 | 0 | 594–934 ms |
  | camada desligada, agora | 609 | 0 | 633–741 ms |

  O que sobra do tempo de abrir é do draw/panel de hoje, não da camada.
- **Teste** `testMEDIDASCACHE_CamadaNaoMultiplicaAsContasEAbrirNaoFicaLento`. Falha no 482bad08: "105 partsOf · 2 cutGroups" na 2ª chamada igual. Confere:
  - a camada não acrescenta `cutGroups` e acrescenta no máximo 20 `partsOf` ao abrir;
  - a 2ª chamada igual faz 0 contas;
  - o resultado muda com o módulo e com o vizinho, e é uma cópia;
  - abrir com a camada ≤ 1,35 × sem ela.
- **Testes do P02:** passaram a esperar o fim da tarefa antes de ler a camada (`await W(0)`, com comentário). As expectativas não mudaram.
## CANETA-TOQUE (Adauto 29/11 via Chefe: "às vezes a caneta não é reconhecida", tablet / Windows com caneta) — Claude 5
- **Erro 1, rejeição de palma cortava o toque da própria caneta.**
  - **Causa comprovada:** no Chrome, a caneta gera pointer 'pen' e também touchstart/touchend sem `touchType` ('stylus' só existe no WebKit). O PALMA (`window.PALMA`, 1º script) via a caneta ativa e cortava o toque dela, chamando `preventDefault` no touchstart. Com isso o navegador não manda o click: botão, menu, 2 toques e toque no 3D falhavam.
  - **Reproduzido no ab729de1:** a rejeição cortou 2 dos 3 eventos de toque da caneta.
  - **Correção:** o toque que nasce no ponto da caneta (até 4 px e 300 ms do pointerdown dela, com ela encostada) fica marcado como caneta até soltar (`P.TS`). Dedo e palma continuam cortados como antes.
- **Erro 2, o socorro do click do 2D não valia para a caneta.** Quando o 2D redesenha no meio do toque, o click se perde e o socorro manda outro, mas só para pointerType 'touch'. Agora vale também para 'pen'.
  - **Reproduzido:** dedo 1 × caneta 0.
- **Conferido sem defeito:**
  - os 35 `setPointerCapture` são soltos pelo navegador no pointerup/pointercancel;
  - não há uso de `pressure`, e o `buttons` só aparece para o botão direito/do meio do mouse;
  - pinça e 2º dedo (ptrs, PLPT, DN0) ficam só para 'touch', o que está certo: a caneta é 1 ponteiro;
  - o hover da caneta só atualiza o PALMA (decisão de 27/11).
- **Teste:** `testCANETATOQUE`. Falha no ab729de1 nos 2 defeitos e passa depois em 1366 e iPad; o `testPALMACANETA` continua passando.
  - No 2D, a caneta faz o mesmo que o dedo no toque, nos 2 toques e no arrasto.
  - No 3D, o toque abre a porta e o arrasto no vazio gira a vista, com projeto igual.
  - No WebKit/iOS, sem `new Touch`, a parte do toque da caneta usa o valor esperado; lá o Apple Pencil já vem marcado como 'stylus'.
- **Pendente:** testar em aparelho real (tablet com caneta e Windows com caneta).

## PALMA-HOVER (Adauto 29/11: "tem hora que não reconhece os dedos"; Chefe 29/11, prioridade máxima) — Claude 5
- **Erro:** no tablet, com a caneta perto da tela, os dedos paravam de funcionar: arrasto, pinça e câmera 3D.
- **Causa comprovada:** o PALMA (`window.PALMA`, 1º script) renovava `penT` em QUALQUER evento de caneta, inclusive no hover (pointermove/over/enter sem encostar, buttons 0 e pressure 0). A caneta pairando manda hover sem parar, então `palmaAtiva()` ficava sempre verdadeira e todo dedo era cortado.
- **Reproduzido no 2d035366:**
  - com a caneta pairando, a rejeição "arma";
  - o arrasto do dedo fica "parado";
  - 0 de 14 eventos da pinça chegam no 2D;
  - o 3D não gira.
- **Correção:** a rejeição só arma com a caneta ENCOSTADA (pointerdown, ou pointermove com `buttons&1` ou `pressure>0`); pointerup/cancel marcam a janela curta de sempre (PALMA.ms). O hover não arma nada.
  - O `P.pp` do CANETA-TOQUE também só é atualizado com a caneta encostada.
  - A descrição de 27/11 ("pairando há menos de PALMA.ms") foi trocada no comentário, com a data.
- **Teste:** `testPALMAHOVER`. Falha antes e passa depois, em 1366 e iPad; `testPALMACANETA` e `testCANETATOQUE` continuam passando, sem mudar expectativa.
  - Com a caneta pairando: o dedo arrasta, os 2 dedos chegam no 2D (14/14) e o 3D gira.
  - Com a caneta encostada, riscando ou logo depois de soltar, a palma continua cortada; passada a janela, o dedo volta.
- **Pendente:** aparelho real.

## PALMA-NOTAS (Adauto 29/11: "tem hora que não reconhece os dedos" → decisão: sem rejeição de palma no projeto, só nas Notas) — Claude 5
- **O quê:** no editor, `window.PALMA.on = false`. `ativa()` volta sempre falso e a `paraDedos()` só roda com o PALMA ligado. Dedo e caneta nunca se bloqueiam.
- **Notas:** a rejeição nativa (`PalmGuard.kt`, `SheetCanvas.swift`) não foi mexida.
- **Teste:** os 3 testes de caneta/palma rodam desligado (o editor de hoje, valores novos) e ligado (`lig_`, valores antigos sem mudança).
  - Falham no 7801f780 e passam depois, em 1366 e iPad (62 asserts).
  - Expectativas mudadas, com o comentário PALMA-NOTAS e a data:
    - `testPALMACANETA` (canetaAtiva, palma*, palma3D 0 → 14, mouseComCaneta/dedoDepois com o menu aberto pelos 2 toques do dedo, que agora passam);
    - `testPALMAHOVER` (palma com a caneta encostada, riscando e logo depois de soltar: parado → andou);
    - `testCANETATOQUE` (palma longe cortada: true → false).
  - O "MUDOU x N" do `palmaAntesDepoisCaneta` virou "MUDOU": o quanto anda depende do zoom da tela.
- **Decisão:** `engenharia/DECISOES_TECNICAS.md` (PALMA-NOTAS).

## ELETRO-LATERAL ("criei uma geladeira numa parede, mudei para outra e ficou com erro de textura e bugs", Adauto 29/11) — Claude 4
- **Sonda (30137a9e/abfdc203, Chromium):**
  - **Eletros/objetos:** 46 modelos × fundo→esq→dir→fundo. Mesmas peças, mesma textura (`mid`), contorno batendo com a caixa, volta ao fundo bit a bit igual. No 2D a geladeira aparece na vista da parede dela.
  - **Módulos:** catálogo, pelo botão "Em qual parede", com pausas como no uso real. partsOf igual na ida e na volta. Um achado do tamponamento automático foi artefato de sonda síncrona (ATGO da criação armado), retirado.
- **Erro comprovado:** `frWall3` (~6253) girava **toda** peça do eletro na parede lateral com `rotY`, que transforma caixa reta em `gp` (polígono girado). O `gp` é desenhado **sem a linha de contorno** e por outro caminho de textura (projeção pelo eixo da normal). Resultado: na lateral a geladeira perdia os traços das quinas e da porta, e o inox ficava diferente do fundo.
- **Correção:** caixa reta girada 90° continua caixa reta (x↔z trocados, mesma conta do rotY com cos=0/sen=±1). Peça com contorno próprio (pf/poly/gp/gq) segue no rotY. Só o desenho muda: as posições são iguais às de antes em 92 casos (46 modelos × 2 paredes, até 0,001 mm), e as peças gp caem de 1524 para 300 (só as de contorno).
- **Teste:** `testELETROLATERAL_EletroNaParedeLateralDesenhaIgualAoFundo`. Falha antes ("176: geladeira0 e: 28 caixa(s) reta(s) viraram gp…") e passa em 1366, 430 e 375.
- **Evidência:** `engenharia/evidencias/eletro_lateral/eletro_lateral_antes_depois.png`.
- **Não verificado:** aparelho real; o x 5 → 600 do módulo ao trocar de parede (wingStart) fica como está, por decisão do Chefe.

## ELETRO-PORTA (vídeo do Adauto 29/11, tablet: geladeira duplex na parede direita, o toque abre e a porta aparece como placa solta) — Claude 4
- **Reproduzido (8f36f361, Chromium):** geladeira duplex na parede direita, porta aberta. Ela aparece clara, sem traço nenhum, ao lado do corpo que tem contorno. Parece uma placa solta.
- **Causa (comprovada):**
  - **Não é o pivô.** Ponto a ponto, todas as peças na lateral (fechado, meio aberto, aberto) são exatamente o fundo girado 90°. Também são iguais com e sem o ELETRO-LATERAL.
  - **É o contorno.** No fundo a porta aberta é `pf` y, desenhada pelo `pfFill`, com contorno. Na lateral o giro a transforma em `gp`, e o `gpFill` não desenha contorno. Depois do ELETRO-LATERAL o corpo ganhou contorno (caixa reta) e a porta continuou sem, por isso ela parecia separada.
  - Forno e micro também perdiam contorno das peças de contorno próprio (`pf`/`poly`), mesmo fechados.
- **Correção:** `gpFill` desenha nas peças de eletro (`b.fr`) a mesma linha de contorno do `pfFill`: anéis de baixo e de cima mais as arestas, respeitando `nol`/`he`/`hv`. Nenhuma outra peça gp muda. Só desenho.
- **Teste:** `testELETROPORTA_PortaDoEletroNaParedeLateralIgualAoFundoAbertaEFechada`. Geladeira, forno e micro (2 modelos cada) × fundo/esq/dir × fechado/aberto. Confere: linhas de contorno iguais ao fundo, peças iguais ao fundo girado (presa na dobradiça), abrir e fechar volta igual. Falha antes ("geladeira0 e aberto: contorno 768 ≠ fundo 1032…") e passa em 1366, 430 e 375. O testELETROLATERAL segue passando.
- **Evidência:** `engenharia/evidencias/eletro_lateral/eletro_porta_antes_depois.png`.
- **Não verificado:** aparelho real (apk-736).

## TEXTURA-TABLET revertido (d878e185) e CANTO-SOMBRA-RETA (Adauto 29–30/11, vídeo no Galaxy Tab S9 FE / Mali-G68) — Claude 5
- **d878e185 (near pelo canto da cena) foi revertido pelo Chefe (700545fb).** Cortava peça na diagonal com a câmera perto (zoom, isolar, dentro do móvel). O teste só girava a câmera em zoom 1.
  - **Lição:** mudança de near/far só com teste de câmera colada e a sonda de geometria do Code 1. Ficou proibido mexer no near pela cena.
- **Gancho de depth de 16 bits de verdade** (framebuffer com DEPTH_COMPONENT16 × DEPTH_STENCIL), mesma cena e mesma câmera:
  - as faces das frentes e da pedra saem iguais em 16 e 24 bits; só o contorno fica pontilhado (141 a 754 px em 1,3 milhão);
  - polygonOffset da face 1→4 piorou (8.720 px: aresta de trás aparece) e foi revertido;
  - apk-728 (98f926bb), 730 (e6260829), 733 (482bad08) e 736 (a68c2c8), com gaveteiro + balcão de gavetas em 3 câmeras: 0 px de diferença entre as versões.
  - **Conclusão:** "o armário entra nas gavetas" não reproduz como regressão do código aqui. Depende do aparelho (Mali) ou do projeto dele; ficou pendente com o projeto do vídeo.
- **Diff das caixas do 3D (catálogo + demos) entre 482bad08 e a68c2c8:** só a linha do cava (canto e retas sem recuo) e o pedestal das pontas do L mudaram. Fora o editor.html, só mudou o novidades.txt.
- **CANTO-SOMBRA-RETA (pedido do Adauto 30/11):** a linha fina do cava sai também das portas retas (`build_cava`) e do móvel livre (`cavaLin`, que continua igual ao da parede, como em 21/11). O chanfro fica. Só desenho.
  - **Erro meu de 29/11:** eu disse que no sobreposto a linha "não aparecia". De frente não aparece, mas vista de cima ela aparecia dentro do rebaixo da cava, como tira escura na borda de cima. O print do iPad mostra antes e depois.
- **Testes, com expectativas mudadas e comentário CANTO-SOMBRA-RETA 30/11:**
  - testCavaSemFaixaPreta: cvlH [3,3] → [];
  - testPortasDoCantoEmL: 2 → 0 na reta;
  - testCavaDoMovelLivre: "fundo N linhas" → "fundo sem linha", e o resto continua "igual ao fundo girado";
  - testCANTOSOMBRA: retas 104 → 0 e a chave nova "soDesenho" (dados iguais antes e depois do 3D).
  - Os hashes fixos de 29/11 (dados, venda, vizinhas, cantoSemLinha) estavam velhos desde mudanças aprovadas de outros depois do 482bad08: já falhavam no baff3d3e. Foram refixados no baff3d3e e conferidos iguais antes e depois desta correção.
  - Resultado: 7/7 em 1366 e iPad; no baff3d3e falham só as conferências da linha.

## VAOS-RT · vãos independentes, 2 toques no vão, id e LED por vão (pedido do Adauto 30/11, líder Claude 3)
- **Decisões do Chefe:**
  - árvore `m.rt` (editor por vãos) como modelo único, sem segunda lógica;
  - não converte sozinho: aviso + "Converter mesmo assim" com prévia peça a peça e ↶;
  - LED por vão entra.
- **Fase 0 (o que já existia):**
  - O editor por vãos (`m.rt`, l.~11770-12280) já divide em horizontal e vertical e põe frente em cada folha: porta, basculante, vidro, gavetas internas e externas, tempero, eletro.
  - 2 toques numa folha já abriam o menu só dela (`rgQuickOpen`).
  - Faltava:
    - o módulo de sempre virar vãos (só torre, empilhado ou balcão de pia, pelo "Editar só ele no 2D");
    - a regra "sem recuo separa as frentes";
    - id fixo por vão;
    - LED por vão.
- **Feito:**
  - `colNodeX`/`rgFromX`/`rgConvertTry`:
    - converte também gavetas, basculante, vidro, porta + gavetas e tempero;
    - compara corte + ferragens peça a peça e só aplica se for igual, ou com "Converter mesmo assim";
    - o `colNode` do "Editar só ele no 2D" ficou igual.
  - Varredura de 142 modelos do catálogo:
    - 38 convertem idênticos;
    - 67 mudam alguma peça e vão para a prévia;
    - 26 recusam com o motivo (correr, geladeira, cama, canto/nicho);
    - nenhum foi aplicado sozinho.
  - Dividir em cima/embaixo sem recuo (`spi|k`, `rgSplitInd`, e `sp|h` com "Sem recuo"): a frente da parte vai para cada vão novo. Com recuo, a porta continua uma só, como antes.
  - Menu de 2 toques do vão (editor de sempre): "⬒ Dividir em cima/embaixo · 2 vãos independentes" (`vaoDivideInd`).
  - `vaoLeafSet(m,path,k)`:
    - opções gavetão, gavetas, basculante, porta, 2 portas, vidro, tempero, prateleiras, divisórias, nicho, internos, livre e led;
    - compõe as operações `data-rga` de sempre, sem conta nova.
  - Id fixo por nó (`rgIds`, `n.id`/`m.rtSeq`), que o `rgPoFollow` passa a usar. Projeto antigo só ganha id quando a pessoa edita.
  - LED por vão (`n.led`): fita no teto do vão, `ledLen`/orçamento e 3D.
  - "vão livre" no módulo em vãos mede o vão escolhido. Antes mostrava 870 × 620 em cima da gaveta.
- **(f) "gaveta externa mostra vão livre" não era o erro 2 (gerada e não desenhada):** a frente é desenhada. O errado era o rótulo do VAO-LIVRE, que media o módulo inteiro.
- **Pergunta de fórmula aberta (§5):** o editor por vãos e o de sempre fabricam diferente no mesmo vão. Exemplos: frente de gaveta 585 × 584, basculante 396 × 400, "Lateral do meio" × "Divisória". Isso aparece na prévia, e o Chefe decide.
- **Teste:** `testVAOSRT_VaosIndependentesDoisToquesMatrizDoAdautoPreviaLedProjetoAntigo`.
  - Falha no 46d7438f e passa em 1366, 430 e 375.
  - No toque de 375 sem emulação de celular, o 1º toque escolhe o vão e o painel mostra as opções dele. Com toque de celular, abre o quadro do vão.
- **Decisão B (Chefe 30/11):** o módulo convertido (`m.rgCf`) mantém a conta de sempre, no módulo todo, inclusive nos vãos que a pessoa criar depois. Os módulos que já eram por vãos não têm a marca e não mudam.
  - Contas (atual × editor por vãos), para o Adauto decidir se unifica:
    - **Frente de gaveta:** de sempre = vão + sobreposto da gaveta `gS1` (7,5) por lateral → 570 + 15 = **585**. Por vãos = vão + sobreposto da porta `pS1` (7) ou `pSn` (6) → 570 + 14 = **584**, para alinhar com as portas da coluna.
    - **Fundo da gaveta:** os dois usam caixa − 30 + 2 × rebaixo + 2 × `fsb`. De sempre, `fsb = gfSb(m)` (0 no módulo novo, regra FASE2 do `m.gf6`) → **526**. Por vãos, `fsb = gavFsb()` (1,5, ignora o `gf6`) → **529**.
    - **Basculante / porta no topo:** de sempre, a porta sem puxador de borda, ou a basculante com cava sem régua, fica `pTop` (4) abaixo do topo → **882 × 396**. Por vãos, sem `pTop` → **882 × 400**.
  - Catálogo: 48 convertem idênticos (antes 38) e 7 só mudam de nome, que vai para a prévia (decisão A).
  - O que ainda difere é estrutura da conversão antiga (`colNode`) e vai para a prévia:
    - caixote × gaveta interna;
    - prateleiras a mais em sapateira e torre do banheiro;
    - "Lateral do meio" 690 × "Divisória" 620;
    - divisória do canto cego 80 × 560.
- **Regra complementar do Adauto (30/11):**
  - Peça alinhada (recuo 0) separa os vãos. Na horizontal é preciso escolher "Sem recuo"; a divisória em pé já é rente por padrão.
  - Peça recuada é interna: a porta cobre tudo, e 2 toques acima ou abaixo dela escolhem o vão inteiro (`rgVaoFech`).
  - Mudar o recuo não mexe nas frentes: o aviso "Frente × recuo" aparece na aba Divisões, com os botões "Separar" / "Uma frente só" e ↶.
  - Teste `testVAOSREC_*` com os cenários 1 a 5; prints em `engenharia/evidencias/vaos/`.
  - ~~Pendente em 430/375~~ → resolvido em 01/12 (ver "VAOS-REC em 430/375" logo abaixo).
- **Regressão achada pelo Code 1 (b8a68629, `testAjusteCorEPecaApagadaAcompanhamAPecaNoEditorPorVaos`):** com uma divisão nova em cima, o ajuste da régua (+100) não acompanhava a peça.
  - Causa: o `rgPoFollow` passou a usar `#n.id` como chave quando o nó tinha id. O `rgIds` dá o id no meio do gesto, então a chave do mesmo nó mudava de uid para `#id`, e o ajuste ficava no lugar antigo.
  - Correção: o `rgPoFollow` volta a usar só a identidade do nó na sessão (`uidOf`). O `n.id` continua guardado no projeto para outros usos.
  - Validado: passa em 1366, 430 e 375, junto com os testes dos vãos.
- **Regra do recuo × o que já existia (achado do Claude 7):** no editor por vãos, prateleira sem recuo escolhido já entra recuada (interna). Por isso, nos módulos que já existem (ex.: "Armário alto 2 portas"), os 2 toques passaram a escolher o vão inteiro, e `testEditorPorVaosDoisToquesNoVaoAbreMenuRapido…` e `testMenuRapidoDoVao…` falharam.
  - Correção pelo §0, para as duas coisas funcionarem: o quadro do vão inteiro ganha "▸ Só a parte tocada (entre as prateleiras de dentro)" (`data-rqsub`). Com ele, a parte tocada fica a 1 toque, como antes.
  - Os 2 testes tocam nesse botão depois dos 2 toques. O comentário no teste diz o pedido e a data.
- **Rótulo de medida em vão pequeno (autorizado pelo Chefe, 30/11):** quando o vão escolhido é menor que o rótulo "L × A", o rótulo vai para fora do módulo, à direita, na altura do vão, com um traço até ele. É só desenho, nenhum dado muda, e o rótulo continua tocável para editar a medida.
  - Resultado em 430: os cenários 1, 2, 3 e 5 do `testVAOSREC` ficam certos e o 4 ainda erra 1 toque.
  - Resultado em 375: ainda erra vários toques, mesmo aproximando o módulo como a pessoa faz.
  - Causa restante a investigar: a bolinha azul da divisória fica no meio de vão pequeno, e o desenho pode ser refeito entre os 2 toques.
  - O teste segue valendo só em 1366, com a pendência escrita nele.
- **VAOS-REC em 430/375 (reprovado pelo Code 1; Chefe 01/12: "fecha sem afrouxar") — resolvido:**
  - Reproduzido com toque real (pointerdown/up/click) e rastreio do elemento no ponto: em 375 o 2º toque no vão caía no rótulo de medida do vão (`rgv`), que abria o teclado de número; o teclado (`#qebox`/`#calcbar`) cobria o vão seguinte e os toques seguintes iam nele. No cenário 4, o 1º toque caía na bolinha/faixa da divisória (escolhia a peça, não o vão).
  - Causas e correções (editor.html):
    1. faixa de toque da divisória `[data-rgd]` cobria o meio do vão pequeno → limitada a 1/3 do menor vão vizinho, nunca menor que a peça;
    2. rótulo `rgv` abria a edição no 2º toque do vão → no `pointerup` de `[data-q]`, se o toque anterior (em qualquer elemento, `__rgUpAnt`) foi há menos de 460 ms e a menos de 34 px, é 2º toque e não edita; toque único no rótulo continua abrindo a edição (espera 460 ms).
    - **Regressão minha, achada pela bateria completa (01/12):** a 1ª versão do item 2 esperava 460 ms para abrir a medida, e o `testTocarEmQualquerMedidaDoVaoEDigitar` (toque único abre na hora) falhou em todas as larguras. Pelo §0 as duas coisas têm que funcionar. Ficou assim: toque único na medida abre na hora, como antes. Se vier um 2º toque < 460 ms e < 34 px com a medida ainda aberta, ela fecha sem mudar nada e o duplo toque do vão roda pelo mesmo caminho de sempre (o mesmo `pointerup` no `[data-rgr]`). Um 2º toque logo depois de um toque no vão também não abre a medida. Validado: 25 testes de vãos/medidas/cotas passam em 1366, 430x900x3 e 430x932. Em 375 só falham `testDoisToquesNoVaoDeCima…`, `testP13_…` e `testP02_CamadaDeCotas…`, que falham igual na base c80fb60e.
  - Achado no teste: aproximar com `setVB()` sem `draw()` deixava a bolinha da divisória no tamanho de antes do zoom (64 px). No app a pinça termina com `draw()` (pointerup do svg), então o teste passou a aproximar igual. **Risco identificado (não corrigido, não pedido):** zoom pela roda do mouse/botões não redesenha até o próximo toque; no computador os vãos são grandes e não reproduzi erro.
  - Validado: `testVAOSREC_*` com as MESMAS expectativas passa em 1366, 430 e 375 (antes: 430 errava o cenário 4; 375 errava 1, 2 e 4), junto com VAOSRT, VAOSMENU e os 2 testes de 2 toques do Claude 7.
  - Fora disso: `testP13_AbasComIcone…` falha em 375 já na base c80fb60e (não é deste ramo).

## CANTOL-LADO (Code 1 + Chefe 29/11: canto em L nas paredes do lado, corte ≠ 3D; já existia) — Claude 7
- **Sintoma:** Canto em L (aéreo) e Canto L guarda-roupa, E e D, nas paredes e/d.
  - O corte tinha "Lateral do canto (fim do lado)#1" e "Porta#2" sem caixa no 3D.
  - Também sumiam do 3D a base/superior, o fundo e a prateleira "(lado do canto)". A sonda do Code 1 pulava essas porque o filtro dela ignora "lado do canto".
  - Na parede do fundo, tudo certo.
- **Como chega lá:** os botões Fundo/Esquerda/Direita (data-wing) aparecem no canto em L, e o toque punha wing sem aviso.
- **Causa:** o app todo trata canto em L como `m.corner && !m.wing` (2D l.~1979, planta l.~8687, 3D, cornerAB/pedra, medidas): com wing, desenha módulo reto. O `partsOf`/`cutLines` gerava o braço do L sempre que havia `m.corner`.
- **Decisão (Adauto via Chefe, 29/11, opção 3):** o app não muda nada sozinho; 2D = 3D = corte; aviso com botão manual.
- **Correção:**
  - no handler do `data-wing`, o canto em L que vai pra parede do lado guarda o canto (`cnRetoDe`, `cnRetoX`), vira módulo reto nos dados e avisa: "Canto em L fica no encontro das paredes; na parede do lado ele vira módulo reto · o corte segue o desenho";
  - voltando pra parede do fundo, o canto e o x voltam (todos os campos iguais);
  - se não couber, desfaz tudo como antes.
  - **Projeto antigo** já com canto + parede do lado: abre igual. O painel mostra o aviso com a prévia do que sai do corte e o botão "Usar como reto" (snap; ↶ desfaz).
- **Teste:** `testCANTOLLADO_CantoEmLNaParedeDoLadoCorteIgualAo3DAvisoEProjetoAntigo`.
  - Cobre os 4 cantos em L × fundo/esq/dir/fundo: toda peça do corte tem caixa no 3D, aviso, volta igual. E o projeto antigo: abre igual, aviso com prévia, "Usar como reto", ↶.
  - Falha no 700545fb (sem o aviso; com 6 peças sem caixa) e passa depois.
- **Prints:** `engenharia/evidencias/cantoL_lateral/` (antes/depois, 1024 × 1366 × 2).
- **Não verificado:**
  - outros caminhos que mudam a parede (arrastar no 3D, encaixar);
  - "canto L inferior": não existe com esse nome no catálogo. O canto cego não é L.

- **Reaberto pelo Code 1 (sonda de clique real no 10365a93):** uma seção sozinha ficava em 0 px, mas recolher a seção 0 e, depois, a 1 rolava −124 px (iPad 1024×1366 e 1280×800) e −149 px (430).
  - Causa: a folga era do tamanho do deslocamento do título, não do que faltava de altura para a rolagem chegar.
  - O `#bd` também cresce com o conteúdo até a altura máxima, então a altura visível muda junto com a folga.
  - Correção: a conta passa a ser "rolagem alvo + altura visível − altura do conteúdo" e repete até assentar (no máximo 8 voltas). A folga de um toque anterior sai antes, e a conta é refeita do zero.
  - O `testSECFICA` ganhou os pares seguidos (A→B e B→A, depois abrir os dois). Falha no 10365a93 (até 142 px) e passa em 1280×800, 1024×1366 e 430.
  - **01/12 (Chefe): `testSECFICA` falhava 3/3 em 430 só por contagem** ("pares conferidos mais de 2: false"): no celular o painel do módulo 0 só dá 2 pares. O comportamento estava certo. O teste agora procura mais pares nos módulos 1 e 2 quando o 0 não dá mais de 2, com a mesma conferência e sem baixar o "mais de 2". Em 430: 29 pares, todos ≤ 2 px, passa. Em 1366 passa (só o módulo 0, mesmo tempo de antes). Em 375 falha por contagem de títulos e de pares, igual na base c80fb60e (fora das janelas do teste).
  - **Corrigido de novo (Code 1, 01/12, janela 430x900x3):** ainda falhava lá (0 pares em todos os módulos). O meu "29 pares" foi medido em 430x932, onde o módulo 0 já dava 10. Causa real (medida): no celular o painel `#bd` fica embaixo do desenho e quem rola é a PÁGINA. Em 430x900 só 64 px do painel ficavam na tela (96 px em 932), e nenhum título nem par cabia. Agora o teste rola a página até o painel antes de cada conferência, como a pessoa faz; a conferência e as travas ("mais de 20", "mais de 2", ≤ 2 px) não mudaram. Resultado: passa em 375x812, 430x900x3, 440x956x3, 1366, 1280x800 e 1024x1366, com 29–30 pares (todos no módulo 0) e pior ≤ 2 px. O JSON passa a ter `seqPorMod` (pares por módulo).
## P04-PLANO (iOS CI 722 e 732: testMontaVariosArmariosSemSobreporECortePreciso "lento", quarto* plano 4147 ms no iPhone) — Claude 4
- **Log (origin/ci/ios-resultados-claude-etapa-3-planta, log-iphone-final.txt, 7d388ea9):** iteração 1 "quarto* plano 4147 3D 132 2D 35"; a iteração 2 passou. No Chromium o mesmo cômodo dá 307 ms com cache e 271 ms sem cache.
- **Onde o tempo vai (perfil do sheetPlan sem cache, quarto*):** ~60% no encaixe das chapas (`packMax`/`packOnce` → `fit` e `place`, ~1205–1222). Para cada peça × chapa × sobra × giro, o `fit` criava listas (`[[w,h,0],[h,w,1]]`), funções (`forEach`) e arrays de nota (`sc()`). É trabalho que pesa mais no WebKit do simulador. O algoritmo é o mesmo nos dois motores, então não é uma conta errada; é custo de alocação no laço mais quente.
- **Correção (resultado igual):**
  - os 2 `fit` em laço simples, com a mesma ordem de sobras, em pé antes de deitada, o mesmo desempate e as mesmas contas;
  - o `place` do packMax em laço simples;
  - na poda das sobras, o par de sobras que o corte não tocou não é comparado de novo. Elas já passaram juntas pela poda anterior (nenhuma dentro da outra, sem repetida, mesma ordem), então a comparação não tirava nada.
- **Prova de plano igual:** hash do sheetPlan igual antes e depois no quarto* (54821:646496970) e em 142 projetos do catálogo (3 modelos cada; hash combinado 535472218).
- **Números (Chromium 1366, quarto* sem cache, mediana de 7):** 271 → 163 ms (−40%). **Não verificado** no simulador do iPhone (o CI dirá). O limite de 4000 do teste não mudou.

## A3 PASSADAS DE SERRA (pedido do Adauto 01/12, especificação producao-e-lote.md) — Claude 5
- **Fase 0:** o plano de corte guarda só a disposição (sheet.used x/y/w/h, sobras e o comprimento total `cut`), não a sequência de cortes.
  - O packOnce (opt/opt2/comp/larg) é guilhotina por construção, mas não registra a ordem.
  - O packMax (método "max", MaxRects) pode dar disposição não guilhotinável.
- **Entrega:** `window.producao.passadas(plano)` → `{n, cortes, refilos, porChapa, origem:'seq'|'pendente', motivo}`.
  - Monta a sequência guilhotina DEPOIS, só lendo, com `passadasChapa`: decomposição com memória por retângulo, ficando com o menor nº de passadas.
  - Cada corte de ponta a ponta na folga do kerf = 1 passada, quantas peças separar. O corte que solta a peça da sobra conta.
  - Refilo (decisão do Adauto 01/12, "à escolha do cliente"): NÃO é contado sozinho. É o número que a pessoa informa (`passadas(plano,{refilo:k})`); vazio = 0, `refiloInformado:false` e `refiloTexto` "refilo não informado". O padrão de 2 por chapa do cddd75e9 saiu.
  - Sobra (decisão aceita 01/12): o corte que separa a sobra é o mesmo que solta a peça vizinha, então sempre conta (não tem chave).
  - Pra informação (Code 2 pediu separado): `cortesSobra` = quantos dos cortes têm só sobra de um lado, já DENTRO de `cortes`; `cortesPeca` = cortes − cortesSobra. Ex.: 3 peças numa faixa = total 3 (1 com sobra + 2 entre peças).
  - Chapa com retângulo de 2+ peças sem corte possível fica 'pendente' com motivo, e o total também.
  - Nunca usa nº de peças, bordas ou linhas.
- **Teste:** `testA3PASSADAS`.
  - 3 peças soltas por 1 passada = 3 (faixa + 2).
  - Mesma medida em momentos diferentes = 3.
  - Grade 5×7 = 34 da sequência + 2 de refilo informados = 36; sem informar = 34 e "refilo não informado".
  - Cata-vento = pendente.
  - Catálogo + demos (142 cenas, 548 chapas): plano bit a bit igual em todas, 547 seq e 1 pendente. A pendente é a "Estante torre aberta com gavetas embaixo", plano MaxRects realmente não guilhotinável.
  - Passa em 1366 e 430.

## PAREDE-VOLTA + P13-375 (Chefe 01/12, "tudo nesta atualização") — Claude 7
- **PAREDE-VOLTA (pendência antiga, erro comprovado):**
  - Sintoma: trocar o módulo de parede e voltar pra parede do fundo deixava o x onde a parede do lado tinha posto (ex.: 5 → 600: na lateral, x < 400 vira `wingStart()` = 600, e ninguém devolvia).
  - Correção no handler do `data-wing`: ao sair, o módulo guarda de onde saiu (`m.wOrig={w,x}`, só a 1ª saída). Voltando pra ela, se o lugar de antes está livre (`modHit`), volta pra ele e o `wOrig` é apagado (fica igual campo a campo). Se está ocupado, fica onde cabe e avisa "O lugar de antes nesta parede (X mm) está ocupado: ficou em Y mm · mova se quiser".
  - O canto em L continua com o `cnRetoX` (CANTOL). ↶ pelo snap de sempre.
  - Teste `testPAREDEVOLTA_TrocarDeParedeEVoltarDeixaOModuloNoLugarDeAntes`: 46 tipos (3 por categoria de módulo), fundo → esq → dir → fundo campo a campo, lugar ocupado e ↶. Falha no c80fb60e (todos em 600) e passa depois.
  - Não tem botão de parede: Fechamento livre e Cantoneira livre (montar do zero).
  - **Risco visto, não mexido (já existia no c80fb60e):** voltando pra um lugar ocupado, o `modSlide` de sempre leva o módulo pra onde cabe (905 no teste), e o módulo que já estava lá também se reposicionou (35 → 5) no mesmo passo. Isso é o encaixe de sempre, fora do pedido.
  - **Achado da sonda, não é erro do app:** o "Rack do zero" agenda `soloOn(m)` num setTimeout logo depois de criar; um `loadState` no mesmo instante (só em teste) faz o `S.m` apontar pro objeto de antes.
- **P13-375 (teste):** `testP13_AbasComIcone…` dava "alvo false" a 375. A barra de abas fica abaixo da tela (y 832 > 667), e o `elementFromPoint` fora da tela devolve null. O teste rola a aba pra tela antes de medir, como a pessoa faz. O app está certo. Passa em 375, 430 e 1366.
## PRODUÇÃO PARTE A · correções da reprovação do 0fc7a332 (Chefe/Code 1 01/12) — Code 2
A mensagem do commit e914abf2 cita só a unidade mm, mas o commit leva também os itens 2 a 5 abaixo. Todos estão em `claude/producao-v2-code2`.
1. **Objeto sobrescrito** (0fc7a332): `window.producao = {...}` apagava o `passadas` do Claude 5.
   - Correção: Object.assign; o getter do Code 2 virou `passadasEstado`, e a sequência é lida por `producao.passadas(plano, op)`.
   - Teste: `testPRODUCAO_PassadasPelaSequenciaRealDoPlano`. **resolvido**
2. **Plano parcial** (e914abf2): calc()/passadasEstado() usavam `sheetPlan()`, e o orçamento cobra pelo plano inteiro. Agora usam `sheetPlan(1)`. **resolvido**
3. **Prévia sem os dados da sequência** (e914abf2): calc() não passava cortes/sobra/contaSobra/refilo, então a chave "Contar cortes que só separam sobra (N)" não aparecia com a sequência real.
   - Teste: `testPRODUCAO_PassadasPelaSequenciaRealDoPlano`. **resolvido**
4. **Total com pendência sem destaque** (e914abf2): agora aparece "Total PARCIAL da produção" em vermelho, com o aviso "Total parcial: faltam os itens abaixo…", e Aplicar fica bloqueado.
   - Teste: `testPRODUCAO_A_…`. **resolvido**
5. **↶/↷ sem registro** (e914abf2): trocar a sobra ou o refilo não chamava `draw()`, então o histórico não gravava.
   - Também: S.prodPass, S.prodRef, S.prodSemSobra e S.prod.ap ficavam fora do snapState, o que quebrava desfazer, salvar e troca de projeto. Corrigido com o wrapper XK.
   - Teste: `testPRODUCAO_CamposNoProjetoDesfazReabrirETrocaDeProjeto`. **resolvido**
6. **Unidade "mm" no refilo** (print 430, e914abf2): o decorador de unidade pegava os campos de passadas, que são contagem. A prévia agora tem `data-unmm`.
   - Teste: `testPRODUCAO_PassadasPelaSequenciaRealDoPlano` (mmSeq/mmMao). **resolvido**
7. **Rótulo do "Substituir"** (Chefe 01/12, não era erro de conta): "(R$ 245,06)" é custo, mas os totais são preço, e a tela levava a ler como subtração simples.
   - Commit 32dbe6a6: decomposição "hoje − chapa + produção".
   - Commit seguinte: rótulo "custo R$ 245,06 · no preço final −R$ 735,17 (com a margem)".
   - Teste: `testPRODUCAO_SubstituirTiraSoAChapaFerragensEFitaFicam`, que confere parcela a parcela, inclusive o orçamento do cliente. **resolvido**
## VMENU-CABE (Chefe 01/12, print 02 a 1366 × 900) — Claude 7
- **Sintoma:** o menu de 2 toques do vão (vmenu, módulo de sempre) passava da borda de baixo. O "⬒ Dividir em cima/embaixo" ficava colado no fim e o "Fechar" ficava fora da tela, sem rolar.
- **Reproduzido no c1c6dfbe:** com toque perto da borda de baixo, a caixa ia de 348 a 943 com a tela de 900 (1366 × 900). Em 1366 × 768: 216 → 811. Em 430: 380 → 975. O "Fechar" não era alcançável. Em 375 cabia (rolava). A lista de fornos também passava.
- **Causa:** o `vmenuOpen` calcula o `top` ao abrir (`min(H − altura − 8, cy − 40)`). Os embrulhos que acrescentam botões depois (o ⬒ do Claude 3, a lista de fornos) faziam o menu crescer pra baixo da tela. A altura máxima de 80vh não era atingida, então não rolava.
- **Correção:** um embrulho final do `vmenuOpen` deixa o menu inteiro na tela (8 px das bordas; maior que a tela rola por dentro). Um MutationObserver repete o ajuste a cada mudança de conteúdo, mais o `resize`. Não muda nenhum item nem o que ele faz.
- **Teste:** `testVMENUCABE_MenuDeDoisToquesDoVaoInteiroNaTelaTodoItemTocavel` (menu aberto e lista de fornos: inteiro na tela, todo item tocável). Falha no c1c6dfbe e passa depois. 22/22 com os testes do menu do vão e dos 2 toques. Também conferido em 1366 × 900, 430 e 375.
- **Também conferido no c1c6dfbe (Claude 3):** o menu rápido do editor por vãos (rgqk) com o "O que vai neste vão" cabe e funciona em 1366, 430 e 375 (17 opções, vão fechado, LED).
## DEPTH-16 (Adauto 01/12, Samsung Tab S9 FE / Mali-G68, app baff3d3e: "peças finas, não estão com 15 mm, entrando pra dentro do armário, 3D com falhas") — Claude 6
- **Módulo:** 3D (renderGL). Afeta todos os móveis, sem depender da família, porque é o desenho da cena inteira.
- **Como reproduzir:**
  - desenhar a mesma cena num framebuffer com DEPTH_COMPONENT16, como o canvas do Android/Mali, e num com DEPTH_STENCIL (24 bits) — sonda `tools/sondas/depth16_claude6.js`;
  - demoScene em af64250e: 0,22% dos pixels mudam de longe, 0,45% com zoom 3,5 e 0,25% com zoom 8;
  - nos prints, a borda de 15 mm da porta da torre some (a porta fica "fina") e aparecem os riscos das peças de dentro na frente da porta e na cuba (`engenharia/evidencias/depth16/`).
- **Causa raiz:**
  - plano de perto fixo em 5% da distância da câmera (n = dist·0,05, ~400 mm) com profundidade de 16 bits;
  - no móvel, a ~6 m, um degrau de profundidade vale ~3 mm (w²/(n·65536));
  - o polygonOffset(1,1) ainda empurra a face mais 1 degrau, então faces a menos de 3–4 mm uma da outra disputam o pixel (borda × lateral, frente × interior);
  - no PC a profundidade é de 24 bits (~0,01 mm), por isso lá não aparece.
- **98f926bb (apk-728) × baff3d3e:**
  - a mesma projeção e o mesmo offset;
  - a simulação de 16 bits dá o mesmo nível nos dois (de longe 0,21% × 0,22%; zoom 3,5 0,62% × 0,64%; foco na torre 0,007% × 0,036%);
  - não é regressão do baff, é antiga. No baff a torre tem um pouco mais por causa das réguas do engrosso.
- **Correção (só desenho):**
  1. `getContext('webgl',{antialias:true,stencil:true})`: pedir stencil faz o Android normalmente dar D24S8. `GLNF.bits` registra quantos bits vieram.
  2. O glFill guarda caixas que envolvem tudo o que foi pra placa de vídeo, de 96 em 96 vértices (`GLHULL`). O renderGL põe o plano de perto em 90% do ponto mais perto delas. Só conta o que passa do plano antigo, e o plano novo nunca fica atrás do antigo. Caixa que atravessa o plano antigo puxa o novo de volta pro antigo. Por isso nada que aparecia é cortado: câmera colada ou dentro do móvel fica igual a antes.
  - Não vale pra primeira pessoa (FPV), que tem plano próprio.
  - Com o plano ~11× mais longe, o degrau de 16 bits cai de ~3 mm pra ~0,3 mm.
- **Diferença do d878e185 (revertido em 700545fb):** aquele tirava o plano de perto do canto da cena e cortava peça com a câmera perto. Este usa os vértices desenhados e a regra da caixa que atravessa.
  - Teste e varredura com câmera colada, isolada e dentro do móvel: 0 pixels cortados.
  - Pendente: o Chefe decide se libera, já que a regra de 30/11 proibiu mexer no near pela cena.
- **Teste:** testDEPTH16_TabletProfundidade16BitsPortaComEspessuraNadaCortadoPertoLongeDentro.
  - Câmeras: longe, zoom 3,5, zoom 8, zoom 80, foco na torre, dentro do balcão e dentro da torre.
  - Exige: 16 bits ≤ 0,08% nas câmeras de fora; plano de perto ≥ 4× o antigo; 0 pixels de móvel que viram fundo; 0 caixas entre o plano antigo e o novo; partsOf igual.
  - Falha em af64250e ("longe 16 bits 0.218%", sem GLNF).
  - Passa em 1366, 430, 375 e 1280×800 (tablet).
  - Depois: longe 0,023%, zoom 8 0,014%, foco na torre 0,002%.
- **Varredura extra:** demoScene, demoSala e demoCloset, cada módulo isolado em 6 câmeras (perto, de lado, por baixo e dentro: sp 60–250) e 4 câmeras gerais. Em 90 câmeras, 0 pixels mudaram entre fundo e móvel com o plano antigo × novo.
- **Pedido do Code 1 (01/12), já no teste:**
  - o corte é conferido também no quadro de 16 bits;
  - câmeras novas: balcão com porta aberta e zoom 5, por dentro com porta aberta, aéreo visto de baixo e por dentro;
  - quando alguma caixa atravessa o plano antigo, o plano de perto tem que ser igual ao antigo: aconteceu em 5 câmeras, todas iguais.
  - O Code 1 lembrou que o d878e185 também não reproduzia corte no Chromium. Por isso a prova final é no aparelho.
- **Por que é diferente do proibido de 30/11 (decisão do Chefe 01/12: liberado só pra auditoria, não pra publicar direto):**
  - O d878e185 tirava o near do canto da cena: a caixa do cômodo e dos móveis, sem olhar o que atravessa o plano da câmera. Com a câmera perto (zoom, isolar, dentro do móvel), o plano passava pela frente de peças visíveis e cortava na diagonal.
  - Este usa os vértices que foram pra placa de vídeo (GLHULL). Ele só sobe o near quando nada desenhado passa do plano antigo pra perto da câmera. Se alguma caixa atravessa o plano antigo, o near fica exatamente o de hoje. Ele nunca fica atrás do antigo, e a primeira pessoa (FPV) não muda.
  - Em toda câmera em que a câmera está dentro ou colada, o near é igual ao de hoje (o teste conta essas câmeras: 5).
  - Condições do Chefe pra publicar: parecer do Code 1 (câmera colada e dentro, FPV, as 3 janelas) e um build de TESTE conferido pelo Adauto no Tab S9 FE.
- **"Piorou numa versão recente" (pergunta do Chefe):**
  - Projeção, near/far, polygonOffset, DPR (`Math.min(2,dpr)`), zoom padrão e tamanho do cômodo são iguais em 98f926bb e baff3d3e. A única novidade na projeção é a vista sem perspectiva (P08), que só liga quando a pessoa escolhe.
  - Simulação de 16 bits em 1024×1366, cada módulo da demoScene isolado:
    - 98f926bb e 700545fb iguais;
    - baff3d3e piora nos módulos com engrosso: módulo 4 de 0,011% → 0,015% e módulo 5 de 0,014% → 0,046% (as 4 réguas do sanduíche são faces novas a 15 mm da lateral, justamente o que o 16 bits não separa);
    - d878e185 tinha melhorado (módulo 5 0,002%) e foi revertido em 700545fb.
  - Então o defeito é antigo, mas ficou mais visível no baff3d3e. Se algum build de teste teve o d878e185, a volta dele também explica o "piorou".
  - Com a correção: módulo 5 0,004%, módulo 4 0,001%.
- **Diagnóstico do 3D (⋯ Mais → 🔎 Diagnóstico do 3D):** mostra "Profundidade do 3D: N bits" e leva `profBits` e `perto` [near, near antigo] no texto copiado, pro Adauto ler no tablet. O teste confere "24 bits" no PC.
- **Não verificado:** aparelho real. Confirmar no Tab S9 FE que `GLNF.bits` vem 24 com stencil e que a borda de 15 mm aparece.

## DOISTOQUES-375 · testDoisToquesNoVaoDeCimaAteOTeto falhava em 375 (job iphone375), já na base c80fb60e (Chefe 01/12) — Claude 3
- **Erro:** em 375x812, passo "noMeioDaParede" (aéreo em x=1000): os 2 toques no vão de cima não abriam o menu e `S.rp[0]` ficava vazio, dando `TypeError: … reading 'id'`. Em 430 e 1366 passava.
- **Causa (medida com elementFromPoint):** o ponto escolhido pelo ajudante `livre` do teste caía no aviso "⚠ pé-direito não medido" (`<text data-q="mt">`, controle que abre a altura da parede), que fica no meio da faixa entre o aéreo e o teto. O ajudante diz "o 1º livre (o desenho, não um botão)", mas aceitava qualquer elemento do `#svg`, inclusive controles `[data-q]`. O app está certo: tocar no aviso abre a altura da parede.
- **Correção (só no teste):** o `livre` pula `[data-q]`, como o comentário dele já pedia. Nenhuma expectativa mudou.
- **Validado:** passa em 375x812, 430x900x3, 1024x1366 e 1366 (3/3 sozinho; 1 falha em 1366 só com 7 navegadores rodando juntos, carga).
## TRENA-CLASSICO-TENTATIVA · duas tentativas de conexão clássica não se separavam (auditoria do Code 1, 01/12/2026) — Claude 8
- **Onde:** `ble/BoschBle.kt` (Android), `connectClassic`. Código novo do ramo `claude/trena-multimarca` (9cc3d279/e855d4ab), nunca publicado.
- **Achado por:** revisão de código. **Não reproduzido em aparelho** (não há aparelho nem compilação do Android neste ambiente).
- **Defeito:** a thread de uma tentativa conferia `perfil !== prof` para saber se ainda era a atual. Os perfis são `object` (instância única), então a comparação não separa duas tentativas. Conectar na trena A e, com o `connect()` dela ainda travado, conectar na B (ou desconectar e conectar de novo): a thread da A adotava o socket dela, a B sobrescrevia `serial`, e o socket da A ficava aberto com o leitor rodando (vazamento e quadros da A no diagnóstico da B).
- **Riscos da mesma família, corrigidos juntos:** ir para "conectada" depois de Desconectar; Desconectar não cancelava o `connect()` em andamento; no Android um quadro recebido antes do fim da preparação passava pelo filtro (no iOS não); janela do filtro em relógio de parede; receptor de `ACTION_FOUND` exportado (outro app poderia injetar aparelho falso na lista).
- **Correção:** número de geração por tentativa (`geracao`), conferido antes de adotar o socket e em cada `main.post`; adoção só na thread principal, com limite de espera; `closeSerial()` soma a geração e fecha também o socket que ainda está conectando; `TrenaFiltro.desconectou()` fecha o filtro durante a preparação (Android e iOS); relógio monotônico; receptor não exportado (esta última foi revertida, ver abaixo).
- **Testes:** `TrenaPerfilTest` › "enquanto esta conectando nada vira medida" (Kotlin) e o caso equivalente em `TrenaPerfilTests` (iOS). A decisão de quem vale e quem adota o socket ficou em código puro (`TrenaTentativas`, `AdocaoSocket`) com 3 testes: "troca rapida", "adocao" e "tentativas concorrentes". O socket e o leitor de verdade **não têm teste automático** (dependem do Bluetooth do aparelho): ficam para o teste no tablet — conectar na A, tocar em outra trena no meio, desconectar no meio.
- **Troca revertida (01/12, mesma auditoria):** o receptor de `ACTION_FOUND` tinha passado para "não exportado" em f98eec40 e **voltou para exportado**. Motivo (análise do Code 1, não testada em aparelho): abaixo do Android 13 o `ContextCompat` registra o "não exportado" exigindo a permissão `<pacote>.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION`; o processo do Bluetooth não tem essa permissão, então do Android 8 ao 12 a busca clássica poderia não receber nenhum aparelho. E `ACTION_FOUND` é transmissão protegida do sistema: outro app não consegue enviá-la, o risco de "aparelho falso" não existia.
- **Risco pré-existente (não mexido):** o `bondReceiver` (`ACTION_BOND_STATE_CHANGED`) já era "não exportado" antes deste ramo. Pelo mesmo motivo, num Android 12 ou anterior o app pode não saber que o pareamento terminou. **Não verificado**: testar o pareamento da trena num aparelho com Android ≤ 12.
- **Outras plataformas:** iOS e Windows não têm conexão clássica. O caminho BLE já separava tentativas por `gatt === g`.
## Revisão de tela da integração 33f89dc3 (Chefe 01/12, build de teste) — Claude 7
- **Telas novas, em 1366 / 430 / 375:** Ajustes → Preços de produção, Plano de corte → 🧮 Calcular produção (prévia), 🏭 Produzir em quantidade (quadro e plano do lote), menu dos vãos (vmenu e rgqk).
- **Conferido:** quadro dentro da tela ou rolando, cada botão/campo alcançável e tocável (rolar até ele + elementFromPoint), texto cortado, botões sobrepostos e prints.
- **ERRO COMPROVADO, LOTE-REF-CABE:** no 🏭 Produzir em quantidade, o campo "Refilos do lote (informado)" tinha 80 px. O "mm" da unidade ocupa 28 px dentro do campo e a borda 34: sobravam 16 px, e o texto "opcional" ficava cortado ("opciona") e embaixo do "mm". Corrigido com o campo a 120 px (56 px úteis), na mesma linha do rótulo nas 3 larguras.
  - Teste `testLOTEREFCABE_CampoRefilosDoLoteMostraOTextoInteiro`: falha no 33f89dc3 e passa depois.
  - Prints: `engenharia/evidencias/revisao_telas_0112/lote_refilos_antes|depois_375|1366.png`.
- **Sem problema:**
  - a prévia do Calcular produção (`#prodm`) e o quadro do lote (`#lotem`) cabem/rolam, e todos os itens são alcançáveis;
  - a seção Preços de produção (3 controles) está ok;
  - o vmenu (12 itens, com o VMENU-CABE) e o rgqk ("O que vai neste vão", 17 opções) estão ok nas 3 larguras.
## AUDITORIA GRÁFICA · itens 1, 2 e 5 (decisão do Chefe 01/12: "1 e 2: corrige … 5: corrige se confirmar") — Claude 6
- **Como foi achado:** a sonda `tools/sondas/aud_textos_2d_claude6.js` desenha cada modelo do catálogo selecionado e as 3 demos (158 cenas) e procura textos do 2D sobrepostos. Em af64250e deu:
  - "cabideiro 870" × "↕": 24 cenas (torres e guarda-roupas com cabideiro);
  - "Parede 4000" × "900": 4 (maleiro encostado no teto);
  - "Ripado 36 ripas · 2400 × 2700" × "placa 1 · 1820": 3 (demoSala).
- **Causas:**
  1. O nome do cabideiro sai 12 px acima do tubo, no meio do vão. Com a prateleira logo em cima, cai embaixo da linha dela e da bolinha ↕ de arrastar, que fica no meio da prateleira.
  2. A cota de largura do módulo encostado no teto fica na mesma altura da cota da parede, e os dois números ficam no meio.
  5. O nome do ripado que encosta no teto vai pra dentro, 12 px abaixo do topo, que é a mesma faixa das etiquetas "placa N" da divisão da chapa base.
- **Correções (só desenho do 2D; números, linhas e dados iguais):**
  1. Com prateleira até 22 px acima do tubo, o nome do cabideiro vai pra baixo do tubo.
  2. `desviaParede` (junto do AVISO-2D, roda depois do draw): se o "Parede N" bate em outro texto, bolinha ou botão por cima do desenho (8 px de folga dos lados), ele anda ao longo da própria linha, do meio pras pontas, de 2 em 2%. Em 375 os botões 🔓🗑 e "Cotas em mm" tapam boa parte da linha.
  5. Ripado com placas: o nome vai pra baixo da faixa das placas (y0+31) quando o painel tem mais de 44 px.
- **Revisão do Chefe (01/12), item 2:** só mover o nome não resolvia: a cota "900" continuava atravessada pela linha azul da parede.
  - `desviaCotaTopo`: a cota de largura do módulo (data-q mw) cujos algarismos são cortados por outra linha de cota desce pra baixo da própria linha.
    - Fica onde não bate em móvel, em texto ou em outra linha. Se não couber no mesmo x, anda ao longo da linha.
    - O número e a linha da cota não mudam.
  - Linha do contorno do móvel (g#mod) não entra: em 375, o "1200" e o "600" da demoScene cortados pela borda do aéreo são da camada 📐 (P02).
    - Movê-los fazia o P02_Camada acusar "em cima de texto/linha 4". Ficou como antes, como risco identificado e pré-existente (já em af64250e).
  - Teste: além de texto × texto, confere texto × linha de cota nos algarismos da cota do módulo e do nome da parede.
    - Falha em d04e9d08 com 4× "900 cortado por uma linha".
- **REPROVAÇÃO do Code 1 (01/12) no 87ea3ce6/19d5496d:** nos 4 modelos (Maleiro sobre o armário, Fechamento até o teto 600 e 900, Fechamento livre), o número que descia encostava no topo do contorno do móvel: 1,5 px em 1366 e −0,2 px em 430.
  - Causa: só contava o corpo preenchido do móvel, sem folga. Entre a linha da cota e o topo do móvel só cabem ~14 unidades, menos que o número com folga.
  - Correção:
    - folga de 8 px em cima e embaixo, e 3 px dos lados, de qualquer traço do móvel (g#mod), além dos botões por cima do desenho (🔓🗑);
    - ordem das tentativas: embaixo da própria linha, depois na ponta da própria linha (direita ou esquerda, na altura dela), depois acima da parede;
    - o desvio só age quando quem corta o número é a linha da cota da parede (o defeito). Em 430, a cota de baixo "900" da demoScene, cortada por outra linha, ia pra ponta e caía na "ext 900" da camada 📐 (P02_Camada acusou). Esse caso fica como na base.
  - Resultado: 1366, 430 e 1280 → ponta direita da linha; 375 → ponta esquerda (a direita fica embaixo do 🔓). Nenhum desviado a menos de 8 px do móvel.
  - Teste: o testAUDGRAF confere desviado × móvel (cota mw/W com 8/3 px; avisos só sem sobrepor) e desviado × botão. Falha em 19d5496d com 4× "desviado×móvel" nas 4 janelas.
  - Print 02 refeito com o mesmo estado (base 33f89dc3 × novo) em 1366, 430 e 375.
- **Prova do tlAuto (pedido do Chefe), testTLAUTO_SoNaCriacaoProjetoReabertoEDesenhosSeguintesNaoMudam:**
  - Igual em af64250e e no novo.
  - Só no 1º draw depois do newTpl (REG12-CRIACAO, módulo que o app ainda não conhece). Nos 5 draws seguintes, módulo e peças idênticos.
  - Projeto salvo com o lado exposto sem tamponamento, reaberto (loadState) e redesenhado com e sem seleção: módulo e partsOf idênticos, tl continua desligado.
  - O print 02 foi refeito com o mesmo estado nos dois lados (o mesmo roteiro rodado em af64250e e no novo).
- **Teste:** testAUDGRAF_CabideiroParedeEPlacaDoRipadoSemTextoPorCimaNo2D.
  - Varre o catálogo e as demos e exige 0 desses pares.
  - No maleiro do teto, o nome da parede tem que andar e continuar em cima da linha. O partsOf não muda.
  - Falha em af64250e (24/4/3) e passa em 1366, 430, 375 e 1280×800.
- **Achado de passagem (não é deste pedido):** o 1º draw de um módulo recém-criado liga o tamponamento automático (tlAuto). É criação e já era assim; o teste tira a foto dos dados depois dele.
- **Sugestão (C, não feita):** o nome do ripado é difícil de ler em cima das ripas (não tem fundo branco como as placas).
- **Prints:** `engenharia/evidencias/auditoria_grafica/01_depois_*`, `02_depois_*`, `05_*`.

## DEPTH16-375 (Claude 4 viu o testDEPTH16 falhar em 375 no 33f89dc3: "longe 16 bits 0.104%") — Claude 6, 01/12
- **Onde falha:** só em tela de 375 SEM escala (375×667 densidade 1: "longe 16 bits 0.129%"). Passa em 375×667×2 (0,034%), 375×812×3 (0,025%) e 375×800×2.
- **É limite mal calibrado, não disputa de profundidade.** Pixels diferentes entre 16 e 24 bits, demoScene de longe:
  - com a correção ficam quase CONSTANTES, entre 115 e 285 px em qualquer tela (375×1: 201; 375×2: 209; 375×3: 210; 430×1: 115; 1366×1: 285);
  - em 375×1 o quadro tem só 155 mil px, então a porcentagem sobe 4×;
  - sem a correção (plano antigo, mesma rodada): 1692 px em 375×1, 2250 em 375×2 e 2432 em 1366.
  - Onde ficam: nos traços de contorno de 1 px (bordas de gaveta, porta da torre, quina do piso), que empatam diferente com a face. Ampliado, o 16 bits com correção fica igual ao 24 bits; os pontilhados das gavetas aparecem nos dois.
  - Print: `engenharia/evidencias/depth16/375x667_dpr1_16bits_antes_esq_16bits_depois_meio_24bits_dir.png`.
- **iOS CI:** iPhone tem densidade 2 ou 3 (o quadro do WebGL usa o devicePixelRatio, até 2), então cai nos casos que passam. O 375 sem escala é só da bateria no Chromium.
- **Proposta (não aplicada, decisão do Chefe):** trocar "≤ 0,08%" por "≤ 0,08% ou ≤ 300 px, o que for maior" e, de quebra, exigir "≤ 1/3 do plano antigo na mesma rodada".
  - Pior caso hoje: 29% (430×1, zoom 8).
  - Sem a correção falha nos dois critérios em todas as telas (longe: 1692 a 2432 px).
- **Calibração aprovada pelo Chefe (01/12/2026), aplicada no testDEPTH16:**
  - Passa se ≤ 0,08% OU (≤ 300 px E ≤ 1/3 do plano antigo na mesma rodada).
  - Trava extra em todas as telas: nas câmeras de fora, ≤ 1/3 do plano antigo. Nas câmeras de dentro o plano volta pro antigo de propósito, por isso a razão não se aplica.
  - Passa em 1366, 430×2, 375×800×2, 1280×800×2, 375×812×3 e 375×667×1.
  - Razão novo/antigo nas câmeras de fora: de 3% a 29% (pior: foco na torre em 375×667×1, 45/157).
  - O Code 1 decide se a calibração é legítima. Se reprovar, volta como estava.

## FUNDO61518-OSCILA (Claude 4: testFUNDO61518 passa 1×, falha 1×, com e sem carga) — Claude 6, 01/12
- **Sintoma:** "Cannot read properties of null (reading 'querySelectorAll')". A escolha da espessura (#fdesp) nunca abria depois dos 3 toques na linha "Fundo" da lista.
- **Causa 1, a principal (sem carga, ~1 em 3–4 rodadas):** a lista de peças às vezes se redesenha DEPOIS dos 250 ms que o teste esperava após openCut().
  - A linha guardada (tr) saía da página: isConnected=false, retângulo 0.
  - O toque caía em (30, 0), no fundo escuro do #cutm, que fecha a lista. Por isso os 3 toques nunca começavam.
  - Provado registrando o alvo de cada toque: "y=0 · conectada=false · el=<div id=cutm …>".
- **Causa 2 (com carga):** o teste confiava no relógio da máquina entre as esperas de 100 ms. Uma travada de mais de ~550 ms passa dos 650 ms da regra dos 3 toques.
  - Provado injetando uma pausa: 500 ms abre; 700 ms (intervalo real de 801 ms) dá o mesmo erro.
- **O app está certo nos dois casos:** a pessoa toca na linha que está na tela; a regra de 650 ms entre toques não muda.
- **Correção (só no teste, sem afrouxar):**
  - `linha()` pega a linha de novo até ela estar na página e parada (mesmo elemento e mesmo topo em duas leituras), e só então mede e toca;
  - `tres()` faz os 3 toques a 100 ms um do outro no relógio que o app lê (Date.now controlado só durante os toques).
  - Vale pros dois lugares de 3 toques do teste (linha Fundo do módulo e Chapa base do ripado).
- **Validação:**
  - antes: 3 falhas em 12 rodadas sem pausa;
  - depois: 9/9 com pausas injetadas de 0, 700 e 2000 ms, e 12/12 na bateria (3× cada em 1366, 430×2, 375×800×2 e 375×667×1).

## P02-375 · camada 📐 em 375: número cortado pela borda do móvel e largura que sumia (Chefe 01/12; achado do Claude 6) — Claude 3
- **Erros (reproduzidos em a714c31d, 375x812):**
  1. demoScene: "1200" e "600" (larguras dos balcões, em cima deles) e "630 com tamponamento" ficavam atravessados pela borda de baixo dos aéreos. Na vaga entre o balcão e o aéreo não cabia, e o desvio "1 ou 2 passos pra fora" levava o número para cima da borda.
  2. demoCloset: a largura "1800" não aparecia. O módulo encosta no alto da tela, a cota de cima sai da tela, e no `testP02_CamadaDeCotas` dava "com a largura na tela 155 (sem: demoCloset)".
  3. `testP02_Referencia` em 375: "950" (largura interna embaixo do módulo) sumia, porque o texto "total … com tamponamento" do 2D e o fim da tela ficam logo embaixo.
- **Causa:** o "nada em cima de nada" do `draw2` só olhava textos, linhas de cota, botões e a borda da tela, não o contorno dos móveis. E não havia lugar alternativo quando não cabia por fora.
- **Correção (só no `draw2`, mesma regra para todas as cotas da camada):**
  - (a) Obstáculo novo: o contorno do próprio móvel (faixa de ±1,5 px) e o retângulo dos outros móveis, medido só onde os algarismos estão (a caixa do texto sem 20% em cima e embaixo).
  - (b) Quem não cabe tenta um lugar alternativo, DEPOIS de todos os outros (o que cabia antes fica no mesmo lugar):
    - largura do módulo e "com tamponamento": por dentro, abaixo da borda de cima (meio, ¼, ¾);
    - largura interna de baixo: por dentro, acima do rodapé;
    - largura do vão: ¼, ¾ ou uma linha abaixo;
    - altura do espaço: ao lado ou mais abaixo, dentro do espaço;
    - rodapé com móvel à direita: espelhado à esquerda ou logo abaixo do chão.
  - (c) Sem lugar nenhum: sai, como antes; nunca fica cortado.
- **Combinado com o Claude 6:** ele mexe em `desviaParede`/`desviaCotaTopo` (cotas do 2D, data-q); isto aqui é só a camada (#cotas2).
- **Teste:** `testP02_CamadaDeCotas` ganhou "cortados pela borda de móvel 0" (mesma conta do app, nas 6 demos e no catálogo). Falha no a714c31d em 375 (8 cortados, e sem a largura no demoCloset); passa em 1366 nos dois.
- **Validado:** testP02*/P03/cotas/PuxadorBola (8 testes) passam em 1366, 430x900x3 e 1024x1366. Em 375 passam 7. Só falha "internas" do `testP02_Referencia` (4 de 6), igual no a714c31d. No zoom que o teste usa, o vão tem ~60 px, e a altura do espaço de cima e a largura do vão não cabem juntas: a linha de uma passa no número da outra, e no vão 2 o 🔓 cobre o lugar. Pendente de decisão (não afrouxei).
- **Decisão do Chefe 01/12/2026 sobre o "internas" do `testP02_Referencia` em 375 (opção a):**
  - Em 375 o vão tem ~60 px no zoom do módulo inteiro, então o teste aproxima como o gesto real. Aproxima até o módulo ter ≥ 220 px, só quando o 2D tem < 350 px de largura, e arrasta a vista em 3 posições: o alto do módulo abaixo dos botões 🔓🗑 e do selo, o meio e o pé. Exige os 6 números internos (a união do que apareceu), sem aceitar menos.
  - Nova conferência em todas as larguras, no zoom do módulo inteiro: "nada cortado nem sobreposto". Nenhum número da camada cortado pela borda de móvel nem em cima de outro texto; o que não cabe sai.
  - Resultado: os 8 testes de cotas passam em 1366, 430x900x3, 375x812 e 1024x1366. O `testP02_Referencia` com o editor do a714c31d continua falhando em 375 (sem o "950").
- **Evidência visual (Chefe 01/12, o Adauto aprova por foto):** `engenharia/evidencias/camada_375/`
  - `demoScene_375_antes.png` / `demoScene_375_depois.png`: antes, 1200/600/630 cortados pela borda de baixo dos aéreos. Depois, nada cortado; 1200 e 630 ficam por dentro do próprio balcão, e o "1030 com tamponamento" dos aéreos (antes sumia) aparece por dentro.
  - `demoCloset_375_antes.png` / `demoCloset_375_depois.png`: antes, sem a largura 1800. Depois, 2700 e 1800 por dentro, abaixo da borda de cima.
  - Chromium headless 375×812 ×2, camada ligada em "todas"; editor a714c31d (antes) × 25f9a6d6 (depois).
- **Erro meu, achado ao conferir os prints (01/12, antes de mandar ao Chefe):** no 6ca9f42a o lugar alternativo das cotas internas movia o grupo inteiro (linha + número). No demoCloset a 375, as alturas "2270" desceram com a linha, que passou a sair por baixo do móvel e não media mais o espaço; em demoSala/demoLed a 1024, a linha do "1370" ficava fora de um móvel baixo (105 mm).
  - Correção: nas internas só o NÚMERO anda (ao lado, abaixo, ¼/¾, embaixo da linha), e a linha fica onde mede. Em móvel cuja linha já cai fora dele não há lugar alternativo. O lugar alternativo pede 4 px de folga dos números já postos ("1770" encostado no "1800" lia como "17701800").
  - Teste novo no `testP02_CamadaDeCotas`: "linha interna fora do móvel 0". Falha no 6ca9f42a (375: 3) e passa agora.
  - Validado: os 8 testes de cotas passam em 1366, 430x900x3, 375x812 e 1024x1366. Os prints `*_depois.png` foram refeitos com esta versão.

## PASSADAS-PREGUICA · a conta marcada dobrava o tempo das passadas (Chefe 01/12) — Claude 5
- **Medida antes** (Chromium deste ambiente, `passadas()` inteira):

| Plano | Chapas | Antes | Depois |
|---|---|---|---|
| catálogo ×1 | 509 | 297 ms | 153 ms |
| demoScene ×1 | 10 | 18 ms | 5 ms |
| lote ×40 | 342 | 216 ms | 137 ms |
| lote ×200 | 1.702 | 1.106 ms | 822 ms |

  - A causa era que cada chapa era resolvida 2 vezes, mesmo sem ninguém ler a conta marcada. A prévia e o lote só leem `cortes`/`cortesSobra`.
- **Correção:** os campos `cortesComTiraFina`, `cortesSobraComTiraFina`, `nComTiraFina` e `nComTiraFinaSemSobra` (total e por chapa) viraram getters. A conta marcada roda na 1ª leitura, uma vez por resultado, com cache por chapa (`passadasMarcada`, WeakMap). Mesma ordem de chaves, mesmos valores.
- **Teste:** `testA3PASSADAS`, chave `preguica` no demoScene. Antes de ler: 0 contas marcadas; ao ler: 10 de 10; 2º resultado do mesmo plano: 0 (cache). O valor é igual à conta direta chapa por chapa (234/153). As outras chaves (`noveCasos`, `tiraFina`, `emPedacos`) não mudaram; A3/LOTE/PRODUCAO passam 13/13.

## TIRA-FINA · a correção (a) do PASSADAS-KERF-SOBRA vira escolha do cliente (Adauto 01/12, via Chefe) — Claude 5
- **Pedido:** o Code 1 aprovou o 84710382 e perguntou se a sobra menor que o kerf conta. O Adauto respondeu "deixa à escolha do cliente". Decisão em `DECISOES_TECNICAS.md` (TIRA-FINA).
- **1ª versão (c3aa4e7b), REPROVADA pelo Code 1:** a caixa marcada somava as tiras finas da sequência mínima sem tira. Em 9 chapas isso dava MAIS que o mínimo contando a tira (Cômoda 4 gavetas 68 × 61 etc.).
  - Causa: o mínimo de uma regra não é o mínimo da outra mais as tiras. Outra sequência, com mais cortes reais e menos tiras, sai mais barata.
  - O Chefe decidiu a opção (B): cada estado com o seu mínimo.
- **Correção** (`passadasChapa(used,W,H,kf,fina)` + `passadasDupla`): cada chapa é resolvida 2 vezes, sem e com a tira fina contando desde o começo da busca. A disposição do plano não muda.
  - Totais prontos: `n`, `nSemSobra`, `nComTiraFina`, `nComTiraFinaSemSobra`, além de `cortesComTiraFina` e `cortesSobraComTiraFina` no total e por chapa.
  - `cortes`, `cortesSobra` e `n` continuam iguais ao 84710382.
- **Teste** (`testA3PASSADAS`):
  - `tiraFina`: 5 peças empilhadas, desmarcada 5 / marcada 6, sem sobra 4 / 5;
  - `tiraFinaKerf`: a sobra = kerf não é tira fina;
  - `noveCasos`: os 9 do Code 1, desmarcada/marcada. A marcada bate com a referência dele: Cômoda 61, Gaveteiro com caixote 84, Armário baixo 30, Rack 2p+2g 88.
- **Conferência:** `tools/sondas/p01_passadas_conferencia.js` nas duas contas (`&marcada=1` na url compara `passadasChapa(...,true)` com o exaustivo e o bnb contando cada lado com sobra ≥ 0,5 mm). Resultado:
  - desmarcada: 547/547 com dupla conferência (219 exaustivo + 328 bnb), 0 diferentes;
  - marcada: 547/547 (323 exaustivo + 224 bnb), 0 diferentes.
- **Desempenho:** cada chapa agora é resolvida 2 vezes, então a conta leva cerca do dobro. Não remedi no lote ×200; o lote usa o `passadasAsync`, que vai em pedaços.

## PASSADA-FINA · prova do mínimo das passadas (Chefe 01/12; o Code 1 não conseguiu provar o mínimo) — Claude 5
- **Nome do registro pedido pelo Chefe (01/12 22:38):** PASSADAS-KERF-SOBRA. São os 2 defeitos abaixo (sobra < kerf; sobra = kerf numa ponta). Correção no `84710382`; auditoria pedida ao Code 1.
- **Como provei:** busca exaustiva INDEPENDENTE, comparada com `passadasChapa` em todas as chapas do catálogo + demos (547). Ela difere da minha em três pontos:
  - os cortes vêm da varredura das folgas da projeção das peças em cada eixo;
  - não tem regra especial de peça sozinha;
  - a memória é por conjunto de peças + retângulo.
- **2 defeitos achados, os dois cobravam passada a mais:**
  1. **Sobra mais fina que o kerf** (ex.: 2 mm com serra de 4) contava 1 passada pra "tirar". A serra não tira isso; a peça já está solta. Ex.: 5 peças empilhadas, 6 → 5.
  2. **Sobra exatamente do tamanho do kerf numa ponta:** o corte que tira ela de várias peças de uma vez era recusado (`c+kf >= limite`), e cada peça pagava 1. Ex.: 2 peças lado a lado com 4 mm embaixo, 3 → 2; Porta-tempero 14 → 13; Torre da sala 47 → 40.
- **Correção:**
  - a peça sozinha só paga o lado com sobra ≥ kerf;
  - o corte é aceito quando a sobra da ponta é igual ao kerf (e recusado só quando não cabe).
- **Resultado:**
  - 493 de 547 chapas conferidas pelo exaustivo (até 43 peças), 493 iguais e 0 diferentes;
  - 54 chapas passam do limite da busca (4 milhões de nós). Nelas a margem contra a cota inferior (peças − 1 + 1 se tem sobra) vai de 1 a 15. A `passadasChapa` também é exaustiva (memória por retângulo), só não tem a 2ª conferência.
- **2ª conferência das chapas acima do limite (Chefe 01/12 22:38):** busca com corte por cota (branch and bound). Usa a mesma regra de corte do exaustivo, independente da `passadasChapa`, e só responde "existe sequência com menos passadas?".
  - Sem a regra antiga de peça sozinha, ela confirma 0 diferença nas 219 que o exaustivo fecha.
  - Validação da ferramenta na versão antiga (a714c31d): acha passada a mais em 24 das 219 conferidas pelo exaustivo (com o mesmo valor que o exaustivo achou) e em mais 32 das 328 do grupo grande. Ela pega os 2 defeitos.
  - No 84710382, rodado com limite de 400 mil nós no exaustivo: 219 conferidas pelo exaustivo e 328 provadas pela 2ª ("não existe com menos"). **Chapas sem dupla conferência: 0 de 547.** Pior chapa: 65 ms.
  - Nos 54 de antes (limite de 4 milhões), a conta também fecha: 547 − 493 = 54, todas no grupo provado pela 2ª.
- **Desempenho** (plano do lote do Claude 4, demoScene, Chromium deste ambiente):

| Lote | Chapas | passadas() |
|---|---|---|
| ×40 | 342 | 143 ms |
| ×200 | 1.702 | 839 ms (0,5 ms/chapa; pior chapa 20 ms com 92 peças) |

  - Novo `window.producao.passadasAsync(plano, op, cb)`, em pedaços de ~12 ms: dá o mesmo resultado da direta (conferido no ×40 e no ×200) e a maior trava da tela fica em 26–76 ms.
- **Achado pro Chefe/Claude 4:** o plano do lote usa o método "max" (MaxRects, não guilhotinável). No ×40 ficam 131 de 342 chapas pendentes, e no ×200, 652 de 1.702. Do jeito que está, as passadas do lote vão quase sempre pro manual.
- **Teste:** `testA3PASSADAS`.
  - Casos novos: sobraFina = 5 e sobraDoKerf = 2 (falham no a714c31d com 6 e 3); emPedacos igual à direta.
  - Os testes LOTE/PRODUCAO passam 8/8.
## CLIENTE-CUSTO · o link do cliente levava os custos da produção e o valor do lote (revisão do Chefe 01/12, integração a714c31d) — Claude 7
- **Erro:** "🏠 Enviar o projeto pro cliente ver em 3D" monta o pacote com `clientPayload()`, que é o `snapState()` inteiro menos os custos listados (regra CUSTOS FIXOS, 24/11: o link do cliente não leva nenhum custo). A Parte A (produção) e a Parte B (lote) gravam no projeto `S.prod` (preço por chapa, por passada, por metro de fita, subtotais e total aplicados) e `S.lote.calc.valor` (total e custo médio do lote). Nenhum dos dois saía do pacote: quem abrisse o código do link via os custos.
- **Reproduzir:** produção aplicada ao orçamento + quantidade do lote salva → `clientPayload().st.prod` com `"unit":280` e o total; `st.lote.calc.valor` com o total.
- **Causa:** `clientPayload` apaga uma lista fixa de chaves. As chaves novas de custo (`prod`, `lote.calc.valor`) não entraram na lista.
- **Correção:** lista única `SAIDA` (custo × ok) e uma função `saidaSemCusto`, usada pelo link do cliente, pelo link do cortador (decisão do Adauto 01/12: o cortador também fica sem preços) e pelo Cliente 3D ao vivo (`shareSend`, que mandava o `snapState` inteiro). A quantidade do lote e as chapas continuam indo, porque não são custo. O projeto, o arquivo salvo, o backup e o ↶ continuam com tudo, sem mudança. Decisão registrada em `DECISOES_TECNICAS.md`.
- **Teste:** `testCLIENTECUSTO_LinkDoClienteSemCustoDaProducaoNemDoLote`. Falha no a714c31d (cliente e cortador levam custo; chaves sem classificação) e passa depois. De ponta a ponta (gerar o código e abrir como cliente, em 375): 0 erros e nenhum valor na tela, antes e depois.
- **Mesma família:** o link do cortador (`cutPayload`) apagava só `preco` e levava produção, valor do lote, custos fixos, desconto e valor fechado. Corrigido no mesmo commit. As outras saídas foram conferidas e não levam preço: o CSV (lista e lote), o DXF e o PDF do lote "sem valores". O PDF do orçamento e o backup são do marceneiro e levam valores de propósito.
- **Prevenção:** o teste falha quando o `snapState` ganha uma chave sem classificação.
## Revisão da integração a714c31d: lote, orçamento com produção e Ajustes (Chefe 01/12) — Claude 7
- **Plano do lote com 40 e 200 (projeto de 5 móveis), em 1366/430/375:** o quadro cabe, rola até o fim e todos os botões são alcançáveis. Com 40 o total do quadro é igual ao da prévia (R$ 77.192,88). O orçamento recebe os 3 itens da produção, e os itens somam o total.
- **CSV do lote:** mesmas colunas da lista de hoje, nenhuma linha com coluna a mais ou a menos, e quantidades ×40 (4040 = 101×40).
- **PDF do lote:** 206 páginas, igual nas 3 larguras. O PDF com valores tem o total do lote e o PDF sem valores não tem R$. As tabelas não ficam cortadas.
- **INCOMPLETO:** aparece com o motivo (peça e medida) no quadro e no PDF. Na nota "Salvo no projeto" aparece só "INCOMPLETO", sem o motivo. Só foi possível forçar uma peça maior que a chapa simulando o plano no teste: o app divide sozinho o módulo acima de 2700 mm e as peças longas.
- **Ajustes inteiro em 375 e 430, com todas as seções abertas:** 743 controles, todos alcançáveis, nada sai pro lado.
- **ERRO COMPROVADO (não corrigido, depende de decisão):** a partir de umas 10 unidades o plano do lote tem chapas sem corte de ponta a ponta. Exemplos: q=10 com 2 móveis; q=200 com 146 das 997 chapas. Aí as passadas ficam "pendente" e a prévia pede "gere a sequência de corte ou informe à mão", mas a prévia do lote não tem campo para isso (`OP.dem.passadas` vem do lote). O "Aplicar" fica bloqueado sem saída. Corrigir exige um campo novo na prévia da Parte A ou no quadro do lote, então vai para o Chefe/Adauto decidir. Conferido no ramo do Code 2 (claude/prod-lote-code2 @ db74fd61): ainda trava no lote. O aviso e o botão "Cortes retos" só aparecem para o plano do projeto (`semGuilh` 0 no `dem.passadas` do lote) e o campo à mão fica escondido. Repassado ao Code 2 pelo Chefe.
- **ERRO COMPROVADO (para o Code 2/Claude 4):** a conta da produção (`producao.calc`) não olha `plan.groups[].big`. Medida nenhuma gera peça fora, porque a divisão automática corta tudo o que passa da chapa. O que gera é o veio travado na peça: com `S.veioP` = 'c' no Fundo 600×2200 da Torre quente, a peça fica fora do plano. Mesmo assim a produção dá completo, o lote diz incompleto mas o valor sai "completo", a prévia mostra "Total da produção" com Aplicar liberado e não avisa.

## ZOOM-NAO-SELECIONA · a pinça que começava em cima de um módulo escolhia o módulo e a peça (auditoria de gestos do Claude 7, 01/12; decisão do Adauto)
- **Antes:** a escolha é feita no encostar do 1º dedo. A pinça com o 1º dedo no módulo trocava a escolha, o painel e até a peça (LAST 'porta'), nos 4 casos medidos na ponta (2º dedo dentro ou fora, com e sem escolha antes). A medida e a posição não mudavam.
- **Correção:** quando chega o 2º dedo, a escolha volta à de antes do 1º. Testado nas 5 larguras (1366, 1280, 800×1280, 430, 375): escolha igual e zoom acontecendo. O toque único continua escolhendo em 9 a 11 ms.
- **Teste:** `testZOOMNAOSELECIONA_PincaComecandoNoModuloNaoTrocaAEscolha`. Falha na ponta e passa depois em 1366 e 375. Família de pinça e 2 dedos: 23/23.
## I18N-SEM-TRADUCAO · textos em português com o app em inglês ou espanhol (Adauto 02/12, via Chefe) — Claude 8
- **Erro:** com o app em inglês ou espanhol, parte dos textos do editor continuava em português (ex.: "Lista em CSV", "Detalhamento", "Pintar", quase todos os Ajustes novos, Produção · prévia, Produzir em quantidade).
- **Como o editor traduz (Fase 0):** bloco no começo do `editor.html`. Com `?lang=en|es` ele baixa `i18n/<idioma>.json`, um dicionário cuja chave é o texto em português. A função `tx` procura o texto inteiro; se não acha, corta nos separadores (`DL`: números, pontuação, símbolos) e procura cada pedaço; se o pedaço tem mais de uma frase, procura cada frase. Um observador troca os nós de texto e `title`/`placeholder`/`aria-label`. Sem chave, o texto fica em português.
- **Reproduzir:** `python3 tools/sondas/i18n_varredura.py` (abre cada tela em pt, en e es e lista o que ficou igual e sem chave). Na ponta 748680c1: 609 em inglês e 613 em espanhol (fora nomes do catálogo de cores).
- **Causa:** textos novos entraram no editor sem a chave nos dois dicionários. O mecanismo está certo.
- **Correção:** só chaves novas em `app/src/main/assets/i18n/en.json` e `es.json` (613 em cada). Nenhuma chave antiga mudou, o `editor.html` não mudou e o português não mudou.
- **Teste:** `testI18N_TextoVisivelDasTelasTemTraducaoEmInglesEEspanhol`. Falha na ponta (608 sem chave em cada idioma) e passa depois, em 1366, 430 e 375 (Chromium).
- **Telas cobertas:** topo, painel e abas do módulo, menu do vão, plano de corte, Produção · prévia, Produzir em quantidade, Valores, Ajustes, ArqueCut, Clientes, Trena e 3D, com a cena de exemplo.
- **Não verificado:** avisos e toasts, diálogos de confirmação, painel de outros tipos de módulo e as outras abas, assistente de configuração, PDF/CSV, e a tela nativa Ferramentas Bluetooth (não é do editor). Não rodou no iOS nem em aparelho. As traduções não foram revistas por quem fala a língua; texto montado em pedaços pode ficar com a ordem estranha.
- **Riscos identificados (não mexi):** (1) a chave antiga "Caixote" está como "Drawer unit"/"Cajonera"; nas chaves novas usei "carcass"/"casco", que é o sentido nos Ajustes. (2) A nota dos Ajustes "Padrão editável (Adauto 26/11)" mostra o nome e a data pro usuário, também em português.
## CANTOL-LADO-3D (Chefe 01/12, conferência "peças = lista = corte = 3D" do Code 1 na ponta 233c3120) — Claude 6
- **Erro (pré-existente, "na lista e fora do 3D"):** canto em L que já estava numa parede do lado (projeto antigo; a decisão do Adauto de 29/11 é aviso + "Usar como reto", sem mudar nada sozinho) tinha no corte peças sem caixa no 3D.
  - Peças: "Lateral do canto (fim do lado)", "Porta#2", e base, teto, prateleira e fundo do lado do canto.
  - Faltavam 6 no aéreo e 11 no guarda-roupa, nas paredes E e D.
- **Causa:** no build, o DRM só chamava cornerBoxes com `m.corner&&!m.wing`. Com wing, o canto caía no desenho de módulo reto, que não sabe desenhar as peças do lado do canto. O pkFix3 também pulava módulo com wing.
- **Correção (só desenho):** canto com wing ('e'/'d'; o móvel livre 'L' não muda) desenha o mesmo canto do corte (cornerBoxes) no referencial da parede do fundo. Dá o nome das peças lá (pkFix3 com `lado`, antes do giro) e gira pra parede do lado (wingX), como todo módulo do lado.
  - Não inventa geometria: as medidas de cada peça na parede do lado são as mesmas da parede do fundo.
  - Dados, 2D e corte não mudam.
- **Testes:**
  - testCANTOL3D_CantoEmLNaParedeDoLadoTodaPecaDoCorteNo3DNasTresParedes: canto inferior E/D (o da demoScene), aéreo E/D e guarda-roupa E/D × parede do fundo, E e D, 18 casos. Exige: toda peça do corte com caixa, mesma medida do fundo, dentro do cômodo, dados iguais. Falha em 233c3120 e passa depois.
  - testCANTOLLADO: a expectativa "antigoFalta 6" virou 0, com comentário citando o pedido do Chefe de 01/12. O resto do teste (aviso, "Usar como reto", ↶) não mudou.
- **Observação:** as faixas de fita de borda de 1 mm do canto saem inteiras na parede do lado e cortadas em pedaços na do fundo. É só visual, nenhuma peça do corte.
- **Risco anotado:** o 2D e a planta da parede do lado continuam mostrando o canto antigo como reto (a decisão de 29/11). O 3D agora mostra o L inteiro, como o corte. A diferença 2D × 3D nesse caso de projeto antigo fica até a pessoa usar "Usar como reto".

## CANTOL-LADO-2D (Chefe 02/12, proposta aprovada: "os três têm de mostrar a mesma realidade") — Claude 6
- **Antes (projeto antigo com canto em L numa parede do lado):**
  - 2D da parede: a perna do canto (#cnleg, AUDITORIA 3.9) desenhada das caixas do 3D, que eram retas;
  - planta (PLANTA-TUDO, das caixas do 3D): reta;
  - corte: L inteiro;
  - o canto esquerdo numa parede DIREITA (ou o contrário) nem aparecia na parede, porque a perna só pegava `m.corner===parede`.
- **Correção:**
  - com o CANTOL-LADO-3D o 3D desenha o L, e o 2D da parede e a planta, que saem das mesmas caixas, passam a mostrar o L sem desenho novo;
  - a perna da parede lateral pega o canto sem wing na parede do lado dele (como antes) e o canto antigo com wing na parede onde está;
  - o aviso passa a dizer "O canto em L fica no encontro das paredes; aqui ele está numa parede do lado. O desenho, o 3D e o corte mostram o L inteiro; 'Usar como reto' tira o braço do canto:" e a lista do que sai;
  - "Usar como reto" e ↶ não mudam.
- **Dados:** o snapState dos módulos é igual depois de abrir, desenhar, trocar de parede, salvar e reabrir. Só muda a seleção da tela (a vista lateral escolhe um módulo, como sempre). partsOf e corte iguais.
- **Caso normal** (canto no encontro, demoScene e demoCloset): 2D do fundo, da parede E e da D, 3D e planta idênticos bit a bit ao f215cd8b.
- **Teste:** testCANTOL2D_CantoAntigoNaParedeDoLado2DPlanta3DECorteIguaisAntesEDepoisDoUsarComoReto.
  - Canto inferior E/D e aéreo E/D × paredes E e D = 8 casos, antes e depois do "Usar como reto".
  - Falha em f215cd8b e passa depois.
- **Família:** 26/26 em 1366, 430 e 375.
- **Prints:** `engenharia/evidencias/cantoL_lado/`.
## PONTO-AMB · "1.840" lido como 1,84 nos campos de medida (achado #6 do Code 1; decisão do Adauto 01/12/2026: perguntar quando for ambíguo) — Claude 3
- **Erro:** `pnum` sem vírgula faz `parseFloat`, então "1.840" grava 1,84 (desde 27/10). São 24 chamadas em 16 campos: medida, porcentagem, quantidade e dinheiro.
- **Correção (um lugar só, sem mexer no pnum):** um bloco de captura antes de todos os ouvintes, nos campos de medida, % e quantidade (`[data-chn]`, `[data-pxd]`, `#mcw/#mch/#mcq`, `[data-mcf]`, `[data-mci][data-k]`, `[data-sobf]`, `[data-stdn]`, `[data-stdq]`, `[data-slci]`, `[data-vzs]`, `[data-pgi]`, `[data-vdesci]`, `[data-fcbp]`).
  - Ponto + exatamente 3 algarismos, sem vírgula, não segue pro campo. Junto do campo, sem travar o resto, aparece "Você quis dizer 1840 ou 1,84?" com os 2 botões.
  - O botão grava pelo caminho de sempre do campo (input + change). "↶ Voltar" volta pelo mesmo caminho.
  - Saiu sem escolher: fica o valor de antes e o aviso continua.
  - O que já tinha gravado no meio da digitação ("1.8", "1.84") volta pro valor do 1º toque. Campo redesenhado a cada tecla (desconto) continua a mesma edição.
  - Botões que leem o campo direto (peça livre, sobra) perguntam antes.
- **Sem dúvida = como antes:** "1840", "1,84", "3.5", "3.50", "1.840,5". Dinheiro (R$: stdp, vlp, cfxi, data-vlx) ficou com o Code 2 (lerR). Projetos salvos não mudam.
- **Teste:** `testPONTOAMB_*`. Medida do Ajustes, chapa (PR), desconto na tela Valores de verdade e peça livre (mcOpen), com 1840/1,84/3.5/3.50/1.840,5 e 1.840/2.750/12.345, os 2 botões e ↶. Falha no 233c3120 e passa em 1366, 430x900x3 e 375.
- **Respostas do Chefe (01/12) aplicadas:**
  - (1) O que grava a cada tecla no meio da digitação ("1.8", "1.84") é transitório: ao ficar ambíguo volta pro valor do 1º toque. 1 ↶ do app volta ao valor de antes de tocar no campo, e o 2º não para em 1.84 (teste "desfazer").
  - (2) 2 ou mais pontos sem vírgula ("1.234.567", também "1.840." no meio): não é decimal. Aparece só "Você quis dizer 1234567?" + "Corrigir". Corrigir fecha o aviso e deixa o texto pra arrumar; saindo sem arrumar, o aviso volta e fica o valor de antes.
  - Dinheiro: os 4 campos de R$ ficam com o Code 2 (combinado; sem invólucro meu neles).
- **Achado (fora do pedido, avisado ao Chefe):** no desconto (tela Valores), a própria tela troca a vírgula por ponto ("1.840,5" vira "1.840.5") e já gravava 1.84 em 233c3120. Agora, com 2 pontos, o aviso aparece; o valor gravado é o mesmo de antes.
- **Achado meu ao conferir com teclas de verdade (Playwright keyboard, 02/12):** nos campos do teclado do app (data-calc), a tecla física fica segurada e o Enter aplica pelo `commit`, que lê o ponto como vírgula. "1.840" + Enter gravava 1,84 sem passar pelo aviso (os testes com evento sintético não pegavam).
  - Correção: o Enter também pergunta quando o texto é ambíguo. A escolha marca o valor como aplicado (kpv), e a tela redesenha com o valor gravado (ex.: desconto 1840 → 90, limite de antes).
  - Teste: parte "enter" do `testPONTOAMB_` (sem a correção: "grava 1.84 · sem aviso").
  - Validado: família de 48 testes 48/48 em 1366, 430x900x3 e 375. Com teclado real: 1.840 + Tab/Enter, as 2 escolhas, ↶, "1.234.567" + Corrigir.
- **Correção do meu achado do desconto:** com teclado de verdade, o desconto NÃO vira 1,84 com "1.840,5". A troca de vírgula por ponto só acontece com evento sintético (o teclado do app troca no input não confiável). Com tecla real, "1.840,5" não grava nada, calado, igual a todo campo do teclado do app: o `ex()` do teclado não lê ponto + vírgula. Mudar o `ex()` mexe em todos esses campos; levado ao Chefe antes de mexer.

## EX-MILHAR / EX-AVISA · o teclado do app não lia "1.840,5" e calava o que não entendia (Chefe 02/12/2026) — Claude 3
- **Erro (reproduzido com tecla de verdade em f215cd8b):** todo campo de número passa pelo teclado do app (`numNorm` marca data-calc). O Enter/OK/sair aplica pelo `commit` → `ex()`, que trocava toda vírgula por ponto. "1.840,5" virava "1.840.5" e não gravava nada, e "abc"/"1,2,3" também não, tudo sem aviso (o campo ficava com o texto e o valor gravado era outro).
- **Correção:** no `ex()`, número com ponto de milhar + vírgula decimal ("1.840,5", "1.234,56") tira os pontos antes de ler. No `commit`, o que o `ex()` não entende volta o valor gravado (kpv) e mostra junto do campo "Não entendi X · ficou o valor gravado" com Corrigir (mesma caixa do ponto ambíguo).
- **O que já funcionava fica idêntico** (conferido antes/depois, com tecla real e no teste): "10,5", "7", "0,25", "1,84", "10+5", "10,5+2", "50-3". "1.840" sem vírgula continua com a pergunta do ponto ambíguo.
- **Teste:** `testEXMILHAR_*`. Falha no f215cd8b; família dos campos do teclado (48 testes) 48/48 em 1366, 430x900x3 e 375.
## CUT-FICA · o plano melhor redesenha a lista e a peça sai de baixo do dedo (Chefe 01/12, achado do Claude 6 e do Code 1; gestos e tempo de resposta) — Claude 7
- **Erro:** a Lista/Plano de corte se redesenha 250 a 450 ms depois de abrir. As peças do PLANO pulam 15 a 31 px (medido de 2 a 6 móveis, em 375). Um toque rápido nelas (2 toques marcam cortada, 3 toques abrem a espessura do fundo) cai em outro lugar. Um toque que cai no fundo escuro fecha a lista.
- **Quem dispara:** o `cutDeepRun`, a busca do melhor aproveitamento. Quando acha um plano melhor, `fim()` chama `openCut()` de novo e devolve o mesmo `scrollTop`. Mas o plano muda de altura, e o que está abaixo dele muda de lugar na tela. As linhas da LISTA, que ficam acima do plano, não se mexem (0 px). Isso existe desde antes do publicado 7d388ea9.
- **testFUNDO61518 oscilava** (5 em 20 na base, sem carga) por outra causa, do próprio teste: ele guardava a linha e media 30 ms depois. Se o redesenho caía nesse intervalo, a medida dava 0,0 e o clique ia em y=0, no fundo, que fecha a lista.
- **Correção:**
  - `cutAncora`/`cutAncoraVolta`: o elemento do meio da tela (linha da lista, peça do plano ou título) volta pro mesmo lugar depois do redesenho.
  - O toque no fundo até 600 ms depois do redesenho não fecha a lista (`window.CUTRR`); depois fecha como sempre.
  - O testFUNDO61518 já tinha sido estabilizado pelo Claude 6 (58046128: mede a linha de novo e faz os 3 toques a 100 ms no relógio do app). Ele não foi mexido aqui, só conferido com a correção.
  - Nenhuma função saiu.
- **Abrir já no lugar final** exigiria esperar a busca antes de mostrar a lista, e isso atrasaria a abertura. Por isso a escolha foi ancorar.
- **Teste:** `testCUTFICA_PlanoMelhorRedesenhaSemTirarAPecaDeBaixoDoDedo`. Falha na base db96087 (-29 px; o fundo fecha) e passa depois.
## TEXTO-INTERNO · nota dos Ajustes mostrava nome e data de pedido pro usuário (Chefe 02/12, achado da varredura de tradução) — Claude 8
- **Erro:** nos Ajustes (proporção das frentes) a nota dizia "Padrão editável (Adauto 26/11): 1:1:2 …". Nome de quem pediu e data de pedido não são texto de interface.
- **Varredura:** `editor.html` sem os comentários, procurando Adauto, Chefe, Claude, Code 1/2, datas de pedido e nomes de tarefa em texto que vai pra tela. **Erro comprovado:** só esse (linha 4072). **Comportamento correto:** os outros achados são comentário dentro de texto que não aparece (GLSL na linha 4392; comentário entre atributos na 18553), modelo de eletrodoméstico (AFN-40, AGE-04…), "SEJA BEM-VINDO" e o formato do código de recuperação. Novidades (`.github/novidades.txt`) e os dois dicionários: nada.
- **Correção:** a nota virou "Padrão editável: 1:1:2 …". O resto do texto e o sentido ficaram iguais. Saiu a chave "Adauto" dos dicionários (era do commit 6d3d89de).
- **Teste:** `testTEXTOINTERNO_NenhumTextoVisivelComNomeDataOuTarefaInterna` (mesmas telas do teste de tradução + os dois dicionários inteiros). Falha no 6d3d89de, passa depois, em 1366/430/375 (Chromium). Data solta não conta: é dado do projeto ("Projeto 02/12 01:28").
- **Não verificado:** telas fora da varredura (toasts, diálogos, outros tipos de módulo) só pela busca no arquivo, não na tela. Telas nativas (Kotlin/Swift) não foram varridas.
## SETAS-QUADRO · testSetasDo3DNaParedeLateral… oscilava com a máquina carregada (achado do Code 1, 02/12) — Claude 8
- **Sintoma:** em 430x900x3, sozinho, falhava cerca de 1 em 2 no ambiente do Code 1: `esquerdaTamponamentoProfundidade` = "sem rótulo · mudou profundidade". Os outros casos passavam.
- **Não reproduzido direto:** na ponta 9b42afa2, 20/20 em 430, 1366 e 375; 5/5 com a CPU do navegador 4× mais lenta; 6/6 com 6 processos ocupando a CPU.
- **Cenário da falha (Code 1):** outros Chromium rodando outras baterias na mesma máquina, carga 15–25 em 4 núcleos.
- **Causa (do teste, não do app):** no arrasto da seta a medida muda na hora, no `pointermove`; o rótulo é desenhado no quadro seguinte (`requestAnimationFrame` → `build` + `render` → `e3Handles`). O teste lia o rótulo em tempos fixos (10 passos de 20 ms + 300 ms). Sem nenhum quadro nesse intervalo, lia "sem rótulo" com a medida já mudada. A seta e a medida eram as certas.
- **Prova do mecanismo:** atrasando cada quadro em 1,5 s, o teste antigo falha com o mesmo texto ("sem rótulo · mudou profundidade") e o novo passa.
- **Correção (só no teste, sem afrouxar):** depois do último passo o teste espera o quadro de verdade (um `requestAnimationFrame` pedido depois do do app; limite de 10 s) e só então lê o rótulo. A conferência é a mesma: o rótulo tem que existir e bater com a peça.
- **Depois:** 20/20 em 430x900x3 (Chromium, máquina sem carga). No ambiente carregado do Code 1 ainda não rodou.
- **App:** classificado como comportamento correto. Com a tela visível o quadro sai; aqui saíram cerca de 20 quadros durante o arrasto.

## ABAS-NOME + CUT-CAB + WVBAR-MM · nomes em cima de nomes e escondidos nos cabeçalhos (pedido do Adauto 02/12; varredura do Claude 8) — Claude 7
- **Abas do painel (todas as larguras):** a aba encolhia até 64 px (`min-width:64px`, `flex:0 1 auto`), mas o nome tinha até 98 px: "Tamponamentos" e "Eletrodomésticos", e em espanhol "Paneles de cierre" e "Electrodomésticos". O nome passava por cima das abas vizinhas. A aba escolhida podia ficar fora da vista, e a barra de rolagem aparecia. **Correção:** cada aba tem a largura do próprio nome (`flex:0 0 auto`). A fileira rola de lado sem barra aparente e esmaece na ponta onde há mais abas escondidas. A aba escolhida é rolada pra dentro da vista. Nenhuma aba saiu; a ordem e os textos ficam iguais.
- **Cabeçalho da Lista de corte (375/430):** o título "Lista de corte" e os botões Imprimir/PDF, Lista em CSV e Enviar projeto quebravam em 3–4 linhas, e o texto passava da borda do botão. **Correção:** o título fica numa linha e os botões, cada um numa linha, descem pra linha de baixo alinhados. Em 1366 fica tudo numa linha só.
- **Barra da parede (430/800):** "Parede do fundo · 3600 × 2700 mm" deixava o "mm" sozinho. **Correção:** o nome fica numa linha. Em tela estreita (barra < 580 px) os 3 botões (Esquerda, Direita, —) ficam juntos na linha de baixo.
- **Proposta para o Adauto decidir (não aplicada):** abas em 2–3 fileiras, com todas à vista e sem rolar. Ganha visibilidade, mas ocupa altura no painel. Prints `proposta_fileiras_*.png`.
- **Teste:** `testCABECALHOS_AbasEListaDeCorteSemNomeEmCimaDeNomeNemCortado`, com PT e os nomes de EN e ES do dicionário do app. Falha na ponta (abas cruzadas, aba ativa fora da vista, cabeçalho em 3 linhas, "mm" sozinho) e passa depois em 1366, 1280, 800×1280, 430 e 375. Família de abas, cabeçalho e barra da parede: 65/65. Na sonda do Claude 8, `vaza`, `sobre` e `linhas3` zeraram em PT, EN e ES; sobra só o aviso "rolar" (há abas fora da vista, que é a rolagem).
- **Prints:** `engenharia/evidencias/cabecalhos_0212/claude7_correcao/`.
## PORTA-165 · menu do 3D marcava 165° com a folha do canto parada em 90°/70° (Chefe 02/12, relato do Adauto: "porta só abre em 165 e depois não abre 165 de novo") — Claude 6
- **Erro comprovado:** no canto em L com obstáculo (ex.: Canto L guarda-roupa, tamponamento que avança 9 mm na frente da porta), a folha abre 90°/69° e o aviso diz "abre até 69° (não 165°)". Mesmo assim, o botão "165°" do menu da porta aparecia marcado.
- **Reproduzir:** 3D → Canto L guarda-roupa · esquerdo → tocar na folha do lado → "Abrir esta". O menu mostra 165° selecionado e a folha fica em ~70°.
- **Causa:** em `e3Render_x`, o botão marcado era `v.oa || (m.corner ? 165 : cgAng)`, um valor fixo de 165 para o canto em L. Ele não lia o ângulo de verdade (`cnAng_`, alvo `ANT` da animação). O canto cego já usava `cgAng` e estava certo.
- **Correção:** o botão marcado agora é o ângulo-alvo da animação (`ANT`, depois de um `build()`). Quando a porta para num ângulo que não tem botão (70°), nenhum botão fica marcado. O aviso técnico continua igual, e o ângulo escolhido no botão continua valendo, como antes.
- **O que não se reproduziu (porta, toque e menu, 375 e 1366):** abrir → fechar → abrir; 120 → 165; 90 → 165; fechar todas → abrir todas; salvar → reabrir. Testado em 6 cantos em L (baixo, aéreo e guarda-roupa, E e D) e no canto cego, nas duas folhas. Em todos o 165 volta.
- **Teste:** `testPORTA165_MenuMarcaOAnguloRealEAbre165DeNovo`. Falha em 28ebcb52 (guarda-roupa: "70/165") e passa depois.
- **Varredura 3D (Chefe 02/12):** 150 cenas (catálogo sozinho, catálogo com tamponamento + portas abertas, demos fechadas e abertas), ângulos assentados.
  - 0 peças com medida inválida ou esticada (> 6 m);
  - 0 faces coplanares de cores diferentes (z-fighting) entre painéis;
  - 0 painéis atravessando outro;
  - risco: na demoScene/demoCores, a porta fechada e uma faixa de 0,8 mm na frente da base e da lateral ocupam os mesmos 0,8 mm. Pode ser a fita de borda; não confirmado. Não aparece com porta opaca.
  - Durante a animação, a porta passa por dentro do tamponamento: é quadro intermediário e some no ângulo final.
- **Prints:** `engenharia/evidencias/porta165/` (antes/depois, 375).
## VALOR-CALADO · campo de medida que trocava ou recusava o valor sem avisar (checagem geral do Adauto 02/12, §12) — Claude 8
- **Achado por:** `tools/sondas/limites_varredura.py` (1 e 99999 em cada campo de número, 23 módulos; lista em `engenharia/evidencias/limites_0212/LISTA.md`, itens 3, 4, 5 e 7). O Chefe aprovou corrigir estes; os outros itens da lista esperam decisão do Adauto.
- **Reproduzir (ponta 28ebcb52):**
  - Estrutura › Coordenadas, X = 99999 → fica 20000; Y = 99999 → fica 3000. Sem aviso (22 módulos).
  - Guarda-roupa 3 vãos, "Da esquerda da parede" = 1 → o projeto continua em 35, o campo fica mostrando 1, sem aviso. No Rack vira 35 sem aviso.
  - Armário alto livre (editor por vãos): Largura, Altura ou Profundidade = 1 → nada muda, sem aviso; Profundidade = 99999 → 1200 sem aviso.
- **Causa:** cada campo tem o seu limite (`sanM`: x até 20000 e b até 3000; `confine` na parede; editor por vãos: `mw` ≥ 150, `mh`/`md` ≥ 100) e nenhum desses caminhos avisava. No guarda-roupa o campo nem era redesenhado.
- **Correção (`editor.html`, bloco VALOR-CALADO; nenhum limite mudou):** um conferidor só, depois do campo confirmado: procura o mesmo campo na tela (ou o dado do módulo, quando o campo não foi redesenhado) e, se o número é outro e nenhum aviso de limite saiu, avisa "⚠ <nome do campo>: você digitou N e ficou M. É o limite deste campo." ou "…e não foi aplicado. O campo continua com M." O campo que mostrava o número errado passa a mostrar o do projeto. Valor aceito continua sem aviso; aviso que já existia continua igual e sai uma vez só.
- **Mesma família conferida:** largura/altura/profundidade (aviso antigo intacto), X, Y, "Da esquerda da parede", "Do chão", canto em L, armário livre. Vale para todo campo de medida do painel (`data-calc`).
- **Teste:** `testVALORCALADO_CampoQueNaoFicaComOValorDigitadoAvisaComONomeQueAPessoaLe`. Falha na ponta (6 casos sem aviso e 2 com nome interno) e passa depois em 1366, 430 e 375 (Chromium).
- **Limites do conferidor (não verificado):** campo que continua com o cursor dentro depois do Enter e não tem dado direto do módulo (ex.: campos do editor por vãos confirmados sem sair do campo); campo que some da tela depois de mudar; com a unidade em cm só confere o campo redesenhado. Não rodou no iOS nem em aparelho.
## NOME-NO-AVISO · aviso de limite com o nome interno do campo (lista de limites, item 13) — Claude 8
- **Erro:** "⚠ cw2 1 mm não pode…", "d2…", "x 99999 mm não pode…", "b…", "folga…".
- **Causa:** o conferidor dos campos `data-r` só tinha nome para 4 campos (`NOME`) e caía no nome da chave.
- **Correção:** sem nome na tabela, usa o rótulo que está ao lado do campo ("Medida na parede lateral", "Da esquerda da parede", "Do chão", "Folga do topo (sob a pedra)"). Em inglês e espanhol o rótulo já está traduzido na tela.
- **Teste:** o mesmo `testVALORCALADO_…` (casos do canto em L, da torre e do guarda-roupa).
## FOLGA-SUGESTAO · ligar a folga da parede andava com os móveis (checagem geral do Adauto 02/12, §12) — Claude 8
- **Achado por:** `tools/sondas/opcoes_varredura.py` (clica em cada caixa de marcar e compara o projeto).
- **Reproduzir (ponta 28ebcb52):** cozinha de 4000, dois "Balcão 2 portas" (x 5 e x 935). Aba Ambiente, marcar "Folga na largura (cada lado)". O balcão 1 vai de x 5 para x 10 e entra 5 mm no tamponamento/vizinho. Não cria passo no desfazer, e o aviso diz "precisaria andar 5 mm. Nenhuma medida foi alterada." Desmarcar não devolve.
- **Causa:** o tratador das caixas `data-fw`/`data-fh` chamava `noOverlap(q,'m')` em todos os módulos (traz pra dentro da folga) e abaixava o aéreo que passasse do teto com folga. Contraria a regra de 16/11 ("mudar o ambiente não modifica os móveis") e o §12.
- **Correção:** a mesma conta roda, o resultado é desfeito na hora e vira a sugestão "Folga da parede: N módulo(s) passam dela (x 5 → 10 mm)" com o botão "Mover pra dentro da folga" (mecanismo de sugestão que já existia, tipo novo `folga`; um passo no desfazer). Sem diferença, não aparece nada. Desligar a folga tira a sugestão.
- **Mesma família conferida:** as outras 330 caixas de marcar dos 23 módulos só mexem nelas mesmas (lista em `engenharia/evidencias/limites_0212/LISTA.md`, itens 21 a 26).
- **Teste:** `testFOLGASUGESTAO_LigarAFolgaDaParedeNaoAndaComOsMoveisViraSugestaoComBotaoEDesfazer`. Falha na ponta (o balcão anda), passa depois em 1366, 430 e 375 (Chromium). Família de 18 testes de sugestão e parede passa nas 3 larguras.
- **Não verificado:** aéreo encostado no teto com "Folga na altura" (mesmo trecho, não medido); iOS e aparelho.
- **Pendente (decisão):** ligar ou desligar a folga da parede não cria passo no desfazer (já era assim).
## EFEITO-JUNTO · campo confirmado que muda outra medida do módulo sem dizer (lista de limites, itens 9 e 10; Chefe 02/12) — Claude 8
- **Reproduzir (ponta 28ebcb52):** Balcão 2 portas (altura 820), Estrutura › "Folga do topo (sob a pedra)" = 600 → a altura do módulo vira 875, sem aviso. "Altura da travessa" = 99999 → altura 3000 e travessa desligada, sem aviso. Com folga até 400 e travessa até 600 só o próprio campo muda.
- **Causa:** o `sanM` sobe a altura quando rodapé + folga + travessa + chapas passam dela, e desliga a travessa que não cabe. Nenhum aviso.
- **O que mudou (só aviso; o comportamento é o mesmo, decisão do Adauto pendente):** o conferidor do VALOR-CALADO tira uma foto do módulo (largura, altura, profundidade, travessa, moldura, rodapé) quando a pessoa entra no campo e, ao confirmar, diz o que mudou além do próprio campo: "⚠ Folga do topo (sob a pedra) 600 mm: a altura do módulo passou de 820 para 875 mm." / "…; a travessa foi desligada." Um desfazer volta tudo (já era assim; agora está no teste).
- **Teste:** casos novos no `testVALORCALADO_…` (folga 600, folga 100 sem aviso, travessa exagerada, altura 900 sem aviso, desfazer). Falha na ponta, passa em 1366, 430 e 375.
- **Também neste commit (pedido do Code 1):** dois campos confirmados com 10 ms de diferença: a função de aviso volta a ser exatamente a de antes e os dois avisam (o aviso do próprio conferidor não conta como aviso do outro campo). Caso no mesmo teste.
- **FOLGA-SUGESTAO, caso que faltava:** aéreo encostado no teto + "Folga na altura (teto)": na ponta o aéreo descia sozinho; agora fica e aparece a sugestão ("do chão N → N mm"), o botão desce a folga e um desfazer volta. Caso novo no `testFOLGASUGESTAO_…` (falha na ponta, passa nas 3 larguras).
- **Não verificado:** iOS e aparelho; EN/ES só pelas chaves.
## TAMP-JUNTA-AVISO · "Tamponamento automático tirado da junta" (achado do Claude 7, 02/12) — comportamento correto
- A frase só apareceu num roteiro que trocava `window.toast` e passava por cima do embrulho do §12. Na tela real (Claude 7, ponta 28ebcb52, 1366 e 430): `tl`/`tr`/`tlAuto`/`trAuto` iguais antes e depois, nenhum aviso e nenhuma barra. Aqui também: 2 balcões na parede do fundo, arrastar no 2D até encostar, nada muda. Fechado pelo Chefe como alarme falso.
## FOLGA-SUGESTAO (complemento) · o VALOR da folga também andava com os móveis — Claude 8, 02/12
- **Achado por:** `limites_varredura.py --liga` (campos que aparecem com a opção ligada).
- **Reproduzir (ponta 28ebcb52):** com "Folga na largura" ligada, digitar "Folga por lado" 60 → o balcão vai de x 5 pra 65 e o aéreo pra 60, a cada tecla; "Folga no teto" 50 → o aéreo encostado no teto desce 50. Com 99999, x 20000 e aéreo no chão.
- **Causa:** o tratador do valor (`data-fvw`/`data-fvh`) tinha a mesma linha do tratador da caixa.
- **Correção:** os dois chamam a mesma `folgaSug()` (a conta de antes vira a sugestão "Mover pra dentro da folga"). A frase passou a mostrar as duas mudanças do mesmo módulo ("x 5 → 60 e do chão 1950 → 1900").
- **Teste:** caso novo no `testFOLGASUGESTAO_…` (digitar 60 e 50: nada anda; o botão chega ao mesmo lugar medido na ponta; desfazer volta). Família de 15 testes passa em 1366, 430 e 375 (Chromium).
- **Observação:** depois do botão, o balcão sozinho ainda ganha no desenho os 5 mm do limite da parede (60 → 65), como já ganhava antes.
## VALOR-CALADO (complemento) · Ajustes › Paredes da obra cortava a medida sem avisar — Claude 8, 02/12
- **Achado por:** `tools/sondas/ajustes_varredura.py` (130 campos; só as medidas da parede cortam caladas; nenhum campo dos Ajustes mexe em módulo).
- **Reproduzir (ponta 28ebcb52):** Ajustes › Paredes da obra, Largura 99999 → 12000, Altura 99999 → 4500, Comprimento 1 → 300, sem aviso.
- **Causa do conferidor não pegar:** os Ajustes redesenham o campo depois de 60 ms; o conferidor olhava cedo e via o número digitado.
- **Correção:** a conferência passou para 250 ms; e se o mesmo campo é confirmado de novo antes dela, só a última confere (antes uma conferência atrasada podia falar do valor já trocado).
- **Teste:** caso novo no `testVALORCALADO_…` ("⚠ Largura: você digitou 99999 mm e ficou 12000 mm. É o limite deste campo."). Família de 22 testes passa em 1366, 430 e 375 (Chromium).
- **Achado de ferramenta:** o Chromium chegou a servir o `editor.html` antigo do cache logo depois de uma edição (um "antes" saiu passando). As sondas novas desligam o cache; a `bateria_editor.py` não desliga (não mexi nela).
## FOLGA-SUGESTAO (ajuste do Chefe, 02/12) · a frase prometia um lugar e o botão deixava em outro — Claude 8
- **Problema:** a sugestão dizia "x 5 → 60" e, depois do botão, o balcão sozinho ficava em 65 (o desenho ainda acomoda o móvel mexido no limite da parede, como já fazia). Prévia tem que ser o que acontece (§12).
- **Tentado e descartado:** calcular o destino passando pelo desenho ou pelo `confine`: o primeiro mexia de verdade no projeto e o segundo dava número diferente do que o app faz (aéreo 65 em vez de 60).
- **Correção:** a frase não promete destino; diz quanto cada móvel passa da folga hoje: "Folga da parede: 2 módulos passam dela (55 mm na largura; 55 mm na largura e 50 mm no teto)". O botão e o resultado são os mesmos.
- **Teste (`testFOLGASUGESTAO_…`):** com só a sugestão na tela o projeto é idêntico (tudo menos os 4 campos da folga), mesmo depois de redesenhar; depois do botão ninguém passa mais da folga (mexer no valor de novo não traz sugestão). Também conferido à mão: novos desenhos, troca de aba, 3D e salvar/reabrir não movem nada com a sugestão aberta.

## CORTE-ANDROID · no celular Android, a medida da peça ficava em cima do nome no plano de corte (Chefe 02/12; diagnóstico do Claude 4) — Claude 5
- **Erro:** plano de corte em Android (Chromium, largura 360–412, densidade ≥ 2), sem zoom. Textos de medida em cima do nome: "641" em "Caixote", "2300" em "Tamponamento", "900" em "Rodapé", "514" em "Frente/costa gav.". Fazia os testes `testPlanoDeCorteLegivel…Terco` (mm e cm) falharem. No WebKit (iPhone/iPad) não acontecia.
- **Reprodução** (0d36bebc, bateria com `--janela`): falha em 360x740x3, 360x800x2, 412x915x2,6, 393x873x2,75, 375x812x2 e 375x667x2. Os mesmos casos de cima.
- **Causa raiz (medida):** o Chromium desenha o texto do SVG com o tamanho da fonte ARREDONDADO pro pixel inteiro de tela, com um mínimo.
  - No plano pequeno (chapa de 2810 em ~316 px, k ≈ 0,11), a caixa real do texto fica constante (3,1 px) de 1,5 a 2,8 px de fonte e pula em degraus. Chega a 1,6× a altura reservada (`HH × fs`). Ex.: "Frente/costa gav." fs 14 = 1,6 px na tela, 18,2 reservados × 26,7 reais.
  - Com `text-rendering: geometricPrecision` o arredondamento sai: a caixa real fica ≤ 0,89× a reservada em todos os tamanhos medidos.
  - Tentativa descartada: reservar o espaço pela fonte arredondada (`fsEf`) empurrava muitos textos pro callout, e o callout lotava (peças sem identificação, linha de etiqueta sobre texto). Pior que o defeito.
- **Correção:** `cpGP()` em `planHtml`. Liga a classe `cp-gp` no `<html>` (com a regra `svg[data-czs] text{text-rendering:geometricPrecision}`) só no Chromium com densidade ≥ 2 (UA `Chrome/`, fora do iOS). Só CSS. O desenho não muda em nenhuma plataforma.
- **Prova de que nada mais mudou:** hash do `sheetPlan` e da marcação de todas as 562 chapas (catálogo + 4 demos; o id com hora `rp|…` normalizado), antes × depois, iguais em 1366x768x1, 360x800x2 e 412x915x2,6. É o mesmo lugar e tamanho de cada um dos 17.989/18.654 textos. WebKit: não verificado aqui (sem WebKit no ambiente); por construção a regra não liga e a marcação é a mesma.
- **Teste:**
  - os 6 terços (mm e cm) passam em 360x740x3, 360x800x2, 412x915x2,6, 393x873x2,75, 375x812x2, 375x667x2, 1366x768, 430x900x2 e 375x812x3 (54/54);
  - novo `testCORTEANDROID_TextoDoPlanoCabeNoEspacoReservadoNoCelularAndroid`: a classe só no Chromium densidade ≥ 2; a caixa real ≤ a reservada (falha antes em 430x900x2 com 1,43× e em 375x812x3 com 1,51×); com zoom nenhum texto some.
- **Família investigada:** todos os textos do plano usam o mesmo `<text>` do SVG (medida, nome, #n, callouts, sobras, furos), por isso a regra é no SVG da chapa inteiro. O 🔍 Ampliar usa o mesmo `svg[data-czs]`.

## I18N-PENDENTE · "Pendente" traduzido como luminária ("Pendant"/"Colgante") na prévia de produção (Chefe 02/12) — Claude 8
- **Erro:** com o app em inglês, "Passadas de serra · Pendente" saía "· Pendant"; em espanhol, "· Colgante". "Pendente" ali quer dizer "falta informar".
- **Levantamento:** no `editor.html`, "Pendente" sozinho só é texto de tela em dois pontos, os dois da produção: `ORIG.pendente` (origem das passadas) e "Pendente: …" (itens que faltam no valor do lote). As luminárias pendentes têm nome composto ("Pendente cilindro madeira · Ø 30", "Pendente linear (barra) para ilha · 120 cm"): o tradutor corta em "Pendente cilindro madeira", "Pendente linear"…, nunca em "Pendente". Conferido na tela (catálogo de luminárias, luminária selecionada, 3D e Produção · prévia): nenhum texto de luminária usa o pedaço "Pendente". Kotlin e Swift não usam a palavra sozinha.
- **Causa:** a chave "Pendente" foi traduzida no sentido de luminária, que não existe sozinho no app.
- **Correção:** "Pendente" → "Pending" / "Pendiente". Só os dicionários; o português não mudou. A chave minúscula "pendente" já estava certa.
- **Teste:** `testI18N_PendenteEEstadoDeEsperaNaoLuminaria` (tradução das duas chaves; nenhum modelo do catálogo se chama só "Pendente"; nenhum nome de luminária vira o pedaço "Pendente"). Falha antes ("Pendant"/"Colgante"), passa depois em 1366, 430 e 375 (Chromium). Não rodou no iOS.
- **Observação:** os nomes compostos das luminárias ("Pendente cilindro madeira"…) não têm chave nos dicionários; ficam em português em inglês e espanhol. Não entraram neste pedido.
## EFEITO-JUNTO nos botões · saia da pedra, tipo do módulo e espessura do tamponamento mudavam medida sem dizer (lista de limites, itens 38, 39 e 40; Chefe 02/12) — Claude 8
- **Achado por:** `tools/sondas/opcoes_varredura.py --botoes` (3050 cliques em 8 módulos + 482 na cena de exemplo).
- **Reproduzir (ponta 28ebcb52):**
  - Cena de exemplo, aba Pedra, saia ligada: tocar em "4 cm / 7 cm / 10 cm / 15 cm" muda a altura dos balcões embaixo da pedra (820 → 805 / 775 / 745 / 695), sem aviso.
  - Balcão 2 portas, Estrutura › Tipo do módulo › "Superior": do chão 0 → 1740, altura 820 → 750, profundidade 560 → 350, rodapé, moldura e travessa desligados, sem aviso.
  - Com o tamponamento esquerdo ligado, Tamponamentos › "15 mm": o módulo anda de x 965 para 950, sem aviso.
- **Decisões que continuam valendo (nada de comportamento mudou):** a saia leva o armário junto pela regra do Adauto de 16/11 (SAIA-ALTURA); o móvel mexido se acomoda pela decisão de 25/11. Se isso deve virar sugestão é decisão do Adauto.
- **O que mudou (só aviso):** ao tocar num destes botões (`data-stsaiah`, `data-tipo`, `data-corner`, `data-wing`, `data-tw`) o conferidor tira a foto dos módulos e, 250 ms depois, diz o que mudou no módulo escolhido e quantos outros mudaram: "⚠ Saia · 7 cm: a altura do módulo passou de 820 para 775 mm; mais 2 módulos também mudaram." Um desfazer volta tudo (já era assim; está no teste). Sem mudança, sem aviso.
- **Arrumado junto:** os dois conferidores (campos e botões) passaram a usar uma troca só da função de aviso (`contaAbre`/`contaFecha`); duas trocas empilhadas deixavam um invólucro esquecido.
- **Teste:** `testEFEITOBOTAO_SaiaTipoETamponamentoAvisamOQueMudouNoModuloEDesfazVoltaTudo`. Falha no commit anterior (os três "sem aviso") e passa em 1366, 430 e 375 (Chromium, cache limpo antes de cada rodada).
- **Achado de ferramenta confirmado:** a `bateria_editor.py` deste ramo (base 28ebcb52) ainda serve o editor do cache: duas rodadas seguidas a uma edição usaram o editor antigo. A ponta da integração já limpa o cache; aqui limpei à mão antes de cada rodada.
- **Não verificado:** iOS e aparelho; "Canto" e "Lateral" só pela sonda (o teste cobre saia, tipo e tamponamento); EN/ES só pelas chaves.
## EFEITO-JUNTO (ressalva do Code 1, 02/12) · o aviso dizia o valor do meio do caminho — Claude 8
- **Problema:** com "Altura da travessa" = 99999 o aviso saía "a altura do módulo passou de 820 para 3000 mm" e o módulo terminava com 1500: cerca de 300 ms depois a regra do 2700 divide o módulo em 2 de 1500 ("📏 Módulo passou de 2700 mm…"). Eu tinha tirado esse caso do teste (virou 800); voltou.
- **Correção:** quando algo mudou além do campo, o conferidor espera o projeto assentar (mais 600 ms) e fala uma vez, com o que ficou: "⚠ Altura da travessa 99999 mm: a altura do módulo passou de 820 para 1500 mm; a travessa foi desligada; o projeto passou de 1 para 2 módulos." Acompanha o módulo mesmo quando a divisão troca o objeto na lista. Sem mudança, nada de aviso.
- **Teste:** `testVALORCALADO_…`, caso `travessa99999` (estado final h1500, travessa desligada, 2 módulos; um desfazer volta a 820, travessa ligada, 1 módulo). Falha no commit anterior (dizia 3000) e passa depois; o caso 800 continua.
- **RISCO REGISTRADO (anterior a este pedido; decisão do Adauto):** digitando uma travessa (ou folga) maior que o módulo aguenta, o app **sobe a altura sozinho, desliga a travessa sozinho e, passando de 2700, divide o módulo em dois sozinho**. Hoje isso só é avisado (este aviso e o "📏" da divisão); nada disso virou sugestão com botão. Pelo §12 ("o app não altera sozinho o que já existe") deveria ser decidido por ele: recusar com aviso, ou sugerir com botão.

## REFAZ-NOVO · a 1ª edição de um módulo recém-criado não refazia (↷ "Nada pra refazer") (Chefe 02/12, checagem de arraste entre paredes) — Claude 5
- **Achado:** na checagem "arrastar módulo de uma parede pra outra" (3D, menu de 3 toques, botões de parede).
  - Em 10 módulos de 9 famílias, a troca fundo → esquerda → direita → fundo chega na parede certa e mantém as peças iguais (`partsOf`); o ↶ volta em 1 passo e reabrir fica igual.
  - Mas na 1ª troca o ↷ não refazia. Era geral: a 1ª edição de QUALQUER módulo recém-criado (posição, largura, porta) não refazia.
- **Reproduzir (28ebcb5):** criar Balcão 2 portas, mudar o x, ↶, desenhar, ↷: "Nada pra refazer".
- **Causa raiz:** `histGo` restaura com `loadState`, que normaliza o módulo (o novo ganha `wing: 0`). A referência do histórico (`LASTS`) ficava no texto gravado, sem `wing`. No próximo `draw`, o `histTick` via um estado diferente, tratava como edição nova e zerava o `FUT`.
  - O 1º jeito de corrigir (referência = `snapState()`) piorou: o snapshot do histórico leva o `pxStd` (DESFAZ-PUXADOR, só com `__HSNAP`) e o normal não.
- **Correção (componente compartilhado, §11):** em `histGo`, depois de restaurar, a referência passa a ser o estado restaurado de verdade, tirado como o histórico tira (`__HSNAP`). Nada mais muda: mesmo ↶, mesmo arquivo salvo.
- **Teste:** `testREFAZNOVO_PrimeiraEdicaoETrocaDeParedeDesfazERefazEmUmPasso`.
  - 1ª edição (posição, largura, porta) ↶/↷;
  - troca de parede pelo 3D em Balcão, Aéreo, Torre quente, Guarda-roupa 2 vãos e Rack de TV: parede, peças, ↶, ↷, reabrir;
  - falha na 28ebcb5 (↷ NÃO nos 3 casos e na 1ª troca de parede dos 5) e passa depois em 1366, 430x900x2 e 375x812x3.
- **Família:** todos os testes que usam ↶/↷ (`und`, `red`, `histGo`, `HIST`), nas 3 larguras: ver o resultado no commit.


## PLANTA-SOLTA · na planta, o móvel solto em cima de outro voltava sozinho pra outro lugar (pedido do Adauto 02/12: "armário ao adicionar em um lugar e ele voltar pro outro sozinho"; achado na checagem geral) — Claude 5
- **Erro (comprovado):** na planta (vista de cima), depois de adicionar pelo catálogo com a planta aberta, arrastar o móvel, na mesma parede ou trocando de parede (fundo ↔ esquerda ↔ direita), e soltar em cima de outro mandava o móvel sem aviso para o primeiro lugar livre. Exemplos na 1ba1430d: soltou em 1000 e o balcão foi para 1960, o aéreo para 2060, a torre para 1630, o guarda-roupa para 2830; na lateral esquerda, 1050 → 140. Cancelar não existia e o ↶ não tinha o que desfazer da pessoa. Na vista de frente, o mesmo gesto já segue a LIB-COMP (25/11): fica onde soltou + "Colocar mesmo assim" / "Cancelar".
- **Módulo:** planta do editor (`app/src/main/assets/editor.html`), arrasto `PLD` (`pointermove`/`pointerup` da planta) e troca de parede `plWingSwap`. Famílias conferidas: inferior, superior, torre, guarda-roupa e canto (canto cego). O canto em L não anda na planta (como antes).
- **Reprodução:** cozinha com pedra em U e planta aberta; adicionar dois "Balcão 2 portas"; o 1º em 1000, o 2º em 3000; arrastar o 2º até o meio do 1º e soltar.
- **Causa raiz:** o desenho (`draw` → `confineAll` → `placeFree`) roda a cada passo do arrasto da planta. A guarda da LIB-COMP no `placeFree` só reconhece o arrasto da frente (`drag.t==='m'`) ou o soltar do 3D (`window.__ARR`). Na planta valia o `placeFree` original: primeiro encosta e, passando, pula para o outro lado do vizinho. Além disso, o `pointerup` da planta para a propagação, e a pergunta do soltar (`aoSoltar`, no `window`) nunca rodava.
- **Correção (um caminho só, §4):** a planta usa a mesma guarda e a mesma pergunta do 2D/3D. No `pointermove` da planta, o `draw()` roda com `window.__ARR=m`; no `pointerup`, `tidy`/`gapJoinDir` também, e depois vem `window.libSoltar()`, que a LIB-COMP passa a expor (é o próprio `aoSoltar`). Sem sobreposição, nada muda; o encosto curto continua ajudando.
- **Teste:** `testPLANTASOLTA_SoltarNaPlantaEmCimaDeOutroFicaOndeSoltouEPergunta`. Cobre adicionar pelo catálogo com a planta aberta; mesma parede nas 5 famílias; troca para a lateral; Colocar, Cancelar, ↶, ↷ e salvar/reabrir (posição e par); soltar sem ninguém; encosto curto. Falha na 1ba1430d e passa depois em 1366, 430x900x2 e 375x812x3. O ↷ depende do REFAZ-NOVO (commit logo abaixo deste).
- **Família:** testes de planta, LIB-COMP, arrasto e encosto (`PLV`, `data-pm`, `__ARR`, `lvok`, `fitq`, `placeFree`, `confineAll`, `noOverlap`), nas 3 larguras.

## TELA-FICA · ↶ ou aba mais curta faziam a tela pular sem a pessoa rolar (pedido do Adauto 02/12, "tela mexendo/subindo sem clicar"; checagem do Claude 7)
- **Erro:** com a página rolada, ↶ ou a troca pra uma aba de painel mais curta deixavam a página menor, e o navegador puxava a rolagem pro novo fim. O desenho 2D e o painel mudavam de lugar na tela sem gesto de rolar. Medido na ponta 28ebcb5: ↶ 336 px em 375, 144 px em 430 e 42 px em 1366; aba Ambiente −294 px em 375.
- **Causa:** a altura da página cai quando o painel (ou o desenho, no ↶) é refeito. O navegador limita a rolagem à nova altura. O app não segurava nada.
- **Correção (no fim do editor.html):**
  - Guarda a rolagem no começo do gesto: encostar, clique ou tecla.
  - Depois que o painel é refeito, se a página ficou menor, um espaço vazio no fim (`#telafica`) mantém a mesma rolagem. O desenho e o painel ficam parados.
  - O espaço diminui sozinho conforme a pessoa rola pra cima.
  - Campo com foco não entra: rolar até o campo digitado continua como antes.
  - Nada foi tirado da tela.
- **Reprovação do Code 2 (b7cfedb, 02/12) e correção:** em 430/375, no Chrome 153 dele, a troca Eletrodomésticos→Estrutura ainda puxava 24 px. Causa: o painel some e volta na mesma hora, e no meio o navegador limita a rolagem. O Chrome 158 compensava com o ajuste automático de rolagem (scroll anchoring); o Chrome 153 não compensava, e o Safari do iPhone não tem esse ajuste. Agora a rolagem do começo do gesto volta sempre que ficou menor, em vez de só quando a página encolheu. Isso vale também até 1,2 s depois, por ResizeObserver. Rolagem pedida de propósito (scrollIntoView/scrollTo/scrollBy) não é desfeita.
  - O teste ficou mais rigoroso: desliga o ajuste automático durante a conferência, para pegar o defeito em qualquer navegador. Reproduzido aqui com `overflow-anchor:none`: 24 px na Estrutura antes; parado depois, em 430, 375 e 1366.
- **Teste:** `testTELAFICA_DesfazerETrocarDeAbaNaoMexemODesenhoNaTela` (aba Eletrodomésticos, Estrutura, ↶, Ambiente; tolerância de 2 px). Falha na ponta em 1366, 430 e 375 e passa depois.
- **Prints (375):** `engenharia/evidencias/tela_fica_0212/telafica_ponta_*` × `telafica_correcao_*`. Depois do ↶, na ponta a tela pulou 336 px; na correção ficou parada, com o espaço vazio embaixo.

## VAOS-TOQUE · duplo toque no meio do vão digitava "8" no teclado da medida (Code 1/Chefe 02/12/2026; testVAOSREC a 375x667x2) — Claude 3
- **Erro:** a 375x667x2 (iPhone SE), Balcão 2 portas dividido lado a lado (alinhado ou recuado). O duplo toque no vão da esquerda escolhia o da direita, e o PROJETO MUDAVA: o vão r.0 virava 8 mm. Determinístico, também em 86e53122, fb12403e e 28ebcb52. Passava em 375x812, 390x844 e 430x900.
- **Prova (toque × retângulos na tela):**
  - o toque do teste (114,474) está dentro do vão r.0 (50–178 × 382–567), então a coordenada está certa e não é defeito do teste;
  - embaixo do dedo fica o número da medida do vão (`data-q="rgv|0;r.0;;W"`), que é o meio do vão;
  - 1º toque: abre a medida (qein = 428), e em tela baixa o teclado abre com a tecla "8" exatamente embaixo do dedo;
  - 2º toque: o pointerdown digita "8"; ao sair do campo a medida grava 8 mm. O vão r.0 fica com 12 px e o r.1 ocupa o resto, por isso o toque seguinte "escolhia o da direita".
- **Causa:** a regra VAOS-REC (01/12) já tratava o 2º toque logo depois (< 460 ms, < 34 px) como duplo toque do vão, mas só no pointerup. A tecla do teclado age no pointerdown.
- **Correção (editor.html, só toque):** o mesmo critério (< 460 ms, < 34 px do 1º toque, com a medida aberta) segura o pointerdown e o click do 2º toque em cima do teclado/caixa da medida. O pointerup segue o caminho de sempre: fecha a medida sem mudar nada e faz o duplo toque do vão. É a mesma regra em todas as telas. Toque único continua editando na hora.
- **Teste:** `testVAOSTOQUE_`: Balcão 2 portas com 2, 3 e 4 vãos (lado a lado, independentes spi/spiv, prateleira sp|h, recuados). Duplo toque no meio de cada vão: escolhe o vão certo (r.N; ou r quando a porta cobre tudo) e o projeto (histKey) não muda.
  - Falha antes: 86e53122 a 375x667x2, 8 erros, incluindo "o projeto mudou".
  - Passa a 375x667x2, 375x812x3, 360x740x3, 320x568x2, 430x900x3 e 1366.
  - Família do toque nos vãos (VAOSREC, VAOSRT, VAOSMENU, VMENUCABE, TocarEmQualquerMedida, ToqueNoVaoComoNoIPhone, EditorPorVaosDoisToques, F3SelecaoDivisoria, CAMPONUM, DigitarETocar, PONTOAMB, VaoEscolhidoMostra, DoisToquesNoVaoDeCima, P05_Alinhar): 20/20 nas mesmas telas, menos 320x568x2.
- **Risco, anterior e igual na base, a 320x568x2:**
  - testTocarEmQualquerMedida ("medida B tapada por lockAll");
  - testF3SelecaoDivisoria (divisória de 225 a 6 px vira vão).
## COLADOS/RISCADOS + PRIORIDADE DAS COTAS na camada 📐 (achado do Claude 8 com tools/sondas/desenho2d_sonda.js; decisão do Chefe 02/12/2026) — Claude 3
- **Erro (699c6309, sonda do Claude 8, cozinha + 1 módulo, com e sem seleção):** 7 a 14 números da camada colados (< 3 px) e 1 a 4 riscados por linha, por largura (1366, 1280×800, 1024×1366, 800×1280, 430, 375). Ex.: "1000"~"1030", "pedra 1 · 2735"~"870", "900"/"1030" riscados a 800×1280. Em 375/430, 26/10 módulos com ≥ 60 px ficavam sem a largura na tela.
- **Correção (só no draw2):**
  - Folga ≥ 3 px de qualquer texto (a conta do `ov` desconta 0,5, por isso 3,5).
  - Nenhuma linha de outro grupo pelo miolo do número (a mesma conta da sonda: Liang–Barsky, miolo sem 2 px dos lados e 30% em cima/embaixo, > 4 px dentro).
  - PRIORIDADE (decisão do Chefe): a largura do módulo nunca cede. Sem lugar, cedem os textos de detalhe do 2D (cuba, fundo/frente, setas, pedra; `data-det` ou o texto) e os números da camada de prioridade menor. Os textos de detalhe somem neste desenho (`display:none` + `data-cedeu`) e voltam no próximo (ex.: ao aproximar).
  - A largura ganhou mais 2 linhas de lugar alternativo por dentro.
- **Testes:**
  - `testCOLADOS_*`, nas 6 larguras: falha antes (800: 14 colados, 3 riscados).
  - `testLARGURA60_*`, em 375/430, catálogo + 6 demos: falha antes (375: 10).
  - Expectativas mudadas por decisão do Chefe, com comentário: (1) `testP02_Referencia`: a aproximação vale também em 430 (< 400 px) e o "soSelecao" aproxima quando nada coube; (2) `testP02_CamadaDeCotas`: o "2D de hoje" ignora só os textos de detalhe que cederam (`data-cedeu`).
- **Validado:** família de cotas/avisos/botões (9 testes) em 1366/430/375; `testP02_Camada` também em 1024×1366.

## CHECAGEM-COTAS · a linha da camada 📐 riscava texto do 2D (checagem geral do Chefe 02/12/2026, print da parede do fundo em 375) — Claude 3
- **Erro:** além do número, a LINHA de uma cota da camada 📐 atravessava texto do desenho (ex.: "1880 até o teto", dataq; "1880/100/390" na sonda, sel 0 a 1366).
- **Reproduzir:** demoScene, parede do fundo, base selecionada, 1366; `__d2Sonda` com e sem `#cotas2`: riscados 4 com a camada × 3 sem.
- **Causa:** o `bate()` do draw2 só olhava o retângulo do número; as linhas da cota não eram conferidas contra o miolo dos textos já no desenho.
- **Correção (editor.html, draw2):** `cruzaBase_(g)` = linhas da cota (Liang–Barsky) cruzando o miolo de texto da base (> 4 px). Entra nos dois `bate()` (procura outra posição); no passo de ceder, o texto de detalhe cruzado entra na lista de bloqueio. Nada de medida/peça muda.
- **Teste:** `testCOLADOS_` ganhou "textos do 2D riscados pela camada 0". Falha antes (28ebcb52 + aaa9e8bf: 1), passa depois nas 6 larguras. Família: testCOLADOS/LARGURA60 (6 larguras) e P02/P03/Cota/PuxadorBola/AVISO2D/COTABTN/AUDGRAF a 1366/430/375: 9/9 cada.
- **Ficou (não é da camada):** colados outro×outro ("cuba"~"fundo · frente"), dataq×outro, miúdos < 9 px, linha própria do "1880 até o teto" passando no texto (dataq) e rótulos da planta → Claude 6 / sem dono.
- **Evidência:** `engenharia/evidencias/checagem_cotas_0212/` (antes/depois 1366 e 375). Não verificado em aparelho.
## TXT-MIN · textos do 2D fora da camada 📐 miúdos, colados e riscados (Chefe 02/12, varredura do Claude 8) — Claude 6
- **Erro:** os textos do desenho 2D fora da camada (cotas `data-q` e os outros: totais, pedra, cuba, setas ←/→, vão livre, fundo/frente) encolhiam com o desenho: 3 a 7 px na tela em 800×1280, 430 e 375. Em 1366/1280, "cuba" e "fundo/frente" ficavam colados (< 3 px) ou riscados por linha de outra cota.
- **Reproduzir:** cozinha de exemplo (demoScene) ou 1 Balcão 2 portas, com e sem seleção, em 800×1280/430/375. Medir o tamanho na tela (`font-size × getScreenCTM`).
- **Causa:** só a camada tinha tamanho mínimo na tela (fonte na unidade da tela). Os textos de hoje ficam na unidade do desenho e não tinham piso nem conferência de distância/linha depois do draw.
- **Correção (`editor.html`, bloco TXT-MIN no fim):** `window.__txtMin` roda no fim do draw e no zoom (setVB):
  1. texto < 9 px passa para 9 px;
  2. refaz os desvios de aviso/parede/cota do topo;
  3. texto que fica em cima de outro, colado, riscado por linha (de outro grupo, ou tracinho que atravessa), embaixo de botão/selo, em cima da trena ou fora do desenho anda pro lugar livre mais perto (sem ir pra cima de móvel). A marca é `data-tmin-mov`, não `data-desviou`;
  4. sem lugar, o texto ampliado some (`display:none`, reaparece no zoom). A largura (mw/W) e o aviso ⚠ nunca somem: voltam ao tamanho de hoje;
  4b. prioridade única (Chefe 02/12, combinada com o Claude 3): medida do módulo > posição > vãos > totais > detalhe. O detalhe (cuba, fundo · frente, setas ←/→, pedra) leva `data-det="1"`, anda primeiro e, quando um texto mais forte não tem lugar, cede (some com `data-cedeu`, volta ao aproximar);
  5. a camada fica fora da conta (regra P02: o 2D de hoje é o mesmo com ela ligada ou desligada). Se algo mudou, a camada refaz contra os textos novos.
  Na camada (`draw2`, combinado com o Claude 3): a largura mw/W não fica cortada ao meio por linha horizontal de fora, e a linha da camada não passa pelo meio da largura de hoje. Estender a todos os números/textos derruba a P02 em 375 (113 e 174 cotas, em vez de mais de 200), por isso ficou só na largura.
- **Teste:** `testTXTMIN_TextoDo2DLegivelSemColarSemRiscarComESemSelecao`. Falha no 699c6309 e passa depois em 1366×768, 1280×800, 1024×1366, 800×1280, 430 e 375. A família (P02_Camada, AUDGRAF, AVISO2D, DesenhoSemTextoEmCimaDeTexto e outros) foi rodada em 1366/430/375.
- **Desempenho:** em 375 (demoScene) o draw vai de ~10 ms para ~25 ms (passe + camada refeita). No zoom, o passe custa ~7 ms.
- **Pendências (Claude 3):** tracinhos da camada sobre texto de hoje ampliado ("← 1255", "980 →" na cozinha 800×1280); número da camada encostado em texto de hoje (ex.: "740" × "total 3060"); colados/riscados camada × camada.
- **Prints:** `engenharia/evidencias/txt_min/` (antes/depois, 800×1280 e 1280×800).

## CHECAGEM-2D · resto do print do Adauto: data-q × outro, outro × outro e rótulos da planta (Chefe 02/12/2026, passado ao Claude 3) — Claude 3
- **Erro:** na cozinha de exemplo, o "1030 com tamponamento" (verde) ficava colado no "970" do vão (sel 6, 1366). Na planta 2D, "Sup. 1000" ficava em cima do "Canto 900" e colado no "1200"/"600" e no "porta articulada", os rótulos tinham 4 a 6 px (430/375) e a dica do rodapé era cortada na borda. Medido com a sonda do Claude 8 na versão 069d9c44: 59 achados no total das 4 cenas a 375.
- **Causa:**
  - Frente: o passe TXT-MIN (Claude 6, juntado aqui de 9da2a0ad) só tinha 3 níveis (detalhe/total/resto) e só fazia ceder o detalhe. Vão e largura empatavam, e nenhum dos dois cedia. Além disso, o "1030" também é cruzado pela linha vermelha da posição, então nunca ficava "livre" e o 970 voltava.
  - Planta: não tinha passe nenhum, porque o TXT-MIN sai quando PLV está ligado.
- **Correção (editor.html, só desenho):**
  - (1) `pri()` do TXT-MIN com a ordem inteira: módulo (mw/mh/W/H, "com tamponamento") > posição (mt/mb/ml/mr/mp/sT/sR) > vãos/resto > totais > detalhe.
  - (2) Sem lugar, cede quem é mais fraco (não só o detalhe). O mais fraco continua escondido mesmo se o mais forte segue ruim por outro motivo. A largura (mw/W) e o ⚠ nunca somem.
  - (3) Novo passe PLANTA-TXT (bloco próprio no fim do arquivo): mínimo de 9 px; o que bate anda pro lugar livre mais perto; sem lugar, o mais fraco some (detalhe < "Sup." < rótulo de baixo). Parede/piso nunca somem. O zoom refaz, e quem cedeu volta ao aproximar. A dica do rodapé encolhe até caber (≥ 9 px).
  - (4) No bate da camada saíram `corta`/`riscaW` (Claude 6, combinado com ele), porque o `risca_`/`cruzaBase_` já cobre os dois casos.
- **Teste:** `testCHECAGEM2D_ParedeEPlantaDoAdauto…`. Falha antes (069d9c44: 59 achados a 375). Passa depois nas 6 larguras. Família a 1366/430/375: P02/P03/Cota/PuxadorBola/AVISO2D/COTABTN/AUDGRAF/Planta/PLANTA/TextoEmCima/COLADOS/LARGURA60/TXTMIN, 27/27 a 1366 e 430; a 375 passam 26/27.
- **Pendência (decisão do Chefe):** a P02 a 375 dá 176 números da camada (espera "mais de 200"). É a soma TXT-MIN (textos ≥ 9 px) + folga de 3 px. Cada um sozinho passa: sem o passe TXT-MIN, passa; só sem o cruzaBase_, 190. O que não cabe aparece ao aproximar. Não mexi na expectativa.
- **Ainda visível no print e não medido pela sonda:** "970" (vão) encostado na linha vermelha do "865"; bolinha azul de seleção sobre "vão livre 970 × 720"; "pedra 1 · 2735" sobre a borda do módulo. A dica do rodapé da planta fica escondida em tela estreita (não cabe a 9 px).
- **Evidência:** `engenharia/evidencias/checagem_cotas_0212b/` (antes/depois, parede sel 6 e planta, 375 e 1366). Não verificado em aparelho.

## P02-375 / CEDEU-ZOOM / HOJE-COM-CAMADA / DICA-PLANTA (Chefe 02/12/2026, opção A da P02) — Claude 3
- **P02 a 375:** expectativa mudada pela decisão do Chefe (ver DECISOES_TECNICAS).
  - Larga: "mais de 200".
  - Estreita: piso 176, e cada número que não coube volta ao aproximar. A prova faz zoom centrado nele, depois no módulo, depois varre a parede.
  - A camada guarda o que quis pôr em `G.__pedidas` (só leitura).
- **Erros comprovados no caminho:**
  - (1) **HOJE-COM-CAMADA:** a 375 o "2D de hoje mudou 2" (demoScene e demoCores). A camada escondia um texto de detalhe antes do passe TXT-MIN, e o passe arrumava os outros textos sem ele. O 2D de hoje ficava diferente com a camada ligada e desligada. Fora isso, o navegador reescrevia o `style` ("cursor: pointer;").
    - Correção: durante o passe TXT-MIN, o texto que cedeu conta como presente. O texto que cede guarda o `style` original em `data-cedeu-st`, e a P02 o devolve letra por letra.
  - (2) **CEDEU-ZOOM:** o texto que cedeu pra camada não voltava com zoom/arrasto sem redesenho, porque o draw2 não restaurava. Agora restaura no início de cada draw2.
  - (3) **AMB-740:** a cota de posição "até o móvel de cima" (740) nunca cabia a 375, nem com zoom, porque a linha dela cruza o "total 3060". Pela prioridade única, total e detalhe cedem pra ela.
  - (4) **DICA-PLANTA:** a dica do rodapé da planta não some mais. A 9 px ela quebra em linhas (nos " · ") e sobe o que precisa. A 375 ficou em 4 linhas.
- **Testes:**
  - `testP02_` na versão nova falha no 33558849: "2D de hoje mudou 2" e sem prova de zoom.
  - `testCHECAGEM2D_` exige a dica visível; falha no 33558849 com "dica sumiu".
  - CHECAGEM2D/COLADOS/LARGURA60/TXTMIN: 6 larguras, 4/4 em cada.
  - Família P02/P03/Cota/PuxadorBola/AVISO2D/COTABTN/AUDGRAF/Planta/PLANTA/TextoEmCima a 1366/430/375: 24/24 em cada.
- **Listados, sem correção (outro mecanismo):**
  - "970" encostado na linha vermelha do "865": linha ao lado do texto, que nenhuma regra mede (só o miolo);
  - bolinha azul de seleção sobre "vão livre 970 × 720": alça de arrasto do editor, que não é texto nem cota.
- **Evidência:** `engenharia/evidencias/checagem_cotas_0212c/` (antes 33558849 × depois, planta e parede sel 6, 375).

## LARG-EMP · largura do módulo some com outro módulo empilhado em cima (Chefe 02/12/2026; guarda-roupa 4 vãos do Claude 4, a9ca8008) — Claude 3
- **Erro:** a 375 (sem mobile, 360 px úteis), testP02 no a9ca8008 deu "largura na tela 157 de 159". Na minha base 73d27777, com armário + "Maleiro (sobre o armário)" empilhado, o maleiro da esquerda (1608) ficava sem a largura dele.
- **Causa:**
  - Por fora: em cima tem o selo "Cotas em mm" e a "Parede 4000".
  - Por dentro: a 1ª linha fica a 3 px do selo; a 2ª atravessa a borda entre o maleiro e o armário.
  - Os textos que atrapalhavam ("cabideiro 785/778", total, nome da parede) não estavam na lista dos que cedem pra largura.
- **Correção (draw2, camada):**
  - (1) Pra largura do módulo, cedem também total, nome/medida da parede (W/H) e "cabideiro", além do detalhe. Voltam no próximo desenho/ao aproximar.
  - (2) Duas posições alternativas novas, POR ÚLTIMO (o que já cabia não muda): meia linha abaixo da 1ª e o meio da altura do módulo.
- **Teste:** `testLARGEMP_…`: armário + maleiro empilhado (larguras 1608/1592) e os guarda-roupas de 4 vãos do catálogo; cada módulo tem a largura dele na tela.
  - Falha antes: 73d27777, módulo 2.
  - Passa nas 6 larguras.
  - No merge local com a9ca8008: testP02 e testLARGEMP passam a 1366/430/375.
  - Família P02/P03/Cota/PuxadorBola/AVISO2D/COTABTN/AUDGRAF/Planta/PLANTA/TextoEmCima: 24/24 a 1366/430/375.

## COTA-BOTAO (Chefe 02/12, cotas do 2D escondidas atrás dos botões em 430/375; a camada #cotas2 é do Claude 3) — Claude 6
- **Erro:** cotas data-q mr, ml, mt e mw, e o "⚠ pé-direito não medido", ficavam EMBAIXO dos botões que ficam por cima do desenho (🔓 lockAll, 🗑 delMod, 🧮 cutc, "Cotas em mm" untag).
  - Catálogo + 3 demos: 23 casos em 430 e 46 em 375. Em 1366, 0.
- **Causa:** o desvio do AVISO-2D só olhava os textos com ⚠. As cotas comuns nunca saíam do lugar. O ⚠ do guarda-roupa largo em 430 passava da borda do desenho e não achava lugar na linha.
- **Correção (só desenho):**
  - o desvio pega também a cota mr/ml/mt/mw que está embaixo de botão; as que estão visíveis não mexem;
  - sem lugar na linha, procura em anéis o lugar livre mais perto, dentro do desenho;
  - cota mw desviada guarda a folga de 8/3 px do móvel (a regra do item 2 da auditoria).
- **Teste:** testCOTABTN_CotaDo2DNaoFicaEmbaixoDeBotaoNoCatalogoEDemos. Falha em f215cd8b (430 e 375) e passa depois.
- **Família:** COTABTN, AVISO2D, AUDGRAF, TLAUTO, P02*, P02b, CAMPONUM, DigitarETocar, LARGURAESQ.
  - 430: 13/13.
  - 375: 12/13 antes do ajuste do mw (AUDGRAF "2700" a menos de 8 px), e depois COTABTN, AUDGRAF e AVISO2D verdes.
  - 1366: 12/13, só ParedeEsquerdaAviso, que já falha nesta máquina.

## AVISO-PD · "⚠ pé-direito não medido" a < 8 px do móvel (auditoria gráfica 430, Chefe 02/12/2026; combinado com o Claude 6) — Claude 3
- **Erro (varredura do catálogo, cada modelo sozinho, escolhido e não escolhido, no f0c38f63):** 7 avisos em 430 e 12 em 375 a menos de 8 px (em cima/embaixo) ou 3 px (dos lados) de um traço do móvel, quase todos guarda-roupas e rack escolhidos.
- **Causa:** o `avisoDesvia` do Claude 6 já tira o aviso de baixo dos botões, mas a folga do móvel (`mwF_`) só valia pra cota de largura (data-q mw).
- **Correção:** a mesma folga vale pro `data-q="mt"` com ⚠. Uma linha no critério do Claude 6, sem segunda lógica.
- **Teste:** `testAVISOPD_*` (catálogo inteiro). Falha no f0c38f63 (430: 7) e passa. testAVISO2D, testCOTABTN e testAUDGRAF seguem passando em 1366, 430x900x3 e 375.

## RAMO-UNICO-COTAS · COTA-BOTAO (f0c38f63) + AVISO-PD (6a13466d) juntos no ramo de cotas (Chefe 02/12/2026) — Claude 3
- **O que entrou:** merge do 6a13466d (que já contém o f0c38f63). Sem conflito no editor.html. No Swift os testes dos dois lados ficaram (testCOTABTN, testAVISOPD, testTXTMIN…).
- **Uma lógica por desvio (§4):**
  - Cota de distância/largura (mr/ml/mt/mw) e ⚠ embaixo de botão: COTA-BOTAO (`__avisoDesvia`). O TXT-MIN chama essa função antes do passe dele e trata o que ela moveu como fixo (`data-desviou`).
  - O resto dos textos embaixo de botão (e os botões que o COTA-BOTAO não lista, ex.: "cutc" a 1366): TXT-MIN.
  - Tentei tirar a checagem de botão do TXT-MIN pras mr/ml/mt/mw: o testCOTABTN quebrou a 1366 ("300 até o teto" × cutc). Ficou como está: a divisão é por texto, não há duas lógicas no mesmo texto.
- **Erro comprovado no merge:** testAUDGRAF a 375, demoCloset mód 0: a largura de hoje "2700", desviada pelo COTA-BOTAO, caía em cima da linha da largura da parede.
  - Correção: o `livre()` do COTA-BOTAO recusa lugar com linha deitada de fora no meio da largura (24%/20%, a régua do AUDGRAF).
  - Também: se os desvios mexem em algum texto, o TXT-MIN avisa e a camada refaz.
- **Testes:** família P02/P03/Cota/PuxadorBola/AVISO*/COTABTN/AUDGRAF/Planta/PLANTA/TextoEmCima/CHECAGEM2D/COLADOS/LARGURA60/TXTMIN/LARGEMP/PeDireito.
  - 1366: 32/32.
  - 430: 32/32.
  - 375: 31/32. A P02 dá "cotas 174" e o piso é 176.
- **Pendente (decisão do Chefe):** com o COTA-BOTAO, as cotas de hoje que ficavam embaixo dos botões voltam pra tela e ocupam lugar. A 375 a camada põe 174 (eram 176), e as 46 que não couberam voltam ao aproximar. Não baixei o piso sem autorização.

## P02-375-OPCAO-B · os 2 números que faltavam a 375 depois do COTA-BOTAO (Chefe 02/12/2026, opção B, sem mexer no piso) — Claude 3
- **Medido (375, dpr 1), conjunto de cotas da camada antes (2fb257e8) × depois do merge (8da9147f):**
  - saíram "int|0|877.5" (Guarda-roupa 2 vãos), "int|0|1770" (Guarda-roupa porta de correr) e "int|0|2370" (Guarda-roupa correr 3 folhas);
  - entrou 1. Total: 176 → 174.
- **Causa:** o COTA-BOTAO trouxe a largura de hoje (ex.: "1800") de baixo do selo "Cotas em mm" pra dentro do desenho. O "vão livre N × 2270" desceu uma linha e ocupou o lugar alternativo da largura interna da camada (`mvH_`, só 2 linhas: acima e abaixo da linha da cota).
- **Correção (draw2):** mais lugares, testados por último, então o que já cabia não muda.
  - largura interna do vão: uma linha mais abaixo (`mvH_(…,2)`);
  - cota interna vertical: 2 linhas abaixo/acima.
- **Resultado:** 179 a 375 (piso 176, sem mexer), e as 3 voltaram.
- **Testes:**
  - P02/P03/Cota/PuxadorBola/AVISO*/COTABTN/AUDGRAF/Planta/PLANTA/TextoEmCima/CHECAGEM2D/COLADOS/LARGURA60/TXTMIN/LARGEMP/PeDireito: 32/32 a 1366, 430 e 375;
  - LARGEMP/CHECAGEM2D/COLADOS/LARGURA60/TXTMIN: 5/5 a 1280x800, 1024x1366 e 800x1280.

## REPROVA-2add9461 · P02_Referencia a 375 sem 'tamp' + achados da família nas 6 telas (Chefe/Code 1 02/12/2026) — Claude 3
- **Bisect, P02_Referencia a 375x667x2 com o teste atual:**
  - passa em 28ebcb52, 230f9c5e, 4ce1f28c e 069d9c44;
  - falha a partir de 38c448f3 (merge do TXT-MIN).
  - Não é a opção B. O "total 3060" a 9 px e as larguras 1000/970 do módulo ocupam o lugar do "N com tamponamento" na demoScene com filtro ext.
- **Feito:**
  - (1) O tamponamento faz cederem os textos de hoje mais fracos (total/detalhe/parede), nunca número da camada. Também tenta 1 e 2 linhas acima, por último.
  - (2) Todo lugar NOVO entra numa 2ª fase, depois de todos os números tentarem os lugares de antes: altN (LARG-EMP, opção B) e o tamponamento cedendo.
  - (3) `testLUGARNOVO_`: o mesmo 2D, a camada desenhada com e sem os lugares novos (`window.__cotasSemNovos`, só teste; `cotasDesenha` síncrono, sem módulo escolhido) e as perdas contadas por tipo.
    - Resultado: 0 nas 6 telas.
    - Falha na versão em que o tamponamento tirava número da camada: 1366 "int 4 · amb 1"; 375 "ext 19".
- **Erros comprovados na família, 6 telas:**
  - AUDGRAF a 1024x1366: desde 33558849 (eu tirei corta/riscaW do bate da camada), a linha da camada cortava o "1000" do mód 5. corta/riscaW voltaram ao bate.
  - AVISOPD a 800x1280: desde o merge 12f46b20 (TXT-MIN + AVISO-PD). O ⚠ que o TXT-MIN devolvia ao tamanho de hoje encolhia em volta da linha de base e chegava a menos de 8 px do móvel. Agora o AVISO-PD o põe de novo (dono único do ⚠).
- **Família de 33** (P02/P03/Cota/PuxadorBola/AVISO*/COTABTN/AUDGRAF/Planta/PLANTA/TextoEmCima/CHECAGEM2D/COLADOS/LARGURA60/TXTMIN/LARGEMP/PeDireito/LUGARNOVO):
  - 33/33 a 1366, 430x900x3, 1024x1366 e 800x1280;
  - 32/33 a 375x667x2 e 375x812x3: só o P02_Referencia (outroProjeto sem 'tamp').
- **Pendente, decisão do Chefe:** (A) o tamponamento (medida do módulo) passa à frente da largura interna "970" (vão), ou (B) o P02_Referencia em tela estreita aceita sem 'tamp', com prova de zoom.
- **Fechamento (opção A do Chefe):**
  - o lugar próprio do tamponamento fica reservado (com a folga de 3 px) até ele ser decidido na 2ª fase, nos dois modos do testLUGARNOVO;
  - largura interna e outros números procuram outro lugar e voltam ao aproximar (prova de zoom da P02).
  - P02_Referencia passa a 375 sem mudar expectativa.
  - Família de 33 nas 6 telas (1366, 430x900x3, 375x667x2, 375x812x3, 1024x1366x2, 800x1280), sem cache: 33/33 em cada.
## GR4-3D (reprovação do Code 1 ao 3c5d72db, 02/12: "o 3D não bate com o corte" no "Guarda-roupa 4 vãos" nascido em 4) — Claude 4
- **Reproduzido (Chromium, 3c5d72db/e59f6521):** testBateriaNovaCatalogo…CorteIgualAo3D ("Base inferior corte 1592×550 · 3D 1608×551"), testCatalogoInteiroMesmaPeca ("Prateleira interna#1 inventada"), testTamponamentoInvertidoNaoMudaTamanho ("réguas não trocaram"), testParedeEsquerdaMovelNovoCatalogoPrimeiroTerco (cat_3d 1, cat_medidas 1) e contagens de PEDESTALPONTAS, ToqueNoVao, P01, P02, Quadro3D.
- **Causa, separada em dois grupos:**
  - **Teste (premissa "1 modelo = 1 módulo"):** os testes do catálogo pegavam UM módulo (o último ou o `S.mods[0]`) e comparavam com as caixas do 3D de OUTRO índice (`'0:'`) ou do projeto inteiro. Com o modelo criando 4 módulos, o corte do maleiro (índice 3) era comparado com o 3D do módulo de baixo (índice 0) — daí "1592×550 · 3D 1608×551" e "Lateral corte 550×520 · 3D 1970". Conferido peça a peça por módulo: o 3D de cada módulo é igual ao partsOf/corte dele.
  - **App (2 defeitos reais, achados pela conferência do conjunto na parede esquerda):**
    1. **Corte do módulo da parede esquerda** (`cortesL` do modMax2700): na parede esquerda o módulo nasce espelhado no desenho (`espE`), mas o corte usava a regra da esquerda pra direita (depois da divisória): 1608 com os vãos 4+3 em vez do espelho (1592). Correção: módulo `espE` corta no espelho do corte (antes da divisória: ela vira a lateral do pedaço seguinte), em `cortesL`, no "Dividir em módulos" e no inverso exato no "Unir".
       - **Pré-existente? Não alcançável no app de hoje:** a divisão automática não age em módulo de parede lateral (`pode(m)` exclui `m.wing`), então no 748680c1 um módulo da parede esquerda nunca era cortado (conferido: balcão de 3075 na parede esquerda fica inteiro). Só apareceu porque o nascer em 4 chama `modDivideL` direto na criação. Não verificado: módulo com `espE` arrastado pra parede do fundo.
       - **Correção da correção (antes de integrar):** a 1ª versão usou `espLado` (espE ou o ↔ Espelhar/`espM`). O `espM` só troca o lado de dobradiça/puxador, não a geometria (a ordem das frentes no 3D é a mesma): com `espLado` a divisão automática de um balcão espelhado de 3075 passaria de 1591+1484 (como hoje) pra 1576+1499 — mudança errada. Voltou a ser só `espE`; o espM divide igual ao 748680c1 (no teste).
       - **Projetos salvos:** nada muda ao abrir. Módulo já dividido é salvo como módulos separados e o corte só acontece no momento da divisão; conferido: projeto do 748680c1 com um balcão espelhado já dividido abre no novo com as mesmas larguras (1591+1484) e o mesmo resultado que o próprio 748680c1 dá ao abrir (a única diferença ao abrir, `wing` undefined → 0, é a normalização de sempre e acontece igual no 748680c1).
    2. **Maleiro sem tamponamento na parede lateral:** eu copiava só `tl`/`tr` do módulo de baixo; as marcas (`tlAuto`, `tlM`, `tlW`, `tlA`…) ficavam as do maleiro recém-criado e o tamponamento sumia. Agora copia todas as chaves `t[lr]*` do módulo de baixo.
    3. (achado no mesmo teste) "Unir" bloqueava na parede lateral: eu tratei `m.wing` (parede esquerda/direita) como "asa do canto" e procurava o vizinho por um campo `wall` que não existe. Agora compara `wing` (mesma parede) e não bloqueia por ela.
- **Arquivos:** editor.html (`cortesL`/`cortesL0`, `corteDiv`, `grUnir`, `grUnirV`, wrapper do nascer em 4).
- **Família investigada:** a divisão automática (todo módulo > 2700 na parede esquerda ou com ↔ Espelhar), Dividir/Unir (lado a lado e vertical) em cada parede.
- **Testes:** os 9 testes do catálogo passam a conferir TODO módulo criado pelo modelo (com comentário datado; contagens mudadas com o motivo: 110 → 111 pedestal, 162 → 165 / 156 → 159 módulos, 709 → 716 peças com fita, 120 → 122 toques, 400 → 407 invertidos). O ToqueNoVao "caía" pra 50/117 porque olhava só o último módulo, agora o maleiro de 1 vão (sem editor por vãos); conferindo todos, 51 modelos e 122/122 toques. Novo: `testGRLIVRE_Corte3DIgualEmCadaEstadoEEspelhoNaParedeEsquerda` (3D × corte em cada estado: nascido em 4 no fundo/direita/esquerda, unido lado a lado, dividido de volta, unido na vertical; esquerda = espelho da direita).
- **Validação:** sonda `tools/sondas/geometria_3d_code1.js` (catálogo inteiro × 3 paredes): igual ao 748680c1 (414 casos; nada novo).
## PILHA-AVISO · REGRESSÃO do conferidor de medidas (aa454877): todo aviso estourava a pilha depois de tocar numa opção já escolhida (Chefe 02/12) — Claude 8
- **Quem achou:** Chefe, pela bateria da integração: `testNadaDeEnfeiteAbasDoModuloParte2TodoControleFazAlgumaCoisa` com `semFuncao` 2 a 3 (botões do Ripado "sem função") e `errs` 36 a 39. Bisect dele: 86e53122 ok · aa454877 falha. **Eu não tinha rodado os NadaDeEnfeite** na família do efeito-botoes-3.
- **Reproduzir (ponta ad9bc000):** Tamponamentos › tocar na espessura que já está escolhida; em seguida qualquer aviso do app lança `RangeError: Maximum call stack size exceeded` (12 de 12 no teste). Os 39 erros do NadaDeEnfeite são todos esse.
- **Causa comprovada:** `contaAbre`/`contaFecha` (bloco VALOR-CALADO) trocavam `window.toast` por um invólucro que chamava o original guardado numa variável compartilhada (`T0`). O "✓ Já está escolhido" (BOTAO-VAZIO) também embrulha o aviso e fica com o invólucro do conferidor por baixo, sem devolver. Ao fechar, o conferidor via que o aviso não era mais o dele e não devolvia; na abertura seguinte gravava `T0` = o invólucro de cima, que chama o invólucro antigo, que chama `T0`: laço sem fim. Não era o seletor dos botões pegando clique de outro.
- **Correção:** cada invólucro guarda o seu próprio original (fechado nele) e marca o que embrulha (`__vcOrig`); ao abrir, o conferidor desce até a função de verdade em vez de embrulhar invólucro. O do "Já está escolhido" ganhou a mesma marca, pra não empilhar uma camada a cada toque. Nenhum comportamento de tela mudou.
- **Teste:** dois casos novos no `testEFEITOBOTAO_…`: `pilha` (12 toques na opção já escolhida; depois de cada um, um aviso de outra parte do app chega; no máximo 3 camadas; projeto igual) e `ripado` (botões da aba Ripado não lançam erro, o conferidor não fala, módulos iguais). Falha na ad9bc000 (estouros 12, chegou 0 de 12) e passa depois.
- **Prevenção:** quem mexe em tratador global de clique ou troca `window.toast` inclui **todos os `testNadaDeEnfeite*`** na família (lição do Chefe).
- **Herdado:** o `claude/efeito-perguntas` usa o mesmo bloco; só entra rebaseado em cima desta correção.
## I18N-GRLIVRE · textos do guarda-roupa livre sem inglês/espanhol (Chefe 02/12) — Claude 8
- **Erro:** `testI18N_TextoVisivelDasTelas…` vermelho na ponta com 4 textos em português ("Módulo maior que a chapa", "Dividir sozinho ao passar de", "vira módulos de continuação", "como sempre"), vindos do GR-LIVRE (44534c12).
- **Levantamento:** o teste geral só abre a aba Estrutura de um módulo comum. Abrindo a seção "🧩 Guarda-roupa: módulos", a chave nas duas posições, o aviso de módulo maior que a chapa, as três prévias (Dividir, Unir lado a lado, Unir maleiro + baixo), os avisos de aplicar e os motivos de "não une", faltavam **50 pedaços** em cada idioma; mais **7** em textos de estados raros (maleiro com coisa dentro, "não deu", nomes do que "fica do módulo…"), conferidos pelo texto.
- **Correção:** 57 chaves em `i18n/en.json` e `i18n/es.json`. Só dicionários; o português e o editor não mudaram.
- **Teste:** `testI18N_GuardaRoupaLivreSecaoPreviasEMotivosTemTraducao` (8 telas + 13 motivos). Antes das chaves: 50 sem tradução em cada idioma; depois: 0. Os 4 testI18N + TEXTOINTERNO passam em 1366, 430 e 375.
- **Prevenção:** texto visível novo leva os `testI18N*` na família, e tela que o teste geral não abre ganha o seu estado no teste.
- **Não verificado:** a qualidade das traduções por alguém nativo (termos de marcenaria: "altillo", "top cabinet"); iOS e aparelho.

## CUT-FICA no WebKit · a peça do plano ainda pulava 23 px no iPhone grande e no iPad (Chefe 02/12, iOS CI 735) — Claude 7
- **Erro:** `testCUTFICA_PlanoMelhorRedesenhaSemTirarAPecaDeBaixoDoDedo` deu "23,23,23,24 px" no WebKit do iPhone grande e do iPad (no iphone375 e no Chromium passava).
- **Causa raiz:** o aviso `#cutopt` fica entre a lista e o plano. Ele troca de "⏳ Procurando o melhor aproveitamento… (pode rolar a tela)" (2 linhas) para "✓ Plano trocado…" (1 linha) DEPOIS que a âncora do CUT-FICA devolveu a rolagem. O plano sobe uma linha (23 px) e, com a peça do fim da lista no fim da rolagem, o navegador corrige o topo. O Chrome escondia isso pela ancoragem da rolagem (`overflow-anchor`); o Safari não tem. Em 375 as duas frases já ocupam 2 linhas, por isso passava.
- **Como reproduzir sem WebKit:** a mesma conferência com `overflow-anchor:none` no Chromium dá exatamente 23,23,23,23 px em 430x900x3 e 820x1180x2.
- **Correção (editor.html):** `cutBadge` guarda a âncora do meio da tela e a devolve depois de trocar o texto. Com a lista aberta, o aviso não encolhe (mínimo da altura de antes). Em `fim()`, o aviso novo do redesenho começa com o texto e a altura do antigo antes de devolver a rolagem. Nenhuma função saiu; nada do projeto muda.
- **Teste:** a conferência do testCUTFICA passa a rodar sem a ancoragem (como o TELAFICA), expectativa igual. Falha antes (23 px em 430 e 820) e passa depois em 1366, 430x900x3, 820x1180x2, 375x812x3 e 375x667x2.
- **Mesmo mecanismo:** outros avisos que trocam de texto no meio de lista rolável sem ancoragem ficam como risco a conferir no próximo iOS CI.
## 2TOQUES-NA-HORA · menu dos 2 toques só aparecia ~335 ms depois (auditoria de gestos do Claude 7, 01/12; decisão do Adauto "abrir na hora")
- **Antes:** do 2º soltar até o menu na tela, 334 a 340 ms, por causa de um `setTimeout` de 330 ms que existia para separar 2 de 4 toques. Na ponta, 3 toques a 80 ms deixavam o menu aberto.
- **Correção:** abre no 2º soltar (3 a 10 ms medidos em 5 larguras, dedo e caneta). O 3º toque fecha e o 4º trava. Ver `DECISOES_TECNICAS.md`.
- **Achado durante a correção:** abrindo na hora, o click do próprio 2º toque caía num item do menu sob o dedo em 1280, 430 e 375, e o vão virava porta de correr, tempero ou livre. Corrigido no mesmo commit: o click é engolido só quando é do mesmo toque e no mesmo ponto.
- **Teste:** `testDOISTOQUESNAHORA_MenuAbreAoSoltarETerceiroToqueSoFecha`. Falha na ponta 699c630 (não abre ao soltar; 3×80 deixa o menu aberto) e passa depois em 1366 e 375. Família de 2 toques/menus (117 testes) ok.

## ETIQ-LINHA · linha da etiqueta por cima do texto de outra etiqueta no plano de corte (iOS CI 736, iphone375, 02/12/2026)
- **Erro:** no guarda-roupa de 4 vãos (2 cabideiros + torre de gavetas), na chapa das réguas espaçadoras, a linha tracejada da etiqueta "#25 30×815" passava por cima do texto da etiqueta "#25 30×815 · Caixote" de outra régua. Falhavam testPlanoDeCorteLegivel…SegundoTerco e …SegundoTercoEmCm só no WebKit do iPhone 375 (métrica do texto AS 1.13 / DS 0.26).
- **Reproduzir:** Chromium 375x812x3 ou 375x667x2 com `window.__cpMet={AS:1.13,DS:0.26,ip:1,MU:0.87,MD:0.62}` (cpMet do log do CI), abrir o plano do guarda-roupa de 4 vãos.
- **Causa raiz:** `cpCallouts` põe as etiquetas uma a uma. A plaquinha nova desvia das já postas, e a linha que cruzaria o texto de outra etiqueta leva uma penalidade (`semTxt`). Quando não sobra lugar sem essa penalidade, a linha escolhida era desenhada no grupo da própria etiqueta, DEPOIS da etiqueta anterior, e ficava por cima do texto dela.
- **Correção:** só nesse caso, a linha vai numa camada desenhada antes de todas as etiquetas, e a plaquinha branca cobre o pedaço que passa embaixo. Lugar da etiqueta, da linha e o plano não mudam.
- **Conferido:** hash igual antes e depois em 142 cenas do catálogo × 2 métricas (Chromium e WebKit), 1048 chapas: sheetPlan, desenho sem as linhas e coordenadas das linhas.
- **Teste:** testETIQLINHA_LinhaDaEtiquetaNuncaPassaPorCimaDoTextoDeOutraEtiquetaComAMetricaDoIPhone (catálogo inteiro com a métrica do iPhone). Falha antes: 1 linha, no GR 4 vãos. Passa depois, em 375x812x3 e 375x667x2.
- **Outros módulos:** a regra é a mesma pra toda etiqueta do plano. O teste confere o catálogo inteiro.

## FILTROS-375 e LARGURA-WEBKIT (Chefe 02/12/2026; achado da bateria e iOS CI 735) — Claude 3
- **Filtros do testP02_Referencia a 375 no Chromium:** o assert "filtros" é string crua (#"…"#) e a ferramenta não confere. O valor real era {"ext":"ext","amb":"","todas":"ext,int"}.
  - Cena: Armário alto 2 portas 1000×1120; o teste aproxima com o chão a 92% da vista (área do 2D com 202 px de altura no Chromium a 375).
  - **ext sem tamp — ERRO COMPROVADO, corrigido:**
    - o lugar próprio do tamponamento está na tela, mas a largura "1000" fica 16 px abaixo e, com a folga de 3 px, encosta;
    - por dentro, "1060 com tamponamento" (133 px) não cabe num módulo de 120 px (borda);
    - a 2ª fase recusava lugar "sem ninguém no caminho" (achava que já tinha sido tentado), então o "só o número" e os lugares acima nunca valiam.
    - Correção: a 2ª fase aceita lugar livre, e o tamponamento sem lugar tenta só o número, pela regra de sempre (o verde já diz que é com tamponamento).
    - Agora ext = "ext,tamp" a 375x812x3 e 375x667x2.
  - **amb e tamp em "todas" — COMPORTAMENTO CORRETO pela geometria:**
    - a cota "até o teto" (1580) vai do topo do armário ao teto; com esse zoom o número fica fora da área visível (fora da tela), e descendo a vista 40 px ainda não cabe;
    - em "todas", as internas (vão) ocupam os lugares por dentro, e por prioridade o vão vem antes do total com tamponamento;
    - aparece ao arrastar a vista; a 1366 aparece; no iOS (WKWebView 430×900) a área do 2D é mais alta.
    - Não mexi na expectativa.
- **Largura fora no WebKit (iOS CI 735, f013a090, iPhone 17 Pro Max e iPad Pro 13; P02: "largura na tela 154 (sem: demoScene, demoCores)"):**
  - O WKWebView do teste é sempre 430×900 (EditorWebKitTests linha 61). Muda só a densidade e a métrica do WebKit.
  - **NÃO REPRODUZ no Chromium** a 430×900 (dpr 2 e 3), nem com:
    - fonte de todo texto do 2D ×0,85 a ×1,3;
    - letter-spacing de 0,5 a 1,5 px;
    - caixa do texto 15% e 25% mais alta (a métrica do NOME-IPAD);
  - isso em f013a090 e em ad9bc000.
  - Folga do "cabe" (número × linha) ≥ 154%: não é essa regra.
  - Nas duas demos, as larguras 900/1200/600 dos módulos de baixo têm UM texto só na tela (o da camada). Se o WebKit tirar um deles, o módulo fica sem largura. Os aéreos de 1000 dividem o mesmo valor.
  - **Diagnóstico pro próximo iOS CI (só leitura, expectativa igual):** a camada guarda em G.__largFora por que tirou cada largura (fora da tela, mais largo que a linha, borda, riscado, linha risca texto, texto X, botão/selo/trena, número Y). A P02, quando falta largura, escreve "demo mód N largura [caixa, altura e motivo] tela L×A dpr". Conferido forçando a saída do 600 no Chromium.
- **Testes:** família de 35 (cotas + VAOSTOQUE) a 1366, 430x900x3 e 375x667x2: 35/35. Família de 35 a 6 telas antes do diagnóstico: 35/35. Estrutura do Swift: 846 testes, 0 erros.
## SETINHA-PAREDES · "🧱 Paredes (modo fácil)" nos Ajustes piscava aberta depois de fechar (Chefe 02/12, iOS CI 735) — Claude 7
- **Erro:** `testSetinhaDoTituloDaSecaoFechaEAbreEmTodasAsAbas` caiu 1× no iPhone grande: "Ajustes · 🧱 Paredes (modo fácil) não fechou".
- **Causa raiz:** a seção fica em ⚙ Ajustes › Paredes da obra (`#cfgobra`). Todo clique dentro de `#cfgobra` agenda `reObra` em 60 ms, que reescreve o `innerHTML` com as seções abertas. O fechado só voltava na tarefa seguinte (o vigia das seções: MutationObserver → setTimeout 0 → `aplica`). Nessa janela a seção que a pessoa fechou aparecia aberta. Com a CPU lenta o próprio clique passa de 10 ms, o `reObra` dispara antes da espera de 50 ms do teste e o teste lê dentro da janela. O estado final sempre ficou certo (fechada aos 300 ms).
- **Correção (editor.html, `reObra`):** depois de reescrever, reaplica na hora o aberto/fechado das seções (`secAplica(b)`). Nada do teste nem das contagens mudou.
- **Teste:** `testSETINHAPAREDES_SecaoFechadaNosAjustesNaoPiscaAbertaNoRedesenho` lê o estado no instante do redesenho (MutationObserver em `#cfgobra`). Falha na ponta 443a6f7 ("aberta no redesenho") e passa depois. Com CPU 4× mais lenta em 430x900x3, o teste antigo caiu 1 em 20 na ponta e 0 em 20 com a correção. Família das seções (13 testes) em 1366, 430x900x3 e 375x667x2: só a contagem 56/Estrutura 12 do gr-livre (já conhecida, Claude 4 atualizando).
- **Mesmo mecanismo:** outros redesenhos de janela (Clientes, Ajustes) que reescrevem seções passam pelo mesmo vigia; ficam como risco se tiverem atraso parecido.

## UNIDADE-COTAS e MEDIDASCACHE-TXTMIN (Chefe 02/12/2026; bateria completa do Claude 4 a 1366 na 413c52d2, desde o merge das cotas 6d6dc8ae) — Claude 3
- **testUNIDADE_CatalogoInteiroDesenhoSemMedidaEmMmNaTelaEmCm (mm e cm têm de mostrar as MESMAS cotas):**
  - Causa: a camada mede os números dela em mm (num()), mas os textos de medida do 2D de hoje já estão em cm, mais curtos. Em cm cabia um número a mais: na cozinha do teste, 86 textos em mm × 87 em cm, o "80" a mais.
  - O passe TXT-MIN também decidia com o texto da unidade: o "70" andava em mm e o "7" não andava em cm.
  - Correção (`window.__textoMM`): na camada (draw2), no passe TXT-MIN/COTA-BOTAO e no passe da planta, em cm os textos de medida do 2D voltam a mm só enquanto se decide, e voltam a cm no mesmo lugar no fim.
  - Não mudam: número que não é medida (#, módulos, °, %, L) e texto com tspan.
  - Na cena do teste: mm = cm = 86, mesma ordem e mesmo estado.
- **testMEDIDASCACHE_CamadaNaoMultiplicaAsContasEAbrirNaoFicaLento (partsOf a mais 44, limite 20):**
  - Causa, por exclusão: com o passe TXT-MIN desligado, dá 6. Depois de cada draw() o passe refaz a camada (cotasDesenha). A assinatura do cache das medidas (sigProj inclui todo o S) já mudou dentro do mesmo draw, então os 11 medidas() da camada erravam o cache.
  - Correção (cache por draw): a camada refeita pelo passe no mesmo draw reaproveita a conta por módulo (`window.__camadaMed`, só durante essa chamada).
  - Resultado: 44 → 6.

## CAMPONUM-ALVO · o toque no número do vão único não avisava mais a 430 (Code 2/Chefe 02/12/2026; desde o merge das cotas 6d6dc8ae) — Claude 3
- **Erro:** testCAMPONUM_MedidaEmbaixoDaAlcaAbreComToqueEArrastoContinua a 430x900x3 dava vaoUnico "calado:". O teste toca no meio do "970" do vão único do aéreo; o app tem que avisar de onde vem a largura.
- **Causa:** o "970" (data-q="vao|0", alvo de toque) tem 6 px na tela. O passe TXT-MIN aumenta pra 9 px e, sem lugar, esconde o texto ampliado (display:none). Escondido, o toque cai no fundo.
- **Correção (regra do Chefe: alvo de toque não some; se cede, o toque no lugar continua valendo):**
  - No TXT-MIN, alvo de toque (data-q) que não cabe a 9 px volta ao tamanho e ao lugar de hoje, mas TRANSPARENTE (opacity 0, data-tmin-op). Some da vista, e o toque nele vale. A largura (mw/W) e o ⚠ ficam como antes, visíveis.
  - Quando cede pra um mais forte, o alvo de toque também fica transparente em vez de display:none.
  - Na camada, texto com data-q não cede (nem pra largura, nem pra tamponamento, nem pra "até o teto").
  - Tudo volta no próximo passe/zoom.
- **Testes:** testCAMPONUM, LARGEMP, CHECAGEM2D, TXTMIN e P02_Camada a 1366, 430x900x3, 375x812x3 e 375x667x2: 6/6 em cada.
- **Ajuste (a8155fb0 → seguinte):** na família ampla, o texto transparente (opacity 0) ainda tinha tamanho e contava como texto em cima de texto. Falharam testDesenhoSemTextoEmCimaDeTexto (430, 375x667, 375x812) e testAUDGRAF (375x667, 375x812). Em 6720abc2 os dois passavam, então a causa era o opacity 0. Correção: o alvo que cede fica invisível e sem tamanho (font-size 0.1, opacity 0). Um retângulo transparente com o MESMO data-q entra no lugar e com o mesmo tamanho do texto, e o toque no lugar continua abrindo a medida. O retângulo sai e o texto volta no próximo passe/zoom. Nenhum teste foi mudado. Validado: DesenhoSemTexto, AUDGRAF, CAMPONUM, CHECAGEM2D, TXTMIN e LARGEMP, 7/7 em 1366, 430x900x3, 375x667x2 e 375x812x3.
- **Ajuste 2 (618405a8 → seguinte):** com data-q no retângulo, testPeDireitoNaoMedido (375x667, 375x812) leu `[data-q="mt"]` 2 vezes ("…|"). O retângulo passou a ter só data-tmin-alvo. `window.__qDe(n)` (data-q, ou o texto logo antes do retângulo) substitui `closest('[data-q]')` nos 3 pontos do toque, e as listas de "toque em alvo" ganharam [data-tmin-alvo]. Validado em 13 testes (DesenhoSemTexto, AUDGRAF, CAMPONUM, CHECAGEM2D, TXTMIN, LARGEMP, PeDireito, ToqueNoVao, TocarEmQualquerMedida, DigitarETocar): 13/13 em 1366, 430x900x3, 375x667x2 e 375x812x3.

## FITQ-VELHA e UNIDADE-TRENA · testUNIDADE_CatalogoInteiroDesenho falhava só a 375x812x3 ("palavras 84") (Chefe 02/12/2026; já falhava em 6720abc2) — Claude 3
- **Erro:** a varredura compara o desenho em mm e em cm texto a texto, e a 375x812x3 os dois saíam desalinhados (sala e livre).
- **Causa 1 (FITQ-VELHA, criação de módulo, sem relação com unidade):**
  - A pergunta "Não tem espaço livre pra esse módulo" (#fitq) da rodada em mm ficou aberta. Nem o loadState nem o arqueUnidade fecham essa pergunta, e isso está certo: nada fecha sozinho.
  - Na rodada em cm, o wrapper CANCELAR-TAMP do newTpl só olhava "#fitq visível". Por isso tratava a Torre forno + nicho (que cabia) como "não coube" e rodava o semCria: draw extra, autoTamp ligando o tamponamento direito do vizinho (3235) e o placeFree empurrando o novo de 4135 para 4165.
  - Prova: confineAll/placeFree com pilha completa; o estado antes da criação era idêntico nas duas unidades.
- **Causa 2 (UNIDADE-TRENA):** o __textoMM convertia os metros da trena ("1".."4", m/1000, iguais em mm e em cm) para "10".."40". O texto ficava mais largo e o TXT-MIN decidia diferente.
- **Correção:**
  - newTpl (FITQ-VELHA): a pergunta que já estava aberta antes da criação some só enquanto esta cria e volta igual se esta não abrir pergunta. Só pergunta aberta POR ESTA criação conta como "não coube".
  - trSvg: o texto dos metros ganhou data-unfixo, e o __textoMM não converte texto com data-unfixo.
- **Família investigada:** os outros pontos que leem #fitq usam _arr/_cola/_tpl da própria pergunta e não foram afetados. A sonda com os 7 ambientes do catálogo mostrou o projeto (mods, pedras, fr) idêntico em mm e em cm.
- **Testes:**
  - novo testFITQVELHA_PerguntaNaoCoubeAbertaDeAntesNaoMudaACriacaoSeguinte (ambiente livre, 8 itens do catálogo, com e sem pergunta velha);
  - antes (e24d0171): "igual" falha em 1366 e 375x812x3; depois: passa;
  - testUNIDADE_CatalogoInteiro passa em 375x812x3.
## 2TOQUES-JANELA · com a página ocupada, o 3º toque caía num item do menu e trocava a porta (Chefe 02/12, rodada de 41 testes a 430x900x3) — Claude 7
- **Erro:** `testDOISTOQUESNAHORA` deu "3×300: sem menu · solto · slide2" (esperado door2) com outra bateria rodando junto. O 3º toque a 300 ms acionou um item do menu aberto pelo 2º e mudou o projeto (§12). Isolado passava.
- **Causa raiz:** a guarda do 3º toque (pointerdown capturado fecha o menu e passa o toque pro desenho) valia só SEL.dt (350 ms) desde a abertura, medido quando o pointerdown é tratado. Com a página ocupada, o toque no ritmo de 300 ms é tratado depois de 350 ms; a guarda já tinha expirado e o toque caía no item que estava embaixo do dedo.
- **Correção (editor.html, guarda do pointerdown):** a guarda vale 2×SEL.dt = 700 ms desde a abertura (350 ms do ritmo dos toques + até 350 ms de atraso da página). Toque que começa no mesmo lugar (até SEL.dd = 40 px) nessa janela só fecha; item só aciona fora desse raio ou depois dela. Nada mais mudou (o click do próprio toque que abriu e o click depois de fechar continuam barrados como antes).
- **Teste:** `testDOISTOQUESJANELA_TerceiroToqueAtrasadoNuncaAcionaItem` atrasa o 3º toque de 250 a 600 ms (passo 50; 100 ms de margem pra borda de 700). Na ponta 413c52d troca a porta de 350 a 600 ms; com a correção nada muda nos 8 e o item tocado de propósito (door1) continua funcionando.
- **Medido depois (Chefe 02/12, decisão de manter 4935fbf + 931a11f nesta versão):**
  - Toque deliberado continua acionando: no mesmo ponto 750 e 900 ms depois de abrir, o item embaixo (slide) aciona (slide2); fora do raio (item a 119 px) 200 ms depois, aciona normal (door1).
  - `testDOISTOQUESNAHORA` "3×300" com o 931a11f: door2 em 7 de 7 (1 com outra bateria em paralelo, 6 com CPU 4× mais lenta).
- **Risco que fica (aparelho lento):** com CPU 4× mais lenta o 3º toque atrasado (teste novo) ainda troca a porta, quase sempre entre 550 e 600 ms, uma vez em 300 ms: a guarda conta pela hora em que a página trata o toque, não pela hora do dedo. A correção pelo instante do toque (`e.timeStamp` × `performance.now` da abertura) segue com o Claude 7 pra próxima versão, com teste que segura a página 400 ms e 0/20 com CPU 4× e 6×.
- **Já existia no publicado (antes do 4935fbf, fc87883):** o menu aparece ~330 ms depois do 2º toque, embaixo do dedo, sem guarda nenhuma pro toque seguinte. O mesmo teste do 3º toque atrasado, SEM CPU lenta, troca a porta em todos os passos de 350 a 600 ms. Com 4935fbf + 931a11f, em velocidade normal, não troca em nenhum de 250 a 600 ms.
## PALMAHOVER-TESTE · o dedo "não arrastava" com a caneta pairando só em algumas máquinas (Chefe 02/12, Code 2 a 375x667x2) — Claude 7
- **Erro:** `testPALMAHOVER_…` deu `lig_dedoArrastaComCanetaPairando` "parado" (esperado "andou") a 375x667x2 na máquina do Code 2; em outras passava.
- **Como reproduzir:** a mesma tela com CPU 4× mais lenta (`Emulation.setCPUThrottlingRate`): 3 de 3 "parado" na 413c52d.
- **Causa raiz (teste, não app):** o `arr()` do teste despachava o pointerdown no `<rect>` tocado e só depois conferia se ele estava dentro do `#svg`. Com a página lenta, o pointerdown redesenha o 2D na hora e o `<rect>` sai da página; o teste mandava mexer e soltar pro `<rect>` fora da página, e nenhum ouvinte do app via o soltar (comprovado: "up507@rect(fora da página)"). O app ficava com o dedo preso (`ptrs`, `drag` = pan). Na 2ª volta (palma ligada) o `pid` recomeça e o arrasto chegava como 2º dedo, ou seja, pinça: "parado". Navegador de verdade nunca manda evento pra nó fora da página, então não vale pro aparelho.
- **Correção (só teste):** se a peça tocada saiu da página, mexer e soltar vão pro desenho (`el.isConnected`), como o navegador faz. O que o teste exige não mudou.
- **Família:** o mesmo `arr()` estava em `testCANETATOQUE_…`, `testPALMACANETA_…` e nos dois `testTOQUEALCA_…`; corrigidos igual.
- **Teste:** PALMAHOVER com CPU 4× lenta a 375x667x2: 3 de 3 falhavam antes; depois passa 5 de 5 (e 3 de 3 na rodada da família). Família (5 testes) sem lentidão: 5/5 em 1366 e 430x900x3; a 375x667x2 só `testTOQUEALCA_EletroPainelEFornoNaoAndamComTremida` ("arrasto na alça muda a medida"), que falha igual antes e depois (já existia na 413c52d).
- **Não verificado / risco:** com CPU 4× lenta, `testCANETATOQUE_…` e `testTOQUEALCA_TremidaPinca…` oscilam nas duas versões (antes 2 de 6; depois 0 de 6 numa rodada e 1 queda de cada em outra). Não é desta correção; fica pra investigar.

## TOQUEALCA-TEXTO · a 375x667x2 o arrasto na alça da geladeira não mudava mais a medida (Code 2 / Chefe 02/12/2026; desde o merge das cotas 6d6dc8ae) — Claude 3
- **Erro:** testTOQUEALCA_EletroPainelEFornoNaoAndamComTremida, alcaGeladeiraArrasto ficava no valor do início ("geladeira 300/700 · painel 1500/700"). Passa em 481e6862 e falha de 6d6dc8ae em diante, só a 375x667x2.
- **Causa (sonda elementsFromPoint no centro da alça):** o passe TXT-MIN aumenta e move o texto "300 mm · parede" (data-tmin, data-tmin-mov, sem pointer-events none) para cima da alça [data-aph="w"] da geladeira. O pointerdown cai no texto, e a alça não recebe o gesto.
- **Correção (no toque, fora do bloco TXT-MIN, combinado com o Claude 6, que está otimizando o passe):**
  - Um listener de pointerdown em captura, registrado antes do CAMPO-NUM: se o alvo é um texto do #svg que não é alvo de toque (sem data-q/data-tmin-alvo via __qDe, sem data-qe/data-ed) e há uma alça embaixo (ALCA_ = data-h, data-aph, data-rph, data-trh, data-emh, data-plh, data-pxg), o evento é reenviado pra alça, como se o texto não estivesse ali.
  - O número de medida (data-q) continua com a regra da CAMPO-NUM e da VAOS-REC. Testei redirecionar ele também: o testTocarEmQualquerMedidaDoVaoEDigitar passou a abrir o vão vizinho (o primeiro data-q embaixo), e o toque duplo do vão mudaria. Por isso ficou de fora.
- **Testes:** testTOQUEALCA (já existia e falhava antes) passa nas 4 telas, junto com a família de toque/alça/vãos.

## TXT-PERF · o passe de texto do 2D deixava o desenho ~2× mais lento (Chefe 02/12, bloqueio da versão) — Claude 6
- **Erro:** desde as cotas (TXT-MIN e os desvios), "abrir a demo" a 430 foi de ~450 ms para ~900–1150 ms com a camada e ~720–820 ms sem ela (medido pelo Chefe e aqui).
- **Causa (perfil do Chromium):**
  - o passe TXT-MIN, no laço de posições candidatas, escrevia x/y e lia de novo as caixas de todos os textos: O(n²) leituras, cada uma com layout recalculado (~1,2 s a cada 3 aberturas);
  - o wrapper do draw refazia a camada 📐 depois de cada draw em que o passe mudava algo: 31× ao abrir a demo a 430 (~200 ms), mesmo com a camada já pendente para o fim da tarefa;
  - os desvios de aviso/parede/cota do topo rodavam de novo em todo passe.
- **Correção (só a maneira de rodar, mesmo resultado):**
  - caixas e estilos lidos uma vez por passe (RC/CS); a posição candidata é calculada por conta (translação × matriz da tela do pai, ou do próprio texto quando o giro não anda junto); só a posição final é escrita;
  - a camada só é refeita depois do passe se desenhou neste draw;
  - os desvios só rodam de novo se o passe ampliou texto ou desfez um passe anterior;
  - o filtro de texto desenhado usa a caixa guardada.
- **Mesmo resultado:** hash do SVG final (ids de hora normalizados) igual em 46 cenas isoladas (3 demos com e sem seleção + 20 modelos, camada on e off), a 1366 e a 430. Duas cenas a 430 (demoSala/demoCloset selecionadas) já variam entre rodadas na própria base.
- **Tempo** ("abrir a demo", 430×900×3, mediana de 5, versões alternadas na mesma máquina):

| versão | com a camada | sem a camada |
|---|---|---|
| 481e6862 (antes das cotas) | 446–492 ms | 451–459 ms |
| 7f3c8def (base) | 842–1156 ms | 719–821 ms |
| este commit | 556–663 ms | 505–688 ms |
## 2TOQUES-RITMO · testDOISTOQUESNAHORA "4×300" oscilava isolado (Chefe 02/12, rodada do LED-ALCA) — Claude 7
- **Erro:** isolado, a 430x900x3, sem carga: "4×300" deu "menu · solto · door2" (esperado "sem menu · travado · door2") em 2 de 8 na ponta a8155fb, e 1 vez "sem menu · solto · slide2" (o projeto mudou). Com o 931a11f (guarda de 700 ms): 1 de 8, só "menu · solto", porta certa.
- **Causa:** duas. (a) App: o 3º toque tratado depois de 350 ms caía num item (slide2); é o que o 931a11f corrige. (b) Teste: ele esperava `W(g)` DEPOIS de cada toque terminar; o intervalo real entre os encostares era g + o tempo de tratar o toque anterior (redesenho) e passava do SEL.dt (350 ms), então o ritmo de "300 ms" virava toques novos e o menu reabria.
- **Correção (só teste):** o ritmo é contado do começo de cada toque (o k-ésimo toque encosta em k×g ms). O que o teste exige não mudou.
- **Validação:** casos 3×/4× × 80/150/300 separados, 8× cada, isolado a 430x900x3: 8/8 na ponta a8155fb e 8/8 com o 931a11f. testDOISTOQUESNAHORA 3× em 1366, 430x900x3, 375x812x3 e 375x667x2: 12/12.
- **Fica:** em aparelho lento o ritmo do dedo continua contado pela hora em que a página trata o toque (tapCount e a guarda); a correção pela hora do encostar segue pra próxima versão.

## CUTFICA-1PX · sobra de 1 px na peça do fim do plano depois do redesenho do plano melhor (iOS CI 738, iPhone grande e iPad, 02/12/2026)
- **Erro:** o testCUTFICA_PlanoMelhorRedesenhaSemTirarAPecaDeBaixoDoDedo dava "0,0,0,1 px" no WebKit. O c11c0064 já segurava a peça no lugar, mas sobrava 1 px na 4ª cena.
- **Reproduzir:** no Chromium a 430x900x3, com a atribuição de scrollTop cortando a fração como no WebKit. Dá exatamente "0,0,0,1 px". Sem o corte, passa.
- **Causa raiz:** `cutAncoraVolta` fazia `sc.scrollTop += delta`. O delta é fracionário, porque as alturas de texto e do aviso não são inteiras. O WebKit não guarda rolagem fracionária e corta a fração (0,6 px não anda nada). O Chrome guarda a fração, por isso não aparecia.
- **Correção:** o alvo vai arredondado pro inteiro mais perto, `sc.scrollTop = Math.round(sc.scrollTop + delta)`. Sobra no máximo meio pixel. Só o cutAncoraVolta mudou; quem chama (fim do plano melhor e cutBadge) ficou igual.
- **Teste:** testCUTFICA1PX_RolagemSemFracaoComoNoWebKitNaoTiraAPecaDeBaixoDoDedo, o mesmo cenário com a rolagem sem fração. Falha antes a 430x900x3 ("0,0,0,1 px") e passa depois. Com a rolagem arredondando em vez de cortar, também passa a 430x900x3, 1024x1366x2 e 375x812x3. O testCUTFICA original não mudou.
## UNIDADE-DESVIOS · testUNIDADE_CatalogoInteiroDesenho ainda falhava a 375x812x3 na bateria ("palavras 204"; o Chefe viu no 7f3c8def) — Claude 3
- **Por que a minha sonda não pegava:** a bateria emula a tela com mobile=false, e a sonda usava mobile=true. Com MOB=0 a sonda reproduz.
- **Causas (comprovadas por sonda, comparando o que cada passe recebe em mm e em cm):**
  1. O wrapper de draw do AVISO-PD/COTA-BOTAO chamava desvia(), desviaCotaTopo() e desviaParede() fora da conversão para mm. Em cm, o "Parede 500" e a largura "80" (texto mais curto) iam para outro lugar (x 388 contra 419/326; y 29 contra 13), e a camada decidia diferente (cozinha: tamp 930 e 870 em módulos trocados, mais um número em cm).
  2. O __textoMM pulava os números da camada (#cotas2). O TXT-MIN e os desvios, que rodam depois da camada, mediam as colisões com os números em cm.
  3. O __textoMM não aguentava chamada aninhada: a 2ª conversão multiplicaria de novo o texto já em mm. Agora só a chamada de fora converte e devolve; a de dentro só pega texto novo (ex.: camada refeita no meio do passe).
  4. O selo "Cotas em mm/cm" (#untag, absoluto, por cima do desenho) é obstáculo para o desviaParede e o COTA-BOTAO, e "mm" é mais largo que "cm" (86,88 contra 86,31 px). No livre, o "Parede 5000" cedia de um jeito em mm e de outro em cm.
- **Correção:** (1) os três desvios desse wrapper rodam dentro de __textoMM(svg); (2) e (3) o __textoMM converte também a camada, com uma devolução só por passe de fora, e a camada refeita dentro de um passe volta para mm até ele acabar; (4) a unidade no selo é um span de largura mínima 2em: o selo tem 89,06 px nas duas unidades e o texto continua "Cotas em mm/cm".
- **Testes:**
  - testUNIDADE_CatalogoInteiroDesenho: antes (ccdc6fe1) falha com 204 em 375x812x3 no runner; depois passa.
  - Sonda MOB=0 nos 7 ambientes: desenho igual em mm e em cm.
- **Teste:** testCUTFICA1PX_RolagemSemFracaoComoNoWebKitNaoTiraAPecaDeBaixoDoDedo, o mesmo cenário com a rolagem sem fração.
- **Teste reforçado (Code 2 auditou: em outra máquina o cenário dava deslocamento inteiro e o teste passava antes):** o redesenho ganha 0,6 px em cima da lista, como um aviso de 23,6 px no WebKit, e a fração não depende mais da fonte da máquina. Antes falha em 430x900x3, 1366 e 820x1180x2 ("1,1,1,x px"); depois passa. Falha antes a 430x900x3 ("0,0,0,1 px") e passa depois. Com a rolagem arredondando em vez de cortar, também passa a 430x900x3, 1024x1366x2 e 375x812x3. O testCUTFICA original não mudou.

## LARG-ULTIMO · a largura do módulo podia sair quando nenhum lugar "cabia" (Chefe 02/12/2026; iOS CI 735 no WebKit) — Claude 3
- **Antes:** no draw2, na 2ª fase da camada (pendFn_), a largura sem lugar fazia `c.g.remove()`.
- **Agora:** sem lugar, a largura vai pro lugar padrão dela, ou pra 1ª linha por dentro se o padrão estiver fora da tela.
  - Só vale lugar LIMPO: sem linha no número e sem borda (a regra do testAUDGRAF).
  - Ali cedem os números da camada que não são largura e os textos de detalhe/total/parede/cabideiro.
  - Sem lugar limpo, fica como antes.
  - A 1ª versão sem essa condição riscava o "1592" do maleiro do GR 4 vãos a 1366 (testAUDGRAF).
- **Teste:** `testLARGULTIMO_`. A chave só de teste `window.__cotasSemLugar` tira todos os lugares das larguras. Cada módulo inteiro na tela, que a camada quis medir, tem a largura dele.
  - Sem a correção: 126 sem largura (430x900x3).
  - Com: 0 a 1366 (149), 430 (126) e 375x667 (31).
## SECFICA-TELAFICA · recolher/abrir seção tirava o título de baixo do dedo no WebKit grande (Chefe 02/12, iOS 738) — Claude 7
- **Erro:** `testSECFICA_RecolherOuAbrirSecaoNaoTiraOTituloDeBaixoDoDedo` no iPhone grande e no iPad: "mód 0 aba 1 2→3: 0/-100/0/0 ; … aba 2 0→1: -41/-141/0/0". O título da seção pulava 100–141 px.
- **Reprodução sem WebKit:** a mesma conferência no Chromium com `overflow-anchor:none` a 430x932x3: "-105 … -111 px".
- **Causa raiz:** o SEC-FICA (`fica`) ajusta a rolagem direto (`scrollTop`) pra manter o título embaixo do dedo. Até 1,2 s depois de um `panel()`, o ResizeObserver do TELA-FICA (Claude 7, 02/12) chamava `segura` com a rolagem do começo do gesto e, se a rolagem tinha ficado menor, devolvia → o título pulava. O TELA-FICA só reconhecia como "de propósito" o `scrollIntoView`/`scrollTo`/`scrollBy`. No Chrome 158 a ancoragem escondia. Vale pro aparelho: trocar de aba e logo recolher uma seção.
- **Correção (editor.html):** o TELA-FICA expõe `telaFicaPropria()` (marca a rolagem como de propósito e solta o alvo); o `fica` chama antes de mexer na rolagem. Nenhuma função saiu.
- **Teste:** a conferência do testSECFICA passa a rodar sem a ancoragem (como o TELAFICA e o CUTFICA), expectativa igual. Antes (evo-claude6-txtperf-v2): falha a 430x932x3. Depois: família de seções/tela (13: SECFICA|SECGRUPO|TELAFICA|Setinha|Secao) 13/13 em 800x1280x2 e 430x932x3.
- **Mesmo mecanismo:** qualquer outro código que mexe em `scrollTop` de propósito até 1,2 s depois de um `panel()` é desfeito pelo TELA-FICA se encolher a rolagem; quem fizer isso deve chamar `telaFicaPropria()`.

## SELO-I18N — selo "Cotas em mm/cm" do 2D ficava em português no inglês e no espanhol (02/12/2026)
- **Erro:** em EN/ES o selo do topo do 2D aparecia "Cotas em mm" em português.
- **Como reproduzir:** bateria completa a 1366, `testI18N_TextoVisivelDasTelasTemTraducaoEmInglesEEspanhol` → semEn 1, semEs 1, "[topo] Cotas em" (Code 2, isolado, determinístico).
- **Causa raiz:** o UNIDADE-SELO (217568a9) passou o selo para `Cotas em <span>mm</span>` (mesma largura em mm e cm); o texto virou dois pedaços e o dicionário só tinha a frase inteira "Cotas em mm".
- **Correção:** chave "Cotas em" em `i18n/en.json` ("Dimensions in") e `i18n/es.json` ("Cotas en"). Editor sem mudança; a chave antiga fica.
- **Família:** rodei I18N, TEXTOINTERNO e UNIDADE a 1366: 11/11.
- **Lição:** texto novo ou texto partido em pedaços → rodar testI18N_* antes do SHA (regra de família que já existia; não foi rodada no 217568a9).

## LARG-WEBKIT · iOS 742 (dfb7461a): largura do mód 1 (1200) e do mód 2 (600) da demoScene/demoCores fora da tela, mesmo com o LARG-ULTIMO (Chefe 02/12/2026) — Claude 3
- **Erro (iPhone grande e iPad, 2 vezes cada):** testLARGULTIMO "sem a largura 4", testLARGURA60 "sem a largura na tela 4" e testP02 "155/159". O motivo no P02 é "borda do móvel + texto cuba + texto fundo", no lugar padrão @162,459 (h13.3).
- **Causa (pelo código e pelo diagnóstico do P02; não reproduz no Chromium, nem trocando a fonte da camada):**
  - O testLARGULTIMO confere logo depois do cotasDesenha(), sem TXT-MIN. Então é o próprio LARG-ULTIMO que não põe a largura.
  - Ele só aceitava lugar "limpo": na tela, sem risca_, corta ou riscaW, e sem borda(). Sem nenhum lugar limpo, a largura saía.
  - No WebKit o lugar padrão fica uns 19 px mais baixo que no Chromium (y 459 contra 440) e a caixa é mais alta. Todo lugar desses dois módulos encosta na aresta (borda), e no Chromium um deles fica limpo.
- **Correção:** a largura nunca sai (regra nº 1).
  - Sem lugar limpo, ela vai ao 1º lugar na tela sem linha nos algarismos, mesmo encostando na aresta.
  - Sem nem isso, vai ao 1º lugar na tela.
  - Embaixo de botão, selo ou trena nunca. A 1ª versão do fallback punha a largura do "Guarda-roupa 4 vãos" embaixo do 🔓 a 375, e o testCOTABTN pegou.
  - Diagnóstico só de leitura em #cotas2.__largUlt[mi]: o fim (limpo / encosta na aresta / na tela / saiu) e cada lugar tentado (d dentro, p botão, r risca, k corta, w riscaW, b borda, c caixa).
- **Testes:** no Chromium, LARGULTIMO, LARGURA60, P02*, P03, AUDGRAF, DesenhoSemTexto, LARGEMP, LUGARNOVO, CHECAGEM2D, TXTMIN, COLADOS, UNIDADE_CatalogoInteiroDesenho, MEDIDASCACHE, COTABTN e CAMPONUM deram 18/18 em 1366, 430x900x3, 375x667x2, 375x812x3 e 800x1280x2. A confirmação no WebKit é do CI.
- **Pendente:** o iPad tem "2D de hoje mudou 1 · Guarda-roupa 4 vãos" no P02 (o 2D sem a camada muda com a camada ligada). Não reproduz no Chromium; o diagnóstico do teste (Claude 6) deve mostrar qual elemento muda.

## LARG-AUD · regressão do LARG-WEBKIT (0044b874) a 820x1180x2: testAUDGRAF "1592 cortado por uma linha" no Guarda-roupa 4 vãos (Chefe 02/12/2026) — Claude 3
- **Erro:** testAUDGRAF_CabideiroParedeEPlacaDoRipadoSemTextoPorCimaNo2D a 820x1180x2 falha 3/3: o "1592" do GR 4 vãos aparece cortado por uma linha. O dfb7461a passa.
- **Causa (sonda no catálogo, GR 4 vãos em x=1500, escolhido):**
  - No dfb7461a a largura do mód 1 (1592) não aparecia: o LARG-ULTIMO a tirava, por não haver lugar limpo.
  - No 0044b874 o fallback "encosta na aresta" põe a largura dela em @273,269. O número fica limpo, mas a LINHA da cota dela (y 283) atravessa o "1592" do mód 3, já posto.
  - A conferência de lugar do LARG-ULTIMO olhava a linha passando no número novo (risca_/corta/riscaW), mas não a linha nova passando nos números já postos, o que a fase normal confere em bate() com Ls.some(ok).
- **Correção:** todo lugar do LARG-ULTIMO (limpo, encosta na aresta e na tela) também exige que as linhas da própria cota não atravessem a largura de outro módulo já posta (f_.o no __largUlt). Número mais fraco atravessado por elas cede, como os que encostam no número. Com isso a largura do mód 1 vai para @240,302, dentro do móvel, sem cruzar nada, e o mód 7 da demo (1000) a 820, que ficava sem lugar por causa do "970" interno, mantém a largura.
- **Testes:** testAUDGRAF a 820x1180x2 falha no 3e4c1021 e passa depois. A família de cotas/toque com LARGULTIMO, LARGURA60, P02, LARGWEBKIT e COTABTN rodou em 7 telas.
## PORTA-TEMPERO · folga das grades, grade branca no 3D e editar peça de dentro (pedido do Adauto, 02/12/2026)
- **Pedido/erro:**
  - (1) as grades laterais das bandejas ficavam coladas na base; o Adauto quer 15 mm de folga, com aumentar e diminuir;
  - (2) no 3D as grades saíam na cor da frente (bege), mas "porta tempero por dentro é tudo branco";
  - (3) não dava pra editar nenhuma peça de dentro do porta-tempero.
- **Módulo:** porta-tempero do vão clássico (m.v k:'tempero') e o nó 'tempero' do editor por vãos. Os dois usam a mesma fonte, `tpPecas` / `temp`.
- **Reproduzir:**
  - (1) Porta-tempero do catálogo: grade e base no mesmo y.
  - (2) Abrir no 3D: grade com rgb 230,217,190 e base com 244,242,238.
  - (3) No ✏️ Editar peça, com a folha aberta, tocar na grade: escolhe "Frente (porta tempero)#1".
- **Causa raiz:**
  - (1) Não existia o campo da folga. A grade nascia em `by(q)`, igual à base.
  - (2) O pós-passo `build_tpc` ("tamponamentos com a cor das portas") pinta toda caixa cujo nome casa `/:Régua/`. A grade de dentro chama "Régua (porta tempero)" e entrava por engano. Na lista e no corte ela já era chapa BRANCO: só o 3D estava errado.
  - (3) `tempFront` (usado por `peca3` e `tap3`) trocava qualquer toque numa peça de dentro pela frente, em todo modo.
- **Correção:**
  - (1) Campo `v.rG` (e `n.rG` no nó), em mm. A grade sobe `rG`; a peça e o corte não mudam. Sem o campo, lê 0: projeto salvo fica colado, igual a antes.
  - O porta-tempero novo grava 15 nos três caminhos de criação: catálogo (`newTpl`), botão do vão e "🧂 Porta-temperos" do editor por vãos.
  - Campo "Folga das grades acima da base (mm) · 0 = colada". Se a grade passar da base de cima ou do topo, aparece aviso (sem bloquear).
  - (2) O regex do `build_tpc` exclui `:Régua (porta tempero`. As outras réguas, que são de fora, continuam pintadas: canto, cava, tamponamento, provençal, rebaixo.
  - (3) No ✏️ com a folha aberta (frente com op < 1), o `tempFront` devolve a própria peça. Fora disso continua indo pra frente. A medida, a posição, a cor e o apagar usam o mecanismo de sempre (`m.po`, `m.pc`, `m.xp`).
- **Outros módulos:** a família das réguas pintadas pelo `build_tpc` foi conferida pelos nomes, e só a do porta-tempero é peça de dentro. A caixa de gaveta e os eixos travados seguem fora do "editar peça", com proposta enviada ao Chefe.
- **Testes:**
  - testTEMPEROFOLGA_GradeDoPortaTemperoSobeComFolgaSemMudarAPecaEProjetoAntigoIgual: novo com 15; peça e lista iguais; antigo colado; campo; salvar e reabrir; aviso.
  - testTEMPEROPECA_EditarPecaEscolheAGradeDoPortaTemperoEElaSaiBrancaNo3D: cor; toque fora e dentro do ✏️; Alt. 75 numa grade só.
  - Os dois falham na 3e4c1021 e passam depois.

## ABERTA-MEDE · quadro de medidas da peça some com a porta/frente aberta (pedido do Adauto 02/12/2026: "qualquer peça deve ser editável"; travados, item 7)
- **Erro:** no ✏️ Editar peça, com a porta ou a frente de gaveta aberta, o quadro Larg./Alt./Prof. não aparecia: `e3Dims` saía cedo com `if(e3IsOpen())return`.
- **Causa:** a trava existia por causa das bolinhas de arrastar. A peça aberta está girada no 3D, e as bolinhas não acompanham. Os campos digitados, porém, usam a medida da peça (`e3DimsOf` lê `p.w`/`p.h` da porta), que é a mesma aberta ou fechada.
- **Correção:** o quadro aparece também com a peça aberta, com a nota "Aberta: digite a medida aqui. Pra arrastar as bolinhas, feche a peça." As bolinhas e o ajuste fino continuam escondidos com a peça aberta.
- **Teste:** testABERTAMEDE_QuadroDeMedidasDaPortaEDaGavetaAbertaIgualAoDaFechada. Porta aberta e fechada dão o mesmo quadro (440/705/15) e o mesmo resultado ao digitar Alt. 600 (440x600). A frente de gaveta também. Falha na f57739bc (sem quadro com a peça aberta) e passa depois.

## TAMP-LIVRE · espessura do tamponamento travada no quadro da peça e trocada sozinha por 30 (pedido do Adauto 02/12/2026; travados, item 1)
- **Erro:**
  - (1) no ✏️ Editar peça, o eixo da espessura do tamponamento ficava cinza (`tampLock`/`lockAx` no `e3Dims`), e a largura do tamponamento de baixo do aéreo também (`tb&&a===0`);
  - (2) o `sanM` trocava sozinho qualquer espessura de tamponamento fora de 15/25/30 por 30.
- **Causa:** regra de interface antiga. A espessura do tamponamento sempre foi campo do módulo (`tlW` esquerdo, `trW` direito, `tbW` de cima/de baixo), e o `sanM` limitava esse campo aos três botões do painel.
- **Correção:**
  - O eixo da espessura vira o campo "Esp." (com a lista 3/6/15/18/25) e grava no campo do lado escolhido, pelo mesmo caminho do painel: 2D, 3D e lista com a construção de sempre (30 = face + réguas do engrosso, 25 = uma chapa).
  - Fora de 15/25/30: aviso "fora do padrão", sem bloquear.
  - O `sanM` aceita de 3 a 200 mm; vazio ou absurdo continua 30.
  - A largura do tamponamento de baixo do aéreo fica livre. O `poOne` continua zerando o eixo da espessura no `m.po`, porque a espessura vai pelo campo e não pelo arrasto, o que protege projetos antigos com sobra no `m.po`.
- **Base para o item 2:** o mesmo módulo traz o `m.pe[pk]` (espessura por peça: `p.mat` na lista, no corte e no orçamento; 2D e 3D crescendo pra fora). Neste commit ele ainda não é usado; entra no item 2.
- **Projeto antigo:** igual. Ninguém tinha valor fora de 15/25/30, porque o `sanM` trocava antes de salvar.
- **Teste:** testTAMPLIVRE_EspessuraDoTamponamentoEditavelNoQuadroDaPeca, com quadro, 25 em 2D/3D/lista, ↶, 18 com aviso e aéreo. Falha na f57739bc/3e4c1021 ("30r", "travado") e passa depois.

## CAB-LIVRE / SAP-LIVRE · cabideiro e prateleira inclinada da sapateira travados no quadro da peça (pedido do Adauto 02/12/2026; travados, item 4)
- **Erro:** no ✏️ Editar peça, o cabideiro tinha Alt. e Prof. cinza (`lockAx` e a regra da espessura, ≤ 40). A prateleira inclinada da sapateira tinha Alt. cinza.
- **Causa:** o 3D desenhava o tubo e o suporte com medida fixa (50 × 32) e a sapateira com subida fixa (130). Digitar no quadro não teria efeito, então o campo era travado.
- **Correção:**
  - Cabideiro: Alt./Prof. gravam `m.cabP[pk] = {h, d}` e o 3D escala o tubo e o suporte juntos. Fora de 50 × 32: aviso "fora do tubo oblongo · confira a ferragem". É ferragem (`noCut`): o corte não muda.
  - A posição (altura e distância do fundo) já era livre pelo ✥ Movimentar (`my`/`mz`): conferido, o 3D anda.
  - Sapateira: Alt. grava a subida `m.sapR[pk]` (Alt. − 15 da chapa) e muda o ângulo no 3D. O corte da prateleira (320) não muda, e o aviso diz isso.
  - Sem escolha: 50 × 32 e 130 como sempre; projeto antigo igual.
- **Teste:** testCABSAPLIVRE_CabideiroESapateiraInclinadaEditaveisNoQuadroDaPeca. Cobre: quadro livre; Alt. 60/Prof. 40 → 3D 60x40 com aviso; sapateira 200 → 3D 200 com aviso; corte igual; salvar e reabrir. Falha antes ("577/50r/32r", travado) e passa depois.

## ESP-PECA · espessura de toda peça e profundidade da porta travadas no quadro da peça; aviso "medida ajustada" falso na porta (pedido do Adauto 02/12/2026; travados, itens 2 e 3)
- **Erro:**
  - (1) no ✏️ Editar peça, a espessura de toda peça (eixo ≤ 40 numa peça > 120) e a Prof. da porta/frente ficavam cinza;
  - (2) ao digitar Larg./Alt. numa porta, aparecia "Medida ajustada pro que cabe: 440 mm" mesmo com a porta em 430 de verdade.
- **Causa:**
  - (1) Regra de interface. A espessura é a chapa, e não havia como a peça ter chapa própria.
  - (2) Em `e3Type`, a conferência final usava o objeto `p` de ANTES da conta. A porta mede por `p.w`, então o valor antigo voltava e o aviso dizia "ajustada".
- **Correção:**
  - O eixo da espessura (porta/frente = Prof.) vira "Esp.", com a lista 3/6/15/18/25 ou valor livre. Grava `m.pe[pk] = {v, a, t0}`.
  - Num invólucro do `partsOf` (o último da cadeia): `p.mat = v`, o que leva a peça pra chapa dessa espessura na lista, no plano e no orçamento; o desenho cresce pra fora do móvel. No pós-passo do `build`, o 3D também cresce pra fora, inclusive no módulo girado de parede lateral.
  - Sem chapa cadastrada da espessura: aviso. Larg./Alt. própria em porta/frente: aviso "a folga entre as frentes fica fora do padrão". A folga do vão vale enquanto a peça não é editada.
  - A conferência do `e3Type` passa a ler a peça depois da conta.
- **Projeto antigo:** sem `m.pe`, nada muda.
- **Teste:** testESPPECA_EspessuraPorPecaEPortaComMedidaPropriaNoQuadroDaPeca. Cobre: lateral 18 (2D −3, 3D 18 pra fora, lista m18, plano com chapa de 18); ↶; base 20 (sem chapa, avisa); porta 18 (lista m18, quadro 18E); porta Larg. 430 com aviso e a outra porta igual; orçamento sem NaN; salvar e reabrir. Falha antes ("15r", sem Esp.) e passa depois.

## GAV-PECA · peça da caixa de gaveta não editável sozinha (pedido do Adauto 02/12/2026; travados, item 5, opção b)
- **Antes:** no ✏️ Editar peça, qualquer número digitado numa peça da caixa de gaveta (lateral, frente/costa, fundo) mudava a caixa inteira. O `gbOv` somava o `m.po` das 5 peças, e o `poOne` não aplicava medida individual (`GBK_`).
- **Correção:**
  - O quadro ganha "Caixa inteira" (padrão: exatamente o comportamento de antes, no `m.po`) e "Só esta peça".
  - "Só esta peça" grava `m.pg[pk]`, e o `poOne` aplica a medida só àquela peça. O `gbOv` não vê o `m.pg`.
  - A lateral é desenhada com o comprimento na largura, então a Prof. do 3D vira `er` nela.
  - Lateral com comprimento diferente do calculado pra corrediça, ou diferente da outra lateral: aviso de corrediça incompatível, sem bloquear.
  - Voltar pra "Caixa inteira" desfaz a medida própria daquela peça, com aviso (↶ volta).
- **Projeto antigo:** sem `m.pg`, igual.
- **Teste:** testGAVPECA_PecaDaCaixaDaGavetaEditavelSozinhaOuACaixaInteira, cobrindo: botões com a caixa como padrão; frente/costa #1 +20 só nela (#2 igual, 3D e lista); lateral +10 com aviso; reabrir; voltar pra caixa. Falha antes (sem botões) e passa depois.
- **Achados da família (não são deste item):** testDEPTH16_… e testAUDGRAF_… falham igual na 3e4c1021 a 430x900x2.

## E3FIX-LIVRE · prateleira do depurador e pé de metal só com aviso no quadro da peça; o ajuste nunca chegava na prateleira do depurador (pedido do Adauto 02/12/2026; travados, item 6)
- **Erro:**
  - (1) No ✏️ Editar peça, a prateleira fixa do depurador (peça de corte) e o pé de metal (item da lista de ferragens) só mostravam o aviso de onde mudar (E3FIX).
  - (2) Mesmo com `m.po`, a prateleira do depurador não mudava, porque ela entra no `partsOf` por um invólucro posterior ao `poOne`.
- **Correção:**
  - Os dois saem do aviso. Corte/nicho do forno e corrediça visual (não são peça de corte) continuam com o aviso.
  - A prateleira do depurador passa pelo `poOne` quando tem `m.po`. Medida e posição valem na lista, no corte e no 3D (350 → 250 dá 3D 351 → 251).
  - O pé de metal: lado (Larg./Prof.) grava `m.pes.l` e altura grava `m.rodMm`, que já eram do móvel. Muda todos os pés dele, com aviso ("muda os N pés").
  - O lado do pé fica de 5 a 400; antes era 15–150 com corte calado. Fora de 15–150 vem aviso.
- **Projeto antigo:** igual. Não havia valor fora de 15–150 salvo (a tela limitava). Prateleira do depurador sem `m.po`: igual.
- **Teste:** testE3FIXLIVRE_PrateleiraDoDepuradorEPeDeMetalEditaveisNoQuadroDaPeca. Falha antes (sem quadro, "travado", 3D 351 → 351) e passa depois.

## PRECO-ESP · chapa de 18 (e outras espessuras) saía pelo preço da de 15 sem aviso (Code 1 no ESP-PECA; pedido do Adauto 02/12/2026: "valor de chapa de 15 mm, chapa 18 mm, para calcular com base nisso")
- **Como estava:**
  - O PR tinha um valor por tipo de chapa: `mdfB` (branca), `mdfC` (na cor), `mdfM` (amadeirada), e o `mdf25` à parte.
  - O `priceKey(t, mat)` ignorava a espessura (só o 25 tinha chave). Uma chapa de 18 (Ajustes "Espessura das chapas" = 18, `m.esp`, ou a espessura por peça do ESP-PECA) saía pelo valor da de 15, sem aviso. O orçamento ficava abaixo do real.
  - A espessura padrão do projeto JÁ EXISTIA nos Ajustes ("Espessura das chapas": 15 ou 18 → `m.esp` do móvel novo). Ela agora é ligada ao valor da chapa de 18; não criei outra.
- **Correção:**
  - Chaves por espessura: `mdfB18`/`mdfC18`/`mdfM18` (e `mdfB<X>` etc. pra qualquer espessura usada).
  - Os Ajustes mostram "Chapa MDF … 15 mm" (os valores de hoje, sem mudar) e "… 18 mm" (vazio = o de 15). As espessuras livres usadas no projeto (3, 6, 20…) aparecem também. Nada é preenchido sozinho.
  - O `priceKey` usa a chave da espessura quando ela tem valor. Sem valor, usa a de hoje, e o orçamento e o plano de corte avisam "Chapa 18 mm … sem valor cadastrado: N chapa(s) calculada(s) com o valor da de 15 · cadastre em ⚙ Configurações".
  - O orçamento ganha a linha da chapa branca de cada espessura com valor. A chapa na cor já saía por espessura.
- **Conta (Balcão 2 portas, mdfB 200, mdfC 300; uso = fração de chapa do plano):**
  - Em 15: branca 0,320 × 200 = 64; cor 0,277 × 300 = 83.
  - Em 18 sem valor: branca 0,319 × 200 = 64; cor (0,122 em 15 das portas + 0,154 em 18) × 300 = 83, com aviso de 2 chapas.
  - Em 18 com mdfB18 250 e mdfC18 380: branca 0,319 × 250 = 80; cor 0,122 × 300 + 0,154 × 380 = 95, sem aviso.
  - O plano separa por espessura: b18, c15, c18, f6.
- **Projeto antigo:** igual. Sem valor de 18, a conta é a de hoje; só aparece o aviso quando há chapa de outra espessura. Nenhum dos 142 itens do catálogo em 15 tem aviso.
- **Expectativa mudada:** testABERTAMEDE, porta "15r" → "15" (pedido do Adauto 02/12/2026: qualquer peça editável, ESP-PECA, com comentário no teste).
- **Teste:** testPRECOESP_ValorDaChapaDe18EDeOutraEspessuraNoOrcamentoComAvisoQuandoVazio. Cobre: 15 × 18 vazio × 18 com valor; reabrir; volta a 15; Ajustes com 15/18 e 18 vazio. Falha antes (18 com valor = 64) e passa depois.
## 3D-SOLIDO · peças do 3D entrando umas nas outras (Adauto 02/12, 3 fotos; Chefe) — Claude 6 · INVESTIGAÇÃO (sem correção ainda)
- **Varredura:** 438 cenas = catálogo inteiro em "fechado", "aberto" (portas e gavetas) e "tamponamento ligado + aberto", mais 6 demos fechadas e abertas, com as portas no ângulo final. Critério: volume de uma peça dentro de outra > 0,5 mm nos 3 eixos. Resultado: 24 tipos de par.
- **O que parece com as fotos (demoScene, "abrir tudo"):** a porta aberta, com o chanfro 45° da cava, entra na gaveta aberta do módulo vizinho:
  - lateral de gaveta 9×114×15 mm;
  - corrediça 3×34×15 mm;
  - fundo de gaveta 30×6×15 mm;
  - dobradiças/perfil da porta vizinha.

  As peças estão certas (= partsOf). O "abrir tudo" abre porta e gaveta vizinhas juntas, e o giro passa onde a gaveta está. **Decisão pendente:** a porta abre até encostar, a gaveta fecha ou só um aviso.
- **Guarda-roupa 4 vãos (padrão, fechado):** a porta de baixo sobe 10 mm acima da caixa (partsOf y=-10, frUp 5) e encosta na porta do maleiro de cima, que começa no mesmo 2100: 10 mm de sobreposição na largura toda. Vem dos dados de criação, não do 3D. **Decisão pendente:** zerar o "passa em cima" das de baixo na criação, ou subir a porta do maleiro.
- **Porta de correr + tamponamento de cima:** o trilho de cima (ferragem, posição só do 3D) e a faixa da frente do tamponamento ocupam o mesmo lugar (25×15 mm na largura toda). **Decisão pendente:** onde o trilho fica com o tamponamento.
- **Pequenos (≤ 1 mm):**
  - ferragem da basculante na base;
  - corrediça no batente da cava;
  - porta na fita de borda da lateral/base.
- **Correto/esperado:** tamponamentos forçados em módulos encostados (GR 4 vãos com tamponamento em todos) entram no vizinho. É configuração do usuário; falta só um aviso.
## FRENTE-6MM · porta/frente com perfil desenhada 6 mm dentro do corpo (Adauto 02/12: "quando fecha, portas e gavetas estão entrando dentro do módulo, um pouco; as peças de fora têm 15 mm e está ficando com menos") — Claude 6
- **Erro comprovado (no Chromium):** em quase todo o catálogo, as peças desenhadas por perfil (`pf`) ficavam 6 mm atrás da própria caixa:
  - porta com cava;
  - dobradiça;
  - ferragem da basculante;
  - prateleira inclinada da sapateira;
  - corte do micro-ondas.

  Uma porta de 15 mm aparecia com só 9 mm para fora da face do corpo; os outros 6 ficavam dentro. Exemplo: na demoScene, o módulo 5 (parede direita) tem a caixa da porta em x 3029..3044 e o perfil desenhado em 3035..3050, com a face do corpo em 3044.
- **Causa:** o recuo do fundo (`fBack`, 6 mm) andava só a caixa da peça (`q.z0+=fm_; q.z1+=fm_`). O contorno desenhado (`pf.pts`, porta aberta `poly`, grade `gp`) não andava junto. Mesmo defeito no Movimentar (`mz_`: andava o `poly`, não o `pf`).
- **Correção (só desenho):** os dois lugares usam `shiftZ`, que anda caixa e contorno juntos. Peça, lista, corte e medidas não mudam.
- **Teste:** `test3DSOLIDO_FrenteFechadaNaoEntraNaCaixaEPerfilBateComAPeca` (catálogo nas 3 paredes + demoScene/demoCores):
  - todo perfil desenhado bate com a caixa da peça (≤ 0,5 mm);
  - nenhuma frente fechada, pelo desenho, começa atrás da face do corpo.

  Falha em 3e4c1021 (298 perfis fora da peça, 93 frentes afundadas) e passa depois a 1366 e a 430.
- **Relação com o relato do Adauto:** é o mesmo sintoma (frente com menos de 15 mm para fora). Ainda não conferido em aparelho.
- **Correção de uma afirmação anterior:** a tira de fita de borda atrás da frente fechada já é recortada (FT-PORTA, 17/11). Ela não causa sobreposição na frente fechada.

## FT-RECORTE + contraprova do Code 2 (3D-SÓLIDO, Chefe 02/12) — Claude 6
- **Erro (comprovado):** na "Torre por vãos · forno + micro com porta de recorte", a tira de fita (0,8 mm) da frente das laterais ficava desenhada **dentro** da chapa da frente com recorte (12 sobreposições de 7 × 6…582 × 0,8 mm).
- **Módulo:** 3D (`ftClipGlobal`, bloco 3D-ACABAMENTO). Partes, lista, corte e DXF não mudam.
- **Causa raiz:** a chapa da frente com recorte é desenhada em 4 tiras sem contorno (`nol`, marcadas `rec1`). O `cobre()` do FT-GLOBAL pulava toda caixa `nol`, e o FT-PORTA só pega caixa ≥ 50 mm nos dois sentidos (as tiras têm 6–12 mm). Nenhum dos dois recortava a fita.
- **Correção:** `cobre()` aceita a caixa `nol` quando ela é `rec1` (a chapa da frente com recorte do forno/micro: balcão e torre). As linhas de contorno do recorte (`recLn`) continuam de fora. A fita continua aparecendo nas folgas de 3 mm entre as frentes e acima e abaixo delas.
- **Teste:** `test3DSOLIDO_…`, nova linha `rec`.
  - Antes (HEAD 1d34f12e): "fita dentro dela 12" (falha).
  - Depois: "chapas da frente com recorte: true · fita dentro dela 0" (passa).
- **Contraprova do Code 2, classificação** (medida pela geometria desenhada: pf/poly/caixa):
  - **Erro do 3D:** só a fita × frente com recorte (corrigido acima).
  - **Composição/decisão do cliente:**
    - Canto reto direito 2P + Fechamento 600, e Fechamento livre + Sapateira 2P 600: a porta do módulo de baixo passa 10 mm acima do topo dele (y 110…2410 no módulo de 2400). Por isso entra 10 mm na porta e no tamponamento direito (avanço 25) do módulo de cima. É o mesmo caso do GR 4 vãos (porta de baixo passa 10). O 3D desenha a porta do partsOf.
    - GR 4 vãos com tamponamento de baixo no maleiro: o tamponamento (15 + engrosso) desce 30 mm dentro do módulo de baixo (base superior, laterais, divisória, portas).
    - demoScene com tamponamentos ligados: o tamponamento esquerdo dos módulos 1 e 3 entra 15 mm no canto (m0).
    - Nesses casos falta aviso: `modOv` olha só o corpo do módulo e pula o canto.
  - **Decisão pendente (abrir tudo):**
    - Canto reto esquerdo + direito lado a lado: as duas portas da junta abrem pro mesmo lugar e se cruzam (25,8 mm).
    - demoScene: porta × porta.
    - Na marcenaria real não abrem juntas.
  - **Intencional e documentado:** rodapé contínuo da demoScene. O 3D desenha 1800/1720 e a lista/corte (`cutGroups`) também têm "Rodapé (pedestal) contínuo · frente" 1800 e 1720. O 1200+600 / 860+860 é a linha de cada módulo no `partsOf`, que o corte troca pelo trecho (`rodSkip`). Ver DECISOES_TECNICAS 28/11.
  - **Não reproduzido sem a sonda do Code 2:**
    - geladeira × tamponamento esquerdo engrosso 80 (3–6 mm);
    - tamponamento de baixo × geladeira (15 mm).
    - O modelo da caixa não traz o eletro; falta saber como ele monta.
- **Validado em:** Chromium, 1366. Não testado em aparelho.
- **Regressão achada na família 3D (FRENTE-6MM × `testFASE3_PlantaAngulo…`, 02/12):**
  - Na base f19cb932 passa. Desde 58b5a0a6 o v1 dá "frente atrás da lateral 3".
  - **Causa:** no gaveteiro livre a 45° a frente de gaveta também estava 6 mm dentro do corpo (z 1280…1704). Agora ela fica alinhada com as laterais (1284,5…1708,8), o que é o certo.
  - Com isso as tirinhas de fita da lateral entre as gavetas (y 323…348 e 567…592) passaram a ser desenhadas depois das contra-frentes internas (y 374…473 e 614…713).
  - As peças estão em alturas diferentes e o `plDepthSort` já as trata como "não se cobrem" (o par fica sem ordem). O teste as conta porque usa o centro da peça e a caixa da tela.
  - **Tela:** Planta Ângulo igual antes e depois (`evidencias/frente6mm/planta_angulo_gaveteiro_45_antes_depois.png`); só a frente ficou 4 mm mais pra fora.
  - **Teste não foi mudado:** a expectativa só muda com aprovação do Chefe (§6).
- **Testes ampliados (Chefe 02/12):**
  - `test3DSOLIDO`: a frente afundada agora é conferida também no canto (`m.corner`) e na asa (`m.wing`), que antes eram pulados, e na porta fechada desenhada por `poly`. Cada frente é medida no próprio sentido: o eixo fino dela e o lado oposto ao corpo que fica atrás dela.
    - Base 3e4c1021: afundadas 276 (falha).
    - Atual: 0 de mais de 600 frentes, mais de 300 em asa e mais de 20 em canto (passa).
  - `testFASE3_PlantaAngulo` v1 (opção "a" do Chefe): conta só os pares que se cobrem de verdade (caixa da tela E altura em comum, critério do `plDepthSort`). São 32 pares, 0 fora de ordem.
    - O v1b prova que os 3 pares que mudaram de ordem têm alturas separadas (24 pares separados no total).
    - Na base f19cb932 o v1b dá 0 fora da ordem: o teste fixa a geometria certa do FRENTE-6MM.

## FT-ASA · fita de borda 0,8 mm dentro da porta/frente fechada nas paredes do lado (auditoria do Code 2, Chefe 02/12) — Claude 6
- **Erro comprovado (antigo):**
  - Na asa E/D, a fita da Base inferior/superior, das Laterais, das divisórias e dos montantes ficava 0,8 mm dentro da porta ou frente fechada.
  - Contagem do Code 2 (ftall2.cjs): 758 casos.
  - `test3DSOLIDO` na e6d0f9c9, medindo pelo contorno: esquerda 485 · direita 485 · demos 28 (os módulos de asa da demoScene/demoCores) · parede do fundo 0.
  - Os "4 restantes da demoScene na parede de frente" são esses mesmos: m3, m4 e m5 da demo estão nas paredes do lado.
- **Causa raiz:** na asa a frente fechada é desenhada pelo perfil (`pf`, eixo z). O `cobre()` do FT-GLOBAL descarta `pf`. O FT-PORTA só pega caixa ≥ 50 mm em x, e na asa a espessura fica em x.
- **Correção (`ftClipGlobal`):** frente fechada com perfil (Porta/Frente/Basculante, sem porta de correr, `nol`, `gp` ou `poly`) passa a cobrir a fita onde o CONTORNO passa pela espessura da fita (cordas do contorno nas duas faces da fita).
  - A fita continua à vista na cava. Exemplo: Aéreo 2 portas na parede esquerda, fita da lateral de y 1765 até 1769,4.
  - No chanfro da cava, fica escondido no máximo o triângulo do chanfro sobre 0,8 mm.
- **Diferença entre paredes (já existia, NÃO mudei, levado ao Chefe):** na parede do fundo a porta é `poly` e o FT-PORTA corta a fita pela CAIXA da porta. Lá, a fita atrás da cava some (a de y 1765…1770,8 fica escondida). Na asa agora ela aparece.
- **Teste:** `test3DSOLIDO`, linha `fta` (fita dentro de frente fechada, pelo contorno, nas 3 paredes + demos).
  - Antes: 485/485/28 (falha).
  - Depois: 0 (passa).

## CORR-BAT · trilho da corrediça 0,8 mm dentro do batente da cava (item 4 do 3D-SÓLIDO, autorizado pelo Chefe 02/12) — Claude 6
- **Onde:** Gaveteiro volante 3 gavetas.
  - Caixa da gaveta: 40 mm (y 461,7…501,7).
  - Trilho de fora: 45 mm, centrado na caixa, de y 459,2 até 504,2.
  - Batente (cava): y 405…460.
- **Conta atual:** `cyc = topo − h/2`, trilho de fora em `cyc ± 22,5`. Com caixa < 45, o trilho passa abaixo da caixa.
- **Correção (só desenho de ferragem):** `cyc = max(topo − h/2, base da caixa + 22,5)`. O trilho de fora apoia na linha de baixo da caixa. Caixa ≥ 45 fica igual.
- **Teste:** `test3DSOLIDO`, linha `fer` (ferragem × peça do mesmo módulo, catálogo fechado).
  - Antes: 2 (falha).
  - Depois: 0 (passa).
  - Varredura de qualquer encosto de ferragem no catálogo: antes 1, depois 0.

## PlantaAngulo v1b refeito (auditoria do Code 2, Chefe 02/12) — Claude 6
- **Problema:** o v1b anterior ("todos com alturas separadas") era tautológico. A mutação do Code 2 (`tools/sonda3d/mut.cjs`) trocou na Planta a ordem de Contra-frente#4 × Lateral direita#1, que se cobrem 35,5 px², e o teste passou.
- **Novo v1b:** dos pares de alturas separadas, os que se cobrem pelo contorno projetado têm o de cima desenhado depois.
  - Contorno projetado = casca dos cantos ou do `gp` passada pela T da Planta, com recorte Sutherland–Hodgman, área > 1 px².
  - Valor atual: 2 pares, 0 errados.
- **Prova pela mutação** (corpo do teste novo, `CORPO=`):
  - K=−1 (sem troca): 0 errados;
  - K=0: "errados 2" (pega);
  - K=1: "errados 1" (pega);
  - controle de mesma altura: v1 "frente atrás da lateral 1" (pega).

## FT-ESPELHO · FT-ASA quebrava o espelho parede esquerda = direita (auditoria do Code 2, Chefe 02/12) — Claude 6
- **Erro comprovado:** `testParedeEsquerdaMovelNovoCatalogo{Primeiro,Segundo,Terceiro}Terco`, cat_3d 1/2/2 no ea4a759b e no dfa3dd2d. No e6d0f9c9 passava.
  - Só fita: Balcão 3P+4G, 2P+4G, porta+gavetas, 2P+8G e Gabinete 1 porta+gavetas.
  - A fita da frente da Base inferior saía em pedaços diferentes de cada lado. Ex.: y 105–115 num lado, 105–110 + 110–115 no outro; e uma lasca de 0,6 mm só na esquerda.
- **Causa raiz:** o `corta()` do FT-GLOBAL parte a fita frente por frente, na ordem da lista de caixas. Nas paredes do lado a ordem das frentes é a inversa (esquerda × direita), então a MESMA área sobrava dividida de outro jeito.
  - Não era o contorno nem o arredondamento: os pontos de corte espelham (1032,96 × 1427,04).
  - À parte, as frentes da parede esquerda já vêm 0,04 mm deslocadas pelo mapeamento da asa. Isso existe desde antes (e6d0f9c9) e o teste de espelho tolera.
- **Correção na causa (`canon` no `ftClipGlobal`):** quando o contorno de uma frente entrou no corte, a área que sobra é redividida de um jeito só: faixas na altura e, em cada faixa, os intervalos juntados. Não depende da ordem e sai espelhado.
  - Se o corte já saiu com os mesmos pedaços da forma canônica, a lista fica como estava (mesma ordem; o hash "vizinhas" do testCANTOSOMBRA continua 4390f20f).
  - Fora dos cortes pelo contorno nada mudou. Não há filtro de lasca.
- **Teste:** os 3 testes de espelho (não mexidos).
  - Antes (dfa3dd2d): 1/2/2 (falha).
  - Depois: passam. test3DSOLIDO e testCANTOSOMBRA também passam.
  - Os 3 testes de espelho entram na família 3D daqui pra frente.
## 2D-RAPIDO · VISTA · pan e pinça a 5 qps com muitos módulos (Adauto 02/12: "Ambiente 2d tá pesado, tá com pixels atrasado") — Claude 7
- **Medido (Chromium, CPU 4×, 430x900x3; base 2f098ae4):** 30 módulos: pan 5 qps (198 ms/quadro), pinça 6 qps (171 ms); 5 módulos: 15 e 12 qps. Arrastar módulo: 2 qps (30 mód). Desenho parado: 527 ms (30 mód).
- **Causa raiz (perfil):** a camada de cotas 📐 (`draw2`) era 64% do tempo; dentro dela o laço de lugares lê a caixa (`getBoundingClientRect`) de todas as linhas/textos alternando com escrita (~10 mil leituras por desenho a 30 mód, cada uma refazendo layout). Em pan/pinça só a vista (viewBox) muda, mas cada quadro refazia os 2 passes de texto (TXT-MIN e o da planta) e a camada inteira (~16 mil leituras por quadro).
- **Tentativa descartada:** memória de caixa por passe (apagada a cada mutação do documento e mudança de rolagem): SVG idêntico, mas MAIS LENTO (30 mód: 527→999 ms parado), porque quase toda leitura vem logo depois de uma escrita; o custo é o layout, não a leitura.
- **Correção (editor.html, só QUANDO roda):** com o dedo/mouse encostado e mexendo no 2D, o que o `setVB` dispara (os 2 passes de texto e a camada no quadro seguinte) espera o soltar; ao soltar, `setVB()` de novo, uma vez — o mesmo fim de hoje. `draw()` no meio do gesto continua inteiro (arrasto inalterado neste passo). O soltar é ouvido na captura e há um vigia de 600 ms sem eventos (o app barra a propagação do pointerup em alguns casos).
- **Resultado:** pan/pinça 60 qps com 5 e 30 módulos (CPU 4×); leituras de caixa por pinça 170 mil → 23 mil.
- **Desenho idêntico:** SVG (elementos, atributos com seus valores e textos; a ordem de escrita dos atributos não conta) parado, escolhido, depois de arrastar, pan e pinça, cenas demo/5/15/guarda-roupas, em 375x667x2, 430x900x3, 820x1180x2, 1024x1366x2 e 1366: 160/160 iguais à base. Sem normalizar a ordem dos atributos, pan/pinça diferem só na ordem (mesmos valores).
- **Teste:** `testDESEMP2D_PanEPincaNaoRefazemACamadaACadaQuadro` (conta camadas refeitas por gesto, não ms). Base: 30 camadas por pinça e por pan nas 4 telas; depois ≤ 1 e a camada volta ao soltar.
- **Fica (próximos passos):** arrastar módulo/divisória/alça (cada quadro ainda é um `draw()` inteiro; o que é ao vivo — distâncias, avisos — tem que continuar ao vivo), abrir projeto/adicionar módulo/trocar de módulo e o próprio desenho parado.
- **Teste do fim do gesto (exigência 3 do Chefe, 03/12):** `testDESEMP2D_FimDoGestoNuncaDeixaACamadaSumidaOuDefasada` — cancelar, soltar que não chega/sair da janela, 2 dedos virando 1, toque longo parado, menu de 2 toques aberto no meio, 3D no meio: depois do gesto a camada está na tela e o desenho é o assentado (igual a aplicar a vista de novo e esperar). Passa a 430x900x3 e 375x667x2. A base já terminava "defasada" no pointercancel a 430.
- **Ordem de atributo:** comparando o SVG cru, pan/pinça escrevem os mesmos atributos com os mesmos valores em outra ordem; decisão do Chefe (03/12): ordem de atributo não conta, mesmos valores = idêntico.

## 2D-RAPIDO · ARRASTO · arrastar módulo a 2 qps com muitos módulos (Adauto 02/12 "pixels atrasados"; decisão do Chefe 03/12, B+A) — Claude 7
- **Medido (Chromium, CPU 4×, 430x900x3; base 2f098ae4):** arrastar módulo 7 qps (5 mód), 2 qps (30 mód): um `draw()` inteiro por quadro (31 por gesto), e cada `draw` refazia a camada 📐 e os 2 passes de texto.
- **Correção (editor.html):** a cada quadro o modelo resolve a posição como sempre (ímã, `confine`, `noInside`, solidez); o que o módulo escolhido desenhou (o pedaço do `draw` dele: grupo `g#mod`, as distâncias vivas até vizinho/parede/teto e as alças — guardado em `window.__selSvg` na linha do `draw` que acrescenta o escolhido, sem mudar o desenho) anda por `transform` até a posição RESOLVIDA (`m.x`/`m.b`). O `draw()` do núcleo volta a cada ~110 ms contados do fim do desenho anterior (números do escolhido, colisão, avisos de verdade); a camada 📐 dos outros e os 2 passes de texto esperam o dedo parar 150 ms (aí o desenho completo) e o soltar (desenho completo). Enquanto o dedo anda, a camada de antes sai da tela (totais/vizinho dependem do arrastado: nunca número velho).
- **Resultado (CPU 4×, 430x900x3, mediana do quadro):** 5 mód 60 qps (6 desenhos por gesto, eram 31); 15 mód 62 qps; 30 mód 60 qps (p90 146 ms: o desenho do núcleo a cada ~110 ms); 60 mód 62 qps (p90 332 ms).
- **Desenho idêntico:** SVG (valores; ordem de atributo não conta) parado, escolhido, depois de arrastar (com pausa no meio), pan e pinça, cenas demo/5/15/guarda-roupas × 375x667x2, 430x900x3, 820x1180x2, 1024x1366x2, 1366: 160/160 iguais à base.
- **Teste:** `testDESEMP2D_ArrastoSegueODedoEMostraONumeroDeVerdade` — a cada quadro o retângulo do módulo na posição do modelo (≤ 1,5 px), o número de distância sempre um valor que o modelo teve no gesto e atualizando (≥ 3 vezes), nenhuma camada velha; no máximo 1 desenho a cada 100 ms; parado 150 ms e solto: número certo e camada de volta, sem transform; ↶ volta à posição de antes. Base: 40 desenhos em ~1,1 s (falha a contagem), e a 375 a base mostra 3 vezes um número que o modelo não teve no gesto. Passa nas 4 telas.
- **Fica como hoje (lista pro Chefe):** arrasto de divisória (`drag.t='d'`), alças de medida (`h`, `tp`), bolinhas/puxador, painel, pedra, itens da planta — cada quadro ainda é um `draw()` inteiro. Evolução (C) — desenho incremental só do módulo arrastado — registrada em `engenharia/PERFORMANCE.md` (Pendências do 2D).

## HIST-ARRASTO · o ↶ depois de um arrasto com pausa voltava só até o meio (Chefe 03/12, achado do Code 1 a 1366 com a máquina lenta) — Claude 7
- **Erro (já no publicado dfb7461a e na 2f098ae4):** `testDESEMP2D_ArrastoSegue…` → "desfazer: mods 5,1305,2945,3905,5205 (era 2605)". Reproduzido na base com CPU 4× a 1366x768x1 (2/2) e com o teste novo a 430/375/820 (base: "1 ↶ para em 3660/3840/2945 (era 2605)").
- **Causa raiz:** `histTick` (linha ~460) junta no mesmo passo do ↶ as mudanças feitas a menos de 0,7 s da anterior. Se o dedo para no meio do arrasto (ou o desenho demora, máquina lenta) mais de 0,7 s entre duas mudanças, o MESMO arrasto vira 2 passos e o ↶ volta só até o meio.
- **Correção (editor.html, `histTick`):** com um arrasto do 2D em curso (`drag`), só a 1ª mudança do gesto pode abrir passo (com a mesma regra de sempre); as outras entram nele. Arrastos separados continuam passos separados. O arrasto do 3D (`MDRG`) não foi mexido (risco igual a conferir).
- **Teste:** `testHISTARRASTO_UmArrastoComPausaEUmPassoDoDesfazer` — arrasto com pausa de 0,9 s: 1 ↶ volta; sem pausa: 1 ↶ volta; dois arrastos separados: 2 passos. Base falha; depois passa em 375x667x2, 375x812x3, 430x900x3, 820x1180x2, 1024x1366x2 e 1366x768x1, e com CPU 4× (1366x768x1, 2×).
- **Testes do 2D-RAPIDO ajustados (mesmas exigências):** `testDESEMP2D_FimDoGesto…` — "toque longo defasado" a 1366 era só um `style=""` vazio no `#cotas2` (o passe de texto esconde e devolve a camada e o atributo fica escrito sem nada; a base faz igual): a comparação trata `style` vazio como ausente. `testHISTARRASTO` monta cada caso do zero, traz o módulo pra tela antes do arrasto (a 375 a página rolava e o toque caía fora) e o 2º de dois arrastos volta pro outro lado (em tela grande o 1º já encosta no vizinho).

## LARG-BORDA · iOS 743 (iPhone) e 744 (iPad): largura do último recurso encostada na aresta, em cima de texto do 2D, ou sumindo (Chefe 03/12/2026) — Claude 3
- **Erro:** P02 no iOS: "cortados pela borda de móvel 4" (demoScene/demoCores 1200 e 600). CHECAGEM2D no iPad: "parede sel 6: SOBRE 1560~1200" (este ficou pendente, ver abaixo).
- **Como reproduzir no Chromium:**
  - Borda: lugar padrão da largura 19 px mais baixo (gancho de teste `window.__cotasTesteDy=19`, simula a caixa de texto mais alta do WebKit, visto no iOS 742), com `__cotasSemLugar`. No 2f098ae4 + só o gancho, a 430x900x2, ficam 5 larguras na borda (Porta-tempero 200, Gaveteiro volante 400, 1P+Gav Ext 300, Cantoneira reta 300, Cantoneira livre 300).
  - SOBRE: demoScene com o mód 6 escolhido, a 360x780x2. A mensagem é a mesma do iPad.
- **Causa:**
  - O último recurso do LARG-ULTIMO só tinha os lugares da fase normal. Sem lugar limpo, caía no "encosta na aresta" (0044b874).
  - O lugar "limpo" não conferia texto do 2D que não cede (ex.: o `mb` "1560" do mód 6, posto ali pelo TXT-MIN), a própria linha riscando texto do 2D, nem botão/selo/trena.
- **Correção (draw2, LARG-ULTIMO):**
  - O último recurso tenta também 1, 2 e 3 linhas acima, por fora do móvel, e 2 linhas embaixo, por fora (`altB`).
  - A ordem continua limpo → encostada → na tela: a largura nunca some (LARGULTIMO). Quando não é limpo, fica em `G.__largUlt[mi].fim` ('encostada'/'riscada').
  - Quem acha lugar na fase normal fica idêntico. Por comparação de SVG, só mudam os grupos `data-ultimo` e o que eles empurram.
- **Tentativa descartada:** exigir também, pro lugar limpo, "sem texto do 2D que não cede por baixo", "linha sem riscar texto" e "sem botão". A família de cotas regrediu (AUDGRAF "1592" e P02 a 375 e 768: sem lugar limpo, a largura caía num lugar pior). Foi retirado.
- **Pendente (mostrado ao Chefe antes de decidir):**
  - A 360x780x2 (demoScene, mód 6 escolhido), o mód 1 (1200) não tem nenhum dos 28 lugares limpo: acima bate no aéreo, embaixo sai da tela ou cai em texto. Continua o "SOBRE 1560~1200", como no 2f098ae4.
  - No modo forçado (`__cotasSemLugar`), a 375 há 2 larguras sobre texto do 2D. O teste mostra isso só na mensagem.
- **Teste:** testLARGBORDA_LarguraNoUltimoRecursoSemArestaLinhaOuTextoENuncaSome.
  - Três modos: sem lugar; sem lugar com 19 px; normal com 19 px.
  - Falha no 2f098ae4 + gancho ("na borda 5" e "na borda 4") e passa depois.

## CAMADA-FORA-DESVIOS · iOS 744 (iPad): P02 "2D de hoje mudou · Guarda-roupa 4 vãos" e AUDGRAF "1592 cortado por uma linha" (Chefe 03/12/2026) — Claude 3
- **Erro:** com a camada 📐 ligada, o 2D de hoje do GR 4 vãos ficava diferente de com ela desligada. O AUDGRAF via o "1592" cortado por uma linha (iPhone e iPad).
- **Como reproduzir no Chromium:**
  - P02 com × sem a camada, a 600x1000x2 e a 900x1100x2: "Parede" (data-q W) em x 377.2 × 390.
  - Dentro da tela de 430, alargando o desenho pra 553 px.
  - AUDGRAF falha a 768x1024x2 com a mesma mensagem do iOS.
- **Causa:**
  - A ordem no draw é: base → camada (1ª passada) → desvios (AVISO-PD/COTA-BOTAO, cota do topo, nome da parede) → TXT-MIN.
  - Os desvios contavam os números e as linhas da camada como obstáculo (`outros` e `[data-cota] line`). O "Parede" andava por causa de um número da camada, então o 2D de hoje dependia dela (regra P02). O TXT-MIN já escondia a camada; os desvios do draw não.
- **Correção:**
  - No wrapper do draw (AVISO-PD), os desvios decidem com a camada escondida. O texto que cedeu pra ela conta como presente, igual ao TXT-MIN.
  - Se algum texto de cota (data-q) andou, `window.__camadaRefaz` faz a camada refazer no fim do draw, no mesmo ponto em que o TXT-MIN já refaz.
- **Teste:** testCAMADAFORADESVIOS_DesviosDoDrawNaoMudamO2DDeHojeComACamada.
  - P02 com × sem a camada no catálogo e nas demos, com o desenho na largura de hoje, em 553 e em 853 px.
  - Falha no 2f098ae4 (553: mudou 1) e passa depois.
  - AUDGRAF a 768x1024x2 falha no 2f098ae4 e no LARG-BORDA sozinho, e passa com esta correção.

## LARG-LADO · iOS 744 (iPad): CHECAGEM2D "parede sel 6: SOBRE 1560~1200" — largura do último recurso em cima da cota de posição (Chefe 03/12/2026) — Claude 3
- **Erro:** na demoScene com o mód 6 escolhido, a largura do mód 1 (1200) no último recurso ficava em cima do "1560", o `mb` do mód 6, que o TXT-MIN pôs ali.
- **Como reproduzir:** a 360x780x2, ou dentro da tela de 430 com o desenho estreitado pra 313 px. Nenhum dos 28 lugares é limpo: acima bate no aéreo, embaixo sai da tela ou cai em texto.
- **Decisão do Chefe:** B primeiro, depois A; nunca texto em cima de texto, e C (preferir "só riscado") não.
  - B: lugares ao lado do módulo, na altura da linha, só no último recurso.
  - A: a cota de posição, mais fraca que a largura, cede com o toque valendo.
- **Correção (draw2, LARG-ULTIMO):**
  - Lugar "de verdade limpo" (`lim_`): limpo como antes, mais sem texto do 2D que não cede por baixo (`t`), sem a própria linha riscando texto (`x`), sem botão (`p`) e sem colar noutra largura (`n`).
  - Ordem de escolha:
    1. `lim_` nos lugares de sempre;
    2. `lim_` ao lado do módulo, nas duas pontas, na linha e uma linha acima (B);
    3. lugar em que só cotas de posição (mt/mb/ml/mr/mp/sT/sR/sB/sL) ficam por baixo: elas cedem (A);
    4. os de antes: limpo antigo → encostada → na tela, e a largura nunca some.
  - Como a cota de posição cede: style com letra de 0,1 px e opacidade 0, com o style de antes guardado em `data-cedeu-st`, como os outros que cedem pra camada. Assim o 2D de hoje sem a camada é o mesmo (P02).
  - O toque continua valendo por um retângulo transparente `[data-alvo-q]` dentro da camada; `window.__qDe` leva o toque pro texto.
  - Diferença da tentativa descartada (LARG-BORDA): lá a exigência a mais virava a regra do "limpo" e, sem lugar, caía no encostado/riscado. Aqui, sem `lim_` nem A, volta exatamente ao de antes.
- **Testes:**
  - testLARGLADO_LarguraSemLugarNaoFicaEmCimaDaCotaDePosicaoEOToqueContinua: sonda do CHECAGEM2D com o desenho a 313 px. Exige, em qualquer tela, "camada em cima, colada ou riscada 0 · cotas que cederam sem alvo de toque 0". Falha no d3863c6b a 430 ("camada … 1", SOBRE 1560~1200) e passa depois; a 430 cede 1 (o mb).
  - Correção de revisão (Code 1/Chefe 03/12/2026): a 1ª versão do teste (e85e563a) devolvia a string de sucesso fixa em tela ≥ 600 sem conferir nada. Agora a regra é a mesma em todas as telas, sem resultado fixo por tamanho.
  - testLARGBORDA passa a exigir "sobre texto 0" e "linha risca texto 0"; no d3863c6b a 375 vinha "sobre texto 2".

## TORRE-TR · criar uma torre ao lado de outra desligava o tamponamento direito da que já existia (achado do Claude 6 no GEL-CRIA; Chefe 02/12, §12, opção b) — Claude 6
- **Erro comprovado:** no `newTpl`, uma torre/armário alto encostado no último criado fazia `last.tr=false`. O app mudava sozinho um módulo que já existia, fora do controle do REG12-CRIACAO.
  - Reproduzido com Torre quente + Torre quente, Despenseiro + Torre forno+micro e Armário alto 2P + Armário alto 2P (tr true → false).
- **Correção (opção b do Chefe):**
  - Se a torre anterior JÁ existia (não foi criada nesta ação: `fgNovo`) e tem o tamponamento direito, ela não muda.
  - A nova nasce sem o tl (é criação) e depois do tamponamento da vizinha, sem sobrepor.
  - Aparece a sugestão "Tirar tamponamento da junta" (a mesma barra do TAMP-JUNTA, com prévia "módulo 1: tamponamento direito sai · módulo 2: encosta (x …)", textos já traduzidos). O botão aplica e o ↶ volta.
  - O que se cria na MESMA ação (demos, modelos compostos) continua juntando como antes (REG12-CRIACAO 2).
- **Guarda-roupa (fam "gr"):** tem a mesma regra antiga. Por ordem do Chefe, só relatado, não aplicado (o teste registra "tamponamento da junta sai").
- **Aéreo:** caminho diferente; já não mexe no vizinho (sugestão "viz").
- **Testes que dependiam da regra antiga:** com a regra só para "um por vez", os 7 passam SEM mudar expectativa.
  - Os 7: EditorPorVaosGavetasColunaTorre, EditorPorVaosLixeira, I18N_GuardaRoupaLivre, LEDCAIXA, ORCCORTE, P01_Medidas, PlanoDeCorteTodaPeca.
  - Também passam: testReg12, testTLAUTO e os testI18N.
- **Teste novo:** `testTORRETR_…`, família de torres (quente, forno+micro, despenseiro, só nichos/micro, torre por vãos, armário alto).
  - Antes (e42eaeb6): "existente MUDOU · SEM sugestão · ↶ NÃO volta · reaberto MUDOU" (falha).
  - Depois: "existente igual · nova sem tl depois do tamponamento · sugestão · botão tira e encosta · ↶ volta · reaberto igual" + mesma ação "junta" (passa).
- **Estendido ao guarda-roupa (fam "gr"), mesma regra (b) (Chefe 02/12):**
  - Conferido antes:
    - porta de correr: o trilho é de cada módulo;
    - divisória compartilhada: só pelo "Unir" manual;
    - engrosso: `rt()` já conta.
  - **Dependência que a torre não tem:** módulos "sem lateral" ("Armário sem lateral direita (usa a do vizinho)", "Armário sem laterais (entre dois armários)", semLE/semLD). Com o vizinho mantendo o tamponamento, o lado sem lateral fica no tamponamento, não na lateral do vizinho.
    - Aviso técnico na mesma barra: "Módulo N · está sem a lateral esquerda e encosta no tamponamento do vizinho · não na lateral dele" (e o equivalente pro semLD). O botão é o mesmo "Tirar tamponamento da junta", com prévia e ↶, e o aviso some com ele.
  - **Traduções en/es:** 9 chaves novas. Os pedaços da barra de junção já existente também não tinham chave ("Junção", "dá pra tirar o tamponamento da junta de", "tamponamento direito/esquerdo sai", "Tirar tamponamento da junta").
  - **testTORRETR ganhou:**
    - `gr`: guarda-roupa, existente igual + sugestão;
    - `semlat`: aviso, traduzido, botão encosta na lateral, aviso some, ↶ volta, partsOf = corte nos dois estados;
    - `barraTr`.
    - Antes (e7c10f0b): falha. Depois: passa.
    - Os 7 que dependiam da regra antiga e os de criação, I18N, GR e espelho passam (22).
- **Risco identificado (NÃO mexido, Chefe 02/12):** "Armário sem lateral direita (usa a do vizinho)" nasce com `tr=true`, ou seja, com tamponamento num lado sem lateral. Já era assim antes; fica registrado.
## PLANO F × D · o testNOMEIPAD media o plano rápido ou o melhor conforme a velocidade da máquina (risco de teste) + riscos identificados (03/12/2026, medição do Claude 5 a pedido do Chefe; achado inicial do Code 2)
- **Premissa verificada:** "o otimizador para pelo relógio (120 ms)". NÃO procede desde o N11 (27/11). O limite é de trabalho (peças²/50 por tentativa, `CUTK`), as sementes do embaralhamento são fixas, e o relógio só reparte a busca de fundo em fatias de 28 ms.
- **Medição** (Chromium, CPU 1×, 4× e 6× via CDP; demo + 20 móveis do catálogo + os 20 juntos, 22 cenas):
  - Os 3 planos ficaram idênticos nas 3 velocidades, em 22/22 cenas: F (rápido, o que abre), N (normal, usado pelo orçamento quando o plano não foi aberto) e D (o melhor, que chega depois e troca a tela). Idênticos em nº de chapas, aproveitamento, posição de cada peça e orçamento. **Comportamento correto.**
  - F × N × D na mesma máquina: chapas, aproveitamento e orçamento iguais nas 22. A posição das peças difere: F≠D em 15, F≠N em 13, N≠D em 9.
  - O D chega na tela (demo) em 1,0 s a 1×, 4,9 s a 4× e 6,5 s a 6×.
- **Risco de teste (corrigido):**
  - Os dois testNOMEIPAD mediam com 150 ms fixos depois de abrir o plano. Pegavam F ou D conforme a velocidade: o teste de antes passava a 6× (F) e falhava a 1× (normal 281, ipad 297).
  - Agora medem o F de forma determinística (busca de fundo cancelada), com os números de sempre (288/301/293), e o D depois do "✓" (279/297/291), com a regra "nenhum nome do normal some no iPad" nos dois.
  - Prova: 10 execuções a 1× e 10 a 6× com os mesmos valores (abaixo).
- **Riscos identificados** (sem mudança, levados ao Adauto pelo Chefe):
  - (a) O papel e a tela podem ter arrumação diferente. Imprimir/PDF imprime a tela: se a pessoa imprime antes do D chegar (até ~6,5 s num aparelho lento), sai o F; depois a tela mostra o D (posição diferente em 15/22 cenas). Chapas e valor iguais nas 22 medidas.
  - (b) O orçamento usa o N ou o D, conforme o plano tenha sido aberto antes. Iguais nas 22 em valor, mas nada garante isso em todo projeto.
  - (c) O D, que é o plano que fica na tela, mostra ~9 nomes a menos que o F: nos 2 projetos de 301 peças do teste, 279 × 288 na métrica normal e 297 × 301 na do iPad. Arruma mais apertado e mais peças saem só com o número.
- **Sem erro comprovado.** DXF (peças em fila), "Enviar projeto" (recalcula o mesmo plano) e salvar/reabrir não dependem do momento.
- **Prova (10 execuções seguidas a 430x900x2 com CPU 1× e 10 com 6×):** 20/20 iguais. F: 288 normal, 301 iPad, 293 métrica alta. D: 279, 297, 291. Os dois testes passam (16 s a 1×; 90–98 s a 6×).
## FT-FUNDO · parede do fundo igual às do lado na fita da cava (Chefe 02/12: "as 3 paredes mostram a mesma realidade") — Claude 6
- **Diferença comprovada (já existia):** na parede do fundo a porta/frente fechada é `poly` e o FT-PORTA (`ftClipAll`) cortava a fita pela CAIXA da porta. A fita atrás da cava sumia; na asa, depois do FT-ASA, ela aparece.
  - Área de fita das laterais à vista, fundo × asa: Aéreo 2 portas 12960 × 13013; Gaveteiro 3 gavetas 10051 × 10633 (mm²).
- **Correção (só desenho):**
  - `pfFr` aceita também a porta fechada desenhada por `poly` (contorno [z,y] em x, espessura ≤ 40).
  - Essa frente sai do FT-PORTA e do `cobre()` (corte pela caixa) e é cortada pelo contorno no FT-GLOBAL, igual à asa.
- **Teste:** `test3DSOLIDO`, linha `vis` (área da fita das laterais à vista, iguais nas 3 paredes; Aéreo 2P, Gaveteiro 3G, Balcão 2P).
  - Antes (ea4a759b): DIFERENTES (falha).
  - Depois: iguais (passa).
  - A linha `fta` (fita dentro de frente fechada pelo contorno) continua 0.
- **partsOf, lista e corte idênticos:** hash de `partsOf` + `cutGroups` em 287 cenas (catálogo nas paredes f/e + demoScene, demoSala, demoCloset), sem ids. Resultado: 286 iguais antes × depois.
  - A demoSala muda entre duas rodadas da MESMA versão, então não é desta mudança.
- **testCANTOSOMBRA:** "vizinhas" 4390f20f → 3b36cc8c e "cantoSemLinha" 7ab7cb34 → 81d8042c (depois do FT-ESPELHO, que dá a divisão canônica da fita cortada pelo contorno), com OK do Chefe condicionado à conferência do Code 2. Caixa por caixa (pacote × FT-FUNDO, 2 demos + 10 cantos): só pedaços de fita mudaram. Dados, soDesenho e linhas continuam iguais.

- **Reprovado em 888d3114 (Chefe 02/12, 6 testes) → correção na causa (03/12):**
  - **Causa 1, escopo vazado:** a exclusão do FT-PORTA pegava `poly || pf`. Com isso as portas de PERFIL (asas e móvel livre girado) também saíam do corte pela caixa, e o FT-FUNDO é só da parede do fundo. Correção: sai do FT-PORTA só a porta `poly` aceita pelo `pfFr`; a `pf` continua como no pacote.
    - Prova: no Gira45 (balcão livre, portas pf) a lista de caixas fica idêntica ao pacote, 108/108.
    - Passam ToPeca (canto 21 → 16, antes 3), Gira45 e PlantaAngulo (v1/v1b).
  - **Causa 2, ordem do corte:** antes, o FT-PORTA cortava a tira pela porta PRIMEIRO e o corte geral (`cobre`) vinha depois. No 888d3114 o contorno da porta ia por último e passava pela redivisão canônica (`canon`), então a mesma área saía em outros pedaços (ex.: a tira inteira da frente da lateral do gaveteiro virava 3 pedaços → "tira da frente da lateral não").
    - Correção: na parede do fundo o contorno (poly) corta primeiro e sem `canon` (lá a ordem das frentes é sempre a mesma). O `canon` fica só onde entra frente pf (asas, FT-ESPELHO).
    - Prova: gaveteiro com os mesmos pedaços do pacote; só muda o vão da cava.
    - Tentativa descartada: faixas do `canon` no comprimento da fita. Consertava o Gira45 e quebrava o gaveteiro, porque a divisão antiga dependia da ordem e não de um eixo.
  - **O que sobra é só fita da cava (classificado: comportamento pedido pelo FT-FUNDO, expectativa depende do OK do Chefe):** toda fita dentro da CAIXA da folha fica FORA do contorno (sonda contorno × caixa, 7 módulos do teste: 4/3/3/6/1/4, todos "fora (cava)", 0 dentro do contorno).
    - testFitaNaoFicaDentroDaPorta (a): mede pela caixa da folha.
    - testFitaDoRebaixo m4 7 → 8, m5 11 → 12, m6 24 → 30: base/laterais à vista na cava chanfrada do basculante, da torre e do guarda-roupa.
    - testQuadro3D 716 → 717: a "Base superior" da "Torre para eletros com laterais até o piso" aparece na cava da porta de cima. O quadro dela bate com a peça.
    - testCANTOSOMBRA "vizinhas" 3b36cc8c → 938168bd (o mesmo hash do 6696ac88; o 3b36cc8c vinha da causa 1).
    - testCANTOSOMBRA "cantoSemLinha" 81d8042c → 7ab7cb34: volta ao valor do pacote (e42eaeb6), porque a porta de perfil do canto voltou ao corte de antes.
  - **Expectativas atualizadas (OK do Chefe 03/12, commit separado, cada uma comentada no teste; condicionado à conferência item por item do Code 2):**
    - (a) mede pelo contorno, continua exigindo 0; a contagem pela caixa fica como linha informativa c0…c6 = 0/4/3/3/6/1/4.
    - FitaDoRebaixo m4/m5/m6 = 8/12/30; dentro da travessa continua 0.
    - Quadro3D 717.
    - CANTOSOMBRA vizinhas 938168bd e cantoSemLinha 7ab7cb34.
    - testLateralDoMeioJuntoDasGavetas tresD: fita da lateral do meio na cava 25h,25h → 44h,44h (OK do Chefe 03/12, achado na bateria completa).

## demoSala varia entre duas rodadas da mesma versão em partsOf+cutGroups (achado do Claude 6 ao conferir o FT-FUNDO; explicado pelo Code 2) — comportamento correto / risco para quem faz hash
- **O que varia:** `cutGroups().map[...].src[].pk` do "Batente lateral/superior da porta embutida". É o id do painel (`S.rp[].id`), criado com `Date.now()` quando a demo monta o painel. Não é geometria: medidas, quantidades e nomes são iguais.
- **Salvar e reabrir:** o id continua o mesmo (1796258458642 → 1796258458642).
- **Classificação:** comportamento correto. Risco para quem compara hash de `cutGroups` entre cenas criadas do zero: tirar o `pk`/ids do resumo (como o testCANTOSOMBRA já faz com o `uid`).

## HIST-SOLTO · o ↶ desfazia várias ações de uma vez depois de um gesto que terminou fora do desenho (Chefe 03/12, regressão do HIST-ARRASTO 8185c29d no candidato; causa achada pelo Claude 6) — Claude 7
- **Erro:** testRipadoOuPainelLisoTocaNoVaoEJaCriaNaFrenteOuNaParede a 1366 (b348903e e e42eaeb6 passam; b89f531e em diante falha): "desfez: 1 criado → 0,2570 3200x415 ripado…" e, depois, `TypeError: Cannot read properties of undefined (reading 'id')` (o ↶ voltava até a montagem da parede, S.rp[0] some). Reproduzido na fa29f075 a 1366 e 430. ERRO DO APP (o ↶ desfazia demais), não só do teste.
- **Causa raiz:** o `drag` do desenho só volta a null no pointerup/pointercancel do próprio `#svg`. Gesto que termina fora dele (bolinha do ripado, dedo solto em cima do painel, pointercancel em outro elemento) deixava o `drag` velho. O HIST-ARRASTO (só a 1ª mudança do arrasto abre passo, `drag.__h`) passou a juntar TODAS as ações seguintes num passo só.
- **Correção (na causa, sem tirar o HIST-ARRASTO):** no fim de qualquer gesto (pointerup/pointercancel em captura no window), se depois do tratamento normal o mesmo `drag` continua lá, ele é marcado como acabado (`__fim`) e o histTick não o trata mais como arrasto vivo. O arrasto de verdade continua um passo só (testHISTARRASTO).
- **Testes:** novo `testHISTSOLTO_GestoQueTerminaForaDoDesenhoNaoJuntaAsAcoesSeguintes` (pointerup e pointercancel fora do desenho + 2 ações + ↶ desfaz só a última): falha antes a 1366, passa depois a 1366/430/820. testRipadoOuPainelLiso… passa a 1366/430/820; testHISTARRASTO e testDESEMP2D_Arrasto continuam passando. Varredura: bateria completa a 1366 e 430 na 86e01cd9 (874 testes; 205 usam ↶/histórico): 1366 873/874, 430 874/874. A única falha (testRodapeIgualPintarPorDentroEletroSemAzulEPortaAmortecida "amort" a 1366) passa isolada 3/3 na 86e01cd9 e 2/2 na fa29f075: oscilação de carga (2 navegadores em paralelo), não regressão.
- **Lição (Chefe):** pacote que mexe em histórico roda a bateria completa, não só a família.

## LARG-LADO-2 · revisão do Code 1/Chefe: a 768x1024x2 o "total 360 com tamponamento" sumia nos módulos de 300 (Chefe 03/12/2026) — Claude 3
- **Relato:** no e85e563a, no "1P+Gav Ext 300mm" e na "Cantoneira reta 300mm", a largura "300" saía de cima (y 247) pra baixo (y 462) e o "total 360 com tamponamento" ficava oculto. No d3863c6b os dois apareciam.
- **Causa (medida):**
  - No d3863c6b o "300" ficava em 57,247–77,261 (px de tela) e o selo "Cotas em mm" (#untag) ocupa 25,239–114,257: eram 10 dos 14 px do número embaixo do selo.
  - O LARG-LADO recusou esse lugar pela marca `p` (selo por cima); o limpo antigo não olhava isso.
  - Dos 32 lugares, os de cima ficam sob o selo, saem da tela ou encostam na aresta, e os laterais caem no selo. Só os de baixo, por fora, são limpos, e fazem o total (fraco) ceder.
- **Mesma varredura** (catálogo e demos, 2600/2700, 8 telas, comparado com o d3863c6b e ruído 0 entre duas rodadas dele):
  - 0 casos de "cedeu e antes não cedia" a 1366, 375x667, 375x812, 820 e 1024.
  - A 430: os dois totais acima e a "cuba 500 × 400" da demoScene com o mód 4 escolhido. Ali o "1200" antigo ficava a 1,5 px do "820" vermelho (sT|2), colado, abaixo dos 3 px do COLADOS.
  - As imagens de antes e depois ficaram no scratchpad da sessão do Claude 3 (p768_antes_depois.png e pc4_antes_depois.png), não no repositório, que é público.
- **Decisão do Chefe (opção a):** não é regressão; troca um defeito (largura sob o selo ou colada) por "o texto fraco cede e volta ao aproximar".
- **Ajustes:**
  - Entre os lugares de verdade limpos, primeiro o que não faz nenhum texto de hoje ceder (marca `e`); o que faz ceder só se não houver outro.
  - Gancho de teste `window.__largVelho`: o último recurso escolhe como o d3863c6b. Sem ele, igual. O teste compara na mesma página, antes × agora, o texto do 2D que fica escondido.
  - A cota de posição que cede (caso A) ganha `aria-hidden="true"`; o valor de antes fica em `data-cedeu-ah` e volta quando a camada refaz. Os normalizadores da P02 e do CAMADAFORADESVIOS restauram também esse atributo.
- **Teste:** testLARGLADO2_TextoQueCedeuSoNosCasosCombinadosEVoltaAoAproximar.
  - Aceita só os 3 casos combinados; qualquer outro "cedeu e antes não cedia" falha.
  - Nos dois módulos de 300, exige a largura visível fora do selo e dos botões, e o total voltando com zoom.
- **Risco identificado (tela 375 sem lugar livre) e exceção travada (Chefe 03/12/2026, opção 2):**
  - **Caso:** a 375x667x2 e 375x812x3, no 1P+Gav Ext 300 e na Cantoneira reta 300, o "300" (~21 px) é mais largo que o módulo (~20 px de tela), e a tela não tem nenhum lugar livre:
    - por dentro, os lugares encostam na aresta;
    - acima e embaixo, saem da tela;
    - à esquerda, sai da tela;
    - à direita, cai no selo "Cotas em mm" (25,379–114,397), no "Parede 4000" (data-q W, 136,373–193,384) ou nos botões 🔓🗑🧮 (210–337).
    - A largura fica sob o selo, como no d3863c6b.
  - **Tentativa descartada (LARG-LONGE, opção 1):** lugares mais longe ao lado, na altura da linha, com linha-guia, só no último recurso. Numa 1ª versão o "300" ia pra 127,379 e o "Parede 4000" (alvo de toque da parede) cedia; o testLARGLADO2 pegou isso a 375. Restrita a "nada cede", não mudava nenhum caso. Foi tirada (sem código morto).
  - **Exceção no testLARGLADO2:** só esses 2 módulos, só em tela < 400. Exige que a largura apareça limpa ao aproximar (zoom no módulo, fora do selo e dos botões) e que o painel do módulo mostre 300.

## CAMADA-FORA-WK · iOS 745 (iPhone): testCAMADAFORADESVIOS a 553 "mudou 1 · Guarda-roupa 4 vãos, Parede x 377.2 × 390" (Chefe 03/12/2026) — Claude 3
- **Erro:** no iPhone (WebKit), com a camada ligada, o nome da parede (data-q W) do GR 4 vãos ainda andava 12,8 px com o desenho a 553 px. O mesmo teste passa no Chromium.
- **Causa (comprovada no WebKit, iPad real, run 746: "CAMADA-FORA-WK diag: camada escondida: getClientRects 1 · largura 20.1 · AppleWebKit/605.1.15"; no Chromium dá 0 · 0. Depois da correção, CAMADAFORADESVIOS e P02 passaram no iPad):**
  - O CAMADA-FORA-DESVIOS esconde o grupo #cotas2 com style display:none enquanto os desvios decidem.
  - Os desvios (desvia, desviaCotaTopo e desviaParede) escolhem obstáculo só por getClientRects().length, sem olhar o estilo.
  - No WebKit, o texto SVG dentro do grupo escondido ainda devolvia caixa, então os números da camada continuavam contando.
  - O TXT-MIN não sofre disso porque confere o estilo calculado (visivel()).
- **Reprodução no Chromium:** a regra `#svg #cotas2{display:inline!important}` deixa a camada escondida com caixa. No 54135017 a 430x900x3 a P02 com × sem a camada dá a mensagem do iPhone (x 377.2 × 390).
- **Correção:**
  - Os desvios excluem explicitamente o que está dentro do #cotas2: textos e linhas obstáculo, as linhas da cota do topo e a busca da própria linha de desvia e desviaParede.
  - Assim não depende de como cada navegador trata o grupo escondido.
  - No Chromium o resultado não muda, porque a camada já não tinha caixa.
- **Teste:** testCAMADAFORAWK_CamadaEscondidaComCaixaNaoMexeNosDesvios.
  - É o CAMADAFORADESVIOS com a camada escondida mantendo a caixa.
  - Falha no 54135017 a 430x900x3 ("hoje mudou 1", "553 mudou 1") e passa depois.
## GEL-CRIA · caixa da geladeira nova nascia com o tamponamento dentro do vizinho (contraprova do Code 2; Chefe 02/12) — Claude 6
- **Erro comprovado:** "Torre só os nichos" + "Caixa da geladeira" (SbS ou duplex) ao lado.
  - Ritmo do app (uma ação, depois a outra): a caixa nasce em x 635 com o tamponamento esquerdo (15 + engrosso) DENTRO da torre (14 sobreposições no 3D).
  - Script tudo no mesmo instante (sondas): a caixa anda pra 665 no desenho seguinte e a geladeira fica no lugar provisório (x 659), 3–6 mm dentro do tamponamento. O A7 trata como projeto aberto e só avisa.
- **Causa raiz:** o GEL-TAMP (Adauto 23/11: caixa nova com tamponamento dos dois lados) é ligado no `marca` (wrapper do `newTpl`) DEPOIS que a criação escolheu o lugar da caixa sem ele. A geladeira é posta no meio desse lugar provisório.
- **Correção (só na criação):** no `marca`, quando o GEL-TAMP liga um tamponamento que a caixa nova não tinha, roda a passada de posição (`confineAll`) ainda na ação de criar.
  - REG12-CRIACAO 3: quem escolheu o lugar do novo foi o app, então o novo não nasce em cima de nada e o vizinho não anda.
  - A geladeira vai pro meio do lugar final.
  - Projeto aberto não passa por aí: abre igual, só com o aviso A7.
- **Teste:** `testGELCRIA_…` (torre ou balcão ao lado, e sozinha; SbS e duplex; projeto antigo com a geladeira fora do meio).
  - Antes (e6d0f9c9): "tamponamento no vizinho 14" (falha).
  - Depois: 0, geladeira no meio, vizinho igual (passa).
- **Risco identificado, NÃO corrigido (fora do escopo, levado ao Chefe):** criar um módulo encostado numa torre desliga o tamponamento direito da torre que já existia (tr true → false). Acontece também com "Torre só os nichos" + "Torre quente". Ver contra REG12-CRIACAO (1).
- **Tamponamento de baixo × geladeira:** decisão do cliente; vai para o aviso (item 4 dos avisos).

## TORRETR-IOS · teste da torre falha no iPad real com "TypeError: Load failed" (03/12/2026)
- **Módulo:** bateria (`ios/ArquemestreTests/EditorWebKitTests.swift`), `testTORRETR_TorreNovaAoLadoNaoMexeNaExistenteSugestaoComBotaoEDesfazer`. O editor não muda.
- **Como reproduzir:** iPad real, run 746 (cf57658b). O teste falha 2/2 com `TypeError: Load failed`.
- **Causa raiz:** o corpo do teste lê `i18n/en.json` e `i18n/es.json` com `fetch`. O teste abria o editor com `editor()` (file://), e no WKWebView por file:// o fetch da própria pasta falha. No Chromium da bateria a página vem por http, por isso lá passava.
- **Correção:** abrir com `editor(appScheme: true)` (arque:// pelo BundleSchemeHandler, como o app abre). É o mesmo mecanismo dos testes que já leem os dicionários e passam no iOS: `testI18N_*` (4) e `testTEXTOINTERNO_`. Nenhum assert mudou.
- **Outros testes conferidos:**
  - Todo `fetch(` da bateria: só o TORRETR abria por file://. Os outros 5 já usam appScheme, e o SCRIPTINTEIRO usa `__fonteHTML`.
  - `testGELCRIA_` não usa fetch.
  - A parte do guarda-roupa está dentro do próprio teste TORRETR.
- **Validação:**
  - Chromium nas 3 telas (1366x768x1, 430x900x3, 820x1180x2): TORRETR + GELCRIA + I18N + TEXTOINTERNO deram 7/7 em cada.
  - No iOS: pendente, até o próximo run do CI.

## STW-CLAMP · pedra da parede do lado mudava sozinha ao abrir o 3D (erro comprovado; 03/12/2026, Claude 5 com ok do Chefe; achado no PEDRA3D)
- **Módulo:** editor (`app/src/main/assets/editor.html`), 3D das paredes do lado (`build_stw`) e passadas `roomClamp`/`confineAll` (bloco "item 31", `KN`/`PEND`).
- **Como reproduzir (base 1351afb4, cena demo):**
  1. 2D, parede Esquerda, ＋ Pedra → x 2620, w 300 (a parede tem 2920);
  2. salvar e reabrir → continua 2620;
  3. abrir o 3D → x 2300, e fica assim no projeto (o JSON muda).
- **Causa raiz (comprovada com armadilha no `x` da pedra e pilha de chamadas):**
  1. A passada `roomClamp` do 3D devolve à posição o que é "conhecido" e encaixa o que é "recém-criado". O `loadState` marcava como conhecido só `S.mods`, `S.stones` e `S.fr`; as pedras do lado (`S.stw`) ficavam como recém-criadas pra sempre.
  2. O fim da ação (`PEND`) também só marcava `S.mods`, `S.stones` e `S.fr`. A pedra do lado criada no 2D só virava conhecida porque a vista da parede estava aberta naquela hora (`S.stones` = as do lado).
  3. **2600 × 2920:** o comprimento da parede do lado, quando não está gravado, vem do `roomD()`, que olha módulos, pedras, aberturas e ilhas (mínimo 2600). O `build_stw` lia esse comprimento **depois** de esvaziar o estado (troca temporária), então dava 2600. Com o projeto inteiro dá **2920 (o certo)**, que é o que as paredes do 3D e a vista do 2D (`S.W` da vista) usam.
     - Dentro da vista da parede, `wallCfg('L').len` também responde 2600 pelo mesmo motivo (o conteúdo trocado). Ali o que vale é o `S.W` da vista.
- **Correção (3 linhas, no mecanismo da causa):**
  - `build_stw` lê o comprimento antes da troca;
  - `loadState` e o fim da ação marcam `S.stw` como conhecida, igual a `S.stones`.
  - Projeto antigo cuja pedra já foi empurrada fica como está (não volta sozinho).
- **Família conferida (Chromium, 430 × 900):** as duas laterais, pedra do fundo em U, aberturas, eletros, painéis e rebaixo nas paredes do lado; abrir/fechar o 3D, trocar a vista, salvar e reabrir.
  - Base: só a pedra do lado mudava.
  - Depois: JSON idêntico nos 3 casos.
  - A pedra da parede direita (x 400) já era desenhada no lugar certo e continua igual.
- **Teste:** `testSTWCLAMP_AbrirO3DTrocarVistaSalvarEReabrirNaoMudaPedraDaParedeDoLadoNemOResto`. Falha na base (`abrirFechar3D` com x 2620 → 2300) e passa depois.

## COTAS-1X · COTAS-RAPIDAS item 3: a camada 📐 rodava 2× por draw por causa do TXT-MIN (Chefe 03/12/2026) — Claude 3
- **Problema (desempenho, sem erro visual):**
  - O 1º draw de cada tarefa desenhava a camada logo depois do 2D de hoje (MEDIDAS-CACHE), antes dos desvios (AVISO-PD) e do TXT-MIN.
  - Quando o TXT-MIN (ou um desvio) mexia em texto, a camada era refeita no fim do mesmo draw.
  - Com 30 módulos, a CPU 4× e a 430, o draw levava ~1,2 s, a maior parte em duas passadas da camada.
- **Por que dá pra fazer uma passada só:** desde o CAMADA-FORA-DESVIOS e o CAMADA-FORA-WK, os desvios e o TXT-MIN decidem sem a camada (regra P02: o 2D de hoje é o mesmo com ela ligada ou desligada). A 1ª passada não influía no resultado final.
- **Mudança:**
  - O embrulho da camada (MEDIDAS-CACHE) só marca `window.__camadaAgora` quando o TXT-MIN está carregado (`window.__txtMinCuida`).
  - O embrulho do TXT-MIN, depois do `passa()`, desenha a camada uma vez, contra os textos finais.
  - Os outros caminhos (draw seguidos na mesma tarefa → microtarefa; zoom → setVB; arrasto → espera) não mudam.
  - Gancho de teste `window.__cotas2x`: volta ao jeito antigo pra comparar na mesma página. Contador só de leitura `window.__camadaN`: quantas passadas a camada fez.
- **Resultado (mesma página, 1 × 2 passadas, catálogo, demos, 5/15/30 módulos, com e sem escolha, mm e cm, 6 telas):**
  - Desenho idêntico, elemento por elemento, menos atributos de controle das passadas:
    - o `style=""` que o TXT-MIN deixava no #cotas2;
    - o `data-cedeu` que sobrava em texto que o TXT-MIN escondeu depois da 1ª passada;
    - o `data-cedeu` do alvo do CAMPONUM, que a 2ª passada apagava (no jeito novo ele fica, como o TXT-MIN pôs).
  - As outras diferenças vistas eram ruído, porque aparecem também 2× contra 2×:
    - o viewBox dos módulos "livre · montar do zero" anda por temporizador de zoom;
    - a posição #205 (linha × "Parede") troca de cena a cada rodada.
- **Tempo (30 módulos, CPU 4×):** 430x900x3 1211 → 729 ms; 1366 869 → 630 ms. A meta de 150 ms não sai só disso, ver as medidas do COTAS-RAPIDAS.
- **Teste:** testCOTAS1X_CamadaUmaVezPorDrawComOMesmoDesenho.
  - Exige o mesmo desenho e 1 passada por draw.
  - No cf5a65e4 + o contador, "passadas da camada por draw 2".

## COTAS-PODA · COTAS-RAPIDAS: custo da passada única da camada (Chefe 03/12/2026) — Claude 3
- **Medida (94b9a4fe, 30 módulos, CPU 4×, 430x900x3):**
  - A camada sozinha leva ~530–630 ms e faz ~10.500 leituras de caixa pra 32 cotas.
  - O tempo vai em layout forçado: cada lugar testado escreve no SVG (x do número ou translate do grupo) e a leitura seguinte força layout, ~1.100 vezes por draw.
  - Por quem chama a leitura: linhas() relê as linhas da cota, segs_/getScreenCTM, cabe() e o rect do número.
  - Ler em lote não resolve: o que custa é o número de lugares escritos.
- **Cache de linhas() por transform:** exato, mas o ganho foi só ~5% (o layout continua sendo forçado pela leitura do número). Não entrou.
- **Mudança (poda conservadora, pendFn_ do draw2):**
  - Uma leitura de referência por cota (caixa do número, x, translate do grupo e matriz da tela do pai). Com ela, a caixa de cada lugar dado por posição é prevista por conta (translação × matriz).
  - Se a caixa prevista, encolhida 2 px, já reprova o lugar, ele fica reprovado sem escrever nem ler o DOM. Só contam reprovações que pioram com caixa maior:
    - nos lugares alternativos: fora da tela, borda de outro módulo, obstáculo do 2D ou número já posto;
    - no laço do "cede": só o que ceder não resolve (fora da tela, borda, obstáculo que não cede, largura já posta, ou número já posto quando a cota não é largura);
    - no último recurso: só fora da tela; a anotação d:false guarda a caixa prevista.
  - O último lugar de cada lista é sempre medido, porque o estado dele é usado depois.
  - Texto girado não é previsto. Depois de um lugar dado por função (pode mudar âncora ou giro), a previsão desliga pra aquela cota.
  - O erro de arredondamento da previsão (float32, < 0,01 px) fica muito abaixo da folga de 2 px.
  - Gancho `window.__cotasSemPoda` (só teste) e contador só de leitura `window.__cotasPodaN`.
- **Resultado:**
  - Mesmo desenho nas 6 telas: com × sem a poda na mesma página, em 315 cenas, 0 diferenças.
  - Camada sozinha (30 módulos, CPU 4×, 430): 627 → 412 ms.
  - Leituras do número pelo 1º ponto: 544 → 92.
- **Teste:** testCOTASPODA_LugarReprovadoPorContaSemMudarODesenho.
  - Exige mesmo desenho e "lugares podados" (>100 na varredura).
  - Falha no 94b9a4fe ("lugares podados false").

## ARRASTO-375 · testDESEMP2D_ArrastoSegueODedoEMostraONumeroDeVerdade "numeroInventado 2–3" a 375x667x2 no publicado 48afae4e (Chefe 03/12, achado do Code 1) — Claude 7
- **Erro relatado:** a 375x667x2, durante o arrasto, 2–3 "números que o modelo nunca teve". Reproduzido na 1351afb4 com a CPU 4× (5/5 falham; na máquina rápida o teste antigo passa nas 6 telas).
- **Quais números (sonda quadro a quadro, CPU 4×/6×/8×):** sempre a distância até o vizinho da esquerda (`ml`) no fim do arrasto, ex.: tela "1500" com o módulo em x=6065. O teste anotou o modelo ANTES do quadro (x=6070, distância 1505); no quadro o modelo resolve a posição e o limite da parede da direita (folga 35 mm) põe x=6065 → distância 1500 = o número mostrado. Em 10 rodadas: 0 número diferente do modelo do mesmo quadro. O "2–3" é contagem de QUADROS (o mesmo 1500 fica em 2–3 quadros), não de números.
- **Por que só a 375:** o teste arrastava 160 px fixos. A 375 isso dá ~3400–4000 mm: o módulo atravessa os vizinhos pelo §12 ("sobreposto" na foto) e chega na parede, onde o modelo corrige a posição depois do evento. Nas telas maiores os 160 px não chegam lá.
- **Causa raiz:** do TESTE (amostragem antes do quadro + arrasto em px, não em mm), não do app: o número na tela é sempre um valor que o modelo teve. Mesma causa já achada e corrigida no pacote ipad1024-r (ARRASTO-MM, 1d6fd10d), que ainda não entrou na base.
- **Correção (só o teste, a exigência é a mesma):** arrasto de 300 mm em 60 quadros depois da folga do toque (SEL.mov), em qualquer tela; o modelo é anotado também depois do quadro. Antes/depois a 375x667x2 CPU 4×: 0/5 → 5/5. Normal (sem freio) a 375x667x2, 375x812x3, 430, 820, 1024, 1366: passa (o antigo também passava sem freio).
- **Defeito DE VERDADE visto junto (no publicado):** no teste antigo a 375 com CPU 4×, "desfazer: mods 5,1305,6065,… (era 2605)": arrasto que ATRAVESSA o vizinho e solta com a pergunta do §12 aberta → o ↶ não volta à posição de antes. É o HIST-ATRAVESSA, corrigido no ipad1024-r (testHISTARRASTO atravessaDesfaz/Cancela/Coloca), ainda fora da base.

## IPAD-1024 · 4 testes falhando a 1024x1366x2 no publicado dfb7461a (Chefe 03/12) — Claude 7
- **testDOISTOQUESNAHORA / testDOISTOQUESJANELA ("item tocado de propósito: door2"): TESTE DEPENDENTE DE TELA.** Nessa tela o item door1 do menu fica a 29 px do ponto dos 2 toques (820: 54 px; 430: 119 px; SEL.dd = 40). Pela regra aprovada (o toque que começa a ≤ SEL.dd do ponto dos 2 toques, dentro da janela da guarda, só fecha) o app está certo. Correção só no teste, exigência igual (door1): com o item dentro do raio, o toque deliberado espera a janela (2×SEL.dt) passar. Passa em 1024x1366x2, 820x1180x2, 430x900x3, 1366x768x1 e 375x667x2.
- **testTELAFICA_Desfazer ("↶ MEXEU 52 px"): ERRO DO APP nessa largura.** A página não rola a 1024x1366; o ↶ troca o módulo escolhido e o título da barra vira "Tipo: Base" → "Tipo: Superior" (211 → 238 px); a `.bar` (flex-wrap) estava no limite e quebra em 2 linhas (55 → 107 px): a tela inteira desce 52 px. Também ao tocar num módulo de outro tipo. Varredura 900–1100: hoje só pula na faixa ~1020–1044 px. A opção (a) (título que encolhe com "…") muda a barra abaixo de 1020 (fere "onde cabe hoje nada muda"); decisão pendente com o Chefe entre (a') e (b).
- **testTamponamentoAutomatico… ("arraste3D forno x 960"): COMPORTAMENTO DO APP.** O ímã do arrasto (3D `mvSnap` 45 mm; 2D `snapMod`) usa como alvo a face do vizinho COM o tamponamento automático: com Eauto30/Dauto30 o forno fica preso na junta (x 960). Arrastando em passos até encostar ele nunca passa (1024/820: 960; 430: se afasta até 1065). O teste só chegava a 900 quando o arredondamento de pixel da tela pulava o ímã. Pergunta pro Adauto (Chefe): o ímã deve ignorar o tamponamento AUTOMÁTICO como alvo? Teste sem mudança até a decisão.

## PINCA-NUMERO · pinça com o 2º dedo em cima de um número não dava zoom (Chefe 03/12, testZOOMNAOSELECIONA a 820x1180x2; já na 2f098ae4) — Claude 7
- **Erro:** "2º dedo fora: escolha igual · sem zoom" a 820. O 2º dedo caía na área de toque de um número (alvo do TXT-MIN, `data-tmin-alvo`) e o ouvinte de captura do CAMPO-NUM (linha ~4380, `document` pointerdown) parava o evento pra abrir a medida: o `#svg` nunca via o 2º dedo (ptrs=1, pinça não começa). Em 430/1366 o mesmo ponto não tinha número em cima: por isso só a 820. ERRO DO APP (vale pra qualquer tela quando o 2º dedo cai num número).
- **Correção:** toque não primário (2º dedo) não é toque em número; e o toque de número começado pelo 1º dedo deixa de valer (virou pinça).
- **Teste:** `testPINCANUMERO_SegundoDedoEmCimaDoNumeroDaZoom` (2º dedo em cima do número da largura: dá zoom e a medida fica fechada; 1 dedo no número continua abrindo a medida). Base falha em 430/820/1366; depois passa. testZOOMNAOSELECIONA passa em 375/430/820/1024/1366.

## ZOOM-ANCORA · no Chrome a página rolava sozinha no + / ⌂ da vista (Chefe 03/12, testZOOMROLADA a 820x1180x2; já na 2f098ae4) — Claude 7
- **Erro:** "ROLAGEM MUDOU 300→348" a 820 no Chromium. Nada fora do desenho muda de lugar no zoom (medido: só `#mod`/`#cotas2` dentro do SVG); com a ancoragem desligada (como o Safari) a rolagem fica igual. Causa: a ancoragem de rolagem do Chrome escolhia como âncora um elemento DE DENTRO do desenho; o zoom move esse elemento e o Chrome rolava a página pra segui-lo. ERRO DO APP nas plataformas Chromium (WebView do Android, Windows); o iPhone/iPad (WebKit) não tem.
- **Correção:** `#svg{overflow-anchor:none}` (o desenho sai da escolha da âncora). O próprio testZOOMROLADA falha antes a 820 e passa depois em 375/430/820/1024/1366.

## FIMGESTO-CARGA · testDESEMP2D_FimDoGesto "cancelar" oscilava com a máquina carregada (Chefe 03/12) — Claude 7
- **Causa (teste):** a 1ª foto era tirada 150 ms depois do gesto; com carga, o quadro seguinte (a camada que o fim do gesto pede) ainda não tinha rodado. **Correção:** o teste espera assentar do mesmo jeito antes das duas fotos (3 quadros + 100 ms). Exigência igual. CPU 4×: 4/4 em 430 e 1366; com 2 navegadores em paralelo: 12/12.

## BARRA-TIPO · a barra de cima ganhava/perdia uma linha ao trocar Base↔Superior perto de 1024 px (Chefe 03/12, item a'' do IPAD-1024) — Claude 7
- **Erro:** testTELAFICA a 1024x1366x2 "↶ MEXEU 52 px". O título "Editor de Móveis · Tipo: Base|Superior" muda de largura com o tipo (+27 px em pt); a `.bar` (flex-wrap) no limite quebrava em 2 linhas (55 → 107 px) e a tela inteira descia/subia 52 px ao tocar num módulo de outro tipo ou no ↶. ERRO DO APP só nas faixas em que o tipo decide a quebra. Varredura Chromium 900–1100 de 8 em 8 (toque e ↶, nos dois sentidos): pt 1020–1044, en 996, es 1028.
- **Causa:** largura do texto do tipo dentro de uma barra que quebra linha sozinha; nada segurava a altura.
- **Correção (aprovada pelo Chefe, a''):** bloco BARRA-TIPO (depois do TELA-FICA). Depois do 1º toque da pessoa, a altura da barra é a referência: tipo novo que faria crescer aparece cortado com "…" (maior largura que cabe; texto inteiro em `title` e `aria-label`); que faria encolher, a barra guarda a altura (`min-height`). Mudar a largura da barra (girar, janela, painel), `resize`/`orientationchange` ou o idioma (`lang`) soltam tudo e medem de novo. Antes do 1º toque nada é travado (o HTML nasce com "Superior" e o app troca na montagem). Com Base a barra fica como sempre (posições iguais a hoje em 375/430/820/1012–1052/1366, pt/en/es). es 1028: "Alto" é mais curto que "Base", então só trava a altura, sem corte.
- **Teste:** `testBARRATIPO_TrocarOTipoNaoMudaAAlturaDaBarra` (larguras 900–1100 de 8 em 8 forçando a largura da página; tipo trocado por toque, adicionando e ↶, começando com Base e com Superior: altura igual; cortado tem "…" e o texto inteiro; com Base nada cortado/travado; outra largura e outro idioma soltam). Falha no a545f70f (1366 e 430: "MUDOU 1020 Base 55/107/55/107/55 …") e passa depois. testTELAFICA a 1024 passa depois.
- **Módulos semelhantes:** o mesmo título muda no modo visualização ("Visualização · Tipo:"), que não troca durante o uso. Nenhum outro texto da barra muda com a seleção.

## IMA-ATRAVESSA · o "salto" do forno pra dentro do aberto no arrasto lento do 3D a 430/375 NÃO é o ímã (Claude 7, 03/12, conferência antes do item A/B)
- Sonda com registro dentro do pointermove do 3D (430x900x3 e 375x667x2): o forno anda 1500 → 930 (ímã no tamponamento do aberto) → 900 (encosta no corpo) e o `noInside` segura em 900. Quando o dedo passa mais de max(450 mm, 60% da largura) além, vale a regra §12 "atravessa e fica por cima" (embrulho do `noInside`, LVD + sinal "sobreposto"); o ímã só ajusta (385 → 330) depois de já ter atravessado. Ao soltar aparece a pergunta "Onde você soltou, o móvel fica por cima de outro"; o x 960 é o lugar livre enquanto a pessoa não responde (aoSoltar), não um confine calado.
- Só em tela pequena porque o teste parava depois de 40 quadros sem andar: a 430/375 cada px ≈ 12 mm (40 px ≈ 500 mm > 450); em 820/1024/1366 para antes do limiar. O 2D tem o mesmo limiar (placeFree, 450 mm).
- Classificação: **comportamento correto** (§12). Uma guarda no alvo do ímã não mudaria nada e impedir a sobreposição quebraria o "atravessar de propósito". O registro anterior (IPAD-1024, "430: se afasta até 1065") fica explicado por isso. Item (A/B) não implementado; aguardando o Chefe.

## TOAST-DIGITADO · o aviso "Tamponamento automático tirado" na posição digitada NÃO aparece no app (Claude 7, 03/12, conferência antes do item C)
- O achado vinha de uma sonda que trocava `window.toast` por um coletor; o app chama `toast()` pelo nome global, então o coletor pulava o filtro do §12 ("virou sugestão: nada foi tirado, então não avisa") e registrava um texto que o app cala. Com o toast de verdade (observando `#toast`), a 430 e 1366: digitar a posição encostando com automáticos dos dois lados não mostra toast; a barra diz o quê e onde ("módulo 1: tamponamento esquerdo sai · módulo 2: tamponamento direito sai (nada mudou sozinho)") com o botão "Tirar tamponamento da junta". Com tamponamento MANUAL de um lado ela só oferece tirar o automático do outro.
- Classificação: **comportamento correto**; item (C) não implementado. Lição: sonda de aviso observa `#toast` no DOM, não troca o `toast`.
- **Não verificado:** no caso manual, x digitado 900 ficou 870 com o aviso "não cabe onde está … precisaria andar 30 mm. Nenhuma medida foi alterada" (perguntado ao Chefe se é a regra aprovada).

## HIST-ATRAVESSA · o ↶ depois de um arrasto que ATRAVESSA o vizinho (§12) parava no atravessado (Chefe 03/12, risco achado pelo Claude 7 a 375 com CPU 4×) — Claude 7
- **Erro:** testDESEMP2D_Arrasto a 375 com CPU 4× falhava 1–2 de 5 com "desfazer: mods[2]=6065 (era 2605)". Reproduzido sem CPU lenta no testHISTARRASTO (caso novo): arrasto 2D que atravessa o vizinho, dedo parado 0,9 s antes de soltar → "1 ↶ para em 3690 (era 2605)"; Cancelar deixava +2 passos; Colocar mesmo assim, 2 passos e o ↶ parava no meio. Publicado e candidato iguais. ERRO DO APP (celular lento ou dedo parado antes de soltar).
- **Causa:** o HIST-ARRASTO junta num passo só o que muda enquanto existe `drag`. O lugar livre que o soltar põe enquanto a pergunta "por cima de outro" está aberta (aoSoltar, `setTimeout 0` depois do pointerup) e a resposta da pergunta (Colocar/Cancelar) vinham depois que o `drag` acabou: com mais de 0,7 s desde a última mudança (relógio do histTick) viravam outro passo.
- **Correção:** `window.__histJunta` ligado durante o aoSoltar e durante a resposta da pergunta. No histTick, com ele ligado, a mudança entra no passo do arrasto, sem relógio; se o estado voltou a ser igual ao do começo (Cancelar), o passo do arrasto sai (não sobra passo). Colocar = 1 passo que o ↶ desfaz inteiro. Vale pro 2D, pro soltar do 3D (o mesmo aoSoltar; conferido: 3D atravessando + ↶ volta ao 1500) e pra planta (libSoltar).
- **Testes:** testHISTARRASTO ganhou `atravessaDesfaz`, `atravessaCancela` e `atravessaColoca`. Falham antes a 430 e 1366 e passam depois a 375/430/1366, e 3/3 com CPU 4× a 375 e 430. testDESEMP2D_Arrasto: arrasto de 300 mm (não atravessa; o atravessar fica no HISTARRASTO) e o modelo anotado também depois do quadro ("número inventado" era amostragem do teste: o número mostrado = gap do modelo naquele quadro). 5 telas e 5/5 com CPU 4× a 375 e 430.

## ARRASTE-LENTO-3D (D) e ATRAVESSA-12 · teste do tamponamento no 3D segue o fluxo de verdade; prova do §12 (Chefe 03/12) — Claude 7
- **Investigação (comportamento correto, não refazer):** ver IMA-ATRAVESSA. O "salto" a 430/375 era o §12 (dedo > 450 mm além → atravessa, pergunta ao soltar), não o ímã.
- **testTamponamentoAutomatico… passo 3:** o dedo anda 1 px por quadro até o forno parar e segue mais 200 mm (abaixo do limiar de 450 do §12, em mm: igual em qualquer tela). Ao soltar exige sem pergunta, forno x 960, junta 60 e a sugestão na barra; toca no botão da sugestão e exige o mesmo resultado de antes (x 900, junta 0, peças 0+0, lista, plano e 3D 0). Passa em 375/430/820/1024/1366.
- **testATRAVESSA12 (novo):** até o vizinho + 200 mm encosta sem entrar e sem pergunta; dedo em cima do vizinho → fica por cima no arrasto, a pergunta aparece 1 vez, Cancelar volta ao lugar de antes; Colocar mantém por cima; mexer de novo por cima do mesmo vizinho não pergunta. O vizinho nunca anda. Passa em 430 e 1366.

## TELA-MEXE-NO-TOQUE · a 768x1024x2 a tremida movia o painel 1500→1645 (Chefe 03/12, achado do Code 1: testTOQUEALCA_EletroPainel…, já no 2f098ae4) — Claude 7
- **Causa (comprovada com medição):** o toque no painel abre a barra dele (`rpbar`, 363 px) embaixo do desenho; a página passa a rolar e, no Chromium (barra de rolagem que ocupa 15 px), a coluna estreita de 396 pra 381 px; a barra de mover (`mvbar`) quebra linha (32 → 68 px) e o desenho desce 36 px e encolhe 4%, embaixo do dedo parado. O arrasto do 2D convertia o dedo com o retângulo NOVO do desenho e o ponto do toque com o ANTIGO: 1 px de tremida já dava +105 mm (a zona de tremida de SEL.mov px também era medida errado). ERRO DO APP onde a barra de rolagem ocupa largura (Windows/Chromium); no iPad/iPhone (WebKit, barra por cima) essa cadeia não acontece, mas qualquer mudança da página em volta do desenho no toque dá o mesmo.
- **Correção:** o arrasto do 2D (todos os tipos menos o pan, que já usa o dedo em px) guarda o retângulo do desenho no instante do toque (`drag.r0`, antes de o toque mexer na página) e mede o dedo contra ele. O zoom e o lugar da vista (VB) continuam valendo como antes. Sem mudança de página, o número é exatamente o mesmo de antes.
- **Testes:** testTOQUEALCA_EletroPainel… falha antes a 768 ("painel 1645/700") e passa depois. Novo `testTELAMEXE_DesenhoQueMudaDeLugarNoToqueNaoViraArrasto` força 40 px a mais em cima do desenho logo depois do toque, em qualquer tela: falha antes a 430 ("painel 2555") e 1366 ("2520") e passa depois (a tremida não move o painel nem o módulo; o arrasto de verdade anda o que o dedo andou).
- **P03 a 768 (testP03_DirecaoDeCrescimento…: "tela: esq anda ←, dir anda ←…"):** mesma origem. Confirmar/mostrar a prévia muda a altura da página, aparece a barra de rolagem e o desenho reescala 4%: todas as bordas "andam" na tela. Com `html{scrollbar-gutter:stable}` passa. Classificação (Chefe 03/12): **risco identificado**, só onde a barra de rolagem ocupa largura (janela estreita no Windows/Chromium; não no iPad/iPhone). O `scrollbar-gutter` NÃO é aplicado: mudaria a largura útil e as posições em todas as telas do Windows sem pedido.
- **Complemento (Chefe 03/12):** o mesmo r0 vale pra todos os arrastos do desenho da frente (módulo, alças de medida, tamponamento, divisória, prateleira, recorte do forno, eletro, painel) e pros da planta (mover e mudar a largura, `pxR0`). A pedra já contava o dedo em px desde o toque (não tinha o erro). Girar o aparelho ou mudar a janela no meio do arrasto solta o r0 (volta a conta de sempre, sem retângulo velho). testTELAMEXE ganhou divisória, alça de medida, planta (arrasto de 60 px com o desenho andando 40 px pro lado: antes andava 570 de 941 mm a 430) e o girar (antes o r0 velho ficava).
- **Correção do complemento (achado na família, 03/12):** o 1º `pxR0` fazia a conta do dedo sozinho e pulava os embrulhos do `px` (espelho da parede esquerda `WVMIRX`, planta em ângulo, deslocamento da planta): na parede esquerda o arrasto ia pro lado errado (testParedeEsquerda… "arrasto errado -3 de 57" a 430, todas as telas). Agora o ponto do dedo no desenho do toque é levado pro desenho de agora e a conta passa pelo `px` de sempre.

## DIGITADO-FICA · posição digitada encostando no tamponamento MANUAL do vizinho ia sozinha 900 → 870 com aviso contraditório (Chefe 03/12, decisão opção 1) — Claude 7
- **Erro (medido no publicado dfb7461a e no candidato b89f531e, iguais):** forno com tamponamento esquerdo manual; digitar "Da esquerda" 900 no aberto gravava 870 e mostrava "não cabe onde está… precisaria andar 30 mm. Nenhuma medida foi alterada". Fere a decisão do Adauto 22/11 ("posição digitada: fica no número digitado") e o §4/§12; o caso do tamponamento MANUAL do vizinho não estava coberto (o automático já ficava 900).
- **Causa:** o guarda MEDIDA-DO-MARCENEIRO autoriza o encaixe da posição que acabou de mudar (campo, arrasto) e a passada de encaixe conta o tamponamento do vizinho (lt/rt): propõe 870 e grava. A frase "não cabe" vem de outra passada não autorizada (tem 900 × cabe 870).
- **Correção (só o campo x digitado; guarda, arrasto e lote sem mudança de regra):** no `setv` do §12, se depois de aplicar a posição o app a trocaria por causa de um vizinho (`libColide` na posição digitada): par já aceito → fica no número digitado; senão nada muda e abre a mesma pergunta do §12 ("Aplicar mesmo assim"/"Cancelar") dizendo o quê, onde e quanto ("Entra 30 mm no tamponamento esquerdo manual do módulo 1."). Nesse caminho o aviso "não cabe… nenhuma medida foi alterada" não sai; fora dele sai como sempre. Aplicar mesmo assim aceita o par e fica no digitado (não pergunta de novo); Cancelar fica como estava.
- **Teste:** `testDIGITADOFICA_PosicaoDigitadaFicaNoNumeroComTamponamentoManualDoVizinho` (vizinho manual à direita e à esquerda, aéreos, torre + balcão, guarda-roupas; Cancelar, Aplicar, não pergunta de novo, salvar e reabrir com peças/lista/plano iguais, ↶ volta). Falha no candidato (grava 1870/1230/1470/1570/640) e passa depois. Expectativas mudadas por esta decisão (comentário com a data no teste): testTamponamentoAutomatico… torre+balcão (junta 30 → "junta 0 (aplicou mesmo assim)") e guarda-roupas (junta 60 → idem): antes o digitado era encaixado calado pelos tamponamentos do modelo.

## MESCLA-IPAD1024-R · ipad1024-r (1d6fd10d) em cima da etapa-4-integracao cf5a65e4 (Chefe 03/12) — Claude 7
- **Conflitos:** histTick (HIST-SOLTO `drag.__fim` + HIST-ATRAVESSA `__histJunta`, os dois mantidos na mesma linha), i18n en/es (as duas listas somadas, sem chave repetida), testes e HISTORICO (os dois lados).
- **Quebra achada na mescla:** testDIGITADOFICA, caso guarda-roupa: "sem pergunta · x 700" (esperado "pergunta · x igual"). **Causa comprovada:** o TORRE-TR (e7c10f0b/8b184eb8) deixa a sugestão "junta" aberta ao criar o 2º guarda-roupa ao lado do 1º; enquanto ela está pendente, o `placeFree` do §12 não conta a colisão entre os dois módulos dela ("os dois não se empurram"). Na pessoa de verdade, o toque no campo X fecha a sugestão (pointerdown fora da barra) e a pergunta aparece (conferido na sonda: sugestão aberta → toque no campo → fechada → pergunta "Em 700 mm…"). O teste digitava sem tocar em nada.
- **Correção (só no teste, nenhuma expectativa mudou):** o caso toca no campo X antes de digitar, como a pessoa faz. Comentário com a data no teste. DIGITADOFICA, TORRETR e GELCRIA passam a 1366/430/820.
- **Risco identificado (NÃO corrigido, levado ao Chefe):** sugestão "junta" que ficou velha (o módulo já saiu da junta) continua desligando a colisão entre os dois enquanto ninguém toca fora da barra. Ex.: digitar a posição só pelo teclado físico (Tab) logo depois de criar o 2º guarda-roupa/torre: a posição entra por cima do vizinho sem a pergunta do §12. A limpeza de sugestão velha hoje só existe para o tipo "encosta".

## CASA-VAZIA · o 1º toque no ⌂ (centralizar) das vistas do lado não fazia nada (Chefe 03/12, Code 1 reprovou o ipad1024-r 499ec121: testNadaDeEnfeite…ParteA a 375 "semFuncao ⌂") — Claude 7
- **Erro:** com módulo escolhido, abrir Esquerda/Direita/Superior/Posterior e tocar no ⌂: o 1º toque não mudava nada (botão sem função, §12). Reproduzido na base cf5a65e4 E na 499ec121 (sonda: viewBox e desenho IGUAIS no 1º toque; o 2º troca).
- **Causa raiz:** a vista abre já enquadrada no módulo escolhido (camFit do módulo) e o ⌂ ("1º toque o módulo, 2º o ambiente") no 1º toque pedia de novo o enquadramento do módulo = o mesmo da tela (diferença só de fração de pixel, < 1 mm no viewBox). Não é do BARRA-TIPO: na base o 1º toque também não faz nada nas 4 vistas e nas 6 telas. Por que a bisseção do Code 1 apontou o BARRA-TIPO (provável, não reproduzido aqui: o testNadaDeEnfeite passou 3/3 na 499ec121 a 375x667x2/375x812x3): o NadaDeEnfeite compara o desenho inteiro, e uma fração de pixel no tamanho do desenho já fazia o 1º ⌂ "mudar" o texto do viewBox/desenho; o BARRA-TIPO deixa a barra de cima parada (o propósito dele), a fração some e o botão sem função apareceu.
- **Correção (EM.mvCentro, só o ⌂ sem argumento, só câmera):** se o enquadramento pedido já é o da tela, o toque vai pro outro (módulo ↔ ambiente inteiro). Nenhum outro caminho do camFit muda.
- **Teste novo:** `testCASAVAZIA_OPrimeiroToqueNoCentralizarSempreFazAlgumaCoisa` (4 vistas com módulo: cada ⌂ troca; sem módulo: depois de mexer na câmera o ⌂ volta ao centro; móveis iguais). Mesmo enquadramento = as 4 medidas do viewBox a menos de 1 mm. Falha antes na cf5a65e4 nas 6 telas (375x667x2, 375x812x3, 430, 820, 1024, 1366: "esq nada,troca,troca | dir nada,… | cima nada,… | tras nada,…"), passa depois nas 6.
- **Comportamento correto (registrado):** sem módulo escolhido e câmera já no centro, o ⌂ não muda nada (já está centrado); ele volta a ter efeito assim que a câmera mexe.

## ARQUECUT-ROLA · testItem34…ArqueCutNaoRola falhou uma vez no iOS (run 746, "comp · rolou 327") e passou na 2ª tentativa (risco de teste; 03/12/2026, Claude 5 a pedido do Chefe)
- **Suspeita inicial (troca F→D do plano):** não se aplica. O ArqueCut (`#mcm`) calcula o plano final na hora (`mcCalc` com `CUTDEEP=1`, síncrono) e não tem busca de fundo. Trocar o jeito de cortar chama `mcCalc(1)`, que guarda o `scrollTop` e devolve depois de redesenhar.
- **Medição do app (Chromium, CPU 1×/4×/6× via CDP, cenário do teste, 20 execuções por caso, 430x932x3 e 375x812x3):** a rolagem não mexe nem 1 px. Altura do conteúdo igual antes e depois (1979 → 1979 a 430×900); amostra a cada 10 ms durante o clique sem variação. **Comportamento correto.**
- **Causa do 327 (risco de teste):**
  - Antes de clicar, o teste rola o botão até o meio (`scrollIntoView`), espera 30 ms e lê a posição.
  - No WebView do teste iOS (430×900), essa rolagem do próprio teste anda 785 → 456 = 329 px, quase o 327 do CI.
  - No WebKit ela às vezes ainda não tinha chegado quando o teste lia a posição; chegava durante o clique e era contada como se o app tivesse rolado.
  - **Não verificado no WebKit** (sem simulador aqui): é inferência pela coincidência dos números e pelo passar na 2ª tentativa.
- **Correção (só teste):**
  - Os dois testes do ArqueCut (`…NaoRolaAoTrocarOJeitoDeCortar` e `…LadosDaFitaAplicaSemRolar`) esperam a rolagem ficar parada (2 leituras iguais com 1 quadro de intervalo, até 1 s) antes de ler a posição, e de novo depois do clique.
  - O primeiro mede também a posição do botão na tela (o que a pessoa vê): "botão no mesmo lugar da tela".
  - Expectativas iguais ("rolou 0", "parada · 1"), sem afrouxar nada.
- **Validação (Chromium, 430x900x3, CPU 1×/4×/6×):**
  - Testes corrigidos, 20 execuções por carga (60): as asserções de rolagem e de botão passaram em todas.
  - Teste corrigido sozinho a 6×: 15/15.
  - No iOS: pendente, até o próximo run do CI.
- **Risco identificado, NÃO corrigido (já existia, fora do escopo):** a 6× de CPU, rodando os dois testes do ArqueCut em sequência, a parte "mult" (multiplicador 2,5×, espera de 50 ms) às vezes vem `false`.
  - Base 1351afb4 sem mudança: 2 falhas em 15. Versão corrigida: 3 falhas em 72.
  - Só na parte "mult", antes da rolagem. Não aparece com o teste sozinho nem a 1× e 4×.
  - Levado ao Chefe.

## MULT-ESPERA · "mult" dos testes do ArqueCut vinha false a 6× de CPU (risco de teste; 03/12/2026, Claude 5 com ok do Chefe)
- **Módulo:** bateria (`ios/ArquemestreTests/EditorWebKitTests.swift`), testes `…ArqueCutNaoRolaAoTrocarOJeitoDeCortar` e `…ArqueCutLadosDaFitaAplicaSemRolar`, parte "mult" (clicar 2,5× quando já está em 2,5×). O editor não muda.
- **Como reproduzir:** Chromium 430x900x3, CPU 6× via CDP, os dois testes em sequência.
  - Base 1351afb4: 2 falhas em 15.
  - Falha `mult: "Já está em 2,5× o material · false"`. O aviso vinha certo; o PR é que tinha mudado.
- **Causa raiz (comprovada com diagnóstico da diferença):**
  - A única chave diferente era `PR.brain.p[projeto].t`, a hora do aprendizado do 🧠.
  - O `draw()` agenda `learn()` para 700 ms depois (debounce), e o `learn()` grava `Date.now()` em `PR.brain`.
  - Com a CPU lenta, esse timer, armado por ações ANTERIORES ao clique, disparava entre a foto do PR e a comparação.
  - O clique no 2,5× não mudou nada do usuário. **Comportamento do app correto.**
- **Correção (só teste):**
  - Antes da foto, espera o PR ficar quieto: 2 leituras iguais com 1 s de intervalo, até 4 s.
  - Depois do clique, espera o aviso aparecer (até 1 s) em vez de 50 ms fixos.
  - Compara o PR inteiro, com `brain` incluído. Expectativa igual.
- **Outros testes (risco identificado, não mexidos sem pedido):** comparam o PR inteiro depois de `draw()` também `testArquivoIlegivelGuardaCopiaEAvisaAntesDeGravarPorCima` e `testCustosFixosSemDuplicidade…`. Nunca falharam nesta medição, que não os rodou sob CPU lenta.
- **Validação:**
  - Chromium 430x900x3, os dois testes em sequência: 35/35 pares ok (5 a 1×, 30 a 6×). Antes, a base dava 2 falhas em 15 a 6×.
  - iOS: pendente, até o próximo run do CI.

## SUG-VELHA · barra "Tirar tamponamento da junta" velha deixa o móvel entrar por cima do vizinho sem a pergunta do §12 (03/12/2026)
- **Origem:** risco achado pelo Claude 7 no TORRE-TR publicado (48afae4e), repassado pelo Chefe.
- **Classificação:** erro comprovado.
  - Reproduzido na base 1351afb4 a 1366x768, com o caminho do Claude 7 e com o teste novo, em torre, armário alto e guarda-roupa (2 vãos e 2P).
- **Módulo:** editor, bloco da liberdade de composição (§12): `sugere`, o `placeFree` embrulhado e o `aplicaSug`.
- **Como reproduzir:**
  1. Criar um módulo e, em outra ação, o 2º ao lado. Nasce a barra da junta.
  2. Sem tocar na tela, digitar o x do novo encostando a caixa na do vizinho: `setv('x', a.x+a.w)`.
  3. Veio: o novo fica por cima do tamponamento do vizinho (colisão 3D), sem a pergunta.
  4. Com a barra fechada, o mesmo x fica a 30 do vizinho, sem sobrepor.
- **Causa raiz:**
  - Enquanto existia uma sugestão (SUG), o `placeFree` tirava da lista de colisão os móveis dela ("junção com sugestão pendente: os dois não se empurram").
  - A sugestão só saía num pointerdown fora da barra. Qualquer mudança sem toque (digitado, teclado, ↶, atribuição) deixava a sugestão velha valendo, com a colisão suspensa.
- **Correção (na causa, sem mexer no que a barra faz):**
  - A sugestão vale para o estado em que nasceu.
  - Quando a ação que a criou termina (setTimeout 0), guarda posição, largura, altura, canto e tamponamentos (x, b, w, h, wing, tl, tr) dos móveis dela.
  - Se algum muda:
    - A barra da JUNTA expira (SUG = null, a barra some).
    - As outras barras (folga, encosta, viz, fila…) continuam na tela com o botão, como sempre, mas deixam de tirar os móveis dela da colisão (`SUG.sp = false`).
    - Expirar todas quebrava o `testModulosDeParedesDiferentesEncostamNoCantoSemEntrar`: a troca de vista da parede (wvGo) mexe nos números e a barra "Encostar no canto" sumia.
  - A checagem roda na ENTRADA do desenho (o `draw` de fora, não os de dentro) e no `aplicaSug`.
    - Na entrada do desenho a ação da pessoa já foi aplicada e nenhuma conta de teste começou.
    - As contas de teste (tampJunta, autoTamp, folgaSug, rowJoin) mexem nos móveis e devolvem na mesma hora, então no meio delas a proteção continua como era.
  - Sem mudança, a barra, o botão, a prévia e o ↶ continuam iguais.
  - Tentativas descartadas:
    1. Conferir no `placeFree`: no meio das contas, a barra da folga morria ou perdia a proteção. O `testFOLGASUGESTAO_` mudou a contagem e o botão: "2 módulos" e x945 em vez de "1 módulo" e x935.
    2. Conferir só depois da ação (setTimeout): no mesmo desenho, o móvel digitado ainda ficava protegido.
- **Outros módulos verificados:**
  - Balcão e aéreo: nascem juntos, sem barra da junta. Digitar com a barra aberta dá o mesmo que com ela fechada (6/6 no teste).
  - Os outros tipos de barra (folga, separa, fila, viz, paineis, prof, encosta, rod3) passam pela mesma expiração.
- **Dependência (B): 4 textos sem tradução.**
  - O `testI18N_GuardaRoupaLivreSecaoPreviasEMotivosTemTraducao` montava a cena "unir" com a barra da junta velha valendo: o vizinho mexido ficava por cima, protegido.
  - Com a correção, o "unir" mostra o motivo real "não cabe onde está (parede, pedra ou outro móvel): precisaria andar N mm · Nenhuma medida foi alterada.", e esses textos não tinham chave em en/es.
  - Entraram as 4 chaves em `i18n/en.json` e `i18n/es.json`. O teste não mudou.
- **Risco identificado, NÃO corrigido (fora do pedido, existe na base com ou sem barra):**
  - Ao digitar o x encostando a caixa na do vizinho, o `setv` só pergunta quando as CAIXAS se cruzam (`modOv`), não quando o tamponamento entra no vizinho.
  - Em torre/GR o desenho devolve o móvel pra 30 do vizinho sem avisar.
  - Em balcão e aéreo ele fica por cima do tamponamento sem pergunta.
  - Vai pro Chefe decidir.
- **Teste novo:** `testSUGVELHA_BarraDaJuntaVelhaNaoTiraOVizinhoDaColisaoAoDigitarAPosicao`.
  - Antes (1351afb4): aberta = fechada 2/6, por cima sem pergunta 4, expira 0/4.
  - Depois: tudo verde.

## DIGITA-TAMP · "Da parede" da barra do 3D: tamponamento entrando no vizinho sem pergunta, ou posição digitada mudada sozinha (03/12/2026)
- **Pedido:** Chefe 03/12, depois do quadro de reprodução, que foi enviado antes de qualquer mudança.
- **Classificação:** erro comprovado nos dois pontos.
- **Como reproduzir:** criar dois módulos iguais, um depois do outro, e digitar o x do 2º encostando a CAIXA dele na do 1º (o tamponamento do 1º fica no meio).
- **Caminho 1 · campo X do painel (`coordAplica` → `mover`): estava certo.**
  - Abre a prévia "⚠ Assim o módulo entra no vizinho … [Aplicar mesmo assim] [Cancelar]" uma vez só.
  - Aplicar grava o digitado, e o vizinho fica intocado.
  - Risco de texto, que só fica registrado: junto com a prévia sai o toast "você digitou N e não foi aplicado". É verdade enquanto a pessoa não responde.
- **Caminho 2 · "Da parede" da barra do 3D (`data-mv3="wx"` → `setv('x', v, true)`):**
  - (a) Torre e GR: o x digitado voltava +60 sozinho (os dois tamponamentos), sem aviso.
  - (b) Balcão, inferiores, aéreo e superiores: ficava por cima do tamponamento do vizinho, sem pergunta. O toast dizia "Tamponamento automático tirado da junta…", mas o vizinho continuava com tr.
- **Causa:** o `setv('x')` só pergunta quando as CAIXAS se cruzam (`modOv`). Depois, o `placeFree` do desenho empurra torre/GR, e o `tampJunta` anunciava um "tirado" que o §12 transforma em sugestão.
- **Correção (uma fonte só):**
  - "Da parede" chama o MESMO `p05Mover` do campo X: mesma colisão `libNovos` (com tamponamento, sem os pares aceitos) e mesma prévia `pvHtml`.
  - A prévia aparece na barra do 3D, com os mesmos botões `[data-pfok]`/`[data-pfno]` dentro de `[data-pfino]`, tratados pelo mesmo clique do painel.
  - `histCorta` antes, como no `coordAplica`, pra ser passo próprio do ↶.
  - Exposto `window.p05PvHtml`.
- **Outros chamadores conferidos:**
  - `setv('x')` só é chamado por essa barra.
  - Os campos `data-k` do painel e o `lzMed` só mexem em W, H, w, h, d, dE, n, q, stT, ou seja, medidas, não posição.
  - Barra do 3D do móvel livre (X/Z, `lvTenta`): não muda o digitado nem fica por cima. Recusa com "ficou onde estava". **Risco identificado, não mexido:** pelo §12 seria pergunta em vez de recusa; é outra lógica (`lvTenta`) e fica pro Chefe decidir.
- **Teste novo:** `testDIGITATAMP_PosicaoDigitadaComTamponamentoNoVizinhoPerguntaUmaVezEGravaODigitado`, com 10 famílias × 2 caminhos × parede do fundo e lateral = 40 casos.
  - Antes (5d64049c): pergunta 20/40, espera 24/40, Cancelar 14/20, de novo 10/20, ↶ 10/20, reabrir 1/20, vizinho 30/40, toast falso 12.
  - Depois: tudo verde.

## SUG-VELHA 2 + MV3-FECHA (Code 2/Chefe 03/12, depois da aprovação do SUG-VELHA 5d64049c e do DIGITA-TAMP a4500c6c)
- **(1) Mutantes M2/M4/M6 do parecer, que só a sonda do Code 2 pegava:**
  - Entrou o `testSUGVELHA2_BarraQueNaoEJuntaVelhaSemProtecaoEAssinaturaDepoisDaCriacao`.
  - M2 (barras que não são a junta sem `sp=false`) e M4 (`placeFree` sem o `sp!==false`):
    - Cena: barra viz/folga em torre e GR, o vizinho muda (fica velha), e o x do outro encosta a caixa.
    - Correto: aberta = fechada (65 do vizinho, sem sobrepor) 4/4, e a barra continua na tela sem proteger 4/4.
    - M2 deu 0/4 e 0/4. M4 deu 0/4 e 4/4.
  - M6 (assinatura síncrona):
    - Cena: "Rack 2 portas + 2 gavetas" criado ao lado de outro rack ou de um balcão, em sala e cozinha.
    - Correto: a barra viz continua valendo depois de redesenhar sem mudança, 4/4.
    - M6 deu 0/4: a barra ficava velha sem ninguém mexer.
  - O `aplicaSug` sem o `sugExpira` é equivalente (Code 2), por isso não tem assert.
- **(2) MV3-FECHA, erro pré-existente que já estava na base:**
  - Fechar o 3D (✕) com a barra "Mover no 3D" ligada deixava a `#mv3bar` visível por cima do 2D e o `MV3ON` ligado.
  - Causa: o `#v3x` desligava os outros modos do 3D (RLED, CUT3, OCU3), mas não o `mv3On`.
  - Correção: um listener no `#v3x` chama o `mv3Off()` (o mesmo do botão Pronto).
  - Teste: `testMV3FECHA_FecharO3DDesligaABarraMoverNo3D`. Antes: "barra VISÍVEL · MV3ON ligado". Depois: escondida e desligado. Abrir de novo e ligar continua funcionando.
## PEDRA3D · pedra editável pelo 3D (pedido do Adauto 03/12/2026, via Chefe; Claude 5)
- **Pedido:** "No 3d opção de criar pedras sobre o armário tbm, aparecer todas opções aqui, pedra sobre armários, possível arrastar tbm, aumentar ou diminuir, colocar tamanho, cooktop ou cuba, pelo 3d". Referência em `engenharia/REFERENCIAS.md`.
- **Módulo:** editor 3D (`app/src/main/assets/editor.html`):
  - painel "＋ Criar no 3D › Pedras" (bloco FASE4 · M1);
  - quadro da pedra (`itRender`/`ahSpecs`/`itObj`/`itSet`);
  - bloco PEDRA3D no lugar da antiga trava.
- **Erro achado no levantamento (comprovado):** "✥ Movimentar esta pedra" mexia na pedra "🔒 travada no 3D" (Direita 100 + Aplicar: x 0 → 100).
  - **Causa:** a trava ficava só nos campos e nas setinhas do quadro (`LK3` e o ramo do `itRender`). O Movimentar (`mv3`, que já aceitava pedra do fundo e do lado) tinha caminho próprio, então a trava dizia uma coisa e o botão fazia outra.
  - Com a trava fora (pedido de 03/12), as duas coisas agora concordam.
- **O que mudou:**
  - Saíram as duas travas: a do quadro/setinhas, e a do `itOpen` da pedra da parede do lado ("pra mexer nela, saia do 3D").
  - O `itObj` acha também a pedra da parede do lado (`S.stw`). As setinhas e o arrasto dessa pedra usam o eixo da parede dela.
  - Arrastar anda num eixo por vez (ao longo da parede ou altura), os mesmos eixos do Movimentar. ↶ num passo.
  - A seção "🪨 Pedra sobre os armários" no Criar › Pedras chama as mesmas funções da aba Pedra (`addStone`, `cookPick`/`cubaPick` → `stItemAdd`). O que já existia lá continua igual.
  - Quadro da pedra no 3D: cuba e cooktop, altura da saia e do frontão, frontão na parede inteira, rodapé de pedra, medidas dos lados, 📐 encaixar, resumo pra marmoraria e excluir. São os mesmos tratadores da aba Pedra; a pedra do lado é tratada dentro da vista da parede dela.
  - Pedra solta (§4/§12): pelo 3D muda só a pedra. A diferença com os módulos de baixo vira aviso (módulo, topo, pedra, quanto) com botões "Ajustar …", que chamam `stFollowT` e `dSobPedra` (os mesmos do 2D).
- **Testes:**
  - `testPEDRA3D_*` (4 testes novos);
  - 3 testes da trava trocaram de expectativa, com comentário "pedido do Adauto 03/12/2026": `testPedraTravadaNaoSome…` (edit3d), `testLEDChamaAguaEEditarNo3D` (dw 50) e `testSetinhasParedesECaixa` (st "xm,xp,zp,yp");
  - `atalho3DFora` continua igual (o atalho `#v3pd` segue escondido).
- **Riscos identificados (não mexidos, levados ao Chefe):**
  - **2D × 3D nos módulos:** na aba Pedra do 2D, mudar a altura (`stFollowT`) ou a profundidade (`dSobPedra`) da pedra muda os módulos de baixo sozinho. No 3D é aviso com botão. Decisão do Adauto pendente.
  - **`loadState` acrescenta `wing:0`** aos módulos sem o campo (já era assim na base). É só normalização, mas o JSON do projeto aberto difere do salvo nesse campo.
  - **Atualização rápida junta o ↶:** ações a menos de ~1 s uma da outra viram um passo só no ↶ (já era assim).
- **Pendência:** cuba e cooktop de pedra da parede do lado mexem pelos campos do quadro; as setinhas e o arrasto deles valem só na pedra do fundo (a geometria das setinhas é a do eixo do fundo).

## CUBA-FORA · mudar a pedra empurrava a cuba/cooktop sozinho (§12; Chefe 03/12/2026, opção c; achado no PEDRA3D; Claude 5)
- **Comportamento de antes (2D e 3D):** diminuir ou mudar a pedra levava a cuba e o cooktop pra dentro sem perguntar:
  - qualquer campo do 2D (o `propagate` rodava `itClamp` em todas as cubas da pedra);
  - a bolinha da ponta esquerda (`stResize`);
  - o 📐 Encaixar (`stFitApply`);
  - o quadro (`itSet`) e as setinhas do 3D.
  Ex.: pedra 2735 → 1500, a cuba ia de 1255 pra 1000.
- **Regra (§12):** o que é automático sobre o que já existe vira sugestão com botão; o app não altera uma vírgula sozinho.
- **Correção (uma fonte só, 2D e 3D):**
  - nenhuma dessas passadas empurra mais;
  - nas mudanças da ponta esquerda, a cuba fica no mesmo lugar de verdade (só a conta relativa à pedra muda);
  - `cubaFora(st)` diz qual e quanto ficou pra fora, usando a mesma conta `itClamp` (vale pra reta, L e U);
  - o aviso aparece na aba Pedra e no quadro da pedra no 3D, com o botão "Trazer a cuba pra dentro da pedra" (`itClamp`, com ↶);
  - o resumo pra marmoraria mostra "⚠ Cuba N: o recorte passa da borda da pedra · X mm …" (informa, nunca esconde).
- **Continua igual:** criar a cuba/cooktop põe dentro (criação não é alteração). Também arrastar, girar ou usar as setinhas da própria cuba, e trocar o modelo (a ação é na cuba).
- **Projeto antigo:** com a cuba dentro, nada muda e não aparece aviso. Com a cuba já fora (raro), aparece o aviso, e nada muda sozinho.
- **Teste:** `testCUBAFORA_DiminuirAPedraNaoEmpurraACubaAvisaQuantoEBotaoTrazComDesfazer`. Falha antes (PEDRA3D 8ec8ec3d: `d2` "cuba false · sem aviso", `resumo` false, `d3` false) e passa depois.
- **Commit separado do PEDRA3D**, pro Chefe levar ao Adauto e, se ele não quiser, tirar sem perder o resto.

## PEDRA3D-FIX · reprovação do Code 1 em f059d568 (03/12/2026; Claude 5)
- **(1) Travas mortas (comprovado):**
  - "🔒 Espessura da pedra muda pela aba Pedra" e "🔒 Cuba e cooktop só saem pela aba Pedra" eram travas fora do bloco LK3 e continuavam valendo.
  - Agora a espessura usa a mesma conta da aba Pedra (`S.st.e` + `draw`), na pedra tocada, e o 🗑 tira com 2 toques e ↶. O quadro do cooktop ganhou o 🗑, e a lista do quadro da pedra abre a cuba no quadro da cuba.
  - Varredura de todos os controles dos quadros (pedra do fundo, pedra do lado, cuba e cooktop): sobraram só os sem efeito por motivo legítimo (valor já escolhido, 2º toque, abre outro quadro).
  - Dois controles sem efeito saíram ou foram trocados:
    - "＋ No meio" saiu (`stLatToggle` só faz nas pontas, como a aba Pedra);
    - no cooktop com modelo, os campos de largura e profundidade que o `eleFix` desfazia viraram a medida do modelo + "🔁 Trocar modelo" (`cookPickRep`, agora acha também a pedra do lado).
- **(2) Pedra errada (comprovado):**
  - Os tratadores de saia, frontão e lateral procuravam o `data-stid` só em `S.stones` e caíam calados no `S.st` (a pedra do fundo).
  - Formato, pernas do L, área molhada e `stOf` só olhavam `S.stones`, e ficavam mudos na pedra do lado.
  - Agora procuram também em `S.stw`; `stid` informado e não achado não faz nada.
- **(3) Ajuste dos módulos (comprovado):**
  - `stFollowT`/`dSobPedra` pegavam todos os módulos (com a 2ª pedra mais alta, o módulo dela subia junto).
  - Agora pegam só os módulos sob a pedra (`difMods`), com a mesma função do 2D vendo só esses. O aviso e o ajuste não entram mais na vista da parede.
- **(4) Alvo da cuba (comprovado):** fechar o seletor sem escolher deixava o alvo, e a próxima cuba do 2D ia pra pedra do lado. Agora o alvo zera quando o seletor fecha.
- **(5) Ordem de `S.stw` (comprovado):** ir e voltar da vista da parede punha as pedras daquela parede no fim de `S.stw` e trocava `S.st`/`S.m`. Agora `naPedra` devolve a ordem e a escolha, e redesenha no projeto normal (como o `wvGo('f')` do 2D).
- **Risco identificado (já existia, não mexido):** com cuba na pedra da parede do lado, a vista do 2D daquela parede mostra o módulo de baixo sem fundo (regra `baseSemFundo`), e o projeto normal volta a ter fundo (`if(m.wing)return false`). O desenho da parede e a lista/corte discordam.
- **Teste:** `testPEDRA3DFIX_TravasMortasPedraCertaNaLateralAjusteSoDaPedraAlvoZeraOrdemDoStw`. Falha em todos os itens em f059d568 e passa depois.
  - `testPEDRA3D_Quadro…`: `ajAlt`/`ajProf` agora comparam só os módulos sob a pedra (comentário Code 1/Chefe 03/12).
## PLANTA-11/12 · dois toques pra mover e rotacionar qualquer objeto + inserir com prévia (pedido do Adauto 03/12/2026, itens 11 e 12; plano aceito pelo Chefe)
- **Classificação:** função nova, aditiva. Não é correção de erro.
- **Como era (sonda em ac64e8a4, 3D):**
  - Dois toques no módulo: com a câmera longe, abre o tamanho do módulo todo (it4); perto, escolhe a peça (SEL3 + e3).
  - Dois toques num S.fr (cama, eletro…): arma "toque 2 vezes onde quer ele". Os próximos dois toques põem o item lá, inclusive EM CIMA de outro, sem pergunta. Isso é existente e ficou como risco §12 avisado ao Chefe.
  - Dois toques na parede: abre porta/janela/vão (opch3).
  - Segurar 2 s: menu m3Render, só pra módulo.
  - Três toques: configurações.
- **O que entrou (bloco PLANTA-12 no fim do editor.html):**
  - Barra do item (`#pl12bar`):
    - Aparece depois dos dois toques num módulo ou S.fr, sem 3º toque e sem gesto pendente.
    - Diz "Peça: … · Móvel: …" ou "o item inteiro".
    - Botões: [Mover] [Rotacionar] [Mais opções…]. O "Mais opções" abre o menu de segurar (módulo) ou o quadro do item (S.fr).
    - O alvo é a superfície visível sob o toque (`__pickAlvo3`, mesmo rayHits do S.fr).
    - Os dois toques de hoje continuam iguais.
    - Usar a barra desarma o toque 2× pendente (`__frmvLimpa`, `__mdmvLimpa`).
  - Mover:
    - Usa o MESMO núcleo do ✥ Movimentar (`window.mov3d`), com campos → lados, ↕ frente/trás, ↑ sobe/desce. Aceita 0,5.
    - Prévia: foto objeto a objeto, sem loadState, então nada é normalizado. Aplicar/Cancelar.
    - "Arrastar no 3D" = `mv3On`.
  - Rotacionar:
    - S.fr: pelo `f.ang` (o mesmo campo do GIRAR-TODOS de 29/11, somado ao giro antigo, que não é convertido). 90/−90/180, livre (régua) e ângulo digitado.
    - Módulo livre: pelo `lvGira`.
    - Módulo preso à parede: SEM Rotacionar, ponto C aguardando o Adauto.
  - Histórico: a prévia não grava passo (histTick embrulhado). Aplicar/Inserir cortam o passo antes de soltar a prévia, então são sempre um passo próprio do ↶/↷.
  - B (troca de parede pelos dois toques no lugar novo, MDMV/mdDropAt):
    - Se o módulo iria pra OUTRA parede, ele volta como estava e aparece "Trocar o módulo de parede? Destino: …" com [Levar pra lá]/[Cancelar].
    - Na mesma parede continua direto.
    - O `__mdDrop` (API de teste) não mudou.
  - PLANTA-11 (inserir com prévia), atrás da chave `PR.insPrevia`:
    - 'nao' é o padrão e funciona igual a hoje. 'sempre' vale pra toda inserção pelo catálogo. 'casa' vale só com `window.PLANTA_CASA`. O ponto E aguarda o Adauto.
    - Entradas: catálogo `data-tpl`, catálogo novo, Criar do 3D `data-cmod`.
    - A prévia mostra o módulo no lugar, com o conflito (`libNovos`), e deixa corrigir a posição. [Inserir aqui]/[Cancelar].
    - O que já existia volta intacto depois que a ação da criação termina. Ex.: hoje a criação tira o `tr` do balcão vizinho; na prévia ele fica.
    - O `newTpl()` não mudou.
- **Regressão minha achada na bateria e corrigida antes de entregar:** eu tinha criado `window.__itOpen`, mas esse nome já existia (API de teste que devolve `{h,bdr}`). Os testes de geladeira, pedra e micro-ondas travados quebraram, 876/879. Tirei o meu, e o "Mais opções" usa o de sempre. Conferi que nenhum outro nome novo existia na base.
- **Teste existente com expectativa mudada:**
  - `testTorrePortasSeparadasPortasAbremMoverDe2ToquesEPlantaSemSobrepor`: agora confere a pergunta e confirma em "Levar pra lá". O resultado continua "d".
  - Comentário no teste: "pedido do Adauto 03/12/2026, item 12".
- **Testes novos:**
  - `testPLANTA12_DoisToquesNaCamaMoverRotacionarCancelarDesfazerEParedeAoLado` (casos 2 e 3 do item 13).
  - `testPLANTA12_ModuloBarraPecaEMovelMaisOpcoesLivreGiraEOutraParedeConfirma` (B).
  - `testPLANTA11_InserirComPreviaPreservaOsExistentesEChaveDesligadaIgualHoje` (caso 1 do item 13).
  - Na base ac64e8a4 os três falham. Depois: 3/3.
- **Pendente:**
  - C e E: resposta do Adauto.
  - Barra na planta 2D (hoje só no 3D).
  - Vídeos e plataformas reais (iPhone/iPad/Android/Windows).
  - Medição de desempenho do item 13.

### PLANTA-11/12 · adendo C e E (03/12/2026, respostas do Adauto: "1 e 2 livre escolha do cliente"; ver DECISOES_TECNICAS)
- **C · Rotacionar no módulo de parede:**
  - Girar solta o módulo no mesmo lugar (`window.__mv3Solta` = `solta(m,0)`) e gira em volta do centro.
  - Se o `lvTenta` recusar (ex.: "entraria na parede do fundo (200 mm)"), gira assim mesmo pelo `window.__lvGiraForca` (a mesma conta do `lvGira`, sem a recusa) e a prévia avisa. Só grava no Aplicar (§12).
  - Isso vale também pro módulo que já era livre: antes, o giro recusado pelo `lvGira` não acontecia e não avisava nada.
- **E:** `STDOPT.insPrevia` mais `stdChips('insPrevia')` nos Ajustes. O `insPreviaLiga` lê o `PR.insPrevia` ou o `STD().insPrevia`. O padrão é 'nao'.
- **Tradução:** 46 chaves novas em en/es (barras, prévia, ajuste). Os rótulos ⟳/↕/↑ viraram 🔄 e texto puro, porque esses símbolos não são separadores do tradutor.
- **Testes:** `testPLANTA12C_RotacionarModuloDaParedeSoltaComPreviaEConfirmacao` e `testPLANTA11E_AjusteInserirDiretoOuComPreviaEscolhaDoCliente`. Os dois falham em c1d48d59, de antes de C/E, e passam agora.
- **Teste meu ajustado:** `testPLANTA12_Modulo…` passou de "rotacionar false" pra "rotacionar true", com o comentário C (Adauto 03/12/2026).

### PLANTA-DONO · reprovação do Code 2 no c50f6d05 (03/12/2026)
- **Erro comprovado 1: a prévia perdia edições feitas com ela aberta.**
  - (a) Barra do item com prévia no módulo 0, e outro módulo muda pelo "Da parede" da barra do 3D (3500 → 3300): voltava a 3500 no Aplicar e no Cancelar.
  - (b) Prévia de inserção, e a altura de um módulo existente muda (820 → 720): voltava a 820 no "Inserir aqui" e no Cancelar.
  - Causa: a prévia guardava a foto de TODOS os objetos e restaurava todos (`restaura(PREV.st)`, `insOk` com `F.k`, `insNo` com `restauraL`).
- **Correção 1: a prévia é dona só do que ela mexeu.**
  - `dono(K)` guarda, por objeto e por chave, o valor de antes e o da prévia. `devolveDono` devolve só essas chaves, e só se ainda estiverem como a prévia deixou.
  - Na inserção, o Cancelar tira só o que a criação acrescentou em cada lista. O "Inserir" não toca em mais nada; o existente já foi devolvido logo depois da criação.
- **Erro comprovado 2: fechar o 3D (✕) com a prévia da barra aberta.**
  - A barra continuava visível, o módulo ficava na posição da prévia e o `snapState` gravava a prévia.
  - Correção: o `#v3x` cancela a prévia da barra e fecha a barra.
- **Teste:** `testPLANTADONO_PreviaSoDesfazOQueElaMexeuEFecharO3DCancela` cobre os dois caminhos, com Aplicar/Inserir e Cancelar, mais o fechar do 3D.
  - Antes (c50f6d05): outro x 3500, altura 820, "x 300 · gravado 300 · barra VISÍVEL".
  - Depois: tudo verde, na 1366. Os testes da planta (9) passam na 430.

## INS-FICA · no merge sabado-mover a prévia de inserção não ficava na posição digitada (04/12, família do item 31 × SUG-VELHA × PLANTA-11) — Claude 6
- **Erro (800b3bb0, 1366/430/820, 3/3):** `testPLANTA11_InserirComPrevia…` veio "em cima 0 · livre 0", esperado "em cima 1 · livre 0". Na prévia de inserção, digitar a posição em cima do móvel que já existia (x=100) jogava o módulo novo de volta pro lugar livre (935) e o conflito vermelho não aparecia. Nos dois pais passa: 61e51a20 (sem SUG-VELHA) e abef4b08 (sem a prévia).
- **Causa raiz (comprovada com rastro do setter):** o x digitado na barra (`#insbar [data-ins=x]`) é visto pela guarda do item 31 como movimento da pessoa (MOV: posição ≠ a última vista), então a passada pode mexer no x. No 61e51a20, a barra de sugestão da junta, criada junto com o módulo novo, tirava o vizinho da lista do `placeFree` e o módulo ficava; com o SUG-VELHA (abef4b08), digitar a posição expira a barra e o `confineAll → placeFree` (linha ~17523) empurrava o módulo pro lugar livre.
- **Correção:** o `placeFree` não mexe no módulo da prévia de inserção (`window.__insFica(m)`: INS aberta e m é um dos módulos novos). Ele fica onde a pessoa digitou, e a barra mostra o conflito (§12, item 11). Nada muda fora da prévia: criar sem prévia, arrastar e o SUG-VELHA continuam iguais.
- **Teste:** o próprio `testPLANTA11_InserirComPrevia…` (falha no 800b3bb0 3/3 a 1366; passa depois). Também conferidos PLANTA12, PLANTADONO e SUGVELHA (8/8) em 1366/430/820.
## ANDAR-CASA · o 🚶 Modo pessoa atravessava paredes e a porta aberta na visita ficava gravada no projeto (Adauto 03/12, item 9 do "Desenhar planta 2D"; Chefe 03/12) — Claude 7
- **Erro (reproduzido na ac64e8a4 com o testANDARCASA a 1366):** a colisão só via caixas de móveis e um retângulo fixo da sala `[150,S.W-150]×[250,roomD()+1500]`: a pessoa atravessava a parede criada no meio da casa (S.xw, "atravessou (z 1000)") e a parede do lado com ângulo; começava dentro de uma parede ("dentro da parede (z 2880)"); tocar na porta na visita gravava `open:true` NO PROJETO (snapState mudava e a porta continuava aberta depois de sair); não havia teclado, joystick nem "Voltar ao 3D".
- **Causa raiz:** o Modo pessoa (fpWalk/fpHit/fpFree) nasceu para uma cozinha retangular; os dois caminhos de "abrir porta no modo pessoa" (touchOnly das portas da sala e one3_xo das portas das paredes criadas) mexiam no `o.open` do projeto.
- **Correção (evolutiva, o que existia continua):** `planSegs()` = lista única de segmentos da planta (fundo; laterais com ângulo e orientação fora/meio/dentro; paredes criadas; meia parede e vidro também bloqueiam; colunas S.geo e ilhas/muretas S.isl como retângulos) com os vãos reais (S.ops e w.ops). `planHit` entra no mesmo `fpHit` dos móveis (sem segunda lógica); o retângulo fixo virou o limite da casa + 1,5 m (só fecha o que não tem parede). Vão passa se é porta aberta (no projeto ou só na visita), vão ou abertura, no chão, com largura ≥ 2×220+60 e altura ≥ 1500; janela nunca. Porta aberta na visita fica em `FPDOOR` (fora do projeto), é desenhada pela mesma folha (ANT do `od`, respeita hg/out) e fecha ao sair; fora da visita e na vista do cliente o toque na porta faz o que fazia. Aviso diz o que parou (parede, porta fechada · toque nela pra abrir, janela, coluna, ilha, mureta). Controles montados só na 1ª entrada: dedo no lado esquerdo do 3D = joystick (toque sem arrastar ali continua tocando), lado direito e mouse olham como sempre, WASD/setas andam; setas ▲◀▼▶ continuam. "↩ Voltar ao 3D" visível volta à câmera de antes. Nome do botão numa constante `FPNOME` (o Adauto decide se vira "Andar pela casa"). A base de cômodos (claude/planta-base) alimenta o mesmo `planSegs` depois.
- **Teste:** `testANDARCASA_ParedesPortasEJanelasDeVerdadeNoModoPessoa` (começo livre, parede do meio para, porta fechada para, toque abre só na visita e passa, janela não passa, lateral de 60° para, W/S andam, joystick esquerda anda e direita olha, "Voltar ao 3D" visível, câmera de antes, projeto byte a byte igual, porta volta fechada).
- **Formato da planSegs (03/12, depois do aviso do Claude 4):** a planSegs sai no MESMO formato da base de cômodos (claude/planta-base E2): `[{id,a,b,t,h,tp,ops:[{x,w,h,b,t,…}]}]`, paredes de hoje na linha da face de dentro e S.xw na própria linha a→b (conferido no room3xw: `BG(bg,A(-t/2,0),ex_)`, corpo centrado; corrigido junto com o Claude 4, que tinha deslocado e desfez); só é definida se não houver outra (a da base fica no lugar). Colunas e ilhas não são parede: entram como retângulos na colisão. A parede é uma faixa de t em volta da linha: nas paredes de hoje a pessoa para t/2 antes do que pararia pela face (≈ 75 mm a mais), aceito para não depender do lado do corpo, que o formato não traz.
- **Achado na bateria e corrigido:** o "↩ Voltar ao 3D" ficava visível sem função quando o open3D ou o ✕ do 3D zeravam a visita sem o fpStop (testNadaDeEnfeite3DEValoresParteB1 "semFuncao"). Agora ele só aparece com a visita ligada.
- **Reprovação do Code 1 (04/12, Chromium 153):** testANDARCASA "portaAberta: fechada · parou em 3160" + W/joystick 0. Reproduzido aqui com OUTRA ABA NA FRENTE (o Chromium não dá quadros pra aba escondida): a porta estava aberta no estado (FPDOOR), mas a folha anima por quadro e o fpObs ainda contava a caixa da folha → o corpo parava. Era lógica dupla (estado do vão + caixa animada). Correção: folha/batente/vidro de porta e janela (b.op/b.xop) saem do fpObs; quem decide é o vão na planSegs, pelo estado. Teste confere o estado da porta (fp3api.portas), não o ângulo da animação. A bateria (tools/bateria_editor.py) traz a aba do teste pra frente (Page.bringToFront) antes de cada teste: andar e animar por quadro só existem em aba visível. Com outra aba na frente: passa 3/3 (com e sem a mudança da ferramenta).
- **Relógio conduzido (Chefe 04/12):** o passo do andar saiu do laço de quadros (`fpPasso(dt)`, o quadro chama como sempre) e `fp3api.passo(ms)` avança o andar em passos de até 100 ms; o teste segura W/S e o joystick e conduz 600–700 ms por ele, sem depender de a aba ter quadros nem da velocidade da máquina (asserções iguais). Prova: com a aba do editor escondida desde o começo e a ferramenta antiga, o teste da 5756504f falha ("portaAberta: fechada") e o novo passa.
- **Causa na máquina do Code 1 (confirmada por ele, 04/12):** a aba estava visível e com foco; dentro do Modo pessoa o 3D por software (swiftshader) dá só 1 quadro a cada 2 s, então o laço de quadros quase não anda. Aqui reproduzi o mesmo efeito por outro caminho (aba escondida, sem quadros). Nos dois casos: sem quadros. Correção igual (vão decide pelo estado + relógio conduzido). Aprovado pelo Code 1 em 67d70cac (testANDARCASA 430/375/820/1366, também com a ferramenta antiga; família 232/232 a 430 e 375).
- **Ressalvas do Code 1 (não bloqueiam):** o requestAnimationFrame(loop) de verdade do fpGo não é exercitado pela bateria; a folha girando no 3D na visita fica sem conferência (o teste confere o estado). Não rodado: WebKit e aparelho.
- **Teste dos quadros de verdade (Chefe 04/12, ressalva do Code 1):** `testANDARCASA_QuadrosDeVerdadeAndamEGiramAFolha`: W segurada anda pelo laço requestAnimationFrame do fpGo (sem fp3api.passo); a folha aberta na visita gira até 90° e chega à face da parede + a largura da folha (2875+800); ao sair volta a 0° e ao plano da parede. Espera o estado (até 12 s). Passa a 375/430/820/1366; na base sem a visita (d08917a8) falha (W parado, folha não gira).
- **Nome (Chefe 04/12, provisório, avisado ao Adauto):** "🚶 Andar pela casa"; com a visita ligada o mesmo botão diz "✕ Sair de Andar pela casa"; a ajuda do teto cita o nome novo. Porta aberta só na visita: mantida (decisão provisória do Chefe, levada ao Adauto).
- **Decisão pro Chefe (levantada pelo Code 1):** antes a porta aberta no Modo pessoa ficava no projeto (o.open); agora fica só na visita, como o item 9 pede ("a abertura temporária da porta não altera o projeto salvo"). Fora da visita e na vista do cliente, igual a antes.
- **Porta da parede criada:** usa o abrir-só-na-vista do Claude 3 (xopAbrir/xopAbrirVer, claude/planta-porta) quando existir; mescla de prova: 1 conflito na linha ANT do OPD_ → `(window.fpPortaAb?fpPortaAb(o):o.open)?(o.__ang>0?o.__ang:90):0`; ANDARCASA + PORTAANGULO 7/7 a 1366 e 375.
- **Pendências:** tradução en/es dos textos do 3D (o 3D hoje não passa pelo dicionário: "Modo pessoa", "Em pé"… também não estão lá); escolher o ponto inicial na planta (opcional no pedido); cômodo selecionado depende da base de cômodos; porta em parede criada diagonal não existe ainda (xopOk recusa), então ali não há vão.

## PLANTA-E3-POSICAO · móvel da face nova andava sozinho quando o começo da parede andava (Claude 8, 04/12/2026; corrigido por Claude 4)
- **Erro comprovado** (reproduzido em d872952a, sem o painel da trena):
  - cena do testPLANTABASE_E3, móvel na face X6:+ com x 1000;
  - planSetWall('X6',{len:1500},{fixa:'b'}): a ponta a anda;
  - abrir e fechar a vista da face → lz do móvel mudou (1000 → 1435);
  - o ↶ da parede não devolvia o móvel.
- **Causa:** na vista de face nova o x do móvel fica fora da face (negativo). O `confineAll` do `draw()` (`confine`/`placeFree`/`stPush`) puxa o x pra dentro da parede, e na volta o `toCanonF` lia o x novo como se fosse da pessoa e recalculava lx/lz.
- **Correção (na causa, sem mexer nos outros caminhos):** dentro da vista de face nova, o que o `confineAll` mudar em x/w de um módulo volta ao que estava. O arrasto da pessoa não passa pelo `confineAll` e continua valendo. O aviso de sempre ("cabem apenas … Nenhuma medida foi alterada") continua saindo. Fora das vistas de face nova nada muda.
- **Módulos semelhantes:** as laterais 'e'/'d' seguem o caminho de hoje. Nelas o x é da própria lateral e o comprimento da lateral não muda a origem, então não há conversão de referencial.
- **Teste:** testPLANTABASE_E3 "paredeAnda": x na vista −1200, posição real igual.

## PLANTA-E3-HIST · abrir a vista da face gravava um passo no histórico depois que o começo da parede andava (Claude 8, 04/12/2026; corrigido por Claude 4)
- **Erro comprovado** (reproduzido em 38c58ce3):
  - cena E3 com móvel na X6:+;
  - planSetWall('X6',{len:1500},{fixa:'b'}) faz o histórico +1 (certo);
  - abrir a vista X6:+ e voltar faz o histórico +1 a mais. O dado só tinha mudado o x de vista do móvel (−400); lx/lz iguais;
  - efeito: o primeiro ↶ parecia não fazer nada.
- **Causa:** o `toViewF` escrevia o x de vista no móvel, e o `toCanonF` deixava esse x no dado quando a pessoa não mexia. Como a origem da face mudou, o x mudou, e o `histTick` via diferença.
- **Correção:** o `toCanonF` devolve o x guardado (ou a falta da chave) quando a pessoa não mexeu. Quando mexeu, segue como antes (lx/lz novos).
- **Teste:** testPLANTABASE_E3 "paredeAndaHist". Falha em 38c58ce3 ("passos 2 · … false") e passa depois.

## PLANTA-AVISO · parede encurtada não avisava o que ficou fora dela (Chefe 04/12/2026, achados do Claude 8; corrigido por Claude 4)
- **Erros comprovados** (reproduzidos em 38c58ce3/5767f915, teste novo falha lá):
  1. porta e janela de parede nova que ficavam fora depois de encurtar: a prévia da trena avisava, mas depois do Aplicar o app não avisava;
  2. o COMEÇO da parede anda e o móvel fica antes do começo: ninguém avisava;
  3. na vista da face, o aviso do móvel saía ou não conforme o histórico. A vista escolhe o móvel sozinha (`st.auto`), e a guarda (`MOV`) tratava a troca de x da vista como "a pessoa mexendo".
  - **Família:** parede de hoje (fundo e laterais) também não avisava porta e janela fora depois de encurtar.
- **Causa:**
  - `fgForaParede` só olha a parede da vista (pedra, objeto, painel), e nunca olhou portas e janelas nem as paredes novas fora da vista delas;
  - a guarda registrava a posição vista (`LX`) só nas passadas, não na troca de vista.
- **Correção:**
  - `planAvisosFora()` entra na mesma lista do aviso de sempre (`fgForaParede`). Na planta: portas e janelas de toda parede (de hoje e nova), móveis da face nova (posição real projetada na face), painel, pedra e objeto da face. Na vista: a parede da vista. Texto: o quê, onde, quanto;
  - a guarda ganhou `__fgVisto()`, chamada na entrada e na saída da vista de face nova;
  - só aviso: nada é movido nem medido de novo.
- **Risco identificado (não mexido, decisão do Adauto/Chefe):** porta, janela e o que está guardado na face (painel, pedra, objeto) são medidos a partir de uma ponta da parede. Quando ESSA ponta anda, eles acompanham a ponta no mundo (o móvel da face não acompanha, fica no lugar). Ver o relatório ao Chefe.
- **Teste:** testPLANTAAVISO_ParedeEncurtadaAvisaOQueFicouForaSemMoverNada (falha em 38c58ce3, passa depois).
## PORTA-ANGULO · porta, janela e vão em parede criada de qualquer ângulo (Adauto 03/12/2026, "Desenhar planta 2D" itens 2, 5 e 8-PORTA, via Chefe) — Claude 3
- **Pedido:** porta/janela/abertura em parede criada de qualquer ângulo, com o vão no 3D e na planta (folha e arco); "Lado da dobradiça" e "Abre para" separados; olhar pelo outro lado troca só os nomes; arco cruzando móvel/elemento avisa; editar depois com prévia + confirmar, ↶ num passo, trava respeitada; projeto antigo igual.
- **Como era (ac64e8a4):** `xopOk` recusava parede diagonal (`g.skew`): na diagonal não entrava porta. A planta (`plExtra`) não desenhava nenhuma abertura de parede criada (nem na reta). O quadro (`xopBox`) tinha só botões de alternar `hg`/`out` e gravava cada mudança na hora.
- **Correção (uma fonte só, `editor.html`):**
  - `xopOk` aceita qualquer ângulo (meia parede e vidro continuam recusando).
  - Na diagonal, os pedaços da parede furada (`room3xw`) e as peças da porta/janela (`xopDraw` → `OPD_`) são montados como na parede reta no eixo +x a partir de `w.a` e girados pelo `rotY` de sempre (`xopTr`/`xopRot`). Parede reta (0/90°) e as 3 paredes do ambiente seguem o caminho de antes (assinatura das caixas do 3D igual ao ac64e8a4).
  - Planta: `xopPlanta` (grupo `data-xopg`) recorta o vão e desenha folha + arco com o mesmo `swing()` do `plantaSvg` (passado ao `plExtra`). A folha segue as regras do `OPD_` (`xopSw`): dobradiça em x (`hg` e) ou x+w (`hg` d), na face +n; abre pra +n, ou pra −n com `o.out`. A ponta da folha aberta no 3D cai no fim do arco da planta (40 mm = espessura da folha).
  - Quadro: "Lado da dobradiça" e "Abre para" separados, gravando `o.hg`/`o.out` como antes. Esquerda/direita e "lado de cá/outro lado" pelo lado de quem olha (`xopLado`, direção da câmera). O gancho `xopAbreLabel` (nome próprio, pra não colidir com o `planOpLabel(paredeId,lado)` da base do Claude 4) usa `planRoomAt(x,z)` quando a base da planta tiver ("Abre para a cozinha").
  - Edição: prévia (só o 3D redesenha) até o ✓ Confirmar = 1 passo do ↶; ✕ Cancelar (ou trocar de seleção) volta o JSON igual. Travada (`o.lk`), obra travada ou só leitura: não muda, avisa.
  - Conflito: `xopConf` olha o setor do arco nas caixas do 3D (móvel, elemento, pedra, ilha, elemento da obra, outra porta) na altura da porta e avisa no quadro + arco vermelho na planta; nada é bloqueado nem mexido.
- **Testes (falham no ac64e8a4, passam agora; 375/430/820/1366):** `testPORTAANGULO_PortaJanelaEVaoEmParedeDiagonal30_45_60No3DENaPlanta`, `…_LadoDaDobradicaEAbreParaPeloLadoDeQuemOlhaComPreviaEConfirmar`, `…_ArcoDaPortaQueCruzaElementoAvisaSemMexer`, `…_SalvarReabrirEProjetoAntigoIgualByteAByte`; guarda `…_TresParedesEParedeRetaFicamIguaisAoAntes` (caixas do 3D `ae472d33:4342`, a mesma do ac64e8a4). `testPortaJanelaEBlindexNasParedesCriadas`: parede torta passa a aceitar e o fluxo clica ✓ Confirmar depois de digitar (comentário com o pedido e a data).
- **Evidência:** `engenharia/porta_angulo/` (planta com folha e arco; 3D com a porta aberta; quadro).
- **(d) Abrir só na vista (Chefe 03/12, pro item 9 · visita, Claude 7):** `window.xopAbrir(id, graus)` abre a folha da porta da parede criada pelo mesmo caminho do `OPD_` (ângulo animado, `o.__ang` só na cópia de desenho), respeitando `o.hg`/`o.out`; 0 fecha, `null` volta ao do projeto; `window.xopAbrirVer(id)` lê. Fica em `XOVIEW`, fora do `snapState`. Teste `testPORTAANGULO_AbrirAPortaSoNaVistaRespeitandoDobradicaESentido`.
- **"+ Porta" / "+ Janela" da planta (Chefe 03/12):** `window.planPortaFluxo(tipo,{nav})` (gancho da barra da E2 do Claude 4) arma o toque; o toque na planta (`#planta2d [data-pl2svg]`, mesmo `getScreenCTM` da base) acha a parede pelo `planHit` da base e cria a abertura pelo MESMO caminho do 3D (parede criada: `xopNew`; paredes do ambiente: `add3Op` + `opPlace`), um passo do ↶. Quadro da planta (`#plporta`): medidas, "Lado da dobradiça" e "Abre para" em prévia (só a planta redesenha) até o ✓ (1 passo); ✕ volta. Lado de quem olha = face tocada (`X5:+`/`X5:-`). `planRoomAt` da base devolve o cômodo (objeto): usa `.nome`; se os dois lados dão o mesmo cômodo, fica "lado de cá / outro lado". Teste `testPORTAANGULO_MaisPortaEMaisJanelaDaPlantaComQuadroPreviaEConfirmar` (sem a base); com a base, conferido num merge local com `claude/planta-base` @ 08546cec (foto `planta_mais_porta.png`).
- **REVISÃO Code 1 (03/12, 95fd5920 reprovado) · PREVIA-VAZA:** com a prévia aberta, tocar no vazio do 3D (`one3`: `XOSEL=null; XOB.hidden=true` sem `xopCancel`) ou fechar o 3D deixava a prévia no op real; o próximo `draw()` punha passo no ↶ e o `snapState` salvava a prévia sem ✓. **Causa:** a prévia mexe no op de `S.xw` e só o ✕/troca de seleção cancelava. **Correção (causa, não sintoma):** `snapState` sempre lê a porta como estava antes da prévia (`XOED.orig`/`PLQ.orig`), então nem histórico nem salvar nem backup levam prévia; `draw` com prévia sem quadro à vista cancela; o toque no vazio cancela; `loadState` (abrir projeto, ↶/↷) descarta a prévia pendente sem regravar e, fora do ↶, zera `XOVIEW`; `XOCONF` zera ao fechar; `xopConf` usa o contorno da peça girada (gp) e não a caixa alinhada; textos novos no en/es (botões do "Abre para" com o nome do cômodo só, títulos compostos com " · "). Teste `testPORTAANGULO_PreviaNaoVazaProProjetoAoFecharSemConfirmar` (falha no 95fd5920 com "vazio hg d · ed 1 · ↶ +1 · salvo d"). Instável "▁": é o botão de minimizar que o `qMin` põe conforme o momento; o teste passa a ignorar ▁/▢.
- **Pendente / não verificado:** o nome do cômodo no "Abre para" espera o `planRoomAt` da base; a parede criada não tem vista 2D de frente (o "de frente" é o 3D); aparelho real não testado.

## APAGA-PAREDE · parede nova apagada deixava o móvel da face sem parede e sem aviso (nota do Code 2 no 048cf713; Chefe 04/12/2026; corrigido por Claude 4)
- **Erro comprovado:**
  - depois de apagar uma parede nova (o ✕ da parede no ambiente), o móvel continua com `m.face` apontando pra ela, sem aviso;
  - `wvGo` nessa face deixava a tela sem vista (de dentro de outra vista ia pra `null`);
  - reabrir o projeto também não avisava.
- **Correção:**
  - nada some e nada anda: o móvel continua no lugar, como móvel livre (planta e 3D iguais), e o dado não muda (§12);
  - `planAvisosFora` avisa quais móveis estavam na parede que não existe mais;
  - `wvGo` não abre face de parede apagada: fica onde está, com aviso;
  - ↶ volta a parede.
- **Item 2 do mesmo pedido:** o aviso do Aplicar fora da vista é igual à lista de sempre e ao `planEnsaia`. Comprovado em assert.
- **Teste:** testPLANTAAPAGA_ParedeApagadaMovelContinuaNoLugarComAviso (falha em 048cf713, passa depois).

## DEDO2-ALCA · 2º dedo em cima de uma alça não dava pinça e ainda mexia no projeto (Chefe 04/12, família do PINCA-NUMERO) — Claude 6
- **Erro (reproduzido no abef4b08, 375/430/768/820/1366):** com o 1º dedo no desenho, o 2º dedo que caía em cima de uma alça era tratado como toque na alça e a pinça não começava. (a) Ponta da trena (`data-trh`): sem zoom. (b) Parede da planta (`data-plwall`): sem zoom e a parede ficava escolhida. (c) 3D, bolinha do ambiente (`data-rh`): sem zoom e a parede da sala mudava (4000→4030). (d) 3D, ↔ do módulo (`data-mv`): o módulo mudava de lugar. (e) 3D, alça de borda (`data-hk`): o módulo mudava de medida.
- **Causa raiz:** 2D: os ouvintes em captura da trena (`$('svg')`, linha ~3662) e da planta (`document`, linha ~8913) paravam o `pointerdown` sem olhar se era o 2º dedo; o `#svg` nunca via esse dedo. 3D: as alças ficam numa camada ao lado do quadro (`#v3`, fora do `cv3`). O 2º dedo começava o arrasto da alça (ADRG/mover/borda) e o quadro nunca recebia esse dedo.
- **Correção:** 2D, igual ao PINCA-NUMERO: toque não primário não é toque na alça (`if(e.pointerType==='touch'&&!e.isPrimary)return`) na trena e na parede da planta. 3D, no ponto comum: um ouvinte em captura no `window` manda pro `cv3` o 2º dedo que cai em cima de uma alça da camada (`data-hk/rh/pmv/prs/mv/gz/ih/ah/mzh`), e a alça não recebe esse dedo. 1 dedo na alça faz o de sempre.
- **Teste:** `testDEDO2ALCA_SegundoDedoNaAlcaDaZoomEUmDedoContinuaIgual`. No abef4b08 falha nos 5 (sem zoom; planta, sala e módulo MUDOU); depois passa em 375/430/768/820/1366. Confere também que 1 dedo puxa a trena, escolhe a parede, muda a parede no 3D e move o módulo.
- **Família investigada:** CAMPO-NUM/tapR (já corrigido no PINCA-NUMERO). Botões fora da área de pinça (FAB, `data-pxpad2`, `data-pxg`, `#cotprev [data-cdir]`): não se aplica.
  - **3D, alças `pmv/prs/gz/ih/ah/mzh`:** mesmo mecanismo das que foram reproduzidas, cobertas pelo mesmo repasse. Não foram reproduzidas uma a uma.
  - **Régua de medir (MED2):** com ela ligada, o 1º dedo já mede e não existe pinça. Comportamento atual, fora deste erro.
- **"Livre até o chão/teto" do painel (`data-rpfree`) · fechado depois (Chefe 04/12):** o ouvinte da linha 1684 segurava o 2º dedo e ainda ABRIA a caixa do livre até o chão (comprovado no abef4b08: "SEM ZOOM · ABRIU"). A "outra causa" que eu tinha anotado não existia: na minha sonda os dedos se aproximavam (o alvo fica à esquerda do 1º dedo) e o zoom pra longe já estava no limite (parede inteira). Com os dedos se afastando, a mesma guarda (toque não primário sai) basta: dá zoom, nada abre, o painel fica igual; 1 dedo continua abrindo a caixa. O alvo só aparece com o painel escolhido; no teste o 1º dedo fica em cima do painel (no desenho vazio ele perde a escolha).

## SELEXCL-820 · testSelecaoEExclusao… "undo ok 1" a 820x1180x2 (Chefe 04/12; pré-existente no abef4b08) — Claude 6
- **Erro:** a 820x1180x2 (2/2 no abef4b08) `desfazer` veio diferente de "antes" em "Guarda-roupa 4 vãos (2 cabideiros + torre de gavetas)". A 430/375/768/1366 passava.
- **Causa raiz (comprovada):** TESTE. O `tap` do teste tocava no CENTRO da alça da divisória (`[data-d="0"]`, 24×127 px). A 820x1180x2 o número da largura do módulo (`text data-q="mw"`, "1592") fica em cima desse centro: `elementFromPoint` devolve o número, a divisória não é escolhida, a 🗑 só avisa "vai apagar o MÓDULO INTEIRO… toque de novo" (nada apagado) e o ↶ do teste desfaz o passo ANTERIOR (de outra rodada do teste). O app faz o certo: número de medida ganha o toque (CAMPO-NUM), a 🗑 sem escolha pede confirmação, nada é apagado.
- **Desfazer/§3 conferido:** criar o guarda-roupa e desfazer volta ao vazio (1 passo); apagar a divisória escolhida e desfazer volta igual (430 e 820 com a alça tocada fora do número). Nenhum dado do usuário errado.
- **Correção (só teste, asserções iguais):** o `tap` procura um ponto do próprio alvo que esteja à vista (perto do centro); sem nenhum, o centro como antes. Passa em 375/430/768/820/1366.
- **Risco identificado (não mexido):** a 820 o número da largura cobre o meio da alça da divisória do guarda-roupa; a pessoa escolhe a divisória tocando acima/abaixo do número. Se o Adauto quiser, o número pode ceder pra alça (família LARG-*).

## ESPERA-PRONTO · testSoAPedraNo3DDesligaAoFecharO3DEmTodoCiclo oscilava sob carga (Chefe 04/12, sugestão do Code 2) — Claude 6
- **Erro:** 1 vez na bateria 430 em 4 navegadores (sabado-mover): "0/false→0 1/true→0 1/true→0". Sozinho 7/7.
- **Causa (teste):** esperas fixas (300 ms depois do open3D, 150 ms depois de ligar). Com a máquina carregada, a 1ª abertura do 3D ainda não estava pronta e o "só a pedra" não pegava a tempo. Não é defeito do app.
- **Correção (só teste, asserções iguais):** espera até o 3D estar pronto (`#v3` à vista e `__boxes()` com caixas), até ligar (ST3ONLY e só caixas de pedra) e até fechar (3D escondido e ST3ONLY desligado), com limite de 3 s. Se fechar não desligar, a espera acaba no limite e o teste continua falhando como antes. Passa em 430/820/1366.

## CI-LENTO-UNIDADE · testUNIDADE_CatalogoInteiroIgualEmMmECm… 55 s (749) → 200 s (750) → 247 s (752) no iPhone do CI (Chefe 04/12/2026) — Claude 3
- **Não é o app nem o teste:** editor.html igual entre 9deb94e3 (749) e 870d4786 (750); o teste não mudou; o laço é um bloco síncrono sem espera fixa. A mediana dos mesmos testes nas 3 rodadas ficou igual (razão 1,0), então a máquina também não estava mais lenta no geral.
- **Causa provável (logs `log-iphone-final.txt` das 3 rodadas):** o app de teste do lote B cai e é relançado no fim do lote ("Restarting after unexpected exit, crash, or test timeout"; o contador RECURSO-DIAG volta a 50). Na 749 essa queda foi ANTES dos testes UNIDADE (em testTamponamentoNo2D…), e eles rodaram num processo novo (sem nenhum WebContent relançado; 55 s). Na 750 (queda em testVALORCALADO…) e na 752 a queda veio DEPOIS, e o UNIDADE rodou depois de ~450 testes no mesmo processo, com WebContent relançado a cada teste nessa região (69/77 relançamentos na rodada contra 17 na 749): ficou 3,6–4,5× mais lento e os vizinhos UNIDADE 1,3–2×. O ponto da queda anda com o número de testes do lote, por isso "piora" conforme a bateria cresce.
- **O que foi feito (só teste):** os testes acima de ~90 s divididos em partes pequenas (claude/sabado-b-lentos). **Sugestão (não feita, é da CI):** lote B menor (3 lotes em vez de 2) ou reiniciar o app de teste a cada ~250 testes, pra nenhum teste pesado cair no fim de um processo velho.
## ILHA-CASA · abrir o 3D tirava a ilha e a mureta da casa desenhada do lugar (validação da casa, item 10; Claude 4, 04/12/2026)
- **Erro comprovado** (reproduzido em 2718ffc0 e no sabado-planta 22fc8180):
  - casa desenhada na planta, ilha em x 6200 e mureta em x 5300;
  - abrir o 3D leva as duas pra x 1200 e 1500 (dentro da largura S.W da cozinha de hoje);
  - o projeto muda sem ação da pessoa. Na visita, a pessoa "atravessava" a ilha, porque ela já tinha sido levada pra outro lugar.
- **Causa:** o `build()` do 3D chama `islFix` + `islClamp` em cada ilha a cada desenho. O `islClamp` limita x a [0, S.W − largura], uma regra da cozinha retangular de hoje.
- **Correção:** com cômodos gravados na planta (`S.wall.plan.rooms`), o `islClamp` não mexe. Sem casa desenhada, tudo igual a antes.
- **Risco identificado (não mexido, regra antiga):** sem casa desenhada, ilha fora da largura S.W continua sendo trazida pra dentro a cada 3D. É a regra de hoje e fica pra decisão do Adauto/Chefe (§12).
- **Família:** coluna (S.geo) conferida, não muda. O mesmo `islClamp` roda no campo da ilha e no arrasto do 3D, e com casa desenhada não mexe mais em nenhum dos três.
- **Junto:** CASA-RÓTULO. Na planta, o nome do cômodo passa a caber dentro dele ("Corredor" saía por cima das paredes).
- **Teste:** testPLANTACASA_IlhaMuretaFicamNoLugarENomeCabeNoComodo (falha em 2718ffc0, passa depois).

## PEDRA3D-LIVRE · pedra no ambiente sem pedra (S.env 'livre') · investigação do Chefe (04/12/2026; Claude 5)
- **Pergunta:** com `S.env='livre'` a pedra não aparece no 3D. É o erro 3 do §11.4 ("existe no projeto e some no 3D")?
- **Reproduzido** no publicado (1351afb4) e no claude/sabado-b-lentos (f4b34a73), cena demo trocada pra Sala:
  - a pedra continua nos dados (`S.stones` 1);
  - 2D (`#svg [data-st]`) 0; 3D (caixas com `sid`) 0;
  - lista, corte e aba Pedra iguais com e sem a pedra guardada (ela não é contada);
  - os dados do projeto pro cliente levam a pedra guardada.
- **Classificação:** **comportamento correto (intencional)**.
  - `S.env` vira 'livre' em Sala, Quarto, Escritório e Livre se a pedra não foi ligada. Trocar o ambiente nunca apaga nada; a pedra fica guardada.
  - A aba Pedra diz "Este ambiente está sem pedra" e oferece "🪨 Usar pedra neste ambiente" (`data-stlv`), que traz a pedra guardada de volta ("Pedra ligada: apareceu a pedra que estava guardada").
  - Todo lugar que desenha ou conta pedra checa `S.env!=='livre'` (draw, planta, build, saia/frontão/lateral, limX, stoneLim…). Nada mostra uma coisa e conta outra.
- **Erro comprovado (do PEDRA3D):** no livre, o painel "＋ Criar › Pedras" do 3D mostrava "＋ Pedra em cima dos armários", cuba, cooktop e a lista. O ＋ criava pedra nos dados (1 → 2) que não aparecia em lugar nenhum, sem aviso.
  - **Correção:** no livre, a seção mostra o mesmo aviso da aba Pedra e o mesmo botão de ligar (dispara o `data-stlv` do 2D, com ↶) e remonta o 3D. O resto do painel fica igual.
  - **Teste:** `testPEDRA3DLIVRE_…`. Falha em abef4b08 (criar/lista true, ligar false) e passa depois.
- **Risco identificado (não mexido):** `budget()` dá JSON diferente entre duas chamadas seguidas sem mudança no projeto (campo `"no":1` no plano das chapas). Pode ser cache/memo, mas confunde comparações "igual × igual".

## NO-PURO · mostrar o plano das chapas (e o ✂ Corte do 3D) mudava os dados (Chefe 04/12, risco anotado pelo Claude 5) — Claude 6
- **Classificação:** ERRO COMPROVADO (2 casos), §4 uma fonte de verdade. Nenhuma medida, peça, preço ou chapa mudava. Mudava o resultado guardado (budget) e o arquivo do projeto, sem a pessoa pedir.
- **(1) Plano das chapas:**
  - **Erro (abef4b08, demoScene e demoSala):** `budget()` → desenhar o plano (`planHtml(budget().plan)`) → `budget()` vinha com `plan.groups[].sheets[].used[].no` = 1, 3, 2… a mais.
  - **Causa:** o desenho do plano gravava o número da etiqueta direto no plano em cache (`u.no=e.n`).
  - **Correção:** o número fica numa variável do desenho (`no_`). O HTML do plano sai idêntico ao de antes (comparado com os ids de hora trocados por X).
- **(2) ✂ Corte logo depois de abrir o 3D:**
  - **Erro (abef4b08, demoScene):** 5 módulos sem `wing` ficavam com `wing:0` no projeto e no `budget().rows[].m`.
  - **Causa:** o diagnóstico que roda 900 ms depois do `open3D` (PEDIDO 45) via as peças cortadas como "módulo sem caixa / 0 visíveis" e relia o projeto (`loadState(snapState())`). O reler normaliza `wing` (vazio → 0).
  - **Correção:** com o plano de corte ligado (`window.CUT3`), o diagnóstico não relê, igual à exceção do "só o módulo" (FOCO-3D). O mesmo diagnóstico sem corte continua como antes.
- **Família conferida (demoScene e demoSala; budget + partsOf + cutGroups + cutLines + snapState antes e depois de cada tela):** plano com números, valores (`vlRender`), orçamento (`budgetHtml`), DXF (`dxfPecas`/`dxfTexto`, `dxfAbre`), todas as abas do painel (0–7) e fechar o 3D: nada muda, antes e depois.
- **Teste:** `testNOPURO_MostrarPlanoListaOrcamentoDXFECorteNaoMudaOsDados`. No abef4b08 falha: "plano MUDOU · ✂ Corte logo depois de abrir o 3D MUDOU" e "plano MUDOU". Depois passa em 430/820/1366.
- **Risco identificado (não mexido):** o `loadState` normaliza campos vazios (`wing` → 0). Qualquer outro caminho que "relê" o projeto sem a pessoa pedir muda o JSON salvo sem mudar o desenho. Hoje o único achado foi este.

## RELE-OLHAR · auditoria dos pontos que releem/normalizam o projeto sem a pessoa pedir (Chefe 04/12, §11.8 do risco do NO-PURO) — Claude 6
- **Método:**
  - Estático: as 16 chamadas de `loadState(` no editor, cada uma com o seu gatilho.
  - Dinâmico: cena `demoScene` (5 módulos sem `wing`) com uma edição no desfazer. Para cada ação de "só olhar", `snapState()` JSON e `HIST/FUT` antes × depois.
- **Estático — CORRETO (pedido explícito da pessoa):**
  - L469 desfazer/refazer (`histGo`).
  - L1231 / L3435 / L3908 / L8632 abrir projeto (`cutEnter`, lista, `arqueOpenClient`, `clientEnter`).
  - L3437 "voltar ao original" (com confirmação).
  - L3442 excluir o projeto aberto (com confirmação).
  - L3909 / L3910 projeto novo.
  - L13330 restaurar versão do histórico (com confirmação).
  - L3225 `arqueView` (o app abre um projeto pra ver).
  - A normalização ao abrir projeto antigo NÃO foi mexida (compatibilidade, pedido do Chefe).
- **Estático — ERRO COMPROVADO (corrigidos):**
  - **L14462 diagnóstico do 3D (PEDIDO 45, 900 ms depois do `open3D`):** relê o projeto quando algum módulo fica sem caixa. Com ✂ Corte (corrigido no NO-PURO) ou com **"só a pedra no 3D"** ligado logo depois de abrir, os móveis somem de propósito. O reler gravava `wing:0` nos módulos sem `wing` e ainda desligava o "só a pedra" ("NÃO LIGOU"). Correção: com `window.ST3ONLY` ele não relê, igual ao corte e ao "só o módulo".
  - **L17321/17324 `calc` do orçamento do cliente (`orcCalcProjeto`, incluir ambiente, prévia do ↻ Atualizar valores):** carrega o ambiente pra fazer a conta e no fim relia o projeto aberto (`loadState(sv.st)`): `wing:0` e a escolha trocada. Correção: depois do reler (que continua registrando os móveis como conhecidos pra guarda do item 31), o projeto aberto volta com os MESMOS objetos de antes (`sv.S0`). Valor calculado igual (R$ 8.733,43 / material 3.493,37 antes e depois, com preço). Desfazer depois igual. O `UNDOING` já protegia a pilha.
- **Dinâmico — nada muda (correto):**
  - abrir o 3D e esperar; vistas do 3D; ✂ Corte (depois do NO-PURO); diagnóstico do 3D aberto pela pessoa;
  - lista de corte (`openCut`); valores e orçamento; DXF; planta (abrir/fechar); parado 6 s (temporizadores, salvar automático).
- **Dinâmico — muda só a escolha (correto, efeito da própria ação):**
  - abrir a aba do módulo sem nada escolhido escolhe um módulo (`mi`/`m`);
  - "só o módulo" no 3D escolhe o módulo focado.
- **Teste:** `testRELEOLHAR_SoAPedraEPreviaDoOrcamentoNaoMudamOProjeto`. No 73314298 falha: "NÃO LIGOU · PROJETO MUDOU" e "calculou · PROJETO MUDOU · escolha TROCOU". Depois passa em 430/820/1366.
- **Risco que fica (não mexido):** quando o 3D quebra de verdade (módulo sem caixa fora dos modos acima), o diagnóstico ainda relê, e o reler normaliza campos vazios. É o conserto automático do PEDIDO 45; mudar isso precisa de decisão.
- **Reprovação do Code 2 em e11f9e1e (vista de parede lateral aberta) · corrigida:**
  - **Erro:** com `wvGo('e'|'d')` a conta (`orcCalcProjeto`) ainda gravava `wing:0` no móvel do fundo. Com a vista lateral aberta, os móveis das outras paredes ficam guardados fora do `S` (estado da vista), e o reler do fim normalizava esses objetos.
  - **Achado a mais, ERRO COMPROVADO já no 73314298:** com a vista lateral aberta, o `loadState` do ambiente (com `UNDOING`) entrava na mesma parede lateral, e o `budget()` da conta contava SÓ os móveis daquela parede. O valor do orçamento do cliente saía menor que o do projeto: 1602,68 × 1663,18 no teste; 1722,68 × 1903,18 na cena do Code 2 com preços.
  - **Correção:** o `calc` sai da vista antes de guardar o projeto (`__wvCanon`) e volta pra mesma parede no fim (`__wvTo`). A conta é feita sempre com o projeto inteiro, e os objetos são os mesmos de antes.
  - **Teste:** `testRELEOLHAR_` com a vista esquerda e a direita: "projeto igual · vista igual · fundo wing vazio como antes · valor igual ao do fundo". No 73314298 falha nas quatro partes; depois passa em 430/820/1366.

## CONFERIDOR-STR · o conferidor da bateria do Chromium não lia string crua nem string de várias linhas (ferramenta; Claude 3, 04/12/2026, pedido do Chefe)
- **Módulo:** `tools/swift_expr.py` (o avaliador dos XCTAssert de expressão da `tools/bateria_editor.py`). Nenhum teste nem assert mudou.
- **Como aparecia:** na bateria completa da 9e317c77, "não conferido pela expressão" em `testP02_ReferenciaDoAdauto…` (`#"{"ext":…}"#`) e `testMOV3DTIPOS_…` (`"""` de 10 linhas). O teste passava, mas aquele assert não era comparado no Chromium.
- **Causa:** o leitor de símbolos recusava `"""` ("string de várias linhas") e não conhecia `#"…"#` ("símbolo #"); o separador de comandos e o de argumentos também não pulavam esses literais.
- **Correção:** `_fim_lit` acha o fim de `"…"`, `#"…"#`, `"""…"""` e `#"""…"""#` (usado no leitor, no `separa` e no `comandos`). `_lit_especial` dá o valor com as regras do Swift:
  - crua sem escape;
  - várias linhas sem o recuo da linha do fecha-aspas, sem a 1ª e a última quebra, `\` no fim da linha juntando com a seguinte;
  - escapes e `\(…)` como na string normal.
  - O que não dá pra ter certeza continua "não conferido": `\#(` em string crua, recuo menor que o do fecha-aspas.
- **Validação:**
  - Conferi à mão os 2 asserts contra a saída gravada: iguais, em 1366 e 430.
  - Antigo × novo sobre todas as saídas gravadas da bateria completa (1366 e 430): falhas 0 × 0; conferidos 1264 × 1280; não conferidos 82 × 68.
  - Os 16 asserts a mais (P02, MOV3DTIPOS, EXPLODIDA, GIZMO, MEDOBJ, Rodapé contínuo) batem.
  - 8 casos de unidade (crua, várias linhas, continuação, escapes, linha em branco) e 2 recusas.
## RELE-CONSERTO · o conserto automático do 3D (PEDIDO 45) mudava o projeto salvo (Chefe 04/12, decisão sobre o risco do RELE-OLHAR) — Claude 6
- **Decisão do Chefe:** o conserto pode continuar existindo, mas NÃO pode mudar o projeto salvo (§3, §12).
- **Erro (comprovado no d4c14ebf, quebra forçada: o 1º diagnóstico depois do `open3D` acusa o módulo 1 sem caixas):**
  - o conserto relia o projeto (`loadState(snapState())`) e o reler normalizava: `wing` vazio → 0 em 5 módulos da cozinha;
  - trocava a escolha (nenhuma → módulo 1), também na sala;
  - o salvar automático gravava tudo isso no projeto salvo;
  - o desfazer já ficava intacto (DESFAZER-3D).
- **Causa:** pra refazer o 3D o conserto precisa de objetos NOVOS (é o "fechar e abrir" do PEDIDO 45). Mas o caminho usado pra criá-los era o `loadState`, que normaliza e escolhe.
- **Correção:**
  - o conserto continua relendo (objetos novos, 3D refeito), e logo depois iguala os objetos novos ao JSON de antes (`igl_`): chave que o reler acrescentou sai, valor que ele trocou volta;
  - a escolha volta a ser a de antes (nenhuma → nenhuma);
  - confere `snapState()` antes = depois e registra em `window.__diag3Rele` ('igual' / 'DIFERENTE'); não repete.
  - A normalização ao ABRIR projeto antigo não foi mexida.
- **Teste:** `testRELECONSERTO_ConsertoDo3DRefazSemMudarProjetoSalvoNemDesfazer` (cozinha sem escolha, cozinha com módulo escolhido, sala). Confere: consertou (objetos novos), 3D com caixas, projeto igual, escolha igual, salvo igual, desfazer igual, desfaz certo. No d4c14ebf falha nos 3 casos (projeto e salvo MUDOU; escolha TROCOU onde não havia). Depois passa em 430/820/1366.

## EXPORTAR-OLHAR · auditoria "exportar/compartilhar não muda dados" (Chefe 04/12) — Claude 6
- **Método:** cozinha (`demoScene`) e sala (`demoSala`), com edição no desfazer e projeto salvo, preços ligados. `window.print`/`window.open` neutralizados. Antes × depois de cada ação: `snapState()`, projeto salvo, `HIST/FUT` e `budget()`.
- **CORRETO, nada muda:**
  - PDF do plano (`cutPrint`);
  - dados do orçamento (`quoteData`) e orçamento PDF (`makeQuote`);
  - DXF (`dxfPecas`/`dxfTexto` e baixar `dxfShare`);
  - lista CSV (`csvTexto`/`csvBaixa`) e lista de corte (`openCut`, depois do NO-PURO);
  - link do cliente (`clientPayload`), mandar o corte (`cutPayload`), ao vivo (`shareSend`);
  - orçamento do cliente (`orcPayload`) e resumo da marmoraria (`marmHtml`).
- **Só a escolha (correto, mesmo caso das abas no RELE-OLHAR):** abrir a aba da pedra pelo painel escolhe um módulo, e o salvar automático guarda a escolha. Nenhum dado de fabricação muda.
- **NÃO VERIFICÁVEL aqui:** o arquivo de backup é gerado pelo app nativo a partir dos projetos salvos. O editor só tem "recuperar backup" (entra como cópia).

## CANTO-FACE · canto em L criado com outra parede na tela saía sem as marcas de criação (erro comprovado pelo Code 2 na leva da planta; Chefe 04/12/2026) — Claude 8
- **Erro (reproduzido no claude/sabado-planta-2 c02216e8, 1366x768):** com a vista de frente de uma face de parede desenhada na planta (no eixo ou inclinada) na tela, criar pelo catálogo "Canto em L (aéreo) · esquerdo/direito" ou "Canto L guarda-roupa · esquerdo/direito". O canto nascia sem `cnP`, `pcv`, `gf6`, `rbP` (no guarda-roupa também sem `fam:'gr'` e `div2700:0`). Com isso `partsOf`, linhas de corte, plano de corte, orçamento e DXF ficavam diferentes do mesmo canto criado na parede do fundo, e aparecia o aviso "Atualizar portas do canto".
- **Mesmo erro em módulos semelhantes (família conferida):** acontecia igual com a parede **lateral de hoje** (esquerda ou direita) na tela, não só nas faces novas. E o botão **"Canto em L"** (`mkCorner`) com outra parede na tela nascia sem `cnP`.
- **Causa raiz (comprovada com espia no `S.mods`):** o canto mora no projeto inteiro (parede do fundo), não na lista da vista. No meio da criação o histórico tira uma foto (`snapState` → `toCanon` → `toView`); o `toCanon` leva o canto pra lista do projeto e o `toView` remonta a lista da vista sem ele. Os embrulhos da criação que acham o módulo novo pela lista de antes × depois (`S.mods.length>n0`, `new Set(S.mods)`, `S.m`) não o encontram mais: `marca()` do cnP (~l.15471), pcv/gf6 (~l.16020–16156), rbP (~l.17206), família do guarda-roupa (~l.14503 e ~l.18335) e os demais do mesmo formato.
- **Correção no ponto comum (sem segunda lógica):** último embrulho de `newTpl` e de `mkCorner`, no fim do `editor.html`. Modelo de canto (`t.corner`) ou botão do canto pedido com uma vista na tela é criado **no projeto inteiro** (`__wvCanon` → criação completa → `__wvTo`), exatamente como na parede do fundo. Todos os embrulhos, os de hoje e os que vierem, veem o canto na lista. O aviso "Canto em L criado no canto … da parede do fundo" continua (a função dele virou `avisaCanto`, usada nos dois lugares). Módulo que não é canto não passa por esse caminho.
- **O que NÃO mudou:** canto já criado sem as marcas em projeto salvo continua como está (abrir, andar pelas vistas e criar outro móvel não mexe nele), com o aviso e o botão de sempre. Teste.
- **Comportamento correto (não é este erro):** com as paredes laterais ligadas, módulo criado na face nova ganha `tl`/`tlAuto` (tamponamento automático da ponta exposta) e o da parede do fundo, encostado na lateral, não ganha. É a regra da ponta exposta. Com a parede de hoje sem laterais, os 28 módulos que não são canto saem idênticos nas três situações, inclusive Rack de TV e Rack do zero (`tlAuto` igual).
- **Comportamento de hoje, fora deste pedido:** módulo criado com a parede **lateral de hoje** na tela nasce com `hg:'r'`, `hgE`, `hgI`, `espE` e divisões espelhadas. É a regra antiga da lateral (dobradiça e espaçador de canto); não foi mexida.
- **Risco identificado (não comprovado pela tela, não mexido):** a "cozinha em L automática" (`mkL`), chamada direto com uma parede lateral na tela, monta os módulos em paredes diferentes e sem a pedra. Ela é chamada pela Edição ambiente 3D; não reproduzi pelo toque.
- **Testes:** `testCANTOFACE_ModuloCriadoNaFaceDaParedeNovaSaiIgualAoDaParedeDeHoje` (32 modelos: 2 por categoria + os 4 cantos × hoje/eixo/inclinada; campos, partsOf, linhas de corte, plano de corte, orçamento, DXF) e `testCANTOFACE_CantoPeloCatalogoEPeloBotaoComOutraParedeNaTelaEProjetoSalvoIntacto`. No c02216e8 o primeiro falha nos 4 cantos ("campos (cnP,gf6,pcv,rbP), partsOf, linhas de corte, plano de corte, orçamento, DXF"); depois passa 32/32.


## TRENA-PROF-DECIMO · profundidade do cômodo com décimo: o painel gravava 3000,6 e o app usava 3001 (auditoria da família trena/medidas, Chefe 04/12/2026) — Claude 8
- **Erro (reproduzido no eb9c8a7d, 1366x768):** cômodo de hoje (paredes F/L/R), "📐 Medidas" › Cômodo inteiro › Profundidade. Trena manda 3000,4 (ou a pessoa digita 3000,6) e aplica. O dado (`S.RD`) ficava 3000,4 / 3000,6; planta, 3D e paredes laterais usavam 3000 / 3001. Sem aviso.
- **Causa raiz:** a profundidade que o app usa é `roomD()`, que arredonda pra milímetro inteiro (`Math.round(Math.max(S.RD, need))`). O painel gravava o décimo em `S.RD` e ninguém lia esse décimo.
- **Módulo:** bloco PLANTA-TRENA do `editor.html`, função `campo()`.
- **Correção:** no cômodo de hoje, o campo Profundidade grava o inteiro e mostra antes do Aplicar "A trena mediu 3000,4 mm. A profundidade do cômodo guarda milímetro inteiro: vai gravar 3000 mm." (mesma regra da parede nova). `roomD()` não mudou.
- **Família conferida:** Largura e Pé-direito do cômodo de hoje e Comprimento/Altura/Espessura das três paredes de hoje guardam o décimo e planta e 3D usam o mesmo décimo (comportamento correto, decisão C). Parede nova e cômodo desenhado: mm inteiro com aviso (já era assim).
- **Teste:** `testTRENAFAMILIA_ComodoInteiroDeHojeEDesenhadoProfundidadeInteiraEAvisoDaLateral` (chaves `profDecimo*` e a linha "cômodo de hoje rD 3000 décimo"). No eb9c8a7d falha: "gravou 3000.4 · o app usa 3000". Depois passa.

## TRENA-PROF-LATERAL · Profundidade 2500 era confirmada, mas o app continuava em 3300 por causa do móvel na parede lateral, sem aviso (auditoria da família trena/medidas, Chefe 04/12/2026) — Claude 8
- **Erro (reproduzido no eb9c8a7d, 1366x768):** cômodo de hoje 4000 × 3500, balcão na parede da esquerda de 2400 a 3300. "📐 Medidas" › Cômodo inteiro › Profundidade 2500 › Aplicar. A confirmação dizia "profundidade do cômodo 2500 mm" e o campo passava a mostrar 2500; planta, 3D e as duas laterais ficavam em 3300. A lista "Paredes afetadas" mostrava 3500 → 3300, mas não havia aviso e o botão era "Aplicar".
- **Causa raiz:** regra antiga do app: `roomD()` nunca fica menor que o que está numa parede lateral (móvel, pedra, porta, janela). O painel não comparava o que foi pedido com o que o app usa.
- **Correção (só no painel; a regra do app não mudou):** a prévia avisa "A profundidade fica em 3300 mm e não em 2500 mm: tem móvel ou pedra ou ilha ou abertura até lá. O app não encolhe o cômodo por cima deles.", o botão vira "Aplicar mesmo assim", a confirmação diz "(fica em 3300 mm)" e o campo Profundidade mostra sempre o valor que o app usa (`roomD()`).
- **Família conferida:** pela parede lateral direto (Comprimento 2500) o app já encolhia a parede e avisava "precisaria andar 835 mm" (comportamento correto). Largura e Pé-direito: avisos iguais aos do app.
- **Teste:** o mesmo, chaves `profLateral*`. No eb9c8a7d falha: "avisos [] · botão Aplicar" e campo 2500. Depois passa.


## AREALIVRE-ACOES · mover/girar por número, ⧉ ao lado e agrupar no menu de 2 toques do 3D (Chefe 04/12, parte do Claude 6 da Área livre) — Claude 6
- **Pedido:** sobre o modelo `window.AREALIVRE` (Claude 4, 4ff254f9), no móvel da área livre:
  - mover/girar por número: 0,5 mm só na posição; ângulo digitado 0–360;
  - ⧉ nascendo ao lado: lx + largura + 50 no sentido do giro, com aviso se bater;
  - agrupar/desagrupar por `m.grp`;
  - tudo com desfazer/refazer.
- **Feito, na barra do 2 toques (PLANTA-12, `#pl12bar`):** só aparece no móvel livre (`AREALIVRE.livre`); o resto fica como era.
  - **✥ Mover:** além dos deslocamentos de sempre, "Posição (0,5 mm): X … mm da parede {refX} · Z … mm da parede {refZ}" (`AREALIVRE.pos`/`eixos`; vale em canto não ortogonal, resolvendo as duas distâncias perpendiculares). Digitar um valor diferente leva o móvel pra lá, arredondado a 0,5 mm.
  - **🔄 Rotacionar:** o ângulo digitado já existia. Fica em graus inteiros (0–360) porque o desenho (`ang()`) usa inteiro, e um decimal ficaria gravado diferente do desenhado (§12, precisão).
  - **Grupo** (`m.grp`): mover anda o grupo inteiro o MESMO tanto (a distância entre eles não muda; arredonda o deslocamento, não cada um). Girar gira o grupo em volta do centro do móvel tocado.
  - **⧉ Ao lado:** cópia com uid novo e sem grupo, em lx + cos(giro)·(largura+50), lz + sin(giro)·(largura+50). Se bater, só avisa ("use ✥ Mover").
  - **🔗 Agrupar…:** lista os outros móveis livres do mesmo ambiente com marcação. O Aplicar grava o mesmo `m.grp`; quem foi desmarcado sai. **Desagrupar** tira o grupo de todos.
  - Cada ação é um passo do ↶/↷ (prévia/Aplicar da barra ou `histCorta`). Nada bloqueia (§12). As peças (`partsOf`) não mudam e ficam em mm inteiro.
- **Teste:** `testAREALIVREACOES_PosicaoAnguloDuplicarAoLadoAgruparComDesfazer`. No 4ff254f9 falha (sem campos/botões); depois passa em 430/820/1366.
- **Revisão do Code 2 (9f1d9210):**
  - grupo descendo com alturas diferentes: um parava no chão e os outros seguiam (a distância vertical mudava sem aviso). Agora o grupo inteiro para quando o mais baixo encosta, com aviso. Assert `grupoDesce`: sem a correção "0/100 · SEM AVISO", depois "0/300 · avisa".
  - Posição digitada em parede INCLINADA gravava decimal cheio no mundo (lx 7449,863097…). DECISÃO do Chefe (04/12, opção B): o digitado manda. `pos()`/trena/quadro/planta = exatamente o digitado; o mundo é gravado a 0,001 mm (`r3`), nunca arredondado a mm inteiro; as peças não mudam. Assert `inclinada`: cômodo em losango, 4 posições com ,5 → pos() exato, sem cauda, desfazer/refazer exatos, reabrir igual, peças iguais. Sem a correção: "CAUDA" nas 4. Planta 2D do Claude 3 (31d05dee, juntada numa cópia) mostra o mesmo número: "da Parede 4 · lado A: 812,5 mm · da Parede 1 · lado A: 333,5 mm".

## ABRIR-SO-MEMORIA · projeto salvo por versão antiga era regravado só de abrir e fechar (Chefe 04/12, achado do Code 1; desenho aprovado com 3 condições) — Claude 6
- **Erro (reproduzido com sementes REAIS, criadas e salvas em cada versão e abertas pela lista de projetos):**
  - projeto salvo na cab1ff4e (10/11): abrir e fechar REGRAVAVA o arquivo. O `updated` virava agora (mudava a ordem da lista) e entravam `uid` em cada módulo, `wing:0`, `ambOk`, `rpp`, `sobras` e a escolha;
  - o `uid` era sorteado de novo a cada abertura enquanto não gravava;
  - apk-780 e c2760777: idênticos.
  - Obs.: o `clientEnter` é a entrada do link do cliente (somente leitura, trava tudo de propósito). Não serve pra reproduzir.
- **Causa raiz:** a "base" do salvar automático (`SVSIG`) era tirada logo depois do `loadState`, mas o primeiro desenho ainda completava campos em memória (`idGarante` sorteia uid, passadas de parede gravam `wing`). O 1º salvar automático via diferença, regravava e trocava o `updated`.
- **Correção (desenho aprovado pelo Chefe):**
  1. Na abertura do projeto salvo (o invólucro que já reconhecia "abrir"), módulo SEM uid ganha um uid calculado: 'u' + hash(id do projeto) + 'm' + posição no arquivo. Ele nunca fica igual a texto que já exista no projeto (uid, vínculo, grupo, referência…), com sufixo se colidir. É igual em toda abertura até ser gravado. Módulo com uid não muda.
  2. Na mesma abertura, um desenho completa o resto em memória, e a referência (`__semMexer.base`) é tirada ali.
  3. `schedSave` e `svFechar`: dado igual à referência não grava nem muda o `updated` (arquivo, ordem da lista e backup ficam byte a byte). Qualquer diferença de dado, da pessoa, do app ou de quem for, encerra o "sem mexer" e grava como sempre, já com o normalizado.
  4. `edited()` encerra o "sem mexer". O botão de salvar (`saveNow`) grava sempre. Sem migração no arquivo.
- **Condições do Chefe, provadas:**
  - (a) logo depois de abrir, na hora e depois de assentar, todas gravam e mudam o `updated`: medida, mover, material, porta, pedra, planta, ambiente, preço e título do cliente;
  - (b) salvar pedido sem mexer grava;
  - (c) projeto com uids, vínculo `stkB`, grupo e referência, mais um módulo sem uid e um texto igual ao uid que seria calculado: uids antigos e vínculos iguais, uid novo sem colidir (desvia com sufixo), estável entre aberturas, arquivo idêntico.
- **Teste:** `testABRIRSOMEMORIA_AbrirEFecharNaoRegravaProjetoAntigoEdicaoSempreGrava`, com as 3 sementes embutidas.
  - A ponte da bateria simula o app: a lista mora no armazenamento do app (`pLoadAll`/`pSaveAll`), e o salvar leve grava um arquivo antes da lista (o teste descarrega e limpa entre os casos).
  - No b5ebd593 falha: "cab1ff4e: REGRAVADO" e "referências: … REGRAVADO". Depois passa em 430/820/1366.

## PORTA-CORRER-SOZINHA · abrir projeto com porta de correr mudava os painéis sozinho (varredura do Chefe 05/12/2026; Claude 4)
- **Erro comprovado** (reproduzido em c02216e8, sabado-planta-2):
  - painel liso (x 0, w 480) + painel com porta de correr (x 500, w 1200, lado esquerdo);
  - só abrir o projeto e desenhar: o vizinho ia pra largura 840 e a porta pra x 840 / w 860 (`rpSeamDoor`);
  - abrir o 3D punha o afastamento do vizinho em 40 (`rpAlignAf`);
  - o `rpMergeClose` podia juntar e APAGAR painel vizinho;
  - a conversão `rc` + `supFit` mudava x/w/b/h.
  - Tudo isso no `roomClamp` (todo desenho e 3D), antes da proteção dos painéis que já existem (`rpConhecido`).
- **Correção:**
  - `rpPodeAjustar(a)`: as quatro contas só agem em painel novo (criação), no que está sendo arrastado e no 🔧 Ajustar painel (`__RPAJ`, prévia + ↶);
  - painel que já existe: aviso na lista de sempre ("a porta de correr pede ajuste nos painéis …"), calculado numa cópia com a mesma conta.
- **Teste:** testPORTACORRERSOZINHA_ProjetoAntigoNaoMudaAvisoEBotaoAjusta (falha em c02216e8, passa depois). Família de painéis 52/52.

## PEDRA-SOZINHA · abrir projeto, o 3D e o desenho baixavam sozinhos o módulo que entra na pedra (varredura do Chefe 05/12/2026; Claude 4)
- **Erro comprovado** (c02216e8): projeto salvo com balcão de 900 de altura embaixo de pedra a 820. Ao abrir, o `stAdapta` (todo draw, antes da guarda) o punha em 820 sozinho, com um toast.
- **Correção:**
  - a regra que baixa só age no gesto da PEDRA (pedra criada ou mudada: assinatura x/w/d/t/e/saia…), no módulo novo (criação) e, neste commit, no campo da altura do módulo (`setv` h/b, regra antiga do Adauto);
  - abrir, desfazer (`loadState`), 3D e desenho não baixam mais;
  - aviso (o quê, a altura, o que cabe, a diferença, "a peça entra na pedra") + botão 🪨 Ajustar à pedra no quadro do módulo, com ↶;
  - a regra da saia/espessura (o encaixado acompanha a pedra) continua.
- **Teste:** testPEDRASOZINHA_AbrirNaoBaixaModuloAvisoEBotaoAjusta (falha em c02216e8, passa depois). Família da pedra 61/61.

## CAMERA-FICA · a câmera 3D voltava pra vista inicial sem a pessoa pedir (pedido do Adauto via Chefe, 04/12/2026) — Claude 7
- **Pedido:** a câmera fica exatamente onde a pessoa deixou (zoom, ângulo, rotação, inclinação, enquadramento) em toda ação. Reabrir o projeto volta a última câmera salva. Sem câmera salva, enquadra como hoje. Centralizar só pelo botão.
- **Módulo:** 3D (bloco CAM-CONTEXTO, `window.open3D`, quadro da porta/janela do ambiente).
- **Inventário do que mexe na câmera (e5bc9870):**
  - Gestos (girar/arrastar/pinça/roda): pedido da pessoa, ficam.
  - Botões de vista (Isométrica/Frente/Cima/Lado), toque no vazio "Vista reiniciada", ortho: é o botão de centralizar que já existe. Fica.
  - `open3D` zera a câmera e escolhe a vista inicial pela forma da pedra e das paredes: é o enquadramento da primeira abertura. Fica.
  - "Só o módulo" (`focOn`) e Andar pela casa (`fpStart/fpStop`): câmera própria, devolvem a câmera ao sair. Ficam.
  - **ERRO 1 · CAM-CONTEXTO:** a chave da câmera guardada levava tipo/cômodo do ambiente, forma da pedra, paredes laterais e ala. Mudar qualquer um jogava a câmera fora e o `open3D` voltava pra vista inicial.
  - **ERRO 2 · quadro da porta/janela do ambiente, botões Parede Fundo/Esquerda/Direita (`data-ow`):** girava a câmera pra parede nova e zerava zoom/posição.
  - **ERRO 3:** a câmera não ficava no projeto. Reabrir sempre voltava pra vista inicial.
- **Reprodução (430×900, gestos e botões reais, antes e depois):**
  - Ficavam já em e5bc9870 e em c2760777 (loja): incluir/excluir módulo, medida, Configurações, material, + Porta, gaveta, LED, Mover/Pintar/Mais, ↶/↷, salvar, 2D↔3D, trocar de parede e voltar, girar a tela, planta → 3D, Andar pela casa, Só o módulo, toque Módulo 2D/Normal.
  - Mudavam (e5bc9870 e c2760777): módulo na parede lateral, pedra em L, ligar/desligar parede lateral, trocar o ambiente, reabrir o projeto.
  - Só em e5bc9870 conferido: porta do ambiente pra outra parede.
- **Causa raiz:**
  - A câmera estava presa à forma do ambiente, e não ao projeto.
  - Um atalho do quadro da porta mexia na câmera.
  - Nada guardava a câmera no projeto.
- **Correção (bloco CAM-CONTEXTO, sem remover nada):**
  - Chave = projeto aberto (`GER` + `CUR`).
  - 3D chamado de novo com ele aberto mantém a câmera da tela.
  - Ao sair do 3D, ao salvar, no ✕/Pronto (`svFechar`) e com o app indo pro fundo, grava `p.cam3` no registro do projeto. Só grava se a pessoa mexeu (diferente da câmera de abertura e da já salva). Não mexe em `p.updated` nem no desenho (`current`). Não grava em somente leitura (RO) nem na tela do cliente (CLV).
  - Na primeira abertura do 3D do projeto usa `p.cam3`. Sem ele, enquadra como sempre.
  - Outro projeto aberto com o 3D aberto não leva a câmera do anterior.
  - Quadro da porta: trocar a parede não mexe mais na câmera (a mensagem continua).
- **Compatibilidade:**
  - Projeto antigo sem `cam3` abre igual. Abrir não grava nada (teste confere a biblioteca e o `updated`).
  - Versão antiga que abrir um projeto com `cam3` ignora o campo.
- **Testes:**
  - `testCAMERAFICA_ACameraFicaOndeAPessoaDeixouEmCadaAcaoEReabrirVoltaAUltima`: 21 ações + gravou no projeto, reabrir pela lista, projeto antigo, abrir não grava, botão de vista centraliza, somente leitura. Em e5bc9870 falha em 8 itens (parede lateral, pedra em L, ligar parede, trocar ambiente e voltar, porta pra outra parede, gravou no projeto, reabrir). Depois passa.
  - `testCAMCONTEXTO_`: expectativa "outroAmbiente" mudou de "vista inicial" pra "mantém a câmera", com comentário do pedido e da data.
- **Evidência:** `engenharia/evidencias/camera_fica/comparacao.png` (antes × depois: câmera da pessoa, módulo na parede lateral, reabrir o projeto).
- **Outros módulos:**
  - A câmera do 2D (perspectiva livre `PV2D`) não foi mexida.
  - "Só o módulo" e Andar pela casa continuam com a câmera deles.
  - Não foi possível verificar: teclado do aparelho real e app em aparelho (só simulador de navegador).

## ANDAR-CASA · pendentes (Chefe 04/12, sobre claude/sabado-planta eb9c8a7d) — Claude 7
- **Porta em parede diagonal na visita:** a porta/janela em parede criada de qualquer ângulo já veio do PORTA-ANGULO (Claude 3, xopOk sem g.skew) e a planSegs do Claude 4 já traz o vão; a visita passa pela porta aberta e a janela barra a 30/45/60° — comportamento correto, agora coberto: `testANDARCASA_PortaEJanelaEmParedeDiagonalNaVisita` (com o gancho `fp3api.olha(yaw)`, só pra teste).
- **Ponto inicial:** "Andar pela casa" começava sempre no meio da parede do fundo (~0,8 da profundidade), em qualquer cômodo. Agora, com cômodos na planta, começa no ponto do cômodo escolhido na planta (`planNavAtual().room`, `planRooms().pt`) e vai pro lugar livre mais perto (fpFree); sem cômodos, como antes. `testANDARCASA_ComecaNoComodoEscolhidoNaPlanta`: falha antes ("fora de cômodo", começava em 3000,4000) e passa depois.
- **i18n do 3D (correção do diagnóstico):** eu tinha registrado que "o 3D não passa pelo dicionário". ERRADO: o tradutor (arqueT) passa pelo 3D ("Mover", "Medir", "Fechar" saem em inglês, conferido a 1366 em ?lang=en); o que faltava eram as entradas dos textos novos da visita. Acrescentadas en/es (22, só adição, sem chave repetida): Andar pela casa, Sair de Andar pela casa, ↩ Voltar ao 3D, Em pé/Agachar/Sentar, os avisos do caminho (parede, coluna, ilha, mureta, móvel, porta fechada · toque nela pra abrir, janela: por ela não dá pra passar), porta aberta (só na visita), a dica de entrada e a ajuda do teto. Termos do dicionário: Mureta = Half wall/Murete.
- **i18n da planta/porta/janela/avisos (Chefe 04/12):** varredura dos textos novos da leva (literais acrescentados de ac64e8a4 a eb9c8a7d passados pelo arqueT em en/es + a planta percorrida em ?lang=en a 1366 e 375: modos parede/porta/janela/cômodo/+ Mais, lados, Medidas, quadro de +Porta/+Janela com todos os botões). 77 entradas en/es (só adição, sem chave repetida): avisos da planta (cômodo não retangular, lado de fora, trocou de cômodo/parede/campo, medida inválida…), + Mais (Escolha Mureta, Ilha ou Coluna; Toque na planta onde fica a ilha/coluna; mureta começa), ímã, pedra e módulos novos da leva. `testI18N_AndarPelaCasaEPlantaTemTraducao` (botões da visita lidos da tela + lista dos avisos): falha antes e passa depois. Fica fora (já era assim antes da leva, não é texto novo): parte do painel de módulo sem tradução ("Toque numa composição…", "Livre montagem…", "Travessão…").
- **Passada tablet/celular (Chefe 04/12; 375x667x2, 820x1180x2, 1024x1366x2, e 1366):** sonda nas telas novas (planta e modos, + Porta/+ Janela com quadro, Medidas, visita) conferindo controle fora da tela, texto cortado, cortado pelo pai, inalcançável sem rolagem e coberto (elementFromPoint no meio). Defeitos comprovados e corrigidos (cada um no `testTELASTABLET_ControlesDaPlantaEDaVisitaNaoFicamCobertos`, falha antes/passa depois nas 4 telas):
  1. "↩ Voltar ao 3D" ficava por cima da barra do 3D (título; encostava em Medir/Ambiente a 375, Mais/Fechar a 820, Normal/Módulo 2D a 1024/1366) → agora no topo do desenho, abaixo da barra (meu, ANDAR-CASA).
  2. A barra do "+ Porta/+ Janela" (fixa no rodapé, z 160) cobria o rodapé da planta (Em cima/Esquerda/Direita/Embaixo, "Selecione uma parede") a 375/820/1024 → enquanto ela está aberta a planta ganha embaixo o espaço dela.
  3. Trocar pra "+ Mais" com o "+ Porta" só armado deixava a barra por cima de Mureta/Ilha/Coluna → outro modo solta o armado (quadro com prévia fica).
  4. "→ Abrir 3D" com o "+ Porta" armado deixava a barra solta por cima do 3D → a planta fechada fecha a barra (prévia não confirmada volta, como o ✕).
  Artefatos da sonda (não são defeito): "📐 Medidas" por cima das setas da visita e painel de Medidas debaixo da planta (só com a planta aberta por baixo do 3D/editor; pelo caminho real o botão não aparece no 3D e o painel abre sem nada coberto nas 3 telas).
  **Achado levado ao Chefe (não feito, §1):** a planta não tem zoom/pinça nem arrasto (o desenho tem touch-action:none e o viewBox não muda com 2 dedos nem com 1), nas 3 telas; a especificação não pede. Num celular, casa grande fica pequena.

## PLANTA-SINC · auditoria dos 14 erros de sincronização na planta (Chefe 04/12/2026, §11.4; Claude 4)
Cena: móvel (Balcão 2 portas), ripado, prateleira, pedra, porta e janela numa parede desenhada, no eixo e inclinada, com ilha e coluna, e o cômodo aberto. Teste: testPLANTASINC_14ErrosNaPlantaFonteUnicaAteODxf (falha em eb9c8a7d, passa depois).

**Erros comprovados (corrigidos):**
1. **FACE-CORTE (erros 3/4/13):** painel, ripado e prateleira guardados na face de parede nova (`xw.fv`) apareciam no 3D e na vista da parede, mas ficavam fora da lista, do plano de corte, do DXF e da fita do orçamento.
   - Na planta: 51 peças em vez de 66. Da vista da parede saía outra conta.
   - Causa: essas contas só leem `S.rp`.
   - Correção: o `cutGroups`, antes do invólucro das vistas, soma as peças de painel de cada face, calculadas na vista da própria face (a mesma conta, com o nome da parede). O `rpTotals` soma a fita, e o `budget` chama o `rpTotals` também quando só há painel em face.
2. **APAGA-GUARDADOS:** apagar a parede levava junto, calado, o painel, a prateleira, a pedra e o objeto guardados nela (só o ↶ trazia de volta).
   - Correção: aviso na hora do que saiu com ela, lembrando o ↶. É só aviso.
3. **ILHA-ABERTO:** com parede desenhada e cômodo ainda aberto (sem cômodo gravado), calcular o DXF (que monta o 3D) levava a ilha pra dentro da cozinha de hoje (x 7200 → 1200).
   - Correção: o `islClamp` não mexe quando há parede desenhada (`S.xw`). Antes só valia com cômodo gravado (ILHA-CASA).

**Comportamento correto (conferido):**
- partsOf igual no eixo e inclinado;
- módulo, painel, pedra, porta e janela no 3D e na vista da parede;
- DXF = corte;
- salvar/fechar/reabrir igual;
- peça posta e desfeita sai de tudo;
- ↶ depois de apagar a parede volta tudo;
- projeto antigo sem planta fabrica igual ao reabrir.

**Riscos identificados (não mexidos):**
- (a) ⧉ copiar móvel livre (de face ou não) põe a cópia no mesmo lugar do original (lx/lz iguais). É anterior à planta.
- (b) Sem planta, a ilha fora da largura S.W continua sendo trazida pra dentro a cada 3D/DXF. Regra antiga, decisão do Adauto/Chefe.
- (c) Ao reabrir, o projeto antigo difere no `wing` ausente → 0. Já conhecido (Chefe 25/11), e fabrica igual.

**Não verificado:** preço em R$ (preços vazios no teste: conferidas as chapas e a fita), aparelho real.
- **Reprovação do Code 2 no APAGA-GUARDADOS (04/12):**
  - aviso falso ao abrir outro projeto ou criar projeto novo (`arqueNewProject`), porque o `loadState` desenha por dentro antes do resumo ser atualizado;
  - correção: carregar não compara (`LD`), e o resumo é gravado depois de carregar;
  - assert "carregarSemAviso" no testPLANTASINC (2 avisos falsos em dda2145f, 0 depois).

## ILHA-FIX-LEVE · abrir o 3D e calcular peças/orçamento limitavam a posição e a medida da ilha (reprovação do Code 2 no afd487ae, 04/12/2026; Claude 4)
- **Erro comprovado:** o `islFix`, chamado sozinho pelo 3D (`isl3`, cada build) e pelas peças da ilha (`islVM`: corte e orçamento), limitava x a [−1000, 30000] e z a [0, 30000], w/d/h aos limites do campo e arredondava.
  - Sem casa, z −300 virava 0, e o aviso "pra trás do fundo" sumia ao abrir o 3D.
  - Com casa em coordenada negativa, a ilha saía do cômodo e ia pra (−1000, 0).
- **Correção:** `islFix(a, leve)`. Nos caminhos automáticos (`isl3`, `islVM`), ele só completa o que falta ou é inválido. Limitar e arredondar ficam na criação (`islNew`, mureta nova, desenho) e no gesto da pessoa (campo, arrasto), como antes.
- **Teste:** testILHAFIXLEVE_3DEContasNaoLimitamAIlha (falha em dda2145f/afd487ae, passa depois). Família da ilha 25/25.

## TEM-CASA + ILHA-BOTOES · parede posterior contava como "casa" e botões do quadro da ilha ainda limitavam posição (Chefe/Code 2 05/12/2026; Claude 4)
- **Módulo:** ilha/bancada/mureta (quadro do 3D), avisos da planta, área livre (parede posterior).
- **Como reproduzir (antes, 7d419f70):**
  1. Ambiente de hoje + parede posterior da área livre (`S.wall.B.xw`, que é uma `S.xw`) + ilha dentro → aviso "fora dos cômodos" falso; ilha fora → sem botão "Trazer pra dentro".
  2. Casa em coordenada negativa (cômodo -6000..-2000 × -4000..-500), ilha em -4500,-2500 → no quadro, cor da pedra / LED / frente jogavam a ilha pra -1000,0; girar ia pra -400,0.
- **Causa raiz:** (1) cada guarda olhava `S.xw.length` por conta própria, e a parede posterior é uma `S.xw`; (2) o fim do handler dos botões chamava `islFix(a)` completo (limites de posição/medida) e girar fazia `Math.max(0,z)`.
- **Correção:** helper único `temCasa()` (cômodos da planta ou alguma `S.xw` que não seja a parede posterior) usado em `islClamp`, no botão/aviso ILHA-MANUAL e na condição ILHA-AVISO; botões e campos do quadro usam `islFix(a,1)` (leve) e os ± / campo limitam só o próprio campo (`islFixCampo`); girar gira em torno do centro sem puxar pra z ≥ 0.
- **Outros módulos conferidos:** bancada e mureta passam pelo mesmo quadro/handler; `planAvisosFora` não mudou (o retorno cedo sem `S.xw` continua).
- **Teste:** `testTEMCASA_ParedePosteriorNaoEhCasaEBotoesDoQuadroNaoMexemNaIlha` (falha em 7d419f70: avisos 1, botão false, cor da pedra -1000,0, girar -400,0; passa depois) + família ILHA*.

## FAMPEDRA · auditoria §11.4 da família Pedra (Chefe 04/12/2026; Claude 5) · base claude/sabado-planta @ eb9c8a7d
- **Pedido:** pedra, cuba e cooktop criadas pelo 2D e pelo 3D na parede do fundo, na parede do lado, na parede desenhada na planta (no eixo e inclinada), na ilha e na mureta com granito. Provar aba Pedra = 3D = resumo da marmoraria = orçamento; salvar/fechar/reabrir; duplicar; desfazer; ambiente livre ligando e desligando; projeto antigo abre igual.
- **Medidor** (uma pedra de cada vez): dado (w×d, t, e, itens) × 3D (caixas `stc`: extensão, y de t a t+e, recortes `cb`/`ck`) × `marmHtml` (Placa W×D, m², recortes).
- **Comportamento correto (conferido):**
  - fundo e lado pelo 2D e pelo 3D, com cuba e cooktop (também pelo seletor do 3D na pedra do lado): dado = 3D = resumo;
  - salvar/reabrir igual; ↶ volta exato; livre → ligar devolve as pedras iguais (fundo, lado e face da planta);
  - face da planta no eixo e inclinada pela vista 2D: 3D igual ao dado (inclinada: 1130×971 = 960×606 girada 26,6°) e resumo igual;
  - ilha: islArea = topo 3D. Mureta: islArea 2,023 m² = topo 2735×415 + 2 cascatas 1070×415, igual às 3 caixas do 3D (a medição "1,160" da primeira rodada só olhava a sombra no chão);
  - duplicar módulo (modCopy) não mexe em pedra; duplicar projeto (cópia JSON) reabre igual;
  - projeto antigo (pedra só com id/x/w/d/t/e/items) abre sem mudar uma vírgula, 3D = resumo;
  - orçamento: não precifica pedra (é da marmoraria; o resumo é o lugar dela), por projeto.
  - A diferença "reabrir igual false" da primeira rodada era só `wing` vazio → 0 do loadState, que é normalização já registrada (risco do NO-PURO). Não é dado de pedra.
- **ERRO COMPROVADO (FAMPEDRA-FACE):**
  - Parede desenhada na planta com balcão na face e 3D › Criar › Pedras › "＋ Pedra em cima dos armários":
    - com o módulo da face escolhido → a pedra nascia na parede do fundo (face 0, fundo 1);
    - sem nada escolhido e só a face com balcão → idem;
    - a cuba pelo 3D ia junto pro fundo.
  - **Causa:** no bloco PEDRA3D, `paredeDe(m)` só conhecia `m.wing` e/d (o resto virava 'f'), `paredeNova` só listava f/e/d e `criaEm` só entrava na vista e/d. A face 'X<id>:±' (que a vista 2D já sabe criar) nunca era alvo.
  - **Correção (só no PEDRA3D):**
    - `paredeDe` devolve `m.face` quando é face de parede que existe;
    - `paredeNova` inclui as faces com balcão;
    - `criaEm` entra na vista da face (`__wvTo`, o mesmo caminho do 2D) e roda o mesmo `addStone`;
    - `wOf`, `todasF` e `item`/`nome`/lista de escolha enxergam a pedra da face; nome "Parede da planta N (lado ±)" com i18n.
    - O quadro da pedra não abre pra pedra da face (o 3D ainda não edita pedra da face).
  - **Teste:** `testFAMPEDRA_MaisPedraNo3DNaParedeDaPlantaNasceNaFaceIgualAo2D`. Em eb9c8a7d falha: "face 0 · fundo/lado 1 · igual ao 2D false" e "itens na face -". Depois passa: a pedra é igual à do ＋ Pedra da vista 2D (sem id), ↶ volta igual, cuba vai pra face, reabre igual.
- **Riscos identificados (não mexidos):**
  - tocar na pedra da face no 3D não abre quadro (as caixas dela não têm `sid`): editar a pedra da face fica no 2D;
  - `loadState` faz `q.items.forEach` sem `items||[]` em `S.stones` (no `S.stw` tem). Uma pedra sem `items` quebraria a abertura, mas toda pedra criada pelo app nasce com `items:[]`; não achei formato salvo sem ele;
  - o SID depois de reabrir olha só fundo e lado: uma pedra nova no fundo pode ganhar o mesmo id de uma pedra da face. Só importa na lista "Em qual pedra?" do 3D, que procura primeiro no fundo/lado.

## FAMPEDRA-ITEMS · pedra sem `items` quebrava a abertura do projeto (risco da auditoria FAMPEDRA; correção pedida pelo Chefe 04/12/2026; Claude 5)
- **Reproduzido (907cf140):** projeto com `S.stones=[{id,x,w,d,t,e}]` (sem `items`). `loadState` dá "Cannot read properties of undefined (reading 'forEach')". Pela lista de clientes (Abrir) também. A aba Pedra quebra em seguida.
- **Causa:** em `loadState`, `S.stones.forEach(... q.items.forEach ...)` sem `||[]`. O `S.stw`, logo antes, já fazia `q.items=q.items||[]`.
- **Correção:** a mesma linha do `S.stw` no `S.stones`: lista vazia só em memória. Abrir não grava (o projeto guardado fica igual, conferido pelo Abrir da lista). Medida e posição não mudam.
- **Classificação:** erro comprovado em dado montado à mão. Não achei versão do app que salve pedra sem `items` (toda criação põe `items:[]`), então o caso real é arquivo editado ou corrompido.
- **Teste:** `testFAMPEDRA_PedraSemItemsAbreSemErroSemMudarOArquivo`. Falha em 907cf140 e passa depois.

## FAMPEDRA-SID · pedra nova com o mesmo id de uma pedra da parede da planta (risco da auditoria FAMPEDRA; correção pedida pelo Chefe 04/12/2026; Claude 5)
- **Reproduzido (907cf140):**
  - pedra com cuba na face da planta, salvar, e abrir o app do zero (SID=2, NID=1, registro do `idNovo` vazio, como no carregamento da página);
  - reabrir o projeto e dar ＋ Pedra no fundo: a nova ganha id 2, igual ao da pedra da face;
  - 3D, "Em qual pedra?" › a da face: a cuba vai pra pedra do fundo.
- **Causa:** `loadState` calcula o próximo id (SID) e o próximo id de recorte (NID) só com `S.stones` e `S.stw`. As pedras da face (`S.xw[].fv[face].stones`) ficavam de fora. Na mesma página não aparecia, porque o registro global do `idNovo` lembrava os ids já dados.
- **Correção:** o `loadState` conta também as pedras e os recortes das faces. Nada salvo é renumerado. Projeto que já tenha ids repetidos fica como está; é risco anotado, não muda sozinho.
- **Teste:** `testFAMPEDRA_PedraDaFaceReabrirCriarOutraIdsUnicosEEmQualPedraCerto`. Falha em 907cf140 ("ids únicos false", "cuba na face 1→1 · no fundo 1→2") e passa depois.

## FAMPEDRA-FACE3D · tocar na pedra da parede da planta no 3D não abria o quadro (risco da auditoria FAMPEDRA; correção pedida pelo Chefe 04/12/2026; Claude 5)
- **Reproduzido (907cf140):** tocar na pedra da face (parede inclinada) não abre nada. Se o quadro de outra pedra estava aberto, o campo mudava a outra, e o ↶ seguinte levava a pedra da face embora.
- **Causa:** o 3D tira o `sid` das caixas da face (`face3id='st<id>'`). O `pickItem` só via `sid`, o `itObj` só procurava em `S.stones`/`S.stw`, e o mesmo valia pros tratadores dos botões com `data-stid` (saia, frontão, lateral) e pras seções de área molhada e lateral do quadro.
- **Correção (mesmo caminho, sem lógica nova):**
  - o toque devolve `{k:'st',id,face}`;
  - o `itObj` acha a pedra naquela face;
  - o limite de comprimento/posição é o comprimento da face;
  - o destaque fica só nas caixas da face;
  - as seções de área molhada e lateral usam `itObj()`;
  - os botões com `data-stid` dentro do quadro da face usam a pedra da face (`window.__itFace`) e reabrem o quadro nela;
  - os botões do PEDRA3D (`dispara`/`naPedra`) já entravam na vista da face.
- **Pendente (declarado, não feito):**
  - formato em L (`qlsh`/`qlfill`: usa `S.W` e refaz os módulos pela parede do fundo);
  - setinhas e arrasto (a face é girada);
  - aviso de diferença com os módulos (`difMods`: o x dos módulos da face é `lx`/`lz`). No 3D não aparece pra pedra da face; a conta certa está na vista 2D da face;
  - toque no cooktop/cuba da face abre o quadro da pedra (não o do item).
- **Teste:** `testFAMPEDRA_TocarNaPedraDaFaceNo3DAbreOMesmoQuadroEMudaSoEla`. Falha em eb9c8a7d/907cf140 (toque "não abriu", ↶ "face 0") e passa depois.

## COOKTOPGIRA · "o cooktop não está girando ao clicar no girar no 2D em Pedra" (Adauto 04/12/2026, pelo Chefe; Claude 5)
- **Reproduzido** na publicada (apk-781 = 612b93d1) e na eb9c8a7d: aba Pedra, cooktop na pedra, "⟳ Girar 90°".
  - Testado com 1, 2, 4 e 5 bocas (f1t, g2f, bdd61, bdd75) e nas pedras do fundo, do lado e da face da planta. A face só existe na eb9c8a7d.
  - O dado não muda (w/d/rot iguais), e por isso 2D, 3D e resumo também não. Aparece o aviso "Eletrodoméstico tem a medida real do modelo".
- **Elo que quebrava: COMANDO → DADO.**
  - O botão (`data-rot`) trocava largura e profundidade **sem marcar `rot`**.
  - O próximo `draw` passa pelo `eleFix`, que compara a medida do cooktop com a do modelo (`it.rot ? M.d : M.w`). Sem `rot`, a medida girada parece "outra medida", e ele volta pra medida do modelo.
  - O girar do menu rápido (`itGira`) marcava `rot`.
- **Família (mesma causa, `rot` ignorado):**
  - `cookModel(it)` não reconhecia o girado: o cooktop girado pelo menu rápido perdia o modelo. O resumo da marmoraria dava o recorte = vidro (ex.: 514 × 302 em vez de 470 × 260) e as bocas eram recontadas pela largura;
  - `cookRep` (trocar o modelo) desgirava a medida e mantinha `rot`;
  - a cuba girada pela aba (sobrepor, embutir, esculpida, tanque, lixeira) ficava sem `rot` e era empurrada pra dentro; o segundo toque não voltava ao lugar;
  - o botão recusava ("não cabe") ou empurrava, contra o CUBA-FORA (§12).
- **Correção (ponto comum, sem geometria nova):**
  - a aba Pedra chama o mesmo `itGira` do menu rápido. O `itGira` gira no lugar (centro mantido), sem empurrar nem recusar; se passar da borda, aparece o aviso do CUBA-FORA (qual, quanto) com o botão;
  - `cookModel` devolve o mesmo modelo de lado quando `rot` (w↔d e recorte trocados);
  - `cookLay` gira as mesmas posições de bocas (frações do vidro: (u,v) → (1−v,u));
  - `cookNb` faz a conta na medida sem giro;
  - `cookRep` mantém o girado (como o `cubaRep` já fazia).
- **Girar pelo 3D:** o quadro do 3D não tem botão de girar cuba/cooktop. Não há comando (não inventado).
- **Ilha/mureta:** não têm cuba/cooktop (`a.st` sem `items`). Não se aplica.
- **Teste:** `testCOOKTOPGIRA_GirarNaAbaPedraGiraCooktopECubaEm2D3DResumoLadoFaceDesfazReabre`.
  - Na eb9c8a7d falha: "vira 260x470x302x514" (não gira), "centro false · sem aviso", menuRapido false, cuba "…/0 · volta false".
  - Depois passa: 4 tamanhos, 5 tipos de cuba, lado, face, ↶, salvar/reabrir, borda, troca de modelo.
- **Imagens (geradas pelo app):** `engenharia/evidencias/cooktop_gira/antes_eb9c8a7d_2d.png` (não gira, aviso do eleFix) e `depois_2d.png` (460 × 565, bocas giradas). Também `_3d.png`.
- **Risco (não mexido):** trocar o modelo de um cooktop que passa da borda ainda puxa pra dentro (`cookRep` tem clamp antigo, girado ou não).

## COOKTOPGIRA-TROCA · trocar o modelo do cooktop encolhia e empurrava pra dentro (risco do COOKTOPGIRA; correção pedida pelo Chefe 05/12/2026; Claude 5)
- **Reproduzido (be0b85e9):**
  - cooktop de 4 bocas encostado na ponta direita → 🔁 Trocar pelo de 5 bocas (730): foi empurrado pra dentro (centro mudou), sem aviso;
  - girado perto da frente: o vidro foi encolhido pra 586 (o modelo tem 730) e mudou de lugar.
- **Causa:** `cookRep` fazia `w=min(modelo, pedra)`, `d=min(modelo, pedra−20)` e prendia x/y dentro da pedra (clamp antigo).
- **Correção:** medida real do modelo (girada se `rot`), mesmo centro em x e mesmo y. Passou da borda: aviso do CUBA-FORA (qual, quanto) + botão "Trazer pra dentro" com ↶.
- **Expectativa mudada (pedido do Chefe, 05/12):** `testCOOKTOPGIRA_…` "troca": y −32.5 em vez de 0 (antes era empurrado).
- **Teste:** `testCOOKTOPGIRA_TrocarOModeloNaoMoveNemEncolheAvisaSePassarDaBorda`. Falha em be0b85e9 e passa depois.

## ELEFIX-AVISO · a medida do eletrodoméstico e do cooktop voltava sozinha pra do modelo (varredura do Claude 4; correção pedida pelo Chefe 05/12/2026; Claude 5)
- **Reproduzido (a056cc89):**
  - geladeira com a largura mudada (616 → 566): no próximo desenho volta pra 616, sem aviso;
  - cooktop mudado (565 → 600) e encostado na ponta: volta pra 565 e é preso dentro da pedra (clamp de x/y), sem aviso nem botão.
- **Causa:** `eleFix` roda a cada `draw` e grava a medida do modelo. O GA (A3, 28/11) só segurava o que veio do arquivo na abertura. Depois que a pessoa mexia, o "ref" mudava e a conta automática voltava.
- **Correção:**
  - o `eleFix` não grava mais nada. A medida diferente da do modelo vira aviso do GA (o quê, quanto) com o botão "Usar a medida do modelo" (manual, `snap` antes = ↶);
  - no cooktop, o botão aplica a medida no mesmo centro, sem prender na pedra. Se passar da borda, o CUBA-FORA avisa;
  - o título da barra é "Nada foi mudado sozinho" fora da abertura;
  - criar continua com a medida do modelo (apAdd/stItemAdd, não é o eleFix);
  - projeto antigo abre igual, com aviso.
- **Teste:** `testELEFIX_MedidaDoEletroECooktopNaoVoltaSozinhaAvisoEBotaoComDesfazer`. Falha em a056cc89 ("w 616 · sem aviso", "sem botão") e passa depois.

## PD3B-FACE · botões do quadro da pedra da face fechavam o quadro; cuba da face sem quadro (reprovação do Code 1 05/12/2026, pelo Chefe; Claude 5)
- **Reproduzido (20c8f9ef):**
  - pedra da parede da planta aberta no 3D, botões data-pd3b (altura da saia, frontão, frontão na sala, rodapé de pedra, encaixar): aplicam na pedra da face, mas o quadro FECHA. Na pedra do fundo, fica aberto;
  - o botão da cuba (data-pd3it) no quadro da pedra da face não abria o quadro da cuba, e o campo da cuba não mexia.
- **Causa:**
  - `dispara` conferia `todas().indexOf(st)` (sem as pedras das faces) → `itClose`;
  - os tratadores com `data-stid`, rodando dentro da vista da face, reabriam o quadro com `{k:'st',id}` sem a face;
  - `itObj` de cook/cuba só procurava no fundo e no lado; o setter da cuba trocava o ISX pra cook sem a face.
- **Correção (mesmo caminho):**
  - `todasF()` no `dispara`;
  - reabrir com a face quando a vista é de face;
  - `stDaFace(face,id)` no `itObj` de cook e de cuba;
  - a face vai junto no `pd3it` e no setter da cuba;
  - setinhas da cuba/cooktop da face ficam desligadas (pendente, como as da pedra da face).
- **Teste:** `testFAMPEDRA_BotoesDoQuadroDaPedraDaFaceNaoFechamEQuadroDaCubaDaFace`. Falha em 20c8f9ef ("quadro FECHOU", "quadro fechado") e passa depois.

## COOKTOPGIRA-ANTIGO · cooktop girado de projeto antigo mudava o recorte ao abrir (risco 1 do Code 1; decisão do Chefe 05/12/2026, §3/§12; Claude 5)
- **Reproduzido** (semente: cooktop girado pelo menu rápido antigo, `rot` 90 com w/d trocados, sem `rotV`). Na eb9c8a7d: 4 bocas genéricas, recorte = vidro 514 × 302. Na a7047cd5 (COOKTOPGIRA): "Fit Line 2 bocas", recorte 470 × 260, posição do recorte e 3D diferentes. O dado era igual, mas o resumo da marmoraria, as bocas e o 3D mudavam ao abrir.
- **Causa:** o `cookModel` do COOKTOPGIRA reconhecia qualquer `rot` como o modelo de lado.
- **Correção:**
  - só o giro feito a partir de agora marca `it.rotV`; `cookModel`, `cookLay` e `cookNb` usam a conta girada só com `rotV`;
  - o girado antigo fica exatamente como antes (assinatura igual à eb9c8a7d: bocas, nome, resumo, 3D, arquivo);
  - o girado antigo ganha aviso do GA + botão "Usar o recorte do modelo girado" (manual, ↶);
  - `cookRep` (trocar modelo, ação da pessoa) marca `rotV`.
- **Teste:** `testCOOKTOPGIRA_ProjetoAntigoComCooktopGiradoAbreIgualAvisoEBotao`. Falha em a7047cd5 e passa depois.

## PEDRA-ID · id repetido fundo/face: lista e escolha do 3D pela pedra errada (risco 2 do Code 1, 05/12/2026; Claude 5)
- **Reproduzido (a7047cd5),** projeto antigo com o mesmo id numa pedra do fundo e numa da face:
  - a lista "Pedras do projeto (toque pra editar)" do Criar › Pedras não mostra a da face;
  - "Em qual pedra?" escolhendo a da face põe a cuba na do fundo.
- **Causa:** as duas listas passavam o id, e `achaSt`/`todas()` olham só fundo e lado.
- **Correção:** as listas guardam a pedra pelo índice (`itemSt`/`editaSt`), a lista "toque pra editar" usa `todasF()`, e editar a pedra da face abre o quadro com a face. Nada é renumerado.
- **Teste:** `testFAMPEDRA_IdRepetidoFundoEFaceListaEEscolhaPelaPedraCerta`. Falha em a7047cd5 e passa depois.

## NID-ITENS · recorte novo repetia o id de um recorte salvo (risco 3 do Code 1, 05/12/2026; defeito anterior ao FAMPEDRA; Claude 5)
- **Reproduzido (eb9c8a7d e d83dcdfb):** pedra id 50 com cuba id 1 e cooktop id 2; o app aberto do zero (NID=1) e ＋ cuba → a nova ganha id 1 ("[1,2,1]").
- **Causa:** no `loadState`, o NID só subia com recorte de id maior que o maior id de pedra (`if(i.id>mx)`), no fundo e no lado.
- **Correção:** o NID passa de todos os recortes (fundo, lado; a face já fazia isso no FAMPEDRA-SID). Nada salvo é renumerado.
- **Teste:** `testFAMPEDRA_RecorteNovoNaoRepeteIdDeRecorteSalvo`. Falha antes e passa depois.

## CRIAEM-FACE · ＋ Pedra numa face que não abre criava a pedra no fundo (risco 4 do Code 1, 05/12/2026; Claude 5)
- **Reproduzido (ea19e903):** com `faceFrame` sem resposta, `pd3Api.criaEm(face)` cria a pedra na parede do fundo, com o aviso "Parede da planta N", e deixa um passo no ↶.
- **Causa:** `criaEm` chamava `entra(face)` e seguia pro `addStone` sem conferir se a vista abriu.
- **Correção:** se a vista da face não abriu, não cria nada, tira o passo do ↶ e avisa "Não deu pra abrir a parede da planta pra pôr a pedra (…). Nada foi criado." (i18n).
- **Teste:** `testFAMPEDRA_PedraNaFaceQueNaoAbreNaoCriaNoFundo`. Falha antes e passa depois.

## PAREDE-4-SEGUE · a parede posterior não acompanhava a mudança do ambiente e nada avisava (Chefe 05/12/2026; Claude 4)
- **Módulo:** ambiente de hoje / área livre (parede posterior = `S.xw` ligada por `S.wall.B`).
- **Como reproduzir (antes, b34bf05e):** ambiente 3000 × 2800, ligar a Parede posterior, mudar a largura pra 3600 (ou a profundidade pra 3200) → a parede fica em 3000 × 2800, sem aviso e sem botão.
- **Regra (Chefe 05/12):** a parede nunca muda sozinha. Aviso "ficou em X; o ambiente agora tem Y" + botão "Ajustar parede posterior" com prévia e ↶.
- **Correção:** `AREALIVRE.parede4Conf()` compara a linha da parede com a largura `S.W` e a profundidade `roomD()` (tolerância 1 mm); `planAvisosFora` avisa (também com a parede oculta); o quadro do Ambiente mostra `↔ Ajustar parede posterior` + prévia "de A × B pra C × D mm · ↶ desfaz"; `parede4Ajustar()` muda só a linha da parede, num passo do ↶ (oculta continua oculta).
- **Decisão do Chefe (05/12, resposta b) — PAREDE-4-FOLGA:** o botão ajusta SÓ a parede; o móvel da face fica onde está. A prévia diz a folga ("Base 900 × 820 vai ficar a 400 mm da Parede posterior") e, depois, `planAvisosFora` avisa "ficou a 400 mm da Parede posterior (o móvel não anda sozinho)" ou "entra N mm". Antes (5c1b216d) nenhum aviso mostrava a folga. Teste `testPAREDE4FOLGA_AjustarSoAParedeMovelFicaEAvisoDizAFolga`.
- **Teste:** `testPAREDE4SEGUE_AmbienteMudaParedeFicaAvisaEBotaoAjusta` (falha em b34bf05e: sem botão; passa depois) + `testAREALIVRE_*` (lista da API ganhou 2 nomes, comentário datado).

## CENTRO-BOTAO · toque no vazio do 3D reiniciava a vista sozinho ("Vista reiniciada") (pedido do Adauto de 04/12/2026 via Chefe — câmera só centraliza por botão) — Claude 7
- **Gesto (e5bc9870 e de452b10):** `sel3` sem peça e sem nada no ponto tocado (fundo, fora do ambiente) clicava a Isométrica com `__V3RESET` e mostrava "Vista reiniciada".
  - Modo Normal: 2 toques no vazio (com a câmera perto, o 2 toques cai no `sel3`). Vale também com ✥ Mover ligado.
  - Modo peça (`T3MODE 'peca'`, sem botão hoje, só por código): 1 toque no vazio.
  - Quadro da peça aberto (2 toques na peça): 2 toques fora pra fechar fechavam **e** reiniciavam a vista. Com 1 toque fora o quadro fecha sem mexer na câmera (`sel3(-9999)`), como antes.
  - Não disparam: Tamanho, Módulo 2D, Pintar (cada um trata o toque antes) e o 1 toque no Normal (`one3`).
  - "↺ Só voltar a vista" do menu da parede é botão explícito: continua.
- **Causa raiz:** um reinício de vista ligado a um toque que a pessoa dá sem querer (no vazio). O pedido diz que só um botão específico centraliza.
- **Correção (§0, nada removido):**
  - O toque no vazio não mexe na câmera. Aparece o botão discreto "⌖ Centralizar vista" (canto de baixo à direita do 3D), sem diálogo, que some em 4 s.
  - Só o toque nele centraliza, e é a mesma vista inicial de antes (Isométrica com `__V3RESET`).
  - A câmera de antes fica guardada e o mesmo botão vira "↩ Voltar à vista anterior" por 6 s (não há ↶ de câmera).
  - As vistas Isométrica/Frente/Cima/Lado continuam iguais.
  - en/es: 4 chaves novas.
- **Teste:** `testCENTROBOTAO_ToqueNoVazioNaoMexeNaCameraESoOBotaoCentraliza`.
  - Cobre: Normal 2 toques e 1 toque, modo peça, fechar o quadro da peça, Tamanho, Módulo 2D, Mover, Pintar, o botão aparece, centraliza, volta, some sozinho, a Isométrica continua mudando a vista.
  - Em de452b10 falha em: Normal 2 toques, modo peça, fechar quadro, Mover, botão e voltar. Depois passa.
- **Achado fora do escopo (não mexido, para decisão):** o 📏 Detalhamento (cotas no 3D) põe a câmera de frente ao ligar (`__cam(0,0.12,0.95)`). É troca de ferramenta que mexe na câmera.
- **📏 Detalhamento (Chefe 05/12, "alternar ferramentas"):**
  - Erro: ligar o 📏 fazia `__cam(0,0.12,0.95)` (câmera de frente sozinha).
  - Correção: a câmera fica e as cotas aparecem igual. O mesmo botão vira "⌖ Ver de frente" (mesma vista de antes) e depois "↩ Voltar à vista anterior".
  - Com a barra do 📏 aberta, o botão sobe acima dela (no 375 cobria o ✕).
  - Teste `testCENTROBOTAO_DetalhamentoNaoMexeNaCameraEOBotaoVerDeFrente`: em 8c7584f3 falha em ligar, botão, depois e voltar. Depois passa.
- **Ressalva do Code 1 (mutante M1, chave antiga):**
  - `testCAMERAFICA_` ganhou o caso somente leitura: câmera diferente da salva, liga a parede direita e reabre o 3D.
  - Com a chave antiga o mutante agora falha ("mudou -0.8|0.2|2.2|-30|15 → 1.1|0.5|1.76|…"). Com a chave nova passa.

## CAMERA-AMB · ✏️ Edição ambiente 3D reenquadrava no 1º toque e a parede não era escolhida (achado do Claude 8, Chefe 05/12/2026; pedido do Adauto de 04/12 — câmera só muda por comando) — Claude 7
- **Reprodução (5c60b02b, 430):**
  - Gesto: abre a Edição ambiente, gira a câmera e toca 1 vez numa parede. A câmera descia (py 20→108) e o zoom era cortado (0,9→0,82).
  - Os 2 toques da parede caíam em pontos diferentes: a parede não era escolhida.
  - Minimizar e abrir o quadro também desciam a vista.
- **Causa raiz:**
  - `camFit()` (enquadra a sala abaixo do quadro) era chamado em todo desenho do quadro (`render_`, 3 lugares).
  - Na abertura o quadro ainda estava escondido, então não fazia nada. O primeiro desenho com o quadro visível era o do 1º toque.
- **Correção:**
  - `camFit` só na abertura (`open_`, depois de mostrar o quadro) e só quando o 3D abriu na vista inicial. Com câmera guardada, salva ou 3D já aberto, não roda (`window.__cam3rest`, marcado no `open3D` do CAM-CONTEXTO). É o enquadramento da primeira abertura.
  - Tocar, escolher parede, minimizar e abrir o quadro não mexem na câmera.
- **Achados no caminho (erro comprovado, corrigidos):**
  - O diagnóstico do 3D (PEDIDO 45) relê o mesmo estado (`loadState(snapState())`). Isso contava como outro projeto (GER++), e a câmera se perdia ao fechar e reabrir.
    - Agora reler exatamente o mesmo estado não muda a sessão.
  - Projeto sem nome que ganha id sozinho ("Projeto salvo sozinho") com o 3D aberto era tratado como outro projeto (SES), e a câmera não era guardada.
    - Agora só conta como outro projeto se já havia id antes.
- **Teste:** `testCAMERAAMB_EdicaoAmbiente3DNaoReenquadraNoToqueEEscolheAParede`.
  - Em 5c60b02b falha em abertura, 1 toque, 2 toques, parede escolhida (false), minimizar, abrir quadro e reabrir. Depois passa.

## CAMERA-VARREDURA · todos os pontos do código que mexem na câmera 3D (Chefe 05/12/2026) — Claude 7
- **Comando da pessoa (ficam):**
  - Gestos: girar, arrastar, pinça e roda.
  - Botões de vista Iso/Frente/Cima/Lado e o 📐 orto.
  - Vistas e "↩" do "Só o módulo" (`focView`/`focOff`).
  - Andar pela casa entra/sai (guarda e devolve a câmera).
  - "↺ Só voltar a vista" do menu da parede.
  - Botões "⌖ Centralizar vista" e "⌖ Ver de frente".
  - Exemplos/demonstração (abrir um exemplo).
  - Vistas da perspectiva livre do 2D (`pv2dVista`).
  - 📸 foto (`__foto3`).
- **Primeira abertura sem câmera guardada (fica):**
  - `open3D` (vista inicial pela forma do ambiente).
  - `camFit` da Edição ambiente na abertura.
- **Automático, corrigido:**
  - Chave por forma do ambiente (CAMERA-FICA).
  - Quadro da porta trocando de parede (CAMERA-FICA).
  - Toque no vazio (CENTRO-BOTAO).
  - 📏 Detalhamento (CENTRO-BOTAO).
  - `camFit` a cada desenho do quadro da Edição ambiente (CAMERA-AMB).
- **Automático, para decidir (não mexido):**
  - 🧱 Paredes (`wallMode`): ao ligar, clica a vista de Cima (desenhar as paredes no chão) e devolve a câmera ao sair.
  - LED do ripado (`rledView`): quando a barra do LED cobre o ponto tocado, a vista sobe só o que precisa.
- **Limites (não reenquadram):**
  - Zoom preso entre 0,55 e 80 no desenho.
  - Câmera presa no modo pessoa (zoom 1 e inclinação limitada).
- **Fora do 3D:** o editor 2D multivistas tem câmera própria (`camFit` ao escolher a vista e ao trocar a parede). Não é a câmera do 3D.

## VISITA-LIVRES · no Andar pela casa o móvel livre girado bloqueava longe dele (Chefe 05/12/2026: visita com módulos livres) — Claude 7
- **Reprodução (14b72a14):**
  - Montagem: balcão livre (`wing 'L'`) girado 45° e 30° no meio da sala.
  - Andando na diagonal, a ~500 mm do móvel, a pessoa parava com "Móvel no caminho": andou 216 de 300 mm (45°) e 272 de 300 mm (30°).
  - Em 0° e no móvel de parede, correto.
- **Causa raiz:**
  - `fpObs` guarda cada peça como caixa reta (x0..x1, z0..z1), e `fpHit` testa a caixa + raio.
  - A peça girada pelo `rotY` tem caixa reta bem maior que ela. Na diagonal sobra um triângulo vazio que bloqueava.
- **Correção (só para móvel livre oblíquo, `lvObl`):**
  - O obstáculo leva o contorno de verdade da peça no chão: casca convexa dos cantos girados que o `rotY` já guarda em `b.gp`.
  - `fpHit` passa a testar a distância até esse contorno (< raio), depois do filtro rápido pela caixa.
  - 0/90/180/270, móvel de parede, paredes e portas: iguais.
  - O ponto inicial (`fpFree`) usa o mesmo teste, então também começa fora do móvel.
- **Teste:** `testANDARCASA_MovelLivreGiradoColideNoContornoDeVerdade`.
  - 45° e 30°: início fora do móvel, diagonal livre anda tudo, quina e frente param a 200–280 mm da peça.
  - Também confere 0° e o móvel de parede ("como antes", 300 mm, igual antes e depois).
  - Em 14b72a14 falha nas duas diagonais. Depois passa.
- **Evidência:** `engenharia/evidencias/visita_livres/comparacao.png`.

## CAMERA-PAREDES · ligar o 🧱 Paredes punha a vista de Cima sozinho (decisão do Chefe 05/12/2026; pedido do Adauto de 04/12 — alternar ferramentas não mexe na câmera) — Claude 7
- **Reprodução (ef3aa18c):**
  - Ligar a câmera da pessoa (0,7|0,5|0,9|15|-10) mudava pra 0|1,5|1|0|0 (o `wallMode` clicava a vista de Cima).
  - Sair (✓ Pronto) devolvia a câmera de antes de entrar, mesmo que a pessoa tivesse mexido depois.
- **Correção:**
  - Ligar não mexe na câmera. Aparece o botão "⌖ Ver de cima", que leva à mesma vista de Cima de antes, com "↩ Voltar à vista anterior".
  - Sair não mexe na câmera.
  - Desenhar parede nova continua em qualquer vista (`floorAt` é a projeção inversa). Conferido na imagem: a parede cai embaixo dos dedos na perspectiva.
  - en/es: 2 chaves.
- **Teste:** `testCAMERAPAREDES_LigarESairDasParedesNaoMexeNaCameraEDesenhaEmQualquerVista`.
  - Em ef3aa18c falha em ligar, botão, depois de desenhar, ver de cima, voltar e sair. Depois passa.
  - Os testes de paredes de antes (`testParedeCriadaNo3D…`, `testOrganizacao3D…`, `testEtapa2…`) passam.

## CAMERA-LED · a vista subia sozinha quando a barra do LED do ripado cobria o ponto (decisão do Chefe 05/12/2026; pedido do Adauto de 04/12) — Claude 7
- **Reprodução (adad0dc4):**
  - Ripado com o meio embaixo na tela, abre o LED: a câmera ia de py 288 pra 141 (`rledView`: `py-=y-lim`).
  - Mesmo assim a barra continuava cobrindo o ponto.
- **Correção:**
  - A câmera não mexe. Quem sai da frente é a barra: vai pro alto do 3D quando cobre o ponto, e volta pra baixo se lá em cima cobrir.
- **Testes:**
  - `testCAMERALED_BarraDoLedSaiDaFrenteEACameraNaoSobe`: em adad0dc4 falha em câmera e "cobre o ponto". Depois passa.
  - `testLedNoRipadoAbertoUmModoDeCadaVez…`: a parte `vaoAVista` mudou de "ponto acima da barra (vista subiu)" pra "fora da barra · câmera igual · barra no alto", com comentário do pedido e da data.
  - Os outros testes de LED do ripado passam.

## ESPELHO NA PORTA · reconhecer a porta ao soltar o espelho no 3D (Adauto 05/12/2026, pelo Chefe) — Claude 11
Ramo `claude/espelho-porta` (base `d4c80c8`). Testes `3be3005` (falham antes) · código `4139057` · editor por vãos: teste `df30491` · correção `7c9d9a5` · "Deixar solto" volta a perguntar `95c23ac` · decisões do Chefe: testes `883d9f7` · código `086d71b` · auditoria do Code 1 (reprovou o `086d71b`): testes `ea7d971` · correções `746c67f`. Decisões em `DECISOES_TECNICAS.md` › ESPELHO NA PORTA; referência em `REFERENCIAS.md`.
- **PEDIDO:** "ao criar espelho no 3d e chegar próximo da porta o app reconhece, e pergunta espelho só em uma porta ou nas duas, e opção de enquadrar na porta total, aí ficam todas igual, e opção livre que a pessoa arrasta e coloca o tamanho que quiser".
- **COMO ERA (reproduzido no d4c80c8):**
  - 3D › ＋ Criar › Espelhos tinha: espelho na parede (`S.fr` t:'espelho', salvo em `frx`, fora do partsOf, orçado pela vidraçaria); espelho no vão (`f.vao`); espelho da folha de correr (`v.esp[dq]` → peça "Espelho da folha N" do partsOf → 2D, 3D, lista de ferragens).
  - Porta de giro e basculante não tinham espelho. O espelho de parede levado até a porta ficava solto, por cima ou dentro do módulo (aviso "ficou dentro do módulo"); não reconhecia a porta e não acompanhava ao abrir.
  - Jeitos de mover o espelho no 3D: arrasto com o dedo (`FDR`), 2 toques + 2 toques (`FRMV`/`frDropAt`), setas e campos do Movimentar (`mov3d`/`mov3dFim`), campos do quadro.
- **O QUE MUDOU:** ver as decisões. Resumo do caminho (comando → configuração → peças → 2D → 3D → lista → vidraçaria):
  - vigia depois de cada gesto (`espPVigia`: compara lugar/medida de cada espelho solto com a última vez; só com o 3D aberto e sem gesto em curso) → `espPPerto` (folha da porta no 3D × caixa do espelho) → pergunta (`#epq`, dentro do 3D, não modal) → `espPAplica` (1 `snap()`; grava `espP`, tira o espelho solto) → `partsOf` (peça "Espelho da porta N") → 2D (`slMir2d`, camada de cima) → 3D (`window.espP3`, chamado nos 4 pontos onde a folha é desenhada) → `hwOf`.
  - Edição: `#epcfg` (quadro) e alças `#epalc` no 3D; `window.espPorta` é a porta pra bateria.
  - Ao abrir projeto, desfazer ou refazer (`loadState`), a vigia só anota onde cada espelho está: **não pergunta nada** e não muda nada.
- **FAMÍLIA (§11), conferida no catálogo inteiro (142 itens; 83 têm porta de giro/basculante):**
  - recebem o espelho (77): inferiores, superiores, torres, guarda-roupas, maleiros, racks e aéreo basculante (sobe e desce), canto reto com painel cego (o cego é fixo: o espelho não gira), cristaleira (porta de vidro) — peça no partsOf, 5 caixas no 3D fechado e aberto, corte igual, tirar volta igual;
  - folha de correr: usa o espelho da folha que já existia;
  - **não recebe:** canto em L (4 itens; a porta é desenhada por outro caminho no 3D). O app avisa e deixa o espelho solto.
  - módulo na parede lateral: conferido (vidro colado na folha, virado com o módulo).
- **SINCRONIZAÇÃO (os 14 erros):** contada = gerada (1); gerada = desenhada no 2D e no 3D (2); 3D ↔ lista (3) — o vidro do 3D e a linha da lista saem da mesma peça; fora do corte de propósito, `noCut` (4); tirar remove peça, lista e 3D (5, 10, 14); m² somado uma vez por espelho (6, 7); editar não duplica (8); salvar e reabrir igual (9); 2D e 3D leem o mesmo registro (11); espelho de uma porta não mexe na outra, nem em outro vão (12); módulo isolado = projeto (13).
- **AUDITORIA DO CODE 1 (05/12, reprovação do `086d71b`) — tudo corrigido no `746c67f`:**
  - *erro comprovado (sonda do Code 1):* Aéreo 2 portas com espelho na porta 2 e a peça da porta 2 apagada (`m.xp`) → o espelho ficava no partsOf, no 2D, na lista e na vidraçaria, mas não no 3D, e o aviso de espelho sem porta dizia o contrário. **Causa:** a peça do espelho era acrescentada no meio da cadeia do partsOf, antes da regra das peças apagadas (`partsOf_xp`). **Correção:** a peça nasce no último embrulho do arquivo e segue a porta que sobrou no resultado final; sem porta não gera peça, o registro fica guardado e o aviso aparece. O número vem da chave da porta (`Porta#N`), não da ordem (apagar a porta 1 não renomeia o espelho da 2). O espelho apagado como peça sai também do 3D;
  - *R1:* o orçamento estava num embrulho por fora do `budget`, refazendo `sale` depois da produção e fora dos custos fixos em %. Agora entra dentro do `espVidros` (a mesma conta e a mesma ordem do espelho de parede); no lote, `loteMult(m) ÷ fator do projeto`, porque o `loteEsp` multiplica depois;
  - *R2:* a viragem automática da parede esquerda (`sync`) não levava o espelho; agora passa pelo mesmo `espVira` do botão Espelhar;
  - *R3:* espelhar 2 vezes não voltava bit a bit; agora é só dado (chave `k → n−1−k` quando o vão/nó sabe o número de portas, e `fx` = x medido da direita), sem apagar e recriar. Limite conhecido: torre com 2 portas no mesmo nível (chave `j*10+k`) mantém a chave e só espelha a posição;
  - *R4:* trocar a vista da parede (o `S.fr` troca) podia perguntar sem gesto e apagar o "Deixar solto"; agora a troca de vista só anota, e a marca só sai com gesto em espelho já conhecido;
  - *R5:* o quadro era só em mm; agora mostra e lê na unidade dos Ajustes (cm), aceita "55mm"/"5,5cm" escritos e guarda mm inteiro.
  - Teste: `testESPPORTA_AUDITORIA_…` e os asserts `viraSozinha`, `espelha` (bit a bit) e `comParede` (falham no `086d71b`).
- **AUDITORIA PREVENTIVA (classificação):**
  - *erro comprovado (da 1ª versão desta função, `4139057`; achado na conferência da família, antes de entregar):* módulo convertido pro editor por vãos — o registro mora no nó da árvore (`m.rt`) e `espPTem`/`espPConta` só varriam `m.v`. Efeito: o 3D desenhava o espelho, mas a peça não saía do `partsOf` (sem 2D, sem lista) e a Política B não contava (erros 2 e 3 da sincronização). Correção `7c9d9a5`: varrem `m.v` e `m.rt`. Teste: asserts `porVaos` e `porVaosEspelha` do `testESPPORTA_Familia…` (falham no `4139057`);
  - *comportamento correto:* sem `espP`, catálogo inteiro igual ao `d4c80c8` em partsOf, lista + corte, 3D fechado, 3D aberto, orçamento e 2D (142/142; o "salvo" só difere nos ids aleatórios, e difere igual entre duas rodadas do próprio `d4c80c8`);
  - *comportamento correto (era risco na 1ª versão; decisão do Chefe):* `espP` de porta que deixou de existir (vão virou gaveta, 2 portas viraram 1) fica guardado; o app avisa e a pessoa escolhe manter guardado ou tirar; se a porta voltar, o espelho volta (`086d71b`);
  - *risco identificado:* no editor por vãos a chave é o índice da porta dentro do nó (`k`), como o `p.gx[k]`; mudar o número de portas do nó muda qual porta fica com o espelho;
  - *risco identificado:* porta com espelho + puxador/perfil na frente (barra, concha): o vidro é desenhado por cima da frente da folha, sem recortar o puxador. Só aviso de "passa da porta" existe; não há aviso de puxador coberto;
  - *não foi possível verificar aqui:* aparelho real (iOS, Android, Windows) e o reflexo do espelho na folha aberta em GPU de celular (no Chromium com SwiftShader desenha certo).
- **TESTES (bateria):** `testESPPORTA_EspelhoPertoDaPortaPerguntaUmaVez…`, `…_LivreAlcasEMedidaEmMmInteiro…`, `…_FamiliaDePortasEspelharModuloECantoEmLSoAvisa`, `…_ArrastarComODedoSoPerguntaAoSoltar…`, `…_FolhaDeCorrerUsaOEspelhoDaFolhaEModuloNaParedeLateral` e `…_HerdaAcabamentoSomaNaVidracariaDeixarSoltoGuardadoEEspelhoSemPortaAvisa` — 6 testes. No `d4c80c8` falham todos (os 5 primeiros; o 6º nasceu depois); no `7c9d9a5` falham o 1º e o 6º (lista sem m² duplicado e decisões do Chefe); no `086d71b` passam os 6; com o 7º (`…_AUDITORIA_…`) e os asserts novos, no `086d71b` falham 3 de 7 e no `746c67f` passam os 7 em 1366 × 768, 430 × 900 × 3 e 820 × 1180 × 2.
- **BATERIA COMPLETA:** editor `746c67f`, Chromium headless (SwiftShader), 1366 × 768, em 4 fatias em paralelo: **1004 testes · 1004 passaram · 0 falharam** (211 + 264 + 311 + 218); 8409 asserts no Swift, 8375 conferidos, 34 não conferidos pelo avaliador de expressão (limite do conferidor, igual antes). O 8º teste do espelho (`…_AUDITORIA_Orcamento…`, commit `6c19713`, só teste) entrou depois da largada: rodado à parte com os outros 7 — 8/8 em 1366 × 768, 430 × 900 × 3 e 820 × 1180 × 2. Parecer do Code 1: aprovado na rodada 2 (`6c19713`). Não rodado por mim: CI do iOS e do Windows, aparelho real.
- **SEGURANÇA:** nada publicado; nenhum workflow de publicação tocado; sem mudança em armazenamento (o `espP` vai dentro do módulo, que já é salvo); projeto antigo abre igual.
- **PENDÊNCIAS:** confirmação do Adauto da margem de 20 mm e do "todas" = módulo inteiro (o Chefe perguntou); espelho em porta de canto em L; espelho da folha de correr no total do orçamento (hoje só na lista; decisão do Adauto); atalho sem arrasto (C); aviso de puxador coberto; DXF do espelho de porta pra vidraçaria (hoje só o de parede tem); teste em aparelho real.

## SEM-LUGAR · área livre: com o piso cheio, o módulo novo nascia fora da sala e o aviso dizia "criado na área livre" (achado ao escrever o teste pedido pelo Chefe, 05/12/2026) — Claude 8
- **Erro (reproduzido no claude/area-livre 74890189, 1366x768):** sala de 1600 de largura com dois móveis soltos de 1500 × 1200 ocupando o piso. Aba Ambiente › Área livre › criar "Balcão 2 portas". O módulo nascia em `lx` 1700 (depois da parede da direita) e o aviso era "Criado na área livre · … solto no piso".
- **Causa raiz:** a criação na área livre usa a função de hoje do móvel solto (`lvSolta`), que procura lugar em passos de 150 mm até 1.800 mm do centro e aceitou um ponto além da parede. O bloco da área livre confiava no "achei lugar" dela sem conferir se era dentro do piso.
- **Correção (bloco ÁREA LIVRE — MENU E CATÁLOGO, função `poe`):** no ambiente de hoje o lugar só vale com a pegada inteira (`lvFoot`) dentro do piso (0 a largura, 0 a profundidade). Senão procura de novo com essa conferência e, se não achar, fica no centro e avisa "ficou em cima de outra coisa: não achei lugar livre por perto. Nada foi movido." `lvSolta` não foi mexida (o botão "soltar" de hoje continua igual).
- **Mesmo mecanismo na função compartilhada (SOLTA-FORA, corrigido a pedido do Chefe, 05/12/2026):** o botão de hoje "Móvel livre no meio da sala" usa a `lvSolta` e, numa sala cheia, soltava o móvel depois da parede. Corrigido na `lvSolta`: o lugar só vale com a pegada inteira dentro do piso; sem lugar, o aviso de sempre e o móvel continua na parede (comportamento de hoje pra "não achei lugar", não inventei outro). Teste `testSOLTAFORA_MovelLivreNoMeioDaSalaNaoSaiDaSala`: no 74890189 falha ("soltou true … dentro de 0..1600 false"); depois passa.
- **Achado junto:** na área livre, quando a procura do lugar demorava mais de 0,7 s (sala cheia), o desenho final abria um 2º passo no ↶ e o primeiro ↶ deixava o módulo novo na parede. A criação na área livre agora fecha no mesmo passo (`__histJunta` no desenho final). Coberto pelo `testAREALIVRE_SemLugarLivreFicaNoCentroEAvisa` (↶ tira só o novo).
- **Cômodo desenhado:** já conferia a pegada dentro do piso do cômodo (comportamento correto).
- **Teste:** `testAREALIVRE_SemLugarLivreFicaNoCentroEAvisa`. No 74890189 falha ("em 1700,1238" e o aviso de sucesso); depois passa.


## PE-DIREITO-BOTAO · roomClamp: medida/posição nunca cortada sozinha; faltava o botão manual (Chefe 05/12/2026; Claude 4)
- **Módulo:** todos os módulos (inferiores, superiores, torres, guarda-roupas): altura `m.h` e altura do chão `m.b` contra o pé-direito menos o forro (`S.H-fgh()`).
- **Levantamento das chamadas do `roomClamp` (base sabado-planta-2 fba67a83):**
  - `confineAll()` (fim do desenho), `build()` (3D) e `le()` (leitura de avisos da troca de vista): automáticas;
  - 🔧 Ajustar painel (`rpAjustar`): gesto sobre o painel; módulo não muda.
  - Todas passam pelo guarda GEO-AVISA item 31 (27/11). O módulo que já existe só recebe h/b na criação ou no campo/arrasto dele; o resto vira `fgConflitos`.
- **Como reproduzir:** aéreo b1900 h700, pé-direito 2600 → 2300. Na base o dado já fica e o aviso sai, mas não há botão pra ajustar (só toast).
- **Correção:** "⤓ Ajustar ao pé-direito" no quadro do módulo escolhido quando ele passa do teto.
  - Prévia: "do chão 1.900 → 1.600 mm" ou "altura 2.500 → 2.300 mm", e ↶ desfaz.
  - `peAjustar(m)` aplica a mesma conta do roomClamp (valores `cabe` do `fgConflitos`) só nesse módulo, num passo do ↶ (`histCorta` antes e depois).
- **Teste:** `testPEDIREITOBOTAO_RoomClampAvisaENaoCortaBotaoManualComPreviaEDesfazer`.
  - Cobre: abrir/desenhar/3D byte a byte; pé-direito menor sem cortar, com aviso; módulo que cabe sem botão; prévia; clique; ↶; torre mais alta.
  - Falha na base (sem botão); passa depois.
- **Observação:** a 1ª carga de projeto criado na hora grava `wing:0` (antigo, não é do roomClamp; o arquivo salvo já vem com ele).
- **Reprovação do Code 1 (05/12):** com o módulo travado (`m.lock`) o botão aparecia e não fazia nada (§12, nenhum botão sem função). Agora o módulo travado não mostra o botão; assert `travado` no teste (falha em 0f4db271).
- **Risco anotado pelo Code 1 (igual na base):** mudar o `b` do módulo e baixar o pé-direito na mesma janela de ação (sem `histCorta`) ainda deixa o roomClamp descer o módulo; é a exceção "campo do próprio módulo" do item 31. Depois de reabrir ou de fechar a ação, não mexe.

## REFAZ-MARCAS · módulo criado, desfeito e refeito voltava com outro uid e sem as marcas de criação (achado do Claude 8 na Área livre; Chefe 05/12/2026) — Claude 8
- **Erro (reproduzido no claude/sabado-planta-2 38102203, 1366x768):** criar um módulo e, sem a tela desenhar de novo, ↶ e ↷. O módulo voltava com outro `uid` e sem `pcv`, `gf6`, `rbP`, `espN`, `dv`, `baseFam` (guarda-roupa: também `fam`, `div2700`; canto: `cnP`; móvel solto: `wing`, `lx`, `lz`, `rot`). Nos cantos, `partsOf` e as linhas de corte mudavam.
- **Alcance pela tela (comprovado):** criando pelo catálogo, o próprio catálogo desenha depois de criar e a foto fica certa: peças, corte e uid voltavam iguais; **perdia-se só a categoria de origem (`cat0`)**, que o catálogo marca um instante depois do desenho (ela só serve de sugestão ao salvar "meu módulo"). A perda das marcas grandes aparecia em toda criação não seguida de desenho (chamada direta de `newTpl`/`mkCorner`/`lvSolta`).
- **Causa raiz:** `histGo` (↶/↷) guardava na outra lista a última foto do histórico (`LASTS`). Essa foto só é refeita no `histTick`, que roda quando a tela desenha. A foto ativa era a do meio da criação (tirada pelo desenho de dentro do `newTpl`, antes de os embrulhos porem as marcas e antes do `uid`).
- **Correção na causa (`histGo`):** antes de guardar, a foto é refeita com o projeto daquele instante. Mesma chave: só atualiza o texto. Chave diferente e já existe passo: a diferença entra no MESMO passo (não abre passo, não apaga o ↷, não mexe nas listas). Com a lista de ↶ vazia fica como antes.
- **Reprovação do Code 2 (7ec8aa41) e correção:** a foto nova era tirada sem `__HSNAP`, então saía sem o padrão do puxador (`pxStd`) e o ↷ do desconto do puxador voltava com 0 (`testDESFAZPUXADOR_…` quebrou). Agora a foto é tirada como o resto do histórico (`__HSNAP=1` em volta).
- **Família conferida:** parede (inferior, superior, torre, guarda-roupa, 3 seguidos), lateral esquerda e direita, móvel solto, cantos (catálogo aéreo, botão, guarda-roupa), painel liso, catálogo (cat0).
- **Teste:** `testREFAZMARCAS_CriarDesfazerERefazerDevolveOModuloIdentico`. No 38102203 falha em 12 dos 13 casos (o painel já voltava igual); depois, 13/13.


## RELOGIO-MARCA · "CORTE DO FORNO oscilando" — comportamento correto (RELOGIO-REAL) + teste de determinismo (Code 3 / Chefe 05/12/2026; Claude 4)
- **Relato (Code 3):** mesmo estado, recarregando, as caixas do 3D mudavam (Torres 2495 × 2522, Inferiores 1694 × 1697); a diferença ficava nas tiras do "Corte do forno"/"micro-ondas".
- **Causa comprovada:** o visor do forno e do micro mostra a hora de verdade (RELOGIO-REAL, Adauto 26/11): `fornoF`/`microF` → `dig7(…, relogio3())`, 1 caixa por segmento aceso (o 8 tem 7, o 1 tem 2); um `setInterval` refaz o 3D quando o minuto vira.
  - Hora fixa (`__RELOGIO_FIXO`) 08:08 → 2558 caixas; 11:11 → 2396; 08:08 de novo → 2558 idêntico.
  - Não há ordem, tempo de abertura nem estado residual. Peças, corte, orçamento, DXF e projeto não mudam.
- **Classificação:** comportamento correto. Nada muda na tela.
- **Correção (decisão do Chefe, opção 1):** marca interna `q.rel=1` nas tiras do relógio (`dig7(…, rel)` só nas duas chamadas com `relogio3()`). A marca fica só nas caixas do 3D: não entra em partsOf, lista, corte, orçamento, DXF nem no projeto salvo.
- **Teste:** `testRELOGIOMARCA_MesmaHoraMesmo3DHoraDiferenteSoAsTirasDoRelogio`.
  - Mesma hora = mesmo 3D caixa por caixa.
  - Hora diferente = só as tiras marcadas mudam.
  - Fabricação e projeto salvo iguais.
  - Falha na base 4ff254f9 (sem marca), passa depois.
- **Família:** relógio/forno/micro/eletro/torre: 78/78.
- **Para quem compara contagens de caixas** (corpus do Code 3): fixar `__RELOGIO_FIXO` ou descontar as caixas com `rel`.

## PARTICIPA · móvel da área livre "participa de tudo" igual ao módulo da parede (Chefe 05/12, item da Área livre) — Claude 6
- **Pedido:** provar com teste, e corrigir na causa o que falhar, que o móvel livre (sozinho, girado 37°, em grupo, em cômodo inclinado, com `m.area` C0 e Cn) entra igual ao mesmo módulo na parede em: corte, plano/etiquetas, orçamento, lista de materiais, ferragens, fitas, lista de peças/CSV, DXF, link (cliente e cortador), backup + recuperar, salvar/reabrir, duplicar projeto e "Só ele no 2D". Critério: `partsOf` igual e cada saída contando as mesmas peças (14 erros do §11.4).
- **Base:** `claude/area-livre` @ 1eaf6df5. Comparação: os mesmos módulos na parede, afastados (cada um com o rodapé dele); lado a lado, com o rodapé contínuo.
- **Erro 1 (comprovado; já existe na publicada apk-780/781) — rodapé contínuo pelo x de antes de soltar.**
  - Reproduzir: 3 balcões juntos na parede → soltar os 3 e espalhar (ou girar cada um num ângulo).
  - Antes: corte, plano, DXF, CSV, orçamento e 3D continuavam com UMA peça "Rodapé (pedestal) contínuo · frente" de 2600. No 3D ela saía do primeiro móvel atravessando o vazio, e os outros ficavam sem rodapé (erros 3/4/5/10 do §11.4).
  - Ao contrário, livres colados de verdade, mas soltos de lugares afastados da parede, saíam com rodapés separados.
  - Causa: `rfRuns`/`rfGap` agrupavam por `m.wing` e ordenavam/mediam pelo `m.x`. No livre (wing 'L') o `m.x` é o da parede antiga; a posição real é `lx/lz/rot`.
  - Correção (componente compartilhado, sem segunda lógica):
    - `rfX`/`rfLinha` dão a posição do livre ao longo da própria frente e a linha da frente, no mundo (mesma convenção do `lvP`).
    - `rfGap` entre livres = folga real se tiverem o mesmo ângulo e a mesma linha (±0,5 mm); senão infinita, e `rfPorque` diz "não estão lado a lado".
    - `rfRuns` faz um trecho por ângulo dos livres e mede pelo `rfX`.
    - `rfSig` inclui lx/lz/rot.
    - O 3D desenha a peça contínua com o comprimento do trecho (`m.x+(x1−x0)`), o que dá o mesmo número para os da parede.
  - Parede: nada muda.
- **Erro 2 (comprovado) — "Só ele no 2D" do livre sem as cotas do módulo.**
  - Antes: faltavam o rodapé 100 e o vão 870 × 620 (camada 📐).
  - Causa: a camada pulava todo `m.wing`, mesmo isolado e desenhado de frente.
  - Correção:
    - Pula só quando o módulo não é o isolado (`SOLO2`). Isso vale para a família toda: livre e paredes laterais.
    - Na conta "livre até o móvel de cima", os livres não contam pelo x antigo.
  - Ficam de fora só as referências de parede: distância até a parede e os avisos de parede/pé-direito não medidos.
- **Teste:** `testPARTICIPA_LivreIgualParedeEmTodasAsSaidas`.
  - Rodapé: espalhados, girados, lado a lado com 0° e 37°, mais o 3D.
  - 6 cenários × saídas (peças, corte, plano, etiquetas, orçamento, fitas, ferragens, lista, CSV, DXF), link do cliente e do cortador, salvar/reabrir, backup (`projBk.ler`+`recuperar`), duplicar projeto (botão `data-pd`) e "Só ele no 2D". Confere também se lx/lz/rot/grp/area ficam iguais.
  - Em 1eaf6df5 falha (rodapé 2600 e cotas faltando); depois passa.
- **Versão publicada (apk-780/781) abrindo projeto com livres (só relato, sem correção):**
  - Abre e guarda `wing 'L'`, lx/lz, rot 37, `grp` e `area` (campos iguais depois de salvar nela).
  - Desenha os 4 módulos no 3D.
  - Peças, corte, plano, orçamento e DXF ficam iguais nos livres espalhados e no cômodo inclinado.
  - Diferença: livres lado a lado (soltos de lugares afastados) saem nela com rodapés separados (900+800+900), em vez do contínuo de 2600. O contrário também acontece: espalhados soltos de lugares juntos saem nela com o 2600 fantasma (Erro 1). Agrupar, ⧉, mover/girar por número e a 4ª parede não existem nela; os dados ficam guardados.
- **Risco identificado (não mexido):** `moldRuns` (base inferior contínua e rodapé frente+trás) só junta módulos da parede da frente, nem de parede lateral nem livres. Com livres lado a lado, as saídas deram iguais às da parede no teste (nenhum trecho desses no catálogo usado).
- **Bateria (05/12):** 877 de 1007 testes antes do container reiniciar; 1 falha causada por esta mudança: `testMoverNo3DEncaixaNaParedeAte20mmSoDeCostasSemMexerEmNinguem` (lado a lado: "ligado:-450mm").
  - Causa: com o ímã ligado, dois livres colados passam a ter o rodapé contínuo (o certo agora). A peça do trecho, desenhada pelo 1º, passa por baixo do vizinho. Com isso, o contorno de solidez do 1º (`solidos`, feito das caixas do 3D) crescia até o fim do vizinho, e o livre não podia mais encostar.
  - Correção: a caixa do trecho é marcada `rfRun`. O `solidos` usa dela só a altura (y0/y1), não o contorno; o rodapé fica dentro da largura do próprio módulo.
  - O ajudante `sol()` do teste lê as mesmas caixas e ganhou a mesma regra, com comentário. As expectativas (0 mm ligado / 15 mm desligado) não mudaram.
  - Família livre (38 testes) passa. Os 130 testes que não chegaram a rodar foram rodados à parte.
- **Revisão do Code 2 (a2b19f4d): ERRO 1 e "parede idêntica" aprovados. ERRO 2 reprovado em 820x1180x2.**
  - Sintoma: em "Só ele no 2D", com todos os módulos livres, o livre mostrava a cota ext100 e o mesmo módulo na parede não.
  - DECISÃO do Chefe (05/12): a cota do livre é IGUAL à da parede na mesma tela, com uma lógica só e sem regra por tela; o teste compara na mesma janela; a cota na parede não muda.
  - Causa: a escala do 2D (`K`) usa `belowEx()`, o espaço de baixo para as cotas dos módulos de chão. Ele só contava os da parede (`!m.wing`). Com o isolado livre e a parede vazia, o espaço de baixo saía 0 em vez de 54, a escala ficava maior e a cota do rodapé passava a caber.
  - Correção: em "Só ele no 2D", o isolado livre ou de outra parede entra nessa conta como entraria na parede, sem juntar com ninguém pelo x antigo. Sem isolado, ou com isolado da parede da frente, a conta é a mesma de antes.
  - Teste:
    - a base `soloParede` não tem mais lista fixa ("16 peças · com cotas");
    - cada cenário compara livre × parede na mesma janela;
    - em 0f6f3706 falha a 820x1180x2 (inclinada/areaC0/areaCn: "ext100,int620 × int620");
    - depois passa em 820x1180x2, 1366x768 e 430x900x2. Família 2D/solo/cotas/camada: 23/23.
  - Mudança visível registrada pelo Code 2: o módulo de parede lateral isolado em "Só ele" agora também tem a camada de cotas.

## LIVRE-FILEIRA · medida digitada num móvel livre parava "no vizinho" que não é vizinho (05/12/2026) — Claude 10
> Integração 05/12/2026 (Claude 3): mesmo erro registrado pelos dois ramos (area-livre-10 e escritórios) — as duas entradas ficam; o código é um só (versão area-livre-10) e o teste foi unido (assert do tampo do ramo escritórios + o resto da versão area-livre-10).
- **ERRO COMPROVADO, já existia no 4ff254f.** Achado na etapa 6 do escritório (tampos); aprovado pelo Code 2 no `claude/escritorios-10` (8f7c06b) e trazido sozinho pra área livre a pedido do Chefe.
- **Como reproduzir:** dois Balcões 2 portas soltos na área livre, um em (500, 1500) e outro em (5000, 3000). Digitar Largura 1500 no primeiro. Antes: largura 905 e "Não cabe mais: a largura ficou 905 (encostou no vizinho)"; digitar Altura 900 dava 290.
- **Causa:** `rowFix` (medida digitada não entra no vizinho da fileira) juntava como fileira todos os módulos com o mesmo `wing` — inclusive `'L'` (livre), em que o `m.x` é só o ponto de giro e não posição em parede.
- **Correção:** `rowFix` não se aplica a móvel livre. Módulo de parede: igual.
- **Teste:** `testLIVREFILEIRA_MovelLivreNaoEVizinhoDeFileiraMedidaDigitadaVale` (antes: "largura 905 · aviso de vizinho 1" e "905×290×700").

## LIVRE-PAREDE · móvel livre longe do móvel de parede dava aviso falso de "um dentro do outro" (Code 3, 05/12/2026) — Claude 10
- **Módulo:** `libCol3` (colisão única: avisos `p06Avisos`, `libColide`, "Colocar mesmo assim", `afasta`) no par móvel livre (`wing 'L'`) × móvel de parede.
- **Como reproduzir (claude/area-livre b9ab536f, sem Escritórios):** sala 1700 × 3000, Balcão 2 portas de 1650 na parede do fundo (z 0–566); outro Balcão 2 portas livre em lx 400 / lz 800 (z 800–1360, 234 mm de vão). ⚠ avisos: "Módulo 1 e Módulo 2 estão um dentro do outro · parede do fundo e parede do fundo · 765 × 820 × 566 mm". Em sala 6000 × 6000 também (795 mm): não depende da sala, e sim do `m.x` do livre. O contrário também: livre entrando num móvel da parede esquerda/direita **não** avisava.
- **Causa raiz:** com `wing` diferentes o `libCol3` entregava o par ao `modOv`, que usa `fp3(m)`; pro livre o `fp3` cai no ramo da parede do fundo (x = `m.x`, z = 0–d) e ignora `lx`/`lz`/giro. O `m.x` do livre é só o ponto de giro (mesma raiz do LIVRE-SOBRE e do LIVRE-SETAS).
- **Correção:** `libPe(m)` devolve onde o móvel está de verdade (livre: `lvFoot` + altura; parede: `fp3`) e o trecho do livre × livre no `libCol3` passou a valer pra qualquer par com um livre (x **e** z **e** altura; girado fora de 90° pelos 4 cantos). Em `p06Avisos` o "quanto" e o "onde" do par misto saem da mesma caixa ("parede do fundo e área livre"). A varredura da porta/gaveta (`abreHits`) lê o obstáculo livre pela mesma caixa.
- **Família conferida:** livre × parede do fundo, esquerda e direita; livre × livre (igual ao LIVRE-SOBRE); girado 45°; alturas diferentes; encostado; parede × parede (não mexido). **Livre × canto:** continua sem comparar, como antes (o `modOv` não compara canto) — risco identificado, não mexido. **Parede posterior:** não existe como `wing` próprio nesta candidata — não foi possível verificar. `modHit`/`modSlide` (arrasto na parede) ainda usam `modOv`/`fp3` com o livre — risco identificado, não mexido.
- **Teste:** `testLIVREPAREDE_MovelLivreLongeDoMovelDeParedeNaoAvisaEEntrandoAvisa`. Antes (b9ab536f): "longe", "encosta", "giradoLonge" e "sala6000" davam o aviso falso; "lado_e"/"lado_d" davam "nenhum → nenhum".

## LIVRE-SOBRE · móvel livre dentro de outro não aparecia nos avisos — e afastados davam aviso falso (05/12/2026) — Claude 10
> Integração 05/12/2026 (Claude 3): mesmo erro registrado pelos dois ramos (area-livre-10 e escritórios) — as duas entradas ficam; o código é um só (versão area-livre-10) e o teste foi unido (assert do tampo do ramo escritórios + o resto da versão area-livre-10).
- **ERRO COMPROVADO, já existia no 4ff254f.** Reprovação do Code 2 no item 4 do LIVRE-FILEIRA; aprovado por ele no `claude/escritorios-10` (cf3fb72f) e trazido sozinho pra área livre a pedido do Chefe.
- **Como reproduzir:** dois Balcões 2 portas livres lado a lado (500 e 1400 em x). Digitar Largura 1500 no primeiro: entra 600 mm no segundo e não saía aviso nenhum. E o contrário: dois livres afastados podiam aparecer como "um dentro do outro · parede do fundo" (aviso falso).
- **Causa:** `libCol3` (a conta de sobreposição da lista `p06Avisos`) comparava módulos do mesmo `wing` pela fileira (`extOf`, pelo `m.x`); em móvel livre o `m.x` é só o ponto de giro.
- **Correção:** em `libCol3`, dois móveis livres se comparam pela pegada de verdade no chão (`lvFoot`; girado fora de 90°, pelos 4 cantos) e pela altura. Em `p06Avisos`, o quanto vem da pegada (marcado "aproximado" quando há móvel girado fora de 90° — ressalva do Code 2) e o lugar é "área livre". Ao confirmar um campo do painel num móvel livre, sobreposição nova dá UM aviso; não bloqueia e a medida fica.
- **Teste:** `testLIVRESOBRE_MovelLivreQueEntraEmOutroAvisaSemBloquear`.

## LIVRE-SETAS · ◀ ▶ do "Mover com precisão" não andavam o móvel livre (05/12/2026) — Claude 10
- **ERRO COMPROVADO, já existia** (achado na varredura de controles dos tampos, D3). Botão sem função.
- **Como reproduzir:** balcão solto na área livre, aba Estrutura › Mover com precisão › ▶. Antes: o `m.x` mudava (5 → 6) e a pegada não saía do lugar.
- **Causa:** `anda()` (bloco do Mover com precisão) sempre movia pelo `m.x`, que no móvel livre é só o ponto de giro; a posição dele é `lx/lz`.
- **Correção:** em `anda()`, o móvel livre anda por `lx/lz`, ao longo da largura dele no giro em que está; ▲ ▼ mudam a altura do chão como sempre; travado e abaixo do piso avisam. Módulo de parede: igual.
- **Família:** todo móvel livre (inclusive tampos e mesas de escritório). **Não verificado:** os botões de alinhar (⇤ parede, centro) num móvel livre.
- **Teste:** `testLIVRESETAS_MoverComPrecisaoAndaOMovelLivreDeVerdade` (antes: "pegada 1000,1500 → 1000,1500").


## ESCRITORIOS-SAN · subir/descer o gaveteiro ligava/desligava rodapé, travessa e moldura sozinho (achado do Claude 10; pedido do Chefe 05/12/2026; Claude 5)
- **Reproduzido (24513854):**
  - gaveteiro volante com rodízio subindo (b=300): perde os 4 rodízios e a travessa frontal, e ganha base superior;
  - gaveteiro suspenso descendo ao chão (b=0): ganha rodapé, moldura e 8 peças de pedestal.
  - Mesa reta: nada mudava (as peças da caixa estão em m.xp).
- **Causa:** o `sanM` guarda e devolve rodapé, travessa e moldura pela altura (`_noChao`), liga a travessa pela regra "sem régua e sem moldura fecha com travessa" e mexe na folga (`_fg`). Isso valia pra todo módulo de caixa.
- **Correção num lugar só:** `movelEsc(m)` = marca única `m.mesa` (mesa e gaveteiro; combinado com Claude 9/10). O `sanM` pula essas regras pro móvel de escritório. Os gaveteiros do catálogo nascem com `m.mesa='gaveteiro'` (escMarca), sem passar pela montagem da mesa.
- **Teste:** `testESCRITORIO_SubirDescerEMudarMedidaNaoLigaNemGeraPecaSozinho` (b 300 → 0 → 500 → 0, largura, altura, profundidade). Falha em 24513854 e passa depois.

## QUADRO-LIVRE · no quadro da peça (3D), digitar a medida, o ajuste fino, a bolinha laranja e o 🗑 "Só esta peça" não mudavam a peça livre (achado ao fazer a Mesa em L; Claude 9, 05/12/2026)
- **Módulo:** quadro da peça no 3D (`e3Type`, `e3Fine`, o arrasto das bolinhas `[data-hk]` e o `pcDelAt` do 🗑), com peça livre (`m.pl`, bloco ESTRUTURA DO MÓDULO · PEÇAS LIVRES).
- **Como reproduzir (em 508c68e e antes):** Balcão 2 portas; pôr uma "Peça 15 mm" livre de 300 × 300; no 3D tocar nela e (a) digitar Larg. 350, (b) tocar "+ 1" no ajuste fino, (c) arrastar a bolinha laranja da direita, (d) tocar "🗑 Só esta peça".
  - Nos quatro, o quadro aceita e a peça continua 300 × 300 no desenho, no corte e no orçamento.
  - No projeto fica lixo sem efeito: `m.po["Peça 15 mm · livre#1"] = {v2:1, er:50}` (ou `er:1`, `er:239`). Digitando no campo "Esp.", fica `m.pe[...]`. No 🗑, fica `m.xp=[{pk:"Peça 15 mm · livre#1",…}]`.
- **Causa raiz:** os quatro caminhos gravam em `m.po` (deslocamento de borda), `m.pe` (ESP-PECA) ou `m.xp` (peça tirada). Os três são aplicados por dentro do `partsOf`; as peças livres entram na camada de fora (gancho `EM.G.parts`), então nunca recebem `m.po`/`m.pe`/`m.xp`. Erros 5 e 7 da lista do §11.4 (removida e ainda contada; ajuste não aplicado), com dado gravado sem efeito.
- **Por que não aplicar o `m.po` na peça livre:** projeto antigo em que a pessoa já tentou e deixou esse lixo mudaria sozinho ao abrir. Por isso a correção é na entrada (os quatro caminhos), não na leitura.
- **Família conferida:** toda peça livre, em qualquer módulo (peça 15, réguas, prateleira, travessa, lateral de acabamento, fechamentos, tampo, pé painel, painel frontal) e os acessórios metálicos (mesmo gancho). Comportamento correto que já existia: o "Movimentar" do 3D (`mv3livre`), o "⧉ Duplicar" de peça livre e o "Medidas"/arrasto das peças livres no 2D gravam na peça; a peça da caixa continua pelo `m.po`/`m.xp`.
- **Correção:**
  - `e3Type` chama primeiro `window.pcLivreSet`: largura/altura/profundidade pelo `EM.pecaMuda` (a regra de sólido de sempre: se entraria em outra, avisa e não muda); o eixo da espessura fica com o `espPecaSet` (grava `q.e`, caminho único da espessura).
  - `e3Fine` e o arrasto das bolinhas usam `window.pcLivreGeo` + `window.pcLivreEdge` (a borda anda na própria peça, em mm inteiro; a espessura não estica por aí).
  - O 🗑 (`pcDelAt`) apaga a própria peça livre (`EM.pecaApaga`) ou o acessório (`ESCR9.acApaga`), com ↶.
  - O "⧉ Duplicar" num acessório cria outro acessório igual (antes do acessório existir, a regra "qualquer peça vira cópia em MDF 15" o transformaria em peça de chapa).
  - O botão "Original" (`pcLivreOrig`): a 1ª mudança feita pelo quadro guarda como a peça estava (memória da sessão) e o botão volta a isso; antes ele só limpava o `m.po` e não fazia nada na peça livre.
  - No móvel livre girado 90°/180°/270° e na parede lateral, a borda/eixo do mundo é convertido para o da peça. Nada vai para `m.po`/`m.pe`.
- **Projeto antigo:** `m.po`/`m.pe`/`m.xp` que já tenham ficado gravados para uma peça livre continuam sem efeito e não são apagados.
- **Testes:** `testQUADROLIVRE_PecaLivreNoQuadroDo3DDigitarAjusteFinoBolinhaEApagarMudamAPeca` (falha em 508c68e: "peça 1000,100,0 300×300×15 · po false" nos três caminhos de medida e "pl 1 · xp [...] · peças livres 1" no 🗑; passa depois) e `testESCRITORIO_MesaEmL` (asserts `largura`, `espessura`, `bate`, `profundidade`, `familia`).
- **Não verificado:** móvel livre em ângulo oblíquo (ex.: 37°): o quadro mede a caixa que envolve a peça girada (limite que já existia) e a borda é convertida pelo múltiplo de 90° mais perto; a edição pelo painel e pelo `ESCR9` não depende disso.

## MESA-TRAVESSA · a mesa reta solta na área livre ganhava a "Travessa frontal" da caixa no corte (conferência do contrato pedida pelo Chefe; Claude 9, 05/12/2026)
- **Módulo:** mesa reta dos Escritórios (`mesaMonta`, `m.mesa`), `sanM` + `noTop`.
- **Como reproduzir (a0315ed5):** ambiente cozinha; catálogo → "Mesa reta 140 × 60" (4 peças: tampo, 2 pés, painel frontal); soltar na área livre (`lvSolta`). `partsOf` passa a ter "Travessa frontal 1400×70" e o plano de corte "1× Travessa frontal 1400×70 15".
- **Causa raiz:** `sanM` faz `if(!m.trav&&noTop(m))m.trav=true`; `noTop` devolve verdadeiro para todo módulo de baixo com `wing` (inclusive o livre 'L'). A travessa não estava no `m.xp` (na criação a peça de cima era a "Base superior"). Erro 1/10 do §11.4 (peça que aparece depois de mudar a configuração).
- **Família:** todo móvel com `m.mesa` (mesa em L, tampo em L, acessório sozinho, do zero) tinha o mesmo efeito ao nascer livre. Módulo comum (sem `m.mesa`) continua com a regra de sempre (conferido no teste).
- **Correção:** no `sanM`, a travessa automática não vale com `movelEsc(m)` (marca única `m.mesa`).
- **Teste:** `testESCRITORIO_MesaRetaSoltaNaAreaLivreEEmMeusModelosContinuaSoComAsPecas` (asserts `livre`, `corte`, `maior`, `comum`). Falha em a0315ed5.

## MESA-XP · a mesa reta salva em Meus modelos voltava com peça da caixa e peças pendentes (Claude 9, 05/12/2026)
- **Módulo:** `m.xp` do móvel por peças + `clPoFollow` (acompanhamento das chaves de peça).
- **Como reproduzir (a0315ed5):** "Mesa reta 140 × 60" → 💾 Salvar nos meus modelos → usar o modelo. Volta com "Travessa frontal 1400×70" (ou "Base superior 1400×560"), só o painel frontal, "pendentes 3" e `m.xp` com 3 entradas (eram 4).
- **Causa raiz:** ao usar o modelo, o módulo nasce com a travessa e depois recebe as opções do modelo; a "Base superior" some e volta. O `clPoFollow` trata chave de `m.xp` que cairia numa "peça nova" como chave velha e devolve a peça ("guarda, não esconde a peça nova"). A caixa reaparece e as peças livres que batem nela vão para `plPend`. Erro 14/10 do §11.4.
- **Correção:** no `clPoFollow` (e na cópia mais antiga da mesma regra), com `movelEsc(m)` a entrada do `m.xp` fica. Vale só para `m.mesa`.
- **Teste:** o mesmo teste acima (asserts `modelo`, `reabre`) e `testESCRITORIO_ConstruirDoZeroESalvarConjuntoEmMeusModelos` (`modeloUm`, `usa`).
- **Risco identificado (não mexido, é do Claude 5):** a mesa reta não grava `m.keep`, então volta do Meus modelos com a altura/fundo padrão do ambiente.

## TAMPO-E1 · móvel-tampo com duas fontes de medida (auditorias do Code 2 e do Code 3 no e3288ac/1124e39, 05/12/2026) — Claude 10
- **Módulo:** tampos não retangulares (ESCRITÓRIO etapa 6), `editor.html`, bloco TAMPO. Nunca foi publicado.
- **Como reproduzir:** criar um tampo redondo Ø 1200 e digitar 1500 na Largura da aba Estrutura. Antes: módulo 1500 (2D, 3D, colisão) e peça/corte/DXF 1200 × 1200. No 549c3c2 o campo voltava pro valor de antes com aviso (campo que recusa o que a pessoa digitou — reprovado pelo Chefe, §12).
- **Causa:** `m.w/m.d/m.h` do módulo e `m.tampo` eram duas fontes; o painel do módulo escreve em `m.w/m.d/m.h` e a peça lê `m.tampo`.
- **Correção:** fonte única = contorno. No `EM.G.pre`, a medida digitada no painel do módulo vira comando sobre o tampo (`escala`: o contorno escala naquele eixo, mm inteiro, raio e flecha coerentes); Altura = topo do tampo a partir do piso (move o tampo); "Espessura das chapas" = espessura do tampo. `m.w/m.d/m.h/m.esp` voltam a ser o resultado do contorno. Projeto já salvo com módulo ≠ contorno não muda ao abrir (a base de comparação é o que foi aberto): aviso + botão "Ajustar o módulo ao tampo".
- **Família:** os 6 formatos (redondo, semicircular, trapezoidal, L, curvo, por pontos). Mesa reta do Claude 5: não usa este bloco.
- **Teste:** `testESCRITORIO_TampoContornoCamposDoModulo` (largura, profundidade, altura, espessura, desfazer/refazer, salvar/reabrir, projeto antigo inconsistente). Falha no 549c3c2 (o campo voltava).

## TAMPO-E2 · campos Altura/Profundidade mostravam o limite antigo (Code 3, e3288ac) — Claude 10
- **Como aparecia:** tampo 25 × 1400 com o painel mostrando Altura 105 e Profundidade 1200.
- **Causa:** o `sanM` cortava todo módulo em altura ≥ 105 e profundidade ≤ 1200 e o móvel-tampo ainda não estava fora desses limites naquele ponto da tela.
- **Correção:** exceção do `sanM` só pro módulo com `m.tampo`; o campo Altura do tampo mostra o topo a partir do piso. **Teste:** parte "campos" do `…CamposDoModulo`.

## TAMPO-E3 · opção ligada no tampo sumia calada (Code 3, e3288ac) — Claude 10
- **Como reproduzir:** ligar tamponamento esquerdo/direito ou rodapé no móvel-tampo. Antes: nenhuma peça e nenhum aviso (o gancho do `partsOf` descartava tudo que não fosse peça livre).
- **Correção:** o gancho só ACRESCENTA a peça do tampo. A caixa do módulo sai pelo mesmo mecanismo da mesa reta do Claude 5 (opções desligadas + peças da caixa em `m.xp`, o 🗑 "só a peça"); o que a pessoa ligar depois gera a peça dela e entra no corte.
- **Teste:** parte "e3" do `…CamposDoModulo`.

## LIVRE-FILEIRA · largura digitada num móvel livre parava "no vizinho" que não é vizinho (achado na etapa 6, 05/12/2026) — Claude 10
> Integração 05/12/2026 (Claude 3): mesmo erro registrado pelos dois ramos (area-livre-10 e escritórios) — as duas entradas ficam; o código é um só (versão area-livre-10) e o teste foi unido (assert do tampo do ramo escritórios + o resto da versão area-livre-10).
- **ERRO COMPROVADO, já existia no 4ff254f** (não veio dos tampos).
- **Como reproduzir:** dois Balcões 2 portas soltos na área livre, um em (500, 1500) e outro em (5000, 3000). Digitar Largura 1500 no primeiro. Antes: largura 905, aviso "Não cabe mais: a largura ficou 905 (encostou no vizinho)" e o `m.x` do móvel mudava.
- **Causa:** `rowFix` (medida digitada não entra no vizinho da fileira) juntava como fileira todos os módulos com o mesmo `wing` — inclusive `'L'` (livre), em que o `m.x` é só o ponto de giro e não posição em parede.
- **Correção:** `rowFix` não se aplica a móvel livre (ele tem a conferência dele; sobreposição avisa, §12). Módulo de parede: igual (o teste confere que continua parando no vizinho).
- **Família investigada:** largura (w) e posição (x) no `rowFix`; altura/profundidade do `rowFix` usam a mesma função e também deixam de se aplicar ao livre. **Não verificado:** os outros pontos que usam `m.x` de móvel livre (ex.: "Centralizar este móvel na parede").
- **Teste:** partes "fileira" e "parede" do `testESCRITORIO_TampoContornoCamposDoModulo`. No 4ff254f: "largura 905 · aviso de vizinho 1".

## TAMPO-R · riscos apontados pelo Code 3 (e3288ac), tratados em 05/12 — Claude 10
- **R1** tampos novos nasciam no mesmo ponto → nascem lado a lado (50 mm depois do último móvel livre; passou da largura do ambiente, outra fileira).
- **R2** `confere()` aceitava Ø 99999, Ø 0,4 e contorno que se cruza → aviso com o quê e quanto, dado igual. Peça maior que a chapa: avisada no quadro; o plano de corte divide em partes como faz com qualquer peça (o contorno não é desenhado nas partes).
- **Mutante ceil→round** → caso com décimo no teste (1000,4 × 800,4 → 1001 × 801).
- **Achados meus pegos pela bateria antes do commit:** desenho do corte chamando `partsOf` por peça (PERFCORTE); itens do catálogo sem foto e no grupo errado.

## LIVRE-SOBRE · móvel livre dentro de outro não aparecia nos avisos (reprovação do Code 2 no LIVRE-FILEIRA, 05/12/2026) — Claude 10
> Integração 05/12/2026 (Claude 3): mesmo erro registrado pelos dois ramos (area-livre-10 e escritórios) — as duas entradas ficam; o código é um só (versão area-livre-10) e o teste foi unido (assert do tampo do ramo escritórios + o resto da versão area-livre-10).
- **ERRO COMPROVADO, já existia no 4ff254f** (a lista de avisos nunca viu sobreposição entre dois móveis livres); ficou à vista quando o LIVRE-FILEIRA deixou a largura digitada valer.
- **Como reproduzir:** dois Balcões 2 portas livres lado a lado (500 e 1400 em x, mesma profundidade). Digitar Largura 1500 no primeiro: entra 600 mm no segundo. Antes: nenhum aviso (nem na lista ⚠, nem na tela).
- **Causa:** `libCol3` (a conta de sobreposição da lista `p06Avisos`) comparava módulos do mesmo `wing` pela fileira (`extOf`, pelo `m.x`); em móvel livre o `m.x` é só o ponto de giro. O quanto e o lugar do aviso também vinham da conta de parede.
- **Correção:** em `libCol3`, dois móveis livres se comparam pela pegada de verdade no chão (`lvFoot`; girado fora de 90°, pelos 4 cantos) e pela altura. Em `p06Avisos`, o quanto vem da pegada e o lugar é "área livre". Ao confirmar um campo do painel num móvel livre, se apareceu sobreposição nova, sai UM aviso ("Módulo 1 entra 600 mm na largura e 560 mm na profundidade em Módulo 2"); não bloqueia e a medida fica. Par já sobreposto ou confirmado não avisa de novo.
- **Família:** móvel livre × móvel livre (inclusive tampo). Livre × módulo de parede já era conferido no espaço (`modOv`). **Risco que fica:** tampo redondo/em L é comparado pelo retângulo em volta (pode avisar num canto onde o contorno não toca).
- **Teste:** `testLIVRESOBRE_MovelLivreQueEntraEmOutroAvisaSemBloquear`. No 4ff254f: "largura 905 (digitada 1500) · nenhum · toast 0".


## MESA-TT · na mesa reta, as caixinhas "Travessa" e "Teto" apareciam e não faziam nada (bateria completa do tronco; Claude 9, 05/12/2026)
- **Módulo:** mesa reta dos Escritórios (`m.mesa`, sem caixa) + Travessa e Teto independentes (`ttOk`, `ttSet`).
- **Como apareceu:** `testEtapa2TravessaETetoIndependentesSoAPropriaPecaTelaNaoPula` no tronco: "false · trocas 271 …". Nas 3 "Mesa reta" na parede, ligar a Travessa ou desligar o Teto não mudava nenhuma peça (a "Base superior" está tirada em `m.xp` e a travessa automática não vale com `m.mesa`): botão sem efeito.
- **Causa raiz:** `ttOk(m)` oferecia as duas opções a todo módulo de baixo que não fosse canto; o móvel por peças não tem caixa pra elas agirem.
- **Família:** todo móvel com `m.mesa` e só vão livre (mesa reta, mesa em L, tampo em L, tampo, do zero). O gaveteiro (tem caixa) continua com as opções.
- **Correção:** `ttOk` devolve falso pro móvel de escritório por peças (`movelEsc(m)` com todos os vãos livres): as caixinhas não aparecem nele.
- **Teste:** o próprio `testEtapa2…` (laço do catálogo inteiro): "true · trocas 265 · fora 11 · gaveta no lugar 7".

## TAMPO-E4 · tampo pelo catálogo com a parede cheia virava armário (Code 3, 05/12/2026, erro do 549c3c2) — Claude 10
- **Como reproduzir:** cozinha de 1700 com Balcão 2 portas + Balcão 1 porta; catálogo › Escritório › "Tampo redondo Ø 1200". Antes: pergunta "Não tem espaço livre… 310 mm", aviso "O módulo novo foi ajustado pra caber" com 0 criados; "Usar 310 mm" criava um módulo de PAREDE 310 × 105 × 1200 sem `m.tampo` (bases e laterais); "Colocar mesmo assim" criava um armário por cima dos móveis.
- **Causa:** `TAMPO.novo` criava o molde pelo `newTpl` comum, que aplica a regra de fileira da parede e pode abrir a pergunta; com a pergunta aberta o `novo` devolvia nada e quem criava depois era o botão da pergunta, sem o tampo.
- **Correção:** o molde é criado no tamanho dele pelo caminho forçado de sempre (`FITENCOLHE` + `FITFORCA`) e vira móvel livre na hora; os módulos existentes são conferidos byte a byte; se não nascer exatamente um módulo novo, nada é criado. Pergunta de outro módulo que já estava aberta fica como estava.
- **Família:** os 6 tampos (mesmo caminho). Mesa reta/gaveteiros do Claude 5 e mesa em L do Claude 9 criam por caminho próprio — **não verificado por mim**.
- **Teste:** `testESCRITORIO_TampoContornoNasceNaAreaLivreSemPerguntaDeParede`. Antes: "perguntas de espaço 18 · avisos falsos 18" e nenhum tampo criado.


## E1-CATÁLOGO · mesa reta ou gaveteiro do catálogo que não cabia desmontava o módulo que já existia (Code 3, 05/12/2026; correção do Claude 9 a pedido do Chefe)
- **Módulo:** embrulho do `newTpl` dos Escritórios (ESCRITORIOS-MESA / ESCRITORIOS-GAV).
- **Como reproduzir (d8eeb4e5):** cozinha de 1700 com Balcão 2 portas + Balcão 1 porta; catálogo → "Mesa reta 160 × 60". Abre a pergunta "Não tem espaço livre" (a mesa não nasceu) e o Balcão 1 porta vira mesa: 4 peças, `mesa:'reta'`, 4 peças livres. Com "Gaveteiro volante 3 gavetas com rodízio": o Balcão ganha rodízio (`pes.t='z'`), fechadura e a marca de gaveteiro.
- **Causa raiz:** depois de chamar o `newTpl` de sempre, o embrulho pegava `S.mods[S.mods.length-1]` sem conferir se um módulo tinha nascido. Erro 12 do §11.4 (uma ação mexendo em outro módulo) e §3 (projeto do usuário).
- **Família:** o mesmo defeito existia no `movel()` do `ESCR9` (mesa em L, tampo em L, do zero, acessório) e no tampo do catálogo (TAMPO-E4, Claude 10); os três corrigidos.
- **Correção:** o embrulho só age no módulo que nasceu naquela chamada (contagem + identidade). Quando a pessoa responde a pergunta ("Usar N mm" / "Colocar mesmo assim"), a criação passa de novo pelo embrulho e o móvel novo recebe o padrão do modelo.
- **Teste:** `testESCRITORIO_E1_CatalogoQueNaoCabeNaoMexeNoModuloQueJaExiste` (catálogo real, pergunta real, Cancelar e resposta). Falha em d8eeb4e5.
- **Risco identificado (não mexido):** com "Colocar mesmo assim" a mesa reta nasce por cima dos balcões e só as peças que não entram em nada são criadas (a regra de sólido das peças livres); as outras não entram e não há aviso por peça.

### MESA-INTEIRA (Chefe 05/12/2026, item c) · mesa reta com "Colocar mesmo assim" nascia só com as peças que não batiam
- **Módulo:** catálogo › Escritório › Mesa reta 120/140/160 (`mesaMonta`).
- **Como reproduzir:** cozinha, parede 1700, Balcão 2 portas + Balcão 1 porta. Catálogo › Mesa reta 160 × 60 › pergunta de espaço › "Colocar mesmo assim". Antes (478e5728): a mesa nascia só com o "Pé painel" (1 de 4 peças). Tampo, outro pé e saia sumiam sem aviso. A lista, o 3D e o corte ficavam sem eles.
- **Causa raiz:** `mesaMonta` cria as peças com `EM.pecaNova`, que recusa a peça que bate em outro móvel (`EM.pecaBate`). Com a sobreposição já confirmada pela pessoa, a criação das peças da mesa ainda passava pela checagem de colisão das edições. O `ok=0` era descartado sem aviso.
- **Correção:** dentro do `mesaMonta`, a checagem de colisão fica desligada só enquanto as 4 peças são criadas (criação do modelo, §12). Ela volta no `finally` e vale para as edições depois. O aviso "Colocado mesmo assim: fica por cima de…" continua. Se alguma peça ainda não entrar por outro motivo (ex.: medida zero), aparece "⚠ Mesa: N peça(s) não entraram: …". Textos em en/es.
- **Família:** "Usar N mm" e criação com espaço: as 4 peças, sem mudança. Os gaveteiros não usam peças livres. Os móveis por peças do Claude 9 (`E9.poe`, `movel()`) têm caminho próprio (FITFORCA dentro do `movel()`). **Não verificado** aqui.
- **Teste:** `testESCRITORIO_MesaRetaColocarMesmoAssimNasceInteiraComAviso`. No 478e5728: "peças 1 [Pé painel · livre]" nas 3 mesas. Depois: 4 peças na lista, no 3D e no corte, com aviso de sobreposição.

### FIT-AVISO (achado do Claude 8, Chefe 05/12/2026) · "O módulo novo foi ajustado pra caber (N mm)" com nada criado
- **Módulo:** `fitNew` (encaixe de módulo novo na parede), compartilhado por todo módulo criado pelo `newTpl` (catálogo, direto).
- **Como reproduzir:** cozinha, parede 2000, 2 Balcões 1 porta (sobra 1100). Catálogo › Balcão 2 portas + 4 gavetas (1200). Abre "Não tem espaço livre" e nada nasce, mas sai também "O módulo novo foi ajustado pra caber no espaço livre (1060 mm)." Já acontecia no 4ff254f9 com módulo comum (erro antigo), e também com a mesa reta.
- **Causa raiz:** a pergunta calcula o "Usar N mm" com um ensaio (`newTpl` com FITENCOLHE) que depois é desfeito. O `fitNew` do ensaio agenda o aviso num `setTimeout`, que dispara depois que o módulo de ensaio já saiu do projeto. O mesmo vale para "Não cabia na parede do fundo: foi pra parede da…".
- **Correção:** os dois avisos de sucesso do `fitNew` só saem se o módulo ainda está em `S.mods` quando o timeout dispara (nasceu de verdade). O "⚠ Não tem espaço" não mudou.
- **Família:** todo módulo do catálogo e do `newTpl` direto; Balcão 2 portas + 4 gavetas e Balcão 3 portas + 4 gavetas conferidos (e a mesa reta na sonda). Não conferido: o caso "foi pra parede da esquerda/direita" (precisa de cozinha em L), coberto só pela mesma guarda.
- **Teste:** `testFITAVISO_AjustadoPraCaberSoDepoisDeNascerComAMedidaQueNasceu`. Falha no 478e5728 (o aviso sai nas 6 situações com a pergunta aberta) e passa depois. Respondendo "Usar N mm", o aviso sai com 1060.


### SEM-LUGAR-PEÇAS (achado do Claude 3 na integração, 05/12/2026) · móvel por peças sem lugar livre nascia sem as peças que batiam no vizinho
- **Módulo:** bloco "ESCRITÓRIOS 3 e 5" (`movel()`, `E9.mesaL`, `E9.tampoL`).
- **Como reproduzir:** sala 3000 × 3000, criar "Mesa em L" até não sobrar lugar livre (no tronco 39768771: a 3ª). A mesa fica no centro, por cima de outra, e nasce com 0 peças ("⚠ Mesa em L: uma peça não entrou"). Com o menu-2 do Claude 8 (0f7c8552, SOLTA-FORA: o lugar só vale dentro do piso) acontece antes: `testESCRITORIO_MesaEmL` falhava em "outra" e "tampoL" na árvore do integrador.
- **Causa raiz:** quando o `lvSolta` não acha lugar, o `movel()` deixa o móvel no centro (por cima de outro) e as peças do modelo eram criadas com `EM.pecaNova`, que recusa a peça que bate em outro móvel (`EM.pecaBate`). É a mesma causa do MESA-INTEIRA, no caminho dos móveis por peças.
- **Correção:** só quando o móvel nasceu sem lugar livre, as peças do modelo nascem com a checagem de colisão desligada, pelo MESMO mecanismo do MESA-INTEIRA: `EM.criaSemBater(fn)` (um lugar só, usado pelo `mesaMonta` e pelo `nasce()` dos móveis por peças; unido no merge do menu, pedido do Chefe 05/12); a checagem volta no `finally` e vale pras edições depois. O `nasceSolto` (Claude 5) marca o móvel que ficou sem lugar. O aviso da criação ganha "⚠ sem lugar livre na sala: ficou no centro, por cima de outro móvel. Arraste pra ajustar; o aviso de interseção continua". Nada que já existia muda.
- **Família:** Mesa em L e Tampo em L (corrigidos, no teste). Acessório sozinho e "Construir do zero" não criam peça de MDF na criação: ganharam só o aviso (comportamento correto, aviso não coberto por teste porque dependem de sobrar lugar). `E9.poe` (adicionar componente depois) é edição: continua com a regra de sólido e já avisa quando não entra. Mesa reta: MESA-INTEIRA (Claude 5). Tampo com forma (Claude 10): nasce ao lado, caminho próprio — não verificado aqui.
- **Teste:** `testESCRITORIO_SemLugarLivreMovelPorPecasNasceInteiroComAviso`. No 39768771: "sem lugar false · todas as mesas com 5 peças false", "ok false ·  · 3D 0 peças · pro corte 0". Depois: 5 peças em partsOf, 3D e corte, aviso, existentes iguais, ↶ um passo, salvar e reabrir igual, edição depois recusada com aviso.

### ESCRITORIOS-LIVRE (Adauto via Chefe 05/12/2026) · item do catálogo pelo menu de Escritórios abria a pergunta de parede e dava avisos contraditórios
- **Módulo:** Ambiente › Área livre › 💼 Escritórios (menu do Claude 8, `alivreEsc.cria`, itens `c:`), catálogo 💼 Escritório.
- **Como reproduzir:** sala de 1700 com a parede cheia (armário 1650). No menu, tocar em Mesa reta 120/140/160, Escrivaninha com gaveteiro, Gaveteiro volante/suspenso, Caixa livre vazia ou Armário livre. Antes (31a932de): abria "Não tem espaço livre", nada nascia e saíam 2 "⚠ Não tem espaço"; no Armário livre ainda saía a dica "🧩 toque no vão" sem módulo. O Nicho aéreo nascia na parede.
- **Causa raiz:** para os itens do catálogo, o menu simulava o toque no catálogo de parede (`[data-cati]`), que tenta encaixar na parede (`newTpl` → `fitNew` → pergunta). O caminho de área livre (E5) existia só dentro do `movel()` do ESCR9.
- **Correção:** o miolo do E5 virou `nasceSolto(t,o)` (uma lógica só). Ele cria pelo caminho do "Colocar mesmo assim", vale só o módulo que nasceu, vai pro lugar livre (`lvSolta`) e todo móvel que já existia volta exatamente como estava. O `movel()` passou a usá-lo, sem mudar o comportamento. Novo `ESCR9.doCatalogo(it)`: o menu chama esse para os itens do catálogo que são módulo, num passo do desfazer, com um aviso de sucesso só se nasceu e com a medida que nasceu. Os avisos da tentativa de parede ficam calados só ali. As prateleiras (act) seguem pelo catálogo. O catálogo geral (parede) não mudou.
- **Risco anotado (não alterado):** no catálogo de parede, a dica "🧩 Armário livre" sai mesmo quando a pergunta abre e nada nasce (o embrulho `free0` olha `S.m`, que é o módulo já existente).
- **Teste:** `testESCRITORIOMENU_ItemDoCatalogoPeloMenuNasceNaAreaLivreSemPerguntaNemAvisoFalso` (toque no botão do menu). Falha no 31a932de e passa depois.

### COLOCADO-NOME (ressalvas do Code 3 no MESA-INTEIRA, via Chefe 05/12/2026) · "Colocado mesmo assim" dizia "(módulo, módulo)"
- **Módulo:** pergunta "Não tem espaço livre" › "Colocar mesmo assim" (`refaz`, aviso de sobreposição), para qualquer módulo do catálogo.
- **Como reproduzir:** parede de 1700 cheia (Balcão 2 portas + Balcão 1 porta) e Mesa reta 160 × 60 › "Colocar mesmo assim". O aviso era "fica por cima de 2 móveis (módulo, módulo)".
- **Causa:** o nome vinha de `modName(m)`, que não existe no app, e caía no genérico "módulo". O `nomeMod`/`modLabel` existem, mas não são globais.
- **Correção:** o nome no aviso passa a ser o número do módulo no projeto ("módulo 1", "módulo 2", "aéreo N"), como nos outros avisos, mais o nome do móvel quando ele tem um.
- **(c) "o aviso de interseção continua":** conferido, é verdade. A sobreposição confirmada fica na lista de avisos (`p06Avisos`, tipo "sobre", `conf:true`), uma por móvel de baixo (2 com a mesa, 1 com o gaveteiro). O `fgConflitos()` é outra lista (folgas), por isso vinha vazio. Frase mantida.
- **Teste:** `testESCRITORIO_ColocarMesmoAssimDizQuaisModulosEOAvisoContinuaNaLista`. No 3c8a95d3 dá "(módulo, módulo)"; depois "(módulo 1, módulo 2)". Lista de avisos: 2 e 1.

### FIT-AVISO · dica "🧩 Armário livre" sem módulo criado (Chefe 05/12/2026, mesma família)
- **Módulo:** catálogo › "Armário livre · montar do zero" (todas as categorias com `free0`): o embrulho do `newTpl` que abre a aba Estrutura e mostra a dica.
- **Como reproduzir:** cozinha, parede de 1700 cheia (Balcão 2 portas + Balcão 1 porta). Catálogo › Escritório › Armário livre · montar do zero. Abre "Não tem espaço livre", nada nasce, e mesmo assim sai "🧩 Armário livre: toque no vão…" (também com Cancelar).
- **Causa raiz:** o embrulho conferia `t.free0&&S.m`. Com a pergunta aberta, `S.m` é o módulo que já existia, então a dica (e o `S.tab=2`) valiam sem criação. É o mesmo defeito de família do E1: olhar "o que está escolhido/último" em vez do que nasceu.
- **Correção:** só vale o módulo que nasceu nesta chamada (contagem + identidade, como no E1 do Claude 9), e o timeout confere de novo se ele continua no projeto.
- **Teste:** `testFITAVISO_DicaDoArmarioLivreSoQuandoOModuloNasce`. No 478e5728, a dica sai nas 4 situações (pergunta aberta, Cancelar, Usar, parede larga). Depois, só em Usar e parede larga. Família "do zero/livre": 5/5.
- **Complemento (reprovação do Code 2, 05/12/2026):** a troca pra aba Estrutura (`S.tab=2`) continuava no ensaio do "Usar N mm". Quando o ensaio volta, o módulo ainda está em `S.mods` e só depois é desfeito. A troca de aba foi pro timeout, depois da conferência de que o módulo continua no projeto. O teste agora confere a aba: antes do complemento "0→2" no Cancelar, depois "0→0→0"; Usar "0→0→2"; parede larga "0→2→2".

### NASCE-INTEIRO (ressalvas do Code 3 no SEM-LUGAR-PEÇAS, Chefe 05/12/2026) · sala pequena com aviso errado; pé-direito baixo com mesa pela metade
- **Módulo:** bloco "ESCRITÓRIOS 3 e 5" (`nasce`, `semLugar`, `foraSala`, registro em `p06Avisos`) e `roomClamp`.
- **Como reproduzir:** (a) sala 1000 × 1000, "Mesa em L" 1400: nascia inteira atravessando a parede, mas o aviso dizia "por cima de outro móvel" e não ficava registro na lista de avisos. (b) pé-direito 600, "Mesa em L" de 750: nascia com 2 de 5 peças, altura do móvel 600, aviso "uma peça não entrou (o chão)".
- **Causa raiz:** (a) o texto do aviso era fixo (só o caso "outro móvel") e a lista de avisos (`p06Avisos`) não olha móvel livre (`ok3` exclui `wing 'L'`). (b) o `roomClamp` corta a altura do módulo NOVO pro pé-direito; no móvel por peças a altura é só o envelope das peças, então os pés (725) passavam do fundo da caixa de 600 e eram recusados como "o chão".
- **Correção:** as peças do MODELO nascem sempre todas (`EM.criaSemBater`, o mesmo mecanismo único). O aviso monta o motivo real: outro móvel × parede (quanto de cada lado) × teto × chão. Móvel de escritório livre que passa da sala entra em `p06Avisos` (tipo `fora`). O `roomClamp` não corta mais a altura do móvel de escritório por peças (`movelEsc` com `m.xp`); os outros módulos seguem iguais.
- **Família:** Mesa em L, Tampo em L, móvel do zero e acessório sozinho (no teste). Mesa reta do catálogo com pé-direito 600: nasce com 600 de altura, 4 peças coerentes, e o aviso diz a medida que nasceu — comportamento de criação do catálogo, não mexido. Gaveteiros (caixa de verdade): seguem a regra de sempre. **Risco identificado, não mexido:** os outros móveis livres (não de escritório) fora da sala continuam sem registro na lista de avisos.
- **Teste:** `testESCRITORIO_SalaPequenaOuTetoBaixoMovelNasceInteiroComMotivoRealNaLista`. Falha em 30d2ad99 nos dois casos; passa depois, igual nas 4 telas.

## ESCR-MENU-AVISOS-SOMADOS · menu 💼 Escritórios junto com o modo Área livre: 3 avisos por criação (05/12/2026 · achado do Claude 3 na árvore juntada, decisão do Chefe · Claude 8)
- **Erro:** na árvore com o menu "Onde criar" da área livre + o menu 💼 Escritórios, cada criação pelo menu soltava "⬜ Área livre · … escolha o módulo · ele nasce solto no piso" (falso ali: o módulo já foi escolhido), o aviso da função ("… adicionado na área livre · medidas") e "⬜ Criado na área livre · … solto no piso". `testESCRITORIOMENU_ItemDoCatalogoPeloMenuNasceNaAreaLivreSemPerguntaNemAvisoFalso` falhava em 1366 e 430.
- **Como reproduzir (676d93b4):** aba Ambiente → 💼 Escritórios → Mesa reta 120 × 60, olhando os avisos.
- **Causa raiz:** o menu ligava o modo Área livre clicando no botão "Área livre" (que avisa "escolha o módulo" e abre o catálogo) e o embrulho de criação do modo avisava "Criado na área livre" sem saber que quem mandou criar já avisa. O menu ainda repetia o aviso da função 160 ms depois pra ganhar do aviso do modo.
- **Correção (na causa, sem calar aviso por tempo):** o modo ganhou `alivre.ligar()` (entra no modo sem abrir catálogo e sem "escolha o módulo") e `alivre.comAviso(fn)` (quem chama diz que já avisa: o aviso genérico "Criado na área livre" não repete; o ⚠ de sem lugar livre sai sempre). O menu 💼 usa os dois e não repete mais o aviso da função.
- **Família:** os 33 botões do menu passam pelo mesmo `cria()`. Fluxo normal da Área livre (Onde criar → Área livre → catálogo): os dois avisos ⬜ continuam iguais.
- **Teste:** `testESCRITORIOMENU_UmAvisoSoPorCriacaoEOFluxoNormalDaAreaLivreContinuaComOsAvisosDele` (novo) e o `…ItemDoCatalogoPeloMenu…` do Claude 5.


### AVISO-FALSO (achado do Code 3, 05/12/2026) · "nasceu inteiro, mas por cima de outro móvel" sem tocar em nada
- **Módulo:** bloco "ESCRITÓRIOS 3 e 5" (`semLugar`, `toca`).
- **Como reproduzir:** sala 1700 × 3000, armário de 1650 na parede do fundo; "Mesa em L". A mesa nasce 240 mm na frente do armário (pegada z 800–2200, armário z 0–560), sem tocar, mas o aviso de criação dizia "por cima de outro móvel".
- **Causa raiz:** o aviso do NASCE-INTEIRO confiava no `libColide`, que acusa o par móvel livre × módulo da parede do fundo sem as pegadas se cruzarem.
- **Correção:** o aviso só diz "por cima de outro móvel" se a pegada no chão e a altura se cruzam de verdade (`toca`: móvel livre pelo `lvFoot`; módulo da parede do fundo pela largura × profundidade). Parede lateral e canto: continua valendo o `libColide`.
- **Erro comprovado, NÃO corrigido aqui (não é do meu bloco):** a lista de avisos (`p06Avisos`, tipo `sobre`, pelo `libCol3`) mostra "Módulo 1 e Módulo 2 estão um dentro do outro" nesse mesmo cenário; já era assim antes (30d2ad99). Fica com o dono da colisão da área livre.
- **Teste:** `testESCRITORIO_SalaPequenaOuTetoBaixoMovelNasceInteiroComMotivoRealNaLista`, chave `semFalso` (falha em 7e981a62: aviso de "por cima" true).
- **Depois (05/12/2026, na árvore juntada):** com o LIVRE-PAREDE do Claude 10 (db86328c: `libCol3`/`libColide` do par livre × parede pela pegada real) a conferência local `toca` saiu; o aviso de criação usa só o `libColide` (uma conta, §4). O "sobre" falso da lista também some. Os mesmos testes passam antes e depois da retirada.

### TAMPO-FORA (achado do Code 3 na junção, Chefe 05/12/2026) · tampo com forma nascia fora do piso, calado, e com aviso que não era verdade
- **Módulo:** `TAMPO.novo` (tampos com forma: redondo, semicircular, trapezoidal, ergonômico em L, curvo, personalizado), chamado pelo catálogo e pelo menu 💼 Escritórios.
- **Como reproduzir:** sala 1700 × 3000 com armário de 1650 na parede; "Tampo redondo" 4× pelo botão do menu. O 2º nascia 350 mm pra fora (z 2150–3350), o 3º e o 4º inteiros fora; saía "⚠ Criado no centro… ficou em cima de outra coisa" (falso) e a lista de avisos ficava sem registro.
- **Causa raiz:** o `TAMPO.novo` repunha o tampo por conta própria depois de criado (centro + "ao lado": fileira nova na frente das que existem), sem conferir o piso. Com o modo Área livre ligado, o modo já tinha dado um lugar ao molde (e avisado "centro, em cima") e o tampo era reposto por cima disso: posição fora do piso e aviso que não batia.
- **Correção:** uma lógica só pro lugar. Com o modo Área livre ligado vale o lugar que o modo deu (dentro do piso, ou centro com o aviso dele). Sem o modo vale o "ao lado" de sempre e, se o resultado passar do piso, não tem lugar: o tampo fica inteiro no centro, marcado como "sem lugar" no mesmo mecanismo dos móveis por peças (`ESCR9.semLugarEm` / `ESCR9.avisoNasce`: motivo real; `sobre`/`fora` na lista de avisos).
- **Família:** os 6 tampos + Tampo em L (este já passava: nasce pelo `nasceSolto`). Mesa em L, mesa reta, acessórios e do zero: já cobertos pelo SEM-LUGAR-PEÇAS / NASCE-INTEIRO. **Observação:** a profundidade da sala (`roomD()`) cresce com o que está nela; a conferência usa a profundidade de antes de pôr o tampo.
- **Teste:** `testESCRITORIOMENU_TampoPeloBotaoNuncaNasceForaDoPisoEOAvisoBateComAPosicao` (pelo botão). Falha em 5340a7e6, passa depois, igual nas 4 telas.
