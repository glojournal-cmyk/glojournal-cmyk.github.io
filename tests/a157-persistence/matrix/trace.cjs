// Controlled scheduling at the storage boundary. Runs only with disposable
// same-origin pages on a loopback HTTP server. Uses production journal writers.
const {chromium,webkit} = require('playwright');
const http=require('node:http'), fs=require('node:fs'), path=require('node:path');
const assert=require('node:assert/strict');
const candidate=process.argv[2]==='repair',reverse=process.argv.includes('--reverse');
if(candidate)assert.ok(process.argv.includes('--players'),'Repair mode checks the real players');
assert.ok(candidate||process.argv[2]==='baseline');
const root=path.resolve(process.env.SITE||'.');
if(candidate&&process.env.SITE)process.chdir(root)
if(candidate)assert.equal(root,process.cwd(),'Use a complete candidate checkout for differential legacy resource routing');
const runtime=fs.readFileSync(path.join(root,'index.html'),'utf8').match(/runtime=(a\d{15})/)[1];
const {execFileSync}=require('node:child_process');
const base='4262c8713fe6d4fd253501912c197bfb0d1c5cc8';
const player=process.argv.includes('--players');
async function run(engine) {
  let signal, pending;
  const waiting = new Promise(r=>signal=r);
  const server=http.createServer((req,res)=>{
    const route=new URL(req.url,'http://localhost').pathname;
    if(route==='/hold'){
      pending=res; signal();
      const timer=setTimeout(()=>{if(!res.writableEnded)res.writeHead(408).end()},8000);
      res.on('close',()=>clearTimeout(timer));return;
    }
    if(route==='/'&&!player)return res.end('<!doctype html><title>Synthetic journal control</title>');
    let file=path.resolve(root,'.'+route);
    if(file!==root&&!file.startsWith(root+path.sep)||route.includes('/.'))return res.writeHead(404).end();
    if(fs.statSync(file,{throwIfNoEntry:false})?.isDirectory())file=path.join(file,'index.html');
    if(!fs.statSync(file,{throwIfNoEntry:false})?.isFile())return res.writeHead(404).end();
    const types={'.js':'text/javascript','.html':'text/html','.json':'application/json','.css':'text/css',
      '.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp'};
    res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream'); fs.createReadStream(file).pipe(res);
  });
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const origin='http://127.0.0.1:'+server.address().port;
  let browser;
  try {
    browser=await engine.launch();
    const ctx=await browser.newContext({serviceWorkers:'block',timezoneId:'Europe/London',hasTouch:true});
    await ctx.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
    const maths=await ctx.newPage(), vocab=await ctx.newPage();
    for(const page of [maths,vocab])await page.clock.setFixedTime(new Date('2026-12-31T12:00:00Z'));
    const load=async p=>{
      await p.goto(origin);
      await p.evaluate(async rt=>{window.j=await import('/assets/durable-study-evidence-20261018.js?runtime='+rt)},p===vocab?'a157202612310001':runtime);
    };
    for(const [name,p] of Object.entries({maths,vocab})){
      p.on('console',m=>{if(m.text().startsWith('DBTRACE'))console.log(name,m.text())})
      await p.addInitScript(()=>{
       const native=IDBDatabase.prototype.transaction
       IDBDatabase.prototype.transaction=function(...args){
        const t=native.apply(this,args),start=performance.now()
        if(this.name.includes('scholar-answer')||this.name.includes('checked-sittings')){
         const tag=[this.name,args[0],args[1],Math.round(start)].join(':')
         console.log('DBTRACE open '+tag)
         for(const e of ['complete','abort'])t.addEventListener(e,()=>console.log('DBTRACE '+e+' '+tag+' '+Math.round(performance.now()-start)))
        }
        return t
       }
       window.addEventListener('scholar:storage-status',e=>console.log('DBTRACE status '+JSON.stringify(e.detail)))
      })
    }
    if(player){
      await vocab.goto(origin+'/');
      await vocab.locator('.rpg-quests-live [data-daily-quest]').filter({hasText:/latin.*vocab/i}).first().tap();
      await vocab.locator('.lux-practice-view [data-question-id]').first().waitFor();
      await maths.goto(origin+'/study/maths/higher-practice/?daily=1');
      await maths.locator('#questions article [data-choice]').first().waitFor();
    }else await Promise.all([load(maths),load(vocab)]);
    await (reverse?maths:vocab).evaluate(reverse=>{
      const save=Storage.prototype.setItem;
      Storage.prototype.setItem=function(key,value){
        if(this===localStorage&&(reverse?key.startsWith('lux-first-answer-v2:'):key.startsWith('lux-activity-v2:'))){
          Storage.prototype.setItem=save;
          const gate=new XMLHttpRequest();gate.open('GET','/hold',false);gate.send();
          if(gate.status!==200)throw Error('Could not schedule the second page');
        }
        return save.call(this,key,value);
      };
    },reverse);
    const answerVocabulary=async()=>{
      const card=vocab.locator('.lux-practice-view [data-question-id]').first();
      const id=await card.getAttribute('data-question-id');
      const q=await vocab.waitForFunction(id=>LuxPracticeDrafts.entries().flatMap(x=>x[1].base||[]).find(q=>q.id===id),id).then(x=>x.jsonValue());
      const answer=q.answer.accepted[0];
      if(q.format==='mc_single')await card.getByRole('button',{name:answer,exact:true}).tap();
      else{
        await card.locator('input:not([type=hidden]),textarea').first().fill(answer);
        await card.getByRole('button',{name:/^(Submit|Check answer)$/i}).tap();
      }
      try{await card.locator('[data-lux-quiz-next]').waitFor()}catch(e){
       console.log('progress',await vocab.evaluate(()=>({error:document.body.innerText.match(/Save not verified.{0,100}/)?.[0],xp:__luxStore.getState().xp,pending:!!localStorage.getItem('sg-v2-publishing')})))
       throw e
      }
      return true;
    };
    const held=player?(reverse?null:answerVocabulary()):vocab.evaluate(()=>j.saveMarkedAnswer({attemptId:'qa-vocab',at:'2026-12-31T12:00:00Z',day:'2026-12-31',
        subject:'latin',dailyVocab:'latin',year:8,questionId:'qa-word',correct:true,formal:true}));
    // Propagate a failed or unexpectedly early submission instead of hanging.
    if(!reverse)await Promise.race([waiting,held.then(()=>{throw Error('Vocabulary writer missed barrier')})]);
    if(player){
      const card=maths.locator('#questions article').first();
      const correct=await card.getAttribute('data-correct'), id=await card.getAttribute('data-question');
      const wrong=[...'ABCDEF'].find(x=>x!==correct);
      const clicked=card.locator('[data-choice="'+wrong+'"]').click();
      if(reverse){
        await Promise.race([waiting,clicked.then(()=>waiting),new Promise((_,reject)=>{const t=setTimeout(()=>reject(Error('Maths did not reach its independent receipt write')),15000);t.unref()})]);
        await answerVocabulary();
        if(pending.writableEnded)throw Error('Scheduling barrier expired');
        pending.writeHead(200).end('resume');
      }
      await clicked;await maths.locator('#next').waitFor({state:'visible'});
      const status=await maths.locator('#progress').innerText();
      assert.match(status,/Answer saved/);
      const rows=()=>maths.evaluate(async ([id,rt])=>(await (await import('/assets/durable-study-evidence-20261018.js?runtime='+rt)).readProtectedFirstAnswers()).filter(r=>r.questionId===id).map(r=>r.selectedOptionId),[id,runtime]);
      const before=await rows();
      if(!reverse){
       if(pending.writableEnded)throw Error('Scheduling barrier expired');
       pending.writeHead(200).end('resume');await held;
      }
      await maths.reload();const after=await rows();
      const retry=maths.getByRole('button',{name:'Retry saving the same answer'});
      if(candidate){
       assert.deepEqual(before,[wrong]);assert.deepEqual(after,[wrong]);
       await maths.locator('#questions article [data-choice]').first().waitFor();
       assert.notEqual(await maths.locator('#questions article').first().getAttribute('data-question'),id);
       assert.equal(await retry.isVisible(),false);
       console.log(engine.name(),reverse?'Maths paused, Latin saved':'Latin paused, Maths saved','reopened next question; original mark intact');
       return;
      }
      await retry.waitFor();
      await retry.click();await maths.locator('#next').waitFor({state:'visible'});
      const recovered=await rows();
      console.log(JSON.stringify({engine:engine.name(),player:true,status,wrong,before,after,retry:true,recovered}));
      assert.deepEqual(before,[wrong]);assert.deepEqual(after,[]);assert.deepEqual(recovered,[wrong]);
      return;
    }
    const choice=opt=>maths.evaluate(async opt=>{
      const first=await j.saveFirstMathsAnswer({at:'2026-12-31T12:00:00Z',day:'2026-12-31',subject:'maths',
        year:9,questionId:'qa-maths',dailyTaskId:'maths-daily',bankVersion:'qa',selectedOptionId:opt,
        correct:opt==='A',formal:true,repair:false,hintUsed:false,scaffolded:false,assisted:false});
      return first.selectedOptionId;
    },opt);
    const protectedRows=()=>maths.evaluate(async()=>(await j.readProtectedFirstAnswers()).map(r=>r.selectedOptionId));
    const first=await choice('B'), before=await protectedRows();
    if(pending.writableEnded)throw Error('Scheduling barrier expired');
    pending.writeHead(200).end('resume');
    const vocabSaved=await held;
    await load(maths);
    const after=await protectedRows(), second=await choice('A');
    const result={engine:engine.name(),first,before,vocabSaved,after,second};
    console.log(JSON.stringify(result));
    assert.equal(first,'B');assert.equal(vocabSaved,true);assert.deepEqual(before,['B']);
    assert.deepEqual(after,[]);assert.equal(second,'A');
  }finally{if(pending&&!pending.writableEnded)pending.end();await browser?.close();server.close()}
}
(async()=>{for(const engine of [chromium,webkit].filter(b=>!process.env.MATRIX_ENGINE||b.name()===process.env.MATRIX_ENGINE))await run(engine)})().catch(e=>{console.error(e);process.exitCode=1});
