# Prova da rotação da chave de assinatura do APK do site (05/12/2026)

**Só preparação e prova.** O Adauto NÃO autorizou troca definitiva, publicação nem nada irreversível. Nada foi publicado: nenhum release, ponteiro, tag, Google Play ou segredo foi tocado. A chave "nova" é descartável: nasce dentro de cada job do emulador (`keytool`), nunca foi commitada nem enviada como artefato.
Registro de engenharia (nunca em `docs/`). Sem dado de cliente: os dados de teste são o backup de referência rico do repositório + um estado de licença paga sintético.

- Ramo: `claude/rotacao-chave-prova` (a partir de `claude/leva-4` @ `f775307`).
- Workflow só de teste: `.github/workflows/android-rotacao-chave.yml` (disparo manual, matriz de API, emulador). Scripts: `.github/scripts/rotacao_chave_assinar.sh` e `rotacao_chave_emulador.sh`. A trava de publicação (`trava_publicacao.py`) roda no início de cada job e passa.
- Ferramenta: `apksigner` das build-tools 37.0.0 (runner `ubuntu-latest`), emulador `google_apis` (x86_64; API 27 só existe em x86).

## 1. Resposta curta

**versionCode de prova: 784 e 785** (acima do publicado, `apk-783`; longe de 60000/90000). Os deslocamentos 90000 e 60000 existem só nos workflows de TESTE `android-atualizacao.yml` e `windows-atualizacao.yml`; os que publicam (`android.yml`, `windows.yml`, `windows-deps.yml`) usam o número do run puro e os de teste só sobem a pasta de resultados (nenhum APK/MSI vai pra release nem pra artefato).

1. **Atualizar por cima funciona em todos os Android testados (26 a 36), partindo do apk-783 e do apk-583, sem perder nada.** 64 atualizações bem-sucedidas: logo após instalar (sem abrir o app) **0 arquivo diferente** no diretório de dados inteiro (hash de tudo, menos `cache/` e `code_cache/`); depois de abrir, `files/moveis` (projetos, preços, histórico) e `paidUntil` da licença **iguais**; app abre, 0 quedas.
2. **A rotação padrão do `apksigner` (v3.1) só vale no Android 13+.** No Android 9 a 12 o aparelho continua com a chave ANTIGA, e um APK assinado só com a antiga continua entrando por cima. Para valer a partir do Android 9 é preciso `--rotation-min-sdk-version 28` (variante E).
3. **Android 8.0/8.1 (API 26/27) nunca rotaciona:** só lê v1/v2, ignora o lineage. A chave antiga continua mandando. Tudo entra por cima, inclusive APK só com a antiga.
4. **Com a rotação valendo (E em API 28+, B em 33+), um update assinado só com a chave antiga é RECUSADO** (`INSTALL_FAILED_UPDATE_INCOMPATIBLE`) mesmo com as capacidades padrão do lineage (rollback = false): não precisa tirar capacidade nenhuma pra isso.
5. **Tirar da antiga a capacidade `INSTALLED_DATA` (variantes D/DE) BLOQUEIA a própria atualização de quem está com a chave antiga** (recusa em 33+ no D e em 28+ no DE). Não é a recusa que se quer na transição: só faz sentido num lineage posterior, quando todos já migraram.
6. O update seguinte, assinado com a nova (lineage), continua instalando. `versionCode` menor que o instalado é recusado em todos (`INSTALL_FAILED_VERSION_DOWNGRADE`); igual ao instalado reinstala (APK debug, `adb install -r`).

## 2. O que o `apksigner` NÃO deixa fazer (achado importante)

Com lineage, o `apksigner` **recusa assinar só com a chave nova** em qualquer esquema: v1 e v2 ("... signing enabled but the oldest signer in the SigningCertificateLineage is missing") e v3 puro ("targeted signer configs do not cover the SDK range for V3 support; either provide the original signer…"). Runs `47565164130`, `47565713502` e `47566256913`. Ou seja: **a chave antiga tem que assinar junto, em todo release futuro**, enquanto o lineage existir. (Não testado: com `--min-sdk-version 28` e `--rotation-min-sdk-version 28` o `apksigner` poderia aceitar a nova sozinha; fica como pendência.)
O APK do site tem `minSdk 26`: sai só com v2+v3 (v1 só importa abaixo do Android 7).

## 3. Resultado por API (partindo do apk-783 e do apk-583; a leva-4 com versionCode de prova 784, e 785 nas variantes "maior")

