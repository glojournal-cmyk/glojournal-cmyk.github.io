import {reviewedMark} from '../assets/reviewed-marking.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import vm from 'node:vm'
const read=file=>fs.readFileSync(new URL('../'+file,import.meta.url),'utf8')
const q=JSON.parse(read('assessment/biology-school-20260927.json')).questions.find(q=>q.id==='bio-school-20260927-011')
const practice=JSON.parse(read('content/topics/bio-y9-school-20260927-01.json')).questions.find(x=>x.id===q.id)
const yes=['The wall is strong because it contains cellulose','THE WALL IS STRONG BECAUSE IT CONTAINS CELLULOSE.','The rigid cell wall supports the cell','Cellulose makes the wall strong and rigid','The cell wall is rigid',q.modelAnswer]
const no=['It is strong.','It contains cellulose','The wall is strong because it contains starch','The wall is strong because it does not contain cellulose','The cell wall is not rigid','The cell wall is flexible','Cellulose is not what makes the wall strong','The wall is weak because it contains cellulose','It is not true that '+yes[0],yes[0]+' but the wall is not strong',yes[0]+' is incorrect', 'rigid cellulose']
test('Biology 011 original two groups and one mark, complete clauses only',()=>{
 assert.deepEqual(q.answer.required,[['rigid','strong','stiff'],['cellulose','cell wall']])
 const main=read('assessment/app-v2.js')
 const ctx=vm.createContext({window:{},state:{results:[]},save(){},grantWardrobe(){}})
 vm.runInContext(main.slice(main.indexOf('function normal('),main.indexOf('async function start(')),ctx)
 for(const f of ['marking-hotfix-v3','biology-marking-20261003','biology-nov2-marking-20261017'])vm.runInContext(read('assessment/'+f+'.js'),ctx)
 for(const s of yes)assert.equal(ctx.mark(q,s).credit,1,s)
 for(const s of no)assert.equal(ctx.mark(q,s).credit,0,s)
})
for(const file of ['quiz-session-rWAnuDVj.js','quiz-session-y8fix-20260920.js'])test('Biology 011 practice rejects repudiation in '+file,()=>{
 const js=read('assets/'+file)
 assert.match(js,/import .*reviewedMark.*from '.\/reviewed-marking.js'/)
 const mark=reviewedMark
 for(const s of yes)assert.equal(mark(practice,s,q.modelAnswer).score,1,s)
 for(const s of no)assert.equal(mark(practice,s,q.modelAnswer).score,0,s)
})
