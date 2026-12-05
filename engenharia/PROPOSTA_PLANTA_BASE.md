# PLANTA-BASE · proposta técnica (Claude 4, 03/12/2026, sobre ac64e8a4)

Base do pedido "Desenhar planta 2D" (`especificacoes/planta-2d-casa.md`, itens 1–13). Escrita **antes de qualquer código**, para o OK do Chefe.
Linhas de `app/src/main/assets/editor.html` em ac64e8a4. "Publicado" = 48afae4e (780/227).

Ideia central: **a planta não cria um segundo mundo.** As paredes novas são as `S.xw` que já existem (o 3D publicado já desenha em qualquer ângulo). Os cômodos são só uma lista de faces dentro de `S.wall`. Os módulos das faces novas usam o "móvel livre" que já existe (`wing:'L'`, `lx`/`lz`/`rot`), mais um campo de vínculo. Nada disso é chave nova no topo do projeto.

---

## (a) Modelo aditivo

**Fatos que decidem o formato (conferidos no publicado):**
- `snapState`/`loadState` guardam `S.wall`, `S.xw` e `S.mods` **inteiros** (objeto/array como veio).
- Uma chave nova no topo (ex.: `S.plan`) **some** quando o app publicado regrava o projeto.
- Nenhum código percorre as chaves de `S.wall` (grep em ac64e8a4 e 48afae4e).

**Paredes** (lista derivada, nada gravado a mais):
- Legadas: `'F'`, `'L'`, `'R'`, calculadas de `S.W`/`S.RD`/`S.wall`/`wallGeo()` como hoje.
- Novas: `S.xw[]`, id `'X'+w.id` (já é o id usado no 3D, `b.wl`).
- O formato da xw não muda (`{id,a:[x,z],b:[x,z],t,h0,h1,tp,mh,ops:[]}`). Diagonal e avulsa já cabem nele.

**Faces** (id derivado, nunca gravado como lista):
- Parede nova: duas faces, `'<parede>:+'` e `'<parede>:-'`. O `+` é o lado da normal à esquerda de a→b. Ex.: `'X12:+'`, `'X12:-'`.
- Legadas: `'F'`, `'L'`, `'R'` têm só a face de dentro, com o mesmo id (compatível com `'f'`/`'e'`/`'d'` dos itens).
- Parede compartilhada = **1 parede, 2 faces**. Os vãos ficam na parede (`w.ops`) e valem para as duas faces sem cópia.

**Cômodos** (`S.wall.plan`, preservado pelo app publicado):
```
S.wall.plan = { v:1, rooms:[ {id:'C1', nome:'Quarto 1', cat:'quarto', faces:['X3:+','X4:-','X7:+',…]} ], nid:2 }
```
- O contorno é a **sequência de faces**, não um polígono gravado: o polígono é calculado das paredes (uma fonte só).
- Mexer numa parede move o cômodo junto; não há segunda geometria para corrigir.
- Cômodo em L, diagonal ou com duas paredes do mesmo lado é só uma sequência maior.
- **Passagem com porta:** o vão está na parede, então ela continua no contorno.
- **Passagem sem parede:** parede `tp:'sem'` (já existe em `WTP`). Ela fecha o contorno, não aparece no 3D e não bloqueia a visita.
- Ids de cômodo `'C'+n` nunca são reaproveitados (`nid` só cresce).
- **Projeto antigo:** não tem `plan`. A planta mostra um "cômodo do projeto" **implícito** (faces F/L/R), sem gravar nada. Só vira cômodo gravado se a pessoa der nome/confirmar (ver dúvida 1).

**Aberturas:**
- Paredes novas usam `w.ops` (sistema `xop*` de hoje). As 3 legadas continuam em `S.ops`. Os dois sistemas ficam: unificar seria refatoração grande.
- Hoje `xopOk` recusa parede diagonal (`!g.skew`). A entrega 3 libera, com 3D e vista frontal juntos.
- Novos campos na porta da xw (opcionais, ausente = como hoje):
  - `hg`: lado da dobradiça no referencial da **parede** (a→b), não da face;
  - `para:'+'|'-'`: lado da parede para onde a folha abre.
