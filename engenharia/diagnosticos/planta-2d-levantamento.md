# PLANTA-2D · levantamento do que já existe (03/12/2026, sobre 1351afb4)

Somente leitura; base para `especificacoes/planta-2d-casa.md`. Linhas de `app/src/main/assets/editor.html` no commit 1351afb4.

## Levantamento do que já existe para a "Desenhar planta 2D" no Arquemestre (somente leitura, nenhum arquivo alterado)

Arquivo: `app/src/main/assets/editor.html` (19.351 linhas). As linhas citadas são desse arquivo, salvo quando outro é indicado.

**Antes de tudo:** o pedido inteiro já está transcrito em `engenharia/especificacoes/planta-2d-casa.md` (184 linhas, commit 64609b91, itens 1 a 13). O `CLAUDE.md` exige três coisas que pesam aqui: desenvolvimento só evolutivo (§0), backup e compatibilidade antes de mexer em serialização ou identificadores (§3), e teste novo na bateria `ios/ArquemestreTests/EditorWebKitTests.swift` (877 testes).

Contexto geral (`engenharia/ARQUITETURA.md`):
- O estado é o objeto global `S`.
- Quase toda função é "embrulhada" várias vezes (`var x0=f; f=function(){…x0…}`). Regra nova vale pela ordem dos embrulhos.
- Os ganchos "limpos" ficam em `EM.G` (L15211). São instalados no DOMContentLoaded para `draw`, `panel`, `partsOf`, `wvGo`, `myIns`, `loadState` e `snapState`.

---

### 1. Aba "Ambiente"
- `TABS` está na L455: a aba Ambiente é o índice 9 (`S.tab===9`).
- O corpo nasce em `panel()` (L2348). A seção fica na L2352:
  - `<div class="sec">Ambiente…` e os botões `ROOMS.map` com `data-room`.
  - `ROOMS` (L2565): cozinha, banho, sala, quarto, escr, livre. Gourmet é inserido na L9399.
  - Depois vêm `ambSetBtn()`, a nota `ROOMNOTE`, "Cozinha em L" (`data-addwing="e|d"`) e, com `S.env==='livre'`, "Módulos prontos" (`catOpen('quarto')`).
- Clique em `data-room` (L2740):
  - grava `S.room` (tipo de ambiente, um só por projeto);
  - deriva `S.env` ('cozinha' ou 'livre');
  - num projeto vazio abre a Edição ambiente 3D sozinha (L11290).
  - `ROOMCATS` (L2567) filtra o catálogo; `roomOf()` está na L2736.
- "✏️ Edição ambiente 3D": `window.ambSetBtn` (L11287) cria o botão `data-ambopen`, que chama `open_()` (L11284).
- "Travar medidas da obra": a barra é `obraBar()`/`bar()` (L10410). É injetada no topo do painel quando `S.tab===9||6` (L10414).
- A seção "Janelas e portas da parede" fica no mesmo painel (L2354, ver item 4).
- Um embrulho na L12738–12743 tira os campos W/H da aba e põe "Medidas das paredes → ⚙ Abrir" (`data-cfg="obra"`).
- O ponto pedido para o novo botão (abaixo do título, acima de Cozinha) é a string da L2352, entre o `.sec` e o `ROOMS.map`.

### 2. Modelo de dados das paredes
**Paredes que existem**
- 3 paredes fixas: fundo `F`, esquerda `L` e direita `R`. Nos itens elas viram `'f'`/`'e'`/`'d'`.
- Paredes extras `S.xw[]` (id `'X'+id`).
- Não existe 4ª parede (frente). O 3D não desenha frente nem teto (L4730).

**Medidas**
- Fundo: largura `S.W`, pé-direito `S.H`, profundidade da sala `S.RD`.
- `roomD()` (L1961) calcula a profundidade efetiva e cresce com móveis, pedras, ops laterais e ilhas.
- `S.Wm`/`S.Hm` marcam se W/H foram medidos.

