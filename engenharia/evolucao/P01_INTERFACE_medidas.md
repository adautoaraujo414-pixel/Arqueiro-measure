# P01 · Interface do motor único de medidas: proposta para validação do Code 1

Code 2 · 28/11/2026 · base `claude/evolucao-pro-integracao` 704c2a6b · levantamento em `LEVANTAMENTO_medidas.md`.

## Princípio
- **Uma fonte só.** `medidas(m)` **só lê**. Monta o resultado a partir do que já existe:
  - `partsOf(m)`: as peças;
  - `cutLines`/`fitaAcab`: corte e medida acabada;
  - `vaoRanges`/`vhm`/`vIntH`: os vãos;
  - `dimExt`/`lt`/`rt`: o que fica por fora;
  - `modGaps`/`EM.vaos`: o espaço em volta;
  - `__build`/`__boxes`: o 3D.
- **Sem motor paralelo.** Nenhuma conta nova de geometria. Se algum número não sair dessas funções, o P01 corrige a função de origem, que passa a valer para todos (2D, 3D, lista, corte e orçamento).
- **Nunca escreve no projeto.** Projeto antigo fica intacto. O teste confere o `snapState` antes e depois, bit a bit.
- **Tudo em mm, sem arredondar:**
  - o arredondamento de corte continua sendo o `RNDC`, só nas medidas de corte (`fab[].corte`), como hoje;
  - o resto sai com a precisão do modelo (até 0,1 mm);
  - a unidade da tela (mm/cm) é só formatação, por `UN`, que já existe; não entra no dado.
- Cada número traz **de onde veio**. O campo `fonte` diz a função; o Code 1 cruza com a lista, o corte e o orçamento.

## Assinatura

```js
window.medidas(m, {pk?, vi?})   // m = módulo de S.mods; pk/vi filtram uma peça ou um vão
// → objeto:
{
  id: 'uid do módulo', mi: 0, parede: 'f'|'e'|'d', un: 'mm',
  ext: {                       // EXTERNAS (caixa e o que fica por fora)
    caixa: {w, h, d},          // m.w × m.h × m.d
    total: {w, h, d,           // com tamponamentos e frente: caixa + dimExt(m) (ex.: w+30, d+25)
            esq: lt(m), dir: rt(m)},
    pos: {x, b, z},            // x na parede, altura do chão, recuo da parede (zoOf)
    rodape: {h: rodH(m), recuoFrente: rodRF(m)},
    base: baseT(m), topo: {folga: m.folga, vTop: vTop(m)}
  },
  int: [                       // INTERNAS · um por vão (vaoRanges × vhm/vIntH)
    {vi, x0, x1, larg,         // ex.: 15..885 → 870 (entre laterais/divisórias)
     alt,                      // vIntH(m,vi) (ex.: 620)
     prof,                     // d − fundo (fBack) − frente (folga da porta)
     tipo: m.v[vi].k,          // door/drawers/oven/…
     espacos: [{y0, y1, alt}]  // entre base, prateleiras e topo (de partsOf: Prateleira*/Divisória*)
    }
  ],
  livres: {                    // LIVRES em volta (modGaps / EM.vaos): o que sobra
    esq, dir,                  // até o vizinho ou a parede (ex.: 5 · 2665)
    cima,                      // até o teto (ex.: 1880 · aéreo 1560+750 → 390)
    pedra,                     // aéreo: da pedra até a base dele (ex.: 700) · null sem pedra embaixo (P02, 29/11)
    baixo: m.b,                // até o chão
    vizinhos: {esq: mi|null, dir: mi|null}
  },
  fab: [                       // FABRICAÇÃO · uma por peça (partsOf), na ordem do partsOf
    {pk, nome, qtd,
     corte: {L: cl, W: cw, esp: mat||m.esp},       // o que vai pra serra (RNDC)
     acabada: {L: acl, W: acw, fita: 'LRTB'},     // fitaAcab: com a fita
     mat, cor: {colId, colN},                     // como na lista de corte
     pos2D: {x, y, w, h},                         // frente, relativo ao módulo (partsOf)
     pos3D: {x0, x1, y0, y1, z0, z1},             // caixa(s) do __boxes com esse pk
     vi, nota,                                    // regra escrita (note) do partsOf
     junto: 'Rodapé (pedestal) contínuo · frente'|null  // trecho contínuo (rfRuns) quando a peça não sai sozinha
    }
  ],
  folgas: {                    // o que hoje fica só dentro do partsOf0/gbox: exposto pra leitura
    porta: {topo: pTop, lado: pS1/pSn, entre: pGap, divisoria: pDv},
    gaveta: {topo: gS1, entre: gGap}, corredica: m.corr, fundo: {tipo: fTipo(m), mm: m.fundoMm}
  },
  fonte: {ext:'dimExt/lt/rt/zoOf/rodH/baseT', int:'vaoRanges/vIntH/partsOf', livres:'modGaps/EM.vaos', fab:'partsOf/cutLines/fitaAcab/__boxes'}
}
```

