// Source- and marker-verified Latin candidates (held, not imported by Home).
// 103 typed items; 67 lexical families across three exact topics.
// Source: parent-supplied July 2026 teacher-coverage revision booklet;
// marker QA: 6,768 probes across both real bundles on 2026-12-12.
// This module authorizes held integration tests only, not live activation.
const raw=[
  {
    "topicId": "la-y8-core-verbs",
    "bankBlobSha": "50f4f28eca9e9db77e4bc79415010d8999fab3fc",
    "source": "Year8_Latin_COMPLETE_Teacher_Coverage_Final.docx, Core verbs table (teacher-coverage revision booklet, July 2026)",
    "rows": [
      {
        "id": "la-y8-src-31jul-verb-01",
        "conceptId": "la-y8-concept-vocab-ambulo-ambulare-8eb4d22f55",
        "family": "la-y8-core-verbs-lexeme-ambulo",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Write the core English meaning of this verb.",
        "stimulus": {
          "text": "ambulo, ambulare",
          "direction": "Latin → English"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "walk"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-31jul-verb-02",
        "conceptId": "la-y8-concept-vocab-amo-amare-e582418e86",
        "family": "la-y8-core-verbs-lexeme-amo",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Write the core English meaning of this verb.",
        "stimulus": {
          "text": "amo, amare",
          "direction": "Latin → English"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "love, like",
            "love",
            "like"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-31jul-verb-03",
        "conceptId": "la-y8-concept-vocab-audio-audire-9460c430a5",
        "family": "la-y8-core-verbs-lexeme-audio",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Write the core English meaning of this verb.",
        "stimulus": {
          "text": "audio, audire",
          "direction": "Latin → English"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "hear, listen to",
            "hear",
            "listen to"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-31jul-verb-04",
        "conceptId": "la-y8-concept-vocab-bibo-bibere-9c3a63c08e",
        "family": "la-y8-core-verbs-lexeme-bibo",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Write the core English meaning of this verb.",
        "stimulus": {
          "text": "bibo, bibere",
          "direction": "Latin → English"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "drink"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-31jul-verb-05",
        "conceptId": "la-y8-concept-vocab-clamo-clamare-c5ff2aedc8",
        "family": "la-y8-core-verbs-lexeme-clamo",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Write the core English meaning of this verb.",
        "stimulus": {
          "text": "clamo, clamare",
          "direction": "Latin → English"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "shout"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-31jul-verb-06",
        "conceptId": "la-y8-concept-vocab-do-dare-ca7406875f",
        "family": "la-y8-core-verbs-lexeme-do",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Write the core English meaning of this verb.",
        "stimulus": {
          "text": "do, dare",
          "direction": "Latin → English"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "give"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-31jul-verb-07",
        "conceptId": "la-y8-concept-vocab-dormio-dormire-03818170d6",
        "family": "la-y8-core-verbs-lexeme-dormio",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Write the core English meaning of this verb.",
        "stimulus": {
          "text": "dormio, dormire",
          "direction": "Latin → English"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "sleep"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-31jul-verb-08",
        "conceptId": "la-y8-concept-vocab-duco-ducere-a89a7f2c70",
        "family": "la-y8-core-verbs-lexeme-duco",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Write the core English meaning of this verb.",
        "stimulus": {
          "text": "duco, ducere",
          "direction": "Latin → English"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "lead, take",
            "lead",
            "take"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-31jul-verb-09",
        "conceptId": "la-y8-concept-vocab-habeo-habere-2aab0bba0a",
        "family": "la-y8-core-verbs-lexeme-habeo",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Write the core English meaning of this verb.",
        "stimulus": {
          "text": "habeo, habere",
          "direction": "Latin → English"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "have, hold",
            "have",
            "hold"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-31jul-verb-10",
        "conceptId": "la-y8-concept-vocab-inquit-109fd5b519",
        "family": "la-y8-core-verbs-lexeme-inquam",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Write the core English meaning of this verb.",
        "stimulus": {
          "text": "inquit",
          "direction": "Latin → English"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "he/she says",
            "he says",
            "she says"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-31jul-verb-11",
        "conceptId": "la-y8-concept-vocab-inquiunt-9b1463917f",
        "family": "la-y8-core-verbs-lexeme-inquam",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Write the core English meaning of this verb.",
        "stimulus": {
          "text": "inquiunt",
          "direction": "Latin → English"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "they say"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-31jul-verb-12",
        "conceptId": "la-y8-concept-vocab-invenio-invenire-2c36af53ff",
        "family": "la-y8-core-verbs-lexeme-invenio",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Write the core English meaning of this verb.",
        "stimulus": {
          "text": "invenio, invenire",
          "direction": "Latin → English"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "find"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-31jul-verb-13",
        "conceptId": "la-y8-concept-vocab-iubeo-iubere-25d975ffde",
        "family": "la-y8-core-verbs-lexeme-iubeo",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Write the core English meaning of this verb.",
        "stimulus": {
          "text": "iubeo, iubere",
          "direction": "Latin → English"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "order"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-31jul-verb-14",
        "conceptId": "la-y8-concept-vocab-laboro-laborare-cd58c91dff",
        "family": "la-y8-core-verbs-lexeme-laboro",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Write the core English meaning of this verb.",
        "stimulus": {
          "text": "laboro, laborare",
          "direction": "Latin → English"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "work, toil",
            "work",
            "toil"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-31jul-verb-15",
        "conceptId": "la-y8-concept-vocab-lego-legere-1f0a9e9aeb",
        "family": "la-y8-core-verbs-lexeme-lego",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Write the core English meaning of this verb.",
        "stimulus": {
          "text": "lego, legere",
          "direction": "Latin → English"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "read; choose",
            "read",
            "choose"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-31jul-verb-16",
        "conceptId": "la-y8-concept-vocab-mitto-mittere-6af07d3dc6",
        "family": "la-y8-core-verbs-lexeme-mitto",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Write the core English meaning of this verb.",
        "stimulus": {
          "text": "mitto, mittere",
          "direction": "Latin → English"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "send"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-31jul-verb-17",
        "conceptId": "la-y8-concept-vocab-moneo-monere-3960a5dcf4",
        "family": "la-y8-core-verbs-lexeme-moneo",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Write the core English meaning of this verb.",
        "stimulus": {
          "text": "moneo, monere",
          "direction": "Latin → English"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "warn, advise",
            "warn",
            "advise"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-11aug-verb-18",
        "conceptId": "la-y8-concept-vocab-navigo-navigare-89c14c9da6",
        "family": "la-y8-core-verbs-lexeme-navigo",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Give the principal-parts entry shown in the booklet.",
        "stimulus": {
          "text": "sail",
          "direction": "English → Latin"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "navigo, navigare"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-11aug-verb-19",
        "conceptId": "la-y8-concept-vocab-neco-necare-36be141a30",
        "family": "la-y8-core-verbs-lexeme-neco",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Give the principal-parts entry shown in the booklet.",
        "stimulus": {
          "text": "kill",
          "direction": "English → Latin"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "neco, necare"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-11aug-verb-20",
        "conceptId": "la-y8-concept-vocab-paro-parare-461c7854aa",
        "family": "la-y8-core-verbs-lexeme-paro",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Give the principal-parts entry shown in the booklet.",
        "stimulus": {
          "text": "prepare",
          "direction": "English → Latin"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "paro, parare"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-11aug-verb-21",
        "conceptId": "la-y8-concept-vocab-porto-portare-a1a7ae7e53",
        "family": "la-y8-core-verbs-lexeme-porto",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Give the principal-parts entry shown in the booklet.",
        "stimulus": {
          "text": "carry",
          "direction": "English → Latin"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "porto, portare"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-11aug-verb-22",
        "conceptId": "la-y8-concept-vocab-pugno-pugnare-d5cb19ea89",
        "family": "la-y8-core-verbs-lexeme-pugno",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Give the principal-parts entry shown in the booklet.",
        "stimulus": {
          "text": "fight",
          "direction": "English → Latin"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "pugno, pugnare"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-11aug-verb-23",
        "conceptId": "la-y8-concept-vocab-punio-punire-41e0f1cea9",
        "family": "la-y8-core-verbs-lexeme-punio",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Give the principal-parts entry shown in the booklet.",
        "stimulus": {
          "text": "punish",
          "direction": "English → Latin"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "punio, punire"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-11aug-verb-24",
        "conceptId": "la-y8-concept-vocab-saluto-salutare-1002e2c1f7",
        "family": "la-y8-core-verbs-lexeme-saluto",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Give the principal-parts entry shown in the booklet.",
        "stimulus": {
          "text": "greet",
          "direction": "English → Latin"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "saluto, salutare"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-11aug-verb-25",
        "conceptId": "la-y8-concept-vocab-scribo-scribere-5b36eb0a6b",
        "family": "la-y8-core-verbs-lexeme-scribo",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Give the principal-parts entry shown in the booklet.",
        "stimulus": {
          "text": "write",
          "direction": "English → Latin"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "scribo, scribere"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-11aug-verb-26",
        "conceptId": "la-y8-concept-vocab-sedeo-sedere-e9954b400d",
        "family": "la-y8-core-verbs-lexeme-sedeo",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Give the principal-parts entry shown in the booklet.",
        "stimulus": {
          "text": "sit",
          "direction": "English → Latin"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "sedeo, sedere"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-11aug-verb-27",
        "conceptId": "la-y8-concept-vocab-sum-esse-425b7c6557",
        "family": "la-y8-core-verbs-lexeme-sum",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Give the principal-parts entry shown in the booklet.",
        "stimulus": {
          "text": "be",
          "direction": "English → Latin"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "sum, esse"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-11aug-verb-28",
        "conceptId": "la-y8-concept-vocab-terreo-terrere-c446fa230f",
        "family": "la-y8-core-verbs-lexeme-terreo",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Give the principal-parts entry shown in the booklet.",
        "stimulus": {
          "text": "frighten",
          "direction": "English → Latin"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "terreo, terrere"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-11aug-verb-29",
        "conceptId": "la-y8-concept-vocab-timeo-timere-437aaacdaa",
        "family": "la-y8-core-verbs-lexeme-timeo",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Give the principal-parts entry shown in the booklet.",
        "stimulus": {
          "text": "fear, be afraid",
          "direction": "English → Latin"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "timeo, timere"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-11aug-verb-30",
        "conceptId": "la-y8-concept-vocab-traho-trahere-96f4f7512e",
        "family": "la-y8-core-verbs-lexeme-traho",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Give the principal-parts entry shown in the booklet.",
        "stimulus": {
          "text": "drag",
          "direction": "English → Latin"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "traho, trahere"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-11aug-verb-31",
        "conceptId": "la-y8-concept-vocab-venio-venire-fbe4ea6ff0",
        "family": "la-y8-core-verbs-lexeme-venio",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Give the principal-parts entry shown in the booklet.",
        "stimulus": {
          "text": "come",
          "direction": "English → Latin"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "venio, venire"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-11aug-verb-32",
        "conceptId": "la-y8-concept-vocab-video-videre-ad61705462",
        "family": "la-y8-core-verbs-lexeme-video",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Give the principal-parts entry shown in the booklet.",
        "stimulus": {
          "text": "see",
          "direction": "English → Latin"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "video, videre"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-11aug-verb-33",
        "conceptId": "la-y8-concept-vocab-voco-vocare-33da70f776",
        "family": "la-y8-core-verbs-lexeme-voco",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Give the principal-parts entry shown in the booklet.",
        "stimulus": {
          "text": "call",
          "direction": "English → Latin"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "voco, vocare"
          ],
          "optionalParentheticalAnnotations": true
        }
      }
    ]
  },
  {
    "topicId": "la-y8-nouns-and-dictionary-entries",
    "bankBlobSha": "eff47e22655004e56d0bc5f4aa3e8eda4d886b1a",
    "source": "Year8_Latin_COMPLETE_Teacher_Coverage_Final.docx, Chapter 1-2 dictionary, Nouns: learn nominative + genitive + gender",
    "rows": [
      {
        "id": "la-y8-src-11aug-noun-01",
        "conceptId": "la-y8-concept-vocab-ager-agri-ede93f8607",
        "family": "la-y8-noun-lexeme-ager",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Translate the noun. The genitive is shown to help identify it.",
        "stimulus": {
          "text": "ager, agri",
          "direction": "Latin → English"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "field"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-11aug-noun-02",
        "conceptId": "la-y8-concept-vocab-amicus-amici-a26dba5ba9",
        "family": "la-y8-noun-lexeme-amicus",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Translate the noun. The genitive is shown to help identify it.",
        "stimulus": {
          "text": "amicus, amici",
          "direction": "Latin → English"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "friend"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-11aug-noun-03",
        "conceptId": "la-y8-concept-vocab-ancilla-ancillae-07ccfbb814",
        "family": "la-y8-noun-lexeme-ancilla",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Translate the noun. The genitive is shown to help identify it.",
        "stimulus": {
          "text": "ancilla, ancillae",
          "direction": "Latin → English"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "slave-girl, slave-woman",
            "slave-girl",
            "slave-woman"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-11aug-noun-04",
        "conceptId": "la-y8-concept-vocab-annus-anni-4f108f0af4",
        "family": "la-y8-noun-lexeme-annus",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Translate the noun. The genitive is shown to help identify it.",
        "stimulus": {
          "text": "annus, anni",
          "direction": "Latin → English"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "year"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-11aug-noun-05",
        "conceptId": "la-y8-concept-vocab-aqua-aquae-f23be38353",
        "family": "la-y8-noun-lexeme-aqua",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Translate the noun. The genitive is shown to help identify it.",
        "stimulus": {
          "text": "aqua, aquae",
          "direction": "Latin → English"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "water"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-11aug-noun-06",
        "conceptId": "la-y8-concept-vocab-arma-armorum-d186e5348c",
        "family": "la-y8-noun-lexeme-arma",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Translate the noun. The genitive is shown to help identify it.",
        "stimulus": {
          "text": "arma, armorum",
          "direction": "Latin → English"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "weapons"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-11aug-noun-07",
        "conceptId": "la-y8-concept-vocab-auxilium-auxilii-cf2373004b",
        "family": "la-y8-noun-lexeme-auxilium",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Translate the noun. The genitive is shown to help identify it.",
        "stimulus": {
          "text": "auxilium, auxilii",
          "direction": "Latin → English"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "help"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-11aug-noun-08",
        "conceptId": "la-y8-concept-vocab-bellum-belli-fdebe7e1a3",
        "family": "la-y8-noun-lexeme-bellum",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Translate the noun. The genitive is shown to help identify it.",
        "stimulus": {
          "text": "bellum, belli",
          "direction": "Latin → English"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "war"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-11aug-noun-09",
        "conceptId": "la-y8-concept-vocab-cibus-cibi-7ff0687b79",
        "family": "la-y8-noun-lexeme-cibus",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Translate the noun. The genitive is shown to help identify it.",
        "stimulus": {
          "text": "cibus, cibi",
          "direction": "Latin → English"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "food"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-11aug-noun-10",
        "conceptId": "la-y8-concept-vocab-dea-deae-050f3847a9",
        "family": "la-y8-noun-lexeme-dea",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Translate the noun. The genitive is shown to help identify it.",
        "stimulus": {
          "text": "dea, deae",
          "direction": "Latin → English"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "goddess"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-11aug-noun-11",
        "conceptId": "la-y8-concept-vocab-deus-dei-f27cbf0c1d",
        "family": "la-y8-noun-lexeme-deus",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Translate the noun. The genitive is shown to help identify it.",
        "stimulus": {
          "text": "deus, dei",
          "direction": "Latin → English"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "god"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-11aug-noun-12",
        "conceptId": "la-y8-concept-vocab-dominus-domini-745235cc77",
        "family": "la-y8-noun-lexeme-dominus",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Translate the noun. The genitive is shown to help identify it.",
        "stimulus": {
          "text": "dominus, domini",
          "direction": "Latin → English"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "master"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-11aug-noun-13",
        "conceptId": "la-y8-concept-vocab-donum-doni-3d0a301345",
        "family": "la-y8-noun-lexeme-donum",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Translate the noun. The genitive is shown to help identify it.",
        "stimulus": {
          "text": "donum, doni",
          "direction": "Latin → English"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "gift, present",
            "gift",
            "present"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-11aug-noun-14",
        "conceptId": "la-y8-concept-vocab-epistula-epistulae-78dacc76dd",
        "family": "la-y8-noun-lexeme-epistula",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Translate the noun. The genitive is shown to help identify it.",
        "stimulus": {
          "text": "epistula, epistulae",
          "direction": "Latin → English"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "letter"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-11aug-noun-15",
        "conceptId": "la-y8-concept-vocab-equus-equi-cef8453909",
        "family": "la-y8-noun-lexeme-equus",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Translate the noun. The genitive is shown to help identify it.",
        "stimulus": {
          "text": "equus, equi",
          "direction": "Latin → English"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "horse"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-11aug-noun-16",
        "conceptId": "la-y8-concept-vocab-femina-feminae-e249ede38a",
        "family": "la-y8-noun-lexeme-femina",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Translate the noun. The genitive is shown to help identify it.",
        "stimulus": {
          "text": "femina, feminae",
          "direction": "Latin → English"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "woman"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-11aug-noun-17",
        "conceptId": "la-y8-concept-vocab-gladius-gladii-cac8b7b50b",
        "family": "la-y8-noun-lexeme-gladius",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Translate the noun. The genitive is shown to help identify it.",
        "stimulus": {
          "text": "gladius, gladii",
          "direction": "Latin → English"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "sword"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-11aug-noun-18",
        "conceptId": "la-y8-concept-vocab-hora-horae-d51622302c",
        "family": "la-y8-noun-lexeme-hora",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Translate the noun. The genitive is shown to help identify it.",
        "stimulus": {
          "text": "hora, horae",
          "direction": "Latin → English"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "hour"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-11aug-noun-19",
        "conceptId": "la-y8-concept-vocab-hortus-horti-1ee90c23b3",
        "family": "la-y8-noun-lexeme-hortus",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Translate the noun. The genitive is shown to help identify it.",
        "stimulus": {
          "text": "hortus, horti",
          "direction": "Latin → English"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "garden"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-11aug-noun-20",
        "conceptId": "la-y8-concept-vocab-insula-insulae-fb8fa381ba",
        "family": "la-y8-noun-lexeme-insula",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Translate the noun. The genitive is shown to help identify it.",
        "stimulus": {
          "text": "insula, insulae",
          "direction": "Latin → English"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "island; block of flats",
            "island",
            "block of flats"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-11aug-noun-21",
        "conceptId": "la-y8-concept-vocab-liber-libri-4b6a0692ac",
        "family": "la-y8-noun-lexeme-liber",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Translate the noun. The genitive is shown to help identify it.",
        "stimulus": {
          "text": "liber, libri",
          "direction": "Latin → English"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "book"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-11aug-noun-22",
        "conceptId": "la-y8-concept-vocab-murus-muri-eb10f5bc7f",
        "family": "la-y8-noun-lexeme-murus",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Translate the noun. The genitive is shown to help identify it.",
        "stimulus": {
          "text": "murus, muri",
          "direction": "Latin → English"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "wall"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-11aug-noun-23",
        "conceptId": "la-y8-concept-vocab-nuntius-nuntii-869976b9dc",
        "family": "la-y8-noun-lexeme-nuntius",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Translate the noun. The genitive is shown to help identify it.",
        "stimulus": {
          "text": "nuntius, nuntii",
          "direction": "Latin → English"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "messenger"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-11aug-noun-24",
        "conceptId": "la-y8-concept-vocab-pecunia-pecuniae-f70e79a550",
        "family": "la-y8-noun-lexeme-pecunia",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Translate the noun. The genitive is shown to help identify it.",
        "stimulus": {
          "text": "pecunia, pecuniae",
          "direction": "Latin → English"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "money"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-11aug-noun-25",
        "conceptId": "la-y8-concept-vocab-periculum-periculi-3fd5923007",
        "family": "la-y8-noun-lexeme-periculum",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Translate the noun. The genitive is shown to help identify it.",
        "stimulus": {
          "text": "periculum, periculi",
          "direction": "Latin → English"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "danger"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-11aug-noun-26",
        "conceptId": "la-y8-concept-vocab-puella-puellae-4e72f2bd6c",
        "family": "la-y8-noun-lexeme-puella",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Translate the noun. The genitive is shown to help identify it.",
        "stimulus": {
          "text": "puella, puellae",
          "direction": "Latin → English"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "girl"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-11aug-noun-27",
        "conceptId": "la-y8-concept-vocab-puer-pueri-7858c3ba33",
        "family": "la-y8-noun-lexeme-puer",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Translate the noun. The genitive is shown to help identify it.",
        "stimulus": {
          "text": "puer, pueri",
          "direction": "Latin → English"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "boy"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-11aug-noun-28",
        "conceptId": "la-y8-concept-vocab-roma-romae-9a04ac063d",
        "family": "la-y8-noun-lexeme-roma",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Translate the noun. The genitive is shown to help identify it.",
        "stimulus": {
          "text": "Roma, Romae",
          "direction": "Latin → English"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "Rome"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-11aug-noun-29",
        "conceptId": "la-y8-concept-vocab-servus-servi-5ff4638748",
        "family": "la-y8-noun-lexeme-servus",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Translate the noun. The genitive is shown to help identify it.",
        "stimulus": {
          "text": "servus, servi",
          "direction": "Latin → English"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "slave"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-11aug-noun-30",
        "conceptId": "la-y8-concept-vocab-taberna-tabernae-9c1a5906bf",
        "family": "la-y8-noun-lexeme-taberna",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Translate the noun. The genitive is shown to help identify it.",
        "stimulus": {
          "text": "taberna, tabernae",
          "direction": "Latin → English"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "shop, inn",
            "shop",
            "inn"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-11aug-noun-31",
        "conceptId": "la-y8-concept-vocab-templum-templi-439f0d2b7c",
        "family": "la-y8-noun-lexeme-templum",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Translate the noun. The genitive is shown to help identify it.",
        "stimulus": {
          "text": "templum, templi",
          "direction": "Latin → English"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "temple"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-11aug-noun-32",
        "conceptId": "la-y8-concept-vocab-verbum-verbi-7db20f9911",
        "family": "la-y8-noun-lexeme-verbum",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Translate the noun. The genitive is shown to help identify it.",
        "stimulus": {
          "text": "verbum, verbi",
          "direction": "Latin → English"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "word"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-11aug-noun-33",
        "conceptId": "la-y8-concept-vocab-villa-villae-770dfb2ef7",
        "family": "la-y8-noun-lexeme-villa",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Translate the noun. The genitive is shown to help identify it.",
        "stimulus": {
          "text": "villa, villae",
          "direction": "Latin → English"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "house, country villa",
            "house",
            "country villa"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-11aug-noun-34",
        "conceptId": "la-y8-concept-vocab-vinum-vini-40e05faf56",
        "family": "la-y8-noun-lexeme-vinum",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Translate the noun. The genitive is shown to help identify it.",
        "stimulus": {
          "text": "vinum, vini",
          "direction": "Latin → English"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "wine"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-11aug-noun-35",
        "conceptId": "la-y8-concept-vocab-vir-viri-21cd9a591d",
        "family": "la-y8-noun-lexeme-vir",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Translate the noun. The genitive is shown to help identify it.",
        "stimulus": {
          "text": "vir, viri",
          "direction": "Latin → English"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "man"
          ],
          "optionalParentheticalAnnotations": true
        }
      }
    ]
  },
  {
    "topicId": "la-y8-nouns-with-genitives",
    "bankBlobSha": "8cd4e88f5978708c439951ba7f5c54588cfa2d13",
    "source": "Year8_Latin_COMPLETE_Teacher_Coverage_Final.docx, Chapter 1-2 dictionary, Nouns: learn nominative + genitive + gender",
    "rows": [
      {
        "id": "la-y8-src-31jul-noun-01",
        "conceptId": "la-y8-concept-vocab-ager-agri-ede93f8607",
        "family": "la-y8-noun-lexeme-ager",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Give the dictionary entry: nominative + genitive.",
        "stimulus": {
          "text": "field",
          "direction": "English → Latin"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "ager, agri"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-31jul-noun-02",
        "conceptId": "la-y8-concept-vocab-amicus-amici-a26dba5ba9",
        "family": "la-y8-noun-lexeme-amicus",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Give the dictionary entry: nominative + genitive.",
        "stimulus": {
          "text": "friend",
          "direction": "English → Latin"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "amicus, amici"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-31jul-noun-03",
        "conceptId": "la-y8-concept-vocab-ancilla-ancillae-07ccfbb814",
        "family": "la-y8-noun-lexeme-ancilla",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Give the dictionary entry: nominative + genitive.",
        "stimulus": {
          "text": "slave-girl, slave-woman",
          "direction": "English → Latin"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "ancilla, ancillae"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-31jul-noun-04",
        "conceptId": "la-y8-concept-vocab-annus-anni-4f108f0af4",
        "family": "la-y8-noun-lexeme-annus",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Give the dictionary entry: nominative + genitive.",
        "stimulus": {
          "text": "year",
          "direction": "English → Latin"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "annus, anni"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-31jul-noun-05",
        "conceptId": "la-y8-concept-vocab-aqua-aquae-f23be38353",
        "family": "la-y8-noun-lexeme-aqua",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Give the dictionary entry: nominative + genitive.",
        "stimulus": {
          "text": "water",
          "direction": "English → Latin"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "aqua, aquae"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-31jul-noun-06",
        "conceptId": "la-y8-concept-vocab-arma-armorum-d186e5348c",
        "family": "la-y8-noun-lexeme-arma",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Give the dictionary entry: nominative + genitive.",
        "stimulus": {
          "text": "weapons",
          "direction": "English → Latin"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "arma, armorum"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-31jul-noun-07",
        "conceptId": "la-y8-concept-vocab-auxilium-auxilii-cf2373004b",
        "family": "la-y8-noun-lexeme-auxilium",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Give the dictionary entry: nominative + genitive.",
        "stimulus": {
          "text": "help",
          "direction": "English → Latin"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "auxilium, auxilii"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-31jul-noun-08",
        "conceptId": "la-y8-concept-vocab-bellum-belli-fdebe7e1a3",
        "family": "la-y8-noun-lexeme-bellum",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Give the dictionary entry: nominative + genitive.",
        "stimulus": {
          "text": "war",
          "direction": "English → Latin"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "bellum, belli"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-31jul-noun-09",
        "conceptId": "la-y8-concept-vocab-cibus-cibi-7ff0687b79",
        "family": "la-y8-noun-lexeme-cibus",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Give the dictionary entry: nominative + genitive.",
        "stimulus": {
          "text": "food",
          "direction": "English → Latin"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "cibus, cibi"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-31jul-noun-10",
        "conceptId": "la-y8-concept-vocab-dea-deae-050f3847a9",
        "family": "la-y8-noun-lexeme-dea",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Give the dictionary entry: nominative + genitive.",
        "stimulus": {
          "text": "goddess",
          "direction": "English → Latin"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "dea, deae"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-31jul-noun-11",
        "conceptId": "la-y8-concept-vocab-deus-dei-f27cbf0c1d",
        "family": "la-y8-noun-lexeme-deus",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Give the dictionary entry: nominative + genitive.",
        "stimulus": {
          "text": "god",
          "direction": "English → Latin"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "deus, dei"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-31jul-noun-12",
        "conceptId": "la-y8-concept-vocab-dominus-domini-745235cc77",
        "family": "la-y8-noun-lexeme-dominus",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Give the dictionary entry: nominative + genitive.",
        "stimulus": {
          "text": "master",
          "direction": "English → Latin"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "dominus, domini"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-31jul-noun-13",
        "conceptId": "la-y8-concept-vocab-donum-doni-3d0a301345",
        "family": "la-y8-noun-lexeme-donum",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Give the dictionary entry: nominative + genitive.",
        "stimulus": {
          "text": "gift, present",
          "direction": "English → Latin"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "donum, doni"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-31jul-noun-14",
        "conceptId": "la-y8-concept-vocab-epistula-epistulae-78dacc76dd",
        "family": "la-y8-noun-lexeme-epistula",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Give the dictionary entry: nominative + genitive.",
        "stimulus": {
          "text": "letter",
          "direction": "English → Latin"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "epistula, epistulae"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-31jul-noun-15",
        "conceptId": "la-y8-concept-vocab-equus-equi-cef8453909",
        "family": "la-y8-noun-lexeme-equus",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Give the dictionary entry: nominative + genitive.",
        "stimulus": {
          "text": "horse",
          "direction": "English → Latin"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "equus, equi"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-31jul-noun-16",
        "conceptId": "la-y8-concept-vocab-femina-feminae-e249ede38a",
        "family": "la-y8-noun-lexeme-femina",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Give the dictionary entry: nominative + genitive.",
        "stimulus": {
          "text": "woman",
          "direction": "English → Latin"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "femina, feminae"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-31jul-noun-17",
        "conceptId": "la-y8-concept-vocab-gladius-gladii-cac8b7b50b",
        "family": "la-y8-noun-lexeme-gladius",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Give the dictionary entry: nominative + genitive.",
        "stimulus": {
          "text": "sword",
          "direction": "English → Latin"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "gladius, gladii"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-31jul-noun-18",
        "conceptId": "la-y8-concept-vocab-hora-horae-d51622302c",
        "family": "la-y8-noun-lexeme-hora",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Give the dictionary entry: nominative + genitive.",
        "stimulus": {
          "text": "hour",
          "direction": "English → Latin"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "hora, horae"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-31jul-noun-19",
        "conceptId": "la-y8-concept-vocab-hortus-horti-1ee90c23b3",
        "family": "la-y8-noun-lexeme-hortus",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Give the dictionary entry: nominative + genitive.",
        "stimulus": {
          "text": "garden",
          "direction": "English → Latin"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "hortus, horti"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-31jul-noun-20",
        "conceptId": "la-y8-concept-vocab-insula-insulae-fb8fa381ba",
        "family": "la-y8-noun-lexeme-insula",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Give the dictionary entry: nominative + genitive.",
        "stimulus": {
          "text": "island; block of flats",
          "direction": "English → Latin"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "insula, insulae"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-31jul-noun-21",
        "conceptId": "la-y8-concept-vocab-liber-libri-4b6a0692ac",
        "family": "la-y8-noun-lexeme-liber",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Give the dictionary entry: nominative + genitive.",
        "stimulus": {
          "text": "book",
          "direction": "English → Latin"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "liber, libri"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-31jul-noun-22",
        "conceptId": "la-y8-concept-vocab-murus-muri-eb10f5bc7f",
        "family": "la-y8-noun-lexeme-murus",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Give the dictionary entry: nominative + genitive.",
        "stimulus": {
          "text": "wall",
          "direction": "English → Latin"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "murus, muri"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-31jul-noun-23",
        "conceptId": "la-y8-concept-vocab-nuntius-nuntii-869976b9dc",
        "family": "la-y8-noun-lexeme-nuntius",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Give the dictionary entry: nominative + genitive.",
        "stimulus": {
          "text": "messenger",
          "direction": "English → Latin"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "nuntius, nuntii"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-31jul-noun-24",
        "conceptId": "la-y8-concept-vocab-pecunia-pecuniae-f70e79a550",
        "family": "la-y8-noun-lexeme-pecunia",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Give the dictionary entry: nominative + genitive.",
        "stimulus": {
          "text": "money",
          "direction": "English → Latin"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "pecunia, pecuniae"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-31jul-noun-25",
        "conceptId": "la-y8-concept-vocab-periculum-periculi-3fd5923007",
        "family": "la-y8-noun-lexeme-periculum",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Give the dictionary entry: nominative + genitive.",
        "stimulus": {
          "text": "danger",
          "direction": "English → Latin"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "periculum, periculi"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-31jul-noun-26",
        "conceptId": "la-y8-concept-vocab-puella-puellae-4e72f2bd6c",
        "family": "la-y8-noun-lexeme-puella",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Give the dictionary entry: nominative + genitive.",
        "stimulus": {
          "text": "girl",
          "direction": "English → Latin"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "puella, puellae"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-31jul-noun-27",
        "conceptId": "la-y8-concept-vocab-puer-pueri-7858c3ba33",
        "family": "la-y8-noun-lexeme-puer",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Give the dictionary entry: nominative + genitive.",
        "stimulus": {
          "text": "boy",
          "direction": "English → Latin"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "puer, pueri"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-31jul-noun-28",
        "conceptId": "la-y8-concept-vocab-roma-romae-9a04ac063d",
        "family": "la-y8-noun-lexeme-roma",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Give the dictionary entry: nominative + genitive.",
        "stimulus": {
          "text": "Rome",
          "direction": "English → Latin"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "Roma, Romae"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-31jul-noun-29",
        "conceptId": "la-y8-concept-vocab-servus-servi-5ff4638748",
        "family": "la-y8-noun-lexeme-servus",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Give the dictionary entry: nominative + genitive.",
        "stimulus": {
          "text": "slave",
          "direction": "English → Latin"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "servus, servi"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-31jul-noun-30",
        "conceptId": "la-y8-concept-vocab-taberna-tabernae-9c1a5906bf",
        "family": "la-y8-noun-lexeme-taberna",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Give the dictionary entry: nominative + genitive.",
        "stimulus": {
          "text": "shop, inn",
          "direction": "English → Latin"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "taberna, tabernae"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-31jul-noun-31",
        "conceptId": "la-y8-concept-vocab-templum-templi-439f0d2b7c",
        "family": "la-y8-noun-lexeme-templum",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Give the dictionary entry: nominative + genitive.",
        "stimulus": {
          "text": "temple",
          "direction": "English → Latin"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "templum, templi"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-31jul-noun-32",
        "conceptId": "la-y8-concept-vocab-verbum-verbi-7db20f9911",
        "family": "la-y8-noun-lexeme-verbum",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Give the dictionary entry: nominative + genitive.",
        "stimulus": {
          "text": "word",
          "direction": "English → Latin"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "verbum, verbi"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-31jul-noun-33",
        "conceptId": "la-y8-concept-vocab-villa-villae-770dfb2ef7",
        "family": "la-y8-noun-lexeme-villa",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Give the dictionary entry: nominative + genitive.",
        "stimulus": {
          "text": "house, country villa",
          "direction": "English → Latin"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "villa, villae"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-31jul-noun-34",
        "conceptId": "la-y8-concept-vocab-vinum-vini-40e05faf56",
        "family": "la-y8-noun-lexeme-vinum",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Give the dictionary entry: nominative + genitive.",
        "stimulus": {
          "text": "wine",
          "direction": "English → Latin"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "vinum, vini"
          ],
          "optionalParentheticalAnnotations": true
        }
      },
      {
        "id": "la-y8-src-31jul-noun-35",
        "conceptId": "la-y8-concept-vocab-vir-viri-21cd9a591d",
        "family": "la-y8-noun-lexeme-vir",
        "format": "typed_exact",
        "prompt": "TYPE THE ANSWER — Give the dictionary entry: nominative + genitive.",
        "stimulus": {
          "text": "man",
          "direction": "English → Latin"
        },
        "answer": {
          "mode": "exact_or_equivalent",
          "accepted": [
            "vir, viri"
          ],
          "optionalParentheticalAnnotations": true
        }
      }
    ]
  }
];
const freeze=x=>{if(x&&typeof x==='object'){for(const v of Object.values(x))freeze(v);Object.freeze(x)}return x};
export const REVIEWED_LATIN_MASTERY=freeze(raw);
// All existing variants are exclusion aliases only; never selectable items.
export const LATIN_MASTERY_RESERVATION_ALIASES=freeze([{"topicId":"la-y8-core-verbs","concepts":[{"conceptId":"la-y8-concept-vocab-ambulo-ambulare-8eb4d22f55","sessionFamily":"la-y8-core-verbs-lexeme-ambulo","ids":["la-y8-src-31jul-verb-01","la-y8-gen-31jul-verb-01-mc"]},{"conceptId":"la-y8-concept-vocab-amo-amare-e582418e86","sessionFamily":"la-y8-core-verbs-lexeme-amo","ids":["la-y8-src-31jul-verb-02","la-y8-gen-31jul-verb-02-mc"]},{"conceptId":"la-y8-concept-vocab-audio-audire-9460c430a5","sessionFamily":"la-y8-core-verbs-lexeme-audio","ids":["la-y8-src-31jul-verb-03","la-y8-gen-31jul-verb-03-mc"]},{"conceptId":"la-y8-concept-vocab-bibo-bibere-9c3a63c08e","sessionFamily":"la-y8-core-verbs-lexeme-bibo","ids":["la-y8-src-31jul-verb-04","la-y8-gen-31jul-verb-04-mc"]},{"conceptId":"la-y8-concept-vocab-clamo-clamare-c5ff2aedc8","sessionFamily":"la-y8-core-verbs-lexeme-clamo","ids":["la-y8-src-31jul-verb-05","la-y8-gen-31jul-verb-05-mc"]},{"conceptId":"la-y8-concept-vocab-do-dare-ca7406875f","sessionFamily":"la-y8-core-verbs-lexeme-do","ids":["la-y8-src-31jul-verb-06","la-y8-gen-31jul-verb-06-mc"]},{"conceptId":"la-y8-concept-vocab-dormio-dormire-03818170d6","sessionFamily":"la-y8-core-verbs-lexeme-dormio","ids":["la-y8-src-31jul-verb-07","la-y8-gen-31jul-verb-07-mc"]},{"conceptId":"la-y8-concept-vocab-duco-ducere-a89a7f2c70","sessionFamily":"la-y8-core-verbs-lexeme-duco","ids":["la-y8-src-31jul-verb-08","la-y8-gen-31jul-verb-08-mc"]},{"conceptId":"la-y8-concept-vocab-habeo-habere-2aab0bba0a","sessionFamily":"la-y8-core-verbs-lexeme-habeo","ids":["la-y8-src-31jul-verb-09","la-y8-gen-31jul-verb-09-mc"]},{"conceptId":"la-y8-concept-vocab-inquit-109fd5b519","sessionFamily":"la-y8-core-verbs-lexeme-inquam","ids":["la-y8-src-31jul-verb-10","la-y8-gen-31jul-verb-10-mc"]},{"conceptId":"la-y8-concept-vocab-inquiunt-9b1463917f","sessionFamily":"la-y8-core-verbs-lexeme-inquam","ids":["la-y8-src-31jul-verb-11","la-y8-gen-31jul-verb-11-mc"]},{"conceptId":"la-y8-concept-vocab-invenio-invenire-2c36af53ff","sessionFamily":"la-y8-core-verbs-lexeme-invenio","ids":["la-y8-src-31jul-verb-12","la-y8-gen-31jul-verb-12-mc"]},{"conceptId":"la-y8-concept-vocab-iubeo-iubere-25d975ffde","sessionFamily":"la-y8-core-verbs-lexeme-iubeo","ids":["la-y8-src-31jul-verb-13","la-y8-gen-31jul-verb-13-mc"]},{"conceptId":"la-y8-concept-vocab-laboro-laborare-cd58c91dff","sessionFamily":"la-y8-core-verbs-lexeme-laboro","ids":["la-y8-src-31jul-verb-14","la-y8-gen-31jul-verb-14-mc"]},{"conceptId":"la-y8-concept-vocab-lego-legere-1f0a9e9aeb","sessionFamily":"la-y8-core-verbs-lexeme-lego","ids":["la-y8-src-31jul-verb-15","la-y8-gen-31jul-verb-15-mc"]},{"conceptId":"la-y8-concept-vocab-mitto-mittere-6af07d3dc6","sessionFamily":"la-y8-core-verbs-lexeme-mitto","ids":["la-y8-src-31jul-verb-16","la-y8-gen-31jul-verb-16-mc"]},{"conceptId":"la-y8-concept-vocab-moneo-monere-3960a5dcf4","sessionFamily":"la-y8-core-verbs-lexeme-moneo","ids":["la-y8-src-31jul-verb-17","la-y8-gen-31jul-verb-17-mc"]},{"conceptId":"la-y8-concept-vocab-navigo-navigare-89c14c9da6","sessionFamily":"la-y8-core-verbs-lexeme-navigo","ids":["la-y8-src-11aug-verb-18","la-y8-gen-11aug-verb-18-mc","la-y8-gen-11aug-verb-18-restore","la-y8-gen-11aug-verb-18-tiles"]},{"conceptId":"la-y8-concept-vocab-neco-necare-36be141a30","sessionFamily":"la-y8-core-verbs-lexeme-neco","ids":["la-y8-src-11aug-verb-19","la-y8-gen-11aug-verb-19-mc","la-y8-gen-11aug-verb-19-restore","la-y8-gen-11aug-verb-19-tiles"]},{"conceptId":"la-y8-concept-vocab-paro-parare-461c7854aa","sessionFamily":"la-y8-core-verbs-lexeme-paro","ids":["la-y8-src-11aug-verb-20","la-y8-gen-11aug-verb-20-mc","la-y8-gen-11aug-verb-20-restore","la-y8-gen-11aug-verb-20-tiles"]},{"conceptId":"la-y8-concept-vocab-porto-portare-a1a7ae7e53","sessionFamily":"la-y8-core-verbs-lexeme-porto","ids":["la-y8-src-11aug-verb-21","la-y8-gen-11aug-verb-21-mc","la-y8-gen-11aug-verb-21-restore","la-y8-gen-11aug-verb-21-tiles"]},{"conceptId":"la-y8-concept-vocab-pugno-pugnare-d5cb19ea89","sessionFamily":"la-y8-core-verbs-lexeme-pugno","ids":["la-y8-src-11aug-verb-22","la-y8-gen-11aug-verb-22-mc","la-y8-gen-11aug-verb-22-restore","la-y8-gen-11aug-verb-22-tiles"]},{"conceptId":"la-y8-concept-vocab-punio-punire-41e0f1cea9","sessionFamily":"la-y8-core-verbs-lexeme-punio","ids":["la-y8-src-11aug-verb-23","la-y8-gen-11aug-verb-23-mc","la-y8-gen-11aug-verb-23-restore","la-y8-gen-11aug-verb-23-tiles"]},{"conceptId":"la-y8-concept-vocab-saluto-salutare-1002e2c1f7","sessionFamily":"la-y8-core-verbs-lexeme-saluto","ids":["la-y8-src-11aug-verb-24","la-y8-gen-11aug-verb-24-mc","la-y8-gen-11aug-verb-24-restore","la-y8-gen-11aug-verb-24-tiles"]},{"conceptId":"la-y8-concept-vocab-scribo-scribere-5b36eb0a6b","sessionFamily":"la-y8-core-verbs-lexeme-scribo","ids":["la-y8-src-11aug-verb-25","la-y8-gen-11aug-verb-25-mc","la-y8-gen-11aug-verb-25-restore","la-y8-gen-11aug-verb-25-tiles"]},{"conceptId":"la-y8-concept-vocab-sedeo-sedere-e9954b400d","sessionFamily":"la-y8-core-verbs-lexeme-sedeo","ids":["la-y8-src-11aug-verb-26","la-y8-gen-11aug-verb-26-mc","la-y8-gen-11aug-verb-26-restore","la-y8-gen-11aug-verb-26-tiles"]},{"conceptId":"la-y8-concept-vocab-sum-esse-425b7c6557","sessionFamily":"la-y8-core-verbs-lexeme-sum","ids":["la-y8-src-11aug-verb-27","la-y8-gen-11aug-verb-27-mc","la-y8-gen-11aug-verb-27-restore","la-y8-gen-11aug-verb-27-tiles"]},{"conceptId":"la-y8-concept-vocab-terreo-terrere-c446fa230f","sessionFamily":"la-y8-core-verbs-lexeme-terreo","ids":["la-y8-src-11aug-verb-28","la-y8-gen-11aug-verb-28-mc","la-y8-gen-11aug-verb-28-restore","la-y8-gen-11aug-verb-28-tiles"]},{"conceptId":"la-y8-concept-vocab-timeo-timere-437aaacdaa","sessionFamily":"la-y8-core-verbs-lexeme-timeo","ids":["la-y8-src-11aug-verb-29","la-y8-gen-11aug-verb-29-mc","la-y8-gen-11aug-verb-29-restore","la-y8-gen-11aug-verb-29-tiles"]},{"conceptId":"la-y8-concept-vocab-traho-trahere-96f4f7512e","sessionFamily":"la-y8-core-verbs-lexeme-traho","ids":["la-y8-src-11aug-verb-30","la-y8-gen-11aug-verb-30-mc","la-y8-gen-11aug-verb-30-restore","la-y8-gen-11aug-verb-30-tiles"]},{"conceptId":"la-y8-concept-vocab-venio-venire-fbe4ea6ff0","sessionFamily":"la-y8-core-verbs-lexeme-venio","ids":["la-y8-src-11aug-verb-31","la-y8-gen-11aug-verb-31-mc","la-y8-gen-11aug-verb-31-restore","la-y8-gen-11aug-verb-31-tiles"]},{"conceptId":"la-y8-concept-vocab-video-videre-ad61705462","sessionFamily":"la-y8-core-verbs-lexeme-video","ids":["la-y8-src-11aug-verb-32","la-y8-gen-11aug-verb-32-mc","la-y8-gen-11aug-verb-32-restore","la-y8-gen-11aug-verb-32-tiles"]},{"conceptId":"la-y8-concept-vocab-voco-vocare-33da70f776","sessionFamily":"la-y8-core-verbs-lexeme-voco","ids":["la-y8-src-11aug-verb-33","la-y8-gen-11aug-verb-33-mc","la-y8-gen-11aug-verb-33-restore","la-y8-gen-11aug-verb-33-tiles"]}]},{"topicId":"la-y8-nouns-and-dictionary-entries","concepts":[{"conceptId":"la-y8-concept-vocab-ager-agri-ede93f8607","sessionFamily":"la-y8-noun-lexeme-ager","ids":["la-y8-src-11aug-noun-01","la-y8-gen-11aug-noun-01-mc"]},{"conceptId":"la-y8-concept-vocab-amicus-amici-a26dba5ba9","sessionFamily":"la-y8-noun-lexeme-amicus","ids":["la-y8-src-11aug-noun-02","la-y8-gen-11aug-noun-02-mc"]},{"conceptId":"la-y8-concept-vocab-ancilla-ancillae-07ccfbb814","sessionFamily":"la-y8-noun-lexeme-ancilla","ids":["la-y8-src-11aug-noun-03","la-y8-gen-11aug-noun-03-mc"]},{"conceptId":"la-y8-concept-vocab-annus-anni-4f108f0af4","sessionFamily":"la-y8-noun-lexeme-annus","ids":["la-y8-src-11aug-noun-04","la-y8-gen-11aug-noun-04-mc"]},{"conceptId":"la-y8-concept-vocab-aqua-aquae-f23be38353","sessionFamily":"la-y8-noun-lexeme-aqua","ids":["la-y8-src-11aug-noun-05","la-y8-gen-11aug-noun-05-mc"]},{"conceptId":"la-y8-concept-vocab-arma-armorum-d186e5348c","sessionFamily":"la-y8-noun-lexeme-arma","ids":["la-y8-src-11aug-noun-06","la-y8-gen-11aug-noun-06-mc"]},{"conceptId":"la-y8-concept-vocab-auxilium-auxilii-cf2373004b","sessionFamily":"la-y8-noun-lexeme-auxilium","ids":["la-y8-src-11aug-noun-07","la-y8-gen-11aug-noun-07-mc"]},{"conceptId":"la-y8-concept-vocab-bellum-belli-fdebe7e1a3","sessionFamily":"la-y8-noun-lexeme-bellum","ids":["la-y8-src-11aug-noun-08","la-y8-gen-11aug-noun-08-mc"]},{"conceptId":"la-y8-concept-vocab-cibus-cibi-7ff0687b79","sessionFamily":"la-y8-noun-lexeme-cibus","ids":["la-y8-src-11aug-noun-09","la-y8-gen-11aug-noun-09-mc"]},{"conceptId":"la-y8-concept-vocab-dea-deae-050f3847a9","sessionFamily":"la-y8-noun-lexeme-dea","ids":["la-y8-src-11aug-noun-10","la-y8-gen-11aug-noun-10-mc"]},{"conceptId":"la-y8-concept-vocab-deus-dei-f27cbf0c1d","sessionFamily":"la-y8-noun-lexeme-deus","ids":["la-y8-src-11aug-noun-11","la-y8-gen-11aug-noun-11-mc"]},{"conceptId":"la-y8-concept-vocab-dominus-domini-745235cc77","sessionFamily":"la-y8-noun-lexeme-dominus","ids":["la-y8-src-11aug-noun-12","la-y8-gen-11aug-noun-12-mc"]},{"conceptId":"la-y8-concept-vocab-donum-doni-3d0a301345","sessionFamily":"la-y8-noun-lexeme-donum","ids":["la-y8-src-11aug-noun-13","la-y8-gen-11aug-noun-13-mc"]},{"conceptId":"la-y8-concept-vocab-epistula-epistulae-78dacc76dd","sessionFamily":"la-y8-noun-lexeme-epistula","ids":["la-y8-src-11aug-noun-14","la-y8-gen-11aug-noun-14-mc"]},{"conceptId":"la-y8-concept-vocab-equus-equi-cef8453909","sessionFamily":"la-y8-noun-lexeme-equus","ids":["la-y8-src-11aug-noun-15","la-y8-gen-11aug-noun-15-mc"]},{"conceptId":"la-y8-concept-vocab-femina-feminae-e249ede38a","sessionFamily":"la-y8-noun-lexeme-femina","ids":["la-y8-src-11aug-noun-16","la-y8-gen-11aug-noun-16-mc"]},{"conceptId":"la-y8-concept-vocab-gladius-gladii-cac8b7b50b","sessionFamily":"la-y8-noun-lexeme-gladius","ids":["la-y8-src-11aug-noun-17","la-y8-gen-11aug-noun-17-mc"]},{"conceptId":"la-y8-concept-vocab-hora-horae-d51622302c","sessionFamily":"la-y8-noun-lexeme-hora","ids":["la-y8-src-11aug-noun-18","la-y8-gen-11aug-noun-18-mc"]},{"conceptId":"la-y8-concept-vocab-hortus-horti-1ee90c23b3","sessionFamily":"la-y8-noun-lexeme-hortus","ids":["la-y8-src-11aug-noun-19","la-y8-gen-11aug-noun-19-mc"]},{"conceptId":"la-y8-concept-vocab-insula-insulae-fb8fa381ba","sessionFamily":"la-y8-noun-lexeme-insula","ids":["la-y8-src-11aug-noun-20","la-y8-gen-11aug-noun-20-mc"]},{"conceptId":"la-y8-concept-vocab-liber-libri-4b6a0692ac","sessionFamily":"la-y8-noun-lexeme-liber","ids":["la-y8-src-11aug-noun-21","la-y8-gen-11aug-noun-21-mc"]},{"conceptId":"la-y8-concept-vocab-murus-muri-eb10f5bc7f","sessionFamily":"la-y8-noun-lexeme-murus","ids":["la-y8-src-11aug-noun-22","la-y8-gen-11aug-noun-22-mc"]},{"conceptId":"la-y8-concept-vocab-nuntius-nuntii-869976b9dc","sessionFamily":"la-y8-noun-lexeme-nuntius","ids":["la-y8-src-11aug-noun-23","la-y8-gen-11aug-noun-23-mc"]},{"conceptId":"la-y8-concept-vocab-pecunia-pecuniae-f70e79a550","sessionFamily":"la-y8-noun-lexeme-pecunia","ids":["la-y8-src-11aug-noun-24","la-y8-gen-11aug-noun-24-mc"]},{"conceptId":"la-y8-concept-vocab-periculum-periculi-3fd5923007","sessionFamily":"la-y8-noun-lexeme-periculum","ids":["la-y8-src-11aug-noun-25","la-y8-gen-11aug-noun-25-mc"]},{"conceptId":"la-y8-concept-vocab-puella-puellae-4e72f2bd6c","sessionFamily":"la-y8-noun-lexeme-puella","ids":["la-y8-src-11aug-noun-26","la-y8-gen-11aug-noun-26-mc"]},{"conceptId":"la-y8-concept-vocab-puer-pueri-7858c3ba33","sessionFamily":"la-y8-noun-lexeme-puer","ids":["la-y8-src-11aug-noun-27","la-y8-gen-11aug-noun-27-mc"]},{"conceptId":"la-y8-concept-vocab-roma-romae-9a04ac063d","sessionFamily":"la-y8-noun-lexeme-roma","ids":["la-y8-src-11aug-noun-28","la-y8-gen-11aug-noun-28-mc"]},{"conceptId":"la-y8-concept-vocab-servus-servi-5ff4638748","sessionFamily":"la-y8-noun-lexeme-servus","ids":["la-y8-src-11aug-noun-29","la-y8-gen-11aug-noun-29-mc"]},{"conceptId":"la-y8-concept-vocab-taberna-tabernae-9c1a5906bf","sessionFamily":"la-y8-noun-lexeme-taberna","ids":["la-y8-src-11aug-noun-30","la-y8-gen-11aug-noun-30-mc"]},{"conceptId":"la-y8-concept-vocab-templum-templi-439f0d2b7c","sessionFamily":"la-y8-noun-lexeme-templum","ids":["la-y8-src-11aug-noun-31","la-y8-gen-11aug-noun-31-mc"]},{"conceptId":"la-y8-concept-vocab-verbum-verbi-7db20f9911","sessionFamily":"la-y8-noun-lexeme-verbum","ids":["la-y8-src-11aug-noun-32","la-y8-gen-11aug-noun-32-mc"]},{"conceptId":"la-y8-concept-vocab-villa-villae-770dfb2ef7","sessionFamily":"la-y8-noun-lexeme-villa","ids":["la-y8-src-11aug-noun-33","la-y8-gen-11aug-noun-33-mc"]},{"conceptId":"la-y8-concept-vocab-vinum-vini-40e05faf56","sessionFamily":"la-y8-noun-lexeme-vinum","ids":["la-y8-src-11aug-noun-34","la-y8-gen-11aug-noun-34-mc"]},{"conceptId":"la-y8-concept-vocab-vir-viri-21cd9a591d","sessionFamily":"la-y8-noun-lexeme-vir","ids":["la-y8-src-11aug-noun-35","la-y8-gen-11aug-noun-35-mc"]}]},{"topicId":"la-y8-nouns-with-genitives","concepts":[{"conceptId":"la-y8-concept-vocab-ager-agri-ede93f8607","sessionFamily":"la-y8-noun-lexeme-ager","ids":["la-y8-src-31jul-noun-01","la-y8-gen-31jul-noun-01-mc","la-y8-gen-31jul-noun-01-restore","la-y8-gen-31jul-noun-01-tiles"]},{"conceptId":"la-y8-concept-vocab-amicus-amici-a26dba5ba9","sessionFamily":"la-y8-noun-lexeme-amicus","ids":["la-y8-src-31jul-noun-02","la-y8-gen-31jul-noun-02-mc","la-y8-gen-31jul-noun-02-restore","la-y8-gen-31jul-noun-02-tiles"]},{"conceptId":"la-y8-concept-vocab-ancilla-ancillae-07ccfbb814","sessionFamily":"la-y8-noun-lexeme-ancilla","ids":["la-y8-src-31jul-noun-03","la-y8-gen-31jul-noun-03-mc","la-y8-gen-31jul-noun-03-restore","la-y8-gen-31jul-noun-03-tiles"]},{"conceptId":"la-y8-concept-vocab-annus-anni-4f108f0af4","sessionFamily":"la-y8-noun-lexeme-annus","ids":["la-y8-src-31jul-noun-04","la-y8-gen-31jul-noun-04-mc","la-y8-gen-31jul-noun-04-restore","la-y8-gen-31jul-noun-04-tiles"]},{"conceptId":"la-y8-concept-vocab-aqua-aquae-f23be38353","sessionFamily":"la-y8-noun-lexeme-aqua","ids":["la-y8-src-31jul-noun-05","la-y8-gen-31jul-noun-05-mc","la-y8-gen-31jul-noun-05-restore","la-y8-gen-31jul-noun-05-tiles"]},{"conceptId":"la-y8-concept-vocab-arma-armorum-d186e5348c","sessionFamily":"la-y8-noun-lexeme-arma","ids":["la-y8-src-31jul-noun-06","la-y8-gen-31jul-noun-06-mc","la-y8-gen-31jul-noun-06-restore","la-y8-gen-31jul-noun-06-tiles"]},{"conceptId":"la-y8-concept-vocab-auxilium-auxilii-cf2373004b","sessionFamily":"la-y8-noun-lexeme-auxilium","ids":["la-y8-src-31jul-noun-07","la-y8-gen-31jul-noun-07-mc","la-y8-gen-31jul-noun-07-restore","la-y8-gen-31jul-noun-07-tiles"]},{"conceptId":"la-y8-concept-vocab-bellum-belli-fdebe7e1a3","sessionFamily":"la-y8-noun-lexeme-bellum","ids":["la-y8-src-31jul-noun-08","la-y8-gen-31jul-noun-08-mc","la-y8-gen-31jul-noun-08-restore","la-y8-gen-31jul-noun-08-tiles"]},{"conceptId":"la-y8-concept-vocab-cibus-cibi-7ff0687b79","sessionFamily":"la-y8-noun-lexeme-cibus","ids":["la-y8-src-31jul-noun-09","la-y8-gen-31jul-noun-09-mc","la-y8-gen-31jul-noun-09-restore","la-y8-gen-31jul-noun-09-tiles"]},{"conceptId":"la-y8-concept-vocab-dea-deae-050f3847a9","sessionFamily":"la-y8-noun-lexeme-dea","ids":["la-y8-src-31jul-noun-10","la-y8-gen-31jul-noun-10-mc","la-y8-gen-31jul-noun-10-restore","la-y8-gen-31jul-noun-10-tiles"]},{"conceptId":"la-y8-concept-vocab-deus-dei-f27cbf0c1d","sessionFamily":"la-y8-noun-lexeme-deus","ids":["la-y8-src-31jul-noun-11","la-y8-gen-31jul-noun-11-mc","la-y8-gen-31jul-noun-11-restore","la-y8-gen-31jul-noun-11-tiles"]},{"conceptId":"la-y8-concept-vocab-dominus-domini-745235cc77","sessionFamily":"la-y8-noun-lexeme-dominus","ids":["la-y8-src-31jul-noun-12","la-y8-gen-31jul-noun-12-mc","la-y8-gen-31jul-noun-12-restore","la-y8-gen-31jul-noun-12-tiles"]},{"conceptId":"la-y8-concept-vocab-donum-doni-3d0a301345","sessionFamily":"la-y8-noun-lexeme-donum","ids":["la-y8-src-31jul-noun-13","la-y8-gen-31jul-noun-13-mc","la-y8-gen-31jul-noun-13-restore","la-y8-gen-31jul-noun-13-tiles"]},{"conceptId":"la-y8-concept-vocab-epistula-epistulae-78dacc76dd","sessionFamily":"la-y8-noun-lexeme-epistula","ids":["la-y8-src-31jul-noun-14","la-y8-gen-31jul-noun-14-mc","la-y8-gen-31jul-noun-14-restore","la-y8-gen-31jul-noun-14-tiles"]},{"conceptId":"la-y8-concept-vocab-equus-equi-cef8453909","sessionFamily":"la-y8-noun-lexeme-equus","ids":["la-y8-src-31jul-noun-15","la-y8-gen-31jul-noun-15-mc","la-y8-gen-31jul-noun-15-restore","la-y8-gen-31jul-noun-15-tiles"]},{"conceptId":"la-y8-concept-vocab-femina-feminae-e249ede38a","sessionFamily":"la-y8-noun-lexeme-femina","ids":["la-y8-src-31jul-noun-16","la-y8-gen-31jul-noun-16-mc","la-y8-gen-31jul-noun-16-restore","la-y8-gen-31jul-noun-16-tiles"]},{"conceptId":"la-y8-concept-vocab-gladius-gladii-cac8b7b50b","sessionFamily":"la-y8-noun-lexeme-gladius","ids":["la-y8-src-31jul-noun-17","la-y8-gen-31jul-noun-17-mc","la-y8-gen-31jul-noun-17-restore","la-y8-gen-31jul-noun-17-tiles"]},{"conceptId":"la-y8-concept-vocab-hora-horae-d51622302c","sessionFamily":"la-y8-noun-lexeme-hora","ids":["la-y8-src-31jul-noun-18","la-y8-gen-31jul-noun-18-mc","la-y8-gen-31jul-noun-18-restore","la-y8-gen-31jul-noun-18-tiles"]},{"conceptId":"la-y8-concept-vocab-hortus-horti-1ee90c23b3","sessionFamily":"la-y8-noun-lexeme-hortus","ids":["la-y8-src-31jul-noun-19","la-y8-gen-31jul-noun-19-mc","la-y8-gen-31jul-noun-19-restore","la-y8-gen-31jul-noun-19-tiles"]},{"conceptId":"la-y8-concept-vocab-insula-insulae-fb8fa381ba","sessionFamily":"la-y8-noun-lexeme-insula","ids":["la-y8-src-31jul-noun-20","la-y8-gen-31jul-noun-20-mc","la-y8-gen-31jul-noun-20-restore","la-y8-gen-31jul-noun-20-tiles"]},{"conceptId":"la-y8-concept-vocab-liber-libri-4b6a0692ac","sessionFamily":"la-y8-noun-lexeme-liber","ids":["la-y8-src-31jul-noun-21","la-y8-gen-31jul-noun-21-mc","la-y8-gen-31jul-noun-21-restore","la-y8-gen-31jul-noun-21-tiles"]},{"conceptId":"la-y8-concept-vocab-murus-muri-eb10f5bc7f","sessionFamily":"la-y8-noun-lexeme-murus","ids":["la-y8-src-31jul-noun-22","la-y8-gen-31jul-noun-22-mc","la-y8-gen-31jul-noun-22-restore","la-y8-gen-31jul-noun-22-tiles"]},{"conceptId":"la-y8-concept-vocab-nuntius-nuntii-869976b9dc","sessionFamily":"la-y8-noun-lexeme-nuntius","ids":["la-y8-src-31jul-noun-23","la-y8-gen-31jul-noun-23-mc","la-y8-gen-31jul-noun-23-restore","la-y8-gen-31jul-noun-23-tiles"]},{"conceptId":"la-y8-concept-vocab-pecunia-pecuniae-f70e79a550","sessionFamily":"la-y8-noun-lexeme-pecunia","ids":["la-y8-src-31jul-noun-24","la-y8-gen-31jul-noun-24-mc","la-y8-gen-31jul-noun-24-restore","la-y8-gen-31jul-noun-24-tiles"]},{"conceptId":"la-y8-concept-vocab-periculum-periculi-3fd5923007","sessionFamily":"la-y8-noun-lexeme-periculum","ids":["la-y8-src-31jul-noun-25","la-y8-gen-31jul-noun-25-mc","la-y8-gen-31jul-noun-25-restore","la-y8-gen-31jul-noun-25-tiles"]},{"conceptId":"la-y8-concept-vocab-puella-puellae-4e72f2bd6c","sessionFamily":"la-y8-noun-lexeme-puella","ids":["la-y8-src-31jul-noun-26","la-y8-gen-31jul-noun-26-mc","la-y8-gen-31jul-noun-26-restore","la-y8-gen-31jul-noun-26-tiles"]},{"conceptId":"la-y8-concept-vocab-puer-pueri-7858c3ba33","sessionFamily":"la-y8-noun-lexeme-puer","ids":["la-y8-src-31jul-noun-27","la-y8-gen-31jul-noun-27-mc","la-y8-gen-31jul-noun-27-restore","la-y8-gen-31jul-noun-27-tiles"]},{"conceptId":"la-y8-concept-vocab-roma-romae-9a04ac063d","sessionFamily":"la-y8-noun-lexeme-roma","ids":["la-y8-src-31jul-noun-28","la-y8-gen-31jul-noun-28-mc","la-y8-gen-31jul-noun-28-restore","la-y8-gen-31jul-noun-28-tiles"]},{"conceptId":"la-y8-concept-vocab-servus-servi-5ff4638748","sessionFamily":"la-y8-noun-lexeme-servus","ids":["la-y8-src-31jul-noun-29","la-y8-gen-31jul-noun-29-mc","la-y8-gen-31jul-noun-29-restore","la-y8-gen-31jul-noun-29-tiles"]},{"conceptId":"la-y8-concept-vocab-taberna-tabernae-9c1a5906bf","sessionFamily":"la-y8-noun-lexeme-taberna","ids":["la-y8-src-31jul-noun-30","la-y8-gen-31jul-noun-30-mc","la-y8-gen-31jul-noun-30-restore","la-y8-gen-31jul-noun-30-tiles"]},{"conceptId":"la-y8-concept-vocab-templum-templi-439f0d2b7c","sessionFamily":"la-y8-noun-lexeme-templum","ids":["la-y8-src-31jul-noun-31","la-y8-gen-31jul-noun-31-mc","la-y8-gen-31jul-noun-31-restore","la-y8-gen-31jul-noun-31-tiles"]},{"conceptId":"la-y8-concept-vocab-verbum-verbi-7db20f9911","sessionFamily":"la-y8-noun-lexeme-verbum","ids":["la-y8-src-31jul-noun-32","la-y8-gen-31jul-noun-32-mc","la-y8-gen-31jul-noun-32-restore","la-y8-gen-31jul-noun-32-tiles"]},{"conceptId":"la-y8-concept-vocab-villa-villae-770dfb2ef7","sessionFamily":"la-y8-noun-lexeme-villa","ids":["la-y8-src-31jul-noun-33","la-y8-gen-31jul-noun-33-mc","la-y8-gen-31jul-noun-33-restore","la-y8-gen-31jul-noun-33-tiles"]},{"conceptId":"la-y8-concept-vocab-vinum-vini-40e05faf56","sessionFamily":"la-y8-noun-lexeme-vinum","ids":["la-y8-src-31jul-noun-34","la-y8-gen-31jul-noun-34-mc","la-y8-gen-31jul-noun-34-restore","la-y8-gen-31jul-noun-34-tiles"]},{"conceptId":"la-y8-concept-vocab-vir-viri-21cd9a591d","sessionFamily":"la-y8-noun-lexeme-vir","ids":["la-y8-src-31jul-noun-35","la-y8-gen-31jul-noun-35-mc","la-y8-gen-31jul-noun-35-restore","la-y8-gen-31jul-noun-35-tiles"]}]}]);
const entryFor=t=>({subject:'latin',year:8,topicId:t.topicId,academicQA:'approved',taughtVerified:true,
 concepts:t.rows.map(q=>({conceptId:q.conceptId,sessionFamily:q.family,format:q.format,ids:[q.id]}))});
export function heldLatinMasterySource(topicId){
 const t=REVIEWED_LATIN_MASTERY.find(t=>t.topicId===topicId);
 if(!t)return null;
 const entry=entryFor(t);
 // Same noun lexeme in either direction belongs to one reservation family.
 entry.reservationEntries=LATIN_MASTERY_RESERVATION_ALIASES;
 const reviewedFamilies={academicQA:'approved',subject:'latin',year:8,topicId,
  byQuestion:Object.fromEntries(t.rows.map(q=>[q.id,{family:q.family,format:q.format}]))};
 return {entry,reviewedFamilies};
}
export function validateHeldLatinMasteryBank(topicId,questions){
 const t=REVIEWED_LATIN_MASTERY.find(x=>x.topicId===topicId);
 if(!t||!Array.isArray(questions))return false;
 for(const r of t.rows){
  const matches=questions.filter(q=>q?.id===r.id);
  if(matches.length!==1)return false;
  const q=matches[0];
  if(q.topicId!==topicId||q.status!=='enabled'||q.formal===false||q.preview===true||q._repair||
     q.format!==r.format||q.conceptId!==r.conceptId||q.prompt!==r.prompt||
     JSON.stringify(q.stimulus)!==JSON.stringify(r.stimulus)||JSON.stringify(q.answer)!==JSON.stringify(r.answer))return false;
 }
 return true;
}