**Configuração por parede: `S.wall = {F:{h1,t,tp,rm,hops,sep…}, L:{t,tp,o,len,a,h0,h1,mh,hops}, R:{…}}`**
- Leitura em `wallCfg(s)` (L2011), com padrões: espessura `t` 150, `tp` 'normal', `o` 'fora', meia parede `mh` 1100. No fundo, `len=S.W`, `h0=S.H`, `a=0`.
- Gravação em `wallSet(s,k,v)` (L2015). Também existem `wallRaw` e `wallAbs`/`wallRel`.
- Tipos `WTP` (L2006): normal, meia, vidro, sem. Orientação `WOR`: fora, meio, dentro.
- `S.wl={L:'n'|'s',R:…}` mostra ou esconde as laterais.

**Geometria**
- `wallGeo()` (L2021): ponto `x`, `dir`, normal `nin`, `off`, ângulo `phi` (laterais podem ter ângulo `a` de 30 a 150°) e `out`.
- `sideWalls()` (L2004) e `sideWalls0()` (L2074) dizem onde as laterais começam (dependem de pedras em L/U e de módulos `wing`). Parede com porta ou janela não some.

**Vínculo de cada item à parede**
- Módulo `m.wing`:
  - `0`/ausente = fundo; `'e'`/`'d'` = lateral, com `x` ao longo da parede depois de `wingStart(w)` (L404);
  - `'L'` = móvel livre, com `m.lx`, `m.lz` (canto trás-esquerdo no chão) e `m.rot` (L14732+).
  - `m.corner` vale `'e'`/`'d'` e o canto mora no fundo.
- `S.ops[].wall`, `S.rp[].wall` (painéis), `S.fr[].wall`, `S.stw[]` (pedras das laterais) e `S.tz[].wall` (rebaixo): `'e'`/`'d'`, ausente = fundo.
- O 3D posiciona módulo lateral por `wingX(m,n0)` (L4408). Peça ↔ mundo: `EM.l2w`/`EM.w2l` (L15497–15499).

**Barra "Esquerda / Direita"**
- Fica num IIFE na L12656–12735:
  - `bar()` (L12704) cria `#wvbar` com botões `data-wvg`;
  - `window.wvGo(w)` (L12682) chama `toCanon()` e depois `toView(w)`.
- `toView(w)` (L12666) transforma o projeto para a vista daquela parede:
  - tira de `S.mods/rp/ops/fr` só os itens da parede (KEYS `[['rp','wall'],['mods','wing'],['ops','wall'],['fr','wall']]`) e apaga a chave de parede;
  - esvazia `stones/isl/xw/geo` e põe `S.stones` = pedras da `S.stw` daquela parede;
  - troca `S.W` pelo comprimento da lateral, `S.H` por `h0`, `S.wall={F:{}}` e `S.wl={L:'n',R:'n'}`;
  - guarda tudo em `WV.st`.
- `toCanon()` (L12676) devolve tudo:
  - `koFix` mantém a ordem das chaves;
  - grava `len`/`h0`/`h1` editados na parede lateral;
  - respeita itens "mandados" para outra parede.
- `snapState`, `loadState`, `cutGroups`, `plCutPieces`, `cutPayload`, `clientPayload` e `open3D` são embrulhados para sempre ler o projeto canônico (L12689–12693).
- Ajudantes: `window.wvCur()`, `__wvSt()`, `__wvTo`, `__wvCanon`, `__wvAt`.
- Esse mecanismo é binário fundo ↔ uma lateral. A esquerda é espelhada (grupo `#wvmir`, ver `engenharia/AUDITORIA_3_9_TROCA_DE_PAREDE.md`).

### 3. "Edição ambiente 3D"
- Um IIFE de cerca de L11170 a L11297. Abrir: `open_()` (L11284), que liga `window.AMBSET=1` e chama `open3D()`. Fechar: `close(go2d)` (L11285). Desenhar: `render_()` (L11270). Ações: `act(k)` (L11257). Campos: `setV(k,v)` (L11187).
- Com AMBSET ligado, `build` monta só a sala (sem mods, fr, stones, rp) (L7867).

