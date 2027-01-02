const test=require('node:test'),assert=require('node:assert/strict')
require('../../assets/garden-ux.js')
const {context,next}=GardenWay,path='/study/french/practise/',origin='https://garden.invalid'
const back=(query='',ref='')=>context(path,query,ref,origin).href
test('assignment wins over referrer; invalid or duplicated recovery days cannot escape',()=>{
 for(const ref of [origin+'/study/',origin+'/study/french/learn/','https://example.com']){
  assert.equal(back('?daily=1&locked=1',ref),'/')
  assert.equal(back('?daily=1&recover=2027-01-04',ref),'/?recoveryDate=2027-01-04')
  for(const v of ['2027-02-29','2027-01-04&recover=2027-01-01','//example.com',''])assert.equal(back('?recover='+v,ref),'/')
 }
})
test('free links use same-subject sources only; no open or stored return paths',()=>{
 assert.equal(back('',origin+'/study/'),'/study/')
 assert.equal(back('',origin+'/study/french/learn/?year=8&topic=a-2&key=no'),'/study/french/learn/?year=8&topic=a-2')
 for(const url of [origin+'/study/latin/learn/',origin+'/study/french/progress/?daily=1','https://other.invalid/study/',''])assert.equal(back('?return=https://other.invalid',url),'/study/french/')
})
test('next is optional, current, dated, assigned and not in Recovery',()=>{
 const d='2027-01-02',a={id:'a',done:true,planDate:d},b={id:'b',href:'/study/latin/practise/?daily=1&task=b',planDate:d}
 const run=(row,day=d)=>next({today:d,daily:[a,row]},a,day,{day:()=>d,done:r=>!!r.done,navigationHref:x=>x})
 assert.equal(run(b).href,b.href)
 for(const change of [{done:true},{supplyBlocked:true},{planDate:'2027-01-01'},{href:'//another.com'},{href:b.href+'&recover='+d},{href:b.href+'c'}])assert.equal(run({...b,...change}),null)
 assert.equal(run(b,'2027-01-01'),null)
 a.done=false;assert.equal(run(b),null)
})
