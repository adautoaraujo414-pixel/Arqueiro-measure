# MOV3D · "Movimentar" no 3D (Claude 6)

Pedido do Adauto (28/11/2026, pelo Chefe), com print do quadro "Moldura de acabamento 989 × 30 × 15":
"Adicionar opção de setas aqui também… aparecer opção de movimentar peça… setas igual do Promob… com cores diferentes… não suba publicação sem essa estar pronta".
Ramo: `claude/etapa2-claude6-mov3d` (de `claude/etapa-2-integracao` d0a26119). O desenho das setas no 3D é do Claude 4 (`claude/etapa2-claude4-gizmo`), em cima desta API.

## API (uma porta só)
- `window.mov3d(alvo, dx, dy, dz, op)` → `{ok, x, y, z, grupo, aviso}`. Os valores dx/dy/dz são em mm, nos eixos do MUNDO do 3D:
  - x: esquerda/direita (vermelho);
  - y: sobe + (azul);
  - z: frente + (verde).

  Aceita número ou texto ("0,5", "1cm", "3mm").
- Alvos:
  - `{mi}`: módulo;
  - `{mi, pk}`: peça;
  - `{t:'fr'|'rp'|'op'|'st'|'isl', id}`: outros elementos;
  - `{t:'cook', sid, iid}`: item da pedra.
- Gesto das setas: `mov3dIni(alvo)` no começo, `mov3d(…, {semSnap:1, absoluto:1})` com o delta TOTAL, e `mov3dFim()` no fim. O gesto inteiro vira um passo só de ↶.
- Funções auxiliares:
  - `mov3dAlvo()`: o que está escolhido no 3D;
  - `mov3dEixos(alvo)`: centro e tamanho no 3D;
  - `mov3dPos(alvo)`;
  - `mov3dGrupo(alvo)`;
  - `mov3dAviso(alvo)`;
  - `mov3dObj(alvo)`;
  - `mov3dUI(on)`.
- O botão liga `window.MOV3D_ON` e chama `window.gizmo3d(on)`.

## Onde cada um grava (só posição; medida, material, fita, usinagem e corte iguais)
| Alvo | Campos | Mundo → campo |
|---|---|---|
| Módulo na parede | `m.x`, `m.b`, `m.zo` | fundo: x=`x`, z=`zo` · esquerda: x=+`zo`, z=+`x` · direita: x=−`zo`, z=+`x` |
| Móvel livre (`lvIs`) | `m.lx`, `m.lz`, `m.b` | x=`lx`, z=`lz` (qualquer giro) |
| Peça do `partsOf` | `m.po[pk].mx/my/mz` (campo novo) | no eixo do módulo (igual ao módulo) |
| Peça livre (⧉ Duplicar) | `m.pl[]`: `x`, `y` (cresce pra baixo), `z` | igual ao módulo |
| Eletro, objeto, enfeite, espelho, TV, sofá (`S.fr`) | `x`, `b`, `y` | fundo: x=`x`, z=`y` · esquerda: z=`x`, x=+`y` · direita: z=`x`, x=−`y` |
| Painel/ripado (`S.rp`), porta/janela (`S.ops`) | `x`, `b` | na parede do lado, `x` vira z do mundo · sem frente/trás |
| Pedra | `x`, `t` (topo) | sem frente/trás |
| Cooktop/cuba (item da pedra) | `x`, `y` | sem altura |
| Ilha | `x`, `z` | sem altura |

O eixo que o elemento não tem gera aviso ("esta ilha não anda em subir/descer (não tem essa posição)"), e nada muda nele.

## Regras
- Guarda em décimo de mm (`Math.round(v*10)/10`): 10 × 0,1 = 1,0, e 100 movimentos não deixam resíduo.
- §5: a POSIÇÃO tem décimo, a MEDIDA não. O `poOne` só refaz a medida de corte quando mudam `er−el`, `et−eb` ou `ef−ek`. O `mx/my/mz` não entra nessas contas e o `tampLock` não o zera. Teste: corte igual e sem décimo.
- Seletor "Mover: ◉ Só esta peça · ○ Conjunto" (Adauto, 28/11: "Qualquer, permitir modo seleção para movimentar"):
  - o padrão é "Só esta peça" e volta a ele quando muda a peça tocada;
  - Conjunto = a gaveta inteira (frente, caixa, calço), a porta (com puxador e dobradiça) ou o módulo inteiro, nas outras peças.
  - A caixa da gaveta no 3D desenha cada parte pela posição dela (`mv3Rel` contra a base `cdr.b3`): uma lateral, o fundo ou a traseira anda sozinha. A corrediça acompanha a base da caixa.
