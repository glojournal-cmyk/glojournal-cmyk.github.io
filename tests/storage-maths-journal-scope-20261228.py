import os,sys,threading,json
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
mode=sys.argv[1]; root=Path(__file__).resolve().parents[1]
class H(SimpleHTTPRequestHandler):
 def __init__(self,*a,**kw):super().__init__(*a,directory=str(root),**kw)
 def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),H);threading.Thread(target=server.serve_forever,daemon=True).start()
base='http://127.0.0.1:'+str(server.server_port)
with sync_playwright() as p:
 engine=getattr(p,mode); b=engine.launch(executable_path=os.environ.get('SG_BROWSER_EXECUTABLE') or engine.executable_path)
 page=b.new_page()
 page.route(base+'/scope-probe',lambda r:r.fulfill(status=200,content_type='text/html',body='<html></html>'))
 page.goto(base+'/scope-probe')
 data=page.evaluate("""async()=>{
 const day='2026-12-26',entry=(id,subject='maths')=>({id,attemptId:id,questionId:id,subject,year:9,day,at:day+'T12:00:00Z',formal:true,repair:false,correct:true,dailyTaskId:subject==='maths'?'maths-daily':'french-vocab',selectedOptionId:'A'});
 const ids=['maths-daily:'+day+':q1','maths-recovery:'+day+':q2','maths-recovery-extra:'+day+':q3'];
 const req=indexedDB.open('lux-scholar-answer-evidence-v1',1);req.onupgradeneeded=()=>req.result.createObjectStore('marked',{keyPath:'id'});const db=await new Promise((r,j)=>{req.onsuccess=()=>r(req.result);req.onerror=()=>j(req.error)});
 await new Promise((r,j)=>{const tx=db.transaction('marked','readwrite'),s=tx.objectStore('marked');for(let i=0;i<1814;i++)s.add(entry('other-'+i,'french'));ids.forEach(id=>s.add(entry(id)));tx.oncomplete=r;tx.onerror=j});db.close();
 const m=await import('/assets/durable-study-evidence-20261018.js?runtime=3d252bedc0210001');
 const all=await m.readJournalRows();
 const reads=[];const native=IDBObjectStore.prototype.getAll;
 IDBObjectStore.prototype.getAll=function(range){const q=native.call(this,range);if(this.name==='marked')q.addEventListener('success',()=>reads.push({scope:range?.lower||null,count:q.result.length}));return q};
 const daily=await m.readMathsMarkedAnswers(day),dailyReads=reads.splice(0);
 const recovery=await m.readMathsMarkedAnswers(day,{recovery:true}),recoveryReads=reads.splice(0);
 IDBObjectStore.prototype.getAll=function(range){if(this.name==='marked')throw Error('injected main read failure');return native.call(this,range)};
 const worker=await m.readMathsMarkedAnswers(day);
 return {all:all.length,daily:daily.length,recovery:recovery.length,dailyReads,recoveryReads,worker:worker.length,workerSame:worker[0]?.attemptId===ids[0]}
 }""")
 print(mode,json.dumps(data),flush=True)
 assert data['all']==1817 and data['daily']==1 and data['recovery']==3 and data['dailyReads']==[{'scope':'maths-daily:2026-12-26:','count':1}] and data['worker']==1 and data['workerSame']
 b.close()
