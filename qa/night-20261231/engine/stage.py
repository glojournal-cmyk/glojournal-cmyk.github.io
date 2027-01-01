"""Make a new offline fixture. Never write into the input checkout, never publish."""
from pathlib import Path
import shutil,sys
here=Path(__file__).resolve().parent
root=Path(sys.argv[1]).resolve()
target=Path(sys.argv[2]).resolve()
if target==root or root in target.parents or target.exists():raise ValueError("use a fresh sibling directory")
shutil.copytree(root,target,ignore=shutil.ignore_patterns('node_modules','.git'))
def patch(path,imports,pairs):
 f=target/'assets'/path
 text=f.read_text()
 for old,new in pairs:
  if text.count(old)!=1:raise RuntimeError('baseline drift: '+path+' '+old[:60])
  text=text.replace(old,new)
 f.write_text(imports+'\n'+text)
from compile import generate
generate(root,target)
for file in ['policy.js','selection.js']:shutil.copy(here/file,target/'assets'/file)
patch('daily-subject-scope-20261230.js',"import {expandedScope,scopeVersion} from './selection.js';",[
 ('const entry=subjectDailyEntry(part.subject,part.year,mode);','const entry=expandedScope(subjectDailyEntry(part.subject,part.year,mode),mode,scopeVersion(task,part,day));')])
patch('daily-tasks-v3-20261122.js',"""import {hasSavedAssignment as recorded} from './daily-v3-ordinary-practice-slot-candidate-20261207.js?runtime=a166202612310001';
import {fresh,rotate,expandedScope} from './selection.js';
import {version as policy} from './policy.js';
import {subjectDailyEntry as selectionScope} from './daily-subject-scope-20261230.js?runtime=a166202612310001';
import {summariseQuestionAttempts as exposureSummary} from './approved-repetition-20261206.js?runtime=a166202612310001';""",[
 ('const productionManifest=manifest===V3_APPROVED;',"""const productionManifest=manifest===V3_APPROVED;
 const newIssue=productionManifest&&singleStudentDaily&&fresh(state,day,recoveryReservations,mathAttempts,recorded(state,day));"""),
 ('releasedMathsTask(day,mathAttempts)','releasedMathsTask(day,mathAttempts,newIssue?policy:undefined)'),
 ('  return plan;','''  if(!newIssue)return plan;
  // Existing immutable task and Recovery branches return above, before reading any exposure.
  const summary=new Map(exposureSummary(state.formalAttemptLog).map(x=>[x.questionId,x]));
  let good=0;for(const event of state.formalAttemptLog){if(event.subject==="french"&&event.formal===true&&event.correct===true&&event.day<day&&++good>=5)break}
  const taken=new Set(recoveryReservations.ids),covered=new Set(recoveryReservations.concepts);
  return plan.map(card=>{
   if(card.id==='latin-vocab'&&card.vocabularyBaseline&&card.vocabularyOrder==='exposure-v1'&&!card.progress&&!card.done)
    return {...card,vocabularyBaseline:{...card.vocabularyBaseline,variantPolicy:policy}};
   if(!mixedDailyTask(card)||card.done||card.progress||card.masteryCheck)return card;
   const mode=card.id.startsWith('y8-mastery-')?'daily-mastery':card.id==='weakness-review'?'weak':card.id==='due-review'?'due':'standard';
   const sections=card.mixedDailySections.map(part=>{
    const entry=expandedScope(selectionScope(part.subject,part.year,mode),mode,policy);
    const slots=rotate({entry,mode,task:card.id,day,summary,state,base:part.slots,readyForStretch:good>=5,ids:taken,concepts:covered});
    for(const p of slots){taken.add(p.questionId);covered.add(p.conceptId);if(p.family)covered.add(p.family)}
    return {...part,slots};
   });
   return {...card,mixedDailySections:sections};
  });''')])
patch('math-study/higher-daily-20261125.js',"""import {version as policy} from '../policy.js';
import {paper,matches} from '../selection.js';""",[
 ('function revisedSet(day,start){','function revisedSet(day,start){\n if(start===policy)return paper(day);'),
 ('export function rotationStart(day,task){','export function rotationStart(day,task){\n if(matches(day,task))return policy;'),
 ('export function releaseForDay(day,start=activationDay){','export function releaseForDay(day,start=activationDay){if(start===policy)return policy;'),
])
# Recognition of the new deterministic paper version only; no storage or receipt changes.
patch('math-study/higher-recovery-20261206.js',"import {version as selectionPolicy} from '../policy.js';",[
 ("[undefined,'higher-35-20261125','five-150-20270105']","[undefined,'higher-35-20261125','five-150-20270105',selectionPolicy]")])

import json
patch('daily-vocab-20261003.js','const nightIds=new Set('+json.dumps(json.loads((here/'aliases.json').read_text()))+');',[
 ('weightedOrder = true, vocabularyMarks','weightedOrder = true, approvedVariantRotation = false, vocabularyMarks'),
 ('const pool=canonical.length?canonical:choices;', '''// Only exact reviewed booklet equivalents compete; old cards retain their prior order.
        let pool=canonical.length?canonical:choices
        if(approvedVariantRotation&&canonical.length){
          const eq=q=>JSON.stringify([q.format,q.stimulus?.text,q.stimulus?.direction,[...(q.answer?.accepted||[])].sort()])
          const signed=new Set(canonical.map(x=>eq(x.question)))
          pool=choices.filter(x=>signed.has(eq(x.question))&&(canonical.includes(x)||nightIds.has(x.question.id)))
        }''')])
