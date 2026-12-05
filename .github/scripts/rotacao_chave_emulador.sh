#!/bin/bash
# PROVA DA ROTAÇÃO DE CHAVE no emulador (só teste; Chefe 05/12/2026). Registra o que ACONTECEU em cada cenário, sem presumir o resultado.
# Entrada (variáveis): ROT = pasta com os .apk assinados (rotacao_chave_assinar.sh) · APK783 / APK583 = APKs publicados (chave antiga)
# Variantes: A = só a chave antiga · B = antiga + nova com lineage (rotação padrão do apksigner: v3.1, Android 13+) · E = B com --rotation-min-sdk-version 28 (v3.0, Android 9+)
#            D / DE = como B / E, com o lineage que tira da antiga a capacidade INSTALLED_DATA · sufixo 1 = versionCode menor, 2 = maior
# Saída: resultado/resultado.tsv (+ hashes e telas). Dados de teste = o backup de referência rico + licença paga (arque.lic), sem dado de cliente.
set -u
PKG=br.com.arque.measure; OUT=resultado; mkdir -p $OUT; TSV=$OUT/resultado.tsv; : > $TSV
adb wait-for-device; adb shell settings put global window_animation_scale 0 >/dev/null 2>&1
API=$(adb shell getprop ro.build.version.sdk | tr -d '\r'); REL=$(adb shell getprop ro.build.version.release | tr -d '\r'); echo "API $API (Android $REL)"
SEQ=0
reg(){ printf '%s\t%s\t%s\t%s\t%s\t%s\n' "$API" "$1" "$2" "$3" "$4" "$5" | tee -a $TSV; }   # api, partiu de, cenário, instalou, dados, observações
inst(){ adb install -r "$1" </dev/null 2>&1 | tr -d '\r' | grep -E "Success|Failure|Error|INSTALL_" | tail -1; }
sim(){ case "$1" in *Success*) echo sim;; *) echo "não";; esac }
vcode(){ adb shell dumpsys package $PKG </dev/null | grep -m1 versionCode | tr -s ' ' | cut -d' ' -f2 | cut -d= -f2; }
# assinatura instalada: versão do esquema, certificado atual e certificados passados (hash curto do PackageManager; igual = mesmo certificado)
sigs(){ adb shell dumpsys package $PKG </dev/null | tr -d '\r' | grep -m1 'PackageSignatures' | sed 's/.*version:\([0-9]*\), signatures:\(\[[^]]*\]\), past signatures:\(\[[^]]*\]\).*/v\1 atual\2 passadas\3/'; }
zera(){ adb uninstall $PKG >/dev/null 2>&1; adb shell rm -rf /sdcard/Download/ArqueMeasure >/dev/null 2>&1; }
# Android 13+: o diálogo de notificações (permissioncontroller) fica numa tarefa que sobrevive ao force-stop, e o am start seguinte só "traz a tarefa pra frente" sem abrir o app
# (achado nos runs 47569483254 e 47571204083: era o teste, não a chave). Por isso: concede a permissão e fecha o diálogo antes de abrir.
abre(){ adb shell pm grant $PKG android.permission.POST_NOTIFICATIONS </dev/null >/dev/null 2>&1; adb shell am force-stop com.google.android.permissioncontroller </dev/null >/dev/null 2>&1; adb shell am start -W -n $PKG/.MainActivity </dev/null > $OUT/start.txt 2>&1; for i in $(seq 1 20); do [ -n "$(adb shell pidof $PKG </dev/null | tr -d '\r')" ] && break; sleep 3; done; sleep "${1:-12}"; }
# diagnóstico (vai pro log do job, porque o armazenamento de artefatos não é lido de dentro da sessão): estado do app antes de apertar HOME
diag(){ echo "   [diag] am start: $(grep -E 'Status|Error|Warning|TotalTime|Exception' $OUT/start.txt | tr '\n' ' ' | cut -c1-200)"; echo "   [diag] processo: $(adb shell pidof $PKG </dev/null | tr -d '\r') · topo: $(adb shell dumpsys activity activities </dev/null | tr -d '\r' | grep -m1 -E 'ResumedActivity' | sed 's/^ *//' | cut -c1-110)"; adb logcat -d </dev/null | grep -iE "fatal|AndroidRuntime|has died|Process $PKG|ANR in|am_crash|am_proc_died|SIGSEGV|tombstone|killing .*$PKG|swap.*$PKG" | grep -i "arque\|$PKG\|fatal" | tail -6 | cut -c1-220 | sed 's/^/   [diag] log: /'; }
fecha(){ adb shell am force-stop $PKG </dev/null; sleep 1; }
cat > hash.sh <<'SH'
find . -type f ! -path './cache/*' ! -path './code_cache/*' | sort | while read f; do sha256sum "$f"; done
SH
adb push hash.sh /data/local/tmp/hash.sh >/dev/null 2>&1; adb shell chmod a+r /data/local/tmp/hash.sh
snap(){ adb shell "run-as $PKG sh /data/local/tmp/hash.sh" </dev/null 2>/dev/null | tr -d '\r' | sort -k2 > "$OUT/$1.sha"; wc -l < "$OUT/$1.sha" | tr -d ' '; }
dif(){ diff "$1" "$2" | grep '^>' | awk '{print $3}' | tr '\n' ' '; }          # arquivos que mudaram (só os nomes)
lic(){ local t; t=$(adb shell date +%s </dev/null | tr -d '\r'); cat > lic.xml <<XML
<?xml version='1.0' encoding='utf-8' standalone='yes' ?>
<map>
    <long name="start" value="${t}000" />
    <long name="seen" value="${t}000" />
    <long name="paidUntil" value="$((t+2592000))000" />
</map>
XML
adb push lic.xml /data/local/tmp/lic.xml >/dev/null 2>&1; adb shell chmod a+r /data/local/tmp/lic.xml
adb shell "run-as $PKG sh -c 'mkdir -p shared_prefs && cat /data/local/tmp/lic.xml > shared_prefs/arque.lic.xml'" </dev/null; }
semear(){ rm -rf ref && mkdir ref && unzip -q tests/backup-referencia-rico/backup-rico.zip -d ref
  (cd ref/files && find . -type f | sed 's#^\./##') > lista.txt; adb shell rm -rf /data/local/tmp/ref </dev/null
  while read -r rel; do adb shell mkdir -p "/data/local/tmp/ref/$(dirname "$rel")" </dev/null; adb push "ref/files/$rel" "/data/local/tmp/ref/$rel" </dev/null >/dev/null; done < lista.txt
  adb shell chmod -R a+rX /data/local/tmp/ref </dev/null
  while read -r rel; do adb shell "run-as $PKG sh -c 'mkdir -p files/$(dirname "$rel") && cat /data/local/tmp/ref/$rel > files/$rel'" </dev/null; done < lista.txt; lic; }
