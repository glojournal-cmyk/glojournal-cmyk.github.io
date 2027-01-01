from pathlib import Path
from collections import defaultdict, Counter
import math,statistics,json,csv,sys
base=Path('results')
out=Path('garden/qa/ready/final')
sha='f9817166ef64f85b608b4340d23be06da4d01032'
def read(b,group):
 f=base/f'{b}-{group}.log'
 if b=='webkit' and group=='interrupt-latin':f=base/'webkit-retry-latin-vocab.log' # initial two Home timeouts reported separately
 if not f.exists():return []
 log=f.read_text()
 if not log.endswith('EXIT 0\n'):return []
 assert log.startswith('CANDIDATE '+sha) or group.startswith('legacy-')
 return log.splitlines()
def values(b,group):
 return [json.loads(x) for x in read(b,group) if x.startswith('{')]
data=defaultdict(list);misses=Counter();mat={};audit=[]
for b in ['chromium','webkit']:
 daily={};recovery={}
 def add(group,step,samples):
  data[b,group,step].extend(samples)
 for group in ['daily','recovery','extra']:
  scope='Daily main' if group=='daily' else 'Recovery'
  for x in read(b,group):
   if x.startswith('METRIC '):
    task,step,value,state=json.loads(x[7:])
    if state=='rendered':add(scope,step,[value])
    else:misses[b,scope,step,state]+=1
   elif x.startswith('DAILY_COMPLETE '):
    task,n=x.split()[1:3];daily[task]=int(n)
   elif x.startswith('RECOVERY_COMPLETION_PASS '):
    task,n=x.split()[2:4];recovery[task]=int(n)
 for sub in ['french','latin']:
  ref=values(b,'legacy-'+sub);trial=values(b,sub)
  if trial and ref:
   assert len(trial)==len(ref)==30
   assert [i['q'] for i in trial]==[i['q'] for i in ref]
   for group,rows in [('a157 '+sub,ref),('Daily '+sub,trial)]:
    assert sum(x['retries'] for x in rows)==0
    add(group,'submit',[x['submit']['ms'] for x in rows])
    add(group,'next',[x['advance']['ms'] for x in rows[:-1]])
    add(group,'finish',[rows[-1]['advance']['ms']])
    audit.append((b,group,round(statistics.mean(x['submit']['cost'].get('parse',[0])[0] for x in rows),2),round(statistics.mean(x['submit']['cost'].get('stringify',[0])[0] for x in rows),2)))
   daily[sub+'-vocab']=len(trial)
  r=values(b,'correct-'+sub)
  if r:
   assert len(r)==31 and r[0]['qid']==r[-1]['qid'] and r[-1]['snap']['progress']==30
   assert all(len(x['snap']['wrong'])==1 and x['snap']['wrong']==r[0]['snap']['wrong'] for x in r)
   add('Correction '+sub,'submit',[x['ms'] for x in r])
 mm=values(b,'maths')
 if mm:
  assert len(mm)==20 and sum(x['wrong'] for x in mm)==2
  for mode in ['daily','recovery']:
   rr=[x for x in mm if x['mode']==mode]
   assert len(rr)==10
   group=mode.title()+' Maths'
   add(group,'submit',[x['submit']['ms'] for x in rr]);add(group,'next',[x['advance']['ms'] for x in rr[:-1]]);add(group,'finish',[rr[-1]['advance']['ms']])
  daily['maths-daily']=10
 print(b,'daily',len(daily),'recovery',len(recovery))
 mat[b]=dict(daily=daily,recovery=recovery)
 if '--final' in sys.argv:
  assert len(daily)==len(recovery)==11 and set(daily)==set(recovery)
  for g in ['online','rollback','rollover','wallet','linked-stops','finish','wrong','correct-latin','correct-french','interrupt-latin','interrupt-french','guard']:assert read(b,g),g
with (out/'times.csv').open('w') as f:
 w=csv.writer(f,lineterminator='\n')
 w.writerow(['engine','session','step','n','median_ms','p95_ms','max_ms','over_target','target_ms'])
 for (b,g,s),v in sorted(data.items()):
  n=len(v);p95=sorted(v)[math.ceil(.95*n)-1];target={'submit':1000,'next':500,'finish':2000}[s]
  w.writerow([b,g,s,n,statistics.median(v),p95,max(v),sum(t>target for t in v),target])
  if p95>target:print('P95 miss',b,g,s,n,p95)
(out/'matrix.json').write_text(json.dumps({'sha':sha,'workflows':mat,'missing_render_samples':[[*k,v] for k,v in misses.items()],'mean_large_parse_and_stringify_counts':audit},indent=2)+'\n')
print('missing render observations',sum(misses.values()))
