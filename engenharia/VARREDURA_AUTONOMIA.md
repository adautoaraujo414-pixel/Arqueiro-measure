# Varredura de autonomia (Code 2 · 28/11/2026)

**Pedido do Adauto, via Chefe:** "o app pode alertar, mas nunca interferir sozinho".

**Base:** `claude/etapa-2-integracao` 68b49b78. Ramo: `claude/autonomia-code2`.

**Fora do escopo:** `rpNoOverlap`, `rpClampWall`, `rpForaDoMovel`, `rpRowRepair` e `rpMagnet` ficam com o Claude 3.

## Método

As sondas estão em `tools/sondas/s55_autonomia/`. Para rodar: `node rodar.cjs 1366 768 s55.js L <pasta do repo>`.

- **s55 — passos sem mudar nada.** 22 projetos × 21 passos, em 1366 e em 430.
  - Projetos: 6 demos, cozinha em L, cantos cegos e 12 projetos fora do padrão (lista abaixo).
  - Cada projeto é aberto como projeto salvo (`arqueOpenClient`) e passa por estes passos: abrir; desenhar 3×; escolher cada módulo; abas do módulo; paredes esquerda → direita → fundo; 3D (abrir, girar, zoom, fechar); 2D (zoom, roda, centralizar); planta; lista de corte; valores; configurações; clientes; Ajustes (abrir e fechar); Ajustes (salvar sem mudar); esperar os timers 2,5 s; salvar (conferindo também o arquivo gravado); reabrir.
  - A cada passo, o `snapState` é comparado bit a bit, sem a seleção (`m`/`mi`), que é ação da pessoa.
  - O rastreador (`tools/sondas/rastreador.js`) diz qual função escreveu.
- **s56 — Ajustes.** Os 126 campos, um por vez, × 3 projetos: muda o campo, salva e compara o projeto.
- **s57–s62 — casos montados** (s61: backups; s62: travessa do aéreo) para cada suspeita da leitura do código:
  - os embrulhos de `draw`, `build`, `panel` e `loadState` que escrevem;
  - os timers;
  - os `S.x=S.x||{}` em caminho de leitura.

**Projetos fora do padrão usados na s55:**
- módulo passando da parede;
- vizinhos sobrepostos;
- mais alto que o pé-direito;
- abaixo do chão;
- parede menor que os móveis;
- pedra maior que a parede;
- projeto antigo sem os campos novos;
- medidas quebradas;
- asa passando da parede lateral;
- asas sobrepostas;
- canto cego com vizinho em cima.

## Achados

