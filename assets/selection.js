import {guided} from './guided-index.js'
import {claims} from './claim-index.js'
import {groups} from './structured-index.js'
import {reviewed,files} from './register-index.js'
// The high-priority clips still need listening review. Keep their original
// IDs, marks and packet reader available for plans already issued.
export const automaticListeningHold = id => pendingListening.has(id);
const pendingListening=new Set([
 'fr-y8-gen-fv-19-0426-l-eps-listen',
 'fr-y8-gen-fv-19-0443-je-ne-comprends-rien-en-listen',
 'fr-y8-gen-fv-24-0476-mille-listen',
 'fr-y8-gen-fv-11-0318-mille-listen',
 'fr-y8-gen-fv-11-0313-quatre-vingt-un-listen',
 'fr-y8-gen-fv-25-0503-une-gomme-listen',
 'fr-y8-gen-fv-19-0441-je-suis-faible-en-listen'
]);
const scopeById={...{"fr-school-1-02":"fr-y9-20260919-unit-1-holidays-and-opinions","fr-school-1-03":"fr-y9-20260919-unit-1-holidays-and-opinions","fr-school-1-06":"fr-y9-u3-adjectives-social-daily-life","fr-school-1-07":"fr-y9-u3-adjectives-social-daily-life","fr-school-1-11":"fr-y9-u3-adjectives-social-daily-life","fr-school-1-12":"fr-y9-u3-adjectives-social-daily-life","fr-school-1-14":"fr-y9-u3-adjectives-social-daily-life","fr-school-1-15":"fr-y9-u3-adjectives-social-daily-life","fr-school-1-18":"fr-y9-u3-adjectives-social-daily-life","fr-school-1-20":"fr-y9-u3-adjectives-social-daily-life","fr-school-1-21":"fr-y9-u3-adjectives-social-daily-life","fr-school-1-22":"fr-y9-u3-adjectives-social-daily-life","fr-school-1-27":"fr-y9-u3-adjectives-social-daily-life","fr-school-1-34":"fr-y9-u3-adjectives-social-daily-life","fr-school-1-36":"fr-y9-u3-adjectives-social-daily-life","fr-school-1-38":"fr-y9-u3-adjectives-social-daily-life","fr-school-1-39":"fr-y9-u3-adjectives-social-daily-life","fr-school-1-40":"fr-y9-u3-adjectives-social-daily-life","fr-school-1-41":"fr-y9-u3-adjectives-social-daily-life","fr-school-1-42":"fr-y9-u3-adjectives-social-daily-life","fr-school-1-50":"fr-y9-u3-adjectives-social-daily-life","fr-school-1-51":"fr-y9-u3-adjectives-social-daily-life","fr-school-1-64":"fr-y9-u1-paris-travel","fr-school-1-67":"fr-y9-u1-paris-travel","fr-school-1-68":"fr-y9-u1-paris-travel","la-conj-20260928-a5":"la-y9-s01-regular-verbs","la-conj-20260928-c1":"la-y9-s01-regular-verbs","la-conj-20260928-c10":"la-y9-s01-regular-verbs","la-conj-20260928-c11":"la-y9-s01-regular-verbs","la-conj-20260928-c12":"la-y9-s01-regular-verbs","la-conj-20260928-c2":"la-y9-s01-regular-verbs","la-conj-20260928-c4":"la-y9-s01-regular-verbs","la-conj-20260928-c5":"la-y9-s01-regular-verbs","la-conj-20260928-c6":"la-y9-s01-regular-verbs","la-conj-20260928-c7":"la-y9-s01-regular-verbs","la-conj-20260928-c8":"la-y9-s01-regular-verbs","la-conj-20260928-c9":"la-y9-s01-regular-verbs","lv-audio-imperfect-1p":"la-y9-s01-regular-verbs","lv-audio-imperfect-1s":"la-y9-s01-regular-verbs","lv-audio-imperfect-2p":"la-y9-s01-regular-verbs","lv-audio-imperfect-2s":"la-y9-s01-regular-verbs","lv-audio-imperfect-3p":"la-y9-s01-regular-verbs","lv-audio-imperfect-3s":"la-y9-s01-regular-verbs","lv-audio-perfect-1p":"la-y9-s01-regular-verbs","lv-audio-perfect-1s":"la-y9-s01-regular-verbs","lv-audio-perfect-2p":"la-y9-s01-regular-verbs","lv-audio-perfect-2s":"la-y9-s01-regular-verbs","lv-audio-perfect-3p":"la-y9-s01-regular-verbs","lv-audio-perfect-3s":"la-y9-s01-regular-verbs","lv-moneo-perfect-1p":"la-y9-s01-regular-verbs","lv-moneo-perfect-1s":"la-y9-s01-regular-verbs","lv-moneo-perfect-2p":"la-y9-s01-regular-verbs","lv-moneo-perfect-2s":"la-y9-s01-regular-verbs","lv-moneo-perfect-3p":"la-y9-s01-regular-verbs","lv-moneo-perfect-3s":"la-y9-s01-regular-verbs","lv-porto-imperfect-1p":"la-y9-s01-regular-verbs","lv-porto-imperfect-1s":"la-y9-s01-regular-verbs","lv-porto-imperfect-2p":"la-y9-s01-regular-verbs","lv-porto-imperfect-2s":"la-y9-s01-regular-verbs","lv-porto-imperfect-3p":"la-y9-s01-regular-verbs","lv-porto-imperfect-3s":"la-y9-s01-regular-verbs","lv-porto-perfect-1p":"la-y9-s01-regular-verbs","lv-porto-perfect-1s":"la-y9-s01-regular-verbs","lv-porto-perfect-2p":"la-y9-s01-regular-verbs","lv-porto-perfect-2s":"la-y9-s01-regular-verbs","lv-porto-perfect-3p":"la-y9-s01-regular-verbs","lv-porto-perfect-3s":"la-y9-s01-regular-verbs","lv-traho-perfect-1p":"la-y9-s01-regular-verbs","lv-traho-perfect-1s":"la-y9-s01-regular-verbs","lv-traho-perfect-2p":"la-y9-s01-regular-verbs","lv-traho-perfect-2s":"la-y9-s01-regular-verbs","lv-traho-perfect-3p":"la-y9-s01-regular-verbs","lv-traho-perfect-3s":"la-y9-s01-regular-verbs"},"PHY-CON-01":"phys-y9-p4","PHY-CON-02":"phys-y9-p4","PHY-CON-04":"phys-y9-p4","PHY-DEN-01":"phys-y9-p2","PHY-DEN-03":"phys-y9-p2","PHY-DEN-06":"phys-y9-p2","PHY-RAD-01":"phys-y9-p5","PHY-RAD-02":"phys-y9-p5","PHY-RAD-05":"phys-y9-p5","chem-school-1-03":"chem-y9-c1","chem-school-1-04":"chem-y9-c1","chem-school-1-05":"chem-y9-c1","chem-school-1-07":"chem-y9-c1","chem-school-1-08":"chem-y9-c1","chem-school-1-09":"chem-y9-c1","chem-school-1-18":"chem-y9-c3","chem-school-1-19":"chem-y9-c3","chem-school-1-20":"chem-y9-c3","chem-school-1-21":"chem-y9-c4","chem-school-1-22":"chem-y9-c4","chem-school-1-23":"chem-y9-c4","chem-school-1-24":"chem-y9-c4","chem-school-1-25":"chem-y9-c4","chem-school-1-26":"chem-y9-c4","chem-school-1-43":"chem-y9-c4","chem-school-1-44":"chem-y9-c4","chem-school-1-45":"chem-y9-c4","chem-school-1-46":"chem-y9-c1","chem-school-1-47":"chem-y9-c1","chem-school-1-49":"chem-y9-c1","chem-school-1-52":"chem-y9-c3","chem-school-1-53":"chem-y9-c3","chem-school-1-54":"chem-y9-c3","chem-school-1-58":"chem-y9-c3","chem-school-1-59":"chem-y9-c4","chem-school-1-60":"chem-y9-c4","chem-school-1-61":"chem-y9-c4","chem-school-1-62":"chem-y9-c4","chem-school-1-72":"chem-y9-c4","chem-school-1-75":"chem-y9-c4","chem-school-1-76":"chem-y9-c4","chem-school-1-84":"chem-y9-c4","chem-school-1-87":"chem-y9-c4","chem-school-1-88":"chem-y9-c1","chem-school-1-89":"chem-y9-c1","chem-school-1-90":"chem-y9-c3","chem-school-1-91":"chem-y9-c3","chem-school-1-92":"chem-y9-c3","chem-school-1-93":"chem-y9-c4","chem-school-1-94":"chem-y9-c4","chem-school-1-95":"chem-y9-c4","chem-school-1-96":"chem-y9-c4","chem-school-1-98":"chem-y9-c4","chem-school-1-99":"chem-y9-c4","chem-schoolstyle-218":"chem-y9-c4","chem-schoolstyle-220":"chem-y9-c4","chem-schoolstyle-221":"chem-y9-c4","chem-schoolstyle-224":"chem-y9-c4","chem-schoolstyle-227":"chem-y9-c4","chem-schoolstyle-228":"chem-y9-c4","fr-school-1-08":"fr-y9-20260919-unit-1-holidays-and-opinions","fr-school-1-09":"fr-y9-20260919-unit-1-holidays-and-opinions","fr-school-1-13":"fr-y9-u3-adjectives-social-daily-life","fr-school-1-16":"fr-y9-u3-adjectives-social-daily-life","fr-school-1-17":"fr-y9-u3-adjectives-social-daily-life","fr-school-1-19":"fr-y9-u3-adjectives-social-daily-life","fr-school-1-23":"fr-y9-u3-adjectives-social-daily-life","fr-school-1-24":"fr-y9-u3-adjectives-social-daily-life","fr-school-1-25":"fr-y9-u3-adjectives-social-daily-life","fr-school-1-26":"fr-y9-u3-adjectives-social-daily-life","fr-school-1-28":"fr-y9-u3-adjectives-social-daily-life","fr-school-1-29":"fr-y9-u3-adjectives-social-daily-life","fr-school-1-30":"fr-y9-u3-adjectives-social-daily-life","fr-school-1-31":"fr-y9-u3-adjectives-social-daily-life","fr-school-1-32":"fr-y9-u3-adjectives-social-daily-life","fr-school-1-33":"fr-y9-u3-adjectives-social-daily-life","fr-school-1-35":"fr-y9-u3-adjectives-social-daily-life","fr-school-1-43":"fr-y9-u3-adjectives-social-daily-life","fr-school-1-44":"fr-y9-u3-adjectives-social-daily-life","fr-school-1-45":"fr-y9-u3-adjectives-social-daily-life","fr-school-1-46":"fr-y9-u3-adjectives-social-daily-life","fr-school-1-47":"fr-y9-u3-adjectives-social-daily-life","fr-school-1-48":"fr-y9-u3-adjectives-social-daily-life","fr-school-1-49":"fr-y9-u3-adjectives-social-daily-life","fr-school-1-52":"fr-y9-u3-personal-family-friends","fr-school-1-53":"fr-y9-u3-personal-family-friends","fr-school-1-54":"fr-y9-u3-personal-family-friends","fr-school-1-55":"fr-y9-u3-personal-family-friends","fr-school-1-56":"fr-y9-u3-personal-family-friends","fr-school-1-57":"fr-y9-u3-personal-family-friends","fr-school-1-58":"fr-y9-u3-personal-family-friends","fr-school-1-59":"fr-y9-u3-personal-family-friends","fr-school-1-60":"fr-y9-u3-personal-family-friends","fr-school-1-61":"fr-y9-u3-personal-family-friends","fr-school-1-62":"fr-y9-u3-personal-family-friends","fr-school-1-69":"fr-y9-u1-paris-travel","la-conj-20260928-a1":"la-y9-s01-regular-verbs","la-conj-20260928-a10":"la-y9-s01-regular-verbs","la-conj-20260928-a2":"la-y9-s01-regular-verbs","la-conj-20260928-a3":"la-y9-s01-regular-verbs","la-conj-20260928-a4":"la-y9-s01-regular-verbs","la-conj-20260928-a8":"la-y9-s01-regular-verbs","la-conj-20260928-b12":"la-y9-s01-regular-verbs","la-conj-20260928-b16":"la-y9-s01-regular-verbs","la-conj-20260928-b17":"la-y9-s01-regular-verbs","la-conj-20260928-b19":"la-y9-s01-regular-verbs","la-conj-20260928-b25":"la-y9-s01-regular-verbs","la-conj-20260928-b3":"la-y9-s01-regular-verbs","la-conj-20260928-b5":"la-y9-s01-regular-verbs","la-conj-20260928-b7":"la-y9-s01-regular-verbs","la-conj-20260928-b9":"la-y9-s01-regular-verbs","la-conj-20260928-c3":"la-y9-s01-regular-verbs","la-conj-20260928-d5":"la-y9-s01-regular-verbs","la-conj-20260928-d6":"la-y9-s01-regular-verbs","la-oct17-adjectives-001":"la-y9-s01-adjective-declensions","la-oct17-adjectives-002":"la-y9-s01-adjective-declensions","la-oct17-adjectives-003":"la-y9-s01-adjective-declensions","la-oct17-adjectives-004":"la-y9-s01-adjective-declensions","la-oct17-adjectives-005":"la-y9-s01-adjective-declensions","la-oct17-adjectives-006":"la-y9-s01-adjective-declensions","la-oct17-adjectives-007":"la-y9-s01-adjective-declensions","la-oct17-adjectives-008":"la-y9-s01-adjective-declensions","la-oct17-adjectives-009":"la-y9-s01-adjective-declensions","la-oct17-adjectives-010":"la-y9-s01-adjective-declensions","la-oct17-adjectives-011":"la-y9-s01-adjective-declensions","la-oct17-adjectives-012":"la-y9-s01-adjective-declensions","la-oct17-adjectives-013":"la-y9-s01-adjective-declensions","la-oct17-adjectives-014":"la-y9-s01-adjective-declensions","la-oct17-adjectives-015":"la-y9-s01-adjective-declensions","la-oct17-adjectives-016":"la-y9-s01-adjective-declensions","la-oct17-adjectives-017":"la-y9-s01-adjective-declensions","la-oct17-adjectives-018":"la-y9-s01-adjective-declensions","la-oct17-adjectives-019":"la-y9-s01-adjective-declensions","la-oct17-adjectives-020":"la-y9-s01-adjective-declensions","la-oct17-adjectives-021":"la-y9-s01-adjective-declensions","la-oct17-adjectives-022":"la-y9-s01-adjective-declensions","la-oct17-adjectives-023":"la-y9-s01-adjective-declensions","la-oct17-adjectives-024":"la-y9-s01-adjective-declensions","la-oct17-adjectives-025":"la-y9-s01-adjective-declensions","la-oct17-adjectives-026":"la-y9-s01-adjective-declensions","la-oct17-adjectives-027":"la-y9-s01-adjective-declensions","la-oct17-adjectives-028":"la-y9-s01-adjective-declensions","la-oct17-adjectives-029":"la-y9-s01-adjective-declensions","la-oct17-adjectives-030":"la-y9-s01-adjective-declensions","la-oct17-sum-possum-001":"la-y9-s01-irregular-verbs","la-oct17-sum-possum-002":"la-y9-s01-irregular-verbs","la-oct17-sum-possum-003":"la-y9-s01-irregular-verbs","la-oct17-sum-possum-004":"la-y9-s01-irregular-verbs","la-oct17-sum-possum-005":"la-y9-s01-irregular-verbs","la-oct17-sum-possum-006":"la-y9-s01-irregular-verbs","la-oct17-sum-possum-007":"la-y9-s01-irregular-verbs","la-oct17-sum-possum-008":"la-y9-s01-irregular-verbs","la-oct17-sum-possum-009":"la-y9-s01-irregular-verbs","la-oct17-sum-possum-010":"la-y9-s01-irregular-verbs","la-oct17-sum-possum-011":"la-y9-s01-irregular-verbs","la-oct17-sum-possum-012":"la-y9-s01-irregular-verbs","la-oct17-sum-possum-013":"la-y9-s01-irregular-verbs","la-oct17-sum-possum-014":"la-y9-s01-irregular-verbs","la-oct17-sum-possum-015":"la-y9-s01-irregular-verbs","la-oct17-sum-possum-016":"la-y9-s01-irregular-verbs","la-oct17-sum-possum-017":"la-y9-s01-irregular-verbs","la-oct17-sum-possum-018":"la-y9-s01-irregular-verbs","la-oct17-sum-possum-019":"la-y9-s01-irregular-verbs","la-oct17-sum-possum-020":"la-y9-s01-irregular-verbs","la-oct17-sum-possum-021":"la-y9-s01-irregular-verbs","la-oct17-sum-possum-022":"la-y9-s01-irregular-verbs","la-oct17-sum-possum-023":"la-y9-s01-irregular-verbs","la-oct17-sum-possum-024":"la-y9-s01-irregular-verbs","la-oct17-support-001":"la-oct17-optional-support","la-oct17-support-002":"la-oct17-optional-support","la-oct17-support-004":"la-oct17-optional-support","la-oct17-support-005":"la-oct17-optional-support","la-oct17-support-006":"la-oct17-optional-support","la-oct17-support-007":"la-oct17-optional-support","la-oct17-support-008":"la-oct17-optional-support","la-oct17-support-009":"la-oct17-optional-support","la-oct17-support-010":"la-oct17-optional-support","la-oct17-support-011":"la-oct17-optional-support","la-oct17-support-012":"la-oct17-optional-support","la-oct17-support-013":"la-oct17-optional-support","la-oct17-support-014":"la-oct17-optional-support","la-oct17-support-015":"la-oct17-optional-support","la-oct17-support-016":"la-oct17-optional-support","la-oct17-support-017":"la-oct17-optional-support","la-oct17-support-018":"la-oct17-optional-support","la-oct17-support-019":"la-oct17-optional-support","la-oct17-support-020":"la-oct17-optional-support","la-oct17-support-021":"la-oct17-optional-support","la-oct17-support-022":"la-oct17-optional-support","la-oct17-support-023":"la-oct17-optional-support","la-oct17-support-024":"la-oct17-optional-support","la-oct17-support-025":"la-oct17-optional-support","la-oct17-support-026":"la-oct17-optional-support","la-oct17-support-027":"la-oct17-optional-support","la-oct17-support-028":"la-oct17-optional-support","la-oct17-support-029":"la-oct17-optional-support","la-oct17-support-030":"la-oct17-optional-support","la-oct17-support-031":"la-oct17-optional-support","la-oct17-support-032":"la-oct17-optional-support","la-oct17-support-033":"la-oct17-optional-support","la-oct17-support-034":"la-oct17-optional-support","la-oct17-support-035":"la-oct17-optional-support","la-oct17-support-036":"la-oct17-optional-support","la-oct17-support-037":"la-oct17-optional-support","la-oct17-support-038":"la-oct17-optional-support","la-oct17-support-039":"la-oct17-optional-support","la-oct17-support-040":"la-oct17-optional-support","la-oct17-support-041":"la-oct17-optional-support","la-oct17-support-042":"la-oct17-optional-support","la-oct17-support-043":"la-oct17-optional-support","la-oct17-support-044":"la-oct17-optional-support","la-oct17-support-045":"la-oct17-optional-support","la-oct17-support-046":"la-oct17-optional-support","la-oct17-support-048":"la-oct17-optional-support","la-oct17-support-049":"la-oct17-optional-support","la-oct17-support-050":"la-oct17-optional-support","la-oct17-support-051":"la-oct17-optional-support","la-oct17-support-052":"la-oct17-optional-support","la-oct17-support-053":"la-oct17-optional-support","la-oct17-support-054":"la-oct17-optional-support","la-oct17-support-055":"la-oct17-optional-support","la-oct17-support-056":"la-oct17-optional-support","la-oct17-support-057":"la-oct17-optional-support","la-oct17-support-058":"la-oct17-optional-support","la-oct17-support-060":"la-oct17-optional-support","la-oct17-support-061":"la-oct17-optional-support","la-oct17-support-062":"la-oct17-optional-support","la-oct17-support-063":"la-oct17-optional-support","la-oct17-support-064":"la-oct17-optional-support","la-oct17-support-065":"la-oct17-optional-support","la-oct17-support-066":"la-oct17-optional-support","la-oct17-support-067":"la-oct17-optional-support","la-oct17-support-068":"la-oct17-optional-support","la-oct17-support-069":"la-oct17-optional-support","la-oct17-support-070":"la-oct17-optional-support","la-oct17-support-071":"la-oct17-optional-support","la-oct17-support-072":"la-oct17-optional-support","la-oct17-support-073":"la-oct17-optional-support","la-oct17-support-074":"la-oct17-optional-support","la-oct17-support-075":"la-oct17-optional-support","la-oct17-support-076":"la-oct17-optional-support","la-oct17-support-077":"la-oct17-optional-support","la-oct17-support-079":"la-oct17-optional-support","la-oct17-support-080":"la-oct17-optional-support","la-oct17-support-081":"la-oct17-optional-support","la-oct17-support-082":"la-oct17-optional-support","la-oct17-support-083":"la-oct17-optional-support","la-oct17-support-084":"la-oct17-optional-support","la-oct17-support-085":"la-oct17-optional-support","la-oct17-support-086":"la-oct17-optional-support","la-oct17-support-087":"la-oct17-optional-support","la-oct17-support-088":"la-oct17-optional-support","la-oct17-support-089":"la-oct17-optional-support","la-oct17-support-090":"la-oct17-optional-support","la-oct17-support-091":"la-oct17-optional-support","la-oct17-support-092":"la-oct17-optional-support","la-oct17-verbs-011":"la-y9-s01-regular-verbs","la-oct17-verbs-012":"la-y9-s01-regular-verbs","la-oct17-verbs-013":"la-y9-s01-regular-verbs","la-oct17-verbs-014":"la-y9-s01-regular-verbs","la-oct17-verbs-015":"la-y9-s01-regular-verbs","la-oct17-vocabulary-001":"la-y9-20260919-chapter-3-part-ii","la-oct17-vocabulary-002":"la-y9-20260919-chapter-3-part-ii","la-oct17-vocabulary-003":"la-y9-20260919-chapter-3-part-ii","la-oct17-vocabulary-004":"la-y9-20260919-chapter-3-part-ii","la-oct17-vocabulary-005":"la-y9-20260919-chapter-3-part-ii","la-oct17-vocabulary-006":"la-y9-20260919-chapter-3-part-ii","la-oct17-vocabulary-007":"la-y9-20260919-chapter-3-part-ii","la-oct17-vocabulary-008":"la-y9-20260919-chapter-3-part-ii","la-oct17-vocabulary-009":"la-y9-20260919-chapter-3-part-ii","la-oct17-vocabulary-010":"la-y9-20260919-chapter-3-part-ii","la-oct17-vocabulary-011":"la-y9-20260919-chapter-3-part-ii","la-oct17-vocabulary-012":"la-y9-20260919-chapter-3-part-ii","la-oct17-vocabulary-013":"la-y9-20260919-chapter-3-part-ii","la-oct17-vocabulary-014":"la-y9-20260919-chapter-3-part-ii","la-oct17-vocabulary-015":"la-y9-20260919-chapter-3-part-ii","la-oct17-vocabulary-016":"la-y9-20260919-chapter-3-part-ii","la-oct17-vocabulary-017":"la-y9-20260919-chapter-3-part-ii","la-oct17-vocabulary-018":"la-y9-20260919-chapter-3-part-ii","la-oct17-vocabulary-019":"la-y9-20260919-chapter-3-part-ii","la-oct17-vocabulary-020":"la-y9-20260919-chapter-3-part-ii","la-oct17-vocabulary-021":"la-y9-20260919-chapter-3-part-ii","la-oct17-vocabulary-022":"la-y9-20260919-chapter-3-part-ii","la-oct17-vocabulary-023":"la-y9-20260919-chapter-3-part-ii","la-oct17-vocabulary-024":"la-y9-20260919-chapter-3-part-ii","lv-moneo-imperfect-1p":"la-y9-s01-regular-verbs","lv-moneo-imperfect-1s":"la-y9-s01-regular-verbs","lv-moneo-imperfect-2p":"la-y9-s01-regular-verbs","lv-moneo-imperfect-2s":"la-y9-s01-regular-verbs","lv-moneo-imperfect-3p":"la-y9-s01-regular-verbs","lv-moneo-imperfect-3s":"la-y9-s01-regular-verbs","lv-traho-imperfect-1p":"la-y9-s01-regular-verbs","lv-traho-imperfect-1s":"la-y9-s01-regular-verbs","lv-traho-imperfect-2p":"la-y9-s01-regular-verbs","lv-traho-imperfect-2s":"la-y9-s01-regular-verbs","lv-traho-imperfect-3p":"la-y9-s01-regular-verbs","lv-traho-imperfect-3s":"la-y9-s01-regular-verbs","chem-nov16-2026-balance-schoolmock-a-10":"chem-y9-c7","chem-nov16-2026-balance-schoolmock-a-11":"chem-y9-c7","chem-nov16-2026-balance-schoolmock-b-23":"chem-y9-c7","chem-nov16-2026-balance-schoolmock-b-24":"chem-y9-c7","chem-nov16-2026-balance-schoolmock-c-36":"chem-y9-c7","chem-nov16-2026-balance-schoolmock-c-37":"chem-y9-c7","chem-nov16-2026-calc-schoolmock-a-04":"chem-y9-c5","chem-nov16-2026-calc-schoolmock-a-05":"chem-y9-c5","chem-nov16-2026-calc-schoolmock-b-17":"chem-y9-c5","chem-nov16-2026-calc-schoolmock-b-18":"chem-y9-c5","chem-nov16-2026-calc-schoolmock-c-30":"chem-y9-c5","chem-nov16-2026-calc-schoolmock-c-31":"chem-y9-c5","chem-nov16-2026-formula-schoolmock-a-07":"chem-y9-c7","chem-nov16-2026-formula-schoolmock-b-20":"chem-y9-c7","chem-nov16-2026-formula-schoolmock-c-33":"chem-y9-c7","chem-nov16-2026-history-schoolmock-a-01":"chem-y9-c6","chem-nov16-2026-history-schoolmock-a-02":"chem-y9-c6","chem-nov16-2026-history-schoolmock-b-14":"chem-y9-c6","chem-nov16-2026-history-schoolmock-b-15":"chem-y9-c6","chem-nov16-2026-history-schoolmock-c-27":"chem-y9-c6","chem-nov16-2026-history-schoolmock-c-28":"chem-y9-c6","chem-school-1-27":"chem-y9-c4","chem-school-1-28":"chem-y9-c4","chem-school-1-29":"chem-y9-c4","chem-school-1-30":"chem-y9-c4","chem-school-1-31":"chem-y9-c4","chem-school-1-32":"chem-y9-c4","chem-school-1-33":"chem-y9-c4","chem-school-1-34":"chem-y9-c4","chem-school-1-35":"chem-y9-c4","chem-school-1-36":"chem-y9-c4","chem-school-1-42":"chem-y9-c4","chem-school-1-63":"chem-y9-c4","chem-school-1-64":"chem-y9-c4","chem-school-1-65":"chem-y9-c4","chem-school-1-66":"chem-y9-c4","chem-school-1-67":"chem-y9-c4","chem-school-1-68":"chem-y9-c4","chem-school-1-69":"chem-y9-c4","chem-school-1-70":"chem-y9-c4","chem-school-1-73":"chem-y9-c4","chem-school-1-74":"chem-y9-c4","chem-school-1-78":"chem-y9-c4","chem-school-1-79":"chem-y9-c4","chem-school-1-80":"chem-y9-c4","chem-school-1-81":"chem-y9-c4","chem-school-1-82":"chem-y9-c4","chem-school-1-83":"chem-y9-c4","chem-school-1-85":"chem-y9-c4","chem-school-1-86":"chem-y9-c4","chem-schoolstyle-202":"chem-y9-c4","chem-schoolstyle-203":"chem-y9-c4","chem-schoolstyle-206":"chem-y9-c4","chem-schoolstyle-210":"chem-y9-c4","chem-schoolstyle-211":"chem-y9-c4","chem-schoolstyle-213":"chem-y9-c4","chem-schoolstyle-215":"chem-y9-c4"}
const packets=new Map()
export async function approvedPacket(subject,year,topicId,id){
 const row=additions(subject,year,true).get(id)
 if(!row?.registered||row.topicId!==topicId)return null
 if(row.structured){
  const {packets}=await import('./structured-packets.js')
  const q=packets.get(id)
  if(!q||q.topicId!==topicId||q.subject!==subject||q.year!==year||q.conceptId!==row.conceptId)throw Error('Invalid structured packet')
  return q
 }
 if(row.guided){
  const {default:part}=await import('./'+row.guided)
  const item=part.find(q=>q.id===id)
  if(!item||item.topicId!==topicId||item.subject!==subject||item.year!==year||item.conceptId!==row.conceptId)throw Error('Invalid guided packet')
  if(!item._clip)return item
  const [file,key]=item._clip
  const audio=(await import('./'+file)).default[key]
  if(!audio)throw Error('Audio missing. Please retry.')
  return {...item,_speech:audio}
 }
 const path=row.claim||files[subject+year].find(([last])=>id<=last)?.[1]
 if(!path)throw Error('Unresolved registered question')
 if(!packets.has(path))packets.set(path,import('./'+path).then(m=>new Map(m.default.map(q=>[q.id,q]))).catch(e=>{packets.delete(path);throw e}))
 const q=(await packets.get(path)).get(id)
 if(!q||q.topicId!==topicId||q.subject!==subject||q.year!==year||q.conceptId!==row.conceptId)throw Error('Invalid question packet')
 return q
}
// QA only. No I/O, clock, randomness, store writes, or learner-profile access.
import {cohort} from './open-index.js'
import {MASTERY_DAILY_SUPPLEMENT as extra} from './daily-mastery-published-supply-20261230.js'
import {holds} from './academic-review-holds.js'
// Depth and marking keys remain properties of the original versioned banks.
import {maths,standard,version} from './policy.js'
// Bind presentation, never correctness, to the exact existing ID. Stable on reload.
// Neither shuffle the stored question nor infer an answer from its position.
export function presentReviewed(question,subject,year){
 if(question.format!=='mc_single'||!additions(subject,year,true).has(question.id))return question
 const options=question.options.slice()
 for(let n=options.length-1;n>0;n--){
  const at=mix('v3-choice:'+n,question.id)%(n+1)
  ;[options[n],options[at]]=[options[at],options[n]]
 }
 return {...question,options}
}
const mix=(a,b)=>{let h=2166136261;for(const ch of a+'|'+b)h=Math.imul(h^ch.charCodeAt(0),16777619);h^=h>>>16;return Math.imul(h,0x85ebca6b)>>>0}
const cmp=(a,b)=>a<b?-1:a>b?1:0
export const first='2027-01-05' // synthetic cutover only
export function paper(day){
 const offset=(Date.parse(day+'T00:00:00Z')-Date.parse(first+'T00:00:00Z'))/86400000
 if(!Number.isInteger(offset)||offset<0||new Date(day+'T00:00:00Z').toISOString().slice(0,10)!==day)return []
 return [0,1].flatMap(k=>maths.map((pool,j)=>pool[j===1?parseInt(standard[2*(offset%666)+k],36):(2*offset+k)%pool.length].slice()))
}
export function matches(day,card){
 if(card?.id!=='maths-daily'||card.planDate!==day||card.approvedQuestionIds?.length!==10)return false
 const p=paper(day)
 return p.length===10&&p.every(([id,key],j)=>card.approvedQuestionIds[j]===id&&card.approvedCorrectOptionByQuestion?.[id]===key)
}
// The original snapshot (not today's policy) is the authority on re-open.
// No change to the archive format, correction ledger, or Recovery writer.
// Parallel prompts share the existing concept and family. Load text only on demand.
const scienceReserve=[
["sg-reserve-y8-physics-20270101-005","physics","phys-y8-light-reflection-refraction","phys-y8-light-reflection-refraction-concept-seeing","phys-y8-light-reflection-refraction-seeing-typed"],
["sg-reserve-y8-physics-20270101-041","physics","phys-y8-universe-stars-gravity","phys-y8-universe-stars-gravity-concept-solar-eclipse","phys-y8-universe-stars-gravity-solar-eclipse-mc"],
["sg-reserve-y8-physics-20270101-003","physics","phys-y8-light-reflection-refraction","phys-y8-light-reflection-refraction-concept-normal","phys-y8-light-reflection-refraction-normal-typed"],
["sg-reserve-y8-physics-20270101-013","physics","phys-y8-magnets-domains","phys-y8-magnets-domains-concept-magnetic-materials","phys-y8-magnets-domains-magnetic-materials-typed"],
["sg-reserve-y8-physics-20270101-011","physics","phys-y8-magnets-domains","phys-y8-magnets-domains-concept-field-definition","phys-y8-magnets-domains-field-definition-mc"],
["sg-reserve-y8-physics-20270101-039","physics","phys-y8-universe-stars-gravity","phys-y8-universe-stars-gravity-concept-lunar-eclipse","phys-y8-universe-stars-gravity-lunar-eclipse-mc"],
["sg-reserve-y8-physics-20270101-038","physics","phys-y8-universe-stars-gravity","phys-y8-universe-stars-gravity-concept-light-year","phys-y8-universe-stars-gravity-light-year-typed"],
["sg-reserve-y8-physics-20270101-023","physics","phys-y8-power-efficiency","phys-y8-power-efficiency-concept-useful-wasted","phys-y8-power-efficiency-useful-wasted-mc"],
["sg-reserve-y8-physics-20270101-045","physics","phys-y8-universe-stars-gravity","phys-y8-universe-stars-gravity-concept-sun-milky-way","phys-y8-universe-stars-gravity-sun-milky-way-typed"],
["sg-reserve-y8-physics-20270101-030","physics","phys-y8-pressure-density-fluids","phys-y8-pressure-density-fluids-concept-pressure-unit","phys-y8-pressure-density-fluids-pressure-unit-typed"],
["sg-reserve-y8-physics-20270101-042","physics","phys-y8-universe-stars-gravity","phys-y8-universe-stars-gravity-concept-space-hierarchy","phys-y8-universe-stars-gravity-space-hierarchy-typed"],
["sg-reserve-y8-physics-20270101-047","physics","phys-y8-power-efficiency","phys-y8-power-efficiency-concept-power-v-efficiency","phys-y8-power-efficiency-power-v-efficiency-mc"],
["sg-reserve-y8-physics-20270101-001","physics","phys-y8-light-reflection-refraction","phys-y8-light-reflection-refraction-concept-angles-from-normal","phys-y8-light-reflection-refraction-angles-from-normal-mc"],
["sg-reserve-y8-physics-20270101-012","physics","phys-y8-magnets-domains","phys-y8-magnets-domains-concept-field-strength","phys-y8-magnets-domains-field-strength-typed"],
["sg-reserve-y8-physics-20270101-007","physics","phys-y8-light-reflection-refraction","phys-y8-light-reflection-refraction-concept-towards-normal","phys-y8-light-reflection-refraction-towards-normal-mc"],
["sg-reserve-y8-physics-20270101-009","physics","phys-y8-magnets-domains","phys-y8-magnets-domains-concept-demagnetise","phys-y8-magnets-domains-demagnetise-mc"],
["sg-reserve-y8-physics-20270101-004","physics","phys-y8-light-reflection-refraction","phys-y8-light-reflection-refraction-concept-refraction-cause","phys-y8-light-reflection-refraction-refraction-cause-mc"],
["sg-reserve-y8-physics-20270101-031","physics","phys-y8-resistance-series-parallel","phys-y8-resistance-series-parallel-concept-fair-test-wire","phys-y8-resistance-series-parallel-fair-test-wire-mc"],
["sg-reserve-y8-physics-20270101-037","physics","phys-y8-resistance-series-parallel","phys-y8-resistance-series-parallel-concept-wire-thickness","phys-y8-resistance-series-parallel-wire-thickness-mc"],
["sg-reserve-y8-physics-20270101-019","physics","phys-y8-power-efficiency","phys-y8-power-efficiency-concept-efficiency-calc","phys-y8-power-efficiency-efficiency-calc-mc"],
["sg-reserve-y8-physics-20270101-021","physics","phys-y8-power-efficiency","phys-y8-power-efficiency-concept-power-definition","phys-y8-power-efficiency-power-definition-typed"],
["sg-reserve-y8-physics-20270101-035","physics","phys-y8-resistance-series-parallel","phys-y8-resistance-series-parallel-concept-series-resistance","phys-y8-resistance-series-parallel-series-resistance-typed"],
["sg-reserve-y8-physics-20270101-049","physics","phys-y8-magnets-domains","phys-y8-magnets-domains-concept-pole-rule","phys-y8-magnets-domains-pole-rule-apply"],
["sg-reserve-y8-physics-20270101-044","physics","phys-y8-universe-stars-gravity","phys-y8-universe-stars-gravity-concept-star-formation","phys-y8-universe-stars-gravity-star-formation-mc"],
["sg-reserve-y8-physics-20270101-017","physics","phys-y8-moments-levers","phys-y8-moments-levers-concept-perpendicular-distance","phys-y8-moments-levers-perpendicular-distance-mc"],
["sg-reserve-y8-physics-20270101-033","physics","phys-y8-resistance-series-parallel","phys-y8-resistance-series-parallel-concept-parallel-resistance","phys-y8-resistance-series-parallel-parallel-resistance-mc"],
["sg-reserve-y8-physics-20270101-028","physics","phys-y8-pressure-density-fluids","phys-y8-pressure-density-fluids-concept-particle-density","phys-y8-pressure-density-fluids-particle-density-mc"],
["sg-reserve-y8-physics-20270101-026","physics","phys-y8-pressure-density-fluids","phys-y8-pressure-density-fluids-concept-float-density","phys-y8-pressure-density-fluids-float-density-mc"],
["sg-reserve-y8-physics-20270101-015","physics","phys-y8-moments-levers","phys-y8-moments-levers-concept-lever-tradeoff","phys-y8-moments-levers-lever-tradeoff-mc"],
["sg-reserve-y8-physics-20270101-024","physics","phys-y8-power-efficiency","phys-y8-power-efficiency-concept-watt","phys-y8-power-efficiency-watt-mc"],
["sg-reserve-y8-physics-20270101-022","physics","phys-y8-power-efficiency","phys-y8-power-efficiency-concept-sankey","phys-y8-power-efficiency-sankey-mc"],
["sg-reserve-y8-physics-20270101-043","physics","phys-y8-universe-stars-gravity","phys-y8-universe-stars-gravity-concept-star-endings","phys-y8-universe-stars-gravity-star-endings-mc"],
["sg-reserve-y8-physics-20270101-002","physics","phys-y8-light-reflection-refraction","phys-y8-light-reflection-refraction-concept-away-normal","phys-y8-light-reflection-refraction-away-normal-mc"],
["sg-reserve-y8-physics-20270101-008","physics","phys-y8-magnets-domains","phys-y8-magnets-domains-concept-compass-mapping","phys-y8-magnets-domains-compass-mapping-mc"],
["sg-reserve-y8-physics-20270101-032","physics","phys-y8-resistance-series-parallel","phys-y8-resistance-series-parallel-concept-material-temperature","phys-y8-resistance-series-parallel-material-temperature-mc"],
["sg-reserve-y8-physics-20270101-016","physics","phys-y8-moments-levers","phys-y8-moments-levers-concept-long-handle","phys-y8-moments-levers-long-handle-mc"],
["sg-reserve-y8-physics-20270101-029","physics","phys-y8-pressure-density-fluids","phys-y8-pressure-density-fluids-concept-pressure-definition","phys-y8-pressure-density-fluids-pressure-definition-mc"],
["sg-reserve-y8-physics-20270101-048","physics","phys-y8-magnets-domains","phys-y8-magnets-domains-concept-field-direction","phys-y8-magnets-domains-field-direction-apply"],
["sg-reserve-y8-physics-20270101-006","physics","phys-y8-light-reflection-refraction","phys-y8-light-reflection-refraction-concept-straight-lines","phys-y8-light-reflection-refraction-straight-lines-typed"],
["sg-reserve-y8-physics-20270101-034","physics","phys-y8-resistance-series-parallel","phys-y8-resistance-series-parallel-concept-resistance-definition","phys-y8-resistance-series-parallel-resistance-definition-mc"],
["sg-reserve-y8-physics-20270101-040","physics","phys-y8-universe-stars-gravity","phys-y8-universe-stars-gravity-concept-mass-weight","phys-y8-universe-stars-gravity-mass-weight-mc"],
["sg-reserve-y8-physics-20270101-010","physics","phys-y8-magnets-domains","phys-y8-magnets-domains-concept-domains","phys-y8-magnets-domains-domains-mc"],
["sg-reserve-y8-physics-20270101-027","physics","phys-y8-pressure-density-fluids","phys-y8-pressure-density-fluids-concept-liquid-depth","phys-y8-pressure-density-fluids-liquid-depth-mc"],
["sg-reserve-y8-physics-20270101-025","physics","phys-y8-pressure-density-fluids","phys-y8-pressure-density-fluids-concept-area-effect","phys-y8-pressure-density-fluids-area-effect-mc"],
["sg-reserve-y8-physics-20270101-046","physics","phys-y8-power-efficiency","phys-y8-power-efficiency-concept-power-equation","phys-y8-power-efficiency-power-equation-mc"],
["sg-reserve-y8-physics-20270101-018","physics","phys-y8-moments-levers","phys-y8-moments-levers-concept-principle-moments","phys-y8-moments-levers-principle-moments-mc"],
["sg-reserve-y8-physics-20270101-014","physics","phys-y8-moments-levers","phys-y8-moments-levers-concept-direction","phys-y8-moments-levers-direction-typed"],
["sg-reserve-y8-physics-20270101-050","physics","phys-y8-light-reflection-refraction","phys-y8-light-reflection-refraction-concept-law-reflection","phys-y8-light-reflection-refraction-law-reflection-typed"],
["sg-reserve-y8-physics-20270101-036","physics","phys-y8-resistance-series-parallel","phys-y8-resistance-series-parallel-concept-wire-length","phys-y8-resistance-series-parallel-wire-length-mc"],
["sg-reserve-y8-physics-20270101-020","physics","phys-y8-power-efficiency","phys-y8-power-efficiency-concept-efficiency-definition","phys-y8-power-efficiency-efficiency-definition-mc"],
["sg-reserve-y8-chemistry-20270101-047","chemistry","chem-y8-formulae-valency","chem-y8-formulae-valency-concept-neutrons-from-mass-number","chem-y8-formulae-valency-neutrons-from-mass-number-typed"],
["sg-reserve-y8-chemistry-20270101-045","chemistry","chem-y8-formulae-valency","chem-y8-formulae-valency-concept-symbol-case","chem-y8-formulae-valency-symbol-case-apply"],
["sg-reserve-y8-chemistry-20270101-008","chemistry","chem-y8-formulae-valency","chem-y8-formulae-valency-concept-neutron-mass-charge","chem-y8-formulae-valency-neutron-mass-charge-mc"],
["sg-reserve-y8-chemistry-20270101-023","chemistry","chem-y8-metals-reactions","chem-y8-metals-reactions-concept-metal-properties","chem-y8-metals-reactions-metal-properties-typed"],
["sg-reserve-y8-chemistry-20270101-005","chemistry","chem-y8-formulae-valency","chem-y8-formulae-valency-concept-diatomic-oxygen","chem-y8-formulae-valency-diatomic-oxygen-typed"],
["sg-reserve-y8-chemistry-20270101-049","chemistry","chem-y8-earth-rocks-resources","chem-y8-earth-rocks-resources-concept-finite-resources","chem-y8-earth-rocks-resources-finite-resources-mc"],
["sg-reserve-y8-chemistry-20270101-029","chemistry","chem-y8-earth-rocks-resources","chem-y8-earth-rocks-resources-concept-earth-layers","chem-y8-earth-rocks-resources-earth-layers-typed"],
["sg-reserve-y8-chemistry-20270101-050","chemistry","chem-y8-energy-changes","chem-y8-energy-changes-concept-temperature-evidence","chem-y8-energy-changes-temperature-evidence-mc"],
["sg-reserve-y8-chemistry-20270101-001","chemistry","chem-y8-formulae-valency","chem-y8-formulae-valency-concept-hazard-flammable","chem-y8-formulae-valency-hazard-flammable-mc"],
["sg-reserve-y8-chemistry-20270101-048","chemistry","chem-y8-metals-reactions","chem-y8-metals-reactions-concept-compare-rate","chem-y8-metals-reactions-compare-rate-mc"],
["sg-reserve-y8-chemistry-20270101-027","chemistry","chem-y8-earth-rocks-resources","chem-y8-earth-rocks-resources-concept-synthesis","chem-y8-earth-rocks-resources-challenge"],
["sg-reserve-y8-chemistry-20270101-025","chemistry","chem-y8-metals-reactions","chem-y8-metals-reactions-concept-nonmetal-properties","chem-y8-metals-reactions-nonmetal-properties-mc"],
["sg-reserve-y8-chemistry-20270101-002","chemistry","chem-y8-formulae-valency","chem-y8-formulae-valency-concept-table-order","chem-y8-formulae-valency-table-order-mc"],
["sg-reserve-y8-chemistry-20270101-042","chemistry","chem-y8-energy-changes","chem-y8-energy-changes-concept-synthesis","chem-y8-energy-changes-synthesis-match"],
["sg-reserve-y8-chemistry-20270101-004","chemistry","chem-y8-formulae-valency","chem-y8-formulae-valency-concept-mendeleev","chem-y8-formulae-valency-mendeleev-mc"],
["sg-reserve-y8-chemistry-20270101-020","chemistry","chem-y8-metals-reactions","chem-y8-metals-reactions-concept-compare-rate","chem-y8-metals-reactions-compare-rate-mc"],
["sg-reserve-y8-chemistry-20270101-022","chemistry","chem-y8-metals-reactions","chem-y8-metals-reactions-concept-metal-oxygen","chem-y8-metals-reactions-metal-oxygen-typed"],
["sg-reserve-y8-chemistry-20270101-010","chemistry","chem-y8-formulae-valency","chem-y8-formulae-valency-concept-neutrons-from-mass-number","chem-y8-formulae-valency-neutrons-from-mass-number-typed"],
["sg-reserve-y8-chemistry-20270101-038","chemistry","chem-y8-energy-changes","chem-y8-energy-changes-concept-profile-endo","chem-y8-energy-changes-profile-endo-mc"],
["sg-reserve-y8-chemistry-20270101-040","chemistry","chem-y8-energy-changes","chem-y8-energy-changes-concept-temperature-evidence","chem-y8-energy-changes-temperature-evidence-mc"],
["sg-reserve-y8-chemistry-20270101-014","chemistry","chem-y8-formulae-valency","chem-y8-formulae-valency-concept-element-compound","chem-y8-formulae-valency-element-compound-typed"],
["sg-reserve-y8-chemistry-20270101-012","chemistry","chem-y8-formulae-valency","chem-y8-formulae-valency-concept-electronic-structure","chem-y8-formulae-valency-electronic-structure-typed"],
["sg-reserve-y8-chemistry-20270101-030","chemistry","chem-y8-earth-rocks-resources","chem-y8-earth-rocks-resources-concept-finite-resources","chem-y8-earth-rocks-resources-finite-resources-mc"],
["sg-reserve-y8-chemistry-20270101-034","chemistry","chem-y8-earth-rocks-resources","chem-y8-earth-rocks-resources-concept-sedimentary","chem-y8-earth-rocks-resources-sedimentary-mc"],
["sg-reserve-y8-chemistry-20270101-016","chemistry","chem-y8-formulae-valency","chem-y8-formulae-valency-concept-formula-ratio","chem-y8-formulae-valency-formula-ratio-mc"],
["sg-reserve-y8-chemistry-20270101-044","chemistry","chem-y8-metals-reactions","chem-y8-metals-reactions-concept-synthesis","chem-y8-metals-reactions-challenge"],
["sg-reserve-y8-chemistry-20270101-036","chemistry","chem-y8-energy-changes","chem-y8-energy-changes-concept-breaking-bonds","chem-y8-energy-changes-breaking-bonds-mc"],
["sg-reserve-y8-chemistry-20270101-032","chemistry","chem-y8-earth-rocks-resources","chem-y8-earth-rocks-resources-concept-recycling-evaluation","chem-y8-earth-rocks-resources-recycling-evaluation-mc"],
["sg-reserve-y8-chemistry-20270101-018","chemistry","chem-y8-formulae-valency","chem-y8-formulae-valency-concept-subscripts","chem-y8-formulae-valency-subscripts-typed"],
["sg-reserve-y8-chemistry-20270101-007","chemistry","chem-y8-formulae-valency","chem-y8-formulae-valency-concept-subatomic-location","chem-y8-formulae-valency-subatomic-location-mc"],
["sg-reserve-y8-chemistry-20270101-026","chemistry","chem-y8-metals-reactions","chem-y8-metals-reactions-concept-observations","chem-y8-metals-reactions-observations-mc"],
["sg-reserve-y8-chemistry-20270101-033","chemistry","chem-y8-earth-rocks-resources","chem-y8-earth-rocks-resources-concept-rock-cycle","chem-y8-earth-rocks-resources-rock-cycle-mc"],
["sg-reserve-y8-chemistry-20270101-019","chemistry","chem-y8-formulae-valency","chem-y8-formulae-valency-concept-valency","chem-y8-formulae-valency-valency-typed"],
["sg-reserve-y8-chemistry-20270101-011","chemistry","chem-y8-formulae-valency","chem-y8-formulae-valency-concept-isotopes","chem-y8-formulae-valency-isotopes-mc"],
["sg-reserve-y8-chemistry-20270101-041","chemistry","chem-y8-formulae-valency","chem-y8-formulae-valency-concept-metal-position","chem-y8-formulae-valency-metal-position-mc"],
["sg-reserve-y8-chemistry-20270101-003","chemistry","chem-y8-formulae-valency","chem-y8-formulae-valency-concept-group-outer-electrons","chem-y8-formulae-valency-group-outer-electrons-typed"],
["sg-reserve-y8-chemistry-20270101-009","chemistry","chem-y8-formulae-valency","chem-y8-formulae-valency-concept-neutral-atom","chem-y8-formulae-valency-neutral-atom-mc"],
["sg-reserve-y8-chemistry-20270101-031","chemistry","chem-y8-earth-rocks-resources","chem-y8-earth-rocks-resources-concept-metamorphic","chem-y8-earth-rocks-resources-metamorphic-mc"],
["sg-reserve-y8-chemistry-20270101-043","chemistry","chem-y8-formulae-valency","chem-y8-formulae-valency-concept-synthesis","chem-y8-formulae-valency-challenge"],
["sg-reserve-y8-chemistry-20270101-006","chemistry","chem-y8-formulae-valency","chem-y8-formulae-valency-concept-atom-model-development","chem-y8-formulae-valency-atom-model-development-mc"],
["sg-reserve-y8-chemistry-20270101-017","chemistry","chem-y8-formulae-valency","chem-y8-formulae-valency-concept-groups-periods","chem-y8-formulae-valency-groups-periods-typed"],
["sg-reserve-y8-chemistry-20270101-021","chemistry","chem-y8-metals-reactions","chem-y8-metals-reactions-concept-controlled-metal-test","chem-y8-metals-reactions-controlled-metal-test-mc"],
["sg-reserve-y8-chemistry-20270101-024","chemistry","chem-y8-metals-reactions","chem-y8-metals-reactions-concept-metal-water","chem-y8-metals-reactions-metal-water-mc"],
["sg-reserve-y8-chemistry-20270101-039","chemistry","chem-y8-energy-changes","chem-y8-energy-changes-concept-profile-exo","chem-y8-energy-changes-profile-exo-mc"],
["sg-reserve-y8-chemistry-20270101-013","chemistry","chem-y8-formulae-valency","chem-y8-formulae-valency-concept-atom-size","chem-y8-formulae-valency-atom-size-mc"],
["sg-reserve-y8-chemistry-20270101-035","chemistry","chem-y8-energy-changes","chem-y8-energy-changes-concept-bond-calculation","chem-y8-energy-changes-bond-calculation-mc"],
["sg-reserve-y8-chemistry-20270101-037","chemistry","chem-y8-energy-changes","chem-y8-energy-changes-concept-making-bonds","chem-y8-energy-changes-making-bonds-mc"],
["sg-reserve-y8-chemistry-20270101-015","chemistry","chem-y8-formulae-valency","chem-y8-formulae-valency-concept-formula-meaning","chem-y8-formulae-valency-formula-meaning-typed"],
["sg-reserve-y8-chemistry-20270101-046","chemistry","chem-y8-metals-reactions","chem-y8-metals-reactions-concept-metal-acid","chem-y8-metals-reactions-metal-acid-apply"],
["sg-reserve-y8-chemistry-20270101-028","chemistry","chem-y8-earth-rocks-resources","chem-y8-earth-rocks-resources-concept-co2-climate","chem-y8-earth-rocks-resources-co2-climate-mc"]
]
const reserveTasks=new Set(['y8-mastery-a','y8-mastery-b','y8-standard-a'])
const catalog=new Map(),expanded=new WeakMap()
function additions(subject,year,mastery){
 const key=subject+year+(mastery?'M':'')
 if(catalog.has(key))return catalog.get(key)
 const rows=new Map()
 for(const [topicId,list] of Object.entries(cohort[subject+year]||{}))
  for(const [id,c,f,recognition] of list){
   if(holds[id])continue
   rows.set(id,{topicId,recognition,conceptId:c||id,sessionFamily:f||c||id,ids:[id]})
  }
 if(year===8&&!mastery)for(const e of extra.filter(e=>e.subject===subject))
  for(const [conceptId,id] of e.concepts)if(!holds[id])rows.set(id,{topicId:e.topicId,conceptId,ids:[id]})
 for(const [topicId,list] of Object.entries(reviewed[subject+year]||{}))
  for(const [id,c,f,recognition] of list){
   rows.set(id,{topicId,registered:true,recognition,conceptId:c||id,sessionFamily:f||c||id,ids:[id]})
  }
 for(const [id,s,y,topicId,conceptId] of groups)if(s===subject&&y===year&&!rows.has(id)){
  rows.set(id,{topicId,registered:true,structured:true,conceptId,sessionFamily:conceptId,ids:[id]})
 }
 for(const [id,s,y,topicId,conceptId,claim] of claims)if(s===subject&&y===year&&!rows.has(id)){
  rows.set(id,{topicId,registered:true,claim,conceptId,sessionFamily:conceptId,ids:[id]})
 }
 for(const [id,s,y,topicId,conceptId,partName] of guided)if(s===subject&&y===year&&!rows.has(id)){
  rows.set(id,{topicId,registered:true,guided:partName,conceptId,sessionFamily:conceptId,ids:[id]})
 }
 if(year===8)for(const [id,s,topicId,c,source] of scienceReserve){
  if(s!==subject||holds[id]||holds[source]||rows.has(id))continue
  rows.set(id,{topicId,registered:true,recognition:true,reserve:true,guided:'y8-reserve-20270102.js',conceptId:c,sessionFamily:c,ids:[id]})
 }
 catalog.set(key,rows)
 return rows
}
export function scopeVersion(task,part,day){
 if(day<first||task?.planDate!==day||!Array.isArray(part?.slots))return null
 const index=additions(part.subject,part.year,task.id.startsWith('y8-mastery-'))
 return part.slots.some(z=>index.has(z.questionId))?version:null
}
export function expandedScope(entry,mode,tag){
 if(!entry||tag!==version)return entry
 if(expanded.has(entry))return expanded.get(entry)
 const extra=additions(entry.subject,entry.year,mode==='daily-mastery')
 const ids=new Set(entry.concepts.flatMap(g=>g.ids))
 const add=[...extra.values()].filter(g=>!ids.has(g.ids[0]))
 const result=add.length?{...entry,concepts:entry.concepts.concat(add)}:entry
 expanded.set(entry,result);return result
}
// Only expose this to first issuance. Missing history is never an empty archive.
export function fresh(state,day,res,mathRows,assigned=Object.hasOwn(state.dailyLog||{},day)){
 return day>=first&&state.today===day&&res?.ready===true&&Array.isArray(state.daily)&&
  state.dailyLog&&typeof state.dailyLog==='object'&&!assigned&&
  !state.daily.some(t=>t.planDate===day)&&Array.isArray(state.formalAttemptLog)&&
  !state.formalAttemptLog.some(e=>e.day===day&&e.dailyTaskId)&&Array.isArray(mathRows)&&!mathRows.some(e=>e.day===day)
}
const family=g=>g.sessionFamily||g.conceptId
const pickOrder=(a,b)=>a.priority-b.priority||a.res-b.res||a.familyUses-b.familyUses||
 a.count-b.count||cmp(a.last,b.last)||a.tie-b.tie||cmp(a.id,b.id)
