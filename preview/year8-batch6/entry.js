const key='lux-batch6-device-fixture-v1';
const status=document.querySelector('#status'), select=document.querySelector('#topic'), button=document.querySelector('#start');
async function openEntry(){
  if(!navigator.standalone && !matchMedia('(display-mode: standalone)').matches){
    status.textContent='Open this test app from its Home Screen icon to start.';
    return;
  }
  const existing=JSON.parse(localStorage.getItem(key));
  if(!existing){
    if(localStorage.length || !indexedDB.databases || (await indexedDB.databases()).length){
      status.textContent='A clean test installation could not be confirmed. Use a fresh test profile or spare iPad. Your existing progress is preserved.';
      return;
    }
  }
  const response=await fetch('./candidates.json');
  if(!response.ok)throw Error('Could not load the reviewed questions.');
  const rows=await response.json(), groups=new Map();
  for(const row of rows.filter(q=>q.subject==='latin')){
    const list=groups.get(row.topicId)||[];list.push(row);groups.set(row.topicId,list);
  }
  for(const [id,items] of groups)if(items.length>=10)select.add(new Option(items[0].topic,id));
  if(existing){select.value=existing.topic;select.disabled=true;button.textContent='Reopen test task';}
  else select.disabled=false;
  button.disabled=false;
  button.onclick=()=>{
    const now=new Date(), date=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
    const fixture=existing||{topic:select.value,day:date};
    localStorage.setItem(key,JSON.stringify(fixture));
    const query=new URLSearchParams({year:'8',mode:'standard',task:'latin-standard',locked:'1',daily:'1',topic:fixture.topic,batch6:'device'});
    location.assign('/study/latin/practise?'+query);
  };
}
openEntry().catch(error=>{status.textContent=error.message;});
