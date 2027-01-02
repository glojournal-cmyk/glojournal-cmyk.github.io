from pathlib import Path
import json,subprocess,hashlib,sys,re,os
root=Path('qa/p0-release')
old=json.loads((root/'delta.json').read_text())
stage=Path('staging');p=stage/'public'
sha=lambda b:hashlib.sha256(b).hexdigest()
continuity='--continuity' in sys.argv
pause='--pause' in sys.argv
assert not pause or continuity
replay_files=['assets/daily-task-presentation-20261004.js','assets/daily-v3-vocab-recovery-ledger-20261206.js', 'assets/daily-v3-recovery-evidence-candidate.js']
continuity_delta={
    'assets/daily-subject-scope-20261230.js',
    'assets/daily-tasks-v3-20261122.js',
    'assets/home-rpg-live-20261019.js',
    'assets/index-BLVOhKhN.js',
    'assets/daily-approved-slot-view-20261206.js',
    'assets/daily-v3-pinned-recovery-plan-20261206.js',
    'assets/quiz-session-y8fix-20260920.js',
    'assets/selection.js',
    'assets/study._subject.practise-y8fix-20260920.js',
} if continuity else set()
validated='adccf6e078865c280e00b3a5ddf1c4d7a5e2bc5e'
mapping=json.loads((root/'audio.json').read_text())
m=json.loads((p/'core-manifest.json').read_text())
assert m['source'].startswith('cc83b388') and len(m['files'])==1842
early=['assets/primary-progress-compact-20261226.js','assets/star-map-gallery-20261004.js']
if continuity:early.extend(('assets/session-reflection-20261004.js','assets/recovery-progress-20261012.js','assets/session._kind-WQJEPsST.js','assets/practice-drafts-20261004.js','assets/fixed-study-surface-20261231.js'))
for f in early:
 assert sha((p/f).read_bytes())==m['files'][f]
 data=Path(f).read_bytes()
 if 'compact-' in f:assert b'function admitPublisherImage' in data
 if 'star-map-' in f:assert b'subscribeWhenReady' in data
 if 'practice-drafts-' in f:assert b'function stageInput' in data
 (p/f).write_bytes(data)
 m['files'][f]=sha(data)
(p/'core-manifest.json').write_text(json.dumps(m,sort_keys=True))
if os.name=='nt':
 # Use the same POSIX manifest keys and LF bytes as the Linux runner.
 tool=stage/'tools/prepare-independent.py'
 source=tool.read_text().replace('str(file.relative_to(p))','file.relative_to(p).as_posix()').replace('file.write_text(data)',"file.write_bytes(data.encode('utf-8'))")
 tool.write_bytes(source.encode('utf-8'))
subprocess.run([sys.executable,'tools/prepare-independent.py'],cwd=stage,check=True)
m=json.loads((p/'core-manifest.json').read_text())
for f,(before,after) in old.items():
 assert f.startswith(('assets/','content/')) and '..' not in f and m['files'].get(f)==before
 data=Path(f).read_bytes()
 if f in continuity_delta:
  original=subprocess.check_output(['git','show',f'{validated}:{f}'])
  assert sha(original)==after,f
 elif not f.startswith('assets/speech-'):assert sha(data)==after,f
 (p/f).parent.mkdir(parents=True,exist_ok=True)
 (p/f).write_bytes(data);m['files'][f]=sha(data)
if continuity:
 for f in replay_files:
  assert sha((p/f).read_bytes())==m['files'][f]
  data=Path(f).read_bytes()
  (p/f).write_bytes(data);m['files'][f]=sha(data)
if continuity:
 # Keep both independent-wrapper protections and its exact origin binding.
 evidence='assets/first-answer-store-v2.js'
 src=Path(evidence).read_text()
 original=(p/evidence).read_bytes()
 assert sha(original)==m['files'][evidence]=='de77a1ed4e5ab2bd1935fbc9f385ef6c767d5dadc75727ffc99e523212c0232d'
 def wrapped(s):
  for before,after in [
   ('https://scholars-garden-study-6b20.vercel.app','https://garden-study-cc83b38-6b20.glo-journal.workers.dev'),
   ("const e=Error('unknown commit');stop(e);no(e)","const e=Error('unknown commit');if(mode==='readonly')e.code='evidence-read-timeout';stop(e);no(e)"),
   ("if(delay===400||e?.message!=='open timeout')throw e","if(delay===400||(e?.message!=='open timeout'&&!(initial&&e?.code==='evidence-read-timeout')))throw e")]:
   assert s.count(before)==1
   s=s.replace(before,after)
  return s.encode()
 data=wrapped(src)
 (p/evidence).write_bytes(data);m['files'][evidence]=sha(data)
