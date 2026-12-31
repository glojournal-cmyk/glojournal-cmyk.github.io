import json
r=list(map(json.loads,open('results.jsonl')))
t={(x['driver'],x['arm'],x['day']):x for x in map(json.loads,open('replay.jsonl'))}
for a in r:
 if a['days']!=365:continue
 b=t[('a157'if a['driver']=='A'else'candidate'),a['arm'],365]
 print(a['driver'],a['arm'],a['changed'],*[a['stats'][k]for k in ['unique','peak','weak','due','cross_ID','cross_family','within_family','all_same_day']],a['bands']['french'].get('4',0),a['subjects']['french'],b['eligible_weak'],b['prior_day'])
