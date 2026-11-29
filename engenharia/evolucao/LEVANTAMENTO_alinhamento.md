# Levantamento · P05 Alinhamento inteligente e movimentação (Claude 6, 28/11/2026)

Fase 0, sem mexer em código. Base: `origin/claude/evolucao-pro-integracao` @ `0ee1024`.
Arquivo: `app/src/main/assets/editor.html` (16 678 linhas, 205 `<script` / 205 `</script>`). Linhas abaixo são desse commit.

> Obs.: na tabela do `CONTROLE_EVOLUCAO_PRO.md` o P05 está com "Claude 3". Pelo pedido do Chefe, o P05 (e 7.4/7.9 depois do P01) ficou comigo (Claude 6). O Chefe ajusta a tabela.

## 1. O que já existe

### 1.1 Ímã B (canto entre paredes) e chave 🧲
| O quê | Onde | Observação |
|---|---|---|
| `window.CANTO_IMA_ARRASTO` (padrão `true`) | 13355 | versão B: encosto no canto só no arrasto manual (`window.__arrasto`, ≤ 4 s) |
| Aplicação no soltar (`pointerup`, `GES`) | 13358–13377 | `nasceu=false` quando o arrasto é da pessoa e o ímã está ligado; senão vira sugestão (`libSugere`) |
| `window.imaOn()` = `!(PR.ima===0)` | 13952 | chave única, guardada em `PR.ima` (`prSave`) |
| `LVSNAP` (getter → `imaOn`) | 13953 | desliga o `imanta` dos móveis livres |
| Botões nos Ajustes (`stdHtml`, `data-ima`) | 14005–14006 | texto: "Ímã (encaixe automático no 3D e na Planta)" |

### 1.2 Arrasto 2D do módulo
| O quê | Onde |
|---|---|
| Início `drag={t:'m',p,m:cópia}` | 1615 |
| Movimento (zona morta 6 px por eixo, `DAX`), `confine`, `noInside` | 1638 |
| Ímã 2D `snapMod(m,k,what)`: paredes (com folga `fgv`), janelas/portas `S.fr`, pedras, laterais dos vizinhos (com `lt/rt`), chão, topo da pedra (`S.stT`), teto | 1555–1566 |
| Camadas do `snapMod`: aéreo empilhado (`RG.snapTo`, 11747) e topo do aéreo alinhado (`topVis`, 11751–11753) | 11747, 11751 |
| **Linhas-guia** verdes do ímã (`SN.t/l/r/c`) | 1470 |
| **Distâncias vivas** no arrasto: `modGaps(m)` (vizinho/parede E e D, pedra, teto) + cotas `ml/mr/mt/mb/mp` | 1476–1479, 9698 |
| Colisão / sobreposição: `confine` (1496), `noOverlap` (1551), `noInside` (9320), `modHit` (9318), LIB-COMP (`lvok`) | |
| Cancelar por 2º dedo (volta `drag.m`, `hs.pop`) | 1589, 1626 |
| Travado (`m.lock`) não anda | 1638 |

**Achado:** o `snapMod` do 2D **não olha o `imaOn()`**. Com 🧲 desligado o 2D continua grudando (paredes, vizinhos, pedra, chão, teto). Os Ajustes dizem "no 3D e na Planta", então hoje não existe "movimentação livre com ímã desligado" no 2D. Classificação: **risco identificado / falta** (não é erro de regra aprovada; a frase dos Ajustes já limita a 3D e Planta).

### 1.3 Arrasto 3D
| O quê | Onde |
|---|---|
| Módulo de parede: `MDRG` (segurar e arrastar), `solve2`, `stoneLim`, `stLimX`, `noInside` | 4594, 4655–4660 |
| Ímã 3D de parede `mvSnap(m,nx,nb)`: paredes, laterais e alinhamento com vizinhos, pedra, chão, "mesma altura", "topo alinhado", teto; raio 45 mm | 4620–4624 |
| Rótulo vivo `MDRG.lab` ("da esquerda N · encostou… · do chão N · …") | 4659 |
| Móvel livre: `imanta` (13820), `lvTenta` (13839), `lvGira`, `lvSolta`; arrasto no chão (FASE3 LV-3D-ARRASTO) | 13820–13842, 14629–14640 |
| Barra "✥ Mover no 3D": X/Z (livre) ou "Da parede" (de parede), mostra o estado do ímã | 13981–13999 |

**Achados:** `mvSnap` **não olha o `imaOn()`** e, sem alvo perto, **arredonda a 5 mm** (`Math.round(nx/5)*5`). Ou seja, no 3D de parede não há passo de 1 mm nem arrasto sem ímã. Também usado em 7059 (troca de parede pela Planta).

### 1.4 Posição por número
| O quê | Onde |
|---|---|
| Campos `x` (Da esquerda) e `b` (Do chão), `r`/`t` (até a direita / teto) via `val()` | 2011, 3164 |
| Item 38: distância digitada pergunta "Mover o módulo" × "Redimensionar" | 16545–16554 |
| Barra 3D: X/Z, "Da parede" (`setv('x',…)`) | 13988–13989 |
| Teclas de seta: **não existe** (`ArrowLeft/ArrowUp` não aparecem) | — |
| Botões de passo (◀ ▶ ▲ ▼): só no espelho da porta de correr (`mv|±10`) | 9975 |

