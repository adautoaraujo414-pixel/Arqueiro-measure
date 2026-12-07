# Decisões técnicas aprovadas

Só entra aqui o que o Adauto aprovou. Sugestões ficam em `PLANO_EVOLUCAO.md`.

| Data | Decisão | Quem aprovou | Onde |
|---|---|---|---|
| 16/11/2026 01:26 | Perfil G: abertura dos dedos para a frente, parede de 42 atrás abraçando 13, sem placa escura. Vale no gola vertical e no do editor por vãos | Adauto | `especificacoes/puxador-gola.md` |
| 16/11/2026 01:26 | Não criar "gola estrutural" (perfil preso na caixa) | Adauto | idem |
| 16/11/2026 01:28 | Documentação interna fora do site público. Fica em `engenharia/`, não em `docs/` | Adauto ("sem expor informações internas no site público") | `CLAUDE.md` |
| 16/11/2026 | Motor 3D: só auditoria e proposta. Nada estrutural sem aprovação | Adauto | `MOTOR_3D_AUDITORIA.md` |
| Novembro de 2026 | Publicar (TestFlight, lojas, APK do site, Windows) só com autorização expressa para aquela versão | Adauto | `CLAUDE.md` |
| Novembro de 2026 | iOS, Android e Windows com as mesmas funções | Adauto | `CLAUDE.md` |
| 16/11/2026 (noite) | **O Arquemestre avisa quando existir incompatibilidade geométrica, mas nunca altera automaticamente as medidas ou posições de fabricação definidas pelo usuário.** Ambiente não modifica móveis. O software identifica o problema e quem decide alterar o móvel é o profissional | Adauto | `editor.html` (guarda GEO-AVISA), `HISTORICO_ERROS.md` |
| 16/11/2026 (noite) | Correções P0 autorizadas: arquivo vazio não apaga cópia boa, restauração de backup segura, engrosso preservado | Adauto | `HISTORICO_ERROS.md` |
| 16/11/2026 (noite) | Versão `9ec0869` homologada como referência estável da Fase 1, só para continuar o desenvolvimento (não autoriza publicar). Fase 2 na branch `claude/arquemestre-fase2-selecao` | Adauto | `engenharia/FASE2_SELECAO.md` |
| 16/11/2026 (noite) | **Móvel novo do catálogo não é redimensionado para caber.** Preserva a medida do catálogo e avisa a incompatibilidade. A pessoa escolhe outro móvel, outro lugar ou autoriza o ajuste (correção na etapa de posicionamento da Fase 2) | Adauto | `engenharia/FASE2_SELECAO.md` |
| 17/11/2026 | **Identidade estável única:** uma só identificação de módulo e de peça, compartilhada entre Plano de Corte, editor, 3D e estruturas dos módulos. Sem identificações paralelas e sem índices que mudam ao apagar módulos | Adauto | Plano de Corte e estrutura paramétrica |
| 17/11/2026 | **Plano de Corte:** remover uma peça por toque prolongado de 1,5 s (clique direito no Windows), com menu, confirmação e desfazer; só sai do corte (2D/3D/projeto iguais); peças idênticas saem uma a uma; reaproveitar `S.cutOff`; projetos antigos com `S.cutOff` continuam valendo | Adauto | `editor.html` (branch `claude/arquemestre-plano-corte`) |
| 17/11/2026 | **Rodapé fora do corte (opção A):** "Incluir no plano de corte" (ligado por padrão) no rodapé escolhido ou nos do módulo. Rodapé corrido com um trecho excluído: o corte considera só os trechos que ficaram, dividindo a peça. 2D e 3D iguais | Adauto | idem |
| 17/11/2026 | **Estrutura paramétrica, travessão por dentro:** duas réguas deitadas (frente e trás) entre as laterais, comprimento = largura − 2 laterais, face de cima nivelada ao topo das laterais (sem rebaixo para dentro). Laterais inteiras, sem recorte | Adauto | estrutura paramétrica (item 7 da fila) |
| 17/11/2026 | **Travessão por cima:** duas réguas deitadas apoiadas sobre as laterais, comprimento = largura externa; laterais inteiras, sem rebaixo, com altura = altura total − espessura do travessão (a altura total do módulo não muda) | Adauto | idem |
| 17/11/2026 | **Cálculos reais e automáticos:** moldura e frontal sem somar espessura duas vezes; o app reconhece as peças ativas e desativadas e como uma interfere na outra; mudar L/A/P recalcula as peças dependentes sem mexer nos vizinhos; Plano de Corte com medidas, quantidades, materiais e espessuras reais. Testes numéricos com medidas conhecidas comparando 3D, lista e corte; não está pronto enquanto houver divergência | Adauto | idem |
| 17/11/2026 | **Salvar nos meus modelos:** usar a função que já existe, guardando as regras de montagem (opções estruturais, medidas e tipo de montagem), não só as medidas calculadas; ao reutilizar, as peças são recalculadas pelas novas dimensões | Adauto | idem |
| 17/11/2026 | **Regras do módulo · organização:** as 3 configurações uma embaixo da outra, nesta ordem: **Moldura**, **Travessão**, **Frontal**. Cada uma com ligar/desligar. No Travessão, escolher **interno (por dentro, embutido entre as laterais)** ou **externo (por cima das laterais)**. Travessão é opcional: a pessoa liga quando quiser, e desligado não gera peça. Leitura a confirmar na implementação: "interno" e "embutido" são a mesma opção (2 opções: interno/embutido · externo/por cima) | Adauto | estrutura paramétrica (item 7 da fila) |
| 21/11/2026 | **R-CANTO:** o Canto L nunca empurra, desloca, inverte, redimensiona ou reorganiza móveis existentes. Sem espaço: "Usar espaço disponível" (só se o canto adaptado continuar válido) ou "Não colocar"; sem espaço pra um canto válido, não coloca e explica. Regra de canto válido usada (derivada da construção que já existe: lado = máx(prof. + 200, cw2)): parede do fundo ≥ prof. do lado + 200 e lado ≥ prof. + 200 — **a confirmar pelo Adauto** | Adauto (regra do canto mínimo: dedução, a confirmar) | `HISTORICO_ERROS.md` (R-CANTO) |
| 21/11/2026 | **Etapa C:** segurar o móvel 2 s abre o mesmo menu dos toques (2D e Planta: menu do vão dos 2 toques; 3D: quadro de opções dos 3 toques), sem mexer no móvel. Mouse: só segurar o botão esquerdo 2 s (clique direito não faz nada) | Adauto (escolha nas perguntas de 21/11) | `HISTORICO_ERROS.md` (ETAPA C), `GESTOS_CONTROLES.md` |
| 21/11/2026 | **Menu do 3D (segurar 2 s):** girar só no móvel livre (no de parede, apagado com "Tire da parede para girar"); 2D e Planta seguem com o menu do vão; o menu do 3D substitui o quadro dos 3 toques só no segurar | Adauto (perguntas de 21/11) | `HISTORICO_ERROS.md` (ETAPA C · MENU DO 3D) |
| 21/11/2026 | **Mover no 3D (ímã):** encaixa só de costas pra parede (nada gira sozinho); só a pedra da parede; puxado > 20 mm sai da parede; ímã nos Ajustes, guardado; parede esquerda não encaixa nem solta arrastando (guardada espelhada, decisão de 18/11) | Adauto (perguntas de 21/11) | `HISTORICO_ERROS.md` (ETAPA C2) |
| 21/11/2026 (noite) | **C2 (`1a2ee00` + correções) candidata principal da próxima atualização.** Canto L: sobra mínima de 200 mm fica **provisória, sujeita à aprovação do Adauto**, sem mover outros móveis. Parede esquerda: **sem mudança nesta etapa**, o espelhamento fica registrado como pendência pra correção específica. Autorizado: build de teste da C2 no TestFlight e APK de teste separado do app de produção, depois dos testes automáticos. **Não autorizado:** App Store, Play Store, APK público, distribuição Windows | Adauto | `HISTORICO_ERROS.md` (PEDRA-LIVRE, LIVRE-PAREDE, ABERTURA-LENTA) |
| 22/11/2026 | **Parede esquerda (resposta "Só móveis novos"):** móvel criado a partir desta versão (marca `espN`) fica com o lado esquerdo à esquerda de quem olha, igual fundo e direita; na parede esquerda os dados dele ficam guardados virados (`espE`) e as contas continuam as mesmas. Nome de quem olha só na saída (plano de corte, lista, orçamento): dentro do app o nome guardado continua, porque várias contas leem o lado pelo nome. Móvel antigo não muda; aviso e botão manual "Desespelhar" (com desfazer). Encaixar/soltar no 3D liberado na esquerda só pro móvel novo. Forno e micro-ondas de verdade não espelham. iOS vai como **3.0.13** (build = número da execução do CI). Builds de teste autorizadas: TestFlight, APK de teste, Windows de teste. Publicação definitiva só depois de homologação completa, aparelho real e confirmação final | Adauto | `HISTORICO_ERROS.md` (PAREDE-ESQ-NOVO) |
| 22/11/2026 (noite) | **Prioridades:** homologar a candidata (`db35ceb`) → push da `claude/arquemestre-tamp-junta` (autorizado, sem merge nem publicação) → Junção 6 (Code 1) → correção completa das portas de canto em L pelo Code 2, em branch isolada, sem integrar antes da Junção 6; depois integrar e rodar a bateria completa. Projeto antigo só recebe medida nova com confirmação | Adauto ("Autorização e reorganização das prioridades") | `HISTORICO_ERROS.md` (CANTO-FOLHA, junção 6) |
| 22/11/2026 ~20:25 UTC | **TAMP-JUNTA (arraste):** quando o tamponamento automático sai da junta, o módulo arrastado encosta no vizinho, fechando só a folga que o tamponamento deixou; o vizinho não anda; se ele entraria em outro, fica onde soltou. Posição digitada: fica no número digitado | Adauto (pergunta direta ao Code 1: "Encosta no vizinho") | `HISTORICO_ERROS.md` (TAMP-JUNTA) |
| 22/11/2026 ~21:10 UTC | **TAMP-JUNTA (decisão final):** encostou → sai o tamponamento AUTOMÁTICO que deixou de ser necessário; separou → volta o automático no lado que ficou exposto, pela mesma regra da criação (`tampExposed`/`tampNbOf`, ajuste "tamponamento automático" ligado); manual (`tlM`/`trM`), do modelo, de módulo travado, canto, nicho, painel de TV ou livre nunca muda; vizinho imóvel; projeto antigo não muda ao abrir, só quando a pessoa mexe no módulo, com aviso na tela. Substitui a resposta das 21:05 ("ao separar não volta") | Adauto (sessão do Code 3, ~21:10; confirmado ao Code 1: "Siga o que o supervisor disse") | idem |
| 22/11/2026 ~21:40 UTC | **Espessuras do tamponamento:** só 15, 25 e 30 mm. **Não existe 35** (pedido anterior de 35 cancelado). 25 = chapa única (no corte e no 3D); 30 = duas de 15 (face + moldura de réguas) | Adauto (direto ao Code 1: "Não existe tamponamento de 35, somente 15, 25 e 30, tamponamento de 25 é chapa única"; "Tamponamento de 30 e duas de 15 ok") | `REGRAS_MARCENARIA.md`, `HISTORICO_ERROS.md` (TAMP-25-3D) |
| 23/11/2026 | **Desenvolvimento exclusivamente evolutivo (regra permanente):** nunca desativar, remover, ocultar ou prejudicar função existente para adicionar nova; preservar recursos, projetos salvos e compatibilidade; regressão completa antes de concluir; em conflito, adaptar para que as duas funcionem. Vale para móveis livres, editor 2D, câmera 3D, plano de corte e todas as etapas | Adauto ("Regra permanente e obrigatória") | `CLAUDE.md` §0 |
| 24/11/2026 | **Decisões do Adauto (via Chefe), item 1 · corte do forno e nicho do micro-ondas:** "bloquear a exclusão isolada da peça estrutural e mostrar o motivo. Remover o conjunto pode, com confirmação." Feito: o 🗑 mostra o motivo; tocar de novo em até 4 s tira o conjunto (balcão: vão livre; torre: "sem forno/micro"; torre por vãos: o vão dele) | Adauto | `aac3afb5`, `testLixeiraNoFornoMicro…` |
| 24/11/2026 | **Item 2 · rodapé e travessa frontal no 🗑:** "desativa o componente na configuração do módulo e recalcula as peças dependentes (lista, corte, 3D, orçamento)." Feito: o 🗑 = desmarcar no módulo (igual à caixinha); a travessa que segura módulo sem base de cima não sai (motivo). Substitui a regra de 17/11 ("as outras peças ficam iguais") | Adauto | `aac3afb5`, `2ee42fbc` |
| 24/11/2026 | **Item 4 · calço/caneco da dobradiça (A05):** "corrigir SÓ o 3D. Furação, medidas e DXF iguais, provado no teste." Feito: a parte do caneco que ficaria dentro da lateral, divisória ou montante que a porta cobre não é desenhada (porta fechada) | Adauto | `dcd57685`, `testDobradicaNo3DNaoEntra…` |
| 24/11/2026 | **Item 5 · perfil G (A03/85):** "rebaixo no 3D, na documentação de fabricação (lista e corte) e no DXF, respeitando as medidas já homologadas e a especificação de cada perfil … não mude a orientação do perfil." Feito pela geometria do perfil (`especificacoes/puxador-gola.md`): rebaixo do tamanho exato da parte do perfil em cada peça (ex.: travessa 440 × 37 × 1,5). Móvel novo já sai com o rebaixo; móvel de antes: aviso e "Aplicar rebaixo do perfil" | Adauto | `0976fb27` |
| 24/11/2026 | **Item 6 · porta do aéreo × fita 0,8 mm (A30/21):** "tirar a interferência mantendo as folgas reais de fabricação." Conferido: a interferência já não existe (fita recortada onde a porta cobre, `72c36d0e`/`5080d78c`); porta na posição de fabricação. Varredura: 0 de 1629 fitas dentro de porta ou frente. Sem mudança de código | Adauto | `testFitaNaoFicaDentroDaPortaOuFrenteFechadaNo3D` |
| 24/11/2026 | **Item 8 · facetado, G e GV × travessa:** "corrigir a interferência pela geometria real de cada perfil, sem desconto genérico. A varredura dos 9 puxadores × 142 modelos tem que dar 0 interseção." Feito com o mesmo rebaixo do item 5 (facetado: 300 × 10,5 × 10 na travessa); varredura: 0 | Adauto | `0976fb27`, `testRebaixoDoPerfilG…` |
| 24/11/2026 | **Item 9 · módulos curvos:** "ficam para a próxima atualização." Anotado no checklist como adiado | Adauto | `CHECKLIST_EXECUCAO.md` |
| 24/11/2026 | **Custos fixos no orçamento (pedido do Adauto + 5 garantias, via Chefe).** Feito assim (Code 2): **(a) Biblioteca × projeto:** os recorrentes ficam em `PR.cfxLib` (junto dos preços, vai no `prices.json` e no backup; o campo só aparece quando a pessoa guarda o 1º recorrente, então os preços de quem não usa ficam iguais byte a byte). Os custos do orçamento ficam no projeto (`S.cfx`), como **cópia** (nome, descrição, tipo, valor, base, visibilidade, ativo): salvam, reabrem, desfazem e duplicam com o projeto. Mudar a biblioteca não mexe em projeto existente; "↻ Atualizar com a biblioteca" só quando a pessoa manda. Motivo: o orçamento já mandado ao cliente não pode mudar sozinho; a biblioteca é só modelo. **(b) Onde entra na conta:** sempre **depois da margem de lucro** (como os 3 campos antigos); a margem dos itens não muda. `valor = r2(preço com margem + campos antigos + Σ R$ + Σ %·custo dos materiais + Σ %·preço com margem + Σ % do valor final)`. **(c) Bases do %:** custo dos materiais (`b.tot`, antes da margem), preço com a margem (`b.sale0`, antes dos custos fixos) e valor final. % do valor final fecha numa fórmula explícita: X = tudo o que vem antes; F = X / (1 − Σp) com Σp < 90%; cada custo = r2(F·p); o valor final = X + Σ deles (a soma das linhas bate ao centavo com o total). **(d) Interno × mostrar ao cliente** (padrão: interno): interno só entra embutido no valor e nunca vira linha, nome ou descrição no PDF; o link do cliente não leva nenhum custo (nem valores, como já era). **(e) PDF:** embutido (padrão) ou discriminado (os "mostrar ao cliente" viram linha e as linhas dos módulos diminuem o mesmo tanto): o total é igual nos dois e com desconto. Com "Orçamento só com o valor total" continua uma linha só. **(f) Campos antigos** (mão de obra, custo fixo, despesas extras) continuam iguais e somando. A lista não aceita um custo com o mesmo nome de um campo antigo que tem valor; "Passar para a lista deste projeto" copia o valor e desliga o campo antigo **só neste projeto** (`S.vlxOff`): nunca soma duas vezes e os outros projetos não mudam | Adauto (pedido), Code 2 (forma) | `testCustosFixos…` (3) |
| 24/11/2026 | **D23 · identidade única e persistente** (Adauto: "Garantir identidade única e persistente para cada módulo e peça, inclusive ao duplicar, salvar e reabrir projetos"; via Chefe). Feito só aditivo (Code 2). **Módulo:** `m.uid`, o mesmo campo que o Plano de Corte já usava (PC-ID). **Peça:** `m.uid|pk`, a mesma chave do corte (sem o nº de ocorrência). As chaves derivadas (`p.id` no partsOf, `b.pid` no 3D, `ids` no corte, `data-pid` na lista, `ids` no DXF) não entram no JSON: partsOf e corte ficam idênticos byte a byte. Módulo sem id ganha um ao abrir, só em memória (nada é gravado ao abrir); vai pro arquivo na próxima gravação. Id que já existe nunca é trocado. Cópia (⧉ Copiar, duplicar) e módulo vindo de "Meus modelos" ou do catálogo ganham id novo; salvar, reabrir, desfazer, refazer e histórico de versões mantêm. **Id repetido ao abrir:** antes o `stkSync` trocava sozinho o id da 2ª cópia; agora ele fica como veio, o painel avisa e o botão "Dar id novo às cópias" só troca se a pessoa mandar. Duplicar o PROJETO mantém os ids (são arquivos independentes; trocar quebraria o "tirar do corte" e as pilhas de maleiro, que usam o id) | Adauto, Code 2 | `testIdentidadeUnica…` |
| 24/11/2026 | **FUNDO-15 · fundo de MDF 15 mm** (Adauto, via Chefe: "manter 3 e 6, adicionar MDF 15 mm … por módulo e aplicar a todos os móveis do ambiente … ação explícita, com prévia e desfazer"). Feito só aditivo (Code 2). **Regra de montagem:** a de hoje, sobreposto: D = d + fundo, as medidas internas não mudam (inferior, aéreo, torre, guarda-roupa). **Canto em L:** a regra de hoje vale para qualquer espessura (medida de fora fixa, fundo do outro lado por dentro: −9 mm por dentro com 15). Mantida e enviada ao Adauto como pergunta, sem inventar. **Corte e orçamento:** sem código novo de agrupamento. O plano de corte já põe peça de mais de 9 mm na chapa da caixa (`sheetPlan`), então o fundo de 15 vai para a chapa de MDF 15 da cor/material da caixa, ao preço dela, sem a linha "chapa de fundo". Só a parte do fundo de 15 no custo de cada módulo passa a contar como caixa (`mCost`), exceto o nicho (que já tinha 15 e não pode mudar). **Avisos:** pedra que a pessoa deixou com medida própria, parede da frente e vizinho de outra parede (contorno do 3D, com portas). Mostram módulo, profundidade total, disponível e diferença. Nunca movem nem encolhem nada. A pedra encaixada nos armários acompanha a frente, que é a regra de hoje (`stFitCalc`), mostrada na prévia. **Fita:** a regra de hoje do fundo (sem fita); pergunta enviada. **Arquivo:** nenhum campo novo (só `fundoMm`, que já existia) | Adauto | `testFundo15*` (4), `tools/sondas/s46_fundo15` |
| 24/11/2026 | **ZOOM-CORTE · zoom no plano de corte** (Adauto, via Chefe; o botão de voltar ficou "Ajustar à tela"). **Onde (item 8 do pedido):** na própria chapa do plano, e o 🔍 Ampliar que já existia passa a usar o MESMO motor (`window.cutZoom`); o zoom antigo do Ampliar (largura em %) saiu, não há segundo visualizador nem segunda lógica. **Por quê:** é no plano que ficam os toques de hoje (toque → 3D, 2 toques → ✓ cortada, toque longo → menu da peça), então o zoom precisa conviver com eles ali; o Ampliar tira os toques (como antes) e só mostra grande. **Como:** só o `viewBox` do SVG muda (vetorial: texto e linhas nítidos em qualquer zoom; sem imagem); medidas, peças, sheetPlan e ordem das chapas não mudam. Pinça (2 dedos) centrada nos dedos; roda centrada no cursor (pela transformação real do SVG, `getScreenCTM`); fora da chapa, e afastando sem zoom, a roda rola a página; ＋ − "Ajustar à tela"; arrasto com 1 dedo/mouse só ampliada, limitado à chapa. Sem zoom a chapa fica `touch-action:pan-y` (1 dedo rola a página, a pinça é da chapa); ampliada, `none`. iPhone/iPad: `gesturestart/gesturechange` com preventDefault na chapa. Pinça/arrasto não viram toque (click logo depois é engolido) nem toque longo (2º dedo cancela; gesto depois do toque cancela). O zoom de cada chapa volta quando o plano se redesenha sozinho (otimizador, ✓, tirar peça) | Adauto | `testZoomNoPlanoDeCorte…`, `tools/sondas/s47_zoom_e_corte_legivel` |
| 24/11/2026 | **CORTE-LEGÍVEL · textos do plano de corte** (Adauto, via Chefe). Corrigido só no gerador compartilhado da chapa (`planHtml`: tela, Ampliar e PDF, que imprime o mesmo `#cutbody`). Primeiro as linhas verdes da fita (mesma cor, lado e significado), depois os textos, numa faixa livre da peça (contorno + fita 9 + folga 5). Cabe tudo: medida de cima, medida em pé, nome e #n. Estreita: uma linha ao longo da peça (girada se em pé), abreviando (medidas e #n primeiro). Nada legível cabe dentro (régua de 30 com fita dos 2 lados): etiqueta "#n medida" na sobra mais perto da mesma chapa, com linha tracejada até a peça. Os rótulos da furação e do recorte (forno/micro) são obstáculos pros textos da peça; o número da sobra em pé fica embaixo do deitado; a plaquinha de medida do recorte afasta 14 das bordas. Medidas, peças e plano iguais | Adauto | `testPlanoDeCorteLegivel…`, s46 (plano inteiro igual), s47 |
| 24/11/2026 | **FUNDO-15 · respostas do Adauto (via Chefe, 24/11):** 1) "Canto em L, OPÇÃO A: as medidas externas ficam fixas. Os 9 mm a mais saem por dentro. Recalcule corretamente bases, tampos, prateleiras, portas, rodapés e tamponamentos. Nunca aumente sozinho a dimensão externa do móvel." O app já fazia assim; o teste fixa os números: guarda-roupa de canto 1000 → base/tampo 985, prateleira 970, vão 420, portas 407 e 410, rodapé −9, tamponamento 590; aéreo de canto (685/670/portas 307 e 321) e balcão de canto no mesmo teste. 2) "Fita de borda, OPÇÃO A: o fundo de 15 mm fica sem fita, igual aos de 3 e 6." Sem mudança (regra pelo nome "Fundo"). 3) Fundo de 15 na mesma chapa da caixa quando material e cor são iguais, sem chapa desnecessária (contagem comparada com o otimizador). 4) Precisão no orçamento, na lista, no 2D, no 3D e no DXF. 5) Funções e projetos antigos preservados | Adauto | `testFundo15*` |
| 24/11/2026 | **FUNDO-15 × veio (ordem final do Adauto):** "respeite material, cor, espessura E SENTIDO DO VEIO. Peça com veio não pode ser girada para caber. Não force o encaixe." Na caixa amadeirada com veio, o grupo da caixa não gira (`sheetPlan`: `rot=false`) e o fundo de 15 segue isso. A contagem é a do otimizador com essa regra. **Ponto pro Adauto, não decidido por mim:** com veio, peça alta cuja largura vai no sentido do veio (fundo da torre 600×2200, do guarda-roupa 1800×2400; e as portas altas na cor 443×2300, que já ficam assim hoje) não cabe sem girar. Ela fica na lista "maior que a chapa", fora da contagem de chapas. O botão "Veio" da peça não resolve isso hoje. Falta decidir o sentido do veio dessas peças altas (ao longo da altura?) | Adauto (pergunta) | `testFundo15NaChapaDaCaixaRespeitaVeio…` |
| 24/11/2026 | **ZOOM-CORTE · nada do Ampliar antigo se perdeu (§0, Chefe):** antes o 🔍 Ampliar tinha −, %, ＋, Ajustar, ✕ e níveis de 60% a 1600% (passo 25% até 200%, 50% acima; Ajustar = 100%), com rolagem pra andar. Agora: os mesmos botões, no mesmo lugar e com os mesmos níveis, ligados ao motor novo (`cutZoom.setK`). Abaixo de 100% a chapa fica no meio. Pra andar, arrasta (o Ampliar ganhou também pinça e roda). No plano: ＋ − "Ajustar à tela" por chapa. Imprimir/PDF sempre leva a chapa inteira, mesmo ampliada, e o zoom volta depois | Chefe/Adauto | `testZoomNoPlanoDeCorte…` (níveis e impressão) |
| 25/11/2026 | **ORC-AMB · orçamento de vários ambientes** (Adauto, via Chefe: entra nesta atualização). **a) Salvamento, opção A:** fica no orçamento do app (Quote), ligado ao cliente pela chave da lista de clientes (clKey, o nome normalizado) e aos ambientes pelo p.id de cada projeto; vai no backup e no PDF; sem armazenamento novo. **b) Campo novo "sections" no Quote, nas 3 plataformas** (dependência autorizada), só acrescentando: orçamento sem ambientes abre, calcula e grava com as mesmas chaves de antes. **Um motor só:** o valor de cada ambiente é o do orçamento dele (budget/vlFin/quoteData), com o projeto aberto em memória (sem gravar, sem histórico, o projeto aberto volta igual). **Cópia congelada:** cada ambiente guarda os valores do momento; atualizar só pelo botão "Atualizar valores (prévia)". **Conta (QuoteMath, a única; o editor usa a mesma):** valor do ambiente = venda digitada ou sugerido; desconto individual (centavos) → subtotal → desconto geral (centavos). Mesmo número dourado no editor, JVM e XCTest (R$ 10.316,55): tela = PDF. **Sem repetir:** o mesmo p.id não entra duas vezes (editor e app). **Custo interno** (material, mão de obra e lucro) só na tela do editor, escondido pelo "Esconder o valor do material"; nunca no PDF nem no link do cliente. **PDF:** cada ambiente (título, móveis, acabamentos, valor); soma, descontos, subtotal e total; ou só o total com as descrições. **Achado, não mexido:** no orçamento individual com desconto, a tela do editor (base × (1 − d)) e o PDF do app (base − desconto em centavos) podem diferir 1 centavo; pergunta enviada | Adauto | `testOrcamentoAmbientes…`, `QuoteAmbientesTest` (Android e Windows), `CoreTests.testOrcamentoAmbientes*` (iOS) |
| 25/11/2026 | **LIB-COMP · liberdade de composição** (Adauto, urgente, via Chefe; entra nesta atualização). Origem: foto do Adauto no Windows, com parede de 6810, 8 módulos (5820 com tamponamento), janela de 1935×1057 e ripado no alto. Ao pôr um aéreo de 1000 acima dos balcões, o único botão era "Não colocar" (vem do B22/B23, e655aa98). **Texto da decisão:** "Aéreo acima dos balcões tem que entrar. Colisão em 3D de verdade (largura, altura, profundidade, posição real). Sobreposição intencional é permitida: se houver colisão, aviso com 'Colocar mesmo assim' e 'Cancelar'. Criar mesmo sem espaço suficiente na parede, com aviso e escolha. Posicionar, arrastar e redimensionar livremente; o encaixe automático é auxílio, nunca imposição. NUNCA mover, encolher ou mudar sozinho um móvel que já existe. 'Usar N mm' continua como opção." **Exceção ao CLAUDE.md §4 ("nada entra dentro de outra coisa"):** a sobreposição só é permitida quando a pessoa confirma ("Colocar mesmo assim" / "Aplicar mesmo assim"). O aviso de interseção da validação de peças continua avisando. **Como ficou** (bloco LIB-COMP, camada por fora; o código dos outros não foi editado): (1) móvel do catálogo sem espaço livre, ou maior que a parede (antes o confine encolhia sozinho): "Usar N mm" / "Colocar mesmo assim" / "Cancelar" (que era "Não colocar"); (2) ⧉ Copiar sem lugar: "Colocar mesmo assim" (a cópia fica à direita do original) / "Cancelar"; (3) medida digitada que entra no vizinho: "Aplicar mesmo assim" / "Cancelar" (antes era só "medida não aplicada"); (4) canto L sem espaço: "Colocar mesmo assim" / "Cancelar". Quem a pessoa confirmou leva `lvx: 1`, campo novo que só acrescenta, e o confine não o encolhe depois (traz pra dentro da parede como no arrasto). Os vizinhos voltam idênticos: a lateral dividida automática (tr/trAuto) não se aplica a quem fica por cima. Projeto sem sobreposição: nada muda (sem marca; corte, orçamento e DXF iguais). "Usar N mm" agora passa pelo caminho completo do catálogo (antes pulava as camadas de fora: identidade D23, marcas de canto e rebaixo). **Pendente com o Code 1:** arrasto no 2D e mover no 3D (ARRASTO-CONFINADO B15/45, código dele) têm que deixar a pessoa sobrepor com confirmação. |
| 25/11/2026 | **LIB-COMP · arrasto e pares confirmados** (Adauto, via Chefe). "O aviso de colisão NÃO interrompe arrasto, redimensionamento nem digitação de medida: durante o gesto, no máximo um indicador discreto; a pergunta, se for o caso, vem uma vez, ao soltar ou confirmar. Sobreposição já confirmada não gera aviso repetido para o MESMO móvel: guardar a confirmação por par (móvel × vizinho) pelo id único D23, no projeto, salvando e desfazendo junto." **Como ficou:** o encosto no vizinho durante o arrasto continua como ajuda (o ARRASTO-CONFINADO do Code 1 não mudou). Passando do encosto mais que 60% da largura do móvel (mín. 450 mm), a pessoa atravessa; puxão da parede não conta. Durante o gesto só aparece o sinal "sobreposto", sem diálogo. Ao soltar vem uma pergunta "Colocar mesmo assim" / "Cancelar" (Cancelar devolve tudo como era antes do arrasto). O par aceito fica em `lvok` (lista dos ids D23 dos vizinhos aceitos, campo novo, só acrescenta). Vai no projeto e no desfazer; vizinho aceito não empurra nem pergunta de novo, nem na medida digitada. |
| 25/11/2026 | **§12 · o app não altera sozinho o que já existe (regra permanente do Adauto, CLAUDE.md §12 no claude/chefe-controle).** A junção normal ficou respondida assim: o TAMP-JUNTA (mudar de lugar) e o autoTamp (chegada de módulo novo) continuam calculando como sempre, mas o que mudariam em módulo JÁ EXISTENTE vira SUGESTÃO. Isso vale pro vizinho e também pro próprio módulo arrastado. A sugestão aparece numa barra discreta com o botão "Ajustar tamponamento da junção", que aplica exatamente o que era feito antes (conferido contra a versão anterior). O módulo que está sendo criado continua recebendo os padrões dos Ajustes (criação). Na posição digitada, o próprio móvel editado segue como sempre; só o que mudaria nos outros vira sugestão. Enquanto há sugestão pendente, os módulos dela não se empurram (a pessoa decide pelo botão); um gesto novo troca a sugestão. O aviso "tirado da junta" não aparece quando nada foi tirado. |
| 25/11/2026 | **MENUS-POR-TIPO e PORTA-TEMPERO NO VÃO** (Adauto, via Chefe). **(1) Tabela única tipo → componentes de vão (`compatVao`):** balcão: porta-temperos, gavetas, prateleira, divisória; aéreo: prateleira, divisória; torre: gavetas, prateleira, divisória, porta-temperos; guarda-roupa/closet: cabideiro, prateleira, gavetas, sapateira, divisória. A tabela só decide a ORDEM: o compatível vem primeiro e o resto fica em "Mais opções (outros componentes)", recolhido. Nada fica inacessível (§0); qualquer componente vai em qualquer móvel. Ela serve a aba Internos do editor por vãos e o menu de 2 toques do vão: o que antes o 2 toques tirava (porta tempero e forno fora da cozinha, na torre) agora vai pra "Mais opções". **(2) Porta-temperos no editor por vãos (criação autorizada pelo Adauto):** o nó novo 'tempero' da árvore usa a MESMA função de peças do vão clássico, `tpPecas` (frente, frente de trás, costa, 2 bases, 4 réguas, 2 corrediças, folgas), extraída do partsOf sem copiar a conta. O vão clássico ficou idêntico, conferido peça a peça. O `temp()` ganhou a altura do vão como parâmetro opcional; no clássico ele mede como antes. Ao pôr o porta-temperos, a porta daquele vão fica guardada e volta quando ele sai ou é trocado. Medidas editáveis: largura da folha e profundidade. |
| 25/11/2026 | **MENUS-POR-TIPO opção (a)** (decisão do Chefe sobre o pedido do Adauto). **(1)** A ordem das abas não muda (fixa, 11 abas). Dentro de cada aba, o que combina com o tipo do móvel vem primeiro e o resto fica em "Mais opções". **(2)** Na lista "Frente do vão (gavetas, forno, tempero)" da aba Internos, Forno e Porta tempero SUMIAM fora da cozinha (por um filtro no código). Agora voltam, dentro de "Mais opções (fora da cozinha)" (§0 e §12: nada some, nada muda sozinho). **(3)** Botões grandes no celular: com tela de até 600 px, todo botão do painel tem no mínimo 44 px de altura e letra 15. Os quadros que já são grandes (modelos de porta e puxador) mantêm a letra deles. **(4)** Inventário de controles: são 44 combinações (Balcão, Aéreo, Guarda-roupa, Despenseiro × cada aba), com 1938 assinaturas conferidas. Nenhuma se perdeu, a 430 e a 1366. As únicas novas são os 2 botões que voltaram (forno e porta tempero no guarda-roupa do quarto). **(5)** Botão de enfeite no editor por vãos (pedido do Claude 3): no cabideiro e na sapateira do vão escolhido aparece "🧺 Enfeite no 3D: Pôr/Tirar". Ele usa o `decoPoe`/`decoTem` do bloco DECO-MANUAL e só aparece quando esse bloco existe. Mexe só no desenho do 3D: peças, corte e valores ficam iguais (conferido) e o desfazer volta. PNGs antes/depois de cada aba a 430 ficam em `engenharia/diagnosticos/homologacao_2026-11-24/code2/menus/abas_430/`. **(6) Correção (bateria completa, 25/11):** o menu de 2 toques do vão NÃO é mais reordenado por tipo. A ordem fica a de sempre, pelo F3: a porta no mesmo lugar em todo módulo. O que antes sumia continua em "Mais opções". A ordem por tipo vale só dentro da aba Internos do editor por vãos. |
| 25/11/2026 | **REG12-CRIACAO** (pedido explícito do Adauto, decisões do Chefe 25/11: "nunca deslocar, diminuir ou modificar automaticamente os móveis existentes para acomodar um novo"). **(1) Na causa:** na ação de criar, o `autoTamp` NÃO escreve nos módulos que já existiam (`EXI_`). O ajuste deles (tamponamento, `confineAll`, `rowJoin`/`wingJoin`) é calculado pelo `atPropoe` numa CÓPIA dos módulos: S.mods/S.m apontam pra cópia só durante a conta. Essa proposta vira a sugestão "Novo módulo: dá pra ajustar N vizinho(s) a ele" [Ajustar vizinhos ao novo módulo]. O toque escreve SÓ os campos da proposta (posição, largura e tamponamento) e um desfazer volta. O `tampExposed` pergunta "como se já estivesse" por parâmetro, sem escrever no módulo. Um espião no teste prova: nenhuma escrita nos existentes durante a criação, e o toque escreve só a proposta. **(2)** "Existente" é o que já estava no desenho quando a ação começou. O S.m (onde a pessoa mexe) e o que se cria numa mesma ação continuam como antes. **(3) §4 (decisão a):** quem escolheu o lugar do novo foi o app, então ele não nasce em cima de nada. Primeiro tira o próprio tamponamento do lado que encosta; se ainda entrar no vizinho, vai pra depois do tamponamento dele (balcão 5+900 com tamponamento direito → gaveteiro em x935). Com o toque, fica igual ao publicado. "Usar N mm": o N conta o tamponamento do vizinho no lugar e o novo cabe sem sobrepor. Se a PESSOA posicionar sobre o vizinho, vale o "Colocar mesmo assim". **(4)** Abrir um projeto salvo não mexe em nada: o `loadState` desarma o autoTamp e limpa a sugestão. A s45 dá 139 projetos com o corte igual. **(5)** Os testes antigos que esperavam o vizinho ajustado tocam na sugestão e conferem os mesmos valores. Exceção, decidida pelo Chefe: `testAereoFechamentoAteOTeto…`, passo 5, confere 1000×100 antes do toque e 1030×95 depois. O módulo de cima, posto por atribuição direta, passava 5 mm do teto, e o redesenho do toque o encaixa. |
| 25/11/2026 | **REG12-PAINEIS** (Adauto autorizou, via Chefe 25/11; achado do Claude 3). **(1)** O painel que já existia não é mais cortado nem empurrado pela parede ou pelo teto: nem ao mudar a parede ou o pé-direito, nem ao ABRIR o projeto salvo, nem ao criar um módulo. Corrigido na causa: os dois escritores, `roomClamp` e `rpClampWall` (este roda em todo desenho e era quem cortava ao abrir), pulam o painel conhecido (`RP_CONH`: o que estava no desenho no começo da ação, ou veio de abrir/desfazer), a não ser o que a pessoa está arrastando. **(2)** Se o painel passa da parede ou do teto, aparece o aviso com o painel, a medida, o que cabe e a diferença (`fgForaParede`). **(3)** O painel que ia até o teto/parede não acompanha mais sozinho quando a parede ou o pé-direito mudam (`wallFollow` calcula e não escreve): vira a sugestão "Ajustar painéis à parede", que aplica exatamente a conta de antes, num passo e com um desfazer. **(4)** Painel NOVO continua nascendo dentro do limite. Teste: `testRegra12PainelNaoEhCortadoPelaParedeNemPeloTetoNemAoAbrir`. |
| 25/11/2026 | **UNIDADE · unidade de medida mm/cm nos Ajustes** (Adauto, via Chefe). Padrão geral **mm**; a pessoa troca pra cm quando quiser (Ajustes nativos do iPhone/iPad, Android e Windows; arquivo `files/unidade.json` `{"v":1,"unidade":"cm"}`, entra no backup ZIP junto com a pasta files; o editor recebe `?un=` pela mesma ponte do `?lang=`). **Só apresentação:** internamente tudo continua em mm; projeto, `partsOf`, plano de corte, orçamento e DXF (R12, em mm; o R12 não tem `$INSUNITS`) não mudam. Em cm o número é o mm com a vírgula andando uma casa (695 → 69,5), sem ponto flutuante e sem arredondar; digitar 69,5 ou 69.5 grava 695. **Caderno:** as notas antigas ficam com a unidade delas; a **nota nova deixa de nascer em cm e passa a seguir os Ajustes (sem escolha = mm)**, por decisão do Adauto ("o padrão geral será milímetros"; "as novas devem seguir a preferência definida nos Ajustes"). A unidade fica escrita: sufixo mm/cm dentro de cada campo de medida, "Medidas em mm/cm" no desenho, unidade no cabeçalho das colunas da lista e do corte. Arquitetura pedida pelo Chefe: formatador e leitura únicos (`UN.num`/`UN.len`/`UN.parse`), chamados na origem (formatadores de medida e saída de cada desenho SVG), nunca reescrevendo texto já na tela | Adauto (via Chefe) | `editor.html` (script UNIDADE), `Units.kt`/`Units.swift` (`UnitPref`), Ajustes das 3 plataformas |

