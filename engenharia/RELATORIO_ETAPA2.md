# Relatório final · ETAPA 2 + ETAPA 3 + pedidos de 28/11

Versão para revisão: **`claude/etapa-2-integracao` 084fcf75** (28/11/2026). Redigido pelo Claude 5 para o Chefe. Só documento, nenhum código.

Fontes:
- `CONTROLE_ETAPA2_2026-11-26.md`, `HISTORICO_ERROS.md` e `DECISOES_TECNICAS.md`;
- as mensagens dos commits;
- as baterias e sondas rodadas pelos agentes.

**Regra deste relatório:** nenhum status foi suposto. Só entra o que tem commit, teste ou registro. Onde falta evidência, está escrito **não verificado**. Todo SHA citado foi conferido como ancestral do 084fcf75.

## Como ler

| Coluna | O que quer dizer |
|---|---|
| Implementado | Commit com a mudança (SHA). |
| Bateria (Chromium) | Teste no commit + bateria do editor no Chromium (`tools/bateria_editor.py`), a 1366 e a 430. |
| CI (simulador) | Testes iOS no simulador (iPhone, iPad, iPhone 375) pelo `ios.yml`. Android/Windows: mesmo `editor.html`, sem bateria própria registrada. |
| Aparelho físico | Teste num aparelho real. **Nenhum registro nesta versão: NÃO para todos os itens.** |
| Pendente / não verificado | O que falta ou o que ninguém conferiu. |

## Baterias e CI

| O quê | Resultado | Evidência |
|---|---|---|
| Bateria do editor no 896681d (= 14f0e906 + inventário), 1366 | 691/692. A falha `testDESFAZERTODOS_EspelhoEMoverNo3D` dependia do defeito do TAMP3D; o teste foi ajustado em 45962a2 (Claude 6), que já está no 084fcf75. Bisect: passa no 9d4d560, falha no 2cd8fad. | Claude 5 (28/11) |
| Os 4 DESFAZERTODOS no 5e2bf68b | passam | Code 1 (informado pelo Chefe) |
| Testes que travavam a homologação (Furação 120, menu da Gaveta, inventário de menus) | passam a 1366 e 430 | 6eb5404, 29b800d, 896681d |
| **Bateria final no 084fcf75** | _(Code 1 preenche)_ | |

### Resultado do CI

_(Chefe preenche: iPhone, iPad, iPhone 375, atualização por cima; Android; Windows.)_

### Parecer do Code 1

_(Chefe preenche.)_

## A. O que entrou nesta versão (ETAPA 3 e pedidos de 28/11)

Aparelho físico = **NÃO** em todas as linhas. CI = ver "Resultado do CI".

