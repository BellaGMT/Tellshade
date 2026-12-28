// Isolated Kokoro inference. Only public model resources are persisted here.
const net=self.fetch.bind(self),root=new URL('./kokoro/',self.location.href)
let tts,backend,pack,install,active=0,cache
const progress=(loaded)=>postMessage({type:'progress',loaded})
const join=parts=>{const data=new Uint8Array(parts.reduce((n,v)=>n+v.byteLength,0));let cur=0;for(const b of parts){data.set(b,cur);cur+=b.byteLength}return data}
async function start(m){
 const then=performance.now()
 pack=m.pack
 try{cache=await caches.open('tellshade-kokoro-121')}catch{}
 let loaded=0,index=0
 const files={}
 async function fetchNext(){
  while(index<pack.parts.length){
   const [name,size,hash]=pack.parts[index++],url=root.href+name
   let hit=await cache?.match(url),bytes
   if(hit)bytes=new Uint8Array(await hit.arrayBuffer())
   if(!hit||bytes.length!==size){
    const res=await net(url)
    if(!res.ok)throw Error('Missing voice pack file '+name)
    const stream=res.body?.getReader()
    if(stream){
     const chunks=[];let n=0
     while(true){const {value,done}=await stream.read();if(done)break
      chunks.push(value);n+=value.length
      if(n>size)throw Error('Unexpected file '+name)
      if(n>=1000000&&n%500000<value.length)progress(loaded+n)
     }
     bytes=join(chunks)
    }else bytes=new Uint8Array(await res.arrayBuffer())
    if(bytes.length!==size)throw Error('Incomplete download of '+name)
    if(crypto.subtle){
     const result=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('')
     if(result!==hash)throw Error('Check failed for '+name)
    }
    try{await cache?.put(url,new Response(bytes,{headers:{'content-type':name.endsWith('.js')?'text/javascript':'application/octet-stream'}}))}catch{cache=null}
   }
   files[name]=bytes
   progress(loaded+=size)
  }
 }
 await Promise.all([fetchNext(),fetchNext(),fetchNext()])
 function combine(prefix){
  const parts=pack.parts.filter(([file])=>file.startsWith(prefix)).map(([file])=>{const b=files[file];delete files[file];return b})
  return join(parts)
 }
 const kernel=combine('kernel'),bank=combine('bank')
 const engine=URL.createObjectURL(new Blob([new TextDecoder().decode(files["engine.js"]).replaceAll("import.meta.url",JSON.stringify(root.href+"engine.js"))],{type:'text/javascript'}))
 let lib
 try{lib=await import(engine)}finally{URL.revokeObjectURL(engine);delete files['engine.js']}
 const env=lib.runtimeEnv
 env.allowRemoteModels=false;env.allowLocalModels=true;env.useBrowserCache=false
 env.localModelPath=root.href
 const wasm=env.backends.onnx.wasm
 wasm.numThreads=1;wasm.proxy=false;wasm.wasmBinary=kernel
 wasm.wasmPaths={wasm:root.href+'kernel.wasm'}
 self.fetch=async(input,options)=>{
  const str=typeof input==='string'?input:input.url||String(input),name=str.split('/').pop()
  if(str.includes('profiles/')){
   const i=pack.voices.findIndex(v=>v.id+'.bin'===name)
   if(i>=0)return new Response(bank.subarray(i*522240,(i+1)*522240))
  }
  if(name.endsWith('.wasm'))return new Response(kernel,{headers:{'Content-Type':'application/wasm'}})
  if(name==='model_quantized.onnx')return new Response(combine('graph'))
  if(files[name])return new Response(files[name])
  throw Error('Unknown voice resource '+name)
 }
 backend='wasm'
 if(m.gpu&&navigator.gpu&&await navigator.gpu.requestAdapter().catch(()=>null))backend='webgpu'
 tts=await lib.KokoroTTS.from_pretrained('tellshade',{dtype:'q8',device:backend})
 postMessage({type:'ready',backend,cached:!!cache,ms:performance.now()-then})
}
function curve(wav,text,rate=24000){
 const letters=text.toLowerCase().replace(/[^a-z]/g,'')||'a'
 const samples=[],step=Math.round(.04*rate)
 let peak=.001,total=0
 for(let j=0;j<wav.length;j+=step){
  let s=0,z=0;for(let i=j;i<Math.min(wav.length,j+step);i++){s+=wav[i]*wav[i];if(wav[i]*wav[i-1]<0)z++}
  const x=Math.sqrt(s/step);peak=Math.max(peak,x);samples.push([x,z])
 }
 for(const [x] of samples)if(x>peak*.035)total++
 let n=0,mask='',syllables='',env=''
 for(const [x,z] of samples){
  const open=x>peak*.035
  const l=letters[Math.floor(n/Math.max(1,total)*letters.length)]
  const key=!open?'-':z>140?'F':/[mbp]/.test(l)&&x<peak*.26?'B':/[ouw]/.test(l)?'O':/[eiy]/.test(l)?'E':x>peak*.3?'A':'C'
  if(open)n++
  mask+=open?'1':'0';syllables+=key;env+=Math.min(9,Math.round(13*Math.sqrt(x/peak)))
 }
 return ['',wav.length/rate,mask,syllables,env]
}
// Share the same synthesis promise when Submit arrives during preparation.
// Keep only a few recent sentences, in this worker's memory, never on disk.
const recent=new Map()
function segments(t){
 return (t.match(/[^.!?;\n]{1,200}(?:[.!?;]+|\s|$)|\S{1,200}/g)||[t]).map(x=>x.trim()).filter(Boolean)
}
function infer(m,text){
 const key=JSON.stringify([m.voice,m.speed,text])
 if(recent.has(key))return recent.get(key)
 const work=tts.generate(text,{voice:m.voice,speed:m.speed})
 recent.set(key,work)
 if(recent.size>8)recent.delete(recent.keys().next().value)
 work.catch(()=>recent.delete(key))
 return work
}
let ahead=0
self.onmessage=async({data:m})=>{
 try{
  if(m.type==='boot'){install=start(m);await install;return}
  if(m.type==='cancel'){active=0;ahead++;return}
  if(m.type==='ahead'){
   const token=++ahead
   await install
   const first=segments(m.text)[0]
   if(first&&token===ahead)await infer(m,first).catch(()=>{})
   return
  }
  ahead++
  active=m.id;await install
  const startAt=performance.now(),parts=[]
  const chunks=segments(m.text)
  for(let i=0;i<chunks.length;i++){
   const text=chunks[i].trim()
   if(!text)continue
   const result=await infer(m,text)
   if(active!==m.id)return
   if(!result.audio.length||!result.audio.every(Number.isFinite))throw Error('Empty voice take')
   const raw=result.audio
   let left=0,right=raw.length,peak=0,energy=0,n=0
   for(const v of raw)peak=Math.max(peak,Math.abs(v))
   for(const v of raw)if(Math.abs(v)>peak*.03){energy+=v*v;n++}
   while(left<right&&Math.abs(raw[left])<peak*.005)left++
   while(right>left&&Math.abs(raw[right-1])<peak*.005)right--
   const trimmed=raw.slice(Math.max(0,left-192),right+960)
   const scale=.14/Math.max(.001,Math.sqrt(energy/Math.max(1,n)))
   for(let k=0;k<trimmed.length;k++)trimmed[k]=.93*Math.tanh(trimmed[k]*scale)
   parts.push(trimmed)
   const gap=i+1<chunks.length?Math.round(24*m.spacing):0
   if(gap)parts.push(new Float32Array(gap))
   if(m.stream&&chunks.length>1){
    const pcm=new Float32Array(trimmed.length+gap);pcm.set(trimmed)
    postMessage({type:'piece',id:m.id,text,pcm,clip:curve(pcm,text)},[pcm.buffer])
   }
  }
  const pcm=new Float32Array(parts.reduce((a,b)=>a+b.length,0));let p=0
  for(const b of parts){pcm.set(b,p);p+=b.length}
  if(!pcm.length||!pcm.some(x=>Math.abs(x)>.0002))throw Error('No audible speech')
  postMessage({type:'take',id:m.id,pcm,clip:curve(pcm,m.text),ms:performance.now()-startAt},[pcm.buffer])
 }catch(e){console.error(e.stack);postMessage({type:'error',id:m.id,reason:String(e.message||e).slice(0,240),backend})}
}
