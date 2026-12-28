 // Runtime projection of the private view. These lists are rebuilt from
 // the current state, never from speech or from a notebook copy.
 function time(){return when(s.p,clockAge()*1000)}
 function neighbours(){return [...players.values()].filter(a=>a!==hero&&inSight(a)&&Math.abs(a.x-hero.x)<256&&Math.abs(a.y-hero.y)<149).map(a=>a.i)}
 function loose(r,items=s.things){
  return Object.values(items||{}).filter(o=>o.r===r&&o.owner===null&&!['gone','pocket'].includes(o.slot)&&['glass','paper','watch','wax','mark','brass','keepsake'].includes(o.kind))
 }
 // Unlisted set dressing has no affordance. Never infer a hit from collision.
 const practical=new Set(['seat','drawer','cart','diagram','piano','curtain','wick'])
 const observations=new Set(['fire','landscape','keys','letters','cabinet','canvas'])
 function usage(id){
  if(id==='seat'&&occupied(hero))return 'decor'
  if(id==='phone')return s.p===1?'context':'decor'
  if(id==='bell')return s.p>=3?'context':'decor'
  if(id.startsWith('pane'))return [2,6,8].includes(s.room)?'functional':'decor'
  if(practical.has(id))return 'functional'
  if(sheets[id]||observations.has(id)||s.things?.[id])return 'investigate'
  return 'decor'
 }
 function targets(){
  const list=spots[s.room].filter(([k])=>!['glass','window'].includes(k))
  for(const o of Object.values(s.things||{})){
   if(o.r!==s.room||o.owner!==null||['drawer','curtain','canvas'].includes(o.id))continue
   list.push([o.id,o.x,o.y-(o.kind==='glass'?34:o.id==='cart'?136:0)])
  }
  if(s.things?.letter?.slot==='drawer'){
   const p=list.find(p=>p[0]==='drawer')
   if(p){const i=list.indexOf(p);list[i]=[p[0],p[1]+76,p[2]]}
  }
  return list.filter(([id])=>usage(id)!=='decor')
 }
 function propTarget(p){
  const o=s.things?.[p[0]]
  if(p[0]==='seat'&&benches[s.room])return seatMark(hero.i)
  if(p[0]==='seat')return {x:p[1]+57,y:p[2]+82}
  if(o?.kind==='glass'&&s.i!==0){
   const side=[1,-1,1,1,-1,1][s.i]
   return project(o.x+side*65,o.slot==='floor'?o.y+12:approach(o.x,p[2]).y+28)
  }
  if(o?.kind==='glass'&&s.i===0){
   if(o.slot==='floor')return project(o.x+Math.min(89,1690-o.x),o.y+12)
   return project(o.x+62,approach(o.x,p[2]).y+29)
  }
  if(o?.slot==='floor')return project(o.x,o.y)
  if(o?.id==='bottle')return project(s.things.cart.x,s.things.cart.y+75)
  if(o?.id==='cart')return project(o.x,o.y+75)
  return approach(p[1],p[2])
 }
 let movingCart=null
 function visibleCart(prop){
  if(!movingCart||prop[3]!=='wine')return prop
  const f=cl((now-movingCart.at)/.57,0,1)
  if(f===1){movingCart=null;return prop}
  return [lerp(movingCart.from,prop[0],f*f*(3-2*f)),...prop.slice(1)]
 }
 function syncHouse(){
  const all=s.things||{},r=s.room
  for(const id of ['curtain','canvas','drawer']){
   const o=all[id]
   if(!o)continue
   const k=o.r+id
   if(objects[k]!==undefined&&objects[k]!==o.open)fxTime=now
   objects[k]=o.open
  }
  const q=interiors[1],cart=all.cart
  if(!cart||r!==1)return
  if(q.prop[0]===cart.x){
   if(!movingCart)q.solid.splice(0,4,...cartLimits(cart.x,cart.y))
   return
  }
  const x=cart.x
  movingCart=cart.oldX===q.prop[0]&&now-arrival>.1?{from:q.prop[0],at:now}:null
  q.prop[0]=x;q.solid.splice(0,4,...cartLimits(x,cart.y))
  if(movingCart){
   const old=cartLimits(movingCart.from,cart.y)
   q.solid[0]=Math.min(old[0],q.solid[0]);q.solid[2]=Math.max(old[2],q.solid[2])
  }
  for(const a of players.values()){
   a.path=null
   if(!free(a.x,a.y))Object.assign(a,roomFor(a,a.x,a.y))
  }
  if(dest)dest={...dest,...project(dest.x,dest.y)}
 }
 function miniFurniture(ctx,u,v){
  const old=c
  try{
   c=ctx;c.save();c.translate(0,190)
   c.scale(1.73*(.48+.52*Math.abs(Math.cos(u))),1.73*(.88+.12*Math.cos(v)))
   const x=900-630*Math.sin(u)
   c.translate(-x,0)
   furnishing([x,0,106,'wine'])
  }finally{ctx.restore();c=old}
 }
 function paintObjects(r,all=s.things,t=clockAge()*1000,phase=s.p){
  if(!all)return
  // Ordinary stationery and the sealed papers share the same treatment.
  const records=[[],[['R',227,471],['V',1174,460]],[['B',575,505],['G',955,524]],[['P',1150,417],['N',330,388]],[['T',666,345],['L',1400,406]],[['A',901,448]],[['I',603,318],['C',1287,421]]]
  for(const [id,x,y] of records[r]||[]){
   if(id==='C'&&phase<3)continue
   c.save();c.translate(x,y);c.rotate(-.10)
   if(id==='T'){box(-19,-9,38,17,'#e9d2a0');for(let k=0;k<7;k++)box(-16+k*5,-6+k%2*3,2,6,'#482117')}
   else{box(-22,-5,45,12,'#2d1a14');box(-21,-6,43,11,'#eccb8b');line('M-20 -5L1 2L21 -5','#966138',1.4);oval(2,0,3,2,'#852931')}
   c.restore()
  }
  if(r===5&&all.drawer?.open&&all.drawer.outline&&!all.letter)box(650,489,85,16,'#d2b082')
  // From discovery onward the fallen host is below the desk on the rear plane.
  // The return route, culprit and any private writing stay out of this shot.
  if(r===6&&(phase>=3||phase===2&&all.casebook?.slot==='gone')){
   fallenHost(c)
  }
  if(r===6&&all.casebook?.slot==='gone'||r===6&&!all.casebook)box(1402,410,33,8,'#c09b6744')
  if(r===1&&all.cart?.oldX){
   for(const side of [-1,1]){
    c.save();c.globalAlpha=.48
    line('M'+(all.cart.oldX+side*86)+' 688H'+(all.cart.x+side*86),'#211722',3);c.restore()
   }
  }
  if(r===4&&all.curtain?.open&&all.pane4?.open){
   const k=12*Math.sin(t*.002)
   path('M1090 0Q1082 256 '+(1076+k)+' 410h36Q1116 234 1120 0Z','#651827','#33131d')
  }
  for(const o of loose(r,all)){
   if(o.slot==='drawer'&&!all.drawer?.open)continue
   if(o.slot==='floor')continue
   if(o.id==='wick'){
    const v={...o,wax:waxLeft(o,phase,t)}
    if(v.lit)glow(o.x,o.y-57,111,'#ffac3b87')
    else if(o.changed?.[0]===phase&&t-o.changed[1]<3900)line('M697 401q-18 -15 -2 -30t1 -30','#f6e6ce77',2.5)
    paintPiece(c,v,o.x,o.y-36,.26)
   }else if(o.id==='casebook'){
    path('M1405 416v-57h10v45h28v12Z','#a87a39','#30181a',2)
   }else if(o.kind==='keepsake'){
    paintPiece(c,o,o.x,o.y-14,.14,0,.78)
   }else if(o.kind==='glass'){
    shadow(o.x,o.y,26,6,.62)
    paintPiece(c,o,o.x,o.y-28,.21,0,.22)
   }else if(o.kind==='watch')paintPiece(c,o,o.x-10,o.y-16,.17,0,.88)
   else if(o.slot==='drawer')paintPiece(c,o,o.x,o.y+1,.34,0,1)
  }
  if(r===6&&all.jewelbox){
   box(477,412,74,24,'#5f2920');box(476,411,76,4,'#cb9350');box(510,416,8,8,'#ebbb6a')
   box(476,all.jewelbox.open?393:405,76,all.jewelbox.open?18:6,'#893b28')
  }
  const pane=all['pane'+r]
  if(pane?.open){
   const [x,y,w,h]=interiors[r].windows[0]
   c.save();c.translate(x,y)
   box(0,0,w*.53,h,'#0a1d2a8f');c.transform(1,-.18,0,1,0,0)
   box(0,0,w*.33,h,'#7499ae6e');c.strokeStyle='#261717';c.lineWidth=7;c.strokeRect(0,0,w*.33,h)
   line('M0 '+h*.54+'h'+w*.33,'#331e18',5);c.restore()
  }
 }
 function floorProps(r,items,all=s.things){
  for(const o of loose(r,all))if(o.slot==='floor')items.push({y:o.y-2,paint(){
   shadow(o.x,o.y,40,6,.48)
   const glass=o.kind==='glass'
   paintPiece(c,o,o.x,o.y-(glass?43:6),o.kind==='mark'?.78:.32,0,glass?.16:1.15)
  }})
  return items.sort((x,y)=>x.y-y.y)
 }
 async function touch(id,op='look',j){
  const o=s.things?.[id]
  if(!o){M.close();return toast('That item has moved.')}
  if(locked||passing||!hero)return
  if(op!=='look'&&M.open&&lens.active()?.id===id&&M.querySelector?.('#specimen')&&lens.active().revision!==o.revision){
   M.close();return toast('Its condition has changed. Take another look.')
  }
  if(op==='give'&&!neighbours().includes(j))return toast('Move closer before handing it over.')
  if(op==='roll'){
   const x=o.x===1390?1500:1390,b=cartLimits(x,o.y)
   if([...players.values()].some(a=>inside(a.x,a.y,b)))return toast('Someone is in the way. Stand in front of the cart.')
  }
  locked=true
  try{
   if(!await request({type:'place',r:s.room,x:hero.x,y:hero.y}))return
   if(!await request({type:'object',id,op,j,rev:o.revision}))return
   syncHouse()
   const after=s.things[id]
   if(op==='look'){
    const sample=o.kind==='wax'?{...o,wax:waxLeft(o,s.p,clockAge()*1000)}:o
    lens.observe(sample);lens.open(sample);return
   }
   const perform=id==='glass'&&(op==='take'||op==='sip')
   if(perform){
    const floor=o.slot==='floor'
    hero.service={kind:op,at:now,elapsed:0,duration:op==='sip'?3.65:1.93,before:{...o},revision:after.revision,
      size:(floor?.32:.21)*330/538,x:o.x-hero.x,y:o.y-hero.y,floor}
    hero.reach=0;hero.reaching=false;dest=null;control.clear()
    voiceUntil=now+hero.service.duration+.5
   }else if(id==='glass')hero.service=null
   const sound=op==='tear'?'tear':op==='spill'||op==='sip'?'pour':o.kind==='glass'?'glass':o.kind==='keys'?'keys':o.kind==='paper'?'paper':o.kind==='cloth'?'fabric':op==='roll'?'wheels':o.kind==='wood'?'drawer':'tick'
   if(!perform)houseSound.play(sound,.47,cl((hero.x-900)/920,-.8,.8))
   if(op==='toggle'&&['letter','watch','jewelbox'].includes(id)||op==='wipe'||op==='wick'){
    screenplay.record(s.i,'',({wipe:'The rim is clean.',wick:after.lit?'The candle is lit.':'The flame is out.'})[op]||(o.name+(after.open?' is open.':' is closed.')),{channel:'Observation'})
    lens.observe(after);lens.open(after);return
   }
   M.close();hero.reach=perform?0:now+.6
   if(op==='sip'&&!perform)hero.drinkUntil=now+1.85
   if(op==='show'||op==='remove')hero.handled=now+.82
   if(!perform){
    // Results that can be inspected immediately. No invented hand choreography.
    const state={take:'in hand',drop:'on the floor',give:'with '+names[j],hide:'in pocket',show:after?.slot==='worn'?'in view':'in hand',remove:'in pocket',return:'back in place',roll:'moved along the table',spill:'empty, with claret on the fabric',sip:'less wine in the bowl',tear:'in two pieces',toggle:after?.open?'open':'closed'}
    if(state[op])screenplay.record(s.i,'',o.name+' · '+state[op]+'.',{channel:'Observation'})
   }
   if(id==='curtain'&&after?.open){journal.add('Observation','A narrow stair rises behind the curtain.');toast('A narrow stair rises behind the curtain.');render()}
   if(id==='drawer'&&after?.open&&s.things.letter)toast('An ivory envelope lies in the drawer.')
   if(id==='canvas'&&after?.open)journal.add('Observation','Two sets of hooks, an inch apart.')
  }finally{locked=false}
 }
 // The solo simulation can cross a threshold between view refreshes.
 // Project gear only on actual actors in the scene.
 function seenKit(i){
  return local&&players.has(i)&&i!==s.i&&!s.humans.includes(i)&&s.p!==2?gear(i,local.things):gear(i)
 }
 function serving(a){
  const q=a.service
  if(!q)return false
  q.elapsed=now-q.at
  if(q.elapsed>q.duration||s.things.glass?.revision!==q.revision){a.service=null;return false}
  const sip=q.kind==='sip'
  if(!q.heard&&q.elapsed>=(sip?1.75:.9)){
   q.heard=true
   houseSound.play(sip?'pour':'glass',sip?.19:.37,cl((a.x-900)/920,-.8,.8))
   q.contact=true
  }
  return true
 }
 function kitMotion(a){
  a.gear=seenKit(a.i)
  const hand=a.gear.held
  if(a!==hero&&hand?.sipped&&hand.changed?.[0]===s.p&&a.lastSip!==hand.revision){
   const age=clockAge()-hand.changed[1]/1000
   a.lastSip=hand.revision
   if(age>=0&&age<3.65){
    a.service={kind:'sip',at:now-age,elapsed:age,duration:3.65,revision:hand.revision,before:a.lastHeld||{...hand,fill:hand.fill+18},heard:age>1.75}
   }else if(age>=0&&age<1.85)a.drinkUntil=now+1.85-age
  }
  if(a!==hero){
   // A remote reach requires an observed origin. Never reconstruct a handoff
   // from somebody else's pocket, from a reveal or from a room we just entered.
   const from=a.lastGlass
   if(!a.service&&hand?.id==='glass'&&!hand.sipped&&from&&hand.revision===from.revision+1&&
      ['surface','floor'].includes(from.slot)&&from.r===s.room&&hand.changed?.[0]===s.p){
    const age=clockAge()-hand.changed[1]/1000,floor=from.slot==='floor'
    if(age>=0&&age<1.93)a.service={kind:'take',at:now-age,elapsed:age,duration:1.93,before:from,
     revision:hand.revision,size:(floor?.32:.21)*330/538,x:from.x-a.x,y:from.y-a.y,floor,heard:age>.9}
   }
   a.lastGlass=inSight(a)?s.things.glass:null
   if(a.service)serving(a)
   a.lastHeld=hand
  }
  if(a.speaking&&speech?.text&&a.spokenCue!==speech){
   a.spokenCue=speech
   const focusWords=[null,/discretion|letter/i,/figures|account|pounds/i,/bridge|witness/i,/piano|ticket/i,/key|tea|door/i]
   if((!a.gear.hidden||[1,2,3].includes(a.i))&&focusWords[a.i]?.test(speech.text))ensemble.signal(a,'gesture',now,.4)
  }
  a.drinking=cl(Math.sin((a.drinkUntil-now)*pi/1.85),0,1)*(a.drinkUntil>now?1:0)||0
  a.writing=!a.i&&!a.gear.held&&!a.gear.hidden&&a.walk<.15&&(a.writeUntil>now||a.speaking&&/pencil|writ|page|notes|book/i.test(speech?.text||''))
  a.pauseMusic=a.i===4&&a.speaking&&/Vera/i.test(speech?.text||'')
  a.showScore=a.i===4&&(a.talk||s.room===4||a.speaking)
 }
 function handNote(){
  if(!visible()||passing||!hero||hero.i!==0||hero.walk>.2||gear(0).hidden||gear(0).held)return false
  hero.writeUntil=now+1.92
  houseSound.play('paper',.34)
  setTimeout(()=>houseSound.play('pen',.35),380)
  return true
 }
 // Only actual on-camera observations go into the private diary.
 const visibleHands=new Map()
 function witness(a){
  if(a===hero||!inSight(a))return
  const x=a.gear||seenKit(a.i),held=x.held
  const sig=[a.i,held?.id,x.hidden,x.stain,s.room,s.p].join('/')
  if(visibleHands.get(a.i)===sig)return
  visibleHands.set(a.i,sig)
  if((held||x.stain)&&!a.service){
   const obs=held?'carrying '+held.name.toLowerCase():'a red stain on clothing'
   screenplay.record(a.i,'',held?'Carries the '+held.name.toLowerCase()+'.':'A red stain is visible on the clothing.',{kit:x})
  }
 }
 function replayRoom(){
  replaying=false
  const log=s.end.ledger,n=historyAt,at=log[n]
  if(!at)return
  const all=historicalProps(),d=replayLocations()
  const r=portrait>=0?d[portrait]?.r||chosen:chosen
  const action=at[7]||at[0]===2?names[at[2]]+' · '+at[6]:parts[at[0]]
  const subject=d[portrait]?portrait:at[2]
  const effects=Object.values(all).filter(o=>o.owner===subject||o.r===r&&o.slot!=='gone'&&(o.slot!=='drawer'||all.drawer.open))
  pop(when(at[0],at[1])+'   /   '+rooms[r],'<h2>'+esc(action)+'</h2><canvas id="reconstruction" width="1440" height="720" style="width:100%;height:auto"></canvas><div class="actions">'+btn('history:prev','Earlier','small')+btn('history:map','Map','small')+btn('history:next','Later','small')+'</div><p>'+names[subject]+' · '+effects.filter(o=>o.owner===subject).map(o=>o.name+' ('+o.slot+')').join(' · ')+'</p><p class="dim">'+effects.filter(o=>o.r===r).map(o=>o.name+(o.open?' (open)':o.lit?' (lit)':'')).join(' · ')+'</p>')
  const canvas=el('reconstruction'),im=load(r)
  const paint=()=>{
   if(!M.open||!el('reconstruction')||el('reconstruction')!==canvas)return
   const saved=c,oldPlate=plate,oldObj=objects,oldFx=fxTime
   try{
    c=canvas.getContext('2d');c.setTransform(.8,0,0,.8,0,0);c.drawImage(im,0,0,1800,900)
    plate=im;objects={'4curtain':all.curtain.open,'5drawer':all.drawer.open,'7canvas':all.canvas.open};fxTime=now-1
    practicals(r)
    const {horizon,prop}=interiors[r],furniture=r===1?[all.cart.x,...prop.slice(1)]:prop
    const stack=floorProps(r,[{y:furniture[1],paint:()=>furnishing(furniture)},{y:interiors[r].rear,paint:()=>paintObjects(r,all,at[1],at[0])}],all)
    for(const pos of Object.values(d).filter(a=>a.r===r)){
     stack.push({y:pos.y,paint(){
      const a=newActor(pos.i,pos.x,pos.y,pos.x<900?1:-1)
      a.h=sizes[a.i]*cl(.20+.80*(a.y-horizon)/(712-horizon),.41,1.28);a.gear=gear(a.i,all);a.sole=null
      const scale=a.h/heights[a.i]
      shadow(a.x,a.y,86,17,.71);c.save();c.translate(a.x,a.y);c.scale(scale,scale)
      if(a.i)ensemble.render(c,a,now)
      else worldInez(c,now,0,false,0,0,a)
      c.restore()
     }})
    }
    for(const x of stack.sort((a,b)=>a.y-b.y))x.paint()
    if(at[0]===2)box(0,0,1800,900,'#070e25ba')
   }finally{c=saved;plate=oldPlate;objects=oldObj;fxTime=oldFx}
  }
  if(im.naturalWidth)paint();else im.addEventListener?.('load',paint,{once:true})
 }
 function historyAction(v){
  const n=historyAt,log=s.end.ledger
  if(v==='map'){mapRoom();seekHistory(n);return}
  if(v!=='open'){
   const step=v==='prev'?-1:1
   let k=n+step
   while(log[k]&&!log[k][7]&&log[k][6]==='walk')k+=step
   if(!log[k])return
   historyAt=k;chosen=log[k][3];portrait=log[k][2]
  }
  replayRoom()
 }