| # | O que muda sozinho | Quando | Prova | Classe | Proposta |
|---|---|---|---|---|---|
| A1 | `S.veioP={}` (campo vazio) é gravado no projeto | Abrir a lista de corte: a conta do corte (`cutGroups`) criava o campo só para ler | s55 (demoSala, demoLed) | **Erro comprovado** · **corrigido** | A conta só lê. Teste: `testVarreduraAutonomiaListaDeCorteSoLeOVeioNaoCriaCampoNoProjeto` (falha antes, passa depois) |
| A2 | Chapa e serra do projeto (`S.rs.sheetW`/`sheetH`/`kerf`) são trocadas pelas do Ajustes do aparelho | Ao abrir, e em todo `draw`/`panel` (`rsSync`) | s59: projeto salvo com 1830×2440 e serra 3 mm abre como 1840×2750 e serra 4 mm. Projeto antigo ou recebido de outro aparelho muda o plano de corte e o orçamento | **Erro comprovado** | Ao abrir, o projeto fica com a chapa dele. Se for diferente do Ajustes: aviso + botão "Usar a chapa do Ajustes", com prévia (chapas antes → depois) e desfazer. Mudar o campo no Ajustes com o projeto aberto continua valendo (é a ação). **Médio: esperar o OK** |
| A3 | Eletrodoméstico de modelo e cooktop têm a medida trocada pela do modelo; o cooktop ainda é empurrado para dentro da pedra | Ao abrir, e em todo `draw`/`build` (`eleFix`) | s57: geladeira gravada com 656×1670 abre com 616×1700. s58: cooktop 262×534 vira 302×514. Só há o aviso "Eletrodoméstico tem a medida real do modelo…", sem escolha nem desfazer. A aba já não deixa digitar essas medidas, então só arquivo antigo, importado ou mexido cai aqui | **Erro comprovado** | Não escrever no abrir nem no desenho. Aviso no item + botão "Usar a medida do modelo", com prévia e desfazer. **Médio: esperar o OK** |
| A4 | A moldura do balcão de canto é desligada (`m.mold=false`) | Ao abrir um projeto salvo (embrulho do `loadState`) | s58: canto gravado com moldura abre sem moldura, sem aviso. O canto novo e o "virar canto" já nascem sem moldura (ação da pessoa) | **Erro comprovado** | Aviso no módulo + botão "Tirar a moldura (fica embaixo da pedra)", com desfazer. **Pequeno, mas é regra de fabricação: esperar o OK** |
| A5 | `defs()` preenche campo ausente com o padrão: `wing` ausente → 0, `div`/`v` ausentes → [] | Ao abrir | s55: só apareceu `wing` ∅ → 0 (mesmo significado: parede do fundo). Nenhuma medida mudou em nenhum projeto | Normalização, sem efeito visto | Fica como está. Se o Chefe quiser zero byte mudado ao abrir, gravar só o que a pessoa mudou (grande, não recomendo agora) |
| A6 | `S.Hm`/`S.Wm` (marcador "medida da obra") ligam quando o pé-direito ou a largura são diferentes do padrão | Ao abrir e no `draw` | Leitura do código | Correto: marcador dos avisos de medida, não mexe em fabricação | Nada |
| A7 | Filho vinculado acompanha o pai: geladeira na caixa (`_gel`), lava-louças no nicho (`lvSync`), espelho no vão (`espVaoSync`), módulo empilhado em cima (`stkSync`) | Todo `draw`/`build`, inclusive ao abrir | s60: geladeira gravada fora do meio da caixa (x 225) abre no meio (x 105), sem aviso. Pela tela não dá para tirar do meio: só arquivo antigo ou mexido cai aqui. Lava-louças, espelho e empilhado: só leitura do código | Vínculo que a pessoa criou; na abertura, escreve sozinho | **Decisão do Chefe:** no projeto salvo com o filho desalinhado, avisar + botão "Alinhar" em vez de alinhar ao abrir? (mesma conta de hoje) |
| A8 | Com "medidas da obra travadas", paredes, pedras e portas voltam ao travado (`obraFix`) | Todo `draw`/`build` | Leitura do código | Correto: efeito do travamento pedido pela pessoa | Nada |
| A9 | Peça livre com dado estragado vai para `plBad` (fora do corte, guardada); id repetido ganha id novo | Ao abrir (`EM.confere`) | Leitura do código | Correto: protege dado que não dá para usar. Nada se perde e há aviso | Nada |
| A10 | `roomClamp` escreve e desfaz a pedra (`stone.w`/`x`) dentro do mesmo passo | `draw` e 3D, com parede menor ou pedra maior | s55 (rastreador) | Correto: mudança líquida zero no projeto. É escrita passageira (dívida do item 31) | Nada agora |
| A11 | Ajustes, 126 campos × 3 projetos | Mudar campo e salvar | s56 | Correto: nenhum módulo mudou. Só muda o dado do próprio campo (largura e pé-direito da parede, chapa, serra) | Nada |
| A12 | Paredes, 3D, girar, zoom, abas, planta, lista de corte, valores, configurações, clientes, timers, salvar, reabrir | s55 nos 22 projetos, em 1366 e 430 | s55 | Correto: igual bit a bit em todos os passos (fora A1 e A5) | Nada |
| A13 | Backups (pedido do Chefe 28/11: "abrir um backup antigo não muda nada nele nem no projeto") | Ler o backup (ZIP/JSON), recuperar e abrir a cópia | s61: ler o backup não muda o app nem o arquivo; o original no app fica igual; as 2 cópias recuperadas são iguais bit a bit ao backup. Ao abrir a cópia, só muda `wing` ∅ → 0 (A5). Um projeto do backup que tenha os casos A2/A3/A4/A7 cai neles, porque o caminho de abrir é o mesmo | Correto no backup e na recuperação. A abertura herda A2, A3, A4, A5 e A7 | Corrigir A2, A3, A4 e A7 resolve também os backups. A5: decisão do Chefe (não recomendo mexer: só o significado "parede do fundo", sem efeito na fabricação) |
| A14 | Aéreo: `defs` desliga `trav` ao abrir | Ao abrir | s62: no aéreo, o controle "Travessa frontal (régua)" grava `travT` (fica ligado ao reabrir); `trav` não é usado no aéreo | Correto | Nada |

## Correções (aprovadas pelo Chefe em 28/11, regra §12)

O mecanismo comum é a **GA (guarda de abertura)**:
- Ao abrir (`loadState`, por fora de todos os embrulhos), as contas só anotam como cada objeto veio do arquivo e não escrevem.
- Depois de aberto, a conta volta a valer como hoje assim que a pessoa mexe no objeto ou no móvel a que ele está preso (a "ref" muda).
- O que ficou de fora vira aviso, na caixa "🔧 Ao abrir, nada foi mudado sozinho", com um botão por item. O botão roda a mesma conta de hoje, com desfazer (`snap` antes).

