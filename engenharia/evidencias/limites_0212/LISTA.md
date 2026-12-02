# Limites que impedem ou trocam o que a pessoa digitou (checagem geral do Adauto, 02/12 · §12) — Claude 8

**Como foi medido:** `tools/sondas/limites_varredura.py`. Em 23 módulos (inferiores, superiores, cantos, torres, guarda-roupas, sala, banheiro), em cada aba do painel, digitou 1 e 99999 em cada campo de número visível e comparou o projeto antes e depois. 1366 com os 23; 430 e 375 com 5 módulos (mesmos resultados). Dados em `limites_1366.json`, `limites_430.json`, `limites_375.json`.

**Não foi medido:** campos que só aparecem depois de ligar uma opção, seções fechadas, listas (select), arrastos, Ajustes, pedra, eletrodomésticos, painéis de parede, valores "de verdade" (só os extremos 1 e 99999), opção que desliga outra por clique. Nada foi corrigido.

| # | Campo (aba) | O que acontece | Onde no código | Classe |
|---|---|---|---|---|
| 1 | Largura, Altura, Profundidade (Estrutura), 22 módulos | Recusa com aviso: "não pode: o mínimo deste módulo é 100/290/100", "o máximo é 6000/3000/1200. Nada foi alterado." | `sanM` (951), `setv` (2309) | Decisão antiga do Adauto (17/11, F3-MED: recusar com aviso) × §12 (25/11: medida fora do padrão não bloqueia). **Decisão do Adauto.** |
| 2 | Espessura das chapas (3 a 50), Espessura do fundo (2 a 30) | Recusa com aviso | `sanM`/`setv` | Igual ao 1 |
| 3 | X · parede esquerda → borda (Estrutura), 22 módulos | 99999 vira 20000, **sem aviso** | linha ~1311/1967 (limite 20000) | **Erro comprovado** (troca calado) |
| 4 | Y · piso → base (Estrutura), 22 módulos | 99999 vira 3000, **sem aviso** | idem | **Erro comprovado** (troca calado) |
| 5 | "Da esquerda da parede" (guarda-roupas e sala) | 99999: recusa com aviso (máx. 20000). 1: **não muda e não avisa** (6 módulos); no Rack vira 35 sem aviso | `setv` | **Erro comprovado** no 1 (calado); 99999 é igual ao item 1 |
| 6 | "Do chão" (guarda-roupas) | 99999: recusa com aviso (máx. 3000) | `setv` | Igual ao 1 |
| 7 | Armário alto livre (editor por vãos): Largura, Altura, Profundidade | 1: **não muda e não avisa**. 99999: Largura vira 6000 e Altura 3000 com aviso "Atenção…"; Profundidade vira 1200 **sem aviso** | campos do editor por vãos | **Erro comprovado** (calado em 4 dos 6 casos) |
| 8 | Folga do topo (sob a pedra) em torres e armários altos (9 módulos) | Recusa com aviso "o máximo é 0 mm" (o campo aparece, mas não aceita nada) | `sanM` | Risco: campo sem função nesses módulos |
| 9 | Folga do topo = 99999 em balcões (8 módulos) | Aceita, e junto **muda a altura do módulo** (820 → 100204) e **desliga a travessa**, sem aviso | `sanM` | **Erro comprovado** com valor exagerado; não medi com valor comum |
| 10 | Altura da travessa = 99999 (8 módulos) | Aceita, e junto muda a altura pra 3000 e desliga a travessa, sem aviso | `sanM` | Igual ao 9 |
| 11 | "Do chão" = 1 (alguns módulos) | Aceita, e junto desliga rodapé (e em 1 módulo moldura, travessa e folga), guardando em `_noChao` | suspender do chão | Risco: uma opção desliga outras sem aviso; pode ser regra antiga (não achei decisão escrita) |
| 12 | Canto cego: profundidade da divisória e da prateleira (30 a 1200), largura das travessas (40 a 300) | Recusa com aviso "Medida entre…" | linhas 17387, 17540, 888 | Igual ao 1 |
| 13 | Canto em L aéreo: medidas e profundidades nas duas paredes | Recusa com aviso (mínimo 550/100/150, máximo 6000/1200). O aviso mostra o nome interno do campo ("cw2", "d2") | `setv` | Igual ao 1 + **erro de texto** (nome interno no aviso). "x", "b" e "folga" também aparecem assim nos itens 5, 6 e 8 |
| 14 | Gavetas: batente superior, régua entre gavetas, vão na régua | Recusa com aviso "Não aplicado: a régua bate em … (colisão)" ou "fica só N mm atrás da frente (mínimo 5 mm)" | réguas das gavetas | Colisão bloqueando × §12 (colisão avisa, não bloqueia). **Decisão do Adauto.** |
| 15 | "Vai até (mm)" da trena (aparece em módulos da sala) | 1 vira 50, sem aviso | `S.trena.x1` | Risco (não é medida de fabricação) |
| 16 | Painel de parede junto do Rack/Estante: "Quantas placas", "Largura fixa da placa", "Altura do painel" | A sonda não viu mudança nem aviso | — | **Não verificado** (pode ser limitação da sonda) |
| 17 | Tamponamento inferior "Usar (fica abaixo da base)" | Caixa **desabilitada** em 16 dos 23 módulos | linha 2319, `tbAplica(m)` | Risco: opção desabilitada (§12: nenhuma opção depende de outra) |
| 18 | Tamponamento superior "Usar (passa reto em cima, 30 mm)" | Caixa desabilitada em 1 módulo (canto em L aéreo) | Tamponamentos | Igual ao 17 |
| 19 | Botões vazios | Nenhum nas abas dos 23 módulos | — | Comportamento correto |
| 20 | Campos que aceitam qualquer valor (ex.: portas sobem 99999, afastamento, "aumentar pra baixo" do tamponamento, altura da caixa da gaveta, largura do corte, régua 99999) | Aceitam sem limite e **sem aviso** | vários | Liberdade ok; falta o aviso técnico de valor que não dá pra fabricar (§12) — risco |

