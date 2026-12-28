 // An immutable byte-range index. Each MP3 is independently decodable.
 const registry=/*DIALOGUE*/
 const banks=new Map(),decoded=new Map(),reading=new Map(),queue=new Map()
 const writes=new Map()
 const bankCache='tellshade-lines-v1'
 const roleOf=p=>release.cast.findIndex(c=>c.characterId===p.characterId)
 const wordsFor=(p,text)=>Object.entries(p.pronunciations||{}).reduce((s,[from,to])=>s.replaceAll(from,to),text)
 function locate(p,text){
  const i=roleOf(p),entry=registry[i],row=entry?.rows[text]
  if(!Array.isArray(row))return
  const q=entry.profile
  if(p.voiceId!==q.voiceId||p.speed!==q.speed||p.spacing!==(q.spacing??110)||wordsFor(p,text)!==wordsFor(q,text))return
  const [part,offset,length,n,id]=row
  return {file:entry.files[part],offset,length,n,id:i+'-'+id}
 }
 function loadBank(file){
  if(banks.has(file)){
   const hit=banks.get(file);banks.delete(file);banks.set(file,hit);return hit
  }
  const operation=(async()=>{
   let c
   if(!offline)try{c=await caches.open(bankCache);const r=await c.match(file);if(r)return await r.arrayBuffer()}catch{}
   const res=await fetch(file)
   if(!res.ok)throw Error('Missing recording bank')
   const bytes=await res.arrayBuffer()
   if(c){
    // Playback never waits on a disk write. Explicit offline saves do.
    const save=c.put(file,new Response(bytes)).catch(()=>{}).finally(()=>writes.delete(file))
    writes.set(file,save)
   }
   return bytes
  })()
  banks.set(file,operation)
  operation.catch(()=>banks.delete(file))
  if(banks.size>10)banks.delete(banks.keys().next().value)
  return operation
 }
 function readLine(meta,text){
  const {id,file,offset,length,n}=meta
  if(decoded.has(id))return Promise.resolve(decoded.get(id))
  if(reading.has(id))return reading.get(id)
  const request=(async()=>{
   const bytes=await loadBank(file)
   const audio=await ac.decodeAudioData(bytes.slice(offset,offset+length))
   const samples=audio.getChannelData(0),rate=audio.sampleRate
   // Raw LAME frames contain 576 samples of encoder delay and 529 in synthesis.
   const count=Math.round(n*rate/24000),pad=Math.round(1105*rate/24000)
   const from=samples.length>=count+pad-1?pad:0
   const end=from+count
   let start=from
   while(start<Math.min(end,from+rate*.12)&&Math.abs(samples[start])<.006)start++
   const pcm=samples.slice(Math.max(from,start-Math.round(rate*.006)),end)
   const take={pcm,rate,clip:curve(pcm,text,rate),prepared:true,buffer:ac.createBuffer(1,pcm.length,rate)}
   take.buffer.copyToChannel(pcm,0)
   decoded.set(id,take)
   if(decoded.size>36)decoded.delete(decoded.keys().next().value)
   return take
  })().finally(()=>reading.delete(id))
  reading.set(id,request);return request
 }
 let slots=0
 function warm(i,text){
  if(!ac||!cast[i]||!text||offline)return
  const meta=locate(cast[i],text)
  if(!meta||reading.has(meta.id)||decoded.has(meta.id))return
  queue.set(meta.id,[meta,text])
  function next(){
   if(slots>=2||!queue.size)return
   const [id,args]=queue.entries().next().value
   queue.delete(id);slots++
   readLine(...args).catch(()=>{}).finally(()=>{slots--;next()})
  }
  next()
 }
 // Segment only at actual dialogue boundaries. No filler, substituted
 // voices or speculative words may reach the transport.
 function phrasing(p,text){
  if(locate(p,text))return [text]
  const quote=/^(.{1,42}?[,.]) “(.+)”(.*)$/u.exec(text)
  if(quote&&locate(p,quote[1]))return [quote[1],quote[2],quote[3].trim()].filter(Boolean)
  const stop=text.search(/[.!?] /)
  if(stop>0&&locate(p,text.slice(0,stop+1)))return [text.slice(0,stop+1),text.slice(stop+2)]
  return [text]
 }
 // All foreground parts are selected from the committed reply. Pass its
 // exact punctuation to the caption track, even for quoted private speech.
 async function perform(p,text,emotion,emit,current){
  const parts=phrasing(p,text)
  if(parts.length===1||!enabled&&parts.some(part=>!locate(p,part)))
   return get(p,text,emotion,false,emit,enabled)
  let end=0
  for(const part of parts){
   if(!current())return
   const take=await get(p,part,'conversation',false,null,enabled)
   if(!current())return
   end=text.indexOf(part,end)+part.length
   emit({...take,type:'piece',text:part,caption:text.slice(0,end+(text[end]==='”'?1:0))})
  }
 }
 let focused=-1
 function prime(i){
  const p=cast[i]
  if(!p||!ac||!sound||offline||!enabled&&storeKV('voiceMode')==='subtitles')return
  if(enabled&&!boot)install().catch(()=>{})
  if(focused===i||navigator.connection?.saveData)return
  focused=i
  if(p.voiceId!==registry[i].profile.voiceId||p.speed!==registry[i].profile.speed)return
  // Only fetch the person the player actually approached.
  for(const file of registry[i].files)loadBank(file).catch(()=>{})
  for(const t of ['You said,','You asked me,',takes[i][0]])warm(i,t)
 }
 // Drafts stay on device. The worker may cache a phrase but cannot play it.
 function anticipate(i,text,recall=false){
  const p=cast[i]
  if(!text||!p||!sound||!ac||offline||!enabled&&storeKV('voiceMode')==='subtitles')return
  const parts=recall?[text]:phrasing(p,text)
  let next
  for(const part of parts){
   const meta=locate(p,part)
   if(meta)readLine(meta,part).catch(()=>{})
   else next??=part
  }
  if(!next||!enabled||!ready||pending||D.hidden)return
  const emotion=parts.length>1||recall?'conversation':deliveryLibrary.get(i,text).name
  worker.postMessage({type:'ahead',voice:p.voiceId,speed:spec(p,next,emotion).speed,text:wordsFor(p,next)})
 }
 function prepareScene(state){
  if(!state||!ac||offline||!sound)return
  const {p,near=[],social}=state
  if(p===1){
   warm(6,toastLine)
   for(const [i,t] of [[1,'Do come in. We were just discussing discretion.'],[3,'The bridge is gone. We’re here for the night.'],[0,'There’s a seat here for someone called Conscience.']])warm(i,t)
  }
  if(p===2||p===3)warm(5,takes[5][6])
  if(p===7||p===8)plot.forEach((a,i)=>warm(i,a.last))
  if(social?.call)warm(social.call.j,social.call.text)
  const chat=social?.chat
  if(chat?.line?.words)warm(chat.line.voice,chat.line.words)
  for(const i of near){
   warm(i,social?.actors?.[i]?.greeting||plot[i]?.before)
   warm(i,social?.actors?.[i]?.news?.line)
   warm(i,plot[i]?.alibi)
  }
  if(state.feed)for(const e of state.feed.slice(-3))if(e.from>=0)warm(e.from,e.t)
 }
 async function cacheLines(progress){
  const files=Object.values(registry).flatMap(x=>x.files)
  for(let i=0;i<files.length;i++){await loadBank(files[i]);await writes.get(files[i]);progress(i+1,files.length)}
  const c=await caches.open(bankCache)
  for(const k of await c.keys())if(!files.includes(k.url.split('/').pop()))await c.delete(k)
  for(const f of files)if(!await c.match(f))throw Error('Insufficient storage')
 }
 const sameProfile=(a,b)=>JSON.stringify({...a,locked:false})===JSON.stringify({...b,locked:false})
 function invalidate(i){
  focused=-1
  cancel()
  if('caches' in window)caches.delete('tellshade-role-'+i).catch(()=>{})
  for(const k of memory.keys())if(k.includes('"'+cast[i].characterId+'"'))memory.delete(k)
  for(const row of Object.values(registry[i].rows)){decoded.delete(i+'-'+row[4]);queue.delete(i+'-'+row[4])}
 }
 async function rebuild(which,progress){
  const targets=Object.entries(registry).filter(([i])=>which==='all'||+i===+which)
  const total=targets.reduce((n,[,o])=>n+Object.keys(o.rows).length,0)
  let n=0
  for(const [i,o] of targets)for(const t of Object.keys(o.rows)){
   if(progress(n,total)===false)return
   const p=cast[i]
   if(locate(p,t))await readLine(locate(p,t),t)
   else await get(p,t,deliveryLibrary.get(+i,t).name,true)
   n++
  }
  progress(n,total)
 }
