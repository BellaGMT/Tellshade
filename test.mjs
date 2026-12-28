import assert from 'node:assert/strict'
import {room,apply,view} from './game/engine.mjs'
import {service} from './game/service.mjs'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
const data=new DatabaseSync(':memory:')
data.exec(readFileSync('drizzle/0000_damp_senator_kelly.sql','utf8'))
const db={prepare(sql){return {bind(...a){let p=data.prepare(sql);return{first:()=>p.get(...a),run:()=>({meta:p.run(...a)})}}}}}
const seats=[0,1,2,3,4,5],keys=seats.map(i=>crypto.randomUUID().replaceAll('-','')+'b7c7f922')
let code
const act=(i,type,p,o={})=>service(db,{code,key:keys[i],type,p,...o})
const through=async(i,p,from,r,x)=>{
 await assert.rejects(act(i,'move',p,{r}))
 await act(i,'place',p,{r:from,x,y:752})
 await act(i,'threshold',p,{act:'open',r})
 await act(i,'move',p,{r})
}
let games=0
for(let route of ['Gallery','Pantry']){
 code=(await act(0,'create',-1,{j:0})).code
 await Promise.all(keys.slice(1).map((_,i)=>act(i+1,'join',-1,{j:i+1})))
 let top=await act(0,'start',-1)
 assert.equal(top.humans.length,6)
 let roster=await Promise.all(seats.map(i=>act(i,'poll')))
 let k=roster.findIndex(x=>x.killer)
 assert.equal(roster.filter(r=>r.killer).length,1)
 for(let r of roster){assert.equal(r.docs.length,1);assert(!r.bands&&!r.keys&&!r.votes&&!r.k&&!r.exit)}
 const ready=async(p)=>{await Promise.all(seats.map(i=>act(i,'ready',p,{j:i===k?(k+1)%6:k,choice:i===k||p===7?route:'Listen',proof:['C','R','T',route[0]]})));let v=await act(3,'poll');assert.equal(v.p,p+1);return v}
 await ready(0)
 await act(1,'chat',1,{j:0,text:'confidential'})
 assert((await act(0,'poll')).feed.some(x=>x.t==='confidential'))
 assert(!(await act(2,'poll')).feed.some(x=>x.t==='confidential'))
 await act(1,'show',1,{j:0,id:'V'})
 assert((await act(0,'poll')).docs.some(x=>x.id==='V'))
 assert(!(await act(2,'poll')).docs.some(x=>x.id==='V'))
 const dark=await ready(1);assert.equal(dark.near.length,0);assert(!dark.route.some((r,i)=>r&&i!==dark.i));assert(!dark.end)
 await ready(2)
 await assert.rejects(act(0,'take',3,{id:'R'}))
 for(let [i,id,r] of [[0,'C',6],[1,'P',3],[2,'G',2]]){
 if(r!==6){
  // Guests remain at supper until they cross the connecting rooms.
  const {gate}=await import('./game/story.mjs')
  const path=r===2?[1,4,2]:[1,5,3]
  for(let t=1;t<path.length;t++){
   const from=path[t-1],to=path[t],[x,y]=gate(from,to)
   await act(i,'place',3,{r:from,x,y})
   await act(i,'threshold',3,{act:'knock',r:to})
   await act(i,'threshold',3,{act:'open',r:to})
   await act(i,'move',3,{r:to})
  }
  const other=await act(0,'poll')
  assert.equal(other.route[i],null);assert(!other.places[i]);assert(!other.ledger)
 }
 await act(i,'take',3,{id,idem:'first'})
 assert.equal((await act(i,'take',3,{id,idem:'first'})).used,1)
 await act(i,'pin',3,{id})}
 await ready(3);await ready(4)
 await act(0,'take',5,{id:'R'});await act(0,'pin',5,{id:'R'})
 await through(1,5,1,4,136);await act(1,'take',5,{id:'T'});await act(1,'pin',5,{id:'T'})
 await ready(5);await ready(6)
 let v=await ready(7);assert.equal(v.end.k,k);assert.equal(v.end.winner,k);assert.equal(v.end.door,route);assert.equal(v.end.proof.filter(Boolean).length,5)
 assert(v.end.ledger.some(t=>t[0]===2&&t[2]===k&&t[3]===(route==='Gallery'?2:3)))
 assert(v.end.ledger.some(t=>t[2]===1&&t[3]===4))
 games++
}
console.log(games,'six-seat SQLite sessions passed')
for(let mode of ['sleuth','murder','random']){
 let wins=0
 for(let z=0;z<360;z++){
 const i=z%6,key=keys[i],g=room('test',key,i),doit=(type,o={})=>apply(g,key,{type,p:g.p,...o})
 doit('start',{mode})
 doit('ready');doit('ready');doit('ready',{choice:g.k===i?'Gallery':'Watch'})
 doit('take',{id:'C'});doit('pin',{id:'C'})
 doit('ready');doit('ready')
 doit('take',{id:'R'});doit('place',{r:1,x:136,y:752});doit('threshold',{r:4,act:'open'});doit('move',{r:4});doit('take',{id:'T'})
 doit('ready')
 if(!view(g,key).docs.some(x=>x.id===g.exit[0]))doit('take',{id:g.exit[0]})
 let target=g.k===i?(i+1)%6:g.k
 doit('pitch',{j:target});doit('ready');doit('ready',{j:target,choice:g.exit,proof:['C','T','R',g.exit[0]]})
 assert(g.end&&g.end.proof[i]===(g.k!==i))
 if(g.end.winner===g.k)wins++
 }
 console.log(mode,wins,'convictions out of 360')
}
// Verify that no perfect search path, cooperation or guessed document is required.
for(let z=0;z<60;z++){
 const i=z%6,key=keys[i],g=room('test',key,i)
 const run=(type,opt={})=>apply(g,key,{type,p:g.p,...opt})
 run('start',{mode:'sleuth'});run('ready')
 const j=(i+1)%6
 run('ask',{j,q:'hard'})
 assert.notEqual(g.feed.at(-1).t,(await import('./game/story.mjs')).plot[j].hard)
 run('ready');run('ready',{choice:['Watch','Protect','Listen'][z%3]})
 run('ready');run('ready');run('ready')
 assert.equal(g.p,6)
 for(const id of 'LCPBIGVATNR')if(!view(g,key).docs.some(x=>x.id===id))run('take',{id})
 const docs=Object.fromEntries(view(g,key).docs.map(x=>[x.id,x.val]))
 const found=docs.R.split('\n').map((row,k)=>row.endsWith(docs.C+' / '+docs[docs.T[0]])?k:-1).filter(k=>k!==-1)
 assert.equal(found.length,1)
 run('ready');run('ready',{j:found[0],proof:['T','C',docs.T[0],'R'],choice:docs.T})
 assert(g.end.proof[i])
}
console.log('60 skipped-search games solvable from private copies')

