# Varredura dos cabeçalhos, barras e textos do desenho 2D (02/12/2026) — Claude 8

Pedido do Adauto: "cabeçalho com nomes escondidos, não compactados; nomes em cima de nomes atrapalhando o visual".
Só medição, para os donos corrigirem: **nada do app foi alterado**. Medido na ponta `claude/etapa-4-integracao` @ 699c6309.
Chromium de teste com a ponte de teste, cozinha de exemplo (`demoScene`). **Não é o tablet.** Prints em densidade 1, só dos achados.

- Sondas: `tools/sondas/cabecalhos_sonda.js` + `cabecalhos_varredura.py` · `tools/sondas/desenho2d_sonda.js` + `desenho2d_varredura.py`.
- Dados: `achados_tudo.json` (português), `achados_en.json`, `achados_es.json`, `desenho2d_ponta/`, `desenho2d_com_f0c38f63/`.
- Os `.png` desta pasta (`topo_*`, `corte_*`) são do bloco 1 (ca5ab5c3), que já estava na integração.

## Parte 1 · cabeçalhos e barras — 16 telas × 5 larguras (1366×768, 1280×800, 800×1280, 430×900, 375×812)
| Tela | Largura | Achado | Classe | Dono | Print |
|---|---|---|---|---|---|
| Abas do painel (`#tabs`) | todas | **Nome em cima de nome.** A aba encolhe até 64 px (`min-width:64px`, `flex:0 1 auto`, `nowrap`, `overflow:visible`); "Tamponamentos" mede 94 px e "Eletrodomésticos" 98 px e passam 15 e 17 px de cada lado. Lê-se "InternosTamponamentosFundos" e "Pedra EletrodomésticosRipado" | **erro** | Claude 7 | `abas_roladas_ate_o_fim_430x500.jpg` |
| Abas do painel | todas | A fileira rola de lado: 6 das 11 abas fora da vista ao abrir; em 430 "Internos" cortada na borda | risco | Claude 7 | `abas_430x900.jpg`, `abas_1366x768.jpg` |
| Lista de corte · cabeçalho (`#cutm`) | 375×812 | Título em 3 linhas; "Imprimir / PDF" em 3 linhas e o texto passa da borda do botão; "Lista em CSV" em 4; "Enviar projeto" em 3. Título + 3 botões + ✕ na mesma linha | **erro** | Claude 7 | `corte_375x812.jpg` |
| Lista de corte · cabeçalho | 430×900 | Título e "Imprimir / PDF" em 3 linhas | **erro** | Claude 7 | `corte_430x900.jpg` |
| Clientes e projetos (`#clm`) | todas | "🎥 Gravar / escolher vídeo" em 3 linhas | risco | Claude 7 | `clientes_375x812.jpg` |
| Ajustes (`#stdm`) | 430×900 | "Altura · pé-direito (mm)" em 3 linhas | risco | Claude 7 | `ajustes_430x900.jpg` |
| Barra da parede | 430, 800 | "Parede do fundo · 3600 × 2700 mm" quebra e o "mm" fica sozinho na 2ª linha (visto no print; a sonda só acusa 3+ linhas) | risco | Claude 7 | `topo_430x900.png` |
| Barra de baixo | 430, 800 | 2 a 3 fileiras; botões "Inferior"/"Superior" (ícone em cima) mais altos que os outros. Sem sobreposição nem corte. Alinhamento não medido | risco visual | Claude 7 | `topo_430x900.png` |

**Sem achado nas 5 larguras:** topo do editor (título + os 14 botões, com e sem módulo escolhido) · vistas · barra de baixo (sobreposição/corte) · cabeçalho do 3D, incluindo a linha "Toque:" · Valores · Produção · prévia · Produzir em quantidade · ArqueCut · quadro da Trena · vmenu · Lista de corte em 1366/1280/800.

### Inglês e espanhol (topo, abas, vistas, barra de baixo, Lista de corte, 3D)
| Tela | Idioma | Achado | Classe | Print |
|---|---|---|---|---|
| Abas do painel | espanhol | Pior que em português: "Paneles de cierre" passa 17 px e "Electrodomésticos" 21 px; 4 pares sobrepostos (até 12 px): Interiores × Paneles de cierre, Paneles de cierre × Fondos, Encimera × Electrodomésticos, Electrodomésticos × Ranurado | **erro** | `abas_es_430x900.jpg` |
| Abas do painel | inglês | "Cover panels" e "Slatted panel" passam 5 px da aba; nenhum par sobreposto | risco | `abas_en_430x900.jpg` |
| Lista de corte · cabeçalho | inglês, espanhol | Mesmo aperto do português em 375/430; em espanhol "Enviar proyecto" também passa da borda | **erro** | `corte_es_375x812.jpg` |
| Topo do editor, vistas, barra de baixo, 3D | inglês, espanhol | 0 achados nas 5 larguras | correto | — |
| Textos sem tradução (achado de passagem) | inglês | "Imprimir / PDF", "Lista em CSV", "Lista de corte" (Lista de corte); "Detalhamento", "Pintar" (3D) continuam em português | risco | — |
| Textos sem tradução | espanhol | "Detalhamento", "Pintar", "Toque:" (3D); "Lista em CSV" (Lista de corte) | risco | — |

## Parte 2 · textos do desenho 2D — 48 telas (6 larguras × cozinha/1 módulo × camada 📐 ligada/desligada × nada/1 módulo escolhido)
Dono: **camada** = texto dentro de `#cotas2` (Claude 3) · **dataq** = `data-q` ou dentro de `[data-cota]` (Claude 6) · **outro** = totais roxos, "cuba", "fundo/frente", setas (sem dono definido).

