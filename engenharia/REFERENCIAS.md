# Referências do Adauto

As imagens ficam nos anexos das conversas, não no repositório. Aqui fica o que cada uma define e se foi analisada.

## Puxador gola (perfil G). Ver `especificacoes/puxador-gola.md`
| Data e hora | Conteúdo | Analisada |
|---|---|---|
| 11/11 23:54 | Desenho técnico do perfil G (42 / 29 / 18 / 15,5) | Sim (16/11) |
| 12/11 00:03 | Foto de gavetas com perfil G (anúncio) | Sim. Foto desfocada: confirma o perfil em cima de cada frente; o lado da abertura não dá para ver com certeza |
| 12/11 01:30 | Foto do perfil na porta, mostrando a ponta | Sim. **Define a orientação**: abertura para o lado da face da frente |
| 12/11 01:19, 01:21, 01:23 | Prints do "Puxador gola lateral" no editor por vãos | Sim (só a tela) |
| 15/11 12:28 | Print de aéreos com perfil embaixo (PEDIDO 51) | Sim |
| 16/11 00:57 | Print do erro: porta vista por dentro, abertura para dentro | Sim |

## Outras referências desta conversa (de 02/11 a 16/11)
- No total são 435 imagens e alguns vídeos e PDFs (catálogos Duratex, Arauco e lançamentos 2026).
- Em 16/11, todas as imagens foram vistas em miniatura, procurando o gola. Só as da tabela acima eram sobre o gola.
- **As outras não foram analisadas em detalhe** e não valem como especificação verificada até serem analisadas para um pedido.
- Os vídeos não foram analisados quadro a quadro. Exceção: o de 12/11 00:16, que é de painéis e não de gola.
- Há imagens de tela de segredos (chaves) de 02/11. **Não reproduzir em lugar nenhum.**

## Conversas anteriores
- As conversas de outubro (Star Note, Arque Measure e os primeiros puxadores) só podem ser buscadas por texto. As fotos delas não estão acessíveis.
- Commits que citam fotos dessa época: 660582b ("cava de perfil com a foto dela") e 14bdc37 ("puxadores com foto real… perfil G 35 mm"). Essas fotos não foram reencontradas.

## Régua do batente do puxador cava (Adauto, 17/11)
- **Imagem:** print do 3D do app enviado na conversa de 17/11 (não gravado no repositório, que é público).
- **O que mostra:** gaveteiro com 4 gavetas abertas, frentes puxadas para a esquerda, caixas brancas com corrediças. As **placas cinza na frente**, uma por nível de gaveta, deitadas na largura do vão até a lateral, são as "réguas de batente do cava" que o Adauto quer poder medir à mão.
- **Leitura técnica (a confirmar com o Adauto):** são as peças `Batente (cava)` (entre gavetas) e, em cima, `Batente superior (cava)`. Na imagem há 4 placas para 4 gavetas, mas o app gera 3 entre gavetas mais a de cima só com o batente superior ligado.
- **Sem escala na imagem:** nenhuma medida foi tirada dela.
- **Proposta ligada:** `engenharia/PROPOSTA_BATENTE_CAVA.md`.

## Tamponamentos editáveis e laterais descendentes (Adauto, 17/11) — na fila, nada implementado
- **Material recebido:** três miniaturas (vídeo de 0:07, print do painel, desenho à mão) e o desenho em foto inteira. **O vídeo não chegou**, só a miniatura: pedir de novo antes de implementar. Nada gravado no repositório, que é público.
- **Vídeo (miniatura):** 2D de um balcão de 900 × 820 com o tamponamento superior escolhido (contorno vermelho em cima) e as laterais azuis.
- **Print do painel:** seções "Tamponamento direito" (Usar · Aumentar pra baixo (mm) · Inverter), "Tamponamento superior do módulo" (Usar, passa reto em cima, 30 mm · Inverter), "Tamponamento inferior do módulo" e "Peças de tamponamento". Peça mostrada: 820 × 585 · prof. 560 + 25 = 585.
- **Desenho à mão:** um módulo (portas com puxador) com uma peça em cima e uma peça que desce do lado direito até o chão, deixando um espaço do lado do armário. Anotações à mão: "60 + (47 interno…)", "46", "87 todo", "4,7"…, "Duratex" e um nome de cor. **Sem escala e com leitura incerta: nenhuma medida foi tirada.** A confirmar com o Adauto o que cada número quer dizer.
- **Leitura do pedido (a confirmar):** a lateral descendente sai de baixo do tamponamento superior, numa das pontas, e desce até a medida escolhida, formando um nicho/vão ao lado do módulo; o app mostra a medida livre real desse vão.
- **Pedido completo:** "ARQUEMESTRE — TAMPONAMENTOS EDITÁVEIS E LATERAIS DESCENDENTES" (17/11): 2 toques no tamponamento no 3D com ajuste numérico e fino de 1 mm; no "Tamponamento superior do módulo": descer lateral esquerda/direita com altura; "Mostrar vão livre" no 2D e no 3D; plano de corte com identidade estável (PC-ID); salvar modelo; desfazer; só módulos inferiores compatíveis; 15 testes obrigatórios.
- **Fila:** depois dos itens já aprovados (1 P0 · 2 iOS · 3 Fase 3 · 4 Plano de Corte · 5 lateral inteira com gavetas · 6 ajustes 3D por 2 toques · 7 estrutura paramétrica), branch própria. Primeiro passo: investigar a geometria atual dos tamponamentos (`tlAdj`/`trAdj`, `tbL`/`tbR`, `tt`, tamponamento superior "passa reto") e se a descida é extensão do tamponamento lateral existente ou peça nova, sem gerar peça duplicada.