### 1.5 Alinhar / centralizar que já existem (outros objetos)
- Móveis soltos (sofá etc.): `mobAct` com "⬆ Encostar na parede", "◎ Centro da sala", "⇤ Alinhar à esquerda", "Alinhar à direita ⇥" (5891–5899).
- Rack/prateleira suspensa no painel: "⇔ Centralizar" (9249–9283).
- Espelho na folha: "⊕ Centralizar", "↔ … na largura", "↕ … na altura" (9974).
- Prateleiras do vão: quantidade (`data-shn`) = espaço igual (2599); arrastar prateleira (`data-ish`, 8989–8992; `drag.t==='s'` 1645). Não há "alinhar prateleira com a do vizinho".
- Medir 2D: `med2Snap` (9059) — é do Claude 4, só leitura.

### 1.6 Histórico
- `snap()` (361): pilha `hs` do módulo (usada pelo "volta" de gestos cancelados com `hs.pop()`).
- Desfazer/refazer de verdade: `HIST/FUT`, `histTick()` (365, chamado no `draw()` 1406), `histGo` (369), botões `#und/#red`. Guarda o projeto inteiro (`snapState`/`loadState`, 2852–2853). Mudanças em menos de 700 ms se juntam num passo.

## 2. Reaproveitar (sem duplicar)
1. **Chave do ímã:** `imaOn()` / `PR.ima`. Nenhuma chave nova; só estender o efeito ao 2D e ao `mvSnap`.
2. **Linhas-guia:** o `SN` + desenho da 1470. Estender com guias de alinhamento (topo/base/centro dos vizinhos), sem segundo desenho.
3. **Distâncias vivas:** `modGaps` + cotas `ml/mr/mt/mb/mp` (2D) e `MDRG.lab` (3D). Já funcionam; só conferir e cobrir com teste.
4. **Colisão/aviso:** `confine`, `noInside`, `modHit`, `lvok` (LIB-COMP). Alinhar que causa sobreposição usa o mesmo aviso e a mesma confirmação.
5. **Desfazer:** `HIST/histTick` (um passo por ação; prévia não grava).
6. **Seleção múltipla:** a do Claude 3 (7.1) será a entrada. Até lá, alinhar age no módulo escolhido (`S.m`) em relação a uma referência que a pessoa toca.

## 3. O que falta (proposta, tudo opcional; nada se move sozinho)
| # | Função | Proposta mínima | Depende |
|---|---|---|---|
| a | Movimentação livre com 🧲 desligado | `snapMod` (2D) e `mvSnap` (3D) respeitam `imaOn()`; sem ímã, anda 1 mm. Texto dos Ajustes passa a dizer "2D, 3D e Planta". **Muda comportamento hoje existente com ímã desligado** → pedir OK | Chefe/Adauto |
| b | Passo fino 1 mm | botões ◀ ▶ ▲ ▼ (1 mm; segurar = 10 mm) e setas do teclado (Shift = 10 mm) no módulo escolhido; um passo de desfazer por toque; respeita `m.lock` e colisão (aviso, não bloqueia — LIB-COMP) | — |
| c | Linhas-guia de alinhamento | durante o arrasto, guia pontilhada quando topo/base/centro/laterais batem com vizinho (só desenha; o ímã só puxa se ligado) | a |
| d | Alinhar topo/base/centro/E/D/frente/fundo | painel "Alinhar" do escolhido com referência (vizinho tocado, ou a seleção múltipla do Claude 3); prévia (fantasma + "anda N mm") e Confirmar/Cancelar; só o escolhido anda | 7.1 (para vários) |
| e | Alinhar com paredes, piso e teto | mesma tela, referência = parede E/D, piso, teto (com folgas `fgv/fgh`), pedra | — |
| f | Alinhar prateleiras | "Alinhar com a prateleira do vizinho": copia a altura (mm) de uma prateleira do módulo ao lado, com prévia; só a prateleira escolhida muda | `partsOf` (conferir medida) |
| g | Distâncias em tempo real | já existe (2D `modGaps`, 3D `MDRG.lab`); só teste de cobertura e incluir distância ao vizinho de cima/baixo se faltar | — |
| h | 7.4 distribuir / 7.9 coordenadas X/Y/Z | depois do P01 validado | P01 |

## 4. Perguntas para o Chefe antes de implementar
1. (a) Posso fazer o ímã desligado valer também no 2D e no 3D de parede (hoje só livre/Planta)? Com ímã **ligado** nada muda.
2. Frente/fundo: no 2D a frente é o plano da parede; "alinhar pela frente/fundo" vale pra módulos com profundidade diferente (afastar da parede, `m.zo`) e livres. Confirmar que é isso.
3. Interface da seleção múltipla: combino com o Claude 3 que eu leio uma lista de ids D23 (`uid`) dela, ex. `window.SELM_ids()`.

## 5. Ordem que proponho
b (passo 1 mm) → e (paredes/piso/teto) → d (alinhar com 1 referência) → c (guias) → f (prateleiras) → a (se aprovado) → d com seleção múltipla → 7.4/7.9 depois do P01.
