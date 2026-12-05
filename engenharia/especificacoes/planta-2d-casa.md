# Desenhar planta 2D · casa inteira (pedido do Adauto, 03/12/2026)

Texto do pedido, na íntegra, na ordem dos itens 1 a 13. É a especificação obrigatória (CLAUDE.md §1 e §2). Referências visuais: ver `engenharia/REFERENCIAS.md` (entrada PLANTA-2D); as fotos não vão para o repositório.

> Claude, implemente no Arquemestre a função Desenhar planta 2D dentro da aba Ambiente, usando o layout atual. O objetivo é desenhar desde uma parede avulsa até uma casa inteira, abrir o 3D do mesmo projeto e trabalhar na marcenaria de qualquer parede de qualquer cômodo.
>
> Antes de alterar o código, localize o painel Ambiente, o editor de ambiente 3D, a navegação atual entre paredes, a abertura da vista frontal 2D, o vínculo dos módulos às paredes, o bloqueio das medidas da obra e o histórico de Desfazer/Refazer. Reaproveite esses fluxos sempre que preservarem o comportamento atual. Use as duas imagens aprovadas como referência de interface.

## 1. ONDE COLOCAR NO LAYOUT ATUAL

Na aba Ambiente, adicione o botão azul “Desenhar planta 2D” logo abaixo do título da seção Ambiente e acima das opções Cozinha e Área gourmet.

Mantenha a barra superior atual, as outras abas, o botão “Edição ambiente 3D”, o bloqueio das medidas da obra e o catálogo no fluxo atual. Os botões Cozinha, Quarto e demais categorias continuam servindo ao fluxo que já existe. O seletor dos cômodos desenhados na planta deve mostrar os cômodos reais do projeto, como “Quarto 1” e “Quarto 2”, mesmo quando eles têm a mesma categoria.

Ao tocar em “Desenhar planta 2D”, abra a área de edição de ambiente no estilo atual, com vista de cima e uma barra compacta:

`+ Parede    + Porta    + Janela    + Cômodo`

Use “Abrir 3D” no canto superior direito. Mostre as medidas detalhadas só quando a pessoa estiver criando ou selecionando um elemento.

## 2. COMO DESENHAR

- **Parede.** Um toque marca o início, outro marca o fim. Mostre uma prévia e permita digitar comprimento, altura, espessura e ângulo antes de confirmar. Aceite paredes avulsas, diagonais, divisórias e paredes conectadas. Quando houver opção de encaixe, mostre o ponto sugerido antes de aplicar.
- **Porta e janela.** Toque na parede, ajuste medidas e posição e confirme. Para porta, permita escolher o sentido de abertura. Para janela, permita definir a altura em relação ao piso. Crie o mesmo vão na planta, no 3D e na vista frontal daquela parede.
- **Cômodo.** Toque dentro de um contorno fechado para identificá-lo e dar um nome. Permita que uma sala, um quarto ou outro cômodo tenha contorno irregular. Uma passagem com porta continua fazendo parte do limite entre os cômodos. Permita desenhar e trabalhar em paredes avulsas mesmo com a planta ainda aberta.
- **Abrir 3D.** Mostre a mesma planta em 3D, com suas paredes e aberturas nas mesmas posições. Permita voltar à planta e selecionar outro cômodo ou parede.

## 3. REGRA PRINCIPAL PARA TROCAR DE PAREDE E DE CÔMODO

Mantenha visíveis o nome do cômodo ativo e a parede ativa. Trate “cômodo ativo” e “parede ativa” como duas seleções de navegação.

Exemplo obrigatório:
1. O projeto tem Quarto 1, Quarto 2 e Cozinha.
2. Seleciono Quarto 1 na planta ou no seletor de cômodos.
3. Ao tocar em “Em cima”, “Esquerda” ou “Direita”, abro a vista frontal da parede correspondente do Quarto 1. O contorno ativo continua sendo o mesmo quarto.
4. “Em cima” significa a parede na parte superior da planta do cômodo. A referência é a orientação da planta, e girar a câmera 3D não troca essas direções. Quando existir parede embaixo, ela também deve ficar acessível.
5. Para trocar para Quarto 2, seleciono “Quarto 2”. Destaque o contorno dele na planta e mostre apenas as paredes que pertencem àquele cômodo. Se ainda não escolhi uma parede nele, mostre “Selecione uma parede”.
6. Selecionei uma parede livre do Quarto 2. Abro a vista frontal dela e posso começar a marcenaria ali. Se já existe um móvel em outra parede do mesmo quarto, posso voltar a essa parede e editar o móvel normalmente.

