#!/bin/bash
# fam.sh tree tag janela portbase
T=$1;N=$2;J=$3;PB=$4
for s in 0 1 2; do (P=$((PB+s)); rm -rf ${SAIDA:-/tmp}/udf$N$s; /opt/pw-browsers/chromium --headless --no-sandbox --remote-debugging-port=$P --user-data-dir=${SAIDA:-/tmp}/udf$N$s --allow-file-access-from-files "file://$T/app/src/main/assets/editor.html?lang=pt" >/dev/null 2>&1 & CP=$!; until curl -s http://127.0.0.1:$P/json/version >/dev/null; do sleep 1; done; sleep 3
 cd $T && python3 tools/bateria_editor.py --cdp http://127.0.0.1:$P --janela $J --so "$(cat ${RXDIR:-$(dirname $0)}/f3d$s.rx)" --saida ${SAIDA:-/tmp}/fam_${N}_$s > ${SAIDA:-/tmp}/famlog_${N}_$s.txt 2>&1; kill $CP) & done; wait; echo FIM $N
