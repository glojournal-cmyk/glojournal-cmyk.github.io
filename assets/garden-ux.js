// Presentation only. Never edit a task href, navigate automatically, or persist a return URL.
(function(root) {
 'use strict'
 const daily={kind:'daily',label:'Daily Tasks',href:'/'}
 const home={kind:'home',label:'Home',href:'/'}
 const subjects=new Set(['biology','chemistry','physics','latin','french','english','maths'])
 function date(v){
   if(!/^\d{4}-\d\d-\d\d$/.test(v))return false
   const t=Date.parse(v+'T12:00:00Z')
   return Number.isFinite(t)&&new Date(t).toISOString().slice(0,10)===v
 }
 function recovery(day){return date(day)?{kind:'recovery',label:'Recovery',href:'/?recoveryDate='+day}:home}
 function context(path,search,referrer='',origin=''){
   const p=new URLSearchParams(search)
   if(p.has('recover'))return p.getAll('recover').length===1?recovery(p.get('recover')):home
   if(p.has('v3recovery'))return home
   if(p.get('daily')==='1'||p.has('v3slots'))return daily
   const s=path.match(/^\/study\/([a-z]+)(?:\/|$)/)?.[1]
   if(!subjects.has(s))return home
   const label=s[0].toUpperCase()+s.slice(1)
   const fallback={kind:'subject',label,href:'/study/'+s+'/'}
   if(!referrer||!origin)return fallback
   try{
     const u=new URL(referrer)
     if(u.origin!==origin||u.username||u.password||u.searchParams.has('daily')||u.searchParams.has('recover'))return fallback
     const base=u.pathname.replace(/\/$/,'')
     if(base==='/study'&&/\/practise\/?$/.test(path))return {kind:'library',label:'Study library',href:'/study/'}
     if(base!=='/study/'+s+'/learn'&&base!=='/study/'+s+'/progress')return fallback
     const args=new URLSearchParams()
     for(const key of ['year','topic']){
       const v=u.searchParams.get(key)
       if(v&&(key==='year'?/^[789]$/:/^[a-zA-Z0-9_-]{1,100}$/).test(v))args.set(key,v)
     }
     return {kind:'subject',label:label+(base.endsWith('learn')?' notes':' progress'),href:base+(args.size?'?'+args:'')}
   }catch{return fallback}
 }
 function current(){return context(location.pathname,location.search,document.referrer,location.origin)}
 // A shortcut only. Never decide eligibility, score or completion here.
 // Use the assigned route builder, not a subject-level reconstruction.
 function next(state,task,day,J){
   if(!J||!state||!task||task.done!==true||task.planDate!==day||day!==state.today||day!==J.day())return null
   if(!Array.isArray(state.daily)||!state.daily.includes(task))return null
   for(const row of state.daily){
     if(!row||row.id===task.id||row.planDate!==day||row.supplyBlocked||row.done||J.done(row)||!row.href)continue
     const href=J.navigationHref(row.href)
     if(!href||!href.startsWith('/study/'))continue
     const u=new URL(href,'https://example.invalid')
     if(u.searchParams.has('recover')||u.searchParams.has('v3recovery'))continue
     if(u.searchParams.has('task')&&u.searchParams.get('task')!==row.id)continue
     if(u.searchParams.get('daily')!=='1'&&u.pathname.replace(/\/$/,'')!=='/study/languages/standard')continue
     return {href,label:'Next task · '+(row.title||'Daily Tasks')}
   }
   return null
 }
 root.GardenWay=Object.freeze({context,current,recovery,next})
 if(!root.document)return
 const path=location.pathname.replace(/\/$/,'')
 const html=document.documentElement
 const marks=['sg-journey']
 const markTab=()=>{
   const page=location.pathname.split('/')[1]
   const tab=({'':'Home','index.html':'Home',garden:'Garden',play:'Play',pet:'Pet',assessment:'Assessment',scholar:'Scholar'})[page]||'Study'
   if(html.dataset.sgTab!==tab)html.dataset.sgTab=tab
 }
 markTab()
 root.addEventListener('pageshow',markTab)
 root.addEventListener('popstate',markTab)
 root.addEventListener('lux:app-ready',markTab)
 root.navigation?.addEventListener('currententrychange',markTab)
 if(/^\/study\/(latin|french|biology|physics|english|chemistry)(\/(learn|progress|play))?$/.test(path))marks.push('sg-subject')
 if(/^\/(assessment|notes|progress)(\/|$)|^\/study\/(exam-practice|chemistry\/exam-revision|physics\/(thermal|mastery)|maths\/higher-practice|latin\/november-2026|biology\/school-notes|languages\/standard)/.test(path))marks.push('sg-material')
 // Hydration replaces server classes. Observe only the root class attribute.
 const apply=()=>{markTab();if(marks.some(name=>!html.classList.contains(name)))html.classList.add(...marks)}
 apply()
 new MutationObserver(apply).observe(html,{attributes:true,attributeFilter:['class','data-sg-tab']})
 // Use existing anchors where possible. The switch-mode link retains its original job.
 if(path==='/study/maths/higher-practice'){
   // Collapse only the initial informational view. A real failure opens
   // the detailed trace independently and stays visible.
   const details=document.querySelector('main > #maths-save-diagnostics')
   if(details && !details.querySelector('details[open]'))details.open=false
   // Registered notes stay in the DOM. Keep the real marking, first response,
   // warnings and verification status visible. Only the worked steps fold.
   const questions=document.getElementById('questions')
   if(questions&&new URLSearchParams(location.search).get('daily')==='1'){
     html.classList.add('sg-maths-task')
     const adapt=()=>{
       const card=questions.querySelector('article[data-question]:not([hidden])')
       if(!card)return
       const solution=card.querySelector('.solution')
       const title=solution?.querySelector(':scope > h3'),steps=solution?.querySelector(':scope > ol')
       if(title&&steps&&!solution.querySelector('.sg-working')){
         const working=document.createElement('details'),label=document.createElement('summary')
         working.className='sg-working'
         label.textContent=title.textContent
         title.replaceWith(working)
         working.append(label,steps)
       }
     }
     new MutationObserver(adapt).observe(questions,{childList:true})
     adapt()
   }
   const anchor=document.querySelector('a[href="/study/maths/"]'),way=current()
   if(anchor&&['recovery','daily'].includes(way.kind)){
     anchor.href=way.href;anchor.textContent='← '+way.label
     anchor.classList.add('sg-way')
   }
 }
 // Only standalone learning documents that have no SPA rail. Never add
 // navigation to install, recovery dialogs, backup, or transfer documents.
 const standalone=['/assessment/french-nov26','/assessment/biology-cell-structure',
   '/progress/weekly','/assessment/latin-oct17/practice','/study/languages/standard',
   '/study/chemistry/exam-revision','/study/chemistry/exam-revision/mock',
   '/study/latin/november-2026/nov23','/study/physics/thermal','/study/physics/mastery','/study/maths/daily',
   '/study/maths/higher-practice','/study/biology/school-notes','/study/latin/november-2026',
   '/study/exam-practice','/notes/year9-latin-key-revision-20261120','/scholar-marking-v8']
 if(standalone.includes(path)&&document.querySelector('main')&&!document.getElementById('lux-daily-study-nav')){
   html.classList.add('sg-has-rail')
   const view=new URLSearchParams(location.search).get('view')
   if(path==='/study/physics/thermal'&&(view==='workbook'||view==='mock'))html.classList.add('sg-academy-paper')
   const nav=document.createElement('nav')
   nav.id='sg-material-rail'
   nav.setAttribute('aria-label','Study main navigation')
   for(const [label,to,glyph] of [['Home','/','⌂'],['Study','/study/','▣'],['Play','/play/','◇'],['Garden','/garden/','❧'],['Pet','/pet/','♧'],['Assessment','/assessment/','▤'],['Scholar','/scholar/','✎']]){
     const a=document.createElement('a'),icon=document.createElement('span')
     icon.setAttribute('aria-hidden','true')
     icon.textContent=glyph
     a.href=to
     a.append(icon,label)
     if(label==='Study')a.setAttribute('aria-current','page')
     nav.append(a)
   }
   document.body.append(nav)
 }
 // Restore the origin of genuine non-learning excursions. Deliberately
 // refuse arbitrary URL input, assignment URLs, and unsaved form state.
 const destinations={'/garden':'Garden','/pet':'Pet','/scholar':'Scholar','/play':'Play','/study':'Study'}
 const ref=(()=>{try{return new URL(document.referrer)}catch{return null}})()
 if(!ref||ref.origin!==location.origin||ref.search||ref.hash)return
 const prior=ref.pathname.replace(/\/$/,'')
 if(!destinations[prior]||prior===path)return
 if(!['/garden','/pet','/scholar'].includes(path))return
 const show=()=>{
   if(document.querySelector('.sg-excursion')||location.pathname.replace(/\/$/,'')!==path)return
   const nav=document.querySelector('.lux-garden-nav,.lux-companion-bottom-nav,nav.fixed')
   const a=Array.from(nav?.querySelectorAll('a[href]')||[]).find(el=>el.pathname.replace(/\/$/,'')===prior)
   if(a){a.classList.add('sg-excursion');a.setAttribute('title','Back to '+destinations[prior]);a.setAttribute('aria-label','Back to '+destinations[prior])}
 }
 root.addEventListener('lux:app-ready',show,{once:true})
 root.addEventListener('load',show,{once:true})
 show()
})(globalThis)
