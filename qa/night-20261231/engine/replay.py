import json,collections,sys
for d in sys.argv[1:]:
 log=json.load(open(d+'/paired.json'))
 index={(t,j):rows for t,j,_,rows in log}
 baseline=log[0][0]
 for t in ['a157','candidate']:
  counts=collections.Counter();exposure=collections.Counter();last={}
  for j in range(365):
   prev={r[0] for r in index.get((baseline,j-1),[])}
   for i,s,c,task,priority,wrong,due in index[t,j]:
    counts['prior_day']+=i in prev
    counts['prior_week']+=i in last and j-last[i]<=7
    counts['at_least_15']+=exposure[i]>=15
    counts['unseen']+=not exposure[i]
    counts['eligible_weak']+=bool(wrong)
    counts['eligible_due']+=bool(due)
   for i in {r[0]for r in index[baseline,j]}:
    last[i]=j;exposure[i]+=1
   if j+1 in (30,90,180,365):print(json.dumps(dict(driver=baseline,arm=t,day=j+1,**counts)))
