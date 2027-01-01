"""Offline package seal. Check staged content and all declared changes, never a student archive."""
from pathlib import Path
import hashlib,json,sys
a,b=map(lambda x:Path(x).resolve(),sys.argv[1:3])
here=Path(__file__).resolve().parent
def j(p):return json.loads(p.read_bytes())
def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def capture(p):
 return {str(f.relative_to(p)):digest(f) for d in ('assets','content') for f in (p/d).rglob('*') if f.is_file()}
before,after=capture(a),capture(b)
assert before.keys()<=after.keys()
diff={k:[before.get(k),v] for k,v in after.items() if v!=before.get(k)}
proof=j(here/'proof.json');scope=j(here/'scope.json')
extras=[x[4] for x in j(b/'admission.json')]
ids=set(extras)|set(scope['math24'])|set(scope['biology25'])|set(j(here/'aliases.json'))
assert len(set(proof['inactive']))==118 and not ids.intersection(proof['inactive']+proof['hardHolds'])
assert set('phys-nov26-'+v for v in ['d01','d15','d16','r15'])<=ids
assert len(ids)==1122 and len(extras)==901
assert set(scope['science7'])<=ids
assert not ids.intersection(j(here/'legacy-holds.json'))
assert diff==j(here/'manifest.json')
print('PASS',len(diff),'files checked; 118 inactive IDs disjoint')
