# Status dos agentes (30/11/2026, ~01:30 UTC)

Cada agente é uma sessão do Claude Code com um papel. Quem assumir: leia `CLAUDE.md` e `engenharia/TRANSFERENCIA_CONTINUIDADE.md`, pegue o ramo da linha da tabela, rode a família de testes da área (`tools/bateria_editor.py --so '<regex>' --janela 1366x768` e `430x900x3`) e só depois mexa.

| Agente | Papel | Trabalho desta rodada | Ramo / SHA | Não integrado | Testes da área |
|---|---|---|---|---|---|
| **Chefe** | Coordena, integra, dispara o CI e a publicação com o "sim" do Adauto | Integração `claude/etapa-3-planta`; envio do iOS 3.0.15 do `7d388ea9` | `claude/etapa-3-planta` @ `7d388ea9` | — | checagens do CLAUDE.md §14; famílias por delta |
| **Code 1** | Auditor independente: parecer escrito por SHA (aprovado/reprovado com números) | Auditorias de MOV3D, P01, P05/P06, 7.10, fundo, planta, giro, travamento, rolagem, geometria final; evidências | `claude/etapa2-code1` @ `1e1657ff` (evidências e sonda) | — | `tools/sondas/geometria_3d_code1.js`, `cruzamento_catalogo_code1.js`, `troca_parede_code1.js` |
| **Code 2** | Medidas e cotas | P01 `medidas(m)` (só leitura, 8 cruzamentos), P02 cotas, P03 direção, largura na parede esquerda, TRENA-CAMPO, MEDIDAS-CACHE | `claude/evo-code2`, `claude/medidas-cache-planta-code2` @ `b3dc265a` | conferir se o `b3dc265a` entrou | `P01_|P02|P03|MEDIDASCACHE|UNIDADE|CANTONUM` |
| **Claude 3** | Edição e seleção | P07.1/7.2/7.3/7.5/7.10/7.11, P06 avisos, FUNDO parte 2, FUNDO-TOQUE3, PLANTA-TUDO, rolagem | `claude/evo-claude3-*` (rolagem @ `650784d4`; vãos em andamento em `claude/evo-claude3-vaos`) | vãos; rolagem (conferir) | `SELM|LOTE|HISTORICO|CANCELARTAMP|P06|FUNDO|SECFICA|PLANTATUDO` |
| **Claude 4** | Gizmo e desempenho de câmera | GIZMO-MOV3D (setas), P04 (câmera, zoom, pinça), 7.8 medição | `claude/etapa2-claude4*` | — | `GIZMO|CAMCONTEXTO|ZOOMCONTINUO|PINCAPV2D|MEDIR` |
| **Claude 5** | Vistas e orçamento | P08 ortográficas + ISO técnica, 7.6/7.7, P09, P10, ORC-CORTE, CANTO-SOMBRA (portas retas) | `claude/evo-claude5` @ `45f30cbd` | `45f30cbd` (aprovado pelo Code 1); near `d878e185` REVERTIDO | `P08|P09|EXPLODIDA|ORCCORTE|CANTOSOMBRA|CavaDoMovelLivre` |
| **Claude 6** | Movimento e coordenadas | MOV3D (núcleo e ajustes), P05 alinhamento, 7.4/7.9, RÉGUA-8, ENGROSSO-SANDUÍCHE, GIRAR-TODOS, TRAVA-P07 | `claude/etapa2-claude6-*`, `claude/evo-claude6-engrosso` @ `baff3d3e`, `claude/evo-claude6-cruz` @ `d31099eb` | `d31099eb` (o cache do Code 2 substitui) | `MOV3D|P05|P07|ENGROSSO|REGUA8|GIRA` |
| **Claude 7** | Layout do painel e travas | P13 (aba Portas, abas com ícone, setinhas), TAMP-INF, TRAVA-TODOS, canto L nas paredes laterais | `fc52e9d` (canto L) | canto L lateral (`fc52e9d`) | `P13|TAMPINF|TRAVA|NenhumBotao|BOTAOVAZIO` |

## Como assumir um agente
1. `git fetch origin <ramo>` e `git log --oneline <base>..<ramo>`: veja o que ainda não foi integrado.
2. Rode a família da área nas 2 larguras, e a bateria completa só no SHA candidato (~2 h).
3. Antes de mudar uma expectativa de teste: comentário com o pedido e a data (`CLAUDE.md` §6). Nunca afrouxar.
4. Mande o SHA para o Code 1 auditar (ou audite você, se for o Code 1) antes de pedir integração.
