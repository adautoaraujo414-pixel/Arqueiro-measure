# Sonda de texturas e erros, 02/12 (Claude 6). Só leitura, ponta claude/etapa-4-integracao @ 443a6f76

## Combinações
- 239 materiais do catálogo (130 lisos e 109 madeirados) × 4 móveis = **956 combinações**:
  - Balcão 2 portas;
  - Aéreo 2 portas;
  - Torre quente (forno);
  - Guarda-roupa 4 vãos (nasce em 4 módulos).
- Mais:
  - 19 pedras;
  - 16 pares frente ≠ caixote;
  - GR depois de Unir e de Dividir;
  - salvar/reabrir e Cliente 3D (1 a cada 20 materiais, nos 4 móveis).
- **Com problema: 0 erros comprovados.**

## Resultado por item
| Item | Resultado | Classificação |
|---|---|---|
| Imagens das 239 cores carregam no app (sem 404, sem imagem vazia) | 239/239 | correto |
| Arquivos `cores/*.jpg` abrem (271 arquivos, 512–1024 px) | todos | correto |
| 3D: porta e frente com a textura escolhida (`b.mid`) | 956/956 | correto |
| 3D: peça com textura de outro material | 0 | correto |
| 2D: o desenho usa a cor ou o padrão do material | 956/956 | correto |
| Lista (`cutLines`): linhas na cor com o `colId` do material | 956/956 | correto |
| Frente ≠ caixote (inclusive 2 materiais com o mesmo hex, Cinza Puro × Cinza Cristal) | porta com a textura da frente; lista certa | correto |
| Salvar/reabrir mantém `corF`/`corFId`/`cor`/`corId` | 48/48 | correto |
| Cliente 3D (`clientPayload`) leva o material | 48/48 | correto |
| GR 4 vãos: Unir e Dividir mantêm o material nos módulos | ok (3 → 4 módulos) | correto |
| Veio e escala: porta em pé com veio vertical, tampo e topo deitados, mesma escala entre vizinhos (prints) | conferido por imagem em 2 madeirados | correto (visual) |
| Erros de script (`__errs`): abrir 3D, trocar cor com o 3D aberto, abrir/fechar portas, girar câmera | 0 | correto |
| z-fighting (faces coplanares de cores diferentes), varredura de hoje cedo em 150 cenas | 0 | correto |

## Observações (não são erro)
- **Branco Nórdico (Floraplac TX), torre e GR:** o hex dele (#f4f2ee) é o mesmo do branco interno. A prateleira interna branca fica na cor certa, mas sem a textura TX. A diferença é só o relevo da textura. **Risco baixo.**
- **4 pedras sem foto no catálogo** (Branco Prime, Bege Bahia, Marrom Tabaco, Quartzo branco): aparecem na cor lisa no 2D e no 3D, como o catálogo manda. **Correto.**
- **Lateral do caixote:** com o caixote em outra cor, a lateral continua branca no 3D, no 2D e na lista. Os três mostram a mesma coisa. **Não verificado se é a regra pedida** (vidro, espelho, LED e metal também não foram cobertos nesta rodada).

## Não verificado
- Vidro, espelho, LED e puxadores metálicos (paletas PALT): fora desta rodada.
- Aparelho real: só Chromium headless, 1366×900.