| Tema | O que mudou | Implementado | Bateria (teste) | Pendente / não verificado |
|---|---|---|---|---|
| **Bases · 3 modelos de montagem** (Adauto 28/11) | (1) Lateral alinhada com base; (2) Lateral sobre base (fixo); (3) Lateral sobre base (auto). Ajustes = padrão do módulo novo; cada módulo troca o seu na aba Estrutura, com ↶/↷. Vale em toda família com base (decisão do Adauto: sem restrição por altura ou tipo). Canto em L: (1) desce as laterais do fim até o chão. | fb1c1a0, dec4c20, 332dea8; correções 29b800d (linha não vaza para o menu da Gaveta) e 6eb5404 (prSave não migra a furação) | `testBaseMontagemTresModelos…` (72 casos), `testBaseMontagemAjustes…`, `testBaseMontagemTodasAsFamiliasComBase…` (90 casos); inventário 896681d | Auditoria do Code 1: 106 casos (informado pelo Chefe). Desenhos aprovados: `diagnosticos/etapa2/claude5/base_montagem_comparativo.png` |
| **Rodapé contínuo da frente** | Módulos novos encostados e compatíveis (altura, cor, recuo) ganham um rodapé só, em pedaços de até 2700 mm cortados na junta. Cor pela lista de corte; orçamento na categoria certa, com fita. Projeto antigo: sugestão "Fazer rodapé contínuo". | 8e790e1, b206ecd; testes 65b2505, e66e670 | testes nos commits; DXF 312 textos/156 contornos; inventário `rfc=sep` | — |
| **Rodapé com folga** | Até 30 mm de folga (como o tamponamento) também une, com opção de unir/separar no próprio rodapé. | 5e2bf68 | teste no commit | — |
| **Régua em pé (RÉGUA-8)** | Tamponamento de 30 mm em módulo novo nasce sem a régua em pé de 80 mm por dentro. A marca é `m.tpSemPe`, não `m.xp`. Projeto antigo: botão "Tirar a régua de dentro". | e21bef0, e3d1dcd, fe4596f, 594ac2c; inventário 469b785 | `testREGUA8_…` (lista = 3D = corte, orçamento ao centavo, reabrir, duplicar, ↶) | — |
| **Canto cego 8 cm** | Divisória interna de 8 cm encostada na frente e prateleira inteira atrás dela. Só em módulo novo; projeto antigo tem o botão "Divisória com 8 cm". Profundidade digitada respeitada. | 88887e3, 716555d, 4085201, 4dd12bd | `testDIVCEGO…` | — |
| **Tamponamento em todos** | Tamponamento inferior/superior à mostra em todo módulo. Quando não gera peça, aparece desligado com o motivo; no canto em L aéreo também. Nenhuma seção abre vazia. | 7c9e80c, 71d3232 | testes nos commits | — |
| **Nada sozinho ao abrir** | Abrir um projeto não muda nada: eletro, cooktop, moldura do canto e encaixes ficam como foram salvos. Diferença do padrão = aviso com botão, prévia e ↶. | 3f79f7a (varredura de autonomia, §12) | teste no commit | — |
| **Ímã (versão B)** | O ímã do canto só age no arrasto manual (2D e 3D), com 🧲 nos Ajustes. Encaixe preciso, nenhum vizinho anda, ↶/↷. Criar ou mudar medida, porta, tamponamento ou parede = só sugestão. | b1f07b8 (+ af15193, de4b854, cdfe7a8, 2749e01) | `testCantoImaDuasVersoes…`, `testModulosDeParedesDiferentes…` (6 arrastos), `testImaLigadoNuncaMove…` (c079694) | — |
| **Arrasto 3D e tamponamento do vizinho (TAMP3D)** | Soltar no 3D chama o mesmo `tampJunta` do 2D: tirar o tamponamento do vizinho vira sugestão. | 38fe1a0; teste ajustado 45962a2 | `testDESFAZERTODOS…` (arrasta o gaveteiro) | — |
| **LED** | O LED usa o toque comum (`pecaNoToque`) e vai na chapa da peça, não na dobradiça. Escolha só com ambiguidade real. "No módulo escolhido" mostra o destino antes. O botão mostra estado e ação. | 4d43b93, 7538542, c4e6561, 1a9d7a6, 5a243b3, 3674ecd, 9b0d61f | s54 (6) e (6p), testes nos commits | ver métricas |
| **Micro-ondas travar** | 🔓 Travar igual à geladeira. | 9b0d61f | teste no commit | Travar nos outros eletros: decisão aberta (seção C) |
| **Destaque e seleção no 3D** | O toque escolhe a peça visível (também pequenas, de lado e com zoom). A ferragem sem pk passa o toque para a peça de trás e não acende junto. Destaque das réguas, do canto em L e da frente com recorte. | 8698cf3, b3029da, 7d8eb2d, 84c223d, cc5a20a, 824a091 | s54 (seção B), `testFERRTOQUE…` | — |
| **Furação 120** | Instalação nova = 120 no centro do caneco; instalação antiga fica com 100. O defeito vinha do embrulho das bases (prSave chamava `STD()` reentrante) e foi corrigido na causa. | 6eb5404 | `testFuracaoPadrao120…` a 1366 e 430 | — |
| **iPhone** | Job `iphone375` no `ios.yml` (iPhone SE 375, sem publicar). Testes que rolam até o alvo a 375×667. Recuo das strings `#"""` que impedia compilar no Xcode. CI iOS 715 (MEDOBJ, SCRIPTINTEIRO). | 41488b6, c4d0da0, 9de2591, 3b42db5 | CI (ver "Resultado do CI") | Abertura lenta do iPhone: ok no simulador, **não verificada em aparelho** |
| **Desempenho do toque** | Escolher peça no 3D não refaz a cena (só troca as cores; resultado idêntico ao build cheio). Toque em porta com o 3D aberto: 4 → 3 builds. | 97b47eb, 3d07cc3 | testes nos commits | PORTA-RAPIDA (2): decisão aberta |
| **Rótulo do puxador (PX-ROTULO)** | O quadro do puxador usa o nome do cartão; a frase "0 mm mais baixa" só aparece onde há perfil. Só texto. | efee930 | `testPXROTULO_…` | — |

## B. Métricas

### s54 · toque e destaque no 3D (Chromium headless, SwiftShader)