Para um cômodo retangular, aproveite os atalhos direcionais da interface. Para um cômodo em L, com diagonal ou com duas paredes do mesmo lado, todos os segmentos devem continuar acessíveis por toque na planta, toque na face no 3D ou pelo seletor de paredes. Quando um atalho tiver mais de uma parede possível, mostre as opções daquele lado para o usuário escolher.

Na lista do cômodo, mostre paredes livres e paredes que já têm módulos. Marque “Livre” quando a parede estiver sem módulos. Se uma parede já tem móveis, ela continua acessível e pode ter trechos disponíveis. Na vista frontal, mostre os móveis existentes, as aberturas e as medidas dos trechos livres. Uma porta ou janela não torna a parede inteira indisponível.

## 4. TRABALHAR NA FACE CERTA

Ao selecionar uma parede na planta, ofereça “Trabalhar nesta parede”. No 3D, aproveite o gesto atual de dois toques na face para abrir o editor frontal 2D.

Exemplo obrigatório: a Cozinha e a Lavanderia compartilham uma parede. Ao selecionar essa parede pela Cozinha, abra a face da Cozinha. Ao selecionar pela Lavanderia, abra a face da Lavanderia. A parede e o vão da porta são compartilhados. Os módulos ficam vinculados à face em que foram inseridos.

Use identificadores estáveis para cômodos, paredes e faces. Preserve o vínculo dos módulos ao salvar, fechar, reabrir e restaurar backup. Garanta que esquerda e direita da vista frontal correspondam à face que o usuário está olhando, inclusive no lado oposto de uma parede compartilhada.

## 5. REGRAS PARA PRESERVAR O QUE JÁ FUNCIONA

- Faça a função de forma aditiva. Projetos antigos abrem no fluxo atual, com geometria, medidas, módulos, configurações e comportamento preservados. Entrar no modo de desenho em um projeto existente deve mostrar o que já foi criado.
- Abrir projeto, selecionar cômodo, trocar parede, girar câmera, alternar 2D/3D ou salvar são ações que não movem, espelham, recriam nem reatribuem paredes, módulos, pedras, portas, janelas ou eletros. Seleção só muda onde estou olhando e trabalhando.
- Toda alteração de geometria exige ação explícita, prévia e confirmação. Se mover, encurtar ou excluir uma parede afetar um móvel ou uma abertura, mostre exatamente quais itens seriam afetados antes de aplicar. Deixe o usuário cancelar ou escolher como resolver. Nada pode sumir, mudar de parede ou ser empurrado sozinho.
- Desfazer/Refazer deve restaurar a operação inteira, inclusive o vão correspondente e os vínculos afetados. Cancelar uma prévia deixa o projeto como estava.
- Respeite “Travar medidas da obra” nas duas vistas. Preserve mm/cm conforme a preferência existente, precisão decimal, funcionamento offline, salvamento e backup.
- Planta 2D, 3D e vista frontal representam a mesma geometria. Histórico e salvamento devem manter as três vistas coerentes.
- Preserve os gestos, atalhos, catálogo e edição de marcenaria já existentes. Implemente o fluxo nas plataformas atendidas pelo Arquemestre e indique separadamente onde houver validação pendente.

## 6. VALIDAÇÃO ANTES DE ENTREGAR

Teste pelo fluxo normal do app e registre o resultado de cada cenário:

- Abrir projeto antigo, alternar entre paredes e vistas, salvar e reabrir. Conferir posição, medidas e vínculos antes e depois.
- Adicionar a planta a um projeto que já tem móveis instalados em mais de uma parede. Confirmar que todos continuam nas paredes originais.
- Criar dois quartos e uma cozinha. No Quarto 1, alternar Em cima, Esquerda e Direita e conferir que o cômodo ativo continua Quarto 1. Selecionar Quarto 2 e conferir que só as paredes dele aparecem no seletor.
- No Quarto 2, abrir uma parede livre, inserir um módulo, trocar de cômodo, voltar e confirmar que o módulo está na mesma parede e na mesma face.
- Criar uma parede compartilhada com porta e inserir móveis nas duas faces. Confirmar a posição do vão e dos móveis na planta, no 3D e em cada vista frontal.
- Testar cômodo em L, parede diagonal e parede avulsa. Conferir que todas as faces úteis podem ser selecionadas.
- Testar bloqueio das medidas, cancelar uma edição, Desfazer/Refazer e restaurar backup. Validar em iPhone, iPad, Android e Windows, registrando quais testes foram executados em cada plataforma.

