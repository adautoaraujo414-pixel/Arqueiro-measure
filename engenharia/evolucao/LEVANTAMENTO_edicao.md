# Levantamento técnico · edição (seleção, trava, cópia, espelhar, ímã, mover, setas 3D, histórico, lote)
Arquivo: `evo.html` (editor.html do ramo claude/evolucao-pro-integracao, 16.678 linhas). Só leitura. "snap" = chama `snap()`.
Atenção: o desfazer real é o HIST (ver §8). `snap()` sozinho não cria passo; ele marca `__edited` e empilha `hs` (legado).

## 1. Seleção
| O quê | Linha | Faz | Tela | snap |
|---|---|---|---|---|
| `S.m` toque no módulo (`#mod`, data-mi) | 1607-1615 | 1º toque só escolhe (vira pan); com o módulo já escolhido, arrastar move (`drag={t:'m'}`) | 2D | não |
| `tapCount(k,ev)` / `TQK` / `SEL={mov:10,dt:350,dd:40}` | 1028-1032 | conta 1/2/4 toques no mesmo alvo (limites em px de tela) | ambos | não |
| 2 toques no módulo / 4 toques = trava | 1585 | n4>=4 chama `lockToggle`; 2 abre edição | 2D | via lockToggle |
| `modAt` / `modAtX` | 4628 / 4630 | módulo sob o dedo (pickFace, nome "mi:peça") | 3D | não |
| `one3(cx,cy)` | 4631 | toque no 3D: escolhe módulo, dica "segure o dedo" | 3D | não |
| `window.MZ3I` | 4627, 4639, 4650 | índice do módulo escolhido no 3D (azul 25%, l.4105); `mz3Close` 4638 | 3D | não |
| `peca3` / `sel3` | 4469 / 4470 | peça sob o dedo → `SEL3={mi,pk}`, `S.m=S.mods[mi]`; abre #e3 | 3D | não |
| `sel3` (embrulho MDMV) | 7061-7064 | 2º toque arma "mover" (ver §6) | 3D | não |
| `T3MODE==='peca'` | 7101 | modo peça: toque só edita, não arma mover | 3D | não |
| `RPSEL` (painel 2D) | 226, 1601-1603, 1618 | painel/ripado escolhido; toque no vazio limpa | 2D | não |
| draw-wrapper limpa RPSEL | 12369 | se LAST≠'rp' e sem RPMS, zera RPSEL | 2D | não |
| `RPSEL3` | 4534, 4563, 4587 | painel escolhido no 3D (destacado em 4506) | 3D | não |
| `OPSEL` | 4500, 4548, 4555; 2D 16413 | porta/janela (S.ops) escolhida | ambos | não |
| `ISEL` + `islSel(id)` | 4664, 4699 | **ilha** (S.isl) escolhida; limpa SEL3/MZ3I | 3D | não |
| `ISX` + `pickItem` + `itRender` | 4821, 4964, 5012 | item escolhido no 3D ({k:'mod'/'fr'/'geo'/'rp'/'op'}) com quadro rápido (it4Box) | 3D | não |
| `SELAP` | 3049, 1605 | eletro/objeto (S.fr) escolhido no 2D | 2D | não |
| `RG.sel/dsel/gsel` | 11202, 11398, 11522-11535 | seleção de vão/divisória/grupo no editor do guarda-roupa | 2D | não |

**RPMS (vários painéis)**, 3118-3183: `var RPMS=[],PLTAP,PLN,PLDIR,PLAREA='sel'` (3118). Só para **placas lisas**: `plSel()` (3119) filtra ids que ainda existem e são `liso`. Marcar: (a) caixinhas no painel `plHtml` (3137-3140, change `data-plck` 3152); (b) botões `all`/`none`/`tap` (3149); com `PLTAP` ligado, toque na placa no desenho alterna o id em RPMS (1603); placa não lisa → aviso. Desenho realça `RPSEL||RPMS` (1420). Uso: `plDivide()` (3127, **snap**) junta as marcadas numa caixa (`plBox` 3120, ou `plVao` 3122 com PLAREA='vao') e redivide em N placas; resultado vira RPMS novo (3131). Também usado por trena (3310, 3316) e teto inclinado (10058, 10099). `PLAREA` NÃO é seleção por área: é "na área das placas marcadas" × "no vão inteiro".
`RPSA` (9146-9194): retângulo arrastado no 2D, mas só para **posicionar ripado/painel novo** no vão (saStart 9190), não seleciona itens existentes.
**Não existe** seleção de vários módulos nem laço/retângulo de seleção de módulos (busca por laço, selRect, MSEL, multiSel, "vários módulos" sem resultado de seleção).
Reaproveitar: `tapCount`/`TQK`/`SEL`, padrão RPMS (lista de ids + filtro de existência + realce no draw), `pickItem`/`modAtX`, `plBox` para caixa envolvente.
Falta: seleção múltipla de módulos (array de uid, não índice), realce no 2D e no 3D, retângulo/laço, limpar ao abrir/desfazer.

