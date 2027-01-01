import {chromium,webkit} from 'playwright'
for(const engine of [chromium,webkit]){
 const b=await engine.launch()
 try{
  const p=await b.newPage()
  await p.route('**/*',r=>r.abort())
  await p.setContent('<button>Replay</button>')
  await p.evaluate(()=>{
   window.events=[]
   window.voices=()=>window.speechSynthesis?.getVoices().filter(v=>v.localService&&/^fr[-_]/i.test(v.lang)).length||0
   document.querySelector('button').onclick=()=>{
    if(!window.speechSynthesis)return events.push('unavailable')
    const u=new SpeechSynthesisUtterance('Je suis à Paris.')
    u.lang='fr-FR'
    for(const n of ['start','end','error'])u.addEventListener(n,e=>events.push(e.error||n))
    window.speechSynthesis.speak(u)
   }
   voices()
  })
  for(let i=0;i<2;i++){await p.click('button');await p.waitForTimeout(2800)}
  console.log(engine.name(),await p.evaluate(()=>({frLocal:voices(),events})))
 }finally{await b.close()}
}
