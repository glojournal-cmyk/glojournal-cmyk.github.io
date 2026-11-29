/* Original AQA-style Biology rubrics: one mark per distinct point.
   School short answers also accept a narrow equivalent form: one article,
   membrane synonyms, unit spacing, and magnification layout. */
(function(){
  const previous=mark;
  function biologySchoolCanon(s){
    let t=String(s||'').normalize('NFKC').trim().toLowerCase()
      .replace(/[’‘]/g,"'")
      .replace(/[μµΜ]/g,'u')
      .replace(/×/g,'x')
      .replace(/\bmicrometers\b/g,'micrometres')
      .replace(/\bmillimeters\b/g,'millimetres')
      .replace(/\bnanometers\b/g,'nanometres')
      .replace(/\s+/g,' ')
      .replace(/[.!?]+$/,'');
    t=t.replace(/\b(?:cell[\s-]*surface|plasma)\s+membranes?\b/g,'cell membrane');
    t=t.replace(/^(?:it is|it's|they are|this is|that is)\s+/,'');
    t=t.replace(/^(?:a|an|the)\s+/,'');
    t=t.replace(/^\.(\d)/,'0.$1');
    t=t.replace(/(\d)\s*(um|mm|cm|nm)\b/g,'$1 $2');
    t=t.replace(/\s+/g,' ').trim();
    const trailing=t.match(/^(\d+(?:\.\d+)?)\s*x$/);
    const leading=t.match(/^x\s*(\d+(?:\.\d+)?)$/);
    if(trailing)t='x'+trailing[1];
    else if(leading)t='x'+leading[1];
    return t;
  }
  // Only bio-school exact answers. Do not treat extra organelles or a bare
  // shorter word ("plant", "electron") as the accepted phrase.
  function biologySchoolEquivalent(q,value){
    const response=biologySchoolCanon(value);
    if(!response)return false;
    const accepted=(q.answer?.accepted||[]).map(biologySchoolCanon).filter(Boolean);
    if(accepted.includes(response))return true;
    if(/\b(?:not|never|isn't|cannot|can't)\b/.test(response)&&!/^not all\b/.test(response))return false;
    if(accepted.some(a=>response===a+' cell'||response===a+' cells'))return true;
    if(accepted.some(a=>/(?:cell|disc|disk)$/.test(a)&&response===a+'s'))return true;
    if(accepted.includes('not all')&&/^(?:not all|not all bacteria|not all bacterial cells?|not all of them)$/.test(response))return true;
    const prefix=/^(?:its|the|main|circular)\s+/;
    for(const answer of accepted){
      let rest=answer,guard=0,stripped=false;
      while(prefix.test(rest)&&guard++<6){rest=rest.replace(prefix,'');stripped=true;}
      if(stripped&&rest===response&&rest.length>=2)return true;
    }
    return false;
  }

  function reviewedBioCalculation(q,value){
    const ex={'⁰':'0','¹':'1','²':'2','³':'3','⁴':'4','⁵':'5','⁶':'6','⁷':'7','⁸':'8','⁹':'9','⁻':'-','⁺':'+'};
    const s=String(value??'').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+/g,x=>'^'+[...x].map(c=>ex[c]).join('')).normalize('NFKC')
      .replace(/[μµΜ]/g,'u').replace(/[−–]/g,'-').replace(/[’‘]/g,"'")
      .replace(/\bmicromet(?:re|er)s?\b/gi,'um').replace(/\bmillimet(?:re|er)s?\b/gi,'mm')
      .replace(/\bnanomet(?:re|er)s?\b/gi,'nm').replace(/\bmet(?:re|er)s?\b/gi,'m')
      .replace(/\b(?:divided by|over)\b/gi,'/').replace(/÷/g,'/').replace(/\b(?:times|multiplied by)\b/gi,'×')
      .replace(/\bto the power(?: of)?\s*/gi,'^').replace(/(?<=\d),(?=\d{3}\b)/g,'');
    const clauses=s.split(/;\s*|\n+|(?<=[.!?])\s+/).filter(c=>c.trim()&&!/\b(?:wrong|incorrect|false|not|never|isn't|cannot|can't)\b/i.test(c));
    const text=clauses.join('\n');
    const boundary='(?<![\\d.\\-+])',end='(?!\\d|\\.\\d)';
    const quantity=(n,unit,allowDivision=false)=>new RegExp(boundary+'(?:'+n+')'+end+'\\s*(?:'+unit+')(?![\\w/^]|\\s*(?:\\^|'+(allowDivision?'a^':'/')+'|squared|cubed))','i').test(text);
    const expr=v=>new RegExp(boundary+'(?:'+v+')'+end,'i').test(text);
    const finalMag=()=>clauses.some(c=>/(?:^|[=:]\s*|\b(?:is|equals)\s+)(?:[x×]\s*)?400(?:\s*[x×]|\s*fold)?[.!]?\s*$/i.test(c.trim()));
    const count=()=>clauses.some(c=>/(?:^|[=:]\s*|\b(?:is|equals)\s+)12800(?:\s*(?:bacteria|cells?))?[.!]?\s*$/i.test(c.trim()));
    const rules={
      '006':()=>[quantity('2(?:\\.0+)?','um'),quantity('2(?:\\.0+)?\\s*[x×*]\\s*10\\s*\\^\\s*-6|2(?:\\.0+)?e-6','m')],
      '053':()=>[quantity('12000|1\\.2\\s*[x×*]\\s*10\\s*\\^\\s*4','um',true)||quantity('0\\.03(?:0+)?','mm',true),finalMag()],
      '056':()=>[expr('(?:5\\.4\\s*(?:mm)?|5400\\s*(?:um)?)\\s*/\\s*450')||/image size\s*\/\s*magnification/i.test(text),quantity('0\\.012(?:0+)?','mm')||quantity('5400|5\\.4\\s*[x×*]\\s*10\\s*\\^\\s*3','um',true),quantity('12(?:\\.0+)?','um')],
      '057':()=>[quantity('0\\.4(?:0+)?','mm',true)||quantity('400(?:\\.0+)?','um',true),expr('(?:0\\.4(?:0+)?\\s*(?:mm)?|400\\s*(?:um)?)\\s*/\\s*10')||quantity('0\\.04(?:0+)?','mm'),quantity('40(?:\\.0+)?','um')],
      '068':()=>[expr('180\\s*/\\s*30|3\\s*(?:hours?|h)?\\s*/\\s*0?\\.5')||/\b6\s*(?:doublings?|rounds?|×)\b/i.test(text),expr('200\\s*[x×*]\\s*(?:2\\s*\\^\\s*6|64)|2\\s*\\^\\s*6\\s*[x×*]\\s*200'),count()],
      '070':()=>[quantity('6(?:\\.0+)?','mm')||quantity('0\\.6(?:0+)?','cm'),expr('3\\.142\\s*[x×*]\\s*(?:6\\s*\\^\\s*2|6\\s*[x×*]\\s*6|36)')||/(?:pi|π)\s*(?:[x×*]\s*)?r\s*(?:\^\s*2|squared)\b/i.test(text),quantity('113\\.1(?:0+)?','mm\\s*(?:\\^\\s*2|2|squared)')],
      '076':()=>[quantity('0?\\.8(?:0+)?|8\\s*[x×*]\\s*10\\s*\\^\\s*-1','um'),quantity('0?\\.0008(?:0+)?|8\\s*[x×*]\\s*10\\s*\\^\\s*-4','mm')],
      '078':()=>[quantity('5000|5\\s*[x×*]\\s*10\\s*\\^\\s*3','nm'),quantity('5(?:\\.0+)?\\s*[x×*]\\s*10\\s*\\^\\s*-6|5(?:\\.0+)?e-6','m')],
      '127':()=>[expr('(?:9\\s*(?:mm)?|9000\\s*(?:um)?)\\s*/\\s*300'),quantity('0?\\.03(?:0+)?|3\\s*[x×*]\\s*10\\s*\\^\\s*-2','mm'),quantity('30(?:\\.0+)?','um')],
      '132':()=>[quantity('0?\\.002(?:0+)?|2\\s*[x×*]\\s*10\\s*\\^\\s*-3','mm'),quantity('2(?:\\.0+)?','um'),quantity('2000|2\\s*[x×*]\\s*10\\s*\\^\\s*3','nm')]
    };
    const pointResults=rules[q.id.slice(-3)](),matched=pointResults.filter(Boolean).length,total=pointResults.length,credit=matched/total;
    return {credit,status:credit===1?'Correct':credit>0?'Partly correct':'Incorrect',matched,total,pointResults,pointLabels:q.answer.points.map(p=>p.label)};
  }

  // Scoped, reviewed responses for legacy school Biology keyword items.
  const reviewedBioSchoolKeywords={"bio-school-20260927-011":{"good":["Its rigid cellulose wall resists changes in shape","The cellulose cell wall is rigid","The cell wall is rigid","The rigid cell wall supports the cell","The stiff cell wall maintains the cell's shape","Cellulose makes the wall strong and rigid","The strong cellulose wall prevents the cell from losing its shape","The wall resists deformation because it is rigid","The rigidity of the cellulose wall provides structural support","It is rigid and maintains the cell's shape"],"bad":["The wall is flexible and cannot support the cell","The cellulose wall is not rigid","Cellulose","It supports the cell","The cell wall is rigid but this does not support the cell","The cell wall has no strength"]},"bio-school-20260927-022":{"good":["Magnification makes the image bigger but does not increase resolution","Enlarging the image does not improve its resolution","Magnification increases size not resolution","Magnification does not increase resolution","It increases magnification but not resolution","The resolution remains the same","The image gets larger but no additional detail is resolved","Enlargement cannot resolve two points that were not resolved in the original image","Magnification alone does not improve resolution","It makes the blurred image bigger without revealing more detail","The original image lacks the resolution to distinguish fine detail","It makes the existing blur larger"],"bad":["Magnification improves resolution","Increasing magnification always reveals more detail","Magnification and resolution are the same","Resolution increases whenever the image gets bigger","The microscope image has no magnification","Magnification"]},"bio-school-20260927-032":{"good":["To estimate the actual size of the cell","To find the actual size of the cell","To show the real size of the specimen","So the actual size can be calculated","To calculate actual size from image size","It allows the actual size of the specimen to be worked out","To determine how big the cell really is","It allows the reader to measure the actual size of structures","To convert drawing size to actual size","To relate the drawing size to the real size of the cell"],"bad":["To make the drawing larger","To show how large the drawing is","The scale does not tell us the actual size","To make the drawing more colourful","Magnification","To increase resolution"]},"bio-school-20260927-043":{"good":["To release energy for active transport of sugars","Aerobic respiration releases energy for active transport","They produce ATP for active transport","Mitochondria release energy by respiration for loading sucrose into the phloem","ATP is needed for active loading of sucrose","Respiration supplies energy for active transport of sucrose","They provide ATP for active transport of sugars into sieve tubes","They release energy for active transport","The companion cells need energy to actively transport sugars","They supply ATP for phloem loading","They need ATP for active transport"],"bad":["Mitochondria carry out active transport without energy","Sugars are loaded by active transport without ATP","Mitochondria are the site of photosynthesis","They release energy for osmosis","Active transport does not require energy","They need energy","They perform respiration"]}};
  function markBioSchoolKeywords(q,value){
    const c=reviewedBioSchoolKeywords[q.id];
    const canon=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/[’‘]/g,"'").replace(/[.,!?;:]+/g,' ').replace(/[-–—]/g,' ').replace(/\s+/g,' ').trim();
    const raw=canon(value);
    const ok=[...(q.answer.accepted||[]),...c.good].some(v=>canon(v)===raw);
    return {credit:ok?1:0,status:ok?'Correct':'Incorrect',matched:ok?1:0,total:1};
  }

  // Reject explicit repudiation of a complete stored answer, not scientific
  // negatives or independently creditable partial ideas.
  function deniesBiologyModel(q,value){
    const canon=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/[’‘]/g,"'").replace(/\s+/g,' ').trim().replace(/[.!?;:]+$/,'').trim();
    const raw=canon(value);
    const models=[q.modelAnswer,...(q.answer?.accepted||[])].filter(v=>typeof v==='string'&&v.trim()).map(canon);
    if(models.includes(raw))return false;
    const prefix=raw.match(/^(?:it is (?:not true|false|incorrect) that|not)\s+(.+)$/);
    const suffix=raw.match(/^(.+?)\s+(?:(?:this|that|the above|the answer|this answer|my answer|the entire answer)\s+)?(?:is|was)\s+(?:wrong|incorrect|false)$/);
    return [prefix?.[1],suffix?.[1]].some(v=>v&&models.includes(canon(v)));
  }
  mark=function(q,value){
    if(q.answer?.mode==='biology_rubric'){
    if(deniesBiologyModel(q,value)){
      const points=q.answer?.points||[];
      return {credit:0,status:'Incorrect',matched:0,total:points.length,pointResults:points.map(()=>false),pointLabels:points.map(p=>p.label)};
    }
      // Preserve line boundaries and operators; normalise horizontal spacing.
      value=String(value??'').replace(/[^\S\r\n]+/g,' ').trim();
    }
    if(reviewedBioSchoolKeywords[q.id])return markBioSchoolKeywords(q,value);

    // Two audited cell-structure rubrics: bind the DNA statement to the
    // plasmids, and do not count structures explicitly described as absent.
    if(q.id==='bio-cell-20261003-002'){
      const clauses=String(value??'').normalize('NFKC').split(/[\n;.]|\bbut\b/i).filter(c=>c.trim()&&!/\b(?:not|never|wrong|incorrect|false|cannot|can't|isn't|aren't|no|without)\b/i.test(c));
      const text=clauses.join('. ');
      const named=clauses.some(c=>/^\s*plasmids?\s*$/i.test(c)||/\b(?:small\s+)?(?:rings|loops)\s+(?:are|are called|are known as)\s+plasmids?\b/i.test(c)||/\bplasmids?\s+(?:contain|carry|hold|are|consist)\b/i.test(c));
      const material=/\bplasmids?\s+(?:(?:and\s+)?(?:contain|carry|hold|consist of|are made of)|are\s+(?:small\s+)?(?:rings|loops)\s+(?:of|containing))\s+(?:the\s+)?(?:DNA|genetic material|genes)\b/i.test(text)||/\bplasmids?\s*[.;]\s*they\s+(?:contain|carry|hold)\s+(?:DNA|genetic material|genes)\b/i.test(text)||/\b(?:DNA|genetic material|genes)\s+(?:is|are)\s+(?:contained\s+)?(?:in|within)\s+(?:the\s+)?plasmids?\b/i.test(text);
      const pointResults=[named,material],matched=pointResults.filter(Boolean).length;
      return {credit:matched/2,status:matched===2?'Correct':matched?'Partly correct':'Incorrect',matched,total:2,pointResults};
    }
    if(q.id==='bio-cell-20261114-077'){
      const clauses=String(value??'').normalize('NFKC').split(/[.;\n]|\bbut\b/i).filter(c=>c.trim());
      const terms=[/\b(?:cell(?:-surface| surface)?|plasma) membranes?\b/i,/\bcytoplasm\b/i,/\bribosomes?\b/i,/\b(?:DNA|genetic material)\b/i];
      const neg=/\b(?:no|not|never|without|lack|lacks|missing|absent|wrong|incorrect|false|don't|doesn't|cannot|can't)\b/i;
      const hits=terms.filter(term=>clauses.some(c=>term.test(c)&&!neg.test(c))&&!clauses.some(c=>term.test(c)&&neg.test(c)));
      const matched=Math.min(2,hits.length),pointResults=[matched>=1,matched>=2];
      return {credit:matched/2,status:matched===2?'Correct':matched?'Partly correct':'Incorrect',matched,total:2,pointResults};
    }

    if(/^bio-cell-(?:20261003-(?:006|053|056|057|068|070)|20261114-(?:076|078|127|132))$/.test(q.id))return reviewedBioCalculation(q,value);
    if(String(q.id||'').startsWith('bio-school-')&&q.answer?.mode==='exact_or_equivalent'){
      const base=previous(q,value);
      if((base?.credit||0)>=0.999)return base;
      if(biologySchoolEquivalent(q,value))return {credit:1,status:'Correct',matched:1,total:1};
      return base;
    }
    if(q.answer?.mode!=='biology_rubric')return previous(q,value);
    const qa29Numeric=/^bio-cell-(?:20261003-(?:006|053|056|057|068|070)|20261114-(?:076|078|127|132))$/.test(q.id);
    const raw=String(value||'');
    const exponentMap={'⁰':'0','¹':'1','²':'2','³':'3','⁴':'4','⁵':'5','⁶':'6','⁷':'7','⁸':'8','⁹':'9','⁻':'-','⁺':'+'};
    const response=(qa29Numeric?raw.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+/g,m=>'^'+[...m].map(x=>exponentMap[x]).join('')):raw).normalize('NFKC').replace(/[μµΜ]/g,'u').replace(/[−–]/g,'-');
    // Expand only explicit lists of absent RBC structures. Never infer absence
    // from an unqualified list, nor propagate it across a positive statement.
    const poolResponse=q.id==='bio-cell-20261003-024'?response.replace(/\b(?:no|without|lacks?|(?:does not|doesn't|do not|don't)\s+(?:have|contain))\s+((?:(?:a|an|any)\s+)?(?:cell walls?|plasmids?|mitochondria|ribosomes?|chloroplasts?|(?:permanent\s+)?vacuoles?))((?:\s*(?:,\s*(?:and\s+|or\s+|nor\s+)?|\band\s+|\bor\s+|\bnor\s+)(?:(?:a|an|any)\s+)?(?:cell walls?|plasmids?|mitochondria|ribosomes?|chloroplasts?|(?:permanent\s+)?vacuoles?))+)/gi,(match,first,rest)=>match+'; no '+rest.split(/\s*(?:,|\band\b|\bor\b|\bnor\b)\s*/i).filter(Boolean).join('; no ')):response;
    const points=q.answer.points||[];
    const clauses=response.split(/[.;\n]|\bbut\b/i).filter(x=>x.trim());
    const pointResults=points.map(point=>{
      if((point.rejectPatterns||[]).some(p=>new RegExp(p,'i').test(response)))return false;
      return (point.patterns||[]).some(pattern=>{
        const re=new RegExp(pattern,'i');
        if(!re.test(response))return false;
        // Negative scientific claims cannot earn a positive structure-function point.
        if(/no\||without|not\)|\(not|\(no/.test(pattern))return true;
        const matching=clauses.filter(c=>re.test(c)).map(c=>c.replace(/\bnot just\b/gi,''));
        if(matching.length)return matching.some(c=>!(/\b(not|never|cannot|can't|doesn't|don't|isn't|aren't)\b/i.test(c)));
        return !/\b(not|never|cannot|can't|doesn't|don't)\b/i.test(response);
      });
    });
    const pointLabels=points.map(p=>(p.variants||[]).find(v=>new RegExp(v.pattern,'i').test(response))?.label||p.label);
    for(const pool of q.answer.distinctPools||[]){
      const hits=pool.options.filter(p=>new RegExp(p.pattern,'i').test(poolResponse)&&!(p.rejectPattern&&new RegExp(p.rejectPattern,'i').test(response))&&(p.allowNegatedComparison===true||!clauses.some(c=>new RegExp(p.pattern,'i').test(c)&&/\b(not|never|cannot|can't|doesn't|don't|isn't)\b/i.test(c))));
      pool.indices.forEach((idx,i)=>{pointResults[idx]=i<hits.length;pointLabels[idx]=hits[i]?.label||pool.missingLabel;});
    }
    const matched=pointResults.filter(Boolean).length,credit=points.length?matched/points.length:0;
    return {credit,status:credit===1?'Correct':credit>0?'Partly correct':'Incorrect',matched,total:points.length,pointResults,pointLabels};
  };
})();
