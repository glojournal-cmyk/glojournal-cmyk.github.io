"""Build an isolated static mirror or verify a staged one. Never writes to a live site."""
import hashlib, json, os, re, shutil, sys
from pathlib import Path
root=Path(__file__).resolve().parents[1]
def require(ok,reason):
    if not ok: raise SystemExit(str(reason))
def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def check(p):
    require(root in p.resolve().parents and p.is_file() and not p.is_symlink(),f'Invalid source {p}')
    return p.relative_to(root).as_posix()
dirs='repair assessment assets art study __grok content garden progress session play scholar scholar-marking-v8 public notes extras pet'.split()
paths={check(p) for d in dirs for p in (root/d).rglob('*') if p.is_file()}
paths.update(check(p) for p in root.iterdir() if p.suffix in {'.html','.css','.js','.webmanifest','.svg','.jpg'})
paths.add('manifest-icons-reference.json')
# Runtime-supplied local references, including lazy imports and review-only files.
literal=re.compile(r"""["'\x60(]((?:/|\.\.?/)[-\w/%.]+\.(?:js|mjs|json|css|webmanifest|svg|jpe?g|png|avif|webp|woff2?|gif|mp3|pdf))(?=[#?"'\x60)])""")
for name in ('candidate_manifest','bank','schedule'):
    paths.add(f'qa-staging/maths-academic-gate-20261129/{name}.json')
pending=list(paths)
release=re.search(r'runtime=(a\d{15})',(root/'index.html').read_text())[1]
registered=set()
while pending:
    item=pending.pop()
    f=root/item
    check(f)
    if f.suffix not in ('.js','.mjs','.css','.svg','.json','.html','.webmanifest'):continue
    text=f.read_text()
    if f.suffix in ('.js','.mjs','.html'):
        for token in re.findall(r'[?&]runtime=(a\d{15})',text):
            require(token==release, f'mixed release: {item}: {token}')
        for sw in re.findall(r"""serviceWorker\s*\.register\(\s*['"]([\w/.-]+)['"]""",text):
            registered.add(sw)
            require(sw.startswith('/') and sw[1:] in paths,'missing or ambiguous worker '+sw)
    for ref in literal.findall(text):
        key=check((root/ref[1:] if ref.startswith('/') else f.parent/ref).resolve())
        if key not in paths:
            require(key.startswith(('qa-staging/','preview/')), 'Review new public dependency: '+key)
            pending.append(key);paths.add(key)
for f in ('assets/primary-progress-compact-20261226.js','assets/index-BLVOhKhN.core.js'):
    require(release in (root/f).read_text(),'runtime mismatch '+f)
manifest=json.loads((root/'__grok/manifest.webmanifest').read_text())
require(manifest['display']=='standalone' and manifest['start_url']=='/','Unexpected PWA start')
require(all(x['src'].lstrip('/') in paths for x in manifest['icons']),'Missing PWA icon')
target=Path(sys.argv[2]).resolve()
if sys.argv[1]=='build':
    require(not target.exists() and root!=target and root not in target.parents,'Use a new directory outside checkout')
    for key in sorted(paths):
        dst=target/key;dst.parent.mkdir(parents=True,exist_ok=True)
        shutil.copyfile(root/key,dst)
else:require(sys.argv[1]=='verify','expected build or verify')
data={key:digest(root/key) for key in sorted(paths)}
for key,sha in data.items():
    dest=target/key
    require(dest.is_file() and target in dest.resolve().parents and digest(dest)==sha,'Missing or changed: '+key)
record={'runtime':release,'workers':sorted(registered),'files':data}
f=target/'core-manifest.json'
if sys.argv[1]=='build':f.write_text(json.dumps(record,sort_keys=True)+'\n')
else:require(json.loads(f.read_text())==record,'manifest mismatch')
print(release,len(paths),'matched; registered workers',sorted(registered))
