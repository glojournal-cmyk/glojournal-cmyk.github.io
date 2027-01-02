// Check the actual question, not the off-screen explanation or optional exit.
export function measureFit(){
 const shown=e=>e.getBoundingClientRect().height>1&&e.getBoundingClientRect().width>1&&getComputedStyle(e).visibility!=='hidden'
 const q=[...document.querySelectorAll('[data-question-id],article[data-question]')].find(shown)
 if(!q)throw Error('No active question')
 const rail=[...document.querySelectorAll('#lux-daily-study-nav,#sg-material-rail,.paper-wash>nav.fixed')].find(shown)
 const floor=Math.min(innerHeight,rail?.getBoundingClientRect()?.top??innerHeight)
 const controls=[...q.querySelectorAll('button,input:not([type=hidden]),textarea,select')].filter(shown)
 const prompt=[...q.querySelectorAll('h2, img, svg[role=img], [data-lux-prompt]')].filter(shown)
 const miss=controls.filter(el=>{
  const r=el.getBoundingClientRect()
  return r.y<0||r.bottom>floor+1||r.right>innerWidth+1||r.left< -1||!el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
 })
 const bottom=Math.max(...controls.map(el=>el.getBoundingClientRect().bottom))
 const top=Math.min(...prompt.map(x=>x.getBoundingClientRect().top))
 const scroll=scrollY+(document.querySelector('.paper-wash')?.scrollTop||0)
 const bad=miss.map(x=>x.tagName+':'+x.innerText.trim().slice(0,22))
 const pass=!!rail&&!!controls.length&&!bad.length&&top>=-1&&scroll<2&&prompt.every(x=>x.getBoundingClientRect().bottom<=floor+1)
 return {parts:[scrollY,document.querySelector('.paper-wash')?.scrollTop,document.activeElement?.tagName],pass,gap:Math.floor(floor-bottom),count:controls.length,bad,scroll,top:Math.round(top),id:q.dataset.questionId||q.dataset.question}
}
