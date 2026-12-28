"""Maths-only acceptance: readwrite unavailable but exact readonly works.
No actual student profile, network, backup import, or Academic QA."""
import argparse, datetime, hashlib, json, os, pathlib, threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright

ROOT=pathlib.Path(__file__).resolve().parents[1]
DAY='2026-12-28'
RUNTIME='a128202612280001'
MODULE='/assets/durable-study-evidence-20261018.js?runtime='+RUNTIME
MATH='/assets/math-study/higher-daily-20261125.js?v=word-papers-20261206'
FALLBACK='lux-marked-answer-fallback-v1'
BUILD='maths-ipad-20261228d'
JOURNAL='lux-scholar-answer-evidence-v1'
# Deliberately reject every write transaction and count all attempts. The
# candidate must answer 10 questions without even attempting a journal write.
BLOCK_WRITES=r"""(()=>{
 const original=IDBDatabase.prototype.transaction;
 const get=IDBObjectStore.prototype.get,all=IDBObjectStore.prototype.getAll;
 window.mathsIO={writes:0,scopedReads:0,exactReads:0};
 IDBDatabase.prototype.transaction=function(store,mode,...rest){
  if(this.name==='lux-scholar-answer-evidence-v1'&&String(store)==='marked'&&mode==='readwrite'){
    mathsIO.writes++;throw new DOMException('Injected isolated write blockage','UnknownError');
  }return original.call(this,store,mode,...rest);
 };
 IDBObjectStore.prototype.get=function(key){
  if(this.transaction.db.name==='lux-scholar-answer-evidence-v1'&&this.name==='marked')mathsIO.exactReads++;
  return get.call(this,key);
 };
 IDBObjectStore.prototype.getAll=function(...args){
  if(this.transaction.db.name==='lux-scholar-answer-evidence-v1'&&this.name==='marked')mathsIO.scopedReads++;
  return all.apply(this,args);
 };
})();"""
BLOCK_LOCAL=r"""(()=>{
 const original=Storage.prototype.setItem;
 Storage.prototype.setItem=function(k,v){
  if(k==='lux-marked-answer-fallback-v1')throw new DOMException('Injected local journal capacity refusal','QuotaExceededError');
  return original.call(this,k,v);
 };
})();"""
SEED="""async()=>{
 const req=indexedDB.open('lux-scholar-answer-evidence-v1',1);
 req.onupgradeneeded=()=>req.result.createObjectStore('marked',{keyPath:'id'});
 const db=await new Promise((r,j)=>{req.onsuccess=()=>r(req.result);req.onerror=()=>j(req.error)});
 await new Promise((r,j)=>{
  const tx=db.transaction('marked','readwrite'),s=tx.objectStore('marked');
  for(let i=0;i<2184;i++)s.add({id:'historical-'+i,attemptId:'historical-'+i,questionId:'historical-'+i,day:'2026-12-20',at:'2026-12-20T12:00:00Z',subject:'biology',correct:i%2===0,formal:true,repair:false,year:9});
  tx.oncomplete=r;tx.onabort=tx.onerror=()=>j(tx.error);
 });db.close();
 localStorage.setItem('qa-preserve-rewards',JSON.stringify({xp:7902,pet:'test',outfits:['test'],rewards:['test']}));
 localStorage.setItem('lux-marked-answer-fallback-v1',JSON.stringify([{attemptId:'existing-vocab-local',questionId:'existing-word',subject:'latin',year:8,dailyVocab:'latin',day:'2026-12-27',at:'2026-12-27T11:00:00Z',formal:true,repair:false,correct:true}]));
}"""
ROWS="""async()=>{
 const req=indexedDB.open('lux-scholar-answer-evidence-v1',1);
 const db=await new Promise((r,j)=>{req.onsuccess=()=>r(req.result);req.onerror=()=>j(req.error)});
 const rows=await new Promise((r,j)=>{const tx=db.transaction('marked','readonly'),q=tx.objectStore('marked').getAll();tx.oncomplete=()=>r(q.result);tx.onerror=tx.onabort=()=>j(tx.error)});
 db.close();return rows;
}"""
class H(SimpleHTTPRequestHandler):
 def __init__(self,*a,**kw):super().__init__(*a,directory=str(ROOT),**kw)
 def log_message(self,*a):pass
 def do_GET(self):
  if self.path.startswith('/blank'):
   self.send_response(200);self.send_header('Content-Type','text/html');self.end_headers();self.wfile.write(b'<html><title>Fixture only</title></html>')
  else:super().do_GET()
