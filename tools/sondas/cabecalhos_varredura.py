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
# marca (só atributo data-cab, para a sonda achar) a barra que contém um botão/rótulo com este texto
MARCA = "var marca=function(re,nome,sobe){var e=[].slice.call(document.querySelectorAll('button,b,span,label,div')).filter(function(x){var t='';[].forEach.call(x.childNodes,function(n){if(n.nodeType===3)t+=n.nodeValue});return re.test(t)&&x.getBoundingClientRect().width>0})[0];if(!e)return;for(var k=0;k<(sobe||1);k++)e=e.parentElement||e;e.setAttribute('data-cab',nome)};"
FIXO = "var fixo=function(sel,nome){var e=document.querySelector(sel);for(;e&&e!==document.body;e=e.parentElement){if(getComputedStyle(e).position==='fixed'){e.setAttribute('data-cab',nome);return}}};"
CENAS = [
    ('topo', "S.m=null;draw();await W(150);", '.bar'),
    ('topo_modulo', "S.m=S.mods[0];draw();await W(150);", '.bar'),
    ('vistas_parede', "S.m=null;draw();await W(150);marca(/^\\s*Vista\\s*$/,'vp',1);marca(/Parede d[oa] /,'vp',1);", '[data-cab=vp]'),
    ('abas', "S.m=S.mods[0];draw();await W(150);", '#tabs'),
    ('barra_baixo', "S.m=null;draw();await W(150);marca(/Perspectiva/,'bx',1);marca(/Medir/,'bx',1);", '[data-cab=bx]'),
    ('corte', "openCut();await W(600);", '#cutm'),
    ('producao_previa', "openCut();await W(500);var b=document.querySelector('[data-prodcalc]');if(b)b.click();await W(500);fixo('[data-prodx]','pp');", '[data-cab=pp]'),
    ('produzir_quantidade', "openCut();await W(500);var b=document.querySelector('[data-ltopen]');if(b)b.click();await W(500);fixo('[data-ltx]','pq');", '[data-cab=pq]'),
    ('tres_d', "open3D();await W(900);fixo('#v3row2','t3');", '[data-cab=t3]'),
    ('valores', "document.getElementById('vlb').click();await W(600);", '#vlm'),
    ('ajustes', "stdOpen(0);await W(600);", '#stdm,#prm'),
    ('arquecut', "document.getElementById('mcb').click();await W(600);", '#mcm'),
    ('clientes', "document.getElementById('clb').click();await W(600);", '#clm'),
    ('trena', "document.getElementById('lzb').click();await W(500);", '#lzm'),
    ('vmenu', "S.m=S.mods[0];draw();await W(100);try{var sv=document.getElementById('svg').getBoundingClientRect();vmenuOpen(0,0,sv.left+sv.width/2,sv.top+sv.height/2)}catch(e){}await W(400);", '#vmenu'),
    # menu rápido da régua: precisa de uma régua escolhida (RG.sel), como quando a pessoa toca numa régua do módulo
    ('rgqk', "loadState(initLimpo());S.env='cozinha';S.room='cozinha';var Tq=function(n){var r=null;CATS.forEach(function(c){(c.it||[]).forEach(function(q){var t=typeof q==='number'?TPL[q]:q;if(t&&t.n===n&&!r)r=t})});return JSON.parse(JSON.stringify(r))};newTpl(Tq('Balcão 2 portas'));newTpl(Tq('Armário alto livre · montar do zero'));S.m=S.mods[1];S.tab=0;draw();try{panel()}catch(e){}loadState(JSON.parse(JSON.stringify(snapState())));S.m=S.mods[1];draw();try{panel()}catch(e){}await W(200);var rq=document.querySelector('#svg [data-rgr^=\"1|\"]');if(rq){rq.scrollIntoView({block:'center'});await W(100);var rr=rq.getBoundingClientRect(),qx=rr.left+rr.width/2,qy=rr.top+rr.height/2,pq=function(n){(document.elementFromPoint(qx,qy)||rq).dispatchEvent(new PointerEvent(n,{bubbles:true,cancelable:true,pointerId:71,clientX:qx,clientY:qy,isPrimary:true,pointerType:'touch'}))};pq('pointerdown');pq('pointerup');await W(60);pq('pointerdown');pq('pointerup')}else window.__cabErro='sem data-rgr';await W(500);", '#rgqk'),
]
TELAS = [(1366, 768), (1280, 800), (800, 1280), (430, 900), (375, 812)]

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--cdp', default='http://localhost:9705'); ap.add_argument('--url', default='http://localhost:8705/editor.html')
    ap.add_argument('--saida', default='engenharia/evidencias/cabecalhos_0212'); ap.add_argument('--so', default=''); ap.add_argument('--dens', type=float, default=2); ap.add_argument('--lang', default='pt'); ap.add_argument('--print-so-achado', action='store_true'); ap.add_argument('--nome', default='tudo'); ap.add_argument('--telas', default='')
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
            c.chama('Emulation.setDeviceMetricsOverride', {'width': w, 'height': h, 'deviceScaleFactor': a.dens, 'mobile': False}, 20)
            c.eventos = []; c.chama('Page.navigate', {'url': a.url + '?lang=' + a.lang}, 60); c.espera_evento('Page.loadEventFired', 90); time.sleep(1.2)
            js = '(async()=>{' + PREPARA + MARCA + FIXO + abre + sonda + ';return JSON.stringify(__cabSonda(%s))})()' % json.dumps(raiz)
            r = c.chama('Runtime.evaluate', {'expression': js, 'awaitPromise': True, 'returnByValue': True}, 120)
            if r.get('exceptionDetails'):
                o = {'erro': str((r['exceptionDetails'].get('exception') or {}).get('description') or r['exceptionDetails'].get('text'))[:300], 'achados': []}
            else:
                o = json.loads(r['result']['value'])
            arq = ''
            if o['achados'] or not a.print_so_achado:
                arq = '%s%s_%dx%d.jpg' % (nome, '' if a.lang == 'pt' else '_' + a.lang, w, h)
                png = c.chama('Page.captureScreenshot', {'format': 'jpeg', 'quality': 72}, 60)['data']
                open(os.path.join(a.saida, arq), 'wb').write(base64.b64decode(png))
            o.update({'cena': nome, 'idioma': a.lang, 'largura': '%dx%d' % (w, h), 'print': arq}); res.append(o)
            print('%-12s %-9s rótulos %-3s achados %d %s' % (nome, o['largura'], o.get('rotulos', '-'), len(o['achados']), o.get('erro', '')), flush=True)
            for f in o['achados']:
                print('     %-9s %s  [%s] %s' % (f['tipo'], f['texto'], f['onde'], {k: v for k, v in f.items() if k not in ('tipo', 'texto', 'onde')}), flush=True)
    json.dump(res, open(os.path.join(a.saida, 'achados_%s.json' % a.nome), 'w'), ensure_ascii=False, indent=1)

if __name__ == '__main__':
    main()
