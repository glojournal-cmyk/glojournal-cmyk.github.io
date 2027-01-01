import assert from 'node:assert/strict'
import {chromium,webkit} from 'playwright'
import {serve} from '../continuity/loopback.mjs'
import {readFileSync} from 'node:fs'
const site=process.env.SITE||'staging/public'
const {source}=JSON.parse(readFileSync(site+'/source.json'))
const {server,origin}=await serve(site)
try{
 for(const name of ['chromium','webkit']){
 const browser=await ({chromium,webkit})[name].launch(name==='chromium'&&process.env.QA_CHROMIUM?{executablePath:process.env.QA_CHROMIUM}:{})
 try{
 const c=await browser.newContext({hasTouch:true,timezoneId:'Europe/London',viewport:{width:1180,height:820}})
 await c.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort())
 await c.routeWebSocket('**/*',s=>s.close())
 const p=await c.newPage()
 p.setDefaultTimeout(20000)
 await p.goto(origin+'/__fixture')
 await p.evaluate(()=>{localStorage.setItem('sg-study-entry-1','confirmed');localStorage.setItem('sg-study-source-proof-1','synthetic-fixture')})
 await p.goto(origin)
 await p.locator('[data-daily-quest]').nth(10).waitFor()
 await p.evaluate(()=>{window.__sgPulse('submit');window.__sgPulse('input');window.__sgPulse('idbLimit',new Error('PRIVATE_SENTINEL'));window.__sgPulse('reject')})
 await p.close()
 const next=await c.newPage()
 next.setDefaultTimeout(30000)
 await next.goto(origin)
 await next.locator('[data-daily-quest]').nth(10).waitFor()
 const trace=await next.evaluate(()=>window.__sgPulse.read())
 assert.equal(trace.current.src,source);assert.equal(trace.previous.src,source)
 assert.equal(trace.current.controlled,false)
 assert.ok(trace.previous.seq.some(([,k])=>trace.names[k]==='idbLimit'))
 await next.locator('.rpg-import-control-live').tap()
 await next.locator('[data-sg-health] > summary').tap()
 await next.locator('[data-sg-health] pre').filter({hasText:'Previous'}).waitFor()
 const report=await next.locator('[data-sg-health] pre').innerText()
 assert.ok(report.includes(source)&&report.includes('Previous')&&report.includes('idbLimit')&&!report.includes('PRIVATE_SENTINEL'))
 console.log('PASS bounded prior-stage report after tab close',name,source)
 }finally{await browser.close()}
 }
}finally{server.close()}
