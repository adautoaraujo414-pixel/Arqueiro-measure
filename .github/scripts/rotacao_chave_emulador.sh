#!/bin/bash
# PROVA DA ROTAÇÃO DE CHAVE no emulador (só teste; Chefe 05/12/2026). Registra o que ACONTECEU em cada cenário, sem presumir o resultado.
# Entrada (variáveis): ROT = pasta com A1 A2 B1 B2 C1 C2 D1 D2 .apk (rotacao_chave_assinar.sh) · APK783 / APK583 = APKs publicados (chave antiga)
# Saída: resultado/resultado.tsv (+ dumps e hashes). Dados de teste = os do backup de referência rico (sem dado de cliente).
set -u
PKG=br.com.arque.measure; OUT=resultado; mkdir -p $OUT; TSV=$OUT/resultado.tsv; : > $TSV
adb wait-for-device; adb shell settings put global window_animation_scale 0 >/dev/null 2>&1
API=$(adb shell getprop ro.build.version.sdk | tr -d '\r'); REL=$(adb shell getprop ro.build.version.release | tr -d '\r'); echo "API $API (Android $REL)"
reg(){ printf '%s\t%s\t%s\t%s\t%s\t%s\n' "$API" "$1" "$2" "$3" "$4" "$5" | tee -a $TSV; }   # api, partiu de, cenário, instalou, dados iguais, obs
inst(){ adb install -r "$1" </dev/null 2>&1 | tr -d '\r' | grep -E "Success|Failure|Error|INSTALL_" | tail -1; }
sim(){ case "$1" in *Success*) echo sim;; *) echo "não";; esac }
vcode(){ adb shell dumpsys package $PKG </dev/null | grep -m1 versionCode | tr -s ' ' | cut -d' ' -f2 | cut -d= -f2; }
assin(){ adb shell dumpsys package $PKG </dev/null | grep -iE "versionCode|signatures|signing|lineage|certificate" | head -10 | tr -s ' ' | tr '\n' '|'; }
# o app gravou as cópias dele em Download: cada cenário parte do zero
zera(){ adb uninstall $PKG >/dev/null 2>&1; adb shell rm -rf /sdcard/Download/ArqueMeasure >/dev/null 2>&1; }
abre(){ adb shell am start -W -n $PKG/.MainActivity </dev/null >/dev/null 2>&1; sleep "${1:-12}"; }
fecha(){ adb shell am force-stop $PKG </dev/null; sleep 1; }
cat > hash.sh <<'SH'
find . -type f ! -path './cache/*' ! -path './code_cache/*' | sort | while read f; do sha256sum "$f"; done
SH
adb push hash.sh /data/local/tmp/hash.sh >/dev/null 2>&1; adb shell chmod a+r /data/local/tmp/hash.sh
snap(){ adb shell "run-as $PKG sh /data/local/tmp/hash.sh" </dev/null 2>/dev/null | tr -d '\r' | sort -k2 > "$OUT/$1.sha"; wc -l < "$OUT/$1.sha"; }
lic(){ N=$(adb shell date +%s </dev/null | tr -d '\r'); cat > lic.xml <<XML
<?xml version='1.0' encoding='utf-8' standalone='yes' ?>
<map>
    <long name="start" value="${N}000" />
    <long name="seen" value="${N}000" />
    <long name="paidUntil" value="$((N+2592000))000" />
</map>
XML
adb push lic.xml /data/local/tmp/lic.xml >/dev/null 2>&1; adb shell chmod a+r /data/local/tmp/lic.xml
adb shell "run-as $PKG sh -c 'mkdir -p shared_prefs && cat /data/local/tmp/lic.xml > shared_prefs/arque.lic.xml'" </dev/null; }
semear(){ rm -rf ref && mkdir ref && unzip -q tests/backup-referencia-rico/backup-rico.zip -d ref
  (cd ref/files && find . -type f | sed 's#^\./##') > lista.txt; adb shell rm -rf /data/local/tmp/ref </dev/null
  while read -r rel; do adb shell mkdir -p "/data/local/tmp/ref/$(dirname "$rel")" </dev/null; adb push "ref/files/$rel" "/data/local/tmp/ref/$rel" </dev/null >/dev/null; done < lista.txt
  adb shell chmod -R a+rX /data/local/tmp/ref </dev/null
  while read -r rel; do adb shell "run-as $PKG sh -c 'mkdir -p files/$(dirname "$rel") && cat /data/local/tmp/ref/$rel > files/$rel'" </dev/null; done < lista.txt; lic; }
# parte de uma versão publicada (chave antiga), instala os dados e deixa o app rodar uma vez (cria o que ele cria sozinho)
parte(){ zera; R=$(inst "$1"); [ "$(sim "$R")" = sim ] || { echo "não instalou a base $2: $R"; return 1; }
  abre 10; fecha; semear; abre 12; adb shell input keyevent 3 </dev/null; sleep 8; fecha; N=$(snap "$2-antes"); echo "base $2: $N arquivos"; return 0; }
