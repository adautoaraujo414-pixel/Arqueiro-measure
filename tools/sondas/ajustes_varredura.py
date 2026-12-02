#!/usr/bin/env python3
"""Sonda dos Ajustes (§12, 02/12): digita 1 e 99999 em cada campo de número dos Ajustes, diz o que o app fez e se algum módulo mudou. Só mede.
    python3 tools/sondas/ajustes_varredura.py saida.json [--cdp http://localhost:9704] [--url http://localhost:8705/editor.html]"""
import sys, json, os, argparse, collections
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, AQUI)
import limites_varredura as L

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('saida'); ap.add_argument('--cdp', default='http://localhost:9704'); ap.add_argument('--url', default='http://localhost:8705/editor.html')
    a = ap.parse_args(); js = 'var VALS=["1","99999"];' + open(os.path.join(AQUI, 'ajustes_sonda.js'), encoding='utf-8').read()
    o = L.roda(js, 1366, 900, a.cdp, a.url); json.dump(o, open(a.saida, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    if 'ERRO' in o: print(o['ERRO'][:500]); return
    print('campos', o['n'], '| aceitou', o['ok'], dict(collections.Counter(c['cls'] for c in o['campos'])), '| mexeu no projeto', len(o['mexeuProjeto']), '| não voltou', len(o['naoVoltou']), '| erros', len(o['erros']))
    for c in o['campos']: print('%-16s| %-46s| %s → %s ficou %s | %s' % (c['cls'][:16], c['rot'][:46], c['de'], c['dig'], c['ficou'], c['msg'][:60]))

if __name__ == '__main__':
    main()
