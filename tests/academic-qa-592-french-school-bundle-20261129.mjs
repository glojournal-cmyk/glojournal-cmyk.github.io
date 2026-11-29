import fs from 'node:fs';import zlib from 'node:zlib';
const read=p=>fs.readFileSync(p,'utf8');const raw=JSON.parse(zlib.gunzipSync(Buffer.from(Array.from({length:12},(_,i)=>read("content/school-update-20260919/runtime-"+String(i).padStart(2,"0")+".txt")).join(""),"base64")).toString("utf8"));if(raw.t.length!==28||raw.t.reduce((n,t)=>n+t.q.length,0)!==1157)throw Error("bundle counts");
const core=read("assets/index-BLVOhKhN.core.js"),norm=n=>new Function("return "+core.match(new RegExp("function "+n+"\\(e\\)\\{return [^}]+\\}"))[0])();
const markers=["assets/quiz-session-rWAnuDVj.js","assets/quiz-session-y8fix-20260920.js"].map(p=>{const s=read(p);return new Function("a","d","x",s.slice(s.indexOf("function A(e){"),s.indexOf("function V(e){"))+";return B;")(norm("MS"),norm("AS"),t=>t.normalize("NFC").trim());});
const qs=raw.t.filter(t=>t.s==="french").flatMap(t=>t.q).map(q=>({id:q.i,prompt:q.p,format:q.f,answer:q.a,stimulus:q.s||{},task:{label:"WRITE YOUR ANSWER",instruction:q.p}}));const cases={
  "fr-y9-20260919-francophone-culture-fb701166f719": {
    "positive": [
      "Alger",
      "Algiers"
    ],
    "negative": [
      "Paris",
      "Tunis"
    ]
  },
  "fr-y9-20260919-francophone-culture-1e47181fb842": {
    "positive": [
      "Bruxelles",
      "Brussels"
    ],
    "negative": [
      "Paris",
      "Berlin"
    ]
  },
  "fr-y9-20260919-francophone-culture-c373123aabac": {
    "positive": [
      "Berne",
      "Bern"
    ],
    "negative": [
      "Geneva",
      "Zurich"
    ]
  },
  "fr-y9-20260919-future-and-time-frames-807d5dcfd2d8": {
    "positive": [
      "Au"
    ],
    "negative": [
      "à le",
      "en",
      "à"
    ]
  },
  "fr-y9-20260919-unit-1-holidays-and-opinions-v-ff861cb71a-meaning": {
    "positive": [
      "although it is",
      "although it's",
      "even though it is",
      "even though it's"
    ],
    "negative": [
      "because it is",
      "although it was"
    ]
  },
  "fr-y9-20260919-unit-1-places-and-activities-v-d0d6e6d6eb-meaning": {
    "positive": [
      "What is the most interesting place?",
      "Which is the most interesting place?",
      "What's the most interesting place?"
    ],
    "negative": [
      "What is the least interesting place?",
      "Where is the most interesting place?"
    ]
  },
  "fr-y9-20260919-unit-1-places-and-activities-v-f8a108db76-meaning": {
    "positive": [
      "the tallest building",
      "the highest building"
    ],
    "negative": [
      "the shortest building",
      "the oldest building"
    ]
  },
  "fr-y9-20260919-unit-1-places-and-activities-v-8e68b6511f-meaning": {
    "positive": [
      "the oldest monument",
      "the most ancient monument"
    ],
    "negative": [
      "the newest monument",
      "the tallest monument"
    ]
  },
  "fr-y9-20260919-unit-1-places-and-activities-v-cf1362471a-meaning": {
    "positive": [
      "the most magical experience"
    ],
    "negative": [
      "the least magical experience",
      "the most difficult experience"
    ]
  },
  "fr-y9-20260919-unit-1-places-and-activities-v-f0f99ad8ca-meaning": {
    "positive": [
      "the least crowded beach"
    ],
    "negative": [
      "the most crowded beach",
      "the least popular beach"
    ]
  },
  "fr-y9-20260919-unit-1-places-and-activities-v-51a4faf633-meaning": {
    "positive": [
      "the most popular places",
      "the most popular locations",
      "the most popular spots"
    ],
    "negative": [
      "the least popular places",
      "the most popular place"
    ]
  },
  "fr-y9-20260919-unit-1-places-and-activities-v-ff83cf7c02-meaning": {
    "positive": [
      "the best",
      "the best one"
    ],
    "negative": [
      "the worst",
      "the better"
    ]
  },
  "fr-y9-20260919-unit-1-places-and-activities-v-15b208f864-meaning": {
    "positive": [
      "the worst",
      "the worst one"
    ],
    "negative": [
      "the best",
      "the worse"
    ]
  },
  "fr-y9-20260919-unit-1-places-and-activities-v-898e399e2b-meaning": {
    "positive": [
      "one of the tallest",
      "one of the highest"
    ],
    "negative": [
      "one of the shortest",
      "the tallest"
    ]
  },
  "fr-y9-20260919-unit-1-places-and-activities-v-ef7d6b1dd7-meaning": {
    "positive": [
      "one of the most famous",
      "one of the best known"
    ],
    "negative": [
      "one of the least famous",
      "the most famous"
    ]
  },
  "fr-y9-20260919-unit-1-places-and-activities-96ccec8e3b1c": {
    "positive": [
      "La plage la moins bondée.",
      "La plage où il y a le moins de monde."
    ],
    "negative": [
      "La plage la plus bondée.",
      "La plage la moins belle."
    ]
  },
  "fr-y9-20260919-unit-1-places-and-activities-f3b2b011c105": {
    "positive": [
      "Les endroits les plus populaires.",
      "Les lieux les plus populaires."
    ],
    "negative": [
      "Les endroits les moins populaires.",
      "L'endroit le plus populaire."
    ]
  },
  "fr-y9-20260919-unit-1-weather-and-future-v-9cc2e18c63-meaning": {
    "positive": [
      "I will play",
      "I'll play"
    ],
    "negative": [
      "I would play",
      "I played"
    ]
  },
  "fr-y9-20260919-unit-1-weather-and-future-v-e2e30650b5-meaning": {
    "positive": [
      "you will play",
      "you'll play"
    ],
    "negative": [
      "you would play",
      "he will play"
    ]
  },
  "fr-y9-20260919-unit-1-weather-and-future-v-e6eaf966f5-meaning": {
    "positive": [
      "he will play",
      "he'll play"
    ],
    "negative": [
      "she will play",
      "he would play"
    ]
  },
  "fr-y9-20260919-unit-1-weather-and-future-v-a2c732ff48-meaning": {
    "positive": [
      "we will play",
      "we'll play"
    ],
    "negative": [
      "they will play",
      "we would play"
    ]
  },
  "fr-y9-20260919-unit-1-weather-and-future-v-76fc1e4b40-meaning": {
    "positive": [
      "you will play",
      "you'll play"
    ],
    "negative": [
      "we will play",
      "you would play"
    ]
  },
  "fr-y9-20260919-unit-1-weather-and-future-v-d352d6da2e-meaning": {
    "positive": [
      "they will play",
      "they'll play"
    ],
    "negative": [
      "he will play",
      "they would play"
    ]
  },
  "fr-y9-20260919-unit-1-weather-and-future-v-13cdb73875-meaning": {
    "positive": [
      "I will do",
      "I will make",
      "I'll do",
      "I'll make"
    ],
    "negative": [
      "I would do",
      "I did"
    ]
  },
  "fr-y9-20260919-unit-1-weather-and-future-v-7527ce5daf-meaning": {
    "positive": [
      "I will go",
      "I'll go"
    ],
    "negative": [
      "I would go",
      "I went"
    ]
  },
  "fr-y9-20260919-unit-1-weather-and-future-v-ba27fad9d3-meaning": {
    "positive": [
      "I will be able to",
      "I'll be able to"
    ],
    "negative": [
      "I would be able to",
      "I was able to"
    ]
  },
  "fr-y9-20260919-unit-1-weather-and-future-v-c093f8f6a4-meaning": {
    "positive": [
      "I will know",
      "I'll know"
    ],
    "negative": [
      "I would know",
      "I knew"
    ]
  },
  "fr-y9-20260919-unit-1-weather-and-future-v-983128ce75-meaning": {
    "positive": [
      "I will see",
      "I'll see"
    ],
    "negative": [
      "I would see",
      "I saw"
    ]
  },
  "fr-y9-20260919-unit-1-weather-and-future-v-0f30478e39-meaning": {
    "positive": [
      "I will come",
      "I'll come"
    ],
    "negative": [
      "I would come",
      "I came"
    ]
  },
  "fr-y9-20260919-unit-1-weather-and-future-v-980987b2e3-meaning": {
    "positive": [
      "it will be",
      "it'll be",
      "that will be",
      "that'll be"
    ],
    "negative": [
      "it would be",
      "it was"
    ]
  },
  "fr-y9-20260919-unit-1-weather-and-future-v-316e4a6a7e-meaning": {
    "positive": [
      "which will be",
      "which'll be"
    ],
    "negative": [
      "which would be",
      "which was"
    ]
  },
  "fr-y9-20260919-unit-1-weather-and-future-v-327dd3bb6a-meaning": {
    "positive": [
      "we will see",
      "we'll see"
    ],
    "negative": [
      "we would see",
      "we saw"
    ]
  },
  "fr-y9-20260919-unit-1-weather-and-future-v-5ed761e016-meaning": {
    "positive": [
      "when I am older",
      "when I'm older",
      "when I grow up",
      "when I get older"
    ],
    "negative": [
      "when I was younger",
      "when I was older"
    ]
  },
  "fr-y9-20260919-unit-2-childhood-and-imperfect-v-13b5f4c5fd-meaning": {
    "positive": [
      "when I was smaller",
      "when I was younger",
      "when I was little"
    ],
    "negative": [
      "when I am older",
      "when I was taller"
    ]
  },
  "fr-y9-20260919-unit-2-childhood-and-imperfect-v-324709a1ba-meaning": {
    "positive": [
      "when I was five",
      "when I was five years old",
      "when I was 5",
      "when I was 5 years old"
    ],
    "negative": [
      "when I was six",
      "when I am five"
    ]
  },
  "fr-y9-20260919-unit-2-childhood-and-imperfect-v-dcdd616fe6-meaning": {
    "positive": [
      "at that time",
      "back then",
      "at the time",
      "in those days"
    ],
    "negative": [
      "next year",
      "nowadays"
    ]
  },
  "fr-y9-20260919-unit-2-childhood-and-imperfect-v-094e270f69-meaning": {
    "positive": [
      "kind",
      "nice",
      "friendly"
    ],
    "negative": [
      "unkind",
      "lazy"
    ]
  },
  "fr-y9-20260919-unit-2-childhood-and-imperfect-v-d132a889e0-meaning": {
    "positive": [
      "nice",
      "pleasant",
      "friendly",
      "likeable",
      "likable"
    ],
    "negative": [
      "unfriendly",
      "unpleasant"
    ]
  },
  "fr-y9-20260919-unit-2-childhood-and-imperfect-v-2ddc963bdf-meaning": {
    "positive": [
      "hardworking",
      "hard-working",
      "hard working",
      "industrious"
    ],
    "negative": [
      "lazy",
      "unkind"
    ]
  },
  "fr-y9-20260919-unit-2-childhood-and-imperfect-v-6b492e238a-meaning": {
    "positive": [
      "I used to wear",
      "I was wearing",
      "I wore",
      "I used to carry",
      "I was carrying",
      "I carried"
    ],
    "negative": [
      "I will wear",
      "she used to wear"
    ]
  },
  "fr-y9-20260919-unit-2-childhood-and-imperfect-1e3239a238e6": {
    "positive": [
      "Nous dansions quand nous étions petits.",
      "Nous dansions quand nous étions petites."
    ],
    "negative": [
      "Nous dansons quand nous étions petits.",
      "Nous danserons quand nous étions petits."
    ]
  },
  "fr-y9-20260919-unit-2-childhood-and-imperfect-dfa2be9d1170": {
    "positive": [
      "Quand j'avais cinq ans, j'étais timide.",
      "Quand j'avais 5 ans, j'étais timide.",
      "À cinq ans, j'étais timide.",
      "J'étais timide quand j'avais cinq ans.",
      "Lorsque j'avais cinq ans, j'étais timide."
    ],
    "negative": [
      "Quand j'avais cinq ans, j'étais extraverti.",
      "Quand j'avais six ans, j'étais timide."
    ]
  },
  "fr-y9-20260919-unit-2-leisure-and-reasons-v-b5b4954c95-meaning": {
    "positive": [
      "What do you like doing?",
      "What do you like to do?",
      "What do you enjoy doing?"
    ],
    "negative": [
      "What do you hate doing?",
      "What did you like doing?"
    ]
  },
  "fr-y9-20260919-unit-2-leisure-and-reasons-v-5667bfcd40-meaning": {
    "positive": [
      "to go shopping",
      "go shopping",
      "to do the shopping",
      "do the shopping"
    ],
    "negative": [
      "to go swimming",
      "to go running"
    ]
  },
  "fr-y9-20260919-unit-2-leisure-and-reasons-v-a6511dd36a-meaning": {
    "positive": [
      "to mess about",
      "mess about",
      "to mess around",
      "mess around",
      "to do silly things",
      "to misbehave",
      "misbehave"
    ],
    "negative": [
      "to behave well",
      "to do homework"
    ]
  },
  "fr-y9-20260919-unit-2-leisure-and-reasons-v-f7032b911d-meaning": {
    "positive": [
      "great",
      "brilliant",
      "excellent",
      "cool",
      "nice"
    ],
    "negative": [
      "awful",
      "boring"
    ]
  },
  "fr-y9-20260919-unit-2-leisure-and-reasons-v-6f7bd2bf70-meaning": {
    "positive": [
      "exciting",
      "thrilling",
      "fascinating",
      "gripping"
    ],
    "negative": [
      "boring",
      "dull"
    ]
  },
  "fr-y9-20260919-unit-2-leisure-and-reasons-v-8cd0914785-meaning": {
    "positive": [
      "to be organised",
      "to be organized",
      "be organised",
      "be organized"
    ],
    "negative": [
      "to be disorganised",
      "to organise"
    ]
  },
  "fr-y9-20260919-unit-2-leisure-and-reasons-v-b4b118e6b4-meaning": {
    "positive": [
      "for as long as I can remember",
      "as far back as I can remember",
      "since forever",
      "always"
    ],
    "negative": [
      "since yesterday",
      "never"
    ]
  },
  "fr-y9-20260919-unit-2-leisure-and-reasons-v-5d6fb69413-meaning": {
    "positive": [
      "quite a lot",
      "quite a bit",
      "not bad"
    ],
    "negative": [
      "not at all",
      "very bad"
    ]
  },
  "fr-y9-20260919-unit-2-leisure-and-reasons-67fcd0ee9e30": {
    "positive": [
      "J'aime lire parce que ça me permet de m'évader.",
      "J'aime lire car cela me permet de m'évader.",
      "J'aime lire parce que cela me permet de m'évader.",
      "J'aime lire car ça me permet de m'évader.",
      "J'aime la lecture parce qu'elle me permet de m'évader."
    ],
    "negative": [
      "Je déteste lire parce que ça me permet de m'évader.",
      "J'aime lire parce que ça m'ennuie."
    ]
  },
  "fr-y9-20260919-unit-3-esther-chez-eugenie-v-ce8cd67337-meaning": {
    "positive": [
      "our flat",
      "our apartment"
    ],
    "negative": [
      "my flat",
      "their apartment"
    ]
  },
  "fr-y9-20260919-unit-3-esther-chez-eugenie-v-c73434640e-meaning": {
    "positive": [
      "in ... mode",
      "in mode",
      "in holiday mode",
      "in vacation mode",
      "in the style of"
    ],
    "negative": [
      "fashionable",
      "out of fashion"
    ]
  },
  "fr-y9-20260919-unit-3-esther-chez-eugenie-v-8265b3bdd4-meaning": {
    "positive": [
      "I do not know",
      "I don't know"
    ],
    "negative": [
      "I know",
      "I didn't know"
    ]
  },
  "fr-y9-20260919-unit-3-esther-chez-eugenie-v-9053ccd7ae-meaning": {
    "positive": [
      "very",
      "totally",
      "really",
      "very much",
      "extremely"
    ],
    "negative": [
      "slightly",
      "not at all"
    ]
  },
  "fr-y9-20260919-unit-3-esther-la-famille-v-869b3135ea-meaning": {
    "positive": [
      "in Paris",
      "to Paris"
    ],
    "negative": [
      "from Paris",
      "near Paris"
    ]
  },
  "fr-y9-20260919-unit-3-esther-la-famille-v-843fc773f8-meaning": {
    "positive": [
      "banned",
      "forbidden",
      "prohibited",
      "not allowed"
    ],
    "negative": [
      "allowed",
      "permitted"
    ]
  },
  "fr-y9-20260919-useful-language-and-connectors-v-87c627aef4-meaning": {
    "positive": [
      "it pleases me",
      "I like it",
      "I enjoy it",
      "I like that"
    ],
    "negative": [
      "I dislike it",
      "it pleases him"
    ]
  },
  "fr-y9-20260919-useful-language-and-connectors-v-e61713583c-meaning": {
    "positive": [
      "anyway",
      "in any case",
      "in any event",
      "anyhow",
      "at any rate"
    ],
    "negative": [
      "never",
      "therefore"
    ]
  }
},reviews=["fr-y9-20260919-unit-1-places-and-activities-470bfeb88f7f","fr-y9-20260919-unit-2-childhood-and-imperfect-6c0f77f37cbc","fr-y9-20260919-unit-3-esther-le-futur-c939bb6ec17b"];Object.assign(cases,{"fr-y9-20260919-unit-1-weather-and-future-v-f497b7d52e-meaning":{"positive":["I will have","I'll have"],"negative":["I would have","I had"]},"fr-y9-20260919-unit-1-weather-and-future-v-da1325cbc4-meaning":{"positive":["I will be","I'll be"],"negative":["I would be","I was"]},"fr-y9-20260919-unit-1-weather-and-future-v-97e401f52d-meaning":{"positive":["I will have to","I'll have to"],"negative":["I would have to","I had to"]}});let checks=0;for(const [id,c] of Object.entries(cases)){const q=qs.find(q=>q.id===id);if(!q)throw Error(id);for(const m of markers){for(const v of new Set([...q.answer.accepted,...c.positive]))for(const input of [v,v.toUpperCase(),v.normalize("NFD").replace(/[\u0300-\u036f]/g,"")]){if(!m(q,input,"french",{}).ok)throw Error(id+" refuses "+input);checks++;}for(const input of [...c.negative,"asdfgh"]){if(m(q,input,"french",{}).ok)throw Error(id+" accepts "+input);checks++;}}}for(const id of reviews){const q=qs.find(q=>q.id===id);for(const m of markers)for(const input of [...q.answer.accepted,"asdfgh",q.answer.markPoints?.join(" ")||"je"]){const r=m(q,input,"french",{});if(r.ok||r.score!==0||r.total!==0||!r.reviewOnly)throw Error(id+" review-only leaked");checks++;}}console.log(JSON.stringify({questions:Object.keys(cases).length,reviewOnly:reviews.length,checks}));

// Export only after all preceding assertions have passed.
fs.mkdirSync("test-results",{recursive:true});
fs.writeFileSync("test-results/academic-qa-592-french-school-bundle.json",JSON.stringify({checks,rows:[...Object.keys(cases).map(questionId=>({questionId,source:"content/school-update-20260919/runtime-*.txt",disposition:"TARGETED_REGRESSION_PASS"})),...reviews.map(questionId=>({questionId,source:"content/school-update-20260919/runtime-*.txt",disposition:"REVIEW_ONLY_SAFETY_PASS"}))]},null,2)+"\n");
