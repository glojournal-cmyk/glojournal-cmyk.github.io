import {inWindow as withinPracticeRecovery} from './recovery-policy.js';
import {markGuided} from './guided-marking.js'
import {markClaim} from './claim-marking.js'
import {markStructured} from './structured-response.js'
import {n as usePracticeRouter} from './useStore-DtQQzqbU.js?ux=20261013-corrections2';

import {markPending as markVocab,interrupted as interruptedVocab,clearMarker as clearVocab,warning as pendingWarning,blocked as pendingBlocked} from './recovery-choice-guard-20261231.js?runtime=a168202701010001';
import {publishProgress} from './recovery-core.js?runtime=a168202701010001';
import {reviewedMark,reviewedBiologyPointMark} from './reviewed-marking.js';
import {dailySubmissionReservation,replaceReservedDailySlot,acquireStudyLock} from './recovery-cross-plan-reservations-20261206.js?runtime=a168202701010001';
import {V3_ACADEMIC_WHITELIST} from './academic-registry.js?runtime=a168202701010001';
import {languageEvidence} from './daily-tasks-v3-20261122.js?v=20261207-standard-b-slots1&runtime=a168202701010001';
import {scoreCategoryMapText} from './category-map-marking-20261110.js';
import {practiceSessionYear} from './practice-session-year-20261026.js';
import {saveCompletedDailyReceipt,saveVerifiedBiologyAnswerSync,restoreCompletedDailyReceipts,readDailyRetryReceiptSync,supportsCompletedDailyReceipt} from './daily-completed-session-receipts-20261024.js?runtime=a168202701010001';
import {withSaveDeadline} from './durable-study-evidence-20261018.js?runtime=a168202701010001';
import {reconcileDailySession} from "./daily-session-credit-20261021.js?v=20261026-bio-savefix1&modeguard=20261030-2&runtime=a168202701010001";
import {dailyVocabTotal} from "./daily-vocab-total-20261020.js?v=20261023-final-credit1&runtime=a168202701010001";
import {RecoveryProgress} from './recovery-progress-20261012.js?v=20261026-bio-year9-savefix2&ux=20261013-corrections2&uxfix=20261022-priority-ux1&runtime=a168202701010001';
import {recoveryDate,recoveryTask,legacyRecoveryMatches,recoveryReplay} from './recovery-session-20261012.js?ux=20261013-corrections2';
import {SessionResult,ReviewProgress,captureReviewHistory,sessionGains,ProgressSummary} from "./session-reflection-20261004.js?v=20261023-home-return-stable1&ux=20261013-corrections2";
import "./recovery-receipt-20261018.js?v=20261025-recovery-correct1";
import "./practice-drafts-20261004.js?runtime=a168202701010001";
import {DailyNext} from "./journey-navigation-ui-20261004.js?v=20261026-bio-year9-savefix2&ux=20261013-corrections2&uxfix=20261022-priority-ux1&runtime=a168202701010001";
import "./learning-feedback-20261003.js?v=20261010-chem-marking1&ux=20261013-corrections2";
const {buildCorrection,selectTransferQuestion}=globalThis.LuxLearningFeedback;
import {questionReason} from "./question-reason-20261003.js?ux=20261013-corrections2";
import{i as e,n as t,t as n}from"./jsx-runtime-Cltr0gcK.js?ux=20261013-corrections2";import{t as r}from"./link-bW0ClP5B.js?ux=20261013-corrections2";import{$ as i,Bt as a,C as o,Ht as s,Ot as c,Pt as l,Qt as u,Ut as dayKey,Vt as d,bt as f,d as ee,en as p,et as m,g as h,ht as g,it as _,nt as v,ot as y,u as te,v as b,zt as x,getQuestionSkills as GQS}from"./index-BLVOhKhN.js?v=20261026-bio-year9-savefix2&ux=20261013-corrections2&uxfix=20261022-priority-ux1&mpverify=20261030-save-retry3-modeguard2&scienceRecover=20261110a&frenchShopping=20261110a&nov10Fix=20261110c&frenchDaily=20261114b&assignfreeze=20261206b&runtime=a168202701010001";import{t as S}from"./button-CgT0JZ5s.js?v=20261026-bio-year9-savefix2&ux=20261013-corrections2&uxfix=20261022-priority-ux1&runtime=a168202701010001";import{t as C}from"./card-t5JqoXqT.js?v=20261026-bio-year9-savefix2&ux=20261013-corrections2&uxfix=20261022-priority-ux1&runtime=a168202701010001";var ne=p(`volume-2`,[[`path`,{d:`M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z`,key:`uqj9uw`}],[`path`,{d:`M16 9a5 5 0 0 1 0 6`,key:`1q6k2b`}],[`path`,{d:`M19.364 18.364a9 9 0 0 0 0-12.728`,key:`ijwkga`}]]),w=e(t(),1),T=n();function E(e,t){if(typeof window>`u`||!window.speechSynthesis)return;window.speechSynthesis.cancel();let n=new SpeechSynthesisUtterance(e);n.lang=t,n.rate=.92,window.speechSynthesis.speak(n)}function D(e,t=o.getState?.().year??9,scope=`revision`){let rows;if(e===`latin`)rows=f.filter(e=>Number(e.year??8)<=8).map(e=>({id:e.id,prompt:e.english,answer:e.latin.replace(`ē / ex`,`ex`),extra:e.extra,topic:e.topic,year:e.year??8}));else if(e===`english`)rows=g.map(e=>({id:e.id,prompt:e.meaning,answer:e.term,topic:e.topic,year:e.year??t}));else{let y8=c.filter(e=>e.spelling&&Number(e.year??8)<=8).map(e=>({...e,year:8})),source=y8.filter(e=>Number(e.year??8)<=8),seen=new Set;rows=source.filter(e=>{let k=`${String(e.french).toLowerCase()}::${String(e.english).toLowerCase()}`;if(seen.has(k))return!1;seen.add(k);return!0}).map(e=>({id:e.id,prompt:e.english,answer:e.french,extra:e.extra,topic:e.topic,year:e.year}))}return rows.map(q=>({...q,skills:GQS({id:q.id,topic:q.topic,topicTitle:q.topic,prompt:`Spell the word for: ${q.prompt}`},e)}))}function O({lang:e,topic:t,size:n=5,backHref:a}){let yr=o(e=>e.year),scope=`revision`,dictationKey=globalThis.LuxPracticeDrafts.key(e,yr,n,t,"","dictation"),dictationSaved=(0,w.useRef)(globalThis.LuxPracticeDrafts.read(dictationKey)).current,sp=o(e=>e.spellingDue),c=o(e=>e.sound),u=o(e=>e.recordAttempt),f=o(e=>e.recordSpelling),p=o(e=>e.recordDailyVocabAttempt),g=o(e=>e.award),_=(0,w.useMemo)(()=>{if(dictationSaved)return dictationSaved.base;let r=D(e,yr,scope),i=t?r.filter(e=>e.topic===t):r,base=i.length?i:r,scheduledIds=new Set(Object.keys(sp||{})),dueIds=new Set(Object.entries(sp||{}).filter(([,v])=>v?.due&&v.due<=dayKey()).map(([id])=>id)),due=base.filter(v=>dueIds.has(v.id)),rest=base.filter(v=>!scheduledIds.has(v.id)),ordered=[...s(due),...s(rest)];return ordered.slice(0,Math.min(n,ordered.length))},[e,t,n,yr,scope]),[v,y]=(0,w.useState)(dictationSaved?.j||0),[b,O]=(0,w.useState)(dictationSaved?.N||``),[k,A]=(0,w.useState)(dictationSaved?.dictationChecked??null),[j,M]=(0,w.useState)(dictationSaved?.dictationCorrect||0),[N,P]=(0,w.useState)(!1),dictationHistory=(0,w.useRef)(captureReviewHistory(_,o.getState?.()||{},dictationSaved?.reviewHistory)).current,[dictationLog,setDictationLog]=(0,w.useState)(dictationSaved?.progressLog||[]),F=_[v];
const runId=(0,w.useRef)(dictationSaved?.dictationRun||crypto.randomUUID()),
 busy=(0,w.useRef)(false),held=(0,w.useRef)(null),
 [notice,notify]=(0,w.useState)(""),[saving,pending]=(0,w.useState)(false);
(0,w.useEffect)(()=>{const url=new URL(location.href);url.pathname=`/study/${e}/practise`;url.searchParams.set("mode","dictation");url.searchParams.set("year",String(yr));globalThis.LuxPracticeDrafts.save(dictationKey,{base:_,dictationRun:runId.current,rr:[],j:v,N:b,dictationChecked:k,dictationCorrect:j,reviewHistory:dictationHistory,progressLog:dictationLog,ce:N,title:`${e===`latin`?`Latin`:`French`} · Dictation`,href:url.pathname+url.search})},[_,v,b,k,j,N,dictationKey,e,yr,dictationLog,dictationHistory]);function I(t){if(!F)return!1;if(e===`french`){let fold=v=>x(String(v??``).replace(/[’`]/g,`'`)).replace(/[.!?]+$/g,``).toLowerCase();return[F.answer,...F.extra??[]].some(value=>fold(t)===fold(value))}let n=d;return[F.answer,...F.extra??[]].some(e=>n(e)===n(t))||n(t)===n(F.answer)}async function L(){
 if(!F||k!==null||busy.current)return
 busy.current=true;pending(true);notify("")
 const id='dictation:'+runId.current+':'+v
 const original=held.current??(held.current=b)
 let t=I(original)
 try{
  await globalThis.__luxPrimaryProgressCodec.publishAward('attempt:'+id,[F.id,e,t,'dictation'],o,()=>{
   u(F.id,t,e,{attemptId:id,production:false,formal:false,format:'dictation',topicTitle:F.topic,skills:F.skills||[]})
   if(e==='french')f(F.id,t)
   return true
  })
 }catch{
  notify("Save not verified. Check again to submit the same spelling.");return
 }finally{busy.current=false;pending(false)}
 setDictationLog(rows=>[...rows,{questionId:F.id,correct:t}]);A(t),window.dispatchEvent(new CustomEvent("scholar:question-answered",{detail:{subject:e,year:o.getState?.().year??9,questionId:F.id||"",topicId:"",topic:F.topic||"",question:`Spell the word for: ${F.prompt}`,stimulus:"",studentAnswer:b||"(blank)",officialAnswer:F.answer,staticExplanation:`Correct spelling: ${F.answer}`,correct:t,errorKind:t?"none":"spelling",skills:F.skills||[],format:"dictation"}})),t&&M(e=>e+1),c&&(t?ee:h)()}async function R(){
 if(busy.current||k===null)return
 if(v+1>=_.length){
  busy.current=true;pending(true);notify("")
  try{
   await g('vocab_review',{subject:e,detail:'Dictation',applyId:'dictation-complete:'+e+':'+runId.current})
   P(true);if(c)te()
  }catch{notify("Completion not verified. Your checked spelling is retained.");return}
  finally{busy.current=false;pending(false)}
 }else{held.current=null;y(v+1);O('');A(null)}
 window.dispatchEvent(new Event("scholar:question-clear"))
}
return N?(0,T.jsxs)(C,{className:`mx-auto max-w-xl p-6 sm:p-8`,children:[(0,T.jsx)(DailyNext,{}),(0,T.jsx)(`p`,{className:`text-xs tracking-[0.18em] text-navy uppercase`,children:`Dictation`}),(0,T.jsx)(`h1`,{className:`mt-1 font-display text-4xl font-semibold`,children:`Well done!`}),(0,T.jsxs)(`p`,{className:`mt-3 text-lg`,children:[j,` / `,_.length,` spelled independently.`]}),(0,T.jsx)(ProgressSummary,{gains:sessionGains(_.map(q=>({...q,format:"dictation"})),dictationLog,dictationHistory)}),(0,T.jsx)(`p`,{className:`mt-2 font-medium ${_.length>=5&&j>=4?`text-good`:`text-danger`}`,children:_.length>=5&&j>=4?`Daily vocab gate passed — at least 4 correct from 5 words.`:`Daily vocab gate not passed yet — test at least 5 different words and get at least 4 correct.`}),(0,T.jsx)(`p`,{className:`mt-2 text-muted`,children:`Wrong words return after 2 days, then 7 days after a successful repair. A missing French accent is not correct. Use the accent keys beside the answer. Latin macrons are optional.`}),(0,T.jsx)(S,{asChild:!0,className:`mt-6`,children:(0,T.jsx)(r,{...m(a),children:`Return`})})]}):F?(0,T.jsxs)(`div`,{className:`mx-auto max-w-xl space-y-4`,children:[(0,T.jsxs)(`div`,{children:[(0,T.jsxs)(`p`,{className:`text-xs font-semibold tracking-[0.18em] text-navy uppercase`,children:[e===`latin`?`Latin`:`French`,` · Dictation`]}),(0,T.jsx)(`h1`,{className:`font-display text-3xl font-semibold`,children:`Spell the word`}),(0,T.jsxs)(`p`,{className:`mt-1 text-sm text-muted tabular-nums`,children:[v+1,` / `,_.length,F.topic?` · ${F.topic}`:``]}),(0,T.jsx)(i,{className:`mt-3`,value:(v+(k===null?0:1))/_.length*100})]}),(0,T.jsxs)(C,{className:`p-5 sm:p-6`,children:[(0,T.jsx)(`p`,{className:`text-sm text-muted`,children:`English meaning`}),(0,T.jsx)(`p`,{className:`font-display text-3xl font-semibold`,children:F.prompt}),(0,T.jsxs)(S,{type:`button`,variant:`secondary`,className:`mt-3`,onClick:()=>E(F.prompt,`en-GB`),children:[(0,T.jsx)(ne,{className:`size-4`}),` Hear`]}),(0,T.jsxs)(`form`,{className:`mt-5 flex flex-col gap-3 sm:flex-row`,onSubmit:e=>{e.preventDefault(),L()},children:[(0,T.jsx)(l,{value:b,onChange:e=>O(e.target.value),placeholder:e===`french`?`Type the French…`:`Type the Latin…`,disabled:k!==null||saving||held.current!==null,autoCapitalize:`off`,autoCorrect:`off`,autoComplete:`off`}),(0,T.jsx)(S,{type:`submit`,disabled:k!==null||saving||!b.trim(),children:`Check`})]}),notice&&(0,T.jsx)("p",{role:"alert",children:notice}),k!==null&&(0,T.jsxs)(`div`,{className:`mt-5 rounded-lg p-4 text-sm ${k?`bg-sage`:`bg-blush`}`,children:[(0,T.jsx)(`p`,{className:`font-medium`,children:k?`Well done!`:`Not yet.`}),(0,T.jsxs)(`p`,{className:`mt-1`,children:[`Correct spelling: `,(0,T.jsx)(`span`,{className:`font-medium`,children:F.answer})]}),(0,T.jsx)(S,{className:`mt-3`,onClick:R,disabled:saving,children:v+1>=_.length?`Finish`:`Next word`})]})]})]}):null}function k({lang:e}){let yr=o(e=>e.year),initialScope=`revision`,[scope,setScope]=(0,w.useState)(initialScope),t=D(e,yr,scope),n=[...new Set(t.map(e=>e.topic))],[r,i]=(0,w.useState)(`all`),[a,setSearch]=(0,w.useState)(``),s=t.filter(e=>{if(r!==`all`&&e.topic!==r)return!1;if(!a.trim())return!0;let t=a.toLowerCase();return e.prompt.toLowerCase().includes(t)||e.answer.toLowerCase().includes(t)}),allCount=D(e,yr,`all`).length;return(0,T.jsxs)(`div`,{className:`space-y-4`,children:[(0,T.jsxs)(`div`,{className:`flex flex-wrap items-center gap-2`,children:[(0,T.jsx)(`button`,{type:`button`,onClick:()=>{setScope(`revision`),i(`all`)},className:`rounded-full px-3 py-1 text-xs font-medium ${scope===`revision`?`bg-navy text-card`:`bg-sage text-ink`}`,children:`Year 7–8 revision · ${allCount}`}),(0,T.jsx)(`button`,{type:`button`,onClick:()=>{if(typeof window!==`undefined`)window.location.href=`/study/${e}/practise?mode=dictation&scope=${scope}`},className:`rounded-full bg-bronze px-4 py-1.5 text-xs font-semibold text-card`,children:`Dictation · Year 7–8 revision`})]}),(0,T.jsx)(`p`,{className:`text-xs text-muted`,children:`Revise Year 7 and Year 8 vocabulary only. Year 9 words are excluded. Search or filter, then practise the same word set.`}),(0,T.jsxs)(`div`,{className:`flex flex-wrap gap-2`,children:[(0,T.jsxs)(`button`,{type:`button`,onClick:()=>i(`all`),className:`rounded-full px-3 py-1 text-xs font-medium ${r===`all`?`bg-navy text-card`:`bg-sage text-ink`}`,children:[`All topics · `,t.length]}),n.map(e=>(0,T.jsx)(`button`,{type:`button`,onClick:()=>i(e),className:`rounded-full px-3 py-1 text-xs font-medium ${r===e?`bg-navy text-card`:`bg-sage text-ink`}`,children:e},e))]}),(0,T.jsx)(l,{value:a,onChange:e=>setSearch(e.target.value),placeholder:`Search French/Latin or English meaning…`}),(0,T.jsx)(`div`,{className:`overflow-x-auto rounded-xl border border-line`,children:(0,T.jsxs)(`table`,{className:`w-full min-w-[38rem] text-left text-sm`,children:[(0,T.jsx)(`thead`,{className:`bg-sage text-xs tracking-[0.14em] text-navy uppercase`,children:(0,T.jsxs)(`tr`,{children:[(0,T.jsx)(`th`,{className:`px-4 py-2`,children:e===`latin`?`Latin`:e===`french`?`French`:`Term`}),(0,T.jsx)(`th`,{className:`px-4 py-2`,children:e===`english`?`Meaning`:`English`}),(0,T.jsx)(`th`,{className:`px-4 py-2`,children:`Topic`}),(0,T.jsx)(`th`,{className:`px-4 py-2`,children:`Year`})]})}),(0,T.jsx)(`tbody`,{children:s.map(e=>(0,T.jsxs)(`tr`,{className:`border-t border-line`,children:[(0,T.jsx)(`td`,{className:`px-4 py-2 font-medium`,children:e.answer}),(0,T.jsx)(`td`,{className:`px-4 py-2 text-muted`,children:e.prompt}),(0,T.jsx)(`td`,{className:`px-4 py-2 text-muted`,children:e.topic}),(0,T.jsx)(`td`,{className:`px-4 py-2 text-muted`,children:e.year??`Learned`})]},e.id))})]})})]})}function A(e){return e.replace(/\([^)]*\)/g,` `).replace(/\s+/g,` `).trim()}function j(e){return d(e).split(` `).map(e=>e.trim()).filter(Boolean)}function M(e){return e.replace(/[’`]/g,`'`)}function normalizeFrenchAnswer(e){return a(M(e)).replace(/[.!?]+$/g,``)}function P(e){return x(M(e)).replace(/[.!?]+$/g,``)}function F(e,t){let n=t?A(e):e;return d(n)}function I(e){
 const values=[...(e.answer.accepted??[])];if(e.answer.modelAnswer)values.push(e.answer.modelAnswer);
 const originals=values.filter(value=>typeof value==="string"&&value.trim());
 if(!["typed_equivalent","typed_exact","typed_short","controlled_translation"].includes(e.format)||e.answer.requiredGroups?.length||e.answer.markPoints?.length)return originals;
 const instruction=String(e.prompt??"")+" "+String(e.task?.label??"");
 if(/\b(?:list|give|name|write|provide)\s+(?:all|both|two|three|\d+)\b|\b(?:all of the following|both meanings|two separate meanings)\b/i.test(instruction))return originals;
 const options=new Set(originals);
 const group=word=>{
  const w=String(word).toLowerCase().replace(/['’].*$/,"");
  if(/^(?:he|she|it|they|i|you|we|il|elle|ils|elles|je|j|tu|nous|vous|on)$/.test(w))return "pronoun";
  if(/^(?:mon|ma|mes|ton|ta|tes|son|sa|ses|my|your|his|her|our|their)$/.test(w))return "possessive";
  if(/^(?:le|la|les|un|une|des|du|de|the|a|an)$/.test(w))return "article";
  if(/^(?:in|on|at|to|from|by|with|of|for|dans|sur|en|à|au|aux|chez|par|pour)$/.test(w))return "preposition";
  if(/^(?:trop|très|tres|very|too)$/.test(w))return "adverb";
  return "";
 };
 const adjectivePair=/^(?:petit|petite|petits|petites|grand|grande|grands|grandes|small|large|big|bon|bonne|bons|bonnes|mauvais|mauvaise|mauvaises|good|bad|jeune|vieux|vieille|new|old|short|tall|long|little)$/i;
 for(const full of originals){
  // A division sign is not a choice of two answers in science calculations.
  if(/^(?:phys|chem|bio|math)-/i.test(String(e.id??""))&&/(?:\b(?:total|useful|input|output|distance|time|speed|mass|volume|density|power|efficiency)\b|\d|%|=)/i.test(full))continue;
  if(/[;]/.test(full)||/\beither\b/i.test(full)||(/,/.test(full)&&/\s+or\s+/i.test(full)))continue;
  // Compact separators apply only to language/vocabulary bank keys, not m/s,
  // speed/time, formulae, ratios or science units.
  const text=/^(?:fr|la|eng)-/i.test(String(e.id??""))?
   full.replace(/([a-zÀ-ÿ]{3,})\/([a-zÀ-ÿ]{3,})/gi,"$1 / $2"):full;
  if(!/\s+\/\s+|\s+or\s+/i.test(text))continue;
  const parts=text.split(/\s+\/\s+|\s+or\s+/i).map(s=>s.trim()).filter(Boolean);
  if(parts.length<2||parts.length>8)continue;
  const tokens=parts.map(s=>s.split(/\s+/).filter(Boolean));
  if(tokens.every(t=>t.length===1)){for(const part of parts)options.add(part);continue}
  const first=tokens[0],last=tokens.at(-1);
  const standalone=tokens.every((t,i)=>t.length>=2&&(
   /^[A-ZÀ-ÖØ-Þ]/.test(parts[i])&&/^[A-ZÀ-ÖØ-Þ]/.test(parts[0])||
   (group(t[0])&&group(t[0])===group(first[0]))||
   t[0].toLowerCase()===first[0].toLowerCase()));
  if(standalone){for(const part of parts)options.add(part);continue}
  // "he / she gets up", "le / la prof", "in / to the": shared suffix.
  if(last.length>=2&&first.length===1&&group(first[0])&&tokens.every(t=>group(t[0])===group(first[0]))){
   const suffix=last.slice(1);for(const t of tokens)options.add([...t.slice(0,1),...suffix].join(" "));continue;
  }
  // A single adjective slot and a shared noun: "dans un petit / grand appartement".
  if(parts.length===2&&first.length>=3&&last.length>=2&&adjectivePair.test(first.at(-1))&&adjectivePair.test(last[0])){
   const before=first.slice(0,-1),after=last.slice(1);
   options.add([...first,...after].join(" "));
   options.add([...before,...last].join(" "));
   continue;
  }
  if(first.length<2)continue;
  // "Je joue au badminton / au basket": common subject/verb.
  // Do not accept bare fragments or invent incomplete translations.
  if(first.length>=2)options.add(parts[0]);
  for(let k=1;k<tokens.length;k++){
   const part=tokens[k],prefixSize=first.length-part.length;
   if(prefixSize<1||(part.length>1&&prefixSize<2))continue;
   options.add([...first.slice(0,prefixSize),...part].join(" "));
  }
 }
 return [...options];
}function L(e){const model=e.answer.modelAnswer||e.answer.accepted?.[0];if(model){if(/\/|\s+or\s+/i.test(model)){const samples=I(e).filter(v=>v!==model&&!/\s+\/\s+|\s+or\s+/i.test(v));if(samples.length)return samples[0]}return model}if(e.answer.requiredGroups?.length)return e.answer.requiredGroups.map(e=>e.alternatives[0]).filter(Boolean).join(` `);if(e.answer.markPoints?.length)return e.answer.markPoints.join(`; `);if(typeof e.answer.value==`number`){let t=e.answer.units?.[0]??``;return`${e.answer.value}${t?` ${t}`:``}`}if(e.answer.labelMap)return Object.entries(e.answer.labelMap).map(([anchor,label])=>`${anchor.toUpperCase()}: ${label}`).join(`; `);return e.answer.pairs?.length?e.answer.pairs.map(e=>`${e.left} → ${e.right}`).join(`; `):e.feedback.short||``}// Indicative, mark-by-mark science grading: credit equivalent ideas, not exact sentences.
// Structured vocabulary and numerical/formula scoring remain on their existing paths.
const MARK_SYNONYM_FAMILIES=[
 ['particle','particles','molecule','molecules'],['epidermis','skin'],['place','put','position','set'],
 ['layer','piece','sample','specimen'],['coverslip','coverglass'],['slide','microscopeslide'],
 ['thin','fine-layer'],['coarse','rough-focus'],['focus','focusing','adjustment'],
 ['objective','lens'],['magnification','power','magnify'],['angle','tilt','tilted','slant','slanted'],
 ['stain','staining','dye','dyed'],['iodine','iodine-solution'],['bubble','bubbles'],
 ['decrease','decreases','decreased','decreasing','reduce','reduces','reduced','reducing','lessen','lowered','fall','falls','fell','drop','drops','dropped'],
 ['prevent','prevents','preventing','avoid','avoids','avoiding','stop','stops'],
 ['increase','increases','increased','increasing','rise','rises','rising','raise','raises','raised','grow','grows'],
 ['high','higher','highest','greater','greatest','more','most'],['low','lower','lowest','less','fewer','fewest'],
 ['escape','escapes','escaping','leave','leaves','leaving','exit','exits','exiting'],
 ['energy','energetic','energies'],['kinetic','movement','motion'],
 ['carry','carries','carrying','take','takes','taking','transfer','transfers','transferring','remove','removes','removing'],
 ['average','mean'],['temperature','temp'],['remain','remaining','rest','leftover'],
 ['start','begin','begins','beginning','initially','first'],['draw','drawing','sketch','sketching'],
 ['clear','neat','sharp','distinct'],['unshaded','noshading'],['label','labels','labelled','labeled','labelling','labeling'],
 ['measure','measures','measured','measuring'],['record','records','recorded','recording','note','noted'],
 ['repeat','repeated','repeats','repetition'],['accurate','accuracy','precise','precision'],
 ['volume','capacity'],['calculate','calculates','calculated','compute','workout'],
 ['fast','faster','fastest','quick','quickly','rapid','rapidly'],['solid','solids'],['liquid','liquids'],['gas','gases'],
 ['solution','solutions'],['observe','observes','observed','view','views','look','looking']
];
const MARK_CANON=new Map(MARK_SYNONYM_FAMILIES.flatMap(family=>family.map(word=>[word,family[0]])));
const MARK_STOP=new Set('a an the is are was were be been being of to in on at from for with by as and or this that these those they it its their which who what then than when while so can could should would will may might if do does did have has had use using used into onto one each per such e g i we you your'.split(' '));
function semanticMarkTokens(value){
 const text=String(value??'').normalize('NFKC').toLowerCase()
  .replace(/cover[\s-]*slip/g,'coverslip').replace(/microscope[\s-]*slide/g,'microscopeslide')
  .replace(/\b(?:without|no)\s+shading\b/g,'unshaded')
  .replace(/\b(?:warmed|warmer|heated|hotter)\b/g,'higher temperature')
  .replace(/\b(?:cooled|cooler|cooling|colder|cools)\b/g,'lower temperature')
  .replace(/[’‘]/g,"'").replace(/(\w)-(\w)/g,'$1 $2')
  .replace(/[^a-z0-9]+/g,' ').trim();
 return text.split(/\s+/).filter(Boolean).map(word=>{
  if(MARK_CANON.has(word))return MARK_CANON.get(word);
  if(word.length>5&&word.endsWith('ies'))word=word.slice(0,-3)+'y';
  else if(word.length>6&&word.endsWith('ing'))word=word.slice(0,-3);
  else if(word.length>5&&word.endsWith('ed'))word=word.slice(0,-2);
  else if(word.length>4&&word.endsWith('es'))word=word.slice(0,-2);
  else if(word.length>3&&word.endsWith('s')&&!word.endsWith('ss'))word=word.slice(0,-1);
  return MARK_CANON.get(word)||word;
 }).filter(w=>!MARK_STOP.has(w));
}
function semanticPointMatch(point,response,alternatives=[]){
 const clauses=String(response??'').split(/\.(?!\d)|[!?;\n]|\bbut\b/i).map(s=>s.trim()).filter(Boolean);
 if(!clauses.length)return false;
 // A sentence split by accidental stops, semicolons or newlines is still
 // eligible for the same mark; bridging requires complete concept coverage.
 const joined=[];
 for(let i=0;i<clauses.length;i++)
  for(let width=2;width<=Math.min(4,clauses.length-i);width++)
   joined.push(clauses.slice(i,i+width).join(' '));
 for(const variant of [point,...(Array.isArray(alternatives)?alternatives:[])]){
  // A complete stated rubric point remains creditworthy even in an unpunctuated
  // paragraph with other points (including a separately negated control).
  const compact=s=>String(s??'').normalize('NFKC').toLowerCase()
    .replace(/[^a-z0-9]+/g,' ').replace(/\s+/g,' ').trim();
  const full=compact(response),needle=compact(variant),offset=full.indexOf(needle);
  if(needle.length>=10&&offset>=0){
   const before=full.slice(Math.max(0,offset-36),offset);
   if(!/\b(?:not|no|never|cannot|without)\b(?:\s+\w+){0,1}\s*$/.test(before))return true;
  }
  const target=[...new Set(semanticMarkTokens(variant))];
  if(!target.length)continue;
  const required=Math.max(1,Math.ceil(target.length*.55));
  const negation=/\b(no|not|never|cannot|can't|doesn't|don't|isn't|wasn't|without)\b/i;
  const targetNegated=negation.test(String(variant));
  for(const clause of clauses){
   const seen=new Set(semanticMarkTokens(clause));
   if(!seen.size)continue;
   // Preventing bubbles is a valid equivalent of reducing bubbles.
   if(target.includes('bubble')&&seen.has('prevent'))seen.add('decrease');
   const studentNegated=negation.test(clause)&&!/\b(?:without|no)\s+shading\b/i.test(clause);
   if(targetNegated!==studentNegated){
    if(!(studentNegated&&!targetNegated&&target.includes('prevent')&&/\bwithout\b/i.test(clause)))continue;
   }
   const opposites=[['increase','decrease'],['high','low'],['coarse','fine'],['absorb','emit'],['gain','lose']];
   if(opposites.some(([left,right])=>target.includes(left)&&seen.has(right)&&!seen.has(left)||target.includes(right)&&seen.has(left)&&!seen.has(right)))continue;
   const numbers=String(variant).match(/\b\d+(?:\.\d+)?\b/g)||[];
   if(numbers.some(number=>!new RegExp('(?:^|\\D)'+number.replace('.','\\.')+'(?:\\D|$)').test(clause)))continue;
   const matched=target.filter(word=>seen.has(word)).length;
   if(matched>=required&&(target.length>2?matched>=2:true))return true;
  }
  // Punctuation may divide a correct explanation in the middle of an idea.
  // Require ALL normalized idea-words across those adjoining fragments,
  // while rejecting explicit negation, wrong values and opposite claims.
  for(const sentence of joined){
   if(!targetNegated&&negation.test(sentence)&&!/\b(?:without|no)\s+shading\b/i.test(sentence))continue;
   const seen=new Set(semanticMarkTokens(sentence));
   if(target.includes('bubble')&&seen.has('prevent'))seen.add('decrease');
   const opposites=[['increase','decrease'],['high','low'],['coarse','fine'],['absorb','emit'],['gain','lose']];
   if(opposites.some(([left,right])=>target.includes(left)&&seen.has(right)&&!seen.has(left)||target.includes(right)&&seen.has(left)&&!seen.has(right)))continue;
   const numbers=String(variant).match(/\b\d+(?:\.\d+)?\b/g)||[];
   if(numbers.some(number=>!new RegExp('(?:^|\\D)'+number.replace('.','\\.')+'(?:\\D|$)').test(sentence)))continue;
   if(target.every(word=>seen.has(word)))return true;
  }
 }
 return false;
}
function R(points,response,alternatives){
 return points.reduce((score,point,index)=>score+(semanticPointMatch(point,response,alternatives?.[index]||[])?1:0),0);
}function z(e,t,n,r=!1){let i=n(t),a=-1;return e.every(e=>{let t=(e.alternatives??[]).map(e=>n(e)).filter(Boolean).map(e=>({value:e,index:i.indexOf(e)})).filter(e=>e.index>=0);if(!t.length)return!1;if(!r)return!0;let o=t.filter(e=>e.index>=a).sort((e,t)=>e.index-t.index)[0];return!!o&&(a=o.index+o.value.length,!0)})}function CX(e){return String(e??``).normalize(`NFKC`).replace(/[₀₁₂₃₄₅₆₇₈₉]/g,e=>({"₀":`0`,"₁":`1`,"₂":`2`,"₃":`3`,"₄":`4`,"₅":`5`,"₆":`6`,"₇":`7`,"₈":`8`,"₉":`9`}[e])).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]/g,e=>({"⁰":`0`,"¹":`1`,"²":`2`,"³":`3`,"⁴":`4`,"⁵":`5`,"⁶":`6`,"⁷":`7`,"⁸":`8`,"⁹":`9`,"⁻":`-`,"⁺":`+`}[e])).replace(/−/g,`-`).replace(/→|=/g,`->`).replace(/\s+/g,``).trim()}function CY(e){let t=String(e??``).trim();return!!t&&t.length<=80&&/[A-Z]/.test(t)&&!/[a-z]{3,}/.test(t)&&/^[0-9A-Za-z₀-₉⁰-⁹⁺⁻+\-()=><→⇌.·\s]+$/.test(t)}function NX(e){let t=String(e??``).replace(/,/g,``).replace(/−/g,`-`).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]/g,e=>({"⁰":`0`,"¹":`1`,"²":`2`,"³":`3`,"⁴":`4`,"⁵":`5`,"⁶":`6`,"⁷":`7`,"⁸":`8`,"⁹":`9`,"⁻":`-`,"⁺":`+`}[e]));let eq=t.lastIndexOf(`=`);if(eq>=0)t=t.slice(eq+1).trim();let n=t.match(/[-+]?(?:\d+(?:\.\d*)?|\.\d+)(?:\s*(?:[x×*]\s*10\s*\^?\s*[-+]?\d+|[eE]\s*[-+]?\d+))?/);if(!n)return{value:NaN,unit:``};let r=n[0].replace(/\s+/g,``),i;if(/[x×*]10/i.test(r)){let e=r.match(/^([-+]?(?:\d+(?:\.\d*)?|\.\d+))[x×*]10\^?([-+]?\d+)$/i);i=e?Number(e[1])*10**Number(e[2]):NaN}else if(/[eE]/.test(r))i=Number(r.replace(/\s+/g,``));else i=Number(r);let a=t.slice((n.index??0)+n[0].length).trim();return{value:i,unit:a}}function UX(e){return String(e??``).normalize(`NFKC`).replace(/−/g,`-`).replace(/Ω/g,`ohm`).replace(/°\s*C/gi,`degc`).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]/g,e=>({"⁰":`0`,"¹":`1`,"²":`2`,"³":`3`,"⁴":`4`,"⁵":`5`,"⁶":`6`,"⁷":`7`,"⁸":`8`,"⁹":`9`,"⁻":`-`,"⁺":`+`}[e])).toLowerCase().replace(/\bper\b/g,`/`).replace(/\^/g,``).replace(/[.(),]/g,``).replace(/\s+/g,``).trim()}function UM(e,t){if(!t?.length)return!0;let n=UX(e),s=UX(String(e??``).replace(/\s+(?:exothermic|endothermic)(?:\s+reaction)?[.!]?\s*$/i,``));return!!n&&t.some(e=>UX(e)===n||UX(e)===s)}function QX(e,t,n){let r=String(t??``).replace(/\band\b/gi,` `).replace(/[;,/|+&]+/g,` `),i=n(r).split(` `).filter(Boolean),a=Array(i.length).fill(!1),o=[];for(let t of e){let e=!1;for(let r of t.alternatives??[]){let o=String(r??``).replace(/\band\b/gi,` `).replace(/[;,/|+&]+/g,` `),s=n(o).split(` `).filter(Boolean);if(!s.length)continue;for(let n=0;n<=i.length-s.length;n++)if(s.every((e,t)=>!a[n+t]&&i[n+t]===e)){for(let e=0;e<s.length;e++)a[n+e]=!0;e=!0;break}if(e)break}e||o.push(t.label||t.alternatives?.[0]||`item`)}let s=i.filter((e,t)=>!a[t]);return{ok:o.length===0&&s.length===0,missing:o,extras:s,matched:e.length-o.length}}// Science prose punctuation separates words; it must not glue "7,neutral" together.
function scienceProse(value){
 // Formatting differences must not change scientific prose marks.
 // Keep decimal points, minus signs before numbers and chemical/formula paths intact.
 return String(value??'').normalize('NFKC').toLowerCase()
  .replace(/\b([a-z]{2,})[-‐‑‒–—](?=[a-z]{2,}\b)/g,'$1 ')
  .replace(/[’‘']/g,'')
  .replace(/[()[\]{}“”",;:!?]/g,' ')
  .replace(/\.(?!\d)/g,' ')
  .replace(/\s+/g,' ').trim();
}
function phCategoriesLegacy(value){
 const text=scienceProse(value).replace(/\bp\s*h\b/g,` `).replace(/\bseven\b/g,`7`).replace(/\b(?:and|whereas|while)\b/g,` `).trim();
 const pattern=/\b(acids?|acidic(?: solutions?)?|neutral(?: solutions?)?|alkalis?|alkalies|alkaline(?: solutions?)?|bases?|basic(?: solutions?)?)\s*(?:(?:are|is|have|has|a|an|of|value|values|at|exactly|equal to|equals)\s+)*(below|less than|lower than|under|above|greater than|higher than|over|[<>=])?\s*(\d+(?:\.\d+)?)\b/g;
 const rows=[];let match;while((match=pattern.exec(text)))rows.push({kind:/^(acid)/.test(match[1])?`acid`:/^neutral/.test(match[1])?`neutral`:`alkali`,relation:match[2]||`=`,value:Number(match[3])});
 if(text.replace(pattern,` `).trim()||rows.length!==3||new Set(rows.map(row=>row.kind)).size!==3)return false;
 return rows.every(row=>row.value===7&&(row.kind===`acid`?/^(below|less than|lower than|under|<)$/.test(row.relation):row.kind===`alkali`?/^(above|greater than|higher than|over|>)$/.test(row.relation):row.relation===`=`));
}

function phCategories(value){
 const text=String(value??'').normalize('NFKC').toLowerCase().replace(/\bseven\b/g,'7').replace(/\bp\s*h\b/g,'ph');
 const parts=text.split(/\s*(?:[,;\n]|\band\b)\s*/).map(v=>v.replace(/[.!?]+$/g,'').replace(/\s+/g,' ').trim()).filter(Boolean);
 if(parts.length!==3)return phCategoriesLegacy(value);
 const kind='(?:acidic(?: solutions?)?|acids?|neutral(?: solutions?)?|alkaline(?: solutions?)?|alkalis?|alkalies|bases?|basic(?: solutions?)?)';
 const rel='(?:below|less\\s+than|lower\\s+than|under|above|greater\\s+than|higher\\s+than|over|equal\\s+to|equals?|exactly|at|[<>=])';
 const first=new RegExp('^('+kind+')\\s*(?:(?:is|are|has|have|a|an|of|with|means|value|values|ph|to)\\s*)*('+rel+')?\\s*(?:ph\\s*)?7$');
 const last=new RegExp('^ph\\s*('+rel+')?\\s*7\\s*(?:(?:is|means|indicates|shows|would\\s+be|=)\\s*)?('+kind+')$');
 const rows=parts.map(part=>{
  const f=part.match(first),l=f?null:part.match(last);
  if(!f&&!l)return null;
  const name=(f?f[1]:l[2]).toLowerCase(),relation=String((f?f[2]:l[1])||'=').trim().replace(/\s+/g,' ');
  return {kind:/^acid/.test(name)?'acid':/^neutral/.test(name)?'neutral':'alkali',relation};
 });
 if(rows.some(v=>!v)||new Set(rows.map(r=>r.kind)).size!==3)return false;
 return rows.every(r=>r.kind==='acid'?/^(below|less than|lower than|under|<)$/.test(r.relation):
 r.kind==='alkali'?/^(above|greater than|higher than|over|>)$/.test(r.relation):
 /^(=|equal to|equals|exactly|at)$/.test(r.relation));
}
function chemistryLongEquals(expected,input){
 // A complete rubric-approved answer receives its marks, even when clause
 // splitting in the normal point matcher would overlook some of the ideas.
 const canon=s=>String(s??'').normalize('NFKC').replace(/[’‘]/g,"'").replace(/[–−]/g,'-')
   .toLowerCase().replace(/\b([a-z]{3,})-([a-z]{3,})\b/g,'$1 $2')
   .replace(/([.!?;,])(?=\s|$)/g,' ').replace(/\s*([=<>])\s*/g,'$1')
   .replace(/\s+/g,' ').trim();
 if(!expected||!input||canon(expected)!==canon(input))return false;
 const canonical=String(expected).normalize('NFKC');
 const student=String(input).normalize('NFKC');
 const formula=canonical.match(/\b(?:[A-Z][a-z]?\d*){2,}\b/g)||[];
 if(formula.some(f=>!student.includes(f)))return false;
 const bonds=canonical.match(/[A-Z]\s*[=+\-–→]\s*[A-Z]/g)||[];
 return bonds.every(f=>student.replace(/[–−]/g,'-').includes(f.replace(/[–−]/g,'-')));
}
// In science prose, punctuation is flexible but quantities, relations and
// explicit element-to-element bond notation still carry scientific meaning.
function scienceSymbolConflict(reference,response){
 const canon=v=>String(v??'').normalize('NFKC').replace(/[−‐‑‒–—]/g,'-').toLowerCase();
 const numbers=v=>{
  const out=[],re=/(^|[^a-z0-9])([+-]?(?:\d+(?:\.\d+)?|\.\d+))/g;let m;
  while((m=re.exec(canon(v))))out.push(Number(m[2]));
  return out;
 };
 const expected=numbers(reference),observed=numbers(response);
 if(expected.length&&(expected.length!==observed.length||
    expected.some((value,i)=>!Number.isFinite(observed[i])||Math.abs(value-observed[i])>1e-9)))return true;
 const comparison=v=>canon(v)
  .replace(/\b(?:less|lower|smaller)\s+than\b|\b(?:below|under)\b/g,'<')
  .replace(/\b(?:more|greater|higher|larger)\s+than\b|\b(?:above|over)\b/g,'>')
  .match(/[<>≤≥]/g)?.join('')||'';
 const requiredRelation=comparison(reference);
 if(requiredRelation&&comparison(response)!==requiredRelation)return true;
 const bonds=String(reference??'').normalize('NFKC').match(/\b[A-Z][a-z]?\s*[-−‐‑‒–—]\s*[A-Z][a-z]?\b/g)||[];
 const stated=String(response??'').normalize('NFKC').replace(/[\s]*[-−‐‑‒–—][\s]*/g,'-').toLowerCase();
 if(bonds.some(bond=>!stated.includes(bond.replace(/\s+/g,'').replace(/[−‐‑‒–—]/g,'-').toLowerCase())))return true;
 return false;
}
function scienceConclusionEquivalent(accepted, given){
 const stop=new Set(["a","an","the","was","were","is","are","be","been","being","to","of","in","on","for","and","or","that","this","it","sample","food","there","with","after","before","from","by","as","at","into","its","their","than","then","so","if","when","while","during","test","testing","result","results","conclusion","means","mean","shows","showed","show","indicate","indicates","indicated","contain","contains","contained","has","have","had","stay","stays","stayed","remain","remains","remained","colour","color","orange","brown","blue","black","added","add","using","use","used"]);
 const negWords=new Set(["no","not","never","absent","without","none","negative"]);
 const norm=s=>String(s??"").normalize("NFKC").toLowerCase()
  .replace(/\b(isn't|isnt)\b/g,"is not").replace(/\b(wasn't|wasnt)\b/g,"was not")
  .replace(/\b(aren't|arent)\b/g,"are not").replace(/\b(weren't|werent)\b/g,"were not")
  .replace(/\b(doesn't|doesnt)\b/g,"does not").replace(/\b(don't|dont)\b/g,"do not")
  .replace(/\b(cannot|can't|cant)\b/g,"can not").replace(/[^a-z0-9]+/g," ").replace(/\s+/g," ").trim();
 const words=s=>norm(s).split(" ").filter(Boolean);
 const polarity=ws=>ws.some(w=>negWords.has(w))?"neg":"pos";
 const keys=ws=>ws.filter(w=>!stop.has(w)&&!negWords.has(w)&&!["present","absent","detected","detect","found","missing","negative","positive"].includes(w));
 const gWords=words(given);
 if(!gWords.length)return false;
 const gKeys=keys(gWords);
 if(!gKeys.length)return false;
 const gPol=polarity(gWords), gset=new Set(gKeys);
 return accepted.some(raw=>{
  const aWords=words(raw);
  if(!aWords.length||polarity(aWords)!==gPol)return false;
  const aKeys=keys(aWords);
  if(!aKeys.length||aKeys.length!==gset.size)return false;
  return aKeys.every(w=>gset.has(w));
 });
}

// Reviewed responses keep symbols, dimensions, direction and chemical element case significant.
function B(e,t,n,r){
 if(e._registerDaily&&e._guided)return markGuided(e,t)
 if(e._registerDaily&&e._claim)return markClaim(e,t)
 if(e._registerDaily&&e._controlledFull){
  const norm=s=>String(s).normalize('NFKC').toLowerCase().replace(/[’‘]/g,"'").replace(/[.,;:!?]/g,' ').replace(/\s+/g,' ').trim()
  const input=norm(t)
  const ok=!!input&&e.answer.accepted.some(v=>norm(v)===input)
  return {ok,score:Number(ok),total:1,errorKind:ok?null:'translation',model:e.answer.accepted[0],accentOnly:false}
 }
 if(e._registerDaily&&e._structured)return markStructured(e,t)
 if(e._registerDaily&&e.topicId==='bank-chemistry-chemistry-school-mock-20261114'&&e.format==='typed_short'){
  const norm=x=>String(x).trim().replace(/[₀-₉]/g,c=>String(c.charCodeAt(0)-8320)).replace(/→|=>/g,'->').replace(/\s+/g,'')
  const ok=e.answer.accepted.some(k=>norm(k)===norm(t))
  return {ok,score:Number(ok),total:1,errorKind:ok?null:'formula',model:L(e),accentOnly:false}
 }
 if(e._registerDaily&&e.format==='mc_single'){
  const keys=e.answer?.accepted
  if(keys?.length!==1||!e.options?.includes(keys[0])||!e.options.includes(t))throw Error('Invalid option')
  const ok=t===keys[0]
  return {ok,score:Number(ok),total:1,errorKind:ok?null:'choice',model:L(e),accentOnly:false}
 }
 if(n==='physics'&&e.topicId?.startsWith('bankopen-physics-v1-')&&['phys-nov26-d01','phys-nov26-d15','phys-nov26-d16','phys-nov26-r15'].includes(e.id)){
   const keys=e.answer?.accepted,options=e.options
   if(e.format!=='mc_single'||!Array.isArray(keys)||keys.length!==1||!Array.isArray(options)||options.length!==4||new Set(options).size!==4||!options.includes(keys[0])||!options.includes(t))throw Error('Unverified formula option')
   const ok=t===keys[0]
   return {ok,score:Number(ok),total:1,errorKind:ok?null:'choice',model:L(e),accentOnly:false}
 }
 let bioReviewed=reviewedBiologyPointMark(e,t,L(e));if(bioReviewed)return bioReviewed;let reviewed=reviewedMark(e,String(t??''),L(e),phCategories,true);if(reviewed)return reviewed;let i=L(e),a=e.answer.totalMarks||e.answer.markPoints?.length||e.answer.requiredGroups?.length||1,o=t.trim();if(!o&&!r?.pairs&&!r?.order&&!r?.tiles)return{ok:!1,score:0,total:a,accentOnly:!1,errorKind:`blank`,model:i};let direct=I(e);if([`chemistry`,`physics`,`biology`].includes(n)&&[`typed_short`,`typed_exact`,`typed_equivalent`].includes(e.format)&&!e.answer.markPoints?.length&&!e.answer.requiredGroups?.length&&direct.length&&direct.every(value=>scienceSymbolConflict(value,o)))return{ok:!1,score:0,total:a,accentOnly:!1,errorKind:`wrong`,model:i};if(n===`chemistry`&&e.answer.markPoints?.length&&direct.some(expected=>chemistryLongEquals(expected,o))){return{ok:!0,score:e.answer.markPoints.length,total:e.answer.markPoints.length,accentOnly:!1,errorKind:`none`,model:i,pointResults:e.answer.markPoints.map(()=>!0)}}if(n===`chemistry`&&e.id===`chem-y8-acids-indicators-ph-ph-categories-typed`){let ok=phCategories(o);return{ok,score:+ok,total:1,accentOnly:!1,errorKind:ok?`none`:`wrong`,model:i}}if([`chemistry`,`physics`,`biology`].includes(n)&&[`typed_short`,`typed_exact`,`typed_equivalent`].includes(e.format)&&!e.answer.markPoints?.length&&!e.answer.requiredGroups?.length&&direct.length&&!direct.some(CY)&&direct.some(value=>scienceProse(value)===scienceProse(o))){return{ok:!0,score:1,total:1,accentOnly:!1,errorKind:`none`,model:i}}if(o&&direct.length&&n===`french`){let t=direct.map(normalizeFrenchAnswer),r=direct.map(P),a=normalizeFrenchAnswer(o),s=P(o),c=t.includes(a);if(c){let keep=e=>e.toLowerCase().replace(/\s+/g,` `).trim(),k=r.map(keep).includes(keep(s));let missingOnly=(expected,actual)=>{let chars=v=>keep(v).normalize('NFD').match(/\P{M}\p{M}*/gu)||[],a=chars(expected),b=chars(actual);return a.length===b.length&&b.every((v,j)=>v[0]===a[j][0]&&[...v.slice(1)].every(mark=>a[j].slice(1).includes(mark)));};let valid=k||(e.answer?.normalization?.ignoreFrenchDiacriticsForScore!==false&&(!e.answer?.normalization?.rejectIncorrectFrenchDiacritics||r.some(expected=>missingOnly(expected,s))));return{ok:valid,score:+!!valid,total:1,accentOnly:!k,errorKind:k?`none`:`accent`,model:i}}}if(o&&direct.length&&n===`latin`){let t=e.answer.optionalParentheticalAnnotations!==!1,r=e=>F(e,t),a=direct.map(r),s=r(o);if(a.includes(s))return{ok:!0,score:1,total:1,accentOnly:!1,errorKind:`none`,model:i}}if(o&&direct.length&&n===`chemistry`&&e.format!==`calculation`&&direct.every(CY)){let t=direct.map(CX),r=CX(o),a=t.includes(r);return{ok:a,score:+!!a,total:1,accentOnly:!1,errorKind:a?`none`:`wrong`,model:i}}if(e.format===`sorting`&&e.answer?.mode===`category_map`&&!r?.pairs){
 const marked=scoreCategoryMapText(e.answer,o);
 if(marked)return {...marked,accentOnly:!1,model:i};
 }if(e.format===`matching`&&r?.pairs){let t=e.answer.pairs??[],n=0;for(let e of t)(r.pairs[e.left]??``)===e.right&&(n+=1);let a=t.length>0&&n===t.length;return{ok:a,score:n,total:t.length||1,accentOnly:!1,errorKind:a?`none`:n?`partial`:`wrong`,model:i}}if((e.format===`sequence`||e.format===`word_tiles`)&&(r?.order||r?.tiles)){let t=(r.order??r.tiles??[]).join(` `).trim(),n=(e.stimulus.tiles?e.answer.accepted?.[0]:i)??i,a=d(t.replace(/\s+/g,``))===d(n.replace(/\s+/g,``))||d(t)===d(n);return{ok:a,score:+!!a,total:1,accentOnly:!1,errorKind:a?`none`:`wrong`,model:n}}if(e.format===`sorting`&&r?.pairs){let t=e.answer.categories??{},n=0,a=0;for(let[e,i]of Object.entries(t))for(let t of i)a+=1,r.pairs[t]===e&&(n+=1);let o=a>0&&n===a;return{ok:o,score:n,total:a||1,accentOnly:!1,errorKind:o?`none`:n?`partial`:`wrong`,model:i}}if(e.format===`diagram_label`&&r?.pairs){let t=e.answer.labelMap??{},n=0,a=Object.keys(t);for(let e of a)d(r.pairs[e]??``)===d(t[e]??``)&&(n+=1);let o=a.length>0&&n===a.length;return{ok:o,score:n,total:a.length||1,accentOnly:!1,errorKind:o?`none`:n?`partial`:`wrong`,model:i}}if(e.format===`calculation`&&typeof e.answer.value==`number`){let t=NX(o),n=e.answer.tolerance??0,r=Number.isFinite(t.value)&&Math.abs(t.value-e.answer.value)<=Math.max(n,1e-4),a=e.answer.units??[],s=UM(t.unit,a),c=r&&s;return{ok:c,score:c?1:r?.5:0,total:1,accentOnly:!1,errorKind:c?`none`:r?`partial`:`wrong`,model:i}}if(e.answer.markPoints?.length&&(e.format===`mark_points`||e.format===`typed_short`||e.format===`extended_response`||e.format===`practical_design`)){let pointResults=e.answer.markPoints.map((point,index)=>R([point],o,[e.answer.markPointAlternatives?.[index]||[]])===1),t=pointResults.filter(Boolean).length,n=t>=(e.answer.requireFullMarks?e.answer.markPoints.length:Math.max(1,Math.ceil(e.answer.markPoints.length*.7)));return{ok:n,score:t,total:e.answer.markPoints.length,accentOnly:!1,errorKind:n?`none`:t?`partial`:`wrong`,model:i,pointResults}}if(e.format===`unordered_set`&&e.answer.requiredGroups?.length){let t=n===`french`?normalizeFrenchAnswer:e=>F(e,!0),r=QX(e.answer.requiredGroups,e.answer.acceptFrenchEtSeparator?o.replace(/\bet\b/gi," and "):o,t),a=e.answer.requiredGroups.length;return{ok:r.ok,score:r.matched,total:a,accentOnly:!1,errorKind:r.ok?`none`:r.matched?`partial`:`wrong`,model:i,missing:r.missing,extras:r.extras}}if(e.answer.requiredGroups?.length){let t=n===`french`?normalizeFrenchAnswer:e=>F(e,!0),meta=`${e.prompt??``} ${e.task?.label??``} ${e.stimulus?.direction??``}`.toLowerCase(),ordered=n===`latin`&&/translate into english|english meaning|latin\s*(?:→|->|to)\s*english/.test(meta),r=z(e.answer.requiredGroups,o,t,ordered);return{ok:r,score:+!!r,total:1,accentOnly:!1,errorKind:r?`none`:`wrong`,model:i}}if(n===`french`){let t=I(e).map(normalizeFrenchAnswer),n=I(e).map(P),r=normalizeFrenchAnswer(o),a=P(o),s=t.includes(r),c=s&&!n.map(e=>e.toLowerCase().replace(/\s+/g,` `).trim()).includes(a.toLowerCase().replace(/\s+/g,` `).trim()),l=`none`;return s?c&&(l=`accent`):l=o?t.some(e=>e.replace(/s$/,``)===r.replace(/s$/,``))?`ending`:t.some(e=>e.slice(0,3)===r.slice(0,3))?`spelling`:`wrong`:`blank`,{ok:s&&(!c||e.answer?.normalization?.ignoreFrenchDiacriticsForScore!==false),score:+!!(s&&(!c||e.answer?.normalization?.ignoreFrenchDiacriticsForScore!==false)),total:1,accentOnly:c,errorKind:l,model:i}}if(n===`latin`){let t=e.answer.optionalParentheticalAnnotations!==!1,n=e=>F(e,t),r=I(e).map(n),a=n(o);if(r.includes(a))return{ok:!0,score:1,total:1,accentOnly:!1,errorKind:`none`,model:i};let s=r[0]?j(r[0]):[],c=j(o);let meta=`${e.prompt??``} ${e.task?.label??``} ${e.stimulus?.direction??``}`.toLowerCase(),targetLatin=/into latin|english\s*(?:→|->|to)\s*latin|latin form|build.*latin/.test(meta),allowOrder=e.answer.allowNormalWordOrderVariation===!0||e.format===`controlled_translation`&&targetLatin;if(allowOrder&&s.length>0&&[...s].sort().join(`|`)===[...c].sort().join(`|`))return{ok:!0,score:1,total:1,accentOnly:!1,errorKind:`none`,model:i};let l=`wrong`;return o?s.some(e=>e.slice(0,3)===a.slice(0,3))?l=`ending`:r.some(e=>e.slice(0,4)===a.slice(0,4))&&(l=`spelling`):l=`blank`,{ok:!1,score:0,total:1,accentOnly:!1,errorKind:l,model:i}}if(n===`english`&&(e.format===`typed_equivalent`||e.format===`typed_short`)){const keys=I(e).map(d).filter(Boolean),given=d(o);const l=keys.includes(given)||keys.includes(given.replace(/^(?:(?:the|my) answer is|it is|it was)\s+/,""));return{ok:l,score:+!!l,total:1,accentOnly:!1,errorKind:l?`none`:o?`wrong`:`blank`,model:i}}if([`biology`,`chemistry`,`physics`].includes(n)&&[`typed_short`,`typed_exact`,`typed_equivalent`].includes(e.format)&&!e.answer?.markPoints?.length&&!e.answer?.requiredGroups?.length){let clean=e=>d(e).replace(/^(?:the|a|an)\s+/,``),accepted=I(e).map(clean).filter(Boolean),given=clean(o),exact=accepted.includes(given),equivalent=!exact&&scienceConclusionEquivalent(accepted,given),ok=exact||equivalent;return{ok,score:+!!ok,total:1,accentOnly:!1,errorKind:ok?`none`:o?`wrong`:`blank`,model:i}}let s=d,c=I(e).some(e=>s(e)===s(o));return{ok:c,score:+!!c,total:1,accentOnly:!1,errorKind:c?`none`:o?`wrong`:`blank`,model:i}}function V(e){return e===`accent`?`Missing accent`:e===`ending`?`Ending / agreement`:e===`spelling`?`Spelling`:e===`blank`?`Left blank`:e===`partial`?`Partly correct`:e===`wrong`?`Not the requested answer.`:`Correct`}function re(e){if(`format`in e&&e.format&&e.answer&&typeof e.answer===`object`)return e.feedback?e:{...e,feedback:{short:``,steps:[],remember:``}};let q=_(e);if(e?.stimulus?.text&&q.stimulus?.text===q.prompt)q.stimulus=e.stimulus;return q}
function depthName(level){return["","Recognition","Recall","Application","Explanation"][Math.max(1,Math.min(4,Number(level)||2))]||"Recall"}
function coachSkillLabel(skill){let parts=String(skill||"").split(":");parts.shift();let nice=v=>String(v||"").replace(/-/g," ").replace(/\b\w/g,c=>c.toUpperCase());if(parts[0]==="tense"&&parts[1])return nice(parts[1])+" tense";if(parts[0]==="case"&&parts[1])return nice(parts[1])+" case";if(parts[0]==="person"&&parts[1])return nice(parts[1]);if(parts[0]==="periodic-table"&&parts[1])return nice(parts[1])+" · Periodic table";return parts.map(nice).join(" · ")||"Skill"}
function calculateSessionScore(log,formalCount){
  const rows=Array.isArray(log)?log:[];
  const formal=rows.filter(row=>!row.repair&&row.formal!==false);
  const firstPassCorrect=formal.filter(row=>row.correct).length;
  const wrongIds=new Set(formal.filter(row=>!row.correct).map(row=>row.questionId));
  const repairedIds=new Set(rows.filter(row=>row.repair&&row.correct&&row.repairOf&&wrongIds.has(row.repairOf)).map(row=>row.repairOf));
  const repairedCorrect=repairedIds.size;
  const repairPoints=repairedCorrect*.5;
  const adjustedPoints=Math.min(formalCount,firstPassCorrect+repairPoints);
  return{firstPassCorrect,repairedCorrect,repairPoints,adjustedPoints,percentage:Math.round(adjustedPoints/Math.max(1,formalCount)*100)};
}
function buildSessionCoach(log,skillStats){
  const formal=(log||[]).filter(row=>!row.repair&&row.formal!==false),repairs=(log||[]).filter(row=>row.repair),groups=new Map();
  for(const row of formal)for(const skill of row.skills||[]){
    let g=groups.get(skill)||{skill,rows:[],repairs:[],startLevels:[]};
    g.rows.push(row);if(row.targetDepth)g.startLevels.push(row.targetDepth);groups.set(skill,g);
  }
  for(const row of repairs)for(const skill of row.skills||[]){
    let g=groups.get(skill)||{skill,rows:[],repairs:[],startLevels:[]};g.repairs.push(row);groups.set(skill,g);
  }
  const cards=[];
  for(const g of groups.values()){
    if(!g.rows.length)continue;
    const byDepth={};
    for(const row of g.rows){let d=Math.max(1,Math.min(4,Number(row.depth)||2)),x=byDepth[d]||{attempted:0,correct:0};x.attempted+=1;x.correct+=row.correct?1:0;byDepth[d]=x}
    const depths=Object.keys(byDepth).map(Number).sort((a,b)=>a-b);
    const start=g.startLevels.length?Math.round(g.startLevels.reduce((a,b)=>a+b,0)/g.startLevels.length):2;
    const post=skillStats?.[g.skill]||{},end=Math.max(1,Math.min(4,Number(post.challengeLevel)||start));
    const strong=[...depths].reverse().find(d=>byDepth[d].correct===byDepth[d].attempted&&byDepth[d].attempted>=2)
      ||[...depths].reverse().find(d=>byDepth[d].correct/byDepth[d].attempted>=.8);
    const gap=[...depths].reverse().find(d=>byDepth[d].correct<byDepth[d].attempted);
    const repairCorrect=g.repairs.filter(r=>r.correct).length,repairAttempted=g.repairs.length;
    let kind="steady",title=coachSkillLabel(g.skill)+" · "+depthName(end),detail="";
    if(post.retentionFailed){kind="repair";title="Repair next · "+coachSkillLabel(g.skill);detail="Retention slipped. Return at "+depthName(end)+" before stretching higher."}
    else if(end>start){kind="strong";title="Level up · "+coachSkillLabel(g.skill);detail="Formal evidence moved this skill from "+depthName(start)+" to "+depthName(end)+"."}
    else if(end<start){kind="repair";title="Step down to rebuild · "+coachSkillLabel(g.skill);detail="The session exposed a gap at "+(gap?depthName(gap):depthName(start))+". Rebuild at "+depthName(end)+"."}
    else if(gap&&strong&&gap>strong){kind="repair";title=depthName(strong)+" is holding · "+depthName(gap)+" needs work";detail=coachSkillLabel(g.skill)+" was secure lower down, but the higher challenge was not yet consistent."}
    else if(gap){kind="repair";title="Repair "+coachSkillLabel(g.skill);detail="Errors appeared at "+depthName(gap)+". Keep the next formal session around "+depthName(end)+"."}
    else if((post.challengeStreak||0)>=1){kind="stretch";title="Ready to stretch · "+coachSkillLabel(g.skill);detail="Strong "+depthName(end)+" evidence this session. One more successful challenge at this level can trigger the next step."}
    else if(strong){kind="strong";title="Strong · "+coachSkillLabel(g.skill);detail=depthName(strong)+" was consistent this session. Current challenge level remains "+depthName(end)+"."}
    else{kind="steady";title="Evidence building · "+coachSkillLabel(g.skill);detail="Successful evidence reached "+depthName(Math.max(...depths))+"; more formal attempts are needed before calling it stable."}
    if(repairAttempted)detail+=" Spaced repair: "+repairCorrect+"/"+repairAttempted+" secured.";
    cards.push({skill:g.skill,kind,title,detail,startLevel:start,endLevel:end,byDepth,formalAttempts:g.rows.length,formalCorrect:g.rows.filter(r=>r.correct).length});
  }
  const order={repair:0,stretch:1,strong:2,steady:3};
  cards.sort((a,b)=>(order[a.kind]??4)-(order[b.kind]??4)||b.formalAttempts-a.formalAttempts||a.title.localeCompare(b.title));
  const depthSummary=[1,2,3,4].map(depth=>{let rows=formal.filter(r=>(Number(r.depth)||2)===depth);return{depth,label:depthName(depth),attempted:rows.length,correct:rows.filter(r=>r.correct).length}}).filter(r=>r.attempted);
  const next=cards.find(c=>c.kind==="repair")||cards.find(c=>c.kind==="stretch")||cards[0]||null;
  return{cards:cards.slice(0,5),depthSummary,next};
}// Reroll only a new free-practice session. A resumable draft always keeps its original order.
function luxRepeatQuestions(bank,nonce){
 let output=[...bank],seed=2166136261;
 for(const c of String(nonce))seed=Math.imul(seed^c.charCodeAt(0),16777619)>>>0;
 for(let i=output.length-1;i>0;i--){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const j=seed%(i+1);[output[i],output[j]]=[output[j],output[i]]}
 if(output.length>1&&output.every((q,i)=>q.id===bank[i].id))output.push(output.shift());
 return output;
}
function dailyLastButtonLabel(taskId){
 const params=new URLSearchParams(window.location.search);
 if(!taskId||params.get('daily')!=='1'||params.get('locked')!=='1'||params.has('recover'))return 'Finish';
 const task=o.getState().daily?.find(t=>t.id===taskId&&t.planDate===dayKey());
 return task&&Number(task.progress)<Number(task.target)?'Save & continue Daily':'Finish';
}
function luxRedoPracticeURL(){
 const url=new URL(window.location.href);
 // Finished daily tasks stay finished; extra practice is a separate free session.
 if(url.searchParams.get("daily")==="1"){
  for(const field of ["daily","locked","task","recover","day"])url.searchParams.delete(field);
  if(["year8long","mistakes"].includes(url.searchParams.get("mode")))url.searchParams.set("mode","standard");
 }
 url.searchParams.set("redo",String(Date.now()));
 return url.pathname+url.search;
}
function compactCorrectFeedback(question,result,feedback,correction){
 const clean=value=>String(value||'').replace(/^(?:Key idea|Memory cue|Rule to apply)\s*[:—-]\s*/i,'').trim();
 const candidates=[feedback?.short,correction?.rule,feedback?.remember,result?.model];
 return candidates.map(clean).find(value=>value&&value.toLowerCase()!==String(result?.given||'').trim().toLowerCase())||'Correct — keep this answer in mind for your next review.';
}
function futureLessonDraft(draft,topicId){
 if(!String(topicId||'').startsWith('fr-y9-oct17-future-tense-holidays'))return draft;
 return draft&&Array.isArray(draft.base)&&draft.base.length&&draft.base.every(q=>q.topicId===topicId)?draft:null;
}
// Keep the active editor focused until the native submit click lands. Blurring
// it on pointer-down can move the button before pointer-up in the Daily layout.
function keepEditorForSubmit(event){
 const editor=event.currentTarget.form?.ownerDocument.activeElement;
 if(event.button===0&&editor?.form===event.currentTarget.form&&editor.matches('input,textarea'))event.preventDefault();
}
function hasSavedQuizWork(draft){
 return !!(draft && (draft.j>0 || draft.sessionLog?.length || draft.G ||
   draft.N || Object.keys(draft.F||{}).length || draft.R!=null ||
   draft.H?.length || draft.oe?.length));
}
function H({title:e,kicker:t,items:n,repairItems:repairBank=[],subject:a,dailyId:c,fold:d=`latin`,backHref:f,size:p=8,topicId:g,dailyTaskId:journeyTaskId,resumeMode}){let _=o(e=>e.sound),x=o(e=>e.recordAttempt),E=o(e=>e.bumpDaily),D=o(e=>e.award),O=o(e=>e.seenTotal),sessionYear=practiceSessionYear(window.location.search,o.getState?.().year??9),discardDraft=(0,w.useRef)(false),submission=(0,w.useRef)(null),firstInput=(0,w.useRef)(null),finishingRef=(0,w.useRef)(false),submitTouch=(0,w.useRef)(null),nativeSubmitTouch=(0,w.useRef)(null),openedOn=(0,w.useRef)(dayKey()).current,missedDay=(0,w.useRef)(recoveryDate(location.search)).current,sessionPlanDay=missedDay||openedOn,draftKey=(0,w.useRef)(globalThis.LuxPracticeDrafts.key(a,sessionYear,p,g,recoveryTask(c||journeyTaskId,location.search),resumeMode)).current,legacyKey=(0,w.useRef)(globalThis.LuxPracticeDrafts.key(a,sessionYear,p,g,c)).current,[{legacySaved,saved}]=(0,w.useState)(()=>{
 const legacySaved=legacyKey!==draftKey?globalThis.LuxPracticeDrafts.read(legacyKey):null;
 const legacyFits=legacySaved&&legacyRecoveryMatches(legacySaved,location.search)&&
   (!(journeyTaskId||c)||recoveryDate(location.search)||globalThis.LuxJourney.day(legacySaved.savedAt)===dayKey());
 return {legacySaved,saved:futureLessonDraft(globalThis.LuxPracticeDrafts.read(draftKey)||(legacyFits?legacySaved:null),g)};
}),[rewardStartXP]=(0,w.useState)(()=>saved?.rewardStartXP??(Number(o.getState().xp)||0)),
 [reviewHistory]=(0,w.useState)(()=>captureReviewHistory(n,o.getState?.()||{},saved?.reviewHistory)),liveReviews=o(s=>s.reviews),[resumeNotice,setResumeNotice]=(0,w.useState)(!journeyTaskId&&!c&&!recoveryDate(location.search)&&hasSavedQuizWork(saved)),[blankNotice,setBlankNotice]=(0,w.useState)(false),[draftError,setDraftError]=(0,w.useState)(false),[reservationNotice,setReservationNotice]=(0,w.useState)(null),[finishBusy,setFinishBusy]=(0,w.useState)(false),[finishFailure,setFinishFailure]=(0,w.useState)(null),[sessionSeed]=(0,w.useState)(()=>n.map(re)),k=sessionSeed,[repairSeed]=(0,w.useState)(()=>repairBank.map(re)),initialBase=(0,w.useMemo)(()=>{if(saved){const base=Array.isArray(saved.base)?saved.base:[];if(base.length>=p||!k.length)return base;const used=new Set(base.map(q=>q.id));const extra=k.filter(q=>q&&q.id&&!used.has(q.id)&&(!g||!q.topicId||q.topicId===g)).slice(0,Math.max(0,p-base.length));return extra.length?[...base,...extra]:base;}const redo=new URLSearchParams(window.location.search).get("redo");let e=redo&&/^\d{10,15}$/.test(redo)&&!journeyTaskId&&!c?luxRepeatQuestions(k,redo):k.some(e=>Number.isFinite(e._adaptiveRank))?[...k].sort((e,t)=>(e._adaptiveRank??1e9)-(t._adaptiveRank??1e9)):y(k);return e.slice(0,Math.min(p,e.length))},[k,p]),[replacementBase,setReplacementBase]=(0,w.useState)(null),A=replacementBase||initialBase,formalCount=(0,w.useMemo)(()=>Math.max(1,A.filter(e=>e.formal!==!1).length),[A]),repairCap=(0,w.useMemo)(()=>Math.max(1,Math.min(3,Math.floor(A.length/4)||1)),[A.length]),[rr,setRr]=(0,w.useState)(()=>saved?.pendingRepair?[...(saved.rr||[]),saved.pendingRepair]:saved?.rr||[]),sessionItems=(0,w.useMemo)(()=>{let by=new Map,out=[];for(let r of rr){let idx=Math.max(0,Math.min(A.length-1,Number.isFinite(r._repairAfterBaseIndex)?r._repairAfterBaseIndex:A.length-1)),list=by.get(idx)||[];list.push(r),by.set(idx,list)}return A.forEach((q,idx)=>{out.push(q);for(let r of by.get(idx)||[])out.push(r)}),out},[A,rr]),[j,M]=(0,w.useState)(saved?.j||0),[N,P]=(0,w.useState)(saved?.pendingInput?.N??saved?.N??``),[F,I]=(0,w.useState)(saved?.pendingInput?.F??saved?.F??{}),[R,z]=(0,w.useState)(saved?.pendingInput?.R??saved?.R??null),[H,U]=(0,w.useState)(saved?.pendingInput?.H??saved?.H??[]),[oe,W]=(0,w.useState)(saved?.pendingInput?.oe??saved?.oe??[]),[G,K]=(0,w.useState)(saved?.G||null),[q,se]=(0,w.useState)(saved?.q||0),[ce,le]=(0,w.useState)(!1),[sessionLog,setSessionLog]=(0,w.useState)(saved?.sessionLog||[]),[J,ue]=(0,w.useState)(saved?.J||{none:0,accent:0,ending:0,spelling:0,blank:0,wrong:0,partial:0});(0,w.useEffect)(()=>{if(typeof window===`undefined`||typeof window.addEventListener!==`function`||typeof window.removeEventListener!==`function`)return;let handler=event=>{let detail=event?.detail||{},isMastery=detail.kind===`mastery`,unlockCopy=detail.unlocked?.length?` · New reward unlocked`:``;u(isMastery?`Topic Mastered!`:`Mastery retained`,{description:`${detail.title||`Topic`} · +${detail.xp||0} Scholar XP${detail.mp?` · +${detail.mp} MP`:``}${unlockCopy}`}),_&&te()};return window.addEventListener(`scholar:mastery-earned`,handler),()=>window.removeEventListener(`scholar:mastery-earned`,handler)},[_]);let Y=sessionItems[j],X=sessionItems.length,de=(0,w.useMemo)(()=>s(Y?.options?.filter(Boolean)??[],j+17),[Y?.id,j]);function fe(){return Y?.format===`word_tiles`?H.join(``):Y?.format===`matching`||(Y?.format===`sorting`&&Y.stimulus?.categories)||Y?.format===`diagram_label`?Object.entries(F).map(([e,t])=>`${e}=${t}`).join(`; `):N}function replaceHeldQuestion(){if(!Y||G||sessionPlanDay!==dayKey()||recoveryDate(location.search))return;const next=replaceReservedDailySlot({storage:globalThis.localStorage,day:sessionPlanDay,taskId:journeyTaskId||c,state:o.getState(),base:A,question:Y,candidates:n.map(re),sessionLog:[...sessionLog,...rr.map(q=>({questionId:q.id}))],approvedTopics:[...V3_ACADEMIC_WHITELIST.latin,...V3_ACADEMIC_WHITELIST.french,...V3_ACADEMIC_WHITELIST.y9]});if(!next.replaced){setReservationNotice(next.reason);return}setReplacementBase(next.base);P(``);I({});z(null);U([]);W([]);setReservationNotice(null)}// Both touch button activation and keyboard form submission use the same
// visible editor value. Prevent the click's native submit from firing twice.
function submitButtonForm(button){return button?.form||button?.closest('form')||null;}
// WebKit can retarget pointerup/click to the form after a viewport shift.
// Native capture sees the original touch target even when React's delegated
// handlers do not. Bind the gesture to this exact still-connected editor;
// never submit a replacement question, detached form, scroll or multi-touch.
const nativeCaptureSubmit=(0,w.useRef)(null),nativeCaptureForm=(0,w.useRef)(null);
const practiceRouter=usePracticeRouter();
const nativeNext=(0,w.useRef)(null);
const checking=(0,w.useRef)(null),[checkError,setCheckError]=(0,w.useState)(()=>!!saved?.pendingInput);
const [advanceError,setAdvanceError]=(0,w.useState)(false);
const [checkingAnswer,setCheckingAnswer]=(0,w.useState)(false);
const checkedPosition=JSON.stringify([draftKey,j,Y?.id]);
const protectedTask=globalThis.LuxPracticeDrafts.protectedDailyKey(draftKey);
const savedInput=saved?.pendingInput?.position===checkedPosition?saved.pendingInput:null;
// Keep the established vocabulary history marker so an interrupted older
// submission still fails closed. The checked position now carries the input.
const inputMarker=protectedTask&&Y?'daily-vocab:'+checkedPosition:null;
const lostInput=!!inputMarker&&!G&&!savedInput&&firstInput.current?.position!==checkedPosition&&interruptedVocab(inputMarker);
const livePosition=(0,w.useRef)(null);
(0,w.useLayoutEffect)(()=>{
 livePosition.current=checkedPosition;
 return()=>{livePosition.current=null};
},[checkedPosition]);
const [resumeGate,setResumeGate]=(0,w.useState)(()=>saved?.G&&saved?.sessionLog?.at(-1)?.awardRequired?'checking':'ready');
(0,w.useEffect)(()=>{
 if(resumeGate!=='checking')return
 let active=true
 Promise.resolve(globalThis.__luxAdmissionReplay).then(()=>globalThis.__luxPrimaryProgressCodec.confirmChecked(saved.sessionLog.filter(r=>r.awardRequired)))
 .then(()=>{if(active)setResumeGate('ready')},()=>{if(active)setResumeGate('blocked')})
 return()=>{active=false}
},[resumeGate])
function advanceChecked(){
 if(resumeGate!=='ready')return
 if(!G||!Y||finishingRef.current)return;
 finishingRef.current=true;setAdvanceError(false);setFinishBusy(true);
 void Promise.resolve().then(pe).catch(err=>{
  console.warn('Practice Finish failed safely',err);
 if(j+1>=X){setFinishFailure('Answers are kept. Daily credit could not be verified. Return to Daily Tasks to reconcile.');le(true)}
  else setAdvanceError(true);
 }).finally(()=>{finishingRef.current=false;setFinishBusy(false)});
}
nativeNext.current=advanceChecked;
(0,w.useEffect)(()=>{
 let gesture=null;
 const start=event=>{
  gesture=null;
  if(event.touches.length!==1)return;
  const button=event.target?.closest?.('button[data-lux-quiz-next]');
  const touch=event.changedTouches[0];
  if(!touch||!button||button.disabled||!button.isConnected||!G||
     button.closest('[data-question-id]')?.dataset.questionId!==Y?.id)return;
  gesture={button,id:touch.identifier,x:touch.clientX,y:touch.clientY};
 };
 const end=event=>{
  const g=gesture;gesture=null;
  if(!g||event.touches.length||!g.button.isConnected||g.button.disabled||!G)return;
  const touch=Array.from(event.changedTouches).find(t=>t.identifier===g.id);
  if(!touch||Math.hypot(touch.clientX-g.x,touch.clientY-g.y)>12)return;
  if(g.button.closest('[data-question-id]')?.dataset.questionId!==Y?.id)return;
  // Native capture handles iPad taps whose click is retargeted by feedback
  // layout changes. Suppress only this verified tap; never suppress scrolling.
  if(event.cancelable)event.preventDefault();
  nativeNext.current?.();
 };
 const cancel=()=>{gesture=null};
 document.addEventListener('touchstart',start,{capture:true,passive:true});
 document.addEventListener('touchend',end,{capture:true,passive:false});
 document.addEventListener('touchcancel',cancel,{capture:true,passive:true});
 return()=>{
  document.removeEventListener('touchstart',start,true);
  document.removeEventListener('touchend',end,true);
  document.removeEventListener('touchcancel',cancel,true);
 };
},[Y?.id,G]);

nativeCaptureSubmit.current=submitVisibleAnswer;
(0,w.useEffect)(()=>{
 let gesture=null;
 const start=event=>{
  gesture=null;
  if(event.touches.length!==1)return;
  const button=event.target?.closest?.('button[type="submit"]');
  const form=button?.form;
  const touch=event.changedTouches[0];
  if(!touch||!button||button.disabled||form!==nativeCaptureForm.current||!form?.matches('[data-lux-quiz-submit="true"]'))return;
  if(form.closest('[data-question-id]')?.dataset.questionId!==Y?.id)return;
  gesture={form,button,id:touch.identifier,x:touch.clientX,y:touch.clientY};
 };
 const end=event=>{
  const g=gesture;gesture=null;
  if(!g||event.touches.length||g.form!==nativeCaptureForm.current||!g.form.isConnected||!g.button.isConnected||g.button.disabled||g.button.form!==g.form)return;
  const t=Array.from(event.changedTouches).find(t=>t.identifier===g.id);
  if(!t||Math.hypot(t.clientX-g.x,t.clientY-g.y)>12)return;
  if(g.form.closest('[data-question-id]')?.dataset.questionId!==Y?.id)return;
  nativeCaptureSubmit.current?.(g.form);
 };
 const cancel=()=>{gesture=null};
 document.addEventListener('touchstart',start,{capture:true,passive:true});
 document.addEventListener('touchend',end,{capture:true,passive:true});
 document.addEventListener('touchcancel',cancel,{capture:true,passive:true});
 return()=>{
  document.removeEventListener('touchstart',start,true);
  document.removeEventListener('touchend',end,true);
  document.removeEventListener('touchcancel',cancel,true);
 };
},[Y?.id,j,draftKey]);

function submitTouchStart(event){
 submitTouch.current=null;
 if(event.pointerType!=='touch'||event.isPrimary===false||event.currentTarget.disabled)return;
 submitTouch.current={id:event.pointerId,x:event.clientX,y:event.clientY,question:Y?.id,index:j};
 try{event.currentTarget.setPointerCapture(event.pointerId)}catch{}
}
function submitTouchEnd(event){
 const gesture=submitTouch.current;submitTouch.current=null;
 if(!gesture||gesture.id!==event.pointerId||event.pointerType!=='touch'||gesture.index!==j||
    gesture.question!==Y?.id||Math.hypot(event.clientX-gesture.x,event.clientY-gesture.y)>12||event.currentTarget.disabled)return;
 submitVisibleAnswer(submitButtonForm(event.currentTarget));
}
// Safari may deliver a native touchend to the original control after a
// layout shift. Use the same guarded submission as pointer and click events.
function nativeSubmitStart(event){
 nativeSubmitTouch.current=null;
 if(event.touches.length!==1||event.currentTarget.disabled)return;
 const t=event.changedTouches[0];if(!t)return;
 nativeSubmitTouch.current={id:t.identifier,x:t.clientX,y:t.clientY,index:j,question:Y?.id};
}
function nativeSubmitEnd(event){
 const gesture=nativeSubmitTouch.current;nativeSubmitTouch.current=null;
 if(!gesture||event.touches.length||gesture.index!==j||gesture.question!==Y?.id||event.currentTarget.disabled)return;
 const t=Array.from(event.changedTouches).find(t=>t.identifier===gesture.id);
 if(!t||Math.hypot(t.clientX-gesture.x,t.clientY-gesture.y)>12)return;
 submitVisibleAnswer(submitButtonForm(event.currentTarget));
}
function submitClick(event){
 event.preventDefault();
 submitVisibleAnswer(submitButtonForm(event.currentTarget));
}
function submitVisibleAnswer(form){
 if(!form||!Y||G||!form.isConnected||form!==nativeCaptureForm.current||
    form.closest('[data-question-id]')?.dataset.questionId!==Y.id)return;
 const editor=form.querySelector('textarea,input:not([type="hidden"])');
 if(!editor||editor.disabled)return;
 const answer=editor.value;
 if(!answer.trim()){setBlankNotice(true);return;}
 // The editor belongs to this exact slot. Native input owns its live value;
 // the draft mirrors it without restoring a stale controlled value in WebKit.
 // All input paths use the same synchronous position guard. A failed
 // transaction is retryable without waiting for a fixed click cooldown.
 P(answer);setBlankNotice(false);void Z(answer);
}

// A receipt belongs to the missed assignment. The peer check instead
// concerns this session's active writer day, including concurrent attempts.
function samePracticeWindow(){
 const params=new URLSearchParams(location.search)
 if(openedOn!==dayKey())return false
 if(!missedDay)return !params.has("recover")
 const state=o.getState(),tasks=state.dailyLog?.[missedDay]?.tasks
 const taskId=journeyTaskId||c
 return params.get('recover')===missedDay&&params.get('task')===taskId&&
  params.get('locked')==='1'&&params.get('daily')==='1'&&!params.has('v3recovery')&&
  state.today===openedOn&&withinPracticeRecovery(openedOn,missedDay,Date.now())&&
  Array.isArray(tasks)&&!tasks.some(t=>t?.dailyV3===true)&&
  tasks.some(t=>t?.id===taskId&&!t.done&&t.supplyBlocked!==true&&
   [t.assignedSubject,t.reviewSubject,t.focusSubject].includes(a))
}
async function Z(given){
 if(!Y||G||checking.current||livePosition.current!==checkedPosition)return;
 if(!protectedTask)return checkAnswer(given);
 if(lostInput||!globalThis.crypto?.randomUUID){setCheckError(true);return;}
 if(submission.current?.active&&submission.current.position===checkedPosition)return;
 // Capture the editor, structured inputs and id before reading storage.
 // Every retry uses this captured value or the earlier input from a peer.
 if(firstInput.current?.position!==checkedPosition){
   firstInput.current=savedInput??{position:checkedPosition,
     id:(Y._dailyCorrection===true&&!Y._repair&&!recoveryDate(location.search)?
       'v3-daily-correction:'+sessionPlanDay+':'+(journeyTaskId||c)+':':'')+crypto.randomUUID(),
     given:given??fe(),N:typeof given==='string'?given:N,F:{...F},R,H:[...H],oe:[...oe]};
 }
 checking.current=checkedPosition;
 globalThis.__sgPulse?.('submit'); setCheckingAnswer(true);setCheckError(false);
 try{
   const drafts=globalThis.LuxPracticeDrafts;
   const previous=submission.current?.position===checkedPosition?submission.current:null;
   if(!previous?.envelope){
     markVocab(inputMarker);
     const snapshot={base:A,rr,j,N,F,R,H,oe,G:null,q,ce:false,sessionLog,J,reviewHistory,
       rewardStartXP,href:location.pathname+location.search,title:e,daily:true,
       dailyTaskId:journeyTaskId||c,planDate:sessionPlanDay};
 globalThis.__sgPulse?.('input');     firstInput.current=await drafts.stageInput(draftKey,snapshot,firstInput.current);
   }
   if(livePosition.current!==checkedPosition||checking.current!==checkedPosition)return;
 globalThis.__sgPulse?.('peer');   if(!samePracticeWindow()||!await globalThis.__luxPrimaryProgressCodec.verifyPracticePeer(o.getState(),openedOn)){
     setCheckError(true);return;
   }
   if(livePosition.current!==checkedPosition||checking.current!==checkedPosition)return;
   if(!samePracticeWindow()){setCheckError(true);return}
 globalThis.__sgPulse?.('mark');   await checkAnswer(firstInput.current.given,firstInput.current);
 }catch(error){globalThis.__sgPulse?.('reject',error);
   if(submission.current?.position===checkedPosition)submission.current.active=false;
   if(livePosition.current===checkedPosition)setCheckError(true);
 }finally{
   checking.current=null;
 globalThis.__sgPulse?.('end');   setCheckingAnswer(false);
 }
}
async function checkAnswer(given,input){if(!Y||G)return;const hold=dailySubmissionReservation({storage:globalThis.localStorage,day:sessionPlanDay,taskId:journeyTaskId||c,state:o.getState(),question:Y,recovery:!!recoveryDate(location.search)});if(!hold.allowed){setReservationNotice(hold.reason);return}setReservationNotice(null);if(Y.answer?.practiceFeedbackOnly){const response=given??fe(),result=B(Y,response,a,{});K({reviewOnly:true,practiceFeedback:result.ok,given:response,model:result.model||L(Y),errorKind:"review",score:0,total:0});return}if(Y.answer?.reviewOnly){K({reviewOnly:true,given:given??fe(),model:Y.answer.modelAnswer||L(Y),errorKind:"review",total:0,score:0});return}const pending=submission.current?.position===checkedPosition?submission.current:null,savedInput=pending?.envelope?.snapshot??input;let t=pending?.envelope?pending.given:(given??fe()),n=B(Y,t,a,{pairs:Y.format==="sorting"&&!Y.stimulus?.categories?undefined:(savedInput?.F||F),tiles:savedInput?.H||H,order:Y.format===`sequence`?(savedInput?.N??N).split(/\s+/).filter(Boolean):void 0}),r=Y.status===`preview`&&(O[Y.id]??0)===0,ai=v(Y),skillEvidence=Y._repair&&Y._repairSourceSkills?.length?Y._repairSourceSkills:Y.skills||[];
const feedback={ok:n.ok,given:t||`(blank)`,errorKind:n.errorKind,model:n.model||L(Y),accentOnly:n.accentOnly,score:n.score,total:n.total,missing:n.missing??[],extras:n.extras??[],pointResults:n.pointResults,pairs:{...(savedInput?.F||F)}};
const markRow={questionId:Y.id,repairOf:Y._repairOf||null,skills:[...skillEvidence],correct:!!n.ok,depth:Y._sessionDepth||2,targetDepth:Y._sessionTargetDepth||Y._sessionCalibratedLevel||2,repair:!!Y._repair,formal:Y.formal!==!1,errorKind:n.errorKind};
const position=JSON.stringify([draftKey,j,Y.id]);
if(!globalThis.crypto?.randomUUID){setCheckError(true);return}
if(submission.current?.position===position&&submission.current.active)return;
const previous=submission.current?.position===position?submission.current:null;
 let pendingRepair=previous?.envelope?.snapshot?.pendingRepair??null;
 if(!previous?.envelope&&!n.ok&&!Y._repair&&!Y._dailyCorrection&&Y.formal!==false&&
     rr.length<repairCap&&!rr.some(item=>item._repairOf===Y.id)){
   const repair=selectTransferQuestion(Y,[...repairSeed,...k],[...A,...rr].map(item=>item.id));
   if(repair){
     const index=A.findIndex(item=>item.id===Y.id);
     pendingRepair={...repair,_repair:true,_repairOf:Y.id,_repairVariant:true,
       _repairAfterBaseIndex:Math.min(A.length-1,Math.max(0,index+2)),_repairSourceSkills:Y.skills||[]};
   }
 }
const correction=Y._dailyCorrection===true&&!Y._repair&&!recoveryDate(location.search)&&sessionPlanDay===dayKey();
const attemptId=previous?.id||input?.id||(correction?'v3-daily-correction:'+sessionPlanDay+':'+(journeyTaskId||c)+':':'')+crypto.randomUUID();
const admissionMeta={attemptId,topicId:Y.topicId||g,topicTitle:Y.topic,previewFirst:r,errorKind:n.errorKind,format:Y.format,skills:skillEvidence,cognitiveDepth:Y._sessionDepth||2,formal:Y.formal!==!1,repair:!!Y._repair,repairOf:Y._repairOf||null,excludeGeneralDaily:!!Y._dailyYear8||!!Y._dailyVocab,yearOverride:Y._dailyYear9?9:sessionYear,dailyVocab:Y._dailyVocab||null,vocabConcept:Y._vocabConcept||Y.conceptId||null,progressionTask:journeyTaskId||c,progressionMode:resumeMode,recoveryFor:recoveryDate(location.search)||(()=>{
  try{return recoveryDate(new URL(saved?.href||"",location.origin).search)}catch{return null}
 })(),recoveryTaskId:journeyTaskId||c};
 const admissionSignature=[Y.id,a,!!n.ok,t,sessionPlanDay,journeyTaskId||c]
 markRow.attemptId=attemptId;markRow.awardRequired=true;markRow.subject=a;submission.current={position,id:attemptId,active:true,given:t,envelope:previous?.envelope};
const drafts=globalThis.LuxPracticeDrafts;
if(drafts?.protectedDailyKey?.(draftKey)){
 const nextLog=[...sessionLog,markRow];
 const snapshot={base:A,rr,j,N:savedInput?.N??(typeof given==="string"?given:N),F:savedInput?.F??F,R:savedInput?.R??R,H:savedInput?.H??H,oe:savedInput?.oe??oe,G:feedback,q:q+(n.ok&&!Y._repair&&Y.formal!==false?1:0),ce:false,sessionLog:nextLog,J,reviewHistory,rewardStartXP,href:location.pathname+location.search,title:e,daily:true,dailyTaskId:journeyTaskId||c,planDate:sessionPlanDay,...(pendingRepair?{pendingRepair}:{})};
 const receipt={schema:2,awardRequired:true,attemptId,at:new Date().toISOString(),day:sessionPlanDay,task:journeyTaskId||c,dailyTaskId:journeyTaskId||c,year:Number(Y._dailyYear9?9:sessionYear),topicId:Y.topicId||g,format:Y.format,mode:resumeMode,masteryTarget:o.getState().daily?.find(t=>t.id===(journeyTaskId||c))?.target,dailyVocab:Y._dailyVocab||null,vocabConcept:Y._vocabConcept||Y.conceptId||null,recoveryFor:recoveryDate(location.search)||null,questionId:Y.id,subject:a,slot:j,correct:!!n.ok,formal:markRow.formal,repair:markRow.repair};
 // Stored in the same immutable checked answer, never a second commit.
 receipt.awardIntent={version:1,id:'attempt:'+attemptId,day:receipt.day,task:receipt.dailyTaskId,
  signature:admissionSignature,meta:admissionMeta,at:receipt.at,originDate:receipt.recoveryFor||receipt.day,
  bump:n.ok&&c&&!Y._repair&&c!=='study-session'&&!['y8-practise','y8-mastery','french-vocab','latin-vocab'].includes(c)?c:null}
 const envelope=submission.current.envelope??={snapshot,receipt};

 const savePinned=()=>livePosition.current===position&&samePracticeWindow()?
    drafts.checkpoint(draftKey,envelope.snapshot,envelope.receipt):false
 globalThis.__sgPulse?.('checkpoint'); const ok=await (navigator.locks?.request?navigator.locks.request('sg-checked-v2:'+position,{signal:AbortSignal.timeout(2200)},savePinned):Promise.resolve(savePinned())).catch(()=>false)
 if(livePosition.current!==position)return;
 if(!ok){globalThis.__sgPulse?.('reject');submission.current.active=false;setCheckError(true);return}
 globalThis.__sgPulse?.('checked'); if(inputMarker)clearVocab(inputMarker);
 setDraftError(false);
}
const project=()=>globalThis.__luxPrimaryProgressCodec.publishAward('attempt:'+attemptId,[Y.id,a,!!n.ok,t,sessionPlanDay,journeyTaskId||c],o,()=>o.persist.batch(()=>{window.dispatchEvent(new CustomEvent("scholar:question-answered",{detail:{subject:a,year:sessionYear,questionId:Y.id||"",topicId:Y.topicId||g||"",topic:Y.topic||Y.topicId||g||"",question:Y.prompt||"",stimulus:Y.stimulus?.text||Y.stimulus?.masked||"",studentAnswer:t||"(blank)",officialAnswer:n.model||L(Y),staticExplanation:[ai.short,...(ai.steps||[]).slice(0,3),ai.remember].filter(Boolean).join("\n"),correct:n.ok,skills:skillEvidence,errorKind:n.errorKind,format:Y.format||"",cognitiveDepth:Y._sessionDepth||2,dailyVocab:Y._dailyVocab||null}})),n.ok&&!Y._repair&&Y.formal!==!1&&se(e=>e+1),!Y._repair&&Y.formal!==!1&&ue(e=>({...e,[n.errorKind]:(e[n.errorKind]??0)+1})),(()=>{try{
 if(n.ok&&!Y._repair&&Y.formal!==false&&a==='biology'&&
    (journeyTaskId||c)==='year9-light'&&!recoveryDate(location.search)&&
    sessionPlanDay===dayKey()){
   const savedAnswer=saveVerifiedBiologyAnswerSync(o.getState(),{
     day:sessionPlanDay,taskId:journeyTaskId||c,subject:a,year:sessionYear,
     mode:resumeMode,questions:[Y],
     answers:[{questionId:Y.id,correct:true,formal:true,repair:false}]
   });
   if(savedAnswer){
     // The attempt journal also remembers correct IDs; it MUST NOT run first,
     // otherwise the finished-session verifier mistakes these new answers for
     // credits already included in the existing 12/15.
     const creditState=o.getState(),credit=reconcileDailySession(creditState,{
       day:sessionPlanDay,taskId:journeyTaskId||c,subject:a,year:sessionYear,
       mode:resumeMode,questions:[Y],
       answers:[{questionId:Y.id,correct:true,formal:true,repair:false}]
     });
     if(credit.changed)publishProgress(o,creditState,{daily:credit.daily,
       ...(credit.dailyLog?{dailyLog:credit.dailyLog}:{})});
   }else console.warn('Biology answer storage not verified on this device');
 }
}catch(err){console.warn('Biology immediate answer receipt failed',err)}})(),x(Y.id,n.ok,a,admissionMeta),n.ok&&c&&!Y._repair&&c!==`study-session`&&![`y8-practise`,`y8-mastery`,`french-vocab`,`latin-vocab`].includes(c)&&E(c,1),_&&(n.ok?ee:h)()}));
 if(livePosition.current===position){
 globalThis.__sgPulse?.('compute');   try{await project();globalThis.__sgPulse?.("feedback")}catch(err){globalThis.__sgPulse?.("reject",err);submission.current.active=false;setCheckError(true);return}
   if(livePosition.current===position){
     if(pendingRepair)setRr(items=>items.some(item=>item._repairOf===Y.id)?items:[...items,pendingRepair]);
     K(feedback);setSessionLog(rows=>rows.some(x=>x.attemptId===attemptId)?rows:[...rows,markRow]);
   }
 }
 }(0,w.useEffect)(()=>{let resumeURL=new URL(location.href);resumeURL.pathname=`/study/${a}/practise`;resumeURL.searchParams.set("year",String(sessionYear));resumeURL.searchParams.set("mode",resumeMode||resumeURL.searchParams.get("mode")||"standard");if(g)resumeURL.searchParams.set("topic",g);let isDaily=!!journeyTaskId||!!c, data={base:A,rr,j,N,F,R,H,oe,G,q,ce,sessionLog,J,reviewHistory,rewardStartXP,href:resumeURL.pathname+resumeURL.search,title:e,daily:isDaily,dailyTaskId:journeyTaskId||c,planDate:isDaily?sessionPlanDay:null},persist=()=>{if(discardDraft.current||(ce&&finishFailure))return;Promise.resolve(globalThis.LuxPracticeDrafts.save(draftKey,data,{background:true})).then(ok=>{if(discardDraft.current||ok===null||globalThis.LuxPracticeDrafts?.protectedDailyKey?.(draftKey)&&G)return;setDraftError(!ok);if(ok&&legacyKey!==draftKey&&saved===legacySaved)void globalThis.LuxPracticeDrafts.clear(legacyKey)}).catch(()=>setDraftError(true));};persist();window.addEventListener("pagehide",persist);return()=>window.removeEventListener("pagehide",persist)},[A,rr,j,N,F,R,H,oe,G,q,ce,sessionLog,J,draftKey,e,journeyTaskId,c,resumeMode,sessionYear,g,finishFailure]);async function pe(){window.dispatchEvent(new Event("scholar:question-clear"));if(j+1>=X){
  // The result card must reconcile actual checked answers with the missed
  // date, even if an older per-question Recovery route failed to persist.
  const recoverOnFinish=recoveryDate(location.search)||(/^\d{4}-\d{2}-\d{2}$/.test(sessionPlanDay||"")&&sessionPlanDay!==dayKey()?sessionPlanDay:null);
  const taskOnFinish=journeyTaskId||c||new URLSearchParams(location.search).get("task");
  if(recoverOnFinish&&taskOnFinish){
    try{
      const topics=new Map(sessionItems.map(q=>[q.id,q.topicId||g]));
      const answers=sessionLog.map(answer=>({...answer,topicId:topics.get(answer.questionId)||g}));
      const recoveryState=o.getState();
      const assignment=recoveryState.dailyLog?.[recoverOnFinish]?.tasks?.find(task=>task.id===taskOnFinish);
      const baseline=recoveryState.recoveryTaskByDay?.[recoverOnFinish]?.[taskOnFinish]?.originalCount;
      globalThis.LuxRecoveryReceipt?.commitRecoverySession?.({
        today:dayKey(),date:recoverOnFinish,taskId:taskOnFinish,subject:a,year:sessionYear,topicId:g,answers,assignment,baseline
      });
      globalThis.LuxRecoveryCommitCompletedSession?.({
        date:recoverOnFinish,taskId:taskOnFinish,subject:a,year:sessionYear,answers
      });
    }catch(err){console.warn("Recovery completion reconciliation skipped",err)}
  }
  // Quiz XP and a 100% toast are NOT proof the assigned Home task was counted.
  // Reconcile only the exact same-day, locked assignment from marked answers.
  let dailyReceiptNote="",receiptSaved=false;
  const end=performance.now()+6500;
  const bounded=work=>withSaveDeadline(work,Math.max(0,end-performance.now()),'Daily result verification timed out.');
  const finishPending=()=>{
    discardDraft.current=false;
    setFinishFailure('Answers saved. Daily credit could not be verified. Return to Daily Tasks to reconcile.');
    le(true);
  };
  if(!recoverOnFinish && supportsCompletedDailyReceipt(taskOnFinish) && sessionPlanDay===dayKey()){
    const source={
      day:sessionPlanDay,taskId:taskOnFinish,subject:a,year:sessionYear,
      mode:resumeMode,questions:A,answers:sessionLog
    };
    // A first answer and a completed sitting are separate facts. Publish
    // final Daily credit only after its dated receipt has been saved.
    receiptSaved=await bounded(saveCompletedDailyReceipt(o.getState(),source)).catch(()=>false);
    if(!receiptSaved){finishPending();return;}
    const receiptState=o.getState(),receipt=reconcileDailySession(receiptState,{
      ...source,
      priorReceipt:readDailyRetryReceiptSync({day:sessionPlanDay,
        taskId:taskOnFinish,subject:a,year:sessionYear,topicId:new URLSearchParams(location.search).get('topic')||g,mode:resumeMode})
    });
    if(receipt.changed)publishProgress(o,receiptState,{daily:receipt.daily,
      ...(receipt.dailyLog?{dailyLog:receipt.dailyLog}:{})});
    if(receipt.target){
      const current=o.getState().daily?.find(t=>t.id===taskOnFinish);
      const counted=Math.min(Number(current?.target)||receipt.target,Number(current?.progress)||0);
      const saved=globalThis.LuxMissionCompleteV2?.readSaved(localStorage)||
        JSON.parse(localStorage.getItem('lux-scholar-garden-v1')||'null')?.state;
      const readBack=saved?.today===sessionPlanDay&&saved.daily?.find(t=>
        t.id===taskOnFinish&&t.planDate===sessionPlanDay&&t.assignedSubject===a&&
        t.assignedTopic===current?.assignedTopic&&Number(t.target)===Number(current?.target));
      if(!readBack||Number(readBack.progress)<counted){finishPending();return;}
      dailyReceiptNote=counted>=receipt.target?` · Daily task ${receipt.target}/${receipt.target} counted`:
        ` · Daily task ${counted}/${receipt.target}; please check Home`;
    }
  }
  // A section is not the entire Daily assignment. Commit checked answers, then
  // automatically continue the same locked task while its target is unfinished.
  // Never turn a 3/3 sitting into an artificial 30/30 completion.
  const pendingDaily=(journeyTaskId||c)&&!recoverOnFinish&&sessionPlanDay===dayKey()
    ?o.getState().daily?.find(t=>t.id===(journeyTaskId||c)&&t.planDate===sessionPlanDay)
    :null;
  if(pendingDaily&&Number(pendingDaily.progress)<Number(pendingDaily.target)&&pendingDaily.href){
    try{
      // A 5+5 language assignment has no single assignedSubject. Its dated
      // formal-answer journal verifies each language independently.
      let splitSaved=false;
      const part=pendingDaily.languageSplit?.[a];
      if(pendingDaily.id==='languages-standard'&&part){
        const saved=globalThis.LuxMissionCompleteV2?.readSaved(localStorage);
        const savedPart=saved?.daily?.find(t=>t.id===pendingDaily.id&&t.planDate===sessionPlanDay)?.languageSplit?.[a];
        if(saved?.today===sessionPlanDay&&savedPart?.topicId===part.topicId&&
           part.approvedQuestionIds.every(id=>savedPart.approvedQuestionIds?.includes(id))){
          const recorded=languageEvidence(saved,sessionPlanDay);
          const live=languageEvidence(o.getState(),sessionPlanDay);
          splitSaved=recorded[a].attempts===part.target&&recorded[a].correct===live[a].correct;
        }
      }
      // Vocab has no completed-session receipt adapter: its journal and
      // split-concept ledger are authoritative. Verify the saved marks before
      // releasing the old draft, rather than trapping every imperfect round.
      if(pendingDaily.id===a+'-vocab'&&['french','latin'].includes(a)){
        const saved=globalThis.LuxMissionCompleteV2?.readSaved(localStorage)||
          JSON.parse(localStorage.getItem('lux-scholar-garden-v1')||'null')?.state;
        const rows=(saved?.formalAttemptLog||[]).filter(x=>x.day===sessionPlanDay&&x.dailyTaskId===pendingDaily.id&&x.subject===a&&x.formal===true&&!x.repair&&!x.recoveryFor);
        const answers=sessionLog.filter(x=>x.formal!==false&&!x.repair);
        splitSaved=saved?.today===sessionPlanDay&&answers.length>0&&answers.every(x=>rows.some(y=>y.questionId===x.questionId&&y.correct===x.correct))&&
          dailyVocabTotal(saved,a,sessionPlanDay).progress===dailyVocabTotal(o.getState(),a,sessionPlanDay).progress;
      }
      if(!splitSaved&&!receiptSaved)throw Error('Daily receipt could not be verified; keep the current draft');
      const refreshed=o.getState().daily?.find(t=>t.id===pendingDaily.id&&t.planDate===sessionPlanDay);
      if(refreshed&&Number(refreshed.progress)<Number(refreshed.target)){
        discardDraft.current=true;
        const cleared=await bounded(globalThis.LuxPracticeDrafts.clear(draftKey));
        if(cleared){
          const href=new URL(refreshed.href,location.origin);
          const priorRound=Number(new URLSearchParams(location.search).get("redo"))||0;
          const round=String(Math.max(Date.now(),priorRound+1));
          href.searchParams.set("redo",round);
          if(pendingDaily.id===a+'-vocab'){
            if(!practiceRouter||href.origin!==location.origin)throw Error('Vocabulary route unavailable');
            await practiceRouter.navigate({href:href.pathname+href.search,replace:true});
            if(new URLSearchParams(location.search).get('redo')!==round)throw Error('Vocabulary continuation did not open');
          }else window.location.assign(href.pathname+href.search);
          return;
        }
        discardDraft.current=false;
        throw Error("Draft release not verified");
      }
    }catch(err){
      console.warn("Daily continuation could not be saved safely",err);
      finishPending();return;
    }
  }
  let score=calculateSessionScore(sessionLog,formalCount),t=score.percentage;
  const ids=sessionLog.map(row=>row.attemptId)
  if(!ids.length||ids.some(id=>!id)||new Set(ids).size!==ids.length){finishPending();return}
  const finishId=JSON.stringify([recoverOnFinish||sessionPlanDay,taskOnFinish,a,ids.slice().sort()])
  try{
   await globalThis.__luxPrimaryProgressCodec.publishAward('finish:'+finishId,[t,formalCount],o,()=>{
    if(t>=80)D('quiz_complete_80',{subject:a,detail:e})
    if(t>=90)D('quiz_bonus_90',{subject:a,detail:e})
   })
  }catch{finishPending();return}
  le(!0);_&&te(),u("Session reviewed",{description:`${score.firstPassCorrect} / ${formalCount} first-pass · ${score.repairedCorrect?`+ ${score.repairPoints.toFixed(1)} repair credit · `:``}${t}% · Scholar XP updated.${dailyReceiptNote}`});return}
 // A checked Daily answer and its next cursor must be durable before
 // revealing the next question: an immediate Home navigation otherwise
 // aborts the asynchronous protected IndexedDB draft write.
 const resumeURL=new URL(location.href);
 if((journeyTaskId||c)&&resumeURL.searchParams.get("daily")==="1"&&resumeURL.searchParams.get("locked")==="1"&&sessionPlanDay>="2026-12-06"){
   resumeURL.pathname="/study/"+a+"/practise";
   resumeURL.searchParams.set("year",String(sessionYear));
   resumeURL.searchParams.set("mode",resumeMode||resumeURL.searchParams.get("mode")||"standard");
   if(g)resumeURL.searchParams.set("topic",g);
   const nextPosition={base:A,rr,j:j+1,N:"",F:{},R:null,H:[],oe:[],G:null,q,ce:false,sessionLog,J,reviewHistory,rewardStartXP,href:resumeURL.pathname+resumeURL.search,title:e,daily:true,dailyTaskId:journeyTaskId||c,planDate:sessionPlanDay};
   const drafts=globalThis.LuxPracticeDrafts;
   let savedNext=false;
   if(drafts.protectedDailyKey?.(draftKey)){
     globalThis.__sgPulse?.('cursorStart');
     savedNext=await drafts.checkpoint(draftKey,nextPosition,null,true);
     globalThis.__sgPulse?.(savedNext?'cursorOK':'cursorBlocked');
     if(savedNext)void drafts.save(draftKey,nextPosition).catch(()=>{});
   }else savedNext=await drafts.save(draftKey,nextPosition);
   if(!savedNext){setAdvanceError(true);return;}
   setDraftError(false);
 }
 M(e=>e+1),P(``),I({}),z(null),U([]),W([]),K(null)}
 if(resumeGate!=='ready')return (0,T.jsx)('p',{role:'alert',children:resumeGate==='checking'?'Verifying original answer…':'First answer saved. Reward reconciliation required. Do not answer again or clear storage.'})
  const exitWay=globalThis.GardenWay?.current();
 if(!Y)return(0,T.jsxs)(C,{className:`p-6`,children:[(0,T.jsx)(`p`,{children:[`due`,`retention`].includes(resumeMode)?`Nothing is due right now.`:`This topic needs more unused questions before this set can be completed. Your progress is saved.`}),(0,T.jsx)(S,{asChild:!0,className:`mt-4`,children:(0,T.jsx)(r,{...m(f),children:`Back`})})]});if(ce){let score=calculateSessionScore(sessionLog,formalCount),coach=buildSessionCoach(sessionLog,o.getState?.().skillStats||{}),daily=(()=>{try{return globalThis.LuxJourney?.completion?.(o.getState(),location.href,journeyTaskId||c)||null}catch(err){console.warn('Practice result daily summary unavailable',err);return null}})();
  const vocabTaskId=journeyTaskId||c;
  const vocabProgress=!recoveryDate(location.search)&&sessionPlanDay===dayKey()&&
    (a==="french"||a==="latin")&&vocabTaskId===a+"-vocab"
    ?dailyVocabTotal(o.getState(),a,sessionPlanDay):null;
  return(0,T.jsx)(C,{className:"p-6 sm:p-8",children:(0,T.jsx)(SessionResult,{vocabProgress,xpEarned:Math.max(0,(Number(o.getState().xp)||0)-rewardStartXP),score,formalCount,coach,errors:J,gains:sessionGains(sessionItems,sessionLog,reviewHistory),daily:finishFailure?(0,T.jsx)(`p`,{role:`alert`,className:`rounded-lg bg-blush p-3 text-danger`,children:finishFailure}):recoveryDate(location.search)?(0,T.jsx)(RecoveryProgress,{subject:a,date:recoveryDate(location.search)}):daily?(0,T.jsx)(DailyNext,{taskId:journeyTaskId||c,planDate:sessionPlanDay}):null,backHref:f,nextHref:(()=>{const task=o.getState().daily?.find(t=>t.id===(journeyTaskId||c)&&t.planDate===sessionPlanDay);return task&&Number(task.progress)<Number(task.target)&&task.href?task.href:"/study/"+a+"/practise?mode="+(coach.next?.kind==="repair"?"weak":"standard")})(),onAgain:async()=>{if(finishFailure){window.location.assign('/');return;}const task=o.getState().daily?.find(t=>t.id===(journeyTaskId||c)&&t.planDate===sessionPlanDay);const pending=task&&Number(task.progress)<Number(task.target)&&task.href&&!recoveryDate(location.search);if(pending){try{await saveCompletedDailyReceipt(o.getState(),{day:sessionPlanDay,taskId:journeyTaskId||c,subject:a,year:sessionYear,mode:resumeMode,questions:A,answers:sessionLog});await restoreCompletedDailyReceipts(o)}catch(err){console.warn("Daily retry receipt",err)}}discardDraft.current=true;const cleared=await globalThis.LuxPracticeDrafts.clear(draftKey);if(!cleared){discardDraft.current=false;setFinishFailure('Could not safely clear the old practice draft. Your answer history is kept; check storage and try again.');return}window.location.assign(pending?task.href+(task.href.includes("?")?"&":"?")+"redo="+Date.now():recoveryDate(location.search)?recoveryReplay(location.href):luxRedoPracticeURL())}})})}let Q=v(Y),correction=G&&!G.reviewOnly?buildCorrection(Y,G,a):null,transferPending=rr.some(q=>q._repairOf===Y.id),whyLines=[Q.short,...Q.steps.slice(0,3),Q.remember].filter((e,t,n)=>{if(!e)return!1;let r=String(e).trim().toLowerCase();return n.findIndex(e=>String(e||"").trim().toLowerCase()===r)===t}),me=Y.format===`mc_single`&&de.length>1,he=Y.stimulus.audioText,$=Y.stimulus.tiles??[],longAnswer=Y.format===`extended_response`||Y.format===`practical_design`||Y.format===`mark_points`,wordCount=N.trim()?N.trim().split(/\s+/).length:0;return(0,T.jsxs)(`div`,{className:`space-y-4`,"data-question-id":Y.id,"data-question-format":Y.format,children:[resumeNotice&&!journeyTaskId&&!c&&!recoveryDate(location.search)?(0,T.jsxs)("div",{role:"status",className:"rounded-xl bg-sage p-4",children:[(0,T.jsx)("p",{children:`Resumed saved practice · question ${j+1} of ${X}. Your answer and checked feedback are preserved.`}),(0,T.jsx)("button",{type:"button",className:"mt-2 min-h-11 underline",onClick:()=>setResumeNotice(false),children:"Continue practice"}),(0,T.jsx)("button",{type:"button",className:"ml-4 min-h-11 underline",onClick:async()=>{if(await globalThis.LuxPracticeDrafts.clear(draftKey)){discardDraft.current=true;window.location.reload();}else setDraftError(true)},children:"Start a fresh set"})]}):null,checkingAnswer&&!G?(0,T.jsx)("p",{role:"status",children:"Saving answer…"}):null,advanceError&&G?(0,T.jsx)("p",{role:"alert",children:"Your checked answer is saved. Your next place could not be verified. Keep this page open and tap Next question again."}):lostInput?(0,T.jsx)("div",{role:"alert",children:pendingBlocked}):checkError&&inputMarker&&firstInput.current?.position===checkedPosition?(0,T.jsxs)("div",{role:"alert",children:[(globalThis.__sgPulse?.code?.()||"")+" · Save not verified. "+pendingWarning,(0,T.jsx)("button",{type:"button",className:"btn-primary",onClick:()=>void Z(),children:"Retry saving original answer"})]}):(draftError||checkError)?(0,T.jsxs)("div",{role:"alert",children:[(globalThis.__sgPulse?.code?.()||"")+" · Save not verified. No new credit confirmed. Check other tabs first. If another tab saved this question, reopen Daily Tasks. Otherwise check storage and retry here.",(0,T.jsx)("button",{type:"button",className:"btn-primary",onClick:()=>location.reload(),children:"Reload saved work"})]}):null,reservationNotice?(0,T.jsxs)("div",{role:"alert",className:"rounded-lg bg-blush p-3 text-danger",children:[(0,T.jsx)("p",{children:reservationNotice==='reserved-for-recovery'?"This question is now reserved for a missed day's Recovery. It has not been marked or credited. Your earlier checked work is retained.":reservationNotice==='reserved-for-daily'?"This question belongs to another Daily assignment. It has not been marked or credited.":reservationNotice==='reservation-unavailable'?"The current Recovery reservations could not be verified. Nothing was marked. Your earlier checked work is retained.":"No verified replacement is available for this saved slot. Your earlier checked work is retained. Return to Daily Tasks; do not clear your learning record."}),['reserved-for-recovery','reserved-for-daily'].includes(reservationNotice)?(0,T.jsx)("button",{type:"button",className:"block min-h-11 underline",onClick:replaceHeldQuestion,children:"Replace unchecked question (if available)"}):null,(0,T.jsx)("a",{href:"/",className:"underline",children:"Return to Daily Tasks"})]}):null,(0,T.jsxs)(`div`,{className:'sg-question-head',children:[
   exitWay&&!checkingAnswer&&!finishBusy&&!checkError&&!lostInput&&!draftError?
     (0,T.jsx)('a',{href:exitWay.href,className:'sg-way',children:'← '+exitWay.label}):null,
   (0,T.jsx)(`p`,{className:`text-xs font-semibold tracking-[0.18em] text-navy uppercase`,children:t}),(0,T.jsx)(`h1`,{className:`font-display text-3xl font-semibold`,children:e}),(0,T.jsxs)(`p`,{className:`mt-1 text-sm text-muted tabular-nums`,children:[`Question `,j+1,` / `,X,Y._repair?` · spaced repair`:``,Y._sessionDepth?` · ${["","Recognition","Recall","Application","Explanation"][Y._sessionDepth]||"Challenge"}`:``,Y.status===`preview`?` · first look`:``,Y.difficulty?` · Difficulty ${Y.difficulty}`:``]}),(0,T.jsx)(`p`,{className:`mt-2 rounded-lg bg-sage/40 px-3 py-2 text-xs text-navy`,children:(()=>{const why=questionReason(Y,Y._previousSeen||0);return `${why.label} · ${why.detail}`})()}),(0,T.jsx)(i,{className:`mt-3`,value:(j+ +!!G)/X*100})]}),(0,T.jsx)(ReviewProgress,{question:Y,previous:reviewHistory[Y._repairOf||Y.id],current:liveReviews?.[Y._repairOf||Y.id],checked:G,today:dayKey()}),(0,T.jsxs)(C,{className:`p-5 sm:p-6`,children:[(()=>{let label=String(Y.task?.label||"").trim(),prompt=String(Y.prompt||"").trim(),stimulus=String(Y.stimulus?.text||"").trim(),mc=Y.format===`mc_single`||Array.isArray(Y.options)&&Y.options.length>1;if(label&&prompt.toLowerCase().startsWith(label.toLowerCase()))prompt=prompt.slice(label.length).replace(/^[\s—–:-]+/,"").trim();if(mc){prompt=prompt.replace(/^write\b/i,"Choose");stimulus=stimulus.replace(/^write\b/i,"Choose");label=label?`Choose the answer`:``}if(stimulus&&stimulus.replace(/\s+/g,' ').toLowerCase()===prompt.replace(/\s+/g,' ').toLowerCase())stimulus="";if(stimulus&&/matches this description\?$/i.test(prompt)&&Y.stimulus?.role!==`passage`){prompt+=`\n“${stimulus}”`;stimulus=""}if(Y._dailyVocab){const collapse=v=>{const parts=v.split(/\s+/),mid=parts.length/2;return Number.isInteger(mid)&&mid>0&&parts.slice(0,mid).join(' ').toLowerCase()===parts.slice(mid).join(' ').toLowerCase()?parts.slice(0,mid).join(' '):v};prompt=collapse(prompt);stimulus=collapse(stimulus);if(stimulus&&stimulus.toLowerCase()===prompt.toLowerCase())stimulus="";}return[(label?(0,T.jsx)(`p`,{className:`text-[11px] font-semibold tracking-[0.16em] text-navy uppercase`,children:label}):null),(Y.stimulus?.role===`passage`&&stimulus?(0,T.jsx)(`p`,{className:`mt-2 whitespace-pre-line rounded-lg bg-sage/60 px-3 py-2 text-sm leading-relaxed`,children:stimulus}):null),(0,T.jsx)(`p`,{className:`mt-1 font-display text-2xl font-semibold leading-snug`,children:prompt}),(Y.stimulus?.image?(0,T.jsx)(`img`,{src:Y.stimulus.image,alt:Y.stimulus.imageAlt||`Scientific figure for this question`,className:`mt-3 max-h-[28rem] w-full rounded-lg object-contain`}):null),(Y.stimulus?.image?(0,T.jsx)(`a`,{href:Y.stimulus.image,target:`_blank`,rel:`noopener noreferrer`,className:`mt-2 inline-block text-sm underline`,children:`Open full-size figure`}):null),(Y.stimulus?.role===`passage`?null:stimulus?(0,T.jsx)(`p`,{className:`mt-2 rounded-lg bg-sage/60 px-3 py-2 text-sm`,children:stimulus}):null)]})(),Y.stimulus.masked?(0,T.jsx)(`p`,{className:`mt-2 font-display text-3xl tracking-[0.2em]`,children:Y.stimulus.masked}):null,he?(0,T.jsxs)(S,{type:`button`,variant:`secondary`,className:`mt-3`,onClick:()=>b(he,Y.stimulus.audioLanguage||(a===`latin`?`la`:`fr-FR`)),children:[(0,T.jsx)(ne,{className:`mr-2 size-4`}),` Listen`]}):null,longAnswer&&Y.answer.requiredGroups?.length?(0,T.jsxs)(`div`,{className:`mt-4 rounded-xl bg-sage/50 p-3`,children:[(0,T.jsx)(`p`,{className:`text-[11px] font-semibold tracking-[0.16em] text-navy uppercase`,children:`Coverage checklist`}),(0,T.jsx)(`div`,{className:`mt-2 flex flex-wrap gap-2`,children:Y.answer.requiredGroups.map(e=>(0,T.jsx)(`span`,{className:`rounded-full bg-card px-2.5 py-1 text-xs text-muted ring-1 ring-line`,children:e.label},e.label))})]}):null,me?(0,T.jsx)(`div`,{className:`mt-5 grid gap-2`,children:de.map(e=>{let t=G?.given===e,n=G&&B(Y,e,a).ok;return(0,T.jsx)(`button`,{type:`button`,disabled:!!G,onClick:()=>Z(e),className:`min-h-12 rounded-lg border px-4 py-3 text-left text-sm ${G&&n?`border-good bg-sage-2`:t&&G&&!G.ok?`border-danger bg-danger/10`:`border-line bg-card hover:bg-sage`}`,children:e},e)})}):Y.format===`word_tiles`&&$.length?(0,T.jsxs)(`div`,{className:`mt-5 space-y-3`,children:[(0,T.jsx)(`div`,{className:`flex min-h-12 flex-wrap gap-2 rounded-lg bg-sage/50 p-3`,children:H.length?H.map((e,t)=>(0,T.jsx)(`button`,{type:`button`,disabled:!!G,className:`rounded-md bg-card px-2 py-1 text-sm ring-1 ring-line`,onClick:()=>{U(e=>e.filter((e,n)=>n!==t)),W(t=>{let n=[...t],r=$.findIndex((t,r)=>t===e&&n[r]);return r>=0&&(n[r]=!1),n})},children:e},`${e}-${t}`)):(0,T.jsx)(`span`,{className:`text-sm text-muted`,children:`Tap tiles to build the answer`})}),(0,T.jsx)(`div`,{className:`flex flex-wrap gap-2`,children:$.map((e,t)=>(0,T.jsx)(`button`,{type:`button`,disabled:!!G||oe[t],onClick:()=>{U(t=>[...t,e]),W(e=>{let n=[...e];return n[t]=!0,n})},className:`min-h-10 rounded-md bg-navy px-3 text-sm text-card disabled:opacity-30`,children:e},`${e}-${t}`))}),(0,T.jsx)(S,{type:`button`,disabled:!!G||H.length===0,onClick:()=>Z(),children:`Submit`})]}):Y.format===`matching`&&(Y.stimulus.left||Y.answer.pairs)?(0,T.jsx)(ie,{left:Y.stimulus.left??Y.answer.pairs?.map(e=>e.left)??[],right:Y.stimulus.right??Y.answer.pairs?.map(e=>e.right)??[],pairs:F,pickedLeft:R,disabled:!!G,onPick:(e,t)=>{t?(I(n=>({...n,[e]:t})),z(null)):z(e)},onSubmit:()=>Z()}):Y.format===`sorting`&&Y.stimulus.categories?(0,T.jsx)(ae,{items:Y.stimulus.items??[],categories:Y.stimulus.categories,pairs:F,disabled:!!G,onAssign:(e,t)=>I(n=>({...n,[e]:t})),onSubmit:()=>Z()}):Y.format===`diagram_label`?(0,T.jsxs)(`div`,{className:`mt-5 space-y-2`,children:[(Y.stimulus.anchors??Object.keys(Y.answer.labelMap??{})).map(e=>(0,T.jsxs)(`label`,{className:`flex items-center gap-2 text-sm`,children:[(0,T.jsx)(`span`,{className:`w-8 font-medium uppercase`,children:e}),(0,T.jsxs)(`select`,{className:`h-10 flex-1 rounded-md bg-card px-2 ring-1 ring-line`,disabled:!!G,value:F[e]??``,onChange:t=>I(n=>({...n,[e]:t.target.value})),children:[(0,T.jsx)(`option`,{value:``,children:`Label…`}),(Y.stimulus.labels??Y.answer.requiredLabels??[]).map(e=>(0,T.jsx)(`option`,{value:e,children:e},e))]})]},e)),(0,T.jsx)(S,{className:`mt-3`,type:`button`,disabled:!!G,onClick:()=>Z(),children:`Submit labels`})]}):(0,T.jsxs)(`form`,{"data-lux-quiz-submit":"true",ref:nativeCaptureForm,className:`mt-5 flex gap-2 ${longAnswer?`flex-col`:``}`,onSubmit:e=>{e.preventDefault();submitVisibleAnswer(e.currentTarget)},children:[longAnswer?(0,T.jsx)(`textarea`,{defaultValue:N,onInput:e=>P(e.currentTarget.value),placeholder:Y.task.instruction||`Write your answer`,disabled:!!G||checkingAnswer,className:`min-h-44 w-full flex-1 rounded-md bg-card p-3 text-base leading-relaxed ring-1 ring-line`}):(0,T.jsx)(l,{defaultValue:N,onInput:e=>P(e.currentTarget.value),placeholder:Y.task.instruction||`Type the answer`,disabled:!!G||checkingAnswer,autoCapitalize:`off`,autoCorrect:`off`}),longAnswer?(0,T.jsxs)(`p`,{className:`text-xs text-muted tabular-nums`,children:[wordCount,` word`,wordCount===1?``:`s`]}):null,(0,T.jsx)(S,{type:`submit`,onMouseDown:keepEditorForSubmit,onPointerDown:submitTouchStart,onPointerUp:submitTouchEnd,onPointerCancel:()=>{submitTouch.current=null;nativeSubmitTouch.current=null},onTouchStart:nativeSubmitStart,onTouchEnd:nativeSubmitEnd,onTouchCancel:()=>{submitTouch.current=null;nativeSubmitTouch.current=null},onClick:submitClick,style:{touchAction:"manipulation"},disabled:!!G||checkingAnswer,className:longAnswer?`self-start`:void 0,children:Y.answer?.reviewOnly?`Compare my response`:`Submit`})]},checkedPosition),blankNotice&&!G&&!N.trim()?(0,T.jsx)(`p`,{role:`alert`,className:`mt-2 text-sm`,children:`Please enter an answer before submitting.`}):null,G&&(0,T.jsxs)(`div`,{className:`mt-5 space-y-3`,children:[...(G.reviewOnly?[(0,T.jsxs)("section",{className:"rounded-lg bg-sky/70 p-4 space-y-2",children:[(0,T.jsx)("h3",{children:G.practiceFeedback===true?"Correct · practice only":G.practiceFeedback===false?"Compare your answer · practice only":"Practice reflection · ungraded"}),(0,T.jsx)("p",{children:Y.answer?.practiceFeedbackOnly?"Suggested answer":"Compare your response with this example and the criteria below."}),(0,T.jsx)("p",{children:G.model}),(0,T.jsx)("ul",{className:"list-disc pl-5",children:(Y.answer.reviewCriteria||[]).map((c,i)=>(0,T.jsx)("li",{children:c},i))})]})]:[(0,T.jsxs)(`div`,{className:`rounded-lg p-4 ${G.ok?`bg-sage`:`bg-blush`}`,children:[(0,T.jsx)(`p`,{className:`font-display text-2xl font-semibold`,children:G.ok?G.accentOnly?`Correct — watch the accents.`:`Well done!`:`Not quite.`}),G.ok?(0,T.jsx)(`p`,{className:`mt-2 text-sm`,children:compactCorrectFeedback(Y,G,Q,correction)}):null,(0,T.jsxs)(`p`,{className:`mt-1 text-sm`,children:[V(G.errorKind),G.total>1?` · ${G.score}/${G.total} mark points`:``]}),!G.ok&&correction?.reason?(0,T.jsx)(`p`,{className:`mt-2 text-sm`,children:correction.reason}):null,correction?.missing.length?(0,T.jsxs)(`div`,{className:`mt-2 text-sm`,children:[(0,T.jsx)(`p`,{className:`font-medium`,children:`Points still to demonstrate`}),(0,T.jsx)(`ul`,{className:`mt-1 list-disc pl-5`,children:correction.missing.map((point,i)=>(0,T.jsx)(`li`,{children:point},i))})]}):null,correction?.missingWords.length?(0,T.jsxs)(`p`,{className:`mt-2 text-sm`,children:[`Words to compare with your response: `,correction.missingWords.join(` · `),`. This is a comparison with the model, not a separate grammar mark.`]}):null,!G.ok&&correction?.rule?(0,T.jsxs)(`p`,{className:`mt-2 text-sm font-medium`,children:[`Rule to apply — `,correction.rule]}):null,!G.ok&&!transferPending?(0,T.jsx)(`p`,{className:`mt-2 text-xs`,children:`Review the model answer and its explanation before continuing.`}):null,G.missing?.length?(0,T.jsxs)(`p`,{className:`mt-1 text-sm font-medium`,children:[`Missing: `,G.missing.join(`, `)]}):null,G.extras?.length?(0,T.jsxs)(`p`,{className:`mt-1 text-sm`,children:[`Extra item: `,G.extras.join(`, `)]}):null,Y.status===`preview`&&!G.ok?(0,T.jsx)(`p`,{className:`mt-1 text-xs text-muted`,children:`First look — this one did not cost a life.`}):null]}),...(G.ok?[(0,T.jsxs)(`details`,{className:`lux-feedback-detail`,children:[(0,T.jsx)(`summary`,{className:`min-h-11 cursor-pointer py-2 text-sm text-navy`,children:`Answer & explanation`}),(0,T.jsxs)(`div`,{className:`grid gap-3 sm:grid-cols-2`,children:[(0,T.jsxs)(`div`,{className:`rounded-lg bg-sage p-4 text-sm`,children:[(0,T.jsx)(`p`,{className:`text-xs tracking-[0.16em] text-navy uppercase`,children:`Your answer`}),(0,T.jsx)(`p`,{className:`mt-1 font-medium`,children:G.given})]}),(0,T.jsxs)(`div`,{className:`rounded-lg bg-card p-4 text-sm ring-1 ring-line`,children:[(0,T.jsx)(`p`,{className:`text-xs tracking-[0.16em] text-navy uppercase`,children:G.ok?`Suggested answer`:`Correct answer`}),(0,T.jsx)(`p`,{className:`mt-1 font-medium`,children:G.model})]})]}),whyLines.length||!G.ok&&Q.commonError?(0,T.jsxs)(`div`,{className:`rounded-lg bg-sky/70 p-4 text-sm`,children:[(0,T.jsx)(`p`,{className:`text-xs tracking-[0.16em] text-navy uppercase`,children:G.ok?`Why this works`:`Correct reasoning`}),whyLines.map((e,t)=>(0,T.jsxs)(`p`,{className:t===whyLines.length-1&&Q.remember&&e===Q.remember?`mt-2 text-navy`:`mt-1 text-muted`,children:[t===whyLines.length-1&&Q.remember&&e===Q.remember?`Memory cue — `:``,e]},`${t}-${e}`)),!G.ok&&Q.commonError?(0,T.jsxs)(`p`,{className:`mt-2 text-danger`,children:[`Why this answer missed the mark — `,Q.commonError]}):null,!G.ok&&transferPending?(0,T.jsx)(`p`,{className:`mt-2 text-xs text-navy`,children:`A different question on the same concept is queued for later. It checks application and does not raise Mastery.`}):null]}):null]})]:[(0,T.jsxs)(`div`,{className:`grid gap-3 sm:grid-cols-2`,children:[(0,T.jsxs)(`div`,{className:`rounded-lg bg-sage p-4 text-sm`,children:[(0,T.jsx)(`p`,{className:`text-xs tracking-[0.16em] text-navy uppercase`,children:`Your answer`}),(0,T.jsx)(`p`,{className:`mt-1 font-medium`,children:G.given})]}),(0,T.jsxs)(`div`,{className:`rounded-lg bg-card p-4 text-sm ring-1 ring-line`,children:[(0,T.jsx)(`p`,{className:`text-xs tracking-[0.16em] text-navy uppercase`,children:G.ok?`Suggested answer`:`Correct answer`}),(0,T.jsx)(`p`,{className:`mt-1 font-medium`,children:G.model})]})]}),whyLines.length||!G.ok&&Q.commonError?(0,T.jsxs)(`div`,{className:`rounded-lg bg-sky/70 p-4 text-sm`,children:[(0,T.jsx)(`p`,{className:`text-xs tracking-[0.16em] text-navy uppercase`,children:G.ok?`Why this works`:`Correct reasoning`}),whyLines.map((e,t)=>(0,T.jsxs)(`p`,{className:t===whyLines.length-1&&Q.remember&&e===Q.remember?`mt-2 text-navy`:`mt-1 text-muted`,children:[t===whyLines.length-1&&Q.remember&&e===Q.remember?`Memory cue — `:``,e]},`${t}-${e}`)),!G.ok&&Q.commonError?(0,T.jsxs)(`p`,{className:`mt-2 text-danger`,children:[`Why this answer missed the mark — `,Q.commonError]}):null,!G.ok&&transferPending?(0,T.jsx)(`p`,{className:`mt-2 text-xs text-navy`,children:`A different question on the same concept is queued for later. It checks application and does not raise Mastery.`}):null]}):null])]),(0,T.jsx)(S,{type:`button`,disabled:finishBusy,"data-lux-quiz-next":"true",style:{touchAction:"manipulation"},onClick:advanceChecked,children:finishBusy?(j+1>=X?`Saving results…`:`Saving your place…`):j+1>=X?dailyLastButtonLabel(journeyTaskId||c):`Next question`})]})]})]})}function ie({left:e,right:t,pairs:n,pickedLeft:r,disabled:i,onPick:a,onSubmit:o}){let s=new Set(Object.values(n));return(0,T.jsxs)(`div`,{className:`mt-5 space-y-3`,children:[(0,T.jsxs)(`div`,{className:`grid gap-3 sm:grid-cols-2`,children:[(0,T.jsx)(`div`,{className:`space-y-2`,children:e.map(e=>(0,T.jsxs)(`button`,{type:`button`,disabled:i,onClick:()=>a(e),className:`w-full rounded-lg px-3 py-2 text-left text-sm ring-1 ${r===e?`bg-navy text-card ring-navy`:`bg-card ring-line`}`,children:[e,n[e]?(0,T.jsxs)(`span`,{className:`mt-1 block text-xs opacity-70`,children:[`→ `,n[e]]}):null]},e))}),(0,T.jsx)(`div`,{className:`space-y-2`,children:t.map(e=>(0,T.jsx)(`button`,{type:`button`,disabled:i||!r||s.has(e),onClick:()=>r&&a(r,e),className:`w-full rounded-lg bg-sage px-3 py-2 text-left text-sm disabled:opacity-40`,children:e},e))})]}),(0,T.jsx)(S,{type:`button`,disabled:i||Object.keys(n).length<e.length,onClick:o,children:`Submit matches`})]})}function ae({items:e,categories:t,pairs:n,disabled:r,onAssign:i,onSubmit:a}){return(0,T.jsxs)(`div`,{className:`mt-5 space-y-3`,children:[e.map(e=>(0,T.jsxs)(`div`,{className:`flex flex-col gap-2 rounded-lg bg-sage/40 p-3 sm:flex-row sm:items-center`,children:[(0,T.jsx)(`p`,{className:`flex-1 text-sm`,children:e}),(0,T.jsx)(`div`,{className:`flex flex-wrap gap-1`,children:t.map(t=>(0,T.jsx)(`button`,{type:`button`,disabled:r,onClick:()=>i(e,t),className:`rounded-full px-3 py-1 text-xs ${n[e]===t?`bg-navy text-card`:`bg-card ring-1 ring-line`}`,children:t},t))})]},e)),(0,T.jsx)(S,{type:`button`,disabled:r||Object.keys(n).length<e.length,onClick:a,children:`Submit`})]})}function DraftReady(e,component){const [ready,setReady]=(0,w.useState)(globalThis.LuxPracticeDrafts.isReady());(0,w.useEffect)(()=>{let active=true;const show=()=>{if(active)setReady(true)};const timeout=setTimeout(show,6500);Promise.resolve().then(()=>globalThis.LuxPracticeDrafts.ready()).then(show,show);return()=>{active=false;clearTimeout(timeout)}},[]);return ready?(0,T.jsx)(component,{...e}):(0,T.jsx)("p",{role:"status",children:"Opening saved practice…"});}
function DictationReady(e){return DraftReady(e,O)}
function QuizReady(e){return DraftReady(e,H)}
export{DictationReady as n,k as r,QuizReady as t,B as markPinnedRecoveryQuestion};