**Ajudantes, também só leitura:**
- `medidas.fmt(v)`: `UN.len` (mm/cm, vírgula). Uma formatação só para P02/P03.
- `medidas.le('60cm' | '60,5' | '605 mm')`: lê o que a pessoa digita, com o sufixo (hoje não existe) e o `UN.parse` de sempre.
- `medidas.confere(m)`: o cruzamento automático da seção seguinte. Devolve a lista de diferenças (vazia = tudo bate).

## Cruzamentos que o Code 1 valida (`medidas.confere`)
1. **2D ↔ 3D:** em toda peça `fab[]`, `pos2D.w`/`h` = largura e altura da caixa 3D com o mesmo pk, em x/y (na lateral, z/y). Tolerância de 0,1 mm.
2. **Peças ↔ lista e corte:** a soma por `{L,W,esp,cor}` de `fab[]` dá os grupos de `cutGroups()`, peça por peça e quantidade por quantidade. Peça unida (rodapé contínuo, base unida, moldura corrida) conta uma vez só, no trecho.
3. **Peças ↔ orçamento:**
   - Σ `corte.L × corte.W` por categoria (cor/branco) = `budget().T.aC`/`aB`;
   - Σ fita das `acabada` = `tC`/`tB`;
   - ferragens = `hwOf`.
4. **Externa ↔ interna:**
   - Σ larguras internas + divisórias + laterais = `caixa.w`;
   - altura interna + base + topo/travessa + rodapé = `caixa.h`.
5. **Unidade:** com `?un=cm`, todo número mostrado é o mesmo mm ÷ 10, e o dado não muda.
6. **Parede E/D:** `medidas(m)` dá os mesmos números com a parede do fundo ou a lateral na tela. É a garantia do `toView`/`toCanon`.
7. **Sem escrita:** chamar `medidas` em todos os módulos do catálogo e das demos não muda o `snapState` (bit a bit).

O teste do P01 roda isso no catálogo inteiro e nas 6 demos, em 1366 e 430.

## O que o P02 e o P03 usam
- **P02 (cotas reais e editáveis no 2D):**
  - as cotas externas saem de `ext`;
  - as internas saem de `int[].larg`/`alt`/`espacos` (o alvo do Adauto, no REFERENCIAS.md: 1000 / 1120 / 100 / 950 / 460 / 465 / 350 / 595 / 635 / 310);
  - os espaços que sobram saem de `livres`;
  - o número tocado abre a edição pelo caminho de hoje (`setv`/`openQ`), com prévia de qual peça muda;
  - a prévia é o `medidas` do estado simulado, sem gravar.
- **P03 (direção de crescimento):** o resultado de cada direção é calculado pelo mesmo `medidas` num clone, com prévia. Só grava ao confirmar, com ↶.
- **P06 (detecção):**
  - sobreposição e colisão: `pos3D` × `pos3D`;
  - fora do ambiente: `pos`/`ext` × parede;
  - maior que a chapa: `corte` × `PR.sheetW`/`H`;
  - interferência de porta e gaveta: `int`/`fab` × vizinhos.
  - Só detecta e avisa. A UI é do Claude 3.

## Fora do P01
Sem DXF novo, sem motor 3D novo e sem mudar regra de fabricação. Se o cruzamento achar diferença, cada uma vira um achado separado, com teste que falha antes.

## Pergunta ao Code 1
Interface e cruzamentos 1–7 aprovados? Algum campo faltando para o P02/P03/P06 antes de eu codar?

## Linha de base de hoje (sonda `tools/sondas/s79_cruzamentos_medidas.js`, só leitura, 28/11)

Base `claude/evolucao-pro-integracao` 704c2a6b. **Cenas:** 6 demos, cozinha em L e cada modelo do catálogo sozinho (145 cenas, 173 módulos, 2666 peças). Resultado igual em 1366 e 430, sem erro de JS. Os números completos estão em `linha_base/s79_*.json`.

