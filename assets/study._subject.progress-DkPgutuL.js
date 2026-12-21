import{t as jx}from"./jsx-runtime-Cltr0gcK.js?ux=20261013-corrections2";
import{C as useStore,t as router,rt as unavailable,dt as useCatalog,buildProgressDashboard as buildDashboard,st as getTopicCatalog}from"./index-BLVOhKhN.js?v=20261026-bio-year9-savefix2&ux=20261013-corrections2&uxfix=20261022-priority-ux1&mpverify=20261030-save-retry3-modeguard2&scienceRecover=20261110a&frenchShopping=20261110a&nov10Fix=20261110c&frenchDaily=20261114b&assignfreeze=20261206b&runtime=26de9916b0ce0101";
import{t as Card}from"./card-t5JqoXqT.js?v=20261026-bio-year9-savefix2&ux=20261013-corrections2&uxfix=20261022-priority-ux1&runtime=26de9916b0ce0101";
import {curriculumTopics} from './daily-curriculum-20261004.js'; import{t as YearSelect}from"./study-year-select-Dx5P4Ogw.js?v=20261026-bio-year9-savefix2&ux=20261013-corrections2&uxfix=20261022-priority-ux1&runtime=26de9916b0ce0101";
import{n as getSubject}from"./subjects-B4IlB2zW.js?ux=20261013-corrections2";

var J=jx();

