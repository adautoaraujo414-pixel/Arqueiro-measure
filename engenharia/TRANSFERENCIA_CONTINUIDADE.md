# Transferência e continuidade (estado em 30/11/2026, ~01:30 UTC)

Para outra conta ou sessão continuar do último estado comprovado. **Leia antes:** `CLAUDE.md` (§0–§15), `engenharia/HISTORICO_ERROS.md`, `engenharia/DECISOES_TECNICAS.md`, `engenharia/REGRAS_MARCENARIA.md`, `engenharia/CONTROLE_EVOLUCAO_PRO.md` e `.github/novidades.txt`.
O documento anterior (`TRANSFERENCIA_DNA_ARQUEMESTRE.md`, 18/11) continua válido para o que não mudou.
Este repositório é **público**: aqui não há senha, token, dado de cliente nem preço combinado.

## 1. Estado das versões
| Plataforma | O que está publicado | De onde |
|---|---|---|
| Android (site) | apk-730, apk-733, apk-736, apk-738 e o último, publicados em 29/11; **o último é o app do `baff3d3e`** | `android.yml` modo publicar |
| Windows | win-195, win-198, win-201, win-203 e o último; **o último é o `baff3d3e`** | `windows.yml` modo publicar |
| iOS (App Store) | `ee6c0903` | — |
| iOS 3.0.15 (a enviar) | `7d388ea9` = app do `baff3d3e` + expectativas de teste | envio agendado: `ios.yml` com testflight + `testado_em=7d388ea9…` |

- **Ramo de integração:** `claude/etapa-3-planta` @ `7d388ea9`. **Não commitar nele** enquanto o envio do iOS usa `testado_em=7d388ea9`.
- **iOS CI do `7d388ea9`:** run 731, que em 30/11 00:29 estava na FILA (queued). Conferir o resultado antes do envio: o `testado_em` exige execução inteira verde.
- **Runs anteriores do iOS:** 727 (`8f36f361`) e 728 (`d878e185`) terminaram com falha; 729 (`700545fb`) e 730 (`baff3d3e`) estavam rodando nessa hora.

## 2. Pedidos do Adauto desta rodada (28–30/11)
- **Movimentar (MOV3D)** em toda peça, módulo e objeto, com 6 campos de 0,1 mm, setas (gizmo), ↶/↷ e avisos sem trava. A marca `mv3Livre` só vale enquanto a posição está fora; z volta ao automático (`mv3ZoAuto`).
- **Evolução profissional** (CONTROLE_EVOLUCAO_PRO):
  - P01 medidas;
  - P02 cotas;
  - P03 direção;
  - P04 desempenho;
  - P05 alinhamento;
  - P06 avisos;
  - P07.1–7.11 (seleção múltipla, copiar/colar, espelhar, distribuir, travar, ocultar, isolar, medir, coordenadas, lote, histórico);
  - P08 ortográficas e isométrica técnica;
  - P09 corte transversal;
  - P10 explodida;
  - P13 layout das abas (aba Portas como o mockup, abas com ícone).
  - P11 (raio X) foi adiado pelo Adauto.
- **ORC-CORTE:** a divisão do orçamento por módulo segue o plano de corte; os totais são os mesmos.
- **Fundo:** 3 / 6 / 15 / 18 mm. Chapa de fundo 3 mm com preço próprio (`PR.fundo3`); sem gravar, vale o preço da chapa de fundo de hoje. O fundo em rasgo leva ao "Passar pra sobreposto", com aviso. FUNDO-TOQUE3.
- **PLANTA-TUDO:** a planta mostra toda peça vista de cima.
- **GIRAR-TODOS:** a linha "↻ Virada" em todo objeto.
- **ENGROSSO-SANDUÍCHE:** as réguas do engrosso só no tamponamento, por fora; nenhuma régua dentro do móvel.
- **MEDIDAS-CACHE:** corrige o travamento do app publicado (`482bad08`).
- **Rolagem:** o título da seção tocada fica no lugar.
- **Travamento, bugs e "padrão profissional":** auditorias de geometria e de desempenho (seção 6).

