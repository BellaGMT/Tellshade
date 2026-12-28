 // A passage begins and ends at paired gates. Progress is measured in
 // strides, so a foot can remain anchored when the camera or speed changes.
 const smooth01=x=>(x=cl(x,0,1),x*x*(3-2*x))
 const passageName=(u,v)=>({
  14:'South corridor',15:'South corridor',24:'West passage',35:'East passage',
  26:'North corridor',36:'North corridor',27:'West staircase',59:'East staircase',
  47:'Service stair',78:'Glass corridor',89:'Glass corridor'
 })[doorKey(u,v)]
 function beginCrossing(from,r,dir){
  const stairs=crossed(from,r),up=from<7
  const wall=gate(from,r)[2],span=stairs?62:82
  const face=stairs?(doorKey(from,r)===59?-1:1)*(up?1:-1):wall==='north'?1:wall==='south'?-1:dir
  const a=newActor(hero.i,hero.x,hero.y,face)
  a.h=sizes[a.i]*.92;a.rot=face*pi/2;a.gaze=face*.68;a.sole=null;a.transit=true
  passing={from,r,dir,stairs,up,wall,face,span,steps:stairs?16:10,begin:now,done:false,
   a,beat:0,held:false,sign:1,impact:0,active:false,channel:doorKey(from,r)}
  load(stairs?13:12)
  hero.reaching=!stairs;hero.path=null;hero.vx=hero.vy=0
  hover=null;wasVisible.clear();storeKV(key+'-sight',recollections)
 }
 function crossingHold(){
  if(!passing?.active||passing.done)return
  passing.held=!passing.held
 }
 function reverseCrossing(){
  const q=passing
  if(!q?.active||q.done)return
  stopTrip();q.sign*=-1;q.held=false
 }
 // Following the tread centers keeps the feet in register in both directions.
 const riseAt=(q,t)=>q.stairs?cl((q.up?t:q.steps-t)-1,0,14)*32:0
 function strideOnFlight(q){
  const {a,beat:t,span,face,stairs}=q
  const step=Math.floor(t),u=t-step
  const root=t-.5,base=stairs?1110:742
  const track=stairs?16:10
  a.x=900+face*(root-track/2)*span
  a.y=base-riseAt(q,root)+(stairs?4.6*Math.cos(2*pi*u-.9):0)
  a.phase=pi*t
  a.stride={}
  for(const j of [1,-1]){
   const planted=(step%2===0)===(j===1)
   const from=planted?step:step-1,to=planted?step:step+1
   const g=smooth01((u-.08)/.84)
   const h1=riseAt(q,from),h2=riseAt(q,to)
   const lift=planted?0:Math.sin(pi*u)**2*(stairs?24:17)
   const y=base-lerp(h1,h2,planted?0:h2>h1?smooth01(u/.74):smooth01((u-.25)/.75))
   const x=900+face*(lerp(from,to,g)-track/2)*span
   const scale=a.h/heights[a.i]
   a.stride[j]={x:(x-a.x)/scale,y:(y-a.y)/scale-j*face*3,lift:lift/scale,
     tilt:planted?0:face*(.25*Math.sin(2*pi*u)+(!q.up&&stairs?.095:0)*Math.sin(pi*u)),swing:lift/25}
  }
 }
 function passDoor(dt){
  const q=passing
  if(q.done)return
  const start=now-q.begin
  if(start<.64){
   const heading=q.wall==='north'?pi:q.wall==='south'?0:q.dir*pi/2
   controlStep(hero,hero,dt,202,1,heading)
   hero.reaching=!q.stairs&&start<.41
   return
  }
  q.active=true
  const a=q.a
  const goal=q.sign*q.face*pi/2,angle=Math.atan2(Math.sin(goal-a.rot),Math.cos(goal-a.rot))
  a.spin=cl(angle*10,-7,7);a.rot+=a.spin*dt
  const waiting=q.held||Math.abs(angle)>.28
  const pace=[2.49,2.1,2.68,2.18,2.35,1.99][a.i]*(q.stairs?.93:1.16)
  a.walk=lerp(a.walk,waiting?0:.97,1-Math.exp(-dt*12))
  const old=q.beat
  if(!waiting)q.beat=cl(q.beat+dt*q.sign*pace*(.79+.21*a.walk),0,q.steps)
  strideOnFlight(q)
  if(Math.floor(old)!==Math.floor(q.beat)&&!M.open){
   const side=Math.floor(q.beat)%2===0?1:-1
   houseSound.foot(a.i,side,q.stairs?'wood':q.channel===78||q.channel===89?'tile':'carpet',q.stairs?.45:.37,cl((a.x-900)/1200,-.55,.55),q.stairs?.92:.81)
  }
  if(q.sign<0&&q.beat<=0){
   q.done=true
   request({type:'threshold',act:'wait',r:q.r}).finally(()=>{
    if(passing!==q)return
    endCrossingUI();passing=null;hero.reaching=false;control.clear();voiceUntil=now+2
   })
   return
  }
  if(q.beat<q.steps)return
  q.done=true;control.clear()
  if(trip[0]===q.r)trip.shift()
  request({type:'move',r:q.r}).then(ok=>{
   if(!ok&&passing===q){
    endCrossingUI();passing=null;stopTrip();toast('The door stayed shut. Try it again.')
   }
  })
 }
 function endCrossingUI(){A.classList.remove('crossing');if(s&&el('houseRoom'))el('houseRoom').textContent=rooms[s.room]}
 function rail(q){
  const slope=q.face*(q.up?1:-1)
  c.save();c.translate(900,1110);c.scale(slope,1)
  // The outer banister sits on the camera side, clear of the riser edges.
  for(let k=0;k<=14;k++){
   const x=(k-7)*62,y=-k*32+46
   c.save();c.translate(x,y)
   if(k%7===0){
    box(-13,-191,26,198,'#1e1012');box(-10,-189,19,185,'#74361a')
    box(-8,-176,4,158,'#bb7238')
    for(const z of [-190,-173,-17,-1]){box(-16,z,32,8,'#341715');box(-16,z,32,2,'#c88845')}
    oval(0,-205,16,16,'#281518');oval(0,-205,13,14,'#986032');oval(-3,-210,7,5,'#f8c66d')
   }else{
    box(-4,-168,8,170,'#231211');box(-2,-154,3,141,'#bc7739')
    for(const z of [-125,-36]){oval(0,z,7,13,'#34171a');oval(-2,z,2.5,8,'#ba7841')}
   }
   c.restore()
  }
  for(const [h,w,color] of [[46,19,'#281411'],[42,4,'#c07434'],[-119,18,'#211116'],[-123,9,'#834220'],[-128,3,'#f2b750']])
   line('M-443 '+(h+4)+'l886 -457',color,w)
  c.restore()
 }
 function stairPaint(q){
  const slope=q.face*(q.up?1:-1)
  c.save();c.translate(900,1110);c.scale(slope,1)
  for(let k=0;k<=14;k++){
   const left=k===0?-1350:(k-7)*62-31,right=k===14?1350:(k-7)*62+31
   const y=-32*k
   box(left,y+38,right-left+1,875,grad(y+38,y+258,'#482416','#130e14'))
   box(left+4,y+73,right-left-8,789,'#241417')
   box(left+6,y+76,right-left-12,620,'#351b16')
   box(left,y-49,right-left+1,89,grad(y-49,y+40,'#6f371d','#d08a47'))
   box(left,y-30,right-left+1,51,grad(y-30,y+19,'#4f1321','#922e2e'))
   for(const dy of [-28,-23,13,18])box(left,y+dy,right-left,2,'#e2ab52')
   if(k>0){
    box(left-4,y-49,5,89,'#31181b')
    box(left-3,y-49,2,89,'#edb667')
   }
   for(const [dy,h,col] of [[34,8,'#462013'],[34,2,'#f3be6c'],[42,6,'#1b1015']])box(left-3,y+dy,right-left+4,h,col)
  }
  c.restore()
 }
 function drawCrossing(w,h,px){
  const q=passing,{a,stairs,steps,channel}=q,t=q.beat/steps
  A.classList.add('crossing')
  el('houseRoom').textContent=passageName(q.from,q.r)
  el('houseTime').textContent=rooms[q.sign>0?q.from:q.r]+'  →  '+rooms[q.sign>0?q.r:q.from]
  el('pauseWalk').textContent=q.held?'Continue':'Pause'
  const glass=channel===78||channel===89
  const im=load(stairs?13:glass?8:12)
  const scale=Math.min(h/(stairs?760:810),w/545)
  const width=w/scale,height=h/scale
  const cx=lerp(900,a.x,cl(1.55-width/1830,.14,1)),cy=stairs?1110-riseAt(q,q.beat-.5)-188:525
  c.save();c.translate(w/2,h/2);c.scale(scale,scale);c.translate(-cx,-cy)
  const wallW=stairs?2460:2320,wallH=stairs?1250:900,bx=900-wallW/2
  box(cx-width/2,cy-height/2,width,height,'#130e13')
  if(im?.naturalWidth){
   if(!stairs&&[24,35].includes(channel)){
    c.save();c.translate(1800,0);c.scale(-1,1);c.drawImage(im,bx-313,0,wallW+626,wallH);c.restore()
   }else c.drawImage(im,bx,0,wallW,wallH)

  }
  if(channel===47)box(bx,0,wallW,wallH,'#050e21a9')
  else box(bx,0,wallW,wallH,glass?'#0e466640':channel===36||channel===26?'#0d23445c':'#190e212c')
  if(!stairs){
   for(let center of glass||[24,35].includes(channel)?[900]:[900-870,900,900+870]){
    c.save();c.beginPath();c.rect(center-115,105,230,371);c.clip()
    for(let k=0;k<48;k++){
     const x=center-116+k*71%248,y=91+(k*157+now*373)%400
     line('M'+x+' '+y+'l-3 19','#c5e4ff56',1.5)
    }
    c.restore()
   }
   if(!glass)for(let x of [430,1336])glow(x,177,260,'#ff921c33')
  }else stairPaint(q)
  houseSound.location(q.from,stairs?.13:.22+.32*Math.exp(-(((a.x-900)/192)**2)),cl((900-a.x)/700,-.65,.65))
  for(const other of s.social?.passengers||[]){
   const u=(clockAge()-other.start)/(other.end-other.start)
   if(u<0||u>=1)continue
   const dir=other.from===q.from?q.face:-q.face
   const v=(q.walkers??={})[other.i]??=newActor(other.i,0,0,dir)
   Object.assign(v,{transit:true,sole:null,walk:1,rot:dir*pi/2,h:sizes[v.i]*.82,gaze:dir*.7})
   strideOnFlight({...q,a:v,beat:q.steps*u,up:other.from<7,face:dir})
   const sc=v.h/heights[v.i]
   v.y-=stairs?12:52
   const foot=Math.floor(q.steps*u)
   if(v.lastImpact!==foot){v.lastImpact=foot;houseSound.foot(v.i,foot%2?1:-1,'wood',.12,cl((v.x-a.x)/620,-.9,.9),.72)}
   shadow(v.x,v.y,66,9,.43)
   c.save();c.translate(v.x,v.y);c.scale(sc,sc);c.lineJoin=c.lineCap='round';kitMotion(v);v.gear=gear(v.i)
   if(v.i)ensemble.render(c,v,now)
   else worldInez(c,now,0,false,v.gaze,0,v)
   c.restore()
  }
  const f=a.h/heights[a.i]
  for(let j of [-1,1]){
   const k=a.stride[j]
   shadow(a.x+k.x*f,a.y+k.y*f,35,7,.81/(1+k.lift*.16))
  }
  c.save();c.translate(a.x,a.y);c.scale(f,f);c.lineJoin=c.lineCap='round'
  kitMotion(a)
  a.gear=gear(a.i)
  if(a.i)ensemble.render(c,a,now)
  else worldInez(c,now,0,false,a.gaze,stairs?(q.up?-.25:.37):0,a)
  c.restore()
  if(stairs)rail(q)
  else{
   // Foreground jambs mark the ends of the gallery.
   for(const x of [302,1498]){
    box(x-25,-21,50,875,'#1b1014');box(x-21,-12,42,839,'#492719')
    box(x-20,0,5,813,'#936336');box(x+13,0,4,813,'#ae763b')
    for(let y of [34,94,713,748,812]){
     box(x-34,y,68,17,'#241316');box(x-32,y+1,64,5,'#a56e38')
    }
    for(const y of [137,324,510])path('M'+x+' '+y+'l9 67 -9 67 -9 -67Z','#2a1518','#8e5322',2)
    shadow(x,853,85,14,.73)
   }
  }
  for(let i=0;i<66;i++)oval((i*127.19+now*4)%1900,100+(i*49.3+Math.cos(now+i)*24)%990,1.32,1.32,'#fcd58b67')
  c.restore()
  const edge=c.createLinearGradient(0,0,w,0)
  for(const [x,k] of [[0,'#070914cc'],[.16,'#090d1600'],[.84,'#090d1600'],[1,'#070914cc']])edge.addColorStop(x,k)
  box(0,0,w,h,edge)
  box(0,0,w,h,'rgba(7,9,14,'+(1-smooth01(Math.min(t,1-t)*steps*1.72))+')')
 }