// An adjacent player cannot obtain a roster by listening. A knock opens
// only this player's side of this door, for a single crossing.
{
 const g=room('TEST',keys[0],0)
 const act=(i,type,o={})=>apply(g,keys[i],{type,p:g.p,...o})
 act(1,'join',{j:1});act(0,'start');act(0,'ready');act(1,'ready')
 const approach=i=>act(i,'place',{r:1,x:1664,y:752})
 const latch=(i,actName)=>act(i,'threshold',{r:5,act:actName})
 approach(0);latch(0,'open');act(0,'move',{r:5})
 approach(1);latch(1,'listen')
 assert(!view(g,keys[1]).threshold.glance)
 assert.equal(view(g,keys[1]).route[0],null)
 latch(1,'peek');assert.equal(view(g,keys[1]).threshold.glance[0],0)
 latch(1,'open');assert.throws(()=>act(1,'move',{r:5}))
 latch(1,'knock');assert.equal(view(g,keys[0]).echo[3],'knock')
 latch(1,'open');act(1,'move',{r:5})
 assert.throws(()=>act(1,'move',{r:1}))
 assert.throws(()=>act(1,'discover'))
 assert.equal(view(g,keys[1]).pass,false)
 console.log('Closed doors, knock, peek, listening, blackout privacy and replay passed')
}

// Run against the same SQLite service and private projections as the LAN build.
// Every command reopens the saved game, including the simultaneous pickup.
{
 code=(await act(0,'create',-1,{j:0})).code
 for(let i=1;i<6;i++)await act(i,'join',-1,{j:i})
 await act(0,'start',-1)
 for(const i of seats)await act(i,'ready',0)
 const object=(i,id,op,rev,j)=>act(i,'object',1,{id,op,rev,j})
 const read=async i=>(await act(i,'poll')).things
 for(const i of [0,1])await act(i,'place',1,{r:1,x:985+90*i,y:660})
 const both=await Promise.allSettled([0,1].map(i=>object(i,'glass','take',0)))
 const first=both.findIndex(r=>r.status==='fulfilled'),next=1-first
 assert.equal(both.filter(r=>r.status==='fulfilled').length,1)
 assert.equal((await read(next)).glass.owner,first)
 await object(first,'glass','sip',1)
 const glass=(await read(next)).glass
 assert.equal(glass.fill,39)
 assert.equal(glass.lip,(await read(first))['wear'+first].ink)
 assert.equal(glass.r,null)
 await object(first,'glass','give',2,next)
 await assert.rejects(object(first,'glass','wipe',3))
 await object(next,'glass','spill',3)
 await object(next,'glass','drop',4)
 await object(next,'wear'+next,'remove',1)
 const observed=await read(first)
 assert.equal(observed['wear'+next].stain,true)
 assert.equal(observed['wear'+next].name,undefined)
 assert.equal(observed.glass.fill,0)
 assert.equal(observed.glass.owner,null)
 assert.equal(observed.glass.slot,'floor')
 assert.equal(observed.spill.r,1)
 for(const i of [0,1]){
  await act(i,'place',1,{r:1,x:1664,y:752})
  await act(i,'threshold',1,{r:5,act:'knock'})
  await act(i,'threshold',1,{r:5,act:'open'})
  await act(i,'move',1,{r:5})
  await act(i,'place',1,{r:5,x:680+i*96,y:690})
 }
 assert.equal((await read(first)).glass,undefined)
 assert.equal((await read(first))['wear'+next].stain,true)
 assert.equal((await read(1)).letter,undefined)
 await object(1,'drawer','toggle',0)
 await object(1,'letter','take',0)
 await object(1,'letter','hide',1)
 assert.equal((await read(0)).letter,undefined)
 assert.equal((await read(1)).letter.slot,'pocket')
 assert.equal((await read(2)).drawer,undefined)
 await assert.rejects(object(0,'letter','take',2))
 await object(1,'letter','show',2)
 await object(1,'letter','give',3,0)
 await object(0,'letter','toggle',4)
 await object(0,'letter','tear',5)
 const view1=await read(1)
 assert(!view1.letter&&view1.leftHalf.owner===0&&view1.rightHalf.r===5)
 assert.deepEqual(view1.leftHalf,(await read(0)).leftHalf)
 assert(!(await act(0,'poll')).ledger)
 console.log('Concurrent pickup, marks, transfer, cross-room persistence, pockets and paper fragments passed')
}