## Depois da lista (02/12)

- **Corrigidos (aprovados pelo Chefe), sem mudar limite:** 3, 4, 5 e 7 agora avisam o que foi feito (VALOR-CALADO) e 13 mostra o rótulo do campo (NOME-NO-AVISO). Teste `testVALORCALADO_…`. Registro no `HISTORICO_ERROS.md`.
- **9 e 10 medidos com valor comum (Balcão 2 portas, altura 820):** folga do topo 30, 50, 100, 200 e 400 e altura da travessa 100, 150, 200, 400 e 600: só o próprio campo muda. Com folga 600 a **altura do módulo sobe de 820 para 875 sem aviso** (a soma de rodapé, folga, travessa e chapas passa da altura; `sanM`). A travessa só desliga no exagero (99999). Classe: erro comprovado só quando a soma passa da altura do módulo; não corrigido (espera decisão).
- **Continuam esperando o Adauto:** 1, 2, 6, 12, 14 (decisão de 17/11 × §12) e 8, 11, 15, 17, 18, 20.

## Caixas de marcar (sonda `tools/sondas/opcoes_varredura.py`, 23 módulos, 331 cliques, 1366) — dados em `opcoes_1366.json`

Cada caixa de cada aba foi clicada com um vizinho encostado; o projeto volta ao que era depois de cada clique.

| # | Caixa (aba) | O que mudou além dela | Classe |
|---|---|---|---|
| 21 | "Folga na largura (cada lado)" (Ambiente) | Andava com o módulo encostado na parede (x 5 → 10, entrando 5 mm no vizinho), sem desfazer, com o aviso dizendo "nenhuma medida foi alterada" | **Erro comprovado · corrigido** (FOLGA-SUGESTAO: vira sugestão com botão e desfazer) |
| 22 | "Folga na altura (teto)" | Nada nos 22 módulos testados (nenhum encostava no teto). O mesmo trecho abaixava o aéreo que passasse da folga; entrou na mesma correção | Corrigido junto; o caso do aéreo no teto **não foi medido** |
| 23 | Tamponamento esquerdo "Usar" | O próprio módulo anda 30 mm pra caber o tamponamento (o vizinho não muda); desligar volta os 30 | Correto pela decisão de 25/11 (o móvel mexido pode se acomodar; os outros não) |
| 24 | Tamponamento direito, Fundo, Moldura, Fechamento até o teto, 2 réguas deitadas | Só a própria opção e as marcas dela (`trM`, `fundoMan`, `moldOn`…) | Comportamento correto |
| 25 | "Fundo" no balcão da pia | Ligar tira a marca `fundoPia` (fundo próprio da pia) | Comportamento correto (a opção é a mesma peça) |
| 26 | "Mostrar decoração no 3D" | Nada no projeto | Comportamento correto |