**O que permite e onde grava**
- Medidas: `W`, `RD` (profundidade), `H`, `H0`, `Fh1` (caimento do fundo), `Llen`/`Rlen`/`Lh`/`Rh`/`Lh0`… Tudo vai para `S.W`, `S.RD`, `S.H` e `S.wall` via `wallSet`.
- Coluna: `addcol` grava em `S.geo[]` `{id,x,z,w,d,b,h,c,col:1}`.
- "Parede no meio": `addxw` grava em `S.xw[]` `{id,a:[x,z],b:[x,z],t,dir:'x'|'z',sx,sz,sL,h0,h1,tp,mh,ops:[]}`. `xwFix` (L11253) força eixo x/z nesse painel.
- Mureta com granito: `addmur` usa `islNew('mur')` e grava em `S.isl[]`.
- Ilha: `addil` usa `islNew('ilha')` (L1996): `{id,k:'ilha'|'pen'|'mur',w,d,h,rot:0|90,fs,fr,nv,st:{on,c,e,ov,op,cas},bq,x,z}`. Pegada em `islFoot` (L1974); granito por `ilc:` (`a.st.c`).
- Liga/desliga laterais: `Lon`/`Loff`… grava `S.wl`.
- Mini-planta da sala (vista de cima): `planSvg()` (L11215).
  - Arrasta coluna, xw e ilha com `planDown`/`planMove`/`planUp` (L11239–11243), com snap de 10 mm e encosto nas paredes.
  - Distâncias até as paredes: `QEXT.ra`/`QEXT.rb` (L11246–11250).
  - Exporta `window.roomObjFoot`.
  - Supõe sala retangular `0..S.W × 0..roomD()`.
- Cartão da parede escolhida: `wcard()` (L11254), com `SELW`; o botão "✓ Trabalhar nesta parede no 2D" usa `act('wv2d')`.
- Portas, janelas, tomadas e registros não ficam nesse quadro. Ficam na aba Ambiente (`S.ops`), no 3D (2 toques na parede) e em `S.fr` com `t:'eletrica'` (`APM.eletrica`, L9301).
- Rebaixo de teto: `S.tz[]` `{wall,x,w,d,hc}`, geometria em `window.tzGeo` (L13037). Salvo por embrulho na L13048.
- No 3D "＋ Criar → 🧱 Paredes" (modo `wallMode`, L5821) existe "✏ Nova parede": desenhar no chão `XDRAW` (L5809).
  - Cria `S.xw` com qualquer ângulo; `xwSnap` (L5778) gruda em pontas a menos de 150 mm.
  - Editor de parede no quadro 3D: `wallGetK`/`wallSetK` (L5422–5425). Etapas A–F (abertura, meia, remover, restaurar) em `engenharia/PAREDES_ETAPAS_A_F_2026-11-23.md`.
  - `wallDel` (L5823) e `window.wallRemove` (L15941) guardam portas em `S.wall[s].hops`.

### 4. Portas e janelas
**Estrutura de `S.ops[]`**
- `{id, t:'porta'|'janela'|'abertura', st:'vao'|'blindex'|'vidro', x, w, h, b, wall:'f'|'e'|'d', wT, hR, teto, lk:1, hg:'e'|'d', out:1, open, vm, vc, fp, ve, pe, op, ov}`.
- `wT` e `hR` são desnível/fora de prumo (`opDiff`/`opMin`, L10440). `lk:1` é a trava individual (`opLocked`, L3720).
- Criação: `opAdd(t)` (L419) e `OPID`. Paredes criadas têm `w.ops[]` próprios, via `xopNew` (L5720), `xopGeo` (L5711) e `xopFit`.
- `xopOk` recusa parede diagonal (`g.skew`) e tipo ≠ normal. Resultado: em xw diagonal não entra porta.

