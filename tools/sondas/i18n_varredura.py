#!/usr/bin/env python3
"""Varredura de textos que continuam em português com o editor em inglês ou espanhol. Só mede.
    python3 tools/sondas/i18n_varredura.py --cdp http://localhost:9705 --url http://localhost:8705/editor.html [--saida arquivo.json]
Como funciona: abre cada tela em português e junta os pedaços de texto visíveis (nós de texto e title/placeholder/aria-label,
cortados nos mesmos separadores e frases que o tradutor do editor usa; nome de cor, marca e linha do catálogo MAT fica de fora). Depois abre a mesma tela em en e es e vê quais desses pedaços
continuam iguais na tela e NÃO têm chave no dicionário (i18n/<idioma>.json). Pedaço com chave igual ao valor é tradução assumida."""
import argparse, json, os, sys, time
AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(AQUI, '..'))
import bateria_editor as B
from cabecalhos_varredura import CENAS, PREPARA, MARCA, FIXO

COLETA = r"""
var DL=/(\s*(?:-?\d[\d.,]*\s*(?:mm|cm|m|°|%|x)?(?![A-Za-zÀ-ÿ])|[·:|()\[\]{}—–\/,;=+×÷→←↔≈✓✕▾▸▲▼◀▶⚙…"“”«»<>!?]|[\u{1F300}-\u{1FAFF}☀-➿⬀-⯿️])+\s*)/u;
var vis=function(e){for(var p=e;p&&p.nodeType===1;p=p.parentElement){if(p.hidden)return false;var c=getComputedStyle(p);if(c.display==='none'||c.visibility==='hidden')return false}return true};
var out={};var cat={};MAT.forEach(function(c){[c.n,c.f,c.t,c.f+' '+c.t].forEach(function(x){if(x)cat[String(x).trim()]=1})});
var poe=function(s){if(!s)return;s.split(DL).forEach(function(p,i){if(i%2)return;p.trim().split(/(?<=[.!?])\s+/).forEach(function(q){q=q.trim();if(q&&/[A-Za-zÀ-ÿ]{3}/.test(q)&&!cat[q])out[q]=1})})};
var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,null),n;while((n=w.nextNode())){var pa=n.parentElement;if(!pa||/^(SCRIPT|STYLE|TEXTAREA)$/.test(pa.nodeName))continue;if(!n.nodeValue.trim()||!vis(pa))continue;poe(n.nodeValue)}
[].forEach.call(document.querySelectorAll('[title],[placeholder],[aria-label]'),function(e){if(!vis(e))return;['title','placeholder','aria-label'].forEach(function(a){poe(e.getAttribute(a))})});
return JSON.stringify(Object.keys(out));
"""

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--cdp', default='http://localhost:9705'); ap.add_argument('--url', default='http://localhost:8705/editor.html'); ap.add_argument('--saida', default='')
    a = ap.parse_args()
    raiz = os.path.join(AQUI, '..', '..', 'app', 'src', 'main', 'assets', 'i18n')
    D = {l: json.load(open(os.path.join(raiz, l + '.json'), encoding='utf-8')) for l in ('en', 'es')}
    alvo = B.pagina(a.cdp); c = B.Cdp(alvo['webSocketDebuggerUrl']); c.chama('Page.enable'); c.chama('Runtime.enable')
    c.chama('Page.addScriptToEvaluateOnNewDocument', {'source': B.PONTE})
    c.chama('Emulation.setDeviceMetricsOverride', {'width': 1366, 'height': 900, 'deviceScaleFactor': 1, 'mobile': False}, 20)
    def tela(lang, abre):
        c.eventos = []; c.chama('Page.navigate', {'url': a.url + '?lang=' + lang}, 60); c.espera_evento('Page.loadEventFired', 90); time.sleep(1.2)
        r = c.chama('Runtime.evaluate', {'expression': '(async()=>{' + PREPARA + MARCA + FIXO + abre + 'await W(400);' + COLETA + '})()', 'awaitPromise': True, 'returnByValue': True}, 120)
        if r.get('exceptionDetails'): return None
        return set(json.loads(r['result']['value']))
    res = {'en': {}, 'es': {}}
    for nome, abre, _ in CENAS:
        pt = tela('pt', abre)
        if pt is None: print(nome, 'erro ao abrir em pt'); continue
        for l in ('en', 'es'):
            v = tela(l, abre)
            if v is None: print(nome, l, 'erro'); continue
            falta = sorted(p for p in (pt & v) if p not in D[l])
            for p in falta: res[l].setdefault(p, []).append(nome)
            print('%-20s %s: pedaços pt %-4d · iguais na tela %-4d · sem chave %d' % (nome, l, len(pt), len(pt & v), len(falta)), flush=True)
    for l in ('en', 'es'):
        print('=====', l, 'pedaços sem chave que continuam iguais ao português:', len(res[l]))
    if a.saida: json.dump(res, open(a.saida, 'w'), ensure_ascii=False, indent=1)

if __name__ == '__main__':
    main()