patch('study._subject.practise-y8fix-20260920.js','',[
 ("weightedOrder:assignment?.vocabularyOrder==='exposure-v1',","weightedOrder:assignment?.vocabularyOrder==='exposure-v1',approvedVariantRotation:assignment?.vocabularyBaseline?.variantPolicy==='qa-open-v2',")])

patch('quiz-session-y8fix-20260920.js','',[
 ('function B(e,t,n,r){','''function B(e,t,n,r){
 if(n==='physics'&&e.topicId?.startsWith('bankopen-physics-v1-')&&['phys-nov26-d01','phys-nov26-d15','phys-nov26-d16','phys-nov26-r15'].includes(e.id)){
   const keys=e.answer?.accepted,options=e.options
   if(e.format!=='mc_single'||!Array.isArray(keys)||keys.length!==1||!Array.isArray(options)||options.length!==4||new Set(options).size!==4||!options.includes(keys[0])||!options.includes(t))throw Error('Unverified formula option')
   const ok=t===keys[0]
   return {ok,score:Number(ok),total:1,errorKind:ok?null:'choice',model:L(e),accentOnly:false}
 }
 ''')])
# A newly offered ID is NOT necessarily eligible for a dated Recovery. Bind
# the exception to authenticated scope and to the exact original slot.
patch('daily-subject-scope-20261230.js','',[
 ('export function partIncludesQuestion',"""export function issuedRecoveryEntry(task,date,part){
 const base=subjectDailyEntry(part.subject,part.year,part.mode);
 const issued=resolveMixedDailyTask(task,date,part.subject);
 if(!base||!issued||issued.entry.year!==Number(part.year))return null;
 const original=new Map(issued.slots.map(s=>[s.questionId,s]));
 const prior=new Set(base.concepts.flatMap(g=>g.ids));
 const extra=[];
 for(const g of issued.entry.concepts){
  for(const id of g.ids){
   const pin=original.get(id);
   if(!prior.has(id)&&pin&&pin.topicId===g.topicId&&pin.conceptId===g.conceptId&&pin.family===(g.sessionFamily||g.conceptId))
    extra.push({...g,ids:[id],newRecoveryPin:true});
  }
 }
 return extra.length?{...base,concepts:base.concepts.concat(extra)}:base;
}
export function partIncludesQuestion""")])
dep="import {issuedRecoveryEntry} from './daily-subject-scope-20261230.js?runtime=a166202612310001';"
patch('daily-v3-pinned-recovery-plan-20261206.js',dep+"\nimport {first as firstRotation} from './selection.js';\nconst rotatedBiology=new Set("+json.dumps(list(json.loads((here/'scope.json').read_text())['biology25']))+");",[
 (' const take=(part,purpose)=>{\n  const entry=subjectDailyEntry(part.subject,part.year,part.mode);',""" const entries=new Map(parts.map(part=>[part,issuedRecoveryEntry(task,date,part)]));
 if(parts.some(part=>!entries.get(part)))return stop('unavailable-assignment');
 const attempted=new Set((state.formalAttemptLog||[]).filter(e=>e.day===date&&e.dailyTaskId===taskId&&!e.recoveryFor).map(e=>e.questionId));
 const ranks=new Map();
 for(const [part,entry] of entries){
  const family=new Map(entry.concepts.map(g=>[g.conceptId,g.sessionFamily||g.conceptId]));
  const pins=new Set(entry.concepts.filter(g=>g.newRecoveryPin).flatMap(g=>g.ids));
  if(date>=firstRotation&&part.subject==='biology'){
   for(const pin of task.mixedDailySections.find(s=>s.subject===part.subject).slots)
    if(rotatedBiology.has(pin.questionId))pins.add(pin.questionId);
  }
  const held=new Set(entry.concepts.filter(g=>g.ids.some(i=>reserved.has(i))).map(g=>g.sessionFamily||g.conceptId));
  ranks.set(part,{family,pins,held});
 }
 const take=(part,purpose)=>{
  const entry=entries.get(part);"""),
 ('  const q=allocateApprovedSlots(bank,1)?.[0];',"""  // Prefer an untouched, unreserved original extra. Keep the original
  // alternate pool for corrections. Markers and entitlement do not change.
  const {family,pins,held}=ranks.get(part);
  const used=new Set(items.map(q=>family.get(q.conceptId)));
  const allowed=bank.filter(q=>!pins.has(q.questionId)||(!attempted.has(q.questionId)&&!held.has(family.get(q.conceptId))));
  const available=pins.size?allowed.filter(q=>!used.has(family.get(q.conceptId))):allowed;
  const preferred=available.filter(q=>pins.has(q.questionId));
  const q=allocateApprovedSlots(preferred.length?preferred:available.length?available:bank.filter(q=>!pins.has(q.questionId)),1)?.[0];""")])
patch('daily-v3-pinned-recovery-ledger-20261206.js',dep,[
 ('const entry=mixed?subjectDailyEntry(part.subject,part.year,part.mode):(part.year===8?manifest.languageGrammar[part.subject]:manifest.year9Standard)?.find','const entry=mixed?issuedRecoveryEntry(task,date,part):(part.year===8?manifest.languageGrammar[part.subject]:manifest.year9Standard)?.find'),
 ("const masteryEntry=p.creditedFamilies&&subjectDailyEntry(p.subject,p.year,'daily-mastery');","const masteryEntry=p.creditedFamilies&&(mixedDailyTask(originalTask)?issuedRecoveryEntry(originalTask,date,{...p,mode:'daily-mastery'}):subjectDailyEntry(p.subject,p.year,'daily-mastery'));")])

patch('daily-subject-scope-20261230.js',"import {presentReviewed} from './selection.js';",[
 ('for(const rows of batch)results.push(...rows);','for(const rows of batch)results.push(...rows.map(q=>presentReviewed(q,subject,year)));')])