**Sentido de abertura**
- Já existe: `o.hg` ('e'/'d') = lado da dobradiça e `o.out` = abre para fora.
- Botões no quadro 3D da porta: `OPB` (L4936, com `data-ohg`/`data-oout`). Para portas de xw: L5728/5732.
- Porta de vidro: `vdCfg`, `data-vdflip`, `side:o.hg` (L6193–6253).
- Não há conceito de "abre para o cômodo X", só fora/dentro relativo à parede.

**Desenho**
- 3D, recorte das paredes:
  - fundo dentro de `build()` (L4421, `hs` com `abertura`/`teto`/peitoril);
  - laterais em `sideWall3` (L5656/L5660);
  - xw por `xopHoles`/`room3xw` (L5714/L5736).
- Folha e batente da porta: `OPD_` (L4484). Blindex: `blxBoxes` (L4939).
- 2D frontal: dentro de `draw()` (L1703 e L2148).
- Planta: `plantaSvg()` (L2110) já tem a função `swing()` (arco de abertura, L2112).

### 5. Dois toques e segurar no 3D
**Dois toques numa parede dentro da Edição ambiente 3D** (L12711–12733)
- `pointerup` com `T0`, 450 ms e 34 px. `pickW()` usa `__pickRpid3` (painel) e `__wallHit3` (L7635, que ignora xw).
- Chama `ambSelWall(w)`, que define `SELW` e `WVNEXT`. O toque perto do canto superior foca a altura `H0`/`Fh1`/`Lh0`…
- Ao fechar (`#v3x`) ou em "Trabalhar nesta parede", o listener da L12697 chama `toView(WVNEXT)`, e a vista frontal abre.

**Dois toques na parede fora do AMBSET** (bloco L7632)
- Cria porta, vão ou janela ali, ou leva a porta/janela já escolhida. Para paredes xw: L5706.

**Dois toques num módulo + dois toques no lugar novo**
- `MDMV`/`mdDropAt` (L7525–7528). Pode trocar `m.wing` conforme a parede tocada.
- Para caixas `S.geo`: `GMV` (L6565).

**Segurar 2 s** (`MS=2000`, L14837)
- `alvo()` (L14842) resolve 3D, 2D ou Planta. No 3D chama `lp3Open(mi,x,y)` (L14894).
- Menu `m3Render` (L14887) e ações `m3Act` (L14895):
  - girar ±90/180/±45/ângulo exato: `lvGira`, só para módulo livre;
  - "Tirar da parede": `lvSolta` (L14803) leva o módulo pro meio da sala e não preserva a posição;
  - "Vincular à parede…": `w0`/`we`/`wd`, que simulam clique `data-wing`;
  - "Mover livremente": vai para a Planta;
  - "Mover no 3D": `mv3On`, encaixe magnético (etapa C2);
  - "Editar medidas": `mz3Open`;
  - "Excluir", com confirmação.
- API de teste: `window.__lp3`.
- Esse menu só existe para módulos (`__modAt3`).

**Três toques**
- Abrem o quadro de configurações. Para S.fr, o quadro do item: `itOpen({k:'fr'})`/`itRender`.

### 6. Objetos decorativos e eletros
- Existem, todos em `S.fr[]`. Catálogo em `APM` (L319): geladeira, fogão…
- Acréscimos:
  - mesa, cadeira e banqueta: L6164–6166;
  - sofá, poltrona e consultório: L6263–6265;
  - tomada e registro (`eletrica`): L9301;
  - churrasqueira: L9323;
  - lixeira, luminária, cama e cadeira de escritório: L10285–10297;
  - espelho: L16162.
- Item criado por `apAdd(t,mi)` (L388): `{id,t,nome,w,h,d,x,y,b, wall?, …}`.
  - Na parede do fundo: `x` ao longo do fundo e `y` = afastamento da parede.
  - Na lateral (`wall:'e'|'d'`): `x` ao longo da lateral e `y` = afastamento.
  - Pegada: `frPlanR` (L2020) e `frFoot` (L2085).
