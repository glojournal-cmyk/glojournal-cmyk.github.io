// Narrow hand-derived candidate keys. No approval or student writes.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const keys={
  "bio-y9-b2": [
    [
      "specialised-cell",
      "specialised cell"
    ],
    [
      "sperm-cell-tail",
      "flagellum|tail|sperm tail"
    ],
    [
      "many-sperm-cell-mitochondria",
      "mitochondria"
    ],
    [
      "long-axon",
      "axon"
    ],
    [
      "xylem",
      "xylem"
    ],
    [
      "phloem",
      "phloem"
    ],
    [
      "animal-cell-differentiation",
      "differentiation|cell differentiation"
    ]
  ],
  "bio-y9-b4": [
    [
      "binary-fission",
      "binary fission"
    ],
    [
      "sterile",
      "sterile"
    ],
    [
      "aseptic-technique",
      "aseptic technique"
    ],
    [
      "brief-lid-opening",
      "contamination"
    ],
    [
      "school-incubation-temperature",
      "pathogen|a pathogen"
    ],
    [
      "streak-plating",
      "streak plating"
    ],
    [
      "app-binary-growth",
      64
    ]
  ],
  "bio-y9-b6": [
    [
      "stem-cell",
      "stem cell"
    ],
    [
      "adult-stem-cell",
      "adult stem cell"
    ],
    [
      "meristem",
      "meristem|plant meristem"
    ],
    [
      "viral-infection-risk",
      "viral|viral infection|virus infection"
    ],
    [
      "rare-species-cloning",
      "clones"
    ],
    [
      "crop-mass-production",
      "mutation|a mutation"
    ]
  ],
  "bio-y9-b8": [
    [
      "diffusion",
      "diffusion"
    ],
    [
      "larger-concentration-gradient",
      "concentration gradient"
    ],
    [
      "larger-surface-area",
      "surface area|area"
    ],
    [
      "shorter-diffusion-distance",
      "diffusion distance|diffusion path length|distance travelled|path length"
    ],
    [
      "ventilation",
      "ventilation"
    ]
  ],
  "bio-y9-b9": [
    [
      "osmosis",
      "osmosis"
    ],
    [
      "partially-permeable-membrane",
      "partially permeable membrane"
    ],
    [
      "water-gain-in-plant-tissue",
      "water"
    ],
    [
      "interpolation",
      "interpolation"
    ],
    [
      "app-osmosis-percent",
      14.999999999999991
    ],
    [
      "app-osmosis-negative",
      -15
    ]
  ],
  "bio-y9-b10": [
    [
      "respiration-energy",
      "respiration|cellular respiration"
    ],
    [
      "osmosis-restriction",
      "water|water molecules"
    ],
    [
      "active-transport-need",
      "yes|yes it does"
    ]
  ],
  "bio-y9-b11": [
    [
      "respiration",
      "respiration"
    ],
    [
      "mitochondria",
      "mitochondria"
    ],
    [
      "anaerobic-respiration-in-muscle",
      "anaerobic respiration|anaerobic respiration in muscle|anaerobic respiration in muscles|anaerobic respiration in muscle cells"
    ],
    [
      "fermentation",
      "fermentation"
    ],
    [
      "yeast-anaerobic-equation",
      "ethanol|ethyl alcohol"
    ],
    [
      "respiration-for-movement",
      "contraction|muscle contraction"
    ],
    [
      "respiration-for-temperature",
      "body temperature|temperature|core temperature"
    ],
    [
      "respiration-for-synthesis",
      "amino acids"
    ]
  ],
  "bio-y9-b12": [
    [
      "increased-heart-rate",
      "2|two"
    ],
    [
      "lactic-acid-accumulation",
      "lactic acid|lactate"
    ],
    [
      "liver-conversion",
      "liver|the liver"
    ]
  ],
  "bio-y9-b13": [
    [
      "metabolism",
      "metabolism"
    ],
    [
      "glucose-storage-conversion",
      "glycogen"
    ],
    [
      "protein-formation",
      "amino acids"
    ]
  ],
  "bio-y9-b14": [
    [
      "photosynthesis",
      "photosynthesis"
    ],
    [
      "photosynthesis-symbol-equation",
      "6|six"
    ],
    [
      "endothermic",
      "endothermic"
    ],
    [
      "chlorophyll",
      "chlorophyll"
    ],
    [
      "chloroplast",
      "chloroplast"
    ],
    [
      "photosynthesis-reactants",
      "carbon dioxide|CO2"
    ],
    [
      "photosynthesis-products",
      "glucose"
    ]
  ],
  "bio-y9-b15": [
    [
      "carbon-dioxide-concentration",
      "carbon dioxide concentration"
    ],
    [
      "temperature",
      "temperature"
    ],
    [
      "chlorophyll-amount",
      "chlorophyll"
    ],
    [
      "photosynthesis-plateau",
      "no|no it is not"
    ],
    [
      "repeats-and-mean",
      "6|6 cm³|6 cm3"
    ],
    [
      "app-photo-rate",
      3
    ]
  ],
  "bio-y9-b16": [
    [
      "glucose-for-respiration",
      "respiration|cellular respiration"
    ],
    [
      "glucose-to-starch",
      "starch"
    ],
    [
      "glucose-to-cellulose",
      "cellulose"
    ],
    [
      "glucose-plus-nitrate-ions",
      "nitrate|nitrate ions|nitrates"
    ],
    [
      "amino-acids-to-proteins",
      "proteins|polypeptides"
    ],
    [
      "glucose-to-lipids",
      "lipids|fats|lipid"
    ],
    [
      "insoluble-starch",
      "insoluble|insolubility"
    ]
  ],
  "phys-y9-p3": [
    [
      "internal-energy",
      "internal energy"
    ],
    [
      "temperature",
      "temperature"
    ]
  ],
  "phys-y9-p4": [
    [
      "thermal-conduction",
      "thermal conduction"
    ],
    [
      "metal-free-electrons",
      "electrons|free electrons|delocalised electrons|delocalized electrons"
    ],
    [
      "thermal-conductor",
      "thermal conductor"
    ],
    [
      "thermal-insulator",
      "thermal insulator"
    ],
    [
      "trapped-air-insulation",
      "convection|convection currents"
    ],
    [
      "insulation-repeat",
      "6|6 °C|6 degrees Celsius"
    ]
  ],
  "phys-y9-p5": [
    [
      "infrared-emission",
      "infrared emission"
    ],
    [
      "infrared-absorption",
      "infrared absorption"
    ],
    [
      "dark-matt-surface",
      "dark matt surface"
    ],
    [
      "light-shiny-surface",
      "light shiny surface"
    ],
    [
      "leslie-cube",
      "Leslie cube"
    ],
    [
      "infrared-detector",
      "infrared|infrared radiation|IR"
    ]
  ],
  "phys-y9-p6": [
    [
      "temperature-change",
      "7|7 °C|7 degrees Celsius"
    ],
    [
      "heater-energy",
      "200|200 J"
    ],
    [
      "block-insulation",
      "surroundings|the surroundings|surrounding air"
    ],
    [
      "shc-graph",
      "2|two|it doubles"
    ],
    [
      "app-shc-energy",
      27000
    ],
    [
      "app-shc-find-c",
      600
    ]
  ],
  "phys-y9-p7": [
    [
      "melting",
      "melting"
    ],
    [
      "freezing",
      "freezing"
    ],
    [
      "boiling",
      "boiling"
    ],
    [
      "evaporation",
      "evaporation"
    ],
    [
      "condensation",
      "condensation"
    ],
    [
      "heating-graph-slope",
      "kinetic|kinetic energy"
    ],
    [
      "heating-graph-plateau",
      "stays constant|remains constant|stays the same|constant"
    ]
  ],
  "phys-y9-p9": [
    [
      "specific-latent-heat",
      "specific latent heat"
    ],
    [
      "latent-heat-of-fusion",
      "latent heat of fusion"
    ],
    [
      "latent-heat-of-vaporisation",
      "latent heat of vaporisation"
    ],
    [
      "app-latent-energy",
      50000
    ],
    [
      "app-latent-find-l",
      2250000
    ]
  ],
  "phys-y9-p10": [
    [
      "evaporative-cooling",
      "evaporative cooling"
    ],
    [
      "boiling",
      "boiling"
    ]
  ],
  "phys-y9-p11": [
    [
      "gas-pressure",
      "gas pressure"
    ],
    [
      "wall-collision",
      "collision|collisions|particles colliding with the wall|collisions with the wall"
    ],
    [
      "boyle-s-law",
      "Boyle's law|pV = constant"
    ],
    [
      "pressure-volume-experiment",
      "temperature"
    ],
    [
      "app-boyle-calc",
      150
    ],
    [
      "app-boyle-volume",
      60
    ]
  ],
  "phys-y9-p12": [
    [
      "greater-momentum-change",
      "momentum"
    ]
  ],
  "phys-y9-p13": [
    [
      "kinetic-energy-store",
      "kinetic energy store"
    ],
    [
      "gravitational-potential-store",
      "gravitational potential store"
    ],
    [
      "elastic-potential-store",
      "elastic potential store"
    ],
    [
      "chemical-energy-store",
      "chemical energy store"
    ],
    [
      "magnetic-energy-store",
      "magnetic energy store"
    ],
    [
      "electrostatic-energy-store",
      "electrostatic energy store"
    ],
    [
      "nuclear-energy-store",
      "nuclear energy store"
    ],
    [
      "energy-conservation",
      "energy conservation"
    ],
    [
      "dissipation",
      "dissipation"
    ]
  ],
  "phys-y9-p15": [
    [
      "gravitational-potential-energy",
      "gravitational potential energy"
    ],
    [
      "height-change",
      "metre|metres|meter|meters|m"
    ],
    [
      "app-gpe-calc",
      294
    ],
    [
      "app-height-calc",
      5
    ]
  ],
  "phys-y9-p16": [
    [
      "hooke-s-law",
      "Hooke's law|F = ke"
    ],
    [
      "extension",
      "extension"
    ],
    [
      "linear-force-extension-graph",
      "origin|the origin|(0,0)"
    ],
    [
      "elastic-limit",
      "elastic limit"
    ],
    [
      "spring-practical-quality",
      "parallax|parallax error"
    ],
    [
      "app-hooke-force",
      10
    ],
    [
      "app-hooke-extension",
      0.04
    ]
  ],
  "phys-y9-p17": [
    [
      "elastic-potential-energy",
      "elastic potential energy"
    ],
    [
      "app-elastic-calc",
      1.0000000000000002
    ],
    [
      "app-elastic-find-k",
      200
    ]
  ],
  "phys-y9-p18": [
    [
      "efficiency",
      "efficiency"
    ],
    [
      "lubrication",
      "lubrication"
    ],
    [
      "thermal-insulation",
      "thermal insulation"
    ],
    [
      "efficient-design",
      "friction|frictional force"
    ],
    [
      "app-efficiency-energy",
      75
    ],
    [
      "app-efficiency-power",
      0.7
    ]
  ]
};
const sha=b=>createHash('sha256').update(b).digest('hex');
const core=fs.readFileSync('assets/index-BLVOhKhN.core.js','utf8');
const norm=n=>new Function('return '+core.match(new RegExp('function '+n+'\\(e\\)\\{return [^}]+\\}'))[0])();
const paths=['assets/quiz-session-rWAnuDVj.js','assets/quiz-session-y8fix-20260920.js'];
const markers=paths.map(p=>{const s=fs.readFileSync(p,'utf8');return new Function('a','d','x',s.slice(s.indexOf('function A(e){'),s.indexOf('function V(e){'))+';return B;')(norm('MS'),norm('AS'),v=>v.normalize('NFC').trim())});
const canonical=s=>String(s).normalize('NFC').trim().toLowerCase();
const set=a=>JSON.stringify([...new Set(a.map(canonical))].sort());
const rows=[];
for(const [topic,items] of Object.entries(keys)){
 const path='content/topics/'+topic+'.json',b=fs.readFileSync(path),bank=JSON.parse(b),blob=createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
 const seen=new Set();
 for(const [prefix,value] of items){
  const qs=bank.questions.filter(q=>q.id.startsWith(topic+'-'+prefix+'-')||q.id===topic+'-'+prefix).filter(q=>q.status==='enabled'&&q.formal!==false&&!q.guided&&!q.answer?.reviewOnly&&!q.answer?.practiceFeedbackOnly&&['typed_exact','calculation'].includes(q.format)).sort((a,b)=>Number(b.id.endsWith('-typed'))-Number(a.id.endsWith('-typed')));
  assert.ok(qs.length,topic+' '+prefix);
  // Prefix may match a longer concept; use the exact stem (hash + format or exact calc).
  const q=qs.find(q=>q.id===topic+'-'+prefix||new RegExp('^'+topic+'-'+prefix+'-[a-f0-9]{10}-(typed|restore)$').test(q.id));
  assert.ok(q,topic+' '+prefix);
  let hold=null,positive=[],negative=['','unrelated 987zx'],reason='';
  if(typeof value==='number'){
    if(q.format!=='calculation'||Math.abs(q.answer.value-value)>1e-8||/\(\d+ marks?\)/.test(q.prompt))hold='NUMERIC_KEY_OR_METHOD_MARK_HOLD';
    const units=q.answer.units||[];
    if(units.length&&!q.prompt.includes('A number on its own will be read in'))hold='UNIT_POLICY_HOLD';
    positive=[String(q.answer.value),...units.map(u=>q.answer.value+' '+u)];
    negative.push(String(value+Math.max(1,Math.abs(value)*.2)),String(q.answer.value)+' invalidunit');
    reason='Independently calculated value '+value;
  }else{
    positive=value.split('|');
    if(q.format!=='typed_exact'||set(q.answer.accepted||[])!==set(positive))hold='KEY_OR_FORMAT_MISMATCH';
    negative.push(...items.filter(x=>typeof x[1]==='string').flatMap(x=>x[1].split('|')).filter(x=>!positive.some(y=>canonical(x)===canonical(y))).slice(0,6));
    reason='Answer independently matched to inspected question cue; bounded alternatives only';
  }
  negative.push(positive[0]+'; unrelated 987zx');
  if(!q.conceptId||seen.has(q.conceptId))hold='DUPLICATE_CONCEPT';
  seen.add(q.conceptId);
  const tests=[...positive.map(v=>[v,true]),...negative.map(v=>[v,false])].flatMap(([v,want])=>markers.map((m,marker)=>{try{const z=m({...q,feedback:q.feedback||{short:''},stimulus:q.stimulus||{}},v,bank.subject,{}),got=z.ok===true&&!z.reviewOnly&&Number(z.score)>=Number(z.total||1);return {v,want,got,marker,pass:got===want}}catch(e){return {v,want,marker,pass:false,error:String(e)}}}));
  if(tests.some(t=>!t.pass))hold=hold||'MARKER_PROBE_FAILURE';
  rows.push({id:q.id,conceptId:q.conceptId,topicId:topic,subject:bank.subject,bankBlob:blob,payloadSHA256:sha(JSON.stringify(q)),prompt:q.prompt,stimulus:q.stimulus,expected:positive,reason,hold,tests,academicQA:'PENDING_SEPARATE_SIGNOFF',taughtVerified:false,dailyEligible:false});
 }
}
const summary={reviewed:rows.length,passed:rows.filter(r=>!r.hold).length,held:rows.filter(r=>r.hold).length,topics:Object.keys(keys).length,probes:rows.reduce((n,r)=>n+r.tests.length,0),failedProbes:rows.reduce((n,r)=>n+r.tests.filter(t=>!t.pass).length,0),byTopic:Object.fromEntries(Object.keys(keys).map(t=>[t,{pass:rows.filter(r=>r.topicId===t&&!r.hold).length,hold:rows.filter(r=>r.topicId===t&&r.hold).length}])),formalNew:0};
fs.mkdirSync('test-results',{recursive:true});fs.writeFileSync('test-results/current-main-science-candidate-batch2.json',JSON.stringify({summary,rows},null,2));console.log('SCIENCE_BATCH2 '+JSON.stringify(summary));for(const row of rows.filter(r=>r.hold))console.log('SCIENCE_BATCH2_HOLD '+JSON.stringify({id:row.id,hold:row.hold,failed:row.tests.filter(t=>!t.pass)}));
