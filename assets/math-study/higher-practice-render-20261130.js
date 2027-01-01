import {cards as finalCards} from './final-answer-cards.js';
import {revisedQuestions} from '/assets/math-study/higher-practice-revised-20261130.js';
import {mathsRichTextHTML,mathsOptionHTML} from '/assets/math-study/math-v31-native-mathml.js';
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
  const sol=document.createElement('section');sol.className='solution';sol.hidden=true;const result=document.createElement('p');result.className='result';result.setAttribute('role','status');const title=document.createElement('h3');title.textContent='Worked solution';const list=document.createElement('ol');for(const step of q.steps){const li=document.createElement('li');li.innerHTML=mathsRichTextHTML(step);list.append(li);}sol.append(result,title,list);card.append(category,h,choices,sol);cards.append(card);
  if(!questionIds){
   if(!byTopic.has(q.topic)){const group=document.createElement('optgroup');group.label=q.topic.replace('math-y9-','').replaceAll('-',' ');byTopic.set(q.topic,group);groups.append(group);}
   const option=document.createElement('option');option.value=q.id;option.textContent=(i+1)+' · '+q.category;byTopic.get(q.topic).append(option);
  }
 }
 panel.replaceChildren(cards);jump.replaceChildren(groups);
}
