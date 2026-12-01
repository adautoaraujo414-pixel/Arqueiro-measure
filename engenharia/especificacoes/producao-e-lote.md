# Especificação · Preços de produção e "Produzir em quantidade" (pedido do Adauto, 01/12/2026)

Regra geral: mudança ADITIVA. Nada muda sozinho. Projeto, orçamento e backup antigos abrem iguais, sem exigir os preços novos. Aplicar, recalcular e editar têm Desfazer/Refazer. Mesma conta em Android, iPhone, iPad e Windows (código compartilhado do editor). Layout atual preservado: só os controles necessários em Ajustes, Plano de corte e Orçamento. Aguardar aprovação do Adauto antes de publicar.

## PARTE A · Cobrança de produção

### A1. Ajustes → Preços de produção
- Preço da CHAPA INTEIRA por material + cor + espessura + tamanho da chapa.
- Preço por PASSADA de serra.
- Preço por METRO LINEAR de colagem de fita.
- Reais com vírgula decimal (R$ 1,50 · R$ 3,75).
- "Não cadastrado" ≠ "R$ 0,00 definido pelo usuário".
- Falta preço de item usado no projeto: mostrar QUAL item precisa de valor antes de aplicar ao orçamento.
- Persistir e incluir no backup existente.

### A2. Chapa inteira
- Quantidade = chapas efetivamente usadas no plano de corte (não a área das peças). Cada chapa conta 1 vez e cobra o valor inteiro, mesmo usada em parte.
- Ex.: 1 chapa completa + um canto da 2ª = 2 chapas. 2 de MDF branco 15 + 1 de freijó 15 = 2 × preço do branco + 1 × preço do freijó.
- Subtotal por tipo de chapa. Sobras continuam aparecendo no plano e NÃO geram desconto automático.

### A3. Passada de serra
- Passada = operação física da serra na sequência de corte. Conta 1 vez cada, incluindo os refilos previstos.
- 1 passada que separa 3 peças = 1. Cortes de mesma medida em momentos diferentes = cada um conta.
- Ex.: 34 de corte + 2 de refilo = 36.
- Se o plano só mostra a disposição das peças: total PENDENTE; permitir gerar a sequência (quando existir) ou lançar a quantidade manualmente.
- Mostrar a origem: "Sequência de corte" ou "Informado manualmente".
- NUNCA usar nº de peças, de bordas ou de linhas desenhadas no lugar das passadas.

### A4. Colagem de fita por metro linear
- Soma dos comprimentos reais das bordas marcadas para fita × quantidade de cada peça.
- Ex.: 2 bordas de 600 + 1 de 400 = 1.600 mm = 1,60 m; 4 peças iguais = 6,40 m. Peça sem borda marcada = 0. Só o comprimento marcado conta.
- Precisão das medidas do projeto; converter para metros a partir da unidade base; arredondar SÓ o subtotal em centavos.
- O preço por metro é o SERVIÇO de colagem. O material da fita, quando já é cobrado no orçamento, continua em linha própria.

### A5. Plano de corte e Orçamento
- Botão "Calcular produção" no Plano de corte. Prévia: quantidade, valor unitário e subtotal de cada cobrança; total; preços pendentes; origem das passadas.
- "Aplicar ao orçamento": grava as quantidades e os preços unitários daquele momento, 3 itens discriminados, nas estruturas existentes de orçamento/exportação. PDF com valores reflete o orçamento salvo. Exportar sem valores continua funcionando.
- "Recalcular produção": mostra a diferença, confirma, atualiza AS MESMAS linhas (sem duplicar). Itens manuais do usuário preservados.
- Mudar preço em Ajustes vale para o próximo cálculo; orçamento salvo só muda por ação explícita.
- Exemplo que tem que fechar: 2 chapas × R$ 280,00 = R$ 560,00 · 36 passadas × R$ 2,00 = R$ 72,00 · 12,40 m × R$ 3,50 = R$ 43,40 · Total R$ 675,40.

