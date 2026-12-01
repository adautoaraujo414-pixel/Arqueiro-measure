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

## Ramos preservados (30/11 ~01:25 UTC, informados pelos agentes; todos no origin, nada integrado por eles)
**Claude 7:**
- `claude/etapa3-claude7-cantoL` @ `fc52e9d`: CANTOL-LADO.
  - Canto em L na parede do lado vira reto, com aviso; o projeto antigo ganha aviso + "Usar como reto" (↶).
  - testCANTOLLADO_ falha no 700545fb e passa; 61/61 dos testes de canto e parede esquerda.
  - Base 700545fb; prints em `engenharia/evidencias/cantoL_lateral/`. **Falta a bateria completa.**
- `claude/evo-claude7-vaos` @ `a105178` (WIP, base c3eb5cda): VAOS-MENU, bloco "O que vai neste vão" (14 opções pelo vaoLeafSet).
  - Retomar assim: merge do `claude/evo-claude3-vaos` @ `6da57989` (LED por vão); botão 💡 com `vaoLeafSet(m,path,'led',!n.led)`; atalho das peças livres (esperando o Claude 3); rodar testVAOSMENU_ + os testes de vãos.
- `claude/etapa3-claude7-enfeite` @ `50a4ccb`: OPB-ORFAO, o ✕ morto do quadro de porta/janela no 3D (o B1 intermitente).
- `claude/etapa3-claude7-fundo` @ `c2631e7` (761/761) e `claude/etapa3-claude7-inventario` @ `da633e4`: Fundo "a todos" (F15-JA/FORA/TRAVA/RASGO/MARQUE + EST-TRAVA).
- `claude/etapa2-claude7-msave` @ `c797340`: P13 msave no iPad (757/757).

**Claude 4:**
- `claude/eletro-porta` @ `cd68723d` (base 8f36f361): ELETRO-PORTA, contorno da porta aberta do eletro na parede lateral. testELETROPORTA passa em 1366/430/375. **Falta a bateria completa e o aparelho.**
- Entregues antes:
  - `claude/parede-troca2` @ `330498ba` (ELETRO-LATERAL);
  - `claude/churrasqueira-coifa` @ `5f0a76ca` (CHURR-COIFA; o cf80ed76 por cima NÃO integra);
  - `claude/puxador-pontos` @ `0b5ade31` (PUX-PONTOS, 761/765 com 4 pré-existentes);
  - `claude/etapa2-claude4-explodida` @ `bef27d2c`.
- NÃO integrar: `claude/p04-panel-coord` @ `b99156c2` e `claude/fundo-espessura-3toques` @ `3b554ee2` (rascunho cancelado).

**Claude 6:**
- `claude/evo-claude6-engrosso` @ `7d388ea9` (ENGROSSO-SANDUÍCHE, pronto).
- `claude/evo-claude6-pedestal` @ `473a15f6` (PEDESTAL-PONTAS, pronto).
- `claude/evo-claude6-ripa3d` @ `5f995f92` (RIPA-3D opção A).
- `claude/evo-claude6-girar` @ `54231e60`.
- `claude/evo-claude6-aviso2d` @ `da96f550` (já integrado em abfdc203).
- `claude/evo-claude6-cruz` @ `adfecf39`: só preservação, não integrar.
- Decisões pendentes:
  - RIPA-3D zoAuto +22 / rpAf mn 62 (mexer move módulo e porta de projeto antigo: precisa autorização);
  - AVISO-2D cobre só os textos ⚠.

**Code 2** (preservação confirmada; HEADs todos no remoto):
- `claude/medidas-cache-planta-code2` @ `b3dc265a` (sobre o ab729de1): MEDIDAS-CACHE.
  - A bateria do mesmo conteúdo (c134b9be) deu 760/760 em 1366 e 760/760 em 430.
  - Aprovado pelo Code 1. **Falta integrar.**
- `claude/canto-numeros-code2` @ `1a799aea`: CANTO-NUM. Já está dentro do ab729de1.
- `claude/ipad-cotas-code2` @ `b44aa5e8`: só teste (P02_Referencia no iPad).
- `claude/evo-c3-code2` @ `3d4bb0ce`: já integrado (86d1e3f4).
- Preservados, **NÃO mesclar sem revisão:**
  - `claude/preserva-wt-integ-code2` @ `f2bd6b23` (junção inacabada, com marcadores de conflito no Swift);
  - `claude/preserva-mtest-code2` @ `debae86a` (experimento não testado);
  - `claude/preserva-auditoria39-code2` @ `2424ee7d` (teste da auditoria 3.9);
  - `claude/gel-lateral-aereo` (a066054b), `claude/autonomia-code2-b` (7b0dff8e), `claude/prov-dev` (13bb4e47), `claude/pecas-livres-2d-m65ua6` (d82cdaf3).
