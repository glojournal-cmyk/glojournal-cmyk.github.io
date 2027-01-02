// A cancelled lazy import in a departing document must not start a second
// navigation. Suspend just that render while leaving; re-evaluate on return.
let sgDeparture=null
function sgResumeRoute(){
 const prior=sgDeparture
 sgDeparture=null
 prior?.resume()
}
function sgDepartRoute(event){
 if(!sgDeparture){
  let resume
  const untilReturn=new Promise(done=>{resume=done})
  sgDeparture={untilReturn,resume}
 }
 if(event.type==='beforeunload')queueMicrotask(()=>{
  if(event.defaultPrevented)sgResumeRoute()
 })
}
if(typeof window!=='undefined'){
 for(const event of ['beforeunload','pagehide'])window.addEventListener(event,sgDepartRoute,true)
 for(const event of ['pageshow','pointerdown','keydown'])window.addEventListener(event,sgResumeRoute,true)
}
