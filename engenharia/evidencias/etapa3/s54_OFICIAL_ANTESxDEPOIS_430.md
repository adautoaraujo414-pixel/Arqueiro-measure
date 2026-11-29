## s54 · seleção no 3D · DEPOIS 084fcf75 · 430 × ANTES 5067fec · 430

| Métrica | DEPOIS 084fcf75 · 430 | ANTES 5067fec · 430 |
|---|---|---|
| (1) acerto na seleção (todas as peças visíveis) | 100% (7880/7881) | 53.6% (4083/7619) |
| (1b) acerto nos toques inequívocos (meta 100%) | 100% (848/848) | 86.4% (736/852) |
| (1g) acerto · critério antigo do grupo (o do ANTES) | 99.9% (7873/7881) | 50.7% (3860/7619) |
| (1h) inequívocos · critério antigo do grupo | 100% (848/848) | 86.4% (736/852) |
| (2) seleções no módulo vizinho | 0 | 52 |
| (2b) toque que não selecionou nada | 0 | 13 |
| (3) acerto · zoom 1× | 100% (4964/4965) | 53.6% (2550/4757) |
| (3) acerto · zoom ~2,6× | 100% (2075/2075) | 49.4% (1005/2035) |
| (3) acerto · zoom ~6,7× | 100% (841/841) | 63.8% (528/827) |
| (3b) inequívocos · zoom 1× | 100% (220/220) | 80.3% (175/218) |
| (3b) inequívocos · zoom ~2,6× | 100% (333/333) | 87.2% (292/335) |
| (3b) inequívocos · zoom ~6,7× | 100% (295/295) | 90% (269/299) |
| (3c) acerto · isométrica | 100% (2247/2248) | 62.8% (1357/2160) |
| (3c) acerto · frente | 100% (1836/1836) | 75.7% (1295/1710) |
| (3c) acerto · lado | 100% (3797/3797) | 38.2% (1431/3749) |
| (4) acerto em peças pequenas (< 600 px² visíveis) | 100% (5864/5865) | 45.3% (2546/5617) |
| (5) tempo do toque · p50 (ms) | 2.5 | 4.2 |
| (5) tempo do toque · p95 (ms) | 5.6 | 10.9 |
| (5) tempo do toque · máximo (ms) | 23.5 | 49 |
| (6) LED · módulo certo (onde o app aceita LED) | 100% (18/18) | 100% (5/5) |
| (6) LED · encosta na peça tocada | 100% (5/5) | 100% (5/5) |
| (6) LED · recusado pela regra atual | 0 (app: "LED vai só nos módulos de cima e na cristaleira") | 13 (app: "LED vai só nos módulos de cima e na cristaleira") |
| (6p) LED na peça · caminho do toque | pecaNoToque (Claude 4) | lvlPickFace (antigo) |
| (6) LED de módulo · prévia #ledprev confirmada | 18 | 0 |
| (6) LED de módulo · foi pro rodapé | 13 (Chefe 28/11: o LED de módulo vai no rodapé do módulo de baixo, fora da conta de encostar na peça tocada) | 0 (Chefe 28/11: o LED de módulo vai no rodapé do módulo de baixo, fora da conta de encostar na peça tocada) |
| (6p) LED na peça · toques | 267 | 264 |
| (6p) LED na peça · base do acerto (sem escolha e sem recusa com aviso) | 243 | 264 |
| (6p) LED na peça · recusado com aviso do app | 24 | 0 |
| (6p) LED na peça · módulo certo | 100% (243/243) | 96.6% (255/264) |
| (6p) LED na peça · peça certa (pk) | 100% (243/243) | 71.6% (189/264) |
| (6p) LED na peça · encosta na peça tocada | 100% (243/243) | 73.5% (194/264) |
| (6p) LED na peça · pediu escolha (não é erro) | 0 (com a peça tocada entre as opções: 0) | 0 (com a peça tocada entre as opções: 0) |
| (6p) LED na peça · toque sem LED e sem aviso | 0 | 3 |
| (6p) LED na peça · tempo p95 (ms) | 36.4 | 11.7 |
| destaque: acende só a peça escolhida | 100% (7881/7881) | 41.8% (3180/7606) |
| toque que mudou o projeto sozinho | 0 | 0 |
| ids · caixa do 3D sem pk (peça) | 0 | 0 |
| ids · ferragem marcada (b.ferr, conta como identificada) | 468 | 0 |
| ids · ferragem só pelo nome (sem pk e sem b.ferr) | 18 | 486 |
| ids · pk repetido no partsOf | 0 | 0 |
| ids · pk em caixas de 2 peças | 0 | 0 |
| ids · peça desenhável sem caixa no 3D | 4 | 14 |

Tempo da sonda: 1389 s.

### Acerto por cenário (DEPOIS 084fcf75 · 430)

| Cenário | Acerto |
|---|---|
| CAT Porta-tempero | 97.1% (33/34) |

(cenários com 100% ficam fora da lista: 132 de 133)

### Exemplos de erro (primeiros 40, DEPOIS 084fcf75 · 430)