## 2. Travar
| O quê | Linha | Faz | Tela | snap |
|---|---|---|---|---|
| `lockToggle(o,rp)` | 1033-1034 | alterna `o.lock` (módulo ou painel), redesenha 2D/3D, devolve texto | ambos | sim |
| `lockMarks()` | 1036-1039 | 🔒 no SVG de módulo, eletro (f.lock) e painel | 2D | não |
| `[data-mlock]` | 1040 | botão trava/destrava S.m | 2D | sim |
| `[data-qmlock]` / `d.qmlock` | 5035, 5427, 5011 | "🔓 Travar" no quadro rápido do módulo | 3D | sim |
| 4 toques módulo / painel | 1585; 4572, 4593, 7700 | `tapCount>=4` → lockToggle | 2D/3D | sim |
| Geladeira/micro `[data-aplk]`, `apLkOk`, `apLkNm` | 1042, 2784 | alterna `f.lock` (só geladeira e micro-ondas) | 2D | sim |
| `lockAll` (botão 🔓 topo, l.50) | 2673-2677 | trava/destrava tudo: mods, rp, fr, isl + `ops.lk` | 2D | sim |
| `opLocked`, `d.oplk`, `o.lk` | 3349, 3472, 4548 | porta/janela travada | ambos | sim |
| ilha `data-ilk` | 4726 | `a.lock` da ilha | 3D | sim |
| `roLockAll` | 9365 | modo só leitura trava tudo | — | não |
Respeitam `m.lock`: arrasto 2D (1638, 1648), planta (1848, 1907), mover 3D (4655, 4658, `mv3On` 13983), MDMV (7064), setas e e3Fine (4452, 4459), excluir peça 3D (4418), excluir no 3D (6197, 13943-13944), Delete do teclado (7922), troca de parede/junta (4643-4644), canto (645-744), quadro rápido (5444-5467), divisória/porta no 🗑 (2680-2681), confineAll/automáticos (1533, 1964, 2027, 6338, 13734), Desespelhar (`espAntigo`, 13657). Painel `a.lock`: arrasto 2D (1629), 3D (4572-4591, campos disabled 4591, 4653), ímã não estica (3450), 🗑 (2682). Eletro `f.lock`: arrasto 2D (1637), campos (2816), 3D (5881, 5899, 6792, 6973), giro (10000), 🗑 (2683).
**Não respeitam (risco):** `setv` (2026) e os 5 embrulhos não conferem `m.lock`: campo digitado de largura/posição muda módulo travado. 🗑 `delMod` 2D com LAST='mod' (2685) apaga módulo travado (o teclado 7922 e o 3D conferem).
Reaproveitar: `lockToggle`, `tapCount>=4`, `lockMarks`, mensagem padrão "🔒 Módulo travado · 4 toques em cima destrava".
Falta: um ponto único "pode editar?" (hoje é `if(m.lock)` espalhado em ~80 lugares); trava em setv e no delMod 2D (pedir autorização: muda comportamento).

