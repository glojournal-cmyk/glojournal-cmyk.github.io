import {recoveryHistory} from './formal-history-date-index-20261228.js?runtime=a168202701010001';
import {publishProgress} from './recovery-core.js?runtime=a168202701010001';
import {dailyURL as higherMathsURL,includeEarnedMaths} from "./math-study/higher-daily-20261125.js?runtime=a168202701010001";
import {restoreCompletedDailyReceipts} from "./daily-completed-session-receipts-20261024.js?runtime=a168202701010001";
import {syncTodayFromDatedRecord} from "./today-record-sync-20261024.js";
import {dailyVocabTotal,legacyFinalCredit} from "./daily-vocab-total-20261020.js?v=20261023-final-credit1&runtime=a168202701010001";
import {usesLanguageVocabulary} from './daily-eligibility-20261230.js';
import {mixedDailyTask} from './daily-subject-scope-20261230.js?runtime=a168202701010001';
import {readOptionalBackupJson,linkedBackupManifest} from "./export-linked-storage-20261023.js";
import {exportV3RecoveryPlans,stageV3RecoveryPlanRestore} from "./daily-v3-recovery-backup-20261206.js?runtime=a168202701010001";
import {readFirstAnswerBackup,mergeProtectedIntoHistory} from "./recovery-first-answer-backup-20261206.js?runtime=a168202701010001";
import "./player-ux-20261013.js?v=20261026-bio-year9-savefix2&ux=20261021-ipad-shell-lock3&uxfix=20261022-priority-ux1&runtime=a168202701010001";
import {mergeDailyRecordRow,mergeDailyHistory,reconcileOriginalCurriculumHistory} from "./daily-record-integrity-20261018.js?v=20261025-scorefix1&dailyfix=20261103b";
import "./daily-ledger-vault-20261023.js?runtime=a168202701010001";
import {readCheckedEvidence,withRestoreReceiptLock,stageRestoreReceipts,readProtectedFirstAnswers,saveMarkedAnswer,readMarkedAnswers,mergeMarkedEvidence} from "./durable-study-evidence-20261018.js?runtime=a168202701010001";
import {recordRecoveryAnswer,canRecover,reconcileRecoveredTaskHistory,prepareUnopenedRecovery,UNOPENED_FALLBACK_TASKS,RECOVERY_IDS,matchesAssignedPracticeEvidence} from "./recovery-task-ledger-20261017.js?v=20261025-recovery-correct1&ten=20261030-1";
import {applyRecoveryReceipts, saveRecoveryReceipt} from "./recovery-receipt-20261018.js?v=20261025-recovery-correct1";
import {curriculumRank,curriculumTopics,curriculumFrontier,curriculumAssignment,curriculumHref,creditCurriculumAttempt} from "./daily-curriculum-20261004.js?v=20261010-chem-marking1&ux=20261013-corrections2";
import {addMasteryEvidence,masteryStage,coveredTopic} from "./mastery-v2-20261018.js?v=20261023-mastery-count20-v1";
import {buildYear8DailyV2,verifiedOct23DatedRow} from "./year8-daily-v2-20261018.js?v=20261025-scorefix2&latinrotation=20261101a&latincapacity=20261107a&dailyfix=20261104-regression1&supply=20261111a&frenchExam=20261114b&y8fill=20261207b&runtime=a168202701010001";
import {V3_START_DATE,buildDailyV3} from "./daily-tasks-v3-20261122.js?v=20261207-standard-b-slots1&runtime=a168202701010001";
import {dailyAcademicReservations} from "./recovery-cross-plan-reservations-20261206.js?runtime=a168202701010001";
import {reconcilePinnedV3RecoveryHistory} from "./daily-v3-pinned-recovery-ledger-20261206.js?runtime=a168202701010001";
import {reconcileV3PracticeRecoveryHistory} from "./daily-v3-practice-recovery-ledger-20261206.js?runtime=a168202701010001";
import {reconcileMathsRecoveryHistory} from "./math-study/higher-recovery-20261206.js?runtime=a168202701010001";
import "./journey-navigation-20261004.js?v=20261024-latin-ipad-date2&ux=20261013-corrections2";
import "./weekly-evidence-20261004.js?ux=20261013-corrections2&runtime=a168202701010001";
import {mistakeReviewTask,creditMistakeReview,retainMistakeReview} from "./mistake-review-plan-20261003.js?v=20261011-storage-qa1&ux=20261013-corrections2";
import("/pet/pet-care-global.js?v=20261026-bio-year9-urgent1&ux=20261013-corrections2&uxfix=20261022-priority-ux1&runtime=a168202701010001").catch(()=>{});
export * from "./index-BLVOhKhN.core.js?v=20261026-bio-year9-savefix2&saveverify=20261030-safe-retry3&modeguard=20261030-2&latinrecover=20261107a&scienceRecover=20261110a&frenchShopping=20261110a&nov10Fix=20261110c&assignfreeze=20261206b&runtime=a168202701010001";
import {
  C as store,prepareRestoreState,withCheckedDay,
  A as medicalOutfitCatalog,
  B as rewardScenes,
  Z as scholarLevelProgress,
  J as rewardRequirements,
  U as collectibles,
  Ut as todayKey,
  Ot as frenchVocab,
  bt as latinVocab,
  ht as englishVocab,
  yt as latinLegacyQuestions,
  Dt as frenchLegacyQuestions,
  Nt as biologyLegacyQuestions,
  st as getTopicCatalog,
} from "./index-BLVOhKhN.core.js?v=20261026-bio-year9-savefix2&saveverify=20261030-safe-retry3&modeguard=20261030-2&latinrecover=20261107a&scienceRecover=20261110a&frenchShopping=20261110a&nov10Fix=20261110c&assignfreeze=20261206b&runtime=a168202701010001";

// festival-xp-rewards-v2: Halloween free, nine paired XP rewards.
// Migrate auto-granted Festival items without changing XP, study or mastery history.
const festivalLooks=medicalOutfitCatalog.filter(o=>o.category==="Festival");
const festivalScenes=rewardScenes.filter(o=>o.category==="Festival" && o.id.startsWith("festival-scene-"));
let syncingFestivalXP=false;
function syncFestivalXPCollections(){
 if(syncingFestivalXP)return;
 const state=store.getState();
 const currentXP=Math.max(0,Number(state.xp)||0);
 const wasMigrated=state.festivalXPRewardsV2===true;
 const oldLooks=Array.isArray(state.unlockedOutfits)?state.unlockedOutfits:["day"];
 const oldScenes=Array.isArray(state.unlockedScenes)?state.unlockedScenes:[];
 const lookIds=new Set(festivalLooks.map(o=>o.id));
 const sceneIds=new Set(festivalScenes.map(o=>o.id));
 const eligibleLooks=festivalLooks.filter(o=>o.free||(o.needIf?.xp??Infinity)<=currentXP).map(o=>o.id);
 const eligibleScenes=festivalScenes.filter(o=>o.free||(o.needIf?.xp??Infinity)<=currentXP).map(o=>o.id);
 // Only the current XP determines Festival ownership. Other earned rewards remain untouched.
 const looks=[...new Set([...oldLooks.filter(id=>!lookIds.has(id)),...eligibleLooks])];
 const scenes=[...new Set([...oldScenes.filter(id=>!sceneIds.has(id)),...eligibleScenes])];
 const equippedOutfit=lookIds.has(state.equippedOutfit)&&!looks.includes(state.equippedOutfit)?"festival-halloween":state.equippedOutfit;
 const equippedScene=sceneIds.has(state.equippedScene)&&!scenes.includes(state.equippedScene)?"festival-scene-halloween":state.equippedScene;
 const changed=!wasMigrated||looks.length!==oldLooks.length||looks.some((id,i)=>id!==oldLooks[i])||scenes.length!==oldScenes.length||scenes.some((id,i)=>id!==oldScenes[i])||equippedOutfit!==state.equippedOutfit||equippedScene!==state.equippedScene;
 if(changed){syncingFestivalXP=true;try{store.setState({unlockedOutfits:looks,unlockedScenes:scenes,equippedOutfit,equippedScene,festivalXPRewardsV2:true});}finally{syncingFestivalXP=false;}}
}
if(typeof window!=="undefined"){
 store.subscribe((next,prior)=>{
   if(next.xp!==prior?.xp||next.unlockedOutfits!==prior?.unlockedOutfits||next.unlockedScenes!==prior?.unlockedScenes||next.equippedOutfit!==prior?.equippedOutfit||next.equippedScene!==prior?.equippedScene)syncFestivalXPCollections();
 });
 store.persist?.onFinishHydration?.(syncFestivalXPCollections);
 queueMicrotask(()=>{if(store.persist?.hasHydrated?.()!==false)syncFestivalXPCollections();});
}
if(typeof window!=="undefined"){
 // The classic iPad reader is loaded before the module graph.
 store.publishProgress=publishProgress;
 store.legacyFinalCredit=legacyFinalCredit;
 window.__luxStore=store;
 window.dispatchEvent(new Event('lux:store-ready'));
 store.subscribe(()=>window.dispatchEvent(new Event("lux:ux-state")));
}

const SUBJECTS = ["latin", "french", "biology", "chemistry", "physics", "english"];
const DAILY_SUBJECTS = ["latin", "french", "biology", "chemistry", "physics"];
const YEAR8_MASTERY_SUBJECTS = ["latin", "french"];
const SUBJECT_LABELS = {
  latin: "Latin",
  french: "French",
  biology: "Biology",
  chemistry: "Chemistry",
  physics: "Physics",
  english: "English",
};
const FRENCH_DAILY_HREF = "/session/french-vocab";
const MASTERY_MIN_ATTEMPTS = 6;
const MASTERY_ACCURACY = 0.85;
const SECURE_MIN_ATTEMPTS = 5;
const SECURE_ACCURACY = 0.8;

// Keep Cat Companion as a genuine multi-day reward even if games are replayed heavily.
const cat = collectibles.find((item) => item.id === "cat-companion");
if (cat) {
  cat.needIf = { ...(cat.needIf || {}), studyDays: Math.max(7, cat.needIf?.studyDays || 0) };
  cat.need = "Play 3 different learning games and complete 12 qualifying learning games across different days, and study on 7 different days";
}

