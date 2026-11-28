import json,sys
S=sys.argv[1];D=json.load(open(S+'/info.json',encoding='utf-8'))
COR={'Lateral':('#7fa7d9','#5b86bd','#a9c6ea'),'Base':('#e9dcc0','#cdbd9a','#f4ecd9'),'Rodapé':('#6b5a45','#54452f','#8a7760'),'Travessa':('#c9a46b','#a9844d','#dcbf8f')}
def cor(n):
    for k in COR:
        if n.startswith(k): return COR[k]
    return ('#ccc','#aaa','#eee')
TOPO=420  # mostra só os 420 mm de baixo
XMAX=1000 # e só o canto esquerdo (600 mm)
def iso(bx,ox,oy,k=0.5):
    zf=max(b['z1'] for b in bx)
    bs=[dict(b,x1=min(b['x1'],XMAX)) for b in bx if b['z1']-b['z0']>2 and b['y0']<TOPO and b['x0']<XMAX]
    bs=sorted(bs,key=lambda b:(b['z1'],b['y0'],-b['x0']))
    out=[]
    def P(x,y,z):
        back=zf-z;return (ox+(x-400)*k+back*k*0.55,oy-(y*k)-back*k*0.32)
    for b in bs:
        x0,x1,y0,y1,z0,z1=b['x0'],b['x1'],b['y0'],min(b['y1'],TOPO),b['z0'],b['z1']
        f,s,t=cor(b['n'])
        poly=lambda pts,c:out.append('<polygon points="%s" fill="%s" stroke="#222" stroke-width="1.1"/>'%(' '.join('%.1f,%.1f'%P(*p) for p in pts),c))
        poly([(x1,y0,z1),(x1,y0,z0),(x1,y1,z0),(x1,y1,z1)],s)   # lado direito
        poly([(x0,y1,z1),(x1,y1,z1),(x1,y1,z0),(x0,y1,z0)],t)   # topo
        poly([(x0,y0,z1),(x1,y0,z1),(x1,y1,z1),(x0,y1,z1)],f)   # frente
    return '\n'.join(out)
def frente(bx,ox,oy,k=0.5,xmax=XMAX,ymax=TOPO):
    zf=max(b['z1'] for b in bx);o=[]
    bs=[b for b in bx if b['z1']-b['z0']>2 and b['x0']<xmax and b['y0']<ymax]
    for b in sorted(bs,key=lambda b:b['z1']):
        f=cor(b['n'])[0];rec=zf-b['z1'];x1=min(b['x1'],xmax);y1=min(b['y1'],ymax)
        o.append('<rect x="%.1f" y="%.1f" width="%.1f" height="%.1f" fill="%s" stroke="#222" stroke-width="1" %s/>'%(ox+(b['x0']-400)*k,oy-y1*k,(x1-b['x0'])*k,(y1-b['y0'])*k,f,'stroke-dasharray="5 3" fill-opacity=".5"' if rec>20 else ''))
    o.append('<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="#333" stroke-width="2"/>'%(ox-30,oy,ox+(xmax-400)*k+10,oy))
    return '\n'.join(o)
def mini(bx,ox,oy,k=0.075):
    o=[];zf=max(b['z1'] for b in bx)
    for b in sorted([b for b in bx if b['z1']-b['z0']>2],key=lambda b:b['z1']):
        o.append('<rect x="%.1f" y="%.1f" width="%.1f" height="%.1f" fill="%s" stroke="#222" stroke-width=".6"/>'%(ox+(b['x0']-400)*k,oy-b['y1']*k,(b['x1']-b['x0'])*k,(b['y1']-b['y0'])*k,cor(b['n'])[0]))
    o.append('<rect x="%.1f" y="%.1f" width="%.1f" height="%.1f" fill="none" stroke="#c62828" stroke-width="1.5" stroke-dasharray="3 2"/><text x="%.1f" y="%.1f" font-size="12" fill="#555">módulo inteiro</text>'%(ox,oy-TOPO*k,(880-400)*k,TOPO*k,ox,oy+16))
    return '\n'.join(o)
def cota(x1,y1,x2,y2,t,dx=0,dy=0,cor_='#c62828'):
    mx,my=(x1+x2)/2+dx,(y1+y2)/2+dy
    return '<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="%s" stroke-width="1.4" marker-start="url(#a)" marker-end="url(#a)"/><text x="%.1f" y="%.1f" font-size="15" fill="%s" text-anchor="middle" font-weight="700">%s</text>'%(x1,y1,x2,y2,cor_,mx,my,cor_,t)
