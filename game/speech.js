// The casting draft is local. Production profiles are compiled from versioned JSON.
const voiceDesk=(()=>{
 const catalog=/*PACK*/,release=/*CAST*/,lines=/*LINES*/,previews=/*TAKES*/
 const voices=catalog.voices,byID=id=>voices.find(v=>v.id===id)
 const limits={speed:[.78,1.24,1],pitchSemitones:[-2,2,0],volume:[.3,1.3,1],spacing:[0,550,110],warmth:[-5,5,0],clarity:[-4,4,0],projection:[0,1,.7],intensity:[0,1,.65]}
 const defaults=Object.fromEntries(Object.entries(limits).map(([k,v])=>[k,v[2]]))
 const clean=(x,i)=>{
  const d=release.cast[i],v=byID(x?.voiceId)
  if(!v||x.characterId!==d.characterId)throw Error('Check character and speaker IDs.')
  const profile={...d,voiceId:v.id,locked:x.locked===true,language:v.language==='en-us'?'en-US':'en-GB',provider:'kokoro',modelVersion:release.modelVersion,profileVersion:release.profileVersion}
  for(const [k,[lo,hi,val]] of Object.entries(limits)){
   let n=x[k]??val
   if(!Number.isFinite(n)||n<lo||n>hi)throw Error('Out of range · '+k)
   profile[k]=n
  }
  const names=x.pronunciations??d.pronunciations??{}
  if(!names||typeof names!=='object'||Array.isArray(names)||Object.keys(names).length>32||Object.entries(names).some(([k,v])=>!k.trim()||k.length>48||typeof v!=='string'||v.length>80||!v.trim()))throw Error('Invalid pronunciation dictionary')
  profile.pronunciations={...names}
  return profile
 }
 const stamp='profiles-'+release.profileVersion
 let cast=release.cast.map(clean)
 function validate(o){
  if(o?.provider!=='kokoro'||o.modelVersion!==release.modelVersion||o.profileVersion!==release.profileVersion||o.cast?.length!==cast.length)throw Error('Expected a Tellshade casting export for Kokoro 1.0.')
  return o.cast.map(clean)
 }
 try{cast=validate(storeKV(stamp))}catch{}
 function save(){storeKV(stamp,{...release,status:'local',cast})}
 let worker,boot,ready=false,task=0,pending,backend='',loaded=0,status='',idleTimer
 let enabled=storeKV('useLocalVoices')===true
 const use=value=>{enabled=value;storeKV('useLocalVoices',value)}
 const report=(msg)=>{status=msg;D.dispatchEvent(new CustomEvent('voice-progress',{detail:msg}))}
 const size=(catalog.size/1e6).toFixed(1)+' MB'
 const memory=new Map(),cacheName='tellshade-public-takes-1'
 function remember(key,obj){
  memory.delete(key);memory.set(key,obj)
  if(memory.size>18)memory.delete(memory.keys().next().value)
  return obj
 }
 function sleep(){
  worker?.terminate();worker=boot=null;ready=false;clearTimeout(idleTimer)
 }
 function idle(){clearTimeout(idleTimer);idleTimer=setTimeout(()=>{if(!pending){sleep();report('Ready on demand')}},180000)}
 function cancel(){
  ++task
  if(pending){worker?.postMessage({type:'cancel'});pending.reject(new DOMException('Cancelled','AbortError'));pending=null}
 }
 function install(gpu=storeKV('voiceGPU')===true){
  if(boot)return boot
  if(offline||location.protocol==='file:')throw Error('Open the hosted or local server version to use Kokoro.')
  if('serviceWorker' in navigator)navigator.serviceWorker.ready.then(reg=>reg.active?.postMessage('saveStudio')).catch(()=>{})
  loaded=0
  report('Loading local voices…')
  boot=new Promise((resolve,reject)=>{
   let done=false,timeout
   function fail(reason){
    if(worker!==w)return
    clearTimeout(timeout)
    const saved=pending;pending=null;sleep()
    if(gpu){
     report('Switching to CPU…')
     const retry=install(false)
     if(!done)retry.then(resolve,reject)
     else if(saved)retry.then(()=>{if(task!==saved.id)return saved.reject(new DOMException('Cancelled','AbortError'));pending=saved;worker.postMessage(saved.msg)},saved.reject)
     return
    }
    report('Voice unavailable · retry or use subtitles')
    const err=new Error(reason||status)
    if(!done)reject(err)
    saved?.reject(err)
   }
   let w
   try{w=worker=new Worker('speech-worker.js',{type:'module'})}catch(e){return reject(e)}
   timeout=setTimeout(()=>fail('Installation timed out.'),180000)
   w.onerror=e=>{e.preventDefault();fail('Worker could not start. Use HTTPS or localhost.')}
   w.onmessage=({data:d})=>{
    if(w!==worker)return
    if(d.type==='progress'){
     loaded=Math.min(catalog.size,Math.max(loaded,d.loaded))
     report('Installing · '+Math.floor(loaded/catalog.size*100)+'%')
    }else if(d.type==='ready'){
     clearTimeout(timeout);done=ready=true;backend=d.backend
     storeKV('packCached',d.cached);report((d.cached?'Installed':'Session only')+' · '+backend.toUpperCase());resolve();idle()
    }else if(d.type==='error'&&(!d.id||d.id===pending?.id))fail(d.reason)
    else if(d.type==='piece'&&pending?.id===d.id)pending.piece?.(d)
    else if(d.type==='take'&&pending?.id===d.id){const job=pending;pending=null;idle();job.resolve(d)}
   }
   w.postMessage({type:'boot',pack:catalog,gpu})
  })
  boot.catch(()=>{if(!worker)boot=null})
  return boot
 }
 /*SOUNDSTAGE*/
 const cueFiles=new Map()
 function preload(p,text,emotion='conversation'){
  if(typeof locate==='function'&&locate(p,text))return warm(roleOf(p),text)
  const sample=spec(p,text,emotion).sample
  if(!sample||offline)return
  const {src}=sample[1]
  if(!cueFiles.has(src)){
   if(cueFiles.size>=10)cueFiles.delete(cueFiles.keys().next().value)
   cueFiles.set(src,fetch(src).then(res=>res.ok?res.arrayBuffer():null).catch(()=>null))
  }
 }
 const keyFor=(p,text,emotion)=>JSON.stringify([release.modelVersion,{...p,locked:false},emotion,text])
 function spec(p,text,emotion){
  const tone=({anger:.05,panic:.115,grief:-.12,whisper:-.08,exhaustion:-.15,joy:.06,fear:.05,shout:.04,desperation:.1})[emotion]||0
  const speed=+(p.speed*(1+tone*p.intensity)).toFixed(4)
  const sample=Object.entries(previews).find(([,v])=>v.text===text&&v.voice===p.voiceId&&v.speed===speed&&p.spacing===110)
  return {speed,sample}
 }
 async function get(p,text,emotion='conversation',publishable=false,piece=null,allowModel=true){
  cancel()
  const id=task,key=keyFor(p,text,emotion)
  const check=()=>{if(id!==task)throw new DOMException('Cancelled','AbortError')}
  if(memory.has(key))return memory.get(key)
  text=text.trim()
  if(!text)throw Error('Write a line to audition.')
  const meta=typeof locate==='function'&&locate(p,text)
  if(meta){
   try{const take=await readLine(meta,text);check();return take}catch{check()}
  }
  const {speed,sample}=spec(p,text,emotion)
  if(sample&&(!p.pronunciations||!Object.keys(p.pronunciations).length)){
   try{
    const src=sample[1].src,bytes=await cueFiles.get(src)
    const res=bytes?new Response(bytes):await fetch(src)
    if(!res.ok)throw Error()
    const audio=await ac.decodeAudioData(await res.arrayBuffer())
    check();return remember(key,{pcm:audio.getChannelData(0),rate:audio.sampleRate,clip:sample[1].clip})
   }catch(e){check()}
  }
  // Only explicitly authored public scripts may enter persistent audio storage.
  let cache,url
  if((publishable||typeof registry!=='undefined'&&Object.hasOwn(registry[roleOf(p)]?.rows||{},text))&&('caches' in window)&&crypto.subtle){
   try{
    cache=await caches.open(typeof registry!=='undefined'&&registry[roleOf(p)]?.rows[text]?'tellshade-role-'+roleOf(p):cacheName)
    url=location.origin+'/__takes/'+Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(key))),x=>x.toString(16).padStart(2,'0')).join('')
    const hit=await cache.match(url)
    if(hit){
     const buf=await hit.arrayBuffer(),n=new DataView(buf).getUint32(0)
     check();return remember(key,{pcm:new Float32Array(buf.slice(4+n)),clip:JSON.parse(new TextDecoder().decode(buf.slice(4,4+n)))})
    }
   }catch{cache=null}
  }
  check()
  if(!allowModel)throw Error('This reply needs local voices.')
  await install();check()
  const msg={id,text:wordsFor(p,text),voice:p.voiceId,speed,spacing:p.spacing,stream:!!piece}
  const answer=await new Promise((resolve,reject)=>{pending={resolve,reject,id,msg,piece};worker.postMessage(msg)})
  check()
  if(cache&&url){
   const info=new TextEncoder().encode(JSON.stringify(answer.clip)),prefix=new DataView(new ArrayBuffer(4));prefix.setUint32(0,info.length)
   cache.put(url,new Response(new Blob([prefix,info,answer.pcm]))).then(async()=>{
    if(typeof registry!=='undefined'&&registry[roleOf(p)]?.rows[text])return
    const keys=await cache.keys()
    for(const k of keys.slice(0,Math.max(0,keys.length-(storeKV('takeLimit')||24))))await cache.delete(k)
   }).catch(()=>{})
  }
  return remember(key,answer)
 }
 // The visual performance reads the same audio clock as the output graph.
 function play(take,p,space={},ended=()=>{}){
  const buffer=take.buffer||ac.createBuffer(1,take.pcm.length,take.rate||24000)
  if(!take.buffer)buffer.copyToChannel(take.pcm,0)
  const eq=(type,freq,gain=0)=>{const f=ac.createBiquadFilter();f.type=type;f.frequency.value=freq;f.gain.value=gain;return f}
  const bass=eq('lowshelf',350,p.warmth),high=eq('peaking',3200,p.clarity),dist=eq('lowpass',Math.min(space.filter||19000,5400+13600*p.projection))
  const gain=ac.createGain(),pan=ac.createStereoPanner?.()||ac.createGain()
  if(pan.pan)pan.pan.value=space.pan||0
  bass.connect(high).connect(dist).connect(gain).connect(pan).connect(ac.destination)
  if(space.echo){let echo=ac.createDelay(),send=ac.createGain();echo.delayTime.value=.1;send.gain.value=space.echo;pan.connect(echo).connect(send).connect(ac.destination)}
  const rate=2**(p.pitchSemitones/12)
  let pos=0,start,node,stopped=false
  const elapsed=()=>Math.min(buffer.duration,pos+(node?(ac.currentTime-start)*rate:0))
  function volume(n){gain.gain.value=Math.max(0,n*p.volume*(.62+p.projection*.54))}
  function resume(){
   if(node||stopped)return
   start=ac.currentTime;node=ac.createBufferSource();node.buffer=buffer;node.playbackRate.value=rate
   node.connect(bass);node.onended=()=>{if(node){pos=buffer.duration;node=null;stopped=true;ended()}};node.start(0,pos)
  }
  function pause(){if(!node)return;pos=elapsed();node.onended=null;node.stop();node.disconnect();node=null}
  volume(space.level??1);resume()
  return {pause,resume,volume,locate(side,d,soft){
   if(pan.pan)pan.pan.setTargetAtTime(side,ac.currentTime,.09)
   dist.frequency.setTargetAtTime(Math.max(1540,(soft?7200:15500)-d*(soft?11:19)),ac.currentTime,.1)
   gain.gain.setTargetAtTime((space.level??1)*Math.max(.14,1-d/800),ac.currentTime,.09)
  },stop(){pause();stopped=true;pan.disconnect()},elapsed,get paused(){return !node},duration:buffer.duration/rate,
   sample:role=>deliveryLibrary.sample(take.clip,elapsed(),role),take}
 }
 async function clear(all=false){
  cancel();memory.clear();cueFiles.clear()
  if(all){sleep();use(false);storeKV('packCached',false)}
  if('caches' in window)for(const k of all?[cacheName,'tellshade-kokoro-121','tellshade-embeddings-v1','tellshade-studio-shell-v1']:[cacheName])await caches.delete(k)
  if('caches' in window)for(let i=0;i<cast.length;i++)await caches.delete('tellshade-role-'+i)
  report(all?'Pack removed':'Preview cache cleared')
 }
 return {/*LIVEAPI*/preload,hasSample:(p,t,e)=>!!spec(p,t,e).sample||!!(typeof locate==='function'&&locate(p,t)),sampleSpeed:id=>Object.values(previews).find(s=>s.voice===id&&s.text===lines.common)?.speed,cast,get,play,voices,byID,release,lines,defaults,clean,validate,save,limits,cancel,install,clear,use,size,
  get enabled(){return enabled},get ready(){return ready},get status(){return status},get backend(){return backend},
  get progress(){return loaded/catalog.size},restart(){cancel();sleep()}}
})()