function localDayFromIso(value) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function shiftDay(day, offset) {
  const d = new Date(`${day}T12:00:00`);
  d.setDate(d.getDate() + offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function verifiedLegacyPeDays(state) {
  const peDays = Array.isArray(state.peDays) ? [...new Set(state.peDays)] : [];
  const sessions = Math.max(0, state.peSessions || 0);
  if (!peDays.length || peDays.length !== sessions) return null;

  const today = todayKey();
  const expected = new Set(Array.from({ length: peDays.length }, (_, i) => shiftDay(today, -i)));
  if (!peDays.every((day) => expected.has(day))) return null;

  const fromHistory = [...new Set((state.history || [])
    .filter((entry) => entry?.kind === "pe_complete" && entry?.at)
    .map((entry) => localDayFromIso(entry.at))
    .filter(Boolean))];

  return fromHistory.length < peDays.length ? fromHistory : null;
}

function slug(value) {
  return String(value || "topic")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "topic";
}

function legacyTopicId(subject, topic) {
  const prefix = subject === "biology" ? "bio" : subject === "chemistry" ? "chem" : subject === "physics" ? "phys" : subject === "english" ? "eng" : subject;
  return `${prefix}-legacy-${slug(topic)}`;
}

const SHARED_SKILL_PREFIXES = ["latin", "french", "biology", "chemistry", "physics", "english"];
function canonicalSkill(value) {
  const skill = String(value || "").trim().toLowerCase().replace(/\s+/g, "-");
  return SHARED_SKILL_PREFIXES.some((prefix) => skill.startsWith(`${prefix}:`)) ? skill : null;
}
function getQuestionSkills(item = {}, subject) {
  const known = [...new Set((item.skills || []).map(canonicalSkill).filter(Boolean))];
  if (known.length) return known;
  const resolved = SUBJECTS.includes(subject) ? subject : inferSubjectFromTopic(item.topicId) || null;
  if (!resolved || !SHARED_SKILL_PREFIXES.includes(resolved)) return [];
  const catalogTopic = typeof bC !== "undefined" && bC?.topics?.find((topic) => topic.topicId === item.topicId);
  const text = [
    item.topicId, item.topic, item.topicTitle, item.unitName, catalogTopic?.title, catalogTopic?.unitName,
    item.conceptId, item.prompt, item.stimulus?.text, item.task?.label,
    item.feedback?.short, item.feedback?.remember,
  ].filter(Boolean).join(" ").toLowerCase();
  const out = [];
  const add = (...skills) => skills.forEach((skill) => {
    const value = canonicalSkill(skill);
    if (value && !out.includes(value)) out.push(value);
  });

  if (resolved === "latin") {
    for (const value of ["dative","ablative","accusative","nominative","genitive","vocative"]) if (text.includes(value)) add(`latin:case:${value}`);
    if (/\bcase\b|declen/.test(text)) add("latin:cases");
    for (const value of ["perfect","imperfect","present","pluperfect","future"]) if (text.includes(value)) add(`latin:tense:${value}`);
    const persons = [
      ["1st-singular", /1st\s*(?:person\s*)?singular|first\s+person\s+singular/],
      ["2nd-singular", /2nd\s*(?:person\s*)?singular|second\s+person\s+singular/],
      ["3rd-singular", /3rd\s*(?:person\s*)?singular|third\s+person\s+singular/],
      ["1st-plural", /1st\s*(?:person\s*)?plural|first\s+person\s+plural/],
      ["2nd-plural", /2nd\s*(?:person\s*)?plural|second\s+person\s+plural/],
      ["3rd-plural", /3rd\s*(?:person\s*)?plural|third\s+person\s+plural/],
    ];
    for (const [value, re] of persons) if (re.test(text)) add(`latin:person:${value}`);
    if (/conjug|verb|ending|person|tense|finite verb/.test(text)) add("latin:verb-forms");
    if (/infinitive/.test(text)) add("latin:verb-form:infinitive");
    if (/imperative/.test(text)) add("latin:verb-form:imperative");
    if (/irregular verb/.test(text)) add("latin:verbs:irregular");
    if (/regular verb|verb paradigm/.test(text)) add("latin:verbs:regular");
    if (/\bin\b/.test(text) && /preposition|place|movement|ablative|accusative/.test(text)) add("latin:preposition:in");
    if (/\bad\b/.test(text) && /preposition|movement|accusative/.test(text)) add("latin:preposition:ad");
    if (/\bcum\b/.test(text) && /preposition|ablative/.test(text)) add("latin:preposition:cum");
    if (/preposition/.test(text)) add("latin:prepositions");
    if (/pronoun|\bille\b|\bis ea id\b/.test(text)) add("latin:pronouns");
    if (/possessive/.test(text)) add("latin:possessives");
    if (/adjective/.test(text)) add("latin:adjectives");
    if (/agreement/.test(text)) add("latin:agreement");
    if (/noun/.test(text)) add("latin:nouns");
    if (/dictionary entr/.test(text)) add("latin:dictionary-forms");
    if (/word.?order|syntax|restore the sentence/.test(text)) add("latin:syntax:word-order");
    if (/translat|english → latin|latin → english|choose the exact latin/.test(text)) add("latin:translation");
    if (/comprehension|passage|whole.?passage/.test(text)) add("latin:comprehension");
    if (/set.?text/.test(text)) add("latin:set-text");
    if (/production|english → latin/.test(text)) add("latin:production");
    if (/vocab|meaning|miscellaneous words|stage \d+/.test(text)) add("latin:vocabulary");
    if (/map location|place matters/.test(text)) add("latin:culture:places");
    if (/research question/.test(text)) add("latin:research");
  } else if (resolved === "french") {
    if (item.format === "spelling_restore" || /correct (?:the )?(?:error|spelling)|rewrite correctly|spell(?:ing)?/.test(text)) add("french:spelling");
    if (/accent|é|è|ê|à|ç|ù|ô|î|ï|ë/.test(text) && /accent|spelling|rewrite correctly|correct the error/.test(text)) add("french:accents");
    for (const value of ["present","imperfect","perfect","past","future","conditional"]) if (text.includes(value)) add(`french:tense:${value === "past" ? "past" : value}`);
    if (/pass[ée] compos|past participle/.test(text)) add("french:tense:perfect");
    if (/negat|pas de|ne\s+.*pas/.test(text)) add("french:negation");
    if (/gender|mascul|femin/.test(text)) add("french:gender");
    if (/agree|agreement|plural|adjective/.test(text)) add("french:agreement");
    if (/adjective/.test(text)) add("french:adjectives");
    if (/compar|superlat|plus de|moins de|aussi/.test(text)) add("french:comparisons");
    if (/time|heure|clock|date|numbers|age/.test(text)) add("french:time");
    if (/number|age/.test(text)) add("french:numbers");
    if (/reflexive|routine/.test(text)) add("french:reflexives");
    if (/irregular verb/.test(text)) add("french:verbs:irregular");
    if (/regular present|present pattern/.test(text)) add("french:verbs:regular-present");
    if (/\baller\b/.test(text)) add("french:verb:aller");
    if (/word.?order|sentence|phrase|sentence building/.test(text)) add("french:word-order");
    if (/translat/.test(text)) add("french:translation");
    if (/listen|authentic spoken/.test(text)) add("french:listening");
    if (/speak|conversation|spoken/.test(text)) add("french:speaking");
    if (/postcard|writing|model answer|high-scoring structure/.test(text)) add("french:writing");
    if (/reading|cultural|revolution|marie-antoinette/.test(text)) add("french:reading");
    if (/family|friend|personal information/.test(text)) add("french:vocabulary:family");
    if (/school|classroom|subject/.test(text)) add("french:vocabulary:school");
    if (/town|paris|travel|tourist|station|metro/.test(text)) add("french:vocabulary:travel");
    if (/food|drink|restaurant/.test(text)) add("french:vocabulary:food");
    if (/weather/.test(text)) add("french:vocabulary:weather");
    if (/leisure|activit/.test(text)) add("french:vocabulary:leisure");
    if (/opinion|reason/.test(text)) add("french:opinions");
    if (/daily life|social convention/.test(text)) add("french:vocabulary:daily-life");
    if (/vocab|word|master vocabulary|teacher vocabulary/.test(text)) add("french:vocabulary");
    if (/accuracy|quick rules|targeted practice|mixed assessment|checkpoint|synthesis/.test(text)) add("french:accuracy");
  } else if (resolved === "biology") {
    if (/cell|organelle|nucleus|mitochond|membrane|ribosome|vacuole|cytoplasm|prokary|eukary/.test(text)) add("biology:cells","biology:cell-structure-function");
    if (/specialis|differentiation/.test(text)) add("biology:cell-specialisation");
    if (/microscop/.test(text)) add("biology:microscopy");
    if (/microorganism|aseptic|culture/.test(text)) add("biology:microorganisms");
    if (/chromosome|cell cycle|mitosis/.test(text)) add("biology:cell-cycle-mitosis");
    if (/stem cell/.test(text)) add("biology:stem-cells");
    if (/dna|gene|genome|allele|karyogram|homologous/.test(text)) add("biology:genetics");
    if (/fertilis|inheritance/.test(text)) add("biology:inheritance");
    if (/punnett|probability/.test(text)) add("biology:punnett-squares");
    if (/genetic disorder/.test(text)) add("biology:genetic-disorders");
    if (/variation|mutation/.test(text)) add("biology:variation");
    if (/natural selection|evolution/.test(text)) add("biology:evolution");
    if (/diffusion/.test(text)) add("biology:diffusion");
    if (/osmosis/.test(text)) add("biology:osmosis");
    if (/active transport/.test(text)) add("biology:active-transport");
    if (/respir/.test(text)) add("biology:respiration");
    if (/exercise/.test(text)) add("biology:exercise-response");
    if (/metabolism/.test(text)) add("biology:metabolism");
    if (/photo|chloroplast|chlorophyll|glucose|palisade|starch/.test(text)) add("biology:photosynthesis");
    if (/limiting factor/.test(text)) add("biology:photosynthesis:limiting-factors");
    if (/enzyme/.test(text)) add("biology:enzymes");
    if (/digest|absorption|gut/.test(text)) add("biology:digestion");
    if (/balanced diet|nutrient|nutrition|bmi|basal energy|fats|cholesterol/.test(text)) add("biology:nutrition");
    if (/food test/.test(text)) add("biology:food-tests");
    if (/leaf structure|plant and leaf|mineral ion|greenhouse/.test(text)) add("biology:plant-biology");
    if (/eco|producer|consumer|food chain|food web|trophic|population|community|habitat/.test(text)) add("biology:ecology");
    if (/competition/.test(text)) add("biology:ecology:competition");
    if (/predator|prey|adaptation/.test(text)) add("biology:ecology:adaptations");
    if (/pyramid|energy transfer/.test(text)) add("biology:ecology:energy-transfer");
    if (/pollutant|indicator species|human impact/.test(text)) add("biology:ecology:human-impact");
    if (/classification|binomial|identification key/.test(text)) add("biology:classification");
    if (/drug|alcohol|caffeine|smoking|tobacco/.test(text)) add("biology:health");
    if (/correlation|graph|calculation|unit conversion/.test(text)) add("biology:data-skills");
    if (/practical|variables|control|reliability|validity|conclusion|evidence/.test(text)) add("biology:working-scientifically");
  } else if (resolved === "chemistry") {
    if (/periodic|element|symbol|halogen|alkali|group\s*[17]|newlands|mendeleev/.test(text)) add("chemistry:periodic-table","chemistry:elements");
    if (/atom|particle|proton|neutron|electron|isotope|atomic model/.test(text)) add("chemistry:atomic-structure");
    if (/compound|mixture/.test(text)) add("chemistry:elements-compounds-mixtures");
    if (/formula|valency|balanced equation|conservation of mass/.test(text)) add("chemistry:formulae-equations");
    if (/bond|ionic|covalent/.test(text)) add("chemistry:bonding");
    if (/acid|alkali|neutral|ph|indicator|salt|carbonate/.test(text)) add("chemistry:acids-alkalis");
    if (/reactivity|displacement|rust/.test(text)) add("chemistry:reactivity");
    if (/react|oxid|combust|hydrogenation|hydration|halogenation/.test(text)) add("chemistry:reactions");
    if (/separation|filtration|distillation/.test(text)) add("chemistry:separation");
    if (/chromatograph|\brf\b|reproducib/.test(text)) add("chemistry:chromatography");
    if (/crude oil|fractional distillation|alkane|hydrocarbon/.test(text)) add("chemistry:organic:crude-oil");
    if (/cracking|alkene/.test(text)) add("chemistry:organic:alkenes");
    if (/polymer/.test(text)) add("chemistry:polymers");
    if (/rate of reaction|rates practical|collision theory/.test(text)) add("chemistry:rates");
    if (/atmosphere|greenhouse gas|climate change/.test(text)) add("chemistry:atmosphere");
    if (/earth structure|rock|resource/.test(text)) add("chemistry:earth-resources");
    if (/energy change|exotherm|endotherm/.test(text)) add("chemistry:energy-changes");
    if (/chemical analysis|interpreting evidence/.test(text)) add("chemistry:analysis");
    if (/working scientifically|safety|peer review|practical|graphical analysis/.test(text)) add("chemistry:working-scientifically");
  } else if (resolved === "physics") {
    if (/particle model|kinetic theory|solid|liquid|gas/.test(text)) add("physics:particle-model");
    if (/density/.test(text)) add("physics:density");
    if (/internal energy|heating/.test(text)) add("physics:internal-energy");
    if (/conduction|thermal insulation/.test(text)) add("physics:thermal-transfer");
    if (/infrared|absorption|emission|leslie cube/.test(text)) add("physics:infrared-radiation");
    if (/specific heat capacity/.test(text)) add("physics:specific-heat-capacity");
    if (/change of state|changes of state|melting|boiling|freezing/.test(text)) add("physics:changes-of-state");
    if (/latent heat/.test(text)) add("physics:specific-latent-heat");
    if (/evaporation/.test(text)) add("physics:evaporation");
    if (/boyle|gas pressure/.test(text)) add("physics:gas-pressure");
    if (/pressure/.test(text)) add("physics:pressure");
    if (/wave|frequency|hertz|amplitude|wavelength|sound/.test(text)) add("physics:waves");
    if (/force|newton|friction|weight|balanced|hooke|spring/.test(text)) add("physics:forces");
    if (/hooke|spring/.test(text)) add("physics:hookes-law");
    if (/moment|lever|equilibrium/.test(text)) add("physics:moments");
    if (/energy|joule|kinetic|gravitational|elastic|thermal|chemical|dissipation/.test(text)) add("physics:energy-stores");
    if (/power|watt/.test(text)) add("physics:power");
    if (/efficien/.test(text)) add("physics:efficiency");
    if (/unit|measure|convert|metre|second|kilogram|pascal|watt/.test(text)) add("physics:units");
    if (/speed|velocity|speed-time|distance.*time|motion/.test(text)) add("physics:motion");
    if (/circuit|current|potential difference|voltage/.test(text)) add("physics:circuits");
    if (/resistance|series|parallel/.test(text)) add("physics:resistance");
    if (/magnet|electromagnet|domain|magnetic/.test(text)) add("physics:magnetism");
    if (/light|reflection|refraction|colour|vision|eye/.test(text)) add("physics:light");
    if (/universe|star|gravity|eclipse|stellar/.test(text)) add("physics:space");
    if (/practical|required practical/.test(text)) add("physics:working-scientifically");
  } else if (resolved === "english") {
    if (/language technique|simile|metaphor|alliteration|personification|onomatopoeia|hyperbole|imagery|device/.test(text)) add("english:language-techniques");
    if (/narrative|tone|mood|climax|protagonist|character/.test(text)) add("english:narrative");
    if (/word class|noun|verb|adjective|adverb/.test(text)) add("english:word-classes");
    if (/writing|stanza|paragraph|structure|essay|teal|line of argument/.test(text)) add("english:writing");
    if (/evidence|quote|analysis|explain|critical commentary/.test(text)) add("english:evidence-analysis");
    if (/dystopian|genre|convention/.test(text)) add("english:genre");
    if (/othello|iago|tragedy/.test(text)) add("english:drama");
    if (/northanger|gothic/.test(text)) add("english:gothic");
    if (/journalism|rhetoric|opinion/.test(text)) add("english:journalism");
    if (/ww1|poetry|poem/.test(text)) add("english:poetry");
    if (/context/.test(text)) add("english:context");
  }
  if (!out.length) add(`${resolved}:topic:${slug(item.topicId || item.topic || item.topicTitle || "general")}`);
  return out;
}

const QUESTION_META = new Map();
function addQuestionMeta(items, subject, isVocab = false) {
  for (const item of items || []) {
    if (!item?.id) continue;
    QUESTION_META.set(item.id, {
      subject,
      topicId: legacyTopicId(subject, item.topic || (isVocab ? "vocabulary" : "core")),
      topicTitle: item.topic || (isVocab ? "Vocabulary" : "Core"),
      skills: getQuestionSkills(item, subject),
    });
  }
}
addQuestionMeta(latinVocab, "latin", true);
addQuestionMeta(frenchVocab, "french", true);
addQuestionMeta(englishVocab, "english", true);
addQuestionMeta(latinLegacyQuestions, "latin");
addQuestionMeta(frenchLegacyQuestions, "french");
addQuestionMeta(biologyLegacyQuestions, "biology");

function inferSubjectFromTopic(topicId) {
  const id = String(topicId || "").toLowerCase();
  if (id.startsWith("la-") || id.startsWith("latin")) return "latin";
  if (id.startsWith("fr-") || id.startsWith("french")) return "french";
  if (id.startsWith("bio-") || id.startsWith("bi-")) return "biology";
  if (id.startsWith("chem-") || id.startsWith("ch-")) return "chemistry";
  if (id.startsWith("phys-") || id.startsWith("ph-")) return "physics";
  if (id.startsWith("eng-") || id.startsWith("en-")) return "english";
  return null;
}

function inferAttemptMeta(questionId, subject, meta = {}) {
  const known = QUESTION_META.get(questionId) || {};
  const resolvedSubject = SUBJECTS.includes(subject) ? subject : known.subject || inferSubjectFromTopic(meta.topicId);
  const topicId = meta.topicId || known.topicId || (resolvedSubject ? legacyTopicId(resolvedSubject, "general") : null);
  return {
    ...meta,
    subject: resolvedSubject,
    topicId,
    topicTitle: meta.topicTitle || known.topicTitle || null,
    skills: [...new Set((meta.skills?.length ? meta.skills : known.skills || []).map(canonicalSkill).filter(Boolean))],
  };
}

function isVisible(el) {
  if (!el || el.disabled) return false;
  const rect = el.getBoundingClientRect?.();
  if (!rect || rect.width <= 0 || rect.height <= 0) return false;
  const style = window.getComputedStyle?.(el);
  return !style || (style.display !== "none" && style.visibility !== "hidden");
}

function isIndependentProduction(meta) {
  if (meta?.production === true) return true;
  if (meta?.production === false) return false;
  const format = String(meta?.format || "");
  if (["typed_exact", "typed_short", "typed_equivalent", "controlled_translation", "extended_response", "practical_design", "mark_points", "calculation", "spelling_restore", "unordered_set"].includes(format)) return true;
  if (["mc_single", "matching", "sorting", "diagram_label", "word_tiles", "sequence"].includes(format)) return false;
  if (typeof document === "undefined" || typeof window === "undefined") return false;
  return [...document.querySelectorAll("main form input:not([type='hidden']), main form textarea")].some(isVisible);
}

function diagnoseError(subject, topicId, errorKind, format, topicTitle) {
  if (!errorKind || errorKind === "none") return null;
  const text = `${topicId || ""} ${topicTitle || ""}`.toLowerCase();
  if (errorKind === "blank") return "incomplete";
  if (errorKind === "partial") return "incomplete";
  if (subject === "latin") {
    if (errorKind === "spelling") return "spelling";
    if (/case|dative|ablative|accusative|nominative|genitive|declen|preposition/.test(text)) return "case";
    if (/person|number/.test(text)) return "person-number";
    if (/tense|perfect|imperfect|present|pluperfect|verb/.test(text)) return errorKind === "ending" ? "verb-ending" : "tense";
    if (/vocab|noun|adjective|pronoun|word/.test(text)) return "vocabulary";
    if (/translat|sentence|comprehension|passage/.test(text)) return "translation";
    return errorKind === "ending" ? "ending" : "grammar/concept";
  }
  if (subject === "french") {
    if (errorKind === "spelling" || errorKind === "accent") return errorKind;
    if (/negat|pas de|article/.test(text)) return "negative/article";
    if (/gender|mascul|femin|article/.test(text)) return "gender/article";
    if (/agree|adjective|plural/.test(text)) return "agreement";
    if (/tense|imperfect|present|perfect|past|future|verb/.test(text)) return errorKind === "ending" ? "verb-ending" : "tense";
    if (/order|sentence|translat|phrase/.test(text)) return "word-order/translation";
    if (/vocab|word|town|school|family|food|time|opinion/.test(text)) return "vocabulary";
    return errorKind === "ending" ? "agreement/ending" : "grammar/concept";
  }
  if (["biology", "chemistry", "physics"].includes(subject)) {
    if (format === "calculation") return "calculation";
    if (/unit|measure|convert/.test(text)) return "unit/measurement";
    if (/name|identify|term|definition|vocab/.test(text)) return "terminology";
    return "concept";
  }
  if (subject === "english") {
    if (/evidence|quote|explain|analysis/.test(text)) return "evidence/explanation";
    if (/term|technique|language/.test(text)) return "terminology";
    return "concept";
  }
  return errorKind;
}

function errorLabel(value) {
  return String(value || "").replace(/[-/]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

function dominantError(stat) {
  const entries = Object.entries(stat?.errorTypes || {}).filter(([, count]) => count > 0);
  return entries.sort((a, b) => b[1] - a[1])[0]?.[0] || null;
}

function questionTopicId(item, subject) {
  return item?.topicId || legacyTopicId(subject, item?.topic || "general");
}

function adaptiveContentKey(item) {
  const clean = (value) => String(value ?? "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  const answer = item?.answer?.accepted?.[0] ?? item?.answer?.modelAnswer ?? item?.answer?.value ?? item?.answer?.correct ?? "";
  const stimulus = item?.stimulus?.text ?? item?.stimulus?.masked ?? item?.stimulus?.audio ?? "";
  return [clean(item?.prompt), clean(stimulus), clean(answer)].join("|");
}

function adaptiveCognitiveDepth(item) {
  const explicit = Number(item?.cognitiveDepth || item?.cognitiveLevel);
  if (Number.isFinite(explicit) && explicit >= 1) return Math.max(1, Math.min(4, Math.round(explicit)));
  const format = String(item?.format || "");
  const text = [item?.prompt, item?.task?.label, item?.task?.instruction, item?.stimulus?.text].filter(Boolean).join(" ").toLowerCase();
  let depth = 2;
  if (format === "mc_single") depth = 1;
  else if (["matching", "sorting", "diagram_label", "word_tiles", "spelling_restore", "typed_exact", "typed_short", "typed_equivalent"].includes(format)) depth = 2;
  else if (["controlled_translation", "unordered_set", "sequence", "calculation"].includes(format)) depth = 3;
  else if (["mark_points", "extended_response", "practical_design"].includes(format)) depth = 4;
  if (/\b(explain|justify|evaluate|analyse|analyze|discuss|compare|why|give a reason|using evidence|design)\b/.test(text)) depth = Math.max(depth, 4);
  else if (/\b(apply|calculate|work out|determine|predict|interpret|use the data|use this|translate|construct|derive)\b/.test(text)) depth = Math.max(depth, 3);
  else if (/\b(name|state|identify|define|complete|conjugate|recall|give the term)\b/.test(text)) depth = Math.max(depth, 2);
  const difficulty = Number(item?.difficulty) || 0;
  if (difficulty >= 4) depth = Math.max(depth, 4);
  else if (difficulty >= 3) depth = Math.max(depth, 3);
  return Math.max(1, Math.min(4, depth));
}

function adaptiveSkillTargetDepth(stat = {}) {
  const normalized = normalizeSkillStat(stat);
  let level = normalized.challengeLevel || 2;
  const recent = (normalized.recentOutcomes || []).slice(-3);
  const lastTwo = recent.slice(-2);
  if (normalized.retentionFailed) return Math.max(1, level - 1);
  if (lastTwo.length === 2 && lastTwo.every((row) => row.correct === false)) return Math.max(1, level - 1);
  if (normalized.attempted >= 2 && normalized.accuracy < 0.6) return 1;
  if (normalized.needsPractice || (normalized.attempted >= 2 && normalized.accuracy < SECURE_ACCURACY)) return Math.min(2, level);
  return Math.max(1, Math.min(4, level));
}

function adaptiveFormatLane(item) {
  const format = String(item?.format || "");
  if (format === "mc_single") return "recognition";
  if (["matching", "sorting", "diagram_label", "word_tiles", "sequence"].includes(format)) return "interaction";
  if (["extended_response", "practical_design", "mark_points"].includes(format)) return "explanation";
  if (format === "calculation") return "calculation";
  if (format === "spelling_restore") return "spelling";
  if (["typed_exact", "typed_short", "typed_equivalent", "controlled_translation", "unordered_set"].includes(format)) return "typed";
  return format || "other";
}

function adaptiveIsProduction(item) {
  return ["typed", "explanation", "calculation", "spelling"].includes(adaptiveFormatLane(item));
}

function adaptiveQuotaPlan(target) {
  const weights = { weak: 0.4, new: 0.3, mistake: 0.2, retention: 0.1 };
  const order = ["weak", "new", "mistake", "retention"];
  const quotas = {};
  let used = 0;
  const fractions = [];
  for (const name of order) {
    const exact = target * weights[name];
    quotas[name] = Math.floor(exact);
    used += quotas[name];
    fractions.push({ name, fraction: exact - Math.floor(exact), priority: order.indexOf(name) });
  }
  fractions.sort((a, b) => b.fraction - a.fraction || a.priority - b.priority);
  for (let i = 0; used < target; i += 1, used += 1) quotas[fractions[i % fractions.length].name] += 1;
  if (target >= 8 && quotas.retention === 0) {
    const donor = quotas.new > 1 ? "new" : quotas.weak > 1 ? "weak" : null;
    if (donor) {
      quotas[donor] -= 1;
      quotas.retention = 1;
    }
  }
  return quotas;
}

function rankAdaptiveQuestions(items, subject, size = 10) {
  const state = store.getState();
  const today = todayKey();
  const seen = state.seenTotal || {};
  const correct = state.seenCorrect || {};
  const recentIds = new Set((state.recentQuestionIds || []).slice(-60));
  // Rotate equally suitable questions without changing their learning priorities.
  const rotationSeed = `${today}|${subject}|${Object.values(seen).reduce((sum, n) => sum + (Number(n) || 0), 0)}`;
  const rotationRank = id => {
    let hash = 2166136261;
    for (const ch of `${rotationSeed}|${id}`) hash = Math.imul(hash ^ ch.charCodeAt(0), 16777619);
    hash ^= hash >>> 16; hash = Math.imul(hash, 0x85ebca6b); hash ^= hash >>> 13;
    return hash >>> 0;
  };
  const source = (items || []).map((item) => ({ ...item, skills: getQuestionSkills(item, subject) }));
  const recentConcepts = new Set(
    source
      .filter((item) => recentIds.has(item.id))
      .map((item) => item.conceptId || item.skills?.[0] || questionTopicId(item, subject))
      .filter(Boolean)
  );
  const rows = source.map((item, index) => {
    const topicId = questionTopicId(item, subject);
    const itemSkills = item.skills || [];
    const conceptKey = item.conceptId || itemSkills[0] || topicId;
    const primarySkill = itemSkills[0] || topicId;
    const stat = normalizeTopicStat(state.topicStats?.[topicId] || {});
    const skillRows = itemSkills.map((skill) => ({ skill, stat: normalizeSkillStat(state.skillStats?.[skill] || {}) }));
    const weakSkill = skillRows.some(({ stat }) => stat.needsPractice || (stat.attempted >= 2 && stat.accuracy < SECURE_ACCURACY));
    const retentionSkill = skillRows.some(({ stat }) => stat.retentionReady || (stat.attempted >= 2 && stat.accuracy >= MASTERY_ACCURACY));
    const retentionSkillDue = skillRows.some(({ stat }) => !!stat.retentionDue && stat.retentionDue <= today);
    const nextSkillDue = skillRows.map(({ stat }) => stat.retentionDue).filter(Boolean).sort()[0] || null;
    const review = state.reviews?.[item.id];
    const due = !!review?.due && review.due <= today;
    const seenCount = seen[item.id] || 0;
    const correctCount = correct[item.id] || 0;
    const unseen = seenCount === 0;
    const mastered = stat.state === "mastered";
    const weakTopic = !mastered && stat.attempted >= 2 && (stat.accuracy < MASTERY_ACCURACY || stat.productionCorrect < 1);
    const mistake = !unseen && (due || (!review?.due && (correctCount < seenCount || !!review?.wrong)));
    const weak = (weakTopic || weakSkill) && !mistake;
    const fresh = unseen && !weakTopic && !weakSkill && !retentionSkillDue;
    const retention = !mistake && !weak && (retentionSkillDue || (!unseen && (mastered || stat.accuracy >= MASTERY_ACCURACY || retentionSkill)));
    const attemptedSkillRows = skillRows.filter(({ stat }) => stat.attempted > 0);
    const skillAccuracy = attemptedSkillRows.length ? Math.min(...attemptedSkillRows.map(({ stat }) => stat.accuracy)) : 1;
    return {
      item, index, topicId, conceptKey, primarySkill, seenCount, contentKey: adaptiveContentKey(item), stat, skillRows, skillAccuracy,
      retentionSkillDue, nextSkillDue, review, due, unseen, mastered, weak, fresh, mistake, retention,
      recent: recentIds.has(item.id), recentConcept: recentConcepts.has(conceptKey),
      lane: adaptiveFormatLane(item), production: adaptiveIsProduction(item),
      depth: adaptiveCognitiveDepth(item),
      targetDepth: skillRows.length
        ? Math.min(...skillRows.map(({ stat }) => adaptiveSkillTargetDepth(stat)))
        : adaptiveSkillTargetDepth({
            attempted: stat.attempted,
            correct: stat.correct,
            accuracy: stat.accuracy,
            productionCorrect: stat.productionCorrect,
            recentOutcomes: stat.recentOutcomes,
            challengeLevel: stat.state === "mastered" ? 4 : stat.state === "secure" ? 3 : 2,
          }),
    };
  });

  const byNeed = (a, b) =>
    Number(a.recent || a.recentConcept) - Number(b.recent || b.recentConcept) ||
    Number(b.due || b.retentionSkillDue) - Number(a.due || a.retentionSkillDue) ||
    Number(!a.unseen && !a.due && a.review?.due > today) - Number(!b.unseen && !b.due && b.review?.due > today) ||
    (a.review?.due || a.nextSkillDue || "9999-12-31").localeCompare(b.review?.due || b.nextSkillDue || "9999-12-31") ||
    Math.abs(a.depth - a.targetDepth) - Math.abs(b.depth - b.targetDepth) ||
    a.skillAccuracy - b.skillAccuracy ||
    a.stat.accuracy - b.stat.accuracy ||
    (seen[a.item.id] || 0) - (seen[b.item.id] || 0) ||
    rotationRank(a.item.id) - rotationRank(b.item.id) || a.index - b.index;

  const bucketName = (row) => row.mistake ? "mistake" : row.weak ? "weak" : row.fresh ? "new" : row.retention ? "retention" : "other";
  const buckets = {
    weak: rows.filter((r) => r.weak).sort(byNeed),
    new: rows.filter((r) => r.fresh).sort(byNeed),
    mistake: rows.filter((r) => r.mistake).sort(byNeed),
    retention: rows.filter((r) => r.retention).sort(byNeed),
    other: rows.filter((r) => !r.weak && !r.fresh && !r.mistake && !r.retention).sort(byNeed),
  };

  const target = Math.max(1, Math.min(Number(size) || 10, rows.length));
  const quotas = adaptiveQuotaPlan(target);
  const selected = [];
  const ids = new Set();
  const concepts = new Set();
  const contents = new Set();

  const takeDistinct = (name, count) => {
    for (const row of buckets[name]) {
      if (count <= 0) break;
      if (ids.has(row.item.id) || concepts.has(row.conceptKey) || contents.has(row.contentKey)) continue;
      ids.add(row.item.id);
      concepts.add(row.conceptKey);
      contents.add(row.contentKey);
      selected.push({ ...row, bucket: name });
      count -= 1;
    }
    return count;
  };

  const deficits = {};
  for (const name of ["weak", "new", "mistake", "retention"]) deficits[name] = takeDistinct(name, quotas[name]);

  let missing = Object.values(deficits).reduce((sum, value) => sum + value, 0);
  if (missing > 0) {
    const refill = [...buckets.weak, ...buckets.mistake, ...buckets.new, ...buckets.retention, ...buckets.other]
      .filter((row) => !ids.has(row.item.id) && !concepts.has(row.conceptKey) && !contents.has(row.contentKey))
      .sort(byNeed);
    for (const row of refill) {
      if (missing <= 0) break;
      if (concepts.has(row.conceptKey) || contents.has(row.contentKey)) continue;
      ids.add(row.item.id);
      concepts.add(row.conceptKey);
      contents.add(row.contentKey);
      selected.push({ ...row, bucket: bucketName(row) === "other" ? "new" : bucketName(row) });
      missing -= 1;
    }
  }

  for (const name of ["weak", "mistake", "new", "retention", "other"]) {
    for (const row of buckets[name]) {
      if (selected.length >= target) break;
      if (ids.has(row.item.id) || contents.has(row.contentKey)) continue;
      ids.add(row.item.id);
      contents.add(row.contentKey);
      selected.push({ ...row, bucket: name });
    }
  }

  if (selected.length < target) {
    for (const row of rows.sort(byNeed)) {
      if (selected.length >= target) break;
      if (ids.has(row.item.id)) continue;
      ids.add(row.item.id);
      selected.push({ ...row, bucket: bucketName(row) === "other" ? "new" : bucketName(row) });
    }
  }

  // Guarantee independent production evidence when the bank can support it.
  const desiredProduction = target >= 15 ? 3 : target >= 10 ? 2 : target >= 5 ? 1 : 0;
  let productionCount = selected.filter((row) => row.production).length;
  if (productionCount < desiredProduction) {
    const candidates = rows.filter((row) => row.production && !ids.has(row.item.id)).sort(byNeed);
    for (const candidate of candidates) {
      if (productionCount >= desiredProduction) break;
      const replaceable = selected
        .map((row, index) => ({ row, index }))
        .filter(({ row }) => !row.production && row.bucket !== "mistake" && row.bucket !== "retention")
        .reverse();
      const choice = replaceable.find(({ index }) =>
        !selected.some((row, otherIndex) => otherIndex !== index && (row.conceptKey === candidate.conceptKey || row.contentKey === candidate.contentKey))
      );
      if (!choice) continue;
      const removed = selected[choice.index];
      ids.delete(removed.item.id);
      ids.add(candidate.item.id);
      selected[choice.index] = { ...candidate, bucket: bucketName(candidate) === "other" ? removed.bucket : bucketName(candidate) };
      productionCount += 1;
    }
  }

  // Keep calibrated difficulty varied: the learner's level should lead the mix without monopolising it.
  const targetDepths = selected.map((row) => row.targetDepth || 2).sort((a, b) => a - b);
  const sessionTargetDepth = targetDepths.length ? targetDepths[Math.floor(targetDepths.length / 2)] : 2;
  const maxSameDepthRatio = sessionTargetDepth <= 1 ? 0.7 : sessionTargetDepth === 2 ? 0.6 : sessionTargetDepth === 3 ? 0.6 : 0.5;
  const maxSameDepth = target >= 5 ? Math.ceil(target * maxSameDepthRatio) : target;
  const depthCount = (depth) => selected.filter((row) => row.depth === depth).length;

  // For higher-level learners, reserve some genuine application as a bridge between recall and explanation.
  const desiredApplication = sessionTargetDepth >= 4
    ? Math.max(1, Math.round(target * 0.2))
    : sessionTargetDepth === 3
      ? Math.max(1, Math.round(target * 0.35))
      : 0;
  if (desiredApplication > 0 && depthCount(3) < desiredApplication) {
    const selectedConcepts = new Set(selected.map((row) => row.conceptKey));
    const applicationPool = rows
      .filter((row) => row.depth === 3 && !ids.has(row.item.id) && !selectedConcepts.has(row.conceptKey))
      .sort(byNeed);
    for (const candidate of applicationPool) {
      if (depthCount(3) >= desiredApplication) break;
      const replaceable = selected
        .map((row, index) => ({ row, index }))
        .filter(({ row }) => row.depth !== 3 && row.bucket !== "mistake" && row.bucket !== "retention")
        .sort((a, b) =>
          Math.abs(b.row.depth - sessionTargetDepth) - Math.abs(a.row.depth - sessionTargetDepth) ||
          b.index - a.index
        );
      const choice = replaceable[0];
      if (!choice) break;
      const removed = selected[choice.index];
      ids.delete(removed.item.id);
      selectedConcepts.delete(removed.conceptKey);
      ids.add(candidate.item.id);
      selectedConcepts.add(candidate.conceptKey);
      selected[choice.index] = { ...candidate, bucket: removed.bucket };
    }
  }

  for (let depth = 1; depth <= 4; depth += 1) {
    let count = depthCount(depth);
    if (count <= maxSameDepth) continue;
    for (let index = selected.length - 1; index >= 0 && count > maxSameDepth; index -= 1) {
      const current = selected[index];
      if (current.depth !== depth) continue;
      const alternate = rows
        .filter((row) =>
          row.conceptKey === current.conceptKey &&
          row.depth !== depth &&
          !ids.has(row.item.id)
        )
        .sort((a, b) =>
          Math.abs(a.depth - current.targetDepth) - Math.abs(b.depth - current.targetDepth) ||
          b.depth - a.depth ||
          byNeed(a, b)
        )[0];
      if (!alternate) continue;
      ids.delete(current.item.id);
      ids.add(alternate.item.id);
      selected[index] = { ...alternate, bucket: current.bucket };
      count -= 1;
    }
  }

  // Recognition allowance also adapts: more support at Level 1, much less at higher levels.
  const recognitionRatio = sessionTargetDepth <= 1 ? 0.7 : sessionTargetDepth === 2 ? 0.4 : sessionTargetDepth === 3 ? 0.3 : 0.2;
  const maxRecognition = target >= 5 ? Math.ceil(target * recognitionRatio) : target;
  let recognitionCount = selected.filter((row) => row.lane === "recognition").length;
  if (recognitionCount > maxRecognition) {
    for (let index = selected.length - 1; index >= 0 && recognitionCount > maxRecognition; index -= 1) {
      const current = selected[index];
      if (current.lane !== "recognition") continue;
      const alternate = rows
        .filter((row) =>
          row.conceptKey === current.conceptKey &&
          row.lane !== "recognition" &&
          !ids.has(row.item.id)
        )
        .sort(byNeed)[0];
      if (!alternate) continue;
      ids.delete(current.item.id);
      ids.add(alternate.item.id);
      selected[index] = { ...alternate, bucket: current.bucket };
      recognitionCount -= 1;
    }
  }

  // Compose the session rather than merely sorting it.
  const pool = [...selected];
  const composed = [];
  const bucketPattern = ["weak", "new", "mistake", "weak", "retention", "new"];
  const productionSlots = new Set(
    target >= 15 ? [3, 8, 12] : target >= 10 ? [3, 7] : target >= 5 ? [3] : []
  );
  const recentConceptWindow = [];
  const recentSkillWindow = [];
  let lastLane = null;
  let lastProduction = false;
  let lastDepth = null;

  const pickCandidate = (position) => {
    const preferredBucket = bucketPattern[position % bucketPattern.length];
    const alternativesExist = (predicate) => pool.some(predicate);
    const strict = (row) =>
      !recentConceptWindow.includes(row.conceptKey) &&
      !recentSkillWindow.includes(row.primarySkill) &&
      row.lane !== lastLane &&
      !(row.production && lastProduction);
    const conceptSpaced = (row) =>
      !recentConceptWindow.includes(row.conceptKey) &&
      row.lane !== lastLane &&
      !(row.production && lastProduction);
    const laneSpaced = (row) =>
      !recentConceptWindow.includes(row.conceptKey) &&
      !(row.production && lastProduction);

    let candidates = pool.filter((row) => row.bucket === preferredBucket);
    if (!candidates.length) candidates = pool;
    const globalStrict = pool.filter(strict);
    if (globalStrict.length && !candidates.some(strict)) candidates = globalStrict;
    let allowed = candidates.filter(strict);
    if (!allowed.length) allowed = candidates.filter(conceptSpaced);
    if (!allowed.length) allowed = candidates.filter(laneSpaced);
    if (!allowed.length) allowed = candidates;

    // If another bucket has a much better spacing option, prefer the healthier rhythm.
    if (allowed.every((row) => recentConceptWindow.includes(row.conceptKey)) && alternativesExist(strict)) {
      allowed = pool.filter(strict);
    }

    const wantsProduction = productionSlots.has(position);
    const remainingProduction = pool.filter((row) => row.production).length;
    const remainingNonProduction = pool.length - remainingProduction;
    if (!lastProduction && position > 0 && remainingProduction >= remainingNonProduction) {
      const productionAllowed = allowed.filter((row) => row.production);
      if (productionAllowed.length) allowed = productionAllowed;
    }
    allowed.sort((x, y) => {
      const score = (row) => {
        let value = 0;
        if (row.bucket === preferredBucket) value += 12;
        if (!recentConceptWindow.includes(row.conceptKey)) value += 10;
        if (!recentSkillWindow.includes(row.primarySkill)) value += 4;
        if (row.lane !== lastLane) value += 5;
        if (!(row.production && lastProduction)) value += 4;
        if (wantsProduction === row.production) value += 5;
        if (position === 0 && row.production) value -= 5;
        const phaseTarget = position < 2
          ? Math.max(1, row.targetDepth - 1)
          : position >= Math.max(3, target - 3)
            ? Math.min(4, row.targetDepth + 1)
            : row.targetDepth;
        value += Math.max(0, 10 - Math.abs(row.depth - phaseTarget) * 4);
        if (lastDepth != null && Math.abs(row.depth - lastDepth) > 1) value -= 8;
        if (position === 0 && row.depth > 2) value -= 10;
        value -= (row.recent || row.recentConcept) ? 4 : 0;
        return value;
      };
      return score(y) - score(x) || byNeed(x, y);
    });
    return allowed[0] || pool[0];
  };

  while (composed.length < target && pool.length) {
    const position = composed.length;
    const row = pickCandidate(position);
    const index = pool.indexOf(row);
    pool.splice(index, 1);
    composed.push(row);
    recentConceptWindow.push(row.conceptKey);
    recentSkillWindow.push(row.primarySkill);
    while (recentConceptWindow.length > 2) recentConceptWindow.shift();
    while (recentSkillWindow.length > 1) recentSkillWindow.shift();
    lastLane = row.lane;
    lastProduction = row.production;
    lastDepth = row.depth;
  }

  // Final small-bank rebalance: when repeated concepts are unavoidable, interleave
  // them rather than leaving a duplicate stranded at the end of the session.
  const sequencePenalty = (list) => {
    let penalty = 0;
    for (let i = 0; i < list.length; i += 1) {
      for (let j = Math.max(0, i - 2); j < i; j += 1) {
        if (list[i].conceptKey === list[j].conceptKey) penalty += 100;
        if (list[i].contentKey === list[j].contentKey) penalty += 200;
      }
      if (i > 0) {
        if (list[i].lane === list[i - 1].lane) penalty += 2;
        if (list[i].production && list[i - 1].production) penalty += 3;
        if (Math.abs((list[i].depth || 2) - (list[i - 1].depth || 2)) > 1) penalty += 1;
      }
    }
    return penalty;
  };
  let currentPenalty = sequencePenalty(composed);
  for (let pass = 0; pass < composed.length * 2 && currentPenalty >= 100; pass += 1) {
    let bestPenalty = currentPenalty;
    let bestSwap = null;
    for (let i = 0; i < composed.length - 1; i += 1) {
      for (let j = i + 1; j < composed.length; j += 1) {
        const candidate = [...composed];
        [candidate[i], candidate[j]] = [candidate[j], candidate[i]];
        const penalty = sequencePenalty(candidate);
        if (penalty < bestPenalty) {
          bestPenalty = penalty;
          bestSwap = [i, j];
        }
      }
    }
    if (!bestSwap) break;
    [composed[bestSwap[0]], composed[bestSwap[1]]] = [composed[bestSwap[1]], composed[bestSwap[0]]];
    currentPenalty = bestPenalty;
  }

  const chosenIds = new Set(composed.map((row) => row.item.id));
  const leftovers = rows.filter((row) => !chosenIds.has(row.item.id)).sort(byNeed);
  const ordered = [...composed, ...leftovers.map((row) => ({ ...row, bucket: bucketName(row) }))];
  return ordered.map((row, index) => ({
    ...row.item,
    _adaptiveRank: index,
    _adaptiveBucket: row.bucket,
    _previousSeen: row.seenCount,
    _sessionComposed: index < target,
    _sessionLane: row.lane,
    _sessionConcept: row.conceptKey,
    _sessionContent: row.contentKey,
    _sessionPrimarySkill: row.primarySkill,
    _sessionProduction: !!row.production,
    _sessionDepth: row.depth,
    _sessionTargetDepth: row.targetDepth,
    _sessionCalibratedLevel: sessionTargetDepth,
  }));
}
function topicState(attempted, correct, productionCorrect) {
  const accuracy = attempted > 0 ? correct / attempted : 0;
  if (attempted >= MASTERY_MIN_ATTEMPTS && accuracy >= MASTERY_ACCURACY && productionCorrect > 0) return "mastered";
  if (attempted >= SECURE_MIN_ATTEMPTS && accuracy >= SECURE_ACCURACY) return "secure";
  if (attempted >= 2 || correct > 0) return "practising";
  return "learning";
}

function normalizeTopicStat(stat = {}) {
  const attempted = Math.max(0, Number(stat.attempted) || 0);
  const correct = Math.max(0, Math.min(attempted, Number(stat.correct) || 0));
  const productionIds = Array.isArray(stat.productionIds) ? [...new Set(stat.productionIds)].slice(-20) : [];
  const productionCorrect = Math.max(Number(stat.productionCorrect) || 0, productionIds.length);
  const accuracy = attempted ? correct / attempted : 0;
  return {
    ...stat,
    attempted,
    correct,
    accuracy,
    productionAttempted: Math.max(0, Number(stat.productionAttempted) || 0),
    productionCorrect,
    productionIds,
    state: masteryStage(stat) === "mastered" ? "mastered" : stat.masteryV2 ? (attempted >= SECURE_MIN_ATTEMPTS && accuracy >= SECURE_ACCURACY ? "secure" : "practising") : stat.state === "mastered" ? "mastered" : topicState(attempted, correct, productionCorrect),
    masteryRule: stat.masteryV2 ? 2 : 1,
    correctDays: [...new Set([...(Array.isArray(stat.correctDays) ? stat.correctDays : []), ...(stat.recentOutcomes || []).filter(row => row?.correct === true).map(row => row.date || row.day)])].filter(day => /^\d{4}-\d{2}-\d{2}$/.test(day)).sort().slice(-60),
  };
}

function normalizeSkillStat(stat = {}) {
  const attempted = Math.max(0, Number(stat.attempted) || 0);
  const correct = Math.max(0, Math.min(attempted, Number(stat.correct) || 0));
  const accuracy = attempted ? correct / attempted : 0;
  return {
    ...stat,
    attempted,
    correct,
    accuracy,
    productionAttempted: Math.max(0, Number(stat.productionAttempted) || 0),
    productionCorrect: Math.max(0, Number(stat.productionCorrect) || 0),
    productionIds: Array.isArray(stat.productionIds) ? [...new Set(stat.productionIds)].slice(-20) : [],
    repairs: {
      attempted: Math.max(0, Number(stat.repairs?.attempted) || 0),
      correct: Math.max(0, Number(stat.repairs?.correct) || 0),
    },
    retentionStage: Math.max(0, Math.min(3, Number(stat.retentionStage) || 0)),
    retentionDue: stat.retentionDue || null,
    retentionReady: !!stat.retentionReady,
    retentionFailed: !!stat.retentionFailed,
    retentionPasses: Math.max(0, Number(stat.retentionPasses) || 0),
    retentionFailures: Math.max(0, Number(stat.retentionFailures) || 0),
    recoveryStreak: Math.max(0, Number(stat.recoveryStreak) || 0),
    needsPractice: !!stat.needsPractice,
    challengeLevel: Math.max(1, Math.min(4, Number(stat.challengeLevel) || (
      attempted >= 6 && accuracy >= 0.9 && (Number(stat.productionCorrect) || 0) >= 2 ? 4 :
      attempted >= 3 && accuracy >= MASTERY_ACCURACY && (Number(stat.productionCorrect) || 0) > 0 ? 3 :
      attempted >= 2 && accuracy < 0.6 ? 1 : 2
    ))),
    challengeStreak: Math.max(0, Number(stat.challengeStreak) || 0),
    lastChallengeDepth: Math.max(0, Math.min(4, Number(stat.lastChallengeDepth) || 0)),
    correctDays: [...new Set([...(Array.isArray(stat.correctDays) ? stat.correctDays : []), ...(stat.recentOutcomes || []).filter(row => row?.correct === true).map(row => row.date || row.day)])].filter(day => /^\d{4}-\d{2}-\d{2}$/.test(day)).sort().slice(-60),
    recentOutcomes: Array.isArray(stat.recentOutcomes) ? stat.recentOutcomes.slice(-20) : [],
  };
}

function topicTitle(state, topicId, subject) {
  try {
    const catalog = getTopicCatalog(subject, state.year);
    const found = catalog?.find((topic) => topic.topicId === topicId);
    if (found?.title) return found.title;
  } catch {}
  return String(topicId || "Focus topic")
    .replace(/^(latin|french|bio|chem|phys|eng)-legacy-/, "")
    .replace(/^(la|fr|bio|chem|phys|eng)-y\d+-/, "")
    .replace(/-/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function topicMatchesYear(topicId, year) {
  const match = String(topicId || "").match(/-y(\d+)-/i);
  return !match || Number(match[1]) === Number(year);
}

function inferReviewSubject(questionId, review) {
  return review?.subject || inferSubjectFromTopic(review?.topicId) || QUESTION_META.get(questionId)?.subject || inferSubjectFromTopic(questionId) || null;
}

function adaptiveFocus(state) {
  const today = todayKey();
  const due = [];
  for (const [questionId, review] of Object.entries(state.reviews || {})) {
    if (!review?.due || review.due > today) continue;
    const reviewTopicId = review.topicId || QUESTION_META.get(questionId)?.topicId || null;
    if (!topicMatchesYear(reviewTopicId, state.year)) continue;
    const subject = inferReviewSubject(questionId, review);
    if (!DAILY_SUBJECTS.includes(subject)) continue;
    due.push({ questionId, subject, topicId: reviewTopicId });
  }

  if (due.length) {
    const counts = new Map();
    for (const item of due) counts.set(item.subject, (counts.get(item.subject) || 0) + 1);
    const subject = [...counts.entries()].sort((a, b) => b[1] - a[1])[0][0];
    const subjectDue = due.filter((item) => item.subject === subject);
    const topicCounts = new Map();
    for (const item of subjectDue) if (item.topicId) topicCounts.set(item.topicId, (topicCounts.get(item.topicId) || 0) + 1);
    const topicId = [...topicCounts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] || null;
    return { subject, topicId, reason: "due", dueCount: subjectDue.length };
  }

  const dueSkills = Object.entries(state.skillStats || {})
    .map(([skillId, raw]) => ({ skillId, ...normalizeSkillStat(raw), subject: skillId.split(":")[0] }))
    .filter((item) => DAILY_SUBJECTS.includes(item.subject) && item.retentionDue && item.retentionDue <= today && (!item.lastTopicId || topicMatchesYear(item.lastTopicId, state.year)));
  if (dueSkills.length) {
    const counts = new Map();
    for (const item of dueSkills) counts.set(item.subject, (counts.get(item.subject) || 0) + 1);
    const subject = [...counts.entries()].sort((a, b) => b[1] - a[1])[0][0];
    const subjectDue = dueSkills.filter((item) => item.subject === subject).sort((a, b) => String(a.retentionDue).localeCompare(String(b.retentionDue)) || a.accuracy - b.accuracy);
    const first = subjectDue[0];
    return { subject, topicId: first.lastTopicId || null, skillId: first.skillId, skillLabel: skillLabel(first.skillId), reason: "due", dueCount: subjectDue.length };
  }

  const weakSkillRows = Object.entries(state.skillStats || {})
    .map(([skillId, raw]) => ({ skillId, ...normalizeSkillStat(raw), subject: skillId.split(":")[0] }))
    .filter((item) => DAILY_SUBJECTS.includes(item.subject) && item.attempted >= 2 && (item.needsPractice || item.accuracy < SECURE_ACCURACY) && (!item.lastTopicId || topicMatchesYear(item.lastTopicId, state.year)))
    .sort((a, b) => Number(b.retentionFailed) - Number(a.retentionFailed) || a.accuracy - b.accuracy || b.attempted - a.attempted);
  if (weakSkillRows.length) {
    const first = weakSkillRows[0];
    return { subject: first.subject, topicId: first.lastTopicId || null, skillId: first.skillId, skillLabel: skillLabel(first.skillId), reason: "weak", accuracy: first.accuracy, errorType: first.lastErrorType || null };
  }

  const weak = Object.entries(state.topicStats || {})
    .map(([topicId, raw]) => ({ topicId, ...normalizeTopicStat(raw), subject: inferSubjectFromTopic(topicId) }))
    .filter((item) => DAILY_SUBJECTS.includes(item.subject) && topicMatchesYear(item.topicId, state.year) && item.attempted >= 2 && item.state !== "mastered")
    .sort((a, b) => {
      const aProdPenalty = a.productionCorrect > 0 ? 0 : 0.08;
      const bProdPenalty = b.productionCorrect > 0 ? 0 : 0.08;
      return (a.accuracy - aProdPenalty) - (b.accuracy - bProdPenalty) || b.attempted - a.attempted;
    });
  if (weak.length) return { subject: weak[0].subject, topicId: weak[0].topicId, reason: "weak", accuracy: weak[0].accuracy, errorType: dominantError(weak[0]) };

  if (DAILY_SUBJECTS.includes(state.lastSubject)) return { subject: state.lastSubject, topicId: state.lastTopic || null, reason: "continue" };
  const rotation = ["latin", "biology", "chemistry", "physics", "french"];
  return { subject: rotation[new Date().getDay() % rotation.length], topicId: null, reason: "rotate" };
}

function focusHref(focus, state) {
  const base = `/study/${focus.subject}/practise`;
  const params = new URLSearchParams();
  params.set("daily", "1");
  params.set("locked", "1");
  params.set("year", String(Number(String(focus.topicId || "").match(/-y(\d+)-/i)?.[1]) || state.year || 9));
  if (focus.topicId) params.set("topic", focus.topicId);
  if (focus.reason === "due") params.set("mode", "due");
  else if (focus.reason === "weak") params.set("mode", "weak");
  else params.set("mode", "standard");
  return `${base}?${params.toString()}`;
}

function focusAttemptsToday(state, focus) {
  const day = state.today || todayKey();
  let total = 0;
  for (const [topicId, stat] of Object.entries(state.topicStats || {})) {
    if (focus.topicId) {
      if (topicId !== focus.topicId) continue;
    } else if (inferSubjectFromTopic(topicId) !== focus.subject) {
      continue;
    }
    total += topicAttemptsToday(state, topicId);
  }
  return total;
}

function vocabGateState(state, subject) {
  return dailyVocabTotal(state, subject, state.today || todayKey());
}

const YEAR8_ASSIGNED_SUBJECTS = ["latin", "french", "biology", "chemistry", "physics"];
// Catalog entries are alphabetical. Daily assignments follow the teaching sequence instead.
const LATIN_YEAR8_FOUNDATIONS = [
  "stage-1-vocabulary", "stage-2-vocabulary", "stage-3-vocabulary",
  "core-verbs", "nouns-and-dictionary-entries", "present-person-and-number",
  "prepositions", "stage-4-vocabulary", "stage-5-vocabulary", "stage-6-vocabulary",
  "stage-7-vocabulary", "stage-8-vocabulary", "stage-9-vocabulary",
  "stage-10-vocabulary", "stage-11-vocabulary", "stage-12-vocabulary",
  "adjective-agreement", "personal-pronouns", "ille-singular", "ille-plural",
  "nouns-with-genitives", "set-text-translation", "perfect-cues",
];

function year8TopicRank(item) { return curriculumRank({...item,year:8}); }

function orderYear8Topics(rows) {
  return rows.sort((a, b) => a.subject.localeCompare(b.subject) ||
    year8TopicRank(a) - year8TopicRank(b) || a.topicId.localeCompare(b.topicId));
}

function firstUnmastered(rows, state, subject) {
  return rows.find((item) => item.subject === subject &&
    normalizeTopicStat(state.topicStats?.[item.topicId] || {}).state !== "mastered") ||
    rows.find((item) => item.subject === subject) || null;
}

function year8AssignedPool() {
  const pool = [];
  const learning = readCurriculumLearning();
  for (const subject of YEAR8_ASSIGNED_SUBJECTS) {
    let topics = [];
    try {
      topics = (getTopicCatalog(subject, 8) || []).filter((topic) => topic?.status === "enabled" && Number(topic?.enabled ?? topic?.questions ?? 0) >= 15);
    } catch {}
    for (const topic of topics) {
      if (!topic?.topicId || learning[topic.topicId] === false) continue;
      pool.push({
        subject,
        topicId: topic.topicId,
        topicLabel: topic.title || topic.topicId,
        label: SUBJECT_LABELS[subject] || subject,
      });
    }
  }
  return orderYear8Topics(pool);
}

function pickYear8Assigned(pool, state, seed) {
  if (!pool.length) return null;
  const subject = YEAR8_ASSIGNED_SUBJECTS[Math.abs(Number(seed) || 0) % YEAR8_ASSIGNED_SUBJECTS.length];
  return firstUnmastered(pool, state, subject) || pool[0];
}

function year8AssignedHref(item, mode, taskId = mode === "mastery" ? "y8-mastery" : "y8-practise") {
  return curriculumHref(item,mode,taskId);
}
function year8AssignedTitle(kind, pick) {
  return `Year ${pick?.year || 8} ${SUBJECT_LABELS[pick?.subject] || "Study"} ${kind === "mastery" ? "practice + mastery" : "practice"} · ${pick?.topicLabel || "Foundation"}`;
}
function readCurriculumLearning() {
  try { return JSON.parse(localStorage.getItem("lux-topic-learning-v1") || "{}"); } catch { return {}; }
}
function assignedCurriculumPick(state,seed,old) {
  const pick=curriculumAssignment(state,seed,old,getTopicCatalog,readCurriculumLearning());
  return pick ? {...pick,label:SUBJECT_LABELS[pick.subject]} : null;
}
function curriculumFocusAllowed(focus,state) {
  if (!focus?.subject || !focus.topicId) return false;
  const learning=readCurriculumLearning(), year=Number(String(focus.topicId).match(/-y(\d+)-/)?.[1])||8;
  if(year===8){const frontier=curriculumFrontier(state,focus.subject,getTopicCatalog,learning);return !!frontier&&curriculumTopics(focus.subject,8,getTopicCatalog,learning).some(t=>t.topicId===focus.topicId)&&(frontier.year===9||curriculumRank({...focus,year:8})<=curriculumRank(frontier));}
  const frontier=curriculumFrontier(state,focus.subject,getTopicCatalog,learning);
  return !!frontier&&frontier.year===9&&curriculumTopics(focus.subject,9,getTopicCatalog,learning).some(t=>t.topicId===focus.topicId)&&curriculumRank({...focus,year:9})<=curriculumRank(frontier);
}

function topicAttemptsToday(state, topicId) {
  if (!topicId) return 0;
  const day = state.today || todayKey();
  const stat = state.topicStats?.[topicId] || {};
  const recent = (stat.recentOutcomes || []).filter((row) => row?.date === day && !row?.recoveryFor).length;
  // Recover formal work saved before the shared-store fix from each question's review date.
  const legacyReviews = Object.entries(state.reviews || {}).filter(([id, review]) =>
    review?.last === day && !review?.repair && !review?.mistakeOnly && !review?.recoveryFor &&
    (review.topicId === topicId || id.startsWith(topicId + "-") || id.startsWith(topicId + ":"))).length;
  return Math.max(recent, legacyReviews, Number(state.dailyTopicAttemptsByDay?.[day]?.[topicId]) || 0);
}

function year8ReviewPlan(state) {
  const day = state.today || todayKey();
  const seed = [...day].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);

  const allTopics = orderYear8Topics(YEAR8_MASTERY_SUBJECTS.flatMap((subject) => {
    try {
      return (getTopicCatalog(subject, 8) || []).filter((topic) => topic?.status === "enabled" && Number(topic?.enabled ?? topic?.questions ?? 0) > 0).map((topic) => {
        const stat = normalizeTopicStat(state.topicStats?.[topic.topicId] || {});
        return {
          ...stat,
          subject,
          topicId: topic.topicId,
          topicLabel: topic.title || topicTitle({ ...state, year: 8 }, topic.topicId, subject),
        };
      });
    } catch {
      return [];
    }
  }).filter((item) => item.topicId && item.state !== "mastered"));

  const preferredSubject = YEAR8_MASTERY_SUBJECTS[seed % YEAR8_MASTERY_SUBJECTS.length];
  const chosen = allTopics.find((item) => item.subject === preferredSubject) || allTopics[0] || null;

  const subject = chosen?.subject || YEAR8_MASTERY_SUBJECTS[seed % YEAR8_MASTERY_SUBJECTS.length];
  const topicId = chosen?.topicId || null;
  const label = SUBJECT_LABELS[subject] || subject;
  const topicLabel = chosen?.topicLabel || null;

  const params = new URLSearchParams();
  params.set("daily", "1");
  params.set("locked", "1");
  params.set("year", "8");
  params.set("mode", chosen && chosen.attempted >= 10 ? "year8long" : "standard");
  params.set("task", "year8-long-review");
  if (topicId) params.set("topic", topicId);

  return {
    subject,
    topicId,
    label,
    topicLabel,
    ready: !!chosen && chosen.attempted >= 10,
    href: `/study/${subject}/practise?${params.toString()}`,
  };
}

function completedYear8ReviewEvidence(state) {
  const day = state.today || todayKey();
  const completed = (state.daily || []).find((task) => task.id === "year8-long-review" &&
    task.planDate === day && task.progress >= task.target && task.reviewTopic);
  if (!completed) return null;
  let best = null;

  for (const subject of YEAR8_MASTERY_SUBJECTS) {
    let topics = [];
    try {
      topics = (getTopicCatalog(subject, 8) || []).filter(
        (topic) => topic?.status === "enabled" && Number(topic?.enabled ?? topic?.questions ?? 0) > 0
      );
    } catch {}

    for (const topic of topics) {
      if (topic.topicId !== completed.reviewTopic) continue;
      const stat = normalizeTopicStat(state.topicStats?.[topic.topicId] || {});
      const attemptsToday = topicAttemptsToday(state, topic.topicId);
      if (attemptsToday < 15) continue;
      if (!best || attemptsToday > best.attemptsToday) {
        best = {
          subject,
          topicId: topic.topicId,
          topicLabel: topic.title || topicTitle({ ...state, year: 8 }, topic.topicId, subject),
          attemptsToday,
        };
      }
    }
  }

  if (!best) return null;
  const params = new URLSearchParams();
  params.set("daily", "1");
  params.set("locked", "1");
  params.set("year", "8");
  params.set("mode", "year8long");
  if (best.topicId) params.set("topic", best.topicId);

  return {
    subject: best.subject,
    topicId: best.topicId,
    label: SUBJECT_LABELS[best.subject] || best.subject,
    topicLabel: best.topicLabel,
    href: `/study/${best.subject}/practise?${params.toString()}`,
    ready: true,
  };
}

const mistakeCatalogCache = new Map();
function mistakeTopicAvailable(subject, topicId, year) {
  if (!SUBJECTS.includes(subject) || !topicId) return false;
  const years = Number(year) === 8 ? [8,9] : [9,8];
  let catalogReady = false;
  for (const yr of years) {
    const key = subject + ":" + yr;
    let enabled = mistakeCatalogCache.get(key);
    // An empty catalogue can mean async topic data is still loading.
    // Never cache a temporary empty result as a permanent verdict.
    if (!enabled || !enabled.size) {
      try {
        const catalog=getTopicCatalog(subject, yr) || [];
        if(catalog.length)catalogReady=true;
        enabled = new Set(catalog
          .filter(t => t?.status !== "disabled" && Number(t?.enabled ?? t?.questions ?? 1) > 0)
          .map(t => t.topicId).filter(Boolean));
      } catch { enabled = new Set(); }
      if(enabled.size)mistakeCatalogCache.set(key, enabled);
    } else catalogReady=true;
    if (enabled.has(topicId)) return true;
  }
  return !catalogReady;
}

function dailyCatalogReady(){
  try{return ["latin","french","biology","chemistry","physics"].every(subject=>
    [8,9].every(year=>(getTopicCatalog(subject,year)||[]).length>0));}
  catch{return false;}
}
function buildAdaptiveDaily(state) {
  if (state.today >= "2026-10-19") {
    // Rebuilding before the topic catalogs load erases assignedTopic and the
    // next pass then treats a saved 10/10 as a brand-new task.
    if(!dailyCatalogReady())return Array.isArray(state.daily)?state.daily:[];
    const reservations=state.today>=V3_START_DATE&&typeof localStorage!=='undefined'
      ? dailyAcademicReservations(localStorage,state.today,state) : null;
    const legacyPlan = buildYear8DailyV2(state,getTopicCatalog,readCurriculumLearning(),reservations);
    return state.today>=V3_START_DATE ? buildDailyV3(state,legacyPlan,undefined,{registerLearning:readCurriculumLearning(),ordinarySlotPilot:true,ordinaryPracticeSlotPilot:true,reviewSlotPilot:true,languageSlotPilot:true,singleStudentDaily:true,recoveryReservations:reservations}) : legacyPlan;
  }
  function masteryKeyCount(topicId) {
    const day = state.today || todayKey();
    const bucket = state.dailyCurriculumEvidenceByDay?.[day] || {};
    const ids = new Set();
    for (const taskId of ["y8-mastery", "year8-long-review"]) {
      const row = bucket[taskId]?.[topicId]?.mastery;
      if (row && typeof row === "object") for (const id of Object.keys(row)) ids.add(id);
    }
    return ids.size;
  }
  // The extra 15 is today's work after the first 10 foundation answers.
  // A baseline saved only after those answers must not swallow them.
  function phaseCredit(topicId, ready) {
    const todayAttempts = topicAttemptsToday(state, topicId);
    const lifetime = Math.max(0, Number(state.topicStats?.[topicId]?.attempted) || 0);
    const before = Math.max(0, lifetime - todayAttempts);
    const todayMastery = ready ? Math.max(0, Math.min(todayAttempts, lifetime - 10)) : 0;
    const start = !ready || !topicId ? null : before >= 10 ? 0 : Math.min(10, Math.max(0, Math.min(todayAttempts, 10 - before)));
    return { todayAttempts, todayMastery, start };
  }
  const previous = new Map((state.daily || []).map((task) => [task.id, task]));
  const existingPlan = previous.get("study-session");
  const locked = curriculumFocusAllowed({subject:existingPlan?.focusSubject,topicId:existingPlan?.focusTopic},state) && existingPlan?.planDate === state.today && DAILY_SUBJECTS.includes(existingPlan.focusSubject) && (!existingPlan.focusTopic || topicMatchesYear(existingPlan.focusTopic, state.year) || (existingPlan.focusReason === "foundation" && topicMatchesYear(existingPlan.focusTopic, 8))) && !(state.year === 9 && existingPlan.focusSubject === "french" && existingPlan.href === FRENCH_DAILY_HREF);
  let focus = locked
    ? { subject: existingPlan.focusSubject, topicId: existingPlan.focusTopic || null, skillId: existingPlan.focusSkill || null, skillLabel: existingPlan.focusSkillLabel || null, reason: existingPlan.focusReason || "continue", dueCount: existingPlan.focusDueCount || 0, accuracy: existingPlan.focusAccuracy, errorType: existingPlan.focusErrorType || null }
    : adaptiveFocus(state);
  if(!curriculumFocusAllowed(focus,state)) {
    const subject=DAILY_SUBJECTS.includes(focus?.subject)?focus.subject:"latin";
    const pick=curriculumFrontier(state,subject,getTopicCatalog,readCurriculumLearning());
    if(pick)focus={subject:pick.subject,topicId:pick.topicId,reason:pick.year===8?"foundation":"continue"};
  }
  const label = SUBJECT_LABELS[focus.subject] || "Study";
  const title = locked ? existingPlan.title : focus.reason === "due"
    ? focus.skillLabel ? `Retention check · ${focus.skillLabel}` : `Review due ${label}`
    : focus.reason === "weak" && focus.skillLabel
      ? `Strengthen ${focus.skillLabel}`
      : focus.reason === "weak" && focus.topicId
        ? `Strengthen ${topicTitle(state, focus.topicId, focus.subject)}`
        : `Continue ${label}`;
  const detail = locked ? existingPlan.detail : focus.reason === "due"
    ? `${focus.dueCount} review item${focus.dueCount === 1 ? "" : "s"} due · use spaced review.`
    : focus.reason === "weak"
      ? `${Math.round((focus.accuracy || 0) * 100)}% so far · build towards ≥85%${focus.errorType ? ` · main issue: ${errorLabel(focus.errorType)}` : ""}.`
      : `Ten focused questions in ${label}.`;

  const studyTopicIds = new Set([...Object.keys(state.topicStats || {}), ...Object.keys(state.dailyTopicAttemptsByDay?.[state.today] || {})]);
  let studyEvidence = 0;
  for (const topicId of studyTopicIds) studyEvidence += topicAttemptsToday(state, topicId);
  const studyProgress = Math.min(10, Math.max(0, Number(state.questionsToday) || 0, studyEvidence, existingPlan?.planDate === state.today ? Number(existingPlan.progress) || 0 : 0));
  const oldFocus = previous.get("adaptive-focus");
  const oldFocusProgress = oldFocus?.planDate === state.today ? Number(oldFocus.progress) || 0 : 0;
  const focusEvidence = focusAttemptsToday(state, focus);
  const focusProgress = Math.min(4, Math.max(focusEvidence, oldFocusProgress));
  const plannedYear8Review = year8ReviewPlan(state);
  const recoveredYear8Review = completedYear8ReviewEvidence(state);
  const frenchVocab = vocabGateState(state, "french");
  const latinVocab = vocabGateState(state, "latin");
  const oldYear8Review = previous.get("year8-long-review") || {};
  const reviewFrontier = firstUnmastered(year8AssignedPool(), state, oldYear8Review.reviewSubject);
  const lockedYear8Plan = oldYear8Review.planDate === state.today &&
    YEAR8_MASTERY_SUBJECTS.includes(oldYear8Review.reviewSubject) &&
    !!oldYear8Review.href &&
    !!oldYear8Review.reviewTopic &&
    ((Number(oldYear8Review.progress) || 0) > 0 || !reviewFrontier ||
      year8TopicRank({ subject: oldYear8Review.reviewSubject, topicId: oldYear8Review.reviewTopic }) <= year8TopicRank(reviewFrontier));
  const year8Review = recoveredYear8Review || (lockedYear8Plan
    ? {
        subject: oldYear8Review.reviewSubject,
        topicId: oldYear8Review.reviewTopic || null,
        label: SUBJECT_LABELS[oldYear8Review.reviewSubject] || oldYear8Review.reviewSubject,
        topicLabel: oldYear8Review.reviewTopic
          ? topicTitle({ ...state, year: 8 }, oldYear8Review.reviewTopic, oldYear8Review.reviewSubject)
          : null,
        href: oldYear8Review.href,
        ready: (state.topicStats?.[oldYear8Review.reviewTopic]?.attempted || 0) >= 10,
      }
    : plannedYear8Review);
  const reviewPhase = phaseCredit(year8Review.topicId, !!year8Review.ready);
  const reviewAttempts = reviewPhase.todayAttempts;
  const reviewStartAttempts = reviewPhase.start;
  const year8ReviewProgress = recoveredYear8Review ? 25 : Math.max(oldYear8Review.planDate === state.today && oldYear8Review.reviewTopic === year8Review.topicId ? Number(oldYear8Review.progress) || 0 : 0, Math.min(25,
    Math.min(10, Math.max(reviewAttempts, year8Review.ready ? 10 : 0)) + Math.min(15, Math.max(reviewPhase.todayMastery, reviewStartAttempts == null ? 0 : masteryKeyCount(year8Review.topicId)))));
  const assignedSeed = [...(state.today || todayKey())].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  const oldPractise = previous.get("y8-practise") || {};
  const oldMastery = previous.get("y8-mastery") || {};
  const practisePick = assignedCurriculumPick(state,assignedSeed,oldPractise);
  const masteryPick = assignedCurriculumPick(state,assignedSeed+1,oldMastery);
  const masteryReady = (state.topicStats?.[masteryPick?.topicId]?.attempted || 0) >= 10;
  const masteryPhase = phaseCredit(masteryPick?.topicId, masteryReady);
  const masteryStartAttempts = masteryPhase.start;
  const pathDetail=pick=>pick?.waitingForTaught?"Year 8 consolidation · mark taught Year 9 topics in Topic library to continue.":`Year ${pick?.year||8} · topic ${pick?.position||1}/${pick?.total||1}${pick?.phase==='retention'?' · retention review':''}`;
  const y8PractiseTask = {
    id: "y8-practise",
    title: year8AssignedTitle("practise", practisePick),
    detail: `${pathDetail(practisePick)} · 10 foundation questions.`,
    href: year8AssignedHref(practisePick, "standard"),
    target: 10,
    progress: Math.min(10, Math.max(oldPractise.planDate===state.today&&oldPractise.assignedTopic===practisePick?.topicId?oldPractise.progress||0:0, topicAttemptsToday(state, practisePick?.topicId))),
    xp: 15,
    planDate: state.today,
    assignedSubject: practisePick?.subject || null,
    assignedTopic: practisePick?.topicId || null,
    assignedYear: practisePick?.year || 8,
    assignedLabel: practisePick?.topicLabel || null,
    curriculumVersion: 2,
  };
  const masteryLegacyCredit=oldMastery.planDate===state.today&&oldMastery.assignedTopic===masteryPick?.topicId ? Math.min(15,Math.max(0,Number(oldMastery.masteryLegacyCredit)||(oldMastery.curriculumVersion!==2?Number(oldMastery.progress||0)-10:0))) : 0;
  const y8MasteryTask = {
    id: "y8-mastery",
    title: year8AssignedTitle("mastery",masteryPick),
    detail: `${pathDetail(masteryPick)} · 10 foundation questions, then 15 application and independent recall questions.`,
    href: year8AssignedHref(masteryPick, masteryReady ? "mastery" : "standard", "y8-mastery"),
    target: 25,
    progress: Math.min(25, Math.max(oldMastery.planDate === state.today && oldMastery.assignedTopic === masteryPick?.topicId ? Number(oldMastery.progress) || 0 : 0,
      (masteryReady ? 10 : Math.min(10, masteryPhase.todayAttempts)) +
      Math.min(15, Math.max(masteryLegacyCredit + masteryKeyCount(masteryPick?.topicId), masteryPhase.todayMastery)))),
    xp: 20,
    planDate: state.today,
    assignedSubject: masteryPick?.subject || null,
    assignedTopic: masteryPick?.topicId || null,
    assignedYear: masteryPick?.year || 8,
    assignedLabel: masteryPick?.topicLabel || null,
    curriculumVersion: 2,
    masteryStartAttempts,
    masteryLegacyCredit,
  };
  const garden = previous.get("tend-garden") || { id: "tend-garden", title: "Water your plants", detail: "Tend the Scholar’s Garden.", href: "/garden", target: 1, progress: 0, xp: 10 };
  const game = previous.get("play-game") || { id: "play-game", title: "Play a quick game", detail: "One short learning game.", href: "/play", target: 1, progress: 0, xp: 10 };
  const gardenDoneToday = state.wateredOn === state.today;
  const gameDoneToday = !!state.dailyGamePlayedByDay?.[state.today] ||
    Object.values(state.gameRewardByDay?.[state.today] || {}).some((count) => Number(count) > 0) ||
    Number(state.peRewardByDay?.[state.today]) > 0 ||
    Object.values(state.weeklyBoss?.weeks || {}).some((week) => week?.completedAt && localDayFromIso(week.completedAt) === state.today);

  return [
    mistakeReviewTask(state, undefined, mistakeTopicAvailable),
    { id: "study-session", title, detail, href: focusHref(focus, state), target: 10, progress: studyProgress, xp: 10, planDate: state.today, focusSubject: focus.subject, focusTopic: focus.topicId, focusSkill: focus.skillId || null, focusSkillLabel: focus.skillLabel || null, focusReason: focus.reason, focusDueCount: focus.dueCount || 0, focusAccuracy: focus.accuracy, focusErrorType: focus.errorType || null },
    { id: "french-vocab", title: "French Vocab", detail: `French Vocabulary revision · ${frenchVocab.correct}/30 correct. Words and taught phrases only; spelling and meaning. Wrong answers do not count. Due mistakes come first (up to 10 per set), followed by rotating Year 7–8 words.`, href: "/study/french/practise?daily=1&locked=1&year=8&mode=y8vocab&task=french-vocab", target: 30, progress: frenchVocab.progress, xp: 15, requiredCorrect: 30, attempts: frenchVocab.attempts, correct: frenchVocab.correct, planDate: state.today },
    { id: "latin-vocab", title: "Latin Vocab", detail: `Latin Vocabulary revision · ${latinVocab.correct}/30 correct. Words and taught phrases only; spelling and meaning. Wrong answers do not count. Due mistakes come first (up to 10 per set), followed by rotating Year 7–8 words.`, href: "/study/latin/practise?daily=1&locked=1&year=8&mode=y8vocab&task=latin-vocab", target: 30, progress: latinVocab.progress, xp: 15, requiredCorrect: 30, attempts: latinVocab.attempts, correct: latinVocab.correct, planDate: state.today },
    { id: "adaptive-focus", title: focus.skillLabel ? `${focus.skillLabel} focus` : `${label} focus`, detail: "Four questions in today’s priority subject. Mastery needs ≥85% plus one independent typed or spelled answer.", href: focusHref(focus, state), target: 4, progress: focusProgress, xp: 10, planDate: state.today, focusSubject: focus.subject, focusTopic: focus.topicId, focusSkill: focus.skillId || null, focusSkillLabel: focus.skillLabel || null, focusReason: focus.reason },
    { id: "year8-long-review", title: `Year 8 ${year8Review.label} practice + mastery · ${year8Review.topicLabel || "Year 8 topic"}`, detail: "10 foundational practice questions, then a 15-question mastery review.", href: `${(year8Review.ready ? year8Review.href.replace(/mode=standard/, "mode=year8long") : year8Review.href.replace(/mode=year8long/, "mode=standard")).replace(/([?&])task=[^&]+/, "$1task=year8-long-review")}${year8Review.href.includes("task=") ? "" : "&task=year8-long-review"}`, target: 25, progress: year8ReviewProgress, xp: 20, planDate: state.today, reviewYear: 8, reviewSubject: year8Review.subject, reviewTopic: year8Review.topicId || null, reviewStartAttempts },
    y8PractiseTask,
    y8MasteryTask,
    { ...garden, planDate: state.today, progress: Math.min(garden.target || 1, Math.max(garden.planDate === state.today ? Number(garden.progress) || 0 : 0, gardenDoneToday ? 1 : 0)) },
    { ...game, planDate: state.today, progress: Math.min(game.target || 1, Math.max(game.planDate === state.today ? Number(game.progress) || 0 : 0, gameDoneToday ? 1 : 0)) },
  ];
}

function unopenedPlan(state,date){
  // A V3 date must never acquire a V2 or retired V1 recovery plan.
  // Unopened V3 recovery remains gated until the V3-specific scorer is verified.
  if(date<"2026-10-19"||date>=V3_START_DATE||!dailyCatalogReady())return null;
  const tasks=buildYear8DailyV2({...state,today:date,daily:[]},getTopicCatalog,readCurriculumLearning());
  return tasks.length>=10&&tasks.every(t=>t.id.endsWith("-vocab")||(t.assignedSubject&&t.assignedTopic))
    ?tasks.map(t=>({...t,progress:0,done:false,recoveryFallback:true})):null;
}

// One marked Year 8 question is an event, not a one-time vocabulary word.
 // Sessions may repeat question IDs; track each genuine marked event so the
 // 10 + 15 foundation/mastery target remains achievable with smaller banks.

const YEAR8_RECOVERY_TASKS=["y8-practise","y8-mastery","year8-long-review","latin-standard",
  "y8-standard-a","y8-standard-b","y8-mastery-a","y8-mastery-b","y8-mastery-topup-a","y8-mastery-topup-b","weakness-review","due-review","year9-light"];
function recoveryAnswerEventKey(entry,proof){
 const id=String(entry.questionId||"");
 const exact=entry.attemptId||entry.eventId;
 if(exact)return id+"@"+exact;
 if(proof?.items && Object.prototype.hasOwnProperty.call(proof.items,id))return id;
 return entry.at ? id+"@"+entry.at : id;
}
function eligibleYear8Evidence(entry,task,id){
 return matchesAssignedPracticeEvidence(entry,task,id);
}

let normalizing = false;
let allowNormalize = false;
let sealingDay = false;

function compactDailyTasks(daily) {
  return (Array.isArray(daily) ? daily : []).filter((task) => {
    if (!task?.id) return false;
    return !/^\/study\/english\/(learn|practise)(?:\/|$|\?)/.test(String(task.href || ""));
  }).map((task) => {
    const target = Math.max(1, Number(task.target) || 1);
    const progress = Math.min(target, Math.max(0, Number(task.progress) || 0));
    return {
      id: String(task.id),
      title: String(task.title || task.id),
      progress,
      target,
      // Maths progress counts submitted questions, but only >=9/10 FIRST
      // correctly marked answers may clear Daily. Never change a failed
      // 8/10 attempt into 'done' while compacting the dated history.
      done: task.dailyV3===true && task.id==='maths-daily'
        ? task.done===true : progress >= target,
      ...(task.correctOnlyEvidence===true?{correctOnlyEvidence:true}:{}),
      ...(task.dailyV3===true?{dailyV3:true,planVersion:3,supplyBlocked:task.supplyBlocked===true,...(/^\d{4}-\d{2}-\d{2}$/.test(task.planDate||"")?{planDate:task.planDate}:{})}:{}),
      ...(task.vocabSplit?{vocabSplit:true}:{}),
      ...(usesLanguageVocabulary(task)?{eligibilityVersion:task.eligibilityVersion,vocabularyBaseline:task.vocabularyBaseline,...(task.vocabularyOrder==='exposure-v1'?{vocabularyOrder:task.vocabularyOrder}:{})}:{}),
      ...(mixedDailyTask(task)?{eligibilityVersion:task.eligibilityVersion,mixedDailySections:task.mixedDailySections}:{}),
      ...(task.dailyV3===true&&task.masteryCheck===true?{masteryCheck:true}:{}),
      // Keep immutable Standard B slot and released Science identity in the
      // dated history; never recreate an assignment from answer evidence.
      ...(task.dailyV3===true&&task.scienceStandardB===true&&typeof task.scienceReleaseId==='string'?{scienceStandardB:true,scienceReleaseId:task.scienceReleaseId}:{}),
      ...(task.dailyV3===true&&task.approvedReuse===true?{approvedReuse:true}:{}),
      ...(task.dailyV3===true&&task.id==='y8-standard-a'&&task.savedFrenchRepairVersion===1&&task.approvedSlotVersion===1?{savedFrenchRepairVersion:1}:{}),
      ...(task.dailyV3===true&&['y8-standard-a','y8-standard-b','year9-light'].includes(task.id)&&task.approvedSlotVersion===1&&Array.isArray(task.approvedSlots)&&task.approvedSlots.length===(task.id==='year9-light'?15:10)?{
        approvedSlotVersion:1,approvedSlots:task.approvedSlots.map(q=>({...q}))
      }:{}),
      ...(task.dailyV3===true&&['weakness-review','due-review'].includes(task.id)&&task.approvedReviewSlotVersion===1&&Array.isArray(task.approvedSlots)&&task.approvedSlots.length===10?{approvedReviewSlotVersion:1,approvedSlots:task.approvedSlots.map(q=>({...q}))}:{}),
      ...(task.dailyV3===true&&Array.isArray(task.approvedQuestionIds)?{
        approvedQuestionIds:task.approvedQuestionIds.slice(0,20).map(String),
        approvedConceptByQuestion:Object.fromEntries(Object.entries(task.approvedConceptByQuestion||{})
          .filter(([id])=>task.approvedQuestionIds.includes(id)).slice(0,20)),
        ...(task.id==='maths-daily'?{approvedTemplateByQuestion:Object.fromEntries(
          Object.entries(task.approvedTemplateByQuestion||{})
          .filter(([id])=>task.approvedQuestionIds.includes(id)).slice(0,10))}:{}),
        // Maths first-submission grading must survive dated-log compaction.
        ...(task.id==='maths-daily'?{approvedCorrectOptionByQuestion:Object.fromEntries(
          Object.entries(task.approvedCorrectOptionByQuestion||{})
          .filter(([id])=>task.approvedQuestionIds.includes(id)).slice(0,10))}:{})
      }:{}),
      ...(task.dailyV3===true&&task.id==='languages-standard'&&task.approvedLanguageSlotVersion===1?{approvedLanguageSlotVersion:1}:{}),
      // Preserve the exact two-subject V3 assignment identity in dated logs.
      // Only the ten selected question IDs are retained; no whole-bank copy.
      ...(task.dailyV3===true&&task.languageSplit?{languageSplit:Object.fromEntries(
        ['latin','french'].filter(s=>task.languageSplit[s]?.topicId).map(s=>[s,{
          subject:s,year:8,target:5,topicId:String(task.languageSplit[s].topicId).slice(0,120),
          approvedQuestionIds:(task.languageSplit[s].approvedQuestionIds||[]).slice(0,5),
          approvedConceptByQuestion:task.languageSplit[s].approvedConceptByQuestion||{},
          ...(task.approvedLanguageSlotVersion===1&&Array.isArray(task.languageSplit[s].approvedSlots)&&task.languageSplit[s].approvedSlots.length===5?{approvedSlots:task.languageSplit[s].approvedSlots.map(q=>({...q}))}:{})
        }]))}:{}),
      // Keep minimal original assignment identity for accurate recovery.
      // The old compact log discarded the assigned subject and topic.
      ...(typeof task.href==="string" && task.href.startsWith("/") ? {href:task.href.slice(0,280)} : {}),
      ...Object.fromEntries(["focusSubject","focusTopic","assignedSubject","assignedTopic","reviewSubject","reviewTopic"]
        .filter(key=>typeof task[key]==="string" && task[key].length<=120)
        .map(key=>[key,task[key]])),
      // An assigned Year 9 foundation frontier must not be turned into Year 8
      // on the next day's historical Recovery route.
      ...(Number(task.assignedYear)>0?{assignedYear:Number(task.assignedYear)}:{}),
      ...(Number(task.reviewYear)>0?{reviewYear:Number(task.reviewYear)}:{}),
    };
  });
}

function writeDailyLog(existing, date, daily) {
  const base = existing && typeof existing === "object" ? existing : {};
  if (!date) return base;
  const rawTasks = compactDailyTasks(daily);
  // The Home planner may still include four obsolete zero-credit shell rows
  // alongside its real ten V2 assignments after Safari hydration. Do not
  // write those placeholders back into a canonical ten-task dated record.
  const canonicalIds=new Set(['latin-vocab','french-vocab','latin-standard',
    'y8-standard-a','y8-standard-b','y8-mastery-a','y8-mastery-b',
    'weakness-review','due-review','year9-light','languages-standard','maths-daily']);
  const ten=rawTasks.filter(t=>canonicalIds.has(t.id));
  const extras=rawTasks.filter(t=>!canonicalIds.has(t.id));
  const oldIds=new Set(['study-session','year8-long-review','tend-garden','play-game']);
  const safeTen= date>='2026-11-03'&&date===todayKey()&&
    ten.length===10&&new Set(ten.map(t=>t.id)).size===10&&
    extras.length>0&&extras.every(t=>oldIds.has(t.id)&&
      Number(t.progress||0)===0&&t.done!==true);
  const tasks=safeTen?ten:rawTasks;
  if (!tasks.length) return base;
  const done = tasks.filter((task) => task.done).length;
  const incoming = { date, done, total: tasks.length, complete: done === tasks.length, tasks };
  const prev = base[date];
  // 23 Oct was incorrectly reassigned while the student had already completed
  // eight of ten tasks. The original task IDs survived, but some assigned
  // topics were silently replaced. Preserve the full pre-repair row as audit
  // data, restore the screenshot-proven assignments, and do not mistake the
  // replacement's 0/20 for an unanswered original Mastery 20/20.
  // This affects ONLY the specifically verified October 23 daily plan.
  const oct23Repair=date==='2026-10-23'&&
    Array.isArray(daily)&&daily.length===10&&
    daily.some(t=>t.restoredOriginalDaily===true);
  let row;
  if(oct23Repair){
    const priorTasks=Array.isArray(prev?.tasks)?prev.tasks:[];
    const archived=[...(Array.isArray(prev?.preRestoreTasks)?prev.preRestoreTasks:[])];
    for(const item of priorTasks){
      if(tasks.some(t=>t.id===item.id&&
          t.assignedTopic===item.assignedTopic&&t.target===item.target))continue;
      if(!archived.some(t=>t.id===item.id&&t.assignedTopic===item.assignedTopic))
        archived.push(item);
    }
    row={...(prev||{}),...incoming,restoredOct23Record:true,
      ...(archived.length?{preRestoreTasks:archived.slice(-25)}:{})};
  }else{
    // Do not replace genuinely saved task completion with 0/10 on hydration.
    row=mergeDailyRecordRow(prev,incoming,date);
  }
  // A historic four-task shell was incorrectly unioned into 10-task Daily V2
  // on some iPad saves. Archive ONLY these obsolete zero-credit placeholders
  // when all ten canonical slots are present. Never erase genuine extra work,
  // old days, XP/MP or any stored question/answer evidence.
  const retiredSlots=new Set(['study-session','year8-long-review','tend-garden','play-game']);
  if(date>='2026-11-03'&&date===todayKey()&&[10,11].includes(tasks.length)&&
     tasks.every(t=>canonicalIds.has(t.id))&&
     Array.isArray(row?.tasks)&&
     row.tasks.some(t=>retiredSlots.has(t.id))&&
     row.tasks.every(t=>tasks.some(now=>now.id===t.id)||retiredSlots.has(t.id))){
    const legacy=row.tasks.filter(t=>retiredSlots.has(t.id));
    if(legacy.every(t=>Number(t.progress||0)===0&&t.done!==true)){
      const retained=row.tasks.filter(t=>!retiredSlots.has(t.id));
      const archive=[...(row.legacyExtraTasks||[])];
      for(const t of legacy)if(!archive.some(old=>old.id===t.id&&old.planDate===t.planDate))archive.push(t);
      const completed=retained.filter(t=>t.id==='maths-daily' ? t.done===true : t.done===true||Number(t.progress)>=Number(t.target)).length;
      row={...row,tasks:retained,total:retained.length,done:completed,
        complete:completed===retained.length,
        legacyExtraTasks:archive.slice(-12)};
    }
  }
  // For the CURRENT 24-Oct-or-later plan only, a complete marked-answer
  // journal is stronger than legacy attempted-count snapshots. Ordinary
  // monotonic history merging would otherwise re-credit wrong answers.
  // Do not touch previous days or tasks without authoritative proof.
  if(date>='2026-10-24' && date===todayKey() && Array.isArray(row?.tasks)){
    const trusted=new Map(tasks.filter(t=>t.correctOnlyEvidence===true).map(t=>[t.id,t]));
    if(trusted.size){
      const corrected=row.tasks.map(old=>{
        const proof=trusted.get(old.id);
        if(!proof || proof.assignedTopic!==old.assignedTopic ||
           proof.assignedSubject!==old.assignedSubject)return old;
        return {...old,progress:proof.progress,done:proof.progress>=proof.target,
          correctOnlyEvidence:true};
      });
      const correctedDone=corrected.filter(t=>t.done===true).length;
      row={...row,tasks:corrected,done:correctedDone,total:corrected.length,
        complete:corrected.length>0&&correctedDone===corrected.length};
    }
  }
  // Seal/hydrate writes can run independently of normalizeState in WebKit.
  // Canonicalize the verified Nov 3 10-task record at EVERY dated-ledger
  // write boundary, not only in an eventual async normalization callback.
  // Keep the four 0-credit V1 rows in the archive, never in today's total.
  if(date>='2026-11-03')
    row=archiveZeroCreditLegacyDailyV2History({[date]:row})[date];
  if (prev && JSON.stringify(prev) === JSON.stringify(row)) return base;
  const log = { ...base, [date]: row };
  const keys = Object.keys(log).sort();
  // Retain all dated evidence, including older unarchived rows.
  return log;
}

// One known 2026-11-03 iPad backup combined the ten genuine Daily V2
// tasks with four unearned V1 shell placeholders. Recover the HISTORICAL
// record on later dates too; archive rather than delete the four rows.
// Never alter another date, incomplete actual question evidence or rewards.
// Valid only for a complete canonical 10-task Year 8 Daily V2 with the
// same four known, NEVER-credited V1 shell rows. Do not infer learner answers.
function canonicalizeZeroCreditDailyV2Row(row){
 if(!Array.isArray(row?.tasks))return null;
 const official=new Set(['latin-vocab','french-vocab','latin-standard',
   'y8-standard-a','y8-standard-b','y8-mastery-a','y8-mastery-b',
   'weakness-review','due-review','year9-light']);
 const obsolete=new Set(['study-session','year8-long-review','tend-garden','play-game']);
 const real=row.tasks.filter(t=>official.has(t.id));
 const extra=row.tasks.filter(t=>!official.has(t.id));
 if(real.length!==10||new Set(real.map(t=>t.id)).size!==10||
    extra.length!==4||new Set(extra.map(t=>t.id)).size!==4||
    !extra.every(t=>obsolete.has(t.id)&&Number(t.progress||0)===0&&t.done!==true))
   return null;
 const already=Array.isArray(row.legacyExtraTasks)?row.legacyExtraTasks:[];
 const archive=[...already];
 for(const t of extra)if(!archive.some(a=>a.id===t.id))archive.push(t);
 const done=real.filter(t=>t.done===true||Number(t.progress)>=Number(t.target)).length;
 return {...row,tasks:real,done,total:10,complete:done===10,
   legacyExtraTasks:archive.slice(-12)};
}
// Protect all Nov 3 onward Daily V2 dates, not only the first reported day.
// This also runs on date rollover and Recovery merges, without touching XP,
// MP, pets, wardrobe, marked answers, or genuine old-task achievements.
function archiveZeroCreditLegacyDailyV2History(log){
 let updated=log;
 for(const [day,row] of Object.entries(log||{})){
  if(day<'2026-11-03')continue;
  const clean=canonicalizeZeroCreditDailyV2Row(row);
  if(clean)updated={...updated,[day]:clean};
 }
 return updated;
}
// Keep the historical test/diagnostic API intact.
function archiveNov3ZeroCreditLegacyHistory(log){
 return archiveZeroCreditLegacyDailyV2History(log);
}
// A late Safari/Chromium hydration or core store event may bypass the normal
// planner's ledger writer entirely. If it resurrects only four unearned
// placeholders, reconcile it synchronously BEFORE persistence can settle.
function preventLateLegacyDailyV2Rows(nextLog,previousLog){
 let fixed=nextLog;
 for(const [day,row] of Object.entries(nextLog||{})){
  if(day<'2026-11-03')continue;
  const clean=canonicalizeZeroCreditDailyV2Row(row);
  if(!clean)continue;
  const prior=previousLog?.[day];
  // No newly earned answers/assignments: restore the exact stable 10-task
  // row instead of injecting a new archive record during a greeting.
  const stable=Array.isArray(prior?.tasks)&&prior.tasks.length===10&&
    clean.tasks.every(t=>{
      const old=prior.tasks.find(x=>x.id===t.id);
      return old&&old.progress===t.progress&&old.target===t.target&&
        old.done===t.done&&old.assignedTopic===t.assignedTopic&&
        old.assignedSubject===t.assignedSubject&&old.assignedYear===t.assignedYear&&
        old.href===t.href;
    });
  const oldMetadata={...(prior||{})},newMetadata={...clean};
  for(const key of ['tasks','done','total','complete','legacyExtraTasks']){
    delete oldMetadata[key];delete newMetadata[key];
  }
  if(stable&&JSON.stringify(oldMetadata)===JSON.stringify(newMetadata)){
   fixed={...fixed,[day]:prior};
  }else{
   fixed={...fixed,[day]:clean};
  }
 }
 return fixed;
}
function sealDailyLog(date, daily, existing) {
  const base = existing && typeof existing === "object" ? existing : {};
  const next = writeDailyLog(base, date, daily);
  if (next !== base) {
    sealingDay = true;
    try{publishProgress(store,store.getState(),{ dailyLog: next })}finally{sealingDay=false}
  }
  return next;
}

let repairingLateLegacyDaily=false;
store.subscribe((next,previous)=>{
 if(repairingLateLegacyDaily||!next?.dailyLog||
    next.dailyLog===previous?.dailyLog)return;
 const safe=preventLateLegacyDailyV2Rows(next.dailyLog,previous?.dailyLog);
 if(safe===next.dailyLog)return;
 repairingLateLegacyDaily=true;
 try{publishProgress(store,next,{dailyLog:safe})}finally{repairingLateLegacyDaily=false;}
});

// Repair historical Vocab omissions only from 30 distinct, correct,
// dated answers already saved in the dedicated Vocab ledger.
function verifiedVocabHistory(state, currentLog) {
  let log=currentLog;
  const dates=Object.keys(state.dailyVocabByDay||{}).filter(date=>date<state.today).sort().slice(-7);
  for(const date of dates)for(const subject of ["french","latin"]){
    const answers=state.dailyVocabByDay?.[date]?.[subject]?.items||{};
    if(Object.values(answers).filter(Boolean).length<30)continue;
    const source=findRecoveryVocabSource(state,date,subject);
    if(!source?.task)continue;
    const row=log[date]||{date,tasks:source.tasks};
    const tasks=(row.tasks||[]).map(task=>task.id!==subject+"-vocab"?task:{
      ...task,progress:Math.max(30,Number(task.progress)||0),target:30,done:true,
      correctedFromVocabAnswers:true
    });
    if(!tasks.some(task=>task.id===subject+"-vocab"))continue;
    const count=tasks.filter(t=>t.done||Number(t.progress)>=Number(t.target)).length;
    const updated={...row,tasks,done:count,total:tasks.length,complete:count===tasks.length};
    if(JSON.stringify(row)!==JSON.stringify(updated))log={...log,[date]:updated};
  }
  return log;
}
// Reconcile completed 72-hour Recovery proofs into the original day's Vocab
// task. This also repairs older iPad saves where the Recovery ledger persisted
// but the historical dailyLog update was lost or overwritten.
function reconcileRecoveredVocabHistory(state, existingLog) {
  let log = existingLog;
  const today = todayKey();
  for (const [date, bySubject] of Object.entries(state.recoveryVocabByDay || {})) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date >= today) continue;
    for (const subject of ["french", "latin"]) {
      const proof = bySubject?.[subject];
      // Do not infer completion from a visited page or number of attempts.
      if (proof?.completed !== true) continue;
      const row = log[date] || {};
      const taskId = subject + "-vocab";
      const source = findRecoveryVocabSource(state, date, subject);
      const knownTasks = Array.isArray(row.tasks) && row.tasks.length ? row.tasks : source?.tasks || [];
      if(date >= "2026-10-19" && !knownTasks.some(t=>t.id===taskId))continue;
      if(knownTasks.some(t=>t.id===taskId&&t.dailyV3===true))continue;
      const tasks = knownTasks.length ? knownTasks : [
        { id: taskId, title: "Year 7–8 " + (subject === "french" ? "French" : "Latin") + " vocab", target: 30, progress: 0 }
      ];
      const repaired = tasks.some(t => t.id === taskId)
        ? tasks.map(t => t.id === taskId ? { ...t, progress: 30, target: 30, done: true, recovered: true } : t)
        : [...tasks, { id: taskId, title: "Year 7–8 " + (subject === "french" ? "French" : "Latin") + " vocab", target: 30, progress: 30, done: true, recovered: true }];
      const done = repaired.filter(t => t.done || Number(t.progress) >= Number(t.target)).length;
      const updated = { ...row, date, tasks: repaired, done, total: repaired.length, complete: done === repaired.length };
      if (JSON.stringify(row) !== JSON.stringify(updated)) log = { ...log, [date]: updated };
    }
  }
  return log;
}

function normalizeState() {
  if (!allowNormalize || normalizing || sealingDay) return;
  const state = store.getState();
  const calendarToday = todayKey();
  if (state.today && state.today !== calendarToday && Array.isArray(state.daily) && state.daily.length) {
    normalizing = true;
    sealDailyLog(state.today, state.daily, state.dailyLog);
    originalHydrateDay();
    normalizing = false;
    normalizeState();
    return;
  }
  const patch = {};
  if (state.companionWardrobeBaselineMastered == null) {
    patch.companionWardrobeBaselineMastered = Object.values(state.topicStats || {}).filter((row) => row?.state === "mastered").length;
  }

  const verified = verifiedLegacyPeDays(state);
  if (verified) {
    patch.peDays = verified;
    patch.peSessions = verified.length;
  } else {
    const peCount = Array.isArray(state.peDays) ? state.peDays.length : 0;
    if ((state.peSessions || 0) !== peCount) patch.peSessions = peCount;
  }

  const normalizedTopics = {};
  let topicsChanged = false;
  for (const [topicId, raw] of Object.entries(state.topicStats || {})) {
    const next = normalizeTopicStat(raw);
    normalizedTopics[topicId] = next;
    if (raw.masteryRule !== next.masteryRule || raw.state !== next.state || raw.accuracy !== next.accuracy || !Array.isArray(raw.productionIds) || JSON.stringify(raw.correctDays) !== JSON.stringify(next.correctDays)) topicsChanged = true;
  }
  if (topicsChanged) patch.topicStats = normalizedTopics;

  const normalizedSkills = {};
  let skillsChanged = false;
  for (const [skillId, raw] of Object.entries(state.skillStats || {})) {
    const next = normalizeSkillStat(raw);
    if (next.retentionReady && !next.retentionDue) {
      next.retentionStage = Math.max(1, next.retentionStage || 0);
      next.retentionDue = shiftDay(todayKey(), 14);
      skillsChanged = true;
    }
    normalizedSkills[skillId] = next;
    if (raw.accuracy !== next.accuracy || !Array.isArray(raw.recentOutcomes) || !raw.repairs || raw.retentionStage == null || raw.retentionReady == null || raw.needsPractice == null || raw.challengeLevel == null || raw.challengeStreak == null || raw.lastChallengeDepth == null || JSON.stringify(raw.correctDays) !== JSON.stringify(next.correctDays)) skillsChanged = true;
  }
  if (skillsChanged) patch.skillStats = normalizedSkills;

  // Replay actual saved dated answer evidence if an iPad failed to save the
  // separate Recovery task ledger. Never infer credit from merely visiting.
  const recoveryVocab = { ...(state.recoveryVocabByDay || {}) };
  const recoveredPractice = { ...(state.recoveryTaskByDay || {}) };
  let replayChanged = false;
  const recoveredIds = new Set(["study-session","adaptive-focus","year8-long-review","y8-practise","y8-mastery","mistake-review",...YEAR8_RECOVERY_TASKS]);
  for (const entry of recoveryHistory(state.formalAttemptLog)) {
    const date = entry?.recoveryFor;
    if (!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(date || "") || !entry.questionId ||
      typeof entry.correct !== "boolean" || entry.repair === true || entry.formal === false) continue;
    // V3 evidence belongs exclusively to its immutable plan scorer. Do
    // not replay it as a legacy receipt (extras could otherwise award XP).
    if(String(entry.attemptId||"").startsWith("v3-pinned-recovery:")||
       String(entry.attemptId||"").startsWith("maths-recovery:")||
       String(entry.attemptId||"").startsWith("maths-recovery-extra:")||
       state.dailyLog?.[date]?.tasks?.some(t=>t.dailyV3===true))continue;
    if (["french","latin"].includes(entry.subject) &&
        (entry.dailyTaskId === entry.subject+"-vocab" || (!entry.dailyTaskId && entry.dailyVocab === entry.subject))) {
      const existing = recoveryVocab[date] || {}, old = existing[entry.subject] || {};
      const items = { ...(old.items || {}) };
      if (!(entry.questionId in items) || (entry.correct && !items[entry.questionId])) {
        items[entry.questionId] = !!entry.correct;
        recoveryVocab[date] = { ...existing,[entry.subject]:{...old,items} };
        replayChanged = true;
      }
    }
    const id = entry.dailyTaskId;
    // Recovery replay must use one explicit, dated assignment, never inference.
    const creditedIds = new Set(recoveredIds.has(id) ? [id] : []);
    for (const creditId of creditedIds) {
      const task = state.dailyLog?.[date]?.tasks?.find(t => t.id === creditId);
      if (!task || Number(task.target) <= 0 || (creditId === "mistake-review" && !entry.correct)) continue;
      // Subject focus ALWAYS requires the original assigned subject/topic.
      // General Focused Study is ten formal practice answers from any topic,
      // matching the app's everyday questionsToday-based rule.
      if (creditId !== "study-session") {
        const requiredSubject = task.focusSubject || task.assignedSubject || task.reviewSubject;
        const requiredTopic = task.focusTopic || task.assignedTopic || task.reviewTopic;
        if (requiredSubject && requiredSubject !== entry.subject) continue;
        if (requiredTopic && requiredTopic !== entry.topicId) continue;
        const requiredYear = Number(task.assignedYear || task.reviewYear);
        if(requiredYear && Number(entry.year)!==requiredYear)continue;
        // V3 pinned or split assignments require their own recovery scorer.
        if(task.dailyV3===true && v3EvidenceOwnedTask(task))continue;
      }
      const existing = recoveredPractice[date] || {}, old = existing[creditId] || {};
      const items = { ...(old.items || {}) };
      const evidenceKey=YEAR8_RECOVERY_TASKS.includes(creditId)
        ? recoveryAnswerEventKey(entry,old) : entry.questionId;
      if (!(evidenceKey in items) || (entry.correct && !items[evidenceKey])) {
        items[evidenceKey] = !!entry.correct;
        recoveredPractice[date] = { ...existing,[creditId]:{...old,items} };
        replayChanged = true;
      }
    }
  }
  let practiceChanged = replayChanged;
  for (const [date,tasks] of Object.entries(recoveredPractice)) {
    let next = tasks;
    for (const [id,proof] of Object.entries(tasks||{})) {
      if (!proof || !recoveredIds.has(id)) continue;
      const assigned=state.dailyLog?.[date]?.tasks?.find(t=>t.id===id);
      if(assigned?.dailyV3===true)continue;
      const defaultTarget={"study-session":10,"adaptive-focus":4,"year8-long-review":25,
        "y8-practise":10,"y8-mastery":25,"mistake-review":1,
        "latin-standard":10,"y8-standard-a":10,"y8-standard-b":10,
        "y8-mastery-a":20,"y8-mastery-b":20,"y8-mastery-topup-a":20,"y8-mastery-topup-b":20,"weakness-review":10,
        "due-review":10,"year9-light":15}[id];
      const originalCount=Math.max(0,Number(proof.originalCount??assigned?.progress)||0);
      const needed=Math.max(1,Number(proof.totalNeeded)||((Number(assigned?.target)||defaultTarget)-originalCount));
      const attempts=new Set(Object.entries(proof.items||{})
        .filter(([,ok])=>ok===true).map(([key])=>String(key).split('@')[0])).size;
      const completed=proof.completed===true||attempts>=needed;
      if (completed!==proof.completed) {
        if (next===tasks) next={...tasks};
        next[id]={...proof,completed,totalNeeded:needed,originalCount};
        practiceChanged=true;
      }
    }
    if(next!==tasks)recoveredPractice[date]=next;
  }
  if(practiceChanged)patch.recoveryTaskByDay=recoveredPractice;
  const retroAwards = [];
  let recoveredChanged = false;
  const awardedRecoveries = { ...(state.recoveryAwarded || {}) };
  for (const [date, subjects] of Object.entries(recoveryVocab)) {
    if (!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(date)) continue;
    let updated = subjects;
    for (const subject of ["french", "latin"]) {
      const proof = subjects?.[subject];
      if(state.dailyLog?.[date]?.tasks?.some(t=>t.id===subject+"-vocab"&&t.dailyV3===true))continue;
      if (!proof || typeof proof !== "object") continue;
      const originalCount = Math.max(0, Math.min(30, Number(proof.originalCount) || 0));
      const needed = Math.max(1, 30 - originalCount);
      const count = Object.values(proof.items || {}).filter(Boolean).length;
      const completed = proof.completed === true || count >= needed;
      if (Number(proof.totalNeeded) === needed && proof.completed === completed) continue;
      if (updated === subjects) updated = { ...subjects };
      updated[subject] = { ...proof, totalNeeded: needed, completed };
      recoveredChanged = true;
      const awardKey = date + ":" + subject;
      if (completed && proof.completed !== true && !awardedRecoveries[awardKey]) {
        awardedRecoveries[awardKey] = true;
        retroAwards.push(awardKey);
      }
    }
    if (updated !== subjects) recoveryVocab[date] = updated;
  }
  if (recoveredChanged || replayChanged) patch.recoveryVocabByDay = recoveryVocab;
  if(retroAwards.length)throw Error('Legacy Recovery XP needs reconciliation; no automatic credit')

  const stateForDaily = { ...state, ...(patch.topicStats ? { topicStats: patch.topicStats } : {}),
    ...(patch.recoveryVocabByDay ? { recoveryVocabByDay: patch.recoveryVocabByDay } : {}),
    ...(patch.recoveryTaskByDay ? { recoveryTaskByDay: patch.recoveryTaskByDay } : {}) };
  const daily = includeEarnedMaths(buildAdaptiveDaily(stateForDaily),stateForDaily.formalAttemptLog,state.today);
  if (JSON.stringify(daily) !== JSON.stringify(state.daily || [])) patch.daily = daily;
  const currentLog = state.dailyLog && typeof state.dailyLog === "object" ? state.dailyLog : {};
  const correctedLog = reconcileRecoveredTaskHistory(stateForDaily,
    reconcileRecoveredVocabHistory(stateForDaily, verifiedVocabHistory(stateForDaily,currentLog)));
  // Recovery proofs may be saved separately from the daily ledger.
  // The merge is monotonic: never lose a previously verified task completion.
  let nextLog = writeDailyLog(reconcileOriginalCurriculumHistory(
    stateForDaily,mergeDailyHistory(currentLog,correctedLog)), state.today || calendarToday, daily);
  // The original 23 Oct export proves eight of ten, including TWO
  // separately completed 20/20 Mastery assignments. A later regenerated
  // planner must not mark those two as 0/20 in the 30-day record.
  const verifiedHistoricOct23=verifiedOct23DatedRow(
    {...stateForDaily,dailyLog:nextLog},getTopicCatalog);
  if(verifiedHistoricOct23)
    nextLog={...nextLog,"2026-10-23":verifiedHistoricOct23};
  let receiptLog = archiveZeroCreditLegacyDailyV2History(applyRecoveryReceipts(nextLog));
  // The new ledger is intentionally separate from V2 credit. Only a saved
  // immutable plan plus independently marked answers in its original
  // window can complete the original V3 date. No new route is enabled here.
  try {
    if(typeof localStorage!=="undefined")receiptLog=reconcilePinnedV3RecoveryHistory({
      state:stateForDaily,history:receiptLog,today:calendarToday,storage:localStorage
    });
    if(typeof localStorage!=="undefined")receiptLog=reconcileV3PracticeRecoveryHistory({
      state:stateForDaily,history:receiptLog,today:calendarToday,storage:localStorage
    });
    if(typeof localStorage!=="undefined")receiptLog=reconcileMathsRecoveryHistory({
      state:stateForDaily,history:receiptLog,today:calendarToday,storage:localStorage
    });
  }catch(error){console.warn("V3 Recovery history reconciliation skipped",error);}
  // The 30-day record can retain three verified completions while a rebuilt
  // Home plan temporarily displays zero. Reuse only identical same-day
  // assignments; never create XP or replace correct-only answer evidence.
  const syncedDaily = state.today === calendarToday
    ? syncTodayFromDatedRecord(daily, receiptLog[calendarToday], calendarToday)
    : daily;
  // Protect genuine same-day Vocabulary answers restored from the formal
  // answer journal even if an older dated Home snapshot still says 13/30.
  // Credit is derived only from subject/date/assignment-checked evidence.
  const vocabSafeDaily = syncedDaily.map(task => {
    if (task?.planDate !== calendarToday || !["latin-vocab","french-vocab"].includes(task?.id))
      return task;
    const subject=task.id.slice(0,-6);
    const proven=dailyVocabTotal(stateForDaily,subject,calendarToday).progress;
    return proven>Number(task.progress||0)
      ? {...task,progress:proven,...(proven>=Number(task.target)?{done:true}:{})}
      : task;
  });
  if (JSON.stringify(vocabSafeDaily)!==JSON.stringify(state.daily||[])) patch.daily=vocabSafeDaily;
  else delete patch.daily;
  if (JSON.stringify(receiptLog)!==JSON.stringify(currentLog)) patch.dailyLog = receiptLog;

  if (Object.keys(patch).length) {
    normalizing = true;
    try{publishProgress(store,state,patch)}finally{normalizing=false}
  }
  // A legacy balance is not proof that a retrospective award is due.
  if(retroAwards.length)window.dispatchEvent(new CustomEvent('scholar:storage-status',{detail:{saved:false,unsaved:true,error:'Historical Recovery reward requires reconciliation'}}))
  // Evidence-driven tasks can become complete without a bumpDaily call.
  // Reconcile the completion award after the canonical daily list is stored.
  const settled = store.getState();
  if (settled.today === calendarToday && settled.daily?.length>=10 &&
      dailyCatalogReady() &&
      settled.daily.every((task) => !task.supplyBlocked && Number(task.target)>0 && task.progress >= task.target &&
        (!v3EvidenceOwnedTask(task)||task.done===true)) &&
      !settled.dailyCompleteAwarded?.[calendarToday]) {
    originalBumpDaily("study-session", 0);
  }
}

const initial = store.getState();
const originalHydrateDay = initial.hydrateDay;
const originalAward = initial.award;
const originalRecordPe = initial.recordPe;
const originalRecordGame = initial.recordGame;
const originalRecordAttempt = initial.recordAttempt;
const originalRecordSpelling = initial.recordSpelling;
const originalBumpDaily = initial.bumpDaily;
const originalExportProgress = initial.exportProgress;
const originalImportProgress = initial.importProgress;
const originalResetAll = initial.resetAll;

const STUDY_REWARD_XP = {
  daily_complete: 40,
  practice_first_correct: 4,
  practice_repeat_correct: 1,
  due_review_correct: 6,
  spelling_first: 8,
  spelling_repair: 2,
  vocab_review: 8,
  quiz_complete_80: 16,
  quiz_bonus_90: 8,
  writing_complete: 20,
  mastery_retention: 10,
};

// V3 evidence-scoped tasks must use their immutable dated formal answer ledger,
// not the core progress-only daily counter. Year 8 Due / Standard B remain legacy.
function v3EvidenceOwnedTask(task) {
  if(!task)return false;
  // These two IDs exist only in V3. Treat a missing V3 tag in a damaged
  // restored row as UNVERIFIED, never as permission to grant Daily XP.
  if(task.id==="maths-daily"||task.id==="languages-standard")return true;
  if(task.dailyV3===true&&task.approvedSlotVersion===1&&["y8-standard-a","year9-light"].includes(task.id))return true;
  // Year 8/legacy Standard B and Due must retain their existing behaviour.
  return task.dailyV3===true && Number(task.assignedYear)===9 &&
    (task.id==="y8-standard-b"||task.id==="due-review"||task.id==="weakness-review");
}

function patchedAward(kind, options = {}) {
  if(!globalThis.__luxPrimaryProgressCodec?.commitProjection)throw Error('Missing compatible progress codec')
  const codec=globalThis.__luxPrimaryProgressCodec
  if(codec.projecting())return guardedAward(kind,options)
  if(!options.applyId)throw Error('Unverified award identity. Saved work needs reconciliation.')
  return codec.publishAward('event:'+options.applyId,[kind,options.detail,options.amount],store,()=>guardedAward(kind,options))
 }
 function guardedAward(kind, options = {}) {
  // Core bumps progress-based cards and may pre-flag Daily Complete. Only
  // a real evidence-verified V3 completion can unlock the full-day reward.
  if (kind==="daily_complete" && store.getState().daily?.some(task=>
      v3EvidenceOwnedTask(task) && task.done!==true)) {
    const state=store.getState(),day=todayKey();
    if(state.dailyCompleteAwarded?.[day]){
      const ledger={...(state.dailyCompleteAwarded||{})};
      delete ledger[day];
      store.setState({dailyCompleteAwarded:ledger});
    }
    return {awarded:0,levelUp:false,unlocked:[]};
  }
  if (options?.amount != null || !(kind in STUDY_REWARD_XP)) return originalAward(kind, options);

  const state = store.getState();
  const day = todayKey();
  const detail = String(options?.detail || kind);
  const dayLedger = { ...(state.rewardLedgerByDay?.[day] || {}) };
  const allLedger = { ...(state.rewardLedgerByDay || {}) };
  const base = STUDY_REWARD_XP[kind];

  // First-correct and genuinely due reviews are already constrained by question state.
  // Give them their designed base value rather than the core's lifetime event-count scaling.
  if (kind === "practice_first_correct" || kind === "due_review_correct") {
    return originalAward(kind, { ...options, amount: base });
  }

  // A writing task is a one-time learning reward, even if its text is edited later.
  if (kind === "writing_complete") {
    const rewarded = { ...(state.rewardedWriting || {}) };
    if (rewarded[detail]) return originalAward(kind, { ...options, amount: 0 });
    const result = originalAward(kind, { ...options, amount: base });
    rewarded[detail] = day;
    store.setState({ rewardedWriting: rewarded });
    return result;
  }

  // All remaining study/session rewards are capped by kind + detail within the local day.
  const key = `${kind}::${String(options?.subject || "")}::${detail}`;
  if (dayLedger[key]) return originalAward(kind, { ...options, amount: 0 });
  const result = originalAward(kind, { ...options, amount: base });
  dayLedger[key] = true;
  allLedger[day] = dayLedger;
  const days = Object.keys(allLedger).sort();
  while (days.length > 14) delete allLedger[days.shift()];
  store.setState({ rewardLedgerByDay: allLedger });
  return result;
}

// The shell's first hydrateDay is a synchronous verified write. Never start
// a recovered Mastery award until that write has returned. This does not
// delay rendering, run a timer, or change any storage barrier.
let signalDailyHydrated;
const dailyHydrated=new Promise(resolve=>{signalDailyHydrated=resolve});
function patchedHydrateDay(...args) {
  const before = store.getState();
  const calendar = todayKey();
  if (before.today && before.today !== calendar && Array.isArray(before.daily) && before.daily.length) {
    sealDailyLog(before.today, before.daily, before.dailyLog);
  }
  const result = originalHydrateDay(...args);
  normalizeState();
  signalDailyHydrated();
  return result;
}

function patchedRecordPe(points, stars, level) {
  const before = store.getState();
  const day = todayKey();
  const rewards = { ...(before.peRewardByDay || {}) };
  const previousReward = Math.max(0, Number(rewards[day]) || 0);
  const targetReward = stars >= 2 ? 8 : stars === 1 ? 4 : 0;
  const hadRealDay = Array.isArray(before.peDays) && before.peDays.includes(day);

  // On a repeat attempt, make core see today as already rewarded so it cannot pay again.
  let insertedTemporaryDay = false;
  if (previousReward > 0 && !hadRealDay) {
    store.setState({ peDays: [...(before.peDays || []), day] });
    insertedTemporaryDay = true;
  }

  const result = originalRecordPe(points, stars, level);
  store.setState({ dailyGamePlayedByDay: markDailyGamePlayed(store.getState().dailyGamePlayedByDay, day) });
  const after = store.getState();

  // Scholar Sprint rule: every 2★+ clear of the currently unlocked circuit opens the next one.
  // The legacy core limited progression to one unlock per calendar day, which made later
  // same-day clears look broken even though the learner had passed the circuit.
  const beforePe = before.games?.["pe-circuit"] || { unlocked: 1 };
  const afterPe = after.games?.["pe-circuit"] || { points: 0, unlocked: 1, stars: [] };
  if (stars >= 2 && level >= Math.max(1, Number(beforePe.unlocked) || 1) && (afterPe.unlocked || 1) <= level) {
    store.setState({
      games: {
        ...(after.games || {}),
        "pe-circuit": {
          ...afterPe,
          unlocked: Math.min(16, level + 1),
          lastUnlock: `circuit-${level}`,
        },
      },
    });
  }

  const afterUnlock = store.getState();
  let peDays = [...new Set(afterUnlock.peDays || [])];

  if (stars >= 2) {
    if (!peDays.includes(day)) peDays.push(day);
  } else if (insertedTemporaryDay && !hadRealDay) {
    peDays = peDays.filter((value) => value !== day);
  }

  // If a 1-star attempt earned 4 earlier and the learner later reaches 2 stars,
  // award only the 4-XP difference so PE can never exceed 8 XP in one day.
  const topUp = Math.max(0, targetReward - previousReward);
  if (previousReward > 0 && topUp > 0) {
    originalAward("pe_complete", { detail: "PE circuit upgrade", amount: topUp });
  }

  rewards[day] = Math.max(previousReward, targetReward);
  const rewardDays = Object.keys(rewards).sort();
  while (rewardDays.length > 30) delete rewards[rewardDays.shift()];

  store.setState({
    peDays,
    peSessions: peDays.length,
    peRewardByDay: rewards,
  });
  // A completed PE circuit can fulfil a previously selected Recovery game.
  // Opening the page (or a zero-star result) does not count.
  const pending=store.getState().recoveryPendingGame;
  const urlGame=(()=>{try{const p=new URLSearchParams(location.search);return p.get("task")==="play-game"?p.get("recover"):null}catch{return null}})();
  const gameDate=pending?.taskId==="play-game" && canRecover(todayKey(),pending.date) && Date.now()-Number(pending.startedAt)<86400000
    ? pending.date : (canRecover(todayKey(),urlGame) ? urlGame : null);
  if(gameDate && Number(stars)>=1){
    saveRecoveryReceipt({date:gameDate,taskId:"play-game",questionIds:["played"]});
    const outcome=recordRecoveryAnswer(store.getState(),{
      today:todayKey(),date:gameDate,taskId:"play-game",
      questionId:"pe-circuit:"+level,correct:true
    });
    if(outcome.accepted)publishProgress(store,store.getState(),{
      recoveryTaskByDay:outcome.state.recoveryTaskByDay,
      dailyLog:outcome.state.dailyLog,
      recoveryPendingGame:null
    });
  }
  return result;
}

function recordGamePractice(gameId, conceptKey, correct, options = {}) {
  if (!gameId || !conceptKey) return;
  const state = store.getState();
  const all = { ...(state.gamePractice || {}) };
  const game = { ...(all[gameId] || {}) };
  const concepts = { ...(game.concepts || {}) };
  const key = String(conceptKey).slice(0, 120);
  const previous = concepts[key] || { attempts: 0, correct: 0, errors: 0, repairs: 0, repairCorrect: 0, recoveryCorrect: 0, streak: 0 };
  const repair = !!options.repair;
  const unresolvedBefore = Math.max(0, (previous.errors || 0) - (previous.repairCorrect || 0) - (previous.recoveryCorrect || 0));
  const recoveryCredit = !repair && correct && (previous.streak || 0) >= 1 && unresolvedBefore > 0 ? 1 : 0;
  const next = {
    ...previous,
    label: String(options.label || previous.label || key).slice(0, 120),
    attempts: (previous.attempts || 0) + (repair ? 0 : 1),
    correct: (previous.correct || 0) + (!repair && correct ? 1 : 0),
    errors: (previous.errors || 0) + (!repair && !correct ? 1 : 0),
    repairs: (previous.repairs || 0) + (repair ? 1 : 0),
    repairCorrect: (previous.repairCorrect || 0) + (repair && correct ? 1 : 0),
    recoveryCorrect: (previous.recoveryCorrect || 0) + recoveryCredit,
    streak: correct ? Math.min(12, (previous.streak || 0) + 1) : 0,
    lastSeen: todayKey(),
    lastError: !correct ? todayKey() : previous.lastError || null,
    itemKey: String(options.itemKey || previous.itemKey || "").slice(0, 120),
  };
  concepts[key] = next;

  const conceptEntries = Object.entries(concepts);
  if (conceptEntries.length > 80) {
    conceptEntries
      .sort((a, b) => String(b[1]?.lastSeen || "").localeCompare(String(a[1]?.lastSeen || "")))
      .slice(80)
      .forEach(([oldKey]) => delete concepts[oldKey]);
  }

  const recent = [...(game.recent || []), {
    concept: key,
    correct: !!correct,
    repair,
    at: new Date().toISOString(),
  }].slice(-60);

  all[gameId] = { concepts, recent };
  store.setState({ gamePractice: all });
}

function markDailyGamePlayed(existing, day) {
  const days = { ...(existing || {}), [day]: true };

  return days;
}

function patchedRecordGame(gameId, points, stars, level) {
  const before = store.getState();
  const day = todayKey();
  const beforeCount = before.gameRewardByDay?.[day]?.[gameId] || 0;
  const beforeQualifying = before.qualifyingGamePlays || 0;
  const qualifyingByDay = { ...(before.qualifyingGameByDay || {}) };
  const dayQualifying = { ...(qualifyingByDay[day] || {}) };
  const alreadyQualifiedToday = !!dayQualifying[gameId];

  const result = originalRecordGame(gameId, points, stars, level);
  store.setState({ dailyGamePlayedByDay: markDailyGamePlayed(store.getState().dailyGamePlayedByDay, day) });
  const after = store.getState();
  const patch = {};

  if (stars <= 0) {
    const ledger = { ...(after.gameRewardByDay || {}) };
    const dayLedger = { ...(ledger[day] || {}) };
    if ((dayLedger[gameId] || 0) !== beforeCount) {
      if (beforeCount > 0) dayLedger[gameId] = beforeCount;
      else delete dayLedger[gameId];
      ledger[day] = dayLedger;
      patch.gameRewardByDay = ledger;
    }
  }

  if (stars >= 2) {
    const increment = alreadyQualifiedToday ? 0 : 1;
    dayQualifying[gameId] = true;
    qualifyingByDay[day] = dayQualifying;
    patch.qualifyingGameByDay = qualifyingByDay;
    patch.qualifyingGamePlays = beforeQualifying + increment;
  } else if ((after.qualifyingGamePlays || 0) !== beforeQualifying) {
    patch.qualifyingGamePlays = beforeQualifying;
  }

  if (Object.keys(patch).length) store.setState(patch);
  const pending=store.getState().recoveryPendingGame;
  const urlGame=(()=>{try{const p=new URLSearchParams(location.search);return p.get("task")==="play-game"?p.get("recover"):null}catch{return null}})();
  const gameDate=pending?.taskId==="play-game" && canRecover(todayKey(),pending.date) && Date.now()-Number(pending.startedAt)<86400000
    ? pending.date : (canRecover(todayKey(),urlGame) ? urlGame : null);
  if (gameDate && Number(stars)>=1) {
    saveRecoveryReceipt({date:gameDate,taskId:"play-game",questionIds:["played"]});
    const response=recordRecoveryAnswer(store.getState(),{
      today:todayKey(),date:gameDate,taskId:"play-game",
      questionId:"game:"+gameId+":"+level,correct:true
    });
    publishProgress(store,store.getState(),{
      recoveryPendingGame:null,
      ...(response.accepted?{recoveryTaskByDay:response.state.recoveryTaskByDay}:{}),
      ...(response.completed?{dailyLog:response.state.dailyLog}:{})
    });
  }
  return result;
}

function applyFormalSkillAttempt(skillStats, skills, questionId, correct, production, isRepair, errorType, topicId, cognitiveDepth = 2) {
  const next = { ...(skillStats || {}) };
  const day = todayKey();
  for (const rawSkill of skills || []) {
    const skill = canonicalSkill(rawSkill);
    if (!skill) continue;
    const current = normalizeSkillStat(next[skill] || {});
    const attempted = current.attempted + (isRepair ? 0 : 1);
    const correctCount = current.correct + (!isRepair && correct ? 1 : 0);
    const productionIds = Array.isArray(current.productionIds) ? [...current.productionIds] : [];
    if (!isRepair && production && correct && questionId && !productionIds.includes(questionId)) productionIds.push(questionId);
    const productionCorrect = productionIds.length;
    const repairs = {
      attempted: (current.repairs?.attempted || 0) + (isRepair ? 1 : 0),
      correct: (current.repairs?.correct || 0) + (isRepair && correct ? 1 : 0),
    };
    const depth = Math.max(1, Math.min(4, Number(cognitiveDepth) || 2));
    const recentOutcomes = isRepair
      ? [...(current.recentOutcomes || [])]
      : [...(current.recentOutcomes || []), { date: day, correct: !!correct, depth }].slice(-20);
    const accuracy = attempted ? correctCount / attempted : 0;
    let challengeLevel = current.challengeLevel || 2;
    let challengeStreak = current.challengeStreak || 0;
    if (!isRepair) {
      if (correct) {
        challengeStreak = depth >= challengeLevel ? challengeStreak + 1 : Math.max(0, challengeStreak - 1);
        if (challengeStreak >= 2 && accuracy >= SECURE_ACCURACY && depth >= challengeLevel) {
          challengeLevel = Math.min(4, challengeLevel + 1);
          challengeStreak = 0;
        }
      } else {
        const retentionMiss = !!current.retentionDue && current.retentionDue <= day;
        if (depth >= challengeLevel || retentionMiss) challengeLevel = Math.max(1, challengeLevel - 1);
        challengeStreak = 0;
      }
    }
    const wasDue = !isRepair && !!current.retentionDue && current.retentionDue <= day;
    let retentionStage = current.retentionStage || 0;
    let retentionDue = current.retentionDue || null;
    let retentionFailed = current.retentionFailed || false;
    let retentionPasses = current.retentionPasses || 0;
    let retentionFailures = current.retentionFailures || 0;
    let recoveryStreak = current.recoveryStreak || 0;

    if (!isRepair && wasDue) {
      if (correct) {
        retentionStage = Math.min(3, Math.max(1, retentionStage) + 1);
        retentionDue = shiftDay(day, retentionStage >= 3 ? 60 : 30);
        retentionFailed = false;
        retentionPasses += 1;
        recoveryStreak = 0;
      } else {
        retentionStage = 0;
        retentionDue = shiftDay(day, 2);
        retentionFailed = true;
        retentionFailures += 1;
        recoveryStreak = 0;
      }
    } else if (!isRepair && retentionFailed) {
      recoveryStreak = correct ? recoveryStreak + 1 : 0;
      if (recoveryStreak >= 2 && accuracy >= SECURE_ACCURACY) {
        retentionFailed = false;
        retentionStage = 1;
        retentionDue = shiftDay(day, 14);
        recoveryStreak = 0;
      }
    }

    const qualifiesForRetention = attempted >= 3 && accuracy >= MASTERY_ACCURACY && productionCorrect > 0 && !retentionFailed;
    if (!isRepair && !wasDue && qualifiesForRetention && !retentionDue) {
      retentionStage = Math.max(1, retentionStage);
      retentionDue = shiftDay(day, 14);
    }
    const retentionReady = qualifiesForRetention;
    const needsPractice = retentionFailed || (attempted >= 2 && accuracy < SECURE_ACCURACY);

    next[skill] = {
      ...current,
      attempted,
      correct: correctCount,
      accuracy,
      productionAttempted: current.productionAttempted + (!isRepair && production ? 1 : 0),
      productionCorrect,
      productionIds: productionIds.slice(-20),
      repairs,
      recentOutcomes,
      correctDays: [...new Set([...(current.correctDays || []), ...(!isRepair && correct ? [day] : [])])].sort().slice(-60),
      lastErrorType: !correct && !isRepair ? (errorType || current.lastErrorType || null) : current.lastErrorType || null,
      lastTopicId: topicId || current.lastTopicId || null,
      lastAttempt: day,
      retentionStage,
      retentionDue,
      retentionReady,
      retentionFailed,
      retentionPasses,
      retentionFailures,
      recoveryStreak,
      needsPractice,
      challengeLevel,
      challengeStreak,
      lastChallengeDepth: isRepair ? current.lastChallengeDepth || 0 : depth,
    };
  }
  return next;
}

function appendLearningEvents(existing, beforeSkills, afterSkills, skills, context = {}) {
  const rows = Array.isArray(existing) ? [...existing] : [];
  const now = new Date().toISOString();
  const day = todayKey();
  const push = (event) => {
    const row = { at: now, day, ...event };
    const duplicate = rows.some((old) =>
      old.day === row.day &&
      old.skillId === row.skillId &&
      old.type === row.type &&
      old.questionId === row.questionId
    );
    if (!duplicate) rows.unshift(row);
  };
  for (const rawSkill of skills || []) {
    const skillId = canonicalSkill(rawSkill);
    if (!skillId) continue;
    const before = normalizeSkillStat(beforeSkills?.[skillId] || {});
    const after = normalizeSkillStat(afterSkills?.[skillId] || {});
    const common = {
      skillId,
      subject: context.subject || skillId.split(":")[0],
      year: Number(context.year || store.getState().year || 9),
      topicId: context.topicId || after.lastTopicId || before.lastTopicId || null,
      questionId: context.questionId || null,
    };
    if (after.challengeLevel > before.challengeLevel) {
      push({ ...common, type: "challenge-up", fromLevel: before.challengeLevel, toLevel: after.challengeLevel });
    } else if (after.challengeLevel < before.challengeLevel) {
      push({ ...common, type: "challenge-down", fromLevel: before.challengeLevel, toLevel: after.challengeLevel });
    }
    if (!before.retentionFailed && after.retentionFailed) {
      push({ ...common, type: "retention-failed", fromLevel: before.challengeLevel, toLevel: after.challengeLevel });
    } else if (before.retentionFailed && !after.retentionFailed) {
      push({ ...common, type: "retention-recovered", fromLevel: before.challengeLevel, toLevel: after.challengeLevel });
    }
    if ((after.retentionPasses || 0) > (before.retentionPasses || 0)) {
      push({ ...common, type: "retention-passed", fromLevel: before.challengeLevel, toLevel: after.challengeLevel });
    }
    if (context.isRepair && context.correct) {
      push({ ...common, type: "repair-secured", fromLevel: before.challengeLevel, toLevel: after.challengeLevel });
    }
  }
  return rows.slice(0, 80);
}

const TOPIC_MASTERY_XP = 50;
const PET_REWARD_KEY = "lux-pet-companion-v1";
const FIRST_MASTERY_MP = 10;
const RETENTION_MASTERY_MP = 2;

function awardMasteryPoints(kind, topicId, earnedDay = todayKey()) {
  if (typeof window === "undefined" || !topicId) return 0;
  if (kind !== "mastery" && kind !== "retention") return 0;
  if (kind === "retention" && (!/^\d{4}-\d{2}-\d{2}$/.test(earnedDay) || earnedDay > todayKey())) return 0;
  try {
    const raw = JSON.parse(localStorage.getItem(PET_REWARD_KEY) || "{}");
    const petState = raw && typeof raw === "object" ? raw : {};
    const ledger = petState.mpLedger && typeof petState.mpLedger === "object" ? { ...petState.mpLedger } : {};
    const key = kind === "mastery"
      ? `mastery:${topicId}`
      : `retention:${topicId}:${earnedDay}`;
    if (ledger[key]) return 0;
    const amount = kind === "mastery" ? FIRST_MASTERY_MP : RETENTION_MASTERY_MP;
    ledger[key] = { kind, topicId, amount, earnedAt: new Date().toISOString(), ...(kind === "retention" ? { earnedDay } : {}) };
    const next = {
      ...petState,
      masteryPoints: Math.max(0, Number(petState.masteryPoints) || 0) + amount,
      mpLedger: ledger,
    };
    const encoded = JSON.stringify(next);
    localStorage.setItem(PET_REWARD_KEY, encoded);
    if (localStorage.getItem(PET_REWARD_KEY) !== encoded) throw new Error("Mastery Points save verification failed");
    globalThis.__luxPrimaryProgressCodec.afterAward(()=>window.dispatchEvent(new CustomEvent("scholar:mp-changed", { detail: { amount, balance: next.masteryPoints, kind, topicId } })));
    return amount;
  } catch {
    return 0;
  }
}

function emitMasteryReward(detail) {
  if (typeof window === "undefined") return;
  globalThis.__luxPrimaryProgressCodec.afterAward(()=>window.dispatchEvent(new CustomEvent("scholar:mastery-earned", { detail })));
}

function readPetBackupState() {
  if (typeof window === "undefined") return null;
  try {
    const raw = JSON.parse(localStorage.getItem(PET_REWARD_KEY) || "null");
    return raw && typeof raw === "object" ? raw : null;
  } catch {
    return null;
  }
}

function readAssessmentBackupState() {
  if (typeof window === "undefined") return null;
  try {
    const raw = JSON.parse(localStorage.getItem("lux-assessment-v1") || "null");
    return raw && typeof raw === "object" && !Array.isArray(raw) ? raw : null;
  } catch { return null; }
}

function patchedExportProgress() {
  try {
    const base = JSON.parse(originalExportProgress());
    const manifest = linkedBackupManifest();
    const linked = (key) => readOptionalBackupJson(localStorage,key,{},manifest);
    return JSON.stringify({
      ...base,
      // A complete snapshot of the actual learner state, not the legacy six-task
      // store schema. Individual malformed optional JSON keys must never cause
      // the entire dated learning record to be silently discarded.
      state: store.getState(),
      ...(store.getState().publisherRev?{publisherProofRequired:true}:{}),
      v3RecoveryPlans: exportV3RecoveryPlans(localStorage),
      practiceDrafts: linked("lux-practice-drafts-v1"),
      biologyPractice: linked("scholar-biology-cell-practice-v1"),
      topicLearning: linked("lux-topic-learning-v1"),
      mathsBackupVersion: 1,
      mathsStudy: linked("lux-maths-study-v1"),
      mathsDrafts: linked("lux-maths-draft-v1"),
      assessmentBackupVersion: 1,
      assessmentProgress: readAssessmentBackupState(),
      petBackupVersion: 1,
      petCompanion: readPetBackupState(),
      ...(manifest.warnings.length ? {
        backupWarnings: manifest.warnings,
        unparsedLinkedStorage: manifest.unparsed
      } : {})
    }, null, 2);
  } catch (error) {
    // Never silently fall back to the legacy exporter: it drops dated evidence.
    throw new Error("Full study backup unavailable; no partial progress file was created. " +
      (error?.message || "Check the iPad storage and retry."));
  }
}

async function patchedImportProgress(text) {
  if(typeof window==="undefined")return originalImportProgress(text);
  try{
    const result=await withRestoreReceiptLock(async()=>{
    const empty=()=>{const s=store.getState();return !s.xp&&!s.publisherRev&&!s.formalAttemptLog?.length&&!s.history?.length&&!localStorage.getItem('lux-pet-companion-v1')&&!localStorage.getItem('sg-v2-publishing')}
    const blank=empty()
    const first=await restoreUnderReceiptLock(text)
    if(blank&&first.committed===false&&/Progress changed (before|during) restore/.test(first.error)&&empty()){
      // A fresh synthetic shell may finish initialising while the staging write settles.
      // Re-run *all* source and destination checks. Never repeat after commit.
      const snapshot=localStorage.getItem('lux-scholar-garden-v1')
      await new Promise(resolve=>setTimeout(resolve,180))
      if(empty()&&snapshot===localStorage.getItem('lux-scholar-garden-v1'))return restoreUnderReceiptLock(text)
    }
    return first
    })
    // The receipt mutex is exclusive. A compaction swap requires a shared
    // claim on that same mutex. Do not start it until restoreLock has
    // verified the new generation and released its exclusive claim.
    if(result?.ok&&store.getState().formalAttemptLog?.length>1000){
      const codec=globalThis.__luxPrimaryProgressCodec
      try{await codec?.archiveNow?.()}catch(e){console.warn('Archive deferred after restore',e.name)}
    }
    return result
  }
  catch(error){return {ok:false,error:"Restore stopped. Keep the backup. "+error.message}}
}

async function restoreUnderReceiptLock(text) {
  let parsed = null;
  try { parsed = JSON.parse(text); } catch {}
  if(parsed?.publisherProofRequired||(!parsed?.publisher&&(parsed?.state?.publisherRev||store.getState().publisherRev)))
    return {ok:false,error:'Award history requires verified receiver import. No records changed.'}
  if (parsed?.assessmentProgress != null &&
      (typeof parsed.assessmentProgress !== "object" || Array.isArray(parsed.assessmentProgress)))
    return { ok: false, error: "The assessment data in this backup is invalid." };
  if (parsed?.topicLearning != null &&
      (typeof parsed.topicLearning !== "object" || Array.isArray(parsed.topicLearning)))
    return { ok: false, error: "Invalid learned-topic settings." };
  for (const key of ["practiceDrafts", "biologyPractice", "mathsStudy", "mathsDrafts"]) {
    if (parsed?.[key] != null && (typeof parsed[key] !== "object" || Array.isArray(parsed[key])))
      return { ok: false, error: "Invalid practice draft data." };
  }
  if (parsed?.petCompanion != null &&
      (typeof parsed.petCompanion !== "object" || Array.isArray(parsed.petCompanion)))
    return { ok: false, error: "Invalid pet progress in the backup." };
  if (typeof window === "undefined") return originalImportProgress(text);

  let recoveryPlans;
  try { recoveryPlans = stageV3RecoveryPlanRestore(localStorage, parsed?.v3RecoveryPlans); }
  catch (error) { return { ok:false, error:"Restore stopped: " + (error?.message || "Recovery plan data could not be verified.") + ". Existing progress is retained." }; }

  try {
    if(parsed?.state){
      parsed.state.formalAttemptLog=mergeProtectedIntoHistory(parsed.state.formalAttemptLog,
        store.getState().formalAttemptLog,readFirstAnswerBackup(parsed.firstAnswerBackup));
      text=JSON.stringify(parsed);
    }
  } catch(error) {
    return {ok:false,error:"Restore stopped: "+error.message+". Existing first answers retained."};
  }

  const linked = [
    ["lux-practice-drafts-v1", parsed?.practiceDrafts],
    ["scholar-biology-cell-practice-v1", parsed?.biologyPractice],
    ["lux-topic-learning-v1", parsed?.topicLearning],
    ["lux-maths-study-v1", parsed?.mathsStudy],
    ["lux-maths-draft-v1", parsed?.mathsDrafts],
    ["lux-assessment-v1", parsed?.assessmentProgress],
    [PET_REWARD_KEY, parsed?.petCompanion],
    ...recoveryPlans,
  ].filter(([, value]) => value != null);
  const codec=globalThis.__luxPrimaryProgressCodec;
  let committed=false;
  try {
    if(!codec?.commitRestore||!store.persist?.hasHydrated?.())throw Error("Reload the complete current version first");
    const current=store.getState(),raw=localStorage.getItem("lux-scholar-garden-v1");
    const initialLinks=linked.map(([k])=>[k,localStorage.getItem(k)]);
    const input=parsed?.state??parsed;
    if(!input||!Number.isFinite(input.xp))throw Error("Invalid Scholar Garden backup");
    const {stageRestoreImage}=await import("./backup-vault-20261011.js?runtime=a168202701010001");

    const first=await readProtectedFirstAnswers();
    const additions=stageRestoreReceipts(first,[input.formalAttemptLog,current.formalAttemptLog,readFirstAnswerBackup(parsed.firstAnswerBackup)]);
    linked.push(...additions);
    for(const [k] of additions)initialLinks.push([k,localStorage.getItem(k)]);
    input.formalAttemptLog=mergeProtectedIntoHistory(input.formalAttemptLog,current.formalAttemptLog,first);
    const state=prepareRestoreState(input,parsed.version??input.version??0);
    if(parsed.publisher){
     const api=await import('./first-answer-store-v2.js')
     const proof=await api.planAwardRestore(parsed.publisher,input,parsed.petCompanion??null)
     for(const k of ['publisherRev','publisherLast','xp','latinXp','frenchXp','physXp','chemXp','bioXp','engXp','bodyXp','unlockedOutfits','unlockedScenes','medals','collectibles'])
       if(Object.hasOwn(input,k))state[k]=input[k]
     linked.push(proof);initialLinks.push([proof[0],null])
    }
    const opts=store.persist.getOptions();
    const value=JSON.stringify({state:opts.partialize({...current,...state}),version:opts.version});
    const expected=JSON.parse(value).state;
    const rows=new Map((expected.formalAttemptLog||[]).map(e=>[e.attemptId,e]));
    if(input.formalAttemptLog.some(e=>!rows.has(e.attemptId)||Object.keys(e).some(k=>JSON.stringify(e[k])!==JSON.stringify(rows.get(e.attemptId)[k]))))
      throw Error("A supplied answer would not survive restore");
    const live=()=>localStorage.getItem("lux-scholar-garden-v1")===raw&&
      initialLinks.every(([k,v])=>localStorage.getItem(k)===v)&&
      JSON.stringify(opts.partialize({...store.getState()}))===snapshot;
    const snapshot=JSON.stringify(opts.partialize({...current}));
    if(!live())throw Error("Progress changed before restore");
    await codec.commitRestore(value,linked.map(([k,v])=>[k,JSON.stringify(v)]),stageRestoreImage,live);
    committed=true;
    if(parsed.publisher)await (await import('./first-answer-store-v2.js')).finishAwardRestore()
    store.setState(state);
    store.getState().hydrateDay();
    const pet=parsed?.petCompanion;
    if(pet){
      window.dispatchEvent(new CustomEvent("scholar:pet-changed",{detail:pet}));
      window.dispatchEvent(new CustomEvent("scholar:mp-changed",{detail:{balance:Math.max(0,Number(pet.masteryPoints)||0),restored:true}}));
    }
    const durable=JSON.parse(localStorage.getItem("lux-scholar-garden-v1"))?.state;
    const saved=new Map(durable?.formalAttemptLog?.map(e=>[e.attemptId,e]));
    if(!durable||Number(durable.xp)!==Number(store.getState().xp)||
       input.formalAttemptLog.some(e=>!saved.has(e.attemptId)||Object.keys(e).some(k=>JSON.stringify(e[k])!==JSON.stringify(saved.get(e.attemptId)[k])))||
       globalThis.__luxStoreQuotaFailed===true||globalThis.__luxUnsavedStudyChanges===true)
      throw Error("Could not verify live progress");
    return {ok:true};
  }catch(error){
    return {ok:false,committed,error:(committed?"Restore committed; reopen to verify before any retry. ":"Restore stopped. Keep the backup. ")+(error?.message||"Storage error")};
  }
}

function patchedResetAll() {
  const result = originalResetAll();
  store.setState({ dailyLog: {} });
  if (typeof window !== "undefined") {
    try {
      localStorage.removeItem(PET_REWARD_KEY);
      localStorage.removeItem("lux-pet-last-stage-v1");
      localStorage.removeItem("lux-pet-pending-celebration");
      window.dispatchEvent(new CustomEvent("scholar:pet-changed", { detail: null }));
      window.dispatchEvent(new CustomEvent("scholar:mp-changed", { detail: { balance: 0, reset: true } }));
    } catch {}
  }
  return result;
}

// Retry only a new, explicitly earned reward whose separate pet-wallet write
// failed. Never infer missing MP from historical mastered topics.
function settlePendingFirstMasteryMp(topicId) {
  const stat = store.getState().topicStats?.[topicId];
  if (!stat?.masteryRewardedAt || stat.masteryMpPending !== true) return 0;
  const amount = awardMasteryPoints("mastery", topicId);
  try {
    const receipt = JSON.parse(localStorage.getItem(PET_REWARD_KEY) || "{}")?.mpLedger?.[`mastery:${topicId}`];
    if (receipt?.kind === "mastery" && receipt.topicId === topicId && receipt.amount === FIRST_MASTERY_MP) {
      const latest = store.getState();
      const row = latest.topicStats?.[topicId];
      if (row?.masteryMpPending === true) store.setState({
        topicStats: { ...latest.topicStats, [topicId]: { ...row, masteryMpPending: false } }
      });
    }
  } catch {}
  return amount;
}

// Retention receipts are dated by the day of the earned review, not the
// day on which storage becomes available. Only explicit pending days qualify.
function settlePendingRetentionMp(topicId, earnedDay) {
  const stat = store.getState().topicStats?.[topicId];
  if (!Array.isArray(stat?.masteryRetentionMpPendingDays) ||
      !stat.masteryRetentionMpPendingDays.includes(earnedDay)) return 0;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(earnedDay) || earnedDay > todayKey()) return 0;
  const amount = awardMasteryPoints("retention", topicId, earnedDay);
  try {
    const receipt = JSON.parse(localStorage.getItem(PET_REWARD_KEY) || "{}")?.mpLedger?.[`retention:${topicId}:${earnedDay}`];
    if (receipt?.kind === "retention" && receipt.topicId === topicId && receipt.amount === RETENTION_MASTERY_MP) {
      const latest = store.getState();
      const row = latest.topicStats?.[topicId];
      if (Array.isArray(row?.masteryRetentionMpPendingDays) && row.masteryRetentionMpPendingDays.includes(earnedDay)) {
        store.setState({
          topicStats: { ...latest.topicStats, [topicId]: { ...row,
            masteryRetentionMpPendingDays: row.masteryRetentionMpPendingDays.filter(d => d !== earnedDay)
          } }
        });
      }
    }
  } catch {}
  return amount;
}

function retryPendingMasteryMp() {
  const codec=globalThis.__luxPrimaryProgressCodec
  for (const [topicId, stat] of Object.entries(store.getState().topicStats || {})) {
    if (stat?.masteryMpPending === true&&stat.masteryRewardedAt)
      void codec.publishAward('mp:mastery:'+topicId,[topicId,stat.masteryRewardedAt],store,()=>settlePendingFirstMasteryMp(topicId)).catch(console.error);
    for (const earnedDay of new Set(Array.isArray(stat?.masteryRetentionMpPendingDays) ? stat.masteryRetentionMpPendingDays : [])) {
      void codec.publishAward('mp:retention:'+topicId+':'+earnedDay,[topicId,earnedDay],store,()=>settlePendingRetentionMp(topicId,earnedDay)).catch(console.error);
    }
  }
}

function awardFirstTopicMastery(topicId, subject, title, previousState, nextState) {
  if (!topicId || nextState !== "mastered" || previousState === "mastered") return null;
  const state = store.getState();
  const stat = state.topicStats?.[topicId] || {};
  if (stat.masteryRewardedAt) return null;

  const reward = originalAward("topic_mastered", {
    subject,
    detail: `Mastery · ${title || topicId}`,
    amount: TOPIC_MASTERY_XP,
  });
  const latest = store.getState();
  const latestStat = latest.topicStats?.[topicId] || stat;
  store.setState({
    topicStats: {
      ...(latest.topicStats || {}),
      [topicId]: {
        ...latestStat,
        masteryRewardedAt: todayKey(),
        masteryRewardXp: TOPIC_MASTERY_XP,
        masteryMpPending: true,
      },
    },
  });
  const mp = settlePendingFirstMasteryMp(topicId);
  emitMasteryReward({
    kind: "mastery",
    topicId,
    subject,
    title: title || topicId,
    xp: reward?.awarded ?? TOPIC_MASTERY_XP,
    mp,
    unlocked: reward?.unlocked || [],
  });
  return reward;
}

function awardMasteryRetention(topicId, subject, title) {
  const earnedDay = todayKey();
  const reward = patchedAward("mastery_retention", {
    subject,
    detail: `Mastery retention · ${topicId}`,
  });
  if ((reward?.awarded || 0) > 0) {
    const latest = store.getState();
    const row = latest.topicStats?.[topicId] || {};
    const pending = Array.isArray(row.masteryRetentionMpPendingDays) ? row.masteryRetentionMpPendingDays : [];
    store.setState({ topicStats: { ...(latest.topicStats || {}), [topicId]: {
      ...row, masteryRetentionMpPendingDays: [...new Set([...pending, earnedDay])]
    } } });
    const mp = settlePendingRetentionMp(topicId, earnedDay);
    emitMasteryReward({
      kind: "retention",
      topicId,
      subject,
      title: title || topicId,
      xp: reward.awarded,
      mp,
      unlocked: reward?.unlocked || [],
    });
  }
  return reward;
}

function dailyVocabSubject(subject, meta = {}) {
  if(meta.admittedAt)return meta.dailyVocab||null;
  if (meta.dailyVocab === "french" || meta.dailyVocab === "latin") return meta.dailyVocab;
  if (typeof window === "undefined") return null;
  const params = new URLSearchParams(window.location.search);
  const task = params.get("task");
  // Only recognize the explicitly assigned locked vocab task, not ordinary practice.
  if (params.get("daily") !== "1" || params.get("locked") !== "1" || params.get("mode") !== "y8vocab") return null;
  return (task === "french-vocab" && subject === "french") ? "french"
       : (task === "latin-vocab" && subject === "latin") ? "latin" : null;
}

function patchedRecordAttempt(questionId, correct, subject, meta = {}) {
  // SAFETY: the legacy synchronous recordAttempt grants core XP *before* its
  // fire-and-forget IndexedDB backup resolves. A Year 9 Maths Daily answer
  // MUST NOT enter this path: it needs a signed ten-question assignment,
  // server-independent A-F first-answer marking and durable save ACK first.
  // Until the dedicated graded player is wired and independently audited,
  // fail closed with no store write, XP, MP, Mastery or Daily credit.
  const legacyTaskFromRoute = typeof window !== "undefined"
    ? new URLSearchParams(window.location.search).get("task") : null;
  if (meta?.progressionTask==="maths-daily"||
      meta?.dailyTaskId==="maths-daily"||
      legacyTaskFromRoute==="maths-daily") {
    return {blocked:true,reason:"maths-daily-requires-durable-verified-submission",
      awarded:0,xp:0,mp:0};
  }
  const before = store.getState();
  // The checked sitting has already been written durably by the protected
  // player. Consolidate synchronous store mutations; flush before returning.
  const attemptId=meta.attemptId||crypto.randomUUID()
  const codec=globalThis.__luxPrimaryProgressCodec
  const run=()=>recordAttemptTransaction(questionId,correct,subject,{...meta,attemptId},store.getState())
  if(codec.projecting())return run()
  return codec.publishAward('attempt:'+attemptId,[questionId,subject,!!correct,meta.selectedOptionId,meta.recoveryFor,meta.dailyTaskId],store,run)
}

// The protected first-answer writer precedes the publisher. A killed page
// can leave just the immutable receipt. Settle that receipt BEFORE generic
// startup reconciliation can merge it as progress without its learning effects.
const settlingMastery=new Map();
function applyMasteryReceipt(row){
  if(row.bankVersion!=='mixed-mastery-v1')return;
  // A batched in-memory row is not a durable acknowledgement. Startup and
  // the practice view must await the SAME decision even if it is visible.
  const id=row.attemptId;
  if(settlingMastery.has(id))return settlingMastery.get(id);
  if(store.getState().formalAttemptLog?.some(e=>e.attemptId===id))return;
  const pending=dailyHydrated.then(()=>settleMasteryReceipt(row))
    .finally(()=>settlingMastery.delete(id));
  settlingMastery.set(id,pending);
  return pending;
}
async function settleMasteryReceipt(row){
  const {day,dailyTaskId:taskId,subject,attemptId}=row;
  if(row.bankVersion!=='mixed-mastery-v1')return;
  const seen=s=>s.formalAttemptLog?.some(e=>e.attemptId===attemptId);
  if(seen(store.getState()))return;
  const {resolveOrdinaryDailySlotTask,mergeOrdinaryDailySlotJournal,reconcileOrdinaryDailySlotState}=await import('./daily-approved-slot-route-20261206.js?runtime=a168202701010001');
  const {scoreApprovedDailySlots}=await import('./daily-approved-slot-evidence-20261206.js?runtime=a168202701010001');
  const codec=globalThis.__luxPrimaryProgressCodec;
  await codec.publishAward('attempt:'+attemptId,[row.questionId,subject,row.correct,null,null,taskId],store,()=>{
    const current=store.getState(),past=day<todayKey();
    // A crash can separate the durable slot from its learning award across midnight.
    // Use only its sealed assignment, never reconstruct a plan or touch today's totals.
    if(past&&(!Number.isFinite(Date.parse(row.at))||current.today!==todayKey()||
       current.formalAttemptLog?.some(a=>a.questionId===row.questionId&&a.at>row.at)))
       throw Error('Original Mastery assignment needs verification');
    const live=past?{...current,today:day,daily:current.dailyLog?.[day]?.tasks}:current;
    const task=live.daily?.find(t=>t.id===taskId&&t.planDate===day);
    const resolved=resolveOrdinaryDailySlotTask(task,day,subject);
    if(!['y8-mastery-a','y8-mastery-b'].includes(taskId)||!mixedDailyTask(task)||!resolved||
       day>todayKey()||live.today!==day||row.mode!=='daily-mastery'||row.recoveryFor||
       row.formal!==true||row.repair!==false||row.assisted!==false||row.hintUsed!==false||row.scaffolded!==false||
       typeof row.correct!=='boolean'||seen(live))throw Error('Mastery assignment changed. Reopen to verify.');
    const journal=mergeOrdinaryDailySlotJournal(live.formalAttemptLog,[row]);
    const before=scoreApprovedDailySlots({...resolved,journal:live.formalAttemptLog||[]});
    const after=scoreApprovedDailySlots({...resolved,journal});
    const patch=reconcileOrdinaryDailySlotState({...live,formalAttemptLog:journal},day,taskId);
    if(!patch||!before.valid||!after.valid||after.attempts!==before.attempts+1||
       after.correct!==before.correct+Number(row.correct))throw Error('Unverified Mastery progress');
    return withCheckedDay(day,()=>{
    if(past)store.setState({today:day,daily:live.daily});
    try{
    recordAttemptTransaction(row.questionId,row.correct,subject,{
      ...row,admittedAt:row.at,yearOverride:row.year,progressionTask:taskId,progressionMode:row.mode
    },live,row);
    }finally{
      if(past)store.setState({today:current.today,daily:current.daily,xpToday:current.xpToday,
        questionsToday:current.questionsToday,gameXpToday:current.gameXpToday});
    }
    publishProgress(store,store.getState(),{formalAttemptLog:journal,...patch,...(past?{daily:current.daily}:{})});
    return {saved:true};
    });
  });
  if(!seen(store.getState()))throw Error('Reopen to verify saved Mastery answer.');
}

function recordAttemptTransaction(questionId,correct,subject,meta,before,fixedMastery=null) {
  const dueBefore = !!before.reviews?.[questionId]?.due && before.reviews[questionId].due <= todayKey();
  const resolved = inferAttemptMeta(questionId, subject, meta || {});
  const production = isIndependentProduction(resolved);

  // Keep core XP/review scheduling, but stop its old streak-only topic mastery from running.
  // Capture immutable task identity from the question session. The router
  // can mutate/remove the query during an in-progress quiz; that must never
  // erase the answer's original day or assigned Recovery task.
  const route = typeof window!=="undefined" ? new URLSearchParams(window.location.search) : new URLSearchParams();
  const recoverDate = meta.admittedAt?(meta.recoveryFor||null):(meta.recoveryFor || route.get("recover") || null);
  const recoveryTaskId = meta.recoveryTaskId || route.get("task") || null;
  const inRecovery = typeof recoverDate==="string" && /^\d{4}-\d{2}-\d{2}$/.test(recoverDate);
  const markedAt=meta.admittedAt||new Date().toISOString();
  const attemptId=meta.attemptId || crypto.randomUUID();
  const prior=before.formalAttemptLog?.find(row=>row.attemptId===attemptId);
  if(prior){
    if(prior.questionId!==questionId||prior.subject!==subject||prior.correct!==!!correct)throw Error("Conflicting attempt identity");
    throw Error("Existing attempt without verified award identity. Reconciliation required.");
  }
  // Protected mixed Mastery already owns its immutable slot and dated progress.

  const coreMeta = { ...meta, topicId: undefined, excludeGeneralDaily: inRecovery || !!fixedMastery };
  const result = originalRecordAttempt(questionId, correct, subject, coreMeta);
  // Core question learning may still earn ordinary XP, but dated catch-up
  // answers must not increase today's Study or Subject Focus task credit.
  if(inRecovery)publishProgress(store,store.getState(),{questionsToday:before.questionsToday,daily:before.daily});
  const after = store.getState();
  // Recover only an explicitly assigned, dated practice task with a verified
  // answer event. Never infer a recovered task from a generic page visit.
  if (inRecovery) {
    const date = recoverDate, taskId = recoveryTaskId;
    // Include the current ten-task syllabus, not only the retired Year 8
    // task IDs. The dated routing/evidence checks below still prevent any
    // cross-day or cross-subject credit.
    const supported = ["mistake-review","adaptive-focus","study-session",...YEAR8_RECOVERY_TASKS];
    const savedDay = before.dailyLog?.[date];
    const preparedDay = !savedDay ? prepareUnopenedRecovery(before,date,todayKey(),unopenedPlan(before,date)).state : before;
    if(preparedDay!==before) publishProgress(store,store.getState(),{dailyLog:preparedDay.dailyLog});
    const actual = preparedDay.dailyLog?.[date]?.tasks?.find(t=>t.id===taskId);
    // An unopened day never had a personalised curriculum assignment.
    // Accept real, formally marked answers from the replacement practice
    // route, but preserve strict assignment matching for saved daily plans.
    const evidenceTask = taskId==="mistake-review"
      ? (before.reviews?.[questionId] ? "mistake-review" : null)
      // A real, marked formal answer on the explicitly dated recovery route
      // counts even when its question bank omits progressionTask metadata.
      : (!meta?.repair && meta?.formal!==false ? taskId : null);
    const assignedSubject = actual?.focusSubject || actual?.assignedSubject || actual?.reviewSubject;
    const assignedTopic = actual?.focusTopic || actual?.assignedTopic || actual?.reviewTopic;
    const subjectMatches = !assignedSubject || assignedSubject === (resolved.subject || subject);
    const topicMatches = !assignedTopic || assignedTopic === resolved.topicId;
    const assignedYear=Number(actual?.assignedYear||actual?.reviewYear);
    const yearMatches=!assignedYear||assignedYear===Number(meta.yearOverride||before.year||9);
    if (actual && !(actual.dailyV3===true&&v3EvidenceOwnedTask(actual)) &&
        supported.includes(taskId) && taskId===evidenceTask && subjectMatches && topicMatches && yearMatches && canRecover(todayKey(),date)) {
      // All three Year 8 tasks can share REAL formal marked evidence only
      // when its subject/topic matches EACH historical assignment.
      // Different topics are never awarded each other's questions.
      const event={questionId,correct:!!correct,formal:meta.formal!==false,
        repair:!!meta.repair,subject:resolved.subject||subject,
        topicId:resolved.topicId,year:Number(meta.yearOverride||before.year||9),
        dailyTaskId:taskId};
      // Recovery cards are independent assignments. One marked answer belongs
      // only to the task the learner opened, not also to Study/Focus/Mastery.
      // Legacy dated proof is preserved; future answers never double-count.
      const creditIds=new Set([taskId]);
      let nextState=store.getState(),accepted=false,creditedExplicit=false;
      for(const id of creditIds){
        const candidate=nextState.dailyLog?.[date]?.tasks?.find(t=>t.id===id);
        if(!candidate)continue;
        const candidateSubject=candidate.focusSubject||candidate.assignedSubject||candidate.reviewSubject;
        const candidateTopic=candidate.focusTopic||candidate.assignedTopic||candidate.reviewTopic;
        const explicit=id===taskId;
        if(!explicit&&id!=="study-session"&&candidateSubject&&candidateSubject!==(resolved.subject||subject))continue;
        if(!explicit&&id!=="study-session"&&candidateTopic&&candidateTopic!==resolved.topicId)continue;
        if(explicit&&candidateSubject&&(resolved.subject||subject)&&candidateSubject!==(resolved.subject||subject))continue;
        if(YEAR8_RECOVERY_TASKS.includes(id)&&!eligibleYear8Evidence(event,candidate,id))continue;
        const savedKey=YEAR8_RECOVERY_TASKS.includes(id)
          ?String(questionId)+"@"+attemptId : questionId;
        const outcome=recordRecoveryAnswer(nextState,{
          today:todayKey(),date,taskId:id,questionId:savedKey,correct:!!correct
        });
        if(outcome.accepted){nextState=outcome.state;accepted=true;if(id===taskId)creditedExplicit=true;}
      }
      if(accepted)publishProgress(store,store.getState(),{
        recoveryTaskByDay:nextState.recoveryTaskByDay,
        dailyLog:nextState.dailyLog
      });
      // Independent small proof for Safari: save EACH verified correct answer,
      // not only a full Session Complete screen. Capture the original baseline
      // once so 10 correct catch-up answers add 10 to an original 5/15, not 1.
      if(creditedExplicit&&correct===true)saveRecoveryReceipt({
        date,taskId,subject:resolved.subject||subject,
        topicId:actual?.assignedTopic||actual?.reviewTopic||null,
        questionIds:[questionId],verifiedCorrect:true,
        baseline:Math.max(0,Number(actual?.progress)||0)
      });
    }
  }
  const evidenceEntry={
    at: markedAt, day: todayKey(), attemptId, questionId, correct: !!correct,
    subject: resolved.subject || subject, year: Number(meta.yearOverride || before.year || 9),
    topicId: resolved.topicId || null, topicTitle: resolved.topicTitle || meta.topicTitle || resolved.topicId || "General practice",
    formal: meta.formal !== false, repair: !!meta.repair,
    format: meta.format || null, mode: meta.progressionMode || null,
    // Future Maths V3 answer evidence MUST retain the actual selected A-F
    // choice, rather than accepting a caller's bare correct:true assertion.
    // Preserve assisted/hint/scaffold flags so neither Daily nor Mastery
    // can incorrectly award unassisted credit after a save/reload.
    selectedOptionId: ['A','B','C','D','E','F'].includes(meta.selectedOptionId)
      ? meta.selectedOptionId : null,
    assisted: meta.assisted===true, hintUsed: meta.hintUsed===true,
    scaffolded: meta.scaffolded===true,
    // Give the mastery evidence gate the real assigned set size.
    // Free practice and previously started Daily sets stay on the old 15.
    masteryTarget: ['mastery','year8long'].includes(meta.progressionMode)
      ? (Number(before.daily?.find(task=>task.id===meta.progressionTask&&
          task.planDate===todayKey())?.target)||15) : null,
    dailyTaskId: inRecovery ? recoveryTaskId : (meta.progressionTask || null),
    // Recovery attempts must not satisfy today's Vocab assignment.
    dailyVocab: inRecovery ? null : (dailyVocabSubject(resolved.subject || subject, meta) || null),
    vocabConcept: typeof meta.vocabConcept === 'string' ? meta.vocabConcept : null,
    recoveryFor: inRecovery ? recoverDate : null
  };
  // Persist a small, verified answer event independently in IndexedDB.
  // If localStorage rejects the large Scholar store, the marked evidence
  // still survives reload and can rebuild the correct original-date task.
  if(!fixedMastery&&evidenceEntry.formal!==false&&(!evidenceEntry.repair||
  (evidenceEntry.correct===true&&!!evidenceEntry.dailyVocab)))globalThis.__luxPrimaryProgressCodec.afterAward(()=>{void saveMarkedAnswer({
    ...evidenceEntry,day:todayKey()
  }).catch(error=>console.warn("Journal mirror unavailable",error))});
  publishProgress(store,store.getState(),{formalAttemptLog:globalThis.LuxWeeklyEvidence.append(
    store.getState().formalAttemptLog,fixedMastery || evidenceEntry),evidenceStartedAt:
    before.evidenceStartedAt || markedAt});

  if (meta?.formal === false) {
    const reviews = { ...(after.reviews || {}) };
    delete reviews[questionId];
    // Keep non-formal vocabulary mistakes for the dedicated task without scheduling formal review.
    if (resolved.topicId && (meta.dailyVocab || meta.format === "dictation")) reviews[questionId] = {wrong: !correct, last: todayKey(), lastWrong: !correct ? todayKey() : before.reviews?.[questionId]?.lastWrong, subject: resolved.subject || subject, topicId: resolved.topicId, due: null, mistakeOnly: true, repair: false, lastErrorKind: !correct ? meta.errorKind || "wrong" : before.reviews?.[questionId]?.lastErrorKind};
    const recentQuestionIds = [...(before.recentQuestionIds || []).filter((id) => id !== questionId), questionId].slice(-60);
    store.setState({ reviews, recentQuestionIds, lastSubject: resolved.subject || subject });
    if (!inRecovery && typeof window !== "undefined" && (meta.admittedAt?meta.progressionTask:new URLSearchParams(window.location.search).get("task")) === "mistake-review") {
      store.setState({reviews:correct?retainMistakeReview(store.getState().reviews,questionId,todayKey()):store.getState().reviews,daily:(store.getState().daily||[]).map(t=>t.id==="mistake-review"?creditMistakeReview(t,questionId,correct,todayKey()):t)});
    }
    const vocabSubject = dailyVocabSubject(resolved.subject || subject, meta);
    if (vocabSubject && (!meta?.repair || correct)) recordDailyVocabAttempt(vocabSubject, questionId, !!correct, before, meta?.vocabConcept, true, evidenceEntry.formal && !evidenceEntry.repair && !evidenceEntry.assisted && !evidenceEntry.hintUsed && !evidenceEntry.scaffolded,meta.admittedAt?recoverDate:undefined);
    scheduleNormalizeState();
    return result;
  }
  if (!resolved.topicId) {
    const vocabSubject = dailyVocabSubject(resolved.subject || subject, meta);
    if (vocabSubject && (!meta?.repair || correct)) recordDailyVocabAttempt(vocabSubject, questionId, !!correct, before, meta?.vocabConcept, true, evidenceEntry.formal && !evidenceEntry.repair && !evidenceEntry.assisted && !evidenceEntry.hintUsed && !evidenceEntry.scaffolded,meta.admittedAt?recoverDate:undefined);
    return result;
  }
  const current = normalizeTopicStat(before.topicStats?.[resolved.topicId] || {});
  const isRepair = !!meta?.repair;
  const attempted = current.attempted + (isRepair ? 0 : 1);
  const correctCount = current.correct + (!isRepair && correct ? 1 : 0);
  const productionIds = [...(current.productionIds || [])];
  if (!isRepair && production && correct && !productionIds.includes(questionId)) productionIds.push(questionId);
  const productionCorrect = productionIds.length;
  const errorKind = meta?.errorKind && meta.errorKind !== "none" ? meta.errorKind : null;
  const errorType = !correct && !isRepair ? diagnoseError(resolved.subject, resolved.topicId, errorKind, meta?.format, resolved.topicTitle || meta?.topicTitle) : null;
  const errors = { ...(current.errors || {}) };
  const errorTypes = { ...(current.errorTypes || {}) };
  if (errorKind && !isRepair) errors[errorKind] = (errors[errorKind] || 0) + 1;
  if (errorType) errorTypes[errorType] = (errorTypes[errorType] || 0) + 1;
  const review = after.reviews?.[questionId];
  const accuracy = attempted ? correctCount / attempted : 0;
  const repairs = { attempted: (current.repairs?.attempted || 0) + (isRepair ? 1 : 0), correct: (current.repairs?.correct || 0) + (isRepair && correct ? 1 : 0) };
  const useMasteryV2 = todayKey() >= "2026-10-19" && Number(evidenceEntry.year) === 8 && current.state !== "mastered";
  const nextMastery = useMasteryV2 ? addMasteryEvidence(current, evidenceEntry) : current.masteryV2 || {};
  const nextState = current.state === "mastered" || nextMastery.stage === "mastered" ? "mastered" :
    useMasteryV2 || nextMastery.stage ? (attempted >= SECURE_MIN_ATTEMPTS && accuracy >= SECURE_ACCURACY ? "secure" : "practising") : topicState(attempted, correctCount, productionCorrect);
  const recentOutcomes = isRepair
    ? [...(current.recentOutcomes || [])]
    : [...(current.recentOutcomes || []), { date: todayKey(), correct: !!correct, recoveryFor: (typeof recoverDate!=='undefined' ? recoverDate : null) }].slice(-20);
  const nextTopic = {
    ...current,
    attempted,
    correct: correctCount,
    accuracy,
    productionAttempted: current.productionAttempted + (!isRepair && production ? 1 : 0),
    productionCorrect,
    productionIds: productionIds.slice(-20),
    masteryV2: useMasteryV2 ? (Object.keys(nextMastery).length ? nextMastery : {stage:"learning",attempts:[]}) : current.masteryV2,
    coveredAt: current.coveredAt || (attempted >= 10 ? todayKey() : null),
    state: nextState,
    due: review?.due || current.due,
    errors,
    errorTypes,
    lastErrorType: errorType || current.lastErrorType || null,
    repairs,
    recentOutcomes,
    correctDays: [...new Set([...(current.correctDays || []), ...(!isRepair && correct ? [todayKey()] : [])])].sort().slice(-60),
    masteredAt: nextState === "mastered" ? (current.state === "mastered" && current.masteredAt ? current.masteredAt : todayKey()) : current.masteredAt || null,
    masteryRule: useMasteryV2 ? 2 : current.masteryRule || 1,
    lastAttempt: todayKey(),
  };
  const reviews = { ...(after.reviews || {}) };
  if (review) reviews[questionId] = { ...review, wrong: !correct, lastWrong: !correct ? todayKey() : before.reviews?.[questionId]?.lastWrong, lastAt: new Date().toISOString(), subject: resolved.subject, topicId: resolved.topicId, skills: resolved.skills || [], production: !!production, repair: isRepair, recoveryFor: (typeof recoverDate!=='undefined' ? recoverDate : null), errorType: errorType || review.errorType || null, lastErrorKind: !correct && !isRepair ? errorKind || "wrong" : before.reviews?.[questionId]?.lastErrorKind };
  // A wrong formal answer must never become due again on the same day.
  // Treat the first miss as stage 1: retry after 2 days; a later success then moves to 7 days.
  if (!correct && !isRepair && reviews[questionId]) {
    const day = todayKey();
    reviews[questionId] = { ...reviews[questionId], stage: 1, streak: 1, due: shiftDay(day, 2), last: day, retriedToday: day };
  }
  if (isRepair && meta?.repairOf && reviews[meta.repairOf]) {
    const original = reviews[meta.repairOf];
    const day = todayKey();
    reviews[meta.repairOf] = {
      ...original,
      stage: Math.max(1, original.stage || 0),
      streak: Math.max(1, original.streak || 0),
      due: shiftDay(day, 2),
      last: day,
      retriedToday: day,
      repairedBy: questionId,
      repairCorrect: !!correct,
    };
  }
  if (isRepair && meta?.repairOf && questionId !== meta.repairOf) delete reviews[questionId];
  const recentQuestionIds = [...(before.recentQuestionIds || []).filter((id) => id !== questionId), questionId].slice(-60);
  const skillStats = applyFormalSkillAttempt(
    after.skillStats || {},
    resolved.skills || [],
    questionId,
    correct,
    production,
    isRepair,
    errorType,
    resolved.topicId,
    meta?.cognitiveDepth || 2
  );
  const learningEvents = appendLearningEvents(
    after.learningEvents || [],
    after.skillStats || {},
    skillStats,
    resolved.skills || [],
    {
      subject: resolved.subject || subject,
      year: meta?.yearOverride || after.year || before.year || 9,
      topicId: resolved.topicId,
      questionId,
      isRepair,
      correct,
    }
  );
  const attemptDay = todayKey();
  const dailyTopicAttemptsByDay = { ...(after.dailyTopicAttemptsByDay || {}) };
  if (!isRepair && !inRecovery) {
    const dayCounts = { ...(dailyTopicAttemptsByDay[attemptDay] || {}) };
    dayCounts[resolved.topicId] = Math.max(
      Number(dayCounts[resolved.topicId]) || 0,
      topicAttemptsToday(before, resolved.topicId)
    ) + 1;
    dailyTopicAttemptsByDay[attemptDay] = dayCounts;

  }
  const dailyCurriculumEvidenceByDay=inRecovery ? (after.dailyCurriculumEvidenceByDay||{}) : creditCurriculumAttempt(after.dailyCurriculumEvidenceByDay,{
    day:attemptDay,task:meta.progressionTask,mode:meta.progressionMode,topicId:resolved.topicId,questionId,
    formal:meta.formal,repair:isRepair,
  });
  publishProgress(store,store.getState(),{
    dailyCurriculumEvidenceByDay,
    topicStats: { ...(after.topicStats || {}), [resolved.topicId]: { ...nextTopic, due: reviews[meta?.repairOf || questionId]?.due || nextTopic.due } },
    dailyTopicAttemptsByDay,
    skillStats,
    learningEvents,
    reviews,
    recentQuestionIds,
    lastTopic: resolved.topicId,
    lastSubject: resolved.subject || subject,
  });

  const masteryTitle = resolved.topicTitle || meta?.topicTitle || topicTitle({ ...store.getState(), year: meta?.yearOverride || store.getState().year }, resolved.topicId, resolved.subject || subject);
  if (!isRepair && nextState === "mastered" && current.state !== "mastered") {
    awardFirstTopicMastery(resolved.topicId, resolved.subject || subject, masteryTitle, current.state, nextState);
  } else if (!isRepair && correct && current.state === "mastered" && dueBefore) {
    awardMasteryRetention(resolved.topicId, resolved.subject || subject, masteryTitle);
  }

  if (!isRepair && !inRecovery && typeof window !== "undefined" && (meta.admittedAt?meta.progressionTask:new URLSearchParams(window.location.search).get("task")) === "mistake-review") {
    const currentDaily=store.getState().daily||[];
    store.setState({reviews:correct?retainMistakeReview(store.getState().reviews,questionId,todayKey()):store.getState().reviews,daily:currentDaily.map(t=>t.id==="mistake-review"?creditMistakeReview(t,questionId,correct,todayKey()):t)});
  }

  const focus = store.getState().daily?.find((task) => task.id === "adaptive-focus");
  const vocabSubject = dailyVocabSubject(resolved.subject || subject, meta);
  if (vocabSubject && (!isRepair || correct)) recordDailyVocabAttempt(vocabSubject, questionId, !!correct, before, meta?.vocabConcept, true, evidenceEntry.formal && !evidenceEntry.repair && !evidenceEntry.assisted && !evidenceEntry.hintUsed && !evidenceEntry.scaffolded,meta.admittedAt?recoverDate:undefined);

  if(!fixedMastery)scheduleNormalizeState();
  return result;
}

// Find a prior daily Vocab assignment without depending only on dailyLog.
// On an iPad that ran out of storage, an older automatic backup may still
// contain the previous day's actual task list.
function findRecoveryVocabSource(state, date, subject) {
  if (!["french", "latin"].includes(subject) || !/^\d{4}-\d{2}-\d{2}$/.test(date || "")) return null;
  const id = subject + "-vocab";
  const readTasks = rows => Array.isArray(rows) ? rows : [];
  let tasks = readTasks(state.dailyLog?.[date]?.tasks);
  if (!tasks.some(t=>t.id===id) && state.today===date) tasks=readTasks(state.daily);
  if (!tasks.some(t=>t.id===id) && typeof localStorage !== "undefined") {
    for (const key of ["lux-progress-auto-v1","lux-progress-auto-v1-previous","lux-daily-manual-backup-v1"]) {
      try {
        const saved=JSON.parse(localStorage.getItem(key)||"null")||globalThis.LuxArchivedBackupCache?.[key];
        if (!saved?.data)continue;
        const snapshot=JSON.parse(saved.data)?.state;
        const candidates=[
          snapshot?.dailyLog?.[date]?.tasks,
          snapshot?.today===date?snapshot.daily:[]
        ];
        const found=candidates.find(rows=>readTasks(rows).some(t=>t.id===id));
        if (found) {tasks=found;break;}
      } catch {}
    }
  }
  const verified = {...(state.dailyVocabByDay?.[date]?.[subject]?.items||{})};
  for (const entry of state.formalAttemptLog||[]) {
    if (entry?.day===date && entry?.dailyVocab===subject && entry.questionId && !entry.repair)
      verified[entry.questionId]=!!entry.correct||!!verified[entry.questionId];
  }
  const verifiedCount=Object.values(verified).filter(Boolean).length;
  let task=tasks.find(t=>t.id===id);
  if(task?.dailyV3===true)return null; // V3 split-vocabulary recovery requires pinned evidence.
  const recoveryProof = state.recoveryVocabByDay?.[date]?.[subject];
  // An unopened day has no saved assignment. Offer the fixed Year 7–8
  // Vocab tasks during the 72-hour window without borrowing today's progress.
  const elapsed = Math.round((Date.parse(todayKey()+"T12:00:00Z")-Date.parse(date+"T12:00:00Z"))/86400000);
  const validDate = Number.isFinite(elapsed) && new Date(Date.parse(date+"T12:00:00Z")).toISOString().slice(0,10) === date;
  const unopened = !tasks.length && validDate && (canRecover(todayKey(),date) || elapsed >= 1 && recoveryProof);
  if (unopened) {
    // Keep the full ten-task denominator. Recovering two Vocab tasks must
    // never turn an otherwise missed day into “All done”. These generic
    // labels do not claim a historical adaptive topic was assigned.
    tasks = date >= "2026-10-19" ? (unopenedPlan(state,date)||[]) :
      UNOPENED_FALLBACK_TASKS.map(([id,title,target])=>({id,title,target,progress:0,done:false}));
    task=tasks.find(t=>t.id===id);
  }
  if(date >= "2026-10-19" && !task)return null;
  if (!task && !Object.keys(verified).length && !recoveryProof?.completed && !unopened) return null;
  const progress = recoveryProof?.completed === true ? 30 : Math.min(30,Math.max(Number(task?.progress)||Number(recoveryProof?.originalCount)||0,verifiedCount));
  return {task:{...task,id,target:30,progress},tasks:tasks.length?tasks:[{id,target:30,progress}]};
}
if (typeof window !== "undefined") window.LuxRecoveryVocabSource = findRecoveryVocabSource;

function recordDailyVocabAttempt(subject, questionId, correct, preAnswerState, vocabConcept = null, verifiedFormalAttempt = false, independent = false, admittedRecovery = undefined) {
  if (!["french", "latin"].includes(subject) || !questionId) return;
  const state = store.getState();
  // Recovery answers belong to the missed date, never to today's Vocab task.
  const recover = admittedRecovery!==undefined?admittedRecovery:typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("recover") : null;
  if (recover && /^\d{4}-\d{2}-\d{2}$/.test(recover)) {
    const now = todayKey();
    const source=findRecoveryVocabSource(state,recover,subject);
    const previous=source?.task;
    if (!canRecover(now,recover) || !previous || Number(previous.progress) >= Number(previous.target)) return;
    const all = { ...(state.recoveryVocabByDay || {}) };
    const perDay = { ...(all[recover] || {}) };
    const row = perDay[subject] || {};
    // Freeze the previous day's starting credit at the first Recovery answer.
    const originalCount = Math.max(0, Math.min(30, Number(row.originalCount ?? previous.progress) || 0));
    // A recovered Vocab task fills the original 30-correct target; no +5 fee.
    // Old persisted 35-answer thresholds are upgraded by normalizeState.
    const totalNeeded = Math.max(1, 30 - originalCount);
    const items = { ...(row.items || {}) };
    items[String(questionId)] = !!correct || !!items[String(questionId)];
    const credited = Object.values(items).filter(Boolean).length;
    perDay[subject] = { items, originalCount, totalNeeded, completed: credited >= totalNeeded, updatedAt: new Date().toISOString() };
    all[recover] = perDay;
    const correctIds = Object.keys(items).filter((id) => items[id]);
    if (correctIds.length) saveRecoveryReceipt({
      date: recover, taskId: subject + "-vocab", subject, questionIds: correctIds, baseline: originalCount
    });
    if (credited >= totalNeeded && !row.completed) {
      const log = { ...(state.dailyLog || {}) };
      const dayLog = log[recover] || {date:recover,tasks:source.tasks};
      const tasks = (dayLog?.tasks || []).map(t => t.id === subject + "-vocab"
        ? { ...t, progress: Number(t.target) || 30, done: true, recovered: true }
        : t);
      const completedTasks = tasks.filter(t => t.done || Number(t.progress) >= Number(t.target)).length;
      log[recover] = { ...dayLog, tasks, done: completedTasks, total: tasks.length,
        complete: tasks.length > 0 && completedTasks === tasks.length };
      const awarded = { ...(state.recoveryAwarded || {}) };
      const awardKey = recover + ":" + subject;
      const grant = !awarded[awardKey];
      if (grant) awarded[awardKey] = true;
      publishProgress(store,store.getState(),{ recoveryVocabByDay: all, dailyLog: log, recoveryAwarded: awarded });
      // Award once; never invoke bumpDaily, which would credit today's task.
      if (grant) originalAward("vocab_review", { amount: 15, detail: "recovery:" + awardKey });
    } else {
      publishProgress(store,store.getState(),{ recoveryVocabByDay: all });
    }
    return;
  }
  if (recover) return;

  // Free Dictation and legacy Vocabulary review call this recorder directly.
  // They must not create formal Daily credits. The marked Practice scorer may
  // pass its verified task identity even if an SPA route changes mid-session.
  const dailyRoute = typeof window !== "undefined"
    ? new URLSearchParams(window.location.search) : null;
  const lockedVocabRoute = dailyRoute?.get("daily") === "1" &&
    dailyRoute?.get("locked") === "1" && dailyRoute?.get("mode") === "y8vocab" &&
    dailyRoute?.get("task") === subject + "-vocab";
  if (!lockedVocabRoute && verifiedFormalAttempt !== true) return;

  const day = todayKey();
  const all = { ...(state.dailyVocabByDay || {}) };
  const dayRow = { ...(all[day] || {}) };
  const current = dayRow[subject] || {};
  const items = { ...(current.items || {}) };
  const conceptByQuestion = { ...(current.conceptByQuestion || {}) };
  if (vocabConcept && typeof vocabConcept === 'string') conceptByQuestion[String(questionId)] = vocabConcept;
  // Read the state BEFORE this question was marked: prevents the just-saved
  // formal answer from being accidentally included in the 29/30 baseline.
  const prior=preAnswerState&&typeof preAnswerState==="object"?preAnswerState:state;
  const priorLedger=prior.dailyVocabByDay?.[day]?.[subject]||{};
  const knownIds=new Set(Object.keys(priorLedger.items||{}).filter(id=>priorLedger.items[id]));
  for(const entry of prior.formalAttemptLog||[]){
    if(entry?.day===day&&entry.correct===true&&entry.formal!==false&&!entry.repair&&!entry.recoveryFor&&
      (entry.dailyVocab===subject || (entry.dailyTaskId===subject+"-vocab"&&entry.subject===subject))&&entry.questionId)
      knownIds.add(String(entry.questionId));
  }
  const priorScore=dailyVocabTotal(prior,subject,day).progress;
  let originalBaseline=Math.max(0,Math.min(30,
    current.baselineProgress!=null?Number(current.baselineProgress):priorScore));
  let frozenKnown=Array.isArray(current.baselineKnownIds)?
    [...current.baselineKnownIds]:[...knownIds];
  let extras={...(current.additionalCorrectIds||{})};
  const conceptKey=id=>conceptByQuestion[id]||id;
  const priorExtraIds=Object.keys(extras).filter(id=>extras[id]===true);
  const trackedSubtotal=Math.min(30,originalBaseline+
    new Set(priorExtraIds.map(conceptKey)).size);
  // Rebase at the precise PRE-answer checkpoint when independently saved
  // Home/Daily progress exceeds the partial legacy ledger. Otherwise a
  // real new correct answer is swallowed (observed: baseline 22 + 5 = 27
  // while a separately saved Home receipt already records 28/30).
  // Fold previous extras into the checkpoint, preserving their identities;
  // the newly answered question is never part of preAnswerState.
  if(priorScore>trackedSubtotal){
    for(const id of priorExtraIds)knownIds.add(id);
    frozenKnown=[...new Set([...frozenKnown,...knownIds])];
    originalBaseline=priorScore;
    extras={};
  }
  const creditKey=conceptKey(String(questionId));
  const previouslyCreditedConcepts = new Set([...knownIds,...frozenKnown].map(conceptKey));
  // Only a genuinely marked correct answer not part of the saved baseline
  // may advance 29->30. Wrong/repeated IDs cannot generate phantom credit.
  if(correct&&!previouslyCreditedConcepts.has(creditKey) &&
     !Object.keys(extras).some(id => (conceptByQuestion[id] || id) === creditKey)) extras[String(questionId)]=true;
  items[String(questionId)] = !!correct || !!items[String(questionId)];
  const split=state.daily?.some(t=>t.id===subject+'-vocab'&&(t.vocabSplit||usesLanguageVocabulary(t))&&t.planDate===day);
  const splitConcepts=split&&independent&&vocabConcept
    ? {...current.splitConcepts,[vocabConcept]:correct===true||current.splitConcepts?.[vocabConcept]===true}
    :current.splitConcepts;
  dayRow[subject] = { ...current,items,conceptByQuestion,...(splitConcepts?{splitConcepts}:{}),baselineProgress:originalBaseline,
    baselineKnownIds:frozenKnown,additionalCorrectIds:extras,
    updatedAt: new Date().toISOString() };
  all[day] = dayRow;
  const days = Object.keys(all).sort();
  while (days.length > 30) delete all[days.shift()];
  publishProgress(store,store.getState(),{ dailyVocabByDay: all });
  scheduleNormalizeState();
  originalBumpDaily(subject === "french" ? "french-vocab" : "latin-vocab", 0);
}

function patchedRecordSpelling(questionId, correct) {
  const before = store.getState();
  const previous = before.spellingDue?.[questionId] || null;
  const result = originalRecordSpelling(questionId, correct);
  const after = store.getState();
  const day = todayKey();
  const spellingDue = { ...(after.spellingDue || {}) };

  if (!correct) {
    spellingDue[questionId] = { due: shiftDay(day, 2), stage: 1, wrong: true, last: day, lastAt: new Date().toISOString() };
  } else if (previous) {
    const stage = Math.max(1, Number(previous.stage) || 1);
    spellingDue[questionId] = {
      due: shiftDay(day, stage >= 2 ? 30 : 7),
      stage: stage >= 2 ? 3 : 2,
      wrong: false,
      last: day,
      lastAt: new Date().toISOString(),
    };
  }
  store.setState({ spellingDue });

  if (!correct) return result;
  const known = QUESTION_META.get(questionId);
  if (!known?.topicId) return result;
  const current = normalizeTopicStat(store.getState().topicStats?.[known.topicId] || {});
  const productionIds = current.productionIds.includes(questionId) ? current.productionIds : [...current.productionIds, questionId].slice(-20);
  const productionCorrect = productionIds.length;
  const next = {
    ...current,
    productionCorrect,
    productionIds,
    state: topicState(current.attempted, current.correct, productionCorrect),
    masteryRule: 1,
    lastProduction: day,
  };
  store.setState({ topicStats: { ...(store.getState().topicStats || {}), [known.topicId]: next } });
  if (next.state === "mastered" && current.state !== "mastered") {
    const masteryTitle = known.topicTitle || topicTitle(store.getState(), known.topicId, known.subject || "french");
    awardFirstTopicMastery(known.topicId, known.subject || "french", masteryTitle, current.state, next.state);
  }
  scheduleNormalizeState();
  return result;
}

// Generic counters cannot award a signed V3 question, even if a legacy
// player or an outdated route calls bumpDaily() after a correct answer.
// Preserve all existing Year 8 and ordinary game/practice progression.
function patchedBumpDaily(taskId, increment=1) {
  if(taskId==="maths-daily"||taskId==="languages-standard")return null;
  const assigned=(store.getState().daily||[]).find(t=>t?.id===taskId);
  if(v3EvidenceOwnedTask(assigned))return null;
  return originalBumpDaily(taskId,increment);
}

store.setState({
  award: patchedAward,
  bumpDaily: patchedBumpDaily,
  hydrateDay: patchedHydrateDay,
  recordPe: patchedRecordPe,
  recordGame: patchedRecordGame,
  recordGamePractice,
  applyMasteryReceipt,
  recordAttempt: patchedRecordAttempt,
  recordSpelling: patchedRecordSpelling,
  recordDailyVocabAttempt,
  exportProgress: patchedExportProgress,
  importProgress: patchedImportProgress,
  resetAll: patchedResetAll,
});

function aiHelpActionLabel(action) {
  return ({
    why_correct: "Why correct",
    simpler: "Simpler explanation",
    similar_example: "Similar example",
    chinese: "中文解釋",
    where_wrong: "Where went wrong",
    explain_rule: "Explain rule",
  })[action] || String(action || "AI help").replace(/_/g, " ");
}

function recordAiHelpUsage(detail = {}) {
  const subject = SUBJECTS.includes(detail.subject) ? detail.subject : null;
  if (!subject) return;
  const state = store.getState();
  const day = todayKey();
  const year = Number(detail.year || state.year || 9);
  const scope = `${subject}:y${year}`;
  const questionKey = String(detail.questionId || detail.topicId || "unknown");
  const action = String(detail.action || "help");
  const ledgerKey = `${scope}::${questionKey}::${action}`;

  const ledgers = { ...(state.aiHelpLedgerByDay || {}) };
  const dayLedger = { ...(ledgers[day] || {}) };
  if (dayLedger[ledgerKey]) return;
  dayLedger[ledgerKey] = true;
  ledgers[day] = dayLedger;

  const byDay = { ...(state.aiHelpByDay || {}) };
  const rawDay = byDay[day] || {};
  const scopes = { ...(rawDay.scopes || {}) };
  const rawScope = scopes[scope] || {};
  const actions = { ...(rawScope.actions || {}) };
  const topics = { ...(rawScope.topics || {}) };
  actions[action] = (actions[action] || 0) + 1;
  if (detail.topicId) topics[detail.topicId] = (topics[detail.topicId] || 0) + 1;
  scopes[scope] = { total: (rawScope.total || 0) + 1, actions, topics };
  byDay[day] = { ...rawDay, scopes };

  for (const key of Object.keys(ledgers).sort().slice(0, Math.max(0, Object.keys(ledgers).length - 30))) delete ledgers[key];
  for (const key of Object.keys(byDay).sort().slice(0, Math.max(0, Object.keys(byDay).length - 90))) delete byDay[key];

  store.setState({ aiHelpByDay: byDay, aiHelpLedgerByDay: ledgers });
}

function applyPracticeModeFromUrl() {
  if (typeof document === "undefined" || typeof window === "undefined") return;
  if (!/^\/study\/[^/]+\/practise\/?$/.test(window.location.pathname)) return;
  const mode = new URL(window.location.href).searchParams.get("mode");
  if (mode !== "due" && mode !== "weak" && mode !== "exam") return;
  const key = `${window.location.pathname}${window.location.search}`;
  if (applyPracticeModeFromUrl.lastKey === key) return;
  const wanted = mode === "due" ? "Due Review" : mode === "weak" ? "Weakness Review" : "Exam Mix 15";
  const button = [...document.querySelectorAll("main button")].find((node) => node.textContent?.includes(wanted));
  if (!button) return;
  applyPracticeModeFromUrl.lastKey = key;
  button.click();
}
applyPracticeModeFromUrl.lastKey = "";

// Rehydrate immutable, marked answers from IndexedDB BEFORE relying on
// transient Daily Record values. This survives localStorage quota failures
// and lets the same real answers restore their original task after a restart.
// A checked sitting and pending intent share the immutable IDB row. The
// matching publisher receipt is the only acknowledgement. Never infer from XP.
async function drainAdmissions(){
 const codec=globalThis.__luxPrimaryProgressCodec
 const rows=(await readCheckedEvidence()).filter(r=>r.awardIntent)
 if(!rows.length)return
 const ids=await codec.appliedAttempts(rows)
 for(const r of rows.sort((x,y)=>x.at.localeCompare(y.at))){
  const a=r.awardIntent,m=a.meta,k=a.signature
  if(a.version!==1||a.id!=='attempt:'+r.attemptId||m.attemptId!==r.attemptId||
     a.day!==r.day||a.at!==r.at||a.task!==r.dailyTaskId||m.progressionTask!==a.task||
     a.originDate!==(r.recoveryFor||r.day)||k[0]!==r.questionId||k[1]!==r.subject||
     k[2]!==r.correct||k[4]!==r.day||k[5]!==a.task||m.formal!==r.formal||
     m.repair!==r.repair||(m.recoveryFor||null)!==(r.recoveryFor||null)||
     a.bump&&a.bump!==a.task)throw Error('Conflicting checked intent')
  if(ids.has(a.id))continue
  if(a.day>todayKey()||!Number.isFinite(Date.parse(r.at))||!r.day)throw Error('Invalid original date')
  await codec.publishAward(a.id,k,store,()=>{
   const liveDay=store.getState(),oldDay=liveDay.today!==r.day
   const issued=oldDay?liveDay.dailyLog?.[r.day]?.tasks:liveDay.daily
   if(!issued?.some(t=>t.id===a.task)||oldDay&&liveDay.formalAttemptLog?.some(x=>x.at>r.at&&x.questionId===r.questionId))
      throw Error('Checked assignment unavailable')
   return withCheckedDay(r.day,()=>{
    if(oldDay)store.setState({today:r.day,daily:issued})
    const before=store.getState()
    const result=recordAttemptTransaction(r.questionId,r.correct,r.subject,{...m,admittedAt:r.at},before)
    if(a.bump)patchedBumpDaily(a.bump,1)
    const live=store.getState()
    sealDailyLog(r.day,live.daily,live.dailyLog)
    if(oldDay)store.setState({today:liveDay.today,daily:liveDay.daily,xpToday:liveDay.xpToday,questionsToday:liveDay.questionsToday,gameXpToday:liveDay.gameXpToday})
    return result
   })
  })
 }
}
if(typeof window!=='undefined'){
 const resume=()=>{const p=drainAdmissions();globalThis.__luxAdmissionReplay=p
  p.catch(e=>{window.__luxUnsavedStudyChanges=true;console.warn('Checked answer reconciliation required',e)})}
 if(store.persist?.hasHydrated?.()){
  resume()
  if(store.getState().today!==todayKey())await globalThis.__luxAdmissionReplay.catch(()=>{})
 }else store.persist?.onFinishHydration?.(resume)
}
// Vocabulary receipts need the issued pool, unlike Maths. Only request it
// for incomplete dated tasks with saved Recovery evidence, never on every render.
async function replayVocabHistory(rows){
 const pending=new Map(),timely=new Set()
 for(const a of rows){
  if(!a.recoveryFor||!['latin','french'].includes(a.subject)||a.dailyTaskId!==a.subject+'-vocab'||!a.formal||a.repair)continue
  if(a.correct===true&&a.at)timely.add(a.recoveryFor+'|'+a.subject)
  pending.set(a.recoveryFor+'|'+a.subject,a)
 }
 if(!pending.size)return
 const {inWindow}=await import('./recovery-policy.js')
 for(const {recoveryFor:date,subject,dailyTaskId:id} of pending.values()){
  // Reconcile receipts made in time even after the entitlement closes.
  if(!inWindow(todayKey(),date)&&!timely.has(date+'|'+subject))continue
  const task=store.getState().dailyLog?.[date]?.tasks?.find(t=>t.id===id)
  if(!task||task.done||task.supplyBlocked)continue
  const [{loadV3VocabRecoveryPool},{reconcileV3VocabRecoveryHistory}]=await Promise.all([
   import('./daily-v3-vocab-recovery-pool-20261206.js?runtime=a168202701010001'),
   import('./daily-v3-vocab-recovery-ledger-20261206.js?runtime=a168202701010001')])
  const pool=await loadV3VocabRecoveryPool(subject,date,{languageOnly:usesLanguageVocabulary(task)})
  const current=store.getState()
  const history=reconcileV3VocabRecoveryHistory({state:current,date,today:todayKey(),subject,pool,storage:localStorage})
  if(history!==current.dailyLog)publishProgress(store,current,{dailyLog:history})
 }
}
let evidenceReadBusy=false;
async function restoreDurableMarkedAnswers(){
 if(evidenceReadBusy||store.persist?.hasHydrated?.()===false)return;
 evidenceReadBusy=true;
 try{
   await globalThis.__luxAdmissionReplay
   const archived=await readMarkedAnswers();
   if(!archived.length)return;
   const owed=archived.filter(r=>r.awardRequired)
   if(owed.length)await globalThis.__luxPrimaryProgressCodec.confirmChecked(owed)
   const fresh=archived.filter(r=>r.day<=todayKey()&&r.bankVersion==='mixed-mastery-v1');
   if(fresh.length){
     const existing=new Set(store.getState().formalAttemptLog?.map(e=>e.attemptId));
     for(const row of fresh)if(settlingMastery.has(row.attemptId)||!existing.has(row.attemptId))await applyMasteryReceipt(row);
   }
   const state=store.getState();
   const merged=mergeMarkedEvidence(state.formalAttemptLog,archived);
   let dailyLog=state.dailyLog||{},reconstructed=false;
   // If a failed write lost the day's plan entirely, reconstruct an explicitly
   // labelled fallback only from formally marked dated answers; never from
   // opening a page, clicking a button, or a successful XP animation.
   for(const answer of archived){
     const date=answer.recoveryFor;
     if(!date||answer.formal===false||answer.repair||
       dailyLog?.[date]?.tasks?.length)continue;
     if(date>="2026-10-19")continue;
     const tasks=UNOPENED_FALLBACK_TASKS.map(([id,title,target])=>({
       id,title,target,progress:0,done:false,recoveryFallback:true,
       ...(id===answer.dailyTaskId&&YEAR8_RECOVERY_TASKS.includes(id)?{
         assignedSubject:answer.subject,assignedTopic:answer.topicId
       }:{})
     }));
     if(!reconstructed){dailyLog={...dailyLog};reconstructed=true;}
     dailyLog[date]={date,tasks,done:0,total:tasks.length,
       complete:false,recoveryFallback:true,recoveredFromAnswerJournal:true};
   }
   // A learner can finish the standalone Maths page and next open Home on a later day.
   const mathsDates=new Set(archived.filter(a=>a.dailyTaskId==="maths-daily"&&a.day<todayKey()).map(a=>a.day));
   for(const date of mathsDates){
     const saved=dailyLog[date]?.tasks;
     const tasks=saved?.length?saved:unopenedPlan(state,date);
     if(!tasks?.length)continue;
     const earned=includeEarnedMaths(tasks,merged,date);
     if(earned===tasks)continue;
     dailyLog=writeDailyLog(dailyLog,date,earned);
     reconstructed=true;
   }
   // Standalone Maths Recovery saves first answers to IndexedDB, not to
   // the SPA's store. Reconcile its verified original-date receipt in the
   // same state update as the journal replay, even if normalization is not
   // enabled yet or the journal was already merged by another startup path.
   if(typeof localStorage!=="undefined"){
     const verified=reconcileMathsRecoveryHistory({state:{...state,formalAttemptLog:merged,dailyLog},history:dailyLog,today:todayKey(),storage:localStorage});
     if(verified!==dailyLog){dailyLog=verified;reconstructed=true;}
   }
   if(merged!==state.formalAttemptLog||reconstructed){
     const patch={};
     if(merged!==state.formalAttemptLog)patch.formalAttemptLog=merged;
     // Merge the standalone answers and their verified Home projection together.
     // A later normalization timer is not a reliable barrier for the first Home render.
     if(state.today===todayKey()&&state.daily?.some(t=>t.id==="maths-daily")&&
        archived.some(a=>a.day===state.today&&a.dailyTaskId==="maths-daily")){
       const updated=includeEarnedMaths(state.daily,merged,state.today);
       if(updated!==state.daily){
         patch.daily=updated;
         dailyLog=writeDailyLog(dailyLog,state.today,updated);
         reconstructed=true;
       }
     }
     if(reconstructed)patch.dailyLog=dailyLog;
     publishProgress(store,store.getState(),patch);
   }
   await replayVocabHistory(archived)
 }catch(error){console.warn("Evidence journal replay unavailable",error)}
 finally{evidenceReadBusy=false}
}
// OOM safety: the full 30-day reconciliation scans every formal attempt and
// serializes historical Daily rows. NEVER run it on unrelated state changes
// (XP animation, wardrobe, sound, draft UI or route navigation). On large
// original Chrome profiles that caused serial full-store writes and tab OOM.
// Task/answer changes still trigger reconciliation, coalesced into one pass.
const NORMALIZE_LEARNING_FIELDS = [
 "today","daily","dailyLog","topicStats","skillStats","reviews","formalAttemptLog",
 "dailyCurriculumEvidenceByDay","dailyTopicAttemptsByDay","dailyVocabByDay",
 "recoveryVocabByDay","recoveryTaskByDay","recoveryAwarded","dailyCompleteAwarded",
 "questionsToday","spellingDue","year","peDays","peSessions"
];
let normalizePendingTimer=null;
function scheduleNormalizeState() {
 if (!allowNormalize || normalizing || sealingDay || normalizePendingTimer !== null) return;
 normalizePendingTimer=setTimeout(() => {
   const refresh=()=>{
    normalizePendingTimer=null;
    normalizeState();
    retryPendingMasteryMp();
   };
   const lock=window.__luxPrimaryProgressCodec?.withProjectionLock;
   if(!lock||!navigator.locks?.request)return refresh();
   // Never queue a snapshot. Recompute from the store after publisher readback.
   void lock(refresh).catch(error=>{
    normalizePendingTimer=null;
    console.warn("Progress refresh unavailable",error);
   });
 },180);
}
store.subscribe((next,previous) => {
 if (!allowNormalize || normalizing || sealingDay || !previous) return;
 if (!NORMALIZE_LEARNING_FIELDS.some(key => next[key] !== previous[key])) return;
 scheduleNormalizeState();
});
store.persist?.onFinishHydration?.(() => {
 normalizeState();retryPendingMasteryMp();void restoreDurableMarkedAnswers();
});
if(store.persist?.hasHydrated?.())void restoreDurableMarkedAnswers();
// After Safari reload, recover ONLY signed-off formal quiz answers from the
// independent small session-receipt vault. This never creates XP or guesses
// which questions were correct.
const restoreCompletedSafely=()=>{void restoreCompletedDailyReceipts(store)
  .catch(e=>console.warn("Daily completion receipt recovery unavailable",e));};
store.persist?.onFinishHydration?.(restoreCompletedSafely);
if(store.persist?.hasHydrated?.())restoreCompletedSafely();
if(typeof window!=="undefined")window.addEventListener("pageshow",event=>{if(event.persisted)restoreCompletedSafely()});

if(typeof window!=="undefined")window.addEventListener("pageshow",event=>{
 if(event.persisted)void restoreDurableMarkedAnswers();
});
setTimeout(() => { allowNormalize = true; normalizeState(); retryPendingMasteryMp(); }, 0);
setTimeout(() => {
  let tries = 0;
  const timer = setInterval(() => {
    tries += 1;
    const ready=dailyCatalogReady();
    if (ready || tries > 40) {
      clearInterval(timer);
      if (ready) normalizeState();
    }
  }, 250);
}, 0);

if (typeof document !== "undefined") {
  if (!window.__SCHOLAR_AI_USAGE_LISTENER__) {
    window.__SCHOLAR_AI_USAGE_LISTENER__ = true;
    window.addEventListener("scholar:ai-help-used", (event) => recordAiHelpUsage(event.detail || {}));
  }
  queueMicrotask(applyPracticeModeFromUrl);
  new MutationObserver(applyPracticeModeFromUrl).observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener("popstate", () => {
    applyPracticeModeFromUrl.lastKey = "";
    applyPracticeModeFromUrl();
  });
}


function subjectForTopic(topicId) {
  return inferSubjectFromTopic(topicId);
}

function daysAgoKey(days) {
  return shiftDay(todayKey(), -days);
}

function calendarWeekStart() {
  const d = new Date();
  const offset = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function improvementDelta(stat) {
  const outcomes = Array.isArray(stat?.recentOutcomes) ? stat.recentOutcomes.slice(-10) : [];
  if (outcomes.length < 6) return null;
  const split = Math.max(3, Math.floor(outcomes.length / 2));
  const prior = outcomes.slice(0, split);
  const recent = outcomes.slice(split);
  if (prior.length < 3 || recent.length < 3) return null;
  const mean = (items) => items.reduce((sum, item) => sum + (item.correct ? 1 : 0), 0) / items.length;
  return mean(recent) - mean(prior);
}

function minCorrectToMaster(attempted, correct) {
  if (attempted >= MASTERY_MIN_ATTEMPTS && attempted > 0 && correct / attempted >= MASTERY_ACCURACY) return 0;
  let n = 0;
  while (n < 50 && (attempted + n < MASTERY_MIN_ATTEMPTS || (correct + n) / Math.max(1, attempted + n) < MASTERY_ACCURACY)) n += 1;
  return n;
}

function progressNextAction(row) {
  if (row.dueCount > 0) return `Complete ${row.dueCount} due review${row.dueCount === 1 ? "" : "s"}.`;
  if (row.state === "mastered") return "Keep it fresh with occasional retrieval.";
  if (row.attempted === 0) return "Start with the core questions.";
  if (row.accuracy < MASTERY_ACCURACY || row.attempted < MASTERY_MIN_ATTEMPTS) {
    const more = minCorrectToMaster(row.attempted, row.correct);
    return more > 0 ? `Aim for ${more} more correct recall${more === 1 ? "" : "s"} without new errors.` : "Build accuracy to at least 85%.";
  }
  if (row.productionCorrect < 1) return "Add one independent typed or spelled answer.";
  return "One more strong retrieval session.";
}

function skillLabel(skillId) {
  const parts = String(skillId || "").split(":");
  const subject = parts.shift() || "";
  const nice = (value) => String(value || "").replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  if (subject === "latin" && parts[0] === "case" && parts[1]) return `${nice(parts[1])} case`;
  if (subject === "latin" && parts[0] === "tense" && parts[1]) return `${nice(parts[1])} tense`;
  if (subject === "latin" && parts[0] === "person" && parts[1]) return nice(parts[1]);
  if (subject === "latin" && parts[0] === "ending" && parts[1]) return `${parts[1]} ending`;
  if (subject === "chemistry" && parts[0] === "periodic-table" && parts[1]) return `${nice(parts[1])} · Periodic table`;
  return parts.map(nice).join(" · ") || nice(skillId);
}

function gamePracticeEvidence(state, skillId) {
  const result = { attempts: 0, correct: 0, errors: 0, repairs: 0, repairCorrect: 0, recoveryCorrect: 0, games: [] };
  for (const [gameId, game] of Object.entries(state.gamePractice || {})) {
    const row = game?.concepts?.[skillId];
    if (!row) continue;
    result.attempts += Number(row.attempts) || 0;
    result.correct += Number(row.correct) || 0;
    result.errors += Number(row.errors) || 0;
    result.repairs += Number(row.repairs) || 0;
    result.repairCorrect += Number(row.repairCorrect) || 0;
    result.recoveryCorrect += Number(row.recoveryCorrect) || 0;
    result.games.push(gameId);
  }
  return result;
}

function skillGameSuggestion(skillId, subject) {
  if (subject === "latin") {
    if (/^latin:(case|cases|preposition|grammar-evidence|place-where|movement-to)/.test(skillId)) return { label: "Manuscript Mystery", href: "/play/manuscript" };
    if (/^latin:(syntax|translation|agreement)/.test(skillId)) return { label: "Sentence Mosaic", href: "/play/sentence-mosaic" };
    if (/^latin:(tense|person|conjugation|ending|verb|vocabulary:verb)/.test(skillId)) return { label: "Forma Forge", href: "/play/forma-forge" };
  }
  if (subject === "biology") return { label: "Biology Match", href: "/play/organelle-match" };
  if (subject === "chemistry") return { label: "Chemistry Match", href: "/play/element-match" };
  if (subject === "physics") return { label: "Physics Match", href: "/play/force-match" };
  if (subject === "english") return { label: "English Match", href: "/play/word-match" };
  return { label: `${SUBJECT_LABELS[subject] || "Subject"} games`, href: `/study/${subject}/play` };
}

function buildProgressDashboard(state, subject, year = state?.year) {
  const catalog = (() => {
    try { return getTopicCatalog(subject, year) || []; } catch { return []; }
  })();
  const today = todayKey();
  const weekStart = calendarWeekStart();
  const topicIds = new Set(catalog.map((topic) => topic.topicId));
  const titleMap = new Map(catalog.map((topic) => [topic.topicId, topic.title]));
  const assessmentIds = new Set(catalog.filter((topic) => topic.unitId === "french-y9-assessment").map((topic) => topic.topicId));

  // Keep formal progress scoped to the selected school year. Only fall back to stored
  // subject topics when a subject has no year-specific catalogue at all.
  if (!catalog.length) {
    for (const topicId of Object.keys(state.topicStats || {})) {
      if (subjectForTopic(topicId) !== subject) continue;
      const explicitYear = String(topicId).match(/-y(\d+)-/i)?.[1];
      if (!explicitYear || Number(explicitYear) === Number(year)) topicIds.add(topicId);
    }
  }

  const reviewByTopic = new Map();
  let dueReviews = 0;
  for (const [questionId, review] of Object.entries(state.reviews || {})) {
    const reviewSubject = inferReviewSubject(questionId, review);
    if (reviewSubject !== subject) continue;
    const topicId = review.topicId || QUESTION_META.get(questionId)?.topicId || null;
    if (!topicId || !topicIds.has(topicId)) continue;
    if (review.due && review.due <= today) dueReviews += 1;
    const entry = reviewByTopic.get(topicId) || { dueCount: 0, nextDue: null };
    if (review.due) {
      if (!entry.nextDue || review.due < entry.nextDue) entry.nextDue = review.due;
      if (review.due <= today) entry.dueCount += 1;
    }
    reviewByTopic.set(topicId, entry);
  }

  const topics = [...topicIds].map((topicId) => {
    const stat = normalizeTopicStat(state.topicStats?.[topicId] || {});
    const review = reviewByTopic.get(topicId) || { dueCount: 0, nextDue: null };
    const errorType = dominantError(stat);
    const improvement = improvementDelta(stat);
    const row = {
      topicId,
      title: titleMap.get(topicId) || topicTitle(state, topicId, subject),
      state: stat.state,
      attempted: stat.attempted,
      correct: stat.correct,
      accuracy: stat.attempted ? stat.correct / stat.attempted : 0,
      productionAttempted: stat.productionAttempted || 0,
      productionCorrect: stat.productionCorrect || 0,
      productionOk: (stat.productionCorrect || 0) > 0,
      dueCount: review.dueCount,
      nextDue: review.nextDue,
      errorType,
      errorCount: errorType ? (stat.errorTypes?.[errorType] || 0) : 0,
      improvement,
      masteredAt: stat.masteredAt || null,
      lastAttempt: stat.lastAttempt || null,
      repairs: stat.repairs || { attempted: 0, correct: 0 },
    };
    row.nextAction = progressNextAction(row);
    return row;
  });

  const skillRows = Object.entries(state.skillStats || {})
    .filter(([skillId, raw]) => skillId.startsWith(`${subject}:`) && (Number(raw?.attempted) || 0) > 0)
    .map(([skillId, raw]) => {
      const stat = normalizeSkillStat(raw);
      const dueNow = !!stat.retentionDue && stat.retentionDue <= today;
      const game = gamePracticeEvidence(state, skillId);
      const gameSuggestion = skillGameSuggestion(skillId, subject);
      const status = stat.retentionFailed || stat.needsPractice
        ? "needs-practice"
        : dueNow
          ? "retention-due"
          : stat.retentionReady
            ? "retention-ready"
            : "building";
      const nextAction = status === "needs-practice"
        ? `Repair ${skillLabel(skillId)} in formal Practice.`
        : status === "retention-due"
          ? `Retention check due now for ${skillLabel(skillId)}.`
          : status === "retention-ready"
            ? `Keep it fresh · next formal retention check ${stat.retentionDue || "will be scheduled"}.`
            : `Build more formal evidence for ${skillLabel(skillId)}.`;
      return {
        skillId,
        label: skillLabel(skillId),
        attempted: stat.attempted,
        correct: stat.correct,
        accuracy: stat.accuracy,
        productionCorrect: stat.productionCorrect,
        challengeLevel: stat.challengeLevel || 2,
        challengeStreak: stat.challengeStreak || 0,
        lastChallengeDepth: stat.lastChallengeDepth || 0,
        targetDepth: adaptiveSkillTargetDepth(stat),
        needsPractice: !!stat.needsPractice,
        retentionReady: !!stat.retentionReady,
        retentionFailed: !!stat.retentionFailed,
        retentionDue: stat.retentionDue,
        retentionStage: stat.retentionStage || 0,
        dueNow,
        status,
        lastErrorType: stat.lastErrorType || null,
        lastTopicId: stat.lastTopicId || null,
        game,
        gameSuggestion,
        nextAction,
      };
    })
    .filter((row) => !row.lastTopicId || topicMatchesYear(row.lastTopicId, year))
    .sort((a, b) => {
      const priority = { "needs-practice": 0, "retention-due": 1, building: 2, "retention-ready": 3 };
      return (priority[a.status] ?? 4) - (priority[b.status] ?? 4) || a.accuracy - b.accuracy || b.attempted - a.attempted || a.label.localeCompare(b.label);
    });
  const skillWeakCount = skillRows.filter((row) => row.status === "needs-practice").length;
  const skillRetentionDue = skillRows.filter((row) => row.status === "retention-due").length;
  const skillRetentionReady = skillRows.filter((row) => row.status === "retention-ready").length;
  const nextSkill = skillRows.find((row) => row.retentionFailed)
    || skillRows.find((row) => row.status === "retention-due")
    || skillRows.find((row) => row.status === "needs-practice")
    || skillRows.find((row) => row.status === "building")
    || skillRows.find((row) => row.status === "retention-ready")
    || null;
  const nextBestAction = nextSkill ? {
    type: nextSkill.status,
    title: nextSkill.status === "retention-due"
      ? `Check retention: ${nextSkill.label}`
      : nextSkill.status === "needs-practice"
        ? `Repair ${nextSkill.label}`
        : nextSkill.status === "building"
          ? `Build evidence: ${nextSkill.label}`
          : `Keep ${nextSkill.label} fresh`,
    detail: nextSkill.nextAction,
    practiceHref: nextSkill.status === "retention-due" ? `/study/${subject}/practise?mode=due` : `/study/${subject}/practise?mode=weak`,
    gameLabel: nextSkill.gameSuggestion.label,
    gameHref: nextSkill.gameSuggestion.href,
    skillId: nextSkill.skillId,
  } : null;

  const learningHistory = (state.learningEvents || [])
    .filter((event) => event.subject === subject && Number(event.year || year) === Number(year))
    .slice(0, 12)
    .map((event) => ({
      ...event,
      skillLabel: skillLabel(event.skillId),
      fromLabel: event.fromLevel ? ["","Recognition","Recall","Application","Explanation"][event.fromLevel] : null,
      toLabel: event.toLevel ? ["","Recognition","Recall","Application","Explanation"][event.toLevel] : null,
    }));

  const attemptedTopics = topics.filter((row) => row.attempted > 0);
  const attempted = attemptedTopics.reduce((sum, row) => sum + row.attempted, 0);
  const correct = attemptedTopics.reduce((sum, row) => sum + row.correct, 0);
  const accuracy = attempted ? correct / attempted : 0;
  const mastered = topics.filter((row) => row.state === "mastered");
  const secure = topics.filter((row) => row.state === "secure");
  const productionTopics = topics.filter((row) => row.productionOk).length;

  const weakest = attemptedTopics
    .filter((row) => row.attempted >= 5 && row.accuracy < SECURE_ACCURACY)
    .sort((a, b) => b.dueCount - a.dueCount || a.accuracy - b.accuracy || b.attempted - a.attempted)
    .slice(0, 3);

  const improving = attemptedTopics
    .filter((row) => typeof row.improvement === "number" && row.improvement > 0)
    .sort((a, b) => b.improvement - a.improvement || b.attempted - a.attempted)
    .slice(0, 3);

  const recentMastered = mastered
    .filter((row) => row.masteredAt)
    .sort((a, b) => String(b.masteredAt).localeCompare(String(a.masteredAt)))
    .slice(0, 3);

  const errorTotals = {};
  for (const row of attemptedTopics) {
    const stat = state.topicStats?.[row.topicId] || {};
    for (const [kind, count] of Object.entries(stat.errorTypes || {})) errorTotals[kind] = (errorTotals[kind] || 0) + count;
  }
  const errorPatterns = Object.entries(errorTotals)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([type, count]) => ({ type, label: errorLabel(type), count }));

  const assessmentRows = topics.filter((row) => assessmentIds.has(row.topicId));
  const assessmentAttemptedRows = assessmentRows.filter((row) => row.attempted > 0);
  const assessmentAttempted = assessmentAttemptedRows.reduce((sum, row) => sum + row.attempted, 0);
  const assessmentCorrect = assessmentAttemptedRows.reduce((sum, row) => sum + row.correct, 0);
  const assessmentPractice = assessmentRows.length ? {
    totalTopics: assessmentRows.length,
    exploredTopics: assessmentAttemptedRows.length,
    attempted: assessmentAttempted,
    correct: assessmentCorrect,
    accuracy: assessmentAttempted ? assessmentCorrect / assessmentAttempted : 0,
    secureOrMastered: assessmentRows.filter((row) => row.state === "secure" || row.state === "mastered").length,
    mastered: assessmentRows.filter((row) => row.state === "mastered").length,
    productionTopics: assessmentRows.filter((row) => row.productionOk).length,
    topics: assessmentRows,
  } : null;

  const aiScope = `${subject}:y${Number(year)}`;
  const aiHelpActionsMap = {};
  let aiHelpWeek = 0;
  for (const [date, day] of Object.entries(state.aiHelpByDay || {})) {
    if (date < weekStart || date > today) continue;
    const usage = day?.scopes?.[aiScope];
    if (!usage) continue;
    aiHelpWeek += Number(usage.total) || 0;
    for (const [action, count] of Object.entries(usage.actions || {})) aiHelpActionsMap[action] = (aiHelpActionsMap[action] || 0) + Number(count || 0);
  }
  const aiHelpActions = Object.entries(aiHelpActionsMap)
    .sort((a, b) => b[1] - a[1])
    .map(([action, count]) => ({ action, label: aiHelpActionLabel(action), count }));

  const activity7 = Array.from({ length: 7 }, (_, index) => {
    const date = daysAgoKey(6 - index);
    const d = new Date(`${date}T12:00:00`);
    return { date, label: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][d.getDay()], value: state.activity?.[date] || 0, studied: (state.studyDays || []).includes(date) };
  });

  return {
    subject,
    weekStudyDays: (state.studyDays || []).filter((date) => date >= weekStart && date <= today).length,
    accuracy,
    attempted,
    correct,
    dueReviews,
    skillWeakCount,
    skillRetentionDue,
    skillRetentionReady,
    skills: skillRows,
    learningHistory,
    nextBestAction,
    totalTopics: topics.length,
    exploredTopics: attemptedTopics.length,
    masteredCount: mastered.length,
    secureCount: secure.length,
    productionTopics,
    weakest,
    buildingEvidence: attemptedTopics.filter(row => row.attempted < 5).sort((a,b) => b.attempted-a.attempted).slice(0,3),
    improving,
    recentMastered,
    errorPatterns,
    assessmentPractice,
    aiHelpWeek,
    aiHelpActions,
    topics: topics.sort((a, b) => b.dueCount - a.dueCount || ({ learning: 0, practising: 1, secure: 2, mastered: 3 }[a.state] - ({ learning: 0, practising: 1, secure: 2, mastered: 3 }[b.state])) || a.accuracy - b.accuracy || a.title.localeCompare(b.title)),
    activity7,
  };
}

export { rankAdaptiveQuestions, buildProgressDashboard, getQuestionSkills };

function formatRecordDate(iso) {
  const d = new Date(`${iso}T12:00:00`);
  const weekday = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][d.getDay()];
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return { weekday, label: `${d.getDate()} ${months[d.getMonth()]}` };
}

function recordDayStatus(row) {
  if (!row) return { kind: "closed", label: "Not opened" };
  if (row.complete) return { kind: "done", label: "All done" };
  const left = Math.max(0, row.total - row.done);
  if (row.done === 0) return { kind: "missed", label: "Nothing finished" };
  return { kind: "missed", label: left === 1 ? "1 still to do" : `${left} still to do` };
}

function mountDailyRecord() {
  if (typeof document === "undefined" || window.__luxRecordMounted) return;
  window.__luxRecordMounted = true;

  const root = document.createElement("div");
  root.id = "lux-record";
  root.hidden = true;
  const ensure = () => {
    if (!root.isConnected) document.documentElement.appendChild(root);
  };
  ensure();

  let open = false;
  let selected = "";
  let lastKey = "";
  let focusSelected = false;

  const hide = () => {
    open = false;
    root.hidden = true;
    document.body.classList.remove("lux-record-open");
  };

  const close = () => {
    const fromHistory = !!history.state?.luxRecord;
    hide();
    if (fromHistory) history.back();
  };

  const render = () => {
    if (!open) return;
    ensure();
    const state = store.getState();
    // Calendar days must not be anchored to a stale persisted "today" from
    // before the latest iPad resume or midnight rollover.
    const today = todayKey();
    const days = [];
    for (let i = 29; i >= 0; i -= 1) days.push(shiftDay(today, -i));
    if (!selected || !days.includes(selected)) selected = today;
    // Read completed Recovery proof even if an older dailyLog snapshot remains.
    const log = { ...reconcileOriginalCurriculumHistory(state,
      reconcileRecoveredTaskHistory(state,
        reconcileRecoveredVocabHistory(state,state.dailyLog||{}))) };
    const live = state.today===today?compactDailyTasks(state.daily):[];
    if (live.length) {
      const done = live.filter((task) => task.done).length;
      log[today] = mergeDailyRecordRow(log[today],
        { date: today, done, total: live.length, complete: done === live.length, tasks: live },today);
    }
    const key = `${selected}|${days.map((day) => {
      const row = log[day];
      return row ? `${day}:${row.done}/${row.total}:${row.tasks.map((task) => `${task.progress}:${!!task.done}:${!!task.recovered}`).join(".")}` : `${day}:x`;
    }).join(",")}`;
    if (key === lastKey) return;
    lastKey = key;

    const counts = days.reduce((sum, day) => {
      const kind = recordDayStatus(log[day]).kind;
      sum[kind] += 1;
      return sum;
    }, { done: 0, missed: 0, closed: 0 });

    const previousScroll = root.querySelector(".lux-record-sheet")?.scrollTop || 0;
    root.replaceChildren();
    const sheet = document.createElement("section");
    sheet.className = "lux-record-sheet";
    sheet.setAttribute("role", "dialog");
    sheet.setAttribute("aria-modal", "true");
    sheet.setAttribute("aria-label", "30 day daily record");

    const head = document.createElement("header");
    head.className = "lux-record-head";
    const titles = document.createElement("div");
    const kicker = document.createElement("p");
    kicker.textContent = "Last 30 days";
    const title = document.createElement("h2");
    title.textContent = "Daily record";
    const note = document.createElement("p");
    note.className = "lux-record-note";
    note.textContent = "Saved on this iPad from the first day you open this update. A blank day was not saved.";
    titles.append(kicker, title, note);
    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "lux-record-close";
    closeBtn.textContent = "Close";
    closeBtn.addEventListener("click", close);
    head.append(titles, closeBtn);

    const tally = document.createElement("p");
    tally.className = "lux-record-tally";
    tally.textContent = `${counts.done} finished · ${counts.missed} unfinished · ${counts.closed} not opened`;

    const dots = document.createElement("div");
    dots.className = "lux-record-dots";
    for (const day of days) {
      const row = log[day];
      const status = recordDayStatus(row);
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = `lux-record-dot is-${status.kind}${day === selected ? " is-selected" : ""}${day === today ? " is-today" : ""}`;
      const when = formatRecordDate(day);
      dot.setAttribute("aria-label", `${when.weekday} ${when.label}, ${status.label}`);
      dot.title = `${when.weekday} ${when.label} · ${status.label}`;
      dot.addEventListener("click", () => {
        selected = day;
        focusSelected = true;
        lastKey = "";
        render();
      });
      dots.append(dot);
    }

    const legend = document.createElement("p");
    legend.className = "lux-record-legend";
    legend.innerHTML = `<i class="is-done"></i> Finished <i class="is-missed"></i> Unfinished <i class="is-closed"></i> Not opened`;

    const list = document.createElement("div");
    list.className = "lux-record-list";
    for (const day of [...days].reverse()) {
      const row = log[day];
      const status = recordDayStatus(row);
      const when = formatRecordDate(day);
      const item = document.createElement("article");
      item.className = `lux-record-day is-${status.kind}${day === selected ? " is-open" : ""}`;
      const summary = document.createElement("button");
      summary.type = "button";
      summary.className = "lux-record-summary";
      const dateEl = document.createElement("span");
      dateEl.className = "lux-record-date";
      dateEl.innerHTML = `<b>${when.weekday}</b> ${when.label}${day === today ? `<em>Today</em>` : ""}`;
      const score = document.createElement("span");
      score.className = "lux-record-score";
      score.textContent = row ? `${status.label} · ${row.done}/${row.total}` : status.label;
      summary.append(dateEl, score);
      summary.addEventListener("click", () => {
        if (selected === day) return;
        selected = day;
        lastKey = "";
        render();
      });
      item.append(summary);
      if (day === selected) {
        const detail = document.createElement("div");
        detail.className = "lux-record-detail";
        if (!row) {
          const empty = document.createElement("p");
          empty.textContent = "No saved record for this date. Within 72-hour Recovery you can start a clearly labelled replacement plan for missed daily tasks. Only real completed activities will count.";
          detail.append(empty);
        } else {
          const missed = row.tasks.filter((task) => !task.done);
          const finished = row.tasks.filter((task) => task.done);
          const addGroup = (heading, tasks, done) => {
            if (!tasks.length) return;
            const h = document.createElement("h3");
            h.textContent = heading;
            detail.append(h);
            for (const task of tasks) {
              const line = document.createElement("p");
              line.className = done ? "is-done" : "is-missed";
              const count = task.target === 1 ? (done ? "Done" : "Not done") : `${task.progress}/${task.target}`;
              line.textContent = `${done ? (task.recovered ? "Recovered" : "Done") : "Not done"} · ${task.title} · ${count}`;
              detail.append(line);
            }
          };
          if (!missed.length) {
            const all = document.createElement("p");
            all.className = "is-done";
            all.textContent = "Every daily task was finished.";
            detail.append(all);
          }
          addGroup("Not finished", missed, false);
          addGroup("Finished", finished, true);
        }
        if (canRecover(today,day)) {
          const fallback = !row?.tasks?.length;
          const recoveryTasks = fallback
            ? (unopenedPlan(state,day)||(day<"2026-10-19"?UNOPENED_FALLBACK_TASKS.map(([id,title,target])=>({id,title,target,progress:0,done:false,recoveryFallback:true})):[]))
            : row.tasks;
          const pendingV3=(fallback&&day>=V3_START_DATE)||recoveryTasks.some(t=>t.dailyV3===true&&!t.done);
          if (pendingV3) {
            const hint=document.createElement("p");
            hint.textContent="Daily V3 Recovery is not yet available for this date. Saved progress is retained; no replacement V2 tasks or automatic credit will be issued.";
            detail.append(hint);
          } else if (fallback&&recoveryTasks.length) {
            const hint=document.createElement("p");
            hint.textContent="Recovery replacement plan · 10 tasks. This does not claim you opened the app that day.";
            detail.append(hint);
          }
          for (const task of recoveryTasks) {
            if (task.dailyV3===true || !RECOVERY_IDS.has(task.id) || task.done || Number(task.progress)>=Number(task.target)) continue;
            const vocabSubject=task.id==="french-vocab"?"french":task.id==="latin-vocab"?"latin":null;
            if (vocabSubject && !fallback) {
              const source=findRecoveryVocabSource(state,day,vocabSubject);
              if (source?.task && source.task.progress>=source.task.target) continue;
            }
            let href;
            if (vocabSubject) {
              href="/study/"+vocabSubject+"/practise?daily=1&locked=1&year=8&mode=y8vocab&task="+task.id+"&recover="+day;
            } else if (task.id==="tend-garden" || task.id==="play-game") {
              href=(task.id==="tend-garden"?"/garden":"/play")+"?recover="+day+"&task="+task.id;
            } else {
              const subject=task.focusSubject||task.assignedSubject||task.reviewSubject||"latin";
              const safeSubject=DAILY_SUBJECTS.includes(subject)?subject:"latin";
              const original=task.href?.startsWith("/study/") && task.href.includes("/practise")
                ? task.href : "/study/"+safeSubject+"/practise?daily=1&year=8";
              const url=new URL(original,window.location.origin);
              url.searchParams.set("daily","1");
              url.searchParams.set("recover",day);
              url.searchParams.set("task",task.id);
              const assignedTopic=task.focusTopic||task.assignedTopic||task.reviewTopic;
              if(assignedTopic)url.searchParams.set("topic",assignedTopic);
              const assignedYear=Number(task.assignedYear||task.reviewYear)||Number(String(assignedTopic||"").match(/-y(\d+)-/)?.[1]);
              if(assignedYear)url.searchParams.set("year",String(assignedYear));
              if(task.id==="study-session"||task.id==="adaptive-focus")url.searchParams.set("mode","standard");
              href=url.pathname+url.search;
            }
            const link=document.createElement("a");
            link.className="lux-record-recovery";
            link.href=href;
            link.textContent="Recover "+task.title+" →";
            link.style.cssText="display:inline-block;margin:6px 8px 6px 0;padding:10px 12px;border-radius:10px;background:#23495b;color:white;font-size:13px";
            link.addEventListener("click",()=>{
              const current=store.getState();
              const prepared=prepareUnopenedRecovery(current,day,todayKey(),unopenedPlan(current,day));
              if(prepared.created)publishProgress(store,store.getState(),{dailyLog:prepared.state.dailyLog});
              if(task.id==="play-game")store.setState({recoveryPendingGame:{date:day,taskId:"play-game",startedAt:Date.now()}});
            });
            detail.append(link);
          }
        }
        item.append(detail);
      }
      list.append(item);
    }

    sheet.append(head, tally, dots, legend, list);
    root.append(sheet);
    const openItem = list.querySelector(".lux-record-day.is-open");
    if (focusSelected && openItem) sheet.scrollTop = Math.max(0, openItem.offsetTop - 12);
    else sheet.scrollTop = previousScroll;
    focusSelected = false;
  };

  const openRecord = () => {
    ensure();
    open = true;
    root.hidden = false;
    document.body.classList.add("lux-record-open");
    lastKey = "";
    if (!history.state?.luxRecord) history.pushState({ luxRecord: 1 }, "");
    render();
    root.querySelector(".lux-record-close")?.focus();
  };

  root.addEventListener("click", (event) => {
    if (event.target === root) close();
  });
  window.addEventListener("popstate", () => {
    if (open) hide();
  });
  window.addEventListener("keydown", (event) => {
    if (open && event.key === "Escape") close();
  });
  store.subscribe(() => {
    if (open) render();
  });
  window.__luxOpenDailyRecord = openRecord;
}

function luxGlanceShortLabel(task) {
  const id = String(task?.id || "");
  const known = {
    "mistake-review": "Mistakes",
    "latin-vocab": "Latin",
    "french-vocab": "French",
    "study-session": "Study",
    "adaptive-focus": "Focus",
    "year8-long-review": "Year 8",
    "y8-practise": "Practise",
    "y8-mastery": "Mastery",
    "tend-garden": "Water",
    "play-game": "Game",
    "pe-circuit": "PE",
  };
  if (known[id]) return known[id];
  const title = String(task?.title || "Task").split("·")[0].trim();
  return title.length > 14 ? title.slice(0, 13) + "…" : title;
}

function luxGlanceTasks() {
  const daily = store.getState()?.daily || [];
  return daily.filter((task) => {
    const href = String(task?.href || "");
    return !/^\/study\/english\/(learn|practise)(?:\/|$|\?)/.test(href);
  }).map((task) => {
    const target = Math.max(1, Number(task?.target) || 1);
    const progress = Math.max(0, Number(task?.progress) || 0);
    const done = progress >= target;
    const shown = Math.min(progress, target);
    return {
      id: task.id || task.title,
      label: luxGlanceShortLabel(task),
      href: task.href || "/",
      done,
      count: target === 1 ? (done ? "Done" : "To do") : `${shown}/${target}`,
    };
  });
}

function mountDailyGlance() {
  if (typeof document === "undefined" || window.__luxGlanceMounted) return;
  window.__luxGlanceMounted = true;
  window.__luxStore = store;

  const board = document.createElement("section");
  board.id = "lux-today";
  board.setAttribute("aria-label", "Today's tasks");
  board.hidden = true;
  const ensure = () => {
    if (!board.isConnected) document.documentElement.appendChild(board);
  };
  ensure();

  let lastKey = "";
  const render = () => {
    const tasks = luxGlanceTasks();
    if (!tasks.length) {
      board.hidden = true;
      document.body.classList.remove("lux-today-on");
      return;
    }
    const done = tasks.filter((task) => task.done).length;
    const left = tasks.length - done;
    const complete = left === 0;
    const verdict = complete ? "All done" : left === 1 ? "1 still to do" : `${left} still to do`;
    const key = `${verdict}|${tasks.map((task) => `${task.id}:${task.count}:${task.done}`).join(",")}`;
    board.hidden = false;
    board.classList.toggle("is-complete", complete);
    board.setAttribute("aria-live", "polite");
    if (key !== lastKey) {
      lastKey = key;
      board.replaceChildren();
      const verdictEl = document.createElement("div");
      verdictEl.className = "lux-today-verdict";
      const kicker = document.createElement("span");
      kicker.textContent = "Today";
      const title = document.createElement("strong");
      title.textContent = verdict;
      const count = document.createElement("em");
      count.textContent = `${done} / ${tasks.length}`;
      verdictEl.append(kicker, title, count);
      const recordBtn = document.createElement("button");
      recordBtn.type = "button";
      recordBtn.className = "lux-record-open";
      recordBtn.textContent = "30 days";
      recordBtn.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        window.__luxOpenDailyRecord?.();
      });
      verdictEl.append(recordBtn);
      const mathsLink=document.createElement("a");
      mathsLink.href=higherMathsURL;
      mathsLink.textContent="Maths Daily";
      verdictEl.append(mathsLink);
      const grid = document.createElement("div");
      grid.className = "lux-today-grid";
      for (const task of tasks) {
        const link = document.createElement("a");
        link.className = task.done ? "lux-chip is-done" : "lux-chip";
        link.href = task.href || "/";
        const name = document.createElement("b");
        name.textContent = `${task.done ? "✓ " : ""}${task.label}`;
        const meta = document.createElement("span");
        meta.textContent = task.count;
        link.append(name, meta);
        grid.append(link);
      }
      board.append(verdictEl, grid);
    }
    document.body.classList.add("lux-today-on");
  };

  const place = () => {
    if (board.hidden) return;
    const header = document.querySelector("header.sticky");
    const aside = document.querySelector("aside");
    const headerBox = header ? header.getBoundingClientRect() : null;
    const headerVisible = !!(header && getComputedStyle(header).display !== "none" && headerBox.height > 8);
    const asideVisible = !!(aside && getComputedStyle(aside).display !== "none" && aside.getBoundingClientRect().width > 8);
    if (!headerVisible && asideVisible) {
      board.dataset.place = "aside";
      board.style.top = "auto";
      board.style.bottom = "12px";
      board.style.left = "8px";
      board.style.right = "auto";
      board.style.width = "12.25rem";
      document.body.classList.add("lux-today-aside");
    } else {
      board.dataset.place = "header";
      board.style.top = `${headerVisible ? Math.round(headerBox.height) : 0}px`;
      board.style.left = "0";
      board.style.right = "0";
      board.style.bottom = "auto";
      board.style.width = "auto";
      document.body.classList.remove("lux-today-aside");
    }
    const height = board.getBoundingClientRect().height;
    if (height > 0) document.documentElement.style.setProperty("--lux-today-h", `${Math.ceil(height)}px`);
  };

  const tick = () => {
    ensure();
    render();
    place();
  };
  store.subscribe(() => {
    if (mountDailyGlance._frame) return;
    mountDailyGlance._frame = requestAnimationFrame(() => {
      mountDailyGlance._frame = 0;
      tick();
    });
  });
  window.addEventListener("resize", place);
  window.addEventListener("popstate", () => setTimeout(tick, 50));
  tick();
  let tries = 0;
  const timer = setInterval(() => {
    tries += 1;
    tick();
    if (tries > 12) clearInterval(timer);
  }, 250);
}

