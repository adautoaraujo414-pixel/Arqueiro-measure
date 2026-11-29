# P13 · Levantamento do layout do painel do módulo (Fase 0 · Claude 7 · 28/11/2026)

Pedido do Adauto (28/11), ao pé da letra:
- "alterar o layout de portas deixando idêntico a imagem da organização, sem perder funcionalidades, sem implementar coisas que não foi pedida, teste todos botões depois seguindo padrão que estamos criando";
- "Tudo que está na imagem deve estar no app de forma organizada, cabeçalho dos outros adicionar ícones igual está na imagem, seguindo a risca";
- "Reorganizar todos igual está na imagem, melhorar o layout, não desativar nenhuma função ou ocultar nenhum módulo, porta ou puxador, mas reorganizar tudo".

Referência: mockup da aba Portas (imagem do Adauto, não versionada; descrição em texto no `REFERENCIAS.md`, item R-P13).
Base: `origin/claude/evolucao-pro-integracao` @ `966ea96`. Linhas abaixo são desse commit.
**Nada de código foi mexido nesta fase.**

> **Escopo reduzido pelo Adauto (via Chefe, 28/11):** "foque do cabeçalho pra baixo", "só alterar layout de portas", "manter as regras atuais, só organizar, não mexer em medidas, não alterar formato". Ficam de fora: cabeçalho escuro, linhas Só ele no 2D / Só o módulo / Planta e + − ⌂ + dica (P1, P2, P3, P9 sem efeito); "Aplicar em" continua só pro estilo (P5); "Cada folha" só leitura (P6); nada novo no editor por vãos (P8); as outras abas só ganham o ícone na barra (P4, P7). As perguntas da seção 5 ficam como registro.

## 1. Como o painel é montado hoje

- `panel()` (l. 2037) monta `#tabs` e `#bd` a partir de `TABS` (l. 360) na ordem `TABORD` = Ambiente · 🎨 Cores · Estrutura · Divisões · Portas · Internos · Tamponamentos · Fundos · Pedra · Eletrodomésticos · Ripado (Painéis na sala/quarto/escritório). São **11 abas**, não 5.
- Em cima de `panel()` há **dezenas de embrulhos** (`var p0=panel;panel=function(){…}`), cada um injeta ou reordena um bloco. A aba Portas é montada por: base (l. 2089–2090), "⚙ Mais opções" (l. 12150–12157), modelos `data-vzm` (l. 12687–12699), estilos Provençal `estHtml` (l. 15576–15602), puxadores alça/ponto `data-pxbox` (l. 11984–12002, 12240), "PORTA-MODELOS" (miniaturas + usados recentemente + ordem, l. 16324–16362).
- `.sec` (l. 20) já é a faixa azul clara; o ⌃/⌄ recolhe a seção (`secx`, l. 13026–13034, com memória do que a pessoa fechou).
- O **editor por vãos** ("✏️ Só ele no 2D" num módulo, l. 11547–11600) tem abas próprias: 🎨 Cores · Estrutura · Divisões · Gavetas · Portas · Internos · Eletros (`tabsHtml`, l. 11547), com corpo em `body(m)`/`estHtml(m)`.
- As linhas 2 e 3 do mockup **já existem embaixo do desenho** (l. 51–52 + botões criados por script): `🧊 Perspectiva · Inferior · Superior · 📦 Módulos` / `📏 Medir · ✏️ Só ele no 2D (#plsolo, l. 9398) · 🎯 Só o módulo (#plfoc, l. 8016)` / `⬒ Planta (#plv) · ＋ (#zi) · － (#zo) · ⌂ (#zr)` e a dica (l. 52).

## 2. Mapa: elemento do mockup → o que já existe