## 3. Copiar / duplicar
| O quê | Linha | Faz | Tela | snap |
|---|---|---|---|---|
| `modCopy(m)` | 9295-9301 | clona JSON, tira lock/_gel, procura lugar livre (lado/cima/baixo, `placeFree`), senão recusa | ambos | sim (9301) |
| botão "⧉ Copiar este módulo" `data-mcopy` | 2035, 9346 | chama modCopy(S.m) | 2D | sim |
| `data-sorc='copy'` | 9272-9274 | ⧉ Copiar no solo/rack | 2D | sim |
| wrapper RO | 9371 | bloqueia modCopy/rpCopy em só leitura | — | — |
| wrapper "Colocar mesmo assim" | 16129-16136 | sem lugar livre pergunta; cópia sobreposta (tira uid, `FORC`) | 2D | sim |
| `rpCopy(a)` | 9342-9344 | clona painel/prateleira com `rpUid()`, testa sobreposição | 2D | sim |
| cópia de painel pra outra parede | 10742-10748 | `⧉ Copiar pra …` | 2D | sim |
| `emDuplica(m,id)` | 15661, 15668-15670 | duplica peça livre (m.pl) ao lado | 2D | sim |
| `window.__e3dup` "⧉ Duplicar" | 4431-4432 | duplica a peça SEL3 como peça livre (EM) | 3D | sim |
| caixa geo `data-qgdup` | 5390 | duplica S.geo com `nid` | 3D | sim |
| ids | `idNovo` 224; `rpUid` 3309; `uid(m)` 11336; D23 `garante/nova/idMod/idPeca` 15871-15893 | módulo tem `m.uid`; peça = uid+'|'+pk. `garante()` roda em todo draw e dá uid novo a objeto desconhecido com uid repetido; `newTpl` dá uid novo | — | — |
Obs.: `modCopy` copia `c.uid` igual; quem resolve é `garante()` no draw seguinte (objeto fora do WeakSet KN). `stkSync` (11343) também zera uid repetido.
Reaproveitar: modCopy (busca de lugar, aviso), rpCopy, `idNovo`, D23 `garante`.
Falta: área de transferência (copiar agora, colar depois/em outro projeto), colar vários, colar no ponto tocado; duplicar no 3D de módulo inteiro (hoje só peça).

## 4. Espelhar × espelho
**Espelhar (inverter):** bloco PAREDE-ESQ-NOVO 13603-13660. `TAMP`/`PAR` (13610) pares trocados; `troca` 13611; `hg` 13612 (l↔r, e↔d); `arvore` 13613; `viraDados` 13620-13626 (tamponamentos, vãos `m.v.reverse()`, dobradiça `v.hg/hgE`, `rtt`, divisórias `1-r` com `espDv`); `vira(m)` 13628-13632 (remapeia `po`, `xp`, `S.cutOff` pela peça espelhada); `window.espVira` 13633. `sync(m)` 13635 vira **sozinho** módulo `espN` quando entra/sai da parede esquerda (`naEsq` 13634), marca `m.espE`. `syncAll` no draw e build (13653-13654), em `lt/rt/partsOf` (13651-13652). `novoVisto` 13641 marca `espN` em módulo novo. `espNomeVe` 13649 e `cutLines` 13650: nome de quem olha. `espAntigo` 13657, `espDesespelhar` 13658 (snap, botão `data-espdes` 13659-13660). Outros leitores de espE: 839, 861, 1117, 2082, 4081; `slSide`/hgI 9930.
Dobradiça manual: `data-hg` 2085/2090 → 2150 (snap). Porta de vidro da abertura: `data-vdflip` 5783/5793 (o.hg e/d). Puxador "em todas" ver §9.
**Não existe** botão "Espelhar módulo" a pedido (só o automático por parede e o Desespelhar de antigo).
**Espelho (vidro):** item `S.fr t:'espelho'` 7490-7509 (`espNovo` 7501, `espW3`/`espDraw3`), `espNoVao` 7540, `espN(v,dq,…)` 9936 (espelho na folha de correr, `v.esp`), reflexo ESPELHO-REAL 4320-4369. Não confundir `espN` (função do vidro, 9936) com `m.espN` (marca do espelhar).
Reaproveitar: `viraDados` + `vira` (já trocam tudo e preservam po/xp/cutOff); `espVira` exposto.
Falta: comando manual "↔ Espelhar" com snap e prévia, sem depender da parede; conferir interação com `sync` (ele desfaria/refaria ao trocar de parede).

## 5. Ímã e alinhamento
| O quê | Linha | Faz | Tela | snap |
|---|---|---|---|---|
| `snapMod(m,k,what)` / `SN` / `DAX` | 1555, 1646 | ímã do arrasto 2D (bordas, só no eixo que andou) | 2D | não (dentro do arrasto) |
| ímã cima/baixo e do topo (linha verde) | 11744, 11749 | encaixa rente/alinha topo no arrasto | 2D | — |
| `rpMagnet()` | 3403, 3441 | painéis grudam (junta), nunca por cima | 2D | não |
| `roomClamp()` | 3470 | rpMergeClose, rpSeamDoor, rpAlignAf, rpMagnet, limites da parede | ambos (chamado por confineAll 1533 e build 4044) | não |
| ímã da trena | 3292, 9054 | pontas grudam | 2D | — |
| `imaOn()` / `PR.ima` / Ajustes "🧲 Ímã" | 13952, 14005 | liga/desliga encaixe no 3D e Planta | 3D/Planta | — |
| canto VERSÃO B (`CANTO_IMA_ARRASTO`, `GES`) | 13350-13380 | encaixe no canto só no arrasto manual; passo próprio de desfazer | 2D/3D | sim (histTick) |
| `imanta(m,S_)` / `LVSNAP` | 13820 | ímã entre móveis livres girados | Planta/3D | — |
| Mover 3D encaixe na parede | 13970 | "🧲 Solte pra encaixar" | 3D | sim |
| ímã de faces/cantos peça livre | 7119 | gruda a 20 px de face | 3D | — |
| `confineAll` | 1533 | (só citar) roda no início de todo draw | ambos | não |
Reaproveitar: `snapMod` (guias), `imaOn`, `GES` (detecção de arrasto real).
Falta: guias visuais no 3D e ímã ao mover grupo.