function pct(value){return Math.round((value||0)*100)}
function stateLabel(value){return value==="mastered"?"Mastered":value==="secure"?"Secure":value==="practising"?"Practising":"Learning"}
function reviewLabel(date){
  if(!date)return"Not scheduled";
  const today=new Date();const d=new Date(date+"T12:00:00");
  const t=new Date(today.getFullYear(),today.getMonth(),today.getDate()).getTime();
  const x=new Date(d.getFullYear(),d.getMonth(),d.getDate()).getTime();
  const days=Math.round((x-t)/86400000);
  return days<0?"Overdue":days===0?"Due today":days===1?"Tomorrow":date;
}
function Bar({value}){
  const width=Math.max(0,Math.min(100,value||0));
  return J.jsx("div",{className:"mt-3 h-2 w-full overflow-hidden rounded-md bg-sage",children:J.jsx("div",{className:"h-full rounded-md bg-leaf",style:{width:width+"%"}})});
}
function Metric({label,value,detail,progress}){
  return J.jsxs(Card,{className:"p-5",children:[
    J.jsx("p",{className:"text-xs tracking-[0.16em] text-navy uppercase",children:label}),
    J.jsx("p",{className:"mt-1 font-display text-4xl font-semibold",children:value}),
    detail?J.jsx("p",{className:"mt-2 text-sm text-muted",children:detail}):null,
    typeof progress==="number"?J.jsx(Bar,{value:progress}):null
  ]});
}
function Empty({children}){return J.jsx("p",{className:"mt-2 text-sm text-muted",children})}
function skillStatusLabel(value){
  return value==="needs-practice"?"Needs practice":value==="retention-due"?"Retention due":value==="retention-ready"?"Retention ready":"Building evidence";
}
function challengeLabel(level){
  return ["","Recognition","Recall","Application","Explanation"][Math.max(1,Math.min(4,Number(level)||2))]||"Recall";
}
function LearningEventRow({event}){
  const label=event.type==="challenge-up"?"Challenge level increased":event.type==="challenge-down"?"Challenge level reduced":event.type==="retention-failed"?"Retention slipped":event.type==="retention-recovered"?"Retention recovered":event.type==="retention-passed"?"Retention check passed":"Spaced repair secured";
  const detail=event.type==="challenge-up"||event.type==="challenge-down"
    ?event.fromLabel+" → "+event.toLabel
    :event.type==="retention-failed"
      ?"Return to "+(event.toLabel||"the current level")+" before stretching higher."
      :event.type==="retention-recovered"
        ?"Formal evidence recovered after the earlier retention miss."
        :event.type==="retention-passed"
          ?"The skill stayed secure when checked again."
          :"Repair evidence was secured; Mastery was not changed by the repair.";
  return J.jsxs("li",{className:"rounded-xl bg-card p-4 ring-1 ring-line",children:[
    J.jsxs("div",{className:"flex flex-wrap items-start justify-between gap-2",children:[
      J.jsxs("div",{children:[
        J.jsx("p",{className:"font-medium",children:event.skillLabel}),
        J.jsx("p",{className:"mt-1 text-sm text-muted",children:label})
      ]}),
      J.jsx("span",{className:"text-xs text-muted",children:event.day||""})
    ]}),
    J.jsx("p",{className:"mt-2 text-sm",children:detail})
  ]});
}
function SkillRow({row,subject}){
  const game=row.game?.attempts
    ?row.game.attempts+" game attempt"+(row.game.attempts===1?"":"s")+" · "+row.game.repairCorrect+" repair"+(row.game.repairCorrect===1?"":"s")+" secured"
    :"No game evidence yet";
  const practiceHref=row.status==="retention-due"?"/study/"+subject+"/practise?mode=due":"/study/"+subject+"/practise?mode=weak";
  return J.jsxs("li",{className:"rounded-xl bg-card p-4 ring-1 ring-line",children:[
    J.jsxs("div",{className:"flex flex-wrap items-start justify-between gap-3",children:[
      J.jsxs("div",{children:[
        J.jsx("p",{className:"font-medium",children:row.label}),
        J.jsxs("p",{className:"mt-1 text-xs text-muted",children:[
          "Formal: ",row.attempted?pct(row.accuracy)+"% · "+row.correct+" / "+row.attempted:"No attempts",
          row.productionCorrect?" · production ✓":" · production evidence building"
        ]})
      ]}),
      J.jsx("span",{className:"rounded-full bg-sage px-3 py-1 text-xs text-navy",children:skillStatusLabel(row.status)})
    ]}),
    row.attempted?J.jsx(Bar,{value:pct(row.accuracy)}):null,
    J.jsxs("div",{className:"mt-3 grid gap-2 sm:grid-cols-3",children:[
      J.jsxs("p",{className:"text-xs text-muted",children:["Challenge: ",challengeLabel(row.targetDepth||row.challengeLevel)]}),
      J.jsxs("p",{className:"text-xs text-muted",children:["Retention: ",row.retentionDue?reviewLabel(row.retentionDue):"Not scheduled yet"]}),
      J.jsxs("p",{className:"text-xs text-muted",children:["Game practice: ",game]})
    ]}),
    J.jsx("p",{className:"mt-3 text-sm",children:row.nextAction}),
    J.jsxs("div",{className:"mt-3 flex flex-wrap gap-2",children:[
      J.jsx("a",{href:practiceHref,className:"rounded-lg bg-navy px-3 py-2 text-xs text-card",children:row.status==="retention-due"?"Do retention check":"Formal practice"}),
      J.jsx("a",{href:row.gameSuggestion.href,className:"rounded-lg bg-sage px-3 py-2 text-xs text-navy",children:"Game · "+row.gameSuggestion.label})
    ]})
  ]},row.skillId);
}
function SmallTopic({row,mode}){
  const second=mode==="improving"&&typeof row.improvement==="number"
    ?"+"+Math.round(row.improvement*100)+" percentage points in recent practice"
    :row.errorType
      ?"Main issue: "+row.errorType.replace(/[-/]/g," ")
      :row.nextAction;
  return J.jsxs("li",{className:"rounded-xl bg-sage p-3 text-sm",children:[
    J.jsxs("div",{className:"flex items-center justify-between gap-3",children:[
      J.jsx("span",{className:"font-medium",children:row.title}),
      J.jsx("span",{className:"text-xs text-muted",children:row.attempted?pct(row.accuracy)+"%":"New"})
    ]}),
    J.jsx("p",{className:"mt-1 text-xs text-muted",children:second})
  ]},row.topicId);
}
function SnapshotCard({title,items,empty,mode}){
  return J.jsxs(Card,{className:"p-5",children:[
    J.jsx("h2",{className:"font-display text-2xl font-semibold",children:title}),
    items&&items.length?J.jsx("ul",{className:"mt-3 space-y-2",children:items.map(row=>J.jsx(SmallTopic,{row,mode},row.topicId))}):J.jsx(Empty,{children:empty})
  ]});
}
function ErrorCard({items}){
  return J.jsxs(Card,{className:"p-5",children:[
    J.jsx("h2",{className:"font-display text-2xl font-semibold",children:"Main error patterns"}),
    items.length?J.jsx("ul",{className:"mt-3 space-y-2",children:items.map(item=>J.jsxs("li",{className:"flex items-center justify-between gap-3 rounded-xl bg-sage p-3 text-sm",children:[
      J.jsx("span",{children:item.label}),
      J.jsx("span",{className:"text-xs text-muted",children:item.count})
    ]},item.type))}):J.jsx(Empty,{children:"No repeated error pattern yet."})
  ]});
}
function RecentMastered({items}){
  return J.jsxs(Card,{className:"p-5",children:[
    J.jsx("h2",{className:"font-display text-2xl font-semibold",children:"Recently Mastered"}),
    items.length?J.jsx("ul",{className:"mt-3 space-y-2",children:items.map(row=>J.jsxs("li",{className:"rounded-xl bg-sage p-3 text-sm",children:[
      J.jsxs("div",{className:"flex items-center justify-between gap-3",children:[
        J.jsx("span",{className:"font-medium",children:row.title}),
        J.jsx("span",{className:"text-xs text-muted",children:row.masteredAt})
      ]}),
      J.jsx("p",{className:"mt-1 text-xs text-muted",children:"Mastered with ≥85% accuracy and independent production evidence."})
    ]},row.topicId))}):J.jsx(Empty,{children:"No topics have met the new Mastery rule yet."})
  ]});
}
function TopicRow({row}){
  const production=row.productionOk?"Independent evidence ✓":"Independent evidence needed";
  const issue=row.errorType?row.errorType.replace(/[-/]/g," "):"—";
  return J.jsxs("li",{className:"rounded-xl bg-card p-4 ring-1 ring-line",children:[
    J.jsxs("div",{className:"flex flex-wrap items-center justify-between gap-3",children:[
      J.jsxs("div",{children:[
        J.jsx("p",{className:"font-medium",children:row.title}),
        J.jsxs("p",{className:"mt-1 text-xs text-muted",children:[
          stateLabel(row.state)," · ",
          row.attempted?pct(row.accuracy)+"% accuracy":"Not started",
          " · ",row.attempted," attempts"
        ]})
      ]}),
      J.jsx("span",{className:"rounded-full bg-sage px-3 py-1 text-xs text-navy",children:stateLabel(row.state)})
    ]}),
    row.attempted?J.jsx(Bar,{value:pct(row.accuracy)}):null,
    J.jsxs("div",{className:"mt-3 grid gap-2 sm:grid-cols-2",children:[
      J.jsxs("p",{className:"text-xs text-muted",children:["Production: ",production]}),
      J.jsxs("p",{className:"text-xs text-muted",children:["Next review: ",reviewLabel(row.nextDue)]}),
      J.jsxs("p",{className:"text-xs text-muted",children:["Main issue: ",issue]}),
      J.jsxs("p",{className:"text-xs text-muted",children:["Due now: ",row.dueCount]})
    ]}),
    J.jsxs("p",{className:"mt-3 text-sm",children:[J.jsx("span",{className:"font-medium",children:"Next: "}),row.nextAction]})
  ]},row.topicId);
}

