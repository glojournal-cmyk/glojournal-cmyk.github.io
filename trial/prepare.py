from pathlib import Path
import json,hashlib,re
p=Path("staging/public")
source=json.loads((p/'source.json').read_text())
assert source['source']=='93ed9873969db7fd15b69821045f883c0cc6dc79' and not source['issuancePaused']
m=json.loads((p/'core-manifest.json').read_text())
assert len(m['files'])==1935
def put(key,data):
 (p/key).write_text(data)
 if key in m['files']:m['files'][key]=hashlib.sha256((p/key).read_bytes()).hexdigest()
key='assets/first-answer-store-v2.js'
s=(p/key).read_text()
old='https://garden-study-cc83b38-6b20.glo-journal.workers.dev'
assert s.count(old)==1
put(key,s.replace(old,'https://garden-try-5420b5a-672e.glo-journal.workers.dev'))
taught=json.loads(Path('qa/expansion/taught.json').read_text())
assert all(type(v)==bool for v in taught.values())
boot="""(()=>{
 const loc=location
 document.addEventListener('click',e=>{
  if(e.target.closest?.('input[type="file"],a[href*="import-progress"],a[href*="backup"],.rpg-import-control-live')){
    e.preventDefault();e.stopImmediatePropagation();alert("Trial only. No backup or import is needed.")
  }
 },true)
 for(const type of ['drop','dragover'])document.addEventListener(type,e=>{e.preventDefault();e.stopImmediatePropagation()},true)
 try{
   const k="lux-topic-learning-v1"
   if(localStorage.getItem(k)===null&&!localStorage.getItem('lux-scholar-garden-v1'))localStorage.setItem(k,JSON.stringify(SCOPE))
 }catch{}
 document.addEventListener('DOMContentLoaded',()=>{
   document.title='[TRIAL] '+document.title
   const badge=document.createElement('div')
   badge.id='garden-preview-badge'
   badge.textContent='TRIAL  ·  試用版'
   badge.style.cssText='position:fixed;inset:0 auto auto 50%;transform:translateX(-50%);z-index:2147483645;pointer-events:none;background:#133f42;color:#fff0bd;padding:1px 11px 2px;border-radius:0 0 10px 10px;font:700 11px/14px system-ui;letter-spacing:.08em;white-space:nowrap'
   document.body.append(badge)
 })
})()""".replace('SCOPE',json.dumps(taught,separators=(',',':')))
put('assets/study-start-1.js',boot)
put('assets/study-once.js','// Disabled: separate preview; no pairing or transfer.\n')
for f in p.rglob('*.html'):
 key=f.relative_to(p).as_posix()
 if key in ['install.html','cloud-backup.html','emergency-backup.html','encrypted-backup-restore.html','import-progress.html','progress-recovery.html','rescue.html'] or key.startswith('repair/'):
  put(key,'<!doctype html><title>Garden Trial</title><p>Trial only. Import and transfer are unavailable.</p><a href="/">Return to Garden Trial</a>')
  continue
 s=f.read_text()
 if 'study-start-1.js' not in s:
  s=s.replace('<head>','<head><script src="/assets/study-start-1.js"></script>',1)
 s=re.sub('<link[^>]*rel="manifest"[^>]*>','',s,flags=re.I)
 put(key,s)
put('_headers',"""/*
  X-Robots-Tag: noindex, nofollow, noarchive
  Referrer-Policy: no-referrer-when-downgrade
  Content-Security-Policy: connect-src 'self' blob:; form-action 'self'; frame-ancestors 'none'; object-src 'none'
  Cache-Control: no-store
""")
source.update(preview=True,transfer=False)
put('source.json',json.dumps(source))
put('core-manifest.json',json.dumps(m,sort_keys=True))
assert old not in (p/'assets/first-answer-store-v2.js').read_text()
css='assets/garden-ux.css'
extra="""
html.sg-journey::after {
 content:"TRIAL  ·  試用版"; position:fixed;top:0;left:50%;transform:translateX(-50%);
 z-index:2147483645;pointer-events:none;background:#133f42;color:#fff0bd;padding:1px 11px 2px;
 border-radius:0 0 10px 10px;font:700 11px/14px system-ui;letter-spacing:.08em;white-space:nowrap;
}
html.sg-journey #garden-preview-badge,html.sg-journey .rpg-import-control-live{display:none!important}
"""
put(css,(p/css).read_text()+extra)
put('core-manifest.json',json.dumps(m,sort_keys=True))