## Dois toques com a câmera afastada escolhem e movem o MÓDULO inteiro (Adauto, 17/11) — na fila, nada implementado
- **Pedido:** com a câmera um pouco afastada, 2 toques no móvel escolhem o módulo inteiro (destaque discreto); 2 toques em outro lugar válido movem o módulo inteiro, sem desmontar, redimensionar, apagar ou mudar peça. Câmera perto: peças individuais como hoje. Decidir pelo zoom e pela geometria real do módulo (tamanho dele na tela), não por distância fixa. Não pegar vizinho. 2D, 3D e coordenadas atualizados; plano de corte e cálculos iguais.
- **Fila:** soma-se ao pedido de mover por 2 toques já registrado; depois das prioridades aprovadas, branch própria, 3 plataformas.

## Biblioteca: completar "Cantos e cozinha em L" com 8 modelos (Adauto, 17/11) — na fila, nada implementado
- **Imagem citada no pedido: não chegou.** Pedir de novo antes de implementar.
- **O que já existe hoje (conferido no código, sem mudar nada):**
  - em "◣ Cantos e cozinha em L": Canto em L (baixo) · esquerdo/direito e Canto em L (aéreo) · esquerdo/direito (os 4 de canto em L já existem);
  - em outra categoria de cantos (acrescentados por código, `CG(...)`): Balcão canto cego · cego na direita (porta na esquerda) / cego na esquerda (porta na direita), e Aéreo canto cego · cego na direita / cego na esquerda.
- **Leitura (a confirmar):** os 8 modelos parecem existir; falta reuni-los na categoria "Cantos e cozinha em L" na ordem pedida (L: inferiores e depois aéreos; cego: inferiores e depois aéreos), com os nomes pedidos, sem duplicar, e conferir cada um (peças, corte, 3D, lado). Confirmar com a imagem.
## Porta de canto em L que não cobre a lateral do fim (Adauto, 17/11)
- **Fotos (2, da tela do app):** aéreo de canto em L visto de baixo. A folha do lado (a que fica no lado do canto) para antes da lateral do fim e deixa a borda dela à mostra. A outra folha está certa. Não gravadas no repositório (público).
- **Pedido:** "essa porta do canto deve cobrir 5 mm do topo atrás e ficar uma folga de 4 mm para não relar a frente no 45 · essa porta em específico, a outra tá certa". Vale para os 4 cantos em L (aéreo e baixo, esquerdo e direito).

## Espelhos orgânicos e LED jateado (Adauto, 23/11 13:09, 4 fotos) — ESP-ORG
Imagens anexadas ao pedido "BIBLIOTECA DE ESPELHOS ORGÂNICOS E LED JATEADO". Prints de navegador com anúncios. Não gravadas no repositório, que é público. Analisadas em 23/11.

| Foto | O que mostra | O que define |
|---|---|---|
| 1 | Espelho orgânico (formato de seixo) com LED traseiro, num lavabo; anúncio "Espelho Orgânico com Led 80 cm × 60 c…" | Contorno orgânico fechado e suave; halo de LED na parede, atrás do vidro |
| 2 | Espelho orgânico vertical irregular, LED traseiro, banheiro escuro | Formato "orgânico vertical irregular" e halo coerente com a distância da parede |
| 3 | Espelho orgânico horizontal assimétrico com LED traseiro | Formato "orgânico horizontal irregular" |
| 4 | Espelho redondo com faixa jateada iluminada perto da borda, centro espelhado; anúncio "Espelho redondo jateado camarim luminoso" | Faixa jateada translúcida e iluminada, com o centro espelhado (modelo 1 da lista) |

- **Sem escala nas fotos:** nenhuma medida foi tirada delas. As medidas vêm do pedido em texto e são editáveis.
- **Evidência visual da comparação:** `engenharia/diagnosticos/espelhos_reais_2026-11-23/` (LEIAME e capturas).
- **Teste:** `testEspelhosOrganicosELedJateadoBibliotecaQuadroOrcamentoEDxf`.
- **Faixa:** `testFaixaDoEspelhoLedApareceDeLongeEEmAngulo` (ESP-FAIXA).

## Portas provençais e puxador concha (Adauto, 23/11 14:40, 6 fotos)
Imagens anexadas ao pedido "IMPLEMENTAÇÃO COMPLETA DE PORTAS PROVENÇAIS E PUXADORES CONCHA". Não gravadas no repositório, que é público. Analisadas em 23/11.

| Foto | O que mostra | O que define |
|---|---|---|
| 1 | Balcão cinza com gavetas e portas provençais simples (quadro estreito); conchas escuras (bronze/grafite) no topo das frentes | Provençal simples (modelo A); concha na região de cima da frente, centrada nas gavetas |
| 2 | Mesmo estilo, gaveta em cima e porta embaixo, conchas escuras centradas | Idem; quadro rente à borda da frente |
| 3 | Três conchas meia-lua rosé, dourada e champanhe, com borda serrilhada (decorativa) | Modelo "com borda decorativa" e acabamentos rosé, dourado e dourado escovado |
| 4 | Concha cromada com orelhas e parafusos aparentes | Modelo "com parafusos aparentes" e acabamento cromado |
| 5 | Porta branca com quadro simples na borda e centro liso | Provençal simples com a moldura na borda |
| 6 | Porta clássica marfim, moldura escalonada na borda, painel do meio em relevo | Provençal detalhada (modelo B) |

- **Sem escala nas fotos:** nenhuma medida foi tirada delas. Larguras de régua, medidas e furação das conchas vêm do pedido em texto, são editáveis, e o DXF avisa para conferir no puxador comprado.
- **Evidência visual da comparação:** `engenharia/diagnosticos/portas_provencal_concha_2026-11-23/` (LEIAME e capturas 3D/2D).

**Prints da tela do app, também de 23/11** (horário de Brasília) (correções do Adauto, não gravados no repositório):
- **15h21, porta com concha:** pedido de "réguas na borda direta", concha "invertida", "máxima textura" e duplicar/ímã.
- **15h37, porta de madeira:** "até o topo em cima também".
- **15h49, cabeçalho da peça no 3D:** "aparecer duplicar em qualquer peça".

