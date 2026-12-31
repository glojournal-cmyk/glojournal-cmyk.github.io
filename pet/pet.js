import '../assets/player-ux-20261013.js?v=20261026-bio-year9-savefix2&ux=20261021-ipad-shell-lock3&uxfix=20261022-priority-ux1&runtime=a165202612310001';
import {MAX_PET_LEVEL, EVOLUTION_COSTS, STAGE_NAMES, clampPetLevel, ADVANCED_FORMS} from './pet-evolution-config-20261012.js?v=20261019-baphomet1&ux=20261013-corrections2';
import {petArtUrl, spriteStyle, applyPetSprite} from '/pet/pet-art-hd-20261009.js?v=20261019-baphomet1&ux=20261013-corrections2';
const APP_KEY = "lux-scholar-garden-v1";
const PET_KEY = "lux-pet-companion-v1";

const pets = [
  {id:"moss-hornling",name:"Moss Hornling",tag:"A little forest heart, always finding light."},
  {id:"antler-bean",name:"Baphomet",tag:"A wicked little imp grows into a formidable shadow assassin."},
  {id:"inkling",name:"Inkling",tag:"Ideas take many forms."},
  {id:"pebble-wisp",name:"Pebble Wisp",tag:"Quiet things hold great wonder."},
  {id:"moon-puff",name:"Moon Puff",tag:"A dreamer by nature."},
  {id:"mothling",name:"Starling Fox",tag:"A little star grows into a fearless celestial archer."},
  {id:"bloom-snail",name:"Starlight Kitten",tag:"Little wonders grow into starlight."},
  {id:"velvet-batling",name:"Shadow Wolf",tag:"From a little moonlit wolf to a fearless night archer."},
  {id:"sprig-dragon",name:"Celestial Unicorn",tag:"From little unicorn to celestial shield guardian."},
  {id:"star-toadlet",name:"Bookish Duck Healer",tag:"From a little scholar duckling to a celestial healer."},
  {id:"snow-owl",name:"Moonveil Owl",tag:"A white guardian of hard-won knowledge.",secret:true},
  {id:"night-spider",name:"Nocturne Spider",tag:"A velvet weaver of patient discoveries.",secret:true}
];
const character = {
  "moss-hornling": {nature:"Gentle, stubborn and quietly brave",habit:"Plants a seed wherever it finds a difficult question.",forms:["Tiny forest scout","Leaf-horn forager","Mossland runner","Canopy guardian","Ancient grove keeper"]},
  "antler-bean": {nature:"Mischievous, sharp-eyed and daring",habit:"Turns every clever discovery into a new shadow skill.",forms:["Imp Kidling","Wicked Scout","Night Prowler","Horned Stalker","Shadow Initiate"]},
  "inkling": {nature:"Inventive, quick and a little dramatic",habit:"Draws ideas in the air with its ink-feather tail.",forms:["First spark of ink","Curl-tailed sketcher","Quill-wing scholar","Ink phoenix","Midnight master phoenix"]},
  "pebble-wisp": {nature:"Patient, observant and surprisingly funny",habit:"Rearranges its stones whenever a puzzle clicks.",forms:["Little floating pebble","Orbiting stones","Rune cluster","Stone sentinel","Crystal constellation"]},
  "moon-puff": {nature:"Dreamy, kind and fiercely attentive",habit:"Keeps a tiny light on for lessons worth revisiting.",forms:["Sleepy moon cloud","Crescent-eared puff","Moon hare","Lunar runner","Cloud-tail guardian","Starlight Cloud Walker","Standing Moon Sprite","Moon-Hare Hybrid","Lunar Maiden","Celestial Moon Guardian"]},
  "mothling": {nature:"Curious, spirited, observant and courageously playful",habit:"Follows each bright idea like a trail of stars.",forms:["Curious Pup","Brighter Steps","Growing Radiance","Starlit Companion","Celestial Guardian"]},
  "bloom-snail": {nature:"Curious, loyal and quietly courageous",habit:"Gathers starlight through learning, growing into a celestial guardian.",forms:["Starlight Kitten","Leaf Kitten","Blossom Kitten","Moonlit Cat","Garden Sentinel"]},
  "velvet-batling": {nature:"Brave, loyal and quietly determined",habit:"Studies by moonlight and follows each new discovery.",forms:["Moonlit Pup","Growing Guardian","Star-touched Wolf","Night Sentinel","Lunar Guardian"]},
  "sprig-dragon": {nature:"Bold, protective and endlessly curious",habit:"Guards new knowledge until it takes root.",forms:["Starflower Foal","Blooming Unicorn","Celestial Steed","Winged Guardian","Celestial Alicorn"]},
  "star-toadlet": {nature:"Curious, gentle and always ready to help",habit:"Learns healing magic one book and one kind deed at a time.",forms:["Little Healer","Curious Apprentice","Potion Helper","Winged Junior Healer","Duckling Adept"]},
  "snow-owl": {nature:"Watchful, wise and quietly brave",habit:"Keeps a moonlit watch over every lesson mastered.",forms:["Snowy owlet","White-wing scout","Moon-wing scholar","Lunar guardian","Moonlit companion"]},
  "night-spider": {nature:"Patient, daring and brilliantly resourceful",habit:"Weaves the lessons you remembered into silver threads.",forms:["Velvet spiderling","Night runner","Obsidian hunter","Web guardian","Umbral bloom"]}
};

