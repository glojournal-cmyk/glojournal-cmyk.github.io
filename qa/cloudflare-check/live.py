from pathlib import Path
import requests,hashlib,concurrent.futures,json
host='https://garden-study-cc83b38-6b20.glo-journal.workers.dev'
m=json.loads(Path('cfbuild/public/core-manifest.json').read_text())
def check(path):
 r=requests.get(host+'/'+path,timeout=80)
 f='index.html' if not path else path
 expected=m['files'].get(f) or hashlib.sha256(Path('cfbuild/public',f).read_bytes()).hexdigest()
 assert r.ok and r.url.startswith(host+'/') and hashlib.sha256(r.content).hexdigest()==expected,(path,r.url,r.status_code,len(r.content))
 print('MATCH',path or '/',r.status_code,len(r.content),flush=True)
with concurrent.futures.ThreadPoolExecutor(5) as p:
 list(p.map(check,['','install.html','source.json','core-manifest.json','__grok/manifest.webmanifest','assets/first-answer-store-v2.js','assets/study-once.js','assets/study-start-1.js','assets/index-BLVOhKhN.js','assets/primary-progress-compact-20261226.js','assets/home-rpg-live-20261019.js','assets/recovery-core.js','content/notes/french/French_Future_Tense_Image_Notes.pdf']))
for path in ['__garden/transfer-v1','tools/issue.mjs','cf-worker.mjs']:
 r=requests.get(host+'/'+path,timeout=25); print(path,r.status_code);assert r.status_code in (403,404,405)
