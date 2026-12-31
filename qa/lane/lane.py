"""Apply to a new disposable selection-v3 fixture only."""
import sys,pathlib
root=pathlib.Path(sys.argv[1])/'assets'
def patch(file,old,new):
 p=root/file;s=p.read_text();assert s.count(old)==1
 p.write_text(s.replace(old,new))
v='daily-vocab-20261003.js'
patch(v,'approvedVariantRotation = false,','approvedVariantRotation = false, siblingIds = null,')
patch(v,'    return [...candidates].sort(([a],[b])=>Number(vocabularyMarks',"""    const overlap=new Set()
    if(siblingIds?.size)for(const [id,variants] of candidates){
      if(!variants.some(v=>siblingIds.has(v.question.id)))continue
      let last='',wrong=false
      for(const [date,result] of exposure.get(id)||[])if(date>last){last=date;wrong=result.correct===false}
      if(!wrong&&vocabularyMarks.get(id)!==false)overlap.add(id)
    }
    return [...candidates].sort(([a],[b])=>Number(vocabularyMarks""")
patch(v,'      order.get(a)-order.get(b)||a.localeCompare(b))','      Number(overlap.has(a))-Number(overlap.has(b))||order.get(a)-order.get(b)||a.localeCompare(b))')
patch('daily-tasks-v3-20261122.js',"if(card.id==='latin-vocab'&&card.vocabularyBaseline", "if(['latin-vocab','french-vocab'].includes(card.id)&&card.vocabularyBaseline")
patch('daily-tasks-v3-20261122.js','variantPolicy:policy','variantPolicy:policy,siblingRotation:1')
patch('study._subject.practise-y8fix-20260920.js',"approvedVariantRotation:assignment?.vocabularyBaseline?.variantPolicy==='qa-open-v2',","""approvedVariantRotation:subject==='latin'&&assignment?.vocabularyBaseline?.variantPolicy==='qa-open-v2',
 siblingIds:!recoveryDate&&state.today===R&&assignment?.vocabularyBaseline?.siblingRotation===1?
 new Set((state.daily||[]).flatMap(card=>(card.mixedDailySections||[]).filter(p=>p.subject===subject).flatMap(p=>(p.slots||[]).map(q=>q.questionId)))):null,""")
