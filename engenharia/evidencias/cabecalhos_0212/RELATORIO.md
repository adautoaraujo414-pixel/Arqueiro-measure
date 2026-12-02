# Varredura dos cabeçalhos e barras (02/12/2026) — Claude 8, para o Claude 7 corrigir

Pedido do Adauto: "cabeçalho com nomes escondidos, não compactados; nomes em cima de nomes atrapalhando o visual".
Só medição: nada do app foi alterado. Base: `claude/etapa-4-integracao` @ 94d88cc.

- Sonda: `tools/sondas/cabecalhos_sonda.js` · roteiro: `tools/sondas/cabecalhos_varredura.py` · dados: `achados_tudo.json`.
- Cena: cozinha de exemplo (`demoScene`). Chromium com a ponte de teste, **não é o tablet**. Prints em densidade 2.
- Larguras: 1366×768, 1280×800, 800×1280, 430×900, 375×812. Print: `<tela>_<largura>.png`.

## Achados
| Tela | Largura | Achado | Classe | Print |
|---|---|---|---|---|
| Abas do painel (`#tabs`) | todas | **Nome em cima de nome.** Cada aba encolhe até 64 px (`min-width:64px`, `flex:0 1 auto`, `white-space:nowrap`, `overflow:visible`), mas "Tamponamentos" mede 94 px e "Eletrodomésticos" 98 px: passam 15 e 17 px de cada lado e colam em "Internos"/"Fundos" e "Pedra"/"Ripado". Na tela lê-se "InternosTamponamentosFundos" e "Pedra EletrodomésticosRipado" | **erro** | `abas_roladas_ate_o_fim_430.png`, `abas_*.png` |
| Abas do painel | todas | A fileira rola de lado: 6 das 11 abas ficam fora da vista ao abrir (Internos, Tamponamentos, Fundos, Pedra, Eletrodomésticos, Ripado). Em 430 "Internos" fica cortada na borda | risco ("nomes escondidos") | `abas_430x900.png` |
| Lista de corte · cabeçalho (`#cutm`) | 375×812 | Título "Lista de corte" em 3 linhas; "Imprimir / PDF" em 3 linhas e o texto passa da borda do botão; "Lista em CSV" em 4 linhas; "Enviar projeto" em 3 linhas. Título + 3 botões + ✕ na mesma linha | **erro** | `corte_375x812.png` |
| Lista de corte · cabeçalho | 430×900 | Título em 3 linhas; "Imprimir / PDF" em 3 linhas | **erro** | `corte_430x900.png` |
| Clientes e projetos (`#clm`) | todas | Botão "🎥 Gravar / escolher vídeo" em 3 linhas | risco | `clientes_*.png` |
| Ajustes (`#stdm`) | 430×900 | Rótulo "Altura · pé-direito (mm)" em 3 linhas | risco | `ajustes_430x900.png` |
| Barra da parede ("Parede do fundo · 3600 × 2700 mm") | 430, 800 | Título em 2 linhas (não chega a 3; visto no print) | correto, anotar | `vistas_parede_430x900.png` |

## Sem achado (medidas e conferidas)
| Tela | Larguras | Rótulos medidos |
|---|---|---|
| Topo do editor (título + Cliente/Trena/Ajustes/Desfazer/Refazer/3D/Lista/ArqueCut/Valores/Cliente 3D/Nota/Ajuda/Pronto/Fechar), sem e com módulo escolhido | as 5 | 16 a 29 |
| Vistas + barra da parede | as 5 | 10 |
| Barra de baixo (Vários/Perspectiva/…/Medir/Planta/+/−) | as 5 | 11 |
| Cabeçalho do 3D (linha de botões) | as 5 | 15 |
| Lista de corte | 1366, 1280, 800 | 64 a 100 |
| Produção · prévia | as 5 | 37 a 40 |
| Produzir em quantidade | as 5 | 13 |
| Valores | as 5 | 28 a 64 |
| Ajustes | 1366, 1280, 800, 375 | 26 a 55 |
| ArqueCut avulso | as 5 | 17 |
| Trena (quadro da leitura) | as 5 | 9 |
| vmenu (menu do vão) | as 5 | 16 |

## Não foi possível verificar
- **rgqk** (menu rápido da régua): abriu vazio na cena de exemplo (precisa de uma régua escolhida). Não medido.
- **3D, linha "Toque:"**: medi a linha de botões; não conferi em separado o texto "Toque:".
- Estados que não montei: projeto com nome de cliente comprido no título, zoom de fonte do sistema, outro idioma (EN/ES), tablet de verdade.
- No topo do editor a sonda **não** achou nome sobre nome nem nome escondido em nenhuma das 5 larguras. Se o Adauto viu isso no topo, é em estado que não reproduzi.

## O que a sonda mede
texto × texto sobreposto · texto cortado (não cabe e some) · abreviado (reticências) · rótulo coberto por outro elemento · fora da tela · fileira que rola (nomes fora da vista / cortados na borda) · texto que passa da borda do próprio botão/aba · rótulo ou título em 3+ linhas · nome com `display:none` em botão visível.

