import {TopicBrowser} from "./topic-browser-20261003.js?v=20261010-chem-marking1&ux=20261013-corrections2";
import{i as e,n as t,t as n}from"./jsx-runtime-Cltr0gcK.js?ux=20261013-corrections2";import{C as r,st as i,Ut as a,dt as loadCatalog}from"./index-BLVOhKhN.js?v=20261026-bio-year9-savefix2&ux=20261013-corrections2&uxfix=20261022-priority-ux1&mpverify=20261030-save-retry3-modeguard2&scienceRecover=20261110a&frenchShopping=20261110a&nov10Fix=20261110c&frenchDaily=20261114b&assignfreeze=20261206b&runtime=3d252bedc0210001";var o=e(t(),1),s=n();

const META={
  latin:{name:"Latin",quote:"Lingua Latina in aeternum.",art:"/art/subjects/latin.jpg"},
  french:{name:"French",quote:"Un monde plus grand t’attend.",art:"/art/subjects/french.jpg"},
  biology:{name:"Biology",quote:"Small wonders, big connections.",art:"/art/subjects/biology.jpg"},
  chemistry:{name:"Chemistry",quote:"Change creates opportunity.",art:"/art/subjects/chemistry.jpg"},
  physics:{name:"Physics",quote:"Curiosity moves the world.",art:"/art/subjects/physics.jpg"},
  english:{name:"English",quote:"Better words, brighter worlds.",art:"/art/subjects/english.jpg"}
};