### A6. Homologação (fluxo normal do app)
2ª chapa pouco preenchida; chapas de preços diferentes; 1 passada para várias peças; refilo contado; plano sem sequência; peças repetidas; bordas sem fita; mm/cm → m; preço ausente, zero e com vírgula; aplicar/recalcular/desfazer/refazer sem duplicar; mudar preço e reabrir orçamento antigo com os valores originais; backup/restauração dos preços; projeto antigo; exportar com e sem valores.
Entrega: commit, imagens de Ajustes e do orçamento com R$ 675,40, resultado dos testes por plataforma, o que foi conferido no app × o que depende de aparelho.

## PARTE B · "Produzir em quantidade"

Objetivo: desenhar 1 vez no 3D e informar quantas unidades fabricar. Plano de corte e orçamento do LOTE inteiro, SEM criar cópias no editor.
Exemplo principal: bancada + 2 armários selecionados, 40 unidades = 40 bancadas e 80 armários; no 3D continua 1 conjunto.

### B1. Seleção e quantidade
- Ação "Produzir em quantidade" no Plano de corte. Seleciona 1 móvel, vários módulos (conjunto) ou o projeto inteiro. Mostra o que será repetido antes de confirmar.
- Campo "Quantidade total a fabricar": inteiro ≥ 1. 40 = 40 no total, incluindo a desenhada. Vale só para o selecionado.
- Resumo antes de confirmar: "40 conjuntos · 40 bancadas e 80 armários". Armários com medida/material diferentes ficam diferenciados na lista.

### B2. Lista de peças e materiais
- Peças de 1 unidade pelas regras atuais × quantidade. Peça 2× na unidade = 80 no lote de 40.
- Preserva medidas, material, cor, espessura, veio, bordas com fita, usinagens. Só consolida peças com dados de fabricação compatíveis. Agrupa materiais; totaliza ferragens e acessórios já cadastrados.
- Peça do conjunto inteiro mantém a regra da unidade: cada armário com a base própria; rodapé contínuo da unidade = 40 rodapés.

### B3. Plano de corte do lote
- Otimizador com TODA a demanda de uma vez, por tipo de chapa, com as regras atuais (corte, veio, refilo, serra). Peças de unidades diferentes podem dividir a chapa.
- Nº de chapas vem do plano do lote (1 unidade com 2 chapas NÃO implica 80).
- Mostra chapas inteiras por tipo, distribuição e sobras. Peça que não cabe ou parte não planejada: dizer o motivo e marcar o resultado como INCOMPLETO.

### B4. Valor do lote
- Preços de A1: chapas inteiras do plano do lote; passadas pela sequência do lote (com refilos; sem sequência = pendente/manual); fita = metragem de todas as peças do lote × preço/m; material da fita, ferragens e acessórios em linhas próprias quando já cobrados hoje.
- Prévia: quantidade fabricada, quantidade de cada material, unitário, subtotal, total do lote. Custo médio por conjunto = total ÷ quantidade.
- Conferência: 12,40 m por unidade × 40 = 496,00 m × R$ 3,50 = R$ 1.736,00.

### B5. Salvar e recalcular
- Quantidade salva com o cálculo do lote e no backup. Mudar a quantidade gera nova prévia; o orçamento salvo só muda com "Aplicar ao orçamento" ou "Recalcular produção" confirmado, sem duplicar. Desfazer/Refazer.
- Abrir, ver ou salvar nunca cria cópias no 3D nem muda o orçamento.

### B6. Homologação
Bancada + 2 armários diferentes × 40 (40 de cada, 1 conjunto no 3D); plano com todas as peças e chapa compartilhada entre unidades; chapas, passadas, fita, ferragens, total; 40 → 10, recalcular, aplicar, desfazer, refazer, sem linha duplicada; salvar, reabrir, exportar plano/lista/orçamento com e sem valores.
Entrega: commit + imagens (conjunto único no 3D, quantidade 40, plano, orçamento do lote) + validado por plataforma. Aguardar aprovação antes de publicar.
