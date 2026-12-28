import {chromium} from 'playwright-core'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROMIUM,headless:true,args:['--disable-gpu','--disable-dev-shm-usage']})
try{
const page=await b.newPage({viewport:{width:1366,height:800}})
let errors=[]
page.on('pageerror',e=>{errors.push(e.message);console.error('error',e.message.slice(0,200),e.stack.slice(0,210))})
page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,120))})
await page.route('**/play.html',async route=>{
 let h=fs.readFileSync('public/manor/play.html','utf-8')
 h=h.replace('bass.connect(high)', 'window.measureVoice?.(pan);bass.connect(high)')
 const pos=h.lastIndexOf('})();')
 h=h.slice(0,pos)+`window.qa={voiceDesk,houseSound,doIt,world,request,plot,takes,director,get ac(){return ac},get s(){return s},get local(){return local},ask:async(j,text)=>{
 M.close();world.panel=true;guest=j;tab='people';question='';render()
 if(!el('ownLine'))throw Error('no conversation')
 el('ownLine').value=text;await writeLine();return [question,guest]
 }};`+h.slice(pos)
 await route.fulfill({contentType:'text/html',body:h})
})
await page.goto('http://127.0.0.1:8787/manor/play.html')
await page.locator('[data-k=journey]').click()
await page.waitForFunction(()=>window.qa.s?.p===1)
const run=fn=>page.evaluate(fn),wait=ms=>page.waitForTimeout(ms)
await wait(4300)
console.log('opening',await run(()=>qa.houseSound.metrics))
await run(()=>{qa.world.openCase('people',1);qa.houseSound.stopSpeech()})
await run(async()=>{
 const ac=qa.ac
 const detector='class Onset extends AudioWorkletProcessor {process(inputs){if(this.sent)return false;const x=inputs[0]?.[0];if(!x)return true;for(let i=0;i<x.length;i++)if(Math.abs(x[i])>.003){this.sent=true;this.port.postMessage(currentTime+i/sampleRate);return false}return true}} registerProcessor("onset",Onset)'
 await ac.audioWorklet.addModule(URL.createObjectURL(new Blob([detector],{type:'text/javascript'})))
 window.onsets=[]
 window.measureVoice=p=>{const n=new AudioWorkletNode(ac,'onset');p.connect(n);n.connect(ac.destination);n.port.onmessage=e=>onsets.push(e.data)}
 for(let i=0;i<7;i++)qa.voiceDesk.warm(i,qa.takes[i][0])
})
await wait(1250)
for(let i=0;i<7;i++){
 const result=await page.evaluate(async i=>{
  const {houseSound:h,ac,takes}=qa
  const text=takes[i][0],el=document.querySelector('[data-utterance]')
  el.dataset.utterance=text;el.textContent=''
  const t=ac.currentTime,ct=onsets.length
  h.say(i,text)
  const early=el.textContent!=='…'
  let shown
  for(let j=0;j<100;j++){
   await new Promise(requestAnimationFrame)
   if(el.textContent===text)shown??=ac.currentTime
   if(shown&&onsets.length>ct)break
  }
  const audio=onsets[ct]
  const m=h.metrics.at(-1)
  return [i,m?.voice,m?.prepared,early,Math.round((audio-t)*1000),Math.round((shown-audio)*1000),Math.round(m.started-m.requested)]
 },i)
 console.log('sample',JSON.stringify(result))
 assert(result[2]&&!result[3]&&Number.isFinite(result[4])&&Number.isFinite(result[5]))
 await wait(160)
 await run(()=>qa.houseSound.controlSpeech('skip'))
}
await run(()=>qa.world.openCase('people',1));await wait(200)
console.log('interview',await run(()=>qa.ask(1,'Good evening. Who are you?')))
await wait(500)

console.log('paused',await run(()=>{qa.houseSound.controlSpeech('pause');return [qa.houseSound.speaking(),qa.houseSound.lips()]}))
await wait(250)
await run(()=>qa.houseSound.controlSpeech('pause'));await wait(220)
console.log('typed 2',await run(()=>qa.ask(1,'Why were you invited?')))
await wait(600)
console.log('rapid',await run(async()=>{for(let i=0;i<20;i++){qa.houseSound.say(i%6,qa.takes[i%6][1]);qa.houseSound.stopSpeech()}await new Promise(r=>setTimeout(r,350));return [qa.houseSound.speaking(),qa.houseSound.lips()]}))
await run(()=>qa.world.openCase('hear'));await run(()=>qa.doIt('tab:hear'));await wait(450)
console.log('toast',await run(()=>qa.houseSound.metrics.at(-1)))
for(const p of [1,2,3,4,5,6,7]){
 const r=await page.evaluate(async p=>{
  const {request,director,houseSound:h}=qa
  director.stop(false);h.stopSpeech()
  const ok=await request({type:'ready',choice:p===7?'Gallery':p===2?(qa.s.killer?'Gallery':'Watch'):'',proof:[],j:2})
  return [ok,qa.s.p,qa.s.end?.k]
 },p)
 console.log('phase',r);assert.equal(r[1],p+1)
 await wait(p===3?1100:460)
}
await run(()=>qa.director.stop())
await wait(800);console.log('ending',await run(()=>[qa.s.end.k,qa.houseSound.metrics.at(-1),qa.houseSound.speaking()]))
console.log('errors',errors.length)
assert.deepEqual(errors,[])
}finally{await b.close()}