| # | Cruzamento | Bate | Não bate | O que é (a confirmar no P01) |
|---|---|---|---|---|
| 1 | 2D ↔ 3D (largura/altura da peça × caixa 3D com o mesmo pk) | 2309 | 273 | Ver as linhas logo abaixo |
| 2 | Linhas de cada módulo × grupos da lista | 143 | 2 | demoSala/demoLed: +16,2 m² de painéis do ambiente (`S.rp`), que não são de módulo: esperado |
| 3 | Lista × orçamento (área) | 1 | 144 | **Não é falta de cobrança, conferido 28/11.** O orçamento cobra a chapa pelo plano de corte (`sheetPlan` → chapas × uso × preço), que inclui as tiras de engrosso. No Balcão 2 portas, com as tiras dá R$ 249,80 e sem elas R$ 236,89 (preços de teste): os R$ 12,91 já estão cobrados. Na demoScene são R$ 125,80. A área `aC`, sem as tiras, só divide o total entre os módulos e aparece como m². No P01, este cruzamento confere R$ (ajuste 7), não área |
| 4 | Externa ↔ interna (Σ vãos + divisórias + laterais = largura) | 165 | 0 | — |
| 5 | mm/cm (`arqueUnidade`): a tela é mm ÷ 10, o dado não muda | 725 | 0 | — |
| 6 | Parede E/D: o corte de cada módulo da lateral é igual visto do fundo e da parede | 11 | 0 | — |
| 7 | Ler não escreve (`snapState` bit a bit) | 143 | 2 | demoSala/demoLed gravam `veioP={}`. É o A1 da varredura, já corrigido na homologação; chega aqui quando a evolução receber a versão homologada |

**Cruzamento 1, o que não bate:**
- tamponamento (205 casos): no 3D a caixa do tamponamento é composta (face + tiras de engrosso);
- cabideiro (28): tubo, cilindro no 3D;
- porta (20): porta aberta ou com sobreposição;
- recortes de forno e micro-ondas e frente de gaveta interna (14).

Cada caso vira achado separado no P01: ou a regra do 3D, ou o que a interface `medidas` declara como "caixa composta".


## Ajustes do Code 1 (aprovado com 8 ajustes, 28/11)

1. **Peças fora do `partsOf` do módulo.**
   - O `Fundo#n` (e o "Fundo (lado do canto)") é montado fora do `partsOf`. Ele entra em `fab[]` com `origem:'fundo'`.
   - Os trechos — rodapé contínuo (`rfRuns`), base unida e moldura corrida (`moldRuns`) — entram com `origem:'trecho'`. O dono é único (o 1º módulo do trecho em `S.mods`) e contam uma vez no projeto.
   - O cruzamento 2 é **por projeto**: Σ `medidas(m).fab` de todos os módulos × `cutGroups()`.
2. **2D↔3D por medidas ordenadas.**
   - Compara as 3 medidas em ordem, não x/y/z: peças deitadas e travessas giram. Ex.: "Travessa deitada · frente" é 15×80×970 no 3D e 15×15×970 na peça.
   - `pos3D` é uma **lista** de caixas, porque um pk pode ter várias.
3. **Diferença técnica intencional = tabela explícita** (nome + motivo + regra), nunca tolerância genérica.
   - O que entra na tabela:
     - tamponamento 30 = face 15 + engrosso (3D 15 × peça 30);
     - décimo da gaveta (57,8 no desenho, 57/58);
     - ferragem desenhada: corrediça 13×44×450 × peça 13×15×44, e cabideiro 32×50 × 15×20;
     - porta de correr com trilho (45);
     - porta do basculante aberta no 3D;
     - cortes de forno e micro (noCut);
     - régua do porta-tempero;
     - nichos;
     - marcações noCut sem caixa: Decoração, Vão da torre, lado do canto L, "Balcão sem lateral direita".
   - O relógio do forno, que muda as caixas a cada minuto, fica fora do `pos3D`.
   - O que não estiver na tabela é achado, com teste que falha antes.
4. **Externa↔interna: exceção por construção** (§11.2).
   - Casos: `latFora`; "sem lateral direita (usa a do vizinho)"; canto L e canto cego; curvos e personalizados; tamponamento.
   - A conta da torre não vale pro guarda-roupa sem conferir. Cada construção tem a sua regra na tabela.
5. **Lados na parede E/D.**
   - `esq`/`dir` e `livres.esq`/`dir` são **canônicos** (do módulo).
   - O rótulo de quem olha vai à parte, em `rotulo` (decisão de 25/11: na parede esquerda, "Lateral esquerda#1" sai como "Lateral direita"; ver `testParedeEsquerdaNomesDosLadosSeguemQuemOlha`).
   - `parede` = `m.wing` (`''|'e'|'d'`). `undefined` → 0 ao salvar e reabrir é normalização conhecida (A5). O `medidas` não escreve nem corrige isso.
6. **Folgas.** `pTop`/`pGap`/`gS1`/`gGap` só existem dentro do `partsOf0`.
   - Para expor sem segunda lógica (§4), extrair para uma função que o PRÓPRIO `partsOf` passe a usar.
   - Teste de mesma saída: `partsOf` bit a bit antes e depois nos 138 modelos e nas demos, e o R$ ao centavo.
   - Enquanto isso não for feito, `folgas` lê só o que já é público (`STD()`, `fTipo`, `m.corr`).
