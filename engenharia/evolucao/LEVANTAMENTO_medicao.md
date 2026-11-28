# Levantamento · 7.8 Medição livre 2D/3D (Fase 0) — Claude 4, 28/11/2026

Base: `claude/evolucao-pro-integracao` (o `editor.html` é o mesmo do 0ee1024a).
O pedido do controle é "Medição livre 2D/3D (reaproveita Medir)". Já existe uma trena em cada vista. Abaixo está o que ela faz hoje e o que falta para "medição livre profissional". Não implementei nada novo sem o "ok": a lista de faltas vai para o Chefe e o Adauto escolherem.

## O que já existe

### Trena 3D (`MED3`, linhas ~7115–7160)
| Função | Onde | O que faz |
|---|---|---|
| Botão "📏 Medir" no 3D | `med3Btn` | liga e desliga. Desligar apaga as medidas |
| Toque e arraste de um ponto a outro | listeners `pointerdown/move/up` no `#v3` | cria a medida. Tocar na ponta de uma medida ajusta essa ponta |
| Ponto exato | `med3Hit` | quina da peça tocada a até 14 px. Ímã de bordas e faces até 20 px (parede, chão, lateral, tampo), com canto exato por dentro ou por fora. Nunca embaixo do chão |
| Reta de verdade | `pointermove` | a 6 % de um eixo, fica no eixo (em pé, deitada ou na profundidade) |
| Não atravessa nada | `med3Clip` / `med3Solids` | a trena para na face do móvel, do eletro, da ilha ou da parede que estiver no caminho, e avisa |
| Lupa | `med3Lupa` | círculo ampliado 3× mostrando a ponta |
| Desenho | `medSeg` (compartilhado 2D/3D) | linha tracejada, pontas, risquinhos e a medida em mm acompanhando a linha |
| Toque curto | `pointerup` | medida nova com menos de 5 mm ou toque parado some |

### Trena 2D (`MED2`, linhas ~9056–9080)
| Função | Onde | O que faz |
|---|---|---|
| Botão ao lado do zoom (`#med2b`) | — | liga e desliga. Desligar apaga as medidas |
| Ímã | `med2Snap` | bordas do módulo (com tamponamento), pedra e itens da pedra, portas e janelas, eletros, e as paredes 0/W e 0/H, a até 10 px |
| Reta | `med2Snap` | a 5 % de um eixo, fica no eixo |
| Lupa | `med2Lupa` | círculo ampliado com o desenho de verdade |
| Medida | `toast` | "📏 N mm" ao soltar |

## O que falta (proposta, cada item para aprovação)
1. **Ímã nas peças de dentro (2D).** Hoje o 2D só gruda no contorno do módulo, não em prateleira, divisória, lateral, base ou vão. Proposta: as bordas dos retângulos de peça (`data-p`, a mesma fonte do desenho, que vem do `partsOf`) entram no ímã.
2. **Paredes laterais no 2D.** O ímã ignora módulo, eletro e janela de parede lateral (`if(m.wing)return`). Na vista da parede do lado, a trena não gruda em nada.
3. **Unidade da medida.** O texto da trena é sempre em mm (`medSeg`, `toast`). Proposta: seguir a unidade escolhida no app (`UN.len`: mm ou cm), como as cotas.
4. **Componentes no 3D.** Além do comprimento, mostrar Δ largura, Δ altura e Δ profundidade quando a linha não está num eixo. Exemplo: "850 mm · ↔ 600 ↕ 600".
5. **Apagar uma medida só.** Hoje só dá para apagar todas, desligando a trena. Proposta: tocar 2× na medida (ou um ✕ na ponta) apaga só ela.
6. **Medida que fica ao trocar 2D ↔ 3D.** Hoje cada vista tem as suas e desligar apaga. Proposta: a trena da frente (2D) e a do 3D mostram as mesmas medidas da parede quando o ponto está no plano da parede. É o item de maior risco e o último da lista.

Nenhum item muda o projeto nem o orçamento: a trena é só de olhar e não grava no projeto, como hoje.
Testes: cada item com teste que falha antes, na bateria; ímã conferido contra as medidas do `partsOf`.