## DXF-OFF · DXF desligado por enquanto (Adauto, 26/11/2026)
- Pedido: "Desative o dxf por enquanto de todas as versões, Android Windows e iOS tbm".
- Feito no editor (mesmo arquivo nos 3 apps): `window.DXF_OFF=true` tira só os botões "⬇ DXF para CNC" (plano de corte) e "⬇ DXF do espelho (vidraçaria)".
- Não removido: `dxfPecas`, `dxfTexto`, `espDxf`, os ajustes `PR.dxf` salvos no projeto e o compartilhar nativo. Projetos não mudam.
- Religar: `window.DXF_OFF=false` (teste `testFASE5_DxfParaCnc...` confere desligado e religado).
- Novidades: as 3 menções a DXF saíram do texto.

## AUTONOMIA TOTAL (Adauto, 27/11/2026 · regra permanente)
O usuário decide; o app executa corretamente. Nenhum botão vazio, nenhuma alteração involuntária, nenhuma informação falsa, nenhuma peça fantasma, nenhuma dependência artificial entre funcionalidades, nenhuma perda de dados, nenhuma funcionalidade removida. Ver CLAUDE.md §12.
| 26/11/2026 | **ETAPA 2 · itens 6 e 8 (e 18): canto em L** (Adauto 26/11, R11/R14/R15, via Chefe). **Item 6:** na Estrutura do canto, "Travessas do canto": Como era (o de antes, sem mudança pra projeto antigo) / Embutidas por dentro (laterais inteiras, travessas entre elas) / Apoiadas em cima da lateral (laterais 1 espessura mais baixas). Quatro travessas deitadas, na ordem da R14: a de trás do lado da parede lateral passa inteira; a da frente do fundo atravessa o vão do canto até ela; a da frente do lado termina na da frente do fundo; a de trás do fundo fecha. Sem base superior; sem sobreposição no 3D. A largura (80 mm por padrão) é editável e cada travessa pode ser tirada ou posta. Régua superior EM PÉ, separada (lado A, B ou os dois): no alto da frente, atrás da porta, embaixo da travessa deitada e entre as laterais, com a largura padrão da travessa em pé dos módulos retos (70), editável. Evidência: `engenharia/diagnosticos/etapa2/code2/i6_cima_{e,d}_{emb,apo}.png` (vista de cima do 3D com a medida de cada peça). O canto direito é o espelho. **Item 8:** desenho A/B visto de cima (`cornerABSvg`, usado também no 2D pelo Claude 4), tabela pedra × armário × recuo, recuo automático (pela pedra, como antes) ou manual por lado, "Voltar ao automático". Mexe só no canto. |
| 26/11/2026 | **ETAPA 2 · itens 21 e 2: bases separadas por padrão, unir só por escolha** (Adauto 26/11; leitura da R2 confirmada pelo Chefe: "base" = rodapé/base branca embaixo dos balcões, uma por módulo). **(1)** Módulos criados separados e encostados mantêm cada um a sua base inferior, o seu rodapé, a sua travessa e a sua moldura. Nada se une sozinho, nem no projeto novo nem ao encostar, alinhar ou encaixar. **(2)** "Unir" (Estrutura do módulo de baixo, com o vizinho da esquerda ou da direita, encostado e com a mesma profundidade) junta base inferior e rodapé numa peça só até 2700 mm; passou disso, a emenda cai na junta dos módulos. "Separar" desfaz só aquela junta; desfazer e refazer funcionam. **(3)** Projeto antigo, salvo antes desta versão, com peça unida pela regra antiga: fica como estava, e o app avisa e oferece "Separar as peças" (barra de sugestão e Estrutura), com desfazer. **(4)** No L (canto + parede lateral), a mesma marca une o rodapé pela fileira do canto. O botão do canto fica para a etapa seguinte do item 2. |
| 27/11/2026 | **ETAPA 2 · itens 22, 32, 33 e 34: travessa frontal e base de cima (teto) independentes; painel não pula** (proposta aprovada pelo Chefe 27/11). **(1)** Na aba Estrutura, "Travessa frontal (régua)" e "Base de cima (teto)" são duas caixinhas separadas e combináveis. Cada uma liga ou desliga só a própria peça. **(2)** Com as duas ligadas num módulo com teto, a travessa fica em pé, atrás da porta, embaixo do teto, entre as laterais, com 70 mm (campo "Altura da travessa"). Vale também no aéreo e no armário alto: antes a caixa sumia, porque a regra "sempre tem base em cima" trocava a travessa pelo teto. **(3)** Módulo antigo com a travessa no lugar do teto: desligar a travessa tira só ela (laterais e portas não mudam). Ligar o teto põe um teto entre as laterais, atrás da travessa (profundidade − 15). **(4)** Divisória, lateral do meio ou montante cruzando a peça nova: a peça é feita em trechos entre elas, como a travessa meio a meio da lateral do meio. **(5)** Gaveta no lugar da travessa: a travessa não entra, nada muda e o app diz por quê. **(6)** Fora do alcance (ficam como eram): canto em L, módulo sem tampo (debaixo da pedra, canto, asa) e módulo sem as duas laterais. Ali a travessa é a peça que segura as laterais. **(7)** Projeto antigo e catálogo não têm as marcas novas (`travT`, `travOff`, `tetoAdd`, `tetoOff`), então ficam iguais. **(8)** O painel não pula ao tocar: o controle tocado fica no mesmo lugar da tela. A rolagem automática do navegador (scroll anchoring) foi desligada no painel. **Aberto para o Chefe:** a 🗑 da travessa antiga continua como foi decidido em 24/11 (troca pela base de cima). Se for para seguir o item 22, ela passaria a tirar só a travessa. |
## Composição da frente dos módulos de baixo (ETAPA 2 item 19, 26/11) — padrão editável, Adauto pode trocar
- **2 gavetas + 1 gavetão:** frentes na proporção 1:1:2, com o gavetão embaixo (Ajustes › Gavetas › "proporção das frentes", campo `fcGf`; cada módulo muda a dele).
- **3 gavetões:** 3 frentes iguais. **2 gavetas:** 2 frentes iguais.
- **1 gaveta + basculante:** a gaveta fica em cima, com a frente de 25% da altura do vão (Ajustes `fcGavB`; cada módulo muda o dele em `v.fcB`). Embaixo dela vai uma travessa fixa: uma prateleira na espessura da chapa, peça de verdade, onde a ferragem se apoia. A basculante vai embaixo, no sentido padrão do app; a escolha de sentido continua na aba Portas.
- **Gavetão:** é a mesma gaveta, só com a frente maior. A caixa segue a regra de hoje (`gavH` ou automática); não tem fórmula nova.
- **Livre montagem:** converte para o módulo por vãos que já existe (`rgConvert`). Se a conversão não der, só avisa.
- O app só muda o vão quando a pessoa toca na composição, e ↶ desfaz.


## Toques no módulo do 2D (ETAPA 2 item 26, Adauto 27/11, decidido pelo Chefe 28/11)
- 1 toque escolhe a peça, como antes.
- 2 toques no meio do vão, inclusive na porta ou frente, abrem o acesso rápido.
- 2 toques em peça da estrutura abrem a aba dela com o campo em destaque.
- O giro do engrosso saiu do gesto de 2 toques na lateral e foi para o botão "Girar engrosso" no painel da lateral. Nada foi removido.
- Alça de medida na borda de fora do módulo.
- Pinça e arrasto nunca contam como toque.

## Distância digitada no 2D (ETAPA 2 item 38, Adauto 27/11)
- Ao digitar a distância (esquerda, direita, teto, pedra), o app pergunta: mover o módulo (só o espaçamento) ou redimensionar (só a peça, com o outro lado parado). Cancelar não muda nada.
- Largura e altura digitadas seguem a convenção de antes (esquerda e chão parados) até o Adauto decidir.

| 27/11/2026 | **Item 13 · custos fixos na biblioteca de preços** (Adauto 26/11; Claude 5). O mesmo motor de 24/11. A biblioteca (`PR.cfxLib`) aparece também na tela de preços, junto dos materiais, com ativar/desativar. Custo em R$ tem escopo: **por ambiente** (padrão, como antes) ou **uma vez por serviço** (`esc:'srv'`): no orçamento de vários ambientes entra só no 1º ambiente da lista que tem o custo (mesmo nome); os outros ambientes não somam de novo. Custo em % não tem escopo (proporcional: somado nos ambientes dá o mesmo % do total). A linha do % mostra a base e o valor dela | Adauto (pedido), Claude 5 (forma) | `testCustosFixosNaBibliotecaDePrecos…` |
| 27/11/2026 | **Item 20 · fita manual por lado** (Adauto 26/11; Claude 5). Guardada por peça no módulo (`m.fitaMan[pk]`, o mesmo pk do corte) ou na peça avulsa do ArqueCut (`p.f`). Sem escolha = automático (`edgeSides`). Uma leitura só para plano, lista, metros de fita/orçamento e quadro do 3D | Adauto (pedido), Claude 5 (forma) | `testFitaManualPorLado…` |
| 27/11/2026 | **Item 30 · N11: plano de corte por trabalho, não por tempo** (Claude 5). Os limites de tempo do otimizador viraram limite de trabalho (peças arrumadas): `CUTK=4000` (packOnce) e `CUTK2=1500` (packMax) peças por "ms" dos limites antigos, escolhidos para nunca cortar antes do limite de tentativas nos 142 modelos (s49). Mesmo projeto = mesmo plano em qualquer máquina e carga. Custo: obra muito grande fica um pouco mais lenta (medido) | Chefe (pedido), Claude 5 | `testPlanoDeCorteNaoDependeDoRelogio…`, s49 |
| 27/11/2026 | **Item 31 · guarda sem escrever-e-desfazer** (Claude 5). As passadas de restrição trabalham numa sombra de x/b/w/h/d (mesmo objeto); o módulo só recebe o valor decidido. Mesmo resultado bit a bit (s50) | Chefe (pedido), Claude 5 | `testConfineAllRoomClampNaoEscrevem…`, s50 |
| 28/11/2026 | **Item 30 · calibração do limite de trabalho** (Chefe 28/11, "sem atraso"; Claude 5). Trabalho por tentativa = peças²/50; `CUTK=1000`, `CUTK2=400`, `CUTKT=500`; acima de 70 peças na chapa, menos tentativas (`cutCap`). Mesmo plano nos 142 modelos (s49) e tempo igual ou menor que antes do item 30 (tabela no HISTORICO) | Chefe (pedido), Claude 5 | `testPlanoDeCorteNaoDependeDoRelogio…`, s49 |
| 28/11/2026 | **ETAPA 2 · item 21/2: "Unir" manual completo** (Chefe 28/11, §0 nenhuma função some). O "Unir" da Estrutura une tudo o que antes se unia sozinho, com escolha por peça no grupo: base inferior e rodapé (ligados ao unir), travessa frontal/régua corrida e moldura corrida (marcar). Até 2700 mm; passou, divide na junta dos módulos. Separar só aquela junta; desfazer. Campo `m.uneK` no grupo `m.une`. **Encaixe no 3D:** mexe só no próprio móvel; os outros voltam exatamente como estavam antes da conferência de colisão (o tamponamento automático do vizinho nunca muda sozinho). Conferido em 7 caminhos (criar ao lado, copiar, digitar a posição, arrastar no 2D, encaixar no 3D, digitar no 3D, afastar): vizinho igual bit a bit. |

