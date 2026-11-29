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
  // Narrow reviewed mark-point clauses for calculation/mixed rubrics.
  const reviewedCellNumericPoints={"121":[["400","×400","400 times","10 × 40 = 400","10 × 40 = ×400","Total magnification = 10 × 40 = ×400"],["eyepiece × objective","eyepiece magnification × objective magnification","Eyepiece magnification is multiplied by objective magnification","Multiply eyepiece magnification by objective magnification"]],"122":[["15000 µm","15 mm = 15000 µm","15 mm equals 15000 µm","15000 / 25 = 600"],["600","×600","600 times","15000 / 25 = 600","Magnification is 15000 / 25 = ×600"]],"128":[["6000 µm","6 mm = 6000 µm","6 mm equals 6000 micrometres"],["3000","×3000","3000 times","6000 / 2 = 3000","Magnification = 6000 / 2 = ×3000"],["Both sizes must be in the same units","The units must match","Image size and actual size must use the same units when finding a ratio","The units cancel to give a unitless ratio"]],"133":[["4 doublings","four doublings","60 / 15 = 4","There are four doublings in 60 minutes","The population after four doublings is 16 bacteria"],["16","16 bacteria","2^4 = 16","The population after four doublings is 16 bacteria"]],"137":[["5 mm","Radius = 5 mm","The radius is 10 / 2 = 5 mm","10 / 2 = 5 mm"],["78.5 mm²","Area = 78.5 mm²","3.14 × 5² = 78.5 mm²","Area = 3.14 × 5² = 78.5 mm²"]],"139":[["6 doublings","six doublings","120 / 20 = 6","120 / 20 gives six doublings"],["64","factor = 64","2^6 = 64","The factor is 2^6 = 64","64 times"],["3200","3200 bacteria","50 × 64 = 3200","50 × 64 = 3200 bacteria"]],"141":[["X = 9 mm","Disc X has radius 9 mm","X radius = 9 mm","X: 18 / 2 = 9 mm"],["Y = 6 mm","Disc Y has radius 6 mm","Y radius = 6 mm","Y: 12 / 2 = 6 mm"],["Disc X has the larger inhibition zone, so it inhibits growth more in this test","X inhibits growth more because its inhibition zone is larger","X has a larger inhibition zone","Disc X has the larger clear zone"]],"144":[["7 mm","Radius = 7 mm","Radius = 14 / 2 = 7 mm"],["154.0 mm²","154 mm²","Area = 154.0 mm²","Area = 3.142 × 7² = 154.0 mm² to one decimal place","3.142 × 7² = 154.0 mm²"],["Repeat measurements and calculate the mean to reduce random error","Repeats reduce random error","Repeating and averaging reduces random error","Calculate the mean of repeated measurements","Repeats help identify anomalies and calculate a mean"]],"005":[["10","10:1","10 times","20 / 2 = 10","Size ratio = 20 / 2 = 10","The ratio is 10:1"],["one order of magnitude","one order of magnitude larger","1 order of magnitude","1 order of magnitude larger","The animal cell is one order of magnitude larger"]],"010":[["0.3 µm","Q = 0.3 µm","Q is 0.3 micrometres","300 nm = 0.3 µm"],["100","100:1","100 times","P:Q = 100","P:Q = 100:1","30 / 0.3 = 100"],["two orders of magnitude","2 orders of magnitude","two orders of magnitude larger","P is two orders of magnitude larger"]],"058":[["36000 µm","36 mm = 36000 µm","Convert 36 mm to 36000 micrometres","36000 / 18","36000 / 18 = 2000"],["36000 / 18","36 / 0.018","Divide image size by actual size: 36000 / 18","36000 µm / 18 µm","36000 / 18 = 2000"],["2000","×2000","2000 times","Magnification = 2000","Magnification = ×2000","36000 / 18 = 2000"]],"066":[["64","64 bacteria","The population is 64 bacteria","2^6 = 64","2^6 = 64 bacteria"],["sufficient nutrients","enough nutrients","suitable temperature","constant division rate","constant division time","unchanged division time","No bacteria die","Assume sufficient nutrients and a suitable temperature / unchanged division time"]],"069":[["7 doublings","seven doublings","128 = 2^7","128 = 2^7, so seven doublings","2^7 = 128"],["210 minutes","210 min","7 × 30 = 210 minutes","Time = 7 x 30 = 210 minutes"],["3.5 hours","3.5 h","3 hours 30 minutes","210 / 60 = 3.5 hours","Time = 3.5 hours"]],"073":[["10","10:1","10 times","15 / 1.5 = 10","15 / 1.5 = 10, so the size ratio is 10:1"],["one order of magnitude","1 order of magnitude","one order of magnitude larger","The animal cell is one order of magnitude larger"]],"079":[["40","40 times","40:1","48 / 1.2 = 40","Cell A is 40 times as wide as B"],["no nucleus","no membrane-bound nucleus","DNA is not enclosed in a nucleus","A bacterium has genetic material without a membrane-bound nucleus","Genetic material is free in the cytoplasm"],["circular DNA","a circular DNA loop","A bacterium has a main circular loop of DNA","a main circular loop of DNA","DNA forms a circular loop"]],"081":[["2.5 µm","The width is 2.5 micrometres"],["2500 nm","The width is 2500 nanometres"],["2.5 × 10^-6 m","2.5e-6 m","The width is 2.5 × 10^-6 metres"]]};
  function markReviewedCellNumeric(q,value){
    const supers={'⁰':'0','¹':'1','²':'2','³':'3','⁴':'4','⁵':'5','⁶':'6','⁷':'7','⁸':'8','⁹':'9','⁻':'-','⁺':'+'};
    const canon=v=>String(v??'').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+/g,x=>'^'+[...x].map(k=>supers[k]).join('')).normalize('NFKC').toLowerCase().replace(/[μµ]/g,'u').replace(/[−–]/g,'-').replace(/[’‘]/g,"'").replace(/\bmicromet(?:re|er)s?\b/g,'um').replace(/\bmillimet(?:re|er)s?\b/g,'mm').replace(/\bnanomet(?:re|er)s?\b/g,'nm').replace(/\bmet(?:re|er)s?\b/g,'m').replace(/(?<=\d),(?=\d{3}\b)/g,'').replace(/÷/g,'/').replace(/(?<=\d)\s*[x×*]\s*(?=[\d.])/g,' × ').replace(/\s*([=/:^])\s*/g,'$1').replace(/\s+/g,' ').trim().replace(/[.!?]+$/,'').trim();
    const clauses=String(value??'').trim().split(/[;\n]+|(?<=[.!?])\s+/).filter(x=>x.trim());
    const positives=new Set(),denied=new Set();
    for(let i=0;i<clauses.length;i++){
      const clause=canon(clauses[i]),next=canon(clauses[i+1]||'');
      const p=clause.match(/^(?:not|it is (?:not true|false|incorrect) that)\s+(.+)$/);
      const n=clause.match(/^(.+?)\s+(?:is|was)\s+(?:wrong|incorrect|false)$/);
      if(p||n){denied.add(canon((p||n)[1]));continue;}
      if(/^(?:(?:this|that|the above|the answer|this answer)\s+)?(?:is|was)\s+(?:wrong|incorrect|false)$/.test(next)){denied.add(clause);i++;continue;}
      positives.add(clause);
    }
    const forms=reviewedCellNumericPoints[q.id.slice(-3)];
    const pointResults=forms.map((a,i)=>{
      const allowed=new Set([...a,q.answer.points[i].label].map(canon));
      return [...positives].some(x=>allowed.has(x))&&![...denied].some(x=>allowed.has(x));
    });
    const matched=pointResults.filter(Boolean).length,total=pointResults.length;
    return {credit:matched/total,status:matched===total?'Correct':matched?'Partly correct':'Incorrect',matched,total,pointResults,pointLabels:q.answer.points.map(p=>p.label)};
  }
  // Reviewed complete-response alternatives for five Cell Structure explanation rubrics.
  // Each entry records individual mark points, never general keyword expansion.
  const reviewedBioExplanations={"004":[["Bacterial cells possess genetic material. It is located in the cytoplasm.",[true,true]],["Bacteria have genetic material in their cytoplasm.",[true,true]],["Bacterial cells possess genetic material.",[true,false]],["Bacteria have genetic material.",[true,false]],["The genetic material is located in the cytoplasm.",[false,true]],["Bacteria have no genetic material.",[false,false]],["Bacterial DNA is inside a nucleus.",[false,false]]],"013":[["DNA is stored there. It regulates the activities of the cell.",[true,true]],["The nucleus stores DNA and regulates cellular activities.",[true,true]],["DNA is stored there.",[true,false]],["It regulates the activities of the cell.",[false,true]],["It stores genetic material.",[true,false]],["It does not store DNA.",[false,false]],["It stores DNA but does not control cell activities.",[true,false]]],"014":[["The cytoplasm is where metabolic reactions take place. The cell membrane regulates what passes into and out of the cell.",[true,true]],["Chemical reactions occur in the cytoplasm and the membrane regulates the entry and exit of substances.",[true,true]],["The cell membrane regulates what passes into and out of the cell.",[false,true]],["The membrane regulates the entry and exit of substances.",[false,true]],["Metabolic reactions occur in the cytoplasm.",[true,false]],["The membrane lets everything through without regulation.",[false,false]],["No chemical reactions occur in the cytoplasm.",[false,false]]],"017":[["Photosynthesis takes place in chloroplasts. Light energy is absorbed by chlorophyll.",[true,true]],["Chloroplasts carry out photosynthesis and chlorophyll captures light energy.",[true,true]],["Light energy is absorbed by chlorophyll.",[false,true]],["Chlorophyll captures light energy.",[false,true]],["Photosynthesis takes place in chloroplasts.",[true,false]],["Chlorophyll reflects all light energy.",[false,false]],["Chloroplasts carry out respiration and chlorophyll releases light energy.",[false,false]]],"018":[["It is filled with cell sap. It keeps the cell firm by maintaining pressure.",[true,true]],["The vacuole contains cell sap and maintains turgor pressure.",[true,true]],["It keeps the cell firm by maintaining pressure.",[false,true]],["It maintains pressure so the plant cell stays firm.",[false,true]],["It is filled with cell sap.",[true,false]],["It contains pure water only.",[false,false]],["It contains cell sap but does not help support the cell.",[true,false]]]};
  function reviewedBioExplanation(q,value){
    const id=q.id.match(/^bio-cell-20261003-(004|013|014|017|018)$/)?.[1];
    if(!id)return null;
    const canon=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/\s+/g,' ').trim().replace(/[.!?]+$/,'');
    const hit=reviewedBioExplanations[id].find(([v])=>canon(v)===canon(value));
    if(!hit)return null;
    const pointResults=hit[1].slice(),matched=pointResults.filter(Boolean).length,total=q.answer.points.length;
    return {credit:matched/total,status:matched===total?'Correct':matched?'Partly correct':'Incorrect',matched,total,pointResults,pointLabels:q.answer.points.map(p=>p.label)};
  }
  // Reviewed, composable clause alternatives for specialised-cell and microscopy explanations.
  // Match only when every clause has a reviewed meaning. Other responses retain the existing rubric.
  const reviewedBioClausePoints={"020":[[["The cellulose wall keeps the cell rigid","The cell is supported by its wall"],["Energy is released by respiration in mitochondria","Aerobic respiration takes place in mitochondria"],["Sunlight does not reach the root underground","There is insufficient light for photosynthesis"]],["The wall controls all entry into the cell","Mitochondria carry out photosynthesis","Roots receive plenty of sunlight underground"]],"021":[[["Ribosomes are abundant","Lots of ribosomes"],["Mitochondria are abundant","Lots of mitochondria"],["Protein synthesis takes place on ribosomes","Energy for protein production is supplied by mitochondria"]],["Ribosomes release energy","Mitochondria synthesise proteins"]],"022":[[["Entry and exit of substances are regulated by the cell membrane","The membrane regulates what passes in and out"],["Aerobic respiration takes place in mitochondria","Energy is released by respiration in mitochondria"],["Proteins are synthesised on ribosomes","Protein synthesis occurs on ribosomes"]],["The wall regulates entry and exit","Ribosomes release energy","Mitochondria make proteins"]],"023":[[["The cell is supported by its cellulose wall","The cell wall keeps the cell rigid"],["Pressure from the vacuole keeps the cell firm","The vacuole keeps the cell turgid"],["Photosynthesis takes place in the chloroplasts","Photosynthesis occurs inside chloroplasts"]],["The wall carries out photosynthesis","The vacuole destroys chlorophyll","Chloroplasts carry out protein synthesis"]],"025":[[["The flagellum propels the sperm towards the egg","The flagellum allows the sperm to swim"],["Energy for swimming is released by mitochondria","Aerobic respiration in mitochondria supplies energy to propel the sperm"]],["The tail produces energy","Mitochondria propel the sperm directly"]],"026":[[["It provides a greater area of membrane for exchange","It gives the cell a larger surface area"],["More water and mineral ions can enter per unit time","Water and mineral ions are taken up more rapidly"]],["It reduces the surface area","Less water can enter the cell"]],"027":[[["Electrical signals can travel a long distance along the axon","The long axon carries electrical messages over large distances"],["Branches receive signals from several other neurones","The dendrites receive signals from many other neurones"]],["The axon shortens the distance between the brain and muscles","Dendrites stop communication with other cells"]],"028":[[["Aerobic respiration takes place in mitochondria","Energy is released through respiration in mitochondria"],["Contraction requires a supply of energy","Muscle fibres need energy to contract"]],["Mitochondria carry out photosynthesis","Contraction needs no energy"]],"029":[[["The absence of end walls allows water to pass through an uninterrupted tube","Dead cells have no end walls so water can flow freely"],["The walls are reinforced with lignin","Lignin makes the vessel rigid so it does not collapse"]],["The vessels are blocked by solid end walls","Lignin makes the walls weaker"]],"030":[[["Dissolved sugars move through holes in the sieve plates","Sap passes through the holes in sieve plates"],["Energy for translocation is provided by companion cells","Companion cells supply ATP for active loading of sugars"]],["Sieve plates stop all sugar movement","Companion cells prevent energy release"]],"032":[[["A flagellum propels it towards the egg","Its flagellum helps it swim"],["Energy for swimming is released by mitochondria","Respiration in mitochondria provides energy to swim"],["The acrosome contains enzymes that break down the egg's outer coating","The egg's outer layer is digested by acrosomal enzymes"]],["The tail makes proteins","Mitochondria digest the egg","The acrosome releases energy for swimming"]],"033":[[["Mineral ions and water are carried through the plant","It carries mineral ions and water from the roots"],["There are no end walls so water can move continuously","An uninterrupted hollow tube lets water pass freely"],["The vessel walls are reinforced with lignin","Lignin makes the walls rigid"]],["Xylem transports sugars only","Solid end walls prevent water flow","Lignin weakens the walls"]],"034":[[["Sucrose is transported around the plant","It carries sucrose from sources to sinks"],["Sap passes through holes in the sieve plates","Dissolved sugars pass through perforated end walls"],["Energy for translocation is provided by companion cells","Companion cells supply ATP for active sugar loading"]],["Phloem carries only water and mineral ions","Sieve plates block sap movement","Companion cells stop translocation"]],"035":[[["The projection gives a greater surface area","A long projection provides more surface area"],["Water has only a small distance to travel through the thin cell wall","A thin cell wall reduces the distance water must travel"],["Energy for active uptake of mineral ions is released by mitochondria","ATP from mitochondria powers active transport of mineral ions"]],["The extension reduces surface area","A thick wall makes water enter more easily","Mitochondria produce mineral ions"]],"036":[[["Glucose for respiration is obtained by breaking down glycogen","Glycogen can be broken down to provide glucose for respiration"],["The proteins slide past each other so the muscle shortens","Sliding filaments cause the muscle to shorten"],["Energy for contraction is released by mitochondria","Aerobic respiration in mitochondria provides energy for contraction"]],["Glycogen is an enzyme","Protein fibres prevent contraction","Mitochondria make glucose by photosynthesis"]],"037":[[["An unspecialised cell becomes specialised","Cells become specialised through differentiation"],["It becomes suited to its role","The cell becomes suited to its particular role"]],["Differentiation means increasing cell number","The cell loses all its functions"]],"040":[[["Each type of cell is suited to its own role","There is a division of labour between specialised cells"],["Organs can perform their roles efficiently","Tissues can carry out their roles efficiently"]],["All cells perform exactly the same role","Specialised cells prevent organs from working"]],"042":[[["An unspecialised cell becomes suited to a particular role","Cells become specialised to perform their own role"],["The types and numbers of organelles can alter","The cell changes its internal structures"]],["Differentiation only means growing larger","All organelles remain identical"]],"045":[[["Differentiation","The process is cell differentiation"],["An elongated axon forms","It gains an elongated axon"],["Electrical messages can travel over large distances","Electrical signals can be carried over large distances"]],["The process is fertilisation","The axon disappears","Signals can no longer travel"]],"049":[[["Magnification is the ratio of image size to actual size","Image size divided by actual size"],["Resolution is the minimum distance at which two points can be distinguished","Resolution is the ability to tell two nearby objects apart"]],["Magnification is the number of cells in the image","Resolution is how large the image appears"]],"050":[[["An electron microscope can enlarge the image more","It can produce a more highly magnified image"],["It can distinguish points that are closer together","It reveals smaller details because its resolving power is greater"]],["An electron microscope has lower magnification","Its resolving power is lower"]]};
  // Further individually reviewed Cell Structure explanation clauses.
  const reviewedBioFurtherPoints={"003":[[["Plasma membrane","Cell surface membrane"],["Cytoplasm","Cytoplasmic contents"]],["Cell wall","Chloroplasts"]],"008":[[["The chromosome is a single circular molecule of DNA","There is one main ring of DNA"],["The chromosome is free in the cytoplasm rather than inside a nucleus","The genetic material has no surrounding nuclear membrane"],["There may be extra small circular DNA molecules known as plasmids","Plasmids may be present as additional DNA rings"]],["The main chromosome is enclosed in a nucleus","Plasmids are made of protein"]],"009":[[["A prokaryote","A prokaryotic cell"],["Its DNA is free in the cytoplasm instead of being enclosed by a nucleus","There is no membrane-bound nucleus"],["A bacterium such as E coli","Escherichia coli"]],["It is a eukaryote","Its DNA is enclosed in a nucleus","A typical animal cell"]],"011":[[["A nuclear membrane is absent","There is no true nucleus"],["The main chromosome lies free in the cytoplasm","The circular chromosome is located in the cytoplasm"],["There are additional small DNA rings called plasmids","Separate plasmids are present in the cytoplasm"]],["The chromosome is surrounded by a nuclear membrane","The small rings are mitochondria"]],"012":[[["Cellulose is present in plant cell walls","The plant wall is made of cellulose"],["Bacterial cell walls are typically made of peptidoglycan rather than cellulose","The bacterial wall contains peptidoglycan instead of cellulose"],["The walls give the cells mechanical support","Both walls help maintain cell shape"]],["Plant walls are made of chitin","All bacterial walls are made of cellulose","Cell walls synthesise proteins"]],"015":[[["Mitochondria","Aerobic respiration occurs in mitochondria"],["Ribosomes","Proteins are synthesised on ribosomes"]],["Chloroplasts","Nucleus"]],"016":[[["Cellulose","It is made of cellulose"],["It keeps the cell rigid","It provides structural support"]],["Chitin","It produces ATP"]],"038":[[["Most animal cells specialise during early development","Most animal cells become specialised early in life"],["Many plant cells can continue to specialise throughout their lives","Many plant cells can differentiate even in mature plants"]],["Most animal cells specialise only in old age","All plant cells lose the ability to differentiate"]],"039":[[["Mending injured tissues","Healing damaged tissues"],["Replacing cells that have died","Renewing worn-out cells"]],["Producing gametes by meiosis","Increasing the size of existing cells without division"]],"041":[[["Cell differentiation","The cell is differentiating"],["Energy for contraction is released by mitochondria","ATP supplied by respiration in mitochondria powers contraction"]],["Fertilisation","Mitochondria carry out photosynthesis"]],"043":[[["An unspecialised cell becomes specialised","Cells develop into specialised types"],["The types and numbers of organelles change","Internal cell structures are altered"],["The changes make the cell suited to its role","The structures allow the cell to do its specific job"]],["All cells become identical","Organelles never change","The cell loses all ability to function"]],"044":[[["Most animal cells specialise during early development","Most animal cells become specialised early in life"],["Many plant cells can continue to specialise throughout their lives","Many plant cells retain the ability to differentiate in adulthood"],["Division heals damaged tissues and renews worn-out cells","New cells replace dead cells and repair injuries"]],["Most animal cells differentiate only in old age","All plant cells lose differentiation ability","Mature animal cells divide only to produce gametes"]],"046":[[["The cell undergoes differentiation","The cell becomes specialised"],["A long projection grows from the cell","The cell forms an elongated root hair"],["The larger surface area enables more water and minerals to be absorbed","The projection gives more surface area for uptake"]],["The cell undergoes fertilisation","The root hair disappears","The projection reduces absorption"]],"047":[[["Mitosis provides new cells to mend damaged tissue","New cells are produced by division to heal the wound"],["Cells specialise to perform their own roles","Differentiation makes cells suited to specific functions"],["Division increases the number of cells whereas differentiation alters their specialisation","Division changes how many cells there are while differentiation changes what kind of cell they are"]],["Division only increases the size of each cell","Differentiation produces identical unspecialised cells","Differentiation and division are exactly the same process"]],"048":[[["Many plant cells can still specialise in mature plants","Many plant cells retain the ability to differentiate for life"],["Most animal cells specialise during early development","Most animal cells differentiate early in life"],["Differentiation makes cells suited to particular functions","Differentiation changes the type and role of a cell"]],["All plant cells lose the ability to differentiate","Most animal cells differentiate late in life","Differentiation only increases cell number"]],"051":[[["The stain makes cell structures stand out against the background","Staining makes the different structures easier to distinguish"],["Tilting the coverslip prevents air becoming trapped underneath","Lowering one edge first minimises trapped air bubbles"]],["Stain increases magnification","Tilting the coverslip traps more air"]],"052":[[["Low power shows more of the slide so the object is easier to locate","A wider visible area at low power helps find the specimen"],["Fine adjustment reduces the risk of the objective hitting the slide","Small focusing movements prevent the lens crashing into the slide"]],["Low power gives the smallest field of view","Use coarse focus to push the lens into the slide"]],"054":[[["Use continuous single outlines and leave them unshaded","Draw each outline with one clear line and no shading"],["Draw straight label lines that do not intersect","Use a ruler for label lines and keep them from crossing"]],["Use sketchy shaded outlines","Draw curved crossing label lines"]],"055":[[["Transfer a single layer of onion epidermis onto a microscope slide","Lay a thin piece of onion epidermis flat on the slide"],["Apply iodine solution","Stain the tissue with iodine"],["Tilt the coverslip before lowering it to minimise trapped air","Lower one edge of the coverslip first so air is not trapped"]],["Use a thick chunk of onion tissue","Do not stain the specimen","Drop the coverslip flat to trap bubbles"]],"060":[[["The actual dimensions of a cell can be worked out","It provides a way to calculate the true cell size"],["The scale bar is enlarged or reduced in proportion to the image","The scale bar resizes along with the image"],["The printed magnification is no longer correct after enlargement","The magnification label becomes inaccurate when the image changes size"]],["The actual cell size cannot be calculated","A scale bar always stays the same printed length","The magnification label remains correct however the image is resized"]],"061":[[["Sterilising destroys microbes already present","Unwanted microbes are killed by sterilisation"],["It stops other microorganisms entering and growing in the culture","It prevents unwanted organisms contaminating the culture"]],["Sterilisation provides nutrients for bacteria","It deliberately introduces other microbes"]],"062":[[["Heating the loop in a flame destroys contaminating microbes","The flame kills microorganisms on the loop"],["The cooled loop will not kill the bacteria being transferred","Cooling protects the intended bacteria from heat damage"]],["Flaming adds bacteria to the loop","The loop should remain hot to kill the intended culture"]],"063":[[["25°C","25 degrees Celsius"],["This reduces the chance of culturing pathogens that infect humans","A lower temperature makes growth of harmful human pathogens less likely"]],["37°C","It encourages human pathogens to grow"]],"064":[[["Water droplets from condensation cannot fall onto the agar","Inversion keeps condensation off the agar surface"],["Colonies are less likely to spread into one another","It keeps separate colonies from mixing"]],["It causes condensation to drip onto the agar","It makes colonies mix together"]],"065":[[["The tape holds the lid in place and reduces contamination","It secures the lid"],["Air can enter through the gaps so anaerobic conditions are less likely","Oxygen can enter through the unsealed gaps"]],["Tape makes the culture sterile","The gaps exclude all oxygen"]],"067":[[["Clean the work surface with disinfectant","Disinfect the working area"],["Flame the inoculating loop to sterilise it","Use a sterile inoculating loop"],["Lift the lid as little as possible for a short time","Keep the plate open only briefly and minimally"]],["Leave the work surface dirty","Use a contaminated loop","Leave the plate fully open"]]};
  function reviewedBioClauses(q,value){
    const id=q.id.match(/^bio-cell-20261003-(\d{3})$/)?.[1], entry=reviewedBioFurtherPoints[id]||reviewedBioClausePoints[id];
    if(!entry)return null;
    const canon=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/[’‘]/g,"'").replace(/\s+/g,' ').trim().replace(/[.!?]+$/,'').trim();
    const clauses=String(value??'').split(/[;\n]+|(?<=[.!?])\s+/).map(canon).filter(Boolean);
    if(!clauses.length)return null;
    const [forms,wrong]=entry, negatives=new Set(wrong.map(canon));
    const sets=forms.map(a=>new Set(a.map(canon)));
    if(!clauses.every(c=>sets.some(s=>s.has(c))||negatives.has(c)))return null;
    // A mixed misconception is not treated as independently reviewed; retain original marking.
    if(clauses.some(c=>negatives.has(c))&&clauses.some(c=>sets.some(s=>s.has(c))))return null;
    const pointResults=sets.map(s=>clauses.some(c=>s.has(c))),matched=pointResults.filter(Boolean).length,total=q.answer.points.length;
    return {credit:matched/total,status:matched===total?'Correct':matched?'Partly correct':'Incorrect',matched,total,pointResults,pointLabels:q.answer.points.map(p=>p.label)};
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
    if(q.answer?.mode==='biology_rubric'){const reviewed=reviewedBioExplanation(q,value);if(reviewed)return reviewed;}
    if(q.answer?.mode==='biology_rubric'){const reviewed=reviewedBioClauses(q,value);if(reviewed)return reviewed;}
    if(reviewedBioSchoolKeywords[q.id])return markBioSchoolKeywords(q,value);

    // Two audited cell-structure rubrics: bind the DNA statement to the
    // plasmids, and do not count structures explicitly described as absent.
    if(/^bio-cell-(?:20261003-(?:005|010|058|066|069)|20261114-(?:073|079|081|121|122|128|133|137|139|141|144))$/.test(q.id))return markReviewedCellNumeric(q,value);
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
