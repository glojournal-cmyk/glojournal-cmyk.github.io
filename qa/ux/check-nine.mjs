import {serve} from './rail-server.mjs'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const {server,origin}=await serve('staging/public'),b=await chromium.launch()
try{
const p=await b.newPage({hasTouch:true,timezoneId:'Europe/London'})
await p.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort())
await p.clock.setFixedTime(new Date('2027-01-02T10:00Z'))
await p.goto(origin,{waitUntil:'networkidle'})
const nav=p.locator('.rpg-nav-live')
await nav.waitFor()
for(const [width,height]of [[1345,695],[1024,768],[820,1180],[768,1024],[375,750]]){
 await p.setViewportSize({width,height});await p.waitForTimeout(400)
 await p.screenshot({path:(process.env.PROOF||'/tmp')+'/nine'+width+'.jpg',quality:93})
 const labels=await nav.evaluate(n=>[...n.children].sort((a,b)=>a.offsetLeft-b.offsetLeft).map(e=>{
 const r=e.getBoundingClientRect(),s=getComputedStyle(e,'::before')
 return r.top>=n.getBoundingClientRect().top&&r.bottom<=innerHeight&&r.right<=innerWidth&&e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))&&s.maskImage.startsWith('url(')?e.textContent:'MISS'+e.textContent}))
 console.log(width,labels.join(' '))
 assert.equal(labels.join(' '),'Home Study Play Garden Pet Assessment Recovery Settings Scholar')
}
await p.setViewportSize({width:1024,height:768})
await nav.getByRole('button',{name:'Recovery'}).tap()
await p.locator('#lux-recovery-date').waitFor()
assert.deepEqual(await p.locator('#lux-recovery-date option').allTextContents(),['2027-01-01','2026-12-31','2026-12-30'])
await p.goto(origin,{waitUntil:'networkidle'})
await nav.getByRole('link',{name:'Settings'}).tap();await p.waitForURL('**/scholar/?open=settings')
await p.waitForLoadState('networkidle');await p.getByText('Export progress',{exact:true}).first().waitFor();console.log('SETTINGS_OPEN')
}finally{await b.close();server.close()}