**Não medido:** botões que não são caixa de marcar (segmentos, listas, "tipo de porta"…), opções dentro de seção fechada, Ajustes, e as outras larguras (a lógica é a mesma; só 1366 rodou).

## Fechamento de 02/12 (madrugada)

- **9 e 10:** agora avisam o quê e quanto ("a altura do módulo passou de 820 para 875 mm"; "a travessa foi desligada"). O comportamento não mudou: se a altura deve subir sozinha é decisão do Adauto.
- **22:** medido. Aéreo encostado no teto + "Folga na altura (teto)": descia sozinho; agora vira a mesma sugestão da folga. Está no teste.
- **Tamponamento automático na junta (achado do Claude 7):** alarme falso, comportamento correto (registro TAMP-JUNTA-AVISO).

## Campos que só aparecem com uma opção ligada (`limites_varredura.py --liga`, 23 módulos, 1366) — dados em `limites_opcoes_ligadas_1366.json`

A sonda liga cada caixa desmarcada e testa 1 e 99999 só nos campos que aparecem com ela.

| # | Campo | O que acontece | Classe |
|---|---|---|---|
| 27 | "Folga por lado" e "Folga no teto" (Ambiente, com a folga ligada) | O VALOR também andava com os móveis a cada tecla (99999 levava o módulo pra x 20000 e o aéreo pro chão; 60 levava o balcão pra 65) | **Erro comprovado · corrigido** junto do FOLGA-SUGESTAO (mesma função `folgaSug`) |
| 28 | Largura das réguas deitadas (30 a 450/500/560), espessura do fundo, réguas por lado (1 a 3) | Recusam com aviso | Igual ao item 1 (decisão do Adauto) |
| 29 | Altura da moldura, altura da travessa, largura da régua do cava, "aumentar pra baixo/à esquerda/à direita" do tamponamento, embutir do fechamento, profundidade da faixa, altura do roda-teto | Aceitam 1 e 99999 sem aviso | Igual ao item 20 (liberdade ok; falta aviso técnico) |

Nenhum campo destes troca ou recusa calado.

**Sobre o botão "Mover pra dentro da folga":** a frase passou a dizer quanto cada móvel passa da folga ("55 mm na largura"), sem prometer lugar de destino (ajuste do Chefe, 02/12). O resultado do botão é o mesmo de antes; no balcão sozinho o desenho ainda acomoda 5 mm do limite da parede.

## Ajustes (`tools/sondas/ajustes_varredura.py`, 130 campos de número, 1366) — `ajustes_1366.json` (antes) e `ajustes_depois_1366.json`

| # | Campo | O que acontece | Classe |
|---|---|---|---|
| 30 | Paredes da obra: Largura (1000 a 12000), Altura · pé-direito (1800 a 4500), Comprimento das laterais (300 a 12000) | Cortavam no limite **sem aviso** (8 dos 12 casos) | **Erro comprovado · corrigido** pelo mesmo conferidor do VALOR-CALADO (o limite não mudou) |
| 31 | Largura = 1 e Altura = 1 | Cortam em 1000/1800 e sai o aviso "Atenção: … não cabe onde está" dos móveis, que não fala do corte | Risco: o aviso que sai não explica o corte (o conferidor fica calado porque já saiu um alerta) |
| 32 | Os outros 116 campos (folgas, recuos, espessuras, preços…) | Aceitam 1 e 99999 sem aviso | Igual ao item 20 |
| 33 | Qualquer campo dos Ajustes | Nenhum módulo do projeto de exemplo mudou | Comportamento correto (bate com a varredura do Code 2 de 28/11, A11) |
| 34 | "Frente de gaveta sobe embaixo (mm) · vazio = igual às portas" | Depois de digitar um número, apagar o campo deixa 0 e não "vazio" | **Não verificado** (pode ser limite da sonda): se confirmado, não dá pra voltar ao "igual às portas" |

**Ainda não medido:** botões de segmento e listas (tipo de porta, dobradiça, cor…), seções fechadas dentro das abas, pedra, eletrodomésticos e painéis de parede.

## Botões de segmento e listas (`opcoes_varredura.py --seg`, 23 módulos, 201 cliques, 1366)

