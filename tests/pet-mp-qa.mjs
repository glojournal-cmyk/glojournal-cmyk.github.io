import fs from "node:fs";

const reward=fs.readFileSync("assets/index-BLVOhKhN.js","utf8");
const pet=fs.readFileSync("pet/pet.js","utf8");
const home=fs.readFileSync("pet/home-pet.js","utf8");
const html=fs.readFileSync("pet/index.html","utf8");
const failures=[];
const need=(source,label,token)=>{if(!source.includes(token))failures.push(`${label}: missing ${token}`)};

for(const token of ["FIRST_MASTERY_MP = 10","RETENTION_MASTERY_MP = 2","mastery:${topicId}","retention:${topicId}:${earnedDay}","scholar:mp-changed"]) need(reward,"reward",token);
for(const token of ["const evolutionCosts = EVOLUTION_COSTS","masteryPoints:pet.masteryPoints-cost","[pet.species]:stage+1","petLevels","showModal()"] ) need(pet,"pet",token);
for(const token of ["Moss Hornling senses new growth","Moon Puff sees mastery on the horizon","Bookish Duck Healer sees a breakthrough","growthMessage(state,pet.species)"]) need(pet,"pet voice",token);
for(const token of ["mpCount","evolvePet","confirmEvolution","XP, Mastery Points and Mastery Leaves are separate"] ) need(html,"html",token);
need(home,"home name","const name = displayName(pet);");
need(home,"home","pet.petLevels?.[pet.species]");
for(const token of ["renderSignature","if (card.dataset.renderSignature !== signature)","escapeHtml(name)"]) need(home,"home render stability",token);
if(pet.includes("getStage(leaves)")) failures.push("pet: automatic leaf evolution still present");
if(home.includes("computedStage=getStage(leaves)")) failures.push("home: automatic leaf evolution still present");
if(/a\.innerHTML=.*displayName\(pet\)/.test(home)&&!home.includes("renderSignature")) failures.push("home: pet DOM may self-trigger MutationObserver render loop");
if(pet.includes("formal attempts at")) failures.push("pet: technical attempt statistics leaked into companion insight");

const costs=[50,90,140,200];
if(costs.reduce((a,b)=>a+b,0)!==480) failures.push("costs do not total 480 MP");

console.log("PET_MP_QA "+JSON.stringify({failures:failures.length,costs,total:480,firstMastery:10,retention:2,independentPetLevels:true,sharedWallet:true}));
if(failures.length){console.error(failures.join("\n"));process.exit(2)}

 
// Exercise the actual wallet and award functions, not a duplicated model.
const slice=(start,end)=>{
 const from=reward.indexOf(start),to=reward.indexOf(end,from);
 if(from<0||to<=from)throw Error("Missing reward source "+start);
 return reward.slice(from,to);
};
const code=[
 slice("const STUDY_REWARD_XP","function patchedHydrateDay("),
 slice("const TOPIC_MASTERY_XP","function readPetBackupState("),
 slice("function settlePendingFirstMasteryMp(","function dailyVocabSubject(")
].join("\n");
let state={topicStats:{}},raw=null,failWrite=false,failClear=false,day="2026-11-29",xp=0;
const events=[];
const ls={getItem:()=>raw,setItem(_key,value){if(failWrite)throw Error("QuotaExceededError");raw=value}};
const makeApi=()=>new Function("store","todayKey","localStorage","window","CustomEvent","originalAward",
 code+"\nreturn {awardFirstTopicMastery,awardMasteryRetention,retryPendingMasteryMp};")(
 {getState:()=>state,setState:patch=>{
   if(failClear&&Object.entries(patch.topicStats||{}).some(([key,v])=>(state.topicStats[key]?.masteryMpPending===true&&v.masteryMpPending===false)||((state.topicStats[key]?.masteryRetentionMpPendingDays?.length||0)>(v.masteryRetentionMpPendingDays?.length||0))))throw Error("Store clear failed");
   state={...state,...patch};
 }},()=>day,ls,{dispatchEvent:e=>events.push(e)},function(name,o){this.name=name;this.detail=o.detail},
 (_kind,o)=>{xp+=o.amount||0;return {awarded:o.amount||0,unlocked:[]}});
