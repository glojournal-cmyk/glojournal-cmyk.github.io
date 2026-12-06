// Carry forward existing approval only: no changed or additional approved IDs.
// Original bank blob e5bc55488923ebd93048fa4625a68611a423558d; replacement ed5b36f1e43aa7fae1b2f92098e3d353cd9b19d3.
// 12 non-whitelisted items received answer alternatives. All approved items were identical.
import fs from 'node:fs';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import {V3_ACADEMIC_WHITELIST} from '../assets/daily-v3-approved-content-20261122.js';
const original=[
  {
    "id": "fr-y8-src-fr-12-0936-je-fais-mes-devoirs-apres-le-college",
    "conceptId": "fr-y8-concept-vocab-je-fais-mes-devoirs-apres-le-c78f090eea",
    "topicId": "fr-y8-s12-ks3-extension-irregular-verbs",
    "topic": "KS3 extension irregular verbs",
    "format": "mc_single",
    "prompt": "TRANSLATE INTO ENGLISH — Translate the quoted French into English.\nJe fais mes devoirs après le collège.",
    "difficulty": 1,
    "status": "enabled",
    "options": [
      "I do my homework after school.",
      "I read a book in the evening.",
      "I have breakfast at seven o’clock.",
      "I want to buy a baguette."
    ],
    "answer": {
      "mode": "choice",
      "accepted": [
        "I do my homework after school."
      ]
    },
    "stimulus": {
      "text": "Je fais mes devoirs après le collège."
    },
    "feedback": {
      "short": "« Je fais mes devoirs après le collège. » means « I do my homework after school. » in the teacher coverage. Use the complete chunk rather than guessing from one familiar word.",
      "steps": [
        "The source pair is: Je fais mes devoirs après le collège. ↔ I do my homework after school.",
        "Keep an article when it is part of the taught noun chunk.",
        "Accents remain visible in the model but are not deducted in typed answers.",
        "Identify the defining feature before comparing the options. Select the one option that satisfies every part of the prompt. French accents should be corrected and shown, but a missing accent alone does not lose the mark."
      ],
      "commonError": "Do not guess from one familiar word; answer the complete tested chunk.",
      "remember": "Cover the English and retrieve it from the French chunk: Je fais mes devoirs après le collège."
    },
    "task": {
      "label": "TRANSLATE INTO ENGLISH",
      "instruction": "Translate the quoted French into English."
    },
    "preview": false,
    "ordinary": true
  },
  {
    "id": "fr-y8-src-fr-12-0940-je-veux-acheter-une-baguette",
    "conceptId": "fr-y8-concept-vocab-je-veux-acheter-une-baguette-5b3b7eb3a5",
    "topicId": "fr-y8-s12-ks3-extension-irregular-verbs",
    "topic": "KS3 extension irregular verbs",
    "format": "mc_single",
    "prompt": "TRANSLATE INTO ENGLISH — Translate the quoted French into English.\nJe veux acheter une baguette.",
    "difficulty": 1,
    "status": "enabled",
    "options": [
      "I want to buy a baguette.",
      "I come to school by bus.",
      "I read a book in the evening.",
      "I do my homework after school."
    ],
    "answer": {
      "mode": "choice",
      "accepted": [
        "I want to buy a baguette."
      ]
    },
    "stimulus": {
      "text": "Je veux acheter une baguette."
    },
    "feedback": {
      "short": "« Je veux acheter une baguette. » means « I want to buy a baguette. » in the teacher coverage. Use the complete chunk rather than guessing from one familiar word.",
      "steps": [
        "The source pair is: Je veux acheter une baguette. ↔ I want to buy a baguette.",
        "Keep an article when it is part of the taught noun chunk.",
        "Accents remain visible in the model but are not deducted in typed answers.",
        "Identify the defining feature before comparing the options. Select the one option that satisfies every part of the prompt. French accents should be corrected and shown, but a missing accent alone does not lose the mark."
      ],
      "commonError": "Do not guess from one familiar word; answer the complete tested chunk.",
      "remember": "Cover the English and retrieve it from the French chunk: Je veux acheter une baguette."
    },
    "task": {
      "label": "TRANSLATE INTO ENGLISH",
      "instruction": "Translate the quoted French into English."
    },
    "preview": false,
    "ordinary": true
  },
  {
    "id": "fr-y8-src-fr-12-0944-je-prends-le-petit-dejeuner-a-sept-heures",
    "conceptId": "fr-y8-concept-vocab-je-prends-le-petit-dejeuner--27f21e4788",
    "topicId": "fr-y8-s12-ks3-extension-irregular-verbs",
    "topic": "KS3 extension irregular verbs",
    "format": "mc_single",
    "prompt": "TRANSLATE INTO ENGLISH — Translate the quoted French into English.\nJe prends le petit déjeuner à sept heures.",
    "difficulty": 1,
    "status": "enabled",
    "options": [
      "I have breakfast at seven o’clock.",
      "I do my homework after school.",
      "I read a book in the evening.",
      "I want to buy a baguette."
    ],
    "answer": {
      "mode": "choice",
      "accepted": [
        "I have breakfast at seven o’clock."
      ]
    },
    "stimulus": {
      "text": "Je prends le petit déjeuner à sept heures."
    },
    "feedback": {
      "short": "« Je prends le petit déjeuner à sept heures. » means « I have breakfast at seven o’clock. » in the teacher coverage. Use the complete chunk rather than guessing from one familiar word.",
      "steps": [
        "The source pair is: Je prends le petit déjeuner à sept heures. ↔ I have breakfast at seven o’clock.",
        "Keep an article when it is part of the taught noun chunk.",
        "Accents remain visible in the model but are not deducted in typed answers.",
        "Identify the defining feature before comparing the options. Select the one option that satisfies every part of the prompt. French accents should be corrected and shown, but a missing accent alone does not lose the mark."
      ],
      "commonError": "Do not guess from one familiar word; answer the complete tested chunk.",
      "remember": "Cover the English and retrieve it from the French chunk: Je prends le petit déjeuner à sept heures."
    },
    "task": {
      "label": "TRANSLATE INTO ENGLISH",
      "instruction": "Translate the quoted French into English."
    },
    "preview": false,
    "ordinary": true
  },
  {
    "id": "fr-y8-src-fr-12-0948-je-lis-un-livre-le-soir",
    "conceptId": "fr-y8-concept-vocab-je-lis-un-livre-le-soir-858ad927e9",
    "topicId": "fr-y8-s12-ks3-extension-irregular-verbs",
    "topic": "KS3 extension irregular verbs",
    "format": "mc_single",
    "prompt": "TRANSLATE INTO ENGLISH — Translate the quoted French into English.\nJe lis un livre le soir.",
    "difficulty": 1,
    "status": "enabled",
    "options": [
      "I read a book in the evening.",
      "I do my homework after school.",
      "I have breakfast at seven o’clock.",
      "I want to buy a baguette."
    ],
    "answer": {
      "mode": "choice",
      "accepted": [
        "I read a book in the evening."
      ]
    },
    "stimulus": {
      "text": "Je lis un livre le soir."
    },
    "feedback": {
      "short": "« Je lis un livre le soir. » means « I read a book in the evening. » in the teacher coverage. Use the complete chunk rather than guessing from one familiar word.",
      "steps": [
        "The source pair is: Je lis un livre le soir. ↔ I read a book in the evening.",
        "Keep an article when it is part of the taught noun chunk.",
        "Accents remain visible in the model but are not deducted in typed answers.",
        "Identify the defining feature before comparing the options. Select the one option that satisfies every part of the prompt. French accents should be corrected and shown, but a missing accent alone does not lose the mark."
      ],
      "commonError": "Do not guess from one familiar word; answer the complete tested chunk.",
      "remember": "Cover the English and retrieve it from the French chunk: Je lis un livre le soir."
    },
    "task": {
      "label": "TRANSLATE INTO ENGLISH",
      "instruction": "Translate the quoted French into English."
    },
    "preview": false,
    "ordinary": true
  },
  {
    "id": "fr-y8-src-fr-12-0952-je-viens-a-l-ecole-en-bus",
    "conceptId": "fr-y8-concept-vocab-je-viens-a-l-ecole-en-bus-1242b667d5",
    "topicId": "fr-y8-s12-ks3-extension-irregular-verbs",
    "topic": "KS3 extension irregular verbs",
    "format": "mc_single",
    "prompt": "TRANSLATE INTO ENGLISH — Translate the quoted French into English.\nJe viens à l’école en bus.",
    "difficulty": 1,
    "status": "enabled",
    "options": [
      "I come to school by bus.",
      "I want to buy a baguette.",
      "I read a book in the evening.",
      "I do my homework after school."
    ],
    "answer": {
      "mode": "choice",
      "accepted": [
        "I come to school by bus."
      ]
    },
    "stimulus": {
      "text": "Je viens à l’école en bus."
    },
    "feedback": {
      "short": "« Je viens à l’école en bus. » means « I come to school by bus. » in the teacher coverage. Use the complete chunk rather than guessing from one familiar word.",
      "steps": [
        "The source pair is: Je viens à l’école en bus. ↔ I come to school by bus.",
        "Keep an article when it is part of the taught noun chunk.",
        "Accents remain visible in the model but are not deducted in typed answers.",
        "Identify the defining feature before comparing the options. Select the one option that satisfies every part of the prompt. French accents should be corrected and shown, but a missing accent alone does not lose the mark."
      ],
      "commonError": "Do not guess from one familiar word; answer the complete tested chunk.",
      "remember": "Cover the English and retrieve it from the French chunk: Je viens à l’école en bus."
    },
    "task": {
      "label": "TRANSLATE INTO ENGLISH",
      "instruction": "Translate the quoted French into English."
    },
    "preview": false,
    "ordinary": true
  }
];
const src=fs.readFileSync(new URL('../content/topics/fr-y8-s12-ks3-extension-irregular-verbs.json',import.meta.url),'utf8');
const d=JSON.parse(src);
const e=V3_ACADEMIC_WHITELIST.french.find(t=>t.topicId===d.topicId);
assert.equal(e.academicQA,'approved');
assert.equal(e.taughtVerified,true);
assert.deepEqual(e.concepts.flatMap(g=>g.ids),original.map(q=>q.id));
assert.equal(crypto.createHash('sha1').update('blob '+Buffer.byteLength(src)+'\0').update(src).digest('hex'),e.bankSourceSha);
for(const q of original)assert.deepEqual(d.questions.filter(v=>v.id===q.id),[q],q.id);
console.log('PASS 5 unchanged previously approved French items and exact source pin');
