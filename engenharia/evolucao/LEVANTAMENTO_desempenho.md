# Levantamento · P04 Desempenho e experiência (Fase 0) — Claude 4, 28/11/2026

Base: `claude/evolucao-pro-integracao` @0ee1024a (`editor.html` com 3,77 MB e 205 `<script>`).
Sonda: `tools/sondas/d01_desempenho.js` (só mede: não muda código nem projeto).
Números brutos: `engenharia/evidencias/evolucao/p04/d01_antes_<tela>.json`.

**Como foi medido.** Chromium headless, no motor de verdade do app, com mediana de 7 repetições (o pior caso está no JSON).
- 2D, painel e montagem do 3D: são JavaScript, e o número vale como comparação ANTES × DEPOIS.
- Quadro do 3D (raster do WebGL): aqui ele é feito por software (swiftshader). Um perfil de CPU no "girar" deu **97 % do tempo fora do JavaScript** (raster). Por isso o FPS do 3D medido aqui NÃO é o do aparelho. O FPS de verdade precisa vir do iPhone, iPad, Android e Windows (Code 1).
- O que vale aqui para o 3D: o custo de JS por quadro (~3 ms no G) e a carga por quadro (draw calls e vértices).
- Projetos:
  - **P**: 1 balcão, 15 peças;
  - **M**: cozinha com 8 módulos, pedra e geladeira, 103 peças;
  - **G**: cozinha em 3 paredes com roupeiro e painel, 22 módulos, 337 peças.

## Linha de base (mediana, ms)

| Medida | P 1366 | M 1366 | G 1366 | P 430 | M 430 | G 430 | P 375 | M 375 | G 375 |
|---|---|---|---|---|---|---|---|---|---|
| Abrir projeto (loadState+draw+panel) | 24 | 42 | 55 | 29 | 53 | 71 | 29 | 53 | 58 |
| draw() 2D | 4,4 | 8,5 | 20,2 | 3,6 | 10,3 | 16,0 | 4,3 | 11,9 | 18,5 |
| panel() | 9,1 | 10,2 | 11,3 | 6,4 | 9,8 | 12,2 | 8,6 | 13,6 | 11,0 |
| partsOf por draw (módulos) | 2 (1) | 9 (8) | 23 (22) | 2 | 9 | 23 | 2 | 9 | 23 |
| Toque 2D até o quadro | 11,6 | 15,0 | 30,5 | 11,5 | 11,4 | 19,5 | 13,2 | 11,6 | 31,2 |
| Zoom 2D (botão/roda) | 0 | 0,1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Abrir o 3D até o 1º quadro | 79 | 43 | 87 | 56 | 32 | 61 | 75 | 24 | 46 |
| re3 (refaz o 3D inteiro) | 5,5 | 12,7 | 54,2 | 7,3 | 17,4 | 63,4 | 5,0 | 13,0 | 49,8 |
| Quadro do 3D (câmera mudou) | 4,0 | 6,7 | 4,6 | 3,1 | 10,4 | 6,3 | 3,5 | 6,2 | 3,3 |
| Zoom 3D (roda) até o quadro | 6,1 | 3,5 | 5,5 | 7,3 | 13,0 | 3,2 | 1,3 | 11,8 | 5,1 |
| Toque 3D (escolher peça) | 10,6 | 53,5 | 26,2 | 3,4 | 16,9 | 41,3 | 4,3 | 14,2 | 38,7 |
| Voltar 3D → 2D | 1,7 | 1,7 | 2,3 | 1,6 | 4,1 | 2,1 | 1,9 | 1,6 | 1,5 |

### Carga do 3D por quadro (girando, projeto G, 1366)
- 6 draw calls e ~119 mil vértices.
- 0 reenvio de geometria por quadro: o `glFill` só roda com `gDirty`. O 0,4 upload/quadro medido é um único envio no começo do arrasto.
- JS do quadro: ~3 ms.

### Contexto na troca 2D ↔ 3D
- Módulo escolhido: **mantém** (P, M e G, nas 3 telas).
- Câmera: **NÃO mantém**. O 3D sempre reabre na vista inicial (`window.open3D`, linha 4662, zera yaw/pitch/zoom/px/py conforme a forma da pedra).

## O que já existe (reaproveitar)