- Colisão, parede, piso e teto não travam (decisão do Chefe, 28/11). O aviso diz o quê e quanto: "entra 12 mm na parede", "fica 5 mm abaixo do piso", "passa 115 mm do teto", "entra em Base 900 × 820 (sobreposição 830 × 820 × 591 mm)". Aviso de peça: só a sobreposição NOVA.
- Nada volta sozinho. Só o que a pessoa moveu pelo Movimentar recebe a marca `mv3Livre`, e com ela:
  - `zoOf` aceita zo<0;
  - `roomClamp` não corrige b;
  - `sanM` aceita b até −3000;
  - `confine` e `stPush` não prendem nem encolhem;
  - o desenho do eletro aceita y<0.

  Sem a marca (projeto antigo, arrasto 2D), tudo fica como antes.
- Conjunto: o balcão subido pelo Movimentar recebe a marca `m.mv3Conj`. Com ela, o `sanM` não tira rodapé, travessa e moldura (decisão do Chefe, 28/11). O arrasto 2D continua igual. O mesmo balcão erguido pelo arrasto 2D perde as peças, e pelo Movimentar não perde.
- O vizinho nunca muda: a cada movimento, o resto do projeto é conferido e devolvido se algo no caminho mexer nele. Travado não anda.
- Lugar (Adauto, 28/11): "dentro da configuração de cada peça quando clicamos duas vezes sobre ela… para todas". A seção fica logo abaixo do cabeçalho, igual em todos os quadros. Tem grade 3×2, o seletor e o "Aplicar" numa linha. Prints: `engenharia/diagnosticos/evolucao/claude6/mov3d_movimentar_430.png` e `…_ipad.png`.
- Interface: o botão "✥ Movimentar" fica logo abaixo do cabeçalho do quadro:
  - da peça (`#e3`, com "Esta peça | Módulo inteiro");
  - do módulo (`#mz3`);
  - dos itens (`#it4`);
  - da ilha (`#it3`);
  - do painel (`#rp3b`);
  - da porta/janela.

  Ligado, mostra seis campos relativos (Subir, Descer, Esquerda, Direita, Frente, Trás) na unidade dos Ajustes ("mm"/"cm" escritos valem como escritos). Minimizar não perde a escolha; o ✕ desliga. Trocar de alvo limpa os campos.

## Adaptadores (Claude 7)
- `window.MOV3D_TIPOS[t]`, com o contrato `pos`, `desloca(a, p0, dx, dy, dz)`, `grava`, `guarda`/`volta`, `aviso`, `caixa`, `travado`, `nome` e `acha`. Registrados: `fr` (eletro, espelho, objeto, enfeite) e `led`.
- O núcleo despacha pra eles antes do caminho embutido, inclusive no gesto (Ini/Fim).
- O quadro de outro tipo pode pôr `data-mv3a='{"t":…}'` e usar `window.mov3dHtml(a)`.

## Achados
- A proteção antiga "item 31" (sombra do `confineAll`) autoriza o `confine` quando o `S.m` mudou de x. Por isso o `confine` precisou da exceção pela marca.
- Quando uma peça entra em outra, o 3D recorta a sobreposição: o contorno desenhado do vizinho muda, mas os dados e o corte dele não. O aviso de sobreposição sai.
- "Vão da torre N": está no `partsOf`, mas não tem desenho no 3D. Move com o aviso "Esta peça não tem desenho no 3D".

## Testes (`EditorWebKitTests.swift`)
Falham em d0a26119 ("mov3d is not defined" / sem botão) e passam em 1366, 430 e 375:
- `testMOV3D_ModuloEPecaAndamExatoNos6Sentidos01e05SemResiduoCorteIgualVizinhoBitABitDesfazReabre`
- `testMOV3D_OutrosElementosEletroEspelhoEnfeitePainelJanelaPedraCubaIlhaMovelLivrePecaLivre`
- `testMOV3D_BotaoMovimentarSeisCamposMmCmModuloInteiroMinimizarFecharQuadros`

## Pendente
- LED: o adaptador é do Claude 7; o quadro do LED fica com ele.
- Abertura em parede criada (`XOSEL`) e piso/geo: sem Movimentar.
- Rodapé contínuo e base unida (pergunta do Code 1): mover o rodapé de um módulo move só a peça daquele módulo. Ainda não conferi o rodapé contínuo da obra.
- Setas no 3D: Claude 4. Pros elementos que não são módulo nem peça, o `mov3dEixos` devolve null (o 3D não marca as caixas deles).