## 6. Mover
| O quê | Linha | Faz | Tela | snap |
|---|---|---|---|---|
| `drag={t:'m'}` | 1615, 1638-1648 | arrasto do módulo escolhido, zona morta 6 px por eixo, confine, `modHit` | 2D | sim (no pointerdown) |
| passo do arrasto | 1624 `r=v=>Math.round(v/10)*10` | arredonda em 10 mm | 2D | — |
| cancelar com 2 dedos | 1589, 1626 | volta `drag.m` e `hs.pop()` | 2D | — |
| planta `PLD`, `plModRs` | 1848, 1899-1907 | arrastar/redimensionar na planta | Planta | sim |
| MPEND/MDRG "segure o dedo" | 4651-4658 | segurar ≥350 ms e arrastar move; arrasto rápido gira a vista | 3D | sim |
| bolinha `data-mv` | 4458, 4658 | botão mover do quadro | 3D | sim |
| MDMV "2 toques no lugar novo" | 7054-7065 | 2 toques no módulo + 2 no chão/parede (12 s) | 3D | sim |
| `mv3On/mv3Off`, barra `data-mv3pos` | 13983-13991, 13981 | Mover no 3D com X/Z/ângulo digitáveis | 3D | sim |
| menu longo `m3Act('mover'/'mover3d')` | 13932-13941 | leva à Planta ou ao Mover 3D | 3D | — |
| geo 2 toques (GMV) | 6102-6106 | mover caixa | 3D | sim |
| eletro FDR | 6710, 6973 | arrasta eletro com 1 dedo | 3D | sim |
| setas ◀▶ 1 cm de item da pedra `data-itmv` | 2786, 2829 | move cuba/cooktop | 2D | sim |
| setas `mv|±10` | 9976 | move espelho da folha | 2D | sim |
| campos de posição | `inp('x','Da esquerda')/inp('b','Do chão')` 2003, 2043-2056 → `setv` 2026 (+embrulhos 9714, 9805, 13514, 13734, 13750) | ambos (painel) | sim (2026) |
Não há setas ◀▶▲▼ de mover módulo.
Reaproveitar: `confine`, `modHit`, `fitsHere`, `placeFree`, `lvTenta`.
Falta: setas de passo para o módulo (e grupo), passo configurável (hoje fixo 10 mm), mover vários juntos.

