import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import {gzipSync} from 'node:zlib';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';

const {chromium}=createRequire(import.meta.url)(process.env.SG_PLAYWRIGHT_MODULE || 'playwright');
const root=path.resolve(fileURLToPath(new URL('../../',import.meta.url)));
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json',
  '.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.png':'image/png','.jpg':'image/jpeg'};
const files=new Map();
const server=http.createServer((request,response)=>{
  const pathname=decodeURIComponent(new URL(request.url,'http://127.0.0.1').pathname);
  let file=path.resolve(root,'.'+pathname);
  if(file!==root&&!file.startsWith(root+path.sep))return response.writeHead(403).end();
  if(fs.statSync(file,{throwIfNoEntry:false})?.isDirectory())file=path.join(file,'index.html');
  if(!fs.existsSync(file))return response.writeHead(404).end();
  if(!files.has(file)){
    const body=fs.readFileSync(file),ext=path.extname(file);
    const compressed=['.html','.js','.css','.json','.txt','.svg'].includes(ext);
    files.set(file,{body:compressed?gzipSync(body):body,headers:{'Content-Type':mime[ext]||'application/octet-stream',
      'Cache-Control':'public, max-age=3600',...(compressed?{'Content-Encoding':'gzip'}:{})}});
  }
  const {body,headers}=files.get(file);
  response.writeHead(200,{...headers,'Content-Length':body.length}).end(body);
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const origin='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({executablePath:process.env.SG_BROWSER_EXECUTABLE,headless:true});
const results=[];
const routes={
  home:'/',french:'/study/french/practise?daily=1&locked=1&year=8&mode=y8vocab&task=french-vocab',
  latin:'/study/latin/practise?daily=1&locked=1&year=8&mode=y8vocab&task=latin-vocab',
  biology:'/study/biology/practise/',chemistry:'/study/chemistry/practise/',english:'/study/english/practise/',
  physics:'/study/physics/practise/',thermalNotes:'/study/physics/thermal/',
  workbook:'/study/physics/thermal/?view=workbook&unit=1',thermalMock:'/study/physics/thermal/?view=mock',
  maths:'/study/maths/higher-practice/?daily=1'
};
try{
  for(const [name,route] of Object.entries(routes)){
    const context=await browser.newContext({serviceWorkers:'block',viewport:{width:1024,height:768},
      timezoneId:'Europe/London',hasTouch:true});
    const page=await context.newPage();
    await page.clock.setFixedTime(new Date('2027-01-05T12:00:00Z'));
    const cdp=await context.newCDPSession(page);
    const network=new Map();
    await cdp.send('Performance.enable');
    await cdp.send('Network.enable');
    cdp.on('Network.requestWillBeSent',event=>{
      if(event.request.url.startsWith(origin))network.set(event.requestId,{
        url:event.request.url.replace(origin,''),kind:event.type,started:event.timestamp
      });
    });
    cdp.on('Network.responseReceived',event=>{
      const row=network.get(event.requestId);
      if(row)Object.assign(row,{status:event.response.status,kind:event.type,
        encoded:Number(Object.entries(event.response.headers).find(([k])=>k.toLowerCase()==='content-length')?.[1]||0)});
    });
    cdp.on('Network.loadingFinished',event=>{
      const row=network.get(event.requestId);
      if(row)Object.assign(row,{transfer:event.encodedDataLength,end:Math.round((event.timestamp-row.started)*1000)});
    });
    await cdp.send('Fetch.enable',{patterns:[{urlPattern:'*'}]});
    cdp.on('Fetch.requestPaused',event=>{
      const method=event.request.url.startsWith(origin)?'Fetch.continueRequest':'Fetch.failRequest';
      cdp.send(method,{requestId:event.requestId,...(method.endsWith('failRequest')?{errorReason:'BlockedByClient'}:{})}).catch(()=>{});
    });
    const errors=[],stalls=[];
    page.on('pageerror',error=>errors.push(error.message));
    await page.coverage.startJSCoverage();
    await page.coverage.startCSSCoverage();
    const status=(await page.goto(origin+route,{waitUntil:'domcontentloaded'})).status();
    if(status===200)try{
      await page.waitForLoadState('networkidle',{timeout:6500});
      if(name==='home'||name==='latin'||name==='french'){
        await page.waitForFunction(()=>window.__luxStore?.getState()?.daily?.length===11,{},{timeout:8000});
      }
      await page.waitForLoadState('networkidle',{timeout:6500});
    }catch(error){stalls.push(error.message.split('\n')[0]);}
    const resources=[...network.values()].map(({started,...resource})=>resource);
    const routeState=await page.evaluate(()=>({title:document.title,heading:document.querySelector('h1')?.textContent?.trim(),
      articleCount:document.querySelectorAll('article').length, elementCount:document.querySelectorAll('*').length,
      daily:(window.__luxStore?.getState()?.daily||[]).map(t=>({id:t.id,target:t.target,subject:t.assignedSubject,href:t.href,blocked:t.supplyBlocked}))}));
    const js=await page.coverage.stopJSCoverage(),css=await page.coverage.stopCSSCoverage();
    const coverage=css.filter(e=>e.url.startsWith(origin)&&e.text).map(e=>({
      url:e.url.replace(origin,''),size:e.text.length,used:e.ranges.reduce((sum,r)=>sum+r.end-r.start,0)
    }));
    const scriptCoverage=js.filter(e=>e.url.startsWith(origin)&&e.source).map(e=>({
      url:e.url.replace(origin,''),sourceCharacters:e.source.length,
      functions:e.functions.length,functionsRun:e.functions.filter(f=>f.ranges[0]?.count>0).length
    }));
    const timing=Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics
      .filter(m=>['Nodes','LayoutCount','RecalcStyleCount','ScriptDuration','TaskDuration'].includes(m.name))
      .map(m=>[m.name,m.value]));
    results.push({name,route,status,routeState,resources,coverage,scriptCoverage,timing,errors,stalls});
    console.log(name,status,routeState.heading,resources.length,errors.length,stalls.length);
    await context.close();
  }
  fs.writeFileSync(new URL('performance-trace.json',import.meta.url),JSON.stringify(results,null,2)+'\n');
}finally{
  await browser.close();
  server.close();
}