> **Orientação da concha: RESOLVIDO (Adauto, prompt oficial de 23/11, via Code 1).**
> - Parte **reta em cima**, parte curva embaixo, abertura por baixo, igual às fotos 1, 2 e 4.
> - A versão 09f18b40 (arco em cima) estava de cabeça para baixo, nas palavras dele.
> - Porta: em pé, perto da lateral que abre. Gaveta: deitada e no meio.
> - O lado da parte reta na porta em pé não foi respondido. A decisão e a fonte estão em `HISTORICO_ERROS.md`, em CONCHA-PRUMO.
> - Commit `7fe0047a`.
## ETAPA 2 (Adauto, 26/11/2026) · 13 fotos e 3 vídeos (descrição; os arquivos não vão pro repositório público)
- **R1 (foto, iPad):** barra do 3D com "Espelhos: equilibrado" junto de Isométrica/Acabamento realista. Pedido: tirar do 3D, deixar só nas configurações do espelho.
- **R2 (foto, iPad):** cozinha 3D, balcões com rodapé/base branca embaixo de cada módulo, separados (vão entre as bases). Pedido: juntar as bases lado a lado numa peça só, até 2700 mm; no L a outra base vai atravessada.
- **R3 (foto, iPad):** balcão com porta aberta: as 2 dobradiças estão da cor da porta (madeira). Têm que ser metálicas.
- **R4 (foto, iPad):** relógio do forno fixo "12:00". Pedido: hora real do aparelho.
- **R5 (foto, iPad):** vista de cima do balcão ao lado do forno: travessas superiores brancas e lateral; referência de travessa/encontro.
- **R6 (foto, iPad):** aba Divisões: hoje "Dividir N por igual" vem em cima; pedido: divisões/divisórias primeiro, dividir por igual mais embaixo.
- **R7 (foto, iPad):** aba Portas > Modelo da porta (Lisa, Ripada V/H, Usinada V/H, Palha). Pedido: todos os modelos com miniatura, "Usados recentemente", puxadores mais embaixo.
- **R8 (foto, outro programa):** canto L inferior visto de cima, aberto: travessas superiores — travessa da frente de cada lado e travessa atravessada na junção; montante/lateral de encontro no canto do fundo.
- **R9 (foto, outro programa):** canto L com as DUAS portas abertas a ~165° (dobradiças nas laterais externas), prateleira em L, montante no canto interno.
- **R10 (foto, outro programa):** canto L visto de cima com as duas portas abertas: travessa da frente de um lado passa inteira e cruza com a do outro lado; travessas do fundo; portas abertas ~165°.
- **R11 (foto, outro programa):** Dimensões do canto L: Largura 950, Altura 700, Profundidade 950, Medida A 550 (lados A e B no desenho em L).
- **R12/R13 (fotos, outro programa):** canto cego (porta + painel cego com régua/batente) frente e vista de cima: travessas da frente e do fundo, régua vertical entre o cego e a porta, porta com 2 dobradiças.
- **V1 (vídeo 12 s, iPad):** porta do forno abrindo: hoje a porta gira e entra nas laterais/extremidades do forno. Tem que abrir como forno real (eixo embaixo, na frente, sem atravessar).
- **V2 (vídeo 26 s, outro programa):** colocando cantos L e cantos cegos lado a lado no ambiente, girando a câmera em volta, encaixando um módulo ao lado do outro direto na tela (referência da câmera e edição no 2D).
- **V3 (vídeo 13 s, outro programa):** câmera girando em volta de canto L e canto cego, portas abertas com dobradiças, travessas de cima, vista de cima e de lado.
- Quadros dos vídeos e fotos: com o Chefe (sessão 016faTeEhtYkTpACtvjgfHzo). Medida que não está clara nas referências: perguntar ao Adauto antes.
- **R14 (foto, outro programa, 26/11 15:29):** canto L visto de cima, sem portas: travessas DEITADAS EMBUTIDAS por dentro do armário (entre as laterais, laterais com altura inteira). Traseira esquerda passa inteira ao longo da parede; frontal direita atravessa o vão do canto até a traseira esquerda; frontal esquerda termina na frontal direita; traseira direita fecha. Topo aberto.
- **R15 (foto, outro programa, 26/11 15:29):** módulo reto (canto cego com 2 portas) visto de cima: travessa da frente e travessa de trás deitadas EMBUTIDAS entre as laterais (laterais com altura inteira).
- Adauto 26/11: duas opções — travessas **embutidas por dentro** (R14/R15) e travessas **apoiadas em cima da lateral**, seguindo o que o app já tem nos módulos retos.

## Montagem da base (Adauto, 28/11) · 3 prints de vídeo de outro software (descrição; imagens fora do repositório)
- Tela "Configurador de Dimensões › Dormitórios › Montagem de Caixa" de outro software, com 3 opções. Cada opção tem um desenho de módulo em U visto de frente-diagonal:
  - "Lateral alinhada com base": as laterais descem até o chão; base e rodapé recuado ficam ENTRE as laterais;
  - "Lateral sobre base (fixo)": a base vai de ponta a ponta; as laterais apoiam em cima; o rodapé fica embaixo;
  - "Lateral sobre base (auto)": mesma construção, com o rodapé embaixo.
- O que o Adauto pediu: "Quero as 3 opções de montar como o usuário quiser"; em guarda-roupa, multiuso e torres, e a mesma configuração no rodapé estrutura.
- Implementado com desenhos e ilustrações PRÓPRIOS, gerados das regras de montagem do app. Nada do outro software foi copiado.
- Arquivos: `engenharia/diagnosticos/etapa2/claude5/base_montagem_comparativo.png` e `bases_*.png`.

