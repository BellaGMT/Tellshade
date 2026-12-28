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
 const pos=h.lastIndexOf('})();')
 h=h.slice(0,pos)+`window.qa={voiceDesk,houseSound,doIt,world,request,plot,takes,director,get ac(){return ac},get s(){return s},get local(){return local},ask:async(j,text)=>{
 M.close();world.panel=true;guest=j;tab='people';question='';render()
 if(!el('ownLine'))throw Error('no conversation')
 el('ownLine').value=text;await writeLine();return [question,guest]
 }};`+h.slice(pos)
 await route.fulfill({contentType:'text/html',body:h})
})
await page.goto('http://127.0.0.1:8787/manor/play.html')
await page.locator('[data-k=voiceSetup]').click()
const all=JSON.parse(fs.readFileSync('game/spoken-lines.json'))
const report=await page.evaluate(async pairs=>{
 const d=qa.voiceDesk,results={voices:{},missing:[],silent:[],errors:[],total:0,longest:0,frames:0,latency:[],energy:[]}
 for(let [i,t] of pairs){
  const p=d.cast[i]
  if(!d.locate(p,t)){results.missing.push([i,t]);continue}
  const then=performance.now()
  try{
   const take=await d.get(p,t,'conversation',true,null,false)
   if(!take.prepared||!take.clip[2].includes('1'))results.silent.push([i,t])
   const a=take.pcm
   let e=0,n=0,peak=0,first=-1,last=0
   for(let k=0;k<a.length;k++){const v=Math.abs(a[k]);if(v>.008){n++;e+=v*v;if(first===-1)first=k;last=k};if(v>peak)peak=v}
   if(!(n>0&&peak>0&&Number.isFinite(e)))results.errors.push([i,t])
   results.voices[p.voiceId]=(results.voices[p.voiceId]||0)+1
   results.longest=Math.max(results.longest,first/take.rate)
   results.energy.push(20*Math.log10(Math.sqrt(e/n)))
   results.latency.push(performance.now()-then)
   results.total+=take.clip[1];results.frames+=take.clip[2].length
  }catch(e){results.errors.push([i,t,e.message])}
 }
 for(const f of ['latency','energy']){
 const a=results[f].sort((a,b)=>a-b)
 results[f]=[0,.5,.95,.99,1].map(x=>a[Math.floor(x*(a.length-1))])}
 return results
},all)
assert.equal(report.missing.length+report.silent.length+report.errors.length,0);console.log(JSON.stringify(report).slice(0,620))
assert.deepEqual(errors,[])
}finally{await b.close()}