- Rotação em três campos diferentes:
  - `f.rot`: sofá e mobília, 90° trocando w/d (L6344, `mobT` L6269);
  - `f.ang`: qualquer ângulo, pelo bloco `__MOBGIRA` (L7205–7270, botões `data-qang`, `__mobGira3`);
  - `f.giro`: eletros 0/90/180/270 (`frGiro`, L2079; `GIRO_NAO` exclui mesa, cama, sofá…).
- Trava por item: `f.lock`.
- Colisão com a pedra: `frStPush`/`frStAll`.

### 7. "Travar medidas da obra"
- IIFE na L10383–10432:
  - `obraOn()`; `snapObra()` (L10393) fotografa `{W,H,RD,wall,wl,stones(geometria),ops,pts(fr eletrica)}`;
  - `obraLock()` exige criar senha (hash djb2 em `PR.obraPw`, guardada nos Ajustes, não no projeto) e grava `S.obra={on:1,at,snap}`;
  - `obraUnlock()` pede a senha; `pwBox()`.
- Mecanismo: `obraFix()`, chamado em todo `draw()` (embrulho na L10421), restaura à força o que mudou no snap e avisa.
  - Campos de ops conferidos: x, w, h, b, wall, t, st.
  - Campos de tomadas conferidos: x, y, b, w, h, d, wall, nome.
- Campos W/H/`data-wh1`/`data-amx`/`data-pf…` ficam readOnly (L10414, 10459–10590).
- Fica de fora: `S.xw`, `S.geo`, `S.isl`, `S.tz` e `hg`/`out` das portas.
- Salvo em `o.obra` por embrulho na L10434.

### 8. Desfazer / Refazer
- L457–473: `HIST`, `FUT`, `LASTS`, `LASTT` e `UNDOING`.
- `histTick()` (L460) roda dentro de todo `draw()` (L1696):
  - o snapshot é o `snapState()` inteiro;
  - `histKey` ignora `mi`, `m` e `sti`;
  - agrupa mudanças a menos de 700 ms e arrastos (`drag.__h`/`__fim`); máximo 100 passos.
- `histCorta()` força um passo novo. `histGo(from,to)` (L469) faz `loadState` e mantém `S.tab` e `VB`. Botões `#und`/`#red`.
- `snap()` (L456) é o legado: guarda só `S.m` em `hs` (40) e marca `__edited`. Muitas ações chamam `snap()` antes de mexer.
- `loadState` com `UNDOING` preserva a parede vista (L12690). Há o caso `__HSNAP` com `pxStd` (L17854).

### 9. Salvamento, backup e migração
**Formato e onde fica**
- Lista de projetos no `localStorage` `'arque.projects.v1'`: `pLoadAll`/`pSaveAll` (L3207–3209).
- Cada entrada: `{id, client{nome,end,cidade,tel}, titulo, created, updated, original, current, corte?}`. `newProjFor` está na L3933.
- `saveNow()` (L3934) grava `p.current=snapState()`.
- Arquivo `projects.json` pela ponte `ArqueApp.putFile/getFile` (base64), via `pjsEscolhe` (L3912).
  - Arquivo ilegível vira `projects.corrompido*.json` (L13312).
  - Gravação incremental `cur_<id>.json` (L13318–13322).
- Recuperar backup ZIP/projects.json: L13406+, entra como cópia com outro id.

**Chaves do `snapState` base** (L3211)
- `env, rp, rs, fr, fw, fvw, fh, fvh, W, H, RD, room, stones, ops, mods, mi, m, sti, matQ, rodape, trena, acab, preco, cutOk, cutOff, pxDef, chP, isl, wl, wc, fc, fm, wm, rdk, rdc, rdm, lbtm, lbtc, lbt1, wall, pj, xw, geo, rpp, ambOk, sobras, stw`.

**Chaves somadas por embrulhos**
- `XK` (L8695): `pxa, teto, veioP, vlHide, vlTot, desc, cfx, cfxModo, vlxOff`.
- `pxm` (10347), `obra` (10434), `amb` (10462), `Hm`/`Wm` (10606), `pxk`/`pxo` (12808), `tz` (13048).
- `N04K_` (13052): `pw, RDw, RDs, rodLast, deco, tvLogo, tvAnim`.
- `cvDesc, gDesc, fcDesc, chFur` (17852), `pxStd` (só no histórico).
- `frx`: espelhos separados de `fr` para compatibilidade (16178). `lote` (18821).
- `prod…` (19018). `emFmt` (15693).

