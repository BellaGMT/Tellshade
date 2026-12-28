// Run with node game/validate.mjs. No secrets or scene data sent to clients.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {startingProps,propEvent,accessibleProps,propsFor} from './things.mjs'
import {plot} from './story.mjs'
import {wardrobe,hostGlass,costume,memoryOf,possible,continuityErrors,replayDress,moves} from './continuity.mjs'
const source=file=>fs.readFileSync(new URL(file,import.meta.url),'utf8')
const roles=JSON.parse(source('roles.json')),blocking=JSON.parse(source('blocking.json'))
const cast=source('cast.js'),inez=source('inez.js'),supper=source('supper.js'),props=source('manor.js')
const required=[
 [inez,'function jacket','function pencil','function diary','function collar','function glassHand','function stemPose','field.penAge','cheek landmarks'],
 [cast,'if(v)path','f4dcbb','66ada4','kit.hidden','seam>.94'],
 [cast,'31,32','E(-2,-13,10,10','page=3','M-19 -15L-15 -40','adjust>.92'],
 [cast,'M-31 4H32','M-33 -15H33','M-4 -10Q','M0 0Q-20 -11','o.square'],
 [cast,'#795648','M-38 0L1','12*tap','pauseMusic'],
 [cast,'#e0d2ac','j>0?67:33','function bun','u*.235'],
 [cast,'#273436','#771f33','M1 2Q-31','toastLift']
]
assert.equal(roles.length,6);assert.equal(plot.length,roles.length);assert.equal(blocking.length,wardrobe.length)
function sample(i,all=startingProps(),motion=wardrobe[i][3]){
 const kit=i===6?{hidden:true,held:hostGlass()}:costume(i,all)
 return {i,phase:1,ms:1000,parts:blocking[i].parts,kit,motion,face:moves[motion]?.[3]}
}
for(const [i,{name,kit,move,direction,scene}] of blocking.entries()){
 assert.deepEqual([name,kit,blocking[i].parts.join(' '),move],wardrobe[i])
 if(i<6){
  assert.deepEqual([name,direction,scene],[roles[i][0],roles[i][9],plot[i].act],'Review changed direction for '+name)
  assert.equal(startingProps()['wear'+i].kind,kit)
 }
 const [file,...fragments]=required[i]
 for(const f of fragments)assert.ok(file.includes(f),name+' missing renderer feature '+f)
 assert.deepEqual(continuityErrors(sample(i),startingProps()),[])
}
for(const k of Object.keys(moves)){
 const renderer=({silver:supper,glance:supper,answer:supper,write:inez,lift:props,sip:props})[k]||cast
 assert(renderer.includes("'"+k+"'"),'Unbound motion '+k)
}
const g={p:1,cue:0,loc:Array(6).fill(1),ledger:[],things:startingProps()}
function set(i,ms,delta){propEvent(g,i,'fixture',delta,[g.p,ms,1,950,640])}
const then=memoryOf(3,costume(3,g.things))
assert.equal(then.hidden,true)
set(3,1150,{wear3:{slot:'worn'}})
const pinned=memoryOf(3,costume(3,g.things))
set(3,1450,{wear3:{slot:'pocket'}})
set(0,1600,{glass:{slot:'hand',owner:0,r:null}})
set(0,3200,{glass:{fill:39,prints:3}})
set(0,4100,{wear0:{stain:true},glass:{fill:0}})
set(0,4600,{glass:{slot:'floor',owner:null,r:1}})
const loaded=JSON.parse(JSON.stringify(g))
assert.deepEqual(propsFor(loaded),g.things)
assert.deepEqual(replayDress(g.ledger,5),g.things)
assert.equal(costume(0,replayDress(g.ledger,3)).held.fill,39)
assert.deepEqual(memoryOf(3,costume(3,replayDress(g.ledger,0))),pinned)
assert.deepEqual(memoryOf(3,costume(3,replayDress(g.ledger,1))),then)
assert.equal(costume(0,replayDress(g.ledger,4)).stain,true)
assert.equal(costume(0,replayDress(g.ledger,3)).stain,false)
let negative=0
function rejects(s,code,all=startingProps()){
 const errors=continuityErrors(s,all)
 assert(errors.includes(code),code+' escaped validation '+JSON.stringify(errors));negative++
}
rejects({...sample(3),kit:pinned},'accessory state')
rejects({...sample(3),camera:pinned},'outdated portrait')
rejects({...sample(1),parts:['column']},'missing gloves')
rejects(sample(0,startingProps(),'sip'),'impossible action')
rejects({...sample(0),kit:{held:hostGlass()}},'ownership')
rejects({...sample(0),kit:costume(0,replayDress(g.ledger,3))},'holding')
rejects({...sample(2),motion:'tipHat'},'missing animation')
rejects({...sample(6),phase:3},'host phase')
rejects({...sample(4),ms:-10},'timestamp')
rejects({...sample(3),face:'laugh'},'expression')
rejects(sample(0,g.things), 'fabric state',replayDress(g.ledger,3))
const invalid=startingProps();invalid.wear3.slot='worn'
rejects(sample(3,invalid),'initial ribbon',invalid)
invalid.wear2.owner=5
rejects(sample(2,invalid),'wrong kit',invalid)
set(1,5100,{wear1:{condition:{noGloves:true,wetHair:true}}})
assert(!possible(1,'seam',costume(1,g.things)))
assert.deepEqual(replayDress(g.ledger,6).wear1.condition,g.things.wear1.condition)
assert(!replayDress(g.ledger,5).wear1.condition)
rejects(sample(1),'fabric flags',g.things)
for(let i=0;i<6;i++){
 const service=startingProps()
 Object.assign(service.glass,{slot:'hand',owner:i,r:null})
 for(const k of ['lift','sip'])assert.deepEqual(continuityErrors(sample(i,service,k),service),[])
 const all=startingProps(),id='wear'+i
 all[id].stain=true;all[id].slot='pocket'
 const w={loc:g.loc,p:1,things:all}
 const other=(i+1)%6
 const projection=accessibleProps(w,other,w.loc)
 assert.deepEqual(projection[id],{owner:i,slot:'absent',stain:true})
 assert.deepEqual(costume(i,projection),costume(i,all))
 if([0,5].includes(i))assert(!possible(i,wardrobe[i][3],costume(i,projection)))
 w.p=2;assert(!accessibleProps(w,other,w.loc)[id])
 w.p=1;w.loc=[...g.loc];w.loc[i]=4;assert(!accessibleProps(w,other,w.loc)[id])
}
console.log('7 cast contracts, '+Object.keys(moves).length+' action bindings, 6 privacy projections, save and replay checkpoints passed. Rejected '+negative+' invalid fixtures.')

import {reactionRoster} from './reactions.mjs'
let checks=0
for(let i=0;i<6;i++)for(let k=0;k<6;k++){
 const viewpoint={i,p:3,room:6,killer:i===k,near:[1,2,4]}
 const seen=reactionRoster(viewpoint,{kind:'discovery'},[1,3,4,5])
 assert.deepEqual(seen,[...new Set([i,1,4])])
 assert.deepEqual(reactionRoster(viewpoint,{kind:'final'},[1,4]),[])
 assert.deepEqual(reactionRoster({...viewpoint,p:2},{kind:'duel',pair:[1,4]},[1,4]),[])
 assert.deepEqual(reactionRoster(viewpoint,{kind:'duel',pair:[2,3]},[1,4]),[])
 const supper={i,p:4,assembly:[0,1,2,3,4,5]}
 assert.deepEqual(reactionRoster(supper,{kind:'hearing',seed:17}),reactionRoster({...supper,killer:k===i},{kind:'hearing',seed:17}))
 assert.deepEqual(reactionRoster({...supper,p:8,end:{k}},{kind:'final'}),[0,1,3,2,4,5])
 checks++
}
console.log(checks+' viewer and role combinations passed cinematic visibility checks.')
