import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const at=Date.parse('2026-10-04T10:00:00Z'),data=new Map();
class Clock extends Date{constructor(...args){super(...(args.length?args:[at]))}static now(){return at}}
const c=vm.createContext({Date:Clock,Intl,URL,URLSearchParams,location:{href:'https://glojournal-cmyk.github.io/'},localStorage:{getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v)}});
vm.runInContext(fs.readFileSync('assets/journey-navigation-20261004.js','utf8'),c);
vm.runInContext(fs.readFileSync('assets/practice-drafts-20261004.js','utf8'),c);
const J=c.LuxJourney,write=(key,value)=>data.set(key,JSON.stringify(value));
let state={today:'2026-10-04',daily:[{id:'latin-vocab',title:'Latin vocabulary',href:'/study/latin/practise?daily=1&locked=1&year=8&mode=y8vocab&task=latin-vocab',target:30,progress:15},{id:'french-vocab',title:'French vocabulary',href:'/study/french/practise?daily=1&locked=1&year=8&mode=y8vocab&task=french-vocab',target:30,progress:30},{id:'tend-garden',title:'Water your plants',href:'/garden',target:1,progress:0}]};
write('lux-scholar-garden-v1',{state});
const url=state.daily[0].href;
let result=J.completion(state,'https://glojournal-cmyk.github.io'+url);
assert.equal(result.done,false);assert.equal(result.remaining,15);assert.equal(result.completed,1);assert.equal(result.next.id,'tend-garden','Skip completed tasks and the current unfinished task');
assert.equal(J.completion({...state,today:'2026-10-03'},url),null,'Yesterday cannot claim current completion');
assert.equal(J.completion(state,'/study/latin/practise?mode=y8vocab'),null,'Ordinary practice does not claim daily completion');
state.daily[0].progress=30;state.daily[2].progress=1;result=J.completion(state,url);assert.equal(result.done,true);assert.equal(result.completed,3);assert.equal(result.next,null);
assert.equal(J.safeHref('https://evil.test/study/biology'),null);assert.equal(J.safeHref('javascript:alert(1)'),null);
write('scholar-biology-cell-practice-v1',{ids:['b1','b2','b3'],index:1,answers:{b1:{checked:true},b2:{value:'unfinished'}},savedAt:at-100});
let rows=J.resumeCandidates(state,at);assert.equal(rows[0].title,'Biology · Cell structure');assert.equal(rows[0].index,1);assert.equal(rows[0].href,J.navigationHref('/study/biology/practise/?mode=cellstructure'));
const key=JSON.stringify(['latin',8,30,'','latin-vocab','y8vocab','latin-vocab','','2026-10-04']);
const draft={version:1,base:[{id:'l1'},{id:'l2'}],rr:[],j:1,N:'saved answer',G:{ok:false},ce:false,savedAt:at,title:'Latin · Vocabulary',daily:true,dailyTaskId:'latin-vocab',planDate:'2026-10-04',href:url};
write('lux-practice-drafts-v1',{[key]:draft});assert.equal(J.resumeCandidates(state,at).length,1,'Completed daily tasks are not advertised as unfinished');
state.daily[0].progress=15;rows=J.resumeCandidates(state,at);assert.equal(rows[0].title,draft.title);assert.equal(rows[0].index,1);assert.equal(rows[0].href,J.navigationHref(url));
// Reopening another quest creates a draft before the learner answers.
const freshKey=JSON.stringify(['french',8,'locked-task','','french-vocab','y8vocab','french-vocab','','2026-10-04']);
state.daily[1].progress=0;
const fresh={...draft,dailyTaskId:'french-vocab',href:state.daily[1].href,j:0,N:'',G:null,savedAt:at+1};
write('lux-practice-drafts-v1',{[key]:draft,[freshKey]:fresh});
assert.deepEqual(Array.from(J.resumeCandidates(state,at).filter(d=>d.daily),d=>d.dailyTaskId),['latin-vocab']);
for(const stale of [url.replace('/latin/','/french/'),url+'&topic=old',url+'&recover=2026-10-03']){
 write('lux-practice-drafts-v1',{[key]:{...draft,href:stale}});
 assert.ok(!J.resumeCandidates(state,at).some(d=>d.daily),'reject mismatched saved route '+stale);
}
state.daily[1].progress=30;
write('lux-practice-drafts-v1',{[key]:{...draft,planDate:'2026-10-03'}});assert.equal(J.resumeCandidates(state,at).length,1,'Expired daily assignment stays out of Continue');
write('lux-practice-drafts-v1',{[key]:{...draft,ce:true}});assert.equal(J.resumeCandidates(state,at).length,1);
write('lux-practice-drafts-v1',{[key]:{...draft,savedAt:at-8*86400000}});assert.equal(J.resumeCandidates(state,at).length,1);
write('lux-practice-drafts-v1',{});
write('lux-assessment-v1',{drafts:{'latin-verbs':{version:2,questions:[{id:'q1'},{id:'q2'}],index:1,started:at-50,answers:{0:'test'}}},followups:{0:{questions:[{id:'q1'}],index:0,paper:'Latin corrections',savedAt:at}}});
rows=J.resumeCandidates(state,at);assert.equal(rows[0].href,J.navigationHref('/assessment/?resumeFollowup=0'));assert.equal(rows[1].href,J.navigationHref('/assessment/?paper=latin-verbs'));
write('scholar-biology-cell-practice-v1',{ids:['b1'],index:1,savedAt:at});assert.ok(!J.resumeCandidates(state,at).some(r=>r.href.includes('cellstructure')),'Finished biology sets are not resumable');
const review={id:'mistake-review',title:'Daily corrections',reviewSource:'assessment',planDate:'2026-10-04',reviewQuestionIds:['r1','r2'],completedQuestionIds:[],progress:0,target:2,href:'/assessment/?task=mistake-review&day=2026-10-04'};
state.daily.unshift(review);write('lux-scholar-garden-v1',{state});write('lux-assessment-v1',{dailyReviewCredits:{'2026-10-04':{r1:true,unassigned:true}}});result=J.completion(J.garden(),review.href);assert.equal(result.done,false);assert.equal(result.task.progress,1,'Read actual unique assigned assessment credit before home reconciliation');
write('lux-assessment-v1',{dailyReviewCredits:{'2026-10-04':{r1:true,r2:true}}});result=J.completion(J.garden(),review.href);assert.equal(result.done,true);assert.equal(state.daily[0].progress,0,'Navigation must not mutate progress or issue rewards');
// Exercise the shipped React components against the same ledger, including both target outcomes.
let ui=fs.readFileSync('assets/journey-navigation-ui-20261004.js','utf8').replace(/^import .*;$/gm,'').replace(/^const R=.*;$/m,"const h=R.createElement,J=globalThis.LuxJourney;").replace(/export function/g,'function');
const render=(type,props,...children)=>({type,props:props||{},children});c.R={createElement:render,useState:()=>[0,()=>{}],useEffect:()=>{}};c.store=select=>select(state);
c.store.getState=()=>state;
vm.runInContext(fs.readFileSync('assets/mission-complete-v2-core-20261010.js','utf8'),c);
vm.runInContext(ui,c);const text=node=>typeof node==='string'?node:!node?'':(node.children||[]).map(text).join(' ');
c.location.href='https://glojournal-cmyk.github.io'+url;
let panel=c.DailyNext({taskId:'latin-vocab'});
assert.equal(panel.props['data-mission-save-status'],'verified','persisted incomplete credit is verifiable');
assert.match(text(panel),/Practice saved · keep going/);
assert.match(text(panel),/15 more needed/);
assert.match(text(panel),/Continue this task/);
// React completing a task does not prove it was saved to this device.
state.daily[1].progress=30;
panel=c.DailyNext({taskId:'latin-vocab'});
assert.equal(panel.props['data-mission-save-status'],'unverified','a stale storage copy must not claim full credit');
assert.match(text(panel),/Save not verified/);
// Only a confirmed persisted daily record may display "Mission Complete".
write('lux-scholar-garden-v1',{state});
panel=c.DailyNext({taskId:'latin-vocab'});
assert.equal(panel.props['data-mission-save-status'],'verified','daily credit confirmed from storage');
assert.match(text(panel),/Mission Complete/);
assert.match(text(panel),/Saved and counted towards today/);
assert.doesNotMatch(text(panel),/15 more needed/);
write('scholar-biology-cell-practice-v1',{ids:['b1','b2'],index:1,savedAt:at});assert.match(text(c.ResumeStudy()),/Biology · Cell structure/);assert.match(text(c.ResumeStudy()),/Question 2 \/ 2/);
console.log('Journey navigation QA passed: latest saved session, original deep links, preserved answer position, completed/expired filtering, safe links, accurate partial and full daily credit, assessment reconciliation, next unfinished task and actual UI components.');

