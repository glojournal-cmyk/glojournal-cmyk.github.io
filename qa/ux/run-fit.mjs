// Add pre-answer checks to the unchanged synthetic completion flows.
// Generate temporary runners next to this file; never modify the product or source tests.
import fs from 'node:fs'
const read=file=>fs.readFileSync(new URL(file,import.meta.url),'utf8')
const check=`
import {measureFit} from './measure-fit.mjs'
async function inspect(page,task,i){
 await page.waitForFunction(()=>Array.from(document.querySelectorAll('main img')).filter(el=>el.offsetWidth).every(x=>x.complete))
 await page.evaluate(()=>document.fonts.ready)
 await page.waitForTimeout(180)
 const m=await page.evaluate(measureFit)
 console.log('VIEW',task,i,JSON.stringify(m))
 if(!m.pass){
   process.exitCode=1
   fs.mkdirSync(process.env.MISS,{recursive:true})
   await page.screenshot({path:process.env.MISS+'/'+task+'-'+i+'.jpg',quality:75})
 }
}
`
let daily=read('./whole.mjs').replace("await home()\n const rows=", "await p.setViewportSize({width:1345,height:695});await home()\n const rows=").replace('     await publish(p,item,',"     await inspect(p,subject+'-vocab',i);await publish(p,item,").replace('  const old=await mc.',"  await inspect(p,'maths-daily',i);const old=await mc.").replace("   if(j===0)await snap('question')","   await inspect(p,id,j);if(j===0)await snap('question')")
let rec=read('../expansion/extra-complete.mjs').replace('newContext({hasTouch:true','newContext({viewport:{width:1345,height:695},hasTouch:true').replace('await card.waitFor();const q=',"await card.waitFor();await inspect(p,id,i);const q=").replaceAll('await item.waitFor();','await item.waitFor();await inspect(p,id,i);').replace("process.env.ONLY||'languages-standard,y8-standard-b'","process.env.ONLY||[...ids,'languages-standard','y8-standard-b'].join(',')")
for(const [k,code]of Object.entries({daily,rec})){
 if(code.split('await inspect(').length!==4)throw Error('Test script changed: '+k)
 fs.writeFileSync(new URL('./generated-'+k+'.mjs',import.meta.url),check+code)
}