server=ThreadingHTTPServer(('127.0.0.1',0),H)
threading.Thread(target=server.serve_forever,daemon=True).start()
base='http://127.0.0.1:'+str(server.server_port)
url=base+'/study/maths/higher-practice/?daily=1&v='+BUILD
parser=argparse.ArgumentParser();parser.add_argument('engine',choices=['chromium','webkit']);args=parser.parse_args()
def context_for(browser):return browser.new_context(viewport={'width':820,'height':1180},has_touch=True,is_mobile=args.engine=='webkit',timezone_id='Europe/London')
def page_for(context,block=False,local_fail=False):
 p=context.new_page();p.clock.set_fixed_time(datetime.datetime(2026,12,28,12,tzinfo=datetime.timezone.utc))
 if block:p.add_init_script(BLOCK_WRITES)
 if local_fail:p.add_init_script(BLOCK_LOCAL)
 return p
def history_hash(rows):
 return hashlib.sha256(json.dumps([r for r in rows if r['id'].startswith('historical-')],sort_keys=True).encode()).hexdigest()
def fallback(page):return page.evaluate('(k)=>JSON.parse(localStorage.getItem(k)||"[]")',FALLBACK)
def maths(rows):return [r for r in rows if r['attemptId'].startswith('maths-daily:'+DAY+':')]
def seed(browser):
 c=context_for(browser);p=page_for(c);p.goto(base+'/blank');p.evaluate(SEED);return c,p,history_hash(p.evaluate(ROWS)),fallback(p)[0]
def plan(page):
 return page.evaluate('async({m,day})=>(await import(m)).assignment(day)',{'m':MATH,'day':DAY})
def active(page):
 page.locator('#questions article [data-choice]').first.wait_for(timeout=15000)
 return page.locator('#questions article').first
def choose(page,wrong=False):
 card=active(page);correct=card.get_attribute('data-correct')
 choice=next(c for c in 'ABCDEF' if c!=correct) if wrong else correct
 q=card.get_attribute('data-question')
 card.locator('[data-choice="'+choice+'"]').click()
 return q,choice
def saved(page):
 page.locator('#next').wait_for(state='visible',timeout=15000)
 assert 'Answer saved' in page.locator('#progress').inner_text(),page.locator('#progress').inner_text()
def check_credit(page,expected):
 value=page.evaluate("""async({mod,math,day})=>{
  const j=await import(mod),m=await import(math),rows=await j.readMathsMarkedAnswers(day);
  const task=m.releasedMathsTask(day,rows),added=m.includeEarnedMaths([],rows,day),again=m.includeEarnedMaths(added,rows,day);
  const protectedRows=(await j.readProtectedFirstAnswers()).filter(r=>r.attemptId.startsWith('maths-daily:'+day+':'));
  const replay=j.mergeMarkedEvidence(rows,rows);
  return {n:rows.length,protected:protectedRows.length,submitted:m.dailyScore(rows,day).submitted,correct:m.dailyScore(rows,day).correct,done:task.done,xp:task.xp,credit:again.length,merged:replay.length};
 }""",{'mod':MODULE,'math':MATH,'day':DAY})
 assert value==expected,value
def check_history(page,old):
 assert history_hash(page.evaluate(ROWS))==old
 assert page.evaluate("JSON.parse(localStorage.getItem('qa-preserve-rewards')).xp")==7902

