# Roteiro curto: testar a trena física no aparelho (5 passos)

Pra quem: Adauto, com a trena Bluetooth e o aparelho na mão. Leva uns 10 minutos.
Por quê: tudo da trena no painel "📐 Medidas" foi testado só com leitura simulada. Trena de verdade ninguém testou ainda.
Antes de começar: abra um projeto de teste (não um de cliente) e anote a marca e o modelo da trena.

1. **Conectar e medir no campo certo.** Abra a parede do fundo, toque em "📐 Medidas". Se a trena não estiver conectada, use "Conectar trena" no próprio painel. Toque em "Medir com trena" ao lado de **Altura**, confira o texto "Aguardando medida · … · Altura" e dispare a trena.
   Esperado: o número do visor da trena aparece igual no campo Altura (com a vírgula, se tiver décimo) e só nele.
2. **Cancelar não grava.** Toque em Cancelar.
   Esperado: a parede continua com a altura de antes.
3. **Aplicar e desfazer.** Repita o passo 1, toque em Aplicar e confira a altura na vista da parede e no 3D. Toque em ↶ uma vez.
   Esperado: a altura nova aparece nos dois; um ↶ devolve a de antes.
4. **Leitura atrasada e sem pedido.** Toque em "Medir com trena" na Altura, troque pra parede da esquerda e só então dispare a trena. Depois, com o painel aberto e sem pedir nada, dispare de novo.
   Esperado: nas duas vezes nenhum campo é preenchido e nenhuma medida muda; aparece um aviso.
5. **Cômodo e unidade.** Na aba "Cômodo inteiro", meça a **Largura** e aplique. Depois troque a unidade do projeto pra cm e meça de novo qualquer campo.
   Esperado: só a largura muda (profundidade e pé-direito ficam); em cm o campo mostra a medida do visor convertida (2.615 mm = 261,5 cm).

Anote pra cada passo: passou ou não, o que o visor mostrou e o que o app mostrou. Se tiver uma segunda trena de outra marca, repita só o passo 1 com ela.
