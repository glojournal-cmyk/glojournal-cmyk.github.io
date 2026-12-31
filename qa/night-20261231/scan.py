from lib import *
import gzip,base64
root=P('src')
D=collections.defaultdict(list)
def walk(q,f):
 if isinstance(q,list):
  for x in q:walk(x,f)
 elif isinstance(q,dict):
  for key in ('id','questionId','question_id','qid','sourceId','itemId','originalId','uid'):
   i=q.get(key)
   if isinstance(i,str):D[i].append((f,q));break
  for x in q.values():
   if isinstance(x,(list,dict)):walk(x,f)
for f in sorted(set(y.split(':')[0].strip() for r in rows for y in r[21].split(';'))):
 if f.endswith('.json') and (root/f).exists():
  try:walk(json.loads((root/f).read_text(encoding='utf-8-sig')),f)
  except Exception as e:print(str(e)[:70])
for f in P('run').glob('*.js.json'):walk(json.loads(f.read_text()),f.name[:-5])
walk(json.load(open('run/banks.json')),'curriculum')
out={};missing=C()
for r in rows:
 i=r[1];src=r[21].split(';')[0].split(':')[0]
 options=D[i] or D[i.split(':')[-1]]
 if options:
  f,q=max(options,key=lambda pair:(pair[0]==src or pair[0]==src.split('/')[-1], 'answer' in pair[1],len(pair[1])))
  out[i]=[f,q]
 else:missing[src.split('/')[-1]]+=1
print(len(out),sum(missing.values()),missing.most_common(25))
json.dump(out,open('run/resolved.json','w'),ensure_ascii=False)
