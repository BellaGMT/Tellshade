 let trip=[],goalGuest=null,passing=null,atLatch=0,hearUntil=0,echoID='',lastSample=0,lastPoint=null,pose='',seatGoal=0
 let objects={},fxTime=0
 function stopTrip(){
  trip=[];goalGuest=null;atLatch=0
  if(el('trip'))el('trip').hidden=true
 }
 function startTrip(r,point){
  if(!visible()||!world.touring||locked||passing)return
  if(cut)skipCut()
  stand();control.clear();keysActive=false;wave=1
  trip=pathTo(r).slice(1);goalGuest=point
  nextLeg()
 }
 function nextLeg(){
  if(!trip.length){
   const last=goalGuest;stopTrip()
   if(last)navigate(last.x,last.y)
   return
  }
  approachDoor(trip[0])
 }
 function approachDoor(r){
  const side=edgeSide(s.room,r)
  if(!walkLinks(s.room,s.pass).includes(r))return
  stand()
  const [x,y]=gate(s.room,r);navigate(x,y,'latch:'+r)
 }
 function knock(dir){
  for(let i=0;i<3;i++)setTimeout(()=>{if(s&&page==='playing')houseSound.play('knock',.62-i*.067,dir*.78)},185*i)
 }
 function corridor(){
  if(!hero||!visible()||s.p===2)return
  if(local&&[1,3,5].includes(s.p))for(const a of players.values()){
   if(a!==hero&&a.x>=0&&a.x<=W&&a.walk>.18&&(!a.traced||now-a.traced>.75)){
    a.traced=now;stamp(local,a.i,s.room,[a.x,a.y])
   }
  }
  const e=s.echo
  if(e&&e[0]!==echoID&&Math.abs(Date.now()+offset-e[0])<3800){
   echoID=e[0]
   if(e[3]==='knock'){knock(e[2]);toast('A knock at the '+(e[2]<0?'left':'right')+' door.')}
   else if(e[3]==='shut'||e[3]==='slam')houseSound.play('door',e[3]==='slam'?.86:.22,e[2]*.7)
   else distant(e[2],e[4]??0,e[5]||3)
  }
 }
 function distant(side,i,duration){
  const here=s.room,player=key,step=[403,466,372,441,413,491][i]
  for(let j=0;j<Math.floor(duration*850/step);j++)setTimeout(()=>{
   if(key===player&&s?.room===here&&visible()&&s.p!==2)houseSound.foot(i,j%2?1:-1,'wood',Math.min(.15,.026+j*.016),side*.88,.63)
  },step*j)
 }
 let panelVersion=0
 function doorPanel(r,text='',peek=false){
  panelVersion++
  const side=edgeSide(s.room,r)
  atLatch=r
  const special=crossed(s.room,r),port=s.portals?.[r]||{},blocked=s.threshold?.r===r&&s.threshold.blocked
  const state=port.locked?'The bolt is drawn.':port.open?'The door stands open.':port.ajar?'The door is ajar.':'The door is closed.'
  const photo=peek?'<div class="keyhole" style="background-image:url('+artwork(r)+')"><canvas width="400" height="400" id="glimpse"></canvas></div>':''
  pop(rooms[s.room]+'   /   '+passageName(s.room,r),'<h2>'+rooms[r]+'</h2>'+photo+'<p>'+esc(text||(special?'The steps turn out of sight.':state))+'</p><div class="actions">'+
   (port.locked?'':btn('latch:'+(blocked?'force':'open')+':'+r,special?'Take stairs':blocked?'Enter without knocking':port.open?'Enter':'Open & enter','primary'))+
   (special?'':(port.locked?'':btn('latch:'+((port.ajar||port.open)?'close':'ajar')+':'+r,port.ajar||port.open?'Close':'Leave ajar'))+((privateDoor(s.room)||port.inside)?btn('latch:'+(port.locked?'unlock':'lock')+':'+r,port.locked?'Unbolt':'Bolt briefly'):''))+btn('latch:listen:'+r,'Listen')+btn('latch:knock:'+r,'Knock')+btn('latch:peek:'+r,'Peek')+btn('cancelTrip','Step back','plain')+'</div>')
 }
 async function operate(act,r){
  if(!visible()||passing||locked||r!==atLatch||!walkLinks(s.room,s.pass).includes(r))return
  const from=s.room,dir=edgeSide(from,r),p=s.p
  if(!atGate([hero.x,hero.y],from,r)){M.close();approachDoor(r);return}
  locked=true
  try{
   if(!await request({type:'place',r:from,x:hero.x,y:hero.y}))return stopTrip()
   if(!await request({type:'threshold',act,r})||s.room!==from||p!==s.p)return stopTrip()
   const q=s.threshold
   if(q?.r!==r)return stopTrip()
   if(act==='knock'){
    knock(dir)
    if(q.answered){
     await new Promise(done=>setTimeout(done,585))
     if(!M.open||s.room!==from)return
     houseSound.say(q.actor,q.text,.52,{pan:dir*.56,filter:1400})
     screenplay.record(-1,q.text,'',{voice:q.actor,channel:'Overheard'})
    }
    doorPanel(r,q.answered?'A voice answers, “'+q.text+'”':'The sound dies away. No answer.')
    if(q.answered&&(q.actor===2||q.actor===5)&&q.text===exchanges.knock[q.actor]){
     const turn=panelVersion
     const checkDoor=async()=>{
      if(!M.open||s.room!==from||turn!==panelVersion||Date.now()+offset-q.time>16400)return
      await request({type:'poll'})
      if(!M.open||s.room!==from||turn!==panelVersion)return
      if(s.portals?.[r]?.open){houseSound.play('door',.37,dir*.62);doorPanel(r,'The handle turns from the other side.')}
      else setTimeout(checkDoor,1000)
     }
     distant(dir,q.actor,3);setTimeout(checkDoor,1800)
    }
    return
   }
   if(['ajar','close','lock','unlock'].includes(act)){houseSound.play('door',.38,dir*.64);return doorPanel(r)}
   if(act==='listen'){
    if(q.excerpt){
     houseSound.say(q.actor,q.excerpt,.44,{pan:dir*.56,filter:1250})
     screenplay.record(-1,q.excerpt,'',{voice:q.actor,channel:'Overheard',tag:'exchange'+q.turn})
     return doorPanel(r,'“'+q.excerpt+'”')
    }
    if(q.rustle){houseSound.play('paper',.32,dir*.8);return doorPanel(r,'A faint rustle, then silence.')}
    return doorPanel(r,'Only the draught under the door.')
   }
   if(act==='peek'){
    if(!q.glance)return doorPanel(r,'No one crosses the narrow gap.',true)
    const [i,x,y]=q.glance
    rememberAt(i,r,x,y,'Seen through a gap in the door.');storeKV(key+'-sight',recollections)
    doorPanel(r,'You catch a glimpse of '+roles[i][0]+'.',true);drawHead('glimpse',i);return
   }
   if(q.locked||q.blocked)return doorPanel(r,q.locked?'The bolt holds.':'A private room. Do you knock?')
   M.close();atLatch=0;control.clear();dest=null;wave=1;houseSound.stopSpeech()
   beginCrossing(from,r,dir)
   houseSound.play('door',.55,dir*.76)
  }finally{locked=false}
 }
 const hinges={}
 function hinge(r,goal){
  const id=doorKey(s.room,r),prev=hinges[id]||{v:goal,t:now}
  const v=lerp(prev.v,goal,1-Math.exp(-9*Math.max(0,now-prev.t)))
  hinges[id]={v,t:now};return v
 }
 function doorArt(){
  if(!hero)return
  for(const r of walkLinks(s.room,s.pass)){
   const [x,y,wall]=gate(s.room,r)
   const dir=edgeSide(s.room,r)
   if(wall==='south'){
    c.save();c.translate(x,843)
    path('M-171 5H171L165 -20H-165Z','#684228','#200f13',4)
    line('M-167 -17H167M-170 2H170','#dbac61',3)
    for(const k of [-1,1]){
     box(k*168-13,-44,26,66,'#341e19');box(k*168-10,-41,7,56,'#945124')
     oval(k*168,-47,15,12,'#9f6029');oval(k*168-3,-51,8,4,'#edc174')
    }
    c.restore();continue
   }
   if(wall!=='east'&&wall!=='west')continue
   const q=passing?.r===r?passing:null,coming=now-arrival<1.45&&enteredFrom===r
   const guestAtDoor=[...players.values()].some(a=>a!==hero&&Math.abs(a.x-(dir<0?0:W))<175&&(a.walk>.1||a.outSince))
   const open=hinge(r,q?cl((now-q.begin)/.39,0,1):s.portals?.[r]?.open||guestAtDoor?.95:s.portals?.[r]?.ajar?.24:coming?cl((1.45-now+arrival)/.57,0,1):0)
   const scale=cl(1-Math.abs(hero.x-(dir<0?0:W))/650,.19,1)
   c.save();c.translate(dir<0?0:W,y+12);c.scale(-dir,1)
   const w=33+scale*66
   c.fillStyle='#0a0e12';c.fillRect(0,-541,w,548)
   c.save();c.translate(w,0);c.scale(-1,1)
   path('M0 5V-564L-16 -576V-1Z','#4b2a19','#130e13',4)
   line('M-7 -566V0','#966039',3)
   c.restore()
   c.save();c.transform(1-open*.9,-open*.38,0,1,0,0)
   box(0,-541,w,543,grad(-500,0,'#32191b','#63331a'))
   for(const top of [-513,-263]){box(6,top,w-11,210,'#2e1615');box(9,top+5,w-17,202,'#492619');line('M9 '+(top+207)+'h'+(w-18),'#a76935',3)}
   oval(w-11,-286,8,10,'#d49948')
   c.restore();c.restore()
  }
 }
 // Rounded personal space in perspective, with foot-sized collision checks.
 const bodyRadius=a=>[46,42,42,62,43,57][a.i]*perspective(a.y)
 function separation(a,b){return (bodyRadius(a)+bodyRadius(b))*.94}
 function clearOfPeople(a,x,y){
  for(const u of players.values())if(u!==a){
   const d=Math.hypot(x-u.x,(y-u.y)*2.38)
   if(d<separation(a,u)&&d<Math.hypot(a.x-u.x,(a.y-u.y)*2.38)-.0001)return false
  }
  return true
 }
 function roomFor(a,x,y){
  if(free(x,y)&&clearOfPeople(a,x,y))return {x,y}
  for(let d=28;d<620;d+=24)for(let k=0;k<16;k++){
   const f=k*pi/8,u=x+Math.sin(f)*d,v=y+Math.cos(f)*d*.53
   if(u>80&&u<1720&&free(u,v)&&clearOfPeople(a,u,v))return {x:u,y:v}
  }
  return project(x,y)
 }
 function sidestep(a,goal){
  if(a.detour>now&&personalLane(a,goal))return goal
  if(a.bypass&&now<a.bypass.until&&goal!==a&&!(a===hero&&keysActive)){
   const w=a.bypass
   if(Math.hypot(a.x-w.x,(a.y-w.y)*2.38)>9&&clearPath(a,w))return w
  }
  a.bypass=null
  if(goal===a||a===hero&&keysActive)return goal
  const dx=goal.x-a.x,dy=(goal.y-a.y)*2.38,d=Math.hypot(dx,dy)
  if(d<1)return goal
  let best=null,near=Infinity
  for(const u of players.values())if(u!==a){
   const ux=u.x-a.x,uy=(u.y-a.y)*2.38,R=separation(a,u)+9
   const along=(ux*dx+uy*dy)/d,across=(uy*dx-ux*dy)/d
   if(along<0||along>Math.min(d+R,2.15*R)||Math.abs(across)>R||along>near)continue
   if(Math.hypot(goal.x-u.x,(goal.y-u.y)*2.38)<R){
    if(d<R*1.65&&a.path?.length===1)return a
   }
   // On narrow runs, let the player take the outer lane and keep
   // the other walker on the furniture side until their shoulders pass.
   if((s.room===1||s.room===3)&&a.y>701&&Math.abs(dx)>.78*d&&along>0&&along<R*1.94&&a===hero){
    const forward=Math.sign(dx),off=(R+8)/2.38
    for(const side of [1,-1]){
     const v=u.y+side*off
     const bend={x:a.x,y:v},past={x:u.x+forward*(R+26),y:v}
     if(!free(bend.x,v)||!free(past.x,v)||!clearPath(a,bend)||!clearPath(bend,past)||!clearOfPeople(a,bend.x,v))continue
     if(Math.abs(v-a.y)>5){
      a.bypass={...bend,until:now+1.1}
      return a.bypass
     }
     a.bypass={...past,until:now+1.68}
     return a.bypass
    }
   }
   if(a!==hero&&u===hero&&hero.bypass&&Math.abs(hero.bypass.y-a.y)>36)continue
   for(const sign of across>0?[-1,1]:[1,-1]){
    const w={x:u.x-sign*dy*(R+18)/d-dx*R*.32/d,y:u.y+(sign*dx*(R+18)/d-dy*R*.32/d)/2.38}
    if(free(w.x,w.y)&&clearPath(a,w)&&clearOfPeople(a,w.x,w.y)){near=along;best=w;break}
   }
  }
  return best||goal
 }
 function moveFeet(a,nx,ny){
  const swept=(x,y)=>free(x,y)&&clearPath(a,{x,y})&&clearOfPeople(a,x,y)
  if(swept(nx,ny)){a.x=nx;a.y=ny;return}
  if(swept(nx,a.y))a.x=nx
  if(swept(a.x,ny))a.y=ny
 }
 function stand(){seatGoal=0}
 function useProp(id){
  const r=s.room
  if(id==='seat'){if(seatGoal)stand();else reserve();return true}
  if(s.things?.[id]){
   touch(id,['drawer','curtain','canvas'].includes(id)||id.startsWith('pane')?'toggle':'look')
   return true
  }
  return false
 }
 function farDoors(r){
  for(const to of doors[r]){
   const [x,y,wall]=gate(r,to)
   if(wall!=='north')continue
   const k=s.portals?.[to]?.open?1:s.portals?.[to]?.ajar?.24:passing?.r===to?smooth01((now-passing.begin)/.49):enteredFrom===to?smooth01((1.42-now+arrival)/.67):0
   c.save();c.translate(x,y-(r===4?74:88));c.scale(r===4?.76:.91,r===4?.76:.91)
   shadow(0,1,151,16,.67)
   box(-134,-564,268,565,'#170f14')
   for(const sign of [-1,1]){
    const u=sign*120
    box(u-13,-555,27,555,'#542914');box(u-10,-553,5,553,'#b67532')
    box(u-19,-62,38,63,'#3e1e14');box(u-18,-58,36,5,'#ba7737')
   }
   box(-145,-576,290,29,'#3a1b12');box(-145,-573,290,5,'#c7893d');box(-137,-553,274,3,'#e2ab56')
   c.save();c.translate(-104,0);c.transform(1-k*.85,-k*.23,0,1,0,0)
   box(0,-544,208,544,grad(-544,0,'#743a1d','#381c16'))
   for(const by of [-519,-247]){
    box(19,by,170,221,'#28151a');box(25,by+6,158,209,'#92522a')
    box(32,by+13,144,195,grad(by,by+196,'#412015','#783c1a'))
    line('M35 '+(by+210)+'h144v-193','#bd7c3c',3)
   }
   oval(187,-268,11,12,'#d19349');oval(185,-272,6,4,'#ffe598');c.restore();c.restore()
  }
 }
 function practicals(r){
  farDoors(r)
  const progress=cl((now-fxTime)*2.4,0,1)
  const motion=id=>objects[r+id]===undefined?0:objects[r+id]?progress:1-progress
  if(r===5){
   const k=motion('drawer')
   if(k>0){
    c.save();c.translate(691,492)
    path('M-59 -13H59L'+(59+13*k)+' '+(37*k)+'H'+(-59-13*k)+'Z','#37191b','#170d0d')
    if(k>.45)box(-45,-7,80,25*k,'#4a281b')
    c.translate(0,37*k);box(-62,-11,124,37,'#542415');box(-58,-7,116,29,'#773919')
    line('M-14 1Q0 17 14 1','#e7ad59',4);c.restore()
   }
  }
  if(r===7){
   const v=motion('canvas')
   if(v>0){box(1524,44,171,235,'#3f251b');line('M1594 55h12M1594 70h12','#cca260',4);c.save();c.translate(1524,50);c.rotate(-.21*v);c.drawImage(plate,1524,44,171,235,0,0,171,235);c.restore()}
  }
  if(r===4){
   const v=motion('curtain')
   if(v>0){
    c.save();c.translate(1160,0);c.scale(v,1)
    box(-10,0,93,405,'#16121a');for(let j=0;j<7;j++)box(-10+8*j,374-27*j,94-8*j,9,'#673e25')
    path('M-90 0H15Q-52 122 -38 289L-27 410H-89Q-67 252 -90 0Z','#671928','#220d14',4)
    line('M-68 0Q-43 98 -70 394M-34 0Q-67 154 -50 376','#b94531',4);c.restore()
   }
  }
 }
