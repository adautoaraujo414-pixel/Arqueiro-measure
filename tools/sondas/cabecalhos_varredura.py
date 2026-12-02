#!/usr/bin/env python3
"""Varredura dos cabeçalhos e barras do editor (Adauto 02/12). Só mede e tira print: não muda nada no app.
Uso: servidor em app/src/main/assets e um Chromium com --remote-debugging-port, depois
    python3 tools/sondas/cabecalhos_varredura.py --cdp http://localhost:9705 --url http://localhost:8705/editor.html --saida engenharia/evidencias/cabecalhos_0212 [--so topo,corte] [--telas 430x900,375x812]
Cada tela (cena) abre o editor do zero, monta a cozinha de exemplo, abre o quadro e roda tools/sondas/cabecalhos_sonda.js na raiz dele."""
import argparse, base64, json, os, sys, time
AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(AQUI, '..'))
import bateria_editor as B

PREPARA = "window.MINI3OFF=1;PR.setupDone=1;var W=function(ms){return new Promise(function(r){setTimeout(r,ms)})};try{demoScene()}catch(e){}draw();await W(300);[].forEach.call(document.querySelectorAll('.toast,#toast'),function(t){t.remove()});window.toast=function(){};/* o aviso temporário da cena de exemplo não entra no print */"
# cena: (nome, JS que abre, seletor da raiz medida)
CENAS = [
    ('topo', "S.m=null;draw();await W(150);", '.bar'),
    ('topo_modulo', "S.m=S.mods[0];draw();await W(150);", '.bar'),
    ('corte', "openCut();await W(600);", '#cutm'),
]
TELAS = [(1366, 768), (1280, 800), (800, 1280), (430, 900), (375, 812)]

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--cdp', default='http://localhost:9705'); ap.add_argument('--url', default='http://localhost:8705/editor.html')
    ap.add_argument('--saida', default='engenharia/evidencias/cabecalhos_0212'); ap.add_argument('--so', default=''); ap.add_argument('--telas', default='')
    a = ap.parse_args()
    sonda = open(os.path.join(AQUI, 'cabecalhos_sonda.js'), encoding='utf-8').read()
    cenas = [c for c in CENAS if not a.so or c[0] in a.so.split(',')]
    telas = [tuple(int(x) for x in t.split('x')) for t in a.telas.split(',')] if a.telas else TELAS
    os.makedirs(a.saida, exist_ok=True)
    alvo = B.pagina(a.cdp); c = B.Cdp(alvo['webSocketDebuggerUrl']); c.chama('Page.enable'); c.chama('Runtime.enable')
    c.chama('Page.addScriptToEvaluateOnNewDocument', {'source': B.PONTE})
    res = []
    for (w, h) in telas:
        for nome, abre, raiz in cenas:
            # densidade 2 nos prints (o desenho da página em px de CSS é o mesmo em qualquer densidade)
            c.chama('Emulation.setDeviceMetricsOverride', {'width': w, 'height': h, 'deviceScaleFactor': 2, 'mobile': False}, 20)
            c.eventos = []; c.chama('Page.navigate', {'url': a.url + '?lang=pt'}, 60); c.espera_evento('Page.loadEventFired', 90); time.sleep(1.2)
            js = '(async()=>{' + PREPARA + abre + sonda + ';return JSON.stringify(__cabSonda(%s))})()' % json.dumps(raiz)
            r = c.chama('Runtime.evaluate', {'expression': js, 'awaitPromise': True, 'returnByValue': True}, 120)
            if r.get('exceptionDetails'):
                o = {'erro': str((r['exceptionDetails'].get('exception') or {}).get('description') or r['exceptionDetails'].get('text'))[:300], 'achados': []}
            else:
                o = json.loads(r['result']['value'])
            arq = '%s_%dx%d.png' % (nome, w, h)
            png = c.chama('Page.captureScreenshot', {'format': 'png'}, 60)['data']
            open(os.path.join(a.saida, arq), 'wb').write(base64.b64decode(png))
            o.update({'cena': nome, 'largura': '%dx%d' % (w, h), 'print': arq}); res.append(o)
            print('%-12s %-9s rótulos %-3s achados %d %s' % (nome, o['largura'], o.get('rotulos', '-'), len(o['achados']), o.get('erro', '')), flush=True)
            for f in o['achados']:
                print('     %-9s %s  [%s] %s' % (f['tipo'], f['texto'], f['onde'], {k: v for k, v in f.items() if k not in ('tipo', 'texto', 'onde')}), flush=True)
    json.dump(res, open(os.path.join(a.saida, 'achados_%s.json' % (a.so.replace(',', '_') or 'tudo')), 'w'), ensure_ascii=False, indent=1)

if __name__ == '__main__':
    main()