- "Abre para a cozinha" é só o nome do cômodo cujas faces incluem `<parede>:<para>`.
- Olhar pelo outro lado espelha esquerda/direita na tela; a porta real não muda.

## (b) As paredes de hoje na planta sem regravar
- **Só leitura:** `planWalls()`/`planFaces()`/`planRooms()` derivam tudo a cada chamada (com cache por chave, ver g). Nenhuma escrita em `S`.
- Fundo F, laterais L/R (com ângulo `a`), `S.xw`, `S.geo` (coluna), `S.isl` (ilha/mureta), `S.ops`, `S.tz` aparecem na planta pelo desenho que já existe (`plWalls`/`plExtra`/`plantaSvg`), no mesmo referencial (x ao longo do fundo, z = profundidade).
- **Entrar no desenho não grava:** `S.wall.plan` só nasce na 1ª ação de desenho confirmada.
- **Teste obrigatório:**
  1. corpus de projetos antigos (o da bateria + 1 grande real);
  2. abrir, entrar e sair do desenho, trocar cômodo/parede/vista;
  3. `snapState()` igual byte a byte ao de antes (mesmo padrão de `testETAPA3_TrocarParedeECameraNaoMudaOProjeto*`).

## (c) Vínculo a uma face nova e compatibilidade com o publicado

**Módulo numa face nova:**
- `wing:'L'` com `lx`/`lz`/`rot` = a posição real no mundo, encostado na face.
- Mais `m.face:'X12:+'`.
- O 3D já desenha módulo livre (`lvX`), em qualquer ângulo (`lvObl`).

**Os outros itens:**
- `S.fr` (eletro/objeto): `f.face`, com `wall` ausente (fundo) e `x`/`y` = posição no mundo (no fundo, `x` = ao longo do fundo e `y` = afastamento, que é o próprio z), mais `ang` = ângulo da face.
  - A conferir na E3: se algum empurrão do publicado (`frStPush`/`frStAll`) mexe num objeto assim ao abrir. Se mexer, o objeto vai pra dentro da xw como os outros abaixo.
- `S.rp` (painel), `S.stones` (pedra) e `S.tz` (rebaixo) numa face nova: guardados **dentro da própria xw** (`w.fr`/`w.rp`/`w.stw`/`w.tz`). O publicado preserva (xw inteira) e ignora.
- `wing`/`wall` das faces legadas **não mudam** (`0/'f'/'e'/'d'/'L'`). O código de hoje não sabe que `face` existe.

**No app publicado** (simulação: `pub.html` do 48afae4e servido na bateria):
- Paredes novas: aparecem no 3D como "Nova parede", nas mesmas posições.
- Módulos das faces novas: aparecem como **móveis livres no lugar certo**. Nunca vão pro fundo, porque `wing` nunca fica com valor desconhecido: `wOf` mandaria pro fundo.
- Painel, pedra e rebaixo das faces novas: não aparecem, mas **não se perdem** (ficam na xw, salvos inteiros).
- O envio por link/arquivo de projeto com planta sai com o tipo novo da **Política B** (o mesmo do LED livre/espelho). O publicado recusa com aviso, em vez de abrir pela metade.

**Volta pro app novo:**
- Se o publicado moveu um módulo livre que tinha `face` (o `lx`/`lz`/`rot` não bate mais com a face), o app novo **não puxa de volta**.
- Mostra "módulo fora da face X" com botão "Encostar na face" / "Deixar livre" (§12: nada muda sozinho).

**Testes:**
1. projeto com planta → `loadState` no publicado → `snapState` do publicado → `loadState` no novo;
2. igual byte a byte em `S.wall.plan`, `S.xw` (com `w.fr`/`w.rp`…) e `m.face`;
3. nenhum `wing` vira 0;
4. 3D do publicado com as caixas dos módulos nas mesmas coordenadas.

## (d) Vista frontal de qualquer face (mesmo mecanismo)

`toView(w)`/`toCanon()` hoje: filtram os itens da parede (`KEYS`), tiram a chave de parede, trocam `S.W`/`S.H` pelo comprimento/altura da parede, guardam tudo em `WV.st` e devolvem na volta (com `koFix`).