## Lateral do meio nas paredes laterais (Chefe 28/11, regra do Adauto: projeto antigo não muda sozinho)
- O módulo criado a partir de 28/11 (`latMeioW=1`) tem a mesma construção em qualquer parede (lateral inteira junto das gavetas e travessa em peças).
- O módulo de antes, numa parede lateral, segue como era. O painel avisa e oferece "Igualar ao fundo" (prévia e desfazer).
- Abrir um projeto não grava nada.
| 28/11/2026 | **TAMP-JUNTA · ponto 3 (decisão do Chefe 28/11):** o módulo ARRASTADO ou com POSIÇÃO DIGITADA mantém o tamponamento da junta. Tirar vira a sugestão "Tirar tamponamento da junta", com prévia ("módulo N: tamponamento direito sai · encosta (x …)"), aplicada num toque e com desfazer. O vizinho continua igual. Projeto antigo aberto: nada muda, nenhuma sugestão. Antes, na posição digitada, o automático do próprio módulo saía sozinho. |
| 28/11/2026 | **ETAPA 2 · item 2, canto L (dividido com o Claude 5 pelo Chefe 28/11).** **Code 2:** o "Unir" vale no canto: com o vizinho da fileira do fundo e com o 1º módulo da parede lateral (asa, que começa em `wingStart`). Botões na seção "Bases unidas" do canto e do 1º da asa: unir, separar cada junta (só ela) e desfazer. Mesma marca `m.une`/`m.uneK`; nada se une sozinho. **Claude 5:** a geometria da base atravessada no canto (qual passa inteira, o desconto da outra, 3D e corte), consumindo `unPode(canto, asa, 'base'/'rod')`. As medidas serão pedidas ao Adauto. |

| 28/11/2026 | **ITEM 2 · base atravessada (Claude 5).** Contrato com o Code 2: `m.cnPassa = {base, rod}` ('A'/'B'), gravado no módulo do canto; sem o campo, fica como sempre foi. **Canto L:** A = o fundo passa inteiro (o de sempre); B = o lado passa inteiro e o fundo encurta a profundidade dele mais o fundo. **Canto cego:** vale a interpretação do Chefe da regra de 28/11, a opção (c), e só com o "Unir". No rodapé, A = o do cego passa inteiro e o da asa vai até encostar nele; B = o da asa passa inteiro até o rodapé traseiro do cego (no recuo de trás, como todo rodapé) e o do cego encurta onde ela cruza. A BASE do cego não muda: o painel cego e a porta descem na frente dela e a régua espaçadora sai 40 mm, então qualquer base da asa entraria neles. O app diz isso, e a decisão está pendente com o Adauto. O rodapé atravessado por escolha não conta no encaixe automático do canto. |

| 28/11/2026 | **Montagem da base em TODO módulo com base (Adauto, substitui a regra por tipo e a de altura):** os 3 modelos valem para qualquer módulo com Base inferior (não aéreo, não caixa da geladeira): balcões, gabinetes, racks, cômodas, criados, escrivaninhas, penteadeiras, estantes, cantos, torres e guarda-roupas. O cliente decide; o app pode sugerir, nunca limitar nem mudar sozinho. No canto em L o (1) desce as laterais do fim até o chão. | Claude 5 |
| 28/11/2026 | **Montagem da base · 3 modelos (Adauto aprovou; mapeamento do Chefe).** Vale para móveis altos (h ≥ 1500, não aéreo, não canto, não caixa de geladeira): guarda-roupa, closet, multiuso e torres. Balcões de cozinha não mudam. Os modelos, guardados em `m.baseMod`:<br>• (1) Lateral alinhada com base = `latPiso + latFora`;<br>• (2) Lateral sobre base (fixo) = a construção de sempre, `rodMm` do módulo;<br>• (3) Lateral sobre base (auto) = o mesmo que o (2), com `rodMm` dos Ajustes na escolha ou na criação. Se o Ajuste mudar depois, aparece só a sugestão "Usar a altura dos Ajustes" (§12).<br>Os Ajustes (`PR.std.baseMod`) valem só para módulo novo; sem escolha, tudo fica como antes. No painel, a troca vale só para aquele módulo, com ↶/↷. Projeto antigo: o modelo é deduzido e nada é gravado ao abrir. `latPiso` sem `latFora` (lateral atravessando a base): aviso + botão, nada sozinho. | Claude 5 |
| 28/11/2026 | **Ímã do canto = VERSÃO B (Adauto, direto):** o encosto automático no canto entre paredes acontece só no arrasto manual (2D e 3D, ≥ 4 px), com o 🧲 Ímã dos Ajustes ligado. Encaixe preciso pelo 3D, sem sobrepor, com os tamponamentos, e só o arrastado anda. O encaixe é um passo próprio de desfazer/refazer. Criar módulo e mudar medida, porta, tamponamento ou parede só sugerem ("Encostar no canto"). Projeto aberto fica como foi salvo. A pessoa põe o módulo onde quiser. | Claude 5 |
| 28/11/2026 | **Base no canto cego (interpretação do Chefe da regra de 28/11, opção b):** a base da asa vai até a face da porta, do painel cego ou da régua espaçadora do cego (o 1º obstáculo real), sem entrar. No B ela não passa por baixo deles; fica igual ao A e o app avisa. **CANTO-NASCE (Chefe 28/11):** o módulo recém-criado não anda sozinho até encostar; o encosto vira a sugestão "Encostar no canto", com prévia e desfazer. |

## Decisões do Adauto (28/11/2026) · 5 pendências da ETAPA 2
1. Base atravessada no canto em L: o usuário escolhe qual base passa inteira (lado A ou B); a outra encurta exatamente o necessário para o encontro, sem sobreposição, respeitando a espessura. Vale para base e rodapé, inclusive no canto cego; espelhamento E/D; 2D/3D/lista/corte/orçamento.
2. Pistão da basculante: entra nas ferragens e no orçamento; quantidade e valor unitário editáveis; sem duplicidade.
3. Fita na régua de engrosso de 80 mm: disponível; o usuário escolhe borda por borda; metragem e custo corretos.
4. Divisória do canto cego: funcionamento atual (com a opção de subir até a travessa) e liberdade total de dimensão e posição, sem interferência automática.
5. Régua na parede errada: investigar sem esperar print; reproduzir criação de réguas em todas as paredes (laterais, espelhadas, cantos); corrigir a causa; provar com prints.

## Ímã do canto (Adauto 28/11/2026, decidido direto com o Claude 5) · VERSÃO B
- O ímã funciona só durante o arrasto manual (2D e 3D), com opção de ligar/desligar nos Ajustes.
- Encaixe preciso, sem sobreposição, respeitando tamponamentos; nenhum vizinho muda de posição ou dimensão.
- Criar módulos ou alterar medidas, portas, tamponamentos ou paredes: o app só sugere, nunca executa sozinho.
- Todo encaixe tem desfazer/refazer; projetos antigos ficam como foram salvos; o usuário posiciona onde quiser.
- Regra principal: o app auxilia, quem decide é o usuário. Mesmo comportamento em iPhone, iPad, Android e Windows.

## REGUA-PAREDE (item 39, 28/11) — Claude 4
- Mandar um módulo pra outra parede com o 2D na parede do lado aberto (catálogo "Módulo na lateral …" ou botões Fundo/Esquerda/Direita/Livre) vale e ele sai da vista na hora. Antes ficava na parede da vista sem aviso.
- O que é criado ou copiado na vista sem parede escolhida continua nascendo na parede da vista (como antes).
| 28/11/2026 | **Decisão do Adauto (3) · fita na régua de engrosso de 80 do tamponamento** (Code 2). Disponível borda por borda pelo "✎ lados" da lista do plano (item 20). Padrão para quem não escolher: o que o orçamento sempre cobrou, sem fita na régua; o plano agora mostra igual (antes desenhava 4 lados). Lista, linhas verdes do plano e orçamento leem a MESMA fonte, `m.fitaMan[pk da régua]`. Metragem pelo lado marcado (comprimento ou 80), na fita da cor ou branca conforme a peça. Desfazer; projeto antigo igual. **E1:** no fim do painel, quando o conteúdo de baixo diminui, um espaço no fim segura o controle tocado no lugar (antes pulava 44 px a 430). |
| 28/11/2026 | **Item 2 · decisão do Adauto (1), parte Code 2: seletor "Qual passa inteira no canto"** na seção "Bases unidas" do canto em L e do canto cego. Base e rodapé, A ou B: A = a da parede do fundo, ou a do cego; B = a da parede lateral. Campo `m.cnPassa`; a geometria é do Claude 5 (`cnPassa`/`cnPassaCego`/`cnPassaInfo`). Canto L: vale sempre; sem escolha = A, como era. Canto cego: o "Unir" agora vale com o 1º módulo da parede lateral que cruza na frente dele; o seletor aparece só com a junta unida; a base do cego fica como está, com o motivo na tela; o rodapé escolhe A/B. No módulo da asa o seletor mostra e muda a escolha do canto. Desfazer em tudo. |
| 28/11/2026 | **Canto cego · divisória de 8 cm e prateleira atrás** (Adauto 28/11, com print; resposta "Prateleira atrás"; Code 2). Marca `m.cgDivP` (mm).<br>**Divisória:** fica encostada na frente (atrás da porta/régua), com essa profundidade, inteira de baixo até em cima. O "sobe até a travessa" continua valendo.<br>**Prateleira:** inteira de lateral a lateral (vão do cego + vão da porta), logo atrás da divisória até o fundo, sem recorte. Profundidade = interna − divisória, ou a digitada (`m.cgPratD`). Mudar a divisória move a prateleira junto; a digitada fica.<br>**Alcance:** inferior, superior e torre; E e D. Módulo NOVO do catálogo nasce com 80. Projeto antigo sem a marca não muda; o painel oferece "Divisória com 8 cm" e "como era", com desfazer.<br>**Corte e fita:** divisória 620 × 80 (inferior) com fita na borda da frente; prateleira com fita na frente. |
| 06/12/2026 | **MEDIDAS-POL-EUA:** "Módulos medida EUA — só na versão em polegadas; não alterar quando não solicitado". Com a tela em polegada, o módulo NOVO que nasceria com o padrão de fábrica nasce americano no mm inteiro de baixo (§5): balcão 34 1/2" × 24" = 876 × 609, aéreo 30" × 12" = 762 × 304. Só na criação (newTpl, newMod, addWing; mkCorner via newMod); só troca o valor que É o de fábrica (820/560 · 750/350); Ajustes da pessoa diferentes do de fábrica valem; com pedra no projeto o balcão segue a pedra; torre (h ≥ 1500), largura, b, pedra, rodapé, projeto aberto, cópia, colar e duplicar não mudam; mm e cm iguais | Adauto (pedido); regra de aplicação do Claude, a confirmar pelo Chefe | `editor.html` `usNovo`, `HISTORICO_ERROS.md` |

## LED-ESTADO (Adauto 28/11, via Chefe) — Claude 4
- **Pedido:** "manter o estado visível, mas deixar clara a ação de ligar ou desligar". Vale em todo liga/desliga de LED; só o texto muda, a função não.
- **Textos:** "● Ligado · toque para desligar" / "○ Desligado · toque para ligar". Onde aparecem:
  - quadro do espelho;
  - quadro do LED no 3D (módulo, prateleira e ilha);
  - LED livre.
- **Criar › LED (todos):**
  - "● Ligados · toque para desligar todos";
  - "● N de M ligados · toque para desligar todos" quando só parte está ligada;
  - "○ Desligados · toque para ligar todos".
- **Barra do LED do ripado:** o botão continua 💡, sem mudar o layout da barra. O nome dele (title/aria-label) passa a dizer o estado e a ação, e o azul continua marcando ligado. Se o Adauto quiser o texto visível também na barra, a barra precisa crescer: fica para ele decidir.
- **Não mudou:** a luz de dentro dos eletros ("💡 Acender a luz de dentro", coifa e TV). Não é liga/desliga de LED.
- **Teste:** `testLEDESTADO_LigaDesligaMostraOEstadoEAAcaoEmTodoLugarSemMudarAFuncao`. O teste do ripado (`testLedNoRipadoAberto…`) teve a expectativa do texto atualizada, com o comentário do pedido.
- **Prints:** `evidencias/etapa2/led_estado/led_quadro_375_{antes,depois}.png`.

## MICRO-TRAVA (Adauto 28/11, via Chefe) — Claude 4
- **O que mudou:** o micro-ondas ganhou "🔓 Travar" igual ao da geladeira: quadro 2D e cadeado no cabeçalho do quadro 3D.
  - Usa o mesmo campo `f.lock` e o mesmo efeito.
  - Travado, ele não sai do lugar no arrasto 2D nem no 3D, não muda de medida, não mostra setas e os 2 toques não armam a mudança de lugar.
  - O desfazer e o refazer funcionam, e ele salva travado.
- **Avisos:** dizem o nome certo ("Micro-ondas travado"). A geladeira continua com os textos dela (`apLkNm`).
- **Outros eletros, sem trava (aguardando o Chefe):** forno, lava-louças, coifa, depurador, TV e torneira. O cooktop e a cuba são itens da pedra, com outra estrutura.
- **Teste:** `testMICROTRAVA_MicroondasTravaIgualAGeladeiraEODesfazerDestrava`. Falha no 68b49b78 (sem botão) e passa depois. A geladeira (`testGeladeiraTravada…`) passa igual.

## P04 · Desempenho e experiência, 1ª leva (Evolução profissional, Adauto 28/11) — Claude 4
Levantamento e linha de base: `engenharia/evolucao/LEVANTAMENTO_desempenho.md`.

- **CAM-CONTEXTO: a troca 2D ↔ 3D preserva a câmera.**
  - Antes, o `window.open3D` zerava yaw, pitch, zoom e posição a cada abertura.
  - Agora, no mesmo projeto (`CUR`) e no mesmo ambiente (tipo, cômodo, forma da pedra, paredes laterais e asas), o 3D volta onde estava.
  - Continuam como antes:
    - outro projeto e ambiente trocado abrem na vista inicial;
    - "Só o módulo" usa a câmera dele;
    - a perspectiva livre do 2D tem a dela e não vira a câmera do 3D;
    - ⌂ e as vistas levam à vista inicial.
  - Fica só na sessão: nada gravado no projeto.
  - Correção depois da medida (d01 antes × depois, máquina parada):
    - a 1ª versão desenhava 2 vezes ao abrir (o abrir 3D do G foi de 67 para ~200 ms) e dividia a câmera entre projetos sem nome (`CUR` vazio);
    - agora a câmera guardada só ajusta os valores (o desenho é o que o `open3D` já pede);
    - cada `loadState` fora do ↶/↷ abre outra sessão de câmera;
    - o abrir 3D voltou à faixa de antes (G 51 × 65 ms, pior caso 66 × 67).
  - Teste: `testCAMCONTEXTO_…`, que também cobre desfazer, projeto novo sem nome e no máximo 2 desenhos ao abrir.
- **ZOOM-CONTINUO: a roda e o trackpad dão zoom na medida do quanto rolaram.**
  - O fator é o passo de antes elevado a |deltaY|/100: 1 clique de mouse dá o mesmo passo de antes (2D ×1,15, 3D ×1,1 e ×0,9), e um toque leve do trackpad anda pouco.
  - Centro no cursor, como antes.
  - Limite de ±300 por evento.
  - O zoom do plano de corte (`cutZoom`) não mudou.
  - Teste: `testZOOMCONTINUO_…`.
  - Atenção para sondas: evento de roda com `deltaY:-1` agora dá um zoom mínimo. Para o mesmo degrau de antes, usar `deltaY:-100`. Isso vale para a s54, que usa −1 para os seus níveis de zoom.
- **PINCA-PV2D: a pinça da perspectiva livre do 2D dá zoom no ponto entre os dedos**, com a mesma conta da pinça do 3D. Antes o ponto olhado fugia 99 px.
  - Teste: `testPINCAPV2D_…`.

## 7.8 Medição livre (Adauto 28/11: "medir entre quaisquer dois pontos no 2D e no 3D, mostrando a distância real" e "respeitar mm/cm") — Claude 4
O Chefe aprovou os itens 1, 2 e 3 do `LEVANTAMENTO_medicao.md`. Os itens 4, 5 e 6 ficam como sugestão.
- **1. MEDIR-PECAS: a trena do desenho gruda nas peças de dentro.**
  - Além do contorno de sempre, ela usa as bordas de tudo o que está desenhado na vista: cada peça do `partsOf`, corpo do módulo, eletro, pedra, porta/janela.
  - As bordas são lidas uma vez no toque (`med2Edges`).
  - Duas camadas: primeiro o contorno (igual antes). Só sem contorno por perto entra a borda da peça. Assim, o toque no contorno continua dando o contorno; sem isso a porta, a 1,5 mm dele, ganhava (897 em vez de 900).
  - Prateleira de 15 mm: antes vinha 22–36 mm (ia para o contorno); agora dá 15 exato a 1366, 430 e 375.
- **2. Parede do lado:** conferido que JÁ funcionava. Na vista da parede lateral, módulo e eletro dela entram como os da frente: largura exata antes e depois. A minha leitura do `if(m.wing)` no levantamento estava errada. O teste agora guarda essa conta.
- **3. MEDIR-UN: a mensagem da trena (2D e 3D) sai na unidade do app** (`UN.len`), como a linha já saía. Antes dizia sempre "mm".
- A trena não grava nada no projeto.
- Teste: `testMEDIR_TrenaDoDesenhoGrudaNasPecasDeDentroNaParedeDoLadoENaUnidade`. Falha antes (prateleira e cm) e passa depois a 1366, 430×3 e 375×2.
- Família trena/medida/cota/unidade: 53/53.
## 28/11 · Rodapé contínuo da frente × base estrutural (Adauto, via Chefe · Code 2)

O pedido do Adauto: "atenção à diferença entre BASE ESTRUTURAL e RODAPÉ DE ACABAMENTO".

**O que ficou separado:**
- **Base estrutural:** é uma por módulo, mesmo com módulos encostados (item 21 e a correção da cópia unida). Não mudou.
- **Rodapé da frente** (`Rodapé (pedestal)`, o acabamento que aparece): é o único que se une sozinho, nos módulos NOVOS.
- **Peças que continuam por módulo:** rodapé traseiro, rodapés laterais, divisória do pedestal e travessas do pedestal.

**Quando o rodapé da frente se une:**
- Os módulos são novos, têm `m.rodCont` e estão encostados (≤ 1 mm, sem tamponamento no meio).
- Mesma altura (`rodMm`).
- Mesma espessura, cor e material da peça. Isso é conferido pela própria linha da lista de corte (`colId`/`colN`/`fin`).
- Mesmo recuo da frente (`rodRF`) e mesma frente (`d + fBack`).
- Os dois no chão, sem canto, sem lateral até o piso (modelo 1 de base) e sem pés de metal.
- O lado da junta não embute.
- Os módulos ficam na mesma parede: fundo, esquerda e direita contam cada uma por si.

**Peças:** até 2700 mm (`RFMAX`), cortadas NA JUNTA entre módulos e nunca no meio de um módulo.
- 3×600 dá 3 bases e 1 rodapé de 1800.
- 3×900 dá 3 bases e 1 de 2700.
- 4×900 dá 4 bases, 1 de 2700 e 1 de 900.

**Uma fonte só:**
- `rfRuns()` faz a conta dos trechos.
- `rodSkip` tira a peça da frente de cada módulo do trecho.
- A peça contínua entra em: `cutGroups` (lista e corte), `budget` (na mesma categoria, cor, e com a fita da peça) e `build` (o 1º módulo do trecho desenha a peça inteira, também nas laterais).
- Não há segunda lógica.
- Conferido: a área e a fita do orçamento são iguais às do rodapé por módulo, sem duplicar.

**Escolha da pessoa:**
- **Ajustes › "Rodapé contínuo entre módulos encostados (até 2700 mm)":** ligado por padrão. Vale para o módulo NOVO, que nasce com `rodCont` em `unMarcaNovos`. A cópia leva o `rodCont`, mas nunca a marca de união das bases.
- **No módulo** (seção Rodapé): "Separar este módulo" grava `m.rodSep`. "Separar da esquerda/direita" grava `m.rodSepE`/`m.rodSepD` nos dois lados da junta. "Juntar de novo" desfaz. Tudo com ↶.
- **Precedência:** o "Unir" manual ganha.
  - Quem está unido pelo rodapé inteiro (`moldRuns('rod')`, frente e trás) fica de fora do contínuo.
  - Grupo com `uneK.rod` desmarcado não se une no rodapé.
- **Projeto antigo** (módulo sem `rodCont`): abre bit a bit igual. Aparece o aviso "Fazer rodapé contínuo", com a prévia das peças, mais o botão e ↶ (GA).

## GIZMO-MOV3D · setas do "Movimentar" no 3D (Adauto 28/11, via Chefe · Claude 4 setas, Claude 6 núcleo)
- **Divisão:**
  - o núcleo `window.mov3d` (Claude 6) é quem grava a posição;
  - as setas (bloco GIZMO-MOV3D no 3D) só desenham e convertem o dedo em mm. Não mexem em medida nem em posição por conta própria.
- **Eixos do mundo, estilo Promob:**
  - vermelho = x (esq/dir);
  - azul = y (sobe/desce);
  - verde = z (frente/trás, + = frente).
  - Na parede lateral, quem converte pro eixo do módulo é o núcleo.
- **Precisão independente do zoom:**
  - mm = (deslocamento do dedo · eixo na tela) / |eixo na tela|² × 100, com o eixo na tela = projeção de 100 mm no centro do alvo, medida no começo do gesto;
  - inteiro em mm no arrasto (o decimal é nos campos);
  - sem ímã e sem encaixe.
- **Desfazer:**
  - `mov3dIni` tira 1 snap só no primeiro movimento de verdade (toque parado não cria passo);
  - durante o gesto, `mov3d(...,{semSnap:1,absoluto:1})` recebe o total desde a origem;
  - `mov3dFim` atualiza o 2D e a lista e devolve o aviso de colisão, que vira ambMsg sem bloquear (§12).
- **Tamanho:** 45 % da maior medida do alvo + 60 mm, limitado a 34–78 px na tela. Acompanha o zoom sem tapar o 3D.
- **Eixos alinhados:** dois eixos quase na mesma direção na tela (|cos| > 0,9) → o de depois fica com 55 % do comprimento, e o toque escolhe o traço mais perto, com a ponta como desempate.
- **Bolinhas de esticar e ✥ com o Movimentar ligado:**
  - ficam escondidas (`visibility:hidden` e sem toque), mas continuam na página, porque o Ajuste fino lê os lados delas;
  - desligou, voltam;
  - decisão a confirmar com o Adauto (Chefe avisado em 28/11).

## EXPLODIDA-3D · P10 vista explodida (Adauto 29/11, via Chefe · Claude 4)
- **Só desenho:**
  - embrulho no fim da cadeia do `build` do 3D, depois do build_hi;
  - mexe só nas caixas com nome de módulo (`n:…`) e só com o 3D aberto;
  - não toca em `S`, `partsOf`, lista, corte, orçamento nem no projeto salvo (o teste compara bit a bit com e sem).
- **Como afasta:**
  - cada peça (todas as caixas com o mesmo `pk`/`ppk`, então dobradiça e puxador vão com a porta) anda a distância do centro dela ao centro do seu módulo × o controle (0–100 %);
  - ferragem sem pk anda sozinha.
- **Parede do fundo, chão e teto:**
  - no lado em que o módulo montado encosta no limite do ambiente (até 30 mm), as peças afastadas não passam da face montada, e o módulo todo anda pro outro lado (frente/cima/baixo);
  - em x (de lado) não empurra, porque o módulo ia entrar no vizinho; assim, peça de módulo encostado na parede lateral pode ficar dentro dela.
- **Controle:**
  - "💥 Vista explodida" no "⋯ Mais" do 3D;
  - barra embaixo com régua 0–100 % e "↺ Montar";
  - fechar o 3D volta montado.
- **Edição na explodida:** as bolinhas de esticar e o ✥ somem, porque iam grudar nas peças afastadas, que não são a posição real. O toque escolhe a peça e o quadro mostra nome e medida de corte, como sempre.
- **Evidência:** `engenharia/evidencias/evolucao/p10/`.

## PALMA-NOTAS · rejeição de palma só nas Notas (Adauto, 29/11/2026; substitui a de 27/11 no editor)
- **Frase do Adauto:** "Deixe igual estava antes, sem a função da palma, somente para notas, para poder escrever com a palma em cima. No projeto deixa o máximo preciso."
- **Editor de projeto** (2D, 3D, planta, painéis): a rejeição de palma fica DESLIGADA (`window.PALMA.on = false`). Dedo e caneta funcionam sempre, sem bloqueio, encostada ou pairando, como antes do PALMA-CANETA (bc58226).
- **Notas** (caderno, folha de escrever): a rejeição continua como está. Ela é nativa e não depende do editor: `PalmGuard.kt` no Android e no Windows, `SheetCanvas.swift` no iOS.
- **Nada some:** o código do PALMA continua no editor e volta a agir se `PALMA.on` for ligado. Continuam no editor:
  - o CANETA-TOQUE (socorro do click do 2D com caneta, toque da própria caneta);
  - o PALMA-HOVER (hover não arma).
- **Testes:** `testPALMACANETA`, `testPALMAHOVER` e `testCANETATOQUE` rodam o cenário 2 vezes.
  - Com o PALMA desligado (o editor de hoje), o dedo nunca é bloqueado.
  - Com o PALMA ligado (chaves `lig_`), ficam os valores antigos, iguais aos de antes.

## PEDESTAL-PONTAS · pedestal sem ponta aberta (Adauto 29/11, via Chefe · Claude 6)
- **Frase do Adauto (29/11):** "Fechar todas as pontas abertas."
- **Origem:** fotos do tablet (apk-733). No 3D, o canto em L aparecia com "pés soltos" embaixo. Na verdade eram as pontas das réguas do pedestal, que ficava aberto na ponta do fundo e na ponta do lado. 2D, 3D e partsOf concordavam, mas o canto em L era o único da família sem as laterais do pedestal (o balcão comum e o canto cego têm "Rodapé lateral esquerdo/direito (pedestal)").
- **Decisão:** o canto em L (inferior e guarda-roupa, esquerdo e direito) ganha a mesma peça do balcão comum nas 2 pontas abertas, entre a régua da frente e a de trás, com a mesma regra (finOf → "BRANCO") e a mesma espessura:
  - "Rodapé lateral direito/esquerdo (pedestal)" na ponta do fundo;
  - "Rodapé lateral (pedestal) da ponta do lado" na ponta do lado.
