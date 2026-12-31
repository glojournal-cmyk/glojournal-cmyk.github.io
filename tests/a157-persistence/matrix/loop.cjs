const pw=require('playwright')
for(const e of ['webkit','chromium']){
 const engine=pw[e],launch=engine.launch.bind(engine)
 engine.launch=async opt=>{
  const b=await launch({...opt,executablePath:process.env['QA_'+e.toUpperCase()]||opt?.executablePath})
  for(const method of ['newPage','newContext']){
   const orig=b[method].bind(b)
   b[method]=async opts=>{
    const x=await orig({...opts,serviceWorkers:'block'})
    const c=method==='newPage'?x.context():x
    await c.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.fallback():r.abort())
    await c.routeWebSocket('**/*',s=>s.close())
    return x
   }
  }
  return b
 }
}