Variantes: **B** = rotação padrão (antiga assina v2; nova entra no v3.1, Android 13+) · **E** = B com `--rotation-min-sdk-version 28` (nova no v3.0, Android 9+) · **D/DE** = B/E com o lineage que tira da antiga o `INSTALLED_DATA` · **controle A** = só a antiga. "↻" = o certificado instalado passou a ser o novo. "Dados" abaixo: ver §1 item 1 (vale pra todas as colunas "ok").

| cenário | 26 | 27 | 28 | 29 | 30 | 31 | 32 | 33 | 34 | 35 | 36 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| B · apk-783 → leva-4 (rotação padrão do apksigner, v3.1) | ok, chave antiga | ok, chave antiga | ok, chave antiga | ok, chave antiga | ok, chave antiga | ok, chave antiga | ok, chave antiga | ok, chave nova ↻ | ok, chave nova ↻ | ok, chave nova ↻ | ok, chave nova ↻ |
| B · (a) depois: só a chave antiga, versionCode maior | ok | ok | ok | ok | ok | ok | ok | recusa (assinatura) | recusa (assinatura) | recusa (assinatura) | recusa (assinatura) |
| B · (b) depois: lineage, versionCode maior | ok | ok | ok | ok | ok | ok | ok | ok | ok | ok | ok |
| B · (c1) depois: lineage, mesmo versionCode | ok | ok | ok | ok | ok | ok | ok | ok | ok | ok | ok |
| B · (c2) depois: lineage, versionCode menor | recusa (versionCode) | recusa (versionCode) | recusa (versionCode) | recusa (versionCode) | recusa (versionCode) | recusa (versionCode) | recusa (versionCode) | recusa (versionCode) | recusa (versionCode) | recusa (versionCode) | recusa (versionCode) |
| E · apk-783 → leva-4 (rotação desde o Android 9: --rotation-min-sdk-version 28) | ok, chave antiga | ok, chave antiga | ok, chave nova ↻ | ok, chave nova ↻ | ok, chave nova ↻ | ok, chave nova ↻ | ok, chave nova ↻ | ok, chave nova ↻ | ok, chave nova ↻ | ok, chave nova ↻ | ok, chave nova ↻ |
| E · (a) depois: só a chave antiga, versionCode maior | ok | ok | recusa (assinatura) | recusa (assinatura) | recusa (assinatura) | recusa (assinatura) | recusa (assinatura) | recusa (assinatura) | recusa (assinatura) | recusa (assinatura) | recusa (assinatura) |
| E · (b) depois: lineage, versionCode maior | ok | ok | ok | ok | ok | ok | ok | ok | ok | ok | ok |
| E · (c1) depois: lineage, mesmo versionCode | ok | ok | ok | ok | ok | ok | ok | ok | ok | ok | ok |
| E · (c2) depois: lineage, versionCode menor | recusa (versionCode) | recusa (versionCode) | recusa (versionCode) | recusa (versionCode) | recusa (versionCode) | recusa (versionCode) | recusa (versionCode) | recusa (versionCode) | recusa (versionCode) | recusa (versionCode) | recusa (versionCode) |
| B · apk-583 → leva-4 | ok, chave antiga | ok, chave antiga | ok, chave antiga | ok, chave antiga | ok, chave antiga | ok, chave antiga | ok, chave antiga | ok, chave nova ↻ | ok, chave nova ↻ | ok, chave nova ↻ | ok, chave nova ↻ |
| E · apk-583 → leva-4 | ok, chave antiga | ok, chave antiga | ok, chave nova ↻ | ok, chave nova ↻ | ok, chave nova ↻ | ok, chave nova ↻ | ok, chave nova ↻ | ok, chave nova ↻ | ok, chave nova ↻ | ok, chave nova ↻ | ok, chave nova ↻ |
| D · apk-783, lineage com a antiga SEM INSTALLED_DATA (rotação padrão) | ok, chave antiga | ok, chave antiga | ok, chave antiga | ok, chave antiga | ok, chave antiga | ok, chave antiga | ok, chave antiga | recusa (assinatura) | recusa (assinatura) | recusa (assinatura) | recusa (assinatura) |
| DE · apk-783, lineage com a antiga SEM INSTALLED_DATA (desde o Android 9) | ok, chave antiga | ok, chave antiga | recusa (assinatura) | recusa (assinatura) | recusa (assinatura) | recusa (assinatura) | recusa (assinatura) | recusa (assinatura) | recusa (assinatura) | recusa (assinatura) | recusa (assinatura) |
| controle A · apk-783 → leva-4, só a chave antiga | ok, chave antiga | ok, chave antiga | ok, chave antiga | ok, chave antiga | ok, chave antiga | ok, chave antiga | ok, chave antiga | ok, chave antiga | ok, chave antiga | ok, chave antiga | ok, chave antiga |

