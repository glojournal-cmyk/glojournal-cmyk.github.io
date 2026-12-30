import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {acquireStudyLock,withV3RecoveryWriteLock} from '../assets/recovery-cross-plan-reservations-20261206.js'
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms))
test('Late Web Lock callback cannot write after the acquisition deadline',async()=>{
 let callback,writes=0
 const locks={request:(_,opt,cb)=>{assert.equal(opt.ifAvailable,true);callback=cb;return new Promise(()=>{})}}
 await assert.rejects(acquireStudyLock(locks,'qa',()=>++writes,15),/unavailable/)
 await callback({})
 assert.equal(writes,0)
})
test('An acquired lock is not abandoned during persistence and a busy lock never allocates',async()=>{
 const locks={request:(name,opt,cb)=>cb({name})}
 const value=await acquireStudyLock(locks,'qa',async()=>{await pause(35);return 42},10)
 assert.equal(value,42)
 const denied=await withV3RecoveryWriteLock(()=>assert.fail('unlocked'),{request:(name,opt,cb)=>cb(null)})
 assert.deepEqual(denied,{eligible:false,reason:'recovery-write-busy'})
 await assert.rejects(withV3RecoveryWriteLock(()=>{throw Error('save failed')},locks),/save failed/)
})
test('Home, offline fallback, pet and nested shells agree on application and practice versions',()=>{
 const modules=new Set(['ask-gemini-inline-v7.js',
  'assessment-link.js',
  'badge-CPzsc-62.js',
  'banks-rpZI6Qpy.js',
  'book-open-DyPOsZXh.js',
  'button-CgT0JZ5s.js',
  'card-t5JqoXqT.js',
  'companion-experience-20261004.js',
  'daily-answer-replay-boot-20261021.js',
  'daily-approved-slot-view-20261206.js',
  'daily-completed-session-receipts-20261024.js',
  'daily-dated-answer-reconcile-boot-20261023.js',
  'daily-ledger-vault-20261023.js',
  'daily-progress-save.js',
  'daily-session-credit-20261021.js',
  'daily-v3-pinned-recovery-ledger-20261206.js',
  'daily-v3-pinned-recovery-plan-20261206.js',
  'daily-v3-pinned-recovery-route-20261206.js',
  'daily-v3-pinned-recovery-submit-20261206.js',
  'daily-v3-pinned-recovery-view-20261206.js',
  'daily-v3-practice-recovery-ledger-20261206.js',
  'daily-v3-practice-recovery-plan-20261206.js',
  'daily-v3-unopened-replacement-20261207.js',
  'daily-v3-vocab-recovery-ledger-20261206.js',
  'daily-v3-vocab-recovery-pool-20261206.js',
  'daily-v3-vocab-recovery-submit-20261206.js',
  'daily-vocab-total-20261020.js',
  'dist-BvKyFzPZ.js',
  'error-hunter-20260919.js',
  'garden-CXTyDGOD.js',
  'garden-academy-preview-20261020.js',
  'higher-recovery-20261206.js',
  'home-continue-20261010.js',
  'home-extras-restorer-20261023.js',
  'home-pet.js',
  'home-rpg-live-20261019.js',
  'index-BLVOhKhN.core.js',
  'index-BLVOhKhN.js',
  'ipad-vocab-final-receipt-20261023.js',
  'journey-navigation-ui-20261004.js',
  'lock-BwPxz9A8.js',
  'memory-stars-20261004.js',
  'pe-circuit-DPe2o8eH.js',
  'pe-circuit-v3-20260920.js',
  'pe-sprint-20260926.js',
  'pet-care-global.js',
  'pet.js',
  'play-B6lojWPd.js',
  'play-hall-live-boot-20261020.js',
  'play-hall-preview-20261020.js',
  'play._game-BbpxhxeZ.js',
  'play._game-sprint20260926.js',
  'play.index-sR2wZ5CM.js',
  'player-ux-20261013.js',
  'practice.js',
  'progression-guard-20260927.js',
  'quest-recovery-20261011.js',
  'question-supply-dashboard-20261111.js',
  'quiz-session-rWAnuDVj.js',
  'quiz-session-y8fix-20260920.js',
  'recovery-core.js',
  'recovery-cross-plan-reservations-20261206.js',
  'recovery-progress-20261012.js',
  'rotate-ccw-CnvcBu3N.js',
  'routes-BEd1a0JC.core.js',
  'routes-BEd1a0JC.js',
  'saved-french-standard-a-entry-20261213.js',
  'saved-french-standard-a-transaction-20261213.js',
  'scholar-companion-Dvhsw--m.js',
  'scholar-iJ2ilQWG.js',
  'school-revision-home-20261004.js',
  'session._kind-WQJEPsST.js',
  'star-map-challenge-20261004.js',
  'star-map-gallery-20261004.js',
  'study-B6lojWPd.js',
  'study-experience-20260927.js',
  'study-rpg-integrated-20261019.js',
  'study-rpg-live-boot-20261020.js',
  'study-year-select-Dx5P4Ogw.js',
  'study._subject-QQDS2zXu.js',
  'study._subject.index-BzZL_sy9.js',
  'study._subject.index-safe-20260920.js',
  'study._subject.learn-BvTzW3pu.js',
  'study._subject.play-Bt4Ow-Kd.js',
  'study._subject.practise-D_PWgUd7.js',
  'study._subject.practise-y8fix-20260920.js',
  'study._subject.progress-DkPgutuL.js',
  'study.index-CBZ0Frux.js',
  'v3-french-separate-reassessment-20261213.js',
  'v3-quick-rules-archive-proof-20261213.js',
  'v3-uncredited-evidence-hold-review-20261213.js',
  'weekly-boss-20260919.js',
  'year8-daily-v2-20261018.js'])
 const keys=new Map(),pages=new Set()
 for(const p of readdirSync('.',{recursive:true}).filter(p=>! /(^|[\\/])(\.git|test-results|node_modules|qa|qa-reports|tests)[\\/]/.test(p)&&/\.(html|js)$/.test(p))){
  const text=readFileSync(p,'utf8')
  for(const [,key,query=''] of text.matchAll(/([\w.-]+\.js)\b(\?[^"'\x60<>\s)]*)?/g)){
   if(!modules.has(key))continue
   if(p.endsWith('.html')&&key==='index-BLVOhKhN.js')pages.add(p)
   const runtime=new URLSearchParams(query).getAll('runtime');assert.equal(runtime.length,1,p);assert.match(runtime[0],/^[a-f0-9]{16}$/,p)
   assert.equal(query,keys.get(key)??query,p)
   keys.set(key,query)
  }
 }
 assert.ok(pages.size>=57)
 assert.equal(keys.size,modules.size)
 assert.equal(new Set([...keys.values()].map(x=>new URLSearchParams(x).get('runtime'))).size,1)
})
