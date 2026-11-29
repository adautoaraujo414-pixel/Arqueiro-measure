# Levantamento · Visualização técnica (P08, 7.6, 7.7, P10, P09, P11) — Claude 5, 28/11/2026

Fase 0 do `CONTROLE_EVOLUCAO_PRO.md`. Só leitura: nenhuma linha de código mudou. As linhas citadas são do `app/src/main/assets/editor.html` do ramo `claude/etapa-2-integracao` (332dea8, igual ao 0ee1024 neste trecho) e podem andar alguns números com as próximas integrações.

## Resumo

| Área | Já existe | Falta |
|---|---|---|
| P08 · vistas ortográficas | No **2D**: Frente, Esquerda, Direita, Superior e Posterior (`#mvbar`), em projeção ortográfica real das mesmas caixas do 3D. No 3D, só perspectiva. | Vista de baixo; câmera ortográfica no 3D (ou levar as vistas 2D até lá); seleção e edição nas vistas Esquerda/Direita/Superior/Posterior; trocar de vista sem perder a seleção. |
| 7.6 · ocultar e mostrar | Portas (`#v3d`, `data-t3p`), "Só a pedra" (`ST3ONLY`), paredes laterais (`S.wl`, salvo no projeto), decoração (`S.deco` e `deco` por componente, salvos). | Ocultar uma peça ou um módulo só na vista, sem mexer na fabricação. Hoje o 🗑 (`m.xp`) **tira a peça da fabricação**, então não serve para isso. |
| 7.7 · isolar módulo | "🎯 Só o módulo" no 3D (`FOC3`, `focOn`/`focOff`) e "✏️ Só ele no 2D" (`SOLO2`, `soloOn`/`soloOff`). Os dois são só vista. | Unir os dois num gesto só (isolar vale no 2D e no 3D) e voltar ao contexto. |
| P10 · vista explodida | Não existe. O mais parecido é a animação de abrir portas e gavetas (`ANG`/`ANT`). | Tudo. |
| P09 · corte transversal | Não existe plano de corte no 3D (só o ArqueCut, que é outra coisa). Também não há clip no WebGL. | Tudo. |
| P11 · Raio X | **Não existe** em nenhum ramo (`claude/etapa-2-integracao`, `claude/evolucao-pro-integracao`, histórico do git). Procurei "raio x", "raio-x", "xray", "transpar", "RX" e "wire". Os "raio" do código são o raio do toque (RAIO-EXATO), o raio de cantos e a trena. | Criar o modo (todas as caixas translúcidas, com a seleção opaca), compatível com 7.6, P08 e P09. **Para o Chefe confirmar:** o controle fala em "Raio X: 25 ocorrências". Se for outro nome (ex.: "transparente", "fantasma"), me diga qual. |

## Detalhe do que existe

### Motor do 3D (WebGL próprio, sem three.js)
- **Caixas:** `B(...)` (L4028) faz push de `{x0..z1, c, a, g, nm:"mi:nome", pk, vi, dq}`. Variantes: `BH` (polígono, L4286) e `BX` (canto, `cornerBoxes` L4220).
- **Montagem:** `build()` (L4040) monta `boxes` a partir de `partsOf` (laço `DRM`, L4044). Há cerca de 32 wrappers `build_*` em cadeia. Exemplos: `build_foc` L7061 (isolar), `build_stOnly` L7189 (só a pedra), `build_cup`, `build_ft`, `build_tpc`.
- **Desenho:** `render()` (L4393) chama `renderGL()` (L4374) e `glFill()` (L4364). As caixas com `a<1` vão para o passe transparente (buffers `T`/`TL`). `re3()` (L4298) = build + render.
- **Câmera:** `yaw`, `pitch`, `zoom`, `px`, `py`, com `dist = span·2,2` e projeção **perspectiva** (`W4`, L4380; near/far L4377). Fica exposta em `window.PM3`, que todo picking usa. `__cam(y,p,z)` (L5912).
- **Botões do 3D:** `#v3row2 [data-v=iso|front|top|left]` (handler L4481). O pitch fica preso entre −0,2 e 1,5 (L4476), então não há vista de baixo nem de trás no 3D.
- **Seleção e picking:** `rayHits` L4398, `pickFace` L4403, `sel3` L4463, `pick3` L4464, `modAt` L4621, `pickBox` L4684, `pecaNoToque` L6300/6307 (do Claude 4). Todos leem `boxes` + `PM3`.

### Vistas 2D ortográficas (`#mvbar`, L14295–14366)
- Botões `data-mv="" | esq | dir | cima | tras`: Frente (o editor de sempre), Esquerda, Direita, Superior e Posterior.
- As vistas Esquerda/Direita/Superior/Posterior desenham em SVG as caixas do 3D (`caixas()` = `__build` + `__boxes` + `mvPedraOutras`, L14326). Usam os eixos de `EM.mvEixos` (L14308), projetam por `proj` (L14330) e pintam do mais longe para o mais perto (L14345). A câmera é o viewBox (`aplicaCam`, L14339).
- **Já são ortográficas, com geometria real.** Faltam a vista de baixo, a seleção e a edição.