- **Medida:** sai das mesmas variáveis das réguas que já existiam (D, D2, fundo, recuo do rodapé, espessura). Não há fórmula nova.
- **Projeto salvo:** ganha as peças também (decisão explícita do Adauto). O corte e o R$ de quem tem canto em L mudam.
- **Respeita a escolha da pessoa:** pedestal desligado (m.rod) ou com pés de metal → não entra. Não existe opção de tirar só uma ponta do rodapé (nem no balcão comum).
- **§11, família:** varri o catálogo inteiro (110 módulos com pedestal), o módulo vazio, as lava-louças embutidas, a ilha (que monta pelo módulo reto) e as 3 demos. As únicas pontas abertas eram as do canto em L. "Balcão/Torre com laterais até o piso" fecham pela própria lateral, que desce até o piso.
- **Teste:** `testPEDESTALPONTAS_PedestalSemPontaAbertaCantoEmLCatalogoAntigoDesfazPes`.

## ENGROSSO-SANDUÍCHE · réguas do engrosso só no tamponamento, por fora do móvel (Adauto 29/11, via Chefe · Claude 6)
- **Frase do Adauto (29/11):** "As réguas são somente no tamponamento, sem colocar régua interna dentro do móvel, mantendo a lógica de móvel real, respeitando os outros módulos. Tamponamentos são externos do móvel."
- **Origem:** foto do tablet, 3D de cima de um balcão com tamponamento esquerdo de 30. A face do tamponamento aparecia separada da lateral, com vão e topo aberto. Os dados batiam (partsOf = corte = 3D). A causa era a RÉGUA-8 (28/11): no módulo novo, a marca `m.tpSemPe` tirava as réguas em pé da frente e do fundo, que ficam no sanduíche entre a face e a lateral, por FORA do móvel. As réguas de cima e de baixo continuavam com o tamanho de quando ficavam entre as réguas em pé, e por isso o topo ficava aberto nas pontas.
- **Conferido:** sem a marca, nenhuma régua do engrosso entra no vão interno do móvel, em E/D/cima/baixo × inferior/aéreo/torre. Não existe "régua dentro do móvel" pra tirar.
- **Decisão:**
  - as 4 réguas (frente, fundo, cima, baixo) ficam sempre, fechando o sanduíche;
  - a marca `tpSemPe` não tira mais nada (vale também pros módulos criados desde 28/11, porque é correção de erro);
  - o módulo novo não ganha mais a marca;
  - o aviso e o botão "Tirar a régua de dentro / Pôr as réguas em pé de volta" saíram, porque ficariam sem função.
- **O que continua:** a peça do engrosso apagada pelo 🗑 (m.xp) sai do 3D e do corte, como antes.
- **Teste:** `testENGROSSO_SanduicheDe4ReguasPorForaENenhumaNoVaoInternoComESemAMarca`. O `testREGUA8_…` foi atualizado com comentário (pedido e data).
- **Prints antes e depois (tablet 1024×1366, dpr 2):** `engenharia/evidencias/engrosso/`.

## PRODUZIR EM QUANTIDADE (Parte B · pedido do Adauto 01/12/2026 · especificação engenharia/especificacoes/producao-e-lote.md) — Claude 4
- **Onde:** Plano de corte → "🏭 Produzir em quantidade". O quadro tem:
  - o alvo: Este móvel / Os marcados (seleção múltipla do Claude 3, `SELM_ids`) / O projeto inteiro;
  - "Vai repetir" (a lista do que entra);
  - "Quantidade total a fabricar": inteiro de 1 a 100.000, sem vírgula;
  - o resumo ("40 conjuntos · 40 balcão 900×820×560 e …": armários de medida ou espessura diferentes ficam separados);
  - "Calcular o plano do lote".
- **Sem cópias:** S.mods e o 3D não mudam. O lote é só a quantidade guardada em `S.lote = {alvo, uids, q, calc}`.
- **Peças do lote:** as linhas do `cutGroups` de hoje (cutLines/partsOf da unidade). Entra a peça cujo `src` é de um módulo escolhido; no projeto, todas. A quantidade e o `src` são multiplicados por q. Mesma chave de agrupamento, então só junta o que já é compatível (medida, material, cor, espessura, fita). Peça de conjunto, como o rodapé contínuo, entra 1 por unidade.
- **Plano do lote:** o `sheetPlan(true)` de sempre, alimentado pelos grupos do lote, com toda a demanda de uma vez e por tipo de chapa. Peças de unidades diferentes dividem a chapa: 1 conjunto = 4 chapas, 40 = 114. As peças tiradas do plano do projeto (`cutOff`) não valem para o lote.
- **Sem travar a tela:**
  - uma passada "de gravação" do sheetPlan anota quais listas ele mandaria encaixar, sem encaixar nada;
  - o `packSheets` e as 9 funções puras que ele usa rodam num Worker, com o mesmo código, as mesmas constantes (CUTK, CUTK2, CUTKT) e o mesmo PR;
  - o resultado entra no cache `SPC` com a mesma chave, e aí o sheetPlan monta o plano igual ao calculado na hora (testado: mesmo JSON).
  - Sem Worker, calcula na hora com "Calculando o lote…".
  - Medido no Chromium, 40 conjuntos: 740 ms parado → maior parada 32 ms.
- **INCOMPLETO:** peça que não cabe (`big`) ou plano com menos peças que a demanda mostra "⚠ RESULTADO INCOMPLETO" com quais e quanto.
- **Fita e ferragens:** `mCost` por módulo × q, as mesmas contas do orçamento de hoje. Só quantidade.
- **Valor em R$:** fica para a API da Parte A (Code 2), sem conta duplicada aqui. Até ela existir, o quadro não mostra R$ nem botão de aplicar (nenhum botão sem função, §12).
- **O plano do lote é só para ver:** sem os botões do plano do projeto (método, sobra, tirar peça, marcar cortada).
- **Salvar:** "Salvar a quantidade N no projeto" grava `S.lote` com o resumo do cálculo; "Tirar a quantidade" remove. Cada um é um passo do ↶/↷. `snapState`/`loadState` só levam `lote` quando existe, então projeto antigo salva igual.
- **Pendente:**
  - valor do lote (API do Code 2) e passadas do lote (Claude 5);
  - exportar plano/lista/orçamento do lote;
  - homologação em aparelho.
- **Atualização (01/12, depois do 6af2f6f9 do Claude 5 e do 0fc7a332 do Code 2):**
  - **Valor do lote** (na mesma prévia): `window.producao.calc` (Parte A, Code 2) com o plano do lote, a fita do lote (bordas tB+tC+tT × quantidade, sem perda) e as passadas da sequência do plano do lote. Elas vêm de `window.producao.passadas(plano,{refilo})` do Claude 5, guardada ao carregar, porque o objeto da Parte A é refeito depois. Mais os "Refilos do lote" informados (campo opcional).
  - **Sem preço:** "preço não cadastrado" e o total "incompleto (falta preço)", nunca R$ 0,00.
  - **Custo médio** = total ÷ quantidade, só quando completo.
  - **Conferido:** 496,00 m × 3,50 = 1.736,00.
  - **Aplicar ao orçamento:** espera o A5 do Code 2. Não aparece botão sem função.
  - **Exportar:**
    - "⬇ Lista do lote em CSV": o mesmo `csvTexto` de hoje, com as mesmas colunas, lido com as linhas do lote;
    - "🖨 PDF do lote com/sem valores": o mesmo `cutPrint` do plano, com o lote no lugar do conteúdo, que volta igual depois de imprimir.
  - **Worker indisponível ou bloqueado** (sem Worker, construtor que lança, erro do Worker): cai sozinho pro cálculo na hora, com o mesmo plano (testado nos 3 casos).
  - **Fora do lote nada muda:** hash do sheetPlan + orçamento igual com e sem o bloco do lote, em 142 projetos do catálogo + demo.


## PRODUÇÃO · Parte A: cobrança de produção (decisões do Adauto, 01/12/2026, via Chefe) — Code 2
Especificação: `engenharia/especificacoes/producao-e-lote.md`. Regra do Adauto: **"tudo à escolha do cliente"**.

1. **Chapa inteira × a cobrança de chapa de hoje** (MDF por uso, `chUso`): o cliente escolhe na prévia, com a chave "Substituir a cobrança de chapa atual (R$ X)".
   - A prévia mostra os dois totais do orçamento: substituindo e somando.
   - A escolha fica salva com o cálculo aplicado, o recalcular a mantém, e tem ↶/↷.
   - Nada é escolhido em silêncio: a chave começa desligada (somando).
   - Orçamento sem produção aplicada = igual a antes.
2. **Margem sobre a produção:** escolha do cliente.
   - Padrão em Ajustes ("Aplicar margem sobre a produção", começa NÃO); a prévia deixa trocar e a escolha fica salva com o cálculo.
   - Sem margem, a produção entra depois da margem com o valor exato (o exemplo dá R$ 675,40).
   - Com margem, entra no custo e recebe o multiplicador.
3. **Refilo:** número lançado à mão pelo cliente ("Passadas de refilo"), sem padrão automático. A sequência do Claude 5 não soma refilo.
4. **Corte de sobra** (decisão final do Chefe, 01/12, pela resposta literal do Adauto: "cliente marca, deixar tudo à escolha do cliente"):
   - Chave "Contar cortes que só separam sobra (N)", que nasce MARCADA.
   - A sequência do Claude 5 (4c0e6772) traz `cortes` = TODAS as passadas físicas, com `cortesSobra` já dentro, e `cortesPeca` = cortes − cortesSobra.
   - Marcada: n = cortes + refilo. Desmarcada: n = cortes − cortesSobra + refilo.
   - A prévia mostra os dois números. Sem conta dupla.

**Como ficou:**
- **Preços:** `PR.prod` = {chapa:{"<grupo do plano>|LxA nominal": R$}, passada, fitaM, margem}. Vai no prices.json, logo no backup. Vazio = não cadastrado ≠ 0.
- **Conta:** `window.producao.calc(demanda?)`, usada também pelo LOTE da Parte B.
  - Chapas = as do `sheetPlan`, 1 por chapa.
  - Fita = `budget().T` (tB + tC + tT, sem a perda) × R$/m.
  - Passadas = `producao.passadas(plano)` do Claude 5 (cortes [+ sobra]) + refilo, ou à mão + refilo, senão pendente.
  - Só os subtotais são arredondados em centavos.
- **Aplicado:** `S.prod.ap`, no projeto (arquivo, backup, ↶/↷). Guarda as quantidades e os preços daquele momento, as duas escolhas e o total.
  - O `budget()` lê o aplicado: substituir zera a chapa de hoje; a margem decide antes ou depois do multiplicador.
  - O `quoteData()` mostra 3 itens discriminados (chapas, passadas, colagem) e tira esse valor do item "Ferragens, acessórios, montagem e instalação", então o total não muda.
- **Mudanças:** mudar preço em Ajustes vale só pro próximo cálculo. "Recalcular produção" mostra a diferença e atualiza o mesmo aplicado, sem duplicar. Custos e itens manuais não mudam.
- **Prints:** `engenharia/especificacoes/prints-producao/` — Ajustes, prévia e orçamento com R$ 675,40, em 1366, 430 e 375.
- **Atualização (01/12, com o e914abf2 do Code 2 · A5):**
  - O contorno da função guardada saiu. As passadas do lote vêm direto de `window.producao.passadas(planoDoLote,{refilo})`, a função única do Claude 5 (§4).
  - O lote monta uma DEMANDA `{plan, fitaM, passadas, lote:{qtd, conjunto, alvo}}`. É a mesma que a Parte A recebe.
  - "💰 Aplicar o lote ao orçamento…" abre a prévia de produção do Code 2 (`producao.abrir(dem)`), que é a mesma tela do Plano de corte, com as escolhas do cliente (substituir chapa, margem). Não existe segunda tela de preço.
  - Aplicar grava o aplicado único `S.prod.ap`, com `ap.lote`. Aplicar de novo (40 → 10) troca, não duplica, e tem ↶/↷. O orçamento lê o aplicado sozinho (3 itens).
- **LOTE NO ORÇAMENTO (decisão do Adauto 01/12, pelo Chefe; Claude 4 no budget/prAuto/quoteData, Code 2 na prévia):**
  - Só com o lote APLICADO (`S.prod.ap.lote`). `window.loteAplicado()` / `loteMult(m)` / `loteMultIlha()` leem o `S.prod` na hora, sem cache (a prévia troca o `S.prod` e lê de novo). Sem lote, o `budget()` é bit a bit o de antes: hash do catálogo inteiro (142 móveis × sem produção / substituindo / somando) igual ao do 8516a933.
  - Uma lógica só, dentro do `budget()`: o custo de cada módulo (`mCost`) entra × `loteMult(m)`; as corridas (moldura, rodapé, ripado/frontal, base) × q quando algum módulo delas está no alvo; ilhas × q só com alvo "projeto"; painéis ripados (`rpC`) × q só com alvo "projeto"; tamponamento livre (geo), itens do catálogo/manuais (`catTot`), mão de obra/custo fixo/despesas (`vlExtras`, cfx) × 1.
  - A chapa segue o "substituir": substituindo, sai (vem do plano do lote, chapas cheias); somando, a chapa por uso × o fator de área de cada tipo (`loteF.B/C/F` = área com lote ÷ área × 1). As linhas do prAuto (chapa por uso e ferragens) usam os mesmos números, então somam o total.
  - Retorno do `budget()`: `b.lote = {q, alvo, conjunto, itens (×1), itensQ (×q), loteF:{B,C,F}, chapaUso1, chapaUsoQ, subst}` ou `null`; `b.T1` = o T × 1. Pra prévia do Code 2: hoje − chapa + (itensQ − itens) + produção fecha com o `vlFin`.
  - `quoteData()` (PDF e link do cliente): nota "Lote: N conjuntos (…)" e `q.lote={q, alvo, conjunto}`; com alvo parcial, "só os móveis do conjunto entram × N". O total vem do orçamento.
  - Teste: `testLOTE_OrcamentoMultiplicaItensDoConjuntoPelaQuantidade` (Balcão 2 portas ×2 no projeto, lote ×40: dobradiças 8 → 320, itens 144,40 × 40, só um móvel 4×40+4 = 164, ↶/↷, reabrir, troca de projeto). Falha no 8516a933 (sem `b.lote`) e passa agora.
  - **LED, friso e espelho (decisão do Chefe 01/12, pela regra do Adauto):** tudo o que é dos módulos do alvo × q; × 1 só custos fixos, itens manuais, módulos fora do alvo e o que não tem módulo dono.
    - LED (`lvlTot(wf)`) e friso usinado (`estUsiM(wf)`) recebem o peso do módulo (`loteMult`); sem peso é a conta de antes. O perfil de LED segue em barras de 2 m, agora pelo total do lote (300 mm × 40 = 12 m = 6 barras). Fonte: "cada" = 1 por módulo × q; "botão" = 1 por conjunto (q).
    - Espelho de parede (`S.fr`) não tem módulo dono: × q só com alvo "projeto" (o projeto inteiro é o conjunto, como ilhas e ripados); com alvo parcial fica × 1 e aparece "não multiplicado: sem módulo". O LED do espelho segue o espelho.
    - `b.lote.linhas` = lista do que entrou × q e do que ficou × 1, com o motivo, pra prévia (Code 2) mostrar. LED, friso e espelho somam no `itens`/`itensQ`.
    - Teste: `testLOTE_OrcamentoLedFrisoEEspelhoComOLote` (LED 156,00 → 3.180,00 = fita 12 m × 20 + 6 barras × 90 + 40 fontes × 60; friso 123,68 × 40; espelho × 40 no projeto e × 1 nos marcados). Falha no 76678d2f, passa agora. Sem lote, budget + prAuto + quoteData iguais ao db96087d com LED, friso, espelho e LED de espelho no projeto, e no catálogo inteiro.
    - **Risco identificado (de antes, não mexi):** as linhas de LED dos módulos (`ledPerfil`/`ledFita`/`ledFonte`/`ledUsin`) não aparecem no `prAuto`, mas o custo entra no total. Igual no db96087d.
  - **Correção da reprovação do 947e2fa8 (Code 1, 01/12):** o `budget()` passava a devolver `lote:null` e `T1` também sem lote, e o testCANTOSOMBRA compara o objeto inteiro. Agora as chaves `lote` e `T1` só existem com lote aplicado; sem lote o objeto é o de hoje (hash do JSON inteiro de budget + prAuto + quoteData igual ao db96087d nos 142 móveis do catálogo × sem produção / substituindo / somando, e num projeto com LED, friso, espelho e LED de espelho). Para a prévia: sem lote, `b.lote` é `undefined` (antes `null`).
  - **Lote ×200 sem travar e com controle (Chefe 01/12):** medição no demoScene ×200 (1.702 chapas, 31.600 peças, Chromium 4 núcleos): 54 s, quase tudo no encaixe (3 grupos de chapa: 31,1 + 20,7 + 1,2 s), passadas 0,95 s.
    - `lotePlanAsync(L, cb, {prog, lento})` devolve `{cancela, esperar, naTela}`. Um Worker por pedido do encaixe (grupo de chapa), até o nº de núcleos, todos com o MESMO `packSheets` (não mexi no encaixe); os resultados entram no cache do `sheetPlan` com a mesma chave → plano igual ao síncrono. ×200: 50,5 s → 27,9 s, plano igual, tela travada no máximo 1,2 s (o fim: lotePlan com cache + passadas).
    - Progresso "N de M tipos de chapa" no botão; "Cancelar" fecha os Workers sem gravar nada; mudar a quantidade ou o alvo cancela o que roda.
    - No limite (120 s) não cai mais sozinho no cálculo na tela: pergunta "Continuar esperando / Calcular na tela (pode travar) / Cancelar". Erro do Worker (não é o limite) continua caindo no cálculo na hora, como antes.
    - Passadas no fim pelo `producao.passadasAsync` do Claude 5 (de251e93, em fatias de ~12 ms, mesmo resultado): `lotePlan(L,null,{semValor:1})` + passadas em fatias + `loteValor` com elas. Medição (demoScene, Chromium 4 núcleos, método Máximo aproveitamento): ×40 = 342 chapas, total 1,7 s, passadas síncronas 231 ms, tela travada no máximo 73 ms; ×200 = 1.702 chapas, total 28,7 s, passadas síncronas 1,33 s, tela travada no máximo 190 ms. Demanda e valor iguais ao síncrono. Cancelar também para as passadas.
    - **Sobra no lote (defeito achado pelo Claude 5, 01/12):** o `loteValor` mandava `dem.passadas` com o n cru da sequência (cortes + refilo) e a caixa "Contar cortes que só separam sobra" era ignorada (Cômoda 4 gavetas ×10, refilo 3, desmarcada: 506 em vez de 425). Agora o lote monta o n com a mesma regra da prévia (Code 2, `passadas()`): n = cortes − (desmarcada ? cortes de sobra : 0) + refilo do lote, com cortes/sobra/contaSobra/refilo junto. Correção num lugar só (o calc do Code 2 não muda). Teste: `testLOTE_PassadasDoLoteSeguemAChaveDaSobra` (falha no 95b95bdf).
    - "Usar Cortes retos" (botão da prévia do Code 2, `producao.usarCortesRetos`): `window.loteRefaz(dem, cb)` refaz o plano do lote com o método ATUAL (o que a pessoa escolheu; o lote nunca muda o método) pelo mesmo caminho assíncrono e devolve a demanda nova pra prévia reabrir. `dem.lote` leva o `refilo` informado.
    - Teste: `testLOTE200_WorkersEmParaleloProgressoCancelarEPerguntaNoLimite` (×10: 3 Workers e 1 Worker com plano, demanda e valor iguais ao síncrono, progresso 0/3 → 3/3, cancelar, limite pergunta, Cortes retos pelo loteRefaz, quadro). Falha no d283d911.
  - **Fita do lote (erro achado pelo Code 1, 01/12):** `loteMat` arredondava a fita de cada tipo a 2 casas e o `loteValor` somava os arredondados (lote de 1 = 131,01 m × projeto 131,016 m no demoScene). Agora cada linha leva também o `exato`; a soma usa o exato e arredonda uma vez (lote de 1 = 131,02). Teste: `testLOTE_FitaDoLoteSomaExataEArredondaUmaVez` (falha no db96087d com 131,01).
  - **"Substituir a cobrança de chapa atual" nasce MARCADA no lote (decisão do Adauto 01/12, pelo Chefe):** `producao.abrir(dem)` com `dem.lote` e sem aplicado → marcada (a chapa é cobrada uma vez, pelas chapas inteiras do plano do lote). Desmarcar soma a chapa por uso × q. Aplicado existente → vale a escolha salva. Produção sem lote → desmarcada, como sempre. Teste: `testLOTE_SubstituirNasceMarcadoNoLote` (Balcão 2 portas ×40: substituindo 21.249,40 = itens 72,20 × 40 × 3 + produção do lote; desmarcado 50.656,33 = + chapa por uso 245,06 × 40 × 3). O aviso vermelho de cobrança em dobro é da prévia (Code 2).

## TRENA-MULTIMARCA · decisões do Adauto (01/12/2026, via Chefe · Claude 8)
Especificação: `especificacoes/trena-multimarca.md`.
- **D1 · Bluetooth clássico no Android.** Palavras dele: "Adicione ao Android a busca e a tentativa de conexão por Bluetooth Clássico, mantendo o BLE atual da GLM 50-27 CG. Em 'Mostrar todos', permita selecionar trenas de qualquer marca. Inclua o diagnóstico na mesma build para identificar como a GLM 50 C se comunica. Só marque um modelo como compatível depois de comparar a medida do visor com a medida recebida na folha. Entregue a build para teste no tablet e aguarde minha aprovação antes de publicar."
  - Clássico (serial RFCOMM) é um segundo transporte atrás dos mesmos perfis; o BLE da CG não mudou.
  - Perfil serial Bosch entra **não homologado**: a tela e o diagnóstico mostram o valor lido; nada vai para a folha. Homologar = mudar `homologado` no perfil depois da comparação com o visor.
  - Sem permissão nova no manifesto (as de Bluetooth já existiam para o compartilhamento de projeto).
- **D2 · "Procura de float" do parser Bosch:** fica como era, só dentro do perfil Bosch BLE. Nunca em marca desconhecida.
- **D3 · Repetida/antiga:** descarta quadro idêntico byte a byte recebido menos de 1 s depois do anterior igual, e qualquer quadro até 1,5 s depois de conectar ou reconectar. A mesma medida tirada de novo entra.
- **D4 · Envio direto:** fica como está (cai na cota/segmento selecionado), sem chave nova.
- **D5 · Windows:** continua sem conexão de trena; leva só perfis e testes.
- **D6 · Aviso da tela:** o texto antigo fica e ganha a frase "Em trenas de outras marcas e modelos, a medida deve ser conferida com o visor."
- **D7 · "Última trena":** qualquer conexão grava, com ou sem perfil (e lembra se foi BLE ou clássico).
- **D8 · Pareamento:** o app nunca pareia só por ter encontrado o aparelho. Quando a pessoa toca em Conectar e o aparelho exige pareamento, o sistema pede (com ou sem perfil). Se falhar, a mensagem manda parear nos Ajustes do aparelho.
## TIRA-FINA · tira mais fina que o disco da serra (decisão do Adauto, 01/12/2026, via Chefe · Claude 5)
- Palavras dele, sobre o caso "sobra menor que o kerf": "deixa à escolha do cliente".
- **Caixa:** "Contar tiras mais finas que o disco da serra", nasce DESMARCADA. A serra não faz esse corte; é a conta menor e não cobra a mais sem a pessoa pedir.
- **Cada estado da caixa tem o SEU mínimo** (Chefe 01/12, opção B, depois que o Code 1 reprovou a primeira versão):
  - desmarcada = mínimo sem contar a tira fina;
  - marcada = mínimo CONTANDO a tira fina desde o começo da busca (a regra antiga da peça sozinha + a correção (b)).
  - O plano de corte (disposição) não muda nunca; só o número de passadas.
  - Motivo: na 1ª versão, a caixa marcada somava as tiras da sequência mínima sem tira. Isso cobrava MAIS que o mínimo da regra escolhida em 9 chapas (Cômoda 4 gavetas 68 × 61, Gaveteiro com caixote 90 × 84, Armário baixo 2 portas 33 × 30, Rack 2p+2g 90 × 88, e +1 em outras 5). O app não pode cobrar mais que o mínimo da regra que a pessoa escolheu.
- **Retorno de `producao.passadas()`:** os totais vêm prontos, com o refilo, pras 4 combinações com a caixa "Contar cortes que só separam sobra":
  - `n` (sobra ✓, tira ✗);
  - `nSemSobra`;
  - `nComTiraFina`;
  - `nComTiraFinaSemSobra`.
  - Também `cortesComTiraFina` e `cortesSobraComTiraFina`, no total e por chapa.
  - A tira fina fica em cortes e nunca em cortesSobra: sem conta dupla.
- **A correção (b) fica sem chave:** a sobra do tamanho do kerf numa ponta sai com 1 passada pra faixa toda.
- **Tela** (prévia do Code 2, produção e lote): a caixa mostra os dois totais, "marcada: X passadas · desmarcada: Y". A escolha fica salva com o cálculo, com ↶/↷.