| # | Elemento do mockup | Hoje no app | Situação |
|---|---|---|---|
| 1a | ‹ voltar | não existe no painel | **NOVO · pergunta P1** |
| 1b | miniatura do módulo | não existe no painel (só o desenho 2D grande) | **NOVO**: miniatura SVG da frente do módulo, só leitura, desenhada a partir de `partsOf(m)` (sem peça inventada) |
| 1c | "Módulo" / "Configurações do Módulo" | `modBar()` (l. 2035): botões Base 1/Superior 1… + "Editando: Base · L × A × P" (`data-modhdr`, `modHdrTx` l. 2027) | reaproveita: título = `modHdrTx()`; a fileira de módulos fica embaixo do cabeçalho |
| 1d | 👁 | não existe | **NOVO · pergunta P2** |
| 1e | ⧉ (copiar) | `data-mcopy` → `modCopy(S.m)` (l. 9295 / 9346) | reaproveita (o mesmo clique) |
| 1f | ⋯ | não existe | **NOVO · pergunta P3** |
| 2a | ✏️ Só ele no 2D | `#plsolo` → `soloOn/soloOff` (l. 9045, 9398) | reaproveita (mesmo handler; vira "↩ Projeto todo" quando ligado, como hoje) |
| 2b | 🎯 Só o módulo | `#plfoc` → `focOn/focOff` (l. 7071, 8016) | reaproveita |
| 2c | ▦ Planta | `#plv` → `PLV` (l. 1891) | reaproveita |
| 3a | + − ⌂ | `#zi #zo #zr` (l. 51) | reaproveita |
| 3b | caixa ⓘ da dica | `.note` da l. 52 (mesmo texto) | reaproveita o texto, em caixa ⓘ |
| 4 | abas com ícone em cima | `#tabs` (texto; só Cores tem 🎨) | **visual**: ícone SVG em cima do texto, ativa azul com texto branco; as 11 abas continuam (pergunta P4) |
| 5 | 1. Modelo da Porta (cartões) | `data-vzm` Lisa/Ripada V/H/Usinada V/H/Palha (l. 12687) + Provençal simples/detalhada/dupla na mesma grade (`data-est="t|…"`, l. 16339) + "Usados recentemente" | reaproveita; cartão branco, ✓ azul + borda azul no escolhido. Os 3 Provençal continuam na grade (não estão no mockup, regra c) |
| 6 | 2. Puxador da Porta (11 cartões, 2 linhas) | `pxPanel` `data-pxt` (l. 474–475): cava, facetado, concha, g, gv, perfil, externo, bola, passante, toque, nenhum (11, os mesmos do mockup) + campo `data-pxd`, `data-pxall`, foto (`PXF`) | reaproveita; mesmos 11 na ordem do mockup. Logo abaixo, tudo o que já aparece hoje pro puxador escolhido (cor, medida, "usar em todas", alça/ponto `data-pxmd`/`data-pxkd`, 💾 salvar porta como modelo `data-pxsave`) |
| 7 | 3. Estilo da Porta (pílulas) | `estHtml` `data-est="t|lisa/simples/det/dupla"` + "Porta 1/Porta 2" (`data-estdq`) + campos do quadro (l. 15576) | reaproveita; vira pílula; Porta 1/2 e campos do quadro continuam |
| 8 | 4. Aplicar este estilo em (rádios) + ⓘ | `data-estap` porta/movel/igual/amb/proj **já existem os 5** (l. 15587), com prévia, contagem, confirmar (`data-estok`) e ↶ (l. 15601) — hoje valem só pro **estilo** (Provençal) | visual: rádios. **Alcance novo** (pergunta P5): o mesmo rádio valer também pro modelo e pro puxador, sempre com prévia + confirmar + ↶ e mexendo só em modelo/estilo/puxador |
| 9a | 📏 Cada folha 707,5 × 730 mm ✏️ | caixa "Cada folha / Porta" só leitura (l. 2090: `doorW(v,vw)` × `A+2·pV`) + botão Ajustes (folgas, `data-cfg="portas"`) | leitura reaproveitada; **✏️ é NOVO · pergunta P6** |
| 9b | ⧉ Copiar este módulo | `data-mcopy` (l. 2035) | reaproveita (hoje está no topo de cada aba; vai pro rodapé) |
| 9c | 💾 Salvar nos meus modelos | `data-msave` → janela "Salvar nos meus modelos" (l. 10566, 10579) | reaproveita |

## 3. O que existe na aba Portas e não está no mockup (fica, organizado e visível)

Contagem hoje (Balcão 2 portas): **58 controles**. Nenhum sai. Proposta de seções depois das 4 do mockup:

- **5. Quantas portas neste vão**: Vão 1…N (`data-sv`), 1/2/3/4 portas, Sem porta, ↔ Correr 2/3 folhas (`data-door`, `data-slide`, l. 2089) e a caixa da folha de correr.
- **6. Mais opções da porta** (hoje dentro do `<details>` "⚙ Mais opções", **fechado**, l. 12156): abrir pra ver por dentro (`data-open`), porta de vidro + perfil de alumínio + vidro (`data-vidro`, `data-alcor`…), dobradiça esq./dir. (`data-hg`), furo da dobradiça (`furPanel`, l. 1759), porta basculante + pra cima/pra baixo (`data-bas`, `data-basd`), tampa cega, cava (quando aparecem). **Vira seção aberta, sem `<details>`** (regra c).
- **7. Puxadores (alça e ponto)**: Luce, Mano, Stivo, Bono, Líbero, Casuale, Cog, Gazza, cores, orientação, 💾 salvar porta como modelo (`data-pxbox`, l. 11984).
- Folgas e sobreposição: botão ⚙ Ajustes (como hoje).

Ordem do mockup (1 Modelo, 2 Puxador, 3 Estilo, 4 Aplicar) fica exatamente como na imagem; o que não está na imagem vem depois, numerado, sem esconder.

## 4. Proposta das outras abas no mesmo padrão

Padrão visual único (CSS só, nenhum handler muda):
- seção = faixa azul bem clara, ícone + número + título + ⌃ (recolhe; começa aberta; a memória de fechado que já existe continua);
- opção de escolha única = cartão branco (borda cinza clara, canto 10 px), escolhido com borda azul + ✓;
- opções curtas = pílulas; liga/desliga = linha com caixinha;
- cabeçalho do módulo (item 1 do mockup) e linhas 2–3 iguais em todas as abas de módulo;
- rodapé (Copiar / Salvar nos meus modelos) igual em todas as abas de módulo.