with sync_playwright() as pw:
 engine=getattr(pw,args.engine)
 b=engine.launch(executable_path=os.getenv('SG_BROWSER_EXECUTABLE') or engine.executable_path)
 # Main P0: actual parent symptom. Stage pre-existing wrong choice as from
 # build c, block writes on BOTH normal page and its entire session, use 10 answers.
 c,p,old,vocab=seed(b);q,key=plan(p)[0];choice=next(x for x in 'ABCDEF' if x!=key)
 held={'choice':choice,'at':DAY+'T10:27:00.000Z'}
 pending='lux-maths-daily-pending-v1:'+DAY+':'+q
 p.evaluate('({k,v})=>localStorage.setItem(k,JSON.stringify(v))',{'k':pending,'v':held})
 p.close();p=page_for(c,block=True);p.goto(url)
 p.get_by_role('button',name='Retry saving the same answer').wait_for()
 p.get_by_role('button',name='Retry saving the same answer').click();saved(p)
 assert len(maths(fallback(p)))==1
 first=maths(fallback(p))[0]
 assert first['selectedOptionId']==choice and first['at']==held['at'] and first['correct'] is False
 assert p.evaluate('k=>JSON.parse(localStorage.getItem(k))',pending)==held
 p.locator('#next').click()
 for i in range(2,11):
  choose(p);saved(p)
  if i==5:
   io=p.evaluate('mathsIO');assert io=={'writes':0,'scopedReads':1,'exactReads':5},io
   p.reload();active(p);assert 'Question 6 of 10' in p.locator('#progress').inner_text()
  else:p.locator('#next').click()
 p.wait_for_function("document.querySelector('#progress').textContent.includes('9/10 correct')&&document.querySelector('#progress').textContent.includes('Counted')")
 io=p.evaluate('mathsIO');assert io=={'writes':0,'scopedReads':1,'exactReads':5},io
 assert len(maths(fallback(p)))==10 and len(set(r['attemptId'] for r in maths(fallback(p))))==10
 assert vocab in fallback(p) and len(maths(p.evaluate(ROWS)))==0
 check_history(p,old)
 p.reload();p.wait_for_function("document.querySelector('#progress').textContent.includes('9/10 correct')&&document.querySelector('#progress').textContent.includes('Counted')")
 check_credit(p,{'n':10,'protected':10,'submitted':10,'correct':9,'done':True,'xp':0,'credit':1,'merged':10})
 # Existing archive may fail; local receipts must survive untouched.
 before=fallback(p)
 archived=p.evaluate('async mod=>await (await import(mod)).archiveVerifiedAnswerFallback()',MODULE)
 assert archived==0 and fallback(p)==before
 print(args.engine,'BLOCKED READWRITE: 10/10 submitted, 9/10 first marks, 0 write attempts on interactive route; reload/Home/backup PASS',flush=True)
 # When the old store is writable again, use the existing verified archive
 # mechanism; remove only local byte-equivalent redundancy.
 p.close();p=page_for(c);p.goto(base+'/blank')
 n=p.evaluate('async mod=>await (await import(mod)).archiveVerifiedAnswerFallback()',MODULE)
 assert n==11 and fallback(p)==[]
 durable=maths(p.evaluate(ROWS));assert len(durable)==10
 for r in before:
  stored=next(x for x in p.evaluate(ROWS) if x['attemptId']==r['attemptId'])
  assert all(stored[k]==v for k,v in r.items())
 assert p.evaluate('k=>localStorage.getItem(k)',pending) is None
 check_credit(p,{'n':10,'protected':10,'submitted':10,'correct':9,'done':True,'xp':0,'credit':1,'merged':10})
 # Competing proposed mark for already archived canonical row cannot alter it.
 retried=p.evaluate('''async({mod,first})=>{
  const j=await import(mod);return j.saveFirstMathsAnswer({...first,selectedOptionId:first.selectedOptionId==='A'?'B':'A',correct:!first.correct})
 }''',{'mod':MODULE,'first':durable[0]})
 assert retried==durable[0] and maths(p.evaluate(ROWS))==durable and fallback(p)==[]
 check_history(p,old);c.close()
 print(args.engine,'VERIFIED ARCHIVE + existing IDB first answer + historical integrity PASS',flush=True)
 # Two pages compete for the same first answer. The lock may refuse the
 # second page; safe retry obtains the existing local mark, never overrides.
 c,p,old,vocab=seed(b);p.goto(base+'/blank')
 other=page_for(c);other.goto(base+'/blank')
 q,key=plan(p)[0];choice=next(x for x in 'ABCDEF' if x!=key)
 setup='''async({mod,math,day,q,choice})=>{const m=await import(math);return (await import(mod)).saveFirstMathsAnswer(m.dailyAnswer(day,q,choice))}'''
 first=p.evaluate(setup,{'mod':MODULE,'math':MATH,'day':DAY,'q':q,'choice':choice})
 second=other.evaluate(setup,{'mod':MODULE,'math':MATH,'day':DAY,'q':q,'choice':key})
 assert first==second and len(maths(fallback(p)))==1 and first['selectedOptionId']==choice
 # Force contention by holding the exact origin lock in one page.
 p.evaluate("""()=>{window.releaseMathsLock=null;navigator.locks.request('lux-maths-first-answer-fallback-v1',()=>new Promise(r=>window.releaseMathsLock=r));}""")
 p.wait_for_function('window.releaseMathsLock!==null')
 q2,key2=plan(other)[1]
 refused=other.evaluate('''async({mod,math,day,q,choice})=>{try{const m=await import(math);await (await import(mod)).saveFirstMathsAnswer(m.dailyAnswer(day,q,choice));return false}catch{return true}}''',{'mod':MODULE,'math':MATH,'day':DAY,'q':q2,'choice':key2})
 assert refused and len(maths(fallback(other)))==1
 p.evaluate('()=>window.releaseMathsLock()')
 other.evaluate(setup,{'mod':MODULE,'math':MATH,'day':DAY,'q':q2,'choice':key2})
 assert len(maths(fallback(other)))==2 and vocab in fallback(other);check_history(other,old);c.close()
 print(args.engine,'CROSS-PAGE IMMUTABILITY + lock refusal/retry PASS',flush=True)
 # Normal desktop compatibility: localStorage refuses a new receipt while
 # the existing IDB journal remains writable. No change to the old receipt.
 c,p,old,vocab=seed(b);p.close();p=page_for(c,local_fail=True);p.goto(url)
 q,choice=choose(p);saved(p)
 assert len(maths(p.evaluate(ROWS)))==1 and len(maths(fallback(p)))==0 and vocab in fallback(p)
 assert p.evaluate('k=>localStorage.getItem(k)','lux-maths-daily-pending-v1:'+DAY+':'+q) is None
 check_history(p,old);c.close()
 print(args.engine,'LOCAL QUOTA REFUSAL: existing IDB compatibility PASS',flush=True)
 b.close()
server.shutdown()
