// Repeat already approved questions when a pool is shorter than the
// assignment. Never invent a question, and never fill from an empty pool.
// The first presentation keeps the question id as its slot id so existing
// attempt ids stay valid. A later presentation gets its own slot id.
export function allocateApprovedSlots(candidates, count, {distinct=false}={}){
 const rows=(Array.isArray(candidates)?candidates:[]).filter(c=>c&&typeof c.questionId==='string'&&c.questionId);
 if(!count)return [];
 if(!rows.length)return null;
 const uses=new Map();
 const items=[];
 let last=null;
 for(let n=0;n<count;n++){
  const ranked=rows.filter(c=>!distinct||(!uses.has(c.questionId)&&!items.some(x=>x.conceptId===c.conceptId)))
   .map(c=>({c,load:(Number(c.attempts)||0)+(uses.get(c.questionId)||0)}))
   .sort((a,b)=>a.load-b.load||String(a.c.questionId).localeCompare(String(b.c.questionId))||String(a.c.conceptId||'').localeCompare(String(b.c.conceptId||'')));
  if(!ranked.length)return null;
  const pick=(ranked.find(row=>row.c.questionId!==last)||ranked[0]).c;
  const seen=(uses.get(pick.questionId)||0)+1;
  uses.set(pick.questionId,seen);
  items.push({...pick,slotId:seen===1?pick.questionId:pick.questionId+'#'+seen,repeated:seen>1,presentation:seen});
  last=pick.questionId;
 }
 return items;
}
export function slotKey(item){return item?.slotId||item?.questionId||''}
// Derived from attempts that already exist. Missing history is omitted,
// never invented.
export function summariseQuestionAttempts(journal=[]){
 const byId=new Map(),seenAttempts=new Set();
 for(const e of Array.isArray(journal)?journal:[]){
  if(!e||e.formal===false||typeof e.questionId!=='string'||!e.questionId)continue;
  // An archived copy of a first mark is not a new presentation. Preserve
  // distinct attempt IDs (including intentional repeats of the same question).
  // Legacy events without an attempt ID cannot safely be deduplicated.
  if(typeof e.attemptId==='string'&&e.attemptId){
   if(seenAttempts.has(e.attemptId))continue;
   seenAttempts.add(e.attemptId);
  }
  const id=e.questionId.split('@')[0];
  const row=byId.get(id)||{questionId:id,subject:e.subject||null,topicId:e.topicId||null,attempts:0,correct:0,incorrect:0,firstAt:null,lastAt:null,daily:0,recovery:0,practice:0,slots:[]};
  row.attempts++;
  if(e.correct===true)row.correct++;
  else if(e.correct===false)row.incorrect++;
  if(typeof e.at==='string'&&e.at&&(!row.firstAt||e.at<row.firstAt))row.firstAt=e.at;
  if(typeof e.at==='string'&&e.at&&(!row.lastAt||e.at>row.lastAt))row.lastAt=e.at;
  if(e.recoveryFor)row.recovery++;
  else if(e.dailyTaskId)row.daily++;
  else row.practice++;
  if(e.slotId&&!row.slots.includes(e.slotId))row.slots.push(e.slotId);
  if(!row.subject&&e.subject)row.subject=e.subject;
  if(!row.topicId&&e.topicId)row.topicId=e.topicId;
  byId.set(id,row);
 }
 return [...byId.values()].sort((a,b)=>a.questionId.localeCompare(b.questionId));
}