| Aba | Seções de hoje (ordem mantida) | No padrão |
|---|---|---|
| Ambiente | Ambiente (cômodos) · Cozinha em L · Medidas das paredes · Janelas e portas da parede · Remover ou restaurar parede · histórico · diagnóstico | 1. Ambiente (cartões dos 7 cômodos) · 2. Cozinha em L · 3. Medidas das paredes · 4. Janelas e portas · 5. Paredes · 6. Histórico e diagnóstico. Sem cabeçalho de módulo (aba do ambiente) — pergunta P7 |
| Cores | Acabamentos prontos (6) · Paredes e pisos / Armários / Portas / Painéis / Fitas · Piso (cores, porcelanatos, juntas) | 1. Acabamento pronto (cartões) · 2. O que pintar (pílulas) · 3. Piso/Parede… (cartões com amostra) |
| Estrutura | Criar peça/régua/fechar vão · Dimensões (interna/externa, L/A/P, centralizar) · Rodapé · Posição e tipo · Canto · Em qual parede · Tipo · Bases unidas · Composição da frente · Regras do módulo · Travessão | mesmas, numeradas 1…11, na mesma ordem; pílulas pra tipo/canto/parede; cartões pra composição da frente |
| Divisões | Vão do módulo · Prateleiras no vão · Divisórias no vão · Avançado · **Dividir por igual no fim** (DIV-ORDEM) | 1. Vão · 2. Prateleiras · 3. Divisórias · 4. Avançado · 5. Dividir por igual (fim, como aprovado) |
| Tamponamentos | **esquerdo · direito · engrosso da cava · inferior · superior · peças** (ordem aprovada) | mesma ordem, numerada |
| Internos, Fundos, Pedra, Eletrodomésticos, Ripado/Painéis | como hoje | só o padrão visual (faixa, cartões, pílulas); conteúdo e ordem iguais |
| Editor por vãos (Só ele no 2D) | Cores · Estrutura (Medidas, Coluna até o teto, Tamponamento da coluna, Correr, Rodapé) · Divisões · Gavetas · Portas (Portas deste vão, Puxadores alça/ponto) · Internos · Eletros | mesmo padrão, com o mesmo cabeçalho. Obs.: no por vãos a aba Portas **não tem** hoje a grade de modelos (Ripada/Usinada/Palha/Provençal) nem os 11 puxadores `data-pxt` — não invento: fica como está (pergunta P8) |

Seletor de bases (Claude 5, já pronto): só alinho ao visual, sem mexer na lógica.

## 5. Perguntas que mudam o comportamento (pro Adauto, via Chefe)

- **P1 · ‹ voltar**: proposta = sai do "Só ele no 2D"/"Só o módulo" se estiver ligado; senão, desmarca o módulo (volta pro projeto todo). Nada é apagado nem mudado. Ok?
- **P2 · 👁**: proposta = liga/desliga "ver só este módulo no 3D" (o mesmo 🎯 Só o módulo) **ou** ocultar/mostrar o módulo (é o item 7.6 do Claude 5, que ainda não existe). Qual?
- **P3 · ⋯**: proposta = menu só com ações que já existem do módulo: 💾 Salvar nos meus modelos, 🔓 Travar/destravar, ↔ Centralizar na parede, ⚙ Ajustes, 🗑 Excluir (com a lixeira de hoje). Ok?
- **P4 · Abas**: o mockup mostra 5; o app tem 11. Proposta = as 11 no mesmo estilo (ícone em cima), com rolagem lateral, as 5 do mockup primeiro (como já é a ordem). Ok?
- **P5 · "Aplicar em"**: hoje vale só pro estilo (Provençal). Proposta = o rádio escolhido vale pro que a pessoa tocar nas seções 1, 2 e 3 (modelo, puxador, estilo): "Somente a porta 1" aplica na hora como hoje; os outros alcances abrem a prévia com a contagem, confirmar e ↶, mudando só modelo/estilo/puxador (vidro e correr ficam de fora). Ok?
- **P6 · Cada folha ✏️**: a folha hoje é calculada (vão + sobreposição − folgas). Opções: (a) ✏️ abre as folgas/sobreposição deste módulo (já existem nos Ajustes) e a folha recalcula; (b) medida da folha digitada à mão, guardada como exceção dessa porta (é medida de fabricação: o app avisa se não fecha o vão e não mexe em mais nada). Qual?
- **P7 · Ambiente e Cores** são do ambiente, não do módulo: levam o cabeçalho do módulo também ou só o padrão das seções?
- **P8 · Por vãos**: pôr a grade de modelos e os 11 puxadores também no editor por vãos? (seria função nova lá; por isso não faço sem o sim)
- **P9 · Linhas 2 e 3**: elas **saem de baixo do desenho e sobem pro painel** (como no mockup), ou ficam nos dois lugares? Os botões que não estão no mockup (🧊 Perspectiva, Inferior, Superior, 📦 Módulos, 📏 Medir) continuam embaixo do desenho, como hoje. Proposta = mover (sem duplicar).

## 6. Plano de execução (depois do sim)

