import os,sys,threading,subprocess,json
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
mode=sys.argv[1];root=Path(__file__).resolve().parents[1];key='lux-scholar-garden-v1'
codecPath='assets/primary-progress-compact-20261226.js'
current=(root/codecPath).read_text();old=subprocess.check_output(['git','-C',str(root),'show','e73ff701:'+codecPath],text=True);p0=subprocess.check_output(['git','-C',str(root),'show',os.environ.get('SG_ARCHIVE_ROLLBACK_REF','d67ffe81')+':'+codecPath],text=True)
def html(src):return '<script>window.nativeGet=Storage.prototype.getItem;window.nativeSet=Storage.prototype.setItem;</script><script>'+src+'</script><body>probe</body>'
class H(SimpleHTTPRequestHandler):
 def __init__(self,*a,**kw):super().__init__(*a,directory=str(root),**kw)
 def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),H);threading.Thread(target=server.serve_forever,daemon=True).start()
base='http://127.0.0.1:'+str(server.server_port)
with sync_playwright() as p:
 engine=getattr(p,mode);b=engine.launch(executable_path=os.environ.get('SG_BROWSER_EXECUTABLE') or engine.executable_path)
 for n in [3059,10000,20000]:
  c=b.new_context(viewport={'width':1194,'height':834},has_touch=True)
  for path,code in [('candidate',current),('rollback',p0),('legacy',old),('emergency-backup.html',current)]:
   c.route(base+'/'+path,(lambda body: lambda r:r.fulfill(status=200,content_type='text/html',body=body))(html(code)))
  page=c.new_page();page.goto(base+'/candidate');page.evaluate('()=>window.__luxPrimaryProgressCodec.ready')
  raw=page.evaluate("""n=>{const k='lux-scholar-garden-v1',rows=Array.from({length:n},(_,i)=>({attemptId:'synthetic-'+i,questionId:'q-'+i,at:new Date(Date.now()-130*86400000+i*30000).toISOString(),correct:i%2===0,marks:i%2,maxMarks:1}));const raw=JSON.stringify({version:10,state:{xp:1234,daily:[],formalAttemptLog:rows,unlockedOutfits:['day','winter']}});const packed=window.__luxPrimaryProgressCodec.pack(raw);window.nativeSet.call(localStorage,k,packed);window.nativeSet.call(localStorage,k+'-compact-safety-v1',packed);return {raw,packed}}""",n)
  # Emergency route must not start migration.
  page.goto(base+'/emergency-backup.html');page.evaluate('()=>window.__luxPrimaryProgressCodec.ready')
  readOnly=page.evaluate("packed=>nativeGet.call(localStorage,'lux-scholar-garden-v1')===packed",raw['packed'])
  page.goto(base+'/candidate');page.evaluate('()=>window.__luxPrimaryProgressCodec.ready')
  saved=page.evaluate("""()=>{const k='lux-scholar-garden-v1';return {primary:nativeGet.call(localStorage,k),safety:nativeGet.call(localStorage,k+'-compact-safety-v1')}}""")
  assert saved['primary'].startswith('LUX-PROGRESS-LZW1:H1:')
  page.goto(base+'/legacy')
  legacy=page.evaluate("""()=>{try{localStorage.getItem('lux-scholar-garden-v1');return false}catch{return true}}""")
  page.goto(base+'/rollback');page.evaluate('()=>window.__luxPrimaryProgressCodec.ready')
  rollback=page.evaluate("raw=>localStorage.getItem('lux-scholar-garden-v1')===raw",raw['raw'])
  page.goto(base+'/candidate');page.evaluate('()=>window.__luxPrimaryProgressCodec.ready')
  intact=page.evaluate("raw=>localStorage.getItem('lux-scholar-garden-v1')===raw",raw['raw'])
  page.goto(base+'/emergency-backup.html')
  emergency=page.evaluate("""async()=>{const m=await import('/assets/emergency-rescue-20261026.js');const d=JSON.parse(await m.captureEmergencyRescue());const a=d.sources.permanentFormalHistoryArchive;return {logical:JSON.parse(d.sources.persistedScholarRaw).state.formalAttemptLog.length,complete:d.audit.completeHistoricalEvidence,archive:a.rows.length,orders:a.orders.length,stable:a.stable,physicalSame:a.primary===nativeGet.call(localStorage,'lux-scholar-garden-v1')}}""")
  # Stale cached plain state cannot overwrite H1 safety data.
  page.evaluate("()=>nativeSet.call(localStorage,'lux-scholar-garden-v1',JSON.stringify({state:{xp:0,formalAttemptLog:[]}}))")
  page.goto(base+'/candidate')
  stale=page.evaluate("""async saved=>{let blocked=false;try{await window.__luxPrimaryProgressCodec.ready}catch{blocked=true}return blocked&&nativeGet.call(localStorage,'lux-scholar-garden-v1-compact-safety-v1')===saved.safety}""",saved)
  page.evaluate("saved=>nativeSet.call(localStorage,'lux-scholar-garden-v1',saved.primary)",saved)
  page.close()
  page=c.new_page();page.add_init_script("""(()=>{const old=IDBFactory.prototype.open;IDBFactory.prototype.open=function(name,...args){if(name==='lux-scholar-formal-history-v1')throw Error('injected archive outage');return old.call(this,name,...args)}})()""")
  page.goto(base+'/candidate')
  unavailable=page.evaluate("""async saved=>{let blocked=false;try{await window.__luxPrimaryProgressCodec.ready}catch{blocked=true}return blocked&&nativeGet.call(localStorage,'lux-scholar-garden-v1')===saved.primary&&nativeGet.call(localStorage,'lux-scholar-garden-v1-compact-safety-v1')===saved.safety}""",saved)
  retry=page.locator('#lux-history-retry').count()==1
  page.close();page=c.new_page();page.goto(base+'/candidate');page.evaluate('()=>window.__luxPrimaryProgressCodec.ready')
  recovered=page.evaluate("raw=>localStorage.getItem('lux-scholar-garden-v1')===raw",raw['raw'])
  data=dict(mode=mode,count=n,readOnly=readOnly,legacyBlocked=legacy,rollback=rollback,intact=intact,emergency=emergency,staleBlocked=stale,unavailableBlocked=unavailable,retry=retry,recovered=recovered)
  print(json.dumps(data),flush=True)
  assert all([readOnly,legacy,rollback,intact,emergency['complete'],emergency['logical']==n,emergency['archive']==n-1000,emergency['physicalSame'],stale,unavailable,retry,recovered]),data
  c.close()
 b.close()