**Versão e migração**
- Não há número de versão do projeto inteiro. O único marcador de formato é `emFmt`/`m.plv` para peças livres (L15682, `EM.FMT=1`): peça de versão mais nova fica travada, peça estragada vai para `m.plBad`.
- Migrações implícitas no `loadState` (L3212 e embrulhos), por exemplo:
  - filtro de `stw`;
  - `S.env` padrão 'cozinha';
  - moldura de canto (10355);
  - `Hm`/`Wm` inferidos (10608);
  - uid duplicado (17064).
- Decisão registrada na etapa F de paredes: manter tipos novos dentro de `S.ops` para o app antigo não perder dados ao regravar.

### 10. Trena Bluetooth
**No JS**
- `window.arqueLaser(mm)`: a versão base fica na ponte Android (L3904) e abre o modal `#lzm` com `LZ.pend` arredondado a 0,1 mm.
- `lzRender`/`lzTargets` (L3449–3452): alvos fixos W, H, pedra e módulo. O botão "📡 Conectar" chama `ArqueApp.openTrena()` (L3427).
- O embrulho da L10466 ("trena direto no campo tocado"):
  - se houver um input focado nos últimos 3 min, com `data-k/amx/wh1/opf/fr/pwf/stdn/calc`, guardado em `LF.el` (`focusin`, L10463), escreve `el.value=String(Math.round(v))` e dispara input/change;
  - não há "armar" nem cancelamento de captura: uma leitura atrasada cai no último campo focado.
- Unidade: a trena manda mm. `Math.round` descarta a casa decimal no campo. Em modo cm, o setter de `value` instalado pela `UN` converte mm → cm na tela.
- Os campos da Edição ambiente 3D (`data-ambs`, com `data-calc="1"`) recebem a leitura.

**Nativo**
- Android:
  - `app/src/main/java/br/com/arque/measure/ble/BoschBle.kt` (699 linhas): conexão GATT;
  - `BoschProtocol.kt`: `parseMeasurementMeters`, `metersToMm` arredonda ao mm, `parseMm`;
  - `TrenaPerfil.kt`: perfis multimarca, especificação em `engenharia/especificacoes/trena-multimarca.md`.
  - `AppViewModel.kt` L480–490: `onReading(r)` envia para `moveisSink` quando `screen==Moveis`.
  - `ui/MoveisScreen.kt` L141 chama `evaluateJavascript("window.arqueLaser(%.1f)")`; L336 tem `@JavascriptInterface openTrena()`.
- iOS:
  - `ios/Arquemestre/BLE/BoschBLE.swift`, `BoschProtocol.swift` e `TrenaPerfil.swift`;
  - `App/AppModel.swift` L145/L416 (`moveisSink`);
  - `UI/MoveisView.swift` L65 (`arqueLaser`), L137/L223 (`openTrena`).
- Windows:
  - `windows/src/main/kotlin/br/com/arque/measure/ble/BoschBle.kt` é um stub: "ainda NÃO conecta por Bluetooth", estado UNAVAILABLE;
  - `ui/MoveisScreen.kt` L117 e `desktop/Browser.kt` L271 fazem a ponte.

### 11. Renderizador 3D
**Motor**
- WebGL 1 próprio, sem three.js (`engenharia/MOTOR_3D_AUDITORIA.md`). IIFE a partir da L4401: `M=#v3`, `cv=#cv3` (L4405).
- Cena feita de caixas alinhadas aos eixos:
  - `B(boxes,x0,x1,y0,y1,z0,z1,col,al,tag)` (L4408);
  - extrusões `BP` (L4684) e `BZ` (L4983), `pf`/`gp` para polígonos;
  - `rotY` para girar (laterais com ângulo, objetos).