| # | Controle | O que mudou | Classe |
|---|---|---|---|
| 35 | Piso (60 × 60, 90 × 90, 120 × 120, madeira, sem junta), medida "Interna/Externa", "Ripado/Painel liso", "Encostado na parede/Na frente" | Nada no módulo, no vizinho nem na quantidade de módulos | Comportamento correto |

**Cobertura pequena, dito com clareza:** a sonda só reconhece os segmentos com a classe `.stc` e as listas (`select`): 9 controles. A maioria das escolhas do painel (tipo de porta, puxador, dobradiça, cor, corrediça, botões do editor por vãos) usa botões com outros atributos e **não foi medida**. Também não medidos: seções fechadas dentro das abas, pedra, eletrodomésticos e painéis de parede.

## Botões do painel (`opcoes_varredura.py --botoes`): 3050 cliques em 8 módulos + 482 na cena de exemplo (com pedra, eletros e painel), 1366

Cada botão visível de cada aba foi clicado e o projeto comparado (o módulo, os vizinhos, a quantidade de módulos, pedras, eletrodomésticos, painéis e aberturas que já existiam). Dados (só os casos com efeito fora do próprio botão): `botoes_8_modulos_1366.json`, `botoes_cena_exemplo_1366.json`.

| # | Botão (aba) | O que mudou além dele | Aviso | Classe |
|---|---|---|---|---|
| 36 | Tipo, cor e modelo do puxador (Portas / Internos) | **Todas as portas e gavetas do projeto** (os outros módulos também; num gaveteiro vizinho o número de peças mudou) | Sim: "Puxador … em todas as portas e gavetas do projeto (N)" | Pedido antigo do Adauto (15/11, comentário no código) × §12 ("não mexer em vizinhos"). **Decisão do Adauto.** Módulo travado fica de fora; um desfazer |
| 37 | Paletas prontas da aba Cores ("Grafite + Freijó", "Branco + Carvalho"…) | Cor de todos os módulos e do piso | Sim | Ação do projeto inteiro; mesma pergunta do 36 |
| 38 | Altura da saia da pedra: 4, 7, 10, 15 cm (Pedra) | A **altura do módulo** embaixo da pedra (820 → 805 / 775 / 745 / 695) | **Não** (só o "＋ Saia na frente" avisa) | Regra confirmada pelo Adauto em 16/11 (SAIA-ALTURA: "o armário encaixado acompanha") × §12 de 25/11. **Decisão do Adauto**; no mínimo falta o aviso |
| 39 | Tipo do módulo: "Superior", "Base inferior", "Canto direito", "Lateral esquerda/direita" (Estrutura) | Do próprio módulo: posição, altura e profundidade trocadas pelas do tipo novo (balcão → superior: do chão 0 → 1740, altura 820 → 750, profundidade 560 → 350; rodapé, moldura e travessa desligados) | Não | Risco: a troca de tipo apaga calada as medidas que a pessoa pôs. Vizinho não muda |
| 40 | Espessura do tamponamento "15 mm / 25 mm" (Tamponamentos) | O próprio módulo anda (x) pra caber | Não | Correto pela decisão de 25/11 (o móvel mexido se acomoda), mas calado |
| 41 | "2 / 3 portas de correr" | Profundidade do próprio módulo (650) | Sim | Comportamento correto (avisa) |
| 42 | Copiar módulo, "+ Módulo na lateral", "＋ Maleiro / Nicho em cima", Centralizar, setas de passo | Criam ou movem o que o botão diz | Sim, menos as setas | Ação pedida: correto |
| 43 | Botões da aba Pedra (forma, saia, frontão, pontas, material, excluir) | A própria pedra | — | Efeito direto: correto (fora o 38) |
| 44 | Todos os outros botões (≈ 3200 cliques) | Nada fora do próprio módulo/opção | — | Comportamento correto |

**Nenhum botão mudou outro módulo, pedra, eletrodoméstico ou painel existente sem avisar**, fora o 38 (saia → altura do módulo, regra de 16/11).

**Não medido:** botões que abrem outra tela ou pedem confirmação (a sonda responde "não"), gestos e arrastos, 430/375 nesta sonda, e a escolha de eletrodoméstico/painel com esses itens selecionados (a sonda clica a partir de um módulo).

## Fechamento dos itens 38, 39 e 40 (02/12)