Entregue capturas da aba Ambiente com o novo botão, do desenho em 2D, do mesmo projeto em 3D e da troca do Quarto 1 para o Quarto 2. Mostre também a vista frontal de uma parede livre do Quarto 2 e o retorno à parede já mobiliada do Quarto 1. Informe a branch, o commit, os resultados dos testes e qualquer pendência. Envie para minha revisão antes de publicar.

## 7. EDITAR MEDIDAS DA PAREDE PELO 3D E USAR A TRENA BLUETOOTH

Ao dar dois toques numa face da parede no 3D, abra a vista frontal 2D dessa mesma face, como já acontece. Dentro dessa vista, adicione um botão compacto “Medidas da parede”. Ao abrir, mostre o cômodo, a parede selecionada e os campos Comprimento, Altura e Espessura. A altura é medida do piso até o topo da parede. Permita digitar valores com decimal na unidade configurada no projeto.

Separe a edição da parede selecionada da edição do pé-direito do cômodo. Alterar a altura da parede selecionada afeta essa parede. Para deixar todas as paredes de um cômodo com o mesmo pé-direito, ofereça uma ação explícita “Aplicar ao cômodo”, com prévia das paredes afetadas. Se uma delas for compartilhada, mostre o efeito na face do cômodo vizinho antes de confirmar.

### TRENA BLUETOOTH

- Reaproveite a conexão e a leitura de trena que já funcionam no Arquemestre. Se a trena estiver conectada, permita medir direto. Se estiver desconectada, ofereça “Conectar trena” no próprio painel.
- Ao tocar em “Medir com trena” ao lado de um campo, indique o destino da leitura. Exemplo: “Aguardando medida · Quarto 2 · Parede esquerda · Altura”.
- Quando chegar uma leitura válida, preencha o campo escolhido e atualize na hora a prévia da planta 2D e do 3D em escala real. “Aplicar” grava a alteração. “Cancelar” descarta a prévia.
- Converta a unidade enviada pela trena para a unidade do projeto preservando a precisão. Se o usuário trocar de cômodo, parede ou campo, cancelar ou sair enquanto aguarda, encerre aquela captura. Uma leitura atrasada ou sem solicitação não pode preencher outro campo.
- O bloqueio das medidas da obra vale igualmente para digitação e leitura da trena.

### COMO AJUSTAR O AMBIENTE À MEDIDA RECEBIDA

- Em um ambiente retangular simples, permita selecionar “Largura do cômodo”, “Profundidade do cômodo” ou “Pé-direito”. O valor recebido ajusta na prévia apenas a dimensão escolhida e atualiza as paredes ligadas a ela. Exemplo: medir 3.240 mm no campo Largura faz a prévia mostrar 3.240 mm reais de largura, mantendo a profundidade e o pé-direito atuais.
- Ao editar o comprimento de uma parede já ligada a outras, indique qual ponta ficará fixa e mostre como as ligações vão ficar. Em cômodos irregulares, use as medidas de cada trecho e os ângulos definidos na planta. Uma única leitura não determina as outras medidas do cômodo nem a escala da casa inteira.
- Móveis, portas e janelas mantêm suas dimensões. Se uma alteração na parede afetar a posição de algum item, criar conflito ou atingir o cômodo vizinho, mostre o efeito na prévia e aguarde a decisão do usuário. A aplicação inteira deve poder ser desfeita em um único passo.

### VALIDAÇÃO OBRIGATÓRIA

1. No Quarto 2, dê dois toques na parede esquerda no 3D. Abra Medidas da parede, receba 2.615 mm no campo Altura e confira a prévia. Cancele e verifique que o projeto ficou igual. Repita, aplique e confira que Desfazer restaura a altura anterior.
2. Em um quarto retangular, receba 3.240 mm no campo Largura do cômodo. Confira a largura na planta e no 3D, a profundidade preservada e os móveis com as dimensões originais.
3. Solicite uma leitura no Quarto 1, troque para o Quarto 2 antes de ela chegar e confirme que a leitura atrasada não altera nenhum campo do Quarto 2.
4. Teste uma parede compartilhada, uma parede com porta e armário e uma parede com medidas travadas. Registre os testes feitos com trena física e os que ficaram pendentes.

## 8. ELEMENTOS DA PLANTA DA CASA

Mantenha a barra compacta no layout aprovado:

`+ Parede    + Porta    + Janela    + Cômodo    + Mais`

Em “+ Mais”, coloque “Mureta”, “Ilha” e “Coluna”. Reaproveite as ferramentas e opções que já existem em Edição ambiente 3D, incluindo mureta com granito e ilha. O elemento criado na planta deve ser o mesmo que aparece e pode ser editado no 3D, sem duplicação.

