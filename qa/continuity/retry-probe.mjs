// QA ONLY. Not a release. No automatic modification of production assets.
// Run from a clean adccf6e checkout via node qa/continuity/retry-probe.mjs.
// Optional --emit creates a new scratch directory containing drafts only.
// Requires trusted tracked source. No student content, network or browser profiles.
import {readFileSync,writeFileSync,mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const base='adccf6e078865c280e00b3a5ddf1c4d7a5e2bc5e'
const names=['quiz-session-y8fix-20260920.js','study._subject.practise-y8fix-20260920.js']
const [quiz,route]=names.map(name=>{
 const path='assets/'+name
 const raw=readFileSync(path,'utf8')
 assert.equal(raw,execFileSync('git',['show',base+':'+path],{encoding:'utf8'}))
 return raw
})
function prepare(quiz,route){
 const replace=(s,a,b)=>{if(s.split(a).length!==2) throw Error("unexpected source: "+a.slice(0,50));return s.replace(a,()=>b)}
 const edit=(a,b)=>{quiz=replace(quiz,a,b)}
 // A render must not reopen a mounted session from potentially newer tab data.
 const lazy=(name,expr)=>edit(name+'=(0,w.useRef)('+expr+').current','['+name+']=(0,w.useState)(()=>'+expr+')')
 // Use a single lazy record so the original legacy identity comparison survives.
 const a=quiz.indexOf('legacySaved=legacyKey!==draftKey?'),b=quiz.indexOf(',rewardStartXP=',a)
 if(a<0||b<a)throw Error('missing resume block')
 const old=quiz.slice(a,b), parts=old.split(',saved=(0,w.useRef)(')
 if(parts.length!==2||!parts[1].endsWith(').current'))throw Error('resume shape')
 edit(old,'[{legacySaved,saved}]=(0,w.useState)(()=>{const '+parts[0]+';return {legacySaved,saved:'+parts[1].slice(0,-9)+'}})')
 lazy('reviewHistory','captureReviewHistory(n,o.getState?.()||{},saved?.reviewHistory)')
 lazy('sessionSeed','n.map(re)')
 lazy('repairSeed','repairBank.map(re)')
 // Never bypass same-day eligibility, evidence, or the actual vocabulary selection.
 route=replace(route,'safeU=excludeOtherYear8Reservations(', "safeU=languageVocab&&E==='y8vocab'?U:excludeOtherYear8Reservations(")
 // Pin protected inputs before any storage getter/peer await, only for this mounted position.
 edit('submission=(0,w.useRef)(null),finishingRef=', 'submission=(0,w.useRef)(null),firstInput=(0,w.useRef)(null),finishingRef=')
 edit('   const live=o.getState(),disk=JSON.parse(localStorage.getItem(', `   if(firstInput.current?.position!==checkedPosition){
     firstInput.current={position:checkedPosition,given:e??fe(),F:{...F},H:[...H],N};
   }
   const live=o.getState(),disk=JSON.parse(localStorage.getItem(`)
 edit('   return checkAnswer(prior?.position===checkedPosition&&prior.envelope?prior.given:e);',`   if(livePosition.current!==checkedPosition||checking.current!==checkedPosition)return;
   return checkAnswer(prior?.position===checkedPosition&&prior.envelope?prior.given:firstInput.current.given);`)
 edit('savedInput=pending?.envelope?.snapshot;', 'savedInput=pending?.envelope?.snapshot??(firstInput.current?.position===checkedPosition?firstInput.current:null);')
 edit('const snapshot={base:A,rr,j,N:typeof e==="string"?e:N,F,R,H,oe,G:feedback','const snapshot={base:A,rr,j,N:typeof e==="string"?e:N,F:savedInput?.F??F,R,H:savedInput?.H??H,oe,G:feedback')
 return {quiz,route}
}
async function probe(source,fault,kind){
 const start=source.indexOf('async function Z(e){'),end=source.indexOf('async function checkAnswer(e)',start)
 if(start<0||end<=start)throw Error('missing protected handler')
 const fn=source.slice(start,end)
 if(/fetch|import|document|window|XMLHttpRequest|Function|eval|process|require/.test(fn))throw Error('unexpected handler')
 const attempts=[],errors=[],day='2027-01-05'
 let fail=true
 const args={
   Y:{id:'synthetic'},G:null,checking:{current:null},livePosition:{current:'slot'},checkedPosition:'slot',
   globalThis:{LuxPracticeDrafts:{protectedDailyKey:()=>true,checkpoint:()=>true},__luxPrimaryProgressCodec:{verifiedPeer:async()=>!fail}},
   draftKey:'test',lostVocab:false,submission:{current:null},firstInput:{current:null},
   setCheckError:v=>errors.push(v),setCheckingAnswer:()=>{},o:{getState:()=>({formalAttemptLog:[]})},
   sessionPlanDay:day,dayKey:()=>day,fe:()=>args.F.word,F:{word:'original'},H:['original'],N:'original',
   localStorage:{getItem:()=>{
     if(fail&&fault==='read')throw Error('synthetic read exception')
     if(fail&&fault==='missing')return null
     return JSON.stringify({state:{formalAttemptLog:fault==='peer'?[{attemptId:'other',day}]:[]}})
   }},
   checkAnswer:async given=>attempts.push(given)
 }
 const submit=Function(...Object.keys(args),'"use strict";'+fn+';return Z')(...Object.values(args))
 await submit(kind==='typed'?'original':undefined)
 if(attempts.length||!errors.includes(true))throw Error('failed open')
 fail=false;args.F.word='alternate';args.H[0]='alternate'
 await submit(kind==='typed'?'alternate':undefined)
 if(attempts.length!==1)throw Error('unexpected retry count')
 return attempts[0]??args.fe()
}
function renderProbe(source){
 const i=source.indexOf('legacySaved=legacyKey!==draftKey?'),a=source.lastIndexOf('.current,',i)+9,b=source.indexOf(',liveReviews=',i)
 if(i<0||a<=8||b<=i)throw Error('init boundary')
 const fragment=source.slice(a,b)
 if(/fetch|import|document|window|XMLHttpRequest|Function|eval|process|require/.test(fragment))throw Error('unexpected initializer')
 let cursor=0,reads=0,captures=0;const slots=[]
 const hook=init=>{const k=cursor++;if(!(k in slots))slots[k]=init();return slots[k]}
 const args={w:{useState:init=>[hook(init)],useRef:value=>hook(()=>({current:value}))},
    legacyKey:'old',draftKey:'new',globalThis:{LuxPracticeDrafts:{read:k=>{reads++;return k==='new'?{id:reads}:null}}},
    futureLessonDraft:s=>s,g:null,o:{getState:()=>({xp:500})},n:[],captureReviewHistory:()=>++captures}
 const render=Function(...Object.keys(args),'"use strict";const '+fragment+';return saved')
 let first
 for(let j=0;j<30;j++){cursor=0;const value=render(...Object.values(args));if(!j)first=value;else if(value!==first)throw Error('draft changed')}
 return {reads,captures}
}
const draft=prepare(quiz,route)
for(const fault of ['read','missing','peer'])for(const kind of ['typed','derived']){
 assert.equal(await probe(quiz,fault,kind),'alternate')
 assert.equal(await probe(draft.quiz,fault,kind),'original')
 console.log('handler to marking boundary',fault,kind,'alternate -> original')
}
assert.deepEqual(renderProbe(quiz),{reads:60,captures:30})
assert.deepEqual(renderProbe(draft.quiz),{reads:2,captures:1})
console.log('30 synthetic renders (distinct legacy key): draft reads 60 -> 2, history captures 30 -> 1')
for(const [i,src] of [draft.quiz,draft.route].entries()){
 execFileSync(process.execPath,['--input-type=module','--check'],{input:src})
}
if(process.argv.includes('--emit')){
 const dir=mkdtempSync(join(tmpdir(),'garden-retry-'))
 for(const [i,src] of [draft.quiz,draft.route].entries())writeFileSync(join(dir,names[i]),src,{flag:'wx'})
 console.log('Drafts for isolated UI tests only:',dir)
}
