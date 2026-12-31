from collections import defaultdict
from pathlib import Path
import json,csv,sys
p=Path(sys.argv[1]);a,b=[json.loads((p/(n+'.json')).read_text())for n in ['chromium','webkit']]
assert a==b
g=defaultdict(list)
for i,s,f,v,k,d,r in a:
 assert k is d and d is r
 g[i,s,f].append((v,k))
assert len(g)==206
w=csv.writer(sys.stdout);w.writerow(['id','subject','format','accepted','negative','choice_negatives','agreement_both_engines'])
for (i,s,f),arr in sorted(g.items()):
 yes=sum(k for v,k in arr);no=len(arr)-yes
 assert yes and no
 if f=='mc_single':assert yes==1 and len(set(v for v,k in arr))==len(arr)
 w.writerow([i,s,f,yes,no,no if f=='mc_single' else 0,'PASS'])
