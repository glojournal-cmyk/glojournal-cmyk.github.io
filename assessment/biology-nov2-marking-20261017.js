/* Shared, bank-scoped marking. Existing assessment rubrics remain unchanged. */
(() => {
  const normalize=value=>String(value??'').normalize('NFKC').toLowerCase().replace(/[μµ]/g,'u').replace(/[−–]/g,'-').replace(/[’‘]/g,"'").replace(/\s+/g,' ').trim();
  const test=(pattern,text)=>new RegExp(pattern,'i').test(text);

  // Exact spellings and real grammatical variants, never fuzzy edit-distance matching.
  const KEYWORD_WORDS = new Set(('no not never cannot can t doesn doesn’t don isn aren without prevents preventing avoid avoids avoiding prevent prevents provides provide providing supplies supply supplying selectively permeable entry exit absorbs absorb absorbed absorbing absorption active activities activity allows allow allowing angle angled atp aerobic axon axons bacteria bacterial bacterium beat beats beating biconcave bind binds binding blood branch branches branched bubble bubbles capillaries capillary carries carry carrying cell cells cellulose central change changes changing chloroplast chloroplasts chromosome chromosomes clear clearer close closer coat coats collapse collapsing companion connect connects connected connecting connection connections contraction contractions contract contracts contracting control controls controlling controlled cover coverslip coverslips cytoplasm dark dead deform deforms deformation diameter diffusion diffuse diffuses diffusing digest digests digestion diploid direction directions distinguish distinguishes distinguishing dna electrical electricity elongate elongated end ends energy enter enters entering enzyme enzymes epidermis epidermal extra fast faster fertilise fertilises fertilisation fertilize fertilizes fertilization filament filaments flagellum flagella flexible flexibility flow flows flowing focus focusing focussing forceps function functions genetic gently glass goblet haemoglobin hemoglobin hair hairs haploid high higher hollow hold holds holding impulse impulses improve improves improved increase increases increased increasing insulate insulates insulated insulating insulation iodine ion ions label labels labelled labeled large larger length lengths light lignin line lines living locate locates locating long longer low lower lowering magnification magnify magnifies magnifying membrane membranes methylene microscope microscopes mineral minerals mitochondria mitochondrion movement movements move moves moving mucus myelin myelinated myosin narrow needle nerve nerves neurone neurones neuron neurons nucleus nuclei objective objectives observed observe observes observing onion onions organ organs osmosis out outline outlines overlap overlapping overlaps oxygen particle particles pathogen pathogens peel peels peeled peeling pencil permanent phloem photosynthesis photosynthesise photosynthesises photosynthesize photosynthesizes photosynthetic plate plates pore pores power prevent prevents preventing projection projections propel propels propelling protein proteins quick quicker rapid rapidly red reduce reduces reduced reducing regulate regulates regulating release releases released releasing reinforce reinforces resolution resolving resolved respiration restores restore restoring ribosome ribosomes rigid rigidity root roots room safe safely safety secrete secretes secreting secretion see seen separate separated separation shade shaded shading shape shapes shorten shortens shortening short shorter signal signals single sieve skeletal skeleton skin slide slides sliding small smaller smooth source sources space spaces specimen specimens speed speeds speeding stain stains staining stage stages straight strengthen strengthens strengthening strength structure structures substance substances sucrose sugar sugars support supports supporting surface surfaces swim swims swimming tail tails thin thinner throat tissue tissues title titles translocation transmit transmits transmitting transmitted transmission transport transports transporting tube tubes underlined underline underground uncrossed unshaded uptake upwards upward vacuole vacuoles vessel vessels view volume wall walls water wide wider width without stop stops stopping stopped lack lacks lacking lacked break breaks breaking broken down bend bends bending flex flexes waft wafts wafting trap traps trapping dust fewer less distance distances separates enlarge enlarges enlarged alive pass passes passing detail details point points arm arms leg legs reinforced resolve resolves resolved unresolved up leaves leaf').split(/\s+/));
  const GAP_WORDS = new Set('a an the of to and or in on for from with by so it its is are was were be as at into than then that this their them they between through over per onto his her your'.split(' '));
  const CONCEPTS = {
    '003': [['control|regulat|selectiv','enter|entry|exit|leav|movement|pass|in and out|into|out of|permeable']],
    '002': [['aerobic respiration'], ['releas|provid|suppl','energy|atp']],
    '010': [['flagell|tail','propel|swim|mov'], ['mitochondri','energy|respir|atp']],
    '017': [['respir|releas|provid|suppl','energy|atp'], ['energy|atp','contract|shorten']],
    '025': [['large|increas|greater','surface area'], ['water','mineral|ion','absorb|absorp|uptake']],
    '027': [['active transport'], ['respir|releas|provid|suppl','energy|atp']],
    '031': [['strength|reinforc'], ['prevent|resist|stop','collaps']],
    '035': [['respir|releas|provid|suppl','energy|atp'], ['active|loading','sugar|sucrose|transport']],
    '060': [['field of view|fov','width|diameter'], ['cell','length|size']]
  };
  function keywordGroups(q,p,i){return CONCEPTS[q.id?.slice(-3)]?.[i]||p.allOf||[];}
  function exactMatches(pattern,text,q){
    const words=new Set((q.prompt+' '+q.modelAnswer+' '+(q.answer?.points||[]).map(p=>p.label).join(' ')).toLowerCase().match(/[a-z]+/g)||[]);
    const found=[];
    for(const match of text.matchAll(new RegExp(pattern,'gi'))){
      // A regex stem may recognise inflections, but cannot recognise a misspelt word.
      if(match.index>0&&/[a-z]/i.test(text[match.index-1])&&/^[a-z]/i.test(match[0]))continue;
      const start=match.index,end=start+match[0].length;
      const tokens=[...text.matchAll(/[a-z]+/gi)].filter(t=>t.index<end&&t.index+t[0].length>start);
      if(tokens.every(t=>t[0].length<2||GAP_WORDS.has(t[0])||words.has(t[0])||KEYWORD_WORDS.has(t[0])))found.push(match);
    }
    return found;
  }

  function quantities(value){
    const text=normalize(value).replace(/micro\s*met(?:re|er)s?\b/g,'um').replace(/milli\s*met(?:re|er)s?\b/g,'mm').replace(/nano\s*met(?:re|er)s?\b/g,'nm');
    const result=[],re=/([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:\s*e\s*[+-]?\d+)?)(?:\s*[x×*]\s*10\s*\^\s*([+-]?\d+))?\s*(?:(u\s*m|mm|nm|cm|metres?|meters?|m\b)(?![a-z]))?/gi;
    let match;
    while((match=re.exec(text))){
      const number=Number(match[1].replace(/\s/g,''))*10**Number(match[2]||0);
      if(Number.isFinite(number))result.push({value:number,unit:(match[3]||'').replace(/\s/g,'').replace(/metres?|meters?/,'m')});
    }
    return result;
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
  // A method mark requires a valid numerical step, not isolated operands.
  const reviewedNumericMethods={"061":["(?<![\\d.+-])10(?![\\d.])(?![\\d.a-wyz])\\s*[x×*]\\s*(?<![\\d.+-])4(?![\\d.])(?![\\d.a-wyz])","(?<![\\d.+-])4(?![\\d.])(?![\\d.a-wyz])\\s*[x×*]\\s*(?<![\\d.+-])10(?![\\d.])(?![\\d.a-wyz])"],"062":["(?<![\\d.+-])10(?![\\d.])(?![\\d.a-wyz])\\s*[x×*]\\s*(?<![\\d.+-])40(?![\\d.])(?![\\d.a-wyz])","(?<![\\d.+-])40(?![\\d.])(?![\\d.a-wyz])\\s*[x×*]\\s*(?<![\\d.+-])10(?![\\d.])(?![\\d.a-wyz])"],"063":["(?<![\\d.+-])15(?![\\d.])(?![\\d.a-wyz])\\s*[x×*]\\s*(?<![\\d.+-])20(?![\\d.])(?![\\d.a-wyz])","(?<![\\d.+-])20(?![\\d.])(?![\\d.a-wyz])\\s*[x×*]\\s*(?<![\\d.+-])15(?![\\d.])(?![\\d.a-wyz])"],"064":["(?<![\\d.+-])10(?![\\d.])(?![\\d.a-wyz])\\s*[x×*]\\s*(?<![\\d.+-])50(?![\\d.])(?![\\d.a-wyz])","(?<![\\d.+-])50(?![\\d.])(?![\\d.a-wyz])\\s*[x×*]\\s*(?<![\\d.+-])10(?![\\d.])(?![\\d.a-wyz])"],"065":["(?<![\\d.+-])8000(?![\\d.])\\s*(?:um)?(?![\\d.a-wyz])\\s*[/÷]\\s*(?<![\\d.+-])20(?![\\d.])\\s*(?:um)?(?![\\d.a-wyz])","(?<![\\d.+-])8(?![\\d.])\\s*(?:mm)?(?![\\d.a-wyz])\\s*[/÷]\\s*(?<![\\d.+-])0\\.02(?![\\d.])\\s*(?:mm)?(?![\\d.a-wyz])","(?<![\\d.+-])0\\.008(?![\\d.])\\s*(?:m)?(?![\\d.a-wyz])\\s*[/÷]\\s*(?<![\\d.+-])0\\.00002(?![\\d.])\\s*(?:m)?(?![\\d.a-wyz])"],"066":["(?<![\\d.+-])18000(?![\\d.])\\s*(?:um)?(?![\\d.a-wyz])\\s*[/÷]\\s*(?<![\\d.+-])45(?![\\d.])\\s*(?:um)?(?![\\d.a-wyz])","(?<![\\d.+-])18(?![\\d.])\\s*(?:mm)?(?![\\d.a-wyz])\\s*[/÷]\\s*(?<![\\d.+-])0\\.045(?![\\d.])\\s*(?:mm)?(?![\\d.a-wyz])","(?<![\\d.+-])0\\.018(?![\\d.])\\s*(?:m)?(?![\\d.a-wyz])\\s*[/÷]\\s*(?<![\\d.+-])0\\.000045(?![\\d.])\\s*(?:m)?(?![\\d.a-wyz])"],"067":["(?<![\\d.+-])12000(?![\\d.])\\s*(?:um)?(?![\\d.a-wyz])\\s*[/÷]\\s*(?<![\\d.+-])30(?![\\d.])\\s*(?:um)?(?![\\d.a-wyz])","(?<![\\d.+-])12(?![\\d.])\\s*(?:mm)?(?![\\d.a-wyz])\\s*[/÷]\\s*(?<![\\d.+-])0\\.03(?![\\d.])\\s*(?:mm)?(?![\\d.a-wyz])","(?<![\\d.+-])0\\.012(?![\\d.])\\s*(?:m)?(?![\\d.a-wyz])\\s*[/÷]\\s*(?<![\\d.+-])0\\.00003(?![\\d.])\\s*(?:m)?(?![\\d.a-wyz])"],"068":["(?<![\\d.+-])6000(?![\\d.])\\s*(?:um)?(?![\\d.a-wyz])\\s*[/÷]\\s*(?<![\\d.+-])15(?![\\d.])\\s*(?:um)?(?![\\d.a-wyz])","(?<![\\d.+-])6(?![\\d.])\\s*(?:mm)?(?![\\d.a-wyz])\\s*[/÷]\\s*(?<![\\d.+-])0\\.015(?![\\d.])\\s*(?:mm)?(?![\\d.a-wyz])","(?<![\\d.+-])0\\.006(?![\\d.])\\s*(?:m)?(?![\\d.a-wyz])\\s*[/÷]\\s*(?<![\\d.+-])0\\.000015(?![\\d.])\\s*(?:m)?(?![\\d.a-wyz])"],"069":["(?<![\\d.+-])5(?![\\d.])\\s*(?:mm)?(?![\\d.a-wyz])\\s*[/÷]\\s*(?<![\\d.+-])1000(?![\\d.])(?![\\d.a-wyz])","(?<![\\d.+-])5000(?![\\d.])\\s*(?:um)?(?![\\d.a-wyz])\\s*[/÷]\\s*(?<![\\d.+-])1000(?![\\d.])(?![\\d.a-wyz])","(?<![\\d.+-])0\\.005(?![\\d.])\\s*(?:m)?(?![\\d.a-wyz])\\s*[/÷]\\s*(?<![\\d.+-])1000(?![\\d.])(?![\\d.a-wyz])"],"070":["(?<![\\d.+-])19\\.5(?![\\d.])\\s*(?:mm)?(?![\\d.a-wyz])\\s*[/÷]\\s*(?<![\\d.+-])1500(?![\\d.])(?![\\d.a-wyz])","(?<![\\d.+-])19500(?![\\d.])\\s*(?:um)?(?![\\d.a-wyz])\\s*[/÷]\\s*(?<![\\d.+-])1500(?![\\d.])(?![\\d.a-wyz])","(?<![\\d.+-])0\\.0195(?![\\d.])\\s*(?:m)?(?![\\d.a-wyz])\\s*[/÷]\\s*(?<![\\d.+-])1500(?![\\d.])(?![\\d.a-wyz])"],"071":["(?<![\\d.+-])24(?![\\d.])\\s*(?:mm)?(?![\\d.a-wyz])\\s*[/÷]\\s*(?<![\\d.+-])600(?![\\d.])(?![\\d.a-wyz])","(?<![\\d.+-])24000(?![\\d.])\\s*(?:um)?(?![\\d.a-wyz])\\s*[/÷]\\s*(?<![\\d.+-])600(?![\\d.])(?![\\d.a-wyz])","(?<![\\d.+-])0\\.024(?![\\d.])\\s*(?:m)?(?![\\d.a-wyz])\\s*[/÷]\\s*(?<![\\d.+-])600(?![\\d.])(?![\\d.a-wyz])"],"072":["(?<![\\d.+-])9(?![\\d.])\\s*(?:mm)?(?![\\d.a-wyz])\\s*[/÷]\\s*(?<![\\d.+-])300(?![\\d.])(?![\\d.a-wyz])","(?<![\\d.+-])9000(?![\\d.])\\s*(?:um)?(?![\\d.a-wyz])\\s*[/÷]\\s*(?<![\\d.+-])300(?![\\d.])(?![\\d.a-wyz])","(?<![\\d.+-])0\\.009(?![\\d.])\\s*(?:m)?(?![\\d.a-wyz])\\s*[/÷]\\s*(?<![\\d.+-])300(?![\\d.])(?![\\d.a-wyz])"],"073":["(?<![\\d.+-])0\\.01(?![\\d.])\\s*(?:mm)?(?![\\d.a-wyz])\\s*[x×*]\\s*(?<![\\d.+-])2500(?![\\d.])(?![\\d.a-wyz])","(?<![\\d.+-])2500(?![\\d.])(?![\\d.a-wyz])\\s*[x×*]\\s*(?<![\\d.+-])0\\.01(?![\\d.])\\s*(?:mm)?(?![\\d.a-wyz])","(?<![\\d.+-])10(?![\\d.])\\s*(?:um)?(?![\\d.a-wyz])\\s*[x×*]\\s*(?<![\\d.+-])2500(?![\\d.])(?![\\d.a-wyz])","(?<![\\d.+-])2500(?![\\d.])(?![\\d.a-wyz])\\s*[x×*]\\s*(?<![\\d.+-])10(?![\\d.])\\s*(?:um)?(?![\\d.a-wyz])","(?<![\\d.+-])0\\.00001(?![\\d.])\\s*(?:m)?(?![\\d.a-wyz])\\s*[x×*]\\s*(?<![\\d.+-])2500(?![\\d.])(?![\\d.a-wyz])","(?<![\\d.+-])2500(?![\\d.])(?![\\d.a-wyz])\\s*[x×*]\\s*(?<![\\d.+-])0\\.00001(?![\\d.])\\s*(?:m)?(?![\\d.a-wyz])"],"074":["(?<![\\d.+-])0\\.08(?![\\d.])\\s*(?:mm)?(?![\\d.a-wyz])\\s*[x×*]\\s*(?<![\\d.+-])400(?![\\d.])(?![\\d.a-wyz])","(?<![\\d.+-])400(?![\\d.])(?![\\d.a-wyz])\\s*[x×*]\\s*(?<![\\d.+-])0\\.08(?![\\d.])\\s*(?:mm)?(?![\\d.a-wyz])","(?<![\\d.+-])80(?![\\d.])\\s*(?:um)?(?![\\d.a-wyz])\\s*[x×*]\\s*(?<![\\d.+-])400(?![\\d.])(?![\\d.a-wyz])","(?<![\\d.+-])400(?![\\d.])(?![\\d.a-wyz])\\s*[x×*]\\s*(?<![\\d.+-])80(?![\\d.])\\s*(?:um)?(?![\\d.a-wyz])","(?<![\\d.+-])0\\.00008(?![\\d.])\\s*(?:m)?(?![\\d.a-wyz])\\s*[x×*]\\s*(?<![\\d.+-])400(?![\\d.])(?![\\d.a-wyz])","(?<![\\d.+-])400(?![\\d.])(?![\\d.a-wyz])\\s*[x×*]\\s*(?<![\\d.+-])0\\.00008(?![\\d.])\\s*(?:m)?(?![\\d.a-wyz])"],"075":["(?<![\\d.+-])0\\.02(?![\\d.])\\s*(?:mm)?(?![\\d.a-wyz])\\s*[x×*]\\s*(?<![\\d.+-])1500(?![\\d.])(?![\\d.a-wyz])","(?<![\\d.+-])1500(?![\\d.])(?![\\d.a-wyz])\\s*[x×*]\\s*(?<![\\d.+-])0\\.02(?![\\d.])\\s*(?:mm)?(?![\\d.a-wyz])","(?<![\\d.+-])20(?![\\d.])\\s*(?:um)?(?![\\d.a-wyz])\\s*[x×*]\\s*(?<![\\d.+-])1500(?![\\d.])(?![\\d.a-wyz])","(?<![\\d.+-])1500(?![\\d.])(?![\\d.a-wyz])\\s*[x×*]\\s*(?<![\\d.+-])20(?![\\d.])\\s*(?:um)?(?![\\d.a-wyz])","(?<![\\d.+-])0\\.00002(?![\\d.])\\s*(?:m)?(?![\\d.a-wyz])\\s*[x×*]\\s*(?<![\\d.+-])1500(?![\\d.])(?![\\d.a-wyz])","(?<![\\d.+-])1500(?![\\d.])(?![\\d.a-wyz])\\s*[x×*]\\s*(?<![\\d.+-])0\\.00002(?![\\d.])\\s*(?:m)?(?![\\d.a-wyz])"],"076":["(?<![\\d.+-])0\\.005(?![\\d.])\\s*(?:mm)?(?![\\d.a-wyz])\\s*[x×*]\\s*(?<![\\d.+-])2000(?![\\d.])(?![\\d.a-wyz])","(?<![\\d.+-])2000(?![\\d.])(?![\\d.a-wyz])\\s*[x×*]\\s*(?<![\\d.+-])0\\.005(?![\\d.])\\s*(?:mm)?(?![\\d.a-wyz])","(?<![\\d.+-])5(?![\\d.])\\s*(?:um)?(?![\\d.a-wyz])\\s*[x×*]\\s*(?<![\\d.+-])2000(?![\\d.])(?![\\d.a-wyz])","(?<![\\d.+-])2000(?![\\d.])(?![\\d.a-wyz])\\s*[x×*]\\s*(?<![\\d.+-])5(?![\\d.])\\s*(?:um)?(?![\\d.a-wyz])","(?<![\\d.+-])0\\.000005(?![\\d.])\\s*(?:m)?(?![\\d.a-wyz])\\s*[x×*]\\s*(?<![\\d.+-])2000(?![\\d.])(?![\\d.a-wyz])","(?<![\\d.+-])2000(?![\\d.])(?![\\d.a-wyz])\\s*[x×*]\\s*(?<![\\d.+-])0\\.000005(?![\\d.])\\s*(?:m)?(?![\\d.a-wyz])"],"077":["(?<![\\d.+-])1\\.6(?![\\d.])\\s*(?:mm)?(?![\\d.a-wyz])\\s*[x×*]\\s*(?<![\\d.+-])100(?![\\d.])(?![\\d.a-wyz])\\s*[/÷]\\s*(?<![\\d.+-])400(?![\\d.])(?![\\d.a-wyz])","(?<![\\d.+-])1600(?![\\d.])\\s*(?:um)?(?![\\d.a-wyz])\\s*[x×*]\\s*(?<![\\d.+-])100(?![\\d.])(?![\\d.a-wyz])\\s*[/÷]\\s*(?<![\\d.+-])400(?![\\d.])(?![\\d.a-wyz])","(?<![\\d.+-])0\\.4(?![\\d.])\\s*(?:mm)?(?![\\d.a-wyz])\\s*[/÷]\\s*(?<![\\d.+-])10(?![\\d.])(?![\\d.a-wyz])","(?<![\\d.+-])400(?![\\d.])\\s*(?:um)?(?![\\d.a-wyz])\\s*[/÷]\\s*(?<![\\d.+-])10(?![\\d.])(?![\\d.a-wyz])","(?<![\\d.+-])160(?![\\d.])(?![\\d.a-wyz])\\s*[/÷]\\s*(?<![\\d.+-])400(?![\\d.])(?![\\d.a-wyz])","(?<![\\d.+-])160000(?![\\d.])(?![\\d.a-wyz])\\s*[/÷]\\s*(?<![\\d.+-])400(?![\\d.])(?![\\d.a-wyz])"],"078":["(?<![\\d.+-])1\\.8(?![\\d.])\\s*(?:mm)?(?![\\d.a-wyz])\\s*[x×*]\\s*(?<![\\d.+-])100(?![\\d.])(?![\\d.a-wyz])\\s*[/÷]\\s*(?<![\\d.+-])300(?![\\d.])(?![\\d.a-wyz])","(?<![\\d.+-])1800(?![\\d.])\\s*(?:um)?(?![\\d.a-wyz])\\s*[x×*]\\s*(?<![\\d.+-])100(?![\\d.])(?![\\d.a-wyz])\\s*[/÷]\\s*(?<![\\d.+-])300(?![\\d.])(?![\\d.a-wyz])","(?<![\\d.+-])0\\.6(?![\\d.])\\s*(?:mm)?(?![\\d.a-wyz])\\s*[/÷]\\s*(?<![\\d.+-])6(?![\\d.])(?![\\d.a-wyz])","(?<![\\d.+-])600(?![\\d.])\\s*(?:um)?(?![\\d.a-wyz])\\s*[/÷]\\s*(?<![\\d.+-])6(?![\\d.])(?![\\d.a-wyz])","(?<![\\d.+-])180(?![\\d.])(?![\\d.a-wyz])\\s*[/÷]\\s*(?<![\\d.+-])300(?![\\d.])(?![\\d.a-wyz])","(?<![\\d.+-])180000(?![\\d.])(?![\\d.a-wyz])\\s*[/÷]\\s*(?<![\\d.+-])300(?![\\d.])(?![\\d.a-wyz])"],"079":["(?<![\\d.+-])2(?![\\d.])\\s*(?:mm)?(?![\\d.a-wyz])\\s*[x×*]\\s*(?<![\\d.+-])100(?![\\d.])(?![\\d.a-wyz])\\s*[/÷]\\s*(?<![\\d.+-])500(?![\\d.])(?![\\d.a-wyz])","(?<![\\d.+-])2000(?![\\d.])\\s*(?:um)?(?![\\d.a-wyz])\\s*[x×*]\\s*(?<![\\d.+-])100(?![\\d.])(?![\\d.a-wyz])\\s*[/÷]\\s*(?<![\\d.+-])500(?![\\d.])(?![\\d.a-wyz])","(?<![\\d.+-])0\\.4(?![\\d.])\\s*(?:mm)?(?![\\d.a-wyz])\\s*[/÷]\\s*(?<![\\d.+-])8(?![\\d.])(?![\\d.a-wyz])","(?<![\\d.+-])400(?![\\d.])\\s*(?:um)?(?![\\d.a-wyz])\\s*[/÷]\\s*(?<![\\d.+-])8(?![\\d.])(?![\\d.a-wyz])","(?<![\\d.+-])200(?![\\d.])(?![\\d.a-wyz])\\s*[/÷]\\s*(?<![\\d.+-])500(?![\\d.])(?![\\d.a-wyz])","(?<![\\d.+-])200000(?![\\d.])(?![\\d.a-wyz])\\s*[/÷]\\s*(?<![\\d.+-])500(?![\\d.])(?![\\d.a-wyz])"],"080":["(?<![\\d.+-])2\\.4(?![\\d.])\\s*(?:mm)?(?![\\d.a-wyz])\\s*[x×*]\\s*(?<![\\d.+-])100(?![\\d.])(?![\\d.a-wyz])\\s*[/÷]\\s*(?<![\\d.+-])400(?![\\d.])(?![\\d.a-wyz])","(?<![\\d.+-])2400(?![\\d.])\\s*(?:um)?(?![\\d.a-wyz])\\s*[x×*]\\s*(?<![\\d.+-])100(?![\\d.])(?![\\d.a-wyz])\\s*[/÷]\\s*(?<![\\d.+-])400(?![\\d.])(?![\\d.a-wyz])","(?<![\\d.+-])0\\.6(?![\\d.])\\s*(?:mm)?(?![\\d.a-wyz])\\s*[/÷]\\s*(?<![\\d.+-])12(?![\\d.])(?![\\d.a-wyz])","(?<![\\d.+-])600(?![\\d.])\\s*(?:um)?(?![\\d.a-wyz])\\s*[/÷]\\s*(?<![\\d.+-])12(?![\\d.])(?![\\d.a-wyz])","(?<![\\d.+-])240(?![\\d.])(?![\\d.a-wyz])\\s*[/÷]\\s*(?<![\\d.+-])400(?![\\d.])(?![\\d.a-wyz])","(?<![\\d.+-])240000(?![\\d.])(?![\\d.a-wyz])\\s*[/÷]\\s*(?<![\\d.+-])400(?![\\d.])(?![\\d.a-wyz])"],"081":["(?<![\\d.+-])5(?![\\d.])(?![\\d.a-wyz])\\s*[x×*]\\s*(?<![\\d.+-])0\\.01(?![\\d.])\\s*(?:mm)?(?![\\d.a-wyz])","(?<![\\d.+-])0\\.01(?![\\d.])\\s*(?:mm)?(?![\\d.a-wyz])\\s*[x×*]\\s*(?<![\\d.+-])5(?![\\d.])(?![\\d.a-wyz])","(?<![\\d.+-])5(?![\\d.])(?![\\d.a-wyz])\\s*[x×*]\\s*(?<![\\d.+-])10(?![\\d.])\\s*(?:um)?(?![\\d.a-wyz])","(?<![\\d.+-])10(?![\\d.])\\s*(?:um)?(?![\\d.a-wyz])\\s*[x×*]\\s*(?<![\\d.+-])5(?![\\d.])(?![\\d.a-wyz])"],"082":["(?<![\\d.+-])8(?![\\d.])(?![\\d.a-wyz])\\s*[x×*]\\s*(?<![\\d.+-])0\\.005(?![\\d.])\\s*(?:mm)?(?![\\d.a-wyz])","(?<![\\d.+-])0\\.005(?![\\d.])\\s*(?:mm)?(?![\\d.a-wyz])\\s*[x×*]\\s*(?<![\\d.+-])8(?![\\d.])(?![\\d.a-wyz])","(?<![\\d.+-])8(?![\\d.])(?![\\d.a-wyz])\\s*[x×*]\\s*(?<![\\d.+-])5(?![\\d.])\\s*(?:um)?(?![\\d.a-wyz])","(?<![\\d.+-])5(?![\\d.])\\s*(?:um)?(?![\\d.a-wyz])\\s*[x×*]\\s*(?<![\\d.+-])8(?![\\d.])(?![\\d.a-wyz])"],"083":["(?<![\\d.+-])12(?![\\d.])\\s*(?:mm)?(?![\\d.a-wyz])\\s*[/÷]\\s*(?<![\\d.+-])20(?![\\d.])\\s*(?:mm)?(?![\\d.a-wyz])\\s*[x×*]\\s*(?<![\\d.+-])50(?![\\d.])\\s*(?:um)?(?![\\d.a-wyz])","(?<![\\d.+-])0\\.6(?![\\d.])(?![\\d.a-wyz])\\s*[x×*]\\s*(?<![\\d.+-])50(?![\\d.])\\s*(?:um)?(?![\\d.a-wyz])","(?<![\\d.+-])50(?![\\d.])\\s*(?:um)?(?![\\d.a-wyz])\\s*[x×*]\\s*(?<![\\d.+-])12(?![\\d.])\\s*(?:mm)?(?![\\d.a-wyz])\\s*[/÷]\\s*(?<![\\d.+-])20(?![\\d.])\\s*(?:mm)?(?![\\d.a-wyz])","(?<![\\d.+-])12(?![\\d.])\\s*(?:mm)?(?![\\d.a-wyz])\\s*[/÷]\\s*(?<![\\d.+-])20(?![\\d.])\\s*(?:mm)?(?![\\d.a-wyz])"],"084":["(?<![\\d.+-])18(?![\\d.])\\s*(?:mm)?(?![\\d.a-wyz])\\s*[/÷]\\s*(?<![\\d.+-])30(?![\\d.])\\s*(?:mm)?(?![\\d.a-wyz])\\s*[x×*]\\s*(?<![\\d.+-])100(?![\\d.])\\s*(?:um)?(?![\\d.a-wyz])","(?<![\\d.+-])0\\.6(?![\\d.])(?![\\d.a-wyz])\\s*[x×*]\\s*(?<![\\d.+-])100(?![\\d.])\\s*(?:um)?(?![\\d.a-wyz])","(?<![\\d.+-])100(?![\\d.])\\s*(?:um)?(?![\\d.a-wyz])\\s*[x×*]\\s*(?<![\\d.+-])18(?![\\d.])\\s*(?:mm)?(?![\\d.a-wyz])\\s*[/÷]\\s*(?<![\\d.+-])30(?![\\d.])\\s*(?:mm)?(?![\\d.a-wyz])","(?<![\\d.+-])18(?![\\d.])\\s*(?:mm)?(?![\\d.a-wyz])\\s*[/÷]\\s*(?<![\\d.+-])30(?![\\d.])\\s*(?:mm)?(?![\\d.a-wyz])"]};
  function numericMethod(q,response){
    const patterns=reviewedNumericMethods[q.id.slice(-3)]||[];
    const text=response.replace(/micro\s*met(?:re|er)s?\b/g,'um').replace(/milli\s*met(?:re|er)s?\b/g,'mm').replace(/nano\s*met(?:re|er)s?\b/g,'nm');
    const clauses=text.split(/;|\n|(?<=[.!?])\s+|\bbut\b/).filter(Boolean);
    return clauses.some(c=>!/(?:\b(?:not|never|incorrect|wrong|false)\b|\breject\b)/i.test(c)&&patterns.some(p=>new RegExp(p,'i').test(c)));
  }
  function reviewedFinalQuantity(response){
    const text=response.replace(/micro\s*met(?:re|er)s?\b/g,'um').replace(/milli\s*met(?:re|er)s?\b/g,'mm').replace(/nano\s*met(?:re|er)s?\b/g,'nm').replace(/(?<=\d),(?=\d{3}\b)/g,'');
    // Unknown units must never become a unitless final answer.
    const m=text.match(/(?<![\d.\w])(?:x\s*)?([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:\s*e\s*[+-]?\d+)?)(?:\s*[x×*]\s*10\s*\^\s*([+-]?\d+))?\s*(um|mm|nm|cm|metres?|meters?|m|x|×|fold|times)?\s*[.!?]?\s*$/i);
    if(!m)return null;
    const before=text.slice(0,m.index);
    const clause=before.split(/;|\n|(?<=[.!?])\s+|\bbut\b/i).at(-1);
    if(/\b(?:not|never|incorrect|wrong|false|reject)\b/i.test(clause)||/[+*/÷×-]\s*$/.test(before))return null;
    let unit=(m[3]||'').replace(/metres?|meters?/,'m');
    if(['x','×','fold','times'].includes(unit))unit='';
    const value=Number(m[1].replace(/\s/g,''))*10**Number(m[2]||0);
    return Number.isFinite(value)?{value,unit}:null;
  }
  function grade(q,value){
    if(deniesBiologyModel(q,value)){
      const points=q.answer?.points||[];
      return {credit:0,status:'Incorrect',matched:0,total:points.length,pointResults:points.map(()=>false),pointLabels:points.map(p=>p.label)};
    }
    const response=normalize(value).replace(/\bmultiplied by\b/g,'x').replace(/\btimes\b/g,'x').replace(/\bdivided by\b/g,'/');
    const points=q.answer?.points||[];
    let pointResults=points.map(()=>false);
    if(response){
      const clauses=response.split(/[.;\n]|\bbut\b/i).filter(Boolean);
      pointResults=points.map((p,i)=>{
        if(p.numericResult||p.numericUnit||p.distinctPool)return false;
        const groups=keywordGroups(q,p,i);
        const matches=text=>groups.length>0&&groups.every(pattern=>exactMatches(pattern,text,q).length>0);
        if(!matches(response)||(p.rejectPatterns||[]).some(pattern=>test(pattern,response)))return false;
        const matching=clauses.filter(matches);
        // Scope negation to each required idea. A later "do not shade" must
        // not cancel an earlier "clear single lines" when punctuation is omitted.
        const positive=text=>p.allowNegative||groups.every(pattern=>{
          for(const match of exactMatches(pattern,text,q)){
            const prefix=text.slice(0,match.index).replace(/\bnot just\b/gi,'');
            const local=prefix.split(/[.;\n]|\b(?:but|however|whereas|this|therefore|so)\b/i).at(-1);
            if(!/\b(?:no|not|never|cannot|can't|doesn't|don't|isn't|aren't)\b(?:\W+\w+){0,6}\W*$/i.test(local))return true;
          }
          return false;
        });
        return matching.length?matching.some(positive):positive(response);
      });
      const plantPatterns=['cellulose|cell wall','chloroplast','(permanent|large|central).{0,20}vacuole|vacuole'];
      const plantHits=plantPatterns.filter(pattern=>exactMatches(pattern,response,q).length>0).length;
      let plantIndex=0;
      points.forEach((p,i)=>{if(p.distinctPool==='plant')pointResults[i]=plantIndex++<plantHits;});
      if(q.answer.numeric){
        const target=q.answer.numeric,last=reviewedFinalQuantity(response),expected=normalize(target.unit),factors={m:1,cm:.01,mm:.001,um:.000001,nm:.000000001};
        const bare=last&&!last.unit,compatible=last&&(last.unit===expected||expected&&factors[last.unit]&&factors[expected]);
        const converted=compatible&&expected?last.value*(factors[last.unit]/factors[expected]):last?.value;
        const correct=!!last&&(bare||compatible)&&Math.abs(converted-target.value)<=target.tolerance;
        points.forEach((p,i)=>{
          if(i===0&&!p.numericResult&&!p.numericUnit)pointResults[i]=numericMethod(q,response);
          else if(p.numericResult)pointResults[i]=correct;
          else if(p.numericUnit)pointResults[i]=correct&&last.unit===expected;
          // Method marks stay on the working patterns above. A correct final
          // number must not award method, and a missing unit still loses the unit mark.
        });
      }
    }
    const matched=pointResults.filter(Boolean).length,total=points.length,credit=total?matched/total:0;
    return {matched,total,credit,pointResults,pointLabels:points.map(p=>p.label),status:credit===1?'Correct':credit>0?'Partly correct':'Incorrect'};
  }
  function select(questions,{topic='all',size=10,previous=[],weak=[]}={}){
    const pool=questions.filter(q=>topic==='weak'?weak.includes(q.id):topic==='all'||q.topic===topic);
    const shuffle=items=>{const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
    return [...shuffle(pool.filter(q=>!previous.includes(q.id))),...shuffle(pool.filter(q=>previous.includes(q.id)))].slice(0,size).sort((a,b)=>a.difficulty-b.difficulty);
  }
  globalThis.LuxBiologyNov2={grade,select,quantities};
  // The timed Assessment page loads this after its legacy marking patches.
  if(typeof mark==='function'){
    const previous=mark;
    mark=function(q,value){return q.assessmentId==='biology-nov2'?grade(q,value):previous(q,value);};
  }
})();