7. **Orçamento: confere R$.**
   - `mCost(m)` por módulo e `quoteData().total` ao centavo no projeto.
   - A gola/perfil (`pxG`) tem custo próprio.
   - A área é a de corte (RNDC), não a acabada.
   - O total sai do plano (`sheetPlan`: chapas × uso × preço). A área só divide o total entre os módulos.
8. **Sem escrita e desempenho.**
   - `__build`/`__boxes` e os caches (`window.__furPO`, `RFC`) não mudam o `snapState` nem o histórico (`histTick`, `#und`).
   - Medir o tempo de `medidas` no projeto inteiro (PERFORMANCE.md §9). `pos3D` sai sob demanda (`{pk}`) ou de um cache pela versão do snap; não reconstrói o 3D a cada chamada.
   - Unidade: em cm, confere o campo VISÍVEL (há um input escondido em mm), e nenhuma medida de corte mostra décimo (§5).

**Para o P02 (decisão do Adauto):** a planta desenha só o corpo, sem tamponamento (risco aberto, CRUZA-PROJETO: módulo 2 até 2705 na planta e 2735 no 3D). As cotas precisam dizer se usam `ext.caixa` ou `ext.total`.

## P01 codado (28/11) · `window.medidas` + `medidas.confere()` · teste `testP01_MedidasSoLeituraSeteCruzamentosNoCatalogoEDemos`

O teste roda o catálogo inteiro (138 modelos) e as 6 demos, 162 módulos, em 1366 e 430. Resultado:

| # | Cruzamento | Bate | Não bate | Tabela/exceção |
|---|---|---|---|---|
| 1 | 2D↔3D: as 3 medidas ordenadas da peça (corte) × as caixas da chapa da peça no 3D | 2189 | 0 | 218 na tabela |
| 2 | Peças ↔ lista e corte, por projeto | 1556 | 0 | — |
| 3 | Área do `mCost` por módulo × medidas; `quoteData` × orçamento | 300 | **6 = achado F1** | — |
| 4 | Externa ↔ interna | 144 | 0 | 18 por construção |
| 5 | mm/cm e leitura digitada | 864 | 0 | — |
| 6 | Parede E/D | 6 | 0 | — |
| 7 | Sem escrita (projeto e histórico) | 288 | 0 | — |

**Tempo:** cerca de 60 ms por módulo, com o `pos3D` (o 3D é refeito uma vez por chamada).

**Tabela em uso (219 casos):**
- 204 tamponamentos compostos (face + tiras de engrosso);
- 12 portas abertas (basculante/giro) ou de correr;
- 2 frentes com recorte de forno/micro.

**Achado F1 (só a divisão por módulo, não o total):** o `mCost` conta o "Fundo (lado do canto)" com a largura do fundo (700). A lista corta 694, que é o que o plano cobra.
- No orçamento, o canto recebe um pouco mais de área na divisão entre os módulos.
- Casos: Canto em L aéreo E/D (4500 mm²), Canto L guarda-roupa E/D (14400 mm²) e o canto da demoScene/demoCores (4920 mm²).
- Aguarda a decisão do Chefe/Adauto antes de mexer.

**Regras de leitura confirmadas pelos cruzamentos (não são lógica nova, só como ler a fonte):**
- Peça que a lista troca por linhas, como o tamponamento de 30 (face 15 + tiras): `trocadaPorLinhas`, e contam as linhas.
- Peça que a lista divide por ser maior que a chapa: `divididaNaLista`, com as partes vindas do próprio `cutGroups`.
- Peças de trecho: só as que o `cutGroups` monta por cima das linhas dos módulos. O dono é o 1º ao longo da parede, na lista canônica.
- Peças do ambiente: grupos cuja origem não é módulo (painéis e ripado).
- 3D da peça: as caixas cuja menor medida é a espessura da peça. Dobradiça e puxador desenhados com o pk da peça não entram.

## c8 · livres valor por valor (pedido do Code 1, 29/11)
Depois do erro do `livres.cima` do aéreo (corrigido no 322804a6), o `medidas.confere()` ganhou o cruzamento 8. Ele roda em todo módulo da parede do fundo e, em cada parede lateral, na vista dela. Confere:
- `cima` = teto da parede no meio do módulo (pé-direito com desnível, `wallCfg('F')`) − (b + h) − forro.
- `pedra` = só no aéreo com pedra embaixo: b − topo da pedra (t + e). Fora isso, null.
- `esq`/`dir` = os mesmos do `modGaps`.

Resultado, no testP01 (catálogo e 6 demos): `c8 ok 486 dif 0`. Com o `livres.cima` antigo dá `c8 ok 480 dif 6` (os 3 aéreos da demoScene e da demoCores: cima 700 × 390). Na demoScene são 27 conferências: 6 módulos no fundo, 2 na esquerda e 1 na direita, × 3.
