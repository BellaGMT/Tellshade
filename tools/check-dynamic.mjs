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
  h=h.replace('const item=turn.measure={character:i','const item=turn.measure={text,character:i');const pos=h.lastIndexOf('})();')
 h=h.slice(0,pos)+`window.qa={voiceDesk,houseSound,doIt,world,request,plot,takes,director,get ac(){return ac},get s(){return s},get local(){return local},ask:async(j,text)=>{
 M.close();world.panel=true;guest=j;tab='people';question='';render()
 if(!el('ownLine'))throw Error('no conversation')
 el('ownLine').value=text;await writeLine();return [question,guest]
 }};`+h.slice(pos)
 await route.fulfill({contentType:'text/html',body:h})
})
await page.goto('http://127.0.0.1:8787/manor/play.html')
page.setDefaultTimeout(75000)
await page.locator('[data-k=voiceSetup]').click()
await page.locator('[data-do=install]').click({timeout:4000})
await page.waitForFunction(()=>qa.voiceDesk.ready&&qa.voiceDesk.enabled)
console.log('installed')
await page.keyboard.press('Escape')
await page.locator('[data-k=journey]').click()
await page.waitForFunction(()=>window.qa.s?.p===1)
await page.waitForTimeout(4200)
await page.evaluate(()=>{qa.world.openCase('people',1);return qa.ask(1,'Good evening. Who are you?')})
await page.waitForTimeout(750)
console.log(await page.evaluate(()=>{
 const h=qa.houseSound,el=document.querySelector('[data-utterance]')
 const text="Yes, Miss Rios. I kept it."
 el.dataset.utterance=text
 window.count=0;function tick(){window.count++;requestAnimationFrame(tick)}tick()
 h.say(1,text)
 return [el.textContent,h.lips(),h.metrics.at(-1)]
}))
await page.waitForFunction(()=>qa.houseSound.metrics.at(-1)?.prepared===false)
console.log('dynamic',await page.evaluate(()=>[qa.houseSound.metrics.at(-1),window.count]))
await page.waitForTimeout(3600)
const exit=await page.evaluate(async()=>{
 const h=qa.houseSound,ct=h.metrics.length
 h.say(1,"I am leaving the room. Come back when you have something for me.");qa.world.returnFloor()
 await new Promise(r=>setTimeout(r,9500))
 return [ct,h.metrics.slice(ct),h.speaking(),h.lips()]
})
assert(!exit[1].some(m=>m.text.startsWith('I am leaving the room.')))
console.log('exit',exit)
assert.deepEqual(errors,[])
}finally{await b.close()}