## R-P13 · Mockup da aba Portas (Adauto, 28/11) · layout do painel do módulo (descrição; a imagem não vai pro repositório público)
Pedido: "alterar o layout de portas deixando idêntico a imagem da organização, sem perder funcionalidades, sem implementar coisas que não foi pedida"; "cabeçalho dos outros adicionar ícones igual está na imagem, seguindo a risca"; "não desativar nenhuma função ou ocultar nenhum módulo, porta ou puxador, mas reorganizar tudo".
1. Cabeçalho azul-marinho: ‹ voltar · miniatura do módulo · "Módulo" / "Configurações do Módulo" · à direita 3 botões quadrados arredondados 👁 ⧉ ⋯.
2. Linha de 3 botões largos: "✏️ Só ele no 2D" (ativo, azul claro) · "🎯 Só o módulo" · "▦ Planta".
3. Botões quadrados + − ⌂ e, ao lado, caixa ⓘ: "O cenário (parede, pedra, chão) fica parado. Um dedo no módulo move só o módulo · 2 toques num vão escolhe porta, gaveta, prateleira · dois dedos dão zoom · com zoom, um dedo no fundo move a vista."
4. Abas com ícone em cima do texto: Ambiente (cubo), Cores (paleta), Estrutura (camadas), Divisões (divisória), Portas (porta); ativa com fundo azul e texto branco.
5. "▢ 1. Modelo da Porta" ⌃ em faixa azul bem clara; cartões brancos (miniatura, nome em negrito, legenda cinza; escolhido com ✓ azul e borda azul): Lisa (porta inteira) · Ripado vertical (recorte + ripas por dentro) · Ripado horizontal (idem) · Usinada vertical (rasgos fresados na peça) · Usinada horizontal (idem) · Palha (moldura + tela de palhinha).
6. "⊔ 2. Puxador da Porta", cartões em 2 linhas: Cava usinada 30° (✓) · Facetado (perfil no topo) · Concha (no meio) · Gola horizontal (no topo da porta · no aéreo embaixo) · Gola vertical (na lateral da porta) / Cava de perfil (alumínio) · Puxador (barra) · Bola (1 furo) · Passante (a porta passa do módulo) · Fecho toque · Sem puxador (porta quadrada).
7. "▥ 3. Estilo da Porta", pílulas: Lisa (ativo) · Provençal simples · Provençal detalhada · Provençal dupla.
8. "👥 4. Aplicar este estilo em", rádios: Somente a porta 1 (marcado) · Todas deste móvel · Todas do mesmo modelo · Todas do ambiente · Todas do projeto; caixa ⓘ: "Mostra a prévia e quantas mudam antes de confirmar. Medidas, dobradiças, sentido, folgas, gavetas e o resto do móvel ficam iguais; porta de vidro e de correr não mudam."
9. Rodapé, 3 blocos: "📏 Cada folha 707,5 × 730 mm" ✏️ · "⧉ Copiar este módulo (sai outro igual, do lado)" · "💾 Salvar nos meus modelos".
Visual: cartões brancos, borda cinza clara, cantos arredondados, títulos em faixa azul bem clara, escolhido com borda azul e ✓.
Levantamento e mapa: `engenharia/evolucao/LEVANTAMENTO_layout.md`.
Comparação com o app (Claude 7, 28/11, commit da aba Portas; prints lado a lado em `engenharia/diagnosticos/evolucao/claude7/`, 375, 430, iPad 1024×1366 e 1366):
- Escopo do Chefe/Adauto (28/11): "foque do cabeçalho pra baixo", "só organização". Itens 1–3 (cabeçalho escuro, Só ele no 2D/Só o módulo/Planta, + − ⌂ + dica) **não mudam**.
- 5 Modelo: igual (cartões, ✓ e borda azul no escolhido); os 3 Provençal que já existiam continuam na mesma grade.
- 6 Puxador: igual (os 11, na ordem do mockup, cartões com ✓).
- 7 Estilo: igual (pílulas, Lisa ativa em azul); Porta 1/Porta 2 e os campos do quadro continuam.
- 8 Aplicar em: as 5 opções em rádio + caixa ⓘ com o mesmo texto. **Diferença**: nenhuma vem marcada, porque no app cada opção abre a prévia ao tocar (é assim hoje e o Adauto pediu manter as regras).
- 9 Rodapé: Cada folha (só leitura, **sem ✏️**: hoje não existe ação de editar a folha; o ✏️ seria botão vazio), Copiar este módulo, Salvar nos meus modelos. Em painel estreito (celular, iPad e computador, onde o painel tem 330 px) os 3 blocos ficam um embaixo do outro.
- Fora do mockup, numerados depois e à mostra: 5 Quantas portas, 6 Mais opções da porta (antes ficava fechada), 7 Puxadores alça e ponto.
- 4 Abas: prévia em `abas_previa_430.png`, aguardando o ok do Chefe.
## P02 · cotas reais no 2D (Adauto, 28/11) · ilustração conceitual (descrição só em texto; a imagem fica fora do repositório)
- O que o Adauto disse: "Cotas reais olha como é a imagem". É a especificação de COMO as cotas aparecem. As medidas são de exemplo.
- **Módulo de frente, 1000 × 1120:**
  - base/rodapé de 100 embaixo;
  - laterais, tampo e base com a espessura visível (cor de madeira);
  - 1 divisória vertical no meio;
  - à esquerda, 1 prateleira; à direita, 1 prateleira mais baixa.
- **Cotas externas** (fora do móvel, linha de cota com traço oblíquo nas pontas, estilo técnico):
  - em cima: largura total "1000", ponta a ponta;
  - à esquerda: altura total "1120", vertical, com o texto girado 90°;
  - à direita, embaixo: altura do rodapé "100", com a linha própria;
  - embaixo: "950" (largura interna/livre entre as laterais), com a linha de ponta a ponta do vão interno.
- **Cotas internas** (dentro dos vãos, linhas finas claras com traço curto encostado nas peças):
  - largura livre de cada vão, numa linha horizontal no alto do vão: "460" no esquerdo, "465" no direito;
  - altura livre de cada espaço, numa linha vertical perto da lateral: à esquerda "350" acima da prateleira e "595" abaixo; à direita "635" acima e "310" abaixo.
- **Leitura:** o número fica ao lado da linha; a linha não atravessa o número; nada sobreposto; tudo legível.
- **Pedido junto:**
  - ao tocar num número, ele fica editável e mostra, com prévia, qual peça se move;
  - lista do Adauto: altura, largura e profundidade total; medidas livres de todos os vãos; distância entre prateleiras e divisórias; espaços sobrando acima, abaixo e nas laterais.