function Progress(){
  let{subject}=router.useParams();
  const subjectInfo=getSubject(subject);
  const state=useStore(s=>s);
  const year=state.year;
  const catalog=useCatalog();
  if(!catalog)return J.jsx(Card,{className:"p-6 text-sm text-muted",children:"Loading the verified curriculum progress…"});
  const waiting=unavailable(subject,year);
  const data=buildDashboard(state,subject,year);

  if(waiting)return J.jsxs(Card,{className:"p-6",children:[
    J.jsx("h1",{className:"font-display text-3xl font-semibold",children:"Year 9 French is waiting"}),
    J.jsx("p",{className:"mt-2 text-muted",children:"There is no verified Year 9 French question bank yet. Switch to Previous year revision to see Year 8 French progress."})
  ]});

  // The 65 Year 8 Latin catalogue topics include micro/support topics
   // without enough independent formal questions to earn 15-question Mastery.
   // Display the reachable Daily Mastery track, without deleting or hiding
   // historical Mastered records in the complete curriculum summary.
   const eligibleMastery=year===8?curriculumTopics(subject,8,getTopicCatalog,{}):null;
   const masteryTotal=eligibleMastery?eligibleMastery.length:data.totalTopics;
   const masteryCount=eligibleMastery?eligibleMastery.filter(t=>
     state.topicStats?.[t.topicId]?.state==='mastered'||
     state.topicStats?.[t.topicId]?.masteryV2?.stage==='mastered').length:data.masteredCount;
   const outsideTrack=eligibleMastery?Math.max(0,data.totalTopics-masteryTotal):0;
   const masteryDetail=eligibleMastery?
     'Daily Mastery track. '+data.masteredCount+'/'+data.totalTopics+
     ' Mastered across the full curriculum; '+outsideTrack+
     ' smaller/support topics are outside the 15-question track.':
     data.secureCount+' more Secure.';
   const masteryProgress=masteryTotal?Math.round(masteryCount/masteryTotal*100):0;
  const productionProgress=data.exploredTopics?Math.round(data.productionTopics/data.exploredTopics*100):0;
  const maxActivity=Math.max(1,...data.activity7.map(x=>x.value));
  const assessment=data.assessmentPractice;

  return J.jsxs("div",{className:"space-y-6",children:[
    J.jsxs("p",{className:"text-xs text-muted",children:[
      J.jsx("a",{href:"/study/"+subject,className:"hover:text-ink",children:subjectInfo.name})," · Progress"
    ]}),
    J.jsxs("header",{children:[
      J.jsxs("h1",{className:"font-display text-4xl font-semibold",children:[subjectInfo.name," Progress"]}),
      J.jsx("p",{className:"mt-2 text-muted",children:"Parent view · Mastered means ≥85% accuracy plus at least one independent typed or spelled answer."}),
      J.jsx("div",{className:"mt-3",children:J.jsx(YearSelect,{subjectName:subjectInfo.name})})
    ]}),

    J.jsxs("div",{className:"grid gap-3 sm:grid-cols-2 lg:grid-cols-4",children:[
      J.jsx(Metric,{label:"Study days this week",value:data.weekStudyDays,detail:"Genuine study days only."}),
      J.jsx(Metric,{label:"Subject accuracy",value:data.attempted?pct(data.accuracy)+"%":"—",detail:data.attempted?data.correct+" / "+data.attempted+" correct":"No attempts yet.",progress:data.attempted?pct(data.accuracy):0}),
      J.jsx(Metric,{label:"Due reviews",value:data.dueReviews+data.skillRetentionDue,detail:(data.dueReviews||data.skillRetentionDue)?data.dueReviews+" question review"+(data.dueReviews===1?"":"s")+" · "+data.skillRetentionDue+" skill retention check"+(data.skillRetentionDue===1?"":"s"):"Nothing overdue."}),
      J.jsx(Metric,{label:"Mastered",value:masteryCount+"/"+masteryTotal,detail:masteryDetail,progress:masteryProgress})
    ]}),

    J.jsxs("div",{className:"grid gap-3 sm:grid-cols-3",children:[
      J.jsx(Metric,{label:"Topics explored",value:data.exploredTopics+"/"+data.totalTopics,detail:"Topics with at least one formal attempt."}),
      J.jsx(Metric,{label:"Independent production",value:data.productionTopics+"/"+data.exploredTopics,detail:"Explored topics with typed/spelled evidence.",progress:productionProgress}),
      J.jsx(Metric,{label:"AI explanations this week",value:data.aiHelpWeek||0,detail:data.aiHelpWeek?(data.aiHelpActions.slice(0,2).map(x=>x.label+" "+x.count).join(" · ")+" · not part of Mastery/XP"):"Optional Ask AI use; not part of Mastery/XP."})
    ]}),

    assessment?J.jsxs(Card,{className:"p-5",children:[
      J.jsxs("div",{className:"flex flex-wrap items-start justify-between gap-3",children:[
        J.jsxs("div",{children:[
          J.jsx("p",{className:"text-xs tracking-[0.16em] text-navy uppercase",children:"Year 9 French"}),
          J.jsx("h2",{className:"mt-1 font-display text-2xl font-semibold",children:"Assessment practice"}),
          J.jsx("p",{className:"mt-1 text-sm text-muted",children:"App practice evidence only — not a prediction of the school grade."})
        ]}),
        J.jsx("a",{href:"/study/french/practise?mode=exam",className:"rounded-xl bg-navy px-3 py-2 text-sm text-card",children:"Open Exam Mix 15"})
      ]}),
      J.jsxs("div",{className:"mt-4 grid gap-3 sm:grid-cols-4",children:[
        J.jsx(Metric,{label:"Explored",value:assessment.exploredTopics+"/"+assessment.totalTopics,detail:"Assessment-practice topics attempted."}),
        J.jsx(Metric,{label:"Accuracy",value:assessment.attempted?pct(assessment.accuracy)+"%":"—",detail:assessment.attempted?assessment.correct+" / "+assessment.attempted+" correct":"No assessment attempts yet.",progress:assessment.attempted?pct(assessment.accuracy):0}),
        J.jsx(Metric,{label:"Production evidence",value:assessment.productionTopics+"/"+assessment.totalTopics,detail:"Topics with independent typed evidence."}),
        J.jsx(Metric,{label:"Secure / Mastered",value:assessment.secureOrMastered+"/"+assessment.totalTopics,detail:assessment.mastered+" fully Mastered."})
      ]}),
      J.jsx("ul",{className:"mt-4 grid gap-2 sm:grid-cols-2",children:assessment.topics.map(row=>J.jsxs("li",{className:"rounded-xl bg-sage p-3 text-sm",children:[
        J.jsxs("div",{className:"flex items-center justify-between gap-3",children:[
          J.jsx("span",{className:"font-medium",children:row.title.replace("Assessment Practice — ","")}),
          J.jsx("span",{className:"text-xs text-muted",children:stateLabel(row.state)})
        ]}),
        J.jsx("p",{className:"mt-1 text-xs text-muted",children:row.attempted?pct(row.accuracy)+"% · "+row.attempted+" attempts":"Not started"})
      ]},row.topicId))})
    ]}):null,

    data.nextBestAction?J.jsxs(Card,{className:"p-5",children:[
      J.jsx("p",{className:"text-xs tracking-[0.16em] text-navy uppercase",children:"Next best action"}),
      J.jsx("h2",{className:"mt-1 font-display text-2xl font-semibold",children:data.nextBestAction.title}),
      J.jsx("p",{className:"mt-2 text-sm text-muted",children:data.nextBestAction.detail}),
      J.jsxs("div",{className:"mt-4 flex flex-wrap gap-2",children:[
        J.jsx("a",{href:data.nextBestAction.practiceHref,className:"rounded-xl bg-navy px-3 py-2 text-sm text-card",children:data.nextBestAction.type==="retention-due"?"Run formal retention check":"Open formal Practice"}),
        J.jsx("a",{href:data.nextBestAction.gameHref,className:"rounded-xl bg-sage px-3 py-2 text-sm text-navy",children:"Game support · "+data.nextBestAction.gameLabel})
      ]}),
      J.jsx("p",{className:"mt-3 text-xs text-muted",children:"Formal skill evidence chooses the action. Game activity is supporting evidence only and never changes Mastery."})
    ]}):null,

    J.jsxs("div",{className:"flex flex-wrap gap-2",children:[
      J.jsx("a",{href:"/study/"+subject+"/practise?mode=due",className:"rounded-xl bg-navy px-3 py-2 text-sm text-card",children:"Do due reviews"}),
      J.jsx("a",{href:"/study/"+subject+"/practise?mode=weak",className:"rounded-xl bg-sage px-3 py-2 text-sm text-navy",children:"Practise weak areas"}),
      subject==="english"&&year===9?J.jsx("a",{href:"/study/english/practise?mode=engmix",className:"rounded-xl bg-sage px-3 py-2 text-sm text-navy",children:"Open Year 9 Mix 15"}):null,
      subject==="biology"&&year===9?J.jsx("a",{href:"/study/biology/practise?mode=biomix",className:"rounded-xl bg-sage px-3 py-2 text-sm text-navy",children:"Open Year 9 Mix 16"}):null,
      subject==="chemistry"&&year===9?J.jsx("a",{href:"/study/chemistry/practise?mode=chemmix",className:"rounded-xl bg-sage px-3 py-2 text-sm text-navy",children:"Open Year 9 Mix 15"}):null,
      subject==="physics"&&year===9?J.jsx("a",{href:"/study/physics/practise?mode=physmix",className:"rounded-xl bg-sage px-3 py-2 text-sm text-navy",children:"Open Year 9 Mix 15"}):null
    ]}),

    J.jsxs("section",{children:[
      J.jsx("p",{className:"text-xs tracking-[0.16em] text-navy uppercase",children:"Skill map"}),
      J.jsx("h2",{className:"mt-1 font-display text-3xl font-semibold",children:"What the learner can do"}),
      J.jsx("p",{className:"mt-2 max-w-3xl text-sm text-muted",children:"Skill status is calculated from formal Practice. Game attempts and repairs are shown separately so play can guide practice without inflating Mastery."}),
      J.jsxs("div",{className:"mt-4 grid gap-3 sm:grid-cols-3",children:[
        J.jsx(Metric,{label:"Needs practice",value:data.skillWeakCount,detail:"Skills below the secure threshold or failed at retention."}),
        J.jsx(Metric,{label:"Retention due",value:data.skillRetentionDue,detail:"Previously stable skills that need a fresh formal check."}),
        J.jsx(Metric,{label:"Retention ready",value:data.skillRetentionReady,detail:"Stable formal skills with a future check scheduled."})
      ]}),
      data.skills.length?J.jsx("ul",{className:"mt-4 grid gap-3 lg:grid-cols-2",children:data.skills.map(row=>J.jsx(SkillRow,{row,subject},row.skillId))}):J.jsx(Empty,{children:"Skill-level evidence starts appearing after formal Practice attempts."})
    ]}),

    J.jsxs("section",{children:[
      J.jsx("p",{className:"text-xs tracking-[0.16em] text-navy uppercase",children:"Learning history"}),
      J.jsx("h2",{className:"mt-1 font-display text-3xl font-semibold",children:"Meaningful changes over time"}),
      J.jsx("p",{className:"mt-2 max-w-3xl text-sm text-muted",children:"Only level changes, retention outcomes and secured spaced repairs are saved here. Routine answers are not logged."}),
      data.learningHistory?.length?J.jsx("ul",{className:"mt-4 grid gap-3 lg:grid-cols-2",children:data.learningHistory.map((event,index)=>J.jsx(LearningEventRow,{event},event.at+"-"+event.skillId+"-"+event.type+"-"+index))}):J.jsx(Empty,{children:"Learning-history events will appear after challenge levels change, retention is checked, or a spaced repair is secured."})
    ]}),

    J.jsxs("section",{children:[
      J.jsx("p",{className:"text-xs tracking-[0.16em] text-navy uppercase",children:"Parent snapshot"}),
      J.jsx("h2",{className:"mt-1 font-display text-3xl font-semibold",children:"What needs attention now"}),
      J.jsxs("div",{className:"mt-4 grid gap-4 lg:grid-cols-2",children:[
        J.jsx(SnapshotCard,{title:"Needs practice",items:data.weakest,empty:"No topic has enough evidence to show a weakness yet."}),
        J.jsx(SnapshotCard,{title:"Building evidence",items:data.buildingEvidence,empty:"Complete a few questions to start building evidence."}),
        J.jsx(SnapshotCard,{title:"Improving fastest",items:data.improving,mode:"improving",empty:"Trend data starts building from new practice attempts. Six or more recent attempts are needed."}),
        J.jsx(RecentMastered,{items:data.recentMastered}),
        J.jsx(ErrorCard,{items:data.errorPatterns})
      ]})
    ]}),

    J.jsxs(Card,{className:"p-5",children:[
      J.jsxs("div",{className:"flex flex-wrap items-center justify-between gap-3",children:[
        J.jsxs("div",{children:[
          J.jsx("h2",{className:"font-display text-2xl font-semibold",children:"Overall 7-day study activity"}),
          J.jsx("p",{className:"mt-1 text-sm text-muted",children:"All-question activity across the app plus genuine study-day markers."})
        ]}),
        J.jsxs("p",{className:"text-sm text-muted",children:[data.activity7.filter(x=>x.studied).length," / 7 days studied"]})
      ]}),
      J.jsx("div",{className:"mt-6 flex h-40 items-end gap-2",children:data.activity7.map(item=>J.jsxs("div",{className:"flex flex-1 flex-col items-center gap-2",children:[
        J.jsx("div",{className:"flex h-28 w-full items-end rounded-md bg-sage",children:J.jsx("div",{className:"w-full rounded-md bg-leaf",style:{height:Math.max(8,item.value/maxActivity*100)+"%"}})}),
        J.jsxs("span",{className:"text-[11px] text-muted",children:[item.label,item.studied?" ✓":""]})
      ]},item.date))})
    ]}),

    J.jsxs("section",{children:[
      J.jsx("p",{className:"text-xs tracking-[0.16em] text-navy uppercase",children:"Topic detail"}),
      J.jsx("h2",{className:"mt-1 font-display text-3xl font-semibold",children:"Every topic"}),
      J.jsx("p",{className:"mt-2 text-sm text-muted",children:"Accuracy, production evidence, due review, main error pattern and the next useful action."}),
      data.topics.length?J.jsx("ul",{className:"mt-4 space-y-3",children:data.topics.map(row=>J.jsx(TopicRow,{row},row.topicId))}):J.jsx(Empty,{children:"No topics are available in this subject yet."})
    ]})
  ]});
}

export{Progress as component};