Ramo `claude/evo-claude7`, commits pequenos:
1. CSS do padrão (cartão, pílula, faixa com ícone, abas com ícone) + teste de contagem de opções (linha de base = Apêndice A).
2. Cabeçalho + linhas 2–3 (só reposiciona os botões existentes; handlers iguais) + rodapé.
3. Aba Portas (1–4 do mockup + 5–7), "Mais opções" vira seção aberta.
4. Estrutura, Divisões, Tamponamentos, depois as demais, uma por commit.
5. Por aba: auditoria "faz o anunciado" (cada controle numa página nova: muda o campo do rótulo, só no alvo, ↶ volta bit a bit), teste de contagem, bateria completa, prints 375/430/1024×1366/1366 em `engenharia/diagnosticos/evolucao/claude7/`.

Riscos identificados:
- Muitos testes da bateria procuram texto/seletor do painel (ex.: "2 · Puxador da porta", `details[data-pmais]`, `.modbar`). Mudar só o visual mantém os `data-*`; onde um teste depende de texto, mantenho o texto (ou o teste é atualizado com o pedido e a data no comentário, sem afrouxar).
- Os embrulhos de `panel()` reordenam blocos por texto (`/Puxador da porta/`, `/^Forno/`…). O padrão novo é aplicado **por último** (um embrulho final só de visual/ordem), pra não quebrar os anteriores.
- Linhas 2–3 dentro do painel: os botões são criados por script em vários lugares (l. 8016, 9398, 9881); movo os mesmos elementos (mesmos ids), sem recriar.

---

## Apêndice A · Inventário automático das abas (commit base 966ea96, Chromium 1366 px)

Gerado rodando o editor: cada aba montada com `panel()` e listados todos os `button`, `input`, `select` e `summary` de `#bd`. Esta lista é a linha de base do teste "o número de opções nunca diminui".

### Balcão 2 portas

| Aba | Controles |
|---|---|
| Estrutura | 46 |
| Divisões | 16 |
| Internos | 13 |
| Portas | 58 |
| Tamponamentos | 11 |
| Fundos | 9 |
| Pedra | 65 |
| Eletrodomésticos | 251 |
| Ripado | 11 |
| Ambiente | 25 |
| 🎨 Cores | 43 |

### Aéreo 2 portas

| Aba | Controles |
|---|---|
| Estrutura | 28 |
| Divisões | 16 |
| Internos | 11 |
| Portas | 58 |
| Tamponamentos | 14 |
| Fundos | 9 |
| Pedra | 65 |
| Eletrodomésticos | 251 |
| Ripado | 15 |
| Ambiente | 25 |
| 🎨 Cores | 43 |

#### Balcão 2 portas · aba Ambiente

Seções: Ambiente ⌃ · Cozinha em L ⌃ · Medidas das paredes ⌃ · Janelas e portas da parede ⌃ · Remover ou restaurar parede ⌃

- button · 🔐 Travar medidas da obra · `oblk=1`
- button · 🍳 Cozinha · `room=cozinha`
- button · 🔥 Área gourmet · `room=gourmet`
- button · 🚿 Banheiro · `room=banho`
- button · 🛋 Sala · `room=sala`
- button · 🛏 Quarto · `room=quarto`
- button · 💼 Escritório · `room=escr`
- button · ▢ Livre (tudo) · `room=livre`
- button · ✏️ Edição ambiente 3D · `ambopen=1`
- button · + Módulo na lateral esquerda · `addwing=e`
- button · + Módulo na lateral direita · `addwing=d`
- button · 🏠 ＋ Rebaixo do teto (gesso, viga) · `tzadd=f`
- button · ⚙ Abrir as medidas das paredes · `cfg=obra`
- inp:checkbox · (campo) · `fw=`
- inp:checkbox · (campo) · `fh=`
- button · 🧹 Limpar todo o ambiente (sem nenhum módulo) · `clr=`
- button · + Janela · `opadd=janela`
- button · + Porta · `opadd=porta`
- button · + Vão de passagem · `opadd=vao`
- button · + Abertura / balcão · `opadd=abertura`
- button · 🕘 Histórico e recuperação do projeto · `phopen=1`
- button · 🔎 Diagnóstico das paredes e peças (encontros em L e U) · `pdopen=1`
- button · 🗑 Remover parede do fundo · `wrem=F`
- button · 🗑 Remover parede esquerda · `wrem=L`
- button · 🗑 Remover parede direita · `wrem=R`

#### Balcão 2 portas · aba 🎨 Cores

Seções: Piso ⌃