- Próximo, se o Chefe mandar: P06 via medidas, e o P02 com edição das alturas dos espaços.

**Claude 5:**
- `claude/evo-claude5` @ `45f30cbd` (filho direto do baff3d3e): CANTO-SOMBRA-RETA, linha do cava fora das portas retas e do móvel livre; o chanfro fica; só desenho.
  - 7/7 dos testes em 1366 e iPad. Aprovado pelo Code 1 (dados e venda iguais ao baff3d3e). Print em `engenharia/evidencias/canto_sombra/`.
- Bisseção de textura/listras PARADA (o Adauto diz que o baff3d3e parece corrigido).
  - Com depth de 16 bits de verdade, apk-728/730/733/736 dão 0 px de diferença entre si.
  - "Armário entra nas gavetas" não reproduz fora do Mali.
  - Pra retomar: o projeto do vídeo, ou o mesmo projeto aberto no apk-733 × apk-736.
- O gancho de depth 16 bits (`depth16_code5.js` + `depth16_compara.py`) ficou **SÓ LOCAL** na sessão do Claude 5: o push foi bloqueado sem o OK do usuário. Não está no repositório.
- **Não mexer no near pela cena** (d878e185 revertido).

**Claude 3:**
- `claude/evo-claude3-vaos` @ `b8a68629`: VÃOS (pedido do Adauto 30/11; HISTORICO "VAOS-RT"). Conta decidida = B.
  - Inclui:
    - F1–F3: conversão com prévia (#rgcvq "Converter mesmo assim"), dividir sem recuo com vãos independentes, n.id com rgPoFollow;
    - LED por vão;
    - 2 toques no vão (⬒ no vmenu; rgQuickOpen).
  - Teste: testVAOSRT_*.
  - **Auditoria do Code 1 (30/11): REPROVADO por 1 regressão.**
    - testAjusteCorEPecaApagadaAcompanhamAPecaNoEditorPorVaos: a régua ajustada não acompanha com uma divisão nova em cima (30 × 130). Falha nas 3 larguras e passa no 45f30cbd.
    - Nada muda sozinho: catálogo + demos 140/140 iguais ao 45f30cbd, também depois de reabrir.
    - O P13 a 375 é pré-existente (Claude 7).
  - **Atualização: @ `05029d47`, regressão corrigida** (cbce4548).
    - Família: 1366 49/49 · 430 48/49 · 375 47/49.
    - **testVAOSREC falha em 430/375:** o rótulo de medida fica em cima do vão pequeno, e a decisão é do Chefe/Adauto. **Bloqueia integrar enquanto não for decidido**, porque o iOS CI do iPhone ficaria vermelho.
    - P13 a 375: pré-existente.
  - (histórico) **Falta:** corrigir a regressão; o merge do VAOS-MENU (Claude 7 @ 75256f69); a expectativa do testMenuDoVaoDoBalcaoDaCozinha (⬒, com comentário); a regra dos cenários 1 a 5; os prints/vídeo; a bateria completa.
- `claude/evo-claude3-rolagem` @ `650784d4`: rolagem (aprovada pelo Code 1).

**Sem resposta nesta rodada** (ramos conhecidos):
- (todos responderam)

## Pedido novo do Adauto (01/12/2026): Preços de produção + "Produzir em quantidade"
Especificação: `engenharia/especificacoes/producao-e-lote.md` (ramo `claude/spec-producao` @ `e6036709`).
| Parte | Dono | O quê |
|---|---|---|
| A1, A2, A4, A5 | Code 2 | Preços de produção nos Ajustes ("não cadastrado" ≠ R$ 0,00), chapa inteira, fita por metro linear, orçamento/plano |
| A3 | Claude 5 | Sequência e passadas de serra (com refilo; sem sequência = pendente/manual) |
| B1–B6 | Claude 4 | Produzir em quantidade/lote (seleção × quantidade, lista, plano do lote, valor, salvar/recalcular) |

**Auditoria do Code 1, por entrega:**
- **Contas ao centavo:**
  - A5: 2 × 280,00 + 36 × 2,00 + 12,40 m × 3,50 = **R$ 675,40**;
  - B4: 12,40 m × 40 = 496,00 m × 3,50 = **R$ 1.736,00**.
- **Nada muda sozinho:** projeto, orçamento e backup antigos abrem iguais, sem exigir os preços novos.
- **Sem linha duplicada ao recalcular;** abrir, ver ou salvar não cria cópia no 3D.
- **↶/↷** em aplicar, recalcular e editar.
- **Plano de corte bit a bit igual fora do lote** (sonda de plano: grupos, chapas, uso, posições, R$; o demoSala tem ids variáveis e é ruído conhecido).
- **No fim:** a conferência "nada ficou de fora", item por item da spec (A1–A6, B1–B6), separando o que o CI cobre (Chromium, simulador iOS, emulador Android, Windows CI) do que depende de aparelho real.