Aprovado pelo Chefe: **só o aviso**, comportamento idêntico. Tocar na altura da saia, no tipo do módulo (também canto e lateral) ou na espessura do tamponamento agora diz o quê e quanto mudou no módulo e quantos outros mudaram junto; um desfazer volta tudo. Teste `testEFEITOBOTAO_…`. Se a saia, a troca de tipo e o tamponamento devem deixar de mexer sozinhos continua sendo decisão do Adauto.

## Botões em 375 e com eletrodoméstico ou painel selecionado (02/12)

- **375 × 812** (`opcoes_varredura.py --botoes --tela 375x812`): balcão da pia, guarda-roupa 3 vãos e cena de exemplo, 1354 cliques. **Igual a 1366** (mesmos casos, na mesma quantidade; só os identificadores aleatórios do "Unir" diferem).
- **Eletrodoméstico selecionado** (`selecionado_sonda.js`, `QUAL='eletro'`; geladeira com outra geladeira, 2 módulos e 2 painéis na cena): 11 controles do quadro. Só "Remover" muda algo fora (tira o próprio eletro). Módulos, o outro eletro e os painéis ficam iguais. **Correto.**
- **Painel de parede selecionado** (`QUAL='painel'`): 23 controles clicados. "＋ Mais uma" (dos dois lados), "Copiar", "Completar acima até o teto" e "Remover" criam ou tiram o que dizem; os módulos, os eletros e o outro painel ficam iguais. **Correto.** A sonda viu 264 controles com o painel selecionado e só achou 23 de novo depois de recarregar (os outros dependem de sub-estado): os 241 restantes **não foram medidos**.
- **Ainda não medido:** botões que abrem outra tela ou pedem confirmação, gestos e arrastos, pedra com item (cuba, cooktop) selecionado.

## Ressalva do Code 1 (02/12): travessa 99999

O aviso agora diz o estado final: altura 820 → 1500, travessa desligada, projeto de 1 para 2 módulos (antes dizia 3000, o valor do meio do caminho). **Risco pro Adauto decidir (item 10, anterior a este pedido):** o app sobe a altura, desliga a travessa e divide o módulo sozinho; hoje só avisa.

## Botões que abrem pergunta ou outra tela, respondendo "sim", e o painel de parede inteiro (Chefe 02/12)

**Como medi:** `opcoes_varredura.py --botoes --sim` em cópia do projeto (volta depois de cada clique). Quando o clique abre uma janela por cima da tela, uma pergunta dentro do painel ("✓ Confirmar | Cancelar") ou a pergunta do sistema, a sonda toca no botão que não é o de cancelar e mede. 8 cenários em 1366 (cena de exemplo, balcão da pia, gaveteiro, aéreo basculante, canto cego, torre forno + micro, guarda-roupa 3 vãos, rack): **3.505 cliques, 174 perguntas respondidas**. Dados: `botoes_com_sim_8_cenarios_1366.json`.

| # | Botão → resposta | O que mudou | Aviso | Classe |
|---|---|---|---|---|
| 45 | Alinhar "⤒ Teto", "⤓ Piso", "⇤ Parede esquerda" no balcão da pia → Confirmar (e qualquer movimento que tire o balcão de baixo da pia ou ponha embaixo) | Além da posição, o **Fundo** do módulo ligava ou saía (peça entra/sai do plano de corte) pela regra automática do fundo embaixo da pia | **Não** | **Erro comprovado · corrigido só com aviso** (`testEFEITOPERGUNTA_…`). A regra continua. Se deve virar sugestão com botão: **decisão do Adauto** |
| 46 | "Canto esquerdo / direito" (direto ou pela pergunta "não tem espaço" → "Colocar mesmo assim") em torre de forno, gaveteiro, rack, guarda-roupa | As frentes e divisões são trocadas por 2 portas de canto (forno e gavetas saem), os tamponamentos laterais desligam, largura e posição mudam | Dizia só largura, posição e moldura; pela pergunta, **nada** | **Erro comprovado · corrigido só com aviso** (o aviso diz frentes "antes/agora" e tamponamentos; também na resposta da pergunta). Trocar o interior ao virar canto continua igual: **decisão do Adauto** se deve preservar |
| 47 | "🧹 Limpar todo o ambiente" → "Só os móveis" | Apaga os móveis | Sim (pergunta o que apagar, "dá pra voltar com ↶") | Correto |
| 48 | Alinhar na parede/teto/piso com algo no caminho → "Aplicar mesmo assim" | Só a posição do módulo; fica marcado como sobreposição confirmada | Sim (pergunta) | Correto (§12) |
| 49 | "⧉ Copiar" sem lugar → "Colocar mesmo assim" | Cria a cópia por cima | Sim | Correto |
| 50 | "+ Módulo na lateral", escolher geladeira → janela "Ajustar pedra ao balcão" | A pedra só muda se tocar no botão da sugestão | Sim (é sugestão) | Correto |
| 51 | Estilo da porta "Somente esta / Todas deste móvel / do mesmo modelo / do ambiente / do projeto" → "Aplicar" | As portas do alcance escolhido | Sim (prévia e "↶ desfaz") | Correto |
| 52 | "Travar medidas da obra", "Histórico e recuperação", "Diagnóstico", "Salvar nos meus modelos", "Fundo 15 → Aplicar", "＋ Cooktop → 1 boca" | Nada no projeto além do que dizem | — | Correto |
| 53 | Telas com muitos botões (Edição ambiente 3D, Rebaixo do teto, Ajustes, escolha de cuba) | Só registradas: a sonda não escolhe por conta própria dentro delas | — | **Não medido** por dentro |