function mountDailyRecordButton() {
  if (typeof document === "undefined" || window.__luxRecordBtn) return;
  window.__luxRecordBtn = true;
  const place = () => {
    const header = document.querySelector("header.sticky");
    if (!header || getComputedStyle(header).display === "none") return;
    const slot = [...header.children].find((el) => el.classList.contains("flex")) || header;
    if (slot.querySelector("[data-lux-record-btn]")) return;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.dataset.luxRecordBtn = "1";
    btn.textContent = "30 days";
    btn.setAttribute("aria-label", "Open the 30 day record");
    btn.style.cssText = "min-height:28px;padding:4px 10px;border:0;border-radius:999px;background:#16324a;color:#fffdf8;font-size:11px;font-weight:700;letter-spacing:.02em;line-height:1.2;cursor:pointer;";
    btn.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      window.__luxOpenDailyRecord?.();
    });
    const pill = slot.querySelector(".rounded-full");
    if (pill) pill.before(btn);
    else slot.append(btn);
  };
  let frame = 0;
  const schedule = () => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      place();
    });
  };
  place();
  new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener("popstate", () => setTimeout(place, 80));
}

// Credit Recovery gardening only after the actual watering state changes.
if(typeof window!=="undefined"){
  let lastWatered=store.getState().wateredOn;
  store.subscribe(()=>{
    const state=store.getState(),before=lastWatered;
    lastWatered=state.wateredOn;
    const params=new URLSearchParams(window.location.search),date=params.get("recover");
    if(params.get("task")!=="tend-garden" || !canRecover(todayKey(),date) ||
       state.wateredOn!==todayKey() || before===todayKey())return;
    saveRecoveryReceipt({date,taskId:"tend-garden",questionIds:["watered"]});
    const outcome=recordRecoveryAnswer(state,{today:todayKey(),date,taskId:"tend-garden",questionId:"garden-water:"+todayKey(),correct:true});
    if(outcome.accepted)publishProgress(store,store.getState(),{recoveryTaskByDay:outcome.state.recoveryTaskByDay,dailyLog:outcome.state.dailyLog});
  });
}