Catálogo inteiro + 5 projetos (fila com aéreos, aéreo sobre balcão, nichos, canto L, canto cego), em 3 ângulos × 3 zooms. Verdade: a caixa do 3D mais perto do olho no ponto tocado. Detalhes do método em `evidencias/etapa3/s54_ANTES_5067fec.md`.

| Medida | ANTES 5067fec · 1366 | ANTES 5067fec · 430 | DEPOIS · 430 (prévia¹) | Vistas extremas · 1366 (169691cd) |
|---|---|---|---|---|
| Acerto geral | 59,3% (6238/10513) | 50,5% (3867/7650) | 99,4% (7667/7716) | 100% (1918/1918) |
| **Acerto inequívoco** | 79,1% (1867/2359) | 85,9% (741/863) | **100% (848/848)** | **100% (514/514)** |
| Inequívoco por zoom (1× / ~2,6× / ~6,7×) | 85,2 / 82 / 68% | 79,3 / 86,6 / 90% | 100 / 100 / 100% | 100 / 100 / 100% |
| Pegou o vizinho | 45 | 52 | 0 | 0 |
| Peças pequenas | 45,7% | 41,5% | 99,1% (5656/5705) | 100% (759/759) |
| **Destaque certo** | 46,9% | 41,8% | **100% (7699/7699)** | — |
| Toque mudou o projeto | 0 | 0 | 0 | — |
| LED de módulo no módulo certo | 5/5 aceitos (13 recusados pela regra antiga) | idem | 100% (18/18), prévia confirmada nas 18 | — |
| LED na peça (6p): peça, módulo e superfície certos | — | — | 100% (252/252); 24 recusas com aviso (§12), nenhum LED sem aviso | — |

¹ A prévia é um merge local de Claude 3 + Claude 4 (28/11), feito para validar a sonda. **Rodada oficial ANTES 5067fec × DEPOIS 084fcf75 a 1366 e 430: rodando (Claude 5).** A tabela entra em `evidencias/etapa3/` quando acabar.

Vistas extremas (169691cd): ângulos de −0,2 a 1,5 de pitch e ±1,5 de yaw, todos 100% (`evidencias/etapa3/s54_vistas_extremas_169691cd.txt`).

### Tempo do toque

| Medida | ANTES | DEPOIS | Fonte |
|---|---|---|---|
| Toque no 3D, p50 / p95 (s54, 430, Chromium) | 4,6 / 11,2 ms | 5,9 / 17,8 ms (prévia) | s54 (5_ms). O DEPOIS faz a escolha exata (`pecaNoToque`), por isso custa ~1 ms a mais no p50. |
| Destaque da peça escolhida (CPU 6× mais lenta) | 280 ms | 2 ms | 97b47eb (TOQUE-RAPIDO) |
| Toque que escolhe peça (CPU 6×) | 420 ms | 89 ms | 97b47eb |
| Toque em porta com o 3D aberto | 4 builds | 3 builds | 3d07cc3 (PORTA-RAPIDA 1) |
| LED na peça, p50 / p95 | — | 22 / 45,5 ms | s54 (6p), prévia |

Aparelho físico: **NÃO** medido.

## C. Pendências e decisões abertas do Adauto

| Assunto | Estado | Fonte |
|---|---|---|
| Isométrica | Decisão aberta do Adauto. Os botões Isométrica/Cima/Lado do ⋯ Mais funcionam (VISTA-3D: a câmera inteira volta no `org3api.cam()`). O que falta decidir está com o Chefe. | HISTORICO VISTA-3D |
| Largura na parede esquerda | Decisão aberta do Adauto (detalhe com o Chefe). | — |
| Travar nos outros eletros | Micro-ondas já trava igual à geladeira (9b0d61f). Falta decidir os outros eletros. | 9b0d61f |
| Raio X | **Adiado pelo Adauto** ("Deixa raio x pra depois"). Não existe em nenhum ramo. | `evolucao/LEVANTAMENTO_visualizacao.md` |
| PORTA-RAPIDA (2) | Só a parte (1) entrou (3d07cc3). A (2) espera decisão. | HISTORICO PORTA-RAPIDA (1) |
| Redesenho parcial do 2D | Não implementado; espera decisão. | — |
| Sugestões do 7.8 | Esperam decisão do Adauto. | CONTROLE_EVOLUCAO_PRO |
| Item 40 (B): fita nas réguas de engrosso do tamponamento de 30 mm | O plano mostra 4 lados e o orçamento não cobra. O Chefe levou ao Adauto. | s52 |
| Item 40 (C): aéreo basculante | O orçamento cobra 2 dobradiças e o 3D não desenha. Encaminhado ao Claude 3. | s52 |
| Item 4 · porta do forno (V1-FORNO) | **Não reproduzido** (20 cenas). Precisa de vídeo ou aparelho. | HISTORICO |
| Item 17 · homologação independente | Em andamento: bateria final do Code 1 no 084fcf75 + CI. | — |
| Teste em aparelho físico (iPhone, iPad, Android, Windows) | **Nenhum registro nesta versão.** | — |

