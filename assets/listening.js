// Bundled mono speech: no remote synthesis, microphone, or installed voice required.
let engine
export function playClip(encoded,finished){
 const context=engine&&engine.state!=='closed'?engine:(engine=new AudioContext())
 let stopped=false,src,watch
 const settle=ok=>{
  if(stopped)return
  stopped=true
  clearTimeout(watch)
  if(src){src.onended=null;try{src.stop()}catch{}src.disconnect()}
  if(ok!==null)finished(ok)
 }
 watch=setTimeout(()=>settle(false),18000)
 // Resume in the user gesture, before the asynchronous decoder.
 try{
  const resumed=context.resume()
  const bytes=Uint8Array.from(atob(encoded),ch=>ch.charCodeAt(0))
  Promise.all([resumed,context.decodeAudioData(bytes.buffer)]).then(([,buffer])=>{
   if(stopped)return
   if(context.state!=='running'||buffer.duration<0.18||!buffer.getChannelData(0).some(x=>Math.abs(x)>0.02))throw Error('silent clip')
   src=context.createBufferSource()
   src.buffer=buffer
   src.connect(context.destination)
   const start=context.currentTime
   src.onended=()=>settle(context.currentTime-start>=buffer.duration-0.08)
   src.start()
  }).catch(()=>settle(false))
 }catch{settle(false)}
 return ()=>settle(null)
}
export function useListening(react,h,q){
 const {useState,useRef,useEffect}=react
 const [status,set]=useState({})
 const key=q?._speech?(q.slotId||q.id):null
 const ref=useRef(null)
 useEffect(()=>()=>{ref.current?.();ref.current=null},[key])
 const stage=status.key===key?status.stage:'idle'
 const heard=!key||stage==='heard'
 const play=()=>{
  if(ref.current)return
  set({key,stage:'playing'})
  try{
   ref.current=playClip(q._speech,ok=>{
    ref.current=null
    set({key,stage:ok?'heard':'failed'})
   })
  }catch{set({key,stage:'failed'})}
 }
 const control=key?h('div',{children:[
  h('button',{type:'button',onClick:play,disabled:stage==='playing',className:'btn-primary',style:{minHeight:48,touchAction:'manipulation'},children:stage==='playing'?'Playing…':stage==='heard'?'Replay French':stage==='failed'?'Retry audio':'Play French'},'play'),
  h('span',{role:'status',children:stage==='failed'?' Audio unavailable. Retry before answering.':stage==='idle'?' Listen before answering.':''},'status')
 ]},key):null
 return {control,heard}
}