export function rotate({entry,mode,task,day,summary,state,base,ids,concepts,learning={},reservedTopics,readyForStretch=false}){
 if(!base?.length||!entry?.concepts?.length)return base
 const budget=new Set(base.map(z=>z.topicId)).size, distinct=new Map(),used=new Map(),topicUses=new Map(),topics=new Map()
 const blocked=new Set()
 for(const g of entry.concepts){
  if(concepts.has(g.conceptId)||g.ids.some(i=>ids.has(i)||ids.has(g.originalById?.[i])))blocked.add(family(g))
 }
 const rows=[]
 for(const g of entry.concepts){
  if(g.reserve&&(reservedTopics?.has(g.topicId)||!reserveTasks.has(task)||learning[g.topicId]!==true||
      ids.has(g.ids[0])||blocked.has(family(g))||concepts.has(family(g))||concepts.has(g.conceptId)))continue
  if(g.registered){
   const taught=learning[scopeById[g.ids[0]]||g.topicId]
   if(taught===false||entry.year===9&&taught!==true)continue
  }
  for(const id of g.ids){
   if(automaticListeningHold(id))continue
   const stat=summary.get(id),rev=state.reviews?.[id]
   const count=Math.max(stat?.attempts||0,Number(state.seenCorrect?.[id])||0,Number(state.seenTotal?.[id])||0)
   const need=mode==='due'?rev?.due&&rev.due<=day:mode==='weak'?rev?.wrong===true:false
   const f=family(g),res=blocked.has(f)||concepts.has(f)?1:0
   used.set(f,(used.get(f)||0)+count)
   rows.push({id,g,f,count,last:stat?.lastAt||'',priority:need?0:1,res,tie:mix(day+'|'+task,id)})
  }
 }
 // Compete across all topic variants of a family, not the first concept occurrence.
 for(const row of rows){
  row.familyUses=used.get(row.f)
  const prev=distinct.get(row.f)
  if(!prev||pickOrder(row,prev)<0)distinct.set(row.f,row)
 }
 const candidates=[...distinct.values()]
 if(candidates.length<base.length)return base
 for(const row of candidates){
  let t=row.g.topicId;topicUses.set(t,(topicUses.get(t)||0)+row.familyUses);topics.set(t,(topics.get(t)||0)+1)
 }
 const compare=(a,b)=>a.priority-b.priority||a.res-b.res||a.familyUses-b.familyUses||
   a.count-b.count||topicUses.get(a.g.topicId)/topics.get(a.g.topicId)-topicUses.get(b.g.topicId)/topics.get(b.g.topicId)||
   cmp(a.last,b.last)||a.tie-b.tie||cmp(a.id,b.id)
 candidates.sort(compare)
 // Keep genuine weak and due evidence first. Within the same exposure tier,
 // give different topics a first turn before filling a second seat.
 const firstInTier=new Set()
 for(const row of candidates){
  const key=JSON.stringify([row.priority,row.res,row.familyUses,row.g.topicId])
  row.again=Number(firstInTier.has(key));firstInTier.add(key)
 }
 candidates.sort((a,b)=>a.priority-b.priority||a.res-b.res||a.familyUses-b.familyUses||a.again-b.again||compare(a,b))
 // Spend the same number of topic reads. Reserve capacity for a full
 // assignment rather than greedily occupying the last slot with a tiny topic.
 const byTopic=new Map()
 for(const r of candidates){
  if(r.res||ids.has(r.id)||concepts.has(r.g.conceptId))continue
  const key=r.g.topicId
  if(!byTopic.has(key))byTopic.set(key,[])
  byTopic.get(key).push(r)
 }
 const picked=[],cc=new Set(),scope=new Set()
 const capacity=new Map()
 for(const [key,items] of byTopic){
  capacity.set(key,items.length)
 }
 // If the highest-priority group is a short registered packet, a
 // one-topic plan would permanently skip it. Permit one companion group
 // in this case only; never bypass teaching, family or reservation checks.
 const firstGroup=byTopic.values().next().value
 const limit=budget===1&&firstGroup?.length<base.length&&firstGroup.every(r=>r.g.registered)?2:budget
 let potential=0
 for(const [key,items] of byTopic){
  if(scope.size>=limit)break
  const free=limit-scope.size-1
  const left=[...capacity].filter(([k])=>k!==key&&!scope.has(k)).map(([,v])=>v).sort((a,b)=>b-a)
  if(potential+capacity.get(key)+left.slice(0,free).reduce((a,b)=>a+b,0)<base.length)continue
  scope.add(key);potential+=capacity.get(key)
 }
 for(const r of candidates){
  if(!scope.has(r.g.topicId)||r.res||ids.has(r.id)||concepts.has(r.g.conceptId)||cc.has(r.g.conceptId))continue
  cc.add(r.g.conceptId);picked.push(r)
  if(picked.length===base.length)break
 }
 const wants=id=>mode==='weak'?state.reviews?.[id]?.wrong===true:mode==='due'&&state.reviews?.[id]?.due<=day
 if(picked.length<base.length||picked.filter(r=>!r.priority).length<base.filter(q=>wants(q.questionId)).length){
  // The legacy fallback may reuse a slot taken earlier in the same plan.
  // Retain all non-conflicting pins and replace only collisions.
  const already=new Set(),fams=new Set(),drop=[],keep=new Set()
  const result=base.slice()
  base.forEach((q,n)=>{
   if(ids.has(q.questionId)||already.has(q.questionId)||blocked.has(q.family)||fams.has(q.family)){
    drop.push(n);return
   }
   keep.add(q.topicId);already.add(q.questionId);fams.add(q.family)
  })
  for(const n of drop){
   const safe=x=>!x.res&&!ids.has(x.id)&&!already.has(x.id)&&!fams.has(x.f)&&!fams.has(x.g.conceptId)&&
    !result.some((q,index)=>!drop.includes(index)&&q.conceptId===x.g.conceptId)
   // If the original topic is exhausted, prefer a fresh question to a
   // duplicate. Only then open a further topic in the same subject and year.
   const r=candidates.find(x=>safe(x)&&(keep.has(x.g.topicId)||keep.size<budget))||
     candidates.find(safe)
   if(!r)return base
   const {id,g,f}=r
   keep.add(g.topicId);already.add(id);fams.add(f);fams.add(g.conceptId)
   result[n]={questionId:id,conceptId:g.conceptId,family:f,subject:entry.subject,year:entry.year,topicId:g.topicId,slotId:id,presentation:1,repeated:false}
  }
  return result
 }
 return picked.map(({id,g,f})=>({questionId:id,conceptId:g.conceptId,family:f,subject:entry.subject,year:entry.year,topicId:g.topicId,slotId:id,presentation:1,repeated:false}))
}

// Last resort for a fresh unfilled card. Never reinterpret an existing pin.
// Remove entire reserved families before using the existing slot builder:
// that builder may otherwise soften exclusions when the pool is empty.
export function scienceReservePool(entry,task,learning,locks){
 if(!entry||entry.year!==8||!reserveTasks.has(task)||!learning)return null
 const topics=new Set(scienceReserve.filter(row=>row[1]===entry.subject).map(row=>row[2]))
 if(!topics.size)return null
 const blocked=new Set(locks?.concepts)
 for(const g of entry.concepts)if(g.ids.some(id=>locks?.ids?.has(id)||locks?.ids?.has(g.originalById?.[id]))||blocked.has(g.conceptId))blocked.add(family(g))
 const concepts=entry.concepts.filter(g=>topics.has(g.topicId)&&learning[g.topicId]===true&&
  !locks?.topics?.has(g.topicId)&&!blocked.has(family(g))&&!blocked.has(g.conceptId)&&
  g.ids.every(id=>!holds[id]&&!automaticListeningHold(id)))
 return {...entry,concepts}
}