**Generalização:**
- `toView` passa a aceitar id de face. `'e'`/`'d'` seguem **exatamente o caminho de hoje**: nenhuma linha muda para eles.
- Para face nova, entra um **adaptador de referencial** `faceFrame(fid)` → `{p0, ux, uz, L, H, nx, nz}`:
  - `p0` = ponta da **esquerda de quem olha** para a face;
  - `ux`,`uz` = direção da esquerda pra direita na tela;
  - `L` = comprimento útil;
  - `H` = altura;
  - `nx`,`nz` = normal saindo da face.
- **Na entrada:**
  - item com `face===fid` vira item de fundo;
  - `x` = projeção do canto em `ux,uz` a partir de `p0`;
  - afastamento = projeção na normal;
  - aberturas de `w.ops` em `S.ops` com o `x` convertido, de qualquer lado da face.
- **Na saída:** o inverso (`x` → `lx`/`lz`, `rot` = ângulo da face), com `face` gravado de volta, mais `koFix` (ordem das chaves igual).
- O "mandado para outra parede" do `toCanon` (REGUA-PAREDE) continua igual.
- **Esquerda/direita:** saem do próprio `faceFrame` (o referencial é o de quem olha). Não precisa do espelho `#wvmir`, que fica só para a lateral esquerda legada. Pelo outro lado da parede compartilhada, o `p0` é a outra ponta.
- **Testes:**
  - os de hoje como guarda (`testParedeEsquerda*`, `testETAPA3_*`);
  - novo: parede compartilhada com porta e um módulo em cada face. Conferir `x` da porta nas duas vistas (`x` e `L−x−w`), mais 3D e planta.

## (e) Cômodo ativo e parede ativa
- Estado de navegação **fora do projeto**: `window.PLNAV={room:'C1', face:'X3:+'}`. Não fica em `S`, não entra em `snapState`/`histKey`, não regrava.
- Opcional: lembrar o último por projeto em `PR` (preferência do aparelho), como a unidade.
- Trocar cômodo/face só chama `planNav(...)` e redesenha.
- Abrir a vista frontal = `wvGo(face)`.

## (f) Histórico, salvar, backup, trava da obra

**Histórico:**
- `S.wall.plan`, `S.xw`, `m.face` já estão no `snapState` → `histTick` já cobre. Sem chave nova em `EM.G.save/load`.
- Toda operação de geometria da planta: prévia fora do `S` (camada de desenho). Ao confirmar: `histCorta()`, aplicação inteira, `histCorta()` → **1 passo do ↶**. A porta vai junto com a parede e os vínculos afetados também.
- Cancelar não toca em `S`.

**Backup/restauração:** nada novo; o formato é o mesmo `snapState`. Teste: restaurar backup com planta e comparar byte a byte.

**Trava da obra:**
- `snapObra` passa a fotografar também a geometria das xw (`a`, `b`, `t`, `h0`, `h1`, `tp` e `w.ops`) e `S.geo`/`S.isl` (posição/medida), **só nas travas criadas a partir desta versão** (`S.obra.v=2`).
- Trava antiga, sem `v`: `obraFix` compara só o que já comparava. Projeto travado antigo não muda.
- `S.wall.plan` (nomes/cômodos) fica **fora** da comparação de `wall`. Dar nome a cômodo não é medida da obra.
- Hoje o `snapObra` (L10393) fotografa o `S.wall` inteiro. A conferir na E5 se o `obraFix` compara o `wall` inteiro; se comparar, "restauraria" o plan.

## (g) 3D: N paredes e custo
- As paredes novas já são desenhadas por `room3xw` (qualquer ângulo, com `xopHoles`). Piso por cômodo: polígono do cômodo (o mesmo de `planRooms`) num `room3floor` estendido. Sem cômodo, fica o piso de hoje.
- **Custo (item 13):** a lista `bg` (sala/casa) passa a ter cache por chave de geometria (`S.W`, `S.H`, `S.RD`, `S.wall`, `S.wl`, `S.xw`, `S.geo`, `S.isl`, `S.ops`, `S.tz`).
  - Mover/girar/inserir módulo refaz só `boxes` (móveis), como hoje; a casa não é refeita.
  - Mexer em parede refaz o `bg`.
