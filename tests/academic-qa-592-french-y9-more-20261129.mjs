import fs from 'node:fs';
const read=p=>fs.readFileSync(p,'utf8');
const core=read("assets/index-BLVOhKhN.core.js"),norm=n=>new Function("return "+core.match(new RegExp("function "+n+"\\(e\\)\\{return [^}]+\\}"))[0])();
const markers=["assets/quiz-session-rWAnuDVj.js","assets/quiz-session-y8fix-20260920.js"].map(p=>{const s=read(p);return new Function("a","d","x",s.slice(s.indexOf("function A(e){"),s.indexOf("function V(e){"))+";return B;")(norm("MS"),norm("AS"),t=>t.normalize("NFC").trim());});
const cases=[
  [
    "u1-recent-event-postcard",
    "010",
    [
      "Grosses bises",
      "Gros bisous"
    ],
    [
      "Bonjour",
      "À demain"
    ]
  ],
  [
    "a2-postcard-practice",
    "010",
    [
      "À bientôt ! Grosses bises.",
      "À bientôt ! Gros bisous."
    ],
    [
      "À demain ! Bisous.",
      "À bientôt ! Bonjour."
    ]
  ],
  [
    "u3-adjectives-social-daily-life",
    "012",
    [
      "Je prends mon petit-déjeuner."
    ],
    [
      "J'ai pris le petit déjeuner.",
      "Je prends le dîner."
    ]
  ],
  [
    "u3-authentic-spoken",
    "003",
    [
      "All right, why not?",
      "Alright, why not?"
    ],
    [
      "Okay, why?",
      "No, why not?"
    ]
  ],
  [
    "u3-authentic-spoken",
    "008",
    [
      "Excuse me, can you repeat that?",
      "Excuse me, could you say that again?"
    ],
    [
      "Excuse me, can you speak louder?",
      "Excuse me, can I repeat?"
    ]
  ],
  [
    "u3-personal-family-friends",
    "003",
    [
      "Quel âge est-ce que tu as ?",
      "Quel âge est-ce que vous avez ?"
    ],
    [
      "Quel âge a-t-il ?",
      "Tu as treize ans."
    ]
  ],
  [
    "u3-personal-family-friends",
    "018",
    [
      "I have a good relationship with my sister."
    ],
    [
      "I get on badly with my sister.",
      "I get on well with my brother."
    ]
  ],
  [
    "u2-comparatives-superlatives",
    "012",
    [
      "less costly than"
    ],
    [
      "more expensive than",
      "as cheap as"
    ]
  ],
  [
    "u2-comparatives-superlatives",
    "013",
    [
      "the most interesting one"
    ],
    [
      "the least interesting",
      "more interesting"
    ]
  ],
  [
    "u2-perfect-vs-imperfect",
    "001",
    [
      "J'ai visité le Louvre lorsque j'étais à Paris."
    ],
    [
      "Quand j'étais à Paris, je visiterai le Louvre.",
      "Quand j'étais à Londres, j'ai visité le Louvre."
    ]
  ],
  [
    "u2-perfect-vs-imperfect",
    "003",
    [
      "Chaque jour, nous prenions le métro.",
      "On prenait le métro tous les jours."
    ],
    [
      "Hier, nous avons pris le métro.",
      "Tous les jours, nous prenions le bus."
    ]
  ],
  [
    "u2-perfect-vs-imperfect",
    "004",
    [
      "On a pris le métro hier."
    ],
    [
      "Demain, nous prendrons le métro.",
      "Hier, nous avons pris le bus."
    ]
  ],
  [
    "u2-perfect-vs-imperfect",
    "007",
    [
      "Elle était fatiguée, c'est pourquoi elle est restée à la maison.",
      "Comme elle était fatiguée, elle est restée à la maison."
    ],
    [
      "Elle était fatiguée, donc elle est sortie.",
      "Il était fatigué, donc il est resté à la maison."
    ]
  ],
  [
    "u2-revolution-marie-antoinette",
    "001",
    [
      "In 1789, the French Revolution began."
    ],
    [
      "The French Revolution ended in 1789.",
      "The French Revolution began in 1793."
    ]
  ],
  [
    "u2-revolution-marie-antoinette",
    "004",
    [
      "She was the wife of Louis the Sixteenth.",
      "She was married to Louis the Sixteenth."
    ],
    [
      "She was the wife of Louis XIV.",
      "She was the daughter of Louis XVI."
    ]
  ],
  [
    "u2-imperfect",
    "010",
    [
      "Tous les soirs, elle lisait.",
      "Chaque soir, elle lisait."
    ],
    [
      "Elle lit tous les soirs.",
      "Elle écrivait tous les soirs."
    ]
  ],
  [
    "u2-imperfect",
    "011",
    [
      "On était heureux.",
      "On était heureuses.",
      "On était contents.",
      "On était contentes."
    ],
    [
      "Nous sommes heureux.",
      "Nous étions tristes."
    ]
  ],
  [
    "u2-past-present-change",
    "001",
    [
      "Autrefois, je jouais au tennis ; maintenant, je joue au football."
    ],
    [
      "Avant, je jouais au foot ; maintenant, je joue au tennis.",
      "Avant je joue au tennis, maintenant je jouais au foot."
    ]
  ],
  [
    "u2-past-present-change",
    "006",
    [
      "Autrefois, elle sortait tous les week-ends."
    ],
    [
      "Avant, il sortait tous les week-ends.",
      "Avant, elle restait à la maison tous les week-ends."
    ]
  ],
  [
    "a3-speaking-conversation-rehearsal",
    "002",
    [
      "Quel âge est-ce que tu as ?",
      "Quel âge est-ce que vous avez ?"
    ],
    [
      "Quel âge a-t-elle ?",
      "Comment vas-tu ?"
    ]
  ],
  [
    "a4-end-of-year-mixed-checkpoint",
    "023",
    [
      "Demain, je vais voir mes amies parce que ça sera amusant.",
      "Demain, je vais voir mes amis car ce sera amusant.",
      "Je vais voir mes amis demain parce que ce sera amusant."
    ],
    [
      "Hier, j'ai vu mes amis parce que c'était amusant.",
      "Demain, je vais voir mes amis parce que ce sera ennuyeux."
    ]
  ],
  [
    "a4-end-of-year-mixed-checkpoint",
    "028",
    [
      "Je voyagerai en France l'an prochain.",
      "Je voyagerai en France l'année prochaine."
    ],
    [
      "L'an prochain, je voyagerai en Espagne.",
      "L'an dernier, j'ai voyagé en France."
    ]
  ],
  [
    "a4-end-of-year-mixed-checkpoint",
    "032",
    [
      "We have never taken the metro.",
      "We've never taken the underground.",
      "We have never taken the tube.",
      "We have never taken the subway.",
      "We never took the subway."
    ],
    [
      "We have always taken the metro.",
      "We have never taken the bus."
    ]
  ],
  [
    "a4-end-of-year-mixed-checkpoint",
    "035",
    [
      "Excuse me, can you repeat that?",
      "Excuse me, could you say that again?"
    ],
    [
      "Excuse me, could you speak louder?",
      "Excuse me, can I repeat?"
    ]
  ],
  [
    "u1-paris-travel",
    "026",
    [],
    [
      "from Paris",
      "near Paris"
    ]
  ],
  [
    "u1-perfect-tense",
    "016",
    [],
    [
      "Il faisait une visite.",
      "Elle a fait une visite."
    ]
  ],
  [
    "u2-leisure-time",
    "002",
    [],
    [
      "Je fais du tennis.",
      "Je suis allé nager."
    ]
  ],
  [
    "u2-leisure-time",
    "008",
    [],
    [
      "never",
      "rarely"
    ]
  ],
  [
    "u2-leisure-time",
    "009",
    [],
    [
      "toujours",
      "jamais"
    ]
  ],
  [
    "u2-leisure-time",
    "013",
    [],
    [
      "la semaine prochaine",
      "le matin"
    ]
  ],
  [
    "u2-leisure-time",
    "017",
    [],
    [
      "le matin",
      "hier soir"
    ]
  ],
  [
    "u2-leisure-time",
    "020",
    [],
    [
      "Le week-end, je joue au foot.",
      "Le week-end, j'ai joué au tennis."
    ]
  ],
  [
    "u2-revolution-marie-antoinette",
    "006",
    [],
    [
      "Marie Antoinette was born in 1793.",
      "Marie Antoinette died in 1789."
    ]
  ],
  [
    "u2-imperfect",
    "013",
    [],
    [
      "J'ai plus de temps libre.",
      "J'avais moins de temps libre."
    ]
  ],
  [
    "a1-five-tense-checkpoint",
    "024",
    [],
    [
      "L'année dernière, j'ai visité Paris.",
      "L'an prochain, je visiterai Lyon."
    ]
  ],
  [
    "a1-five-tense-checkpoint",
    "030",
    [],
    [
      "Elle fait ses devoirs après l'école.",
      "Il faisait ses devoirs après l'école."
    ]
  ],
  [
    "a5-listening-rehearsal",
    "003",
    [],
    [
      "the bus",
      "the tram"
    ]
  ]
];
let checks=0;const banks=new Map();for(const [sub,num,positive,negative] of cases){const p="content/topics/fr-y9-"+sub+".json";if(!banks.has(p))banks.set(p,JSON.parse(read(p)));const q=banks.get(p).questions.find(q=>q.id.startsWith("fr-y9-"+sub+"-"+num+"-"));if(!q)throw Error(sub+num);for(const v of positive)if(!q.answer.accepted.includes(v))throw Error(q.id+" missing approved alternative "+v);for(const m of markers){for(const v of q.answer.accepted)for(const input of [v,v.toUpperCase(),v.normalize("NFD").replace(/[\u0300-\u036f]/g,"")]){if(!m(q,input,"french",{}).ok)throw Error(q.id+" refuses "+input);checks++;}for(const input of [...negative,"asdfgh"]){if(m(q,input,"french",{}).ok)throw Error(q.id+" accepts "+input);checks++;}}}console.log(JSON.stringify({questions:cases.length,checks}));

// Export only after all preceding assertions have passed.
fs.mkdirSync("test-results",{recursive:true});
fs.writeFileSync("test-results/academic-qa-592-french-y9-more.json",JSON.stringify({checks,rows:cases.map(([sub,num])=>{const path="content/topics/fr-y9-"+sub+".json";const q=banks.get(path).questions.find(q=>q.id.startsWith("fr-y9-"+sub+"-"+num+"-"));return {questionId:q.id,source:path,disposition:"TARGETED_REGRESSION_PASS"};})},null,2)+"\n");
