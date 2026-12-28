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
 h=h.replace("footprints,bearings,byDesk:", "report:()=>({time:clockAge(),talk:speech?.text,hero:hero?.x,seat:hero?.sit,cast:[...players.values()].map(a=>[a.i,Math.round(a.x),Math.round(a.y),a.exitTo,a.outSince,!!a.seating])}),go:navigate,footprints,bearings,byDesk:")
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
await run(()=>qa.world.skip())
if(process.env.BENCH){
 await run(()=>qa.world.startTrip(4))
 await page.waitForFunction(()=>qa.s.room===4)
 await wait(1550)
 await run(()=>qa.world.headFor('spot:seat'))
 await page.waitForFunction(()=>qa.world.report().seat>.97)
 console.log('On music room bench')
}
const seen=new Set(),lines=new Set(),moves=new Set()
const finish=Date.now()+Number(process.env.DURATION||62)*1000
let last=''
while(Date.now()<finish){
 await wait(850)
 const v=await run(()=>({data:qa.world.report(),s:qa.s.social.chat,ask:qa.s.social.call?.text,here:qa.s.near,l:qa.local.loc,turns:qa.local.social.talk.map(c=>[c.kind,c.state,c.r]),t:qa.local.social.step}))
 const {data,s,ask,here,l,turns,t}=v
 if(data.talk)lines.add(data.talk)
 if(s)seen.add(s.id)
 if(l.slice(1).some(r=>r!==1))moves.add(l.join())
 const tag=JSON.stringify([data.talk,ask,here,l,s?.line?.words])
 if(tag!==last||Math.floor(data.time)%10===0){console.log(t,tag,JSON.stringify(data.cast),JSON.stringify(turns.slice(-3)));last=tag}
 if(errors.length)break
}
console.log('Scenes, captions, moves',seen.size,lines.size,moves.size)
assert.deepEqual(errors,[])
assert.ok(seen.size&&lines.size&&moves.size)
if(process.env.BENCH)assert.ok(await run(()=>qa.world.report().seat>.97))
}finally{await b.close()}
