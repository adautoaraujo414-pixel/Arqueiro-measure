#!/usr/bin/env python3
"""Sonda de limites (pedido do Adauto 02/12, §12): em cada módulo da lista, em cada aba do painel, digita 1 e 99999 em cada campo de número
e diz o que o app fez: aceitou, recusou com aviso, recusou calado, trocou por outro valor (com ou sem aviso). Também lista o que está
desabilitado e botão vazio. Só mede; cada tentativa volta o projeto ao estado de antes.
    python3 tools/sondas/limites_varredura.py LARGURA ALTURA tools/sondas/limites_modulos.txt saida.json [--cdp http://localhost:9704] [--url http://localhost:8705/editor.html]"""
import sys, json, time, os, collections, argparse
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(AQUI, '..'))
import bateria_editor as B

def roda(js, w, h, cdp, url, t=900):
    a = B.pagina(cdp); c = B.Cdp(a['webSocketDebuggerUrl']); c.chama('Page.enable'); c.chama('Runtime.enable')
    c.chama('Page.addScriptToEvaluateOnNewDocument', {'source': B.PONTE})
    # sem cache: o servidor local não manda validade e o navegador chegou a servir o editor antigo depois de uma edição (02/12)
    c.chama('Network.enable'); c.chama('Network.setCacheDisabled', {'cacheDisabled': True})
    try: c.chama('Network.clearBrowserCache')
    except Exception: pass
    c.chama('Emulation.setDeviceMetricsOverride', {'width': w, 'height': h, 'deviceScaleFactor': 1, 'mobile': False}, 20)
    c.eventos = []; c.chama('Page.navigate', {'url': url + '?lang=pt'}, 60); c.espera_evento('Page.loadEventFired', 90); time.sleep(1.2)
    r = c.chama('Runtime.evaluate', {'expression': '(async()=>{' + js + '})()', 'awaitPromise': True, 'returnByValue': True}, t)
    if r.get('exceptionDetails'): return {'ERRO': str(r['exceptionDetails'])[:600]}
    return json.loads(r['result']['value'])

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('w', type=int); ap.add_argument('h', type=int); ap.add_argument('lista'); ap.add_argument('saida')
    ap.add_argument('--cdp', default='http://localhost:9704'); ap.add_argument('--url', default='http://localhost:8705/editor.html'); ap.add_argument('--liga', action='store_true', help='liga cada caixa desmarcada e testa só os campos que aparecem com ela')
    a = ap.parse_args(); js = open(os.path.join(AQUI, 'limites_sonda.js'), encoding='utf-8').read(); res = []
    for amb, nome in [x.split('|') for x in open(a.lista, encoding='utf-8').read().strip().splitlines()]:
        o = roda('var NOME=%s,AMB=%s,VALS=["1","99999"],LIGA=%d;' % (json.dumps(nome), json.dumps(amb), 1 if a.liga else 0) + js, a.w, a.h, a.cdp, a.url); res.append(o)
        c = collections.Counter(x['cls'] for x in o.get('campos', []))
        print(nome, '| abas', o.get('nAbas'), '| aceitou', o.get('ok'), dict(c), '| desabilitados', len(o.get('desab', [])), '| vazios', len(o.get('vazios', [])), '| erros', len(o.get('erros', [])), o.get('ERRO', '')[:200], flush=True)
        json.dump(res, open(a.saida, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

if __name__ == '__main__':
    main()
