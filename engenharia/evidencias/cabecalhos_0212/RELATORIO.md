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