### MURETA
- Marque o início e o fim na planta. Permita ajustar comprimento, altura, espessura e posição. Pode ser solta ou encostada numa parede.
- Quando usar a opção de granito existente, mostre o tampo na prévia e no 3D.
- Dê acesso à face da mureta pelo mesmo fluxo de seleção usado nas paredes, quando for possível trabalhar nela.

### PORTA
- Use “+ Porta”, toque na parede e ajuste largura, altura e distância até a extremidade da parede. A porta pode ligar dois cômodos ou dar acesso ao exterior.
- Para porta de giro, dê dois controles separados: “Lado da dobradiça” e “Abre para”. Mostre o nome dos ambientes na escolha, por exemplo “Abre para a cozinha” ou “Abre para a lavanderia”.
- Mostre na planta a folha e o arco de abertura antes de confirmar. Se o usuário olhar pelo outro lado da parede, a indicação de esquerda/direita acompanha a vista, mas a dobradiça e o sentido reais da porta continuam no mesmo lugar.
- Depois de criada, a porta pode ser selecionada para alterar posição, tamanho e abertura. Se o arco cruzar um móvel ou outro elemento, destaque o conflito na prévia para o usuário decidir.

### ILHA E COLUNA
- A ilha pode ser posicionada livremente no piso, com largura, profundidade, altura e rotação ajustáveis. Mostre as distâncias para paredes, móveis ou obstáculos próximos. Permita trabalhar nos módulos da ilha no editor que já existe.
- A coluna pode ser posicionada na planta com largura, profundidade e altura ajustáveis, respeitando o bloqueio de medidas da obra quando aplicável.
- Mostre as alterações na prévia e aplique somente ao confirmar. Use o mesmo histórico de Desfazer/Refazer.

## 9. ANDAR PELA CASA EM PRIMEIRA PESSOA

Dentro do 3D atual, adicione “Andar pela casa”. Esse botão entra no modo de visita em primeira pessoa. Comece num ponto livre do cômodo selecionado ou permita escolher o ponto inicial na planta. Mantenha um botão visível “Voltar ao 3D” para retornar à vista anterior.

- No celular e no tablet, use um controle de movimento de um lado da tela e arraste do outro lado para olhar. No Windows, permita andar com teclado e olhar com mouse.
- A pessoa deve conseguir sair da cozinha, passar pelo corredor e entrar em outro quarto pela porta, sem abrir outro projeto nem trocar o cômodo manualmente.
- Use os vãos reais do projeto. Paredes, muretas, colunas e móveis bloqueiam a passagem. Aberturas com espaço suficiente permitem passar. Se a porta estiver fechada, permita abri-la para a visita respeitando a dobradiça e o sentido definidos.
- Andar, olhar e abrir uma porta durante a visita são ações de visualização. A posição da câmera e a abertura temporária da porta não alteram o projeto salvo.
- Use o 3D existente e valide a navegação offline numa casa com vários cômodos e móveis. Preserve a navegação 3D e os gestos atuais fora do modo de visita.

## 10. VALIDAR UMA CASA COMPLETA

Monte uma planta com sala, corredor, cozinha, lavanderia e dois quartos. Coloque uma mureta com granito, uma ilha, uma coluna e portas com dobradiças e sentidos de abertura diferentes.

Confira se a planta, o 3D e a vista frontal representam os mesmos elementos. No modo visita, saia da sala, passe pelo corredor, entre nos dois quartos e chegue à cozinha. Confira que a câmera passa pelas portas e para diante da mureta e da ilha. Saia da visita e verifique que o projeto está igual ao que estava antes de entrar.

Mostre na entrega uma captura da porta com o arco de abertura, outra da cozinha com ilha e mureta, e um vídeo curto andando da sala até um quarto.

Na primeira vez que o pedido foi enviado, este item terminava com: “Sem erros de 3d sem sombra, tudo tem que estar perfeito,”.

## 11. MÓDULOS NOVOS SEM ALTERAR O QUE JÁ ESTÁ NO PROJETO

Ao adicionar um módulo, mostre a prévia da posição e confirme a inserção. A operação deve criar apenas o módulo escolhido, na posição escolhida, com seu acabamento. Os móveis, as paredes e os objetos que já estavam no projeto mantêm exatamente suas posições, rotações, dimensões, vínculos e acabamentos.

- Preserve cor, material, textura, direção do veio e escala da textura de cada peça. Se o módulo novo usa o mesmo material de outro móvel, editar o acabamento dele não pode alterar o acabamento do outro. Aplique alterações coletivas somente quando o usuário escolher explicitamente esse alcance.
- Se o espaço estiver ocupado ou houver sobreposição, destaque o conflito na prévia. Deixe o usuário corrigir a posição ou cancelar. Nenhum móvel existente pode ser empurrado, espelhado, rotacionado ou levado para outra parede sozinho.
- Ao confirmar um módulo, a seleção pode passar para o módulo novo, mas o cômodo e a parede ativos continuam os mesmos. Trocar de cômodo, parede ou vista só muda onde estou olhando.

