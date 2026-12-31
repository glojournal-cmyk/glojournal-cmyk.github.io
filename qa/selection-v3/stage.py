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
patch('daily-tasks-v3-20261122.js',"""import {hasSavedAssignment as recorded} from './daily-v3-ordinary-practice-slot-candidate-20261207.js?runtime=a157202612310001';
import {fresh,rotate,expandedScope} from './selection.js';
import {version as policy} from './policy.js';
import {subjectDailyEntry as selectionScope} from './daily-subject-scope-20261230.js?runtime=a157202612310001';
import {summariseQuestionAttempts as exposureSummary} from './approved-repetition-20261206.js?runtime=a157202612310001';""",[
 ('const productionManifest=manifest===V3_APPROVED;',"""const productionManifest=manifest===V3_APPROVED;
 const newIssue=productionManifest&&singleStudentDaily&&fresh(state,day,recoveryReservations,mathAttempts,recorded(state,day));"""),
 ('releasedMathsTask(day,mathAttempts)','releasedMathsTask(day,mathAttempts,newIssue?policy:undefined)'),
 ('  return plan;','''  if(!newIssue)return plan;
  // Existing immutable task and Recovery branches return above, before reading any exposure.
  const summary=new Map(exposureSummary(state.formalAttemptLog).map(x=>[x.questionId,x]));
  const taken=new Set(recoveryReservations.ids),covered=new Set(recoveryReservations.concepts);
  return plan.map(card=>{
   if(card.id==='latin-vocab'&&card.vocabularyBaseline&&card.vocabularyOrder==='exposure-v1'&&!card.progress&&!card.done)
    return {...card,vocabularyBaseline:{...card.vocabularyBaseline,variantPolicy:policy}};
   if(!mixedDailyTask(card)||card.done||card.progress||card.masteryCheck)return card;
   const mode=card.id.startsWith('y8-mastery-')?'daily-mastery':card.id==='weakness-review'?'weak':card.id==='due-review'?'due':'standard';
   const sections=card.mixedDailySections.map(part=>{
    const reserve=new Set(taken),families=new Set(covered)
    for(const other of plan)if(other!==card)
     for(const section of other.mixedDailySections||[])if(section.subject===part.subject)
      for(const z of section.slots){reserve.add(z.questionId);families.add(z.conceptId);families.add(z.family)}
    const entry=expandedScope(selectionScope(part.subject,part.year,mode),mode,policy);
    const slots=rotate({entry,mode,task:card.id,day,summary,state,base:part.slots,ids:reserve,concepts:families});
    for(const p of slots){taken.add(p.questionId);covered.add(p.conceptId);covered.add(p.family)}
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

patch('daily-vocab-20261003.js','',[
 ('weightedOrder = true, vocabularyMarks','weightedOrder = true, approvedVariantRotation = false, vocabularyMarks'),
 ('const pool=canonical.length?canonical:choices;', '''// Only exact reviewed booklet equivalents compete; old cards retain their prior order.
        let pool=canonical.length?canonical:choices
        if(approvedVariantRotation&&canonical.length){
          const eq=q=>JSON.stringify([q.format,q.stimulus?.text,q.stimulus?.direction,[...(q.answer?.accepted||[])].sort()])
          const signed=new Set(canonical.map(x=>eq(x.question)))
          pool=choices.filter(x=>signed.has(eq(x.question)))
        }''')])
patch('study._subject.practise-y8fix-20260920.js','',[
 ("weightedOrder:assignment?.vocabularyOrder==='exposure-v1',","weightedOrder:assignment?.vocabularyOrder==='exposure-v1',approvedVariantRotation:assignment?.vocabularyBaseline?.variantPolicy==='qa-open-v2',")])
shutil.copy(here/'exact.js',target/'assets/exact.js')
for file in ['quiz-session-y8fix-20260920.js','quiz-session-rWAnuDVj.js']:
 patch(file,"import {exactPacket} from './exact.js';",[('function B(e,t,n,r){','function B(e,t,n,r){const exactResult=exactPacket(e,t);if(exactResult)return exactResult;')])
