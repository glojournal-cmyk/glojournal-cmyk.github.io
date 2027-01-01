export async function observe(p){
 p.on('console',m=>{if(m.text().startsWith('METRIC '))console.log(m.text())})
 p.on('pageerror',e=>console.log('BROWSER_ERROR',e.message.slice(0,155)))
 await p.addInitScript(()=>{
  const get=()=>[...document.querySelectorAll('.lux-practice-view [data-question-id],.pinned-recovery-readable [data-question-id],article[data-question]')].find(e=>e.offsetWidth&&!e.hidden)
  const id=e=>e?.dataset.slotId||e?.dataset.questionId||e?.dataset.question
  let serial=0
  document.addEventListener('pointerdown',e=>{
   const btn=e.target.closest('button')
   if(!btn)return
   const before=get(),text=btn.innerText.trim(),start=performance.now(),params=new URLSearchParams(location.search)
   if(!params.has('task')&&!params.has('recover'))return
   const task=params.get('task'),key=id(before),step=/^(Continue|Next question|Save & Continue)$/i.test(text)?'next':/^(View results?|Finish)$/i.test(text)?'finish':/retry/i.test(text)?'retry':key?'submit':null
   if(!step)return
   const n=++serial
   function out(state){console.log('METRIC '+JSON.stringify([task,step,Math.round(performance.now()-start),state]))}
   if(step==='retry')return out('manual')
   let frame=0
   function check(){
    if(n!==serial)return out('interrupted')
    const el=get()
    const ok=step==='submit'?Array.from(document.querySelectorAll('h2,p,h3,[role=status],strong')).some(x=>x.offsetWidth&&/^(Well done!|Correct. First answer saved.)/.test(x.innerText)):step==='next'?el&&id(el)!==key&&el.querySelector('input:enabled,button:enabled,textarea:enabled')&&[...el.querySelectorAll('img')].every(i=>i.complete&&i.naturalWidth):!el&&!localStorage.getItem('sg-v2-publishing')&&/completed|result|review|correct answers/i.test(document.body.innerText)
    if(ok&&frame++)return out('rendered')
    if(!ok)frame=0
    if(performance.now()-start>5000)return out('unobserved')
    requestAnimationFrame(check)
   }
   requestAnimationFrame(check)
  },true)
 })
}

