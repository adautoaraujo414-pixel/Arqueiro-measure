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
    cima,                      // até o teto ou a pedra (ex.: 1880)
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
| 3 | Lista × orçamento (área) | 1 | 144 | **Achado provável: a área das tiras de engrosso do tamponamento ("· engrosso 80") está na lista de corte e não está na área do orçamento.** No Balcão 2 portas, a lista tem 3,707 m² e o orçamento 3,524; a diferença de 0,183 é exatamente essas tiras. Na demoScene, 1,8 dos 1,9 m² de diferença. Os painéis do ambiente (sala) entram pelas chapas do plano. Peço a decisão do Chefe/Adauto antes de mexer (é orçamento) |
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
