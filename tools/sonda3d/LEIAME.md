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
