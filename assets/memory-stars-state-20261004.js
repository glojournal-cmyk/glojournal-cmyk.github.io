function londonDay(at){
   const parts=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',
     year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(at));
   return ['year','month','day'].map(type=>parts.find(part=>part.type===type).value).join('-');
 }
export function weekOf(at){
  const monday=new Date(londonDay(at)+'T12:00:00Z');
  monday.setUTCDate(monday.getUTCDate()-(monday.getUTCDay()+6)%7);
  return monday.toISOString().slice(0,10);
}
export function recordRecoveries(state,subject,ids,at){const earned={...(state.earned||{})},weeks={...(state.weeks||{})},week=weekOf(at),fresh=[...new Set(ids)].filter(id=>typeof id==='string'&&id&&!earned[subject+':'+id]);for(const id of fresh)earned[subject+':'+id]={at,week};if(fresh.length)weeks[week]={count:(weeks[week]?.count||0)+fresh.length,name:'Memory Star Lantern'};return{state:{version:1,earned,weeks},added:fresh.length,week};}
