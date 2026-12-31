/* Independent Maths Daily diagnostics. Load before the player module.
 * Only aggregate metadata and a bounded readonly worker count; no state
 * hydration, localStorage access, record payloads, grading or writes. */
(()=>{
 'use strict';
 const BUILD='maths-ipad-20261228d', RUNTIME='a163202612310001';
 const boot=document.getElementById('maths-diagnostic-bootstrap');
 if(!boot)return;
 const now=()=>performance.now(),started=now();
 const host=document.createElement('details');
 host.id='maths-save-diagnostics';host.open=true;
 host.style.cssText='margin:12px 0;padding:12px;background:#f8f2e5;color:#17283b;border:1px solid #9c865c;border-radius:8px;';
 const summary=document.createElement('summary');summary.textContent='Maths save diagnostics · '+BUILD;
 summary.style.cssText='color:#17283b;font-weight:700;cursor:pointer';
 const context=document.createElement('pre'),output=document.createElement('pre');
 context.id='maths-diagnostic-status';output.id='maths-diagnostic-trace';
 for(const node of [context,output])node.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere;font:12px/1.4 monospace;color:#17283b;margin:8px 0;';
 const counts=document.createElement('button');counts.type='button';counts.textContent='Compare history counts (read only)';
 counts.id='maths-diagnostic-count';counts.style.cssText='background:#17283b;color:#fff;border:1px solid #17283b;padding:8px;margin:4px 0;';
 const note=document.createElement('p');note.textContent='Available even during a save. No answers are displayed or uploaded. Full primary history is not reread; archive and journal counts are separate.';
 const traceDetails=document.createElement('details');traceDetails.open=false;
 const traceSummary=document.createElement('summary');traceSummary.textContent='Operation details (expand to screenshot)';
 traceDetails.append(traceSummary,output);
 host.append(summary,context,counts,note,traceDetails);boot.replaceWith(host);
 // Prevent a pre-existing archive failure overlay from obscuring diagnostics.
 const expose=()=>{
   const overlay=document.getElementById('lux-history-retry');
   if(overlay&&!overlay.contains(host))overlay.append(host);
 };
 const observer=new MutationObserver(expose);observer.observe(document.documentElement,{childList:true});observer.observe(document.body,{childList:true});expose();
 const clean=value=>String(value??'').replace(/(?:https?:\/\/|blob:)[^\s]+/gi,'[url]')
   .replace(/(?:maths-daily|maths-recovery|v3-daily-slot|v3-pinned-recovery):\S+/gi,'[record]')
   .replace(/LUX-[A-Z0-9-]+/gi,'[question]').replace(/\d{4}-\d{2}-\d{2}(?:T[^\s]+)?/g,'[date]')
   .replace(/"[^"]*"|'[^']*'|`[^`]*`/g,'[redacted]').slice(0,180);
 const events=[],pending=new Map();
 let lastAttempt='Diagnostic UI loaded',lastComplete='Diagnostic UI loaded',lastError='none';
 let codecRuntime='not detected',playerBuild='not loaded',playerRuntime='not loaded',journalBuild='not called',workerBuild='not called',countBuild='not called';
 let archive='not loaded',estimate='not sampled',journal='not sampled',maths='not sampled',probeStatus='not started';
 const mode=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches?'standalone':'browser';
 const elapsed=t=>Math.round((now()-t)/100)/10+'s';
 function paint(){
   report();
   output.textContent=events.join('\n');
 }
 function report(){
   context.textContent=[
     'Diagnostics: '+BUILD+' | '+mode+' | '+document.visibilityState,
     'Expected runtime: '+RUNTIME+' | actual codec: '+codecRuntime,
     'Player: '+playerBuild+' | runtime: '+playerRuntime,
     'Journal: '+journalBuild+' | save worker: '+workerBuild+' | probe worker: '+countBuild,
     'Last attempted: '+lastAttempt,
     'Last completed: '+lastComplete,
     'Pending: '+([...pending.values()].map(p=>p.label+' ('+elapsed(p.at)+')').join(' | ')||'none'),
     'Last error: '+lastError,
     'Probe: '+probeStatus,
     'Loaded archive rows: '+archive+' | journal rows: '+journal+' | Maths Daily rows: '+maths,
     'Origin estimate: '+estimate,
     'IndexedDB '+(typeof indexedDB!=='undefined')+' | Worker '+(typeof Worker==='function')+' | locks '+!!navigator.locks?.request
   ].join('\n');
 }
 function record(operation,detail={},error){
   try{
     const fields=Object.entries(detail).filter(([k,v])=>['build','workerBuild','runtime','operation','ms','attempt','found','received','scoped','rows','mathsRows','transactionStarted','onDisk','pending','kind','accepted','status','group','saveOp','op','parentOp','method','stage'].includes(k)&&['string','number','boolean'].includes(typeof v));
     const suffix=fields.map(([k,v])=>k+'='+clean(v)).join(' ');
     const failure=error?clean(error.name||'Error')+': '+clean(error.message||error):'';
     const label=clean(operation),line='+'+Math.round(now()-started)+'ms '+label+(suffix?' '+suffix:'')+(failure?' | '+failure:'');
     lastAttempt=label;
     if(detail.group){
       if(detail.status==='pending')pending.set(detail.group,{label,at:now()});
       else if(detail.status==='complete'||detail.status==='failed'||detail.status==='timeout')pending.delete(detail.group);
     }
     if(detail.status==='complete'||(!failure&&/\b(?:success|complete|completed|COMPLETE|returned|enabled|reconciled|cleared|staged)\b/.test(label)))lastComplete=label;
     if(detail.group==='player'&&detail.build){playerBuild=clean(detail.build);playerRuntime=clean(detail.runtime||'missing')}
     else if(detail.build){journalBuild=clean(detail.build)}
     if(detail.workerBuild)workerBuild=clean(detail.workerBuild);
     if(failure){lastError=label+' | '+failure;host.open=true;traceDetails.open=true}
     events.push(line);if(events.length>100)events.shift();
     paint();
   }catch{}
 }
 globalThis.__luxMathsDailyDiagnostic=record;
 globalThis.__luxMathsDailyRevealDiagnostic=()=>{host.open=true;traceDetails.open=true;report()};
 const phase=(group,label,status,error)=>record(label,{group,status},error);
 phase('player','Waiting for player module','pending');
 const playerWatch=setTimeout(()=>{
   if(pending.has('player')&&playerBuild==='not loaded')phase('player','Player module has not started','timeout',Error('Module load or version check not confirmed in 5 seconds'));
 },5000);
 // Observe, never replace or await the codec promise in this script.
 const codec=globalThis.__luxPrimaryProgressCodec;
 codecRuntime=codec?.release||'missing';
 if(codec?.ready){
   phase('archive','Waiting for codec readiness','pending');
   const timer=setTimeout(()=>{archive='not confirmed';phase('archive','Codec readiness not confirmed','timeout',Error('Archive or codec has not finished in 5 seconds'))},5000);
   Promise.resolve(codec.ready).then(()=>{
     clearTimeout(timer);
     try{archive=codec.archiveInfo?.().archived??'unavailable';phase('archive','Codec ready; archive metadata available','complete')}
     catch(error){archive='unavailable';phase('archive','Archive metadata unavailable','failed',error)}
   },error=>{clearTimeout(timer);archive='unavailable';phase('archive','Codec readiness failed','failed',error)});
 }else{archive='unavailable';phase('archive','Codec unavailable','failed',Error('Missing codec or readiness promise'))}
 // Estimate separately; do not let it delay or gate the count.
 function sampleEstimate(){
   if(pending.has('estimate'))return;
   if(!navigator.storage?.estimate){estimate='unsupported';report();return}
   estimate='pending';phase('estimate','Storage estimate','pending');
   let settled=false;
   const finish=(error,result)=>{
     if(settled)return;settled=true;clearTimeout(timer);
     const mib=n=>Number.isFinite(n)?(n/1048576).toFixed(1)+' MiB':'unknown';
     estimate=error?'unavailable':mib(result?.usage)+' / '+mib(result?.quota);
     phase('estimate',error?'Storage estimate unavailable':'Storage estimate completed',error?'failed':'complete',error);
   };
   const timer=setTimeout(()=>finish(Error('Storage estimate timed out')),3500);
   try{Promise.resolve(navigator.storage.estimate()).then(result=>finish(null,result),error=>finish(error))}
   catch(error){finish(error)}
 }
 let probe=null;
 function probeCount(){
   host.open=true;traceDetails.open=true;
   if(probe){probeStatus='Already running: '+probe.stage+' ('+elapsed(probe.at)+')';report();return}
   journal=maths='pending';probeStatus='Starting independent readonly probe';
   const p={worker:null,timer:null,stage:'worker startup',at:now()};probe=p;
   phase('count','Independent count: worker startup','pending');
   function finish(error,data){
     if(probe!==p)return;
     clearTimeout(p.timer);probe=null;
     try{p.worker?.terminate()}catch{}
     if(error){journal=maths='unavailable';probeStatus='Failed: '+p.stage;phase('count','Independent count failed: '+p.stage,'failed',error)}
     else{journal=data.rows;maths=data.mathsRows;probeStatus='Completed';phase('count','Independent count completed','complete')}
   }
   function step(stage,ms){
     clearTimeout(p.timer);p.stage=stage;p.at=now();probeStatus=stage;
     phase('count','Independent count: '+stage,'pending');
     p.timer=setTimeout(()=>finish(Error(stage+' timed out')),ms);
   }
   step('worker startup',2500);
   // Defer worker construction until after immediate visual feedback.
   setTimeout(()=>{
     if(probe!==p)return;
     try{
       p.worker=new Worker('/assets/maths-ipad-diagnostic-count-worker-20261228d.js');
       p.worker.onmessage=({data})=>{
         if(probe!==p)return;
         if(data?.build!==BUILD){finish(Error('Diagnostic probe worker version mismatch'));return}
         countBuild=clean(data.build);
         switch(data.stage){
           case 'ready':step('readonly database open',5000);p.worker.postMessage({operation:'count'});break;
           case 'open start':break;
           case 'open blocked':probeStatus='Database open blocked; awaiting deadline';record('Independent database open blocked');break;
           case 'open complete':record('Independent database open complete',{status:'complete'});step('readonly count transaction',3500);break;
           case 'count transaction start':break;
           case 'complete':if(!Number.isSafeInteger(data.rows)||!Number.isSafeInteger(data.mathsRows)){finish(Error('Invalid count result'));break}finish(null,data);break;
           case 'failed':finish(data.error||Error('Probe failed'));break;
           default:finish(Error('Unknown diagnostic probe response'));
         }
       };
       p.worker.onerror=e=>finish(Error(e.message||'Probe worker unavailable'));
       p.worker.onmessageerror=()=>finish(Error('Probe worker message could not be decoded'));
     }catch(error){finish(error)}
   },0);
 }
 counts.addEventListener('click',probeCount);
 sampleEstimate();
 document.addEventListener('visibilitychange',()=>{report();if(document.visibilityState==='visible')expose()});
 // Update elapsed time even if the actual save/IDB promise never settles;
 // do not perform storage operations on this heartbeat.
 setInterval(()=>{if(pending.size||probe)report()},500);
 report();
})();
