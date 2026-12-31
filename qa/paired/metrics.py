from collections import Counter,defaultdict
import json,sys,statistics,csv
from pathlib import Path
def get(d,p):return json.loads((Path(d)/(p+'.json')).read_text())
def metrics(d):
 data=get(d,'paired');sim=get(d,'simresult');bands=get(d,'difficulty')
 m=defaultdict(list)
 for tag,j,sections,items in data:
  assert len(items)==105 and j==len(m[tag])
  m[tag].append((sections,items))
 assert len(m)==2 and all(len(t)==365 for t in m.values())
 for n in [30,90,180,365]:
  changed=sum(x[:3]!=y[:3] for (a,_),(b,_)in zip(*m.values())for x,y in zip(a,b)) if n==365 else None
  for tag,schedule in m.items():
   stats=Counter();sub=Counter();diff=defaultdict(Counter);when=defaultdict(list);hits=Counter()
   for j,(sections,rows) in enumerate(schedule[:n]):
    for i,s,c,task,priority,wrong,due in rows:
     sub[s]+=1;diff[s][str(bands.get(i) or 'NA')]+=1
     if task in ['weakness-review','due-review']:
      stats[task]+=1;hits[task]+=int(priority)
     when[i].append(j)
    for name,idx in [('ID',0),('family',2)]:
     day=defaultdict(set)
     for r in rows:day[r[1],r[idx]].add(r[3])
     stats['cross_'+name]+=sum(len(v)-1 for v in day.values())
     stats['within_'+name]+=len(rows)-sum(map(len,day.values()))
    hist=sim['hist'][tag]
   exposure=[len(v)for v in when.values()]
   gaps=[b-a for ds in when.values()for a,b in zip(ds,ds[1:])]
   allids={i:[v for v in a['days'] if v<=n] for i,a in hist.items()}
   stats.update(dict(unique=len(when),peak=max(exposure),median=statistics.median(exposure),gap=statistics.median(gaps),all_unique=sum(bool(ds)for ds in allids.values()),all_same_day=sum(len(ds)-len(set(ds))for ds in allids.values()),weak=hits['weakness-review'],due=hits['due-review']))
   result=dict(driver=d,days=n,arm=tag,changed=changed,stats=stats,subjects=sub,bands=diff)
   print(json.dumps(result))
for d in sys.argv[1:]:metrics(d)
