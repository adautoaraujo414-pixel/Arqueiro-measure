# Levantamento · medidas (P01, Fase 0) · Code 2 · 28/11 (Fase 0 entregue)

Linhas do `editor.html` em `claude/evolucao-pro-integracao` 704c2a6b. Tudo em mm no modelo.

## 1. partsOf e consumidores

**partsOf(m) — 765.** Passos:
1. `sanM(m)`: saneia o módulo.
2. `CURM=m`.
3. `pxSync`.
4. Retorna `montMerge(m, pxPost(m, partsOf0(m)))`.

**partsOf0(m) — 785–915.** É a geometria principal.
- Grandezas de partida: `e=m.esp`, `top=m.folga`, `bb=m.h-rodH(m)`, `bt=baseT(m)`, `iw=m.w-2e`, `latH`, `vT=vTop(m)` e `vH=vhm(m)`.
- O canto tem um ramo próprio (790–821).

**add() local — 788.** Monta a peça: `{name,x,y,w,h,col,cl:RNDC(cl),cw:RNDC(cw),qty:1,...extra}`.

**Campos da peça:**
- **Posição na frente:** `x,y,w,h` (2D de frente, relativos ao módulo, `y` medido do topo, com decimal).
- **Corte:** `cl,cw` (inteiro).
- **Sem profundidade:** a peça não tem profundidade nem z próprios. `poOne` (774) põe `p.base={w,h,d,x,y}`.
- **Extras:**
  - `pk`, `vi`, `dq`;
  - `note` (regra escrita em mm), `mat`, `col`;
  - `noDraw`, `noCut`, `glass`, `open`, `cego`;
  - `px`/`gola`, `upMm`, `rgd`, `mont`, `rec`, `oven`, `pe`, `rb`, `oc`/`ocR`, `basv`, `inPanel`;
  - `id` (15894).
- **Ajuste por peça no 3D:** `m.po[pk]`, que guarda as bordas `{v2,el,er,eb,et,ek,ef}`. Normalizado por `poEdges` (768), com vínculos `poLk` (772–773).

**Embrulhos do partsOf, por linha** (cerca de 37):

| Linha | Embrulho | O que faz |
|---|---|---|
| 1748 | fur | furação |
| 2375 | — | `sLE`/`sLD` |
| 8149 | tj | `tb` vizinhos |
| 8725 | cg | painel cego |
| 8750 | — | base × pedra |
| 8758 | rg | régua do canto |
| 8785 | l | sem tamponamento/piso |
| 8811 | dt | divisor de talher |
| 9560 | ms | moldura × pedra, gola |
| 10355 | rpp | rodapé de pedra |
| 10594 | xp | peça tirada |
| 11354 | — | `sanBase`, empilhado `stkParts`, `gdq` |
| 11379 | tt | topo tamponado |
| 11389 | F | fechamento até o teto |
| 11728 | — | `slr` |
| 12114 | — | puxador G vertical |
| 12142 | — | frentes sem sobrepor |
| 12271 | — | L real `esL`/`esR` |
| 12678 | — | porta ripada/fresada |
| 12900 | dp | depurador embutido |
| 12973 | — | arredonda `cl`/`cw` com `RNDC` (final) |
| 13274 | — | frente fixa com recorte de forno |
| 13653 | — | espelho da parede esquerda `espE` |
| 14047 | `EM.instala` | o mais de fora (DOMContentLoaded): `EM.G.parts`, peças livres `m.pl` |
| 14653 | — | rodapé lateral (`rodRunOf`) |
| 14688/14690 | — | geladeira |
| 14715 | — | travessão |
| 15099 | — | LED |
| 15278 | — | `latMeio` |
| 15368 | — | base em juntas |
| 15484 | — | provençal |
| 15734 | — | rebaixo `rbP` |
| 15894 | — | ids |
| 16295 | — | `cgDivP` |
| 16428 | — | `cgTrav` |

**Consumidores:**
- **cutLines(m) — 916.** Agrupa por `L|W|mat|fin` e soma o fundo de `fundoDims` (922). Tem uns 14 embrulhos.
- **cutTable — 926.**
- **cutGroups — 930.** Uns 9 embrulhos.
- **sheetPlan — 1119.** Lê `PR.refilo`, `kerf` e `sheetW`/`H`.
- **plCutPieces — 3244.**
- **rAdj — 929.**
- **Fita:** `edgeSides` (526), `edgeSidesOf` (535), `edgeMm` (547) e `fitaAcab` (15027), que dá a medida acabada `cl+n·1`.
- **Orçamento:** `mCost` (548), que soma área e fita; `budget` (560) e `quoteData` (3880).

## 2. 3D
- **B() — 4032.** Monta `{x0..z1,c,a,g,nm,vi,pk,dq}`.
- **build() — 4044.** `DRM(m)` (4048) usa `partsOf(m)`:
  - x e y vêm do `partsOf`;
  - **o z vem de regras por nome no próprio build** (4050–4104);
  - o canto usa `cornerBoxes`.
- **Paredes e avulsos:** `wingX` (4033), `shiftZ` com `zoOf` (3028) e `lvX`.
- **Embrulhos do build:** mais de 40.
- **Leitura:** `__boxes` (4209), `modBounds` (4619), `e3Bounds` (4453), `e3Loc` (7042) e `e3DimsOf` (7043).

## 3. 2D, cotas e Medir
**Desenho:**
- `tx`/`ln` (1380/1381).
- `qtx` (2737): número tocável `data-q`, que abre `openQ` (3995).

