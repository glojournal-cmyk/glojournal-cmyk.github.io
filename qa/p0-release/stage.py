from pathlib import Path
import json,subprocess,hashlib,sys
root=Path('qa/p0-release')
old=json.loads((root/'delta.json').read_text())
stage=Path('staging');p=stage/'public'
sha=lambda b:hashlib.sha256(b).hexdigest()
mapping=json.loads((root/'audio.json').read_text())
m=json.loads((p/'core-manifest.json').read_text())
assert m['source'].startswith('cc83b388') and len(m['files'])==1842
for f in ('assets/primary-progress-compact-20261226.js','assets/star-map-gallery-20261004.js'):
 assert sha((p/f).read_bytes())==m['files'][f]
 data=Path(f).read_bytes()
 if 'compact-' in f:assert b'function admitPublisherImage' in data
 else:assert b'subscribeWhenReady' in data
 (p/f).write_bytes(data)
 m['files'][f]=sha(data)
(p/'core-manifest.json').write_text(json.dumps(m,sort_keys=True))
subprocess.run([sys.executable,'tools/prepare-independent.py'],cwd=stage,check=True)
m=json.loads((p/'core-manifest.json').read_text())
for f,(before,after) in old.items():
 assert f.startswith(('assets/','content/')) and '..' not in f and m['files'].get(f)==before
 data=Path(f).read_bytes()
 if not f.startswith('assets/speech-'):assert sha(data)==after,f
 (p/f).parent.mkdir(parents=True,exist_ok=True)
 (p/f).write_bytes(data);m['files'][f]=sha(data)
for f,h in m['files'].items():
 b=b''.join((p/('pdf-piece-'+str(i)+'.bin')).read_bytes() for i in range(2)) if f.endswith('French_Future_Tense_Image_Notes.pdf') else (p/f).read_bytes()
 assert sha(b)==h,f
assert len(m['files'])==1933
m['source']=__import__('os').environ['GITHUB_SHA']
(p/'core-manifest.json').write_text(json.dumps(m,sort_keys=True))
(p/'source.json').write_text(json.dumps(dict(source=m['source'],runtime='a168202701010001',count=1933)))
print('COMPATIBLE WRAPPER 1933',m['source'],sha((p/'core-manifest.json').read_bytes()))
import base64
files={}
corpus={}
for packet in sorted(p.glob('assets/guided-[0-9]*.js')):
 for q in json.loads(packet.read_text()[15:]):
  if '_clip' in q:corpus[q['id']]=q
assert len(mapping)==len(corpus)==446
hits=[]
for id,key,fn,digest in mapping:
 assert corpus[id]['_clip']==[fn,key]
 if fn not in files:files[fn]=json.loads((p/'assets'/fn).read_text()[15:])
 assert sha(base64.b64decode(files[fn][key],validate=True))==digest
 hits.append([key,fn])
assert len(set(k for k,f in hits))==441
targets=json.loads((root/'targets.json').read_text())
filtered=[z for z in hits if z[0] in {r['key'] for r in targets}]
assert len(filtered)==23
Path('speech-test.json').write_text(json.dumps(filtered))
print('VERIFIED ALL 446 MAPPINGS, 441 CLIPS, 23 AFFECTED')