Dados por API: **0 arquivo diferente logo após instalar em 64/64**; depois de abrir, só mudam arquivos que o próprio app reescreve ao rodar (`no_backup/androidx.work.workdb-shm/-wal`, `shared_prefs/arque.backup.xml`, `arque.cutclip.xml`, `arque.lic.xml` — medi só o `paidUntil`, que ficou igual em todas; pelo código o app regrava o `seen` (maior data já vista) ao abrir, não comparei campo a campo —, `files/profileInstalled`). Nenhum arquivo de `files/moveis`.
Obs.: no API 30 o `dumpsys` deixa de listar as "assinaturas passadas" depois do segundo update com lineage; o certificado atual continua o novo (só exibição).

## 4. O que isto significa pra segurança (honesto)

- **A rotação não apaga a exposição da chave antiga.** Quem tem `app/arque-debug.keystore` (público) ainda pode assinar um APK aceito por (a) todo aparelho que ainda não recebeu a atualização rotacionada, (b) todo Android 8.x, (c) Android 9–12 se a rotação for a padrão (B). Só os aparelhos em Android 9+ que já rotacionaram com **E** (ou 13+ com B) passam a recusar APK só com a antiga.
- A chave antiga tem que continuar disponível pra assinar os releases (ver §2), então ela precisa continuar existindo no CI. Se ela continuar no repositório público, a janela de exposição continua aberta pros que não migraram. Decisão de produto, não minha.
- Quanto antes a versão rotacionada chegar nos aparelhos, menor a janela. Quem fica sem abrir o app/atualizar fica na chave antiga.
- Mudar o `minSdk` pra 28 tiraria o Android 8 do problema (hoje ele impede a "chave nova sozinha" por causa do v2). Não testado.

## 5. Inventário de chaves (só parâmetros públicos; nada foi aberto)

| Alvo | Chave / segredo | Onde está | Parâmetros | Observação |
|---|---|---|---|---|
| **APK do site** (flavor `site`, `br.com.arque.measure`) | `app/arque-debug.keystore`, alias `androiddebugkey` | **no repositório público**, senha `android` em `app/build.gradle.kts` | PKCS12, RSA 2048, SHA384withRSA, válida até 10/03/2054; SHA-256 `46:0E:47:7C:09:B1:3B:C8:8E:A3:37:FA:7D:A9:03:DB:E9:59:D6:53:DF:67:4F:39:80:8E:13:AF:C1:88:3D:04` | **Chave PRIVADA exposta.** Assina os releases `apk-N` e o APK de teste/atualização. v2+v3. |
| **Google Play: chave de upload** (flavor `play`, mesmo applicationId) | `app/upload-key.jks.enc` (+ segredo `UPLOAD_KEY_PASSWORD`) | **no repositório público, cifrada**; a senha vem do segredo do repositório | arquivo de 4352 bytes, cabeçalho `Salted__`; `openssl enc -aes-256-cbc -pbkdf2 -iter 200000` (hash padrão do OpenSSL 3, SHA-256; sem autenticação da cifra). O AAB publicado no `apk-783` está assinado com cert RSA 4096, SHA384withRSA, válido até 2126, SHA-256 `69:F4:6D:5E:8E:10:80:4A:14:D7:9E:EE:67:50:BF:0F:E1:5E:F8:B4:79:D3:00:97:CF:C4:8E:1F:C3:F3:E1:96` | É outra chave (não é a do APK). **Força = a da senha**: o arquivo é público, então dá pra tentar senhas offline sem limite; 200 mil iterações de PBKDF2-SHA256 é abaixo do que a OWASP recomenda hoje (600 mil). Não tentei abrir. Se a senha for longa e aleatória, é razoável; se for memorizável, está fraca. Eu não consigo ver o segredo (listar segredos é bloqueado pelo proxy desta sessão). Recomendação: tirar o `.enc` do repositório público (segredo em base64) ou trocar a chave de upload (o Play permite). |
| **Google Play: assinatura de app (Play App Signing)** | chave que o Google guarda | Google (não está no repositório) | — | Não mexer. A chave de upload é substituível pelo Console do Play sem trocar a de assinatura. Não verifiquei o Console. |
| **iOS / App Store Connect** | chave de API `.p8` (`ASC_KEY_P8` / `ASC_KEY_P8_B64`, `ASC_KEY_ID`, `ASC_ISSUER_ID`, `APPLE_TEAM_ID`) | segredos do repositório | `CODE_SIGN_STYLE: Automatic`, `DEVELOPMENT_TEAM` vazio no projeto; no CI de teste `CODE_SIGNING_ALLOWED=NO`; no arquivamento `-allowProvisioningUpdates` com a chave de API: certificado de distribuição e perfis são gerenciados pela Apple (nuvem) | Nenhum `.p12`/`.mobileprovision` no repositório. Se a chave `.p8` vazar, revogar no App Store Connect. |
| **Windows** (`.exe`, `.msi`, `.zip` portátil) | — | — | **Não é assinado** (nenhum `signtool`/certificado nos workflows) | Aviso do SmartScreen pro usuário; sem chave pra rodar. |