**Cotas no `draw` (1406):**
- da parede: 1427–1428;
- da pedra: 1439–1442.

**Cotas no `modSvg` (1444):**
- `mw`/`mh`: 1472–1473;
- total com tamponamento: 1472;
- vãos de `vaoRanges` (`Math.round`): 1474;
- `mb`: 1476;
- `modGaps`: 1477–1479;
- alças `hd()` (`data-h`): 1481.

**Outras cotas:**
- `rpDims` (1396), `runDims` (1490) e `extOf` (1498).
- Editor por vãos: `lay(m)` (11227) e `rgOverlay` com `dimH`/`dimV` (11436–11438).
- 3D: `dim` (10982), `dimS`/`kitDims` (11065/11111) e `dimBox` (6132).

**Medir:**
- 2D: `MED2` (9055), com `med2*` (9057–9062).
- 3D: `MED3` (7114), com `med3*` (7115–7131) e `__MED3` (7139).

**"Só o módulo":** `SOLO2`/`soloOn`/`soloFit` (9037–9050). **Cota até o vizinho:** `pv2dCota` (16485).

## 4. Unidade
- **Formatação:** `mmf` (98), `cmf` (99), `dimf` (100), `nf1` (458) e `fmt` (3949).
- **Módulo UN (152–217):**
  - a unidade vem de `?un=mm|cm` e fica em `window.ARQ_UN` (só na tela; o modelo fica em mm);
  - `UN.u/num/len/med/rot/nota/parse`;
  - `isMed(el)` (192) põe getter/setter nos campos (`data-un`, `data-unmm`, `data-calc`);
  - `arqueUnidade` (215).
- **Entrada digitada:** `calcEval` (3204) e `calcFmt`.
- **No EM:** `EM.cmTxt` e `EM.cmMm` (14055).
- **Falta:** não há leitura de texto com sufixo ("60cm").

## 5. Arredondamento
- **RNDC (402):** piso, dá o corte em inteiro.
- **Outros:** `r1` (406, 0,1 mm), `splitMm` (408), `eqMm` (404).
- **Passo de 10 mm:** 1624, 1663, `trSnap` (3289), `cl10` (4538), `r10` (5252), ilha (4776) e livre (6715).
- **Locais:** `ctrHalf` (9255) e `r0`/`r1` locais (11198, 12518, 12648). No EM é `Math.round` (14117).

## 6. Internas, livres, folgas e espessuras
- **Padrões:** `defs` (387), `STDD` (418) e `applyStd` (2170).
- **Alturas:**
  - `topo`/`rodH`/`baseT` (388);
  - `vTop`/`vBot`/`vhm` (389): altura interna do vão;
  - `shZoneH` (391), `vIntH` (393), `vh` (395).
- **Larguras:**
  - `dividersX` (398);
  - `vaoRanges` (399): largura interna de cada vão;
  - `vws` (394), `vaoW` (3988) e `vaoNoPonto` (1575).
- **Portas e gavetas:**
  - `doorW`/`doorRule` (1377–1379), `dvPass` (777) e `cnPortaV` (779);
  - `drawerH` (1350) e `gbox(v,vw,fh,dep)` (1356) → `{w,d,h,sl,fb,ft}`;
  - `gavRegra` (1352), `ovInfo` (1349) e `cxgDims` (2395).
- **Profundidade e fundo:** `fBack` (500), `fTipo` (499), `fundoDims` (922), `rodRF` (670) e `zoOf` (3028).
- **Tamponamento:** `lt`/`rt` (1549, embrulhado em 13652) e `tbEstica`/`tbPeca` (1546–1548).
- **Externa:** `dimExt` (2013) → `{w,h,d}` com tamponamentos, e `dimExtNote` (2014).

## 7. Paredes
- **Troca de vista:** `toView` (11819), `toCanon` (11826), `wvGo` (11835) e `__wvTo`/`__wvCanon` (11837).
- **Espelho da esquerda:** `#wvmir` (13550), só no desenho. `px` (1572).
- **Configuração:** `sideWalls` (1713) e `wallCfg` (1720).
- **Conversão módulo ↔ mundo:** `EM.l2w`/`w2l` (14326/14328), `quadro` (14325), `EM.zw` (14163) e `EM.eixoMundo`/`eixoModulo` (14331–14332).

## 8. Já existe (externa, interna, livre)
- **Externa:** `dimExt` e `extOf`.
- **Interna:** `vaoRanges`, `vhm`, `vIntH` e `lay`.
- **Livre:** `EM.vaos` (14198), `livreEm` (14172), `frenteLocal` (14164) e `modGaps` (9698).
- **Fabricação:** `fitaAcab`.
- **Outros:** `e3DimsOf` e `EM.refDe` (14457).

## Falta
- **Uma função só:** não há nenhuma que devolva externa, interna, livre e fabricação juntas.
- **Profundidade:** o z da peça vem de regras no build, separadas do `partsOf`. O canto tem conta própria.
- **Arredondamento espalhado:** `RNDC`, `r1` e o passo de 10 mm aparecem em vários lugares.
- **Formatação repetida:** `mmf`, `cmf`, `nf1`, `fmt`, `EM.cmTxt` e `UN` fazem coisas parecidas.
- **Medidas internas separadas:** altura (`vhm`) e largura (`vaoRanges`) estão em lugares diferentes, e não há profundidade por vão.
- **Folgas de porta e gaveta:** só existem dentro do `partsOf0`/`gbox` e nas notas.
- **Unidade digitada:** não há leitura de "60cm".