## D. Itens 1–42 da ETAPA 2

Aparelho físico = **NÃO** em todos.

| # | Pedido (resumo) | Resp. | Implementado (SHA) | Bateria (teste) | Pendente / não verificado |
|---|---|---|---|---|---|
| 1 | Espelhos: qualidade, jateado com LED, botão do LED, vidro | Claude 3 | 5b6a06d, 4152c81, c1a8e78 | `testE2ITEM1_…` | — |
| 2 | Bases lado a lado (≤2700), base atravessada no L e no canto cego, unir/separar | Code 2 + Claude 5 | a74b638, 99f69c7 (Unir completo: base, rodapé, travessa e moldura corridas), f8a078f, 49abaf5, b7ebfc3, 8086809 | `testEtapa2BasesNaoSeUnemSozinhas…`, `testCantoLBaseAtravessada…`, `testCantoCegoRodapeAtravessado…` | — |
| 3 | Dobradiças metálicas | Claude 3 | 2f1734f | `testE2ITEM3_…` | — |
| 4 | Porta do forno; relógio; texturas | Claude 3 | c362bd8, c7e085a, 6386f93 | `testE2ITEM4_…`, `testE2V1_PortaDoForno…` | V1-FORNO **não reproduzido** |
| 5 | Portas do canto a 165° | Claude 3 | 4957eea | `testE2ITEM5_…` | — |
| 6 | Travessas e régua do canto | Code 2 | 02c6902, 643c6dd | `testEtapa2TravessasDoCanto…` | — |
| 7 | Canto cego E/D conforme a referência | Code 2 | 78dc1ed, ad13f0f, ede1d0a, 949e3f0, 88887e3 | testes nos commits | — |
| 8 | Estrutura do canto A/B, recuo | Code 2 | cf788da | `testEtapa2EstruturaDoCantoAB…` | — |
| 9 | Câmera no 2D; editar o canto no 2D | Claude 4 | a8e7513, 6fde6c4, df82e50, 07bb3fb | testes nos commits | — |
| 10 | Aba Divisões: divisórias primeiro | Claude 4 | 5134a84 | `testDIVORDEM_…` | — |
| 11 | Modelos de porta, recentes, puxadores | Claude 4 / Claude 3 | bd2de0d, 9225834, c3833e9, efee930 | `testPORTAMODELOS_…`, `testE2ITEM11_…`, `testPXROTULO_…` | — |
| 12 | Ordem da aba Tamponamentos | Claude 4 | 10ed13f | `testTAMPORDEM_…` | — |
| 13 | Custos fixos na biblioteca de preços | Claude 5 | 364c88b | `testCustosFixosNaBibliotecaDePrecos…` | — |
| 14 | Desempenho | Code 1 | b85ea5f, 6784eff, 681e464 | `testPERFCORTE_…` | aparelho: ver `PERFORMANCE.md` |
| 15 | Controle central | Chefe | controle | — | — |
| 16 | Regras permanentes | todos | CLAUDE.md | — | — |
| 17 | Homologação independente | Code 1 + Chefe | — | bateria final do Code 1 | **em andamento** |
| 18 | Canto E/D para 5, 6 e 8 | Code 2 / Claude 3 | 643c6dd, cf788da, 4957eea | testes de 5, 6 e 8 | — |
| 19 | Composições prontas da frente | Claude 4 | 27b257b, 9e80e24, aa72309, 3ca951d | `testFRENTECOMP_…` | auditoria de fabricação do Code 1: não verificada |
| 20 | Fita por lado no ArqueCut | Claude 5 | 7a90dce | `testFitaManualPorLado…` | — |
| 21 | Bases unidas sozinhas | Code 2 | a74b638, 99f69c7 | `testEtapa2BasesNaoSeUnemSozinhas…` | — |
| 22 | Travessa frontal sobe sozinha; opções não se desativam | Code 2 | b2382ff | testes no commit; inventário 19c1c4c (tt=teto) | — |
| 23 | Movimento segue quem olha | Claude 3 | 6811d27, 37ad115 | `testE2ITEM23_…` | — |
| 24 | Medidas contraditórias | Code 1 + Claude 3 + Claude 4 | 5329942, 33ffaf0, c7cbedc, f81c0af, 9d594eb | `testCRUZA3DID_…`, TIPO-SEGUE, CABEC-MEDIDA | resto da auditoria: não verificado |
| 25 | Janela: 1 toque seleciona, 2 abrem | Claude 4 | 0dbeba5 | `testTOQUEJANELA_…` | — |
| 26 | Módulo no 2D: 1/2 toques, arrasto, zoom | Claude 4 | 933e964, 53344a3 | `testTOQUEALCA_…`, TOQUE-PECA | toque real em aparelho: NÃO |
| 27 | Auditoria de toques | Claude 4 | 933e964, f51cc69 | `testTOQUEALCA_…` | toque real em aparelho: NÃO |
| 28 | O cliente controla o projeto | todos | CLAUDE.md §12, 3f79f7a | varredura de autonomia | — |
| 29 | Pendências antigas | Code 1 → Chefe | ver abaixo | — | — |
| 30 | Risco N11: plano de corte sob carga | Claude 5 | 44475b2 | `testPlanoDeCorteNaoDependeDoRelogio…` | — |
| 31 | Risco confineAll/roomClamp | Claude 5 | 787f485 | `testConfineAllRoomClampNaoEscrevem…` | — |
| 32 | Travessa frontal em todas as plataformas | Code 2 | b2382ff | testes no commit | — |
| 33 | Moldura não adiciona | Code 2 | b2382ff | testes no commit | — |
| 34 | Auditoria de todos os botões | Code 2 + Claude 4 + Claude 5 | Claude 5: aa745d5, 3eef70a, 886255e, b8bb2e2, 530a122, af52826; 154591e | `testItem34…`, sonda s51 | telas do app nativo (backup, novidades, Nota, lixeira): não verificado |
| 35 | Regra de autonomia documentada | Chefe | CLAUDE.md §12 | — | — |
| 36 | Rejeição de palma e caneta | Claude 4 | bc58226 | teste no commit | aparelho com caneta: NÃO |
| 37 | Campos numéricos | Claude 4 | 35c8cb2, 80e539e, cf5699e | testes nos commits | — |
| 38 | Medida no 2D: perguntar quando ambíguo | Claude 4 | 76192cc | teste no commit | — |
| 39 | Contaminação entre paredes | Claude 3 | d3862ce, b780ebf | testes da parede do lado | — |
| 40 | Cruzamento integral de dados | Code 1 + Claude 5 | ea45620 (sonda s52), 4fe01ae | `testItem40CorredicaDoCaixote…`; s52 em mm e cm | (B) e (C) na seção C |
| 41 | Precisão e experiência profissional | Code 1 + Claude 4 | d1d9aa7 (parte) | teste no commit | escopo completo: não verificado |
| 42 | 5º agente: itens 13, 20, 30, 31 | Claude 5 | ver 13, 20, 30, 31 | — | — |

