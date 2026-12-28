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
 h=h.replace("footprints,bearings,byDesk:", "seatTest:()=>{const m=seatMark(1),a=newActor(1,m.x,m.y,1);players.set(1,a);takeSeat(a);a.rested=now+90},report:()=>({time:clockAge(),talk:speech?.text,hero:hero?.x,seat:hero?.sit,cast:[...players.values()].map(a=>[a.i,Math.round(a.x),Math.round(a.y),a.exitTo,a.outSince,!!a.seating])}),go:navigate,footprints,bearings,byDesk:")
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
await run(async()=>{
 qa.world.skip()
 const g=qa.local
 g.social.calls[0]={k:'story',text:'What exactly are you writing in that notebook?',id:++g.social.sequence,j:3,phase:1,at:Date.now()}
 await qa.request({type:'poll'})
 await qa.doIt('answerCall')
})
await page.locator('#ownLine').fill('Perhaps you should be asking Vera where she was.')
await page.locator('#ownLine').press('Enter')
await page.waitForFunction(()=>qa.s.social.call?.text.includes('At present'))
assert.equal(await run(()=>qa.local.social.people[3].pair[0].questions.at(-1).status),'deflected')
await page.locator('#ownLine').fill('Why are you so interested in my whereabouts?')
await page.locator('#ownLine').press('Enter')
await page.waitForFunction(()=>!qa.s.social.call)
assert.equal(await run(()=>qa.local.social.people[3].pair[0].questions.filter(q=>q.status==='deflected').length),2)
console.log('Typed double deflection in portrait view passed')
await run(async()=>{
 qa.world.returnFloor()
 const g=qa.local
 for(const i of [1,2,3,4,5]){g.social.people[i].next=280;g.social.walk[i].until=300}
 qa.world.startTrip(4)
})
await page.waitForFunction(()=>qa.s.room===4)
await wait(1850)
await run(async()=>{
 const g=qa.local
 g.loc[1]=4;g.places[1]=[1190,710]
 Object.assign(g.social.walk[1],{r:4,from:1,at:0,until:150})
 await qa.request({type:'poll'})
 qa.world.seatTest()
})
await wait(3400)
const vera=()=>run(()=>qa.world.report().cast.find(a=>a[0]===1))
assert.ok((await vera())[5])
await run(async()=>{
 const n=qa.local.social.walk[1]
 n.to=2;n.goal=2
 await qa.request({type:'poll'})
})
const frames=[]
for(let i=0;i<180;i++){
 const a=await vera()
 if(!a)break
 frames.push(a);await wait(100)
}
assert.ok(frames.some(a=>a[5])&&frames.some(a=>!a[5]&&a[1]<900))
assert.ok(frames.some(a=>a[4]&&Math.abs(a[1]-382)<110))
assert.ok(frames.every((a,i)=>!i||Math.abs(a[1]-frames[i-1][1])<136))
assert.equal(await vera(),undefined)
assert.deepEqual(errors,[])
console.log('Seated Vera rose, walked to the gallery door and went behind the jamb.',frames.length,'samples.')
}finally{await b.close()}