---

# Parte 2 · textos do desenho 2D (pedido do Chefe, 02/12)

Medido na ponta da integração depois das correções do Claude 6 (cotas data-q × botões) e do Claude 3 (camada 📐): ramo sobre `b1715fd`.
- Sonda: `tools/sondas/desenho2d_sonda.js` · roteiro: `tools/sondas/desenho2d_varredura.py` · dados e prints: `desenho2d/` (`achados_desenho2d.json`).
- 6 larguras (1366×768, 1280×800, 1024×1366, 800×1280, 430×900, 375×812) × 2 cenas (cozinha de exemplo, 1 módulo) × camada 📐 ligada/desligada × nada/1 módulo escolhido = 48 telas.
- Dono: **camada** = texto dentro de `#cotas2` (Claude 3) · **dataq** = `data-q` ou dentro de `[data-cota]` (Claude 6) · **outro** = resto do desenho (totais roxos, "cuba", "fundo/frente", setas ← →), sem dono definido.
- No print: moldura vermelha = par sobreposto · laranja = embaixo de botão · roxa = colado · azul = riscado por linha.

## O que sobra, por largura (soma das 8 telas de cada largura)
| Largura | Texto × texto sobreposto | Texto embaixo de botão | Colados (menos de 3 px) | Riscados por linha de outra cota | Textos com menos de 9 px (cozinha) |
|---|---|---|---|---|---|
| 1366×768 | 0 | 0 | 15 (camada×camada 7 · dataq×outro 6 · camada×dataq 2) | 13 (outro 10 · camada 2 · dataq 1) | 0 |
| 1280×800 | 0 | 0 | 19 (camada×camada 7 · dataq×outro 6 · outro×outro 4 · camada×dataq 2) | 13 (outro 10 · camada 2 · dataq 1) | 1 |
| 1024×1366 | 0 | 0 | 24 (camada×camada 7 · dataq×outro 6 · camada×dataq 4 · outro×outro 4 · camada×outro 3) | 7 (camada 4 · outro 2 · dataq 1) | 7 |
| 800×1280 | 0 | 0 | 24 (camada×outro 7 · dataq×outro 6 · camada×dataq 4 · outro×outro 4 · camada×camada 3) | 3 (camada 3) | 11 |
| 430×900 | 0 | 0 | 20 (dataq×outro 6 · camada×outro 4 · outro×outro 4 · camada×dataq 3 · camada×camada 3) | 1 (camada 1) | 11 |
| 375×812 | 0 | 0 | 17 (dataq×outro 6 · outro×outro 4 · camada×camada 3 · camada×outro 2 · camada×dataq 2) | 2 (camada 2) | 11 |

## Leitura
- **Correto (resolvido):** nenhum par de textos realmente sobreposto e nenhum texto embaixo de botão, nas 48 telas.
- **Risco · colados:** textos que não se cruzam mas ficam a menos de 3 px e leem-se juntos. Exemplos na cozinha a 800×1280: "1000" ~ "1030" (camada × camada) · "total 3060 com tamponamento · 3 módulos" ~ "1200" e ~ "970" (camada × outro) · "820" ~ "1170" (camada × dataq) · "pedra 1 · 2735" ~ "870" (camada × dataq) · "cuba 500 × 400" ~ "fundo 100 · frente 106" (outro × outro).
- **Risco · riscados:** linha de outra cota atravessando o miolo do texto: "900" e "1030" (camada) a 800×1280; "cuba 500 × 400" e "fundo 100 · frente 106" (outro) a 1366 e 1280.
- **Erro · texto miúdo (menos de 9 px na tela):** os textos que NÃO são da camada 📐 encolhem junto com o desenho. Na cozinha a 800×1280: "Parede 3600"/"Parede 2700" 6,2 px · "820" 6,6 px · "865" 6,2 px · "pedra 1 · 2735" 5,2 px (dataq) · "total 3060/1830 com tamponamento" 5,7 px · "← 1255", "980 →", "cuba 500 × 400" 4,7 px · "fundo 100 · frente 106" 4,3 px (outro). A 430: de 3,8 a 5,9 px. A 375: de 3,3 a 5,1 px. A 1366 nenhum. Os números da camada 📐 não entram aqui (mantêm o tamanho).
  - Por dono: **dataq (Claude 6)** 5 textos miúdos · **outro (sem dono)** 6 · **camada (Claude 3)** 0.

## Não verificado
- Só a parede do fundo, vista de frente; não medi parede esquerda/direita, Planta, nem módulo com muitas divisões.
- "Colado" e "riscado" usam a caixa do texto; texto em pé (girado) tem a caixa maior que as letras, então pode haver falso alarme nesses.
- Alguns textos "outro" (cuba, fundo/frente, pedra) ficam atrás do desenho do módulo e não se veem; a sonda conta mesmo assim.