**Painel de parede selecionado, agora inteiro** (`selecionado_sonda.js`, `painel_selecionado_264_controles_1366.json`): os **264 controles clicados**, 0 não encontrados. Os 241 que faltavam eram as cores: tocar em "cor da ripa / cor da base" troca o que o quadro mostra e isso não volta com o projeto; a sonda agora reabre o quadro pelo botão que mostrava o controle. Só 6 mudam algo fora do próprio painel, e é o que o botão diz ("＋ Mais uma" dos dois lados, "Copiar", "Completar acima até o teto (toda a fileira)", "🗑" e "Remover este ripado"). Módulos, eletros e o outro painel ficam iguais em todos. **Correto.**

**Ainda não medido:** gestos e arrastos, pedra com cuba/cooktop selecionado, o lado de dentro das telas do item 53, 430/375 nesta rodada com "sim" (em 375 os botões sem pergunta já deram igual a 1366).

## "Sim" em 375 e as telas com muitos botões (Chefe 02/12, segunda parte)

- **"Sim" em 375 × 812**, os mesmos 8 cenários (`botoes_com_sim_8_cenarios_375.json`): 3.505 cliques e 174 perguntas, **iguais a 1366** cenário por cenário (mesmos botões, mesmos efeitos, mesmas perguntas). As únicas diferenças são identificadores aleatórios ("Unir", sobreposição confirmada) e os avisos novos, porque a rodada de 375 já foi com a correção.
- **Telas com muitos botões** (`telas_varredura.py`, cena de exemplo, 1366, `telas_com_muitos_botoes_1366.json`): a sonda clica em cada botão da tela e, quando ele só abre mais botões (menu ou aba), clica nesses também.

| # | Tela | Botões clicados | O que mudou | Classe |
|---|---|---|---|---|
| 54 | Rebaixo do teto | 11 | "−10 / +10", "Esquerda / Direita", "＋ Dente" e "🗑 Apagar" mudam só o rebaixo; os outros nada | Correto |
| 55 | Escolha de cuba | 15 + 8 das abas | Cada modelo põe a cuba na pedra. A "Marea 2.5C" (94 cm) fica em cima de um balcão vizinho que tinha fundo e **o fundo dele sai** pela regra da pia | Mesmo erro do item 45; **já sai com aviso** ("⚠ Base 900 × 820: ficou embaixo da pia e o fundo foi tirado…"), caso novo no teste |
| 56 | Escolha de cooktop | 5 + 28 modelos | Só a pedra (o cooktop escolhido) | Correto |
| 57 | Edição ambiente 3D | 14 + 52 dos menus | Nenhum muda medida, posição ou peça. Um só grava algo: o "🚪" (abrir portas no 3D) marca portas e gavetas como abertas em todos os módulos | Correto (é o estado de visualização que o projeto guarda; não muda peça). **Observação:** não conferi se isso deveria ficar fora do projeto salvo |

**Ainda não medido:** gestos e arrastos (inclusive dentro da Edição ambiente 3D, onde quase tudo é gesto), pedra com cuba/cooktop selecionado, Ajustes por dentro nesta rodada (medidos antes pela `ajustes_varredura.py`), terceiro nível de menus.