if pause:
 # Preserve historical readers, checked positions, archive and the award
 # journal. Stop expanded issuance and new vocabulary ordering only.
 pause_edits={
  'assets/selection.js':(' return day>=first&&', ' return false&&day>=first&&'),
  'assets/daily-tasks-v3-20261122.js':(
   "issued?task:{...task,vocabularyOrder:'exposure-v1'}",
   'task'
  ),
 }
 for f,(before,after) in pause_edits.items():
  file=p/f
  data=file.read_bytes()
  assert data.count(before.encode())==1,f
  data=data.replace(before.encode(),after.encode())
  file.write_bytes(data);m['files'][f]=sha(data)
if continuity:
 # The pinned wrapper caches assets by URL. Use distinct URLs for the
 # changed modules and the codec while keeping the receiver runtime token.
 # Patch the pinned independent renderer, never a different bundled version.
 core='assets/index-BLVOhKhN.core.js'
 data=(p/core).read_bytes()
 assert sha(data)==m['files'][core]=='199ce98e8383770c1bedb67e35f1ce3090a2d508d7148ecfd47ebc6161396dfb'
 old_gate=b'if(S(i)&&typeof sessionStorage<`u`){let e=`tanstack_router_reload:'
 assert data.count(old_gate)==1
 guard=Path('qa/p0-release/route-departure.js').read_bytes()
 data=guard+data.replace(old_gate,b'if(sgDeparture&&S(i))throw sgDeparture.untilReturn;'+old_gate)
 (p/core).write_bytes(data)
 m['files'][core]=sha(data)
 versioned={Path(core).name}|{Path(f).name for f in (*early,*continuity_delta,*replay_files)}
 # Previous production assets stay immutable in installed clients for 30 min.
 # Cover transitive imports from unchanged modules as well as the entry.
 versioned.update(Path(f).name for f in old if f.endswith('.js') and not f.startswith('assets/speech-') and old[f][0])
 paths={Path(f).name:f for f in m['files'] if Path(f).name in versioned}
 assert set(paths)==versioned
 if pause:versioned.update(Path(f).name for f in pause_edits)
 aliases={}
 pattern=re.compile(r"""['"`](?:\./|/assets/|\.\./)((?:math-study/)?[^'"`\s/]+\.js(?:\?[^'"`\s]*)?)['"`]""")
 token=sha(b''.join((p/paths[f]).read_bytes() for f in sorted(versioned)))[:16]
 for file in p.rglob('*.js'):
  if file.name.startswith('speech-'):continue
  for spec in pattern.findall(file.read_text(encoding='utf-8')):
   name=spec.split('?')[0].split('/')[-1]
   if name in versioned:
    url='/'+paths[name]+spec[len(spec.split('?')[0]):]
    aliases[url]=url+('&' if '?' in url else '?')+'continuity='+token
    if name in ('home-rpg-live-20261019.js','star-map-gallery-20261004.js'):
     aliases[url+'&foregroundRetry=1']=aliases[url]+'&foregroundRetry=1'
 specifiers={alias.rsplit('/',1)[-1].split('?')[0] for alias in aliases}
 missing=versioned-specifiers-{'primary-progress-compact-20261226.js'}
 assert not missing,missing
 import_map=re.compile(r'(<script type="importmap">)(.*?)(</script>)')
 for file in p.rglob('*.html'):
  html=file.read_text(encoding='utf-8')
  if not import_map.search(html):continue
  def version_imports(match):
   imports=json.loads(match[2])
   imports['imports'].update(sorted(aliases.items()))
   return match[1]+json.dumps(imports,separators=(',',':'))+match[3]
  # Hydration recreates the module script from the serialized route manifest.
  # Keep preload, router, direct script and mapped JS imports on one URL.
  entry=[(src,dest) for src,dest in aliases.items() if src.startswith('/assets/index-BLVOhKhN.js?')]
  assert len(entry)==1
  src,dest=entry[0]
  html=html.replace(src,dest)
  assert src not in html.replace(dest,'')
  html=import_map.sub(version_imports,html).replace(
   'primary-progress-compact-20261226.js?runtime=a168202701010001&label=1',
   'primary-progress-compact-20261226.js?runtime=a168202701010001&label=1&continuity='+token)
  for spec,alias in aliases.items():
   html=html.replace('src="'+spec+'"','src="'+alias+'"')
  data=html.encode('utf-8');file.write_bytes(data)
  name=file.relative_to(p).as_posix()
  if name in m['files']:m['files'][name]=sha(data)
