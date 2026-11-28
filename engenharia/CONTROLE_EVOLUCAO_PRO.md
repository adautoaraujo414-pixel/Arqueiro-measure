# Controle central · Evolução profissional do editor 2D/3D (pedido do Adauto, 28/11/2026)

Integração separada: `claude/evolucao-pro-integracao`. Sai da versão homologada da ETAPA 2/3.
A atualização em homologação (`claude/etapa-2-integracao`) **não espera** esta evolução e não recebe nada dela.
Nada daqui é publicado sem homologação completa e sem o "sim" do Adauto.

Regras: CLAUDE.md §0, §3, §4, §11 e §12, mais as 12 regras inegociáveis do pedido.
- Sem DXF novo.
- Motor único: `partsOf(m)` continua sendo a fonte das peças. Nada de motor paralelo.
- Toda tarefa começa por um levantamento do que já existe.

## Fase 0 · Levantamento (antes de implementar)

Cada agente levanta o que já existe na sua área, com nome de função e linha no `editor.html`. Também indica o que reaproveitar e o que falta.
Entrega: `engenharia/evolucao/LEVANTAMENTO_<area>.md`. Exemplos do que já existe:
- Vistas Isométrica/Cima/Lado.
- Medir.
- Cotas.
- Travar (lock): 281 ocorrências.
- "Só o módulo" / "Só ele no 2D".
- Ímã B.
- ⧉ Copiar.
- Engrosso/espelho de porta.

## Agentes
Code 1 (auditoria) · Code 2 (motor de medidas) · Claude 3 (seleção/edição) · Claude 4 (desempenho/experiência) · Claude 5 (visualização técnica) · **Claude 6 (alinhamento/movimentação, criado 28/11 a pedido do Adauto)** · **Claude 7 (layout e organização do painel, P13, criado 28/11)** · Chefe (coordenação/integração).

## Tabela

| # | Item | Responsável | Depende de | Andamento | Testes | Aprovação Code 1 |
|---|------|-------------|------------|-----------|--------|------------------|
| 0 | Levantamento por área | todos | — | a iniciar | — | — |
| P01 | Motor único de medidas: interface `medidas(m)` → externas, internas, livres, fabricação; sincronia 2D↔3D↔lista↔corte↔ferragens↔orçamento; mm/cm | Code 2 | 0 | a iniciar | cruzamento total (Code 1) | — |
| P02 | Cotas reais e editáveis no 2D (externas, internas, ambiente; prévia de qual peça move; sem sobreposição de números; filtros) | Code 2 | P01 (interface validada) | bloqueado | | |
| P03 | Direção de crescimento (E/D/centro; cima/baixo/centro; frente/trás/centro) com prévia | Code 2 | P01 | bloqueado | | |
| P04 | Suavidade e desempenho (zoom no ponto, câmera, arrasto, teclado, menus, troca 2D↔3D com contexto, rebuild parcial, 60 FPS); medir antes e depois em projetos P/M/G | Claude 4 | 0 | a iniciar | métricas antes/depois | |
| P05 | Alinhamento e movimentação (guias, alinhar topo/base/centro/laterais/frente/fundo, distâncias no arrasto, distribuir, coordenadas, passo de 1 mm), sempre opcional; reaproveita o ímã B | Claude 6 | 0; coordenadas e distribuir dependem de P01 | a iniciar | | |
| P06 | Liberdade total e avisos (sobreposição, colisão, fora do ambiente, maior que a chapa, interferência porta/gaveta), com local, medidas, sugestão com botão e prévia | Code 2 (detecção, via P01) + Claude 3 (UI dos avisos) | P01 | bloqueado | | |
| P07.1 | Seleção múltipla (toque e área) | Claude 3 | 0 | a iniciar | | |
| P07.2 | Copiar, colar e duplicar com ids próprios (reaproveita ⧉) | Claude 3 | 7.1 | | | |
| P07.3 | Espelhar peça e módulo (portas, dobradiças, puxadores, internos) | Claude 3 | 7.1 | | | |
| P07.4 | Distribuição uniforme com prévia | Claude 6 | P01 | | | |
| P07.5 | Bloquear e desbloquear peça e módulo (reaproveita 🔓) | Claude 3 | 0 | | | |
| P07.6 | Ocultar e mostrar sem mudar a fabricação | Claude 5 | 0 | | | |
| P07.7 | Isolar módulo (reaproveita "Só o módulo") | Claude 5 | 7.6 | | | |
| P07.8 | Medição livre 2D/3D (reaproveita Medir) | Claude 4 | 0 | | | |
| P07.9 | Coordenadas X, Y e Z com referência explícita | Claude 6 | P01 | | | |
| P07.10 | Edição em lote com prévia | Claude 3 | 7.1 + P01 | | | |
| P07.11 | Histórico completo (multi, lote, espelho, alinhar); rebuild nunca apaga o histórico | Claude 3 + Code 1 | 7.x | | | |
| P08 | Vistas ortográficas (frontal, traseira, laterais, superior, inferior), sem perspectiva, com seleção e edição | Claude 5 | 0 | a iniciar | | |
| P09 | Corte transversal (horizontal/vertical/longitudinal, plano móvel por dedo ou medida, cotas reveladas, seleção); só visualização | Claude 5 | P08 | | | |
| P10 | Vista explodida (distância controlável, nomes e medidas reais, volta imediata); só visualização | Claude 5 | 0 | | | |
| P11 | Raio X: **adiado pelo Adauto (28/11): "Deixa raio x pra depois"**. Não existe hoje (a contagem "25 ocorrências" era de "raio" de toque/canto). Fica fora desta etapa | — | — | adiado | — | — |
| P12 | Auditoria por entrega e homologação iPhone/iPad/Android/Windows, atualização por cima, projetos antigos, backups, offline e desempenho | Code 1 + Chefe | cada entrega | contínuo | | |
| P13 | Reorganizar o layout de TODAS as abas do painel igual ao mockup do Adauto (28/11): cabeçalho com 👁/⧉/⋯, abas com ícone, seções numeradas com ícone, cartões. Tudo o que está na imagem entra, inclusive Aplicar em modelo/ambiente/projeto e Salvar nos meus modelos. Não ocultar nenhum modelo de porta, puxador nem opção; nenhuma função removida. Auditoria de todos os botões | Claude 7 | — | Fase 0 | faz o anunciado + contagem de opções + prints lado a lado | |

## Ordem e paralelismo

1. Agora: os agentes **terminam a atualização em homologação**: bateria, auditoria final, homologação e relatório. Quem ficar livre começa a Fase 0.
2. Em paralelo e sem dependência:
   - Code 2: P01.
   - Claude 4: P04 e 7.8.
   - Claude 3: 7.1, 7.5, 7.2 e 7.3.
   - Claude 6: P05 (Fase 0 já).
   - Claude 5: P08, 7.6, 7.7, P10 e P09.
   - Code 1: linha de base das métricas e o cruzamento matemático atual.
3. Depois da interface do P01 validada pelo Code 1:
   - Code 2: P02, P03 e a detecção do P06.
   - Claude 3: 7.10 e a UI do P06.
   - Claude 6: 7.4 e 7.9.
4. 7.11 e a homologação completa por último. O P11 (Raio X) foi adiado pelo Adauto.

Conflitos: cada agente trabalha no seu ramo `claude/evo-<agente>`. O Chefe integra e confere o equilíbrio de `<script>` e a sintaxe. As strings `#"""` dos testes Swift precisam do recuo certo.