- **Uso:** é o alvo visual do P02. Na entrega, comparar com print ao lado (CLAUDE.md §2).

## GIRAR-TODOS · linha "Virada" em todo objeto (Adauto, 29/11/2026, pelo Chefe)
- **Pedido:** "Quero que todos os objetos sejam possíveis rotacionar ao clicar duas vezes sobre eles. Hoje só alguns fazem. Verifique todos: cadeiras, mesas, sofá, tudo igual essa cadeira."
- **Referência:** print do iPhone com o quadro de 2 toques da "Cadeira de jantar estofada". Só a descrição fica registrada aqui; a foto não vai pro repositório, que é público.
  - Logo abaixo de "📍 Onde fica" vem a linha "↻ Virada: 180°", com os botões "⟲ 90°", "⟲ 15°", "15° ⟳" e "90° ⟳".
  - Quando o objeto não está a 0°, aparece também o botão "Endireitar".
  - O aviso é "↻ Cadeira virada 180°".
- **Uso:** o mesmo controle (`f.ang`, `[data-qang]`, o mesmo clique) vale em todo tipo do catálogo de objetos (APM). Quem não tem "Onde fica" recebe a linha logo depois da seção dele ou do cabeçalho.
- **Teste:** `testGIRARTODOS_TodoObjetoDoCatalogoGiraIgualACadeiraBotoesEndireitarDesfazReabreTravado`.

## CANTO-SOMBRA · foto do Adauto, 29/11 (iPad, Visão 3D, armário de canto com portas)
- **Pedido:** "Remover essa sombra do armário de canto das portas, tá parecendo detalhes que não é do armário."
- **Foto, descrita pelo Chefe** (o arquivo não vai para o repositório público):
  - câmera baixa e perto, de frente;
  - porta clara no centro e a porta perpendicular à direita (canto em L);
  - tira fina mais escura ao longo de toda a borda de cima das duas portas;
  - na borda esquerda, uma faixa clara fina e outra mais escura até ~40 % da altura.
- **Resultado:** a tira de cima era a linha fina do cava desenhada na face da folha do canto, e saiu.
- **Faixa da esquerda:** é a frente da lateral (peça real, 15 mm, 8,5 mm aparentes, igual nos outros módulos). A parte escura não tem caixa no 3D: é luz/sombra. Ficou igual.
- **Evidência:** `engenharia/evidencias/canto_sombra/` (iPad 1024×1366×2, antes 482bad08 × depois).
- **Teste:** `testCANTOSOMBRA_PortaDoCantoSemALinhaDoCavaNaFaceDadosIguais`.

## TRENA-MULTIMARCA · protocolo Bluetooth das trenas (01/12/2026). Ver `especificacoes/trena-multimarca.md`
Fontes públicas (engenharia reversa da comunidade; a Bosch não publica o protocolo). Nada daqui foi conferido com aparelho nesta etapa.
| Fonte | Modelo que a fonte cita | O que diz | Lida em 01/12 |
|---|---|---|---|
| https://gist.github.com/ketan/054e9f4173aa53a04218fc545241f634 | "Bosch GLM 50CG" (ESP32, BLE) | serviço `02a6c0d0-0451-4000-b000-fb3210111989`, característica `02a6c0d1-…`; escreve `C0 55 02 01 00 1A`; só aceita quadro `C0 55 10 06`; float32 LE nos bytes 7–10, impresso em metros | Sim |
| https://github.com/philipptrenz/BOSCH-GLM-rangefinder (`glm100c.py`) | "GLM 100C ou GLM 50C" | **Bluetooth clássico RFCOMM** (porta 5 na 50C, 1 na 100C); medir = `C0 40 00 EE`; resposta `[status][tamanho]…[checksum]`, distância = uint32 LE dos bytes 2–5 × 0,05 mm | Sim |
| https://devzone.nordicsemi.com/f/nordic-q-a/80589/sniffing-a-bosch-laser-tape-2 | GLM 120 C | mesmo serviço e mesmo comando; último byte parece checksum de 8 bits | **Não** (rede do ambiente bloqueou; só o resumo da busca) |
| https://b4x.com/android/forum/posts/984849 | Leica DISTO e Bosch | UUIDs de serviço (`3ab10100-f831-4395-b29d-570977d5bf94` na Leica); sem formato de bytes confirmado | **Não** (rede bloqueou; só o resumo da busca) |


**TRENA-GLM50C (07/12/2026), fontes lidas (clonadas do GitHub):**
| Fonte | Modelo | O que diz |
|---|---|---|
| https://github.com/PointerEvent/bosch-plr-demo (`docs/MT_connectivity_protocol_1_2_9.pdf`, `docs/MT_connectivity_protocol_LRF_command_set_2_5_0.pdf`, da Bosch; `app/index.html`) | PLR 50 C (e a tabela da plataforma SPAD: PLR 30C/50C, GLM 50C) | serviço `00005301-0000-0041-5253-534f46540000`, característica `00004301-…`; indicação e depois `C0 55 02 01 00 1A` (comando 85, AutoSyncEnable); contêiner de 16 bytes: byte 0 = DevModeRef (bits 7..2 modo: 1 distância simples, 2 contínua, 3/4 área…; bits 1..0 referência: 0 frente, 1 tripé, 2 traseira, 3 pino), 1 = status, 2–3 = id, 4–7 = resultado float LE, 8–11 e 12–15 = componentes. **CRC-8 polinômio 0xA6, valor inicial 0xAA** |
| https://github.com/emlama/glm-mcp (`docs/design.md`, `docs/research/glm50c-ble-capture.log`) | GLM 50 C original ("Bosch GLM50C x1234"), dual-mode | captura real pelo BLE no serviço/característica acima; sem autosync não chega nada; quadros `C0 55 10 06 …` = distância simples; pelo clássico (porta 5) não chegou dado |
| https://github.com/tonygloaguen/GLM_tools (`src/glm50c/`) | GLM 50 C | característica `00004301-0000-0041-5253-534F46540000`, mesmo autosync e mesmo quadro |
| https://github.com/piannucci/pymtprotocol | GLM 100 C | mesmo serviço 5301, mas TX 4301 / RX 4302, fragmento com número de sequência + ACK `FF seq 00`, comando 80 (sincronização, 33 bytes): **outro protocolo** |
| https://github.com/lz1asl/CaveSurvey (`…/bosch/glm/`) | GLM 50 C, GLM 100 C, PLR 30/40/50 C | pelo serial clássico (SPP) com autosync ligado ao conectar (biblioteca da Bosch) |
- **Checksum (corrige a nota de 01/12):** é CRC-8 (polinômio 0xA6, valor inicial 0xAA), do manual da Bosch. Confere com os comandos (`C0 40 00`→`EE`, `C0 55 02 01 00`→`1A`) e com os quadros reais da GLM 50 C (`…12`, `…30`). O app continua sem conferir o checksum (nenhum pedido para isso).

