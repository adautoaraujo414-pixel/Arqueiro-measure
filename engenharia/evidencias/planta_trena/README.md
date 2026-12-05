# Planta 2D · item 7, passo 1 · o que foi testado e o que ficou pendente (Claude 8, 03/12/2026)

## Simulado × trena física
- **Tudo aqui foi com a leitura SIMULADA**: o teste chama `window.arqueLaser(mm)`, que é a mesma porta que a ponte do aparelho usa (`evaluateJavascript("window.arqueLaser(%.1f)")` no Android e o equivalente no iOS).
- **Trena física: NENHUM teste feito. Pendente** (só o Adauto tem a trena): conectar pelo "📡 Conectar trena" do painel; medir com pedido aberto; medir sem pedido; medir depois de trocar de parede; trena desconectada no meio do pedido.
- **Windows:** o Bluetooth do Windows é um aviso de "ainda não conecta" (levantamento, item 10). O painel funciona por digitação; a trena fica pendente nessa plataforma.

## Validações do item 7
| # | Validação | Situação |
|---|---|---|
| 1 | 2.615 mm na Altura da parede esquerda, prévia, Cancelar = igual, Aplicar, Desfazer | Simulado, na bateria (`testPLANTATRENA_…`). "Quarto 2" e "dois toques no 3D" dependem dos cômodos (passo 2); aqui é a parede esquerda de hoje, aberta pela faixa da parede |
| 2 | 3.240 mm na Largura do cômodo | Simulado, na bateria (`testPLANTATRENA_Passo2_…`): largura 3240 na prévia, profundidade e pé-direito preservados, móvel com as medidas de antes, Cancelar = igual, Aplicar, Desfazer. No quarto retangular de hoje (cômodo implícito) |
| 3 | Leitura atrasada depois de trocar o destino | Simulado, na bateria: trocar de parede e trocar de campo. Trocar de cômodo: simulado, na bateria (passo 2), com um segundo cômodo gravado na planta |
| 4 | Parede compartilhada; parede com porta e armário; parede travada | Travada: simulado, na bateria. Parede com armário que não cabe: simulado (conflito listado, nada movido). Compartilhada e porta: pendente (passo 2) |

## Onde rodou
- Chromium (bateria do editor) em 375, 430, 820 e 1366: passa. Falha no editor anterior (o painel não existe).
- iPhone, iPad, Android e Windows de verdade: **não rodou**.

## Passo 2 (em cima da base de cômodos)
- Na bateria (leitura simulada): cômodo no destino, Largura/Profundidade/Pé-direito do cômodo retangular de hoje, "Aplicar esta altura ao cômodo" com as paredes afetadas, troca de cômodo.
- **Pendente:** cômodo desenhado com paredes novas, parede compartilhada (efeito no cômodo vizinho), cômodo irregular, "dois toques na parede no 3D" abrindo o painel do cômodo certo. Dependem da gravação da base.

## Passo 2b (cômodo desenhado e parede compartilhada, pela API da base)
- Na bateria (`testPLANTATRENA_Passo2b_…`, leitura simulada): parede nova compartilhada (comprimento pela trena, pontas ligadas e cômodo vizinho na prévia, planta intacta até aplicar, 1 passo, desfazer); validação 2 num cômodo desenhado (3.240 mm na Largura, vizinho avisado antes); "Aplicar esta altura ao cômodo" nas 4 paredes num passo; validação 3 trocando de cômodo e de parede; validação 4 no caso "parede compartilhada".
- **Pendente:** validação 4 nos casos "parede com porta e armário" em parede nova e "parede travada" em parede nova (a API recusa com obra travada; não pus no teste); cômodo irregular; dois toques na parede no 3D abrindo o painel (depende da vista frontal de parede nova, E3 da base); décimo nas paredes novas (a base guarda mm inteiros).

## Passo 2c (parede nova pela vista de frente; porta, móvel, obra travada e décimo)
- Na bateria (`testPLANTATRENA_Passo2c_…`, leitura simulada): "📐 Medidas" na faixa da vista de frente da Parede 6 abre a parede certa; parede com porta e guarda-roupa encurtada pra 2.000 mm lista os dois avisos, nada é movido, "Aplicar mesmo assim", 1 passo, desfazer; décimo da trena (2500,4) e digitado (2600,5) mostram o valor que vai ser gravado antes do Aplicar; obra travada abre só leitura, recusa trena e Aplicar e não bloqueia o app.
- Validação 4 agora completa no simulado: compartilhada (2b), com porta e armário (2c), travada (passo 1 e 2c).
- Não verificado: trena física; iPhone, iPad, Android e Windows de verdade.