- Duas listas: `boxes` (móveis) e `bg` (sala). `build()` (L4421) reconstrói tudo a cada mudança (27 embrulhos); `renderGL()` está na L4756.
- Coordenadas: x ao longo do fundo (0..S.W), y para cima, z = profundidade a partir do fundo.

**Câmera**
- Órbita com globais `yaw`, `pitch`, `zoom`, `px`, `py`. Botões iso/frente/cima/lado.
- Ortográfica `ORTO3` (P08, L4764–4875). API `window.org3api` (`cam`/`setCam`, L5939). Projeção chão ↔ tela: `floorAt` (L5122) e `window.PM3`.

**Paredes e piso**
- Piso: `room3floor` (L5648). Paredes: `room3walls` → `backTop3` + `sideWall3` (L5656–5667) e `room3xw` (L5736).
- Toque na parede: `wallHit3` (L7634, as caixas `bg` têm `b.wl` = F/L/R/X…).

**Sombras**
- Só com "✨ Acabamento realista" (`window.AQ`, desligado por padrão, L4536): mapa de sombra 1024 com PCF, GGX e Fresnel.
- O padrão usa luz fixa por face, sem sombra.

**Primeira pessoa: já existe "🚶 Modo pessoa"** (L6119–6160)
- `fpStart`/`fpStop`, `window.FPV={e:[x,eye,z],pose}`, `EYE` (em pé, agachar, sentar), `fpWalk`, `fpGo` (1,3 m/s), `fpBox` (setas ▲◀▼▶), `fp3api`, `touchOnly` (abre porta, gaveta e eletro).
- Colisão: `fpObs`/`fpHit` usam um raio de 220 mm contra caixas de `boxes` com y entre 150 e 1300. Não colide com paredes: só faz clamp no retângulo `[150,S.W-150] × [250,roomD()+1500]`.
- Não há teclado/mouse nem joystick de arrastar. Botão `#v3fp` e "Entrar e caminhar" (L8556).

### 12. Nomes parecidos com planta / cômodo / room
- "⬒ Planta" no 2D principal (`#plv`, L51):
  - `PLV` (L1945), `plantaSvg()` (L2110, embrulhado em L3785, 8947, 9100 e 14805);
  - paredes na planta `plWalls` (L2025), xw e geo na planta `plExtra` (L2031);
  - `plWingSwap` (arrastar para a lateral do L), `#plbar`.
- Planta em ângulo: `PLANG`, `plAngM` (L8798–8809).
- Selecionar parede na Planta: `PLWS`, `plwBar`, `plwAdd`, `data-plwall` (L8812–8826).
- "Vista de cima ao vivo" `#planwrap`/`#plan` na aba Pedra: `drawPlan()` (L3097), escondida com WV (L12710).
- Mini-planta da Edição ambiente 3D: `planSvg` (L11215).
- Outros: `roomName()` (L8517), `geoRoom()` (L6544), `roomClamp` (L3842), `roomDep` (L7704), `S.room`, `ROOMS`.
- **Não encontrei** nenhum conceito de vários cômodos, polígono de cômodo, "comodo"/"room" como entidade, faces de parede nem identificador de face.

### 13. Unidade mm/cm e formatação
- `window.UN` (L243–310). A unidade vem de `?un=mm|cm` (`ARQ_UN`) e pode ser trocada por `window.arqueUnidade(u)`.
- Funções: `UN.num`, `len`, `med`, `rot`, `parse` (cm → mm deslocando a vírgula, sem ponto flutuante), `sh`.
- Um MutationObserver instala, nos inputs de medida (`isMed`, regex `DIM`/`NOT`), um getter/setter de `value` que guarda mm e mostra cm.
- O projeto fica sempre em mm.
- Outros: `nf1` (L563, vírgula com 1 casa), `numTela` (L18424) e `calcEval` (L3575, calculadora que aceita vírgula). Muitos campos usam `Math.round` e descartam o décimo (por exemplo `F()` da Edição ambiente 3D, L11267).

---