| Pedido do Adauto | Hoje | Onde |
|---|---|---|
| Zoom centrado no ponto (2D) | Roda centrada no cursor; pinça centrada entre os dedos e contínua | `$('svg')` wheel (1570), `zoom(f,cx,cy)` (1568), pinça no pointermove do `#svg` (1621) |
| Zoom contínuo (2D) | **Roda em degraus fixos de 15 %** (não segue o tanto que o dedo/trackpad rolou) | 1570 |
| Zoom centrado (3D) | Roda centrada no cursor; pinça centrada no meio dos dedos, até 80× | `cv` wheel (4487), pointermove do `#cv3` (4483) |
| Zoom contínuo (3D) | **Roda em degraus fixos de 10 %** | 4487 |
| Perspectiva livre do 2D (PV2D) | **A pinça dá zoom, mas não centra nos dedos** | 4483 (ramo `window.PV2D`) |
| Rotação fluida | Pedido de quadro único por rAF (`rq3`, 4484) e arrasto sem trabalho pesado (pointermove < 3 ms) | 4483–4484 |
| Seleção sem atraso | Toque 3D 3–54 ms. O `sel3` refaz o 3D inteiro (`build()` + `render()`) só para pintar o destaque | `sel3` (4470) e embrulhos |
| Troca 2D↔3D com contexto | Seleção mantém, **câmera não** | `window.open3D` (4662) |
| Rebuild parcial | **Não existe.** `re3` → `build()` refaz as caixas de todos os módulos; o draw roda `partsOf` 1× por módulo (sem cache entre draws) | `build` (4044), `re3` (4302), `partsOf` (765) |
| Teclado que não fecha / rolagem sem salto | Teclado numérico próprio (`inputmode=none`, `data-calc`) e o painel não remonta enquanto se digita (`PANDIRTY`/`typing()`) | ~2030 |
| Camadas de embrulho | `draw` 60, `panel` 67, `build` 35, `partsOf` 34, `itRender` 30, `open3D` 15, `one3` 11, `sel3` 8 | toda chamada passa por todas |
| Intervalos fixos | `scan` 500 ms, `lab` 180 ms, `tick` 120 ms, `ro` 1500 ms, `clientBar` 1000 ms | 12168, 12221, 11000, 7885, 7761 |

## Gargalos, em ordem de impacto no uso
1. **Rebuild inteiro do 3D a cada mudança** (`re3` 50–63 ms no G, crescendo com o projeto). Também o toque 3D refaz tudo só para o destaque (26–54 ms).
2. **Câmera perdida na troca 2D↔3D**: a pessoa gira e chega perto, volta ao 2D para mexer, e ao reabrir perdeu o enquadramento.
3. **Zoom da roda em degraus** (2D 15 %, 3D 10 %): no trackpad e no mouse de precisão ele pula em vez de acompanhar.
4. **Pinça da perspectiva livre do 2D sem centro nos dedos**: o ponto que a pessoa olha foge.
5. **draw do 2D linear no tamanho** (20 ms no G): ainda dentro de 1 quadro a 60 Hz em projeto grande, mas sem folga.
6. **Embrulhos** (60 no draw, 67 no panel): custo pequeno por chamada; mexer nisso é refatoração grande, com risco. Fica só registrado.

## Plano (cada passo: medir antes e depois, teste novo que falha antes, bateria completa; nada de perder precisão, função ou projeto)
1. **Câmera preservada na troca 2D↔3D**, no mesmo projeto e no mesmo ambiente.
   - Projeto trocado, ambiente/forma trocados, "só o módulo" ou ⌂ continuam como hoje.
   - Não grava nada no projeto: a câmera fica só na sessão.
2. **Zoom contínuo na roda/trackpad** (2D e 3D): o fator segue o `deltaY`, com o mesmo sentido e limites, e o mesmo passo para 1 clique de mouse comum (~15 %/10 %). Centro no cursor, como hoje.
3. **Pinça centrada nos dedos na perspectiva livre do 2D**, igual à do 3D.
4. **Toque 3D sem rebuild inteiro** quando só o destaque muda, se der para provar com a s54 (seleção e destaque) que fica idêntico. Se não der, fica como hoje.
5. **Rebuild parcial do 3D** (só os módulos que mudaram), com prova de caixas idênticas: `__boxes()` antes = depois em P/M/G e catálogo inteiro. Grande e com risco: entra por último, só com prova.

FPS de aparelho: pedido ao Code 1 (iPhone, iPad, Android e Windows) com o mesmo roteiro (girar 60 quadros no G).
