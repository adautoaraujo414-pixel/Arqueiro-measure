# Sonda 3D independente (Code 2) — só leitura, não mexe no editor

Requer Playwright + Chromium (o pré-instalado serve). Rode a partir da raiz de um checkout (ou passe a árvore).

## sonda3.cjs — USE ESTA (contorno desenhado)
`node tools/sonda3d/sonda3.cjs <raiz-do-checkout> <ini> <fim> <saida.json> [demo]`
- Catálogo: os modelos de `CATS` (142), cada um com `loadState(initLimpo()); S.env='cozinha'; S.W=6000; S.mods=[]; newTpl(modelo)`.
  Modo `demo`: demoScene, demoSala, demoCloset, demoLed, demoMat.
- Configs (cada uma fechada e aberta; aberto = v.od/v.dop/v.open setados + `__anim()` para o estado final):
  fundo padrão · fundo sobreposto 3 · fundo sobreposto 6 · sem fundo · parede esquerda (m.wing='e') · parede direita (m.wing='d')
  · livre girado 90 e 180 (m.wing='L', m.rot, m.lx, m.lz) · Movimentar mz +20 nas frentes (m.po[pk]={v2:1,mz:20}).
- Extensão de cada caixa pelo que o renderizador DESENHA, mesma precedência: poly > gp > pf > caixa.
  poly = [z,y] extrudado em x; pf.ax 'x' = [z,y] em x; 'y' = [x,z] em y; 'z' = [x,y] em z; gp = pontos a (+ vetor d).
- Saída:
  - `mis`: contorno descolado da caixa da própria peça (> 0,5 mm em qualquer eixo).
  - `fr`: frente fechada (Porta, Frente de gaveta, Frente (porta tempero), Frente com recorte, Basculante; fora Porta de correr e Frente/costa)
    — `out` = quanto fica pra fora da face das laterais/base/travessa (pelo contorno), `entra` = quanto começa atrás da face; esperado out = espessura (15 ou p.mat).
  - `pr`: interpenetração pelo contorno: dois pedaços de peças diferentes com sobreposição > 0,5 mm nos 3 eixos (fita, gola, puxador, ferragem `ferr`, eletro e `gp` fora). mm = menor das 3 sobreposições.

## sonda.cjs / demos.cjs — v1 (caixa z0/z1) — ATENÇÃO
Primeira versão, mede só a caixa (x0..z1). ERRO CONHECIDO: trata `b.pf` como marca de ferragem; `pf` é o perfil desenhado da peça
(porta com cava etc.), então essas portas ficaram de fora da checagem no mesmo módulo. pares_v1.txt / maior_v1.txt são dessa versão (base 3e4c1021).
`TREE=<raiz> node tools/sonda3d/sonda.cjs <ini> <fim> <saida.json>`; `TREE=<raiz> node tools/sonda3d/demos.cjs 0 0 <saida.json>`; `node tools/sonda3d/an.cjs <dir-dos-json>`.

ponte.js = mesmo init da bateria (localStorage limpo, ponte do app simulada).

## mut.cjs — mutação do testFASE3_PlantaAngulo (v1/v1b)
`TREE=<raiz> node tools/sonda3d/mut.cjs <K> [ctrl]`
- fase3_body.js = o corpo JS do testFASE3_PlantaAngulo (o run(web, #"""…"""#) de e6d0f9c9). Para outro SHA, extraia de novo o corpo do teste
  e aponte `CORPO=<arquivo>`.
- Embrulha `window.plDepthSort` (por initScript): depois da ordenação do editor, mexe na LISTA devolvida (a que vira `window.__plL` e o SVG
  é desenhado nessa ordem). Candidatos (módulo 1, frente /^Frente/ × /^Lateral (esquerda|direita)#/): caixa da tela se cobre, alturas
  separadas, hoje na ordem certa pela altura (o de cima depois), troca não muda a conta do centro (c(frente) <= c(lateral)) e o contorno
  projetado (casco convexo dos cantos/gp pela T da Planta) se sobrepõe > 1 px². K = índice do candidato a trocar (K=-1 não troca; só mede
  "sep. com área real" e "já errados"). Imprime se v1 e v1b continuam iguais ao esperado do e6d0f9c9.
- `ctrl`: controle positivo — troca um par de MESMA altura (c(frente)>c(lateral) e frente depois) → o v1 tem que pegar.
- Resultado em e6d0f9c9: K=0 (Contra-frente#4 × Lateral direita#1, 35,5 px²) e K=1 (#2) passam v1+v1b (buraco); `0 ctrl` falha o v1 (frente atrás da lateral 1).

## ftall.cjs / ftall2.cjs — fita dentro de frente fechada
`node tools/sonda3d/ftall2.cjs <raiz>` — catálogo nas 3 paredes (null/'e'/'d' via m.wing em todos os módulos) + demoScene/Sala/Closet.
Estado fechado (draw + __anim), fita = caixas `b.ft`; frente = /^\d+:(Porta|Frente de gaveta|Frente \(porta tempero\)|Frente com recorte|Basculante)/
(fora Porta de correr, ft, ferr, gola, nol — mas rec1 entra), extensão da frente pelo contorno (poly > pf > caixa). Conta par fita × frente com
sobreposição > 0,05 mm nos 3 eixos. Não é a sonda3 (lá a fita fica fora do 'pr'). ftall.cjs = só parede de frente.
