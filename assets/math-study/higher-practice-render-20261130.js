import {cards as finalCards} from './final-answer-cards.js';
import {revisedQuestions} from '/assets/math-study/higher-practice-revised-20261130.js';
import {mathsRichTextHTML,mathsOptionHTML} from '/assets/math-study/math-v31-native-mathml.js';
function graph([[x0,y0],[x1,y1]]){
 const tag=(name,attrs)=>{
  const e=document.createElementNS('http://www.w3.org/2000/svg',name)
  for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v))
  return e
 }
 const svg=tag('svg',{viewBox:'-245 -245 490 490',role:'img','aria-label':'Straight line through ('+x0+', '+y0+') and ('+x1+', '+y1+')'})
 svg.style.cssText='display:block;width:100%;max-width:430px;background:white;margin:8px auto'
 const line=(x,y,u,v,stroke,w)=>svg.append(tag('line',{x1:30*x,y1:-30*y,x2:30*u,y2:-30*v,stroke,'stroke-width':w}))
 const label=(x,y,t)=>{
  const n=tag('text',{x,y,fill:'#142633','font-size':15,'text-anchor':'middle',stroke:'white','stroke-width':3,'paint-order':'stroke'})
  n.textContent=t;svg.append(n)
 }
 for(let i=-7;i<=7;i++){
  const col=i?'#b2c3ca':'#142633'
  line(i,-7,i,7,col,i?1:2);line(-7,i,7,i,col,i?1:2)
 }
 const m=(y1-y0)/(x1-x0),b=y0-m*x0
 const left=Math.max(-7,Math.min((-7-b)/m,(7-b)/m)),right=Math.min(7,Math.max((-7-b)/m,(7-b)/m))
 line(left,m*left+b,right,m*right+b,'#005fc2',3)
 for(let i=-7;i<=7;i++)if(i){
  label(i*30,18,i);label(-15,-i*30+5,i)
 }
 label(-11,17,0);label(226,5,'x');label(0,-222,'y')
 for(const [x,y] of [[x0,y0],[x1,y1]])svg.append(tag('circle',{cx:x*30,cy:-y*30,r:5,fill:'#005fc2'}))
 return svg
}
export function installRevisedPractice(questionIds=null){
 const panel=document.getElementById('questions'), jump=document.getElementById('jump');
 if(revisedQuestions.length!==200)throw Error('Revised practice bank incomplete');
 let questions=revisedQuestions;
 if(questionIds){
  const byId=new Map([...revisedQuestions,...finalCards].map(q=>[q.id,q]));
  questions=questionIds.map(id=>byId.get(id));
 }
 if(questions.some(q=>!q))throw Error('A released Maths question is missing.');
 const cards=document.createDocumentFragment(), groups=document.createDocumentFragment(), byTopic=new Map();
 for(const [i,q] of questions.entries()){
  const card=document.createElement('article');card.hidden=true;card.dataset.question=q.id;card.dataset.source=q.sourceId;card.dataset.topic=q.topic;card.dataset.correct=q.key;
  const stemId='revised-stem-'+i;card.setAttribute('aria-labelledby',stemId);
  const category=document.createElement('p');category.className='practice-category';category.textContent=q.category;
  const h=document.createElement('h2');h.id=stemId;h.innerHTML=mathsRichTextHTML(q.stem);
  const choices=document.createElement('div');choices.className='choices';choices.setAttribute('role','group');choices.setAttribute('aria-labelledby',stemId);
  for(const o of q.options){const button=document.createElement('button');button.type='button';button.dataset.choice=o.id;const label=document.createElement('b');label.textContent=o.id;button.append(label);if(q.finalOnly)button.append(document.createTextNode(' '+o.text));else button.insertAdjacentHTML('beforeend',mathsOptionHTML(o));choices.append(button);}
  const sol=document.createElement('section');sol.className='solution';sol.hidden=true;const result=document.createElement('p');result.className='result';result.setAttribute('role','status');const title=document.createElement('h3');title.textContent='Worked solution';const list=document.createElement('ol');for(const step of q.steps){const li=document.createElement('li');li.innerHTML=mathsRichTextHTML(step);list.append(li);}sol.append(result,title,list);card.append(category,h);if(q.plot)card.append(graph(q.plot));card.append(choices,sol);cards.append(card);
  if(!questionIds){
   if(!byTopic.has(q.topic)){const group=document.createElement('optgroup');group.label=q.topic.replace('math-y9-','').replaceAll('-',' ');byTopic.set(q.topic,group);groups.append(group);}
   const option=document.createElement('option');option.value=q.id;option.textContent=(i+1)+' · '+q.category;byTopic.get(q.topic).append(option);
  }
 }
 panel.replaceChildren(cards);jump.replaceChildren(groups);
}