lic_ok(){ adb shell "run-as $PKG cat shared_prefs/arque.lic.xml" </dev/null 2>/dev/null | tr -d '\r' | grep -o 'paidUntil" value="[0-9]*' | cut -d'"' -f3; }
# parte de uma versão publicada (chave antiga), instala os dados e deixa o app rodar uma vez (cria o que ele cria sozinho); deixa o app parado
parte(){ local apk=$1 id=$2 r nf; zera; r=$(inst "$apk"); [ "$(sim "$r")" = sim ] || { echo "não instalou a base: $r"; return 1; }
  abre 10; fecha; semear; abre 12; adb shell input keyevent 3 </dev/null; sleep 8; fecha; nf=$(snap "$id-antes"); echo "base $id: $nf arquivos"; return 0; }
# instala o APK por cima (base já instalada e parada), confere dados logo após instalar (sem abrir) e depois de abrir
atualiza(){ local base=$1 id=$2 apk=$3 rot=$4 r ok d1 pr queda vivo vivoAntes s0 s1 vc0 vc1 l0 l1 dp
  vc0=$(vcode); s0=$(sigs); l0=$(lic_ok); adb logcat -c </dev/null
  r=$(inst "$apk"); ok=$(sim "$r"); vc1=$(vcode); s1=$(sigs)
  if [ "$ok" = sim ]; then snap "$id-logo" >/dev/null; d1=$(dif "$OUT/$id-antes.sha" "$OUT/$id-logo.sha"); dp=$(diff "$OUT/$id-antes.sha" "$OUT/$id-logo.sha" | grep -c '^[<>]')
    abre 15; vivoAntes=$(adb shell pidof $PKG </dev/null | tr -d '\r'); diag; adb exec-out screencap -p > "$OUT/$id.png" 2>/dev/null; adb shell input keyevent 3 </dev/null; sleep 8
    queda=$(adb logcat -d </dev/null | grep -A3 "FATAL EXCEPTION" | grep -c "$PKG"); vivo=$(adb shell pidof $PKG </dev/null | tr -d '\r'); fecha
    snap "$id-depois" >/dev/null; pr=$(dif "$OUT/$id-antes.sha" "$OUT/$id-depois.sha"); l1=$(lic_ok)
    reg "$base" "$rot" "sim ($vc0 → $vc1)" "logo após instalar (sem abrir): $dp linhas diferentes${d1:+ ($d1)} · depois de abrir: mudou [${pr:-nenhum}] · licença paidUntil $([ "$l0" = "$l1" ] && echo igual || echo "MUDOU")" "app vivo aberto: $([ -n "$vivoAntes" ] && echo sim || echo NÃO) · depois do HOME: $([ -n "$vivo" ] && echo sim || echo NÃO) · quedas: $queda · assinatura antes $s0 · depois $s1"
  else reg "$base" "$rot" "não: $r" "—" "versão instalada continua $(vcode) · assinatura $s1"; fi; }