## Maiores riscos e dependências (vários cômodos e paredes arbitrárias)
1. **O referencial do projeto é a parede do fundo.**
   - `S.W` é ao mesmo tempo a largura do fundo e o eixo x de tudo. `roomD()` é a profundidade.
   - Clamps em retângulo: `fpWalk`, `clampIn`, `planMove`, `geoRoom`, `stoneLim`, `frFoot` e `tzGeo` para 'e' assumem x=0.
   - Paredes livres e vários cômodos não cabem nesse esquema sem um novo referencial. Ele tem de ser aditivo (ex.: `S.plan={rooms,walls,faces}`), e as 3 paredes atuais precisam ser mapeadas para ele sem regravar nada.
2. **Vínculo de parede em todo item com 3 valores fixos** (`wing`/`wall` ∈ 0/'f'/'e'/'d'/'L'): `toView`/`toCanon`, `wingX`, `wingStart`, `sideWalls`, `mdDropAt`, `lvSolta`, `stw`, `tz`, `rp`, `fr`.
   - Uma face nova exige um valor novo (ex.: id de face). Hoje o app trata valor desconhecido como fundo: `wOf` devolve 'f' (L12665).
   - Projeto novo aberto no app antigo jogaria os módulos no fundo. É preciso decidir o formato de compatibilidade (campo extra, mantendo `wing` legível) e testar no app publicado, como na etapa F.
3. **A vista frontal (`toView`) só sabe a esquerda espelhada e a direita.** Parede compartilhada com duas faces precisa do espelho certo por face (bug já visto: AUDITORIA 3.9, `#wvmir`). Testes `testParedeEsquerda*` e `testETAPA3_*` são a guarda.
4. **Paredes xw diagonais não aceitam porta** (`xopOk` recusa `skew`). Ops das 3 paredes ficam em `S.ops`; ops das xw ficam em `w.ops`. São dois sistemas de aberturas.
5. **Trava da obra.** `obraFix` só conhece `W/H/RD/wall/wl/stones/ops/pts`: paredes novas, xw, geo, isl e tz ficariam sem trava. Como roda em todo `draw()`, um campo novo fora do snap não é protegido, e um campo incluído errado pode ser "restaurado" à força.
6. **Desfazer, salvamento e desempenho.**
   - O histórico guarda o `snapState` inteiro a cada `draw()` (máx. 100) e o `build()` 3D refaz tudo (cena G: cerca de 122 ms por passo de arrasto).
   - Uma casa com vários cômodos multiplica esse custo, e o pedido (item 13) exige não reconstruir tudo.
   - Chaves novas precisam entrar no `snapState`/`loadState` por embrulho ou por `EM.G.save/load`, e também no `histKey`.
7. **Ordem dos embrulhos.** `draw` (39), `panel` (43), `build` (27), `loadState` (11+) e `snapState` têm comportamento que depende da ordem. Recomenda-se usar `EM.G` (instalado no DOMContentLoaded) para não depender da ordem dos `<script>`.
8. **Rotação de objetos sem padrão** (`rot`/`ang`/`giro` em S.fr; `rot` e `lvObl` em módulo livre). "Rotacionar" pelos dois toques precisa respeitar os três sem converter dados antigos.
9. **Trena.** Não existe captura armada com destino nem cancelamento: a leitura vai ao último campo focado por até 3 min. O valor é arredondado ao mm no campo. No Windows não há Bluetooth (stub).
10. **Modo pessoa.** Não colide com paredes nem respeita portas (só com caixas de móveis) e preso ao retângulo da sala. Visita por vários cômodos exige colisão com segmentos de parede e vãos.
11. **Regras do `CLAUDE.md` §3/§4/§12.** Nada pode mudar sozinho; abrir ou trocar de vista não pode regravar (já houve "abrir regrava", `AUDITORIA_INTEGRIDADE.md`). Toda migração precisa de teste "projeto antigo abre e salva igual bit a bit" (ver `testETAPA3_TrocarParedeECameraNaoMudaOProjeto*`).

