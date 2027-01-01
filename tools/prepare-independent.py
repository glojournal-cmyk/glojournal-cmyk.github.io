import hashlib,json
from pathlib import Path
p=Path('public')
manifest=p/'core-manifest.json'
m=json.loads(manifest.read_text())
assert m['source']=='cc83b388a1763c130a757e55402a19432dee6cdb' and len(m['files'])==1842
h=lambda b:hashlib.sha256(b).hexdigest()
for name,value in m['files'].items():
 file=p/name
 assert not file.is_symlink() and h(file.read_bytes())==value,name
for f in ['assets/first-answer-store-v2.js','assets/study-once.js','assets/study-start-1.js','install.html']:
 file=p/f
 data=file.read_bytes()
 if f=='assets/study-start-1.js':data=Path('tools/garden-device.js').read_bytes()
 if f=='install.html':data=data.replace('在新 App 內選取進度檔。'.encode(),'首次授權後會自動接收，不用選檔。'.encode())
 host=b'https://scholars-garden-study-6b20.vercel.app'
 assert host in data
 data=data.replace(host,b'https://garden-study-cc83b38-6b20.glo-journal.workers.dev')
 if f=='assets/study-once.js':
  assert data.count(b"referrerPolicy:'no-referrer'")==1
  data=data.replace(b"referrerPolicy:'no-referrer'",b"referrerPolicy:'same-origin'")
 file.write_bytes(data)
 if f in m['files']:m['files'][f]=h(data)
page=p/'index.html'
assert b'/assets/study-start-1.js' in page.read_bytes()
page.write_bytes(page.read_bytes().replace(b'/assets/study-start-1.js',b'/assets/study-start-1.js?device=2'))
if 'index.html' in m['files']:m['files']['index.html']=h(page.read_bytes())
ledger=p/'assets/daily-ledger-vault-20261023.js'
data=ledger.read_text()
assert data.count('function start(){')==1
data=data.replace('function start(){',Path('tools/activation-row.js').read_text()+'\nfunction start(){\n if(!receiverReady())return;')
data=data.replace('Promise.resolve().then(()=>restore(store))',"Promise.resolve().then(()=>activationRow(store)).then(()=>restore(store))")
assert 'then(()=>activationRow(store))' in data
def write(file,data):
 file.write_text(data)
 k=str(file.relative_to(p))
 if k in m['files']:m['files'][k]=h(file.read_bytes())
write(ledger,data)
primary=p/'assets/primary-progress-compact-20261226.js'
label=Path('tools/boot-label.js').read_text()
source=primary.read_text()
assert source.count("  ready.catch(e=>{")==1 and source.count("box.append(text,retry,")==1
write(primary,source.replace('  ready.catch(e=>{',label+'  ready.catch(e=>{').replace('box.append(text,retry,','text.textContent+=" ["+startupLabel(e)+"]";box.append(text,retry,'))
url='/assets/daily-ledger-vault-20261023.js?runtime=a168202701010001'
answer=p/'assets/first-answer-store-v2.js'
data=answer.read_text()
for old,new in [
 ("const e=Error('unknown commit');stop(e);no(e)","const e=Error('unknown commit');if(mode==='readonly')e.code='evidence-read-timeout';stop(e);no(e)"),
 ("if(delay===400||e?.message!=='open timeout')throw e","if(delay===400||(e?.message!=='open timeout'&&!(initial&&e?.code==='evidence-read-timeout')))throw e")
]:
 assert data.count(old)==1
 data=data.replace(old,new)
write(answer,data)
evidence='/assets/first-answer-store-v2.js'
im=json.dumps({'imports':{url:url+'&activation=1',evidence:evidence+'?readretry=1'}},separators=(',',':'))
for file in p.rglob('*.html'):
 data=file.read_text()
 if 'a168202701010001' in data and '<head>' in data:
  data=data.replace('primary-progress-compact-20261226.js?runtime=a168202701010001','primary-progress-compact-20261226.js?runtime=a168202701010001&label=1')
  assert 'type="importmap"' not in data
  write(file,data.replace('<head>','<head><script type="importmap">'+im+'</script>',1))

m['origin']='https://garden-study-cc83b38-6b20.glo-journal.workers.dev'
manifest.write_text(json.dumps(m,sort_keys=True))
pdf=p/'content/notes/french/French_Future_Tense_Image_Notes.pdf'
data=pdf.read_bytes();assert len(data)==33207787
(p/'pdf-piece-0.bin').write_bytes(data[:16777216])
(p/'pdf-piece-1.bin').write_bytes(data[16777216:])
pdf.unlink()
headers=json.loads(Path('vercel.json').read_text())['headers'][0]['headers']
# Revalidate documents by default; never apply static rules to the private Worker.
# Same release, short fresh lifetime only for packaged resources.
base='/*\n'+''.join('  '+r['key']+': '+r['value']+'\n' for r in headers if r['key'].lower()!='cache-control')
paths=['/assets/*','/art/*','/app.css','/lux-theme.css','/responsive-foundation.css','/assessment-link.js','/lux-theme.js','/biology-school-link.js','/__grok/manifest.webmanifest']
paths.extend('/pet/'+f.name for f in sorted((p/'pet').glob('*.js')))
assert len(paths)<90
assert all(not x.startswith('/__garden') for x in paths)
(p/'_headers').write_text(base+''.join(path+'\n  Cache-Control: private, max-age=1800, immutable\n' for path in paths))
print('Verified 1842 runtime files, three origin substitutions, separate installer and split PDF.')