confere(){ # <nome> : compara os hashes (instalação sem abrir) e depois abre e confere projeto/licença/queda
  local d; d=$(diff "$OUT/$1-antes.sha" "$OUT/$1-logo.sha" | grep -c '^[<>]'); echo "$d"; }
lic_ok(){ adb shell "run-as $PKG cat shared_prefs/arque.lic.xml" </dev/null 2>/dev/null | tr -d '\r' | grep -o 'paidUntil" value="[0-9]*' | cut -d'"' -f3; }
atualiza(){ # <base> <apk> <rótulo do cenário>  (a base já está instalada e parada)
  local b=$1 apk=$2 rot=$3 R ok d1 d2 queda proj lic0 lic1 vc0 vc1
  vc0=$(vcode); lic0=$(lic_ok); adb logcat -c </dev/null
  R=$(inst "$apk"); ok=$(sim "$R"); vc1=$(vcode)
  if [ "$ok" = sim ]; then snap "$b-$rot-logo" >/dev/null; d1=$(diff "$OUT/$b-antes.sha" "$OUT/$b-$rot-logo.sha" | grep -c '^[<>]')
    abre 15; adb exec-out screencap -p > "$OUT/$b-$rot.png" 2>/dev/null; adb shell input keyevent 3 </dev/null; sleep 8
    queda=$(adb logcat -d </dev/null | grep -A3 "FATAL EXCEPTION" | grep -c "$PKG"); vivo=$(adb shell pidof $PKG </dev/null | tr -d '\r'); fecha
    snap "$b-$rot-depois" >/dev/null
    # só os arquivos do projeto (files/moveis) têm que ser iguais depois de abrir; o app grava outras coisas ao abrir
    proj=$(diff <(grep ' ./files/moveis/' "$OUT/$b-antes.sha") <(grep ' ./files/moveis/' "$OUT/$b-$rot-depois.sha") | grep -c '^[<>]')
    lic1=$(lic_ok)
    reg "$b" "$rot" "sim ($vc0 → $vc1)" "arquivos mudados logo após instalar: $d1 · projeto (files/moveis) depois de abrir: $proj diferentes · licença paidUntil $([ "$lic0" = "$lic1" ] && echo igual || echo "MUDOU $lic0→$lic1")" "app vivo: $([ -n "$vivo" ] && echo sim || echo NÃO) · quedas: $queda · $(assin)"
  else reg "$b" "$rot" "não: $R" "—" "versão instalada continua $(vcode) · $(assin)"; fi; }
rodada(){ # <base.apk> <nome>
  local APKB=$1 N=$2
  echo "######## partindo de $N (API $API)"
  # 1. atualização oficial: v1/v2 antigos + v3 com a nova e lineage
  parte "$APKB" "$N" || { reg "$N" "base" "não instalou a versão publicada" "—" ""; return; }
  atualiza "$N" "$ROT/B1.apk" "B1 lineage (antiga→nova)"
  # (a) por cima da nova, um update assinado SÓ com a chave antiga, versionCode maior
  atualiza2(){ local rot=$1 apk=$2 R ok; R=$(inst "$apk"); ok=$(sim "$R"); reg "$N" "$rot" "$([ "$ok" = sim ] && echo "sim ($(vcode))" || echo "não: $R")" "—" "$(assin)"; }
  atualiza2 "(a) por cima: só a chave ANTIGA, versionCode maior (A2)" "$ROT/A2.apk"
  # (b) o update seguinte, assinado com a nova (lineage), versionCode maior que o instalado
  atualiza2 "(b) por cima: lineage, versionCode maior (B2)" "$ROT/B2.apk"
  # (c) versionCode igual/menor que o instalado
  atualiza2 "(c1) por cima: lineage, MESMO versionCode do instalado (B2)" "$ROT/B2.apk"
  atualiza2 "(c2) por cima: lineage, versionCode MENOR que o instalado (B1)" "$ROT/B1.apk"
}
variante(){ # <base.apk> <nome> <apk> <rótulo>
  local APKB=$1 N=$2 apk=$3 rot=$4
  parte "$APKB" "$N" || { reg "$N" "$rot" "não instalou a base" "—" ""; return; }
  atualiza "$N" "$apk" "$rot"
}
for base in 783 583; do eval "APKB=\$APK$base"
  rodada "$APKB" "apk-$base"
done
variante "$APK783" "apk-783" "$ROT/D1.apk" "D1 lineage com a antiga SEM dados instalados"
variante "$APK783" "apk-783" "$ROT/C1.apk" "C1 v3 puro só com a nova + lineage (sem v1/v2)"
variante "$APK783" "apk-783" "$ROT/A1.apk" "A1 controle: só a antiga, versionCode maior"
adb logcat -d > $OUT/logcat.txt 2>/dev/null
echo "FIM API $API"; exit 0
