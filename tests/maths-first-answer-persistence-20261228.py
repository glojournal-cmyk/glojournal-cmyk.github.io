"""Targeted browser-only persistence acceptance. Synthetic local fixture only."""
import argparse, datetime, hashlib, json, os, pathlib, subprocess, threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright

ROOT=pathlib.Path(__file__).resolve().parents[1]
BASELINE='5ed02909b75dbf2d02bb42e480833e88efcba10a'
DAY='2026-12-28'
RUNTIME='a128202612280001'
MODULE='/assets/durable-study-evidence-20261018.js?runtime='+RUNTIME
FAULT=r"""
(mode=>{
 const t=IDBDatabase.prototype.transaction,g=IDBObjectStore.prototype.get,a=IDBObjectStore.prototype.add;
 const name='lux-scholar-answer-evidence-v1';
 let lost=false,readFailed=false;
 IDBDatabase.prototype.transaction=function(store,kind,...rest){
   const journal=this.name===name&&String(store)==='marked';
   if(journal&&kind==='readwrite'&&mode==='fail')throw new DOMException('Injected journal write failure','UnknownError');
   const tx=t.call(this,store,kind,...rest);
   if(journal&&kind==='readwrite'&&mode==='lost'&&!lost){
      lost=true;
      // Commit normally, but the application never receives transaction complete.
      Object.defineProperty(tx,'oncomplete',{configurable:true,set(){},get(){return null}});
   }
   return tx;
 };
 IDBObjectStore.prototype.get=function(key){
   if(this.transaction.db.name===name&&this.name==='marked'){
     if(mode==='chain'&&this.transaction.mode==='readwrite'){
       const req=g.call(this,key);
       // Reproduce the old dependent request/transaction callbacks never
       // reaching the JS writer; the native empty transaction still completes.
       Object.defineProperty(req,'onsuccess',{configurable:true,set(){},get(){return null}});
       Object.defineProperty(this.transaction,'oncomplete',{configurable:true,set(){},get(){return null}});
       return req;
     }
     if(mode==='readback'&&this.transaction.mode==='readonly'&&!readFailed){
        readFailed=true;throw new DOMException('Injected exact read failure','UnknownError');
     }
   }
   return g.call(this,key);
 };
})(MODE);
"""
SEED="""async()=>{
 const day='2026-12-28',req=indexedDB.open('lux-scholar-answer-evidence-v1',1);
 req.onupgradeneeded=()=>req.result.createObjectStore('marked',{keyPath:'id'});
 const db=await new Promise((r,j)=>{req.onsuccess=()=>r(req.result);req.onerror=()=>j(req.error)});
 await new Promise((r,j)=>{
  const tx=db.transaction('marked','readwrite'),s=tx.objectStore('marked');
  for(let i=0;i<2184;i++)s.add({id:'historical-'+i,attemptId:'historical-'+i,questionId:'historical-'+i,day:'2026-12-20',at:'2026-12-20T12:00:00Z',subject:'biology',correct:i%2===0,formal:true,repair:false,year:9});
  tx.oncomplete=r;tx.onabort=tx.onerror=()=>j(tx.error);
 });db.close();
 localStorage.setItem('qa-preserve-rewards',JSON.stringify({xp:7902,pet:'test',outfits:['test'],rewards:['test']}));
}"""
ROWS="""async()=>{
 const req=indexedDB.open('lux-scholar-answer-evidence-v1',1);
 const db=await new Promise((r,j)=>{req.onsuccess=()=>r(req.result);req.onerror=()=>j(req.error)});
 const rows=await new Promise((r,j)=>{const tx=db.transaction('marked','readonly'),q=tx.objectStore('marked').getAll();tx.oncomplete=()=>r(q.result);tx.onerror=tx.onabort=()=>j(tx.error)});
 db.close();return rows;
}"""
parser=argparse.ArgumentParser()
parser.add_argument('engine',choices=['chromium','webkit'])
parser.add_argument('--baseline',action='store_true')
args=parser.parse_args()
build='maths-ipad-20261228'+('b' if args.baseline else 'c')
worker_fault=None
base_files={}
if args.baseline:
 for path in ['study/maths/higher-practice/index.html','study/maths/higher-practice/practice.js','assets/durable-study-evidence-20261018.js','assets/first-answer-worker-20261212.js']:
  base_files[path]=subprocess.check_output(['git','show',BASELINE+':'+path],cwd=ROOT)
