import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {questionDiagram} from '../assets/daily-question-diagram.js'
import {SCIENCE_STANDARD_B_PAYLOADS} from '../assets/science-standard-b-candidate-payloads-20261206.js'

test('Standard B local images resolve in Daily and Recovery without opening arbitrary staging paths',()=>{
 const images=new Set(Object.values(SCIENCE_STANDARD_B_PAYLOADS).map(q=>q.stimulus?.image).filter(x=>x?.startsWith('/qa-staging/')))
 assert.ok(images.size>0)
 for(const image of images){
   assert.ok(existsSync(new URL('..'+image,import.meta.url)),image)
   assert.equal(questionDiagram(image,true),image)
   assert.equal(questionDiagram(image,false),'')
   assert.equal(questionDiagram(image+'?new',true),'')
 }
 for(const path of ['/qa-staging/other.svg','/content/diagrams/../unsafe.svg','https://example.org/img.svg',{},null]){
   assert.equal(questionDiagram(path,true),'')
 }
 assert.equal(questionDiagram('/content/diagrams/example.svg',false),'/content/diagrams/example.svg')
})