## 3. Feito e integrado (até `7d388ea9`)
- MOV3D (núcleo, tipos, ajustes, zo) e GIZMO (setas visíveis a 430).
- P01, P02a/b, P03, P04 (câmera, zoom, pinça, painel leve), P05, P06, P07.1–7.11, P08, P09, P10 e P13.
- ORC-CORTE, PLANTA-TUDO, GIRAR-TODOS, TRAVA-TODOS, FUNDO parte 2, ENGROSSO-SANDUÍCHE e CANTO-SOMBRA (porta do canto).
- Pareceres do Code 1: `d0a26119`, `a1668500`, `86d1e3f4`/`e6260829`, `482bad08` (família), `54dc48a7` (fundo), `baff3d3e` (geometria) e `700545fb` (geometria final).
- Evidências: `engenharia/evidencias/final/` no ramo `claude/etapa2-code1`, commit `1e1657ff`.

## 4. NÃO integrados (estão nos ramos)
| O quê | Agente | Ramo / SHA | Situação |
|---|---|---|---|
| Canto L nas paredes laterais (3D sem a "Lateral do canto (fim do lado)" e sem a "Porta#2"; pré-existente) | Claude 7 | `fc52e9d` | a auditar (sonda `geometria_3d_code1.js` nas 3 paredes) |
| Linha do cava nas portas retas e no móvel livre (só desenho) | Claude 5 | `claude/evo-claude5` @ `45f30cbd` | **aprovado pelo Code 1** (dados/venda iguais ao `baff3d3e`); falta integrar |
| Vãos: m.rt como fonte única, conversão com prévia, conta de sempre preservada, LED por vão; regra recuo 0 = vãos independentes × recuada = interna | Claude 3 | `claude/evo-claude3-vaos` | em andamento |
| Rolagem (título tocado fica no lugar, inclusive 2 seções seguidas) | Claude 3 | `claude/evo-claude3-rolagem` @ `650784d4` | aprovado pelo Code 1; verificar se já entrou |
| Cache do medidas (travamento) | Code 2 | `claude/medidas-cache-planta-code2` @ `b3dc265a` | aprovado pelo Code 1; conferir se entrou |
| Painel de coordenadas com cache | Claude 6 | `claude/evo-claude6-cruz` @ `d31099eb` | ganho só com o projeto parado; o cache do Code 2 substitui |
| Near do 3D (`d878e185`) | Claude 5 | — | **REVERTIDO** (`700545fb`): cortava peças com a câmera perto no tablet |

## 5. Pendentes e bugs conhecidos
- **Posição x ao trocar de parede:** pendente.
- **Gaveta:** mover uma lateral leva a caixa inteira; falta decidir se a pessoa pode mover só aquela peça.
- **Listras no tablet S9 FE (GPU Mali):** sem causa comprovada; o Adauto diz que parece corrigido no `baff3d3e`. O Claude 5 tem um gancho de depth de 16 bits para comparar imagem.
- **3D do iPad mais lento:** não reproduzido no aparelho. No Chromium 1024×2, cada abertura levava ~420 ms no publicado anterior e ~740–840 ms no `482bad08`; causa não isolada.
- **Abrir projeto:** continua ~2× o publicado anterior mesmo com o MEDIDAS-CACHE (demo: 427–460 ms → 814–984 ms). Sobram o `draw` e o `panel` (mais chamadas e mais wrappers).
- **Fase "trocar fundo" no tablet:** tarefa de ~3 s, PRÉ-EXISTENTE (já no publicado anterior); não isolada.
- **testNadaDeEnfeite3D…B1:** falha intermitente: "✕" dentro do botão "🔓 Travar" do quadro de porta/janela no 3D, conforme o sorteio do catálogo. Está no publicado `482bad08`. É do Claude 7 (TRAVA-TODOS) confirmar se é botão vazio ou teste errado.
- **Testes instáveis por carga** (passam sozinhos; investigados): testDepuradorDeEmbutirNasDuasMontagens (430, animação), testFornoDaTorrePorVaos (430), testDesempenhoArrastarNo2D… (raro) e testMOVEELETRO_TocarDeNovo….
- **P13:** botões que dão "nada" no teste "faz o anunciado" da aba Portas (est/eqm/eqgo/sv/estdq): explicar no teste ou corrigir (Claude 7).
- **Decisões abertas do Adauto:**
  - planta com ou sem tamponamento (risco CRUZA-PROJETO);
  - Isométrica;
  - CRUZA-3D-ID: identidade da gaveta interna e do aparador da sapateira no 3D.

