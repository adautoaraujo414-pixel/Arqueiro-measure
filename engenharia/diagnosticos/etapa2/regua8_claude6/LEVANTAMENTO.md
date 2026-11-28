# "Régua de 8 cm dentro do módulo novo" · levantamento (Claude 6, 28/11)

Pedido do Adauto (via Chefe, com print): "olhe esse módulo ao ser criado do 0, essa régua interna de 8cm dentro do móvel, móvel interno não tem essa régua".
Base: `origin/claude/etapa-2-integracao` @ e01d0be (contém 14f0e906). Nenhum código foi mudado.

## O que nasce com peça em pé de cerca de 80 mm

Varredura feita no sólido do 3D e no `partsOf`, sem nenhuma alteração. Casos criados:
- todos os 138 itens do catálogo;
- os itens "montar do zero";
- `+ Inferior` e `+ Superior` (`newMod`);
- cada um sozinho e ao lado de um gaveteiro, na cozinha e no ambiente livre.

| Onde | Peça | Quem cria | Onde fica |
|---|---|---|---|
| Todo módulo novo com lado exposto | Moldura de réguas do **tamponamento automático de 30 mm**: 2 réguas em pé de 15 × A × **80** (frente e fundo) e 2 deitadas de 15 × 80 × P | `autoTamp` na criação. Padrão dos Ajustes: `tamp=30`, `autoTamp=1`. Regra aprovada em 22/11: "30 = duas de 15 (face + moldura de réguas)" | **Fora** da lateral, entre a lateral e a face de 15 mm. No 3D aparecem 2 peças em pé paralelas (a lateral e a face), com a régua de 80 entre elas (prints `modulo_novo_3d_*_antes.png`) |
| Canto cego e canto reto (CR) | Divisória de 8 cm (`cgDivP=80`) | Code 2 (88887e3a), pedido aprovado | No meio, na divisa porta/cego, encostada na frente. **Não** fica junto da lateral e **não** vai para outros módulos (conferido) |
| Canto cego e canto reto (CR) | Régua espaçadora do canto, 15 × A × 40 | já existia | Na frente, na divisa porta/cego |

**Dentro da caixa** (entre as laterais, em pé, junto da lateral): **nada**, em todos os casos acima.

## Conclusão
O que bate com o print descrito ("travessa em cima; à direita, 2 peças em pé paralelas, a lateral e outra por dentro") é o tamponamento automático de 30 mm do lado exposto, com a moldura de réguas de 80 mm.
Isso segue a regra aprovada e o padrão dos Ajustes. Mudar sem saber o que o Adauto quer seria inventar, então vai a pergunta ao Chefe.
