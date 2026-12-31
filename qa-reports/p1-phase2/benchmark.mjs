import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import {gzipSync} from 'node:zlib';
import {createRequire} from 'node:module';
import {performance} from 'node:perf_hooks';

const playwright=createRequire(import.meta.url)(process.env.SG_PLAYWRIGHT_MODULE||'playwright');
const [variant,engineName,rootArgument='.',repetitions='3']=process.argv.slice(2);
if(!['baseline','candidate'].includes(variant)||!['chromium','webkit'].includes(engineName))
  throw Error('Use: node benchmark.mjs baseline|candidate chromium|webkit <checkout> [repetitions]');
const root=path.resolve(rootArgument);
const benchmarkDate='2027-01-05T12:00:00Z';
const mime={'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css',
  '.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml',
  '.webmanifest':'application/manifest+json','.txt':'text/plain'};
const compressed=new Set(['.html','.js','.json','.css','.svg','.txt','.webmanifest']);
const bodies=new Map();
const requests=[];
const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://127.0.0.1');
  let file=path.resolve(root,'.'+decodeURIComponent(url.pathname));
  if(file!==root&&!file.startsWith(root+path.sep))return res.writeHead(403).end();
  if(fs.statSync(file,{throwIfNoEntry:false})?.isDirectory())file=path.join(file,'index.html');
  if(!fs.existsSync(file)&&fs.existsSync(file+'.html'))file+='.html';
  if(!fs.existsSync(file)){requests.push({url:req.url,status:404,bytes:0});return res.writeHead(404).end();}
  if(!bodies.has(file)){
    const ext=path.extname(file),raw=fs.readFileSync(file),gzip=compressed.has(ext);
    const body=gzip?gzipSync(raw):raw;
    bodies.set(file,{body,headers:{'Content-Type':mime[ext]||'application/octet-stream','Content-Length':body.length,
      'Cache-Control':'public, max-age=3600',...(gzip?{'Content-Encoding':'gzip'}:{})}});
  }
  const {body,headers}=bodies.get(file);
  requests.push({url:req.url,status:200,bytes:body.length});
  res.writeHead(200,headers).end(body);
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const origin='http://127.0.0.1:'+server.address().port;
const browser=await playwright[engineName].launch({headless:true,executablePath:process.env.SG_BROWSER_EXECUTABLE});
const cases={
  home:'/',
  french:'/study/french/practise?daily=1&locked=1&year=8&mode=y8vocab&task=french-vocab',
  biology:'/study/biology/practise/',
  maths:'/study/maths/higher-practice/?daily=1'
};
const findings=[];
try{
  for(let run=0;run<Number(repetitions);run++){
    for(const [name,route] of Object.entries(cases)){
      const context=await browser.newContext({serviceWorkers:'block',viewport:{width:1024,height:768},
        timezoneId:'Europe/London',hasTouch:true});
      await context.route('**/*',route=>route.request().url().startsWith(origin)?route.continue():route.abort());
      const page=await context.newPage();
      await page.clock.setFixedTime(new Date(benchmarkDate));
      await page.addInitScript(()=>{
        globalThis.peakMathsArticles=0;
        globalThis.createdMathsArticles=0;
        const original=document.createElement.bind(document);
        document.createElement=function(tag,...args){
          if(tag.toLowerCase()==='article'&&location.pathname.includes('/higher-practice/'))globalThis.createdMathsArticles++;
          return original(tag,...args);
        };
        new MutationObserver(()=>{
          const panel=document.querySelector('#questions');
          if(panel)globalThis.peakMathsArticles=Math.max(globalThis.peakMathsArticles,panel.querySelectorAll('article').length);
        }).observe(document,{childList:true,subtree:true});
      });
      const errors=[];
      page.on('pageerror',error=>errors.push(error.message));
      const previous=requests.length;
      const start=performance.now();
      let error=null;
      let ready;
      try{
        await page.goto(origin+route,{waitUntil:'domcontentloaded',timeout:25000});
        if(name==='maths')await page.locator('#questions article:visible [data-choice]').first().waitFor({timeout:18000});
        else if(name==='french')await page.locator('.lux-practice-view [data-question-id]').first().waitFor({timeout:18000});
        else if(name==='home')await page.waitForFunction(()=>window.__luxStore?.getState()?.daily?.length===11,null,{timeout:18000});
        else await page.locator('h1').filter({hasText:'Biology'}).first().waitFor({timeout:12000});
        ready=Math.round(performance.now()-start);
        await page.waitForLoadState('networkidle',{timeout:15000});
      }catch(cause){error=cause.message.split('\n')[0];}
      const data=await page.evaluate(()=>({
        heading:document.querySelector('h1')?.textContent?.trim(),visibleMaths:document.querySelector('#questions article:not([hidden])')?.dataset.question||null,
        peakMathsArticles:globalThis.peakMathsArticles,createdMathsArticles:globalThis.createdMathsArticles,
        appCards:window.__luxStore?.getState()?.daily?.length||0,vocab:document.querySelector('.lux-practice-view [data-question-id]')?.getAttribute('data-question-id')||null,
        theme:document.querySelector('.paper-wash')?getComputedStyle(document.querySelector('.paper-wash')).backgroundImage:null
      }));
      const records=requests.slice(previous);
      findings.push({name,run:run+1,readyMs:ready,status:error?'failed':'ready',error,errors,data,records});
      console.log(variant,engineName,run+1,name,ready??error,data.createdMathsArticles,records.length);
      await context.close();
    }
  }
}finally{
  await browser.close();
  server.close();
}
fs.writeFileSync(new URL(variant+'-'+engineName+'.json',import.meta.url),JSON.stringify(findings,null,2)+'\n');