## 5b. Pedidos do Adauto ainda NÃO feitos
- **Vãos inteligentes completos** (Claude 3 lidera; o Claude 7 faz o menu VAOS-MENU):
  - regra recuo 0 = vãos independentes × recuada = vão inteiro (interna), na horizontal e na vertical, com as combinações;
  - 2 toques por vão;
  - LED por vão;
  - conversão com prévia, preservando a conta de sempre.
- **Posição x ao trocar de parede:** o wingStart 5→600 não volta; adiado pelo Chefe.
- **Gaveta:** mover uma lateral sozinha (hoje leva a caixa inteira).
- **Editor por vãos:** unificar a conta frente/basculante. É decisão do Adauto.
- **Listras no tablet** (S9 FE, Mali): sem causa comprovada; o Adauto diz que parece corrigido no baff3d3e.

## 6. Auditorias do Code 1 (onde estão e o que mediram)
- **Geometria** (`tools/sondas/geometria_3d_code1.js`, catálogo × 3 paredes = 414), no `700545fb` e no `baff3d3e`:
  - peça entrando em outra: 0 (com controle positivo);
  - régua no vão: só a grade do porta-tempero (correto);
  - corte × 3D: só o canto L lateral (pré-existente).
- **Desempenho e travamento** (sondas no scratchpad do Code 1; números em `HISTORICO_ERROS` e nas mensagens ao Chefe):
  - a causa era o `medidas()` chamado 169× ao abrir a demo e o `cutGroups` 56×;
  - depois do cache: `medidas` 29× e `cutGroups` 0;
  - nenhum vazamento de memória e nenhum erro de console;
  - toque < 100 ms.
- **Fundo:** rasgo sem efeito e 3 mm sem chapa própria. Os dois estão corrigidos no `54dc48a7`.

## 7. Regras de fabricação (resumo; a fonte é `REGRAS_MARCENARIA.md`)
- Medida de peça em cm e mm, sem décimo; o décimo vira folga; a peça nunca fica maior que o desenho.
- Tamponamento de 30 mm = face de 15 + réguas de engrosso de 80, sempre por fora (sanduíche entre a face e a lateral).
- Fundo sobreposto (padrão) ou em rasgo (tipo antigo). Espessura do fundo: 3 / 6 / 15 / 18 mm; o de 15 ou mais vai pra chapa de MDF.
- Chapa padrão 2750 × 1840 mm. O orçamento cobra a chapa pelo uso (aproveitamento do plano).
- Rodapé da frente contínuo entre módulos novos encostados e compatíveis, até 2700 mm, cortado na junta; folga ≤ 30 mm é coberta pela peça; a base continua por módulo.
- Bases independentes por módulo; unir/separar só manual, com ↶.
- Pedestal com as pontas fechadas.

## 8. Próximas tarefas (ordem sugerida)
1. Confirmar o iOS CI do `7d388ea9` (run 731) inteiro verde. Só então o envio (TestFlight/App Store) que o Adauto autorizou. Não commitar no `claude/etapa-3-planta` antes disso.
2. Auditar e integrar o canto L lateral (Claude 7, `fc52e9d`) com a sonda de geometria nas 3 paredes.
3. Integrar o `45f30cbd` (Claude 5), a rolagem (Claude 3) e o cache do medidas (Code 2), se ainda não estão, e rodar a bateria completa (1366 e 430).
4. Vãos (Claude 3), com prévia e sem mudar projeto antigo.
5. Desempenho de abrir: reduzir as chamadas de `draw`/`panel` e os wrappers; meta ≤ 1,1 s no Chromium do CI.
6. Pendentes da seção 5 que dependem de decisão: perguntar ao Adauto de forma objetiva.