if continuity:
 boot='assessment-link.js'
 assert sha((p/boot).read_bytes())==m['files'][boot]=='2a28f2fc020d7c9e656630c95576adb63ba4f89e78b4c50acf43e98e366cc9b2'
 (p/boot).write_bytes(Path(boot).read_bytes());m['files'][boot]=sha(Path(boot).read_bytes())
 guard='assets/gloria-practice-loading-guard-20261025.js'
 assert sha((p/guard).read_bytes())==m['files'][guard]
 (p/guard).write_bytes(Path(guard).read_bytes());m['files'][guard]=sha((p/guard).read_bytes())
 # Use exactly the stylesheet identity used by the hydrated router. A
 # second app.css starts a second @import that WebKit can abort at exit.
 canonical='/app.css?ux=20261013-corrections2'
 alias='/app.css?v=20260930-study1&ux=20261013-corrections2'
 assert canonical in (p/'assets/index-BLVOhKhN.core.js').read_text()
 # Two presentation files and one lazy science packet.
 ui=['assets/garden-ux.js','assets/garden-ux.css','assets/y8-reserve-20270102.js']
 for f in ui:
  assert f not in m['files'] and not (p/f).exists()
  data=Path(f).read_bytes()
  (p/f).write_bytes(data)
  m['files'][f]=sha(data)
 ux='<link rel="stylesheet" href="/'+ui[1]+'?rev='+m['files'][ui[1]][:16]+'"><script defer src="/'+ui[0]+'?rev='+m['files'][ui[0]][:16]+'"></script>'
 for page in p.rglob('*.html'):
  src=page.read_text().replace('/assets/first-answer-store-v2.js?readretry=1"', '/assets/first-answer-store-v2.js?readretry=1&handle='+m['files'][evidence][:16]+'"')
  if '<head>' not in src:continue
  src=src.replace('href="'+alias+'"','href="'+canonical+'"')
  # Keep activation, repair and administrative utilities byte-identical.
  key=page.relative_to(p).as_posix()
  if key in ('index.html','scholar-marking-v8/index.html') or key.startswith(('study/','assessment/','garden/','pet/','play/','scholar/','notes/','progress/','session/')):
   assert '</head>' in src, key
   src=src.replace('</head>',ux+'</head>',1)
   src=re.sub(r'(src="/assessment-link[.]js[?][^"]+)"',lambda x:x[1]+'&ready='+m['files'][boot][:14]+'"',src)
  info='<meta name="garden-build" content="'+os.environ['GITHUB_SHA']+'">'
  src=src.replace('<head>','<head>'+info,1).replace('/'+guard+'?v=1"', '/'+guard+'?v=1&trace='+m['files'][guard][:14]+'"')
  page.write_bytes(src.encode())
  k=page.relative_to(p).as_posix()
  if k in m['files']:m['files'][k]=sha(page.read_bytes())
for f,h in m['files'].items():
 b=b''.join((p/('pdf-piece-'+str(i)+'.bin')).read_bytes() for i in range(2)) if f.endswith('French_Future_Tense_Image_Notes.pdf') else (p/f).read_bytes()
 assert sha(b)==h,f
assert len(m['files'])==(1936 if continuity else 1933)
if continuity:assert len(set(m['files'])-set(ui))==1933
m['source']=os.environ['GITHUB_SHA']
assert re.fullmatch('[a-f0-9]{40}',m['source'])
headers=p/'_headers'
old_source=b'X-Garden-Source: cc83b388a1763c130a757e55402a19432dee6cdb'
assert headers.read_bytes().count(old_source)==1
headers.write_bytes(headers.read_bytes().replace(old_source,b'X-Garden-Source: '+m['source'].encode()))
(p/'core-manifest.json').write_text(json.dumps(m,sort_keys=True))
(p/'source.json').write_text(json.dumps(dict(source=m['source'],runtime='a168202701010001',count=len(m["files"]),issuancePaused=pause)))
print('COMPATIBLE WRAPPER',len(m['files']),m['source'],sha((p/'core-manifest.json').read_bytes()))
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