mountDailyRecord();
mountDailyRecordButton();

if(typeof window!=="undefined")import("./daily-progress-save.js?runtime=a168202701010001").catch(console.error);

// Give every locked reward its concrete requirement, current evidence and remaining gap.
export function rewardCountdown(condition,stats){
 return rewardRequirements(condition,stats).map(row=>row.met?`✓ ${row.label}`:`${row.label} — ${row.current}/${row.target}; ${Math.max(0,row.target-row.current)} more needed`).join(' · ');
}
export {rewardCountdown as q};

if(typeof window!=="undefined"&&window.addEventListener){
 window.addEventListener("storage",event=>{if(!event.key||event.key==="lux-assessment-v1")normalizeState();});
 window.addEventListener("pageshow",event=>{if(event.persisted)normalizeState()});
 document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")normalizeState();});
}

if(typeof window!=="undefined"&&typeof document!=="undefined")globalThis.LuxJourney.watchActions(store);

// Readiness comes from the mounted router, never from XP text or optional cards.
if(typeof document!=='undefined') {
 const showLoadedProgress=()=>{
  // A failed or still-pending save must not leave the iPad on the spinner.
  // React hydration can strip data-lux-ready from <html>; put it back once the shell is mounted.
  if(!window.__luxAppReady)return;
  if(!document.documentElement.hasAttribute('data-lux-ready'))document.documentElement.setAttribute('data-lux-ready','');
 };
 new MutationObserver(showLoadedProgress).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['data-lux-ready']});
 window.addEventListener('lux:app-ready',showLoadedProgress);
 store.persist?.onFinishHydration?.(showLoadedProgress);
 setTimeout(showLoadedProgress,0);
}


