#!/usr/bin/env python3
"""Sonda de opções (§12, 02/12): em cada módulo da lista, clica em cada caixa de marcar de cada aba e diz o que mudou no projeto além dela
(outro campo, o vizinho, quantidade de módulos). Só mede.
    python3 tools/sondas/opcoes_varredura.py tools/sondas/limites_modulos.txt saida.json [--cdp http://localhost:9704] [--url http://localhost:8705/editor.html]"""
import sys, json, os, argparse
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, AQUI)
import limites_varredura as L

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('lista'); ap.add_argument('saida')
    ap.add_argument('--cdp', default='http://localhost:9704'); ap.add_argument('--url', default='http://localhost:8705/editor.html'); ap.add_argument('--seg', action='store_true', help='em vez das caixas de marcar, os botões de segmento (.stc) e as listas'); ap.add_argument('--sim', action='store_true', help='com --botoes: quando o clique abre uma pergunta, responde que sim e mede'); ap.add_argument('--tela', default='1366x900', help='largura x altura da área do editor'); ap.add_argument('--botoes', action='store_true', help='todos os outros botões do painel (escolhas: tipo de porta, puxador, dobradiça…)')
    a = ap.parse_args(); js = open(os.path.join(AQUI, 'opcoes_sonda.js'), encoding='utf-8').read(); res = []
    for amb, nome in [x.split('|') for x in open(a.lista, encoding='utf-8').read().strip().splitlines()]:
        o = L.roda('var NOME=%s,AMB=%s,SEG=%d;' % (json.dumps(nome), json.dumps(amb), 2 if a.botoes else 1 if a.seg else 0) + ('var SIM=%d;' % (1 if a.sim else 0)) + js, int(a.tela.split('x')[0]), int(a.tela.split('x')[1]), a.cdp, a.url); res.append(o)
        print(nome, '| cliques', o.get('n'), '| com efeito além da opção', len(o.get('opcoes', [])), '| suspeitos', len([x for x in o.get('opcoes', []) if x['sus']]), '| erros', len(o.get('erros', [])), o.get('ERRO', '')[:200], flush=True)
        json.dump(res, open(a.saida, 'w', encoding='utf-8', errors='replace'), ensure_ascii=False, indent=1)

if __name__ == '__main__':
    main()
