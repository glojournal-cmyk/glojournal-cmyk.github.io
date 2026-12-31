// Controlled scheduling at the storage boundary. Runs only with disposable
// same-origin pages on a loopback HTTP server. Uses production journal writers.
const {chromium,webkit} = require('playwright');
const http=require('node:http'), fs=require('node:fs'), path=require('node:path');
const assert=require('node:assert/strict');
assert.equal(process.argv[2],'baseline','Use baseline against the exact a157 checkout.');
const root=process.cwd();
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
      await p.evaluate(async()=>{window.j=await import('/assets/durable-study-evidence-20261018.js?runtime=a157202612310001')});
    };
    if(player){
      await vocab.goto(origin+'/');
      await vocab.locator('.rpg-quests-live [data-daily-quest]').filter({hasText:/latin.*vocab/i}).first().tap();
      await vocab.locator('.lux-practice-view [data-question-id]').first().waitFor();
      await maths.goto(origin+'/study/maths/higher-practice/?daily=1');
      await maths.locator('#questions article [data-choice]').first().waitFor();
    }else await Promise.all([load(maths),load(vocab)]);
    await vocab.evaluate(()=>{
      const save=Storage.prototype.setItem;
      Storage.prototype.setItem=function(key,value){
        if(this===localStorage&&key==='lux-marked-answer-fallback-v1'){
          Storage.prototype.setItem=save;
          const gate=new XMLHttpRequest();gate.open('GET','/hold',false);gate.send();
          if(gate.status!==200)throw Error('Could not schedule the second page');
        }
        return save.call(this,key,value);
      };
    });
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
      await card.locator('[data-lux-quiz-next]').waitFor();
      return true;
    };
    const held=player?answerVocabulary():vocab.evaluate(()=>j.saveMarkedAnswer({attemptId:'qa-vocab',at:'2026-12-31T12:00:00Z',day:'2026-12-31',
        subject:'latin',dailyVocab:'latin',year:8,questionId:'qa-word',correct:true,formal:true}));
    // Propagate a failed or unexpectedly early submission instead of hanging.
    await Promise.race([waiting,held.then(()=>{throw Error('Vocabulary writer missed barrier')})]);
    if(player){
      const card=maths.locator('#questions article').first();
      const correct=await card.getAttribute('data-correct'), id=await card.getAttribute('data-question');
      const wrong=[...'ABCDEF'].find(x=>x!==correct);
      await card.locator('[data-choice="'+wrong+'"]').click();
      await maths.locator('#next').waitFor({state:'visible'});
      const status=await maths.locator('#progress').innerText();
      assert.match(status,/Answer saved/);
      const rows=()=>maths.evaluate(async id=>(await (await import('/assets/durable-study-evidence-20261018.js?runtime=a157202612310001')).readProtectedFirstAnswers()).filter(r=>r.questionId===id).map(r=>r.selectedOptionId),id);
      const before=await rows();
      if(pending.writableEnded)throw Error('Scheduling barrier expired');
      pending.writeHead(200).end('resume');
      await held;
      await maths.reload();const after=await rows();
      const retry=maths.getByRole('button',{name:'Retry saving the same answer'});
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
(async()=>{for(const engine of [chromium,webkit])await run(engine)})().catch(e=>{console.error(e);process.exitCode=1});