## Saída pra fora sem preço, custo nem margem (Adauto, 01/12/2026 · CLIENTE-CUSTO, Claude 7)
- **Decisão:** o que sai do aparelho para outra pessoa não leva preço, custo nem margem. Vale para o link do cliente ("Enviar o projeto pro cliente ver em 3D"), o Cliente 3D ao vivo e o link do cortador.
- **O cortador** recebe só o plano e a lista de corte. A quantidade do lote e as peças ×q continuam indo, porque ele precisa cortar. Não vão `S.prod` (R$ por chapa, passada e fita, total, aplicado e margem) nem o valor do lote.
- **Do marceneiro:** o projeto, o arquivo, o backup e o ↶ continuam com tudo.
- **Regra para a frente:** a lista é única, em `editor.html`:
  - `SAIDA.custo` é o que não vai: preco, vlHide, vlTot, cfx, cfxModo, vlxOff, desc e prod. O valor do lote (`lote.calc.valor`) também não vai.
  - `SAIDA.ok` é o que pode ir.
  - `saidaSemCusto(st)` é a única função que limpa. O cliente, o cortador e o ao vivo usam ela.
- **Chave nova:** o teste `testCLIENTECUSTO_` varre o código do `snapState` (a base e cada camada) e falha quando aparece uma chave que não está em nenhuma das duas listas. Quem cria a chave tem que dizer se ela pode ir pra fora.
- **Por que não uma lista positiva pura:** filtrar pela `SAIDA.ok` esconderia, sem aviso, uma chave nova que a visão do cliente precisa. A classificação obrigatória com o teste avisa nos dois casos.

## Zoom não seleciona (Adauto, 01/12/2026 · ZOOM-NAO-SELECIONA, Claude 7)
- **Decisão:** pinça e pan de 2 dedos nunca trocam a escolha.
- **Como fica:** o 1º dedo escolhe na hora, como sempre, sem atraso novo. Quando o 2º dedo chega com o 1º ainda no vidro, voltam ao que eram antes do 1º dedo:
  - o módulo, a peça (`PSEL`) e a aba do painel;
  - o painel ou prateleira (`RPSEL`), o `LAST` e o atalho `PCED`.
- **Sem o 2º dedo:** o toque único continua igual.
- **Alcance:** só toque de dedo. Caneta e mouse não mudam. A medida e a posição nunca mudam.
- **Limite conhecido:** a escolha de enfeite (`OPSEL`) e a de ilha (`ISEL`) ficam dentro de outro bloco de código e não são vistas por aqui. No 2D a pinça em cima deles não foi testada.
## ARRED · arredondamento nas telas NOVAS de produção e lote (Adauto 01/12, "Faça todos os cálculos certos", pelo Chefe) — Code 2
- **Regra única:** com produção/lote APLICADO, o valor do projeto é a SOMA DAS PARCELAS MOSTRADAS.
  - Cada parcela é arredondada ao centavo ANTES de multiplicar ou somar.
  - Toda conta "A × B = C" usa o A e o B como aparecem na tela.
  - O total é a soma das linhas mostradas, com tolerância zero.
- **Onde vale (a mesma composição, `budget().prodComp`, função `compor`):**
  - a prévia de produção/lote;
  - o orçamento APLICADO: `budget().sale` e `vlFin`, logo Valores, Calcular produção e o resumo;
  - o orçamento do cliente: `quoteData`, que alimenta o PDF e o link.
- **Parcelas (f = margem `PR.mult`):**
  - hoje = valor de hoje antes do desconto, como o orçamento antigo já mostra;
  - chapa = r2(custo da chapa de hoje) × f, mostrado "custo R$ 245,06 × 3 (margem) = −R$ 735,18 no preço final";
  - produção = Σ linhas (chapas n × preço; passadas n × preço; fita m com 2 casas × preço). Com margem, cada linha × f, e a prévia mostra "cada linha × 3";
  - lote: X = r2(itens do conjunto × f), Y = X × q ("X × q = Y"), lote = Y − X;
  - somando com lote, a chapa por uso: U1 = r2(custo × f); projeto inteiro: UQ = U1 × q; alvo parcial (fator de área): UQ = r2(chapa por uso do lote × f), mostrado sem "×".
  - **Fórmulas:** substituindo = hoje − chapa + lote + produção · somando = hoje + lote + (UQ − U1) + produção.
  - O desconto (%) vem depois, pela regra DESC-CENTAVO, e a prévia mostra "→ com desconto de d%: R$ …".
- **Orçamento ANTIGO (sem produção aplicada):** não muda um centavo.
  - O wrapper devolve o budget como veio.
  - Prova: o hash do testCANTOSOMBRA continua 8ebeed10.
- **Onde o orçamento antigo NÃO fecha à mão:** só listado, nada mudou. Varredura com preços quebrados (287,37; 2,53; 12,49…) nos 142 móveis do catálogo:
  - em 75 de 142, a soma das linhas mostradas ≠ o "Custo do material" mostrado (1 centavo; o custo é a soma sem arredondar);
  - em 97 de 142, o "Custo do material" mostrado × 3 ≠ o "Preço sugerido (× 3)" mostrado (1 centavo; o sugerido é o custo sem arredondar × 3);
  - em 142 de 142, a linha de chapa mostra "% de 1 chapa" com % inteiro e sem o preço da chapa: não dá pra conferir na calculadora;
  - Valores: a "Mão de obra e lucro" é o resto (valor − material − extras), então fecha por construção.
- **Testes:**
  - `testARRED_Parte1..3`: 142 móveis × sem/com margem × substituir/somar × lote 1/10/40 = 1.704 cenários, tolerância 0, conferindo prévia, aplicado e quoteData. Falha antes, no db74fd61; ex.: "R$ 250,14 × 10 = R$ 2.501,38".
  - Expectativas antigas que mudaram pela regra, todas com comentário datado:
    - testPRODUCAO_SubstituirTiraSoAChapa: rótulo 735,17 → "245,06 × 3 = 735,18";
    - testPRODUCAO_PreviaDoLote: tolerância 1 centavo → 0;
    - testPRODUCAO_A: metragem com 2 casas;
    - testLOTE_OrcamentoMultiplica… do Claude 4: valor = soma das parcelas.

## P02 em tela estreita: menos números da camada 📐, e o que não coube volta ao aproximar (Chefe 02/12/2026 · decisão do Chefe, sujeita ao sim do Adauto)
- **Contexto:** pedido do Adauto de 02/12 (print da parede do fundo a 375: "nomes em cima de nomes atrapalhando") e a prioridade única já decidida: módulo > posição > vãos > totais > detalhe; o mais fraco some e volta ao aproximar.
- **Efeito:** com os textos do 2D a 9 px no mínimo (TXT-MIN) e a camada a 3 px de tudo (COLADOS), cabem menos números da camada em tela estreita: 176 nas 144 cenas da P02 a 375, contra mais de 200 antes.
- **Escolha: opção A.**
  - Telas largas continuam com "mais de 200".
  - Em tela estreita (abaixo de 400 px) o piso é o medido (176), e todo número que a camada quis pôr e não coube tem de voltar ao aproximar (zoom). Nenhum some pra sempre.
  - Não conta o repetido: mesmo tipo e valor já na tela, ou o valor já escrito no 2D de hoje.
- **Rejeitada: opção B**, afrouxar a folga a 375. Voltaria a ter números encostados, que é a reclamação do Adauto.
- **Teste:** `testP02_CamadaDeCotas…`, com comentário datado.
- **Pendente:** o "sim" do Adauto.

## Lugar próprio do "N com tamponamento" na camada 📐 (Chefe 02/12/2026 · decisão do Chefe, sujeita ao sim do Adauto)
- **Contexto:** reprovação do Code 1 no 2add9461. O testP02_Referencia a 375 ficava sem a cota do tamponamento.
  - Na base 28ebcb52 ele aparecia acima da largura do módulo e o teste passava.
  - Com os textos do 2D a 9 px (TXT-MIN), a largura interna "970" do aéreo foi parar nesse lugar.
- **Decisão:** opção A, com limite.
  - O lugar próprio do tamponamento (acima da largura do módulo, com a folga de 3 px) é dele.
  - Nenhum outro número da camada ocupa esse lugar, salvo a largura do módulo. Procura outro e, sem lugar, cede e volta ao aproximar; a prova de zoom da P02 a 375 passa.
  - Fora desse lugar, a prioridade é a de sempre (vão interno > total com tamponamento).
  - A expectativa do P02_Referencia e o piso 176 não mudaram.
- **Como ficou:** o lugar fica reservado até o tamponamento ser decidido, sempre na 2ª fase. Ali ele pode fazer cederem os textos do 2D mais fracos (total/detalhe/parede), nunca número da camada.
- **Pendente:** o "sim" do Adauto.
## GUARDA-ROUPA LIVRE e MÓDULO > 2700 mm (decisões do Adauto 02/12/2026, pelo Chefe) — Claude 4
- **(A) Edição dos outros móveis: "continuar dividindo sozinho".** A divisão automática quando a pessoa aumenta um módulo pra mais de 2700 mm (modMax2700: timer de 400 ms, toast, pedaços cortados na divisória) FICA como está. **Exceção consciente ao §12**, decidida pelo Adauto em 02/12.
- **(B) Guarda-roupa livre.** Palavras dele: "Mas também permitir que o usuário aumente ou diminua ou faça módulo único, sem ser por módulos, nos guarda-roupa ok, deixar livre e ele fazer como quiser."
  - **Commit 1 · "Chave em cada móvel":** todo módulo tem a chave "Dividir sozinho ao passar de 2700 mm" (aba Módulo, seção "📏 Módulo maior que a chapa"), com ↶. Campo `m.div2700` (0 = desligada; ausente = ligada = como sempre).
  - Guarda-roupa novo do catálogo nasce com a marca `m.fam='gr'` e a chave **desligada**, gravadas na criação (mesmo passo do histórico). Família (`window.grFamilia()`): categorias quarto, dArm, dCan e dFec inteiras, e os itens com "guarda-roupa" no nome do painel e da sala (salaT).
  - Com a chave desligada, o modMax2700 não divide: passou de 2700, só o aviso "passou de 2700 mm: peças maiores que a chapa serão cortadas em 2 partes" (toast uma vez por medida e nota no painel), sem mudar nada. A regra das peças "parte ×" do plano de corte continua.
  - Projeto salvo (sem os campos) não muda ao abrir: módulo continua com a chave ligada e a divisão de sempre (§3). A marca não muda peças nem orçamento.
  - Teste: `testGRLIVRE_ChaveDividirSozinhoGuardaRoupaNasceDesligadoEAvisa` (falha no 748680c1). O `testModuloAcimaDe2700ViraContinuacaoCortandoNaDivisoria` liga a chave do guarda-roupa antes de conferir a divisão em altura (comentário datado 02/12; mesmas expectativas).
  - **Commit 2 · "Guarda-roupa 4 vãos (2 cabideiros + torre de gavetas)" nasce em 4.** Palavras dele: "Nasce dividido em 2, parte de baixo 210 de altura e maleiro 55 cm de altura"; "dividir também na largura"; "sim, 2100 + 550 = 2650"; e sobre o maleiro: "Tirar o maleiro interno".
    - No fim da cadeia do `newTpl` (depois de posicionar como sempre) e no mesmo tick: o módulo de 3200 vira os 2 de baixo pela MESMA regra da divisão automática (`modDivideL`: corte na divisória do meio → 1608 com os vãos 1+2 e 1592 com os vãos 3+4), com 2100 de altura e sem o maleiro interno (`int` t:'mal'); cabideiros 1870, nichos 350/350/340 e gavetas 830 com as medidas de hoje.
    - Em cima, 2 maleiros pelo "Maleiro (sobre o armário)" do catálogo: 1608 e 1592 × 550, no chão 2100, fundo 550 (igual ao de baixo), 2 portas com cava (criado na largura do catálogo e esticado, como a pessoa faria: criado direto em 1608, a regra de largura de porta daria 3) e os tamponamentos laterais do módulo de baixo (a coluna fica como o 3200 era).
    - Os 4 com `fam='gr'` e a chave desligada. Nenhum módulo de 3200 aparece; 1 passo no histórico (↶ = nada, ↷ = os 4); uids, peças e orçamento iguais logo depois e 1 s depois; salvar/reabrir igual. Os outros 141 modelos do catálogo: hash igual ao commit 1. Projeto salvo com o modelo antigo não muda (§3).
    - Portas (P3, palavras dele: "Opção de ficar livre; se for porta de correr fica tudo embutido, mas também opção de o usuário colocar portas de correr embaixo e portas de abrir e fechar em cima; o usuário faz como quiser"): os menus de hoje já deixam cada vão de cada um dos 4 módulos com 1 a 4 portas de abrir, sem porta, ou correr 2/3 folhas (aba Divisões/Portas do vão), cada módulo independente. Correr no módulo de baixo inteiro (atravessando a divisória) só tirando a divisória. Correr "tudo embutido" (baixo + maleiro num corpo só) hoje é o modelo de módulo único do catálogo ("Guarda-roupa porta de correr" / "de correr com torre por dentro") com a altura ajustada; juntar os módulos de baixo e de cima num só não existe (ver commit 3).
    - Teste: `testGRLIVRE_GuardaRoupa4VaosNasceEm4ComMaleiros`. Evidência: `engenharia/evidencias/gr_livre/gr4_2d_antes_depois.png` e `gr4_3d_antes_depois.png`.
  - **Commit 3 · "Dividir em módulos" e "Unir em módulo único"** (aba Módulo, seção "🧩 Guarda-roupa: módulos", só em módulo com `fam='gr'`). Nada automático: o botão abre a prévia (larguras antes/depois, vãos antes/depois, avisos) e só "Aplicar" muda; "Cancelar" e só olhar não mudam nada; cada um é 1 passo no ↶.
    - Dividir: corta logo depois da divisória mais perto do meio (pelo menos 300 mm de cada lado), pela mesma `pedaco` da divisão automática; a divisória vira a lateral do da esquerda e o da direita ganha lateral própria (o 1º vão dele perde 15 mm). O da esquerda fica com o uid.
    - Unir (com o vizinho encostado à direita, mesmo chão e mesmo tipo de módulo): a lateral do da esquerda vira divisória, a lateral esquerda do da direita sai (o 1º vão dele ganha 15 mm), vãos e conteúdo na mesma ordem, tamponamento direito do da direita. É o inverso exato do dividir (mesmas peças e vãos na ida e volta). Fica o uid do da esquerda.
    - Não une (aviso, nada muda): altura, profundidade ou espessura diferentes; canto, asa, por vãos ou continuação. Rodapé/base/moldura/travessas/fundo/tampo diferentes: aviso na prévia "fica do módulo da esquerda". Lote apontando pro da direita: aviso na prévia. Passou de 2700 depois de unir: o aviso de sempre.
    - **Decisões do Adauto (02/12, respostas à Fase 0):** (1) "Unir em módulo único" une NOS DOIS SENTIDOS: lado a lado e também na vertical (maleiro + baixo), pra permitir correr tudo embutido. (2) Maleiro de 1608 nasce com 2 portas (como o commit 2 deixou).
    - **Unir na vertical** (botão "Unir em módulo único · maleiro + baixo", do módulo de baixo ou do maleiro): maleiro aéreo sentado em cima do de baixo (mesma posição e largura ±1 mm, profundidade e espessura iguais, maleiro sem divisória) → um módulo só com a soma das alturas (2100 + 550 = 2650), uid do de baixo. O maleiro vira o maleiro interno de cada vão (a mesma peça `t:'mal'` do catálogo, prateleira na altura da junta) e a frente de cada vão é a de baixo, indo até em cima: porta de abrir inteira (2550, cabe na chapa) ou porta de correr na altura toda (correr tudo embutido). Prévia avisa: as portas do maleiro saem, o que estava dentro do maleiro sai, as divisórias de baixo sobem até o teto, moldura/tampo diferentes ficam do de baixo, lote apontando pro maleiro. 1 passo no ↶/↷. Não une (aviso): largura, profundidade ou espessura diferentes, maleiro com divisória, canto/asa/por vãos/empilhado/continuação.
    - Fica pra depois: dividir na vertical (separar o maleiro de volta: hoje o ↶ desfaz); unir 3 ou mais de uma vez; escolher a divisória do corte.
    - Teste: `testGRLIVRE_UnirNaVerticalMaleiroEBaixoCorrerTudoEmbutido`.
    - Teste: `testGRLIVRE_DividirEUnirGuardaRoupaComPreviaEDesfazer`. Evidência: `engenharia/evidencias/gr_livre/gr_unir_previa_1366.png`.
  - **Chave "Dividir sozinho ao passar de 2700 mm" com efeito visível (decisão do Chefe 02/12, sujeita ao sim do Adauto):** a chave fica sempre ativa em todo móvel (não desabilita: a pessoa pode desligar antes de aumentar — §12 e a "chave em cada móvel" dele). Ao tocar, o valor é gravado no módulo (`m.div2700`, entra no projeto salvo e no ↶ em 1 passo) e a linha de estado embaixo muda na hora: ligada "Este móvel divide sozinho se passar de 2700 mm (hoje N mm)."; desligada "Este móvel fica inteiro mesmo passando de 2700 mm; o app só avisa." (+ o aviso vermelho quando passou). A seção só aparece no tipo de móvel que a divisão automática sabe dividir (`podeTipo`: sem canto, sem parede lateral, sem "por vãos", sem empilhado, sem vão especial); nos outros ela não teria efeito e não é mostrada (o botão vazio é proibido pelo §12).
  - **Critério do teste para essa chave (decisão do Chefe, 02/12/2026, sujeita ao sim do Adauto):** no testOpcaoMarcadaSempreMudaAlgumaCoisa, `sig(m)` (peças/corte/custo) continua valendo para toda opção. Só a chave `data-d27` (lista nominal de 1 item: "decisão gravada de efeito condicionado") troca o "mudou na hora" por uma prova mais forte, as 3 juntas: (1) o valor fica gravado, sobrevive a salvar/reabrir e ocupa 1 passo do ↶; (2) o texto de estado muda na hora; (3) efeito real: o mesmo módulo levado além de 2700 divide com a chave ligada e fica 1 módulo com aviso com ela desligada. Se qualquer uma falhar, a chave entra em `R.falsas` como hoje. Nenhuma outra opção ganha esse caminho; outro caso vai para o Chefe.

## 2 toques abrem o menu na hora (Adauto, 01/12/2026 · 2TOQUES-NA-HORA, Claude 7)
- **Decisão:** os 2 toques abrem o menu assim que a pessoa solta o 2º toque. Antes havia um `setTimeout` de 330 ms esperando o 3º/4º toque, e o menu aparecia ~335 ms depois.
- **3º e 4º toque:** se o 3º toque vier logo em seguida (até `SEL.dt` ms e `SEL.dd` px), o menu fecha sozinho. 4 toques travam o módulo com aviso, igual a antes. 3 toques não fazem nada além de fechar o que o 2º abriu.
- **Onde vale:** menu do vão (vmenu), atalho do puxador/eletro e da alça da divisória (`pcEdOpen`), prateleira livre (`pratEdit`) e vão de cima até o teto (`topGap`). Nesses atalhos, o 3º toque devolve a escolha, a aba e a peça como estavam.
- **Proteções:**
  - o click que o navegador manda depois de soltar o 2º toque não aciona item do menu que acabou de abrir embaixo do dedo. Só é barrado o click do mesmo ponto, sem nenhum toque novo depois da abertura;
  - clique de teclado ou acessibilidade passa;
  - o 3º toque que cai no menu fecha o menu e segue pro desenho, então conta e arrasta como se o menu não estivesse ali.

## Travados do ✏️ Editar peça: liberar tudo com aviso (Adauto 02/12/2026, pelo Chefe: "Cliente escolhe e veja de acordo com o que já pedi") — Claude 5
- Vale o §12: toda peça de corte editável. Fora do padrão = aviso técnico, sem bloquear e sem pergunta.
- **Tamponamento (item 1):** a espessura escolhida no quadro grava o campo do módulo daquele lado (`tlW`/`trW`/`tbW`), o mesmo dos botões 15/25/30. Assim a construção (engrosso = face + réguas) continua a de sempre.
  - O `sanM` deixou de trocar valor fora de 15/25/30 por 30: aceita de 3 a 200, com aviso na edição.
  - Decidido sem perguntar, porque não envolve perda de dado: valor que antes virava 30 calado agora fica o que a pessoa escolheu.
- **Espessura por peça (itens 2 e 3):** `m.pe[pk] = {v, a, t0}`. O material da peça (`p.mat`) vai pra chapa dessa espessura na lista, no corte e no orçamento. A peça cresce pra FORA do móvel (a face de dentro fica, pra não entrar no que está dentro). Sem chapa cadastrada da espessura: aviso.
- **Cabideiro (item 4):** ferragem com tubo oblongo de 50 × 32. Alt./Prof. livres no 3D, com aviso de ferragem fora da medida; posição pelo ✥ Movimentar. **Sapateira inclinada:** a Alt. é a subida, e muda o ângulo; o corte da prateleira (320) não muda, e o aviso diz.
- **Caixa de gaveta (item 5, opção b):** "Caixa inteira" continua o padrão. "Só esta peça" grava `m.pg[pk]`, separado do `m.po` da caixa. Corrediça incompatível = aviso.
- **Pé de metal (item 6):** lado e altura são do móvel (`m.pes.l`, `m.rodMm`). Editar pelo quadro de um pé muda todos os pés daquele móvel, com aviso. Não criei medida por pé, porque a lista de ferragens agrupa por medida do móvel. Lado aceito de 5 a 400; fora de 15–150, aviso. **Corte/nicho do forno e corrediça visual:** não são peça de corte; ficam com o aviso de onde mudar.

## Planta 2D · item 7, passo 1: captura armada da trena e painel "Medidas da parede" (Adauto 03/12/2026, pelo Chefe) — Claude 8
- **Captura armada (`window.trenaCap`):** "Medir com trena" ao lado de um campo abre um pedido com destino `{roomId?, wallId, campo}`. A leitura (`window.arqueLaser(mm)`, 0,1 mm) vai só pra esse destino e o pedido acaba. Encerram o pedido: outro pedido, trocar de campo, trocar de parede, Cancelar, fechar o painel, abrir/desfazer/refazer projeto, travar a obra, sair do app. Leitura inválida (zero) não preenche e o pedido continua.
- **Leitura sem pedido com o painel aberto:** não preenche nada (nem o painel, nem o campo tocado antes) e avisa. **Painel fechado:** a trena continua como sempre (campo tocado nos últimos 3 min, senão o quadro "Escolha onde ela vai"). Nada foi tirado.
- **Painel:** botão "📐 Medidas" na faixa da parede (fundo, esquerda, direita). Comprimento, Altura, Espessura com decimal na unidade do projeto. Os campos ficam em `[data-unmm]` e sem `data-k`/`data-calc`: nem o conversor de unidade nem a trena-no-campo-tocado mexem neles.
- **Uma fonte só:** fundo = `S.W` / `S.H` / `S.wall.F.t`; lateral = `S.wall.L|R.len / h0 / t` (os mesmos campos da Edição ambiente 3D, lidos por `wallCfg`). Sempre no projeto real: com a vista de uma lateral aberta, o painel passa pelo `__wvCanon`/`__wvTo`.
- **Prévia (corrigida depois da reprovação do Code 2, 03/12/2026):** o rascunho entra no projeto de forma provisória, pra vista frontal, planta e 3D (se estiver aberto; o painel não abre o 3D) desenharem em escala real. **A prévia só é dona das chaves que ela escreveu** (`S.W`, `S.H` e as chaves de `S.wall` que mexeu, guardadas uma a uma em `P.ops`). Enquanto ela existe, `snapState` devolve o projeto REAL com só essas chaves no valor de antes: salvar, salvar automático, backup e histórico guardam normalmente o que a pessoa editar com o painel aberto (mover, criar, apagar, medir módulo), e o desfazer dessas edições funciona. Cancelar e Aplicar desfazem só as chaves da prévia; nunca recarregam o projeto inteiro. Aplicar corta o passo do histórico e grava: um desfazer devolve só a parede.
  - **Erro da primeira versão (855c8d01):** `snapState` devolvia o projeto inteiro de quando a prévia começou e Aplicar/Cancelar faziam `loadState` dele; como o painel não trava o resto do app, qualquer edição feita com a prévia aberta era desfeita calada e não era salva. Teste: `testPLANTATRENA_EditarOProjetoComAPreviaAberta…` (falha no 855c8d01 com "EDIÇÃO PERDIDA").
- **Decisão A (Chefe):** altura do fundo mexe só no fundo. Como as laterais sem altura própria tiram a delas do pé-direito, ao aplicar no fundo a altura de hoje de cada lateral fica gravada nela (`h0`); o painel diz "As laterais continuam com N". Projeto que não usa o painel não ganha campo novo.
- **Decisão B:** parede com caimento: o campo Altura é a ponta esquerda (`h0`); a outra ponta aparece no painel e não é mexida.
- **Decisão C:** o décimo (0,1 mm) fica gravado só quando vem pelo painel novo. A vista da lateral mostra o inteiro (ela sempre arredondou) e não regrava; a Edição ambiente 3D abre e fecha sem regravar. Quem digitar nessa parede pela Edição 3D continua gravando inteiro, como sempre.
- **Decisão D:** a "prévia na planta" do painel é um desenho próprio (hoje em cinza tracejado × prévia em azul) com as medidas; o 3D redesenha se já estiver aberto.
- **Ponta fixa:** fundo = ponta esquerda; lateral = canto com o fundo. Móveis, portas e janelas não mudam de medida nem de lugar; o que passar da parede nova aparece listado (avisos de sempre: `fgConflitos` + `fgForaParede`) e o botão vira "Aplicar mesmo assim".
- **Limites (os da Edição 3D onde ela tem):** fundo 1000–12000 de comprimento e 1800–4500 de altura; lateral 300–12000 e 300–4500; espessura 10–600. Fora disso: aviso no campo e o valor não entra na prévia.
- **Trava da obra:** campos só leitura, "Medir com trena" e "Aplicar" recusam com o aviso de sempre; travar com pedido aberto encerra o pedido.
- **Fica pro passo 2 (depende da base de cômodos):** nome do cômodo no destino, "Aplicar ao cômodo", Largura/Profundidade/Pé-direito do cômodo, parede compartilhada.

## PLANTA-11/12 · decisões C e E (Adauto, 03/12/2026 por volta de 21:30 UTC, repassadas pelo Chefe)
Palavras do Adauto, respondendo às duas dúvidas (C e E): **"1 e 2 livre escolha do cliente"**.

