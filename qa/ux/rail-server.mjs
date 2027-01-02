import {serve as base} from '../continuity/loopback.mjs'
export async function serve(folder){
 const site=await base(folder)
 site.server.prependListener('request',(req,res)=>{
   if(new URL(req.url,site.origin).pathname.endsWith('.mjs')){
     const writeHead=res.writeHead.bind(res)
     res.writeHead=(status,headers)=>writeHead(status,status===200?{...headers,'Content-Type':'text/javascript'}:headers)
   }
 })
 return site
}