TXT={'1':('Laterais descem até o chão. A base fica ENTRE as laterais, 100 mm acima do chão. O rodapé da frente e o de trás ficam entre as laterais; o da frente recuado 50 mm. As próprias laterais fecham os lados do rodapé.','É o que o app já faz hoje com “Laterais até o piso” (Ajustes › Montagem da caixa, e por módulo).'),
     '2':('A base vai de ponta a ponta, na largura toda (1800). As laterais ficam EM CIMA da base. Embaixo, o rodapé (pedestal): frente recuada 50 mm, trás e os dois lados, na largura toda.','É a montagem padrão de hoje do guarda-roupa, do multiuso e das torres. Altura do rodapé = a digitada no módulo (100).'),
     '3':('Mesma montagem do (2). A diferença está só na altura do rodapé: ele nasce com a altura padrão dos Ajustes (Rodapé estrutura).','A definir com o Adauto. A leitura do Chefe é que o rodapé acompanha os Ajustes. Mas mudar os Ajustes NÃO pode mudar sozinho um módulo que já existe (§12): proposta = segue os Ajustes ao criar e depois só por botão, com prévia.')}
cols=[]
for k in ('1','2','3'):
    v=D[k];bx=v['BX']
    W=520
    svg_iso=iso(bx,30,330)
    fr=frente(bx,60,620,xmax=880)
    mn=mini(bx,420,640,k=0.05)
    lat=[b for b in bx if b['n'].startswith('Lateral esquerda') and b['z1']-b['z0']>2][0]
    base=[b for b in bx if b['n']=='Base inferior' and b['z1']-b['z0']>2][0]
    kk=0.5;X=lambda x:60+(x-400)*kk;Y=lambda y:620-y*kk
    cotas=cota(X(880)+18,Y(0),X(880)+18,Y(100),'100',dx=22,dy=5)+'<text x="%.1f" y="%.1f" font-size="13" fill="#c62828">rodapé</text>'%(X(880)+26,Y(50)+24)
    cotas+='<text x="%.1f" y="%.1f" font-size="13" fill="#8d6e00">base 15</text>'%(X(880)+8,Y(115)-6)
    cotas+='<text x="%.1f" y="%.1f" font-size="14" fill="#1565c0" font-weight="700">lateral: começa %s</text>'%(X(400)+12,Y(330),'no CHÃO (y 0)' if lat['y0']<1 else 'EM CIMA da base (y %d)'%round(lat['y0']))
    cotas+='<text x="%.1f" y="%.1f" font-size="14" fill="#8d6e00" font-weight="700">base: %s</text>'%(X(400)+12,Y(250),'ENTRE as laterais (começa em x 15)' if base['x0']>401 else 'de ponta a ponta (começa em x 0)')
    cotas+='<text x="%.1f" y="%.1f" font-size="13" fill="#555">rodapé da frente 50 mm recuado (tracejado)</text>'%(X(400)+12,Y(-60))
    rows=''.join('<tr><td>%s</td><td>%d × %d</td><td>%d</td></tr>'%(p['n'],p['c'],p['l'],p['q']) for p in v['L'])
    cols.append('''<div class="col"><h2>(%s) %s</h2><p class="d">%s</p>
<svg width="%d" height="700" viewBox="0 0 %d 700"><defs><marker id="a" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#c62828"/></marker></defs>
<text x="10" y="22" font-size="14" fill="#555">Perspectiva do canto esquerdo de baixo (600 × 420 mm), sem portas nem fundo</text>%s
<text x="10" y="390" font-size="14" fill="#555">Frente do mesmo canto, com cotas · à direita, o módulo inteiro</text>%s%s%s</svg>
<table><tr><th>Peça (corte)</th><th>C × L (mm)</th><th>Qtd</th></tr>%s</table><p class="n">%s</p></div>'''%(k,v['nm'],TXT[k][0],W,W,svg_iso,fr,cotas,mn,rows,TXT[k][1]))
leg=''.join('<span><i style="background:%s"></i>%s</span>'%(COR[c][0],c) for c in COR)
html='''<!doctype html><html><head><meta charset="utf-8"><style>body{font-family:Inter,system-ui,sans-serif;margin:24px;background:#fff;color:#1b1f27;width:1660px}h1{font-size:26px;margin:0 0 4px}.sub{color:#555;margin:0 0 14px}.cols{display:flex;gap:22px}.col{flex:1;border:1px solid #d6dbe3;border-radius:14px;padding:14px;background:#fbfbfc}h2{font-size:19px;margin:0 0 6px}.d{font-size:14px;min-height:74px;margin:0 0 6px}table{border-collapse:collapse;width:100%%;font-size:13px}th,td{border-top:1px solid #e3e6eb;padding:4px 6px;text-align:left}th{color:#555}.n{font-size:13px;color:#7a4b00;background:#fff6e0;border-radius:8px;padding:8px;margin:10px 0 0}.leg span{margin-right:16px;font-size:14px}.leg i{display:inline-block;width:14px;height:14px;border:1px solid #222;margin-right:5px;vertical-align:-2px}</style></head><body>
<h1>Montagem da caixa · 3 opções · guarda-roupa 2 vãos 1800 × 2400 × 550, chapa 15, rodapé 100</h1>
<p class="sub">Desenho próprio do Arquemestre. As medidas saem do cálculo de peças do app (partsOf), as mesmas do 2D, do 3D, da lista e do corte. Fundo e portas ficaram fora para mostrar a base.</p>
<p class="leg">%s</p><div class="cols">%s</div></body></html>'''%(leg,''.join(cols))
open(S+'/base_montagem.html','w',encoding='utf-8').write(html)
print('ok')