**C · Rotacionar um módulo preso à parede**
- O botão Rotacionar aparece também no módulo preso à parede, com TODAS as opções: 90°, −90°, 180°, livre e ângulo digitado.
- O 180° também está incluído. Complemento do Chefe: "nenhum atalho fica de fora".
- Girar solta o módulo no MESMO lugar, de costas pra parede (o `solta` de sempre), e gira em volta do centro dele.
- A prévia diz isso claramente: "sai da parede X e fica solto em x … · z …". No 180° acrescenta "de frente pra parede".
- Só grava no Aplicar. Cancelar deixa o módulo na parede como era. O ↶ desfaz num passo.
- Nada é bloqueado: se o giro entra na parede ou em outro móvel, a prévia avisa quanto, e o Aplicar grava mesmo assim (§12).
- Nada é automático, e os vizinhos ficam intocados.

**E · Prévia ao inserir módulo pelo catálogo**
- Vira escolha do cliente nos Ajustes (seção Alturas e medidas): "Inserir módulo pelo catálogo".
- Opções: **Inserir direto** (padrão, igual a sempre; evolutivo), **Mostrar prévia antes de inserir**, **Prévia só na planta da casa** (vale quando `window.PLANTA_CASA` estiver ligado).
- Gravado em `PR.std.insPrevia`. O `PR.insPrevia` continua aceito.
- Os textos têm chave em inglês e espanhol.
## PLANTA-BASE · E1 leitura (Adauto 03/12/2026 "Desenhar planta 2D"; proposta `engenharia/PROPOSTA_PLANTA_BASE.md`, OK do Chefe 03/12)
- Botão azul "Desenhar planta 2D" logo abaixo do título da seção Ambiente. A tela segue a 2ª imagem: faixa com "− Minimizar" e "→ Abrir 3D", área azul-marinho vista de cima, paredes brancas.
- A tela mostra o que o projeto já tem: paredes de hoje F/L/R, paredes novas S.xw, portas com folha e arco, janelas, colunas, ilhas/muretas e os móveis pelas caixas do 3D.
- Navegação: cômodo (seletor) e parede (toque na planta, atalhos Em cima/Esquerda/Direita/Embaixo pela orientação da planta). "Trabalhar nesta parede" abre a vista frontal das paredes de hoje pelo wvGo.
- **Só leitura:** cômodo e parede ativos ficam em `window.PLNAV`, fora do projeto e do histórico. Abrir, olhar, trocar e minimizar deixam o projeto igual byte a byte (teste com 15 projetos variados).
- Aberta de dentro da vista lateral, volta pra vista do fundo antes de ler (achado do Code 2: o toView troca S.wall e esvazia S.xw).
- A barra "+ Parede/+ Porta/+ Janela/+ Cômodo/+ Mais" entra na E2: sem botão sem função (§12).
- Padrões do Chefe enquanto o Adauto não responde, fáceis de trocar: projeto antigo = 1 cômodo implícito com o nome do ambiente (não fecha sozinho); paredes de hoje editam pelos caminhos atuais; catálogo como hoje; coordenada negativa permitida.
- API de leitura (window): planWalls, planFaces, faceFrame, planRooms, planRoomAt, planHit, planLado, planNav, planNavAtual (+ PLANTA.abre/fecha/desenha).

## PLANTA-BASE · E2 desenhar paredes e cômodos (Adauto 03/12/2026 itens 2 e 8; OK do Chefe 03/12)
- **+ Parede:** toque no começo e no fim, com prévia em azul e uma bolinha em cada ponta. Antes de confirmar, dá pra digitar comprimento, altura, espessura e ângulo.
  - Encaixe sugerido, mostrado antes de aplicar: ponta de outra parede ou linha de outra parede (T), até 22 px do dedo (150 a 300 mm). Sem encaixe, ângulo a menos de 4° de um múltiplo de 45° alinha.
  - "Sem encaixe" usa o ponto tocado.
  - Cria a mesma S.xw da "✏ Nova parede" do 3D (`{id,a,b,t}` pelo mesmo nid; `h0/h1` só se a altura for diferente do pé-direito).
- **+ Cômodo:** toque dentro de um contorno fechado. O contorno sai das linhas das paredes, divididas nos cruzamentos e nos T. Nome sugerido "<categoria> N" e categoria pelos botões de ambiente.
  - Grava em `S.wall.plan.rooms`: `{id:'C'+n, nome, cat, faces, pt}`. O ponto de dentro recalcula o contorno das paredes: uma fonte só.
  - Parede compartilhada = 1 parede com uma face pra cada cômodo (`X2:+` / `X2:-`).
  - O lado de fora das paredes de hoje (F/L/R) não vira cômodo nesta entrega (avisa).
- Cada confirmação é 1 passo do ↶. Cancelar a prévia não toca no projeto.
- O cômodo do projeto de hoje (implícito) continua no seletor enquanto as paredes dele não estão num cômodo gravado.
- **Obra travada:** parede nova é recusada com aviso. O `obraFix` deixa o `S.wall.plan` (nomes/contornos de cômodo, não é medida) fora da comparação e da restauração. Antes, o cômodo criado com a obra travada sumia no próximo desenho (achado do Code 2). Trava antiga sem plan compara igual.
- **Barra:** "+ Parede" e "+ Cômodo". "+ Porta"/"+ Janela" aparecem quando `window.planPortaFluxo(tipo,{nav})` existir (Claude 3). "+ Mais" aparece quando `window.planMaisFluxo({nav})` existir (E2b). Sem botão sem função.
- **API nova (window):**
  - `planAddWall(a,b,{t,h})` → 'X<id>';
  - `planAddRoom(pt,nome,cat)` → `{id}` ou `{erro}`;
  - `planLoop(pt)` → `{poly,faces,fora}`;
  - `planEncaixe(p,tol)`;
  - `planSegs()` (paredes com os vãos, pra visita);
  - `planOpLabel(paredeId,lado)` (nome do cômodo daquele lado).
- **Pendências:** piso por cômodo e enquadramento da casa no 3D (hoje a câmera enquadra o cômodo de hoje); unidade cm nos campos novos não testada.

## PLANTA-BASE · E2b "+ Mais": Mureta, Ilha, Coluna (Adauto 03/12/2026 item 8; Chefe 03/12: reusar islNew/addcol)
- Na planta, "+ Mais" abre Mureta (toque no começo e no fim), Ilha e Coluna (1 toque). Prévia com as distâncias até as paredes mais perto (esquerda, direita, cima, baixo, quando há parede), medidas digitáveis e confirmar. Cancelar não muda nada.
- Cria o MESMO elemento da Edição ambiente 3D:
  - mureta/ilha = `islNew('mur'|'ilha')` em S.isl;
  - coluna = o mesmo S.geo do "addcol" (`{id,x,z,w,d,b,h,c,col:1}`).
  - Editar continua no 3D como sempre. 1 passo do ↶ cada.
- S.isl só gira 0°/90° (formato de hoje): a mureta deita no eixo mais perto do traço e a ilha tem 0°/90°. O giro livre fica com a frente "mover/rotacionar" (Claude 6).
- Obra travada: mureta e coluna (obra) são recusadas com aviso; a ilha (móvel) entra.
- A Porta/Janela da barra continua com o fluxo do Claude 3 (`window.planPortaFluxo`).

## PLANTA-BASE · E3 vista frontal de parede nova e módulo na face (Adauto 03/12/2026 itens 3, 4 e 6; proposta (d), OK do Chefe 03/12)
- Vista frontal de qualquer face de parede nova (`'X<n>:+'`/`'X<n>:-'`) pelo MESMO mecanismo das laterais: `wvGo`/`toView`/`toCanon`/`WV`/faixa `#wvbar`/embrulhos do `snapState`, `loadState` e `open3D`.
  - Só o referencial muda: `faceFrame` da planta (`p0` = ponta da esquerda de quem olha, `u` esquerda→direita, `n` pra fora da face).
  - 'e'/'d' seguem o caminho de sempre: nenhuma linha deles mudou. Família de troca de parede (136 testes) ok em 1366/375.
- **Módulo da face** = móvel livre de hoje (`wing:'L'`, `lx`/`lz`/`rot` reais; o 3D já desenha com `lvX`) + `m.face`.
  - Na vista ele é módulo de fundo com `x` ao longo da face.
  - Na volta, `lx`/`lz`/`rot` só são recalculados se o `x` mudou na vista: sem deriva no vaivém e byte a byte sem mexer.
  - Inserido na vista = vai pra essa face. Mandado de propósito pra outra parede (botões de hoje) = vai pra lá.
- **Aberturas** = as da própria parede (`w.ops`), as mesmas pras duas faces. Na vista entram com `x` de quem olha (do outro lado: L − x − w) e voltam pra `w.ops`. Parede sem a chave `ops` continua sem ela.
- **Painel, pedra e objeto/eletro** postos numa face nova ficam guardados na própria parede (`w.fv[face]`), que o app publicado preserva. **Pendente:** ainda não aparecem no 3D.
- Durante a vista de face nova o `S.wall.plan` fica legível (nome do cômodo na faixa). A volta restaura o `S.wall` inteiro.
- Mudar `S.W`/`S.H` dentro da vista de face nova não muda a parede (comprimento/altura de parede nova: planta ou "Medidas da parede").
- **Entradas:**
  - planta, "Trabalhar nesta parede" (agora também nas paredes novas);
  - 3D, 2 toques numa parede nova na Edição ambiente 3D: escolhe a face do lado da câmera e abre ao fechar o 3D (mesmo `WVNEXT` das laterais).

## PLANTA-BASE · 3D da casa desenhada e parecer do Code 2 (04/12/2026)
- **Piso de cada cômodo desenhado no 3D:** o contorno das paredes dele (`planLoop(pt)`), com a mesma `BH` do piso de hoje.
- **Enquadramento:** com cômodo desenhado, o `ext` da cena ganha a origem (`x0`/`z0`) e cobre a casa inteira. O centro da câmera e os usos do centro (`renderGL`, `render2d`, `wallVis` e 2 funções de geometria) passam a somar a origem. Sem cômodo desenhado, `x0`/`z0` ficam ausentes e tudo fica igual (família 3D/parede/planta: 237/238 em 1366 e 375; a 1 que faltou era a contagem de pisos do próprio teste, já corrigida).
- **Parecer do Code 2 (d08917a8, APROVADO com ressalva de testes):** os 3 mutantes dele viraram assert no testPLANTABASE_E2 e cada um derruba o teste:
  - M1: obraFix restaurando o plan;
  - M2: parede nova sem histCorta antes;
  - M3: planRoomAt pela caixa em vez do contorno.
- planRoomEfeitos/planRoomMedida recusam campo fora de larg/prof/pe.
- **Pendente:** cômodo que perdeu uma parede deveria avisar que ficou aberto. → **Feito em 04/12** (CÔMODO-ABERTO): `planAvisosFora` avisa "o cômodo X ficou aberto: a parede N não existe mais". Nada é refeito sozinho. Assert "lista" no testPLANTAAPAGA.
## Planta 2D · item 7, passo 1: captura armada da trena e painel "Medidas da parede" (Adauto 03/12/2026, pelo Chefe) — Claude 8
- **Captura armada (`window.trenaCap`):** "Medir com trena" ao lado de um campo abre um pedido com destino `{roomId?, wallId, campo}`. A leitura (`window.arqueLaser(mm)`, 0,1 mm) vai só pra esse destino e o pedido acaba. Encerram o pedido: outro pedido, trocar de campo, trocar de parede, Cancelar, fechar o painel, abrir/desfazer/refazer projeto, travar a obra, sair do app. Leitura inválida (zero) não preenche e o pedido continua.
- **Leitura sem pedido com o painel aberto:** não preenche nada (nem o painel, nem o campo tocado antes) e avisa. **Painel fechado:** a trena continua como sempre (campo tocado nos últimos 3 min, senão o quadro "Escolha onde ela vai"). Nada foi tirado.
- **Painel:** botão "📐 Medidas" na faixa da parede (fundo, esquerda, direita). Comprimento, Altura, Espessura com decimal na unidade do projeto. Os campos ficam em `[data-unmm]` e sem `data-k`/`data-calc`: nem o conversor de unidade nem a trena-no-campo-tocado mexem neles.
- **Uma fonte só:** fundo = `S.W` / `S.H` / `S.wall.F.t`; lateral = `S.wall.L|R.len / h0 / t` (os mesmos campos da Edição ambiente 3D, lidos por `wallCfg`). Sempre no projeto real: com a vista de uma lateral aberta, o painel passa pelo `__wvCanon`/`__wvTo`.
- **Prévia (corrigida depois da reprovação do Code 2, 03/12/2026):** o rascunho entra no projeto de forma provisória, pra vista frontal, planta e 3D (se estiver aberto; o painel não abre o 3D) desenharem em escala real. **A prévia só é dona das chaves que ela escreveu** (`S.W`, `S.H` e as chaves de `S.wall` que mexeu, guardadas uma a uma em `P.ops`). Enquanto ela existe, `snapState` devolve o projeto REAL com só essas chaves no valor de antes: salvar, salvar automático, backup e histórico guardam normalmente o que a pessoa editar com o painel aberto (mover, criar, apagar, medir módulo), e o desfazer dessas edições funciona. Cancelar e Aplicar desfazem só as chaves da prévia; nunca recarregam o projeto inteiro. Aplicar corta o passo do histórico e grava: um desfazer devolve só a parede.
  - **Erro da primeira versão (855c8d01):** `snapState` devolvia o projeto inteiro de quando a prévia começou e Aplicar/Cancelar faziam `loadState` dele; como o painel não trava o resto do app, qualquer edição feita com a prévia aberta era desfeita calada e não era salva. Teste: `testPLANTATRENA_EditarOProjetoComAPreviaAberta…` (falha no 855c8d01 com "EDIÇÃO PERDIDA").
- **Decisão A (Chefe):** altura do fundo mexe só no fundo. Como as laterais sem altura própria tiram a delas do pé-direito, ao aplicar no fundo a altura de hoje de cada lateral fica gravada nela (`h0`); o painel diz "As laterais continuam com N". Projeto que não usa o painel não ganha campo novo.
- **Decisão B:** parede com caimento: o campo Altura é a ponta esquerda (`h0`); a outra ponta aparece no painel e não é mexida.
- **Decisão C:** o décimo (0,1 mm) fica gravado só quando vem pelo painel novo. A vista da lateral mostra o inteiro (ela sempre arredondou) e não regrava; a Edição ambiente 3D abre e fecha sem regravar. Quem digitar nessa parede pela Edição 3D continua gravando inteiro, como sempre.
- **Decisão D:** a "prévia na planta" do painel é um desenho próprio (hoje em cinza tracejado × prévia em azul) com as medidas; o 3D redesenha se já estiver aberto.
- **Ponta fixa:** fundo = ponta esquerda; lateral = canto com o fundo. Móveis, portas e janelas não mudam de medida nem de lugar; o que passar da parede nova aparece listado (avisos de sempre: `fgConflitos` + `fgForaParede`) e o botão vira "Aplicar mesmo assim".
- **Limites (os da Edição 3D onde ela tem):** fundo 1000–12000 de comprimento e 1800–4500 de altura; lateral 300–12000 e 300–4500; espessura 10–600. Fora disso: aviso no campo e o valor não entra na prévia.
- **Trava da obra:** campos só leitura, "Medir com trena" e "Aplicar" recusam com o aviso de sempre; travar com pedido aberto encerra o pedido.
- **Fica pro passo 2 (depende da base de cômodos):** nome do cômodo no destino, "Aplicar ao cômodo", Largura/Profundidade/Pé-direito do cômodo, parede compartilhada.

## Planta 2D · item 7, passo 2: cômodo no destino da trena, medidas do cômodo e "Aplicar ao cômodo" (Adauto 03/12/2026, pelo Chefe) — Claude 8
- **Em cima da base de cômodos do Claude 4** (`planRooms`, `planNavAtual`, `planNav`; só leitura da parte dele, nada do dado dele é escrito aqui).
- **Destino:** `{roomId, wallId, campo}` com o cômodo ativo da planta. O painel e os avisos dizem "Quarto · Parede da esquerda · Altura". Medida do cômodo usa `wallId: null` e `campo` `rW` / `rD` / `rH`.
- **Trocar de cômodo** (pelo `planNav`, ou percebido no desenho seguinte e na chegada da leitura): encerra o pedido da trena, descarta a prévia e fecha o painel com aviso. A leitura que chega depois não preenche nada do painel novo; como o painel fechou, ela cai no fluxo de sempre (o quadro "Escolha onde ela vai"), onde é a pessoa que decide.
- **Cômodo retangular de hoje (o implícito, paredes F/L/R):** aba "Cômodo inteiro" com Largura (`S.W`), Profundidade (`S.RD`; a lateral cujo comprimento gravado é igual à profundidade acompanha, a que não tem comprimento gravado já acompanhava) e Pé-direito (`S.H` + a altura gravada de cada parede). Cada medida mexe só na dimensão dela; móveis, portas e janelas não mudam.
- **"↔ Aplicar esta altura ao cômodo"** (na aba da parede): leva a altura do campo pro Pé-direito do cômodo. É ação explícita, com a lista "Paredes afetadas na prévia" (antes → depois de cada parede), e só grava no Aplicar; um desfazer devolve todas.
- **"Paredes afetadas na prévia"** aparece pra qualquer prévia (parede ou cômodo): compara `wallCfg` de cada parede antes e depois.
- **Mesma regra da prévia do passo 1:** só as chaves escritas pertencem à prévia (agora também `S.RD`).
- **Passo 2b · cômodo desenhado e parede nova (`S.xw`), pela API da base** (`planEfeitos`, `planSetWall`, `planRoomEfeitos`, `planRoomMedida`, `planRoomWalls`, evento `planta:nav`):
  - O painel **não escreve no dado da planta**. A prévia é a lista do que a API diz que muda: a parede, as pontas ligadas que acompanham, portas/janelas que passariam do fim, e o **cômodo vizinho** quando a parede é compartilhada. Só o Aplicar grava (`planSetWall` / `planRoomMedida`), em 1 passo de desfazer. Cancelar não tem o que desfazer.
  - Uma operação por Aplicar: medida da parede OU uma dimensão do cômodo (a API grava uma por passo). Digitar numa limpa a outra.
  - Ponta fixa escolhida no painel: começo/fim da parede; lado esquerdo/direito (largura) e de cima/de baixo (profundidade) do cômodo.
  - Entrada: botão "📐 Medidas" por cima da tela da planta (elemento deste bloco; a tela da planta não é alterada). Com parede escolhida abre a parede; sem parede, num cômodo desenhado, abre o cômodo. Parede de hoje (F/L/R) escolhida na planta abre o painel de sempre.
  - Trocar de cômodo ou de parede na planta encerra o pedido da trena, descarta a prévia e fecha o painel.
  - **Limites honestos:** a API da base guarda mm inteiros (o décimo da trena é arredondado nessas paredes; nas paredes de hoje fica inteiro). Cômodo não retangular: a API recusa a medida do cômodo ("mude parede por parede") e a aba "Cômodo inteiro" não aparece. Vista frontal de parede nova ainda não existe na base (E3 do Claude 4): por enquanto o painel dessas paredes abre só pela planta.
- **Passo 2c · parede nova pela vista de frente da face (E3 da base) e fechamento pedido pelo Chefe (04/12/2026):**
  - Com a vista de frente de uma face de parede nova na tela (`wvIsFace(wvCur())`), o "📐 Medidas" da faixa abre a parede dessa face (`face.split(':')[0]`) no cômodo que tem a face. Antes abria a parede do fundo.
  - Nessa vista o `S` é o da vista e a API da planta só enxerga as paredes novas no projeto inteiro: toda chamada do painel à API (`planWalls`, `planFaces`, `planRooms`, `planEfeitos`, `planSetWall`, `planRoomEfeitos`, `planRoomMedida`, `faceFrame`) passa por `__wvCanon`/`__wvTo`, igual o painel já fazia nas laterais de hoje.
  - **Porta e móvel na parede nova:** porta/janela que passaria do fim vem da API (`vaos`). Móvel vinculado à face (`m.face`): **uma fonte só (Chefe 04/12/2026, §4)** — a prévia roda a passada de restrição do próprio app (`confineAll`, que não escreve em módulo que já existia) na vista da face com o comprimento da prévia e mostra o texto que o app mostraria depois de aplicar ("…precisaria andar 835 mm"); tudo que a simulação tocou volta ao que era e a lista de avisos do app é refeita. A primeira versão (2b301d9e) fazia uma conta própria pela caixa do módulo e dizia 800 mm. Os dois viram **aviso**, o botão vira "Aplicar mesmo assim" e **nada é movido nem redimensionado**.
  - **Erro achado na base por este teste (PLANTA-E3-POSICAO, corrigido pelo Claude 4 em planta-base 38c58ce3):** quando o COMEÇO da parede nova andava e depois se entrava na vista de frente da face, o móvel da face mudava de lugar sozinho (`lz` 1000 → 1435). Com a correção, o teste 2c compara o aviso da prévia com o do app nas duas pontas fixas e confere que o móvel não saiu do lugar. A simulação não troca o módulo escolhido (a passada vê exatamente o que veria depois de aplicar).
  - **Correção depois da reprovação do Code 2 (04/12/2026, 9fd8e6cb): aéreo sozinho e escolhido não aparecia na prévia.** A primeira simulação só trocava o `S.W` da vista e rodava `confineAll`. Causa comprovada: o Aplicar de verdade passa a restrição uma vez no projeto inteiro antes de voltar pra vista, e é essa passada que registra a posição vista de cada móvel; sem ela a regra do "módulo escolhido que mudou de posição" tratava o escolhido como recém-movido e não gerava aviso. Agora a simulação faz o mesmo caminho do Aplicar: muda só as duas pontas desta parede (voltam no finally, sem passo no histórico), passa a restrição no projeto inteiro, monta a vista de cada face com móvel e roda as duas passadas do desenho (`confineAll` e `roomClamp`). Móveis, painéis, pedras, vãos e ilhas são conferidos e devolvidos ao que eram. O teste 2c compara a lista da prévia com a do app em aéreo sozinho (2000 e 2500), aéreo com balcão e as duas pontas fixas, e confere a foto funda do projeto e o histórico iguais durante a prévia.
  - **Versão final da prévia dos avisos (base 048cf713): a conta do estado de depois é a da base.** O painel não imita mais o Aplicar mudando as pontas da parede: chama o gancho de ensaio da base (`planEnsaia` pra parede, `planEnsaiaComodo` pro cômodo), que aplica no dado exatamente o que o Aplicar aplicaria (pontas, ligadas, vãos e o que está guardado na face, inclusive a regra provisória "fica parado quando a ponta anda"), sem histórico, sem gravar e sem desenhar, e devolve tudo. Dentro do ensaio o painel só faz a leitura pelo caminho do Aplicar (restrição no projeto inteiro, vista da tela, `fgConflitos` + `fgForaParede`). Motivo: com a base 27bcff41 a simulação própria deixou de bater em pedra, porta e janela com a ponta fixa no fim. Vale também pra prévia do cômodo (a contagem "N porta(s) ou janela(s)" só fica como reserva se o gancho não existir).
  - **Lista inteira do app (Chefe 04/12/2026):** a prévia lê as mesmas duas funções do aviso de sempre, `fgConflitos` (módulos) e `fgForaParede` (pedra, objeto solto, painel e, desde a base d3222499, porta, janela e o que ficou antes do começo ou depois do fim da parede nova), no MESMO estado em que a pessoa vai estar depois do Aplicar (a vista que está na tela, ou o projeto inteiro). A contagem "N porta(s) ou janela(s)" da API saiu da prévia da parede pra não avisar duas vezes (continua na prévia do cômodo). O teste 2c compara prévia × app pra inferior, superior, torre, guarda-roupa, painel, módulo livre, eletro, pedra, porta e janela, com a ponta fixa no começo e no fim: iguais. Só entra na prévia o aviso que a mudança cria (o que já existia antes não é repetido). "Peça livre" avulsa não tem item no catálogo; o teste usa o "Módulo livre baixo".
  - **Segundo erro achado na base por este teste (PLANTA-E3-HIST, corrigido pelo Claude 4 em planta-base 5767f915):** depois que o começo da parede andava, entrar na vista da face gravava um passo a mais no histórico e o desfazer precisava de dois toques. Com a correção, o teste 2c confere 1 passo e 1 desfazer também com a ponta fixa no fim.
  - **Obra travada em parede nova:** o painel abre, mostra o aviso da trava, campos só leitura, "Medir com trena" e "Aplicar" recusam; o resto do app segue (fechar, trocar de parede, planta).
  - **Décimo em parede nova (aceito pelo Chefe: a base guarda mm inteiro):** quando o valor digitado ou medido tem décimo, o campo mostra embaixo, antes do Aplicar, "A trena mediu 2500,4 mm. Esta parede guarda milímetro inteiro: vai gravar 2500 mm." (ou "Você informou…"). Valor inteiro não mostra aviso. Nada muda calado.
  - Trocar de parede pela faixa com o painel aberto: prévia descartada, nada gravado, o painel passa pra parede da vista (mesma regra do passo 1).

## PLANTA-PARADO · porta, janela e objeto da face ficam parados quando uma ponta da parede nova anda (decisão PROVISÓRIA do Chefe 04/12/2026, aguardando o Adauto)
- **Antes:** porta e janela eram medidas a partir da ponta `a` da parede, e painel, pedra e objeto da face a partir da ponta esquerda de quem olha. Quando essa ponta andava, eles iam junto no mundo. O móvel da face ficava parado.
- **Agora:**
  - a mesma regra do móvel vale pra todos: a distância até a ponta que ficou não muda (§12, o app não move nada sozinho);
  - o número guardado é recalculado só no Aplicar (`aplicaParede`/`planRoomMedida`), em 1 passo do ↶;
  - abrir projeto antigo ou salvo não muda nada;
  - parede que anda inteira (medida do cômodo) ou que gira (ponta ligada) leva o que é dela, como antes;
  - a prévia ganha `planEfeitos(...).dist`, a distância nova da porta ou janela até a ponta que andou. O "fora" já considera a porta parada.
