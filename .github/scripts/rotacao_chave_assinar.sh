#!/bin/bash
# PROVA DA ROTAÇÃO DE CHAVE (só teste, Chefe 05/12/2026): gera uma chave NOVA DESCARTÁVEL, o lineage (apksigner rotate) e as variantes assinadas dos APKs.
# A chave nova nasce aqui, vive só neste job (RUNNER_TEMP), nunca é commitada nem enviada como artefato. A chave ANTIGA é a do APK do site
# (app/arque-debug.keystore, já pública no repositório): é ela que está sendo trocada.
# Uso: rotacao_chave_assinar.sh <base1.apk> <base2.apk>   (os dois saem do gradle assinados com a chave antiga; base2 tem versionCode maior)
set -euo pipefail
B1=$(readlink -f "$1"); B2=$(readlink -f "$2"); REPO=$(pwd)
ROT=${ROT:-$RUNNER_TEMP/rot}; mkdir -p "$ROT"; cd "$ROT"
BT=$(ls -d "$ANDROID_SDK_ROOT"/build-tools/* | sort -V | tail -1); AS="$BT/apksigner"
echo "build-tools: $BT"; "$AS" --version || true
P=$(openssl rand -hex 16); echo "::add-mask::$P"; printf '%s' "$P" > senha.txt
keytool -genkeypair -keystore nova.jks -storetype PKCS12 -alias nova -keyalg RSA -keysize 3072 -sigalg SHA384withRSA -validity 10000 \
  -dname "CN=Arquemestre teste descartavel" -storepass "$P" -keypass "$P" >/dev/null 2>&1
OLD=(--ks "$REPO/app/arque-debug.keystore" --ks-key-alias androiddebugkey --ks-pass pass:android)
NEW=(--ks "$ROT/nova.jks" --ks-key-alias nova --ks-pass "pass:$P")
echo "== certificados (só SHA-256, dado público)"
echo -n "antiga: "; keytool -list -v -keystore "$REPO/app/arque-debug.keystore" -storepass android 2>/dev/null | grep -m1 "SHA256:" | sed 's/.*SHA256: //'
echo -n "nova:   "; keytool -list -v -keystore nova.jks -storepass "$P" 2>/dev/null | grep -m1 "SHA256:" | sed 's/.*SHA256: //'
echo "== lineage (apksigner rotate): antiga -> nova, capacidades padrão da antiga"
"$AS" rotate --out lineage.bin --old-signer "${OLD[@]}" --new-signer "${NEW[@]}"
echo "== lineage com a antiga SEM a capacidade INSTALLED_DATA (variante do teste de recusa)"
if ! "$AS" lineage --in lineage.bin --out lineage_semdados.bin --signer "${OLD[@]}" --set-installed-data false; then
  echo "(aviso) 'apksigner lineage' não aceitou; tentando pelo rotate"
  "$AS" rotate --out lineage_semdados.bin --old-signer "${OLD[@]}" --set-installed-data false --new-signer "${NEW[@]}"
fi
for L in lineage.bin lineage_semdados.bin; do echo "-- $L"; "$AS" lineage --in $L --print-certs -v 2>&1 | grep -E "Signer|SHA-256|installed|rollback|shared|permission|auth" || true; done
G=(--v1-signing-enabled true --v2-signing-enabled true --v3-signing-enabled true)
n=0
for b in "$B1" "$B2"; do n=$((n+1))
  # A: só a chave antiga (como os APKs publicados) · B: antiga em v2/v3.0 + nova com lineage; o apksigner novo põe a rotação no v3.1 (Android 13+), padrão
  # E: o mesmo, mas com --rotation-min-sdk-version 28 (a rotação vale no v3.0, Android 9+) · D / DE: como B / E, com o lineage que tira da antiga a capacidade de dados instalados
  # (F: assinar só com a nova NÃO existe: o apksigner recusa em v1, v2 e v3 quando a chave mais antiga do lineage não participa; runs 47565164130, 47565713502 e 47566256913)
  "$AS" sign "${G[@]}" --out "$ROT/A$n.apk" "${OLD[@]}" "$b"
  "$AS" sign "${G[@]}" --lineage "$ROT/lineage.bin" --out "$ROT/B$n.apk" "${OLD[@]}" --next-signer "${NEW[@]}" "$b"
  "$AS" sign "${G[@]}" --lineage "$ROT/lineage.bin" --rotation-min-sdk-version 28 --out "$ROT/E$n.apk" "${OLD[@]}" --next-signer "${NEW[@]}" "$b"
  "$AS" sign "${G[@]}" --lineage "$ROT/lineage_semdados.bin" --out "$ROT/D$n.apk" "${OLD[@]}" --next-signer "${NEW[@]}" "$b"
  "$AS" sign "${G[@]}" --lineage "$ROT/lineage_semdados.bin" --rotation-min-sdk-version 28 --out "$ROT/DE$n.apk" "${OLD[@]}" --next-signer "${NEW[@]}" "$b"
done
echo "== verificação de cada variante (esquemas e certificados)"
: > "$ROT/verificacao.txt"
for v in A1 B1 E1 D1 DE1 B2 E2; do { echo "---- $v"; "$AS" verify -v --print-certs "$ROT/$v.apk" 2>&1 | grep -E "^Verifies|Verified using|Number of signers|certificate SHA-256|minSdkVersion|lineage|WARNING|ERROR" | grep -v "in lineage certificate\|in lineage public\|in lineage key" ; } | tee -a "$ROT/verificacao.txt"; done
echo "ROT=$ROT"
