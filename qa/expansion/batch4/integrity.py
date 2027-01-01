"""Cross-check the delivered prompt frames against complete references, without calling the app marker."""
import json,re
from pathlib import Path
from collections import Counter
base=Path(__file__).resolve().parent
assets=base.parents[2]/'assets'
load=lambda f:json.loads(f.read_text())
packets=[z for p in assets.glob('claim-[0-9]*.js') for z in json.loads(p.read_text().split('export default ',1)[1])]
claims={z[0] for z in load(base/'claims.json')}
keys=set()
for q in packets:
 k=q['id'];assert k not in keys;keys.add(k)
 c=q['_claim'];model=q['answer']['modelAnswer']
 if c['kind']=='frame':
  frame=q['prompt'].split('completed statement.\n')[-1]
  slots=iter(c['slots'])
  sets=[]
  def restore(m):
   word=next(slots);choices=m[1].split(' / ')
   if len(choices)>1:
    assert word in choices and not any(set(choices)&s for s in sets)
    sets.append(set(choices))
   else:assert re.fullmatch(m[1].replace('_','[a-z]'),word),k
   return word
  assert re.sub(r'\[([^\]]+)\]',restore,frame)==model,k
  assert next(slots,None)==None
 elif c['kind']=='restore':
  mask=q['prompt'].splitlines()[-1].split('  ·  ')[0]
  assert len(mask)==len(model)
  assert all(a=='_' or a.lower()==b.lower() for a,b in zip(mask,model))
  assert '['+''.join(b for a,b in zip(mask,model) if a=='_')+']' in c['forms']
 elif c['kind']=='set':
  assert len(set(s.lower() for g in c['groups'] for s in g))==sum(map(len,c['groups']))
 else:raise ValueError(k)
assert claims==keys and len(keys)==1618
math=set(load(base/'finals.json'))
excl={k for p in base.glob('hold*.json') for k,why,note in load(p) if why and note}
assert len(math)==129 and len(excl)==1996 and len(math|keys|excl)==3743
print('PASS',Counter(q['_claim']['kind'] for q in packets),len(math),len(excl))