### Item 29 · pendências antigas (classificação do Code 1, 27/11)

| Pendência | Estado |
|---|---|
| A31, TOQUE-430, atualização por cima no iOS, apmodels corrompido | concluídos e publicados (5067fecc) |
| Abertura lenta do iPhone | parcial: ok no simulador, **sem verificação em aparelho** |
| Riscos N11 e confineAll | feitos (44475b2, 787f485) |

### Item 40 · parte financeira (Claude 5, sonda s52)

Cenário: 3 ambientes de um cliente e orçamentos de 1, 2 e 3 ambientes, em mm e em cm.

Bate ao centavo e à unidade:
- soma das linhas = total;
- por módulo = total;
- chapas = plano de corte;
- peças da lista = peças do plano;
- salvar e reabrir;
- mm × cm;
- arquivos do backup;
- consolidado, com o custo "uma vez por serviço" entrando uma vez só.

Corrigido: corrediças do caixote de gavetas no orçamento (4fe01ae).

Não verificado: as telas de exportar/restaurar backup do app nativo, e puxadores no 3D × orçamento.

## E. Resumo

- **Implementado, com teste na bateria do Chromium:** todos os temas da seção A e os itens 1–14, 18–28, 30–34, 36–40 e 42.
- **Parciais:** 24 (resto da auditoria), 41 (escopo completo), 19 (auditoria de fabricação).
- **Em andamento:** 17 (homologação: bateria final do Code 1 no 084fcf75 e CI).
- **Decisões abertas do Adauto:** seção C.
- **Aparelho físico:** **NÃO** testado em nenhum item desta versão.
- **Nada publicado:** TestFlight, App Store, Play, APK e Windows dependem da autorização expressa do Adauto (CLAUDE.md §7).