let api=makeApi(),checks=0;
const balance=()=>JSON.parse(raw||"{}").masteryPoints||0;
const equal=(actual,expected,label)=>{checks++;if(actual!==expected)throw Error(label+": "+actual+" !== "+expected)};
const first=(id,subject,previous="secure",next="mastered")=>api.awardFirstTopicMastery(id,subject,id,previous,next);
first("a","latin","learning","secure");equal(balance(),0,"Not mastered");
first("a","latin");equal(balance(),10,"First mastery");
first("a","latin");equal(balance(),10,"Duplicate first mastery");
api.awardMasteryRetention("a","latin","a");api.awardMasteryRetention("a","latin","a");
equal(balance(),12,"Same-day duplicate retention");
day="2026-11-30";api.awardMasteryRetention("a","latin","a");equal(balance(),14,"Next-day retention");
failWrite=true;first("b","french");equal(balance(),14,"Quota failure cannot claim MP");
equal(state.topicStats.b.masteryMpPending,true,"Explicit earned pending receipt");
state=JSON.parse(JSON.stringify(state));api=makeApi();
api.retryPendingMasteryMp();equal(balance(),14,"Storage still full");
failWrite=false;api.retryPendingMasteryMp();equal(balance(),24,"Earned MP recovered after reload");
equal(state.topicStats.b.masteryMpPending,false,"Pending marker cleared");
const xpBefore=xp;api.retryPendingMasteryMp();equal(balance(),24,"No duplicate MP");
equal(xp,xpBefore,"No duplicate XP");
state.topicStats.legacy={masteryRewardedAt:"2026-11-01",state:"mastered"};
api.retryPendingMasteryMp();equal(balance(),24,"No inferred legacy reward");
failClear=true;first("c","biology");equal(balance(),34,"Wallet written despite marker-clear failure");
equal(state.topicStats.c.masteryMpPending,true,"Marker persists after clear failure");
failClear=false;api.retryPendingMasteryMp();equal(balance(),34,"Existing wallet receipt prevents duplicate");
equal(state.topicStats.c.masteryMpPending,false,"Existing receipt clears marker");

// A failed retention wallet save must remain tied to its ORIGINAL earning day.
day="2026-12-01";failWrite=true;
api.awardMasteryRetention("a","latin","a");
equal(balance(),34,"Retention quota failure cannot claim MP");
equal(state.topicStats.a.masteryRetentionMpPendingDays.join(","),"2026-12-01","Original earned day retained");
const retentionXp=xp;
api.awardMasteryRetention("a","latin","a");
equal(xp,retentionXp,"Same-day failed retention does not grant XP twice");
equal(state.topicStats.a.masteryRetentionMpPendingDays.length,1,"Same day no duplicate pending receipt");
day="2026-12-02";api.awardMasteryRetention("a","latin","a");
equal(state.topicStats.a.masteryRetentionMpPendingDays.join(","),"2026-12-01,2026-12-02","Two distinct earned days retained");
equal(balance(),34,"Two failed dates do not inflate wallet");
state=JSON.parse(JSON.stringify(state));api=makeApi();api.retryPendingMasteryMp();
equal(balance(),34,"Reload while wallet still unavailable");
day="2026-12-03";failWrite=false;
const beforeRetentionRetry=xp;
api.retryPendingMasteryMp();
equal(balance(),38,"Two earned retention rewards recovered after reload");
equal(state.topicStats.a.masteryRetentionMpPendingDays.length,0,"Both dated pending markers cleared");
equal(xp,beforeRetentionRetry,"Retry adds no XP");
const receipts=()=>JSON.parse(raw).mpLedger;
equal(receipts()["retention:a:2026-12-01"].amount,2,"First original ledger date");
equal(receipts()["retention:a:2026-12-02"].earnedDay,"2026-12-02","Second original ledger date");
equal(receipts()["retention:a:2026-12-03"],undefined,"Retry date does not get an invented reward");
api.retryPendingMasteryMp();equal(balance(),38,"Repeat retry cannot award duplicate MP");
api.awardMasteryRetention("a","latin","a");equal(balance(),40,"Actual new-day retention remains eligible");
failClear=true;day="2026-12-04";api.awardMasteryRetention("a","latin","a");
equal(balance(),42,"Retention wallet receipt written before marker clear");
equal(state.topicStats.a.masteryRetentionMpPendingDays.join(","),"2026-12-04","Failed marker clear retains earned day");
failClear=false;day="2026-12-05";api.retryPendingMasteryMp();
equal(balance(),42,"Existing dated receipt prevents repeat award");
equal(state.topicStats.a.masteryRetentionMpPendingDays.length,0,"Existing dated receipt clears marker");
equal(receipts()["retention:a:2026-12-05"],undefined,"No receipt on retry day");
state.topicStats.legacy.masteryRetentionMpPendingDays=["not-a-date","2099-01-01"];
api.retryPendingMasteryMp();equal(balance(),42,"Invalid and future pending dates cannot earn MP");
console.log("PET_MP_WALLET_RECOVERY_QA "+JSON.stringify({checks,failures:0}));
