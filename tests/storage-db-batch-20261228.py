import os,sys,threading,json
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
mode=sys.argv[1];root=Path(__file__).resolve().parents[1]
class H(SimpleHTTPRequestHandler):
 def __init__(self,*a,**kw):super().__init__(*a,directory=str(root),**kw)
 def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),H);threading.Thread(target=server.serve_forever,daemon=True).start()
base='http://127.0.0.1:'+str(server.server_port)
with sync_playwright() as p:
 engine=getattr(p,mode);b=engine.launch(executable_path=os.environ.get('SG_BROWSER_EXECUTABLE') or engine.executable_path)
 page=b.new_page();page.route(base+'/scope-probe',lambda r:r.fulfill(status=200,content_type='text/html',body='<html></html>'));page.goto(base+'/scope-probe')
 data=page.evaluate("""async()=>{
 const m=await import('/assets/durable-study-evidence-20261018.js?runtime=3d252bedc0210001');
 const vault=await import('/assets/daily-ledger-vault-20261023.js?runtime=3d252bedc0210001');
 const empty=(await m.readCheckedEvidence()).length;
 const rq=indexedDB.open('lux-checked-sittings-v1',1);rq.onupgradeneeded=()=>rq.result.createObjectStore('answers');
 const db=await new Promise((r,j)=>{rq.onsuccess=()=>r(rq.result);rq.onerror=()=>j(rq.error)});
 const id='maths-daily:2026-12-26:q1';
 await new Promise((r,j)=>{const tx=db.transaction('answers','readwrite');tx.objectStore('answers').add({schema:2,attemptId:id,day:'2026-12-26',dailyTaskId:'maths-daily',questionId:'q1',at:'2026-12-26T12:00:00Z'},id);tx.oncomplete=r;tx.onerror=j});db.close();
 let opens=0,batches=0;const oldOpen=IDBFactory.prototype.open,oldTx=IDBDatabase.prototype.transaction;
 IDBFactory.prototype.open=function(name,...args){if(name==='lux-checked-sittings-v1')opens++;return oldOpen.call(this,name,...args)};
 IDBDatabase.prototype.transaction=function(names,mode,...args){if(this.name==='lux-daily-record-vault-v1'&&mode==='readwrite')batches++;return oldTx.call(this,names,mode,...args)};
 const one=await m.readCheckedEvidence(),two=await m.readCheckedEvidence(['maths-daily:2026-12-26:']),reuse=opens;
 await m.retireCheckedEvidence();const three=await m.readCheckedEvidence();const reopened=opens;
 await m.retireCheckedEvidence();
 const row=(date,progress)=>({date,tasks:[{id:'y8-standard-b',target:10,progress,done:false,assignedSubject:'biology',assignedTopic:'synthetic',assignedYear:9}],done:0,total:1,complete:false});
 const a=await vault.mergeDatedVaultRows([row('2026-12-25',4),row('2026-12-26',5)]);const first=batches;
 const c=await vault.mergeDatedVaultRows([row('2026-12-25',2),row('2026-12-26',8)]);
 return {empty,reuse,reopened,counts:[one.length,two.length,three.length],firstBatch:first,batches,initial:a.map(x=>x.tasks[0].progress),merged:c.map(x=>x.tasks[0].progress)}
 }""")
 print(mode,json.dumps(data),flush=True);assert data=={'empty':0,'reuse':1,'reopened':2,'counts':[1,1,1],'firstBatch':1,'batches':2,'initial':[4,5],'merged':[4,8]}
 b.close()