- **Confirmado por fonte:** o perfil BLE do app (`bosch-mt`) é o mesmo do gist da GLM 50 CG.
- **Só o aparelho confirma:** a GLM 50 C do Adauto com o app (as fontes de 07/12 dizem BLE no serviço 5301/4301); qualquer formato de outra marca.
- Sem fonte confiável o app não aplica medida: fica "Conectada · leitura ainda não compatível".

## PORTA-TEMPERO · foto do Adauto, 02/12/2026 (pelo Chefe; a foto não vai pro repositório)
Interior do porta-tempero no 3D, folha puxada: bandejas (peça deitada) com as grades laterais em pé, e as grades na cor do móvel (bege).
- **Pedido (palavras dele, pelo Chefe):** "1,5 mais alta significa deixar ela com folga de 1,5, não ficar colada na parte de baixo onde tem a outra peça deitada"; "porta tempero por dentro é tudo branco"; "qualquer peça deve ser editável" / "cliente escolhe".
- **Interpretação confirmada pelo Chefe:** as "laterais" são as 4 grades laterais; 1,5 = 15 mm de **folga** (posição), não altura: a grade continua 460 × 60. As "ripas em pé" eram a corrediça vista de dentro.
- **Sem escala na foto:** nenhuma medida foi tirada dela; as medidas são as do catálogo (Porta-tempero 200 × 820 × 560).
- **Comparação:** `engenharia/evidencias/porta-tempero/` (ramo claude/evo-claude5): antes 3e4c1021 × depois 83f51622, mesma cena e mesma câmera (`cena-foto.js`).
## 3 fotos do 3D com peças entrando umas nas outras (Adauto, 02/12, pelo Chefe) — "Falhas de erro no 3d peças bugadas entrando dentro da outra"
- As fotos não vão para o repositório (é público). O que mostram, em 3D com traço de contorno e sem textura:
  1. Inferior sob pedra escura, canto de cima à esquerda: 3–4 chapas finas em pé (porta aberta ou frentes) com dois recortes no meio da altura (dobradiça/encaixe); um bloco pequeno no topo atravessa a pilha e a lateral/travessa; peças levemente tortas em relação à caixa.
  2. Região de gavetas por dentro: chapa grande com canto chanfrado em cima; réguas horizontais cinza-azuladas (corrediças) passando por dentro de uma chapa vertical fina; bloquinho branco em cunha; peça com canto chanfrado a 45° furando a chapa vertical.
  3. Quina de cima de uma chapa em pé com chanfro pequeno atravessando a chapa de cima; fundo cinza com uma divisão atrás.
## PEDRA3D · foto do iPad do Adauto, 03/12/2026 (pelo Chefe; a foto não vai pro repositório)
Visão 3D, painel "＋ Criar no 3D" → "‹ Voltar · Pedras".
- **O que a foto mostra (texto do Chefe):**
  - seção "Pedra" com um botão só: "＋ Só a pedra (com 2 pés)";
  - seção "Ilha, península e bancada (com pedra)" com "＋ Ilha com armário", "＋ Península com armário", "Desenhar no chão" e o texto "Desenhar: arraste o dedo no chão…";
  - seção "Cozinha viva": "Ponha um cooktop (aba Pedra) ou uma torneira (Eletros) pra ver a chama e a água.";
  - barra do 3D: Modo pessoa, Portas e frentes, Isométrica, Acabamento realista, Frente, Cima; Toque Normal / Módulo 2D / Tamanho; ↶ ↷ Mover.
- **Pedido (palavras dele):** "No 3d opção de criar pedras sobre o armário tbm, aparecer todas opções aqui, pedra sobre armários, possível arrastar tbm, aumentar ou diminuir, colocar tamanho, cooktop ou cuba, pelo 3d".
- **Sem escala:** nenhuma medida foi tirada da foto.
- **Respostas do Chefe (03/12):**
  - a trava da pedra no 3D sai inteira;
  - a pedra é solta;
  - "＋ Pedra em cima dos armários" = addStone do 2D;
  - parede = a do módulo escolhido; sem módulo escolhido, pergunta entre as paredes com balcão;
  - arrastar nos eixos do Movimentar;
  - cuba e cooktop vão junto.
- **Comparação:** fotos antes × depois do painel e do quadro da pedra (430 e 1366), entregues ao Chefe com o commit.

