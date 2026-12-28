import os,sys,json,time
from playwright.sync_api import sync_playwright
from pathlib import Path
mode=sys.argv[1]
source=(Path(__file__).resolve().parents[1]/'assets/primary-progress-compact-20261226.js').read_text()
key='lux-scholar-garden-v1'
html='<script>window.nativeGet=Storage.prototype.getItem;window.nativeSet=Storage.prototype.setItem;</script><script>'+source+'</script>'
with sync_playwright() as p:
 engine=getattr(p,mode)
 b=engine.launch(executable_path=os.environ.get('SG_BROWSER_EXECUTABLE') or engine.executable_path)
 for count in [3059,10000,20000]:
  c=b.new_context(viewport={'width':1194,'height':834},has_touch=True,timezone_id='Europe/London')
  c.route('http://scholar.test/**',lambda r:r.fulfill(status=200,content_type='text/html',body=html if r.request.url.endswith('/codec') else '<html></html>'))
  page=c.new_page();page.goto('http://scholar.test/codec')
  seed=page.evaluate("""n=>{const rows=Array.from({length:n},(_,i)=>({attemptId:'synthetic-'+i,questionId:'q-'+i,at:new Date(Date.now()-120*86400000+i*60000).toISOString(),correct:i%3===0,marks:i%3===0?1:0,maxMarks:1,response:'Synthetic réponse '+i}));const raw=JSON.stringify({version:10,state:{xp:9000,daily:[],unlockedOutfits:['day','winter'],unlockedScenes:['garden'],collectibles:['rose'],medals:['test'],formalAttemptLog:rows}});const codec=window.__luxPrimaryProgressCodec;const packed=codec.pack(raw);window.nativeSet.call(localStorage,'lux-scholar-garden-v1',packed);window.nativeSet.call(localStorage,'lux-scholar-garden-v1-compact-safety-v1',packed);return {raw,physical:packed.length}}""",count)
  t=time.monotonic();page.reload();page.evaluate('()=>window.__luxPrimaryProgressCodec.ready');ms=round((time.monotonic()-t)*1000)
  result=page.evaluate("""old=>{const codec=window.__luxPrimaryProgressCodec,k='lux-scholar-garden-v1',raw=localStorage.getItem(k),phys=window.nativeGet.call(localStorage,k),safety=window.nativeGet.call(localStorage,k+'-compact-safety-v1');const parsed=JSON.parse(raw),row=parsed.state.formalAttemptLog[0];let rejected=false;let altered=JSON.parse(raw);altered.state.formalAttemptLog[0].correct=!row.correct;try{localStorage.setItem(k,JSON.stringify(altered))}catch{rejected=true};const preserved=localStorage.getItem(k)===old;parsed.state.formalAttemptLog.push({attemptId:'new-legit',questionId:'new-q',at:new Date().toISOString(),correct:true,marks:1,maxMarks:1,response:'new'});parsed.state.xp++;localStorage.setItem(k,JSON.stringify(parsed));return {exact:raw===old,archived:codec.archiveInfo().archived,physical:phys.length,archiveEnvelope:phys.startsWith('LUX-PROGRESS-LZW1:H1:'),safety:phys===safety,rejected,preserved}}""",seed['raw'])
  page.reload();page.evaluate('()=>window.__luxPrimaryProgressCodec.ready')
  after=page.evaluate("""old=>{const a=JSON.parse(localStorage.getItem('lux-scholar-garden-v1')).state,b=JSON.parse(old).state;return {retained:JSON.stringify(a.formalAttemptLog.slice(0,-1))===JSON.stringify(b.formalAttemptLog),newPresent:a.formalAttemptLog.at(-1).attemptId==='new-legit',xp:a.xp,permanent:['unlockedOutfits','unlockedScenes','collectibles','medals'].every(k=>JSON.stringify(a[k])===JSON.stringify(b[k])),count:a.formalAttemptLog.length}}""",seed['raw'])
  out={"engine":mode,"originalCount":count,"initialPhysical":seed['physical'],"migrationMs":ms,**result,**after}
  print(json.dumps(out),flush=True)
  assert all(result[k] for k in ['exact','archiveEnvelope','safety','rejected','preserved'])
  assert result['archived']==count-1000 and after['retained'] and after['newPresent'] and after['permanent'] and after['xp']==9001 and after['count']==count+1
  c.close()
 b.close()