panel=c.ResumeAction();assert.match(text(panel),/Biology · Cell structure/);assert.match(text(panel),/Question 2 \/ 2/);assert.equal(panel.props.href,J.resumeCandidates(state)[0].href);

// Legacy foundation links have no task ID, and quoted/unquoted query values must match.
state.daily=[{id:'study-session',title:'Daily study total',href:'/study/latin/practise?daily=%221%22&locked=%221%22&year=%228%22&topic=la-y8-stage-1-vocabulary&mode=standard',target:10,progress:10},{id:'french-vocab',title:'French vocabulary',href:'/study/french/practise?daily=1&task=french-vocab',target:30,progress:0}];
const foundation='/study/latin/practise?daily=1&locked=1&year=8&topic=la-y8-stage-1-vocabulary&mode=standard';
result=J.completion(state,foundation);assert.equal(result?.done,true,'Unquoted daily=1 must match the legacy task');assert.equal(result.next.id,'french-vocab');
assert.equal(J.completion(state,state.daily[0].href)?.done,true,'Quoted links match too');
c.location.href='https://glojournal-cmyk.github.io'+foundation;
panel=c.DailyNext({});
assert.equal(panel.props['data-mission-save-status'],'unverified','legacy daily credit cannot be asserted from unsaved UI state');
assert.match(text(panel),/Save not verified/);
write('lux-scholar-garden-v1',{state});
panel=c.DailyNext({});
assert.equal(panel.props['data-mission-save-status'],'verified','legacy quoted/unquoted daily credit verified after save');
assert.match(text(panel),/Saved and counted towards today/);
assert.match(text(panel),/Next mission/);
console.log('Legacy daily completion QA passed: quoted and plain query values display completion and the next unfinished task.');