// A companion has at most 10 forms. Moon Puff already specifies custom LV6–10,
// so appending another 5 advanced forms would create duplicate LV11–15 cards.
for (const [id, identity] of Object.entries(character)) {
  identity.forms = [...identity.forms, ...(ADVANCED_FORMS[id] || [])].slice(0, MAX_PET_LEVEL);
}
const stageNames = STAGE_NAMES;
const evolutionCosts = EVOLUTION_COSTS;
const stageCopy = [
  "A small companion has joined the Scholar’s Garden.",
  "Curiosity is beginning to show in every little habit.",
  "Your companion now carries the marks of serious study.",
  "The garden and your learning have started to grow together.",
  "A prestige companion shaped by sustained mastery.",
  "A new chapter of growth, earned one lesson at a time.",
  "A radiant guardian of your growing knowledge.",
  "A celestial familiar with a shape all its own.",
  "A mythic companion shaped by patient, lasting study.",
  "Your companion’s final evolution celebrates a long journey together."
];

const subjectMeta = {
  latin:{label:"Latin",icon:"❦"},
  french:{label:"French",icon:"✿"},
  biology:{label:"Biology",icon:"🌿"},
  chemistry:{label:"Chemistry",icon:"⚗"},
  physics:{label:"Physics",icon:"✦"},
  english:{label:"English",icon:"✎"}
};

const petVoices = {
  "moss-hornling":{close:"Moss Hornling senses new growth",due:"Moss Hornling rustles a reminder",steady:"Moss Hornling sees steady roots",waiting:"Moss Hornling is ready to grow"},
  "antler-bean":{close:"Baphomet senses a breakthrough",due:"Baphomet has a shadowy reminder",steady:"Baphomet notices every smart move",waiting:"Baphomet is ready for her first mission"},
  "inkling":{close:"Inkling has an idea",due:"Inkling marks a page to revisit",steady:"Inkling records your progress",waiting:"Inkling opens a fresh page"},
  "pebble-wisp":{close:"Pebble Wisp feels the answer near",due:"Pebble Wisp leaves a gentle reminder",steady:"Pebble Wisp notices every small step",waiting:"Pebble Wisp waits beside the first step"},
  "moon-puff":{close:"Moon Puff sees mastery on the horizon",due:"Moon Puff lights the way back",steady:"Moon Puff glows with steady progress",waiting:"Moon Puff is watching for the first spark"},
  "mothling":{close:"Starling Fox senses a new discovery",due:"Starling Fox brings back an important review",steady:"Starling Fox celebrates your growing skills",waiting:"Starling Fox is ready for its first adventure"},
  "bloom-snail":{close:"Starlight Kitten senses a new skill awakening",due:"Starlight Kitten has a review to share",steady:"Starlight Kitten celebrates your steady progress",waiting:"Starlight Kitten is waiting for the first spark"},
  "velvet-batling":{close:"Shadow Wolf senses mastery approaching",due:"Shadow Wolf brings a moonlit reminder",steady:"Shadow Wolf celebrates steady progress",waiting:"Shadow Wolf is ready for the first quest"},
  "sprig-dragon":{close:"Celestial Unicorn guards a nearly-mastered skill",due:"Celestial Unicorn protects an important review",steady:"Celestial Unicorn sees your knowledge growing",waiting:"Celestial Unicorn is ready for the first quest"},
  "star-toadlet":{close:"Bookish Duck Healer sees a breakthrough",due:"Bookish Duck Healer has a gentle review reminder",steady:"Bookish Duck Healer celebrates your progress",waiting:"Bookish Duck Healer opens the first healing book"},
  "snow-owl":{close:"Moonveil Owl sees a breakthrough",due:"Moonveil Owl remembers the path",steady:"Moonveil Owl watches your progress",waiting:"Moonveil Owl waits for a new discovery"},
  "night-spider":{close:"Nocturne Spider senses a breakthrough",due:"Nocturne Spider leaves a silver thread",steady:"Nocturne Spider sees your steady work",waiting:"Nocturne Spider waits in the quiet"}
};