| Cenário · vista | Peça no ponto | px² | Toque (x,y) | Selecionou | Destaque | Inequívoco |
|---|---|---|---|---|---|---|
| CAT Porta-tempero · iso z1 | 0:Costa (porta tempero) (Costa (porta tempero)#1) | 9 | [48, 426] | 0:Frente (porta tempero)#1 | ok | não |

### Ids (exemplos)

- P1 fila encostada + aéreos · mód 1 · peça sem caixa no 3D: Rodapé (pedestal)#1
- P1 fila encostada + aéreos · mód 2 · peça sem caixa no 3D: Rodapé (pedestal)#1
- P4 canto L + parede lateral · mód 2 · peça sem caixa no 3D: Rodapé (pedestal)#1
- P5 canto cego + parede lateral · mód 2 · peça sem caixa no 3D: Rodapé (pedestal)#1

### LED na peça · recusas com aviso (exemplos)

- P1 fila encostada + aéreos · iso · tocou 5:Lateral esquerda (Lateral esquerda#1) → "⚠ Não sobra trecho livre de 5 cm nesta face (outras peças na frente) (nada foi criado)."
- P1 fila encostada + aéreos · iso · tocou 4:Lateral esquerda (Lateral esquerda#1) → "⚠ Não sobra trecho livre de 5 cm nesta face (outras peças na frente) (nada foi criado)."
- P1 fila encostada + aéreos · iso · tocou 1:Lateral direita (Lateral direita#1) → "⚠ O LED passaria na corrediça da gaveta. Escolha outra peça ou outro lado (nada foi criado)."
- P1 fila encostada + aéreos · front · tocou 3:Lateral direita (Lateral direita#1) → "⚠ Não sobra trecho livre de 5 cm nesta face (outras peças na frente) (nada foi criado)."
- P1 fila encostada + aéreos · front · tocou 5:Tamponamento direito (Tamponamento direito#1) → "⚠ Não achei a chapa desta peça no 3D pra pôr o LED (nada foi criado)."
- P1 fila encostada + aéreos · front · tocou 0:Lateral direita (Lateral direita#1) → "⚠ Não sobra trecho livre de 5 cm nesta face (outras peças na frente) (nada foi criado)."
- P1 fila encostada + aéreos · left · tocou 5:Tamponamento direito (Tamponamento direito#1) → "⚠ Não achei a chapa desta peça no 3D pra pôr o LED (nada foi criado)."
- P1 fila encostada + aéreos · left · tocou 1:Lateral esquerda (Lateral esquerda#1) → "⚠ O LED passaria na corrediça da gaveta. Escolha outra peça ou outro lado (nada foi criado)."
- P1 fila encostada + aéreos · iso z2 · tocou 5:Tamponamento direito (Tamponamento direito#1) → "⚠ Não achei a chapa desta peça no 3D pra pôr o LED (nada foi criado)."
- P1 fila encostada + aéreos · iso z2 · tocou 5:Lateral esquerda (Lateral esquerda#1) → "⚠ Não sobra trecho livre de 5 cm nesta face (outras peças na frente) (nada foi criado)."
- P1 fila encostada + aéreos · iso z2 · tocou 4:Lateral esquerda (Lateral esquerda#1) → "⚠ Não sobra trecho livre de 5 cm nesta face (outras peças na frente) (nada foi criado)."
- P1 fila encostada + aéreos · iso z2 · tocou 1:Lateral direita (Lateral direita#1) → "⚠ O LED passaria na corrediça da gaveta. Escolha outra peça ou outro lado (nada foi criado)."
- P2 aéreo sobre balcão · iso · tocou 1:Tamponamento esquerdo (Tamponamento esquerdo#1) → "⚠ Não achei a chapa desta peça no 3D pra pôr o LED (nada foi criado)."
- P2 aéreo sobre balcão · front · tocou 1:Tamponamento esquerdo (Tamponamento esquerdo#1) → "⚠ Não achei a chapa desta peça no 3D pra pôr o LED (nada foi criado)."
- P2 aéreo sobre balcão · left · tocou 1:Tamponamento direito (Tamponamento direito#1) → "⚠ Não achei a chapa desta peça no 3D pra pôr o LED (nada foi criado)."
- P2 aéreo sobre balcão · iso z2 · tocou 1:Tamponamento direito (Tamponamento direito#1) → "⚠ Não achei a chapa desta peça no 3D pra pôr o LED (nada foi criado)."
- P3 nichos · iso · tocou 0:Tamponamento direito (Tamponamento direito#1) → "⚠ Não achei a chapa desta peça no 3D pra pôr o LED (nada foi criado)."
- P3 nichos · front · tocou 0:Tamponamento direito (Tamponamento direito#1) → "⚠ Não achei a chapa desta peça no 3D pra pôr o LED (nada foi criado)."
- P3 nichos · left · tocou 0:Tamponamento direito (Tamponamento direito#1) → "⚠ Não achei a chapa desta peça no 3D pra pôr o LED (nada foi criado)."
- P3 nichos · left · tocou 2:Porta (Porta#1) → "⚠ Esta face está encostada em outro módulo: o LED entraria nele (nada foi criado)."
