#!/usr/bin/env python3
"""Varredura dos textos do desenho 2D (cotas em cima de cotas, texto embaixo de botão). Só mede e tira print.
    python3 tools/sondas/desenho2d_varredura.py --cdp http://localhost:9705 --url http://localhost:8705/editor.html --saida engenharia/evidencias/cabecalhos_0212/desenho2d
Cenas: cozinha de exemplo e 1 módulo; camada 📐 (cotas reais) ligada e desligada; nada selecionado e um módulo selecionado."""
import argparse, base64, json, os, sys, time
AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(AQUI, '..'))
import bateria_editor as B

BASE = "window.MINI3OFF=1;PR.setupDone=1;var W=function(ms){return new Promise(function(r){setTimeout(r,ms)})};window.toast=function(){};var T=function(n){var r=null;CATS.forEach(function(c){(c.it||[]).forEach(function(q){var t=typeof q==='number'?TPL[q]:q;if(!r&&t&&!t.act&&t.n===n)r=t})});return JSON.parse(JSON.stringify(r))};"
MONTA = {
    'cozinha': "try{demoScene()}catch(e){}",
    'um_modulo': "S.stones=[];S.mods=[];S.isl=[];S.room='cozinha';S.env='cozinha';S.W=3000;S.H=2700;draw();newTpl(T('Balcão 2 portas'));",
}
# desliga a camada pelo próprio menu do app (botão 📐 → "Ocultar as cotas"); é preferência de tela, não mexe no projeto
CAMADA_OFF = "try{if(cotasPref().on){document.getElementById('cotb').click();await W(200);var k=document.querySelector('#cotm [data-cotk]');if(k)k.click();await W(200)}}catch(e){}[].forEach.call(document.querySelectorAll('#cotm'),function(m){m.hidden=true});"
CAMADA_ON = "try{if(!cotasPref().on){document.getElementById('cotb').click();await W(200);var k=document.querySelector('#cotm [data-cotk]');if(k)k.click();await W(200)}}catch(e){}[].forEach.call(document.querySelectorAll('#cotm'),function(m){m.hidden=true});"
TELAS = [(1366, 768), (1280, 800), (1024, 1366), (800, 1280), (430, 900), (375, 812)]

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--cdp', default='http://localhost:9705'); ap.add_argument('--url', default='http://localhost:8705/editor.html')
    ap.add_argument('--saida', default='engenharia/evidencias/cabecalhos_0212/desenho2d'); ap.add_argument('--telas', default=''); ap.add_argument('--print-so', default='', help='só tira print das telas cujo nome casa com esta expressão')
    a = ap.parse_args()
    sonda = open(os.path.join(AQUI, 'desenho2d_sonda.js'), encoding='utf-8').read()
    telas = [tuple(int(x) for x in t.split('x')) for t in a.telas.split(',')] if a.telas else TELAS
    os.makedirs(a.saida, exist_ok=True)
    alvo = B.pagina(a.cdp); c = B.Cdp(alvo['webSocketDebuggerUrl']); c.chama('Page.enable'); c.chama('Runtime.enable')
    c.chama('Page.addScriptToEvaluateOnNewDocument', {'source': B.PONTE})
    res = []
    for (w, h) in telas:
        for cena in ('cozinha', 'um_modulo'):
            for cam in ('camada_ligada', 'camada_desligada'):
                for sel in ('nada', 'modulo'):
                    c.chama('Emulation.setDeviceMetricsOverride', {'width': w, 'height': h, 'deviceScaleFactor': 1, 'mobile': False}, 20)
                    c.eventos = []; c.chama('Page.navigate', {'url': a.url + '?lang=pt'}, 60); c.espera_evento('Page.loadEventFired', 90); time.sleep(1.0)
                    js = ('(async()=>{' + BASE + MONTA[cena] + "S.m=null;draw();await W(250);" + (CAMADA_ON if cam == 'camada_ligada' else CAMADA_OFF)
                          + ("S.m=S.mods[0];" if sel == 'modulo' else "S.m=null;") + "draw();await W(300);" + sonda + ';return JSON.stringify(__d2Sonda({marca:true}))})()')
                    r = c.chama('Runtime.evaluate', {'expression': js, 'awaitPromise': True, 'returnByValue': True}, 120)
                    if r.get('exceptionDetails'):
                        o = {'erro': str((r['exceptionDetails'].get('exception') or {}).get('description') or r['exceptionDetails'].get('text'))[:300]}
                    else:
                        o = json.loads(r['result']['value'])
                    nome = '%s_%s_%s_%dx%d' % (cena, cam, sel, w, h)
                    o.update({'cena': cena, 'camada': cam, 'selecao': sel, 'largura': '%dx%d' % (w, h), 'print': ''})
                    # print só quando há achado (menos peso): recorte do desenho com as molduras vermelhas (par) e laranja (botão)
                    import re as _re
                    if (o.get('pares') or o.get('botoes') or o.get('colados') or o.get('riscados')) and o.get('desenho') and (not a.print_so or _re.search(a.print_so, nome)):
                        x, y, ww, hh = o['desenho']
                        png = c.chama('Page.captureScreenshot', {'format': 'jpeg', 'quality': 60, 'clip': {'x': max(0, x - 6), 'y': max(0, y - 6), 'width': ww + 12, 'height': hh + 12, 'scale': 1}}, 60)['data']
                        o['print'] = nome + '.jpg'; open(os.path.join(a.saida, o['print']), 'wb').write(base64.b64decode(png))
                    res.append(o)
                    print('%-44s textos %-3s pares %-2s colados %-2s riscados %-2s botões %-2s miúdos %-2s fora %-2s %s' % (nome, o.get('textos', '-'), o.get('pares', '-'), o.get('colados', '-'), o.get('riscados', '-'), o.get('botoes', '-'), len(o.get('miudo', [])), len(o.get('fora', [])), o.get('erro', '')), flush=True)
    json.dump(res, open(os.path.join(a.saida, 'achados_desenho2d.json'), 'w'), ensure_ascii=False, indent=1)

if __name__ == '__main__':
    main()