| # | O que mudou | Teste (falha no dec4c20e, passa aqui, em 1366 e 430) |
|---|---|---|
| A1 | A conta do corte só lê o veio | `testVarreduraAutonomiaListaDeCorteSoLeOVeioNaoCriaCampoNoProjeto` |
| A3 | Eletro de modelo e cooktop com outra medida no arquivo ficam como estão, com aviso + "Usar a medida do modelo". Trocar o modelo continua trazendo a medida dele | `testVarreduraAutonomiaA3EletroECooktopDoArquivoNaoMudamAoAbrirAvisoComBotaoEDesfazer` |
| A4 | A moldura do balcão de canto fica, com aviso + "Tirar a moldura (fica embaixo da pedra)" | `testVarreduraAutonomiaA4MolduraDoCantoFicaAoAbrirAvisoComBotaoEDesfazer` |
| A7 | Geladeira na caixa, lava-louças no nicho, espelho no vão e módulo empilhado não são alinhados ao abrir: aviso + "Alinhar à caixa / ao nicho / ao vão / ao de baixo". Mover o pai continua levando o filho | `testVarreduraAutonomiaA7FilhoPresoNaoAlinhaAoAbrirAvisoComBotaoEMoverOPaiLevaJunto` (geladeira; os outros três pela mesma guarda) |
| A15 | **Novo** (achado no teste do A3, mesma regra do A7): a geladeira que veio dentro da pedra não é empurrada ao abrir (`frStPush`), com aviso + "Tirar da pedra". Mover a geladeira continua empurrando | no teste do A3 |
| A5 | **Novo:** trocar de parede tira o `wing` e o devolve no fim do objeto. O autosave achava que o projeto tinha mudado: gravava o arquivo e trocava a data. A assinatura do autosave agora não depende da ordem das chaves. O `wing` ∅ → 0 fica, pela decisão do Chefe | `testVarreduraAutonomiaA5SoAbrirNaoMarcaAlteradoNemGravaNemMudaAData` |
| U1 | **Novo** (pedido do Chefe: "nenhum caminho marca união sem o botão Unir"). A cópia de um módulo unido pelo botão herdava `m.une`; encostada no grupo, unia a base sozinha (1800 + 900 virava uma de 2700, também ao reabrir). Agora a cópia nasce sem a marca (`modCopy` e a cópia forçada, os dois lugares que copiam módulo). Uma primeira versão, "marca só vale se veio do arquivo ou do botão", quebrou 10 testes que marcam `une` direto: era larga demais e foi trocada por esta | `testUnirSoNoBotaoCopiaDeModuloUnidoNaoUneSozinhaEncostadaNemAoReabrir` |
| A2 | **Corrigido, opção (1) do Chefe.** Correção do meu achado: o plano de corte e o orçamento sempre usaram a chapa do Ajustes (`PR`); o `S.rs` era só a cópia que o ripado lia. Agora a chapa é a do Ajustes em todo o app: o ripado lê o Ajustes na hora (`rsCh()`, mesma conta de lado menor/maior) e o `rsSync` não escreve mais no projeto. Antes e depois em demoSala (com ripado) e demoScene, com a chapa do aparelho igual: lista de corte idêntica (mesmo texto), `rpUse` e plano iguais (sonda s67) | `testVarreduraAutonomiaA2AbrirNaoMudaAChapaDoArquivoERipadoUsaAMesmaChapaDoPlano` |
| R1 | **Novo** (achado do Chefe a 430). Com uma ferramenta de criar peça armada (Criar Régua…), segurar 2 s cria a peça e também abria o menu de edição do segurar (Etapa C), nas duas larguras. A 430 o menu cobria o desenho da parede seguinte e o teste não achava o módulo. Agora o segurar com a ferramenta armada é só da ferramenta; sem ferramenta, segurar continua abrindo o menu (92 testes de segurar e de peça ok) | `testETAPA3_ReguaCriadaEmCadaParedeNasceEFicaOndeTocou`, mais exigente ("menu do vão abriu junto false" nas 3 paredes), ok em 1366, 430 e 430×3 |

### Caminhos de `m.une`/`unV`/`uneK` conferidos

Só o botão "Unir/Separar" (e a escolha das peças do grupo) escreve `une` e `uneK`. O `unV` ("módulo novo, não une sozinho") é posto em todo módulo que não veio do arquivo.

| Caminho | Resultado |
|---|---|
| Criar 3×600 encostados | 3 bases de 600 |
| Salvar, desfazer e reabrir antes de qualquer conta | Continuam separados |
| Copiar ou duplicar | Corrigido (U1) |
| Projeto antigo (módulos sem `unV`, vindos do arquivo) encostados | Ficam unidos como eram fabricados: regra do item 21, "projeto antigo fica como estava até a pessoa escolher separar". Há a sugestão "Separar as peças" |