class H(SimpleHTTPRequestHandler):
 def __init__(self,*a,**kw):super().__init__(*a,directory=str(ROOT),**kw)
 def log_message(self,*a):pass
 def do_GET(self):
  path=urlparse(self.path).path.lstrip('/')
  if path=='blank':
   data=b'<html><title>Isolated fixture</title></html>';typ='text/html'
  elif path in base_files or path=='assets/first-answer-worker-20261212.js':
   data=base_files.get(path) or (ROOT/path).read_bytes()
   if path=='assets/first-answer-worker-20261212.js' and worker_fault:
    data=FAULT.replace('MODE',json.dumps(worker_fault)).encode()+b'\n'+data
   typ='text/html' if path.endswith('.html') else 'text/javascript'
  elif path=='study/maths/higher-practice/' and args.baseline:
   data=base_files[path+'index.html'];typ='text/html'
  else:return super().do_GET()
  self.send_response(200);self.send_header('Content-Type',typ);self.send_header('Cache-Control','no-store');self.send_header('Content-Length',str(len(data)));self.end_headers();self.wfile.write(data)
server=ThreadingHTTPServer(('127.0.0.1',0),H)
threading.Thread(target=server.serve_forever,daemon=True).start()
base='http://127.0.0.1:'+str(server.server_port)
route=base+'/study/maths/higher-practice/?daily=1&v='+build
def daytime(page):
 page.clock.set_fixed_time(datetime.datetime(2026,12,28,12,tzinfo=datetime.timezone.utc))
def hash_history(rows):
 return hashlib.sha256(json.dumps([r for r in rows if r['id'].startswith('historical-')],sort_keys=True).encode()).hexdigest()
def daily_rows(rows):return [r for r in rows if r['id'].startswith('maths-daily:'+DAY+':')]
def active(page):
 page.wait_for_function("document.querySelector('#questions article:not([hidden]) [data-choice]:not([disabled])')||document.querySelector('#progress').textContent.includes('Original choice held')",timeout=20000)
 return page.locator('#questions article').first
def choose(page,wrong=False):
 card=active(page)
 key=card.get_attribute('data-correct')
 choice=next(x for x in 'ABCDEF' if x!=key) if wrong else key
 qid=card.get_attribute('data-question')
 card.locator('[data-choice="'+choice+'"]').click()
 return qid,choice
def saved(page):
 page.locator('#next').wait_for(state='visible',timeout=70000)
 assert 'Answer saved' in page.locator('#progress').inner_text()
def diag(page):return page.locator('#maths-diagnostic-trace').text_content()
def report(case,page):
 print(args.engine,case,'PASS',flush=True)

