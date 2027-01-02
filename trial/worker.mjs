export default {async fetch(req,env){
  const u=new URL(req.url)
  if(u.pathname==='/content/notes/french/French_Future_Tense_Image_Notes.pdf'&&['GET','HEAD'].includes(req.method)){
   const h={'Content-Type':'application/pdf','Content-Length':'33207787','X-Content-Type-Options':'nosniff'}
   if(req.method==='HEAD')return new Response(null,{headers:h})
   const stream=new ReadableStream({async start(c){try{
    for(const n of [0,1]){
      const part=await env.ASSETS.fetch(new URL('/pdf-piece-'+n+'.bin',u).href)
      if(!part.ok)throw Error('asset missing')
      const reader=part.body.getReader()
      for(;;){const {done,value}=await reader.read();if(done)break;c.enqueue(value)}
    }
    c.close()
   }catch{c.error(Error('document unavailable'))}}})
   return new Response(stream,{headers:h})
  }

  return new Response('Not available in Garden Trial',{status:404,headers:{'Cache-Control':'no-store'}})
}}
