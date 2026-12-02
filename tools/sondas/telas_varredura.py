#!/usr/bin/env python3
"""Sonda das telas com muitos botões (§12, 02/12): clica em cada botão da tela, em cópia do projeto, e diz o que mudou. Só mede.
    python3 tools/sondas/telas_varredura.py saida.json [--tela 1366x900] [--so tzbox]"""
import sys, json, os, argparse
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, AQUI)
import limites_varredura as L
TELAS = [('Ambiente', '[data-tzadd="f"]', 'tzbox'), ('Pedra', '[data-additem="cuba"]', 'cbpk'), ('Pedra', '[data-additem="cook"]', 'ckpk'), ('Ambiente', '[data-ambopen]', 'v3')]

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('saida'); ap.add_argument('--cdp', default='http://localhost:9704'); ap.add_argument('--url', default='http://localhost:8705/editor.html')
    ap.add_argument('--tela', default='1366x900'); ap.add_argument('--so', default='')
    a = ap.parse_args(); js = open(os.path.join(AQUI, 'telas_sonda.js'), encoding='utf-8').read(); res = []
    for aba, abre, jan in TELAS:
        if a.so and a.so != jan: continue
        o = L.roda('var ABA=%s,ABRE=%s,JAN=%s;' % (json.dumps(aba), json.dumps(abre), json.dumps(jan)) + js, int(a.tela.split('x')[0]), int(a.tela.split('x')[1]), a.cdp, a.url, t=1800); res.append(o)
        print(jan, '| botões', o.get('total'), '| do segundo nível', o.get('sub'), '| clicados', o.get('n'), '| mudaram o projeto', len(o.get('botoes', [])), '| erros', len(o.get('erros', [])), o.get('ERRO', '')[:200], flush=True)
        json.dump(res, open(a.saida, 'w', encoding='utf-8', errors='replace'), ensure_ascii=False, indent=1)

if __name__ == '__main__':
    main()