### "🧊 Perspectiva" no 2D (PV2D, L16449–16488)
- O 3D dentro do quadro do 2D, com as vistas frente/cima/lado/diagonal (`VIS`). Só vista.

### Isolar
- **"🎯 Só o módulo"** (`#plfoc` L8009, `data-qfoc` L7025): `focOn(mi,v)` (L7064) grava `window.FOC3`, e o `build_foc` filtra `boxes` pelo prefixo `mi:`. Tem vistas próprias (`focView`/`focYaw`). Não é salvo.
- **"✏️ Só ele no 2D"** (`#plsolo` L9391): `soloOn`/`soloOff` (L9038) mudam `window.SOLO2`. O wrapper do `draw` põe `SOLO2D=1` e tira os outros módulos do desenho 2D (`rgSoloKeep`, L1486). Tem a barra `#solobar`. O módulo continua editável.

### Ocultar e mostrar
- **Só vista:** portas (`#v3d` L4024, `data-t3p` L7077), "👁 Só a pedra no 3D" (`ST3ONLY`, L7189–7190), paredes que somem pela câmera (`wvis`, L4491).
- **Salvo no projeto:** paredes laterais (`S.wl`, `data-cwl` L4801) e decoração (`S.deco`, `deco` por componente, L16216–16241).
- **Interno (não é controle):** `p.hide3`, peça que nunca vai para o 3D (gola, depurador).
- **Muda a fabricação:** `m.xp` (🗑 tirar peça), filtrado em `partsOf` (L10587). **Não serve** para o 7.6.

### Medidas e rótulos no 3D
- **"📏 Medir"** (`MED3`, L7133–7142): trena ponto a ponto. Só vista.
- **"📏 Detalhamento"** (`#v3det`, `#det3svg`, L10940–10996): cotas "Partes" e "Do chão" por cima do canvas. Só vista.
- **Rótulo com o nome das peças no 3D:** não existe. A P10 vai precisar.

## O que reaproveitar e onde encaixar (proposta, nada implementado)

1. **Regra de ouro (só visualização):** tudo entra **depois** de `partsOf`, como um wrapper de `build` no fim da cadeia, mexendo só nas `boxes` (filtrar, deslocar, cortar, mudar o alpha). Nunca em `S.mods`, `partsOf`, lista, corte ou orçamento.
   - Teste por entrega: `partsOf`, `cutLines`, `budget()` e `snapState()` iguais bit a bit com o modo ligado e desligado.
2. **Cuidado:** as vistas 2D (`caixas()`) e a planta também usam `__build`/`__boxes`. Um modo do 3D que mexer nas `boxes` aparece nelas.
   - Decidir caso a caso. Ex.: a vista explodida não deve vazar para a planta; o oculto talvez deva vazar para as vistas 2D.
   - Usar flags próprias, desligadas fora do 3D (como o `ST3ONLY` faz ao fechar o 3D).
3. **P08:**
   - Câmera ortográfica no 3D como alternativa à perspectiva: só trocar `W4` em `renderGL` por w constante e expor em `PM3`, e o picking continua igual.
   - Botões Frente/Trás/Esq/Dir/Cima/Baixo; o pitch de Baixo exige liberar o limite −0,2 só no modo orto.
   - A seleção (`SEL3`) passa de uma vista para outra sem limpar.
   - As vistas 2D existentes ficam intactas.
4. **7.6:** `window.OCU3 = {pks e mods ocultos}`, aplicado num wrapper de `build`. Só vista, não salvo (ou salvo à parte, se o Adauto quiser), e com "Mostrar tudo".
5. **7.7:** reaproveitar `focOn` (3D) + `soloOn` (2D) num "Isolar" só, sem criar um terceiro filtro.
6. **P10:** deslocamento por peça a partir do centro do módulo, no wrapper de `build`, com distância num controle e rótulo nome + medida do `partsOf` projetado por `proj3`. O picking usa as `boxes` deslocadas, então a seleção continua certa.
7. **P09:** plano de corte como filtro e corte das `boxes` contra o plano (sem shader de clip, que este WebGL não tem). Mostra o que fica de um lado, com as faces de corte destacadas e as cotas do `partsOf` das peças cortadas. Seleção pelas `boxes` restantes.
8. **P11:** Raio X = alpha global <1 nas `boxes`, com a seleção opaca. O passe transparente (`T`/`TL`) já existe. Precisa combinar com 7.6 (oculto continua oculto), P08 (vale nas vistas) e P09 (o lado cortado some e o resto fica translúcido).

## Riscos e dependências
- O picking depende de `PM3`. Na câmera orto o `W` muda, e `pecaNoToque` (Claude 4) precisa continuar exato: rodar a s54 em orto.
- Desempenho (P04, Claude 4): os modos não podem fazer rebuild inteiro a cada quadro. Explodida e corte com controle deslizante → calcular deslocamento e corte na hora de desenhar, ou reconstruir com limite de frequência.
- Ordem sugerida, igual ao controle: P08 → 7.6 → 7.7 → P10 → P09 → P11.
