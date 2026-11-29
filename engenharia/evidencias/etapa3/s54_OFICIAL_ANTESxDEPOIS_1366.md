## s54 · seleção no 3D · DEPOIS 084fcf75 · 1366 × ANTES 5067fec · 1366

| Métrica | DEPOIS 084fcf75 · 1366 | ANTES 5067fec · 1366 |
|---|---|---|
| (1) acerto na seleção (todas as peças visíveis) | 100% (10779/10781) | 61.2% (6407/10472) |
| (1b) acerto nos toques inequívocos (meta 100%) | 100% (2337/2337) | 79.6% (1865/2344) |
| (1g) acerto · critério antigo do grupo (o do ANTES) | 99.9% (10766/10781) | 59.5% (6236/10472) |
| (1h) inequívocos · critério antigo do grupo | 100% (2336/2337) | 79.6% (1865/2344) |
| (2) seleções no módulo vizinho | 0 | 45 |
| (2b) toque que não selecionou nada | 0 | 16 |
| (3) acerto · zoom 1× | 100% (5137/5138) | 57.4% (2850/4964) |
| (3) acerto · zoom ~2,6× | 100% (4505/4506) | 64.5% (2832/4394) |
| (3) acerto · zoom ~6,7× | 100% (1137/1137) | 65.1% (725/1114) |
| (3b) inequívocos · zoom 1× | 100% (574/574) | 86.1% (494/574) |
| (3b) inequívocos · zoom ~2,6× | 100% (1148/1148) | 82.2% (949/1154) |
| (3b) inequívocos · zoom ~6,7× | 100% (615/615) | 68.5% (422/616) |
| (3c) acerto · isométrica | 99.9% (3460/3462) | 66.7% (2219/3327) |
| (3c) acerto · frente | 100% (3137/3137) | 74.6% (2258/3025) |
| (3c) acerto · lado | 100% (4182/4182) | 46.8% (1930/4120) |
| (4) acerto em peças pequenas (< 600 px² visíveis) | 100% (5667/5669) | 47.2% (2595/5500) |
| (5) tempo do toque · p50 (ms) | 2.4 | 4 |
| (5) tempo do toque · p95 (ms) | 4.6 | 10.1 |
| (5) tempo do toque · máximo (ms) | 51.5 | 40 |
| (6) LED · módulo certo (onde o app aceita LED) | 100% (18/18) | 100% (5/5) |
| (6) LED · encosta na peça tocada | 100% (5/5) | 100% (5/5) |
| (6) LED · recusado pela regra atual | 0 (app: "LED vai só nos módulos de cima e na cristaleira") | 13 (app: "LED vai só nos módulos de cima e na cristaleira") |
| (6p) LED na peça · caminho do toque | pecaNoToque (Claude 4) | lvlPickFace (antigo) |
| (6) LED de módulo · prévia #ledprev confirmada | 18 | 0 |
| (6) LED de módulo · foi pro rodapé | 13 (Chefe 28/11: o LED de módulo vai no rodapé do módulo de baixo, fora da conta de encostar na peça tocada) | 0 (Chefe 28/11: o LED de módulo vai no rodapé do módulo de baixo, fora da conta de encostar na peça tocada) |
| (6p) LED na peça · toques | 300 | 298 |
| (6p) LED na peça · base do acerto (sem escolha e sem recusa com aviso) | 264 | 298 |
| (6p) LED na peça · recusado com aviso do app | 36 | 0 |
| (6p) LED na peça · módulo certo | 100% (264/264) | 97% (289/298) |
| (6p) LED na peça · peça certa (pk) | 100% (264/264) | 74.5% (222/298) |
| (6p) LED na peça · encosta na peça tocada | 100% (264/264) | 75.5% (225/298) |
| (6p) LED na peça · pediu escolha (não é erro) | 0 (com a peça tocada entre as opções: 0) | 0 (com a peça tocada entre as opções: 0) |
| (6p) LED na peça · toque sem LED e sem aviso | 0 | 4 |
| (6p) LED na peça · tempo p95 (ms) | 33.2 | 13.3 |
| destaque: acende só a peça escolhida | 100% (10781/10781) | 46.9% (4902/10456) |
| toque que mudou o projeto sozinho | 0 | 0 |
| ids · caixa do 3D sem pk (peça) | 0 | 0 |
| ids · ferragem marcada (b.ferr, conta como identificada) | 468 | 0 |
| ids · ferragem só pelo nome (sem pk e sem b.ferr) | 18 | 486 |
| ids · pk repetido no partsOf | 0 | 0 |
| ids · pk em caixas de 2 peças | 0 | 0 |
| ids · peça desenhável sem caixa no 3D | 4 | 14 |

Tempo da sonda: 3094 s.

### Acerto por cenário (DEPOIS 084fcf75 · 1366)

| Cenário | Acerto |
|---|---|
| CAT Porta-tempero | 95.7% (44/46) |

(cenários com 100% ficam fora da lista: 132 de 133)

### Exemplos de erro (primeiros 40, DEPOIS 084fcf75 · 1366)

