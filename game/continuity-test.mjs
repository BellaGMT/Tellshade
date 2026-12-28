// Deterministic integration fixtures. Run from the project root with Node 24.
import assert from 'node:assert/strict'
import {apply,room,view,resumeHouse} from './engine.mjs'
import {gate,doorKey,homeSpots,doors,personal} from './story.mjs'
import {riffs,duets,snatch} from './parlour.mjs'
import {floorRoutes,planHouse} from './routes.mjs'
import bank from './voice-index.json' with {type:'json'}
const start=Date.now()
let now=start,g
Date.now=()=>now
const owner='reader'
const see=()=>view(g,owner)
function doAction(type,fields={}){apply(g,owner,{p:g.p,type,...fields});return see()}
function tick(seconds=1,fields={}){now+=seconds*1000;return doAction('poll',fields)}
function reload(){g=JSON.parse(JSON.stringify(g))}
function fresh(){
 now+=120000
 g=room('PARTY',owner,0)
 doAction('start',{mode:'sleuth'});doAction('ready')
 for(const i of [1,2,3,4,5]){g.social.walk[i].until=1500;g.social.people[i].next=1500}
 g.places[0]=[475,721]
}
const memory=(i,j=0)=>g.social.people[i].pair[j]
const guest=(i,r,x,y)=>{g.loc[i]=r;g.places[i]=[x,y];g.social.walk[i]={r,at:0,until:1500}}
function locate(r,z){g.loc[0]=r;g.places[0]=gate(r,z).slice(0,2)}
const door=(r,act)=>doAction('threshold',{r,act}).threshold
const move=r=>doAction('move',{r})
function question(j,k='story'){
 g.social.calls[0]={j,k,id:++g.social.sequence,at:now,text:k==='story'?'What are you writing?':'Where were you when the lights went out?',phase:g.p}
}
const reply=o=>doAction('respond',{n:see().social.call.id,...o})
const talk=()=>g.social.talk.findLast(c=>!c.done)
function pair(i,j){
 guest(i,1,440,701);guest(j,1,620,709)
 for(const k of [i,j])g.social.people[k].next=0
 tick(4)
 assert.equal(talk().state,'live')
}
fresh();question(3)
for(const act of ['ready','meet','typed','move','take','threshold'])assert.throws(()=>doAction(act),/waiting/)
doAction('remind',{n:see().social.call.id})
assert.ok(tick(67).social.call.reminded)
reload();reply({reply:'quiet'})
assert.equal(memory(3).questions.at(-1).status,'ignored')
assert.equal(memory(3).retry.k,'story')
question(2);reply({reply:'leave'})
assert.equal(memory(2).questions.at(-1).status,'interrupted')
question(5);reply({reply:'refuse'})
assert.equal(memory(5).questions.at(-1).status,'refused')
question(1);reply({reply:'partial'})
assert.equal(memory(1).questions.at(-1).status,'partial')
console.log('Pending, reminder, no implicit expiry, silence, leaving, refusal and partial answers passed')
fresh();question(3,'alibi')
reply({text:'Perhaps you should be asking Vera where she was.'})
assert.ok(see().social.call?.text.includes(riffs.evade[3]))
reply({text:'Why are you so interested in my whereabouts?'})
assert.equal(see().social.call,null)
assert.equal(memory(3).questions.filter(q=>q.status==='deflected').length,2)
reload();tick(1202)
assert.equal(memory(3).retry.k,'alibi')
assert.equal(memory(5).reports.length,0)
console.log('Typed double deflection and twenty-minute persistence passed')
fresh();question(3)
reply({reply:'counter'});reply({reply:'counter'})
pair(3,5)
assert.equal(talk().kind,'gossip')
assert.equal(memory(5).reports.length,0)
const before=memory(3).doubt
tick(5)
assert.equal(memory(5).reports.at(-1).source,3)
assert.equal(memory(2).reports.length,0)
assert.equal(talk().line.words,riffs.defend[5])
tick(5);assert.ok(memory(3).doubt<before)
assert.ok(!JSON.stringify(see().social).includes('resent'))
console.log('Witnessed gossip, source attribution, defence and opinion change passed')
fresh();doAction('show',{j:3,id:personal[0]})
question(3);reply({text:'Why not ask Vera about the letter instead?'})
assert.equal(memory(3).questions.at(-1).status,'redirected')
assert.ok(memory(3).respect>0)
question(3);reply({text:'I am afraid.'})
assert.equal(memory(3).questions.at(-1).status,'fear')
question(3);reply({text:'I promised to keep it private.'})
assert.equal(memory(3).questions.at(-1).status,'private')
console.log('Evidence-backed redirection, fear and privacy passed')
fresh();pair(1,2)
const snapshot=see().social.chat
assert.ok(snapshot.line.words)
g.savedAt=now;reload();now+=3600000;resumeHouse(g)
assert.deepEqual(see().social.chat,snapshot)
tick(1,{view:[[1,190,false,true],[2,248,false,true]]})
assert.equal(talk().noticed[0],undefined)
tick(1,{view:[[1,180,true,true],[2,245,false,true]]})
assert.equal(talk().noticed[0],1)
assert.equal(talk().state,'live')
console.log('Ordinary conversation, independent awareness and mid-line save passed')
fresh();pair(1,4)
const phrase=talk().line.words
tick(1,{view:[[1,237,false,true],[4,281,false,true]]})
doAction('challengePair',{n:talk().id,text:'What did you hear?'})
assert.equal(talk().state,'pause')
assert.equal(talk().index,0)
locate(1,4);door(4,'open');move(4);tick(4)
assert.ok(talk().resumed)
assert.ok(talk().lines.some(q=>q[1]===phrase))
assert.ok(!see().social.chat?.line?.words?.includes(phrase))
const hear=door(1,'listen')
assert.equal(hear.excerpt,snatch(talk().line.words))
assert.ok(!see().near.includes(1))
console.log('Interruption, leaving, resumption and muffled excerpts passed')
fresh();locate(1,5)
assert.equal(door(5,'knock').answered,false)
guest(1,5,394,744)
assert.equal(door(5,'knock').actor,1)
door(5,'open');assert.ok(move(5).near.includes(1))
fresh();locate(1,5);guest(1,5,488,744);memory(1).resent=5
assert.equal(door(5,'knock').answered,false)
door(5,'open');move(5);assert.equal(see().threshold.act,'entry')
fresh();locate(1,5);guest(2,5,660,700)
door(5,'knock');tick(7)
assert.ok(see().portals[5].open)
door(5,'open');move(5)
door(1,'lock')
guest(4,1,1664,752)
Object.assign(g.social.walk[4],{to:5,until:0})
tick(8);assert.equal(g.loc[4],1);assert.ok(!g.social.walk[4].cross)
door(1,'unlock');tick(4);assert.ok(g.social.walk[4].cross)
console.log('Empty room, invitation, refusal, opening at the door, intrusion and bolt passed')
fresh()
for(const j of [1,3]){guest(j,1,136+(j-1)*56,752);g.social.walk[j].goal=g.social.walk[j].to=4}
tick(2)
assert.equal([1,3].filter(i=>g.social.walk[i].cross).length,1)
locate(1,4);door(4,'open')
assert.equal(see().social.passengers.length,1)
reload();tick(4);move(4)
assert.ok(see().near.includes(1))
tick(8);assert.ok(see().near.includes(3))
tick(3,{view:[[3,176,true,true]]})
locate(4,1);door(1,'open');move(1);guest(3,1,420,711)
tick(4,{view:[[3,164,true,true]]})
assert.ok(memory(3).facts.some(f=>f.type==='follow'))
g.social.walk[3].to=5
doAction('meet',{j:3})
assert.equal(g.social.walk[3].to,undefined)
console.log('Door queue, following in transit, delayed view, recognition and stopping a walker passed')
fresh()
for(let j=1;j<6;j++){g.social.walk[j].until=23+j*3;g.social.people[j].next=6}
const floors=planHouse(),visited=new Set()
let scenes=new Set()
for(let t=0;t<300;t++){
 tick()
 if(t%31===0)reload()
 if(talk())scenes.add(talk().id)
 for(let i=1;i<6;i++){
  const n=g.social.walk[i]
  visited.add(g.loc[i])
  if(n.to)assert.ok(doors[g.loc[i]].includes(n.to))
  if(t>4&&n.from)assert.ok(floorRoutes(floors,()=>g.loc[i]).free(...g.places[i]),'obstacle '+[i,g.loc[i],g.places[i]])
 }
}
assert.ok(scenes.size>=3&&visited.size>=6)
for(const [pair,,...words] of duets)words.forEach((s,i)=>{for(const text of [s,snatch(s)])assert.ok(bank[pair[i%2]].rows[text],text)})
for(const arr of Object.values(riffs))arr.forEach((s,i)=>assert.ok(bank[i].rows[s]&&bank[i].rows[snatch(s)]))
console.log('Five simulated minutes',scenes.size,'exchanges across',visited.size,'visited rooms, and recorded roles passed')
