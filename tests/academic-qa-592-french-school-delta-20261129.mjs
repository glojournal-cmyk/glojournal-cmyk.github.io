import fs from 'node:fs';
const read=p=>fs.readFileSync(p,'utf8');
const core=read("assets/index-BLVOhKhN.core.js"),norm=n=>new Function("return "+core.match(new RegExp("function "+n+"\\(e\\)\\{return [^}]+\\}"))[0])();
const markers=["assets/quiz-session-rWAnuDVj.js","assets/quiz-session-y8fix-20260920.js"].map(p=>{const s=read(p);return new Function("a","d","x",s.slice(s.indexOf("function A(e){"),s.indexOf("function V(e){"))+";return B;")(norm("MS"),norm("AS"),t=>t.normalize("NFC").trim());});
const qs=JSON.parse(read("content/school-update-20260926/delta.json")).topics.filter(t=>t.subject==="french").flatMap(t=>t.questions);const cases={
  "fr-y9-20260919-unit-1-holidays-and-opinions-v-ff861cb71a-meaning-production-20260926": {
    "positive": [
      "bien que ce soit",
      "bien qu'il soit",
      "bien qu'elle soit",
      "quoique ce soit"
    ],
    "negative": [
      "parce que c'est",
      "bien que c'est"
    ]
  },
  "fr-y9-20260919-unit-1-weather-and-future-v-9cc2e18c63-meaning-production-20260926": {
    "positive": [
      "je jouerai"
    ],
    "negative": [
      "je jouerais",
      "je joue",
      "je vais jouer"
    ]
  },
  "fr-y9-20260919-unit-1-weather-and-future-v-a2c732ff48-meaning-production-20260926": {
    "positive": [
      "nous jouerons",
      "on jouera"
    ],
    "negative": [
      "nous jouerions",
      "on joue",
      "nous allons jouer"
    ]
  },
  "fr-y9-20260919-unit-1-weather-and-future-v-da1325cbc4-meaning-production-20260926": {
    "positive": [
      "je serai"
    ],
    "negative": [
      "je serais",
      "j'étais"
    ]
  },
  "fr-y9-20260919-unit-1-weather-and-future-v-13cdb73875-meaning-production-20260926": {
    "positive": [
      "je ferai"
    ],
    "negative": [
      "je ferais",
      "je fais"
    ]
  },
  "fr-y9-20260919-unit-1-weather-and-future-v-97e401f52d-meaning-production-20260926": {
    "positive": [
      "je devrai"
    ],
    "negative": [
      "je devrais",
      "je dois"
    ]
  },
  "fr-y9-20260919-unit-1-weather-and-future-v-ba27fad9d3-meaning-production-20260926": {
    "positive": [
      "je pourrai"
    ],
    "negative": [
      "je pourrais",
      "je peux"
    ]
  },
  "fr-y9-20260919-unit-1-weather-and-future-v-c093f8f6a4-meaning-production-20260926": {
    "positive": [
      "je saurai"
    ],
    "negative": [
      "je saurais",
      "je sais"
    ]
  },
  "fr-y9-20260919-unit-1-weather-and-future-v-983128ce75-meaning-production-20260926": {
    "positive": [
      "je verrai"
    ],
    "negative": [
      "je verrais",
      "je vois"
    ]
  },
  "fr-y9-20260919-unit-1-weather-and-future-v-0f30478e39-meaning-production-20260926": {
    "positive": [
      "je viendrai"
    ],
    "negative": [
      "je viendrais",
      "je viens"
    ]
  },
  "fr-y9-20260919-unit-1-weather-and-future-v-980987b2e3-meaning-production-20260926": {
    "positive": [
      "ça sera",
      "ce sera",
      "cela sera",
      "il sera",
      "elle sera"
    ],
    "negative": [
      "c'était",
      "ce serait"
    ]
  },
  "fr-y9-20260919-unit-1-weather-and-future-v-316e4a6a7e-meaning-production-20260926": {
    "positive": [
      "ce qui sera"
    ],
    "negative": [
      "ce qui serait",
      "ce qui est"
    ]
  },
  "fr-y9-20260919-unit-1-weather-and-future-v-327dd3bb6a-meaning-production-20260926": {
    "positive": [
      "on verra",
      "nous verrons"
    ],
    "negative": [
      "on verrait",
      "nous voyons"
    ]
  },
  "fr-y9-20260919-unit-1-weather-and-future-v-fd75eb62f6-meaning-production-20260926": {
    "positive": [
      "ça ira",
      "tout ira bien",
      "cela ira"
    ],
    "negative": [
      "ça allait",
      "ça irait"
    ]
  },
  "fr-y9-20260919-unit-1-weather-and-future-v-9a70ce040d-meaning-production-20260926": {
    "positive": [
      "il y aura"
    ],
    "negative": [
      "il y aurait",
      "il y a"
    ]
  },
  "fr-y9-20260919-unit-1-weather-and-future-v-5ed761e016-meaning-production-20260926": {
    "positive": [
      "quand je serai plus âgé",
      "quand je serai plus âgée",
      "lorsque je serai plus âgé",
      "lorsque je serai plus âgée"
    ],
    "negative": [
      "quand j'étais plus âgé",
      "quand je serais plus âgé"
    ]
  },
  "fr-y9-20260919-unit-1-places-and-activities-v-9025eaab8a-meaning-production-20260926": {
    "positive": [
      "elle se trouve",
      "il se trouve",
      "il est situé",
      "elle est située",
      "ça se trouve",
      "cela se trouve"
    ],
    "negative": [
      "ils se trouvent",
      "il était situé"
    ]
  },
  "fr-y9-20260919-unit-1-places-and-activities-v-f8a108db76-meaning-production-20260926": {
    "positive": [
      "le bâtiment le plus haut",
      "le plus haut bâtiment",
      "l'immeuble le plus haut",
      "le plus haut immeuble"
    ],
    "negative": [
      "le bâtiment le moins haut",
      "le bâtiment le plus ancien"
    ]
  },
  "fr-y9-20260919-unit-1-places-and-activities-v-8e68b6511f-meaning-production-20260926": {
    "positive": [
      "le monument le plus ancien",
      "le plus ancien monument",
      "le plus vieux monument",
      "le monument le plus vieux"
    ],
    "negative": [
      "le monument le plus récent",
      "le monument le plus haut"
    ]
  },
  "fr-y9-20260919-unit-1-places-and-activities-v-f0f99ad8ca-meaning-production-20260926": {
    "positive": [
      "la plage la moins bondée",
      "la plage où il y a le moins de monde"
    ],
    "negative": [
      "la plage la plus bondée",
      "la plage la moins belle"
    ]
  },
  "fr-y9-20260919-unit-1-places-and-activities-v-51a4faf633-meaning-production-20260926": {
    "positive": [
      "les endroits les plus populaires",
      "les lieux les plus populaires"
    ],
    "negative": [
      "les endroits les moins populaires",
      "l'endroit le plus populaire"
    ]
  },
  "fr-y9-20260919-unit-1-cafe-and-restaurant-v-258a93835e-meaning-production-20260926": {
    "positive": [
      "Oui, merci",
      "Oui, s'il vous plaît",
      "Oui, s'il te plaît"
    ],
    "negative": [
      "Non merci",
      "Oui, je vous remercie pas"
    ]
  },
  "fr-y9-20260919-unit-2-leisure-and-reasons-v-5667bfcd40-meaning-production-20260926": {
    "positive": [
      "faire des courses",
      "faire les courses",
      "faire du shopping"
    ],
    "negative": [
      "faire du sport",
      "faire la cuisine"
    ]
  },
  "fr-y9-20260919-unit-2-leisure-and-reasons-v-09569b86a9-meaning-production-20260926": {
    "positive": [
      "être créative",
      "être créatif"
    ],
    "negative": [
      "être paresseux",
      "être créatives"
    ]
  },
  "fr-y9-20260919-unit-2-leisure-and-reasons-v-d0819d6500-meaning-production-20260926": {
    "positive": [
      "communiquer avec mes amis",
      "communiquer avec mes amies"
    ],
    "negative": [
      "communiquer avec tes amis",
      "communiquer avec mon ami"
    ]
  },
  "fr-y9-20260919-unit-2-childhood-and-imperfect-v-e388d09d7c-meaning-production-20260926": {
    "positive": [
      "ça me plaisait",
      "cela me plaisait",
      "j'aimais ça",
      "j'aimais cela",
      "je l'aimais"
    ],
    "negative": [
      "ça me déplaisait",
      "j'aime ça"
    ]
  },
  "fr-y9-20260919-unit-3-esther-la-famille-v-e30f7d5a02-meaning-production-20260926": {
    "positive": [
      "mi-longs",
      "mi-long",
      "mi-longue",
      "mi-longues",
      "de longueur moyenne"
    ],
    "negative": [
      "très longs",
      "courts"
    ]
  },
  "fr-y9-20260919-unit-3-esther-la-famille-v-7d0c48ac74-meaning-production-20260926": {
    "positive": [
      "blonds",
      "blond",
      "blonde",
      "blondes"
    ],
    "negative": [
      "bruns",
      "noirs"
    ]
  },
  "fr-y9-20260919-unit-3-esther-la-famille-v-1d1831edce-meaning-production-20260926": {
    "positive": [
      "bruns",
      "brun",
      "brune",
      "brunes",
      "marron"
    ],
    "negative": [
      "blonds",
      "bleu"
    ]
  },
  "fr-y9-20260919-unit-3-esther-la-famille-v-2c4ca3f4cd-meaning-production-20260926": {
    "positive": [
      "noirs",
      "noir",
      "noire",
      "noires"
    ],
    "negative": [
      "blanc",
      "bleu"
    ]
  },
  "fr-y9-20260919-unit-3-esther-la-famille-v-f5aa7aecbe-meaning-production-20260926": {
    "positive": [
      "bleus",
      "bleu",
      "bleue",
      "bleues"
    ],
    "negative": [
      "vert",
      "noir"
    ]
  },
  "fr-y9-20260919-unit-3-esther-la-famille-v-419853565a-meaning-production-20260926": {
    "positive": [
      "verts",
      "vert",
      "verte",
      "vertes"
    ],
    "negative": [
      "bleu",
      "rouge"
    ]
  },
  "fr-y9-20260919-unit-3-esther-chez-eugenie-v-c73434640e-meaning-production-20260926": {
    "positive": [
      "en mode"
    ],
    "negative": [
      "à mode",
      "de mode"
    ]
  },
  "fr-y9-20260919-unit-3-esther-chez-eugenie-v-8265b3bdd4-meaning-production-20260926": {
    "positive": [
      "chais pas",
      "je ne sais pas",
      "je sais pas"
    ],
    "negative": [
      "je sais",
      "je ne savais pas"
    ]
  },
  "fr-y9-20260919-unit-3-esther-le-futur-v-53befeee27-meaning-production-20260926": {
    "positive": [
      "tu le payeras",
      "tu le paieras",
      "vous le paierez",
      "vous le payerez",
      "tu la paieras",
      "tu la payeras",
      "vous la paierez",
      "vous la payerez"
    ],
    "negative": [
      "tu le paierais",
      "tu l'as payé",
      "tu ne le paieras pas"
    ]
  }
};let checks=0;for(const [id,c] of Object.entries(cases)){const q=qs.find(q=>q.id===id);if(!q)throw Error(id);for(const m of markers){for(const v of new Set([...q.answer.accepted,...c.positive]))for(const input of [v,v.toUpperCase(),v.normalize("NFD").replace(/[\u0300-\u036f]/g,"")]){if(!m(q,input,"french",{}).ok)throw Error(id+" refuses "+input);checks++;}for(const input of [...c.negative,"asdfgh"]){if(m(q,input,"french",{}).ok)throw Error(id+" accepts "+input);checks++;}}}console.log(JSON.stringify({questions:Object.keys(cases).length,checks}));

// Export only after all preceding assertions have passed.
fs.mkdirSync("test-results",{recursive:true});
fs.writeFileSync("test-results/academic-qa-592-french-school-delta.json",JSON.stringify({checks,rows:Object.keys(cases).map(questionId=>({questionId,source:"content/school-update-20260926/delta.json",disposition:"TARGETED_REGRESSION_PASS"}))},null,2)+"\n");
