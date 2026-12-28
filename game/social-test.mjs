import assert from 'node:assert/strict'
import {room,apply,view} from './engine.mjs'
import {personal,plot,doors} from './story.mjs'
let time=Date.now()
Date.now=()=>time
const everyone=[1,2,3,4,5]
const eyes=everyone.map(j=>[j,135,true,true])
let g
function start(multi=false){
 g=room('TESTING','player',0)
 if(multi)apply(g,'second',{type:'join',j:5})
 go('start',{mode:'sleuth'});go('ready')
 if(multi)apply(g,'second',{type:'ready',p:0})
}
function go(type,o={}){
 apply(g,'player',{p:g.p,type,...o})
 return view(g,'player')
}
function wait(seconds){
 time+=seconds*1000
 return go('poll',{view:eyes})
}
function dark(){go('ready');return go('ready',{choice:'Watch'})}
const meet=(j=1)=>go('meet',{j}).social.actors[j].greeting
const ask=(q,j=1)=>go('ask',{j,q}).feed.at(-1)
const respond=reply=>go('respond',{reply,n:view(g,'player').social.call.id})
start()
assert.equal(new Set(Array.from({length:5},()=>meet())).size,5)
const first=ask('answer')
assert.equal(first.to,0)
assert.notEqual(ask('answer').t,first.t)
go('show',{j:1,id:personal[0]})
assert.ok(ask('answer').t.includes(plot[1].answer))
assert.equal(meet().includes('showed'),false)
const mem=JSON.stringify(view(g,'player').social)
g=JSON.parse(JSON.stringify(g))
assert.equal(JSON.stringify(view(g,'player').social),mem)
console.log('Five greetings, repeated question, new evidence and restore passed')
start()
const seeking=wait(19).social.seek
assert.ok(seeking)
assert.equal(go('encounter',{j:seeking,view:eyes}).social.call.k,'story')
respond('account0')
assert.equal(wait(2).social.seek,null)
assert.ok(meet(seeking))
const darkView=dark()
assert.deepEqual(darkView.near,[])
assert.ok(g.social.people[0].news)
assert.ok(g.social.people.slice(1).every(a=>!a.news))
wait(4);assert.ok(g.social.people.slice(1).every(a=>!a.heard))
wait(6);assert.ok(g.social.people.slice(1).every(a=>a.heard&&!a.news))
let old=[...g.loc],stamps=new Set()
for(let i=0;i<46;i++){
 wait(1)
 for(const j of everyone){
  const a=g.social.people[j]
  if(old[j]!==g.loc[j])assert.ok(doors[old[j]].includes(g.loc[j]))
  if(a.news){assert.equal(g.loc[j],6);stamps.add(a.news.when)}
 }
 old=[...g.loc]
}
assert.ok(stamps.size>1)
assert.ok(g.social.people.every(a=>a.news))
assert.ok(g.social.talk.length)
const checkView=view(g,'player')
assert.ok(!JSON.stringify(checkView.social).includes('"doubt"'))
const j=checkView.social.seek
assert.ok(j)
assert.equal(go('encounter',{j,view:eyes}).social.call.k,'alibi')
assert.equal(respond('place2').social.call.k,'witness')
const witness=j===2?1:2
respond('with'+witness)
assert.equal(g.social.people[j].check[0].who,witness)
console.log('Proactive approach, spacing, alarm, adjacent travel, staggered discovery and independent dialogue passed')
// Keep the two participants together during a controlled witness interview.
const people=g.social.people,walk=g.social.walk
for(const n of everyone){
 walk[n].until=196;people[n].next=[witness,j].includes(n)?0:196
}
g.social.rooms[6]=0
wait(1)
assert.equal(people[j].pair[0].reports.length,0)
for(let t=0;t<54&&!people[j].pair[0].reports.length;t++)wait(1)
const pair=people[j].pair[0]
assert.equal(pair.reports.at(-1).source,witness)
assert.ok(pair.returning.report)
wait(51)
assert.equal(go('encounter',{j,view:eyes}).social.call.k,'conflict')
respond('place1')
respond('alone')
assert.ok(pair.reports.some(o=>o.text.includes('two rooms')))
const comfort=ask('comfort')
assert.equal(comfort.to,0)
const moodTime=people[1].news.when
wait(146)
assert.equal(people[1].news.when,moodTime)
for(const n of everyone)people[n].pair[0].doubt=7
const table=go('ready')
assert.equal(table.social.call.k,'accuse')
respond('counter')
assert.equal(ask('alibi').to,-1)
assert.equal(view(g,'player').social.actors[1].mood,13)
console.log('Witness checks, contradictory answers, grief, hearing, defence and public questioning passed')
start(true)
const p=ask('answer')
assert.ok(!view(g,'second').feed.some(r=>r.uid===p.uid))
assert.equal(view(g,'second').social.actors[1].prior,undefined)
go('inviteTalk',{j:5})
assert.equal(view(g,'second').social.call.k,'request')
assert.equal(view(g,'player').social.call,null)
assert.ok(!view(g,'second').docs.some(d=>d.id===personal[0]))
console.log('Independent human seat histories, requests and private files passed')
function second(type,fields={}){
 apply(g,'second',{type,p:g.p,...fields})
 return view(g,'second')
}
function reply2(reply){return second('respond',{reply,n:view(g,'second').social.call.id})}
reply2('yes')
go('ally',{j:5});reply2('yes')
assert.equal(view(g,'player').social.relationships[5].paper,'kept')
go('ready');second('ready')
go('ready',{choice:g.k===0?'Gallery':'Watch'})
const away=second('ready',{choice:g.k===5?'Pantry':'Listen'})
assert.equal(away.room,1)
assert.equal(away.social.actors[5].news,null)
assert.equal(away.social.actors[0],undefined)
assert.ok(!away.feed.some(m=>m.t.includes('beneath the desk')))
go('ready');second('ready')
go('askAlibi',{j:5});reply2('place2')
assert.equal(view(g,'player').social.relationships[5].claim,2)
assert.equal(view(g,'second').social.relationships[0].claim,undefined)
assert.equal(ask('hard').to,-1)
assert.ok(view(g,'second').feed.at(-1).t)
console.log('Two human seats retain separate locations, alliances and statements through blackout')
start()
go('place',{r:1,x:985,y:660})
go('object',{id:'glass',op:'take',rev:0,view:[[1,105,true,true],[2,122,false,true]]})
assert.ok(g.social.people[1].pair[0].facts.find(a=>a.type==='glass'))
assert.ok(!g.social.people[2].pair[0].facts.find(a=>a.type==='glass'))
console.log('Only facing observers saw a glass change hands')
// Hold the visual history fixed and vary only the culprit's seat.
start()
dark()
wait(45)
const reactions=view(g,'player').social.actors
for(const index of everyone){
 const copy=structuredClone(g);copy.k=index
 assert.deepEqual(view(copy,'player').social.actors,reactions)
}
assert.equal(reactions[1].mood,8)
const moment=g.social.people[1].news.when
wait(196);go('ready')
assert.equal(view(g,'player').social.actors[1].mood,8)
assert.equal(g.social.people[1].news.when,moment)
assert.match(meet(),/sorry/)
console.log('Reaction independence and return to Vera over three minutes later passed')
// Force a social conviction without any corroborating public evidence.
start();dark();go('ready');go('ready');go('ready');go('ready')
assert.equal(g.p,7)
for(const n of everyone){
 g.social.people[n].pair[0].doubt=9
 g.seen[n]=[personal[n]]
}
g.pins={}
go('ready',{j:g.k,choice:g.exit,proof:[]})
assert.equal(g.end.winner,0)
assert.notEqual(g.end.k,0)
console.log('An innocent player can lose the verdict without changing the culprit')
