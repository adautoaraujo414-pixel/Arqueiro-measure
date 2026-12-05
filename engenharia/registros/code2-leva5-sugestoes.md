# Code 2: sugestões para a próxima leva (registro, 05/12/2026)

Registrado por ordem do Chefe em 05/12/2026. A leva-4 está congelada para o iOS. Nada aqui foi aplicado.

## testDoisToquesNoVaoDeCimaAteOTetoRipadoPainelOuFechamento: espera fixa

- **Sintoma.** O teste cai às vezes em 430 e 820 quando a máquina está cheia.
- **Medição** (Chromium, CPU 4×, leva-4 92439511 contra 3.0.16 aafe484b):
  - o menu do vão abre de 13 a 103 ms depois do 2º toque;
  - a única tarefa longa é a montagem do cenário (200 a 600 ms), antes dos toques;
  - o comportamento é igual nos dois builds, então não é travamento do app.
- **Causa provável.** O teste usa esperas fixas: `W(120)` entre os toques e `W(450)` antes de conferir `menu()`. Com a máquina carregada, essas janelas estouram.
- **Sugestão.** Trocar o `await W(450)` dentro de `dois()` por uma espera em laço pelo menu, por exemplo `for(var k=0;k<80&&!menu();k++)await W(25)`, até 2 s. Os asserts ficam iguais.

## Auditoria de lag e travamento (leva-4 contra 3.0.16): resumo

- **Tempos.** Com o mesmo snapshot, não há regressão acima de 20%. O que mais pesa nos dois builds é antigo: layout forçado (`getBoundingClientRect`), `sigProj` e `draw`.
- **Gestos.** Nenhuma longtask nova acima de 200 ms.
- **300 ações seguidas.** O heap sobe cerca de 10 MB nos dois builds. A pilha do desfazer e as listas de avisos ficam limitadas.
- **Repouso.** Nenhum laço de redesenho e nenhum toast repetido.
- **Erros.** 0 erros de JS.
- **`p06Avisos`.** Roda só ao abrir a lista (0 vezes por redesenho), com 17 ms por chamada no projeto grande.