function subjectFromPath(){
  if(typeof window==="undefined")return"latin";
  const m=window.location.pathname.match(/^\/study\/([^/]+)/);
  return m?.[1]&&META[m[1]]?m[1]:"latin";
}
function pct(n,d){return d?Math.round(n/d*100):0}
function Card({href,title,detail,tone="ivory",children}){
  const bg=tone==="sage"?"rgba(201,210,190,.38)":tone==="blush"?"rgba(235,218,217,.45)":tone==="gold"?"rgba(223,210,164,.28)":"rgba(255,250,240,.82)";
  return (0,s.jsx)("a",{href,className:"block rounded-2xl p-5 transition-transform duration-150 hover:-translate-y-0.5",style:{background:bg,border:"1px solid rgba(23,40,63,.10)",boxShadow:"0 8px 24px rgba(23,40,63,.06)"},children:(0,s.jsxs)("div",{children:[
    (0,s.jsx)("h2",{className:"font-display text-2xl font-semibold text-navy",children:title}),
    (0,s.jsx)("p",{className:"mt-1 text-sm text-muted",children:detail}),
    children
  ]})});
}
function c(){
  loadCatalog();
  const subject=subjectFromPath(),meta=META[subject];
  const year=r(x=>x.year),setYear=r(x=>x.setYear),topicStats=r(x=>x.topicStats||{}),reviews=r(x=>x.reviews||{});
  const catalog=(i(subject,year)||[]).filter(x=>x?.status!=="disabled");
  const mastered=catalog.filter(x=>topicStats?.[x.topicId]?.state==="mastered").length;
  const secure=catalog.filter(x=>["secure","mastered"].includes(topicStats?.[x.topicId]?.state)).length;
  const due=Object.values(reviews||{}).filter(v=>v?.due&&v.due<=a()&&(!v.topicId||catalog.some(x=>x.topicId===v.topicId))).length;
  const masteryPct=pct(mastered,catalog.length),securePct=pct(secure,catalog.length);
  const language=subject==="latin"||subject==="french";
  const focus=catalog.find(x=>topicStats?.[x.topicId]?.state!=="mastered")||catalog[0]||null;
  return (0,s.jsxs)("div",{className:"space-y-6",children:[
    (0,s.jsxs)("header",{className:"study-directory-heading",children:[
      (0,s.jsxs)("div",{children:[(0,s.jsx)("p",{className:"text-xs text-muted",children:"Study · Notes and question bank"}),(0,s.jsx)("h1",{className:"font-display text-4xl text-navy",children:meta.name}),subject==="latin"&&year===9?(0,s.jsx)("a",{href:"/assessment/latin-oct17/practice/",className:"inline-block mt-2 text-sm font-semibold",style:{color:"#176b6c"},children:"New · October question bank →"}):null]}),
      (0,s.jsxs)("label",{className:"study-directory-year",children:[(0,s.jsx)("span",{children:"Study year"}),(0,s.jsxs)("select",{value:year,onChange:e=>setYear(Number(e.target.value)),children:[(0,s.jsx)("option",{value:9,children:"Year 9"}),(0,s.jsx)("option",{value:8,children:"Year 8 · Previous year revision"})]})]})
    ]}),
    (0,s.jsx)("section",{className:"rounded-3xl border border-line bg-card p-5 sm:p-6",children:(0,s.jsx)(TopicBrowser,{topics:catalog,subject,year,stats:topicStats,mode:"directory"},`${subject}:${year}`)}),
    subject==="latin"&&year===9?(0,s.jsx)(Card,{href:"/assessment/latin-oct17/practice/",title:"October Latin · New question bank",detail:"Six lesson topics + core vocabulary · 182 main questions, 92 optional vocabulary questions · answers and marking schemes.",tone:"sage"}):null,
    subject==="chemistry"&&year===9?(0,s.jsx)(Card,{href:"/study/chemistry/exam-revision/",title:"Exam Revision · November Chemistry",detail:"Four teacher-confirmed topics · 134 scoped questions with AQA-style multi-mark papers · mixed papers and end-of-paper marking. Separate from Daily and Mastery.",tone:"sage"}):null,
    subject==="physics"&&year===9?(0,s.jsx)(Card,{href:"/study/physics/mastery/",title:"GCSE Physics · 90-question mastery practice",detail:"20-question GCSE Higher sets with diagrams and end-of-set rubric review. Pilot only: no XP, MP or saved Mastery changes.",tone:"sage"}):null,
    (0,s.jsx)("section",{className:"grid gap-3 sm:grid-cols-2 lg:grid-cols-4",children:[
      {title:"Learn",detail:"Review the notes before formal practice.",href:`/study/${subject}/learn`,tone:"ivory"},
      {title:"Practise",detail:"Formal questions that build mastery evidence.",href:`/study/${subject}/practise`,tone:"sage"},
      {title:"Due Review",detail:due?`${due} retention review${due===1?"":"s"} waiting.`:"Nothing due right now.",href:`/study/${subject}/practise?mode=due`,tone:"blush"},
      {title:"Progress",detail:"See topic mastery and retention.",href:`/study/${subject}/progress`,tone:"gold"}
    ].map(x=>(0,s.jsx)(Card,{...x},x.title))}),
    language?(0,s.jsx)("section",{className:"grid gap-3 sm:grid-cols-2",children:[
      (0,s.jsx)(Card,{href:`/study/${subject}/practise?mode=vocab&scope=revision`,title:"Vocabulary Bank",detail:subject==="french"?"Year 7–8 revision vocabulary only.":"Year 7–8 revision vocabulary only.",tone:"sage"},"vocab"),
      (0,s.jsx)(Card,{href:`/study/${subject}/practise?mode=dictation&scope=revision`,title:"Dictation",detail:"Spaced spelling and recall practice from the learned bank.",tone:"blush"},"dict")
    ]}):null,
    (0,s.jsxs)("section",{className:"rounded-3xl border border-line bg-card p-5",'aria-label':"Study progress",children:[
          (0,s.jsxs)("div",{className:"mt-5 grid gap-3 sm:grid-cols-3",children:[
            (0,s.jsxs)("div",{className:"rounded-2xl p-4",style:{background:"rgba(201,210,190,.35)"},children:[(0,s.jsx)("p",{className:"text-xs uppercase tracking-wide text-muted",children:"Mastered"}),(0,s.jsxs)("p",{className:"mt-1 font-display text-3xl font-semibold text-navy",children:[masteryPct,"%"]}),(0,s.jsxs)("p",{className:"text-xs text-muted",children:[mastered," / ",catalog.length," topics"]})]}),
            (0,s.jsxs)("div",{className:"rounded-2xl p-4",style:{background:"rgba(223,210,164,.26)"},children:[(0,s.jsx)("p",{className:"text-xs uppercase tracking-wide text-muted",children:"Secure + mastered"}),(0,s.jsxs)("p",{className:"mt-1 font-display text-3xl font-semibold text-navy",children:[securePct,"%"]}),(0,s.jsxs)("p",{className:"text-xs text-muted",children:[secure," / ",catalog.length," topics"]})]}),
            (0,s.jsxs)("div",{className:"rounded-2xl p-4",style:{background:"rgba(235,218,217,.38)"},children:[(0,s.jsx)("p",{className:"text-xs uppercase tracking-wide text-muted",children:"Due now"}),(0,s.jsx)("p",{className:"mt-1 font-display text-3xl font-semibold text-navy",children:due}),(0,s.jsx)("p",{className:"text-xs text-muted",children:"retention reviews"})]})
          ]}),
          focus?(0,s.jsxs)("div",{className:"mt-5 rounded-2xl p-4",style:{background:"rgba(97,119,95,.12)",border:"1px solid rgba(97,119,95,.22)"},children:[
            (0,s.jsx)("p",{className:"text-xs font-semibold tracking-[0.15em] text-navy uppercase",children:"Next mastery focus"}),
            (0,s.jsx)("p",{className:"mt-1 font-display text-2xl font-semibold text-navy",children:focus.title}),
            (0,s.jsx)("a",{href:`/study/${subject}/practise?mode=mastery&topic=${encodeURIComponent(focus.topicId)}&year=${year}`,className:"mt-3 inline-flex rounded-full bg-navy px-4 py-2 text-sm font-medium text-card",children:"Work towards mastery →"})
          ]}):null
    ]})
  ]});
}
export{c as component};