// Keep CURRENT Home and its same-day dated record in sync with verified
// Daily Vocabulary evidence. Update only matching assignments, atomically.
// Never create a correct answer, award XP, alter another date or change a plan.
let reconcilingVocabHome=false;
store.subscribe((next,previous)=>{
  if(reconcilingVocabHome || !next || !Array.isArray(next.daily) ||
     (previous && next.daily===previous.daily &&
      next.dailyLog===previous.dailyLog &&
      next.formalAttemptLog===previous.formalAttemptLog &&
      next.dailyVocabByDay===previous.dailyVocabByDay &&
      next.today===previous.today))return;
  const day=next.today;
  if(day!==todayKey())return;
  const proofs=new Map();
  let changed=false;
  const daily=next.daily.map(task=>{
    if(task?.planDate!==day || !["french-vocab","latin-vocab"].includes(task?.id))return task;
    const target=Number(task.target);
    if(!Number.isFinite(target)||target<=0)return task;
    const proof=Math.min(target,dailyVocabTotal(next,task.id.slice(0,-6),day).progress);
    if(!Number.isFinite(proof))return task;
    proofs.set(task.id,{task,proof});
    if(proof<=(Number(task.progress)||0))return task;
    changed=true;
    return {...task,progress:proof,...(proof>=target?{done:true}:{})};
  });
  const row=next.dailyLog?.[day];
  let logChanged=false;
  const tasks=Array.isArray(row?.tasks)?row.tasks.map(saved=>{
    const match=proofs.get(saved?.id);
    if(!match)return saved;
    const {task,proof}=match;
    if(saved.planDate!==day || Number(saved.target)!==Number(task.target) ||
       !!saved.vocabSplit!==!!task.vocabSplit ||
       saved.eligibilityVersion!==task.eligibilityVersion ||
       (saved.href||"")!==(task.href||"") ||
       (saved.assignedTopic||"")!==(task.assignedTopic||"") ||
       (saved.assignedSubject||"")!==(task.assignedSubject||"") ||
       (saved.assignedYear||0)!==(task.assignedYear||0) ||
       proof<=(Number(saved.progress)||0))return saved;
    logChanged=true;
    return {...saved,progress:proof,...(proof>=Number(saved.target)?{done:true}:{})};
  }):null;
  if(changed||logChanged){
    const patch={};
    if(changed)patch.daily=daily;
    if(logChanged){
      const done=tasks.filter(task=>task.done===true).length;
      patch.dailyLog={...next.dailyLog,[day]:{...row,tasks,done,total:tasks.length,complete:done===tasks.length}};
    }
    reconcilingVocabHome=true;
    try{publishProgress(store,store.getState(),patch);}finally{reconcilingVocabHome=false;}
  }
});

if(typeof window!=="undefined"&&window.addEventListener){window.addEventListener("scholar:learning-changed",normalizeState);window.addEventListener("storage",e=>{if(e.key==="lux-topic-learning-v1")normalizeState()});}