function readAppState(){
  try{
    const raw=localStorage.getItem(APP_KEY);
    if(!raw) return {};
    const parsed=JSON.parse(raw);
    return parsed?.state || parsed || {};
  }catch{return {}}
}
function readPet(){
  try{
    const raw=localStorage.getItem(PET_KEY);
    const parsed=raw?JSON.parse(raw):{};
    if(raw&&(!parsed||typeof parsed!=="object"||Array.isArray(parsed))) throw new Error("Saved Pet wallet is not an object");
    // A parseable but structurally corrupt wallet must never silently reset MP or pet levels.
    if(raw){
      if(parsed.masteryPoints!==undefined&&(!Number.isFinite(parsed.masteryPoints)||parsed.masteryPoints<0))
        throw new Error("Saved Pet masteryPoints is invalid");
      for(const key of ["petLevels","unlockedSecrets","mpLedger","careByPet"]){
        if(parsed[key]!==undefined&&(parsed[key]===null||typeof parsed[key]!=="object"||Array.isArray(parsed[key])))
          throw new Error("Saved Pet "+key+" is invalid");
      }
      if(parsed.mpTransactions!==undefined&&!Array.isArray(parsed.mpTransactions))
        throw new Error("Saved Pet mpTransactions is invalid");
      if(parsed.petLevels&&Object.values(parsed.petLevels).some(level=>!Number.isInteger(level)||level<1||level>MAX_PET_LEVEL))
        throw new Error("Saved Pet petLevels contains invalid level");
    }
    window.__luxPetReadFailed=false;
    const chosen=pets.find(p=>p.id===parsed?.species);
    const species=chosen&&(!chosen.secret||parsed?.unlockedSecrets?.[chosen.id])?chosen.id:"moss-hornling";
    const petLevels=parsed?.petLevels&&typeof parsed.petLevels==="object"?{...parsed.petLevels}:{};
    if(!petLevels[species]&&Number(parsed?.highestStage)>1) petLevels[species]=clampPetLevel(parsed.highestStage);
    for(const p of pets) petLevels[p.id]=clampPetLevel(petLevels[p.id]);
    return {
      ...parsed,
      species,
      name:String(parsed?.name||"").trim(),
      masteryPoints:Math.max(0,Number(parsed?.masteryPoints)||0),
      petLevels
    };
  }catch(error){window.__luxPetReadFailed=true;console.error("Pet wallet unreadable; saving blocked to prevent data loss",error);return {species:"moss-hornling",name:"",masteryPoints:0,petLevels:Object.fromEntries(pets.map(p=>[p.id,1]))}}
}
async function transactPet(id,identity,compute){
 try{
   await window.__luxPrimaryProgressCodec.walletCommit(id,identity,()=>{
    const current=readPet()
    if(window.__luxPetReadFailed)throw Error('Wallet inaccessible')
    savePet(compute(current))
   })
   window.dispatchEvent(new CustomEvent("scholar:pet-changed"))
   return true
 }catch(e){
  window.__luxPetUnlockSaveFailed=true
  document.getElementById('petSubtitle').textContent='Wallet change unverified. Reopen to reconcile.'
  return false
 }
}
function savePet(next){
  if(window.__luxPetReadFailed) throw new Error("Pet wallet is unreadable. Save blocked to protect existing wallet. Export a backup before recovery.");
  const encoded=JSON.stringify(next);
  localStorage.setItem(PET_KEY,encoded);
  if(localStorage.getItem(PET_KEY)!==encoded){
    throw new Error("Pet save verification failed. Existing progress was not confirmed.");
  }

}
function todayKey(){
  const d=new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
}
function inferSubject(topicId=""){
  const id=String(topicId).toLowerCase();
  if(id.startsWith("la-")||id.startsWith("latin")) return "latin";
  if(id.startsWith("fr-")||id.startsWith("french")) return "french";
  if(id.startsWith("bio-")||id.startsWith("bi-")) return "biology";
  if(id.startsWith("chem-")||id.startsWith("ch-")) return "chemistry";
  if(id.startsWith("phys-")||id.startsWith("ph-")) return "physics";
  if(id.startsWith("eng-")||id.startsWith("en-")) return "english";
  return null;
}
function prettyTopic(topicId=""){
  return String(topicId)
    .replace(/^(latin|french|bio|bi|chem|ch|phys|ph|eng|en)-legacy-/i,"")
    .replace(/^(la|fr|bio|bi|chem|ch|phys|ph|eng|en)-y\d+-/i,"")
    .replace(/^(latin|french|biology|chemistry|physics|english)-/i,"")
    .replace(/-/g," ")
    .replace(/\b\w/g,c=>c.toUpperCase()) || "Focus topic";
}
function masteredRows(state){
  return Object.entries(state.topicStats||{}).filter(([,s])=>s?.state==="mastered");
}
function masteryCount(state){return masteredRows(state).length}
function hiddenUnlocked(pet,id,state){
  const leaves=masteryCount(state);
  const passes=retentionPasses(state);
  return Boolean(pet.unlockedSecrets?.[id]) || (id==="snow-owl"?leaves>=5:leaves>=10&&passes>=2);
}
function syncHiddenUnlocks(pet,state){
  const ids=["snow-owl","night-spider"];
  const newlyUnlocked=ids.filter(id=>!pet.unlockedSecrets?.[id]&&hiddenUnlocked(pet,id,state));
  if(!newlyUnlocked.length){window.__luxPetUnlockSaveFailed=false;return pet;}
  const next={...pet,unlockedSecrets:{...pet.unlockedSecrets}};
  newlyUnlocked.forEach(id=>next.unlockedSecrets[id]=true);
  try{
    void transactPet("unlock:"+JSON.stringify(newlyUnlocked),newlyUnlocked,live=>{
     if(!newlyUnlocked.every(id=>hiddenUnlocked(live,id,readAppState())))throw Error('Unlock evidence changed')
     return {...live,unlockedSecrets:{...live.unlockedSecrets,...Object.fromEntries(newlyUnlocked.map(id=>[id,true]))}}
    })
    return pet;
  }catch(error){
    window.__luxPetUnlockSaveFailed=true;
    console.error("Pet secret unlock could not be saved; original wallet preserved",error);
    return pet;
  }
}
function petLevel(pet,species=pet.species){return clampPetLevel(pet.petLevels?.[species])}
function evolutionCost(stage){return stage>=MAX_PET_LEVEL?0:evolutionCosts[stage-1]}
function stageProgress(points,stage){return stage>=MAX_PET_LEVEL?100:Math.max(0,Math.min(100,Math.round((points/evolutionCost(stage))*100)))}
function dueMasteryCount(state){
  const today=todayKey();
  let count=0;
  for(const review of Object.values(state.reviews||{})){
    if(!review?.due||review.due>today) continue;
    const topicId=review.topicId;
    if(topicId && state.topicStats?.[topicId]?.state==="mastered") count++;
  }
  for(const stat of Object.values(state.skillStats||{})){
    if(stat?.retentionDue && stat.retentionDue<=today && (stat.retentionReady||stat.retentionPasses>0)) count++;
  }
  return count;
}
function retentionPasses(state){
  return Object.values(state.skillStats||{}).reduce((n,s)=>n+(Number(s?.retentionPasses)||0),0);
}
function closeToMastery(state){
  const candidates=Object.entries(state.topicStats||{}).map(([id,raw])=>{
    const attempted=Number(raw?.attempted)||0;
    const correct=Number(raw?.correct)||0;
    const accuracy=attempted?correct/attempted:0;
    const production=Number(raw?.productionCorrect)||0;
    if(raw?.state==="mastered"||attempted<3) return null;
    const evidence=Math.min(1,attempted/6);
    const acc=Math.min(1,accuracy/.85);
    const productionScore=production>0?1:0;
    const score=evidence*.45+acc*.4+productionScore*.15;
    return {id,attempted,accuracy,production,score,subject:inferSubject(id)};
  }).filter(Boolean).sort((a,b)=>b.score-a.score);
  return candidates[0]||null;
}
function subjectCounts(state){
  const counts={latin:0,french:0,biology:0,chemistry:0,physics:0,english:0};
  for(const [id] of masteredRows(state)){
    const s=inferSubject(id);
    if(s in counts) counts[s]++;
  }
  return counts;
}
function growthMessage(state,species){
  const voice=petVoices[species]||petVoices["moss-hornling"];
  const due=dueMasteryCount(state);
  const close=closeToMastery(state);
  if(close && close.score>.62){
    const subject=subjectMeta[close.subject]?.label||"Study";
    return {
      title:voice.close,
      body:`A little more focused ${subject} practice could bring the next Mastery Leaf.`
    };
  }
  if(due>0){
    return {
      title:voice.due,
      body:`${due} mastered ${due===1?"item is":"items are"} ready for retention. Nothing is lost — they simply need refreshing.`
    };
  }
  const leaves=masteryCount(state);
  return leaves
    ? {title:voice.steady,body:`${leaves} Mastery ${leaves===1?"Leaf":"Leaves"} gathered through real learning evidence.`}
    : {title:voice.waiting,body:"The first Mastery Leaf appears when a topic reaches formal Mastery."};
}
function glowLabel(state){
  const due=dueMasteryCount(state);
  if(due===0) return "Bright";
  if(due<=2) return "Ready";
  return "Resting";
}
function petDisplayName(pet){
  const legacyDefault = (pet.species === "sprig-dragon" && pet.name === "Sprig Dragon") || (pet.species === "star-toadlet" && pet.name === "Star Toadlet") || (pet.species === "antler-bean" && pet.name === "Antler Bean");
  return (legacyDefault ? "" : pet.name) || pets.find(p=>p.id===pet.species)?.name || "Companion";
}
function petById(id){return pets.find(p=>p.id===id)||pets[0]}
function render(){
  const state=readAppState();
  const loadedPet=readPet();
  if(window.__luxPetReadFailed){
    document.getElementById("petTitle").textContent="Pet data needs recovery";
    document.getElementById("petSubtitle").textContent="Saved wallet could not be read. No pet changes will be saved.";
    let panel=document.getElementById("mp-wallet-history");
    if(!panel){panel=document.createElement("details");panel.id="mp-wallet-history";panel.className="pet-card";document.querySelector("main")?.append(panel)}
    panel.open=true;
    panel.innerHTML="<summary>Pet wallet recovery</summary><p>Original storage has been protected from overwriting. Export the raw diagnostic before attempting repair.</p>";
    installPetWalletSnapshotExport();
    return;
  }
  const pet=syncHiddenUnlocks(loadedPet,state);
  let warning=document.getElementById("pet-unlock-save-warning");
  if(window.__luxPetUnlockSaveFailed){
    if(!warning){warning=document.createElement("p");warning.id="pet-unlock-save-warning";warning.setAttribute("role","status");warning.style.cssText="padding:8px;border:1px solid #b78b48;border-radius:8px";document.querySelector("main")?.prepend(warning)}
    if(warning)warning.textContent="A pet unlock could not be saved. Keep the app open and retry after freeing storage; no existing pet data was reset.";
  }else warning?.remove();
  const species=petById(pet.species);
  const leaves=masteryCount(state);
  const stage=petLevel(pet);
  const cost=evolutionCost(stage);
  const balance=pet.masteryPoints;
  const progress=stageProgress(balance,stage);
  const due=dueMasteryCount(state);
  const passes=retentionPasses(state);
  const msg=growthMessage(state,pet.species);
  const counts=subjectCounts(state);

  document.title=`${petDisplayName(pet)} · Companion Corner · Lux et Labor`;
  document.getElementById("petTitle").textContent=petDisplayName(pet);
  document.getElementById("petSubtitle").textContent=species.tag;
  const identity=character[pet.species];
  document.getElementById("petPersonality").innerHTML=`<strong>${identity.nature}</strong><span>${identity.habit}</span>`;
  document.getElementById("petFormGrid").innerHTML=identity.forms.slice(0,MAX_PET_LEVEL).map((form,i)=>`<div class="pet-form ${stage===i+1?"is-current":""}"><span class="pet-form-art pet-sprite" style="${spriteStyle(pet.species,i+1)}" role="img" aria-label="${species.name}, level ${i+1}: ${form}"></span><span class="pet-form-level">Level ${i+1}${stage===i+1?" · Current":""}</span><strong>${form}</strong><small>${i+1<=stage?"Unlocked":`${evolutionCosts.slice(stage-1,i).reduce((a,b)=>a+b,0)} MP from your current level · ${Math.max(0,evolutionCosts.slice(stage-1,i).reduce((a,b)=>a+b,0)-balance)} MP more needed`}</small></div>`).join("");
  document.getElementById("evolutionTitle").textContent=`${MAX_PET_LEVEL} evolution forms`;
  let nextPreview=document.getElementById("pet-next-preview");
  if(!nextPreview){nextPreview=document.createElement("section");nextPreview.id="pet-next-preview";nextPreview.setAttribute("aria-label","Next evolution preview");document.querySelector(".pet-progress-wrap").before(nextPreview)}
  nextPreview.replaceChildren();
  if(stage<MAX_PET_LEVEL){
   const art=document.createElement("span");art.className="pet-sprite";art.setAttribute("role","img");art.setAttribute("aria-label",`${species.name} · Level ${stage+1}`);art.setAttribute("style",spriteStyle(pet.species,stage+1));
   const copy=document.createElement("div"),label=document.createElement("strong"),name=document.createElement("p"),earn=document.createElement("p");
   label.textContent=`Next · Level ${stage+1}`;name.textContent=identity.forms[stage];earn.textContent="Earn MP by mastering a new topic (+10) or passing a due review (+2).";copy.append(label,name,earn);nextPreview.append(art,copy);
  }else{const p=document.createElement("p");p.textContent="All 10 forms unlocked. You can grow another companion with your shared MP.";nextPreview.append(p)}
  const petImage=document.getElementById("petImage");
  applyPetSprite(petImage,pet.species,stage);
  petImage.setAttribute("aria-label",`${petDisplayName(pet)} · ${stageNames[stage-1]}`);
  document.getElementById("petAvatar").className=`pet-avatar stage-${stage}`;
  document.getElementById("petAura").className=`pet-aura stage-${stage}`;
  document.getElementById("stageLabel").textContent=`Stage ${stage} · ${stageNames[stage-1]}`;
  document.getElementById("stageNote").textContent=stageCopy[stage-1];
  document.getElementById("leafCount").textContent=leaves;
  document.getElementById("mpCount").textContent=balance;
  document.getElementById("retentionCount").textContent=passes;
  document.getElementById("glowStatus").textContent=glowLabel(state);
  document.getElementById("growthBar").style.width=`${progress}%`;
  document.getElementById("growthPct").textContent=stage>=MAX_PET_LEVEL?"Level 10":`${progress}%`;
  const mpRequirement=document.getElementById("nextText");
  // Restore the intended paint on every wallet render, including Safari re-entry.
  if(document.body.classList.contains("pet-sanctuary-preview")){
    mpRequirement.style.setProperty("color","#fff0d3","important");
    mpRequirement.style.setProperty("-webkit-text-fill-color","#fff0d3","important");
  }
  mpRequirement.textContent=stage>=MAX_PET_LEVEL
    ?"Level 10 reached. New MP stays in your shared wallet."
    :`${Math.max(0,cost-balance)} MP more needed for Level ${stage+1}.`;
  const evolveButton=document.getElementById("evolvePet");
  evolveButton.hidden=stage>=MAX_PET_LEVEL;
  evolveButton.disabled=stage>=MAX_PET_LEVEL||balance<cost;
  evolveButton.textContent=stage>=MAX_PET_LEVEL?"Level 10 reached":`Evolve ${petDisplayName(pet)} — ${cost} MP`;
  document.getElementById("evolveBalance").textContent=stage>=MAX_PET_LEVEL
    ?`${balance} MP available for another companion.`
    :`Balance after evolution: ${Math.max(0,balance-cost)} MP`;
  document.getElementById("messageTitle").textContent=msg.title;
  document.getElementById("messageBody").textContent=msg.body;
  document.getElementById("petNameInput").value=((pet.species==="sprig-dragon"&&pet.name==="Sprig Dragon")||(pet.species==="star-toadlet"&&pet.name==="Star Toadlet")||(pet.species==="antler-bean"&&pet.name==="Antler Bean"))?"":(pet.name||"");

  const steps=document.getElementById("stageSteps");
  steps.innerHTML=stageNames.map((name,i)=>{
    const n=i+1;
    const cls=n<stage?"done":n===stage?"current":"";
    return `<div class="pet-step ${cls}"><b>${n}</b><br>${name.replace(" Companion","").replace(" Familiar","")}${n>1?`<small>${evolutionCosts[n-2]} MP</small>`:""}</div>`;
  }).join("");

  const charms=document.getElementById("subjectCharms");
  const charmRows=Object.entries(counts).filter(([,n])=>n>0);
  charms.innerHTML=charmRows.length
    ?charmRows.map(([id,n])=>`<span class="pet-charm">${subjectMeta[id].icon} ${subjectMeta[id].label} · ${n}</span>`).join("")
    :'<span class="pet-charm">Master a topic to add the first subject mark.</span>';

  renderChooser(pet,state);renderWallet(pet);

  document.getElementById("dueNote").textContent=due>0
    ?`${due} retention item${due===1?"":"s"} currently ready.`
    :"No mastered material is currently overdue.";
}
function renderChooser(pet,state){
  const grid=document.getElementById("petGrid");
  const leaves=masteryCount(state),passes=retentionPasses(state);
  grid.innerHTML=pets.map(p=>{
    const locked=p.secret&&!hiddenUnlocked(pet,p.id,state);
    const requirement=p.id==="snow-owl"
      ? `${Math.min(leaves,5)}/5 formal Mastery topics`
      : `${Math.min(leaves,10)}/10 formal Mastery topics · ${Math.min(passes,2)}/2 retention passes`;
    return `<button class="pet-choice ${p.secret?"pet-choice-secret":""} ${pet.species===p.id?"selected":""} ${locked?"is-locked":""}" type="button" data-pet="${p.id}" aria-label="${locked?`Secret companion locked: ${requirement}`:`Choose ${p.name}`}" ${locked?"disabled":""}>
      ${locked?'<span class="pet-secret-silhouette" aria-hidden="true">✦</span>':`<span class="pet-choice-art pet-sprite" style="${spriteStyle(p.id,petLevel(pet,p.id))}" aria-hidden="true"></span>`}
      <b>${locked?"Secret companion":p.name}</b><small>${locked?requirement:p.tag}</small>
      <span class="pet-choice-level">${locked?"Undiscovered":`Level ${petLevel(pet,p.id)}`}</span>${!locked&&petLevel(pet,p.id)<MAX_PET_LEVEL?`<small>Next level: ${evolutionCost(petLevel(pet,p.id))} MP · ${Math.max(0,evolutionCost(petLevel(pet,p.id))-pet.masteryPoints)} MP more needed</small>`:""}
      <span class="selected-mark">Current companion</span>
    </button>`;
  }).join("");
}
function buildChooser(){
  const grid=document.getElementById("petGrid");
  grid.addEventListener("click",async event=>{
    const btn=event.target.closest(".pet-choice");
    if(!btn||btn.disabled) return;
    const current=readPet();
    if(pets.find(p=>p.id===btn.dataset.pet)?.secret&&!hiddenUnlocked(current,btn.dataset.pet,readAppState())) return;
    if(!await transactPet(crypto.randomUUID(),["species",btn.dataset.pet],live=>({...live,species:btn.dataset.pet})))return;
    render();
    document.getElementById("petChooserDialog")?.close();
  });
}
const chooserDialog=document.getElementById("petChooserDialog");
for(const id of ["openPetChooser","openPetCollection"]){
  document.getElementById(id)?.addEventListener("click",()=>chooserDialog?.showModal());
}
document.getElementById("closePetChooser")?.addEventListener("click",()=>chooserDialog?.close());
chooserDialog?.addEventListener("click",event=>{
  if(event.target===chooserDialog) chooserDialog.close();
});
document.getElementById("saveName").addEventListener("click",async()=>{
  const current=readPet();
  const name=document.getElementById("petNameInput").value.trim().slice(0,28);
  if(!await transactPet(crypto.randomUUID(),["rename",name],live=>({...live,name})))return;
  render();
});
document.getElementById("petNameInput").addEventListener("keydown",e=>{
  if(e.key==="Enter") document.getElementById("saveName").click();
});
document.getElementById("evolvePet").addEventListener("click",()=>{
  const pet=readPet();
  const stage=petLevel(pet);
  const cost=evolutionCost(stage);
  if(stage>=MAX_PET_LEVEL||pet.masteryPoints<cost) return;
  document.getElementById("confirmTitle").textContent=`Evolve ${petDisplayName(pet)}?`;
  document.getElementById("confirmCopy").textContent=`Level ${stage} → Level ${stage+1} costs ${cost} MP. Your balance will be ${pet.masteryPoints-cost} MP.`;
  document.getElementById("confirmEvolution").showModal();
});
document.getElementById("cancelEvolution").addEventListener("click",()=>document.getElementById("confirmEvolution").close());
document.getElementById("confirmEvolutionButton").addEventListener("click",async()=>{
  const pet=readPet();
  const stage=petLevel(pet);
  const cost=evolutionCost(stage);
  if(stage>=MAX_PET_LEVEL||pet.masteryPoints<cost){document.getElementById("confirmEvolution").close();render();return}
  const id='evolution:'+pet.species+':'+stage
  if(!await transactPet(id,[pet.species,stage,cost],live=>{
   if(live.species!==pet.species||petLevel(live)!==stage||live.masteryPoints<cost)throw Error('Evolution changed')
   return {...live,masteryPoints:live.masteryPoints-cost,petLevels:{...live.petLevels,[live.species]:stage+1},mpTransactions:[...(live.mpTransactions||[]),{id,kind:'evolution',species:live.species,from:stage,to:stage+1,amount:-cost,balance:live.masteryPoints-cost,at:new Date().toISOString()}]}
  }))return;
  document.getElementById("confirmEvolution").close();
  render();
});
window.addEventListener("storage",render);
window.addEventListener("focus",render);
window.addEventListener("scholar:pet-changed",render);
window.addEventListener("scholar:mp-changed",render);