## 7. Setas de medida no 3D e quadro #e3
`e3Box()` 4415 (div #e3); `e3Part` 4429; `e3Render` 4432 → `e3Render_x` 4433; embrulhos `e3Render_dm` 7052 (`e3Dims`), `e3Render_fc` 7079 (botão foco), `e3Render_dup` 4431 (⧉). `HD` 4455 = 6 setas `er/el/et/eb/ef/ek` [eixo, sinal] (o `HD` regex da l.11092 é local de outro IIFE). `e3Handles` 4456-4458 desenha setas (`data-hk`) e bolinha mover; só aparece se a peça existe na lista (`SEL3.__ok`). Arrasto da seta 4459-4466 (`DRG`, snap, grava `m.po[K]` via `poEdges`). `e3FineRow` 4440 + `e3Fine(k,d)` 4452 (± fino, snap). `e3Type(a,v)` 7044 (medida digitada, snap, `poAlign`). `e3Bounds` 4453. Excluir peça `d.e3del` 4418 (`pcDelAt`). Tudo confere `m.lock`.
Reaproveitar: e3Handles/DRG/poEdges, e3Type.
Falta: as mesmas setas para módulo inteiro/grupo (hoje é por peça, ajuste `po`).

## 8. Histórico
- `snap()` 361: `__edited=1`, empilha `S.m` em `hs` (máx 40). `hs` só serve para cancelar gesto (`hs.pop()` 1589, 4399, 4431, 13840-13842). `snap=function(){}` temporário em 11421 (rgConvert).
- `HIST,FUT,LASTS,LASTT,UNDOING` 363; `histKey` 364 (ignora mi/m/sti); `histTick()` 365: compara `snapState()` (2852) com LASTS; se mudou e passaram >700 ms desde a última mudança, empilha (máx 100) e zera FUT; dentro de 700 ms **funde no mesmo passo**. `histBtns` 366; `histGo` 367 (UNDOING=true, loadState, preserva VB/tab); `#und` 368, `#red` 369; atalhos 4556, 7917.
- `histTick` é chamado no fim de `draw()` (1406) e em pontos manuais (2382, 2834, 12636, 13361 `PASSO_` com `LASTT=0` para passo próprio, 13378, 15841, 15933/15941 `LASTT=0`). Embrulho 16573-16576 põe `pxStd` só na cópia do histórico.
- `loadState` 2853: se `!UNDOING` → `HIST=[];FUT=[];LASTS=null` (abrir projeto zera, por desenho). Também zeram: `arqueView` 2863, restaurar versão 12388 (faz snap antes, mas o loadState limpa). Preservam: diag3 reler 13412 (guarda `h_`), orçamento `calc` 16030-16035 (UNDOING=true), FITENCOLHE 13767. 22 embrulhos de loadState.
- Não achei "rebuild" no arquivo; `build()` do 3D não toca HIST.
Reaproveitar: histTick + `LASTT=0` para forçar passo separado de cada ação de lote.
Falta: rótulo do passo (o que desfaz), passo único garantido para ação em grupo.

## 9. Edição em lote existente
| O quê | Linha | Faz | snap |
|---|---|---|---|
| `pxApplyAll(px,pxc)` + "✔ Usar este puxador em todas as portas" `data-pxall` | 477-478, 2154 | puxador em todas as portas/gavetas (não vidro) de todos os módulos; grava `S.pxDef` | sim (2154) |
| `data-slc="todas"` | 9971 | puxador em todas as portas de correr | sim |
| `stdApplyAll` / `data-stdall` | 3856, 3862, 3907 | aplica Ajustes (applyStd keep) em todos os módulos | sim |
| `data-latall` | 9393-9394 | lateral até o piso em todos os de baixo | sim |
| pintura `typeAll` / `fitaAll` | 6409-6435, 6423 | cor em todas as peças do tipo / fitas do projeto | sim |
| `lockAll` | 2677 | trava tudo | sim |
| acabamento do projeto `S.acab.ext/int` | 3910, 3922 | padrão do orçamento (não por módulo) | não (edited) |
| `tpRun` | 8067 | peça única de tamponamento corrido por vários módulos | — |
| portas de correr no guarda-roupa inteiro | 11706 | vários módulos parafusados | — |
Observação: `pxApplyAll` e `latall` não conferem `m.lock`.
Reaproveitar: padrão "mesmo comando → forEach em S.mods → snap único".
Falta: aplicar em "selecionados" (depende de §1), conferir lock em lote.

## Riscos
- **Embrulhos empilhados:** `draw` 60×, `panel` 67×, `partsOf` 34×, `loadState` 22×, `setv` 5×, `e3Render` 3×, `newMod` 2×. Ordem de carga define o efeito; um embrulho novo de seleção deve entrar no fim e não chamar draw dentro de draw.
- **Muda sozinho no draw/build:** `confineAll` (1406→1533, inclui `stAdapta`, `stPush`, `roomClamp`); `roomClamp` em todo `build` 3D (4044) mexe em painéis (`rpMergeClose`, `rpSeamDoor`, `rpAlignAf`, `rpMagnet`); `syncAll` do espelhar vira dados do módulo `espN` ao mudar de parede (13635); `garante()` troca uid repetido de objeto novo (15880); `stkSync` zera uid / reposiciona empilhados (11343-11345); l.1964 e 2027 ajustam x/h de módulos sem lock. Classificação: risco identificado (não reproduzido aqui).
- **histTick funde em 700 ms:** duas ações rápidas viram um passo só; ação em lote precisa `LASTT=0` antes/depois.
- **Lock furado:** `setv` (campos) e 🗑 2D com LAST='mod' (2685) ignoram `m.lock`; `pxApplyAll`/`latall` também. Risco identificado; mudar isso é decisão do Adauto.
- **Índice × identidade:** SEL3, MZ3I, MPEND, MDMV, RG.sel usam índice `mi`; apagar/duplicar muda índices. Seleção múltipla nova deve usar `m.uid` (D23).
- **Dois desfazer:** `hs` (legado, só S.m) e HIST (global). `hs.pop()` não desfaz HIST.
