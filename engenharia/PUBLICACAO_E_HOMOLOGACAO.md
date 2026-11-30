# Publicação e homologação (30/11/2026)

> **Só com o "sim" do Adauto para aquela versão e plataforma** (`CLAUDE.md` §7). Testar não é publicar. A trava `.github/scripts/trava_publicacao.py` derruba qualquer workflow que publique fora do modo certo; nunca contornar.

## 1. Homologação (antes de pedir o "sim")
1. **SHA candidato congelado** no ramo de integração. Ninguém commita nele até o fim.
2. **Checagens rápidas:**
   - `<script>` equilibrado;
   - `node --check` de cada script;
   - Swift: recuo das strings `#"""`, comentários `/* */` fechados e chaves fora das strings;
   - nomes de teste únicos;
   - nenhuma marca de conflito.
3. **Bateria completa no Chromium** (Code 1), em 1366×768 e 430×900×3:
   `python3 -B tools/bateria_editor.py --cdp http://127.0.0.1:<porta> --swift ios/ArquemestreTests/EditorWebKitTests.swift --url "http://127.0.0.1:<porta>/editor.html?lang=pt" --janela <J> --saida <pasta>`
   - O navegador precisa estar ABERTO NO EDITOR, e o `tools/swift_expr.py` junto com o `bateria_editor.py`.
   - Falha que só aparece com duas baterias juntas: repetir o teste sozinho e registrar.
4. **Sondas** (Code 1): geometria (`tools/sondas/geometria_3d_code1.js`), cruzamento do catálogo, projetos antigos do publicado, troca de parede, desempenho (abrir, draw, panel) e o fluxo real de toque.
5. **CI:** `ios.yml` (iPhone, iPad e 375), `android.yml` em modo teste, `windows.yml` em modo teste + `windows-bateria.yml`, e as 3 atualizações por cima: `android-atualizacao.yml`, `ios-atualizacao.yml` e `windows-atualizacao.yml`, com o "anterior" = a versão publicada.
6. **Parecer escrito do Code 1:** implementado; testado na bateria (Chromium); testado em aparelho real (normalmente NENHUM); pendente; não verificado.

## 2. Publicar (com o "sim")
| Plataforma | Workflow | Entradas |
|---|---|---|
| Android (site) | `android.yml` | `modo=publicar`, `confirmar=PUBLICAR <sha7>` |
| Windows | `windows.yml` | `modo=publicar`, `confirmar=PUBLICAR <sha7>` |
| iOS TestFlight | `ios.yml` | `testflight=true`, `testado_em=<SHA de 40 letras de um iOS CI que passou inteiro>` (os testes não rodam de novo) |
| iOS App Store | `asc-enviar.yml` | `versao`, `novidades`; `enviar=true` **só com o "sim"**; `tirar`/`liberar` conforme o caso |

- O texto de novidades sai de `.github/novidades.txt`: sem citar Android, Play, APK ou beta (`CLAUDE.md` §10).

## 3. Estado em 30/11
- **Android:** apk-730, 733, 736, 738 e o último, que é o app do `baff3d3e`.
- **Windows:** win-195, 198, 201, 203 e o último, que é o `baff3d3e`.
- **iOS:** na loja, o `ee6c0903`.
  - O 3.0.15 vai do `7d388ea9` (o app do `baff3d3e` + expectativas de teste), com `testado_em=7d388ea9…`.
  - O iOS CI desse SHA (run 731) estava NA FILA às 00:29 UTC. Conferir se terminou verde antes de qualquer envio.
- **Ramo de integração** `claude/etapa-3-planta` @ `7d388ea9`: não commitar até o envio do iOS terminar.