- **Reversível:** está num commit só (PLANTA-PARADO). Se o Adauto decidir o contrário, reverte-se esse commit e as 3 expectativas datadas do testPLANTAAVISO voltam.
- **Teste:** testPLANTAPARADO_PortaJanelaEObjetoDaFaceFicamParadosQuandoAPontaAnda (falha em d3222499, passa depois).

## PLANTA-ENSAIO · a prévia usa a mesma conta do Aplicar (pedido do Claude 8, 04/12/2026)
- `planEnsaia(wid, patch, {fixa}, fn)` e `planEnsaiaComodo(rid, campo, mm, {fixa}, fn)` aplicam no dado o mesmo que `planSetWall`/`planRoomMedida`: pontas, ligadas, vãos e o que está guardado na face.
- Rodam sem histórico, gravação, desenho nem evento. Chamam `fn()` na hora e devolvem as paredes ao que eram, mesmo se `fn` lançar. Com obra travada ou só leitura, devolvem `{erro}`.
- `fn` tem que sair da vista que abrir antes de terminar.
- §4: a prévia não refaz a conta.
- Teste: asserts "ensaio*" no testPLANTAPARADO. Se o PLANTA-PARADO for revertido, o assert "ensaio" muda junto (porta 2000 em vez de 1600).

## FACE-3D · painel, pedra e eletro de face nova no 3D (Chefe 04/12/2026)
- O que está guardado numa face de parede nova (`xw.fv[face]`: painel, pedra, objeto ou eletro) aparece no 3D com a mesma conta da vista da parede (§4). Dentro do desenho, o 3D abre a vista da face, monta, pega as peças de painel (`rpid`), objeto (`fr`) e pedra (`sid`) e põe na face: x a partir de `p0` ao longo de `u`, profundidade ao longo de `n`. Depois fecha a vista.
- Nada é gravado, nenhum passo vai pro ↶, e há cache por face (cômodo, móveis e guardados).
- As peças viram `face3`/`face3id`, sem `rpid`, `fr`, `sid` nem `nm` de módulo: o toque do 3D não escolhe nada por elas.
- Contornos girados (`pf` em x, `poly`, `gp`) ficam como caixa, igual às laterais de hoje (`opWall3`).
- **Pendente:**
  - ~~face inclinada (fora do eixo)~~ → **feito em 04/12** (FACE-INCLINADA): gira com o `rotY` de sempre (o mesmo do móvel livre em ângulo) em volta da origem da face e é levada até `p0`. Peça `gq` (sem giro no `rotY`) fica de fora. `window.FACE3P` só lista face com a orientação trocada (não acontece com `faceFrame` de hoje). Evidência: `engenharia/evidencias/planta_base/face3d_inclinada.png`;
  - ~~luz de LED de painel em face nova~~ → **feito em 04/12** (FACE-LED): a faixa acesa do ripado e a luz da prateleira (`led3rp`, que não leva `rpid`; agora marcada `rpled`) vão junto pra face, e a entrada da luz (`LEDS`) é refeita apontando pra peça da face;
  - pedra em ambiente 'livre' (hoje a pedra não aparece no 3D em ambiente livre, nem nas paredes de hoje).
- Teste: testPLANTAFACE3D_PainelEEletroDaFaceNovaAparecemNo3D (falha em e80764ae, passa depois).

## ÁREA LIVRE · modelo de dados (levantamento aprovado pelo Chefe 04/12/2026; padrões provisórios dele, o Adauto confirma)
- **Módulo da área livre:** o móvel livre de hoje (wing 'L', lx/lz/rot em mm do mundo, rotY), fora de face de parede. Sem parede fictícia e sem migração.
- **Campos novos, opcionais, gravados só quando a pessoa usa:**
  - `m.area`: id do cômodo, 'C0' = ambiente de hoje;
  - `m.grp`: grupo, que move e gira junto e se desagrupa;
  - `S.wall.B`: 4ª parede (posterior) do ambiente de hoje, que nasce desligada.
  - Sem `m.area`, o ambiente é o cômodo onde o centro do móvel está.
- **Origem da medida:** canto esquerdo-fundo do piso. É só exibição; o dado fica em mm do mundo.
  - C0: 0,0.
  - Cômodo desenhado: o piso é o contorno da planta recuado meia espessura de cada parede, com os cantos no cruzamento das vizinhas (achado do Code 2, 04/12). A origem é o canto com menor x+z (empate: menor z), sempre dentro do cômodo, também girado.
  - Eixos (decisão provisória do Chefe 04/12, "a medida é a que a TRENA acha"):
    - x = distância perpendicular do móvel à face da parede "esquerda" desse canto (a de face virada mais pra +x);
    - z = distância perpendicular à face da outra ("fundo");
    - pos() diz o nome das duas faces (refX/refZ);
    - em canto não ortogonal, continuam as duas distâncias perpendiculares.
  - pos() tem 1 casa; na tela, mostrar em mm inteiro.
- **Padrões provisórios do Chefe:**
  - "vincular módulos" = agrupar (encostar/encaixar só por ação com confirmação);
  - 0,5 mm só na POSIÇÃO; a peça continua em mm inteiro (§5);
  - ⧉ nasce ao lado (lx + largura + 50 no sentido do giro), com aviso se bater.
- **Leitores, sem gravar nada:** `window.AREALIVRE` = {livre, area, origem, pos, paredes, mods, parede4, grupo}. partsOf continua a fonte única.
- **Teste:** testAREALIVRE_DadosEProjetoAntigo.

## ÁREA LIVRE · Planta 2D (pedido do Adauto 04/12; plano aprovado pelo Chefe 04/12; Claude 3)
- **Onde:** janela "Desenhar planta 2D". Um bloco próprio (`window.__pl2Livre`) com 3 ganchos de 1 linha na base: no fim de `desenha()`, no toque (antes do `planHit`) e no fim de `info()`. Só lê o modelo (`window.AREALIVRE`: livre, area, origem, pos); não toca `planRooms`, `roomBox`, `planRoomAt`, `planHit`, `fpPlan`, `lvSolta` nem os campos do modelo.
- **Desenho:** cada móvel da área livre aparece com os 4 cantos de verdade (`lvP`, já girado; a caixa deles é o `lvFoot` do 3D) e a frente em branco. Fica mais forte no cômodo ativo. O cômodo é `AREALIVRE.area` (`m.area` quando a pessoa escolheu; senão, o cômodo do centro).
- **Toque:** escolhe o móvel e leva a planta pro cômodo dele. A escolha é só da tela: não grava, não move e não cria passo no histórico. Tocar fora deixa de escolher e a planta segue como antes.
- **Quadro (modelo final af812a7c, Chefe 05/12):** "da <parede>: … · da <parede>: …" com o nome das 2 paredes do canto (C0: Parede esquerda / Parede do fundo; desenhado: nome da face, ex. "Parede 4 · lado A"). Os valores são exatamente `AREALIVRE.pos()`: distância perpendicular à face, a medida da trena, com 0,5 mm aparecendo com vírgula. Depois vem o giro.
- **Cotas:** cada cota tracejada sai do ponto do móvel até a face, perpendicular a ela (`AREALIVRE.eixos`), com o comprimento da medida; a origem (canto do piso) é marcada. Nenhuma conta refeita na planta.
- **Teste:** `testAREALIVRE_Planta2D`. Falha no a6a35066 (o livre não aparece na planta 2D) e passa nas 4 telas. Inclui um cômodo em losango (paredes a 45°): quadro = `pos()`, e cada cota perpendicular à face, na face, com o comprimento da medida.
- **Toque dentro do móvel livre (nit (a) do Code 1, decisão do Chefe 05/12: fica como está):**
  - Dentro do contorno de um móvel da área livre, o toque escolhe o móvel antes de procurar a parede (`planHit`).
  - A face da parede continua alcançável tocando fora do móvel: na linha da parede, ou do outro lado dela.
  - Assim, um móvel encostado na parede é sempre escolhível. Nada muda no projeto nos dois casos.
- **Textos do quadro (nit (b) do Code 1, 05/12):**
  - Cada rótulo fixo fica no seu próprio pedaço de texto, que é como o tradutor da tela troca o texto.
  - Os rótulos: "Móvel livre", "área livre de", "da Parede …", "giro", "medida da trena", "perpendicular a cada parede" e "Fechar".
  - Chaves novas em en/es. Em português o texto é o mesmo de antes.
  - Teste: `testAREALIVRE_Planta2DTextosTraduzidos`. Falha no 31d05dee e passa depois.
- **Ações (Claude 6, 04/12, a confirmar com o Adauto):**
  - **Agrupar:** pela lista de marcação dos móveis livres do mesmo ambiente, no "🔗 Agrupar…" da barra do 2 toques.
  - **Grupo:** gira em volta do centro do móvel tocado.
  - **Ângulo digitado:** em graus inteiros (o desenho usa inteiro).
  - **⧉ ao lado:** sem grupo e com uid novo.
- **Posição digitada (DECISÃO do Chefe 04/12, depois da revisão do Code 2):**
  - §5 ("mm sem décimo") é medida de PEÇA, e posição não é peça.
  - A verdade é o que a pessoa digitou (distância às paredes, passo 0,5 mm): `pos()`, a trena, o quadro e a planta mostram EXATAMENTE o digitado, também em parede inclinada.
  - O mundo (lx/lz) é gravado arredondado a 0,001 mm (sem cauda de float). Nunca a mm inteiro em parede inclinada.
  - As peças continuam em mm inteiro e não mudam ao mover.
  - O grupo que desce para junto quando o mais baixo encosta no chão, com aviso.

## ÁREA LIVRE · menu e catálogo (pedido do Adauto 04/12/2026, pedido 1; parte do Claude 8, pelo Chefe)
- **Onde fica a escolha:** aba Ambiente, logo depois dos botões de ambiente ("Onde criar os módulos · <ambiente>"). É onde a pessoa escolhe o ambiente e está sempre alcançável (a faixa da parede some em alguns estados).
- **De onde vêm as opções:** só de `window.AREALIVRE.paredes(rid)` do modelo aprovado. Ambiente de hoje: frontal, esquerda, direita, posterior (se ligada) e "Área livre — centro do ambiente". Cômodo desenhado: as faces dele + Área livre. Com outra parede na tela a leitura passa pelo projeto inteiro (`__wvCanon`/`__wvTo`), senão a lista dependeria da vista.
- **Parede:** é a troca de parede de sempre (`wvGo`). A 4ª parede só aparece se o modelo listar; se ela ainda não abrir, sai o aviso "Essa parede ainda não abre por aqui" (a vista da 4ª parede é de outra frente).
- **Área livre é um MODO DE CRIAÇÃO, não um dado:** nada é gravado ao entrar ou sair; alternar parede ↔ área livre não muda o projeto nem o histórico. Trocar de parede pelo cabeçalho sai do modo. Desfazer e refazer não tiram do modo.
- **Catálogo:** abre completo (todas as categorias; o filtro "só deste ambiente" volta ao que era quando o modo acaba), com uma faixa dizendo que o módulo nasce solto. Não há lista de proibidos: menu inteligente facilita, não restringe.
- **Criação:** o módulo nasce pelo caminho de sempre do catálogo, no projeto inteiro (mesmos padrões dos Ajustes; é criação, §12), e é solto com a função de hoje do móvel livre (`lvSolta`: wing 'L', lx/lz/rot, procura lugar livre perto do centro). Recebe `m.area` = id do ambiente. O passo de histórico do "soltar" não fica: criar é um passo, como na parede.
  - **Não empurra ninguém:** móveis, painéis, pedras, vãos e ilhas que já existiam são conferidos e voltam exatamente ao que eram. A sugestão "ajustar vizinhos ao novo módulo" é descartada (o módulo não está mais na parede).
  - **Cômodo desenhado:** a regra de hoje do móvel livre (`lvTenta`) só conhece as paredes do ambiente de hoje e recusa posição fora dele. Ali o lugar livre é: pegada inteira dentro do piso do cômodo (`planRoomAt` nos 4 cantos e no centro) e sem cruzar a pegada de outro móvel solto, procurando em volta do ponto do cômodo.
  - **Sem lugar livre por perto:** fica no centro e AVISA ("ficou em cima de outra coisa… Nada foi movido"). Não bloqueia.
  - **Canto em L:** é de parede; nasce na parede, com aviso.
- **Não mexido (outras frentes):** câmera, mover/duplicar/grupo, planta 2D, vista da 4ª parede.
- **Comportamento de hoje, não mexido:** com um móvel livre escolhido, a vista da parede mostra as alças de medida dele (igual ao "soltar" de hoje).
- **Não verificado:** aparelho real. O caso "sem lugar livre" não tem teste (não montei uma sala cheia).
- **Teste:** `testAREALIVRE_MenuECatalogo`.


## ILHA-AVISO · com casa desenhada, a ilha não tem limite automático e o app avisa (Chefe 04/12/2026, nota do Code 2)
- Com parede desenhada (`S.xw`), o `islClamp` não mexe na ilha nem na mureta (ILHA-CASA/ILHA-ABERTO), e nada as bloqueia (§12).
- Aviso na lista de sempre (`planAvisosFora`): "fica fora dos cômodos desenhados" (nenhum canto em cômodo) ou "atravessa uma parede" (cantos em cômodos diferentes ou fora).
- O texto não leva medida que muda a cada passo, então sai uma vez no arrasto (assinatura do aviso).
- Teste: testILHAAVISO_ComCasaIlhaSemLimiteEAvisaForaOuAtravessando (falha em 409c837c, passa depois).

## ILHA-MANUAL · sem casa desenhada, a ilha fora do ambiente não é mais puxada sozinha (Chefe 04/12/2026, §12 + pedido "nenhum móvel muda de posição sozinho")
- **Antes:** o `islClamp` rodava no 3D (cada `build`, inclusive pelo DXF), no campo digitado e no arrasto, e levava pra dentro da largura S.W a ilha ou mureta que passava, sem a pessoa pedir.
- **Agora:**
  - o `islClamp` só age na criação (`islNew`) e no botão "↘ Trazer pra dentro" do quadro da ilha no 3D (com ↶);
  - fora do ambiente, aviso na lista de sempre: o quanto passa, e onde está o botão;
  - projeto com a ilha dentro abre igual.
- **Expectativa mudada:** testPLANTACASA "semCasa" passou de 1200 pra 6200, com comentário datado.
- **Teste:** testILHAMANUAL_SemCasaIlhaForaAvisaEBotaoTrazComDesfazer (falha em 409c837c, passa depois). Família da ilha: 23/23.

## PAREDE-4 · parede posterior do ambiente de hoje (Chefe 04/12/2026, opção A)
- **Ligar** ("✓ Parede posterior" no painel Ambiente do 3D, ao lado das laterais): cria uma parede da planta de verdade (S.xw), de lado a lado, com a face de dentro na profundidade do ambiente (o campo Profundidade do mesmo painel, editável). Não move nem muda nada. `S.wall.B = {on:1, xw:id}`, em 1 passo do ↶.
- **Depois disso:** é uma parede nova como as outras: vista de frente, móvel na face, painel/pedra/eletro, porta/janela, 3D, corte/DXF, medidas e avisos.
- **No ambiente de hoje (C0):** a face aparece como "Parede posterior" (nomeFace) e nas paredes da Área livre.
- **Desligar** = esconder (`on:0` + `xw.oculta`):
  - o corpo sai do 3D (room3xw), a planta desenha só o contorno e a visita passa;
  - nada é apagado, e o que está nela continua na lista, no corte e no orçamento, com o aviso "N móveis na Parede posterior (oculta)";
  - religar traz a mesma parede.
- **No 3D:** a câmera não é mexida (é do Claude 7). Esconder a posterior quando a câmera está atrás dela fica com o tratamento de parede nova de hoje (room3xw); pendente de conferir com o Claude 7.
- Projeto sem `S.wall.B` abre igual.
- **Teste:** testAREALIVRE_Parede4.

## PAREDE-4-SEGUE · a parede posterior não acompanha o ambiente sozinha (Chefe 05/12/2026)
- Mudou largura (`S.W`) ou profundidade (`roomD()`) depois de ligar: a parede fica onde está. Aviso "a Parede posterior ficou em X; o ambiente agora tem Y" + botão "↔ Ajustar parede posterior" no quadro do Ambiente, com prévia (de → pra) e ↶.
- O ajuste muda só a linha da parede; oculta continua oculta; móvel na face dela fica onde está (a prévia diz). Decisão do Chefe 05/12 (b): o móvel não anda junto; prévia e aviso dizem a folga exata (ou quanto entra).

## TRENA · pendentes do item 7 do pedido de 03/12 (Chefe 05/12/2026) — Claude 8
- **Pendente 1 · prévia em escala real na parede nova e no cômodo desenhado.** O pedido diz "atualize na hora a prévia da planta 2D e do 3D em escala real".
  - Mesma regra das paredes de hoje: **a prévia só é dona das chaves que escreveu**; salvar, backup e histórico recebem o projeto real (`snapState` tira a prévia, fotografa e põe de volta).
  - O estado de depois vem do ensaio da base (`planEnsaia` / `planEnsaiaComodo`, a conta do Aplicar). Depois que o ensaio devolve o dado, o painel escreve de forma provisória só as chaves que mudaram em cada parede (pontas, altura, espessura) e em cada vão dela (posição), guardando o valor de antes de cada uma. Cancelar, trocar de parede, fechar ou travar a obra devolvem só essas chaves. O Aplicar devolve a prévia e grava pela API de sempre (1 passo).
  - Editar com a prévia aberta (mover a porta da parede, criar móvel) não se perde: as chaves da pessoa não são da prévia.
  - **Limite registrado (achado no teste):** com a vista de frente de uma face na tela a prévia continua sendo só a lista. Montar a vista com a parede provisória faz as regras da vista empurrarem o que está guardado na face (uma pedra andou de x 1350 pra 500 e não voltou no Cancelar). A escala real entra quando não há vista montada: painel aberto pela planta, com a planta e o 3D. Trocar da planta pra uma vista com a prévia aberta descarta a prévia antes.
  - Expectativa de teste alterada por este pedido (comentário nos testes 2b e 2c): durante a prévia o que não pode mudar é o projeto salvo; o dado na tela mostra a prévia.
- **Pendente 2 · cômodo irregular.** O pedido diz "use as medidas de cada trecho e os ângulos definidos na planta": não pede campo de ângulo no painel. Hoje a medida do cômodo inteiro é recusada pela base em cômodo não retangular ("mude parede por parede") e cada parede é medida pelo painel dela, com o ângulo que a planta tem. Nada foi acrescentado.
- **Pendente 3 · dois toques na parede no 3D até as Medidas.** Validação obrigatória 1 de ponta a ponta, com toque simulado: Edição ambiente 3D → 2 toques na parede → fechar o 3D → vista de frente da face → "📐 Medidas" → 2.615 na Altura → Cancelar → Aplicar → Desfazer.
  - **Risco identificado, fora deste bloco, não mexido:** o 1º toque depois de abrir a Edição ambiente 3D reenquadra a cena uma vez; nesse primeiro par de toques o 2º pode cair em outro ponto e a parede não é escolhida (na segunda tentativa funciona). Não verificado em aparelho.
- **Testes:** `testTRENAFAMILIA_PreviaEmEscalaNaPlantaENo3DParedeNovaEComodoDesenhado`, `testTRENAFAMILIA_Validacao1DoisToquesNaParedeNo3DAteMedidasCom2615`.


## ESPELHO NA PORTA (pedido do Adauto 05/12/2026, pelo Chefe) — Claude 11
Pedido aprovado pelo Adauto (texto literal em `REFERENCIAS.md`). Detalhes confirmados pelo Chefe em 05/12 (01:34 UTC). Continuam **provisórios, perguntados ao Adauto pelo Chefe**: a margem de 20 mm e o "todas" = módulo inteiro.
- **Onde fica o dado (uma fonte só, §4):** no vão da porta, como o espelho da folha de correr, mas com chave própria: `m.v[vi].espP[dq]` (editor de sempre) ou `nó.p.espP[k]` (editor por vãos, junto do `p.gx[k]` da porta). Não reusa `v.esp` em porta de giro pra não acordar dado antigo de um vão que já foi de correr (projeto antigo não muda ao abrir).
  - `{f:1,mg,d}` = enquadrado na porta (a medida vem da porta menos 2 × margem; acompanha a porta);
  - `{w,h,x,y,d}` = tamanho livre (mm inteiro; `x` da esquerda e `y` de baixo da porta).
- **partsOf** gera a peça "Espelho da porta N" no **fim da cadeia** (segue a porta que sobrou depois de todas as regras, inclusive peça apagada; N = número da chave `Porta#N`) (`noCut`, `espP:1`): fora do corte de MDF e do DXF de corte; 2D desenha por cima da porta; `hwOf` lista a medida; o m² e o valor vão pela vidraçaria (ver Orçamento).
- **3D:** desenhado dentro do desenho da porta, com a mesma conta da folha (fechada, aberta, basculante pra cima e pra baixo), então acompanha abrir/fechar, parede lateral, móvel livre girado e o Movimentar. As caixas levam o nome e a chave da porta: toque, abrir, ocultar e mover continuam valendo pra porta inteira.
- **Pergunta (§12: uma vez, depois de soltar, sem travar o gesto):** depois de arrasto, 2 toques, Movimentar (setas e campos) ou criação, se o espelho solto ficou com o centro em cima de uma porta (± 60 mm) e até 700 mm na frente/atrás dela, o app pergunta. "Deixar solto" não pergunta de novo pra mesma porta. Nada muda até "✓ Colocar na porta". O espelho solto vira o espelho da porta (1 passo de ↶).
- **Texto (ok do Chefe):** "🪞 Espelho perto da porta N do módulo M" · Onde: "Só nesta porta" / "Nas duas portas" (3 ou mais: "Em todas as N portas") · Tamanho: "Enquadrar na porta total" / "Tamanho livre" · "✓ Colocar na porta" / "Deixar solto". ("Livre" sozinho o tradutor do app já usa como "Empty" em inglês.)
- **Margem do enquadrado (ok do Chefe; provisório com o Adauto):** 20 mm em volta (porta − 40), igual à "Folha inteira" da correr; editável no quadro (0 = porta inteira). Medida sempre pra baixo no décimo (§5).
- **"Nas duas / todas" (ok do Chefe; provisório com o Adauto):** todas as portas de giro e basculantes do módulo; gaveta fica de fora.
- **O que vem do espelho arrastado (decisão do Chefe):** espessura (`d`, 2 a 50), acabamento (`ac`: bronze, fumê) e borda (`bo`: bisotê) vão pro `espP` — campos opcionais; ausentes = 4 mm prata lapidado. O quadro deixa trocar acabamento e borda. Formato não retangular, giro, moldura e LED o espelho de porta não suporta: **a pergunta avisa o que não acompanha antes de "Colocar na porta"**; nunca converte calado. Na folha de correr (espelho de sempre, 4 mm prata lapidado) o aviso inclui acabamento, bisotê e espessura.
- **"Deixar solto" (decisão do Chefe, §12):** preserva o espelho inteiro e a resposta fica guardada no próprio espelho (`f.epn` = módulo + porta), salva com o projeto: não pergunta de novo, nem ao reabrir. Se o espelho sai de perto de qualquer porta, a marca sai; voltar é uma chegada nova.
- **Enquadrado × livre (decisão do Chefe):** o enquadrado acompanha a porta porque é o efeito direto da escolha "Enquadrar na porta total". O "Tamanho livre" **nunca muda sozinho**: se a porta mudar e ele passar, só o aviso "passa X mm".
- **Porta com espelho que sai ou muda de tipo (decisão do Chefe):** o espelho não some calado. O registro fica guardado (fora do desenho, da lista e do orçamento), o app avisa quantos e em que módulo e a pessoa escolhe "Manter guardado" (não avisa mais; volta se a porta voltar) ou "🗑 Tirar o espelho guardado".
- **Tamanho livre:** 4 bolinhas esticam e ✥ muda de lugar no 3D (porta fechada), ou medida digitada; sempre mm inteiro. Passar da porta **só avisa** (peça, quadro): nada é cortado, a porta não muda (§12).
- **Folha de correr:** a mesma pergunta (com "folha") grava o espelho da folha que já existia (`v.esp[dq]`; "total" = Folha inteira; o livre fica dentro da folha, regra de sempre dela) e abre o quadro da folha. Sem segundo modelo.
- **Canto em L:** ainda não recebe espelho de porta. Perto dele o app só avisa; o espelho continua solto.
- **Espelhar módulo (botão e viragem automática da parede esquerda):** o espelho vai pra porta do lado espelhado, na posição espelhada; só dado (`fx` = x medido da direita), 2 vezes volta bit a bit.
- **Política B:** projeto com espelho de porta sai como link `v2` (a versão antiga recusa em vez de abrir sem o espelho), igual ao espelho de parede.
- **Orçamento (decisão do Chefe, P6 b):** o espelho de porta de giro/basculante soma na **vidraçaria**, com os preços de sempre do espelho de parede (m² do acabamento + lapidação ou bisotê por metro; preço vazio não soma e as linhas aparecem). Área e perímetro saem da peça do partsOf. No lote multiplica com o módulo dono. A lista de ferragens fica só com a medida (sem linha de m² duplicada). **A folha de correr fica como está** (só na lista; anotado pelo Chefe pro Adauto).
- **Não feito (seria melhoria opcional, C):** atalho "pôr espelho nesta porta" sem arrastar um espelho. Hoje o quadro da porta só mostra "🪞 Espelho desta porta" quando ela já tem.

