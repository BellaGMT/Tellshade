import {society} from './society.mjs'
import {accessibleProps,propsFor,touchProp,propEvent,startingProps} from './things.mjs'
import {parts,rooms,air,sheets,personal,core,turns,plot,doors,gate,atGate,edgeSide,privateDoor,doorKey,walkLinks,homeSpots} from './story.mjs'
import roles from './roles.json' with {type:'json'}
const pick=a=>a[Math.floor(Math.random()*a.length)],range=[0,1,2,3,4,5],names=roles.map(a=>a[0].split(' ')[0]),routes=['Gallery','Pantry'],cuts=['Notch','Hole']
function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function check(v,m='That action is no longer available.'){if(!v)throw Error(m)}
function post(g,t,from=-1,to=-1){g.feed.push({t,from,to,p:g.p,ms:Math.max(0,Date.now()-g.cue),room:from<0?1:to!==-1?g.loc[from]:[4,6].includes(g.p)?1:0,uid:g.postId=(g.postId||0)+1});if(g.feed.length>120)g.feed.shift()}
const human=(g,i)=>!!g.keys[i], humans=g=>range.filter(i=>human(g,i))
export function room(code,key,seat){check(range.includes(seat));let keys=range.map(i=>i===seat?key:null)
return {code,keys,host:seat,p:-1,seq:0,ready:[],feed:[],seen:range.map(()=>[]),once:[],pins:{},shown:[],signed:[],votes:{},loc:range.map(()=>1),used:range.map(()=>0),pacts:[],requests:[],focus:{},heard:{},offers:[],found:{},moved:{},recover:[],events:[],notes:{}}}
const remember=(g,i,id)=>{if(!g.seen[i].includes(id))g.seen[i].push(id)}
function deal(g,mode){
 g.p=0;g.k=mode==='murder'?g.host:pick(range.filter(i=>mode!=='sleuth'||i!==g.host));g.twist=pick([0,1,2])
 g.bands=shuffle(['Moth','Key','Rose'].flatMap(c=>cuts.map(d=>[c,d])))
 g.old={G:pick(cuts),P:pick(cuts)};g.def=pick(routes)
 range.forEach(i=>remember(g,i,personal[i]))
}
function record(g,id){
 const [r,n,t,b]=sheets[id]
 let val=''
 if(id==='R')val=g.bands.map(([a,b],i)=>names[i]+'   •   '+a+' / '+b).join('\n')
 if(id==='C')val=g.bands[g.k][0]
 if(id==='T')val=g.exit
 if('GP'.includes(id))val=g.exit[0]===id?g.bands[g.k][1]:g.old[id]
 return {id,r,n,t,b,val}
}
function own(g,i,id){return g.seen[i].includes(id)||id in g.pins}
function show(g,i,j,id){
 remember(g,j,id);g.shown.push(i+':'+j+':'+id)
 post(g,'Shared “'+sheets[id][1]+'” privately with '+names[j]+'.',i,j)
}
function pin(g,i,id){
 check(!(id in g.pins),'That item is already on the board.')
 g.pins[id]=i;post(g,'Pinned “'+sheets[id][1]+'”. Both sides are public.',i)
 const holder=personal.indexOf(id)
 if([4,6].includes(g.p)&&holder>=0&&holder!==i)g.feed.at(-1).exchange={type:'paper',target:holder}
}
function resolve(g){
 const k=g.k;g.exit=g.focus[k]||g.def
 for(let i of range){
  let a=g.focus[i]||pick(['Listen','Watch','Protect'])
  if(i===k){g.heard[i]='You left by the '+g.exit+'. '+(g.exit==='Gallery'?'Your clipping reads '+g.bands[k][1]+'. Anyone listening could place the bright note.':'There is a fresh impression in the pantry blotter.');continue}
  if(a==='Protect'){let id=personal[(i+1)%6];remember(g,i,id);g.heard[i]='You slipped a copy of “'+sheets[id][1]+'” into your pocket.'}
  else if(a==='Watch')g.heard[i]=g.exit==='Pantry'?'You saw fresh ink spread on the pantry blotter.':'The pantry blotter stayed dry.'
  else g.heard[i]=g.exit==='Gallery'?'A bright Gallery chime followed the desk bell.':'A soft return followed the desk bell. You couldn’t place it.'
 }
}
function solve(g,i){
 let v=g.votes[i]
 return i!==g.k&&v?.target===g.k&&v.exit===g.exit&&['C','T','R',g.exit[0]].every(x=>v.proof.includes(x)&&own(g,i,x))
}
function close(g){
 let tally=range.map(()=>0),print=0
 for(let i of range){
  let v=g.votes[i]
  if(v.target!==-1)tally[v.target]++
  if(v.print)print++
 }
 let winner=tally.findIndex(x=>x>=4),a=g.pins
 let ok=[Object.keys(a).filter(x=>core.includes(x)&&a[x]===0).length>=2&&(!('C'in a)||g.signed.includes(0)),
 'V'in a&&!('R'in a),'A'in a&&'N'in a,g.signed.includes(3)&&!('B'in a),
 range.filter(j=>g.shown.includes('4:'+j+':T')).length>=2&&!('L'in a),!('P'in a)&&!('N'in a)&&g.shown.includes('2:5:A')]
 g.end={k:g.k,door:g.exit,winner,tally,print,leaked:'P'in a||'N'in a,ok,proof:range.map(i=>solve(g,i))}
}
const company=g=>society(g,{post,remember,own,record,show,check})
function castVotes(g){
 const mind=company(g)
 let claims=range.filter(i=>human(g,i)).flatMap(i=>g.events.filter(e=>e.i===i))
 for(let i of range)if(!human(g,i)){
  const can=x=>own(g,i,x)
  let recovery=['C','R','T',...shuffle('GP')].find(x=>!can(x))
  if(recovery)remember(g,i,recovery)
  const knowledge=[...core].filter(can)
  const route=can('T')?g.exit:g.heard[i].includes('bright')?'Gallery':g.heard[i].includes('fresh')?'Pantry':pick(routes)
  const cut=can(route[0])?record(g,route[0]).val:null
  let choices=range.filter(j=>j!==i)
  if(i===g.k&&can('R')&&can('C'))choices=choices.filter(j=>g.bands[j][0]===g.bands[i][0])
  else if(i!==g.k&&can('R')){
   const match=choices.filter(j=>(!can('C')||g.bands[j][0]===record(g,'C').val)&&(!cut||g.bands[j][1]===cut))
   if(match.length)choices=match
  }
  const pitch=claims.filter(e=>choices.includes(e.target)&&e.i!==e.target)
  const sorted=mind.rank(i,choices),strong=mind.score(i,sorted[0])>1.25
  let target=strong?sorted[0]:pick(choices)
  if(!strong&&pitch.length&&Math.random()<(Object.keys(g.pins).filter(x=>core.includes(x)).length>=2?.90:.35))target=pick(pitch).target
  g.votes[i]={target,exit:route,proof:knowledge.filter(x=>x===route[0]||'CTR'.includes(x)),print:[0,2,3].includes(i)}
 }
 close(g)
}
// The same itinerary is evaluated for display and for the co-location rules.
// No private clue or role influences movement.
export const circuit=[1,4,2,6,3,5]
export function whereabouts(p,age,i){
 const group=[2,0,1,2,0,1][i], sign=group===1?-1:1
 const first=(p===1?[29,39,52]:[24,29,35])[group]+(i===4||i===5||i===0?1.75:0)
 const base=p===1?0:p===3?[3,4,1][group]:[1,0,4][group]
 const period=[25,26,33][group],step=age<first?0:1+Math.floor((age-first)/period)
 const viaStairs=[1,4,2,7,8,9,5,3,6,2,4]
 const path=group===0?viaStairs:circuit
 const at=path.indexOf(circuit[base])+step*sign
 const atOffset=k=>path[((at+k)%path.length+path.length)%path.length]
 return {room:atOffset(0),before:atOffset(-sign),after:atOffset(sign),entry:edgeSide(atOffset(0),atOffset(-sign)),dir:edgeSide(atOffset(0),atOffset(sign)),left:first+period*step-age,entered:step?age-first-period*(step-1):Infinity}
}
function whereaboutsIn(g,j){
 if(g.latches?.[j]?.open&&g.latches[j].until>Date.now())return -1
 if(g.social?.walk?.[j])return g.loc[j]
 if(!g.cue||human(g,j)||![1,3,5].includes(g.p))return g.loc[j]
 if(g.booked?.[j]?.until>Date.now())return g.booked[j].r
 return whereabouts(g.p,(Date.now()-g.cue)/1000,j).room
}
// Keep the sealed house register on the host until the ballot closes.
// Times are relative to each act. Walk samples supplement room crossings.
function stamp(g,i,r,xy,kind='walk'){
 if(!g.cue)return
 const log=g.ledger??=[]
 const ms=Math.max(0,Date.now()-g.cue)
 const [x,y]=xy||homeSpots[i]
 const event=[g.p,ms,i,r,Math.round(x),Math.round(y),kind]
 const last=log.at(-1)
 if(kind==='walk'&&last&&last[0]===g.p&&last[2]===i&&last[3]===r&&last[4]===event[4]&&last[5]===event[5])return
 log.push(event)
}
function finishAct(g){
 if(g.social?.started===g.p)return
 if(![1,3,5].includes(g.p))return
 const duration=Math.max(1,Date.now()-g.cue)
 for(let i of range)if(!human(g,i)){
  const holds=(g.holds||[]).filter(h=>h[0]===i)
  const times=[0,...holds.flatMap(h=>[h[1],h[2]])]
  for(let t=0;t<duration;){
   const next=whereabouts(g.p,t/1000,i).left
   t+=Math.max(1,Math.round(next*1000));if(t<duration)times.push(t)
  }
  let prior
  for(let ms of times.sort((a,b)=>a-b)){
   if(ms>duration)break
   const hold=holds.find(h=>h[1]<=ms&&h[2]>ms)
   const r=hold?hold[3]:whereabouts(g.p,ms/1000,i).room
   if(r!==prior){(g.ledger??=[]).push([g.p,ms,i,r,...homeSpots[i],'visit']);prior=r}
  }
 }
}
function next(g){
 finishAct(g)
 g.perches={};g.holds=[];g.latches={};g.threshold={};g.noise=[]

 g.ready=[];g.p++;g.cue=Date.now();g.booked={};g.places={}
 let p=g.p
 if(p===2)g.tableSound=propsFor(g).glass.slot==='surface'
 if(p===1)post(g,'Supper begins in the dining room.')
 if(p===3||p===5){
  if(p===3){
   resolve(g)
   const all=propsFor(g)
   propEvent(g,g.k,'Bookend removed',{casebook:{slot:'gone'},...(all.glass.slot==='surface'?{glass:{x:1068,y:471,rolled:true}}:{})},[2,1000,6,1380,525])
  }
  g.used=range.map(()=>0)
  const finder=human(g,g.host)?g.host:humans(g)[0]
  g.loc=range.map(i=>p===5?1:i===finder?6:g.loc[i])
  post(g,p===3?'The lamps come back on. A bell sounds in the library.':'The dining room register and the music roll are now open. Everyone has two new searches.')
 }
 if(p===4||p===6){
  g.loc=range.map(()=>1)
  if(p===4){
   const glass=propsFor(g).glass
   g.hearing=(g.twist===0&&(!glass.lip||glass.r!==1||glass.slot!=='surface'))?'Inside the folded napkin at the place laid for Conscience is a paid receipt.':turns[g.twist][1]
   const name=['Paid receipt','Morning edition','Silver frame'][g.twist]
   const exhibit={name,kind:'keepsake',variant:g.twist,owner:null,r:1,x:823,y:462,slot:'surface',open:true}
   propEvent(g,5,'Laid out the '+name.toLowerCase(),{keepsake:exhibit},[4,0,1,822,637])
  }
  post(g,p===4?g.hearing:turns[g.twist][2])
  for(let i of shuffle(range))if(!human(g,i)){
   let clue=pick(g.seen[i].filter(x=>core.includes(x)&&x!=='R'))
   let line=plot[i].alibi
   if(clue&&Math.random()<.64){
    const pool=clue==='C'?['Moth','Rose','Key']:clue==='T'?routes:cuts
    const value=record(g,clue).val
    const claim=Math.random()<(i===g.k?.67:.19)?pick(pool.filter(u=>u!==value)):value
    line=clue==='C'?'I could make out a '+claim.toLowerCase()+' on the carbon.':clue==='T'?'I read the paper at the piano. The last line said '+claim+'.':'I remember a '+claim.toLowerCase()+' in the slip from the '+rooms[sheets[clue][0]].toLowerCase()+'.'
    g.claims??={};g.claims[i+clue]=claim
   }
   post(g,line,i)
  }
  if(p===6){
   for(let i of shuffle(range))if(!human(g,i)&&Math.random()<.84){
    const id=g.seen[i].find(x=>!(i===g.k&&x==='C')&&'GTC'.includes(x)&&!(x in g.pins)&&!['C','R','A','G','T','P'][i].includes(x))
    if(id&&Object.keys(g.pins).filter(x=>core.includes(x)).length<2)pin(g,i,id)
   }
  }
 }
 if([1,3,4,5,6].includes(p)){
  for(const i of range)if(human(g,i)||p===4||p===6)stamp(g,i,g.loc[i],human(g,i)?[29,775]:homeSpots[i],'arrival')
 }
 if(p===3){
  g.ledger??=[]
  g.ledger.push([2,0,g.k,6,1360,474,'Bell desk'],[2,3000,g.k,g.exit==='Gallery'?2:3,786,655,'Return door'])
 }
 if(p===8){castVotes(g);g.end.ledger=(g.ledger||[]).sort((a,b)=>a[0]-b[0]||a[1]-b[1])}
}
export function apply(g,key,a){
 const i=g.keys.indexOf(key),prev=g.p
 if(i<0||prev<0)return transact(g,key,a)
 const brain=company(g)
 brain.tick()
 if(a.p===prev&&[1,3,5].includes(prev))brain.visits(i,a)
 if(['respond','encounter','inviteTalk','challengePair','askAlibi','ally','confirm','tellDeath'].includes(a.type)){
  check(a.p===prev&&[1,3,4,5,6].includes(prev))
  brain.act(i,a)
 }else transact(g,key,a)
 if(a.type!=='poll')company(g).after(i,a,prev)
}
function transact(g,key,a,inside=false){
 let i=g.keys.indexOf(key),j=a.j,id=a.id,p=g.p,type=a.type
 if(type==='join'&&i<0){check(p===-1,'The deal is sealed.');check(range.includes(j)&&!human(g,j),'That seat has been taken.');g.keys[j]=key;return}
 check(i>=0,'This device does not have a seat here.')
 if(type==='join'||type==='poll')return
 if(type==='start'){check(p===-1&&i===g.host);deal(g,humans(g).length===1?a.mode:'random');return}
 check(p>=0&&p<8&&a.p===p,'The scene has changed. Refresh your notes.')
 const open=[1,3,4,5,6].includes(p),search=[3,5].includes(p),target=range.includes(j)&&i!==j
 const together=target&&g.loc[i]===whereaboutsIn(g,j)
 const doc=typeof id==='string'&&Object.hasOwn(sheets,id)
 const once=s=>{let tag=i+'-'+s;check(!g.once.includes(tag),'Already used.');g.once.push(tag)}
 if(type==='ready'){
  check(!g.ready.includes(i),'Your choice is already sealed.')
  if(p===2){check((i===g.k?routes:['Listen','Watch','Protect']).includes(a.choice));g.focus[i]=a.choice}
  if(p===7){
   check((target||j===-1)&&[...routes,'Unsure'].includes(a.choice)&&Array.isArray(a.proof))
   const proof=[...new Set(a.proof)].filter(x=>Object.hasOwn(sheets,x)&&own(g,i,x)).slice(0,4)
   g.votes[i]={target:j,exit:a.choice,print:!!a.print,proof}
  }
  if(!g.ready.includes(i))g.ready.push(i)
  if(humans(g).every(x=>g.ready.includes(x)))next(g)
  return
 }
 if(type==='auto'){check(i===g.host&&target&&human(g,j)&&Date.now()-(g.active?.[j]||0)>90000,'The guest must be offline for 90 seconds.');g.keys[j]=null;g.ready=g.ready.filter(y=>y!==j);if(humans(g).every(x=>g.ready.includes(x)))next(g);return}
 check(open)
 const roaming=p===1||search
 if(type==='perch'){
  const r=g.loc[i],mark={2:[409,741],4:[1188,682],8:[693,725],9:[662,739]}[r]
  check(roaming&&a.r===r&&mark)
  const seats=g.perches??={}
  if(a.down){
   check(Math.abs(a.x-mark[0])<115&&Math.abs(a.y-mark[1]-34)<12)
   check(seats[r]==null||seats[r]===i,'The bench is occupied.')
   seats[r]=i;g.places??={};g.places[i]=[a.x,a.y]
  }else if(seats[r]===i)delete seats[r]
  return
 }
 if(type==='object'){touchProp(g,i,a,range.map(k=>whereaboutsIn(g,k)));return}
 if(type==='discover'){
  check(roaming&&[4,7].includes(g.loc[i]));g.pass??={};g.pass[i]=true;return
 }
 if(type==='threshold'||type==='move'){
  const r=a.r,from=g.loc[i],time=Date.now()
  check(roaming&&walkLinks(from,g.pass?.[i]).includes(r),'No door connects those rooms.')
  const side=edgeSide(from,r),token=doorKey(from,r)
  g.latches??={};g.threshold??={};g.noise??=[]
  const latch=g.latches[i]??={}
  const company=range.filter(z=>z!==i&&whereaboutsIn(g,z)===r)
  if(type==='move'){
   check(latch.open===token,'Open the door first.')
   g.latches[i]={};delete g.threshold[i]
   if(g.perches?.[from]===i)delete g.perches[from]
   g.loc[i]=r;g.places??={};g.places[i]=gate(r,from).slice(0,2)
   stamp(g,i,r,g.places[i],'arrival');return
  }
  const xy=g.places?.[i]
  check(atGate(xy,from,r),'Approach the door first.')
  const act=a.act
  check(['listen','peek','open','knock','wait'].includes(act))
  const reply=g.threshold[i]={r,act,time}
  const need=privateDoor(r)&&company.length>0&&latch.knocked!==token
  if(act==='knock'){
   latch.knocked=token;reply.answered=company.length>0;if(reply.answered)reply.actor=company[0]
   g.noise=[...g.noise.slice(-8),[time,r,edgeSide(r,from),'knock']]
  }else if(act==='open'){
   if(need){reply.blocked=true;return}
   latch.open=token;latch.until=time+90000
  }else if(act==='wait'){delete latch.open;delete latch.until
  }else if(act==='peek'){
   // A narrow wedge across the central aisle. No list of occupants.
   const sideIn=edgeSide(r,from),[gx,gy,wall]=gate(r,from)
   const z=company.find(z=>{
    const [x,y]=g.places?.[z]||homeSpots[z]
    if(wall==='south'||wall==='north')return Math.abs(x-gx)<70+.44*Math.abs(y-gy)
    if(wall==='up'||wall==='down'||wall==='hidden')return false
    const u=sideIn<0?x:1800-x
    return u<1240&&Math.abs(y-(gy-u*.13))<52+u*.055
   })
   if(z!==undefined)reply.glance=[z,...(g.places?.[z]||homeSpots[z])]
  }else if(act==='listen'){
   const pair=[[1,4],[2,5],[3,0]].find(([u,v])=>company.includes(u)&&company.includes(v)&&!human(g,u)&&!human(g,v))
   const live=g.social?.talk.findLast(t=>!t.done&&t.r===r&&t.p===g.p&&company.includes(t.i)&&company.includes(t.j)&&(time-g.cue)/1000-t.at<11)
   if(live){const first=(time-g.cue)/1000-live.at<5;reply.actor=first?live.i:live.j;reply.excerpt=(first?live.q:live.b).split(' ').slice(-5).join(' ')}
   else if(pair&&g.p===1)reply.murmur=[pair[0]===1?4:pair[0],3]
   else if(company.length)reply.rustle=true
  }
  return
 }
 if(type==='place'){
  check(roaming&&a.r===g.loc[i]&&Number.isFinite(a.x)&&Number.isFinite(a.y))
  const before=g.places?.[i]
  g.places??={};g.places[i]=[Math.min(1700,Math.max(100,Math.round(a.x))),Math.min(824,Math.max(400,Math.round(a.y)))]
  const here=g.places[i]
  stamp(g,i,g.loc[i],here)
  if(before)for(const r of doors[g.loc[i]]){
   const [x,y]=gate(g.loc[i],r),gap=a=>Math.hypot(a[0]-x,1.9*(a[1]-y))
   if(gap(before)-gap(here)>18&&gap(here)<340){
    g.noise=[...(g.noise||[]).slice(-8),[Date.now(),r,edgeSide(r,g.loc[i]),'steps']]
   }
  }
  return
 }
 if(type==='meet'||(together&&!human(g,j)&&['ask','show'].includes(type))){
  check(together&&!human(g,j),'They stepped away. Check the floor plan.')
  g.booked??={};g.booked[j]={r:g.loc[i],until:Date.now()+32000};if(g.social?.walk[j])delete g.social.walk[j].to
  const ms=Date.now()-g.cue
  ;(g.holds??=[]).push([j,ms,ms+75000,g.loc[i]])
  if(type==='meet')return
 }
 if(type==='take'){
  check(doc&&!own(g,i,id))
  if(p===6){if(!g.recover.includes(i))g.recover.push(i)}
  else{check(search&&sheets[id][0]===g.loc[i]&&(p===5||!'TR'.includes(id)));check(g.used[i]<2,'No searches left. Ask a guest or advance the scene.');g.used[i]++}
  remember(g,i,id);return
 }
 if(type==='pin'){check(doc&&p>=3&&g.seen[i].includes(id));pin(g,i,id);return}
 if(type==='show'){
  check(doc&&together&&own(g,i,id));once('show'+j+id);show(g,i,j,id)
  if(!human(g,j)&&plot[j].wants===id)show(g,j,i,personal[j])
  return
 }
 if(type==='typed'){
  check(open&&together&&typeof a.text==='string'&&a.text.trim()&&a.text.length<=260)
  const msg=a.text.trim().replace(/[\x00-\x1f]+/g,' ')
  if(human(g,j)){company(g).line(i,j,msg);return}
  g.booked??={};g.booked[j]={r:g.loc[i],until:Date.now()+32000}
  if(g.social?.walk[j])delete g.social.walk[j].to
  const publicRoom=[4,6].includes(p)&&a.public===true
  const mind=company(g)
  mind.line(i,j,msg,publicRoom)
  const ask=(q,id)=>{
   return transact(g,key,{type:'ask',p,j,q,id},true)
  }
  const answer=mind.typed(i,j,msg,publicRoom,ask)
  mind.line(j,i,answer,publicRoom)
  return
 }
 if(type==='ask'){
  check(together&&!human(g,j))
  let q=a.q
  const known=!!g.social.people[j].news
  if(p===3&&!known&&['hard','evidence','comfort','press'].includes(q))check(false,'They haven’t heard about Gideon yet.')
  check(['answer','alibi','hard','offer','evidence','favor','comfort','place','other','clarify','press','inform'].includes(q))
  if(id&&q!=='other'&&q!=='hard')check(false)
  if(q==='other')check(range.includes(+id)&&+id!==i&&+id!==j)
  const atTable=[4,6].includes(g.p)&&['press','alibi','hard'].includes(q)&&!id
  const words={inform:'It’s Gideon. He’s dead. In the library.',comfort:'Do you need a moment? I can stay.',place:'About this room. What have you noticed?',other:'When did you see '+names[+id]+'?',clarify:'Could you go over that again?',press:'I think you’re holding something back.',alibi:'Where were you when the lamps went out?',answer:plot[j].question,hard:id?'Can you explain '+sheets[id]?.[1]+'?':'What are you leaving out?',offer:'What would you trade?',evidence:'Can you show me something?',favor:'Will you sign it?'}
  if(!inside)company(g).line(i,j,words[q],atTable)
  let line=plot[j][q]
  const shared=g.shown.filter(x=>x.startsWith(i+':'+j+':')).map(x=>x.split(':')[2])
  const trusted=shared.some(id=>id===plot[j].wants||id===personal[j])||shared.length>=2
  const reserve=['I don’t give out names. Especially to people who ask nicely.','Have you ever tried to keep anything from a printer?','The gentleman bills by the visit. I file the receipts.','I took it off for dinner. It catches on the linen.','Would you like me to take my hands off the keys and see?','Have you tried the post office? I run a kitchen.']
  const refusal=['Let me see what you intend to print first.','You expect confidence on credit?','I’ve already signed quite enough for one evening.','I will not discuss the inquiry on the record.','You first. What have you got in your pocket?','There are people upstairs who can hear every word.']
  if(q==='answer'&&!shared.length)line=reserve[j]
  if(q==='hard'&&!trusted)line=refusal[j]
  if(q==='hard'&&id){
   check(doc&&shared.includes(id))
   const said=g.claims?.[j+id]
   if(said)line=said!==record(g,id).val?['The light was poor. I wrote it down from memory.','I only had it for a second. Give me that.','I read it over a shoulder. Whose? I couldn’t say.','I was repeating what a man told me.','I may have read the line above it.','I had my glasses upstairs.'][j]:'Yes. That’s the one I saw.'
   else if(!trusted)line=refusal[j]
   else if(![plot[j].wants,personal[j]].includes(id))line='That belongs to someone else. You’ll have to ask them.'
  }

  if(q==='evidence'){
   const opts=g.seen[j].filter(x=>!own(g,i,x)&&core.includes(x))
   if(!opts.length)line='You have everything I can show you.'
   else if(!shared.length)line=refusal[j]
   else {
    let match=opts.find(x=>x!==g.exit?.[0]||j!==g.k)||opts[0]
    show(g,j,i,match);line='Read it quickly. I may need to deny this conversation.'
   }
  }
  if(q==='favor'){
   check(i===0&&j===5||i===3&&j===0)
   if(!g.shown.some(x=>x.startsWith(i+':'+j+':')))line='Show me a document in good faith first.'
   else{if(!g.signed.includes(i))g.signed.push(i);line='Agreed. There’s my signature. Remember your end of the bargain.'}
  }
  const brain=company(g)
  line=brain.tell(i,j,q,line,id)
  if(!inside)brain.line(j,i,line,atTable)
  else return line
  return
 }
 if(type==='sign'){
  check(together&&(i===5&&j===0||i===0&&j===3))
  if(!g.signed.includes(j))g.signed.push(j);post(g,'Signed the '+(j===0?'source release.':'press correction.'),i,j);return
 }
 if(type==='chat'){
  let msg=String(a.text||'').trim().slice(0,260)
  check(msg&&(j===-1||together&&human(g,j)));post(g,msg,i,j);return
 }
 if(type==='pitch'){
  check(target&&[4,6].includes(p));once('pitch'+p)
  post(g,'I suspect '+names[j]+'. '+String(a.text||'').slice(0,140),i)
  g.feed.at(-1).exchange={type:'pitch',target:j};g.events.push({i,target:j});return
 }
 throw Error('Unknown action')
}
export function view(g,key){
 const i=g.keys.indexOf(key),p=g.p
 check(i>=0,'No seat here.');let end=g.end
 let state={i,code:g.code,host:g.host,p,seq:g.seq,humans:humans(g),ready:g.ready,offline:humans(g).filter(j=>Date.now()-(g.active?.[j]||0)>90000)}
 if(p<0)return state
 let loc=range.map(j=>whereaboutsIn(g,j)),near=loc[i]>0&&[1,3,4,5,6].includes(p)?range.filter(j=>i!==j&&loc[j]===loc[i]):[]
 const visibleSeat=j=>j===i||near.includes(j)
 const echo=(g.noise||[]).filter(n=>n[1]===loc[i]&&Date.now()-n[0]<3800).at(-1)
 const inEarshot=range.find(j=>{
  if(human(g,j)||![1,3,5].includes(p)||!doors[loc[i]]?.includes(loc[j]))return false
  if(g.social?.walk[j])return g.social.walk[j].to===loc[i]&&g.social.walk[j].until-(Date.now()-g.cue)/1000<4
  const walk=whereabouts(p,(Date.now()-g.cue)/1000,j)
  return walk.left<4&&whereabouts(p,(Date.now()-g.cue)/1000+4,j).room===loc[i]
 })
 let seen=[...new Set([...g.seen[i],...Object.keys(g.pins)])]
 return {...state,perch:g.perches?.[loc[i]],social:company(g).project(i,near),assembly:[4,6,7,8].includes(p)?range.filter(j=>loc[j]===loc[i]&&loc[i]===1):[],tableSound:g.tableSound,hearing:g.hearing,things:accessibleProps(g,i,loc),examined:g.examined?.[i]||[],killer:i===g.k,room:g.loc[i],near,clock:Date.now(),cue:g.cue,route:loc.map((r,j)=>visibleSeat(j)?r:null),pass:!!g.pass?.[i],threshold:g.threshold?.[i],echo:echo|| (inEarshot!==undefined?[g.cue+Math.round((Date.now()-g.cue)/4000)*4000,loc[i],edgeSide(loc[i],loc[inEarshot]),'steps']:null),booked:Object.fromEntries(Object.entries(g.booked||{}).filter(([j])=>visibleSeat(+j))),places:Object.fromEntries([...near,i].filter(j=>g.places?.[j]).map(j=>[j,g.places[j]])),heard:g.heard[i],used:g.used[i],recovered:g.recover.includes(i),signed:g.signed.includes(i),twist:p>=4?g.twist:null,pins:g.pins,said:g.events.filter(e=>e.i===i),pitched:g.once.includes(i+'-pitch'+p),shown:g.shown.filter(x=>x.startsWith(i+':')),feed:g.feed.filter(x=>x.to===-1||x.from===i||x.to===i),docs:(end?[...core,...personal]:seen).map(x=>record(g,x)),ballot:g.votes[i],end}
}
