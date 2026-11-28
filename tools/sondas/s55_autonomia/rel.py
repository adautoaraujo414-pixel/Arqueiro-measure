import json,sys,collections
for f in sys.argv[1:]:
  d=json.load(open(f));print('=====',f)
  agg=collections.OrderedDict()
  for c,v in d.items():
    if c=='erros_js': print('erros_js',v);continue
    if isinstance(v,str): continue
    for p,x in v.items():
      if isinstance(x,list): dd=x;q=[]
      elif 'ERRO' in x: print('ERRO',c,p,x['ERRO']);continue
      else: dd=x.get('dif',[]);q=x.get('quem',[])
      dd=[y for y in dd if 'wing="∅"→0' not in y]
      if not dd: continue
      k=' ; '.join(sorted(set(y.split('=')[0].split('.',3)[-1] if False else y for y in dd)))[:300]
      agg.setdefault(c,[]).append((p,dd[:8],[y for y in q if not y.split(' ')[1].startswith('S.')][:4]))
  for c,L in agg.items():
    print('##',c)
    prev=None
    for p,dd,q in L:
      s=json.dumps(dd,ensure_ascii=False)
      if s==prev: print('    ',p,'(mesmo)');continue
      prev=s;print('    ',p,s[:500]);[print('        quem',y[:200]) for y in q]