**Em que código foi medido:** 11bb40e2 (Claude 3) está na ponta. f0c38f63 (Claude 6, COTA-BOTAO) **não** está na ponta; medi também com ele por cima (união só local; o `editor.html` uniu limpo, o conflito foi só no HISTORICO_ERROS.md).
**As duas medições deram números idênticos nas 48 telas.** Nas minhas cenas nenhum texto fica embaixo de botão em nenhuma das duas, então elas não exercitam o caso que o f0c38f63 corrige (cota mr/ml/mt/mw e o ⚠ embaixo dos botões 🔓🗑🧮): esse caso fica **não verificado por mim**.

| Largura | Texto × texto sobreposto | Texto embaixo de botão | Colados (menos de 3 px) | Riscados por linha de outra cota | Textos com menos de 9 px (cozinha) |
|---|---|---|---|---|---|
| 1366×768 | 0 | 0 | 15 (camada×camada 7 · dataq×outro 6 · camada×dataq 2) | 13 (outro 10 · camada 2 · dataq 1) | 0 |
| 1280×800 | 0 | 0 | 19 (camada×camada 7 · dataq×outro 6 · outro×outro 4 · camada×dataq 2) | 13 (outro 10 · camada 2 · dataq 1) | 1 (outro) |
| 1024×1366 | 0 | 0 | 24 (camada×camada 7 · dataq×outro 6 · camada×dataq 4 · outro×outro 4 · camada×outro 3) | 6 (camada 4 · outro 2) | 7 (outro 6 · dataq 1) |
| 800×1280 | 0 | 0 | 24 (camada×outro 7 · dataq×outro 6 · camada×dataq 4 · outro×outro 4 · camada×camada 3) | 3 (camada) | 11 (outro 6 · dataq 5) |
| 430×900 | 0 | 0 | 22 (dataq×outro 6 · camada×dataq 5 · camada×outro 4 · outro×outro 4 · camada×camada 3) | 1 (camada) | 11 (outro 6 · dataq 5) |
| 375×812 | 0 | 0 | 17 (dataq×outro 6 · outro×outro 4 · camada×camada 3 · camada×outro 2 · camada×dataq 2) | 2 (camada) | 11 (outro 6 · dataq 5) |

- **Correto:** nenhum par de textos realmente sobreposto e nenhum texto embaixo de botão nas 48 telas.
- **Risco · colados** (leem-se juntos). A 800×1280: "1000" ~ "1030" (camada×camada) · "total 3060 com tamponamento · 3 módulos" ~ "1200" e ~ "970" (camada×outro) · "820" ~ "1170" e "pedra 1 · 2735" ~ "870" (camada×dataq) · "cuba 500 × 400" ~ "fundo 100 · frente 106" (outro×outro).
- **Risco · riscados:** "900" e "1030" da camada a 800×1280; "cuba" e "fundo/frente" (outro) a 1366 e 1280.
- **Erro · texto miúdo:** os textos que não são da camada 📐 encolhem com o desenho. Cozinha a 800×1280: "Parede 3600"/"Parede 2700" 6,2 px · "820" 6,6 · "865" 6,2 · "pedra 1 · 2735" 5,2 (dataq) · "total 3060/1830 com tamponamento" 5,7 · "← 1255", "980 →", "cuba 500 × 400" 4,7 · "fundo 100 · frente 106" 4,3 (outro). A 430: 3,8 a 5,9 px. A 375: 3,3 a 5,1 px. A 1366: nenhum. Camada 📐: 0.
- Prints (moldura roxa = colado, azul = riscado): `desenho2d_ponta/cozinha_camada_ligada_nada_<largura>.jpg`.

### O que sobra, por dono
| Dono | Sobra |
|---|---|
| Claude 7 (barras e abas) | abas do painel (erro em PT e ES, risco em EN) · cabeçalho da Lista de corte em 375/430 (erro) · 2 rótulos em 3 linhas · barra da parede com "mm" sozinho · textos sem tradução |
| Claude 3 (camada 📐) | colados camada×camada (3 a 7 por largura) · riscados "900" e "1030" |
| Claude 6 (data-q) | 5 textos miúdos a 800 e abaixo ("Parede 3600/2700", "820", "865", "pedra 1 · 2735") · colados com a camada (2 a 5) |
| Sem dono | 6 textos miúdos (totais roxos, cuba, setas, fundo/frente) · riscados de 1366/1280 · colados outro×outro |

## Não foi possível verificar
- **rgqk (menu rápido da régua):** tentei com uma régua escolhida (`RG.sel={mi:0,path:'r'}` + `rgQuickOpen`) e o quadro abriu vazio nas 5 larguras. Não medido; precisa do caminho real de toque na régua.
- **Nome de cliente comprido no título do topo:** no editor o título é fixo, "Editor de Móveis · Tipo: Base/Superior" (o código só troca o "Tipo"); o nome do cliente não aparece nessa barra. Não se aplica ao `editor.html`; se aparece no cabeçalho do app nativo, não medi.
- O caso que o f0c38f63 corrige (cota embaixo dos botões 🔓🗑🧮), como dito acima.
- Só a parede do fundo vista de frente (não medi esquerda/direita, Planta, módulo com muitas divisões).
- "Colado" e "riscado" usam a caixa do texto: texto em pé pode dar falso alarme; "riscado" só olha `<line>`; a sonda conta textos que ficam atrás do desenho do módulo.
- Alinhamento da barra de baixo, zoom de fonte do sistema, tablet de verdade.