## PLANTA-2D · 2 imagens aprovadas pelo Adauto, 03/12/2026 (pelo Chefe; as fotos não vão pro repositório). Ver `especificacoes/planta-2d-casa.md`
Fotos de um tablet com a interface desejada. Sem escala: nenhuma medida foi tirada delas.
1. **Aba Ambiente (painel da direita, layout atual).** De cima pra baixo: caixa "Mediu na obra? Trave parede, pé-direito, pedra, portas/janelas, tomadas e registros com senha" com o botão "Travar medidas da obra"; título da seção "Ambiente" (faixa azul-clara, recolhível); **botão azul cheio, largura inteira, "Desenhar planta 2D"**, com ícone de planta (retângulo com marcas) à esquerda do texto; depois os botões de categoria como hoje (Cozinha, Área gourmet, Banheiro, Sala, Quarto, Escritório, Livre (tudo) marcado); depois "Edição ambiente 3D" (contornado) e os textos e "Módulos prontos" como hoje. Barra superior e abas (Ambiente, Cores, Estrutura, Divisões, Port…) iguais às atuais; barra "Esquerda / Direita / −" da troca de parede igual.
2. **Tela "Desenhar planta 2D".** Faixa clara no topo: título "Desenhar planta 2D" à esquerda; à direita "− Minimizar" (claro) e "→ Abrir 3D" (azul cheio). Logo abaixo, barra compacta de botões claros: "+ Parede", "+ Porta", "+ Janela", "+ Cômodo". Área de desenho escura (azul-marinho), vista de cima, paredes em linha branca grossa: Sala (esquerda, altura inteira), Cozinha (direita em cima), Lavanderia (direita embaixo); nomes dos cômodos em branco no meio de cada um; porta de giro com folha e arco de 1/4 entre Sala e Cozinha e outra entre Cozinha e Lavanderia; janela (retângulo duplo) na parede de cima da Cozinha e na parede direita da Lavanderia. Parede sendo desenhada: trecho azul com uma bolinha azul em cada ponta, e um balão claro embaixo "Toque onde a parede termina".
- O pedido posterior (item 8) acrescenta "+ Mais" à barra (Mureta, Ilha, Coluna).
- Sem medidas visíveis na tela 2: o pedido diz "Mostre as medidas detalhadas só quando a pessoa estiver criando ou selecionando um elemento".

## Área livre e Escritórios (pedido do Adauto, 04/12/2026; via Chefe)
- **Pedido 1, "Criação de módulos livres dentro dos ambientes":** ao escolher um ambiente, oferecer Parede frontal, esquerda, direita, posterior (4ª parede, atrás da câmera) e "Área livre — centro do ambiente".
  - A área livre usa o piso do ambiente como referência e pertence ao ambiente; não é parede fictícia.
  - Paredes em qualquer formato, quantidade e ângulo (as da planta).
  - Catálogo completo de módulos que não dependem de parede, sem limite.
  - Mover em qualquer direção, girar 360° (inclusive digitado), posição com 0,5 mm, medidas, duplicar, agrupar, estrutura interna completa, dois toques no 3D.
  - Entra no 2D, 3D, corte, orçamento, materiais, etiquetas, lista, exportação, backup e primeira pessoa.
  - Nada muda sozinho e projeto antigo não muda.
- **Pedido 2, biblioteca de Escritórios** (Ambiente → Área livre → Escritórios), com o Promob como referência só FUNCIONAL (geometria e componentes próprios):
  - tampos (reto, L, ergonômico, curvo, semicircular, trapezoidal, engrossurado);
  - pés (painel, engrossurado, tubular, metálico, U, T, cavalete);
  - estruturas, gaveteiros (fixo, suspenso, volante), complementos;
  - mesas completas;
  - construir do zero.
- **Print A** ("Pés e estruturas independentes"; só a descrição, a imagem não entra no repositório público):
  - pé painel: 2 chapas de madeira com furos;
  - pé em U: tubo metálico preto com 2 sapatas no topo;
  - pé em T: coluna metálica regulável com base;
  - pé tubular: tubo preto com flange;
  - pé cavalete: madeira em A sob um tampo;
  - painel frontal: chapa com 2 suportes metálicos;
  - "Módulos complementares": gaveteiro volante de 3 gavetas com rodízios e chave, mesa reta com gaveteiro suspenso de 3 gavetas e passa-fios, armário de apoio 2 portas com tampo e chave.
- **Print B** ("Mesas completas"):
  - mesa executiva: tampo sobre pé painel + módulo lateral de nichos;
  - mesa de canto: L com curva ergonômica, gaveteiro, porta-teclado, suporte CPU;
  - estação de trabalho: 4 postos em cruz com divisórias com vidro;
  - mesa de reunião: tampo grande com caixa de tomadas central e base painel;
  - mesa de recepção: balcão com frente alta;
  - mesa em U.
- Sem escala: nenhuma medida foi tirada dos prints (§2).

## ESPELHO NA PORTA · 1 print do Adauto, 05/12/2026 (pelo Chefe; a imagem não vai pro repositório)
- **Pedido (literal):** "Adicionar ao app opção de ao criar espelho no 3d e chegar próximo da porta o app reconhece, e pergunta espelho só em uma porta ou nas duas, e opção de enquadrar na porta total, aí ficam todas igual, e opção livre que a pessoa arrasta e coloca o tamanho que quiser".
- **O print (descrição):** móvel de parede com duas portas lado a lado em MDF claro. Um espelho retangular cobre a porta da direita quase inteira, com uma margem pequena e igual em volta. A porta da esquerda fica sem espelho.
- **O que define:** espelho pode ficar numa porta só; "enquadrado" = do tamanho da porta, com margem igual em volta; espelho retangular colado na frente da porta.
- **O que NÃO define (sem escala):** a medida da margem e a espessura do vidro. Ficaram 20 mm (a mesma da "Folha inteira" do espelho da porta de correr, editável) e a espessura do espelho que foi arrastado (4 mm por padrão). Pendente de confirmação do Chefe/Adauto.
- **Analisada:** sim (05/12, por descrição recebida do Chefe).
- **Comparação e evidência:** `engenharia/evidencias/espelho_porta/` (LEIAME; a cena da referência é `2_so_na_porta_direita.png`).
- **Testes:** `testESPPORTA_*` (5). Registro: `HISTORICO_ERROS.md` › ESPELHO NA PORTA; `DECISOES_TECNICAS.md` › ESPELHO NA PORTA.
- **Etapa 6, tampos não retangulares (Claude 10, 05/12):** nenhuma medida saiu dos prints. Padrões iniciais passados pelo Chefe (editáveis): semicircular Ø 1200; redondo de reunião Ø 1200; trapezoidal 1400/1000 × 600; ergonômico em L 1400 × 1400 com braços de 600 e raio interno 300; tampo de 25 mm. O "curvo" (1400 × 600, flecha 100) não veio com medida: é provisório. Comparação com os prints: formas próprias, só a função (tampo de canto com curva de dentro, tampo de reunião redondo). Evidências geradas pelo app em `engenharia/evidencias/escritorio_tampos/`.


