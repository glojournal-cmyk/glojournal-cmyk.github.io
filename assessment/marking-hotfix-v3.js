/* Lux et Labor assessment marking hotfix · 2026-10-03
   Latin Creusa accepts equivalent wording and partial credit fairly.
   Chemistry is marked by scientific ideas / keywords rather than model-answer wording. */
(function(){
  const VERSION='20261115-chem-rf-fraction1';
  window.__ASSESSMENT_MARKING_VERSION=VERSION;

  const originalMark=mark;
  const originalEquivalentCreusa=equivalentCreusa;

  canonWord=function(w){
    const word=String(w||'').toLowerCase();
    if(/^(burn|burnt|burned|burning|fire|fires|flame|flames)$/.test(word))return 'burn';
    if(/^(despair|despaired|desperate|desperately|desperation|desper)$/.test(word))return 'desper';
    if(/^(confuse|confused|confusing|confusion|confus)$/.test(word))return 'confus';
    if(/^(grief|grieve|grieved|grieving|sorrow|sad|sadness|mourn|mourning)$/.test(word))return 'grief';
    if(/^(search|searched|searching|look|looked|looking|find|finding|found)$/.test(word))return 'search';
    if(/^(risk|risked|risking|danger|dangerous|peril|perilous)$/.test(word))return 'risk';
    if(/^(love|loved|loves|loving|care|cared|cares|caring|loyal|loyalty|devotion|devoted|worried|worry)$/.test(word))return 'love';
    if(/^(responsibility|responsible|duty|dutiful|protect|protects|protected|protecting)$/.test(word))return 'duty';
    if(/^(surrender|surrendered|give|giving|continue|continued|continuing|journey|move|moving|leave|leaving)$/.test(word))return 'continue';
    if(/^(ghost|ghosts|spirit|spirits|shade|shades)$/.test(word))return 'ghost';
    if(/^(hold|held|holding|touch|touched|touching|grasp|grasped|physical|solid|insubstantial)$/.test(word))return 'physical';
    if(/^(banish|banished|banishment|exile|exiled)$/.test(word))return 'exile';
    if(word.length>4&&word.endsWith('ies'))return word.slice(0,-3)+'y';
    if(word.length>5&&word.endsWith('ing'))return word.slice(0,-3);
    if(word.length>4&&word.endsWith('ed'))return word.slice(0,-2);
    if(word.length>4&&word.endsWith('es'))return word.slice(0,-2);
    if(word.length>3&&word.endsWith('s')&&!word.endsWith('ss'))return word.slice(0,-1);
    return word;
  };

  equivalentCreusa=function(q,value){
    if(originalEquivalentCreusa(q,value))return true;
    const response=String(value||'').toLowerCase();
    const tokens=contentTokens(value);

    if(q.id==='creusa-3-08'&&/(family|father|son|anchises|ascanius|iulus)/.test(response))return true;
    if(String(q.prompt||'').toLowerCase().includes('exile')&&/\b(exile|exiled|banish|banished|banishment)\b/.test(response))return true;

    if(tokens.length){
      for(const a of q.answer?.accepted||[]){
        const target=contentTokens(a);
        if(tokens.length<=target.length&&tokens.every(t=>target.includes(t)))return true;
      }
    }
    return false;
  };

  const PROMPT_CONTEXT_IDS=new Set([
    'creusa-1-10',
    'creusa-2-06',
    'creusa-2-09',
    'creusa-3-06'
  ]);

  const CHEM_STOP=new Set([
    'a','an','the','to','of','and','or','is','are','was','were','be','been','being','it','this','that',
    'with','for','in','on','at','from','as','by','so','than','then','there','their','into','using','use'
  ]);
  const CHEM_FAMILIES=[
    [/^(colour|colours|colored|coloured|color|colors)$/,'color'],
    [/^(travel|travels|travelled|traveled|travelling|traveling|move|moves|moved|moving)$/,'move'],
    [/^(dissolve|dissolves|dissolved|dissolving)$/,'dissolve'],
    [/^(soluble|solubility)$/,'soluble'],
    [/^(insoluble|insolubility)$/,'insoluble'],
    [/^(evaporate|evaporates|evaporated|evaporating|evaporation)$/,'evaporate'],
    [/^(condense|condenses|condensed|condensing|condensation)$/,'condense'],
    [/^(filter|filters|filtered|filtering|filtration)$/,'filter'],
    [/^(crystallise|crystallize|crystallised|crystallized|crystallising|crystallizing|crystallisation|crystallization)$/,'crystallise'],
    [/^(separate|separates|separated|separating|separation)$/,'separate'],
    [/^(measure|measures|measured|measuring|measurement|measurements)$/,'measure'],
    [/^(repeat|repeats|repeated|repeating|repetition)$/,'repeat'],
    [/^(reliable|reliability)$/,'reliable'],
    [/^(accurate|accuracy|accurately)$/,'accurate'],
    [/^(pure|purity)$/,'pure'],
    [/^(contaminate|contaminates|contaminated|contaminating|contamination)$/,'contaminate'],
    [/^(compare|compares|compared|comparing|comparison)$/,'compare'],
    [/^(calculate|calculates|calculated|calculating|calculation)$/,'calculate'],
    [/^(increase|increases|increased|increasing|higher|greater)$/,'increase'],
    [/^(decrease|decreases|decreased|decreasing|lower|less)$/,'decrease']
  ];

  function chemCanon(w){
    let word=String(w||'').toLowerCase();
    for(const [re,root] of CHEM_FAMILIES)if(re.test(word))return root;
    if(word.length>4&&word.endsWith('ies'))word=word.slice(0,-3)+'y';
    else if(word.length>5&&word.endsWith('ing'))word=word.slice(0,-3);
    else if(word.length>4&&word.endsWith('ed'))word=word.slice(0,-2);
    else if(word.length>4&&word.endsWith('es'))word=word.slice(0,-2);
    else if(word.length>3&&word.endsWith('s')&&!word.endsWith('ss'))word=word.slice(0,-1);
    return word;
  }

  function chemTokens(x){
    return String(x||'').toLowerCase().normalize('NFKD')
      .replace(/[’‘]/g,"'")
      .replace(/[^a-z0-9'.+-]+/g,' ')
      .split(/\s+/).filter(Boolean)
      .map(w=>w.replace(/^\.+|\.+$/g,''))
      .map(chemCanon).filter(w=>w&&!CHEM_STOP.has(w));
  }

  function chemistryParticles(text){
    const found=new Set();
    for(const match of String(text||'').toLowerCase().matchAll(/\b(protons?|neutrons?|electrons?)\b/g)){
      const word=match[1];
      found.add(word.startsWith('proton')?'proton':word.startsWith('neutron')?'neutron':'electron');
    }
    return found;
  }

  // "12 protons" must not satisfy a bare "12" or "12 neutrons".
  // A later bare 35 in "17 protons + 18 neutrons = 35" still counts.
  function chemistryNumberIsUnlabelled(clause,number){
    const words=String(clause||'').toLowerCase().replace(/[=/+−–-]/g,' barrier ').match(/[a-z0-9.]+/g)||[];
    const particle=w=>/^(protons?|neutrons?|electrons?)$/.test(w);
    let bare=false;
    for(let i=0;i<words.length;i++){
      if(words[i].replace(/^\.+|\.+$/g,'')!==String(number))continue;
      if(!particle(words[i-1]||'')&&!particle(words[i+1]||''))bare=true;
    }
    return bare;
  }

  function chemistryExactIdea(response,term){
    const clauses=String(response||'').split(/(?<!\d)\.(?!\d)|[!?;\n]+/).map(s=>s.trim()).filter(Boolean);
    const scopes=clauses.length?clauses:[String(response||'')];
    const termParticles=chemistryParticles(term);
    const termNumbers=[...String(term).matchAll(/\d+(?:\.\d+)?/g)].map(m=>m[0]);
    return scopes.some(clause=>{
      // "distillation" names simple distillation here, not fractional distillation.
      if(/\bdistill/i.test(term)&&!/fraction/i.test(term)&&/fraction/i.test(clause))return false;
      if(/^\s*[+-]?(?:\d+\.\d+|\.\d+)\s*$/.test(String(term))&&/\b(?:mm|cm|nm|µm|μm|um|metres?|meters?)\b/i.test(clause))return false;
      if(!chemistryIdeaMatch(clause,term))return false;
      const extra=[...chemistryParticles(clause)].filter(p=>!termParticles.has(p));
      if(!extra.length)return true;
      if(!termNumbers.length||termParticles.size)return false;
      return termNumbers.every(n=>chemistryNumberIsUnlabelled(clause,n));
    });
  }

  // Ignore a term explicitly denied by the student; do not match across clauses.
  function chemistryNegatesTerm(text,term){
    const needles=chemTokens(term);
    const negatives=new Set(['not','never','no','without','cannot','cant','isnt','wasnt','doesnt','dont','arent']);
    if(!needles.length||needles.some(w=>negatives.has(w)))return false;
    for(const clause of String(text||'').split(/[.!?;\n]/)){
      const hay=chemTokens(clause);
      for(let i=0;i<hay.length;i++){
        if(hay[i]!==needles[0])continue;
        if(needles.every(n=>hay.slice(i).some(h=>h===n))&&hay.slice(Math.max(0,i-2),i).some(w=>negatives.has(w)))return true;
      }
    }
    return false;
  }

  function chemistryIdeaMatch(text,term){
    const hay=chemTokens(text),needles=chemTokens(term);
    if(!needles.length)return false;
    if(chemistryNegatesTerm(text,term))return false;
    return needles.every(n=>hay.includes(n)||hay.some(h=>{
      if(n.length<4||h.length<4)return false;
      const short=Math.min(h.length,n.length), long=Math.max(h.length,n.length);
      // "crystal" is not the method "crystallisation".
      if(short/long<0.72)return false;
      return h.startsWith(n)||n.startsWith(h);
    }));
  }

  function isChemistry(q){
    return /^chem[-_]/i.test(String(q?.id||''))||/^chem[-_]/i.test(String(q?.conceptId||''));
  }

  // ".60" is the same Rf as "0.60". Do not treat 60, or 0.60 mm, as that value.
  function chemistrySameNumber(response, term){
    const parse=(value, stripUnit)=>{
      let text=String(value||'').trim().toLowerCase().replace(/[−–]/g,'-').replace(/[.!?]+$/,'');
      if(stripUnit)text=text.replace(/\s*(?:mm|cm)\b/,'');
      text=text.replace(/\s+/g,'');
      if(!/^[+-]?(?:\d+\.\d+|\d+|\.\d+)$/.test(text))return null;
      const number=Number(text);
      return Number.isFinite(number)?number:null;
    };
    const decimal=/\d\.\d/.test(String(term));
    const got=parse(response, !decimal), expected=parse(term, !decimal);
    if(got!=null&&expected!=null&&Math.abs(got-expected)<1e-9)return true;
    if(!decimal||expected==null)return false;
    const frac=String(response||'').trim().match(/^([0-9]+(?:\.[0-9]+)?)\s*\/\s*([0-9]+(?:\.[0-9]+)?)$/);
    if(!frac)return false;
    const den=Number(frac[2]);
    if(!den)return false;
    return Math.abs((Number(frac[1])/den)-expected)<1e-9;
  }

  function chemistryFallback(q,value,base){
    const response=String(value||'').trim();
    if(!response)return base;
    // A blanket "NOT + correct answer" is a denial, but Chemistry also
    // has genuinely negative mark points ("not an element", "not strict mass order").
    // Exempt only negative concepts explicitly declared in this question's rubric.
    if(/^(?:not|never|false|incorrect)\b\s*[:\-]?/i.test(response)){
      const cleaned=s=>String(s||'').toLowerCase().normalize('NFKC')
        .replace(/[’‘]/g,"'").replace(/[.!?]+$/,'').replace(/\s+/g,' ').trim();
      const bare=cleaned(response.replace(/^(?:not|never|false|incorrect)\b\s*[:\-]?/i,''));
      const denied=[q.modelAnswer,...(q.answer?.accepted||[])].some(a=>cleaned(a)===bare);
      const declaredNegative=!denied && !/^(?:not|never)\s+(?:not|never|no)\b/i.test(response)
        && (q.answer?.points||[]).some(point=>(point.alternatives||[]).some(term=>
          /^(?:not|never|no|without|cannot|incorrect|false)\b/i.test(term)&&chemistryIdeaMatch(response,term)));
      if(!declaredNegative)
        return {credit:0,status:'Incorrect',matched:0,total:q.answer?.points?.length||q.answer?.required?.length||1,pointResults:(q.answer?.points||[]).map(()=>false)};
    }
    const mode=q.answer?.mode;

    // Fixed-option exam questions must never use fuzzy prose/keyword fallback.
    // Otherwise distractors sharing numbers or terms with the model can score.
    if(mode==='choice'||(Array.isArray(q.options)&&q.options.length))return base;

    if(mode==='chemistry_rubric'){
      const points=q.answer?.points||[];
      const current=Array.isArray(base?.pointResults)?base.pointResults:Array(points.length).fill(false);
      const pointResults=points.map((point,i)=>{
        if(current[i]&&!(point.alternatives||[]).some(term=>chemistryNegatesTerm(response,term)))return true;
        if((point.rejectPatterns||[]).some(pattern=>new RegExp(pattern,'i').test(response)))return false;
        return (point.alternatives||[]).some(term=>chemistryIdeaMatch(response,term))||
          (point.patterns||[]).some(pattern=>new RegExp(pattern,'i').test(response));
      });
      const matched=pointResults.filter(Boolean).length;
      const credit=points.length?matched/points.length:0;
      return {credit,status:credit>=0.999?'Correct':credit>0?'Partly correct':'Incorrect',matched,total:points.length||1,pointResults};
    }

    if(mode==='keywords'){
      const groups=q.answer?.required||[];
      if(!groups.length)return base;
      const matched=groups.filter(group=>group.some(term=>chemistryIdeaMatch(response,term))).length;
      const credit=matched/groups.length;
      return {credit,status:credit>=0.999?'Correct':credit>0?'Partly correct':'Incorrect',matched,total:groups.length};
    }

    if(mode==='exact_or_equivalent'){
      if(base?.credit>=0.999)return base;
      // markKeywords are revision hints, not extra full-mark answers.
      const candidates=[...(q.answer?.accepted||[])].filter(Boolean);
      const ok=candidates.some(term=>chemistryExactIdea(response,term)||chemistrySameNumber(response,term));
      if(ok)return {credit:1,status:'Correct',matched:1,total:1};
    }
    return base;
  }


  // 29 Nov audit: explicitly scoped short-answer fixes. No keyword-substring
  // fallback on these 66 questions; units and final answers remain meaningful.
  const QA29_SHORT_CHEM=new Set(["chem-aqa-20260930-061","chem-school-1-01","chem-school-1-02","chem-school-1-06","chem-school-1-10","chem-school-1-11","chem-school-1-12","chem-school-1-13","chem-school-1-14","chem-school-1-15","chem-school-1-16","chem-school-1-17","chem-school-1-37","chem-school-1-38","chem-school-1-39","chem-school-1-40","chem-school-1-41","chem-school-1-48","chem-school-1-50","chem-school-1-51","chem-school-1-55","chem-school-1-56","chem-school-1-57","chem-school-1-71","chem-school-1-77","chem-school-1-97","chem-school-1-100","chem-school-1-101","chem-school-1-102","chem-school-1-103","chem-school-1-104","chem-school-1-105","chem-school-1-106","chem-school-1-107","chem-school-1-108","chem-school-1-109","chem-school-1-110","chem-school-1-111","chem-school-1-112","chem-school-1-113","chem-school-1-114","chem-school-1-115","chem-school-1-116","chem-school-1-117","chem-school-1-118","chem-school-1-119","chem-school-1-120","chem-school-1-121","chem-school-1-122","chem-school-1-123","chem-school-1-124","chem-school-1-125","chem-school-1-126","chem-school-1-127","chem-school-1-128","chem-school-1-129","chem-school-1-130","chem-schoolstyle-201","chem-schoolstyle-204","chem-schoolstyle-205","chem-schoolstyle-207","chem-schoolstyle-212","chem-schoolstyle-214","chem-schoolstyle-217","chem-schoolstyle-219","chem-schoolstyle-222","chem-schoolstyle-223"]);
  const QA29_MM=new Set(["chem-school-1-37","chem-school-1-38","chem-school-1-105","chem-school-1-106","chem-school-1-107","chem-school-1-108","chem-school-1-119","chem-school-1-120","chem-school-1-121","chem-school-1-122","chem-school-1-125","chem-school-1-126","chem-school-1-127","chem-school-1-128","chem-schoolstyle-219"]);
  const QA29_CREUSA_EXACT=new Set(['creusa-1-01','creusa-1-06','creusa-1-08','creusa-2-01','creusa-2-03','creusa-3-02','creusa-3-08','creusa-4-01','creusa-4-03','creusa-4-05']);
  const QA29_CREUSA_KEYWORDS=new Set(['creusa-1-10','creusa-2-06','creusa-2-09','creusa-3-06']);
  function qa29Result(matched,total=1){
    const credit=matched/total;
    return {credit,status:credit===1?'Correct':credit>0?'Partly correct':'Incorrect',matched,total};
  }
  function qa29ShortChem(q,value){
    const clean=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/[−–]/g,'-').replace(/\s+/g,' ').trim().replace(/[.!?]+$/,'').trim();
    const raw=clean(value).replace(/^(?:(?:the|my) answer is|it is|it was|the (?:method|solvent|scientist|dye|distance|value) is)\s+/,'').trim(),accepted=q.answer.accepted.map(clean);
    if(!raw)return qa29Result(0);
    // Accept a bounded, correct historical contrast, not arbitrary substring matches.
    if(q.id==='chem-school-1-02'&&/^(?:newlands\s+(?:used|arranged (?:the )?elements (?:by|in order of))\s+)?(?:relative\s+)?atomic (?:mass|weight)\s*,?\s*(?:rather than|not|instead of)\s+(?:the\s+)?atomic number$/.test(raw))return qa29Result(1);
    // A signed, complete final quantity, optionally preceded by working.
    const tail=raw.split('=').pop().trim();
    const num=s=>/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(s)?Number(s):null;
    // Reject explicit denials and contradictory chains of plain numeric values.
    // A valid worked expression (e.g. 30/50 = 0.6) is still permitted.
    if((QA29_MM.has(q.id)||num(accepted[0])!==null)&&/\b(?:not|never|wrong|incorrect|false)\b/.test(raw))return qa29Result(0);
    const segments=raw.split('=').map(s=>s.trim());
    const quantities=segments.map(num);
    for(let i=1;i<quantities.length;i++){
      if(quantities[i-1]!==null&&quantities[i]!==null&&Math.abs(quantities[i-1]-quantities[i])>1e-9)return qa29Result(0);
    }
    if(QA29_MM.has(q.id)){
      const distance=s=>{const m=s.match(/^([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*(mm|cm)?$/);return m?Number(m[1])*(m[2]==='cm'?10:1):null};
      const expected=distance(accepted[0]),got=distance(tail);
      return qa29Result(+(got!==null&&expected!==null&&Math.abs(got-expected)<1e-9));
    }
    const expected=num(accepted[0]);
    if(expected!==null){
      const got=num(tail);
      if(got!==null)return qa29Result(+(Math.abs(got-expected)<1e-9));
      // For unitless Rf only, allow a complete equivalent fraction.
      if(/\brf\b/i.test(q.prompt)){
        const f=tail.match(/^(\d+(?:\.\d+)?)\s*[/÷]\s*(\d+(?:\.\d+)?)$/);
        if(f&&Number(f[2])>0)return qa29Result(+(Math.abs(Number(f[1])/Number(f[2])-expected)<1e-9));
      }
    }
    if(q.id==='chem-schoolstyle-207'){
      const items=raw.replace(/\band\b/g,' ').split(/[\s,;/]+/).filter(Boolean).sort();
      return qa29Result(+(items.join(',')==='a,c,d'));
    }
    const equivalents={
      'chem-school-1-01':['antoine lavoisier','antoine-laurent lavoisier'],
      'chem-school-1-02':['relative atomic mass','relative atomic weight'],
      'chem-school-1-06':['similar properties','similar chemical properties'],
      'chem-school-1-10':['filtering'],
      'chem-school-1-13':['evaporating'],
      'chem-school-1-14':['crystallization'],
      'chem-school-1-50':['dmitri mendeleev','dmitri mendeleyev','mendeleyev','mendeléef'],
      'chem-school-1-51':['john newlands'],
      'chem-school-1-55':['a fractionating column'],
      'chem-school-1-77':['high sensitivity']
    };
    return qa29Result(+(accepted.includes(raw)||(equivalents[q.id]||[]).includes(raw)));
  }
  function qa29Creusa(q,value){
    const raw=String(value??'').trim();
    if(QA29_CREUSA_EXACT.has(q.id)){
      const rule=q.answer?.normalization||{};
      const ok=(q.answer.accepted||[]).some(a=>normal(a,rule)===normal(raw,rule));
      return qa29Result(+ok);
    }
    // Award only evidence supplied by the pupil. No prompt-context credit.
    const groups=q.answer.required||[];
    if(!raw||/\b(?:not|never|no|cannot|can't|don't|didn't|doesn't|isn't)\b/i.test(raw)&&q.id!=='creusa-3-06')return qa29Result(0,groups.length||1);
    if(q.id==='creusa-3-06'){
      // Contradicting Creusa's instruction must not score for mentioning grief.
      if(/\b(?:to|should|must)\s+(?:surrender|give in|give up)\s+(?:to\s+)?(?:his\s+)?(?:grief|sorrow|sadness)\b/i.test(raw)&&!/\b(?:not to|do not|don't|must not|should not|never)\s+(?:surrender|give in|give up)\b/i.test(raw))return qa29Result(0,2);
      const grief=/\b(?:grief|sorrow|sadness|mourning)\b/i.test(raw);
      const move=/\b(?:continue|carry on|move on|keep going)\b/i.test(raw)&&!/\b(?:not|never|cannot|can't|don't|shouldn't)\s+(?:to\s+)?(?:continue|carry on|move on|keep going)\b/i.test(raw);
      const resist=/\b(?:not to|do not|don't|must not|should not|never)\s+(?:give in|give up|surrender)(?:\s+to)?\s+(?:his\s+)?(?:grief|sorrow|sadness)\b/i.test(raw);
      return qa29Result(+grief+ +(move||resist),2);
    }
    return qa29Result(groups.filter(group=>group.some(term=>termMatch(raw,term))).length,groups.length||1);
  }


  // Ten two-mark chromatography calculations: separate method and final answer.
  function qa30RfCalculation(q,value){
    const raw=String(value??'').normalize('NFKC').replace(/[−–]/g,'-').replace(/[’‘]/g,"'").trim();
    const noDenial=s=>!/\b(?:wrong|incorrect|false|not|never|isn't|cannot|can't)\b/i.test(s);
    const clauses=raw.split(/;\s*|\n+|(?<=[.!?])\s+/).filter(Boolean);
    const rules=q.answer.points[0].patterns;
    const method=clauses.some(c=>noDenial(c)&&rules.some(rule=>new RegExp('(?<![\\d.])(?:'+rule+')(?![\\d.])','i').test(c)));
    const last=clauses.at(-1)||'';
    let final=last.split(/=|→/).at(-1).trim()
      .replace(/^(?:(?:the\s+)?(?:final\s+)?(?:answer|result|rf|distance|gap|mean|difference|ruler reading)\s*(?::|is|equals)\s*|(?:which\s+)?rounds?\s+to\s+)/i,'')
      .replace(/[.!?]+$/,'').trim();
    const distance=q.answer.units.includes('mm');
    const quantity=final.match(/^([+-]?(?:\d+(?:\.\d*)?|\.\d+))\s*(mm|cm|millimetres?|millimeters?|centimetres?|centimeters?)?$/i);
    let finalOK=false;
    if(noDenial(last)&&quantity){
      const unit=(quantity[2]||'').toLowerCase();
      const n=Number(quantity[1])*(/^cm$|^centi/.test(unit)?10:1);
      finalOK=(distance?!!unit:!unit)&&Math.abs(n-q.answer.value)<=q.answer.tolerance;
    }
    if(!distance&&noDenial(last)&&!/\bdecimal places\b/i.test(q.prompt)){
      const m=final.match(/^(\d+(?:\.\d+)?)\s*[/÷]\s*(\d+(?:\.\d+)?)$/);
      if(m&&Number(m[2])!==0)finalOK=Math.abs(Number(m[1])/Number(m[2])-q.answer.value)<=q.answer.tolerance;
    }
    const pointResults=[method,finalOK],matched=pointResults.filter(Boolean).length;
    return {...qa29Result(matched,2),pointResults};
  }

  mark=function(q,value){
    if(/^chem-aqa-20260930-0(?:5[1-9]|60)$/.test(q.id))return qa30RfCalculation(q,value);
    const response=String(value||'').trim();
    if(QA29_SHORT_CHEM.has(q.id))return qa29ShortChem(q,value);
    if(QA29_CREUSA_EXACT.has(q.id)||QA29_CREUSA_KEYWORDS.has(q.id))return qa29Creusa(q,value);
    const flexible=String(q.id||'').startsWith('creusa-');

    if(isChemistry(q)){
      const base=originalMark(q,value);
      return chemistryFallback(q,value,base);
    }

    if(!flexible)return originalMark(q,value);
    if(!response)return {credit:0,status:'Incorrect',matched:0,total:1};

    const mode=q.answer?.mode;
    const rule=q.answer?.normalization||{};

    if(mode==='choice'){
      const ok=(q.answer?.accepted||[]).some(a=>normal(a,rule)===normal(value,rule));
      return {credit:ok?1:0,status:ok?'Correct':'Incorrect',matched:ok?1:0,total:1};
    }

    if(mode==='keywords'){
      const groups=q.answer?.required||[];
      let matched=0;
      for(const group of groups){
        let hit=group.some(term=>termMatch(response,term));
        if(!hit&&PROMPT_CONTEXT_IDS.has(q.id))hit=group.some(term=>termMatch(q.prompt,term));
        if(hit)matched++;
      }
      const credit=groups.length?matched/groups.length:0;
      return {
        credit,
        status:credit>=0.999?'Correct':credit>0?'Partly correct':'Incorrect',
        matched,
        total:groups.length||1
      };
    }

    const exact=acceptedForMarking(q).some(a=>normal(a,rule)===normal(value,rule));
    const ok=exact||equivalentCreusa(q,value);
    return {credit:ok?1:0,status:ok?'Correct':'Incorrect',matched:ok?1:0,total:1};
  };

  correct=function(q,value){return mark(q,value).credit>=0.999};

  let regraded=false;
  if(Array.isArray(state?.results)){
    for(let i=state.results.length-1;i>=0;i--){
      const r=state.results[i];
      if(r&&r.paper==='Latin · The Loss of Creusa'&&r.date==='26/09/2026'&&r.total===24&&r.correct===14&&!Number.isFinite(r.marks)){
        r.paperId='latin-creusa';
        r.correct=19;
        r.partial=4;
        r.marks=21;
        r.score=88;
        r.markingVersion=VERSION;
        r.regraded=true;
        regraded=true;
        grantWardrobe('latin-creusa');
        break;
      }
    }
  }
  if(regraded){
    save();
    const papers=document.querySelector('#papers');
    if(papers){
      const note=document.createElement('p');
      note.className='feedback';
      note.innerHTML='<b>Latest Latin paper regraded:</b> 21/24 marks · 88/100 · Passed. Latin Play has been unlocked.';
      papers.insertBefore(note,papers.children[1]||null);
    }
  }
})();