- **Medição antes/depois:** cena G e uma casa de 6 cômodos com móveis, medindo tempo do `build`, troca de parede e memória (`performance.memory` no Chromium).
- O cache entra numa entrega própria (5), com a bateria inteira.

## (h) Entregas, em ordem (cada uma com teste que falha antes, família e bateria completa a 1366)
1. **E1 · Leitura:** `planWalls`/`planFaces`/`planRooms`/`faceFrame` derivados, cômodo implícito, `PLNAV`. Zero gravação. Teste byte a byte (b).
2. **E2 · Paredes e cômodos:**
   - criar/editar/excluir xw pela API, com prévia + confirmação + lista de afetados (`planEfeitos`);
   - detectar contorno fechado e gravar cômodo em `S.wall.plan`;
   - teste no publicado (c).
3. **E3 · Faces:**
   - vista frontal de qualquer face (`toView(fid)`), vínculo `m.face`/`f.face`;
   - esquerda/direita por face;
   - parede compartilhada; volta do publicado com aviso.
4. **E4 · Aberturas:**
   - porta/janela em xw (diagonal também);
   - `hg`/`para`, "abre para <cômodo>";
   - arco na planta (reusa `swing()`);
   - mesmo vão na planta, no 3D e nas duas vistas.
5. **E5 · Trava v2 e cache do 3D:** `obra.v=2`, cache do `bg`, medição de desempenho.

**API que as outras frentes usam** (nomes fixos; sem mexer em `S` por fora dela):

| Frente | Usa |
|---|---|
| UI do desenho (barra + Parede/Porta/Janela/Cômodo, seletor) | `planWalls()`, `planFaces(parede)`, `planRooms()`, `planRoomAt(x,z)`, `planHit(x,z)` → `{parede, face, op}`, `planPrevia(op)` / `planAplica(op)` / `planCancela()`, `planNav({room,face})`, `planNavAtual()`, `planAbrirFace(fid)` |
| Medidas da parede / trena | `planParede(id)`, `planEfeitos({tipo:'parede', id, patch, fixa:'a'\|'b'})` → itens afetados, `planAplica(...)`, `planRoomMedida(room, 'larg'\|'prof'\|'pe', mm)` (prévia + aplica) |
| + Mais (mureta, ilha, coluna) | as de hoje (`islNew`, `S.geo`) + `planRoomAt` pra saber o cômodo; sem API nova |
| Andar pela casa | `planSegs()` → segmentos de parede com os vãos (largura e altura livre) pra colisão; `planRoomAt` pro ponto inicial |
| Mover/rotacionar | `planFaceDe(item)` → fid ou null, `planVincula(item, fid)` (só depois de confirmar), `faceFrame(fid)` |

## (i) Dúvidas para o Adauto (mudam comportamento)
1. **Projeto antigo na planta:** as 3 paredes de hoje (fundo, esquerda, direita; não há parede da frente) aparecem como um cômodo aberto.
   - Ao tocar "+ Cômodo" nele, criamos a parede da frente para fechar (ação explícita, com prévia)?
   - Ou o cômodo pode ficar aberto (sem a frente)?
2. **Paredes de hoje na planta:** podem ser arrastadas/encurtadas pela planta (com prévia) já na 1ª versão, ou ficam editáveis só pelos campos de hoje (Edição ambiente 3D) até a E3?
   - A segunda opção é mais segura para projetos antigos.
3. **Itens que a versão publicada não sabe mostrar numa face nova** (pedra, painel, rebaixo): no app antigo eles ficam guardados mas invisíveis, e o link de projeto com planta é recusado pelo app antigo com aviso (Política B). Está bom assim?
4. **Catálogo:** hoje `S.room` (Cozinha, Quarto…) filtra o catálogo do projeto inteiro. Com vários cômodos:
   - o catálogo segue a categoria do **cômodo ativo**;
   - ou continua como hoje (o pedido diz "os botões Cozinha, Quarto… continuam servindo ao fluxo que já existe").
5. **Casa para os lados:** cômodos à esquerda do fundo ou atrás dele ficam com coordenadas negativas no referencial de hoje. Aceito (nada de hoje muda), confirmar.