## ESCRITÓRIOS · contrato único do móvel por peças (decisão final do Chefe, 05/12/2026: vale o formato do Claude 5)
O contrato que o Claude 9 publicou em 508c68e (`m.semCx`, `q.esp`, tipos `pepn`/`pfront`) foi SUPERADO e saiu do código no merge de `claude/escritorios` (a0315ed5). Vale isto, para a mesa reta (Claude 5), a mesa em L, o tampo solto, o acessório sozinho e o "do zero" (Claude 9) e os tampos curvos (Claude 10):
- **Caixa:** a caixa livre de sempre (`v:[{k:'free',n:1}]`) com as opções desligadas (`tl, tr, tb, fundo, rod, mold, trav, regua`), tamponamento manual (`tlM`, `trM`) e as peças que sobram tiradas em `m.xp` (o 🗑 "só a peça" de sempre).
- **Marca única:** `m.mesa` (`'reta'` do Claude 5; `'L'`, `'tampoL'`, `'acess'`, `'zero'` do Claude 9). Helper único: `movelEsc(m)`.
  - `sanM`: com `m.mesa` não valem as medidas mínimas/máximas da caixa (tampo solto de 25, mesa em L de 1400 de fundo) nem a travessa automática do `noTop`.
  - `clPoFollow`: com `m.mesa`, peça da caixa tirada em `m.xp` continua tirada quando some e volta.
- **Peças:** peças livres em `m.pl`, tipos de `EM.TIPOS`: `tampo` ("Tampo da mesa"), `pe` ("Pé painel"), `saia` ("Painel frontal (saia)"). Espessura da peça em `q.e` (sem o campo = 15), lida por `EM.eDe(q)`. Padrões em `window.MESA_PADRAO`.
- **Espessura no quadro do 3D:** caminho único = `espPecaSet` (grava `q.e`). Largura, altura, profundidade, ajuste fino, bolinhas, 🗑 e "Original" da peça livre = QUADRO-LIVRE (`pcLivreSet`, `pcLivreEdge`, `pcDelAt`, `pcLivreOrig`).
- **Rodízio:** ficam os dois (pé do módulo do Claude 5, `m.pes.t='z'`; acessório solto do Claude 9, `m.ac` k `rod`) com UMA linha de preço: `PR.rodizio`.
- **Defeitos achados no contrato e corrigidos no mecanismo dele** (HISTORICO_ERROS: MESA-TRAVESSA e MESA-XP).
- **Pendência passada ao Claude 5:** a mesa reta não grava `m.keep`; usada pelo Meus modelos ela volta com a altura e o fundo padrão do ambiente (820 × 560 na cozinha), com as peças iguais.

## ESCRITÓRIOS · etapas 3 e 5: Mesa em L e acessórios metálicos (Adauto 04/12/2026; Claude 9, 05/12)
- **Acessório = o caminho do "Pé de metal".** `m.ac=[{id,n,k,x,y,z,w,h,d,cor}]` no módulo (mm inteiro; x da esquerda, y de cima pra baixo, z da traseira: o sistema das peças livres). Entra no `partsOf` pelo gancho `EM.G.parts` como `{noCut:true, pe:1, ac:k, acId}`; o 3D passa pelo `pes3` (→ `ac3`), a conta pelo `mCost` (`if(p.pe)`), o preço pelo `hw` do `budget` (`acHw`), a lista pelo `hwOf`, Valores pelo `prAuto` e a produção em quantidade pelo `MATK`. Não há segunda lógica.
  - Chaves de preço (por unidade, em Valores): `acPU`, `acPT`, `acPTb`, `acPCv`, `rodizio` (a mesma linha do rodízio do módulo), `acCpu`, `acFio`.
  - As chaves só entram no `T` do orçamento e as linhas só aparecem em Valores quando o projeto tem acessório: projeto antigo fica igual.
  - Qualquer módulo pode receber acessório; sozinho, ele vira um móvel por peças só com ele.
  - Dado estragado em `m.ac` não entra nas peças e não é apagado.
- **Mesa em L e Tampo em L** = móvel por peças (contrato único acima: `m.mesa='L'`/`'tampoL'`, peças `tampo`/`pe` com `q.e`): `ESCR9.mesaL(o)` e `ESCR9.tampoL(o)`, com `o={w,d,braco,braco2,h,esp,espPe}` opcionais.
- **`window.ESCR9`** (para o menu chamar): `mesaL`, `tampoL`, `acessorio(k,{m,x,y,z,w,h,d,cor})`, `acMuda`, `acApaga`, `acDuplica`, `ac`, `pkDe`, `movel`. Cada chamada é um passo do desfazer.
- **Dependência necessária (B):** o `sanM` não aplica ao móvel por peças as medidas mínimas da caixa (altura mínima de ~190, profundidade máxima de 1200). Sem isso a mesa em L de 1400 de fundo virava 1200 e o tampo solto de 25 virava 190. Só com `m.mesa`.
- **Regra de sólido mantida:** mudar a medida de uma peça livre pelo quadro segue o `EM.pecaMuda` de sempre (se entraria em outra, avisa e não muda). O acessório não tem essa trava (é ferragem; só o aviso "confira a ferragem comprada").
- **Riscos identificados (não mexi):**
  - (fechado em seguida) no "Só ele no 2D" o móvel por peças mostrava "vão livre N × N" e o título "Base N": agora não mostra o rótulo e o título leva o nome do móvel;
  - ao diminuir a altura de um pé metálico, a posição não muda (o pé fica com o topo onde estava); a pessoa ajusta "De cima";
  - o menu (Ambiente → Área livre → Escritórios) é do Claude 8: até ele ligar, as funções só existem em `window.ESCR9`.
- **Testes:** `testESCRITORIO_MesaEmL`, `testESCRITORIO_AcessoriosMetalicos` (1366, 430, 375 e 820). Evidências: `engenharia/evidencias/escritorios9/`.

## ESCRITÓRIOS · etapa 4 (parte do Claude 9): Construir do zero e salvar o conjunto em Meus Modelos (Chefe 05/12/2026)
- **Construir do zero:** `ESCR9.doZero({w,h,d})` cria um móvel por peças vazio (padrão inicial editável 1200 × 750 × 600), solto na área livre. Na aba Estrutura dele aparece a seção "Componentes do móvel": ＋ Tampo, ＋ Pé painel, ＋ Painel frontal e os 7 comprados prontos. Em qualquer ordem; um passo do desfazer por componente.
  - O componente nasce no lugar convencional dele: tampo em cima; pé painel na ponta esquerda, depois na direita; painel frontal recuado 100 do fundo, entre os pés. O pé e o painel já deixam o lugar do tampo padrão (25), mesmo sem tampo.
  - Lugar ocupado: a peça nasce ao lado do móvel, com aviso (a regra de sólido das peças livres). Nada que já existe muda de lugar ou de medida.
  - `ESCR9.poe(m,k)` é a função (k: `tampo`, `pe`, `saia`; espessuras do `MESA_PADRAO`).
- **Meus modelos com 1 móvel por peças:** o móvel por peças grava `m.keep=true`. O `myIns` de sempre lê `t.keep` e devolve o móvel com a medida dele (sem isso ele voltava com a altura/fundo padrão do ambiente e as peças iam para "pendentes").
- **Salvar o conjunto:** vale para o grupo do móvel escolhido (`AREALIVRE.grupo(m)`, o `m.grp` do agrupar). O registro é o de sempre (`PR.myMods`), com o 1º móvel em `r.t` (marcado com `t.conjId`) e os outros em `r.conj=[{t,dx,dz,rot}]` (posição e giro relativos ao 1º). Não guarda `uid`, `grp`, `lx/lz/rot` nem `area` do projeto.
  - Usar (catálogo ⭐, lupa ou `myIns`): o 1º entra pelo caminho de sempre; antes do desenho seguinte, os outros entram no lugar relativo, todos livres, com um `m.grp` novo. Um passo do desfazer.
  - App de versão anterior: ignora `r.conj` e insere só o 1º móvel.
  - Botão: aba Estrutura, quando o móvel escolhido está num grupo ("💾 Salvar o conjunto nos meus modelos").
- **Riscos identificados:** o móvel do zero vazio não aparece no 3D (não tem peça); ele fica escolhido e aparece na planta pela pegada. Se o lugar de entrada do conjunto estiver ocupado, vale a regra de sempre do "usar modelo" (peça que entraria em algo fica pendente e a pessoa decide).
- **Teste:** `testESCRITORIO_ConstruirDoZeroESalvarConjuntoEmMeusModelos`.

## ESCRITÓRIOS · espelhar o móvel por peças (pedido literal do Adauto 04/12/2026; Chefe 05/12; Claude 9)
- **O que é:** "↔ Espelhar o móvel" na seção "Componentes do móvel" da aba Estrutura (`ESCR9.espelha(m)`). Inverte esquerda ↔ direita as peças livres (`m.pl`) e os acessórios (`m.ac`) dentro da largura do móvel: `x = largura do móvel − x − largura da peça`.
- **O que não muda:** a medida de nenhuma peça (partsOf, corte, orçamento e DXF iguais), y, z, o giro e a posição do móvel, e os outros móveis. Um passo do desfazer; espelhar duas vezes volta igual.
- **Interferência:** se depois de espelhada alguma peça entra em outro móvel, o app avisa em quê e não desfaz (§12).
- **Não é o ↔ Espelhar de sempre (`m.espM`):** aquele troca dobradiça e puxador do módulo de caixa e continua igual.
- **Teste:** `testESCRITORIO_EspelharMovelPorPecas`.

## ESCRITÓRIOS · alinhar a peça no móvel (pedido literal do Adauto 04/12/2026; Chefe 05/12; Claude 9)
- **O que é:** barra "Alinhar no móvel" no quadro da peça do 3D, só para peça livre e acessório: Esquerda, Direita, Fundo, Frente, Topo, Chão (`ESCR9.alinha(m,pk,lado)`). Leva a peça até a face do volume do móvel (`m.w`, `m.h`, `m.d`).
- **Só aquela peça anda.** Nenhuma outra é empurrada, a medida não muda, um passo do desfazer. Já alinhada: avisa e não cria passo.
- **Interferência:** peça livre segue a regra de sólido de sempre (`EM.pecaMuda`): se entraria em outra peça, avisa em quê e não move. Acessório move sempre (é ferragem).
- **Não é o alinhar de módulo (P05, Claude 6):** aquele alinha o móvel com parede, piso e teto e continua igual.
- **Teste:** `testESCRITORIO_AlinharPecaNoMovel`.

## ESCRITÓRIO · ETAPA 6 · tampos não retangulares (Adauto 04/12/2026, pelo Chefe; desenho aprovado pelo Chefe 05/12) — Claude 10
- **Dado (opcional):** `m.tampo={f,e,…}` em mm inteiro, só no móvel-tampo (móvel livre, wing 'L'). Formatos: `red` (d), `semi` (d), `trap` (a, b, p), `ergo` (w, d, ba, bb, r, inv), `curvo` (w, p, fl), `pts` (pts). Sem `m.tampo` nada roda: projeto antigo idêntico, sem migração.
- **O contorno é da PEÇA:** `p.ct` (de `tampoCt`) = trechos exatos (reta `L`, arco `A` com centro, raio e ângulos), retângulo envolvente `L × W` em mm inteiro, área e perímetro pela fórmula. `tampoPoli` é só desenho (pedaços a no máximo 0,5 mm do arco, com vértice nos pontos mais de fora). 2D, 3D, corte, DXF e fita leem o mesmo `p.ct`. Outro módulo (ex.: a mesa reta) pode pôr `ct` numa peça dele e reaproveitar; hoje o 3D, o corte e o DXF só consultam o móvel-tampo (liberar no `ehTampo` de cada gancho quando existir).
- **Móvel-tampo:** o `partsOf` dele devolve só a peça "Tampo …" (+ peças livres `m.pl`). Altura do módulo = espessura; largura e profundidade = retângulo envolvente. No `sanM`, só ele fica fora do mínimo de altura e do máximo de 1200 de profundidade.
- **Plano de corte:** a peça ocupa o retângulo envolvente (empacotamento, `cutLines`, `cutGroups` intactos). Dentro dele, o contorno tracejado e a sobra do contorno em cinza; quadro "Tampos com contorno" com os dois números (retângulo × contorno).
  - **Ponto único da regra da sobra:** `TAMPO.SOBRA` (`'perda'` padrão | `'aproveitavel'`). Hoje só muda o texto do quadro; a conta da chapa não lê. **Pendente do Adauto:** perda ou aproveitável.
- **Orçamento (não mudou):** chapa = nº de chapas do `sheetPlan` × aproveitamento do empacotamento (`chUso`) × preço; rateio por módulo pelas `cutLines` (ORC-CORTE 29/11). Logo a área cobrada do tampo é a do **retângulo envolvente**.
- **Fita:** por borda do contorno (`m.tampo.fita` = nomes das bordas; sem escolha = todas). Comprimento = soma dos trechos escolhidos. Tampo de 25 mm ou mais entra na fita larga (mesma regra do tamponamento de 25) — **decisão minha, o Adauto confirma**.
- **DXF:** camada `CONTORNO` com reta e arco exato (bulge do R12). `DXF_OFF` continua ligado.
- **Edição:** quadro "Tampo" na aba Estrutura. Medida que não fecha um contorno: aviso, nada gravado.
- **Uma fonte só (decisão do Chefe 05/12, depois das auditorias do Code 2 e do Code 3):** o contorno é a verdade; `m.w/m.d/m.h/m.esp` do móvel-tampo derivam dele. Largura e Profundidade digitadas no painel do módulo mudam o COMPRIMENTO daquele lado do contorno (D1, Chefe 05/12): no L muda `w`/`d` e os braços e o raio ficam; no trapézio o lado menor mantém a diferença; no curvo a flecha fica; redondo e semicircular mudam o diâmetro (o outro eixo vai junto); por pontos, os pontos escalam. Altura = topo do tampo a partir do piso (move o tampo). "Espessura das chapas" = espessura do tampo. Projeto salvo com módulo ≠ contorno não muda ao abrir: aviso + botão.
- **Opções do módulo no tampo:** nenhuma aba some. A caixa do módulo sai por opções desligadas + `m.xp` (o mecanismo da mesa reta do Claude 5); o que a pessoa ligar gera a peça dela.
- **Peça maior que a chapa:** o plano de corte de hoje divide em partes qualquer peça maior que a chapa; no tampo o quadro avisa e o contorno não é desenhado nas partes. **Pendente do Adauto:** como emendar tampo com contorno.
- **Textos:** frente 2D do tampo sem "vão livre"; no orçamento, "Chapa MDF 25 mm (tamponamento e tampo de mesa)" e "Fita larga 35 mm · tamponamento e tampo de mesa" quando há tampo de 25 mm ou mais (só texto). EN/ES feitos.
- **LIVRE-FILEIRA:** `rowFix` não se aplica a móvel livre (ver HISTORICO_ERROS).
- **Provisórios (o Adauto confirma):** curvo = 1400 × 600 com a frente em arco de flecha 100; topo do tampo a 750 do chão; trapézio isósceles; ângulo do trapézio é resultado dos lados em mm inteiro (digitando o ângulo, o lado da frente vai pro milímetro mais perto).
- **Cuidados achados na implementação:** o desenho do corte não pode chamar `partsOf` por peça (PERF-CORTE): só o móvel-tampo é consultado, pela cópia que o plano já guarda.
- **Não verificado:** iOS e aparelho real; os dois testes de tradução não rodam no Chromium em `file://` (o `fetch` do dicionário falha, igual aos outros `testI18N_`).
- **Testes:** `testESCRITORIO_TampoContorno…` (DadoEProjetoAntigo, 3DEPlanta, NoPlanoDeCorte, NoDxf, FitaPeloPerimetro, EditarPorNumero, CamposDoModulo, TextosETraducao).

## ESCRITÓRIOS · entrada do menu na aba Ambiente (pedido do Adauto 04/12/2026; Chefe 05/12; Claude 8)
- **Onde:** aba Ambiente → "💼 Escritórios" (logo depois da escolha do ambiente; quando existir a seção "Onde criar os módulos" da área livre, fica logo abaixo dela e liga o modo Área livre de sempre ao criar). Fechada por padrão; aberta, mostra as 7 categorias do pedido: Tampos, Pés, Estruturas, Gaveteiros, Complementos, Mesas completas, Construir do zero.
- **Não é editor separado e não tem regra própria.** Cada botão chama o que já existe: item da categoria 💼 Escritório do catálogo (o toque de sempre no item), `ESCR9.mesaL/tampoL/acessorio/doZero` e `TAMPO.novo(f)`. A lista é montada na hora a partir do que existe (catálogo + funções): botão só aparece se a função dele existe; categoria sem item não aparece. Nada do catálogo foi tirado nem mudado.
- **Classificação dos itens do catálogo (decisão minha, o Chefe confirma):** com marca de mesa → Mesas completas; "Tampo …" → Tampos; gaveteiro → Gaveteiros; "do zero / vazio" → Construir do zero; prateleira suspensa e aéreos → Complementos; o resto (armários, estante) → Estruturas. Rodízio ficou em Pés.
- **Medidas:** as padrão de cada função (sem pergunta nova). A pessoa muda depois, tocando no móvel.
- **Criação:** o menu só chama a função (uma lógica só): nascer na área livre sem depender da parede é regra do próprio `ESCR9`/`TAMPO` (E5, Claude 9). O menu garante um passo só do desfazer e deixa na tela a mensagem da função. Itens do catálogo: caminho do catálogo, sem mudança.
- **Não verificado:** junto com o menu "Onde criar" da área livre (ramo claude/area-livre) só em ensaio local, não na bateria; aparelho real.
- **Teste:** `testESCRITORIOMENU_…`.

## MEDIDAS-POLEGADAS · terceira unidade de tela (pedido do Adauto 06/12/2026; plano aprovado pelo Chefe; Claude 9)
- **Só tela e digitação.** Projeto, `partsOf`, plano de corte, orçamento e DXF continuam em mm. O app passa `?un=in` (também aceita `inches`/`pol`); o teste troca com `arqueUnidade('in')`. mm e cm continuam iguais a antes (bateria `testUNIDADE_*`).
- **Formato:** fração de 1/16" (`23 5/8"`). `UN.num`/`UN.len`/`UN.med` (peça, campo, lista, corte, chapa) arredondam **pra baixo** no 1/16" (a peça nunca fica maior que o desenho). `UN.cota` (cotas `dimS/dimV/dimH` e "Parede") arredonda pro **mais próximo** (P3 do Chefe).
- **Digitação:** `23 5/8` · `23-5/8` (número misto, sem espaço) · `23.625` · `23,625` · `5/8`, com `"`/`in` opcional; conta com + e − entre medidas (`exIn`); também `600 mm`/`60 cm`/`1.840,5 mm`. ~~Vira mm pra cima no 0,1~~ **(§5, erro comprovado 06/12/2026, ver HISTORICO · MEDIDAS-POL-DECIMO): grava o mm INTEIRO de baixo do exato** (`inMm`: 23 5/8 = 600,075 → 600; 35 5/16 → 896). Depois do Enter o campo mostra a fração. **EXIBIÇÃO DIVIDIDA (Chefe 06/12/2026, provisória até o Adauto confirmar):** CAMPOS e eco do digitado (`UN.campo`, `inStr(…,'campo')`, avisos de campo e mínimo/máximo) com tolerância de 1 mm, pra 23 5/8 digitado voltar 23 5/8; PEÇAS, lista de corte, plano, chapa, orçamento/PDF de peças e etiqueta (`UN.num`/`UN.len`/`UN.mmT` padrão) com floor ESTRITO — peça de 600 mm sai 23 9/16", a peça na tela nunca maior que a peça real; cotas do desenho no mais próximo (`UN.cota`). A cota do módulo no 2D (largura/altura do módulo, rótulo da planta e da pedra) usa o modo do campo (`UN.campo`), pra mostrar a mesma medida do campo (sonda do Claude 8, 06/12/2026).
  - **Polegada ≠ mm com décimo, POR DESIGN (Chefe 06/12/2026, decisão B; achado do Claude 4 na 79f0080b):** em mm o campo grava o décimo digitado (2 casas: "636.5875" → 636,59) e a polegada grava o mm inteiro de baixo (25 1/16" = 636,5875 → 636). Com o mesmo valor, a polegada dá resultado diferente do mm com décimo em ~10% dos casos (756 de 7497 no catálogo; 71 nos 8379 do Claude 4), ex.: Canto L lado do canto 458 × 457, torre forno/eletros w 25 1/16" 1 × 2 portas, Torre por vãos h 86 9/16" 16 × 17 linhas de corte, fundo partido. É assim pra cumprir o §5 do CLAUDE.md (regra do Adauto: a peça nunca maior que o desenho), que vale mais que a régua "pol = mm". O módulo gravado é a verdade (§4): 2D, 3D, corte e orçamento saem dele. O erro do mm com décimo está no HISTORICO (MM-DECIMO-PECA-MAIOR), pra leva própria.
- **Campo sem mexer:** em polegada a tela arredonda; o `.value` de um campo que a pessoa não editou devolve o mm exato de antes (`__unMm`), pra nada mudar sozinho (§12).
- **DXF:** continua `$INSUNITS=4` (mm), coordenadas em mm (P1).
- **Nativos (commit separado):** Ajustes ganham "Polegadas"; escolher inglês passa a unidade pra polegada só no momento da troca de idioma (atualizar não muda nada, P2); nota do caderno continua gravando MM/CM/M (polegada só na tela).
- **Testes:** `testMEDIDAS_PolegadaMostraFracaoArredondaPraBaixoEDigitacao`, `testMEDIDAS_TrocarMmCmPolSalvarReabrirProjetoIgualEmMm` (falham na base 6375d0b6, passam aqui).
- **Sonda do Claude 8 na a772b1fc (Chefe 06/12/2026), só em polegada:**
  1. Campo aceita a unidade escrita (`600 mm`, `60 cm`, `0,6 m`, `24"`) e grava o mm exato (`UN.sufMm`). Texto que não dá pra ler vai pro mesmo aviso do campo (`__ptNaoEntendi`); limite já avisava pelo `setv`. Confirmar o campo sem ter mudado não regrava o texto arredondado (600 não vira 598,5). No cm, o teclado de verdade já avisa (commit → `ex` → aviso); só o `input` sintético ignora calado, e o cm não foi mudado.
  2. ~~Observador do DOM (`UN.inTxt`/`MATX`)~~ **SAIU (decisão do Chefe 06/12/2026, sonda do Claude 8):** reescrevia texto da pessoa ("Cozinha 600 mm" → 23 9/16" na lista de clientes, §3/§12), deixava o 2D ~50% mais lento em 430 e não pegava o payload do orçamento. Agora é **na fonte**: `UN.mmT(x)` (texto "N mm" escrito pelo código; em mm e cm devolve o mesmo texto de antes) e `UN.pol(t)` ("(mm)" → "(in)" só em polegada), nos textos achados pela sonda: aviso de mínimo/máximo (`medRecusa`), "passou de"/"folga entre vãos" (configurações), perfil G "parede de 1,5 mm … encosta", rodapé de pedra "recua mais", "Placa · corpo", "espessura · altura do piso à pedra", "Cada vão novo", "A soma das larguras", "Dividir N por igual → … cada" e o toast, "Medidas dos lados (mm)", nome do conjunto no lote (`assin`), lista "Móveis do projeto" do orçamento (payload do `makeQuote`), refilo e "2/3/4 até …" das dobradiças na lista de corte e no plano. Nome de material fica em mm (MDF 15 mm, fundo 6 mm, fita 22 mm, serra 4 mm, corrediça 450 mm, caneco 35 mm).
     - **Fica em mm (igual ao modo cm de hoje):** os demais textos escritos à mão com "mm" (~1900 no editor) continuam com a unidade escrita. Lista pra leva seguinte (Chefe decide).
  3. Décimo: 23 5/8 grava 600,1; `partsOf` (cl/cw), `cutLines`, `dxfPecas` e orçamento ficam iguais aos do módulo de 600 mm (RNDC: o décimo vira folga).
  - Teste: `testMEDIDAS_PolegadaSufixoAvisoTelaSemMmEDecimoForaDaPeca` (falha na a772b1fc).
- **Re-sonda do Claude 8 na e635eecd:** `1/0` não é medida (antes lia 1"). Aviso do campo recusado ("você digitou … e não foi aplicado") e "passou de … para …" em polegada (antes: número em mm com a palavra "in"). A caixa "Não entendi" mostra o texto como foi digitado.
- **Testes:** `testMEDIDAS_TextoDaPessoaIntactoEDesenhoSemPesoEmPolegada` (cliente "Cozinha 600 mm" intacto; draw em pol ≤ o do cm + 10%: o cm já pesa ~15–25% sobre o mm pelos passes de texto do 2D, e a polegada usa os mesmos), `testMEDIDAS_PolegadaCatalogoInteiroPecaNuncaMaiorQueODesenho`.
- **Nativos (revisão do Claude 6):** R1 frase "Em polegadas, a nota nova do caderno continua em mm." (en/es) nos Ajustes; R2 o tour do Windows troca o idioma com `I18n.set(…, pessoa = false)` e não muda a unidade (teste `TourUnidadeTest`).
- **Pendência:** `engenharia/PENDENCIAS_POLEGADAS.md` (textos com mm escrito à mão, régua do cm).
- **Lista B ampliada (Chefe 06/12/2026):** peças livres (lista "Tampo da mesa · …" e editor de peças), torre por vãos ("Vão N · … · N mm" nas abas 2 e 3, "Prateleira fixa N · N mm", toast "Vão aberto pra"), canto L (recuo automático/calculado), "⚙ Chapa da base" (a serra fica em mm), "Montante N da dobradiça · N mm" (nome da peça convertido SÓ na tela, `UN.nomeP`; o `partsOf` não muda), "Espessura do fundo (mm)" fica em mm em polegada (opções são material). Teste `testMEDIDAS_ListaBPecasLivresTorreMontanteChapaEmPolegada`.
- **Claude 4 (06/12/2026), mais 3 de peça, floor estrito:** toast "Cópia de … como peça livre · L × A", "Só até a cava: a peça fica com N de profundidade", e na explicação da peça (`UN.nota`) as folgas "fica N mm" / "começa N mm" do canto L (o resto da explicação segue em mm com "mm:" na frente; o `partsOf` não muda). Teste: texto de peça ≤ mm da peça de 0,1 em 0,1 de 1 a 3000 mm.
- **iOS:** `I18n.aoEscolher` no FIM do `init()` do AppModel (CI 06/12: capturar self antes das propriedades não compila).