Arquivos de chave/segredo versionados: só `app/arque-debug.keystore` e `app/upload-key.jks.enc`. Segredos usados nos workflows (nomes vistos nos arquivos): `UPLOAD_KEY_PASSWORD`, `ASC_KEY_ID`, `ASC_ISSUER_ID`, `ASC_KEY_P8`, `ASC_KEY_P8_B64`, `APPLE_TEAM_ID`.

## 6. Limites desta prova (não presumir mais do que foi medido)

- **Emulador, não aparelho real.** Imagens `google_apis` (x86_64; x86 no API 27). Fabricantes que mexem no instalador (Samsung, Xiaomi etc.) não foram testados. Android 8 real não foi testado.
- **Dados semeados por arquivo/preferência**, não criados pela interface: backup de referência rico (projetos, preços, histórico, foto) copiado pro `files/moveis` e `arque.lic` com mensalidade paga. Não foram exercitados pelo toque: criação de modelo personalizado, plano de corte, desbloqueio por senha digitada. O app rodou uma vez na versão antiga (criando o que ele cria sozinho: backup automático, WorkManager) antes da atualização.
- **O atualizador do próprio app** (baixar o APK e instalar) não foi exercitado: o teste usa `adb install -r`. A verificação de assinatura é a mesma do sistema, mas o fluxo do app (permissão de instalar, instalador do pacote) não foi coberto.
- **Flavor `play` e o AAB**: não testados (outra chave; Play App Signing).
- **Android 8 nunca "vê" a chave nova**: o que foi medido é "entra por cima", não "protege".
- O teste de queda procura `FATAL EXCEPTION` do pacote no logcat e se o processo existe; não percorre telas.
- Achado do próprio teste (não do app): no Android 13+ o diálogo de notificações impedia o app de subir depois de um `force-stop` (a tarefa do `permissioncontroller` fica na frente). O teste agora concede `POST_NOTIFICATIONS` antes de abrir. As colunas 33–36 desta tabela vêm do run corrigido.

## 7. Runs (GitHub Actions)

- **Run final, tabela acima (todas as APIs 26–36 num só run, versionCode de prova 784/785):** https://github.com/adautoaraujo414-pixel/Arqueiro-measure/actions/runs/47575578261 — 64 atualizações ok, 0 problema, mesmos resultados dos runs anteriores.
- Os runs abaixo usaram versionCode 90000+ (deslocamento copiado do `android-atualizacao.yml`); o Code 1 pediu pra não usar, o teste foi trocado pra 784/785 e os artefatos `base-apks` com versionCode alto foram apagados. O resultado não dependeu do valor.

- Matriz completa 26–36 (script antes do ajuste do diálogo): https://github.com/adautoaraujo414-pixel/Arqueiro-measure/actions/runs/47569483254
- API 27 (imagem x86): https://github.com/adautoaraujo414-pixel/Arqueiro-measure/actions/runs/47571067470
- Diagnóstico 33/36 (achou o diálogo de notificações): https://github.com/adautoaraujo414-pixel/Arqueiro-measure/actions/runs/47571204083
- **API 33–36 com o ajuste (valem estas colunas):** https://github.com/adautoaraujo414-pixel/Arqueiro-measure/actions/runs/47573744291
- Iterações do portão de assinatura (recusas do `apksigner`): `47565164130`, `47565713502`, `47566256913`; API 28 de validação: `47566785901`, `47568007767`.