# instala por cima do que está instalado e só registra o resultado
por_cima(){ local base=$1 rot=$2 apk=$3 s0 r ok; s0=$(sigs); r=$(inst "$apk"); ok=$(sim "$r"); reg "$base" "$rot" "$([ "$ok" = sim ] && echo "sim (versionCode $(vcode))" || echo "não: $r")" "—" "assinatura antes $s0 · depois $(sigs)"; }
fluxo(){ # <base.apk> <id da base> <rotulo> <apk 1> <apk 2>   (apk1 = versionCode menor, assinado como o rótulo; apk2 = maior)
  local apk=$1 id=$2 tag=$3 a1=$4 a2=$5
  echo "######## $id → $tag (API $API)"
  parte "$apk" "$id-$tag" || { reg "$id" "$tag" "não instalou a versão publicada" "—" ""; return; }
  atualiza "$id" "$id-$tag" "$a1" "$tag/1 lineage: atualização por cima"
  # (a) por cima da já rotacionada, um update assinado SÓ com a chave antiga e versionCode maior
  por_cima "$id" "$tag/(a) por cima: só a chave ANTIGA, versionCode maior (A2)" "$ROT/A2.apk"
  # (b) o update seguinte, assinado com a nova (lineage), versionCode maior que o instalado
  por_cima "$id" "$tag/(b) por cima: lineage, versionCode maior (${a2##*/})" "$a2"
  # (c) versionCode igual e menor que o instalado
  por_cima "$id" "$tag/(c1) por cima: lineage, MESMO versionCode do instalado (${a2##*/})" "$a2"
  por_cima "$id" "$tag/(c2) por cima: lineage, versionCode MENOR que o instalado (${a1##*/})" "$a1"
}
variante(){ # <base.apk> <id> <apk> <rotulo>
  parte "$1" "$2-$4" || { reg "$2" "$4" "não instalou a versão publicada" "—" ""; return; }
  atualiza "$2" "$2-$4" "$3" "$4"
}
# 1. partindo do apk-783 (publicado em 05/12): rotação padrão (B), rotação desde o API 28 (E)
fluxo "$APK783" apk-783 B "$ROT/B1.apk" "$ROT/B2.apk"
fluxo "$APK783" apk-783 E "$ROT/E1.apk" "$ROT/E2.apk"
# 2. partindo do apk-583 (publicado em 14/11): a mesma atualização por cima
variante "$APK583" apk-583 "$ROT/B1.apk" B
variante "$APK583" apk-583 "$ROT/E1.apk" E
# 3. lineage que tira da antiga a capacidade de dados instalados, e o controle (só a antiga)
variante "$APK783" apk-783 "$ROT/D1.apk" D
variante "$APK783" apk-783 "$ROT/DE1.apk" DE
variante "$APK783" apk-783 "$ROT/A1.apk" controleA
adb logcat -d > $OUT/logcat.txt 2>/dev/null
echo "FIM API $API"; exit 0