function walletRows(pet){
 const earned=Object.entries(pet.mpLedger||{}).map(([id,row])=>({...row,id,at:row.earnedAt}));
 return [...earned,...(pet.mpTransactions||[])].sort((a,b)=>String(b.at||'').localeCompare(String(a.at||'')));
}
function safeWalletText(value){return String(value||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
let walletCatalog;
function renderWallet(pet){
 let panel=document.getElementById('mp-wallet-history');if(!panel){panel=document.createElement('details');panel.id='mp-wallet-history';panel.className='pet-card';document.querySelector('main').append(panel)}
 const rows=walletRows(pet),names=walletCatalog||{};
 panel.innerHTML=`<summary>Mastery Points · wallet history</summary><p>Available: <b>${pet.masteryPoints} MP</b>. First mastery: +10 MP; a qualifying retention pass: +2 MP. Each evolution spends MP on the selected companion only.</p><p>Earlier spending before this update was not recorded. Your saved balance is preserved.</p>${rows.length?`<table><thead><tr><th>Date</th><th>Reason</th><th>MP</th></tr></thead><tbody>${rows.slice(0,100).map(row=>`<tr><td>${safeWalletText(row.at?new Date(row.at).toLocaleString('en-GB'):'Earlier record')}</td><td>${safeWalletText(row.kind==='evolution'?`${pets.find(p=>p.id===row.species)?.name||'Companion'} · Level ${row.from} → ${row.to}`:`${row.kind==='mastery'?'First mastery':'Retention pass'} · ${names[row.topicId]||'Topic mastery'}`)}</td><td>${Number(row.amount)>0?'+':''}${Number(row.amount)||0}</td></tr>`).join('')}</tbody></table>`:'<p>No recorded transactions yet. Earn MP through formal mastery and retention.</p>'}`;
 installPetWalletSnapshotExport();
 if(!document.getElementById("petMpReallocationLink")){const link=document.createElement("a");link.id="petMpReallocationLink";link.href="/mp-reallocation.html";link.textContent="Review one-time MP reallocation";link.style.cssText="display:block;margin:10px 0";panel.append(link)}
 if(!document.getElementById("savingAuditLink")){const a=document.createElement("a");a.id="savingAuditLink";a.href="/saving-audit.html";a.textContent="Check all saved rewards, outfits and progress";a.style.cssText="display:block;margin:10px 0";panel.append(a)}
 if(!walletCatalog){walletCatalog={};fetch('/content/catalog.json').then(r=>r.json()).then(d=>{walletCatalog=Object.fromEntries((d.topics||[]).map(t=>[t.topicId,t.title]));renderWallet(readPet())}).catch(()=>{})}
}

function installPetWalletSnapshotExport(){
  const panel=document.getElementById("mp-wallet-history");
  if(!panel||document.getElementById("exportPetWalletSnapshot"))return;
  const button=document.createElement("button");
  button.type="button";
  button.id="exportPetWalletSnapshot";
  button.textContent="Export this pet wallet (diagnostic)";
  button.style.cssText="margin:12px 0;padding:10px 14px;border-radius:10px;cursor:pointer";
  button.addEventListener("click",()=>{
    // Read the same live key as the Pet UI, not the separately hydrated learner state.
    const raw=localStorage.getItem(PET_KEY);
    if(!raw){window.alert("Pet wallet is not saved in this app context. No file created.");return}
    let pet=null;try{pet=JSON.parse(raw)}catch{}
    if(!pet||typeof pet!=="object"||Array.isArray(pet))pet=null;
    const snapshot={app:"lux-scholar-garden",type:"pet-wallet-diagnostic",exportedAt:new Date().toISOString(),
      context:{origin:location.origin,displayMode:matchMedia("(display-mode: standalone)").matches?"standalone":"browser"},
      petCompanion:pet,
      petWalletStorageRaw:localStorage.getItem(PET_KEY),
      petWalletReadFailed:Boolean(window.__luxPetReadFailed)};
    const blob=new Blob([JSON.stringify(snapshot,null,2)],{type:"application/json"});
    const url=URL.createObjectURL(blob),a=document.createElement("a");
    a.download="scholar-pet-wallet-"+new Date().toISOString().slice(0,10)+".json";a.href=url;
    document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
  });
  panel.append(button);
}

buildChooser();
render();
installPetWalletSnapshotExport();