| Cenário · vista | Peça no ponto | px² | Toque (x,y) | Selecionou | Destaque | Inequívoco |
|---|---|---|---|---|---|---|
| CAT Porta-tempero · iso z1 | 0:Costa (porta tempero) (Costa (porta tempero)#1) | 27 | [415, 439] | 0:Frente (porta tempero)#1 | ok | não |
| CAT Porta-tempero · iso z2 | 0:Costa (porta tempero) (Costa (porta tempero)#1) | 100 | [4, 603] | 0:Frente (porta tempero)#1 | ok | não |

### Ids (exemplos)

- P1 fila encostada + aéreos · mód 1 · peça sem caixa no 3D: Rodapé (pedestal)#1
- P1 fila encostada + aéreos · mód 2 · peça sem caixa no 3D: Rodapé (pedestal)#1
- P4 canto L + parede lateral · mód 2 · peça sem caixa no 3D: Rodapé (pedestal)#1
- P5 canto cego + parede lateral · mód 2 · peça sem caixa no 3D: Rodapé (pedestal)#1

### LED na peça · recusas com aviso (exemplos)

- P1 fila encostada + aéreos · iso · tocou 5:Tamponamento direito (Tamponamento direito#1) → "⚠ Não achei a chapa desta peça no 3D pra pôr o LED (nada foi criado)."
- P1 fila encostada + aéreos · iso · tocou 4:Lateral esquerda (Lateral esquerda#1) → "⚠ Não sobra trecho livre de 5 cm nesta face (outras peças na frente) (nada foi criado)."
- P1 fila encostada + aéreos · iso · tocou 5:Lateral esquerda (Lateral esquerda#1) → "⚠ Não sobra trecho livre de 5 cm nesta face (outras peças na frente) (nada foi criado)."
- P1 fila encostada + aéreos · iso · tocou 1:Lateral direita (Lateral direita#1) → "⚠ O LED passaria na corrediça da gaveta. Escolha outra peça ou outro lado (nada foi criado)."
- P1 fila encostada + aéreos · front · tocou 3:Lateral direita (Lateral direita#1) → "⚠ Não sobra trecho livre de 5 cm nesta face (outras peças na frente) (nada foi criado)."
- P1 fila encostada + aéreos · front · tocou 4:Lateral direita (Lateral direita#1) → "⚠ Não sobra trecho livre de 5 cm nesta face (outras peças na frente) (nada foi criado)."
- P1 fila encostada + aéreos · front · tocou 5:Tamponamento direito (Tamponamento direito#1) → "⚠ Não achei a chapa desta peça no 3D pra pôr o LED (nada foi criado)."
- P1 fila encostada + aéreos · front · tocou 0:Lateral esquerda (Lateral esquerda#1) → "⚠ Não sobra trecho livre de 5 cm nesta face (outras peças na frente) (nada foi criado)."
- P1 fila encostada + aéreos · front · tocou 2:Lateral esquerda (Lateral esquerda#1) → "⚠ Não sobra trecho livre de 5 cm nesta face (outras peças na frente) (nada foi criado)."
- P1 fila encostada + aéreos · left · tocou 5:Tamponamento direito (Tamponamento direito#1) → "⚠ Não achei a chapa desta peça no 3D pra pôr o LED (nada foi criado)."
- P1 fila encostada + aéreos · left · tocou 5:Fundo (Fundo#1) → "⚠ O LED não cabe nesta face: ela tem 6 mm e o perfil precisa de 12 mm (nada foi criado)."
- P1 fila encostada + aéreos · left · tocou 1:Lateral esquerda (Lateral esquerda#1) → "⚠ O LED passaria na corrediça da gaveta. Escolha outra peça ou outro lado (nada foi criado)."
- P1 fila encostada + aéreos · iso z2 · tocou 4:Lateral esquerda (Lateral esquerda#1) → "⚠ Não sobra trecho livre de 5 cm nesta face (outras peças na frente) (nada foi criado)."
- P1 fila encostada + aéreos · iso z2 · tocou 5:Lateral esquerda (Lateral esquerda#1) → "⚠ Não sobra trecho livre de 5 cm nesta face (outras peças na frente) (nada foi criado)."
- P1 fila encostada + aéreos · iso z2 · tocou 5:Tamponamento direito (Tamponamento direito#1) → "⚠ Não achei a chapa desta peça no 3D pra pôr o LED (nada foi criado)."
- P1 fila encostada + aéreos · iso z2 · tocou 3:Lateral direita (Lateral direita#1) → "⚠ Não sobra trecho livre de 5 cm nesta face (outras peças na frente) (nada foi criado)."
- P1 fila encostada + aéreos · iso z2 · tocou 1:Lateral direita (Lateral direita#1) → "⚠ O LED passaria na corrediça da gaveta. Escolha outra peça ou outro lado (nada foi criado)."
- P2 aéreo sobre balcão · iso · tocou 1:Tamponamento esquerdo (Tamponamento esquerdo#1) → "⚠ Não achei a chapa desta peça no 3D pra pôr o LED (nada foi criado)."
- P2 aéreo sobre balcão · front · tocou 1:Tamponamento esquerdo (Tamponamento esquerdo#1) → "⚠ Não achei a chapa desta peça no 3D pra pôr o LED (nada foi criado)."
- P2 aéreo sobre balcão · front · tocou 1:Lateral direita (Lateral direita#1) → "⚠ Não sobra trecho livre de 5 cm nesta face (outras peças na frente) (nada foi criado)."