- button · Grafite + Freijó · `acabu=grafite`
- button · Branco + Carvalho · `acabu=branco`
- button · Preto + Nogueira · `acabu=preto`
- button · Freijó + Branco · `acabu=freijo`
- button · Cinza + Cumaru · `acabu=cinza`
- button · Fendi (tudo na cor) · `acabu=fendi`
- button · 🧱 Paredes e pisos · `cortab=pp`
- button · 🗄 Armários · `cortab=arm`
- button · 🚪 Portas · `cortab=port`
- button · ▥ Painéis · `cortab=pain`
- button · 🎞 Fitas · `cortab=fita`
- button · 🟫 Piso cor Padrão · `corpp=piso`
- button · 🧱 Paredes pintura Padrão · `corpp=parede`
- button · ▁ Rodapé sem rodapé · `corpp=rodape`
- inp:search · 🔍 procurar cor ou revestimento (nome, marca, medida) · `ppq=1`
- button · Padrão · `cfc=`
- button · Madeira · `cfc=#b88a5a`
- button · Porcelanato claro · `cfc=#e6e2da`
- button · Cinza · `cfc=#8f9294`
- button · Preto · `cfc=#3a3b3d`
- button · Bege · `cfc=#d8c7a8`
- button · Branco Cristal Polido 58 × 58 cm tipo Tecnogres · `cfm=piso-branco-cristal`
- button · Atins Fendi AC 90 × 90 cm tipo Decortiles · `cfm=piso-atins-fendi`
- button · Dunne Bege Cetim 60 × 60 cm tipo Incesa · `cfm=piso-dunne-bege`
- button · Cemento Grigio 60 × 120 cm tipo Biancogres · `cfm=piso-cemento-grigio`
- button · Cemento Grafite 60 × 60 cm tipo Biancogres · `cfm=piso-cemento-grafite`
- button · Calacata Altíssimo Lux 60 × 120 cm tipo Biancogres · `cfm=piso-calacata-altissimo`
- button · Splendor Nero 120 × 120 cm tipo Helena · `cfm=piso-splendor-nero`
- button · Marmo Blue 60 × 120 cm tipo Incesa · `cfm=piso-marmo-blue`
- button · Lux Euphoria Green 60 × 120 cm tipo Pamesa · `cfm=piso-lux-euphoria-green`
- button · Travertino Bege Cetim 80 × 80 cm tipo Incesa · `cfm=piso-travertino-bege`
- button · Cite Ita Thome Carbono EXT 3D 90 × 90 cm tipo Eliane · `cfm=piso-cite-carbono`
- button · Confete 100 × 100 cm tipo Ceusa · `cfm=piso-confete`
- button · Carvalho Natural 26 × 106 cm tipo Biancogres · `cfm=piso-carvalho-natural`
- button · Quercus Noce 20 × 120 cm · `cfm=piso-quercus-noce`
- button · Terrae Cotta 84 × 84 cm tipo Delta · `cfm=piso-terrae-cotta`
- button · Sem porcelanato (só a cor do piso) · `cfm=`
- button · 60 × 60 · `cpj=600`
- button · 90 × 90 · `cpj=900`
- button · 120 × 120 · `cpj=1200`
- button · Madeira (réguas) · `cpj=mad`
- button · Sem junta · `cpj=0`
- button · 🧊 Ver paredes e piso no 3D · `cor3d=1`

#### Balcão 2 portas · aba Estrutura

Seções: Estrutura do Módulo ⌃ · Dimensões ⌃ · Rodapé ⌄ · Posição e tipo do módulo ⌃ · Módulo de canto (cozinha em L) ⌃ · Em qual parede (cozinha em L) ⌃ · Tipo do módulo ⌃ · Bases unidas (rodapé / base embaixo) ⌃ · Composição da frente ⌃ · Regras do módulo ⌃ · Travessão (no lugar da base de cima) ⌃

- inp:text · (campo) · `calc=1 emzo=1`
- button · ＋ Criar Peça 15 mm · `emtool=peca`
- button · ＋ Criar Régua · `emtool=regua`
- button · ⬚ Fechar Vão · `emtool=vao`
- button · Interna (caixote) · `dimext=0`
- button · Externa (móvel pronto, com tamponamento) · `dimext=1`
- inp:text · (campo) · `calc=1 k=w`
- inp:text · (campo) · `calc=1 k=h`
- inp:text · (campo) · `calc=1 k=d`
- button · ↔ Centralizar este móvel na parede · `centro=1`
- button · Abrir Tamponamentos · `gotab=4`
- button · ⧉ Copiar este módulo (sai outro igual, do lado) · `mcopy=1`
- button · 💾 Salvar nos meus modelos · `msave=1`
- inp:checkbox · (campo) · `rc=rod` · *(dentro de seção recolhida)*
- inp:text · (campo) · `calc=1 r=rodMm` · *(dentro de seção recolhida)*
- button · Rodapé de MDF · `rdp=tipo` · *(dentro de seção recolhida)*
- button · Pés de metal · `rdp=tipo` · *(dentro de seção recolhida)*
- button · Faceando com as laterais · `rdp=emb` · *(dentro de seção recolhida)*
- button · Embutido dos dois lados · `rdp=emb` · *(dentro de seção recolhida)*
- button · Embutido só na esquerda · `rdp=emb` · *(dentro de seção recolhida)*
- button · Embutido só na direita · `rdp=emb` · *(dentro de seção recolhida)*
- inp:checkbox · (campo) · `rdcut=mod` · *(dentro de seção recolhida)*
- button · ＋ Rodapé de pedra na frente (20 mm) · `rpp=tog` · *(dentro de seção recolhida)*
- button · Não é canto · `corner=0`
- button · Canto esquerdo · `corner=e`
- button · Canto direito · `corner=d`
- button · Fundo · `wing=0`
- button · Lateral esquerda · `wing=e`
- button · Lateral direita · `wing=d`
- button · Livre (no meio da sala) · `wing=L`
- button · Base inferior (embaixo da pedra) · `tipo=0`
- button · Superior · `tipo=1`
- button · 2 gavetas + 1 gavetão · `fc=2g1G`
- button · 3 gavetões · `fc=3G`
- button · 2 gavetas · `fc=2g`
- button · 1 gaveta + porta basculante · `fc=1gB`
- button · livre Livre montagem (sem limitação) · `fc=livre`
- button · Montagem da base Lateral sobre base (fixo) ▾ · `bmtog=1`
- inp:text · (campo) · `calc=1 r=esp`
- inp:text · (campo) · `calc=1 r=frUp`
- inp:checkbox · (campo) · `rc=base`
- inp:text · (campo) · `calc=1 r=folga`
- inp:checkbox · (campo) · `rc=mold`
- inp:text · (campo) · `calc=1 r=travMm`
- button · ⚙ Base dos módulos · `cfggo2=latPiso`
- inp:checkbox · (campo) · `tvson=1`

