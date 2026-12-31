"""Read-only Git preflight. Run inside a complete isolated clone with both refs fetched.
python3 p1-preflight.py <full Work tip> > review.json
No merge or activation. Inspect all non-token changes; this is not an approval gate by itself.
"""
import sys, subprocess as sp, json, re
from collections import Counter
CORE='ad6ac607c1f2cfdab01e241ed433423c69dd1d65'
def git(*args):return sp.check_output(['git','--no-replace-objects',*args])
def tree(sha):
    result={}
    for row in git('ls-tree','-r','-z',sha).split(b'\0'):
        if row:
            meta,path=row.split(b'\t',1)
            mode,kind,obj=meta.decode().split()
            result[path.decode()]=(mode,kind,obj)
    return result
def classify(old,new,path):
    if old==new:return 'unchanged'
    if old is None:return 'added'
    if new is None:return 'removed'
    if old[:2]!=new[:2]:return 'mode-or-type'
    if old[0] not in ('100644','100755') or not path.endswith(('.js','.html','.mjs','.css','.cjs')):return 'substantive'
    a,b=(git('cat-file','blob',v[2]) for v in (old,new))
    # Token normalisation is comparison-only. Never rewrite original question or archive IDs.
    norm=lambda raw:re.sub(rb'(?<![A-Za-z0-9])a\d{15}(?![A-Za-z0-9])',b'<RUNTIME>',raw)
    return 'runtime-only-review' if norm(a)==norm(b) else 'substantive'
def run(other):
    if not re.fullmatch('[0-9a-f]{40}',other):raise SystemExit('full Git SHA required')
    bases=git('merge-base','--all',CORE,other).decode().splitlines()
    if len(bases)!=1:raise SystemExit('ambiguous ancestry')
    base=bases[0]
    b,c,w=map(tree,(base,CORE,other))
    rows=[]
    for path in sorted(set(b)|set(c)|set(w)):
        x,y,z=[t.get(path) for t in (b,c,w)]
        if x==y==z:continue
        left,right=classify(x,y,path),classify(x,z,path)
        flag='same-result' if y==z else 'core-only' if x==z else 'work-only' if x==y else 'shared-review'
        rows.append(dict(path=path,core=left,work=right,decision=flag))
    return dict(base=base,core=CORE,work=other,already_in_core=base==other,summary=dict(Counter(r['decision'] for r in rows)),changes=rows)
if __name__=='__main__':print(json.dumps(run(sys.argv[1]),indent=2))