## 12. DOIS TOQUES PARA MOVER E ROTACIONAR QUALQUER OBJETO

Ao dar dois toques na cama, no sofá, na mesa, em um eletro, em uma decoração ou em um módulo, abra as opções do item tocado. Acrescente “Mover” e “Rotacionar” ao menu existente e preserve as demais opções daquele item.

- Dois toques na parede continuam abrindo o fluxo da parede. Dois toques diretamente na cama abrem as opções da cama, mesmo se ela estiver encostada na parede. Use a superfície visível sob o toque para identificar o alvo. Preserve a edição atual de peças individuais e deixe claro quando a seleção é da peça ou do móvel inteiro.
- “Mover” permite arrastar na planta ou no 3D e digitar deslocamentos para os lados, frente e trás, subir e descer quando o item permitir. Aceite valores como 0,5 mm. Mostre o deslocamento antes de aplicar.
- “Rotacionar” oferece atalhos de 90° e 180°, rotação livre e ângulo digitável. Para móveis de piso, use o giro horizontal em torno do próprio objeto. Ao girar uma cama, o conjunto acompanha a rotação e o acabamento acompanha as superfícies.
- Para mover um módulo vinculado a outra parede ou cômodo, mostre o destino e confirme a troca de vínculo. A seleção de uma parede vizinha ou a proximidade de outro móvel não pode fazer essa troca sozinha.
- Confirmar grava apenas a transformação escolhida. Cancelar restaura a prévia e Desfazer/Refazer restaura a posição, o ângulo e os vínculos da operação.

## 13. DESEMPENHO E TESTES DE REGRESSÃO

Reaproveite a seleção, o renderizador, o catálogo e o histórico existentes. Ao mover, girar ou inserir um item, atualize o item e as partes da cena que dependem dele. Evite reconstruir a casa inteira ou recarregar as texturas a cada toque, arraste ou troca de parede. Carregue os recursos do modo “Andar pela casa” quando o usuário abrir esse modo.

Use uma casa mobiliada com vários cômodos e um projeto antigo grande para comparar com a versão atual, no mesmo aparelho e com o mesmo projeto. Meça tempo de abertura, resposta ao toque, fluidez no arraste e no giro, tempo de troca de parede e consumo de memória. Repita a troca entre planta, 3D e primeira pessoa para verificar travamentos e acúmulo de memória. Registre aparelho, cenário e resultados antes e depois. Corrija regressões observadas antes de enviar para revisão.

Casos obrigatórios:
1. Adicione um módulo de acabamento diferente ao lado de móveis já prontos. Confira posição, rotação, cor, textura e veio dos móveis existentes antes, depois e ao reabrir.
2. Dê dois toques em uma cama encostada na parede. Abra “Rotacionar”, gire 90°, mova para outro ponto e confirme que somente a cama mudou. Teste também um ângulo digitado, Cancelar, Desfazer e Refazer.
3. Toque duas vezes numa parede ao lado da cama. Confira que abriu o editor da parede certa e que nenhuma seleção deslocou qualquer objeto.
4. Insira e mova módulos em um projeto grande. Navegue entre cômodos e entre 2D, 3D e primeira pessoa. Registre o que foi testado em iPhone, iPad, Android e Windows e quais validações ficaram pendentes.

Envie um vídeo curto mostrando a cama girando pelos dois toques e um módulo novo sendo inserido ao lado de móveis existentes com os acabamentos preservados. Entregue para revisão antes de publicar.

---

## Regras de entrega deste pedido (palavras do Adauto)
- “Envie para minha revisão antes de publicar.” / “Entregue para revisão antes de publicar.” → nada deste pedido é publicado sem o “sim” dele (CLAUDE.md §7).
- Evidências pedidas: capturas (aba Ambiente com o botão, desenho 2D, mesmo projeto em 3D, troca Quarto 1 → Quarto 2, vista frontal de parede livre do Quarto 2, retorno à parede mobiliada do Quarto 1, porta com arco de abertura, cozinha com ilha e mureta) e vídeos curtos (andar da sala até um quarto; cama girando pelos dois toques; módulo novo ao lado de móveis existentes).
- Registrar, por plataforma (iPhone, iPad, Android, Windows), o que foi testado e o que ficou pendente; testes com trena física separados dos simulados.
