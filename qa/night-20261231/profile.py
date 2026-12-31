from lib import *
import gzip
d=json.load(open('run/resolved.json'));a,b=[[json.loads(l)for l in open('run/screen-'+e+'.jsonl')]for e in ['chromium','webkit']]
assert a==b
A={z[0]:z for z in a}
k={r[1]:r for r in sheet('0-4')};assert len(k)==20258 and set(k)==set(r[1] for r in rows)
assert len(set(r[0]for r in sheet('0-8')))==118
out=P('night');out.mkdir(exist_ok=True)
writer=csv.writer(open(out/'phase1.csv','w'))
writer.writerow('subject id source_category primary_gate format source payload_sha256 accepted_probes negative_probes unexpected_indexes exceptions issue'.split())
for r in rows:
 i=r[1];q=d.get(i,[None,None])[1];digest=hashlib.sha256(json.dumps(q,ensure_ascii=False,sort_keys=True,separators=(',',':')).encode()).hexdigest() if q else ''
 writer.writerow([r[0],i,r[3],k[i][4],r[8],r[21],digest,*A.get(i,[i,0,0,'',0,'not tested by shared marker'])[1:]])
print('written',len(rows),'identical engine probes',sum(r[1]+r[2] for r in a),'issues',sum(1 for r in a if any(r[3:])))