#### Balcão 2 portas · aba Divisões

Seções: ➗ Vão do módulo ⌃ · ☰ Prateleiras no vão 1 (sempre deitadas) ⌃ · ▥ Divisórias no vão 1 (sempre em pé) ⌃ · Avançado (peça por peça) ⌃

- button · ⧉ Copiar este módulo (sai outro igual, do lado) · `mcopy=1`
- button · 💾 Salvar nos meus modelos · `msave=1`
- button · Vão 1 · 870 mm · `dvsv=0`
- button · Nenhuma · `shn=0`
- button · 1 · `shn=1`
- button · 2 · `shn=2`
- button · 3 · `shn=3`
- button · 4 · `shn=4`
- button · 5 · `shn=5`
- button · − · `shn=-`
- button · + · `shn=+`
- button · 1 divisória → 2 vãos · `dvq=1`
- button · 2 divisórias → 3 vãos · `dvq=2`
- button · 3 divisórias → 4 vãos · `dvq=3`
- button · 4 divisórias → 5 vãos · `dvq=4`
- button · Limpar divisões · `—`

#### Balcão 2 portas · aba Portas

Seções: Modelo da porta ⌃ · 1 · Quantas portas neste vão ⌃ · ▸ ⚙ Mais opções da porta (abrir pra ver por dentro · vidro · basculante  ·  · Estilos de porta ⌃ · 2 · Puxador da porta ⌃ · 🔧 Puxadores (alça e ponto) ⌃

- button · Lisa porta inteira · `vzm=0`
- button · Ripada vertical recorte + ripas por dentro · `vzm=rip`
- button · Ripada horizontal recorte + ripas por dentro · `vzm=rip`
- button · Usinada vertical rasgos fresados na peça · `vzm=usi`
- button · Usinada horizontal rasgos fresados na peça · `vzm=usi`
- button · Palha moldura + tela de palhinha · `vzm=pal`
- button · Provençal simples quadro na frente · `est=t`
- button · Provençal detalhada quadro na frente · `est=t`
- button · Provençal dupla quadro na frente · `est=t`
- button · ⧉ Copiar este módulo (sai outro igual, do lado) · `mcopy=1`
- button · 💾 Salvar nos meus modelos · `msave=1`
- button · Vão 1 · 870 · `sv=0`
- button · 1 porta · `door=1`
- button · 2 portas · `door=2`
- button · 3 portas · `door=3`
- button · 4 portas · `door=4`
- button · Sem porta · `door=0`
- button · ↔ Correr 2 folhas · `slide=2`
- button · ↔ Correr 3 folhas · `slide=3`
- summary · ⚙ Mais opções da porta (abrir pra ver por dentro · vidro · basculante · furo da dobradiça) · `—`
- inp:checkbox · (campo) · `open=` · **(dentro de "⚙ Mais opções", fechado)**
- inp:checkbox · (campo) · `vidro=` · **(dentro de "⚙ Mais opções", fechado)**
- inp:checkbox · (campo) · `fur=` · **(dentro de "⚙ Mais opções", fechado)**
- inp:checkbox · (campo) · `bas=` · **(dentro de "⚙ Mais opções", fechado)**
- button · Porta 1 · `estdq=0`
- button · Porta 2 · `estdq=1`
- button · Lisa · `est=t`
- button · Provençal simples · `est=t`
- button · Provençal detalhada · `est=t`
- button · Provençal dupla · `est=t`
- button · Somente a porta 1 · `estap=porta`
- button · Todas deste móvel · `estap=movel`
- button · Todas do mesmo modelo · `estap=igual`
- button · Todas do ambiente · `estap=amb`
- button · Todas do projeto · `estap=proj`
- button · Ajustes · `cfg=portas`
- button · Cava usinada 30° · `pxt=cava`
- button · Facetado (perfil no topo) · `pxt=facetado`
- button · Concha (no meio) · `pxt=concha`
- button · Gola horizontal (no topo da porta · no aéreo fica embaixo, invertida) · `pxt=g`
- button · Gola vertical (na lateral da porta, do lado que abre) · `pxt=gv`
- button · Cava de perfil (alumínio) · `pxt=perfil`
- button · Puxador (barra) · `pxt=externo`
- button · Bola (1 furo) · `pxt=bola`
- button · Passante (a porta passa do módulo) · `pxt=passante`
- button · Fecho toque · `pxt=toque`
- button · Sem puxador (porta quadrada) · `pxt=nenhum`
- inp:text · (campo) · `calc=1 pxd=cvDesc`
- button · ✔ Usar este puxador em todas as portas e gavetas do projeto · `pxall=1`
- button · Luce 192 · 288 · 384 · `pxmd=luce`
- button · Mano 96 · 128 · 160 · 192 · `pxmd=mano`
- button · Stivo 128 · 160 · `pxmd=stivo`
- button · Bono 96 · 224 · `pxmd=bono`
- button · Líbero 160 · 224 · `pxmd=libero`
- button · Casuale 192 · 288 · `pxmd=casuale`
- button · Cog · redondo Ø 40 · `pxkd=cog`
- button · Gazza · quadrado 18 · `pxkd=gazza`
- button · 💾 Salvar esta porta como modelo (puxador + lugar) · `pxsave=1`

#### Balcão 2 portas · aba Internos

Seções: Frente do vão (gavetas, forno, tempero) ⌃ · Módulo: travar, copiar, salvar, revisar e dividir por igual ⌃

- button · Vão 1 · 870 · `sv=0`
- button · ▢ Nicho (prateleira) · `intadd=nic`
- button · 🗄 Gavetas internas · corrediça na lateral (2) · `intadd=gav2`
- button · 🗄 Gavetas internas · corrediça na lateral (3) · `intadd=gav3`
- button · 🗑 Lixeira embutida · `intadd=lix`
- button · ▥ Divisória em pé (divide o módulo em vãos) · `ipgo=1`
- button · Livre · `k=free`
- button · Prateleiras · `k=shelves`
- button · Gavetas · `k=drawers`
- button · Forno · `k=oven`
- button · Porta tempero · `k=tempero`
- button · ⧉ Copiar este módulo (sai outro igual, do lado) · `mcopy=1`
- button · 💾 Salvar nos meus modelos · `msave=1`

#### Balcão 2 portas · aba Tamponamentos

Seções: Tamponamento esquerdo ⌃ · Tamponamento direito ⌃ · Tamponamento inferior do módulo ⌃ · Tamponamento superior do módulo ⌃ · Peças de tamponamento ⌃

- button · ⧉ Copiar este módulo (sai outro igual, do lado) · `mcopy=1`
- button · 💾 Salvar nos meus modelos · `msave=1`
- button · 15 mm · `tw=15`
- button · 25 mm · `tw=25`
- button · 30 mm · `tw=30`
- inp:checkbox · (campo) · `c=tl`
- inp:checkbox · (campo) · `c=tr`
- inp:text · (campo) · `calc=1 r=trAdj`
- inp:checkbox · (campo) · `rc=trInv`
- inp:checkbox · (campo) · `c=tb` · *(dentro de seção recolhida)*
- inp:checkbox · (campo) · `c=tt`

#### Balcão 2 portas · aba Fundos

Seções: Lista de peças (ao vivo) ⌃

- button · ⧉ Copiar este módulo (sai outro igual, do lado) · `mcopy=1`
- button · 💾 Salvar nos meus modelos · `msave=1`
- inp:checkbox · (campo) · `c=fundo`
- inp:text · (campo) · `calc=1 r=fundoMm`
- button · 3 mm · `f15=3`
- button · 6 mm · `f15=6`
- button · 15 mm (MDF) · `f15=15`
- button · Aplicar 6 mm a todos os móveis do ambiente… · `f15all=1`
- button · Abrir lista de corte completa · `—`

#### Balcão 2 portas · aba Ripado

Seções: Criar painel ⌃ · Ripado · materiais ⌃

- button · ▥ Ripado · `rpk=rip`
- button · ▭ Painel liso · `rpk=liso`
- button · Encostado na parede · `rppos=parede`
- button · Na frente (em cima do armário) · `rppos=frente`
- button · 🎯 Tocar no desenho onde vai (já cria) · `rparm=`
- button · Parede toda acima da pedra · `rpwall=`
- button · ＋ Digitar largura e altura · `rpadd=`
- button · Preencher o vão acima do módulo selecionado até o teto · `rpabove=`
- inp:text · (campo) · `calc=1 rps=w`
- inp:text · (campo) · `calc=1 rps=gap`
- button · Mudar no Ajustes · `pwaj2=1`

#### Pedra (65 controles) e Eletrodomésticos (251, catálogo de aparelhos): só a ordem visual muda; a contagem entra no teste.

### Editor por vãos ("✏️ Só ele no 2D", Guarda-roupa 2 vãos)

Abas: 🎨 · Cores · Estrutura · Divisões · Gavetas · Portas · Internos · Eletros

#### por vãos · cor (43 controles)

Seções: Piso ⌃

#### por vãos · est (31 controles)

Seções: Medidas ⌃ · Coluna até o teto ⌃ · Tamponamento da coluna ⌃ · Portas de correr (guarda-roupa inteiro) ⌃ · Rodapé ⌄

- button · Grafite + Freijó · `acabu=grafite`
- button · Branco + Carvalho · `acabu=branco`
- button · Preto + Nogueira · `acabu=preto`
- button · Freijó + Branco · `acabu=freijo`
- button · Cinza + Cumaru · `acabu=cinza`
- button · Fendi (tudo na cor) · `acabu=fendi`
- inp:text · Largura · `calc=1 rgi=mw`
- inp:text · Altura · `calc=1 rgi=mh`
- inp:text · Profundidade · `calc=1 rgi=md`
- button · 🧳 ＋ Maleiro em cima · `rga=stk`
- button · ▢ ＋ Nicho em cima · `rga=stk`
- inp:checkbox · Roda-teto: fecha até o teto sozinho · `rgc=rtt`
- inp:checkbox · Esquerdo · `rgc=tl`
- inp:checkbox · Direito · `rgc=tr`
- button · 15 mm · `rga=tw`
- button · 25 mm · `rga=tw`
- button · 30 mm · `rga=tw`
- button · 2 portas de correr · `rga=slr`
- button · 3 portas de correr · `rga=slr`
- inp:checkbox · Ligar rodapé ou pés · `rgc=rod`
- inp:text · Altura (mm) · `calc=1 rgi=rodMm`
- button · Rodapé de MDF · `rdp=tipo`
- button · Pés de metal · `rdp=tipo`
- button · Faceando com as laterais · `rdp=emb`
- button · Embutido dos dois lados · `rdp=emb`
- button · Embutido só na esquerda · `rdp=emb`
- button · Embutido só na direita · `rdp=emb`
- inp:checkbox · (campo) · `rdcut=mod`
- button · ⚙ Mais opções do módulo · `rga=leg`
- button · Tamponamentos (todos) · `rga=leg`
- button · Fundo · `rga=leg`

#### por vãos · div (7 controles)

Seções: 

#### por vãos · gav (6 controles)

Seções: 

#### por vãos · por (41 controles)

Seções: Portas deste vão ⌃ · 🔧 Puxadores (alça e ponto) ⌃

- button · Grafite + Freijó · `acabu=grafite`
- button · Branco + Carvalho · `acabu=branco`
- button · Preto + Nogueira · `acabu=preto`
- button · Freijó + Branco · `acabu=freijo`
- button · Cinza + Cumaru · `acabu=cinza`
- button · Fendi (tudo na cor) · `acabu=fendi`
- button · Sem porta · `rga=door`
- button · 🚪 1 porta · dobradiça esq. · `rga=door`
- button · 🚪 1 porta · dobradiça dir. · `rga=door`
- button · 🚪🚪 2 portas · `rga=door`
- button · 🚪🚪🚪 3 portas · `rga=door`
- button · 🚪×4 4 portas · `rga=door`
- button · ⬆ Basculante · abre pra cima (pistão) · `rga=dbas`
- button · ⬇ Basculante · abre pra baixo (articulador) · `rga=dbas`
- button · ↔ Correr 2 portas · `rga=slr`
- button · ↔ Correr 3 portas · `rga=slr`
- inp:checkbox · Abrir as portas e gavetas no 3D (ver por dentro) · `rgc=dopen`
- button · Luce 192 · 288 · 384 · `pxmd=luce`
- button · Mano 96 · 128 · 160 · 192 · `pxmd=mano`
- button · Stivo 128 · 160 · `pxmd=stivo`
- button · Bono 96 · 224 · `pxmd=bono`
- button · Líbero 160 · 224 · `pxmd=libero`
- button · Casuale 192 · 288 · `pxmd=casuale`
- button · ▮ Em pé (vertical) · `pxo=v`
- button · ▬ Deitada (horizontal) · `pxo=h`
- button · Cog · redondo Ø 40 · `pxkd=cog`
- button · Gazza · quadrado 18 · `pxkd=gazza`
- button · Preto · `pxc2=preto`
- button · Inox · `pxc2=inox`
- button · Dourado · `pxc2=dourado`
- button · Bronze · `pxc2=bronze`
- button · Cinza grafite · `pxc2=grafite`
- button · Branco · `pxc2=branco`
- button · Rosê gold · `pxc2=rose`
- button · Cromado · `pxc2=cromado`
- button · Cinza fosco · `pxc2=cinzaf`
- button · Prata · `pxc2=prata`
- button · Preto fosco · `pxc2=pretof`
- button · Dourado escovado · `pxc2=douradoe`
- button · Cobre · `pxc2=cobre`
- button · 💾 Salvar esta porta como modelo (puxador + lugar) · `pxsave=1`

#### por vãos · int (6 controles)

Seções: 

#### por vãos · ele (6 controles)

Seções: 

