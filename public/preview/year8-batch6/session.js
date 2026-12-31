// This module is loaded only for a deliberately enrolled device session.
export function DeviceSession({react,jsx,store,Quiz,today}){
  const [items,setItems]=react.useState(null),[problem,setProblem]=react.useState('');
  const [resume,setResume]=react.useState(false);
  const taskId='latin-standard', key='lux-batch6-device-fixture-v1';
  const fixture=JSON.parse(localStorage.getItem(key)||'null');
  const href=location.pathname+location.search;
  const topic=fixture?.topic, day=fixture?.day;
  const task=store(state=>state.daily?.find(t=>t.id===taskId));
  react.useEffect(()=>{
    let active=true;
    async function prepare(){
      if(!topic || day!==today() || new URLSearchParams(location.search).get('topic')!==topic)throw Error('This test is tied to its enrolled topic and date.');
      const response=await fetch('/preview/year8-batch6/candidates.json');
      if(!response.ok)throw Error('The reviewed bank could not be opened.');
      const rows=(await response.json()).filter(q=>q.subject==='latin'&&q.topicId===topic).slice(0,10);
      if(rows.length!==10)throw Error('This topic has fewer than ten eligible questions.');
      if(!active)return;
      const state=store.getState(), saved=state.daily?.find(t=>t.id===taskId);
      if(fixture.started && (saved?.planDate!==day || saved.assignedTopic!==topic || saved.assignedSubject!=='latin' || Number(saved.target)!==10)){
        throw Error('The dated task was not restored: '+JSON.stringify({day:saved?.planDate,topic:saved?.assignedTopic,target:saved?.target,progress:saved?.progress}));
      }
      if(!fixture.started){
        if((state.formalAttemptLog||[]).length || (state.xp||0)>0)throw Error('Learning history found. Use an empty test installation.');
        const assigned={...saved,id:taskId,title:'Year 8 Latin device test',planDate:day,assignedTopic:topic,assignedSubject:'latin',assignedYear:8,target:10,progress:0,done:false,href,batch6Fixture:true};
        const daily=[...(state.daily||[]).filter(t=>t.id!==taskId),assigned];
        const log=state.dailyLog||{}, row=log[day]||{};
        const tasks=[...(row.tasks||[]).filter(t=>t.id!==taskId),assigned];
        store.setState({today:day,daily,dailyLog:{...log,[day]:{...row,tasks}}});
        localStorage.setItem(key,JSON.stringify({...fixture,started:true}));
      }
      setItems(rows);
    }
    prepare().catch(error=>{if(active)setProblem(error.message);});
    return ()=>{active=false;};
  },[topic,day]);
  if(problem)return jsx('p',{role:'alert',children:problem});
  if(!items)return jsx('p',{children:'Opening Year 8 test assignment…'});
  // The native session owns scoring, draft persistence, completion and credit.
  if(!resume){
    const complete=!!task?.done || (Number(task?.target)===10 && Number(task?.progress)>=10);
    const events=(store.getState().formalAttemptLog||[]).filter(e=>e.day===day&&e.dailyTaskId===taskId&&items.some(q=>q.id===e.questionId));
    return jsx('section',{children:[jsx('h1',{children:'Saved Year 8 test task'}),jsx('p',{children:day+' · Daily progress '+(task?.progress||0)+'/10 · '+(complete?'Complete':'In progress')}),jsx('p',{children:'Saved formal attempts: '+events.length+' · Correct: '+events.filter(e=>e.correct).length}),jsx('button',{type:'button',disabled:complete,onClick:()=>setResume(true),children:'Open or resume questions'})]});
  }
  return jsx(Quiz,{items,subject:'latin',title:'Year 8 Latin device test',kicker:day,topicId:topic,size:10,fold:'latin',dailyTaskId:taskId,resumeMode:'standard',backHref:'/preview/year8-batch6/'});
}