with sync_playwright() as pw:
 engine=getattr(pw,args.engine)
 exe=os.getenv('SG_BROWSER_EXECUTABLE') or engine.executable_path
 browser=engine.launch(executable_path=exe)
 cases=['chain'] if args.baseline else ['normal10','chain','lost','worker','readback','failed-retry','existing-pending']
 for case in cases:
  context=browser.new_context(viewport={'width':820,'height':1180},has_touch=True,is_mobile=args.engine=='webkit',timezone_id='Europe/London')
  page=context.new_page();daytime(page)
  page.goto(base+'/blank');page.evaluate(SEED)
  original=page.evaluate(ROWS);old_hash=hash_history(original)
  assert len(original)==2184
  mode={'chain':'chain','lost':'lost','worker':'fail','readback':'readback','failed-retry':'fail','existing-pending':'fail'}.get(case)
  worker_fault='chain' if case=='chain' else 'fail' if case in ('failed-retry','existing-pending') else None
  # Faults installed before page and worker code. Seed is unaffected.
  if mode: page.add_init_script(FAULT.replace('MODE',json.dumps(mode)))
  page.goto(route,wait_until='domcontentloaded')
  qid,choice=choose(page,wrong=True)
  pending_key='lux-maths-daily-pending-v1:'+DAY+':'+qid
  if args.baseline or case in ('failed-retry','existing-pending'):
   page.get_by_role('button',name='Retry saving the same answer').wait_for(state='visible',timeout=70000)
   text=page.locator('#progress').inner_text()
   trace=diag(page)
   assert 'Saving has not been verified' in text
   assert 'Exact readback transaction COMPLETE' in trace and 'found=false' in trace
   assert len(daily_rows(page.evaluate(ROWS)))==0
   held=page.evaluate('(k)=>JSON.parse(localStorage.getItem(k))',pending_key)
   assert held['choice']==choice
   if args.baseline:
    assert 'IndexedDB answer journal timeout' in text
    print(args.engine,'BASELINE REPRODUCED:',text,flush=True)
    print(trace,flush=True)
    context.close();continue
   worker_fault=None
   if case=='existing-pending':
    # The next independent page commits the held choice while this stale page
    # still shows Retry. Retry must only read, even though its writes still fail.
    other=context.new_page();daytime(other);other.goto(base+'/blank')
    other.evaluate("""async({day,qid,choice,at,module})=>{
      const math=await import('/assets/math-study/higher-daily-20261125.js?v=word-papers-20261206');
      const row=math.dailyAnswer(day,qid,choice);row.at=at;
      return (await import(module)).saveFirstMathsAnswer(row);
    }""",{'day':DAY,'qid':qid,'choice':choice,'at':held['at'],'module':MODULE})
    other.close()
   else:
    page.close();page=context.new_page();daytime(page)
    page.goto(route,wait_until='domcontentloaded')
    page.get_by_role('button',name='Retry saving the same answer').wait_for()
   page.get_by_role('button',name='Retry saving the same answer').click()
  saved(page)
  first=daily_rows(page.evaluate(ROWS))
  assert len(first)==1 and first[0]['questionId']==qid and first[0]['selectedOptionId']==choice and first[0]['correct'] is False
  if case in ('failed-retry','existing-pending'):assert first[0]['at']==held['at']
  assert page.evaluate('(k)=>localStorage.getItem(k)',pending_key) is None
  trace=diag(page)
  assert 'Exact readback promise settled' in trace or 'Exact readback worker result' in trace
  if case=='lost':assert 'Maths first-answer write timed out' in trace
  if case=='worker':assert 'Worker result' in trace
  if case=='readback':assert 'Exact readback worker result' in trace
  if case=='existing-pending':assert 'Recovered existing pending first answer' in trace
  # Replaying a different choice cannot change the original row. New page
  # has no fault injection, and the original journal remains the authority.
  page.close();page=context.new_page();daytime(page)
  worker_fault=None
  page.goto(base+'/blank')
  competing=page.evaluate("""async({first,module})=>{
   const m=await import(module);
   const other={...first,selectedOptionId:first.selectedOptionId==='A'?'B':'A',correct:!first.correct};
   return await Promise.all([m.saveFirstMathsAnswer(other),m.saveFirstMathsAnswer(other)]);
  }""",{'first':first[0],'module':MODULE})
  assert all(row==first[0] for row in competing)
  assert daily_rows(page.evaluate(ROWS))==first
  page.goto(route,wait_until='domcontentloaded');active(page)
  assert 'Question 2 of 10' in page.locator('#progress').inner_text()
  if case=='normal10':
   for i in range(2,11):
    choose(page);saved(page)
    if i==4:
     page.reload(wait_until='domcontentloaded');active(page)
    else:page.locator('#next').click()
   page.wait_for_function("document.querySelector('#progress').textContent.includes('9/10 correct')&&document.querySelector('#progress').textContent.includes('Counted')")
   page.reload(wait_until='domcontentloaded')
   page.wait_for_function("document.querySelector('#progress').textContent.includes('9/10 correct')&&document.querySelector('#progress').textContent.includes('Counted')")
   # Check the very same released task credit projection used by Home.
   score=page.evaluate("""async({module,day})=>{
    const journal=await import(module),math=await import('/assets/math-study/higher-daily-20261125.js?v=word-papers-20261206');
    const rows=await journal.readMathsMarkedAnswers(day),task=math.releasedMathsTask(day,rows);
    return {n:rows.length,submitted:math.dailyScore(rows,day).submitted,correct:math.dailyScore(rows,day).correct,done:task.done,xp:task.xp};
   }""",{'module':MODULE,'day':DAY})
   assert score=={'n':10,'submitted':10,'correct':9,'done':True,'xp':0},score
  rows=page.evaluate(ROWS)
  assert hash_history(rows)==old_hash and len([r for r in rows if r['id'].startswith('historical-')])==2184
  assert page.evaluate("JSON.parse(localStorage.getItem('qa-preserve-rewards')).xp")==7902
  assert len(daily_rows(rows))==(10 if case=='normal10' else 1)
  report(case,page);context.close()
 browser.close()
server.shutdown()
