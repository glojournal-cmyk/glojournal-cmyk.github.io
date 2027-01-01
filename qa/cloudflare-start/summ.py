import json,statistics as st,math,csv
from pathlib import Path
out=Path('garden/qa/cloudflare-start')
def union(pairs,cap):
 last=0;s=0
 for a,b in sorted(pairs):
  b=min(b,cap);s+=max(0,b-max(last,a));last=max(last,b)
 return s
data=[]
for b in ['webkit','chromium']:
 for p in ['baseline','local2','fresh','replica1','replica2']:
  f=Path(p+'-'+b+'.jsonl')
  if not f.exists():continue
  for l in f.read_text().splitlines():
   a=json.loads(l);s=a['stage'];ok=a['ok']
   if not ok:print('FAIL',p,b,s);continue
   app=a['app']
   doc=a['navigation'];res=[x for x in a['resources'] if x[1]<=app and x[2]<=app and x[3]>0]
   net=union([(0,doc[1])]+[(r[1],r[2]) for r in res],app) if p!='local2' else None
   io=union([(x[1],x[2]) for x in a['open']+a['tx'] if len(x)>2 and x[2] and x[1]<=app],app)
   q=max([r[6]-r[1] for r in res if r[6]>0]+[0])
   data.append([b,p,s,app,a.get('paint'),(a['paint']-app if a.get('paint') else None),doc[1],len(res),net,q,io,round(sum(x[1] for x in a['local'].values()),1),a.get('history'),a.get('store'),a.get('rows'),a.get('count')])
with (out/'startup.csv').open('w') as f:
 w=csv.writer(f,lineterminator='\n')
 w.writerow('engine run stage ready_ms eleven_cards_ms after_ready_ms html_ms network_resources network_union_ms longest_request_queue_ms idb_union_ms storage_sync_ms history_observed_ms store_observed_ms attempts daily'.split())
 w.writerows(data)
def stats(r):
 v=sorted(z for z in r if z!=None);return [st.median(v),v[math.ceil(len(v)*.95)-1],v[-1]] if v else []
with (out/'stats.csv').open('w') as f:
 w=csv.writer(f,lineterminator='\n');w.writerow('engine cohort n metric median p95 max'.split())
 for b in ['webkit','chromium']:
  allrows=[x for x in data if x[0]==b and x[1] in ['fresh','replica1','replica2']]
  for name,rows in [('loaded',[x for x in allrows if x[2]!='entry']),('activation',[x for x in allrows if x[2]=='after-activation']),('reload',[x for x in allrows if x[2].startswith('reload-')]),('entry',[x for x in allrows if x[2]=='entry'])]:
   if not rows:continue
   print(b,name,len(rows),stats(r[3] for r in rows),stats(r[4] for r in rows))
   for i,k in [(3,'app'),(4,'cards'),(5,'after-ready'),(6,'html'),(7,'network-resources'),(8,'network-union'),(9,'longest-network-queue'),(10,'idb-union'),(11,'sync')]:
    if name!='entry' or i not in (4,5):w.writerow([b,name,len(rows),k,*stats(r[i] for r in rows)])
