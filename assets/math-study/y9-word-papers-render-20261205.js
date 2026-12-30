// Builds the Daily cards for the Y9 Word papers bank. Text and formulae go through the
// fail-closed native MathML converter; diagrams are local PNG assets with fixed dimensions.
import {wordPaperQuestions} from '/assets/math-study/y9-word-papers-bank-20261205.js';
import {mathsRichTextHTML} from '/assets/math-study/math-v31-native-mathml.js';
export function installWordPaperDaily(ids,{recovery=false,slotIds=ids}={}){
 const byId=new Map(wordPaperQuestions.map(q=>[q.id,q]));
 const panel=document.getElementById('questions');
 const cards=document.createDocumentFragment();
 for(const [i,id] of ids.entries()){
  const q=byId.get(id);
  if(!q)throw Error('The question bank has changed. Reload before answering.');
  const card=document.createElement('article');card.hidden=true;card.dataset.question=q.id;card.dataset.source=q.sourceId;card.dataset.topic=q.topic;card.dataset.correct=q.key;
  if(recovery)card.dataset.recoverySlot=slotIds[i];
  const stemId='word-paper-stem-'+i;card.setAttribute('aria-labelledby',stemId);
  const category=document.createElement('p');category.className='practice-category';category.textContent=q.paper+' · '+q.category;
  const h=document.createElement('h2');h.id=stemId;h.innerHTML=mathsRichTextHTML(q.stem);
  card.append(category,h);
  if(q.image){
   const figure=document.createElement('figure');figure.className='question-figure';figure.style.margin='0 0 1rem';
   const img=document.createElement('img');img.src=q.image.src;img.alt=q.image.alt;img.width=q.image.width;img.height=q.image.height;
   img.decoding='async';img.style.cssText='display:block;width:100%;max-width:'+q.image.width+'px;height:auto;background:#fff;border:1px solid #d8d3c5;border-radius:.5rem';
   figure.append(img);card.append(figure);
  }
  const choices=document.createElement('div');choices.className='choices';choices.setAttribute('role','group');choices.setAttribute('aria-labelledby',stemId);
  for(const o of q.options){const button=document.createElement('button');button.type='button';button.dataset.choice=o.id;const label=document.createElement('b');label.textContent=o.id;const text=document.createElement('span');text.innerHTML=mathsRichTextHTML(o.text);button.append(label,text);choices.append(button);}
  const sol=document.createElement('section');sol.className='solution';sol.hidden=true;const result=document.createElement('p');result.className='result';result.setAttribute('role','status');const title=document.createElement('h3');title.textContent='Worked solution';const list=document.createElement('ol');for(const step of q.steps){const li=document.createElement('li');li.innerHTML=mathsRichTextHTML(step);list.append(li);}sol.append(result,title,list);
  card.append(choices,sol);cards.append(card);
 }
 // New Recovery plans retain ten original questions; historical plans may retain five extra slots.
 const validCount=recovery?[10,15].includes(ids.length):ids.length===10;
 if(!validCount||cards.childElementCount!==ids.length||slotIds.length!==ids.length||
   new Set(recovery?slotIds:ids).size!==ids.length||new Set(ids.slice(0,10)).size!==10)
   throw Error('Today’s question set could not be loaded.');
 panel.replaceChildren(cards);
}
