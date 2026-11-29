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


  const reviewedPeriodic={"chem-aqa-20260930-001":{"points":[["he prioritised similar chemical properties","he grouped elements with similar chemical properties","elements with similar chemical properties were placed together","he put elements with similar properties in the same group","similar chemical properties"],["changed the strict atomic-mass order where needed","he changed the atomic mass order where necessary","he swapped elements when needed","he did not follow strict atomic mass order","he changed the order of atomic masses","he sometimes reversed the atomic mass order"]],"good":["He grouped elements with similar chemical properties","He sometimes reversed the atomic mass order"],"bad":["He grouped elements with different chemical properties","He always followed strict atomic mass order"]},"chem-aqa-20260930-002":{"points":[["he left gaps for undiscovered elements","left gaps for elements not yet discovered","he left spaces for undiscovered elements","he left gaps for elements that had not been discovered","gaps for undiscovered elements"],["grouped elements with similar chemical properties","he grouped elements with similar properties","he put elements with similar chemical properties together","he put elements with similar properties in the same group"]],"good":["He left gaps for elements that had not been discovered","He put elements with similar properties in the same group"],"bad":["He left no gaps for undiscovered elements","He grouped elements with different properties"]},"chem-aqa-20260930-003":{"points":[["the predicted properties matched the observed properties of the new element","the new element had the properties he predicted","the observed properties agreed with the prediction","the actual properties matched his predictions","the discovery matched his prediction"],["this supported the grouping and the gap he had proposed","this supported the table","it supported his arrangement of elements","the discovery supported his proposed gap","this provided evidence for his table"]],"good":["The actual properties matched his predictions","This provided evidence for his table"],"bad":["The properties did not match his prediction","The discovery disproved his table"]},"chem-aqa-20260930-004":{"points":[["the matching discovery supports the table","the discovery supports the table","the successful prediction supports his model","the prediction provides evidence for the table","the prediction supports the table"],["one prediction does not prove every part","further evidence is needed","one successful prediction does not prove the whole table is correct","it does not prove that every part is correct","more evidence is needed","one prediction cannot prove the whole model"]],"good":["The successful prediction supports his model","One successful prediction does not prove the whole table is correct"],"bad":["The matching discovery disproves the table","One prediction proves the whole table is correct"]},"chem-aqa-20260930-005":{"points":[["the elements have different chemical properties","copper and potassium have different chemical properties","the two elements react differently","they have different chemical properties"],["the repeating pattern does not group similar elements successfully","the pattern groups unlike elements together","the pattern fails to group elements with similar properties","unlike elements are placed in the same group","the pattern does not group similar elements"]],"good":["Copper and potassium have different chemical properties","The pattern groups unlike elements together"],"bad":["The elements have identical chemical properties","The pattern groups similar elements successfully"]},"chem-aqa-20260930-006":{"points":[["newlands used increasing relative atomic mass","newlands arranged elements in order of increasing atomic mass","newlands arranged elements by atomic weight","newlands ordered elements by atomic mass","newlands used atomic mass"],["the modern table uses increasing atomic number","the modern periodic table is ordered by increasing proton number","the modern table is arranged by atomic number","the modern table uses proton number","the modern periodic table uses atomic number"]],"good":["Newlands arranged elements by atomic weight","The modern periodic table is ordered by increasing proton number"],"bad":["Newlands used atomic number","The modern table uses atomic mass"]},"chem-aqa-20260930-007":{"points":[["the gap suggested an undiscovered element","the gap indicated a missing element","the gap was for an undiscovered element","the gap represented an element not yet discovered"],["the properties of elements in its group could be used to predict its properties","use the properties of other elements in the group to predict its properties","he predicted its properties from similar elements in the group","the properties of other group members allow predictions"],["then compared with a later discovery","compare the predicted properties with those of the newly discovered element","test the prediction by comparing it with the actual properties when the element is found","compare the prediction with later observations"]],"good":["The gap represented an element not yet discovered","He predicted its properties from similar elements in the group","Compare the prediction with later observations"],"bad":["The gap indicated there were no missing elements","Properties of other elements cannot be used to predict properties","Do not compare the prediction with observations"]},"chem-aqa-20260930-008":{"points":[["it left no gaps for undiscovered elements","there were no gaps for undiscovered elements","no gaps were left for undiscovered elements","it left no gaps","no gaps"],["sometimes put two elements in one place","it put two elements in the same position","two elements shared one position","two elements were placed in one position"]],"good":["No gaps were left for undiscovered elements","Two elements shared one position"],"bad":["It left gaps for undiscovered elements","Each element occupied a separate position"]},"chem-aqa-20260930-009":{"points":[["a compound contains more than one element chemically combined","a compound contains two or more different elements chemically bonded together","compounds contain different elements chemically joined together","a compound is made of two or more elements chemically combined"],["it is not itself an element","a compound is not an element","it is not a single element","it cannot be classified as an element"]],"good":["A compound contains two or more different elements chemically bonded together","It cannot be classified as an element"],"bad":["A compound consists of just one element","A compound is an element"]},"chem-aqa-20260930-010":{"points":[["they should check the new evidence","they should check the evidence","repeat the measurements","they should repeat the experiment","check the measurements"],["revise the arrangement if needed","they should revise the model if necessary","change the table if the evidence supports it","revise the model in light of the evidence"],["because the model must account for the observed properties","the model must fit the evidence","the model should explain the observations","the table must account for the observed properties"]],"good":["Repeat the measurements","They should revise the model if necessary","The model should explain the observations"],"bad":["Ignore the new evidence","Never revise the model","The model does not have to fit the evidence"]},"chem-aqa-20260930-011":{"points":[["he left gaps for undiscovered elements","he left spaces for undiscovered elements","he left gaps for elements that had not been discovered"],["used the pattern of similar properties to predict what would fit those gaps","he predicted the properties using other elements in the group","he used similar elements to predict the properties of undiscovered elements","he used patterns of chemical properties to predict their properties"]],"good":["He left gaps for elements that had not been discovered","He predicted the properties using other elements in the group"],"bad":["He left no gaps for undiscovered elements","He could not predict the properties of unknown elements"]},"chem-aqa-20260930-012":{"points":[["newlands left no gaps whereas mendeleev left gaps","mendeleev left gaps but newlands did not","newlands left no gaps but mendeleev left gaps","mendeleev left gaps for undiscovered elements unlike newlands"],["mendeleev prioritised similar chemical properties instead of forcing unlike elements into the repeating pattern","mendeleev grouped similar elements while newlands sometimes grouped unlike elements","mendeleev prioritised chemical properties whereas newlands followed his repeating pattern","mendeleev grouped similar elements rather than forcing unlike elements together"]],"good":["Mendeleev left gaps but Newlands did not","Mendeleev grouped similar elements while Newlands sometimes grouped unlike elements"],"bad":["Newlands left gaps whereas Mendeleev left no gaps","Mendeleev grouped unlike elements while Newlands grouped similar elements"]}};

  function qa30Periodic(q,value){
    const cfg=reviewedPeriodic[q.id];
    const raw=String(value??'').normalize('NFKC').replace(/[’‘]/g,"'").replace(/[−–—]/g,'-').toLowerCase().trim();
    const canon=s=>s.replace(/[.,!?;:]+/g,' ').replace(/-/g,' ').replace(/\s+/g,' ').trim();
    // A repudiation of the whole response cannot earn credit.
    if(/(?:^|[.;]\s*)(?:this|that|the (?:above|answer))\s+is\s+(?:wrong|incorrect|false)\b|(?:\bis\s+(?:wrong|incorrect|false)\s*[.!]?$)/i.test(raw))return {...qa29Result(0,cfg.points.length),pointResults:cfg.points.map(()=>false)};
    const exactModel=(q.answer.accepted||[]).some(v=>canon(v.toLowerCase())===canon(raw));
    if(exactModel)return {...qa29Result(cfg.points.length,cfg.points.length),pointResults:cfg.points.map(()=>true)};
    const clauses=raw.split(/[;\n]+|(?<=[.!?])\s+|\s+and\s+(?=(?:he|they|it|the modern table|grouped elements|changed the strict|used the pattern)\b)/).map(canon).filter(Boolean);
    const pointResults=cfg.points.map((forms,i)=>clauses.some(c=>forms.some(v=>canon(v)===c))&&!clauses.some(c=>canon(cfg.bad[i])===c));
    const matched=pointResults.filter(Boolean).length;
    return {...qa29Result(matched,pointResults.length),pointResults};
  }


  const reviewedSeparation={"chem-aqa-20260930-013":[{"yes":["Add water to dissolve the salt","Dissolve the sodium chloride in water","Add water and stir to dissolve the salt"],"no":"Dissolve the sand in water"},{"yes":["Filter off the insoluble sand","Filter the mixture to separate the sand","Filter to collect sand as the residue"],"no":"Filter to collect dissolved salt as residue"},{"yes":["Dry the sand residue","Dry the sand","Dry the residue"],"no":"Keep the sand wet"},{"yes":["Evaporate some water from the filtrate, cool to form crystals, then filter and dry them","Partially evaporate the filtrate, allow it to cool to form salt crystals, then collect and dry the salt crystals","Concentrate the filtrate by gentle heating then cool it to crystallise the salt, filter and dry the crystals"],"no":"Boil away all the water without collecting the crystals"}],"chem-aqa-20260930-014":[{"yes":["Salt is soluble in water","The salt is dissolved in the water","The salt is in solution","The salt dissolves in water"],"no":"The salt is insoluble in water"},{"yes":["The dissolved salt passes through the filter paper","The dissolved salt passes through the filter with the water","The salt remains in the filtrate","The salt passes through the filter with the water"],"no":"The dissolved salt stays on the filter paper"}],"chem-aqa-20260930-015":[{"yes":["The filter removes suspended solids","Filtration removes the insoluble particles","The insoluble particles are trapped by the filter"],"no":"Filtration removes all dissolved salts"},{"yes":["The filtrate still contains dissolved salt","Dissolved salt remains in the filtrate","The salt is still dissolved in the water"],"no":"No salt remains dissolved in the filtrate"},{"yes":["Clear water is not necessarily pure","Clear appearance does not show that it is pure water","A clear solution may still contain dissolved substances"],"no":"Clear water must be pure"}],"chem-aqa-20260930-016":[{"yes":["Water is lost as water vapour","The water escapes as vapour instead of being collected","Water evaporates and escapes into the surroundings"],"no":"The water cannot evaporate"},{"yes":["Simple distillation","Use simple distillation","Use simple distillation to condense and collect the water","Distil the solution and collect the condensed water"],"no":"Use filtration"}],"chem-aqa-20260930-017":[{"yes":["The vapour loses thermal energy","The vapour loses heat","The vapour cools down"],"no":"The vapour gains thermal energy"},{"yes":["It changes from gas to liquid","The vapour condenses to liquid water","Condenses into liquid water","The water vapour becomes liquid by condensation"],"no":"The water changes from liquid to gas"},{"yes":["The liquid is collected as the distillate","Collect the liquid water","The condensed water is collected in a receiving vessel","Which can be collected as the distillate"],"no":"The water cannot be collected"}],"chem-aqa-20260930-018":[{"yes":["Fractional distillation","Use fractional distillation","Separate them using fractional distillation"],"no":"Filtration"},{"yes":["Liquid A is collected first","A is collected first","Liquid A","A","Liquid A is collected first because it has the lower boiling point","A boils first because it has the lower boiling point"],"no":"Liquid B is collected first"}],"chem-aqa-20260930-019":[{"yes":["The vapours repeatedly condense and evaporate","It allows repeated vaporisation and condensation","Repeated evaporation and condensation occur in the column"],"no":"The column prevents condensation"},{"yes":["Lower boiling vapour travels further up the column","Higher boiling liquids condense lower in the column","Higher-boiling liquids condense lower in the column while the lower-boiling vapour passes further up","The lower boiling component reaches the top first"],"no":"The higher boiling component reaches the top first"}],"chem-aqa-20260930-020":[{"yes":["Concentrate the solution by gentle heating","Gently evaporate some solvent to concentrate the solution","Partially evaporate the solvent","Evaporate some of the solvent"],"no":"Heat strongly until all solvent is gone"},{"yes":["Cool the solution to crystallise the solute","Allow the concentrated solution to cool so crystals form","Then allow it to cool and form crystals","Leave the solution to cool and crystallise"],"no":"Keep heating until the crystals decompose"},{"yes":["Filter and dry the crystals","Separate and dry the crystals","Collect the crystals by filtration and dry them"],"no":"Leave the crystals wet"}],"chem-aqa-20260930-021":[{"yes":["Less solute can dissolve at a lower temperature","The solubility decreases as the solution cools","The solute is less soluble in cold water"],"no":"Solubility increases as the solution cools"},{"yes":["Excess solute crystallises out of the solution","The excess dissolved solute forms solid crystals","The solute that can no longer remain dissolved forms crystals"],"no":"The excess solute becomes a gas"}],"chem-aqa-20260930-022":[{"yes":["The mass is too high because water is included","Water on the crystals makes the measured mass too high","Water increases the measured mass","The water adds to the mass"],"no":"Water makes the measured mass too low"},{"yes":["Allow the crystals to dry before measuring their mass","Dry the crystals before weighing","Dry the crystals then weigh them"],"no":"Add more water before weighing"}],"chem-aqa-20260930-023":[{"yes":["Dissolve X in solvent Z","Add solvent Z to dissolve X","Add Z and stir until X dissolves"],"no":"Dissolve Y in solvent Z"},{"yes":["Filter off insoluble Y","Filter to collect Y as residue","Filter the mixture to collect Y"],"no":"Filter to collect dissolved X"},{"yes":["Dry Y","Dry the residue","Dry the solid Y"],"no":"Keep Y wet"},{"yes":["Evaporate the solvent from the filtrate to obtain dry X","Remove solvent Z from the filtrate to recover X","Evaporate the filtrate to recover X"],"no":"Discard the filtrate"}],"chem-aqa-20260930-024":[{"yes":["Both solids are soluble in water","Both solids dissolve","Both substances dissolve in the water"],"no":"Only one solid dissolves"},{"yes":["Both dissolved solids pass through the filter paper","Both pass through the filter in the solution","Neither is retained as a separate insoluble residue","Both remain dissolved in the filtrate"],"no":"Both solids are trapped on the filter paper"}],"chem-aqa-20260930-025":[{"yes":["The salt stays in the flask","The salt remains in the distillation flask","Salt is left in the distillation flask","In the distillation flask"],"no":"The salt is collected in the receiver"},{"yes":["The water boils and forms vapour","Water vaporises and is collected","Water evaporates","Water vaporises"],"no":"Water does not evaporate"},{"yes":["Salt has a much higher boiling point than water","The salt does not evaporate at the boiling point of water","Salt is non-volatile at this temperature","The salt does not vaporise","While the salt does not vaporise at the water's boiling temperature"],"no":"The salt evaporates with the water"}],"chem-aqa-20260930-026":[{"yes":["Remove the sand by filtration","Filter first to remove the sand","Filter the sample to remove sand","Filter off the insoluble sand"],"no":"Remove sand by dissolving it"},{"yes":["Use simple distillation","Distil the water","Separate the salt solution by simple distillation"],"no":"Use crystallisation to collect pure water"},{"yes":["Condense and collect the water vapour, leaving the salt in the flask","Collect the condensed water while the salt remains behind","Water is collected as distillate and the salt remains in the flask"],"no":"Collect the salt vapour as pure water"}],"chem-aqa-20260930-027":[{"yes":["Distillate","The collected liquid is the distillate","It is called the distillate"],"no":"Residue"},{"yes":["The solvent evaporates then condenses","The solvent vaporises and condenses","The solvent boils and its vapour condenses"],"no":"The solvent freezes and melts"},{"yes":["The non-volatile dye stays in the flask","The dye does not vaporise at the boiling temperature of the solvent","The dye remains in the flask because it is non-volatile","While the dissolved non-volatile dye remains in the flask"],"no":"The dye evaporates with the solvent"}],"chem-aqa-20260930-028":[{"yes":["No chemical reaction occurs","No new substances are formed","No new substance is produced","The process does not produce new substances"],"no":"New substances are produced"},{"yes":["The salt and water are chemically unchanged","The salt and water retain their chemical identities","The substances are still salt and water","The chemical composition of each substance is unchanged"],"no":"The salt and water become different substances"}],"chem-aqa-20260930-029":[{"yes":["All solvent is evaporated when heating to dryness","Evaporation to dryness removes all the solvent","Evaporation to dryness leaves no solvent"],"no":"Evaporation to dryness leaves some solvent"},{"yes":["Crystallisation concentrates the solution then cools it to form crystals","Crystallisation uses partial evaporation followed by cooling to form crystals","Some solvent is evaporated and the solution is cooled to crystallise the solute"],"no":"Crystallisation requires boiling to complete dryness"}],"chem-aqa-20260930-030":[{"yes":["Distillation allows the solvent vapour to be condensed and collected","Distillation condenses and collects the solvent for reuse","The solvent is recovered by condensation during distillation"],"no":"Distillation loses all the solvent"},{"yes":["The solid is left behind in the distillation flask","The dissolved solid remains in the flask","While the dissolved solid remains"],"no":"The dissolved solid evaporates with the solvent"},{"yes":["The solvent escapes as vapour during open evaporation","Open evaporation loses the solvent to the surroundings","In an open dish the solvent vapour is not collected"],"no":"Open evaporation collects the solvent"}]};


  // Reviewed chromatography mark points; bounded complete propositions, not loose keywords.
  const reviewedChromatography={"chem-aqa-20260930-031":[{"yes":["The bottom of the paper dips in the solvent","The paper touches the solvent so it can rise up the paper","The lower edge is immersed in the solvent"],"no":"The paper does not touch the solvent"},{"yes":["The start line stays above the solvent surface","The spots are above the solvent so they are not washed off","The sample spots are not submerged"],"no":"The sample spots are below the solvent surface"}],"chem-aqa-20260930-032":[{"yes":["Change the solvent","Type of solvent","The solvent","Water or ethanol"],"no":"Change the ink"},{"yes":["Keep the same ink sample","Same ink","Use the same ink sample"],"no":"Use a different ink sample"},{"yes":["Keep the same type of chromatography paper","Same paper type","Use the same type of paper"],"no":"Use a different type of paper"}],"chem-aqa-20260930-033":[{"yes":["Repeat the chromatography under the same conditions","Repeat using identical conditions","Repeat the experiment with the same conditions"],"no":"Repeat under different conditions"},{"yes":["Check whether the Rf values agree","Compare the Rf values","Check that the results are consistent"],"no":"Ignore differences between the Rf values"},{"yes":["Calculate a mean of consistent results","Calculate the mean of concordant Rf values","Average the consistent results"],"no":"Calculate a mean of all results including anomalies"}],"chem-aqa-20260930-034":[{"yes":["Pen ink may dissolve and produce extra spots","The ink may dissolve in the solvent and give extra spots","Pen ink can separate into additional spots"],"no":"Pen ink cannot dissolve or form extra spots"},{"yes":["Label the positions in pencil","Use pencil","Use a pencil"],"no":"Use a coloured pen"}],"chem-aqa-20260930-035":[{"yes":["The solvent evaporates","The solvent dries off","The solvent evaporates from the paper"],"no":"The solvent does not evaporate"},{"yes":["The original solvent front is no longer visible","The solvent front may disappear","The original position of the solvent front is lost"],"no":"The original solvent front remains clearly visible"},{"yes":["The front distance cannot be measured accurately","The solvent front distance may be inaccurate","The distance travelled by the solvent cannot be measured reliably"],"no":"The solvent front distance can be measured accurately"}],"chem-aqa-20260930-036":[{"yes":["The sample dissolves into the solvent in the beaker","The sample may wash off into the solvent","The ink dissolves into the solvent in the beaker"],"no":"The sample cannot dissolve into the beaker"},{"yes":["The separated spots may be missing","The spots may not appear on the paper","The dyes may not separate on the paper"],"no":"All spots will definitely appear on the paper"}],"chem-aqa-20260930-037":[{"yes":["The wide spot can smear or overlap other spots","The spots may overlap","The sample may spread and overlap other spots"],"no":"The wide spot prevents overlapping"},{"yes":["It is harder to count separate dyes","It is harder to measure each spot centre accurately","It becomes difficult to distinguish the spots"],"no":"It makes the spot centres easier to measure"}],"chem-aqa-20260930-038":[{"yes":["Rf will be too high","The calculated Rf is too large","Rf is overestimated"],"no":"Rf will be too low"},{"yes":["The measured spot distance is too large","The distance from the start line to the spot is overestimated","The numerator is too large while the solvent front distance stays the same"],"no":"The measured spot distance is too small"}],"chem-aqa-20260930-039":[{"yes":["K is a mixture because it separates into two spots in ethanol","Two spots in ethanol show that K is a mixture","The two spots show that K contains at least two components"],"no":"K is pure because ethanol gives two spots"},{"yes":["The dyes overlapped or were not separated by water","The components coeluted in water","Water did not separate the dyes"],"no":"Water separated all the dyes"},{"yes":["One spot in water did not prove purity","A single spot does not prove purity","One spot is not conclusive evidence of purity"],"no":"A single spot proves purity"}],"chem-aqa-20260930-040":[{"yes":["B may contain the same two dyes as A because two Rf values match","Two matching Rf values suggest two shared components","B may contain two of the same dyes as A"],"no":"B cannot share any dyes with A"},{"yes":["B has at least one additional separated component at Rf 0.45","B has an additional spot at Rf 0.45","B has an extra separated dye with Rf 0.45"],"no":"B has no additional components"}],"chem-aqa-20260930-041":[{"yes":["At least four components are present","At least 4 components","Four or more components","Four","4"],"no":"At most four components are present"},{"yes":["More than one substance could overlap in a single spot","Two components could have the same Rf","Different substances may coelute"],"no":"Each spot must contain exactly one substance"}],"chem-aqa-20260930-042":[{"yes":["Colour alone is not enough","No","Colour is insufficient to identify the dye"],"no":"Colour alone proves they are the same dye"},{"yes":["Different Rf values provide evidence that the dyes are different substances","The dyes have different Rf values under the same conditions","Different Rf values suggest different substances"],"no":"Different Rf values prove that the dyes are identical"}],"chem-aqa-20260930-043":[{"yes":["The runs have different solvent front distances","The solvent fronts travelled different distances","The solvent travelled different distances in the two runs"],"no":"The solvent fronts travelled the same distance"},{"yes":["Rf compares the spot distance as a fraction of the front distance","Rf is the spot distance divided by the solvent front distance","Rf accounts for different solvent front distances"],"no":"Rf is the solvent front distance divided by the spot distance"}],"chem-aqa-20260930-044":[{"yes":["Ethanol","Ethanol gives clearer separation"],"no":"Water gives clearer separation"},{"yes":["The spot centres are further apart","The spots are 15 mm apart instead of 2 mm","The distance between the spots is greater in ethanol"],"no":"The spots are closer together in ethanol"},{"yes":["The spots are easier to distinguish and less likely to overlap","The spots are less likely to overlap","The two spots are easier to distinguish"],"no":"The spots are more likely to overlap in ethanol"}],"chem-aqa-20260930-045":[{"yes":["The dyes dissolve and travel in ethanol","Ethanol carries the dyes up the paper","The dyes move in ethanol but not in water"],"no":"The dyes do not move in ethanol"},{"yes":["Ethanol gives separated spots that reveal its components","Three separated spots reveal the components","Ethanol separates the dyes whereas water does not"],"no":"Ethanol does not separate the components"}],"chem-aqa-20260930-046":[{"yes":["Ethanol is flammable","Ethanol can catch fire","Ethanol vapour is flammable"],"no":"Ethanol is not flammable"},{"yes":["Keep it away from naked flames","Carry out chromatography without Bunsen heating","Do not use a naked flame","Do not heat the ethanol with a Bunsen burner"],"no":"Heat the ethanol with a Bunsen burner"}],"chem-aqa-20260930-047":[{"yes":["Run the unknown and reference again using a different solvent","Repeat with both dyes in another solvent","Run both the unknown dye and reference in a different solvent"],"no":"Test only the unknown dye in a different solvent"},{"yes":["Use matching conditions","Keep the conditions the same for both samples","Use the same experimental conditions for the unknown and reference"],"no":"Use different conditions for the two samples"},{"yes":["Matching Rf values again add evidence for the suggested identity","A further match supports the proposed identity","Matching again increases confidence that the dyes are the same"],"no":"A further match proves their identity with certainty"}],"chem-aqa-20260930-048":[{"yes":["The repeats are consistent","The results are repeatable","The three Rf values agree"],"no":"The repeats are inconsistent"},{"yes":["All use the wrong origin and share a systematic error","Measuring from the bottom introduces a systematic error","The wrong starting point causes systematic error"],"no":"Measuring from the bottom is correct"},{"yes":["Agreement alone does not prove accuracy","Repeatability does not guarantee accuracy","Consistent results can still be inaccurate"],"no":"Agreement proves accuracy"}],"chem-aqa-20260930-049":[{"yes":["Measure from the start line to the centre of the dye spot","Distance from baseline to spot centre","Distance from the origin to the centre of the spot"],"no":"Measure from the bottom edge to the top of the spot"},{"yes":["Measure from the same start line to the solvent front","Distance from baseline to solvent front","Distance from the origin to the solvent front"],"no":"Measure from the bottom edge to the solvent front"}],"chem-aqa-20260930-050":[{"yes":["The second ink may be contaminated by the first","The first ink may contaminate the second","Cross contamination can occur"],"no":"The second ink cannot be contaminated"},{"yes":["The contaminated sample may produce extra spots","Extra spots may appear","The results may falsely suggest extra components"],"no":"Contamination cannot affect the spots"},{"yes":["Use a clean applicator for each ink","Use a separate clean capillary tube for each ink","Clean the applicator before using another ink"],"no":"Use the same unwashed applicator"}],"chem-aqa-20260930-069":[{"yes":["Pencil","A pencil","Use a pencil"],"no":"Pen"}],"chem-aqa-20260930-070":[{"yes":["Above the solvent level","Above the solvent surface","The spots must be above the solvent","Above the solvent"],"no":"Below the solvent level"}],"chem-aqa-20260930-072":[{"yes":["At least three components","At least 3 components","Three or more components","Three","3"],"no":"At most two components"},{"yes":["Different components separate into different spots","More than one substance is present","The three spots show that multiple substances are present"],"no":"All three spots represent a single pure substance"}]};
  const reviewedFoundationChem={"chem-aqa-20260930-062":[{"yes":["Increasing atomic number","Atomic number","Proton number","Number of protons","Increasing proton number","Increasing number of protons"],"no":"Increasing atomic mass"}],"chem-aqa-20260930-063":[{"yes":["Similar properties repeated every eighth element","Every eighth element had similar properties","Similar properties repeated every 8 elements","Properties repeated every eighth element","Every eighth element had similar chemical properties"],"no":"Similar properties repeated every seventh element"},{"yes":["Law of octaves","The law of octaves","This was called the law of octaves","Newlands' law of octaves"],"no":"Law of conservation of mass"}],"chem-aqa-20260930-064":[{"yes":["The gap represented an undiscovered element","An undiscovered element","An element not yet discovered","The gap was for an element that had not been discovered"],"no":"The gap represented a compound"},{"yes":["He used the properties of elements in the same group to predict its properties","He predicted its properties from other elements in the same group","He used similar chemical properties of neighbouring group members","He looked at the properties of other elements in the same group"],"no":"He predicted its properties from elements in a different group at random"}],"chem-aqa-20260930-065":[{"yes":["Filtration","Filtering","Filter the mixture","Use filtration","Use a filter"],"no":"Distillation"}],"chem-aqa-20260930-066":[{"yes":["The filtrate","Filtrate","It is called the filtrate"],"no":"Residue"}],"chem-aqa-20260930-067":[{"yes":["Sand particles are trapped by the filter paper","Sand is retained by the filter paper","The sand particles are too large to pass through the pores","Sand remains on the filter paper"],"no":"Sand passes through the filter paper"},{"yes":["Water passes through the filter paper","Water passes through the pores","The water flows through the filter","Water is collected as the filtrate"],"no":"Water is trapped by the filter paper"}],"chem-aqa-20260930-068":[{"yes":["Simple distillation","Distillation","Use simple distillation"],"no":"Filtration"},{"yes":["The condenser cools water vapour so it condenses to liquid water","The condenser condenses steam into water","Water vapour is cooled and becomes liquid","It cools the vapour so it condenses","It changes water vapour into liquid water"],"no":"The condenser turns liquid water into vapour"}]};
  function qaFoundationRf(q,value){
    const raw=String(value??'').normalize('NFKC').trim()
      .replace(/\bmillimet(?:re|er)s?\b/gi,'mm').replace(/\bcentimet(?:re|er)s?\b/gi,'cm');
    if(/\b(?:wrong|incorrect|false|not|never)\b/i.test(raw))return {...qa29Result(0,2),pointResults:[false,false]};
    const segments=raw.split(/;|\n|(?<=[.!?])\s+/).filter(Boolean);
    const last=(segments.at(-1)||'').replace(/[.!?]+$/,'').trim();
    const ratio=/(?<![\d.\w])(\d+(?:\.\d+)?)\s*(mm|cm)?\s*(?:\/|÷|divided by)\s*(\d+(?:\.\d+)?)\s*(mm|cm)?(?![\d.\w])(?=\s*(?:[=;,.!?]|$))/gi;
    const toMM=(n,u)=>Number(n)*(String(u).toLowerCase()==='cm'?10:1);
    const goodRatio=m=>{
      // Bare values are in mm unless both are a coherent conversion to cm.
      if(!m[2]&&!m[4])return (Number(m[1])===24&&Number(m[3])===60)||(Number(m[1])===2.4&&Number(m[3])===6);
      return toMM(m[1],m[2])===24&&toMM(m[3],m[4])===60;
    };
    const method=segments.some(s=>[...s.matchAll(ratio)].some(goodRatio));
    const final=last.split(/=|→/).at(-1).trim().replace(/^(?:rf|(?:final )?answer)\s*(?:is|:|equals)\s*/i,'');
    const ratioOnly=final.match(/^(\d+(?:\.\d+)?)\s*(mm|cm)?\s*(?:\/|÷|divided by)\s*(\d+(?:\.\d+)?)\s*(mm|cm)?$/i);
    const finalOK=/^0?\.40*$/.test(final)||!!(ratioOnly&&goodRatio(ratioOnly));
    const pointResults=[method,finalOK];return {...qa29Result(pointResults.filter(Boolean).length,2),pointResults};
  }
  const reviewedParticlePhysics={"phys-nov26-p11":[{"yes":["In a solid particles are close together in a regular arrangement and vibrate at fixed positions","Solid particles are closely packed in a regular arrangement and vibrate around fixed positions"],"no":"Solid particles move freely in a random arrangement"},{"yes":["In a liquid particles are close together but irregularly arranged","Liquid particles are closely packed with no regular arrangement"],"no":"Liquid particles are arranged in a fixed lattice"},{"yes":["Liquid particles move past each other, allowing flow","Liquid particles slide past one another","Liquid particles can move past each other"],"no":"Liquid particles cannot move past each other"},{"yes":["In a gas particles are far apart and move quickly in random directions","Gas particles are widely spaced and move rapidly in all directions"],"no":"Gas particles are closely packed and vibrate in fixed positions"}],"phys-nov26-p12":[{"yes":["The gas particles move closer together as the volume decreases","Particles become closer together","The average separation between particles decreases"],"no":"The gas particles move farther apart"},{"yes":["Gas particles can be compressed because there are spaces between them","The spaces between particles can be reduced","There are large gaps between gas particles"],"no":"Gas particles have no gaps between them"},{"yes":["The mass remains constant because the sealed balloon contains the same number of particles","The mass is unchanged because no particles escape","The number of particles stays the same in the sealed balloon so mass is conserved"],"no":"The mass decreases because particles disappear"}],"phys-nov26-p13":[{"yes":["In ice, particles form an ordered arrangement and vibrate in fixed positions","Ice particles are arranged regularly and vibrate about fixed positions"],"no":"Ice particles move freely in random directions"},{"yes":["In the liquid, particles can move past each other","Liquid particles slide past one another"],"no":"Liquid particles cannot move past one another"},{"yes":["Both jars still contain 50 g because a change of state conserves mass","Both remain at 50 g because no particles are lost","Both masses are 50 g because the number of particles remains the same"],"no":"The frozen water has less mass than the liquid"}],"phys-nov26-p28":[{"yes":["In a solid particles vibrate about fixed positions","Solid particles vibrate in fixed positions","Solid particles cannot move past one another"],"no":"Solid particles move freely past one another"},{"yes":["In a liquid particles can move past each other","Liquid particles slide past one another"],"no":"Liquid particles are fixed in position"},{"yes":["Therefore liquid can flow to take a container's shape","A liquid takes the shape of its container","The solid keeps its shape but the liquid takes the shape of its container"],"no":"Liquids keep their own fixed shape"}],"phys-nov26-p29":[{"yes":["Gas particles have large spaces between them","Air particles are far apart","There are large gaps between the air particles"],"no":"Air particles are closely packed"},{"yes":["Compression reduces those spaces between gas particles","The gaps between the particles get smaller","Air particles can be pushed closer together"],"no":"Compression makes the particles themselves smaller"},{"yes":["Liquid particles are close together with very little empty space","Water particles are already close together","There is very little space between water particles"],"no":"Water particles are far apart"}],"phys-nov26-p30":[{"yes":["Solid particles form a regular arrangement","Solid particles are arranged in an ordered pattern"],"no":"Solid particles are irregularly arranged"},{"yes":["Liquid particles are close together in an irregular arrangement","Liquid particles are closely packed but randomly arranged"],"no":"Liquid particles form a fixed regular lattice"},{"yes":["Liquid particles move past each other whereas solid particles vibrate around fixed positions","Liquids flow because particles move past one another while solids vibrate about fixed positions"],"no":"Solid particles move freely whereas liquid particles are fixed"}],"phys-nov26-p31":[{"yes":["The number of water particles stays the same","No water particles enter or leave the sealed jar","The same number of molecules remains"],"no":"Water particles disappear when freezing"},{"yes":["Freezing changes their arrangement but conserves mass","Only the arrangement changes and mass is conserved","The molecules remain chemically unchanged so the mass stays the same"],"no":"Freezing destroys mass"}],"phys-nov26-p32":[{"yes":["Evaporation occurs only at the surface","Evaporation takes place at the surface of the liquid","Evaporation happens at the surface"],"no":"Evaporation occurs throughout the liquid"},{"yes":["Boiling occurs throughout the liquid at its boiling point","Boiling occurs throughout the liquid","Boiling happens at the boiling point whereas evaporation may happen below it"],"no":"Boiling occurs only at the surface"}],"phys-nov26-p33":[{"yes":["Gas particles are far apart to start with","There are large gaps between gas particles","Gas particles are widely spaced"],"no":"Gas particles are tightly packed"},{"yes":["Compressing reduces the empty spaces between particles","Particles move closer together","The spaces between particles become smaller"],"no":"The particles shrink"},{"yes":["The syringe stays sealed so the number of particles remains constant","No particles can enter or escape the sealed syringe","The number of particles stays the same because the syringe is sealed"],"no":"Particles escape from the sealed syringe"}],"phys-nov26-p34":[{"yes":["Heating transfers energy to water particles","Water particles gain energy when heated","Thermal energy is transferred to the water"],"no":"Heating removes energy from the water particles"},{"yes":["Water particles move more rapidly with increased energy","Before boiling the average kinetic energy increases","The particles move faster as the temperature rises"],"no":"Particles move more slowly as the temperature rises"},{"yes":["During boiling particles separate and form gas throughout the liquid","At boiling particles overcome attractions and form vapour throughout the liquid","Water particles separate and become gas throughout the liquid"],"no":"Boiling creates a new chemical substance"}],"phys-nov26-p35":[{"yes":["Gas particles move freely in different directions","Gas particles move randomly and freely","Gas particles move in all directions"],"no":"Gas particles vibrate in fixed positions"},{"yes":["They spread out to fill all available space in the container","Gas fills its container","The particles occupy the entire available volume"],"no":"Gas retains a fixed volume regardless of the container"}],"phys-nov26-p36":[{"yes":["Gas particles transfer energy to the cold surface and move less rapidly","Water vapour loses energy to the cold surface and particles slow down","The gas particles lose kinetic energy as they cool"],"no":"Gas particles gain energy from the cold surface"},{"yes":["The particles move closer together to form liquid","The particles come closer together and condense","Water vapour becomes liquid as particles come closer together"],"no":"Particles spread farther apart to become liquid"}],"phys-nov26-p37":[{"yes":["Both ice and water contain the same H2O molecules","Ice and liquid water are both H2O","The molecules are chemically unchanged"],"no":"Ice and water contain different molecules"},{"yes":["Melting changes only the particle arrangement and movement","Only the arrangement and motion of the particles change","Melting is a change of state not a chemical reaction"],"no":"Melting breaks the water molecules into hydrogen and oxygen"}],"phys-nov26-p38":[{"yes":["Air particles gain energy and move faster","The average kinetic energy of the air particles increases","The particles move faster when heated"],"no":"The particles lose energy and move slower"},{"yes":["The moving particles spread farther apart as the balloon expands","The gas particles become more widely spaced as volume increases","The gas expands as particles collide with the balloon wall more energetically"],"no":"The particles themselves become larger"}],"phys-nov26-p39":[{"yes":["Water particles in a liquid are close together","Liquid water molecules are held close together by intermolecular attractions","Attractions keep the liquid particles close together"],"no":"Liquid water particles are farther apart than vapour particles"},{"yes":["Water vapour particles are widely spaced as they move freely as a gas","Water vapour particles have enough energy to overcome attractions and move freely","In a gas the molecules have overcome the attractions that keep them close together"],"no":"Water vapour particles are held close together in a fixed arrangement"}],"phys-nov26-p40":[{"yes":["Condensation changes the arrangement of the same water particles","The same water molecules change state","Condensation does not change the identity of the water molecules"],"no":"Condensation creates different molecules"},{"yes":["No particles escape the sealed container, so mass is conserved","The sealed container prevents particles escaping so mass stays the same","The number of particles stays constant in the sealed container"],"no":"Mass is lost because water particles escape"}],"phys-nov26-p02":[{"yes":["Solid particles are close together in a regular arrangement","Particles are closely packed in a regular pattern","Particles are tightly packed in an ordered lattice"],"no":"Solid particles are far apart in an irregular arrangement"},{"yes":["Particles vibrate about fixed positions","They vibrate in fixed positions","They oscillate around fixed positions"],"no":"Particles move freely from place to place"}],"phys-nov26-p03":[{"yes":["Gas particles have large spaces between them","There are large gaps between gas particles","Gas particles are far apart"],"no":"Gas particles are tightly packed"},{"yes":["Liquid particles are close together with little empty space","Liquid particles are already close together","There is little space between liquid particles"],"no":"Liquid particles are far apart"}],"phys-nov26-p04":[{"yes":["The water mass is 200 g","200 g","0.2 kg","The mass is 200 grams"],"no":"The water mass is 100 g"},{"yes":["Mass is conserved because the same particles remain","No particles enter or leave the sealed container","The number of water particles stays the same"],"no":"Particles disappear as the ice melts"}],"phys-nov26-p05":[{"yes":["No new substance is made","No new substance is formed","No new substances are produced"],"no":"A new substance is formed"},{"yes":["The original particles remain chemically unchanged","The same water molecules remain","Only the arrangement and movement of the particles change"],"no":"The water molecules change into different molecules"}],"phys-nov26-p06":[{"yes":["Boiling occurs throughout a liquid at its boiling point","Boiling happens throughout the liquid at the boiling point","Boiling occurs throughout the liquid"],"no":"Boiling occurs only at the surface"},{"yes":["Evaporation happens at the surface and may occur below boiling point","Evaporation takes place at the surface","Evaporation can occur below the boiling point"],"no":"Evaporation occurs throughout the liquid only at the boiling point"}],"phys-nov26-p09":[{"yes":["Gas particles move in random directions","Particles move randomly","Gas particles move in all directions"],"no":"Gas particles do not move"},{"yes":["They are far apart and can move freely","They move freely throughout the container","Gas particles are widely spaced and free to move"],"no":"They are held in fixed positions"}]};
  const reviewedConductionPhysics={"phys-nov26-c01":[{"yes":["Particles at the hot end vibrate more","Particles at the hot end vibrate more","Particles at the heated end vibrate faster","The hot end particles vibrate more vigorously"],"no":"Particles at the hot end vibrate less"},{"yes":["They transfer energy to neighbouring particles","They transfer energy to neighbouring particles","Energy passes between neighbouring particles by collisions and vibrations","Vibrations transfer energy to adjacent particles"],"no":"Energy does not pass to neighbouring particles"},{"yes":["Free electrons in metal transfer energy quickly","Free electrons in metal transfer energy quickly","Delocalised electrons carry thermal energy through the metal","Mobile electrons transfer energy rapidly"],"no":"Free electrons do not transfer energy"}],"phys-nov26-c02":[{"yes":["The metal pan body is a good conductor, so thermal energy would also pass quickly along an uninsulated metal handle","Metal conducts thermal energy well","The metal pan body is a good conductor so a metal handle would heat up quickly"],"no":"Metal is a poor conductor"},{"yes":["Plastic has low thermal conductivity, so less thermal energy travels into the user's hand","Plastic has low thermal conductivity so less energy reaches the hand","Plastic is a poor conductor so the handle stays cooler","Plastic reduces the risk of burns because it conducts poorly"],"no":"Plastic conducts thermal energy well"}],"phys-nov26-c03":[{"yes":["Air is a poor thermal conductor","Air is a poor thermal conductor","Air has low thermal conductivity"],"no":"Air is a good thermal conductor"},{"yes":["Wool fibres trap pockets of air","Wool fibres trap pockets of air","Wool traps air between its fibres"],"no":"Wool contains no trapped air"}],"phys-nov26-c05":[{"yes":["Two panes of glass trap a gap of still air or a low-conductivity gas such as argon","Two panes of glass are separated by a gap of air or argon","Double glazing traps still air between two glass panes"],"no":"Double glazing has only one glass pane"},{"yes":["The trapped gas is a poor thermal conductor, so less energy is transferred through the gap by conduction","The trapped gas is a poor conductor so conduction is reduced","Air or argon has low thermal conductivity so less energy passes through the gap"],"no":"The trapped gas is a good conductor"}],"phys-nov26-c06":[{"yes":["Fibreglass traps air in small pockets","Fibreglass traps air in small pockets","The fibres trap air"],"no":"Fibreglass contains no trapped air"},{"yes":["Air has low thermal conductivity","Air has low thermal conductivity","Trapped air is a poor conductor"],"no":"Air has high thermal conductivity"}],"phys-nov26-c07":[{"yes":["Air particles are widely separated so collide rarely","Air particles are widely separated so collisions transfer energy less effectively","Air particles are far apart so energy is transferred less readily between them"],"no":"Air particles are closely packed"},{"yes":["Copper has free electrons that carry energy","Copper has free electrons that carry energy","Mobile electrons transfer energy rapidly through copper"],"no":"Copper has no free electrons"}],"phys-nov26-c09":[{"yes":["Foam traps air in the wall cavity","Foam traps air in the wall cavity","The foam contains pockets of trapped air"],"no":"Foam does not trap air"},{"yes":["Both the foam and trapped air have low thermal conductivity","Both the foam and trapped air have low thermal conductivity","The foam and air conduct thermal energy poorly"],"no":"Foam and air are good conductors"}],"phys-nov26-c11":[{"yes":["Bubble wrap traps air pockets","Bubble wrap traps air pockets","Air is trapped inside the bubbles"],"no":"Bubble wrap contains no air pockets"},{"yes":["Air particles are far apart and collide less often","Air particles are far apart and transfer energy less readily through collisions","Gas particles are widely spaced so collisions transfer energy less efficiently"],"no":"Air particles are closely packed"},{"yes":["Consequently thermal energy transfers slowly through the trapped air by conduction","Thermal energy is transferred slowly through the trapped air by conduction","Trapped air has low thermal conductivity so heat loss is reduced"],"no":"Thermal energy transfers rapidly through trapped air"}],"phys-nov26-c12":[{"yes":["The metal spoon's handle warms sooner","The metal spoon's handle warms sooner","The metal handle heats up first"],"no":"The plastic handle warms first"},{"yes":["Vibrations pass thermal energy between neighbouring particles in the solid","Vibrations pass thermal energy between neighbouring particles in the solid","Energy is transferred by vibrations between adjacent particles"],"no":"Vibrations cannot transfer energy"},{"yes":["Free electrons in metal carry energy rapidly, unlike plastic","Free electrons in metal carry energy rapidly unlike plastic","Mobile electrons conduct thermal energy rapidly through metal"],"no":"Metal has no mobile electrons"}],"phys-nov26-c13":[{"yes":["The 10 cm (thinner) wall transfers energy faster","The 10 cm wall transfers thermal energy faster by conduction","The thinner wall transfers energy faster","The 10 cm wall conducts energy at a higher rate"],"no":"The 20 cm wall transfers energy faster"},{"yes":["The thinner wall presents a shorter conduction path and less thermal resistance","The thinner wall has a shorter conduction path and lower thermal resistance","The 10 cm wall has less thermal resistance"],"no":"The thinner wall has greater thermal resistance"},{"yes":["At the same temperature difference, the thinner wall has a steeper temperature gradient","At the same temperature difference the thinner wall has a steeper temperature gradient","The temperature gradient is greater through the thinner wall"],"no":"The thinner wall has a smaller temperature gradient"}],"phys-nov26-c27":[{"yes":["Copper particles at the hot end vibrate more strongly","Copper particles at the hot end vibrate more strongly","Particles at the heated end vibrate more vigorously"],"no":"Particles at the hot end vibrate less"},{"yes":["Neighbouring particles receive energy through interactions","Neighbouring particles receive energy through interactions","Energy transfers between adjacent particles through vibrations"],"no":"Adjacent particles receive no energy"},{"yes":["Free electrons in copper carry energy rapidly along the rod","Free electrons in copper carry energy rapidly along the rod","Mobile electrons transfer thermal energy quickly through copper"],"no":"Copper has no free electrons"}],"phys-nov26-c28":[{"yes":["Metal has mobile free electrons which transfer energy","Metal has mobile free electrons which transfer energy","Delocalised electrons carry thermal energy in metal"],"no":"Metal has no mobile electrons"},{"yes":["Wood has a much lower thermal conductivity","Wood has a much lower thermal conductivity","Wood is a poorer thermal conductor than metal"],"no":"Wood has higher thermal conductivity than metal"},{"yes":["The wood handle transfers heat from soup more slowly","The wood handle transfers heat from soup more slowly","Less thermal energy reaches the wooden handle per second"],"no":"The wood handle heats faster"}],"phys-nov26-c29":[{"yes":["Energy moves from the hot part towards the cooler handle","Energy moves from the hot part towards the cooler handle","Net energy transfer is from hot to cold"],"no":"Energy moves from cool to hot"},{"yes":["Particles in the metal vibrate and transfer energy to neighbouring particles","Particles in the metal vibrate and transfer energy to neighbouring particles","Vibrations transfer energy to adjacent particles"],"no":"Particles do not transfer energy to neighbours"},{"yes":["Mobile electrons transfer energy rapidly through the metal","Mobile electrons transfer energy rapidly through the metal","Free electrons carry thermal energy along the spoon"],"no":"Free electrons cannot transfer energy"}],"phys-nov26-c30":[{"yes":["The air is trapped in small pockets","The air is trapped in small pockets","Small pockets contain trapped air"],"no":"The air is not trapped"},{"yes":["Gas particles are far apart so collide less frequently","Gas particles are far apart so energy transfers less readily through collisions","Gas particles are widely spaced"],"no":"Gas particles are closely packed"},{"yes":["Consequently conduction transfers energy slowly through the trapped air","Conduction transfers energy slowly through the trapped air","Air has low thermal conductivity"],"no":"Air has high thermal conductivity"}],"phys-nov26-c31":[{"yes":["Fibreglass fibres trap many small pockets of air","Fibreglass fibres trap many small pockets of air","Fibreglass traps air between its fibres"],"no":"Fibreglass does not trap air"},{"yes":["Air has low thermal conductivity","Air has low thermal conductivity","Air is a poor conductor"],"no":"Air is a good conductor"},{"yes":["Energy is transferred more slowly through the insulated roof","Energy is transferred more slowly through the insulated roof","The rate of heat loss through the roof decreases"],"no":"Insulation increases the rate of heat loss"}],"phys-nov26-c32":[{"yes":["Insulating foam fills the cavity in the wall","Insulating foam fills the cavity in the wall","The wall cavity is filled with insulating foam"],"no":"The cavity contains no foam"},{"yes":["The foam traps air which has low thermal conductivity","The foam traps air which has low thermal conductivity","Air trapped in the foam is a poor conductor"],"no":"Trapped air is a good conductor"},{"yes":["The rate of thermal energy transfer through the wall decreases","The rate of thermal energy transfer through the wall decreases","Less thermal energy passes through the wall per second"],"no":"The rate of energy transfer increases"}],"phys-nov26-c33":[{"yes":["Double glazing contains two glass panes separated by a gap","Double glazing contains two glass panes separated by a gap","There is a gap between two panes of glass"],"no":"Double glazing has one pane"},{"yes":["The gap contains air or gas that conducts thermal energy poorly","The gap contains air or gas that conducts thermal energy poorly","The trapped gas has low thermal conductivity"],"no":"The gas is a good conductor"},{"yes":["Less energy passes through the double-glazed window by conduction","Less energy passes through the double glazed window by conduction","Double glazing reduces the rate of conduction"],"no":"More energy passes through by conduction"}],"phys-nov26-c34":[{"yes":["The 10 cm wall transfers energy faster by conduction","The 10 cm wall transfers energy faster by conduction","The thinner wall transfers energy faster"],"no":"The 20 cm wall transfers energy faster"},{"yes":["The 20 cm wall provides a longer conduction pathway","The 20 cm wall provides a longer conduction pathway","The thicker wall has a longer conduction path"],"no":"The thicker wall has a shorter conduction path"},{"yes":["Greater thickness reduces the rate of conduction","Greater thickness reduces the rate of conduction","A thicker wall has greater thermal resistance"],"no":"Greater thickness increases the conduction rate"}],"phys-nov26-c35":[{"yes":["Metal has high thermal conductivity","Metal has high thermal conductivity","Metal is a good thermal conductor"],"no":"Metal has low thermal conductivity"},{"yes":["Energy reaches the food efficiently through the metal base","Energy reaches the food efficiently through the metal base","The metal base transfers energy quickly to the food"],"no":"The metal base prevents energy reaching food"},{"yes":["Plastic conducts poorly so less energy reaches the handle","Plastic conducts poorly so less energy reaches the handle","Plastic has low thermal conductivity so the handle remains cooler"],"no":"Plastic conducts well"}],"phys-nov26-c36":[{"yes":["Wool fibres trap air around the hand","Wool fibres trap air around the hand","Wool traps pockets of air"],"no":"Wool traps no air"},{"yes":["The trapped air has low thermal conductivity so energy transfers slowly","The trapped air has low thermal conductivity so energy transfers slowly","Trapped air is a poor conductor and reduces heat loss"],"no":"Air conducts energy rapidly"}],"phys-nov26-c37":[{"yes":["Thermal conductivity measures how readily a material transfers energy by conduction","Thermal conductivity measures how readily a material transfers energy by conduction","Thermal conductivity describes how well a material conducts thermal energy"],"no":"Thermal conductivity measures how much energy is stored"},{"yes":["A larger value means faster energy transfer in otherwise equal conditions","A larger value means faster energy transfer in otherwise equal conditions","A higher thermal conductivity means a greater conduction rate when other factors are equal"],"no":"A larger value means slower energy transfer"}],"phys-nov26-c38":[{"yes":["Particles in the hotter region vibrate more","Particles in the hotter region vibrate more","Particles at higher temperature vibrate more vigorously"],"no":"Hotter particles vibrate less"},{"yes":["Interactions transfer energy to neighbouring particles","Interactions transfer energy to neighbouring particles","Vibrations transfer thermal energy between neighbouring particles"],"no":"Interactions do not transfer energy"},{"yes":["Net energy transfer is towards the cooler region","Net energy transfer is towards the cooler region","Energy is transferred from the hotter to the cooler region"],"no":"Net energy transfer is towards the hotter region"}],"phys-nov26-c39":[{"yes":["Metal has relatively high thermal conductivity","Metal has relatively high thermal conductivity","Metal is a good thermal conductor"],"no":"Metal has low thermal conductivity"},{"yes":["Energy can travel rapidly through the frame from warm to cool regions","Energy can travel rapidly through the frame from warm to cool regions","The frame provides a conductive path that bypasses the insulating gap"],"no":"The metal frame blocks conduction"}],"phys-nov26-c40":[{"yes":["Argon gas particles are widely separated","Argon gas particles are widely separated","Argon particles are far apart"],"no":"Argon particles are tightly packed"},{"yes":["Interactions between gas particles transfer energy relatively slowly","Interactions between gas particles transfer energy relatively slowly","Argon has low thermal conductivity so conduction is reduced"],"no":"Argon transfers energy rapidly by conduction"}]};
  function qaParticlePhysics(q,value){
    const cfg=reviewedConductionPhysics[q.id]||reviewedParticlePhysics[q.id];
    const canon=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/[’‘]/g,"'").replace(/[.,!?;:]+/g,' ').replace(/[-–—]/g,' ').replace(/\s+/g,' ').trim();
    const raw=String(value??'').normalize('NFKC').trim();
    const denied=/^\s*(?:it is not true that|it is false that|it is incorrect that)\b|(?:^|[.;\n]\s*)(?:(?:this|that|the (?:above|answer))\s+is\s+)?(?:wrong|incorrect|false)\s*[.!]?\s*$|\bis\s+(?:wrong|incorrect|false)\s*[.!]?$/i.test(raw);
    const parts=raw.split(/[;\n]+|(?<=[.!?])\s+/).map(canon).filter(Boolean);
    const exact=(q.answer.accepted||[]).some(v=>canon(v)===canon(raw));
    const pointResults=cfg.map(p=>!denied&&(exact||parts.some(c=>p.yes.some(v=>canon(v)===c)))&&!parts.includes(canon(p.no)));
    return {...qa29Result(pointResults.filter(Boolean).length,pointResults.length),pointResults};
  }
  const reviewedCreusaProse={"creusa-1-04":{"p":[["The city was on fire","There were fires","Fire","The burning city"],["It was dark","Darkness","They could not see clearly"],["There was confusion","Confusion","There was chaos"]],"bad":["There were no fires","It was daylight","There was no confusion"],"full":["The fire and darkness made it hard to stay together","The darkness and confusion made it easy to become separated","They were separated because of the fire and confusion","It was dark and chaotic","Fire and confusion","Fire and darkness","Darkness and confusion"]},"creusa-1-10":{"p":[["He carried his elderly father","He helped Anchises escape","He carried his father on his shoulders"],["He is responsible for his family","He protects his family","He cares for his father","He is dutiful","He is devoted to his family"]],"bad":["He abandoned his father","He does not care for his family"],"full":["He is responsible because he carried his elderly father to safety","He cares about his father because he carried him out of the city"]},"creusa-2-06":{"p":[["He loved Creusa","He cared about Creusa","He was worried about his wife","He was desperate to find her"],["He risked his life to find her","He returned to the dangerous city to look for her","He searched for Creusa despite the danger"]],"bad":["He did not love Creusa","He refused to look for her"],"full":["He loved her so much that he risked his life by returning to Troy","He was worried about her and went back into the dangerous city to find her"]},"creusa-2-09":{"p":[["He risked his life in the burning city","He faced danger by returning to Troy","He risked his own safety"],["He was devoted to his wife","He cared for his family","He wanted to save Creusa","He loved his wife"]],"bad":["He faced no danger","He did not care about his wife"],"full":["He was brave and devoted to his wife because he risked his life to find her","He risked his life to search for Creusa because he loved her"]},"creusa-3-04":{"p":[["She is a ghost","Her ghost has no physical body","She is no longer a living person"],["She cannot be held","He cannot touch or grasp her","She is insubstantial","She is not solid","She slips through his hands"]],"bad":["She is a living person","He can hold her"],"full":["She is a ghost and cannot be held","Her ghost is not solid and cannot be grasped","She has no physical body so he cannot embrace her"]},"creusa-3-06":{"p":[["She tells him not to surrender to grief","He should not give in to his grief","Do not give in to grief","She tells him not to give in to sorrow","She tells him not to be overcome by sadness"],["He must continue his journey","He should move on","He must carry on","She tells him to continue his journey"]],"bad":["She tells him to surrender to grief","She tells him not to continue his journey"],"full":["She tells him not to give in to grief and to carry on with his journey","He should not be overcome by sorrow but should continue his journey"]},"creusa-3-10":{"p":[["He grieves for Creusa","He wants to stay with Creusa","He is upset by the loss of his wife","He loves Creusa"],["He must care for his living family","He must return to his father and son","He must leave her to protect his family","He has a duty to his family"]],"bad":["He does not grieve for Creusa","He should abandon his living family"],"full":["He must choose between his grief for Creusa and his duty to his living family","He loves Creusa but must leave her to look after his father and son"]},"creusa-4-07":{"p":[["The prophecy promises a new life in Italy","He has hope for the future","He is promised a kingdom and a new life"],["He grieves over losing Creusa","He has lost his wife","He suffers the loss of Creusa"]],"bad":["There is no promise of a future","He has not lost Creusa"],"full":["His grief over losing Creusa contrasts with hope for a new life in Italy","The hope of a new kingdom contrasts with the sorrow of losing his wife"]},"creusa-4-09":{"p":[["His life in Troy ends with the loss of Creusa","The destruction of Troy ends his old life","He must leave Troy and Creusa behind"],["The prophecy directs him towards a future in Italy","He is destined to travel to Italy","The prophecy gives him hope for a new life in Hesperia"]],"bad":["He stays in Troy with Creusa","The prophecy tells him to remain in Troy"],"full":["It marks the end of his life in Troy and the start of his journey towards Italy","He loses Creusa and leaves Troy but the prophecy points him towards a new life in Italy"]}};
  function qaCreusaProse(q,value){
    const c=reviewedCreusaProse[q.id];
    const canon=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/[’‘]/g,"'").replace(/[.,!?;:]+/g,' ').replace(/\s+/g,' ').trim();
    const raw=String(value??'').trim();
    const parts=raw.split(/[;\n]+|(?<=[.!?])\s+/).map(canon).filter(Boolean);
    const denied=/^\s*(?:it is not true that|it is false that|it is incorrect that)\b|(?:^|[.;\n]\s*)(?:(?:this|that|the (?:above|answer))\s+is\s+)?(?:wrong|incorrect|false)\s*[.!]?\s*$|\bis\s+(?:wrong|incorrect|false)\s*[.!]?$/i.test(raw);
    if(denied)return qa29Result(0,2);
    if([...(q.answer.accepted||[]),...c.full].some(v=>canon(v)===canon(raw)))return qa29Result(2,2);
    const matched=c.p.filter((forms,i)=>parts.some(p=>forms.some(v=>canon(v)===p))&&!parts.includes(canon(c.bad[i]))).length;
    return qa29Result(Math.min(2,matched),2);
  }
  function qa31Separation(q,value){
    const cfg=reviewedFoundationChem[q.id]||reviewedChromatography[q.id]||reviewedSeparation[q.id];
    const canon=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/[’‘]/g,"'").replace(/[.,!?;:]+/g,' ').replace(/[-–—]/g,' ').replace(/\s+/g,' ').trim();
    const raw=String(value??'').normalize('NFKC').replace(/[’‘]/g,"'").trim();
    const clean=canon(raw);
    const parts=raw.split(/[;\n]+|(?<=[.!?])\s+/).map(canon).filter(Boolean);
    const denied=/(?:^|[.;]\s*)(?:this|that|the (?:above|answer))\s+is\s+(?:wrong|incorrect|false)\b|\bis\s+(?:wrong|incorrect|false)\s*[.!]?$/i.test(raw);
    const exactModel=(q.answer.accepted||[]).some(v=>canon(v)===clean);
    const pointResults=cfg.map(p=>!denied&&(exactModel||parts.some(c=>p.yes.some(v=>canon(v)===c)))&&!parts.includes(canon(p.no)));
    const matched=pointResults.filter(Boolean).length;
    return {...qa29Result(matched,pointResults.length),pointResults};
  }

  mark=function(q,value){
    if(reviewedCreusaProse[q.id])return qaCreusaProse(q,value);
    if(reviewedConductionPhysics[q.id]||reviewedParticlePhysics[q.id])return qaParticlePhysics(q,value);
    if(q.id==='chem-aqa-20260930-071')return qaFoundationRf(q,value);
    if(reviewedFoundationChem[q.id]||reviewedChromatography[q.id]||reviewedSeparation[q.id])return qa31Separation(q,value);
    if(reviewedPeriodic[q.id])return qa30Periodic(q,value);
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