## ESTRUTURA · TRAVESSA RECUSADA · 1 print do Adauto, 05/12/2026 (pelo Chefe; a imagem não vai pro repositório)
- **Relato (pelo Chefe):** travessa, frontal e moldura "não funcionam / botões vazios".
- **O print (descrição):** tablet iOS, Editor de Móveis, módulo "Tipo: Base", aba Estrutura. As caixinhas "Moldura de acabamento", "Travessa frontal (régua)" e "Base de cima (teto)" aparecem desmarcadas. Na tela, o aviso: "A travessa não cabe: a gaveta de cima ocupa esse lugar (lateral de gaveta). Nada mudou."
- **O que define:** marcar "Travessa frontal (régua)" num módulo base com gaveta em cima era recusado (a caixinha voltava desmarcada). O módulo estava unido ao vizinho (informação do Chefe).
- **O que NÃO define:** o modelo exato do módulo, as medidas, e se o módulo era suspenso. A reprodução usou os modelos do catálogo em que a recusa acontece ("Gabinete com gavetas", "Gaveteiro suspenso 2 gavetas" e os outros da varredura).
- **Analisada:** sim (05/12, por descrição recebida do Chefe; não vi a imagem).
- **Comparação:** depois da correção, o mesmo toque liga a travessa, a peça nasce e sai o aviso da interferência (o quê, onde, quanto), sem "Nada mudou". Evidência pelo teste, não por imagem.
- **Testes:** `testESTRUTURA_TravessaComGavetaLigaComAvisoEMolduraNoSuspensoLigaPeloToque`, `testESTRUTURA_TravessaEmCantoAltoESemLateraisLigaPeloToque`, `testESTRUTURA_TravessaEmModuloSemTampoFicaComoAPessoaDeixou`. Registro: `HISTORICO_ERROS.md` › TRAV-RECUSA + MOLD-SUSPENSO.

## PORTA-VIDRO · porta com vidro no meio e moldura de MDF · 1 foto do Adauto, 06/12/2026 (pelo Chefe; a imagem não vai pro repositório)
- **Pedido:** "Adicione esse tipo de porta, com vidro no meio e em mdf as bordas, as bordas laterais tudo com 6 cm os 4 lados".
- **A foto (descrição do Chefe; não vi a imagem):** aéreo com 2 portas de giro; moldura de MDF lisa nos 4 lados; vidro transparente inteiro no centro (sem grade); puxador bola.
- **Decisões do Adauto (pelo Chefe):** sem grade (um vidro inteiro); fabricação = 1 chapa vazada na CNC (a porta inteira de MDF com o miolo recortado, borda de 60 mm nos 4 lados); vidro atrás.
- **O que NÃO define a foto:** quanto o vidro passa da abertura, a espessura, a cor e a posição dele. Respostas do Adauto (pelo Chefe, 06/12): vidro de 6 mm alinhado com a face de trás num rebaixo de 15 × 6 mm; vidro = abertura + 15 de cada lado; cores da lista de vidros que já existe (padrão dela); 2 toques no vidro reposicionam. Editáveis em Ajustes (vzVidMg, vzVidOv, vzVidEsp).
- **Comparação (06/12, imagem do 3D e do 2D gerada no editor, não gravada):** aéreo de 2 portas com a moldura lisa de 60 mm nos 4 lados, o vidro no meio de cada porta e puxador ponto redondo (Cog) — bate com a descrição. Sem grade. A foto mostra vidro transparente; o padrão da lista de vidros do app é "Reflexo bronze" (incolor é um toque na cor) — avisado ao Chefe.
- **Teste:** `testPORTAVIDRO_PortaComVidroMolduraDe6CmVazadaNaCncEVidroAtras`.

## ILHA COM MÓDULO · 1 imagem 3D do Adauto, 06/12/2026 (pelo Chefe; a imagem não vai pro repositório)
- **Pedido (literal):** "Quero opção tbm de pegar o módulo que está na parede e adiciona ele na ilha, aí aparece medidas da ilha, opção de cooktop nela, e opção de adicionar o armeiro que está na parede de baixo dela, e ficando certo dentro do módulo, que tbm pode ser editável o tamanho, não ficando nada com erro, sem erro de 3d certo". Depois: "Opção tbm de colocar Cuba na ilha, opção de movimentar o módulo todo dentro da ilha, edição tbm".
- **A imagem (descrição do Chefe; não vi a imagem):** render 3D de cozinha. Na parede, balcões de baixo (gaveteiros à esquerda e à direita, forno de embutir no meio, cooktop em cima). Na frente, ilha solta: pedra escura (granito) em cima e a mesma pedra descendo até o chão nas duas pontas (cascata), vazia embaixo, com 3 banquetas redondas na frente.
- **O que define:** ilha com pedra em cima e pernas de pedra nas pontas até o chão; espaço livre embaixo onde o armário entra; banquetas do lado de fora.
- **O que NÃO define (sem escala):** medidas da ilha, espessura da pedra, sobra pras banquetas, posição do cooktop/cuba na ilha, de que lado ficam as portas do armário. Ficaram os padrões que a ilha já tinha (pedra 30 mm, sobra 300, borda 20) e a ilha nova do tamanho do armário (largura do armário + 2 pernas de pedra, profundidade do armário, altura = topo do armário).
- **Comparação:** prints da sessão de 06/12 (não gravados): ilha nova com cascata e o armário da parede embaixo, cooktop e cuba na pedra, banquetas do lado de fora. Bate com a descrição na forma (pernas de pedra nas pontas, armário entre elas, banquetas fora). Diferença: a imagem tem a ilha vazia embaixo; com "Sem armário" a ilha fica vazia igual.
- **Testes:** `testILHAMOD_*` (5) e `testILHACASCATA_*`. Registro: `HISTORICO_ERROS.md` › ILHA-MODULO e ILHA-CASCATA.
