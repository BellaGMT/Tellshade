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
 h=h.slice(0,pos)+`window.qa={voiceDesk,houseSound,doIt,world,request,plot,takes,director,get ac(){return ac},get s(){return s},get local(){return local},get question(){return question},ask:async(j,text)=>{
 M.close();world.panel=true;guest=j;tab='people';question='';render()
 if(!el('ownLine'))throw Error('no conversation')
 el('ownLine').value=text;await writeLine();return [question,guest]
 }};`+h.slice(pos)
 await route.fulfill({contentType:'text/html',body:h})
})
await page.goto('http://127.0.0.1:8787/manor/play.html')
const live=process.argv.includes('--recall')
if(live){
 await page.locator('[data-k=voiceSetup]').click()
 await page.locator('[data-do=install]').click()
 await page.waitForFunction(()=>qa.voiceDesk.ready&&qa.voiceDesk.enabled,null,{timeout:65000})
 await page.keyboard.press('Escape')
}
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
})
const cast=JSON.parse(fs.readFileSync('game/characterVoices.json')).cast
const results=[]
for(const j of live?[1]:[1,2,3,4,5]){
 await page.evaluate(j=>{qa.world.openCase('people',j);qa.houseSound.stopSpeech()},j)
 const topics=live?['Why were you invited?','What did I say?']:
 ['Who are you?','Were you with me?',j===2?'Did you see Luc?':'Did you see Ada?','Where?','Where were you when the lights went out?','Why were you invited?']
 for(const text of topics){
  const before=await run(()=>JSON.stringify(qa.local))
  await page.locator('#ownLine').fill(text)
  await wait(330)
  assert.equal(await run(()=>JSON.stringify(qa.local)),before,'typing changed the investigation')
  await run(()=>{
   window.startAt=0
   document.addEventListener('keydown',()=>{window.startAt=qa.ac.currentTime;window.count=onsets.length},{once:true,capture:true})
  })
  await page.locator('#ownLine').press('Enter')
  await page.waitForFunction(()=>startAt>0&&onsets.length>count,null,{timeout:6000})
  const row=await run(()=>{const m=qa.houseSound.metrics.at(-1)
   return {answer:qa.question,voice:m.voice,ms:Math.round((onsets[count]-startAt)*1000),prepared:m.prepared}
  })
  console.log(JSON.stringify(row))
  assert.equal(row.voice,cast[j].voiceId)
  assert(row.prepared&&row.answer)
  if(live){
   await page.waitForFunction(()=>!qa.houseSound.speaking(),null,{timeout:60000})
   if(text==='What did I say?'){
    assert(row.answer.includes('Why were you invited?'))
    const gap=await run(()=>onsets.slice(count).map(t=>Math.round((t-startAt)*1000)))
    console.log('Lead and original quotation',gap)
    assert.equal(gap.length,2)
   }
  }
  await run(()=>qa.houseSound.stopSpeech())
  results.push(row.ms)
 }
}
results.sort((a,b)=>a-b)
console.log('n, median, p95, max',results.length,results[Math.floor(results.length/2)],results[Math.ceil(results.length*.95)-1],results.at(-1))
assert.deepEqual(errors,[])
}finally{await b.close()}
