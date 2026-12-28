const world=(()=>{
 const W=1800,H=900,pi=Math.PI,cl=(x,a,b)=>Math.max(a,Math.min(x,b)),lerp=(a,b,t)=>a+(b-a)*t
 const heights=[552,...ensemble.profiles.slice(1).map(p=>p.H)],sizes=sizeAtMark,speed=[305,128,139,169,157,119]
 const control=new Set(),images=[],players=new Map()
 let scene='',cv,c,plate,now=0,prev=0,clock=0,offset=0,hero,dest,hover,arrival=0,cam=900,screen,keysActive=false,lastSync=0,version='',tabMode=false,guideTime=0,roaming=true,locked=false,overhear=null,selected='',watching=false,lastLog='',track=null,foot=0
 const visible=()=>page==='playing'&&!!s&&roaming&&!tabMode&&[1,3,4,5,6].includes(s.p)
 const line=(p,k,w=2)=>{c.strokeStyle=k;c.lineWidth=w;c.stroke(new Path2D(p))}
 const path=(p,f,k,w=3)=>{const a=new Path2D(p);if(f){c.fillStyle=f;c.fill(a)}if(k){c.strokeStyle=k;c.lineWidth=w;c.stroke(a)}}
 const box=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x,y,w,h)}
 function oval(x,y,w,h,k){c.fillStyle=k;c.beginPath();c.ellipse(x,y,w,h,0,0,2*pi);c.fill()}
 function glow(x,y,d,col){let g=c.createRadialGradient(x,y,1,x,y,d);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');box(x-d,y-d,d*2,d*2,g)}
 function grad(y,z,a,b){let g=c.createLinearGradient(0,y,0,z);g.addColorStop(0,a);g.addColorStop(1,b);return g}
 function load(r){
  if(!images[r]){let q=images[r]=new Image();q.onload=()=>{if(s?.room===r)plate=null};q.src=offline?backgrounds[r]:r+'.jpg'}
  return images[r]
 }
 /*INTERIOR*/
 const furniture={canvas:'Examine painting',curtain:'Move curtain',seat:'Sit on velvet bench',drawer:'Open or close drawer',R:'Sideboard',V:'Place setting',B:'Brass urn',G:'Console table',P:'Serving counter',N:'China shelf',T:'Piano keys',L:'Velvet sofa',A:'Writing desk',diagram:'Filing rack',I:'Bookshelves',C:'Bell table',bell:'Desk bell',
 roses:'Roses',glass:'Crystal glasses',fire:'Fireplace',landscape:'Landscape',bench:'Upholstered bench',window:'Window',fruit:'Fruit bowl',pot:'Copper pans',keys:'Key rack',piano:'Piano lid',lamp:'Reading lamp',cabinet:'Filing cabinet',letters:'Correspondence',phone:'Telephone',chair:'Armchair',door:'Oak door'}
 const detail={
 roses:['A white card peeks out of the stems. “To V. For the train.” The florist charged for a dozen. There are eleven.'],
 glass:['Seven glasses. A faint red crescent on one rim.','Six glasses. A damp circle on the cloth at the spare place.'],
 fire:['A strip of blue paper curls against the grate. Only a train fare is still legible.'],
 landscape:['Two brass hooks below the frame. A rectangle of cleaner wallpaper between them.'],
 bench:['In the seam, a brass button with a little anchor on it.'],
 window:['Rain streaks the panes. The water has reached the last step of the bridge.'],
 fruit:['An apple has been peeled in one long strip. A small hand has printed a B in the skin.'],
 pot:['The copper reflects a sliver of the hallway behind you.'],
 keys:['The little hook marked “Linen” is empty.','The linen key hangs on its hook. A drop falls from the bow.'],
 piano:['One hinge is packed with a folded train timetable.'],
 lamp:['A long red thread is caught in the pull chain.'],
 cabinet:['A newspaper cutting is pasted inside the door. “Orison relief fund closes after twenty years.”'],
 letters:['Three reminders from a tailor. The last is addressed to General Vale, care of the kitchen.'],
 phone:['A voice on the line asks for the music room. The line goes dead.','The receiver is cold. Only a hiss on the line.'],
 chair:['A dry ring on the arm of the chair, about the size of a teacup.'],
 door:['A brass plaque reads “One visitor at a time.” The lock engages as the door closes.']}
 const studies={I:'Red pencil crosses a line of type.',V:'An envelope beside the fish knife. The seal has split.',A:'One margin is full of figures in pencil.',B:'A pawn ticket tucked into the base.',L:'A loose stitch on the cushion. Paper rustles beneath it.',N:'A little book behind the cups.',C:'The press holds a sheet of carbon paper.',G:'A shallow tray holds a clipping.',P:'A clipping rests beside a square of blotting paper.',T:'A roll of paper in a locked brass case.',R:'A leather register with a strap pulled tight.'}
 const title=x=>x==='seat'&&seatGoal?'Stand up':x.startsWith('pane')?(s.things?.[x]?.open?'Close window':'Open window'):s.things?.[x]?.name||furniture[x]||'Furnishing'
 const lines=[
 ['There’s a seat here for someone called Conscience.','Does anyone else hear the rain getting louder?','Wait. Nobody touch the desk.','I heard two bells. Who rang the second?'],
 ['Do come in. We were just discussing discretion.','I told you to take the little stairs.','He’s dead. Is that what you’re telling me?','You kept the letter, didn’t you?'],
 ['These figures don’t add up, Nell.','Six pounds a month. How long do you expect me to hide it?','Somebody has been through the accounts.','I counted three seconds between the bells.'],
 ['I should prefer to hear this in front of witnesses.','The bridge is gone. We’re here for the night.','Stand back. Give the girl some room.','Listen. The music hasn’t stopped.'],
 ['Then why did you leave the door locked?','I kept the tickets. Both of them.','I was nowhere near that bell.','The piano can play without me.'],
 ['Mind what you say. We have a journalist.','Until she’s safe. Write it down as piano tuning.','He was alive when I brought the tea.','The second sound came from a return.']
 ]
 // Scores follow public lines only, independent of which case was dealt.
 const delivery=[[12,7,10,9],[4,13,8,1],[9,7,5,12],[10,1,3,12],[9,6,10,4],[1,10,8,12]]
 const listening=[12,1,9,1,12,1]
 const groups=[[1,4],[2,5],[3,0]]
 let history=[],wave=0,voiceUntil=0,entryEnd=0,focusUntil=0,zoom=1,cy=450,cut=null,speech=null,panX=900,cameraT=0,rally=false,recorded='',lastSeat=0
 let enteredFrom=0
 function atDoor(r,d){return doors[r].find(to=>gate(r,to)[2]===(d<0?'west':'east'))}
 function doorControls(){
  return walkLinks(s.room,s.pass).map(r=>{
   const wall=gate(s.room,r)[2],label={up:'↗  ',down:'↘  ',hidden:'◇  ',north:'↑  ',south:'↓  '}[wall]||''
   return btn('stairs:'+r,label+rooms[r],'door '+wall,label?'':'exit')
  }).join('')
 }
 function clockAge(){return (Date.now()+offset-(s.cue||Date.now()))/1000}
 function updateClock(v){offset=(v.clock||Date.now())-Date.now()}
 function whereaboutsNow(j){
  if(s.humans.includes(j)||![1,3,5].includes(s.p)||!s.cue)return {room:s.route?.[j]??0}
  if(!local&&!s.near.includes(j))return {room:0}
  const nav=setting(j)?.move
  if(nav)return nav
  if(s.social)return {room:0}
  const h=s.booked?.[j]
  if(h?.until>Date.now()+offset)return {room:h.r}
  return whereabouts(s.p,clockAge(),j)
 }
 function newActor(i,x,y,sign){
  return {i,x,y,sole,soles:[{power:0},{power:0}],lastImpact:-1,rot:sign*.48,gaze:sign*.6,walk:0,vx:0,vy:0,spin:0,phase:0,mood:0,talk:false,listen:false,h:0}
 }
 function enter(){
  movingCart=null
  const continuing=!!passing
  enteredFrom=passing?.from||0;endCrossingUI()
  passing=null;atLatch=0;seatGoal=0;lastPoint=null;wasVisible.clear()
  scene=key+'-'+s.p+'-'+s.room;dest=null;hover=null;cut=null;speech=null;houseSound.stopSpeech()
  arrival=now;entryEnd=now+1.53;locked=false;plate=null;players.clear();lastLog='';version='';tabMode=false;control.clear()
  const [gx,gy,wall]=gate(s.room,enteredFrom)||[136,763,'west']
  const side=gx<900?1:-1,across=wall==='east'||wall==='west'
  const start=project(across?(side>0?29:W-29):gx,wall==='north'?gy-48:gy)
  const savedPoint=!continuing&&s.places?.[s.i]
  hero=newActor(s.i,savedPoint?savedPoint[0]:start.x,savedPoint?savedPoint[1]:start.y,side)
  hero.rot=wall==='north'?0:wall==='south'?pi:side*1.51
  players.set(s.i,hero);cam=cl(gx,390,1410);cy=450;zoom=1
  const into=wall==='north'?[gx,gy+114]:wall==='south'?[gx,gy-134]:[gx+side*(across?219:185),gy]
  dest=savedPoint?null:{...project(...into),intro:true}
  if(savedPoint&&local?.bench===s.room&&benches[s.room]){
   takeSeat(hero)
   if(hero.seating)seatMotion(hero,3,true)
  }
  lastSeat=s.p;guideTime=now+9;focusUntil=0;rally=[4,6].includes(s.p)
  keysActive=false;wave=0;voiceUntil=now+(rally?3.5:2.05);recorded='';watching=false
  if(continuing||trip.length){wave=1;voiceUntil=now+5}
  syncHouse();fxTime=now-1;load(s.room);doors[s.room].forEach(load);load(12);load(13)
  houseSound.play('door',.74,side*-.55)
 }
 function reset(){
  groupCut=false;discoveryDue=s?.p===2
  if(memoryKey)storeKV(memoryKey+'-sight',recollections)
  visibleHands.clear();endCrossingUI();objects={};passing=null;stopTrip();wasVisible.clear();control.clear();dest=null;locked=false;tabMode=false;scene='';cut=null;houseSound.stopSpeech()}
 /*ENCOUNTERS*/
 function autoSlots(i){
  const pos=homeSpots
  const [x,y]=pos[i],phase=now-arrival
  const aside=phase>9&&Math.sin(.37*phase+i*2.3)>.65
  let toX=x+(aside?(i%2?-48:45):0)
  if(i===3&&phase>10&&phase<29)toX=phase<19?953:201
  return {x:toX,y:i===3&&phase>8&&phase<26?691:y}
 }
 function controlStep(a,goal,dt,pace,max,look){
  const corner=waypoint(a,goal);goal=sidestep(a,corner)
  const size=perspective(a.y),style=ensemble.profiles[a.i]
  const span=style?.step||108,scale=size*sizes[a.i]/heights[a.i]
  pace=Math.min(pace*cl(size,.67,1.12),span*scale*[2.46,2.17,2.88,2.21,2.37,2.03][a.i])
  let dx=goal.x-a.x,dy=goal.y-a.y,d=Math.hypot(dx,dy*1.84)
  const v=Math.min(pace,Math.sqrt(Math.max(0,d-1)*pace*9)),unit=v/Math.max(1,d)
  let mx=dx*unit,my=dy*unit,angle=d>7?Math.atan2(dx,dy*1.65):look
  if(!Number.isFinite(angle))angle=a.rot
  let da=Math.atan2(Math.sin(angle-a.rot),Math.cos(angle-a.rot))
  const rate=style?.turn||9
  let dr=cl(da*rate,-rate*.75,rate*.75)*dt
  a.rot+=dr;a.spin=lerp(a.spin,dr/dt,1-Math.exp(-dt*11))
  const accel=1-Math.exp(-dt*(d<12?22:13)),steer=cl(1.65-Math.abs(da),.02,1)
  a.vx=lerp(a.vx,mx*steer,accel);a.vy=lerp(a.vy,my*steer,accel)
  const ax=a.x,ay=a.y
  let nx=cl(ax+a.vx*dt,-90,W+90),ny=cl(ay+a.vy*dt,interiors[s.room].rear,824)
  moveFeet(a,nx,ny)
  const u=Math.hypot(a.x-ax,(a.y-ay)*1.84)/dt
  a.walk=lerp(a.walk,cl(u/Math.min(pace,156*size),0,1),1-Math.exp(-dt*16))
  a.phase+=dt*(u*pi/(span*scale)+(style?Math.abs(a.spin)*.58*(1-a.walk):0))
  if(d<3.5&&u<52){
   a.vx=0;a.vy=0
   if(goal!==corner&&goal!==a)return false
   if(a.path?.length>1){a.path.shift();return false}
   return true
  }
  return false
 }
 function departQuestion(){
  const q=s.social?.call
  if(!q)return false
  if(!loading){
   if(q.k==='accuse')faceQuestion()
   else interviewCommand('reply','leave',String(q.id))
  }
  return true
 }
 function navigate(x,y,action){
  if(departQuestion())return
  if(locked||passing||!visible()||rally)return
  if(!action?.startsWith('latch:'))stopTrip()
  stand()
  if(wave===0)wave=1
  hero.inspecting=null
  if(cut)depart()
  dest={...project(cl(x,98,1702),y),action};keysActive=false
  hover=null;guideTime=0
  if(!action?.startsWith('person'))track=null
  reportPlace(hero)
 }
 function reportPlace(d){
  if(!world.touring||passing||locked||loading||now-lastSample<(local?.48:1.1))return
  if(lastPoint&&Math.hypot(d.x-lastPoint.x,d.y-lastPoint.y)<7)return
  lastSample=now;lastPoint={x:d.x,y:d.y}
  if(local){stamp(local,s.i,s.room,[d.x,d.y]);(local.places??={})[s.i]=[d.x,d.y];return}
  request({type:'place',x:d.x,y:d.y,r:s.room})
 }
 function headFor(k){
  if(!visible()||passing)return
  if(s.social?.call){faceQuestion();return}
  if(k.startsWith('exit:')){stopTrip();approachDoor(atDoor(s.room,Number(k.split(':')[1])));return}
  if(k.startsWith('stairs:')){stopTrip();approachDoor(+k.split(':')[1]);return}
  if(k==='spot:seat'&&seatGoal){stand();return}
  if(k.startsWith('person:')&&seatGoal){
   const p=players.get(+k.split(':')[1])
   if(p&&Math.hypot(p.x-hero.x,p.y-hero.y)<245){reached(k);return}
  }
  if(k.startsWith('spot:')){let p=targets().find(t=>t[0]===k.split(':')[1]);if(p){const q=propTarget(p);navigate(q.x,q.y,k)}}
  if(k.startsWith('person:')){
   let i=Number(k.split(':')[1]),a=players.get(i)
   if(!a)return toast('They have just stepped out.')
   const step=a.x>hero.x?-1:1
   navigate(a.x+step*157,a.y+50,k)
  }
 }
 async function reached(k){
  if(!k||locked)return
  const [type,id]=k.split(':')
  if(type==='exit'){headFor(k);return}
  if(type==='latch'){
   atLatch=+id;houseSound.stopSpeech();speech=null
   if(trip[0]===atLatch)await operate('open',atLatch)
   else doorPanel(atLatch)
   return
  }
  if(type==='person'){
   let a=players.get(+id)
   if(!a||a.outSince||whereaboutsNow(+id).room!==s.room)return toast('They just stepped out. Check the floor plan.')
   if(Math.abs(a.x-hero.x)>255){headFor(k);return}
   locked=true
   if(!s.humans.includes(+id)&&!(await request({type:'meet',j:+id}))){locked=false;return}
   locked=false;houseSound.stopSpeech();openCase('people',+id)
   return
  }
  if(!hero.inspecting&&id!=='seat'){
   const spot=targets().find(p=>p[0]===id)
   if(!spot)return
   const mark=propTarget(spot)
   if(Math.hypot(mark.x-hero.x,1.82*(mark.y-hero.y))>155)return toast('I can’t reach it from here.')
  }
  if(!hero.inspecting&&!calm&&id!=='seat'){
   hero.reach=now+.84;hero.inspecting={k,at:now+.48}
   return
  }
  hero.inspecting=null
  if(useProp(id))return
  if(!sheets[id]&&!detail[id]&&!['diagram','bell'].includes(id))return toast('It has been moved.')
  if(id==='bell'){doIt('bell');return}
  if(id==='diagram'){guide(true);return}
  const detailLine=detail[id]?.[s.p>=3?1:0]||detail[id]?.[0]
  if(detailLine){
   journal.add('Observation',title(id)+' · '+detailLine)
   pop(rooms[s.room],paper('Observation',title(id),'<p>'+detailLine+'</p>')+btn('close','Step back','primary'));return
  }
  if(seen(id))return inspect(id)
  journal.add('Observation',title(id)+' · '+studies[id])
  if(s.p===1||s.p===3&&'RT'.includes(id)){

   pop(rooms[s.room],paper('Observation',title(id),'<p>'+studies[id]+'</p>')+'<p class="dim">'+(s.p===1?'The papers stay sealed until the inquiry.':'This record opens after the first hearing.')+'</p>'+btn('close','Step back','primary'));return
  }
  pop(rooms[s.room],'<h2>'+title(id)+'</h2><p>'+studies[id]+'</p><p>'+(s.used<2?'Spend one of your '+(2-s.used)+' remaining searches?':'No searches left this round.')+'</p><div class="actions">'+btn('take:'+id,'Inspect document','primary','book',s.used>=2)+btn('close','Leave it','plain')+'</div>')
 }
 function openCase(which='people',i=-1){
  encounterNumber++;spokenPortrait=null
  dest=null;control.clear();tabMode=true;houseSound.stopSpeech();M.close();guest=i;question='';tab=which;speaking=performance.now()+3700;render()
  if(i<0&&rally&&!s.humans.includes(focus)){
   const f=s.feed.find(f=>f.p===s.p&&f.from===focus&&f.to===-1&&!f.t.startsWith('Pinned'))
   if(f)houseSound.say(focus,f.t)
  }
  if(i>=0&&!s.humans.includes(i)){
   voiceDesk.prime(i)
   for(const name of ['answer','offer','hard','alibi'])voiceDesk.warm(i,plot[i][name])
   const hello=setting(i)?.greeting||plot[i].before
   spokenPortrait=screenplay.record(i,hello,'',{voice:i,kit:gear(i),tag:'meet-'+s.p+'-'+i+'-'+setting(i)?.visits})
   houseSound.say(i,hello,1)
  }
 }
 function returnFloor(){tabMode=false;guest=-1;question='';M.close();control.clear();houseSound.stopSpeech();speech=null;voiceUntil=now+2;render()}
 function walk(dt){
  if(locked)return
  if(passing){passDoor(dt);return}
  if(serving(hero)){
   hero.gaze=-.68;hero.reaching=false
   controlStep(hero,hero,dt,270,1,(hero.service.kind==='sip'?-.5:-.34)*([1,4].includes(hero.i)?-1:1))
   return
  }
  if(control.size)stand()
  if(seatMotion(hero,dt,seatGoal))return
  if(hero.inspecting){
   const {at,k}=hero.inspecting
   const loc=targets().find(p=>p[0]===k.split(':')[1])
   hero.reaching=true;controlStep(hero,hero,dt,270,1,hero.i===0&&loc?.[0]==='glass'?-.34:loc?Math.atan2(loc[1]-hero.x,loc[2]-hero.y):hero.rot)
   if(now>=at)reached(k)
   return
  }
  const keyX=+(control.has('d')||control.has('arrowright'))- +(control.has('a')||control.has('arrowleft'))
  const keyY=+(control.has('s')||control.has('arrowdown'))- +(control.has('w')||control.has('arrowup'))
  if(keyX||keyY){
   if(cut)depart()
   stopTrip();dest=null;guideTime=0;keysActive=true
   let aim={x:cl(hero.x+keyX*160,103,1697),y:cl(hero.y+keyY*95,interiors[s.room].rear,824)}
   controlStep(hero,aim,dt,310,1,hero.rot)

   for(const r of walkLinks(s.room,s.pass)){
    const [x,y,wall]=gate(s.room,r)
    if((wall==='west'&&keyX<0&&hero.x<111||wall==='east'&&keyX>0&&hero.x>1689||
        wall==='south'&&keyY>0&&hero.y>=806&&Math.abs(hero.x-x)<140||
        wall==='north'&&keyY<0&&hero.y<=y&&Math.abs(hero.x-x)<105)){
     control.clear();headFor('stairs:'+r);break
    }
   }
  }else{
   if(keysActive){keysActive=false;reportPlace(hero)}
   let goal=dest||hero,aim=hover?.x||speech&&players.get(speech.i)?.x
   hero.gaze=aim?cl((aim-hero.x)/170,-1,1):Math.sin(hero.rot)*.57
   if(controlStep(hero,goal,dt,dest?.intro?(s.room===6&&s.p===3?182:279):310,1,hero.gaze*.58)&&dest){
    let k=dest.action,entering=dest.intro;dest=null
    if(entering&&(trip.length||goalGuest))nextLeg();else reached(k)
   }
  }
  hero.reaching=hero.reach>now
 }
 function footprints(g){
  if(!hero||passing||scene!==key+'-'+s.p+'-'+s.room||g.p!==s.p)return
  g.bench=hero.seating&&seatGoal?s.room:0
  for(const a of players.values()){
   const nav=g.social?.walk[a.i]
   if(!nav||nav.cross||a.outSince||nav.r!==s.room||!Number.isFinite(a.x+a.y+a.rot))continue
   ;(g.places??={})[a.i]=[a.x,a.y]
   nav.seenAt=clockAge();nav.rot=a.rot;nav.seated=!!a.seating
   nav.resting=Math.max(0,(a.rested||0)-now)
   nav.handle=!!(nav.to&&a.exitTo===nav.to&&a.reaching&&!a.seating&&a.handleAt!=null&&now-a.handleAt>.32)
  }
 }
 function exitRoom(a,dt){
  if(a.seating&&seatMotion(a,dt,false))return
  const [x,y,wall]=a.exitGate,dir=wall==='west'||wall==='down'?-1:1
  const side=wall==='east'||wall==='west'
  if(!a.pastLatch){
   controlStep(a,project(x,y),dt,282,1,side?dir*1.57:wall==='north'?pi:0)
   if(Math.hypot(a.x-x,(a.y-y)*1.75)>110)return
   a.pastLatch=true;a.reaching=false;a.path=null
   houseSound.play('door',.23,cl((x-hero.x)/740,-.9,.9))
  }
  // The camera loses the figure behind the jamb, or below the foreground.
  const south=wall==='south',rear=wall==='north'
  const aim=south?0:rear&&a.y>y-65?pi:dir*1.54
  const turn=Math.atan2(Math.sin(aim-a.rot),Math.cos(aim-a.rot))
  a.rot+=cl(turn*dt*8,-5*dt,5*dt)
  const pace=dt*(side?217:176)*cl(1.38-Math.abs(turn),.09,1)
  a.x+=Math.sin(aim)*pace;a.y+=Math.cos(aim)*pace*(south?1.5:.56)
  a.walk=lerp(a.walk,1,dt*9);a.phase+=pace*pi/91;a.gaze=Math.sin(a.rot)
  if(!side&&!south)a.jamb=[x,y,dir]
  if(side?(dir>0?a.x>W+250:a.x< -250):south?a.y>1760:(a.x-x)*dir>375)players.delete(a.i)
 }
 function crowd(dt){
  for(const i of range){
   if(i===s.i)continue
   let j=whereaboutsNow(i),a=players.get(i),real=s.humans.includes(i)
   if(j.room!==s.room){
    if(a){
     a.outSince??=now
     const next=s.social?.departures?.[i]
     if(next)a.exitGate=gate(s.room,next)
     if(!a.exitGate){
      const dist=v=>Math.hypot(a.x-v[0],1.8*(a.y-v[1]))
      a.exitGate=doors[s.room].map(r=>gate(s.room,r)).sort((x,y)=>dist(x)-dist(y))[0]
     }
     exitRoom(a,dt)
    }
    continue
   }
   let pos=autoSlots(i),walkIn=now-arrival
   if(real&&s.places?.[i])pos={x:s.places[i][0],y:s.places[i][1]}
   if(!a){
    const through=j.entered<1.2||walkIn>1.1||rally
    const port=through&&gate(s.room,j.before)
    const x=through&&port?(port[2]==='west'?0:port[2]==='east'?W:port[0]):through?((j.entry||(pos.x<900?-1:1))<0?0:W):pos.x+(i<3?-1:1)*88
    const y=port?port[1]:through?746:pos.y
    const xy=!through&&s.places?.[i]
    const spawn=roomFor({i,x,y},...(xy||[x,y]));a=newActor(i,spawn.x,spawn.y,Math.sign(pos.x-x)||1);players.set(i,a)
    if(xy&&Number.isFinite(j.rot))a.rot=j.rot
    if(xy&&local?.social?.walk[i]?.seated&&benches[s.room]&&!occupied(a)){
     takeSeat(a)
     if(a.seating){seatMotion(a,3,true);a.rested=now+local.social.walk[i].resting}
    }
   }
   a.outSince=null;a.exitGate=null;a.pastLatch=false;a.jamb=null
   if(!j.after&&!j.answer){a.exitTo=null;a.handleAt=null}
   if(benches[s.room]&&real&&s.perch===i&&!a.seating){
    const m=seatMark(i)
    if(Math.hypot(m.x-a.x,m.y-a.y)<6)takeSeat(a)
   }
   if(a.seating&&seatMotion(a,dt,real?s.perch===i:(a.rested>now||s.social?.chat?.j===i)&&!j.after&&!j.answer&&!s.social?.call))continue
   if(!real&&!a.seating&&benches[s.room]&&local&&s.p===1&&!seatGoal&&!hero.seating&&!dest&&!j.after&&!j.answer&&!s.social?.chat?.parts?.includes(i)&&j.left>9&&j.entered>6&&!s.social?.call&&!occupied(a)&&!a.rested){
    const mark=seatMark(i)
    if(Math.hypot(hero.x-mark.x,hero.y-mark.y)>385&&Math.hypot(a.x-mark.x,a.y-mark.y)<240){
     pos=mark
     if(Math.hypot(a.x-mark.x,a.y-mark.y)<6){takeSeat(a);a.rested=now+5.6}
    }
   }
   const mate=groups.find(q=>q.includes(i))?.find(z=>z!==i)
   const partner=players.get(mate)
   let watching=!!partner&&partner!==hero&&Math.abs(partner.x-a.x)<475
   let target=watching?partner:hero
   if(!real&&(j.after||j.answer)){
    const to=j.after||j.answer,[x,y,wall]=gate(s.room,to)
    a.exitGate=[x,y,wall];a.exitTo=to
    pos=project(x,y)
    if(Math.hypot(a.x-x,(a.y-y)*1.8)<67){
     if(a.handleAt==null){a.handleAt=now;ensemble.signal(a,'gesture',now,Math.sign(x-a.x)||1)}
     a.reaching=true
    }else a.handleAt=null
   }
   a.addressing=false;a.chatPartner=null
   pos=selfDirection(a,j,pos,real)
   if(!real&&j.entered<1.75&&!j.after&&!j.answer&&!a.addressing&&!a.chatPartner){pos.y=625+19*(i%2)}
   if(!real&&dest?.action==='person:'+i&&j.left>2.6)pos={x:a.x,y:a.y}
   if(a.addressing)target=hero;else if(a.chatPartner)target=a.chatPartner
   let look=cl((target.x-a.x)/110,-1,1)
   if(i===3&&Math.abs(hero.x-a.x)<190)look=cl((hero.x-a.x)/105,-1,1)
   a.gaze=look
   let rate=real?295:pos.x<0||pos.x>1800||j.entered<5||rally?[252,224,190,268,254,218][i]:speed[i]
   if(!real)rate*=setting(i)?.pace||1
   if(a.pauseUntil>now)pos=a
   const face=a.exitGate?({west:-1.57,east:1.57,north:pi,south:0,up:1.4,down:-1.4}[a.exitGate[2]]??0):a.chatPartner?Math.atan2(target.x-a.x,(target.y-a.y)*1.3):.81*look
   controlStep(a,pos,dt,rate,1,face)
   if(a.walk>.4)a.gaze=Math.sin(a.rot)
  }
 }
 function depart(){
  const who=speech?.i,a=players.get(who),can=a&&!s.humans.includes(who)&&!hero.i&&cut&&speech.close&&s.p===1&&inSight(a)&&now-speech.at>.38
  skipCut()
  if(can&&[1,3,5].includes(who)&&!(a.protest>now)){
   a.protest=now+38
   listenTo(a,takes[who][who===3?11:who===1?13:15],false,.86)
  }
 }
 function skipCut(){
  if(s.p===3&&s.room===6&&!s.places?.[s.i]&&wave<=1)toast('Gideon is dead. '+s.heard)
  cut=null;A.classList.remove('cut');houseSound.stopSpeech();speech=null;voiceUntil=now+2
  if(el('words'))el('words').hidden=true
 }
 function sceneRead(){
  if(rally)return s.p===4?[[2,3],[0,3]]:[[3,0],[2,2]]
  if(s.p===1)return [[1,0],[3,1],[0,0]]
  return s.p===3?[[1,2],[0,2],[4,2]]:[[2,2],[5,2]]
 }
 function say(i,k,close=false,partner=null){
  let a=players.get(i)
  if(!a)return
  let text=lines[i][k],distance=Math.abs(a.x-hero.x)
  const readable=close||distance<345
  if(!readable)text='… '+text.split(' ').slice(-5).join(' ')
  const known=inSight(a,close)||a===hero
  speech={i,text,k,close,at:now,partner,known}
  if(close&&i!==0&&!calm)speech.gesture=true
  speech.entry=screenplay.record(known?i:-1,text,'',{channel:close?'Scene':'Overheard',voice:i})
  for(let guest of players.values())if(guest!==a&&Math.abs(guest.x-a.x)<530)ensemble.signal(guest,'line',now,Math.sign(a.x-guest.x))
  const dur=houseSound.say(i,text,close?.96:cl(.98-distance/1540,.25,.94))
  voiceUntil=now+(dur ? .01 : Math.max(3.35,1.6+text.length*.058))
 }
 function choreography(){
  if(speech&&now>=voiceUntil&&!houseSound.speaking()){
   if(speech.entry&&speech.exchange&&speech.part>.74)screenplay.revise(speech.entry,speech.script)
   voiceUntil=now+(speech.i>=0?houseSound.gap(speech.i,speech.text):.34);speech=null
  }
  if(speech&&speech.i>=0&&!players.has(speech.i)){skipCut()}
  if(s.p===3&&s.room===6&&discoveryDue&&now-arrival>1.86){
   discoveryDue=false;quietUntil=now+.6;director.discover();return
  }
  if(s.p===3&&s.room===6&&discoveryDue)return
  if(conversations())return
  if(houseSound.speaking())return
  if(wave===0&&now>voiceUntil&&!dest&&!keysActive){
   wave=1
   if(!watching){
    watching=true
    let q=sceneRead().filter(([i])=>players.has(i)&&(!s.humans.includes(i)||i===s.i))
    if(!rally&&s.p>=3)q=[]

    if(!rally&&!q.length&&!s.places?.[s.i]&&s.p===1)q=[[s.i,0]]
    if(!q.length&&s.p===3&&s.room===6&&!s.places?.[s.i])toast('Gideon is dead. '+s.heard)
    if(q.length){for(const [i,k] of q)voiceDesk.warm(i,lines[i][k]);cut={q,at:now};voiceUntil=now+.43}
   }
  }
  if(speech&&now>=voiceUntil&&!houseSound.speaking()){
   if(speech.entry&&speech.exchange&&speech.part>.74)screenplay.revise(speech.entry,speech.script)
   voiceUntil=now+(speech.i>=0?houseSound.gap(speech.i,speech.text):.34);speech=null
  }
  if(speech||now<voiceUntil||wave===0||dest)return
  if(cut){
   if(cut.q.length){let [i,k]=cut.q.shift();if(players.has(i))say(i,k,true);return}
   skipCut();if(rally){openCase('hear');return}
   return
  }
  if(rally){openCase('hear');return}
  // Ambient lines are scheduled by society, including in rooms outside the camera.
 }
 let lastBackdrop=0,discoveryDue=false
 function draw(ms){
  ms=rigFinite(ms,rigFinite(prev)+1000/60)
  const dt=Math.max(.001,Math.min(.092,(ms-prev)*.001));prev=ms
  cv=el('floor');if(!cv)return
  const ticking=!M.open||atlasOpen()
  if(!ticking&&ms-lastBackdrop<150)return
  lastBackdrop=ms
  if(ticking)now+=dt
  c=cv.getContext('2d')
  const w=cv.clientWidth,h=cv.clientHeight,px=Math.min(1.65,window.devicePixelRatio||1)
  if(!w||!h)return
  if(cv.width!==Math.round(w*px)||cv.height!==Math.round(h*px)){cv.width=Math.round(w*px);cv.height=Math.round(h*px)}
  c.setTransform(px,0,0,px,0,0)
  if(!atlasOpen())box(0,0,w,h,'#0b131d')
  syncHouse()
  if(ticking){
   let n=Math.ceil(dt/.036)
   for(let j=0;j<n;j++){if(!passing?.active)crowd(dt/n);walk(dt/n)}
   if(!M.open&&!passing&&!trip.length&&!locked&&!hero.service)choreography()
   else if(el('calling'))el('calling').hidden=true
   if(!passing){corridor();reportPlace(hero)}
  }
  if(passing?.active){drawCrossing(w,h,px);return}
  const subject=speech&&players.get(speech.i)
  const service=hero.service
  const closeGlass=service&&!calm&&!service.floor?smooth01(service.elapsed/.44)*smooth01((service.duration-service.elapsed)/.43):0
  let z=subject&&cut&&!calm?1.58:1
  if(hero.seating&&!calm)z=subject?1.345:1.29
  z+=closeGlass*(w/h<.94?1.17:1.73)
  zoom=lerp(zoom,z,1-Math.exp(-dt*3.9))
  const fit=Math.min(Math.max(h/H,Math.min(w/W,h/690)),w/738)
  const scale=fit*zoom,vis=w/scale
  let center=hero.seating&&subject?(subject.x+hero.x)*.5:subject&&cut?subject.x:vis>1470?lerp(900,hero.x,.54):hero.x+cl(hero.vx*.35,-98,98)
  let newY=hero.seating&&subject?hero.y-228:subject&&cut&&!calm?subject.y-subject.h*.66:cl(hero.y-215,450,567)
  if(closeGlass){
   center=lerp(center,hero.x-hero.h*.112,closeGlass)
   newY=lerp(newY,hero.y-hero.h*.63,closeGlass)
  }
  cam=lerp(cam,center,1-Math.exp(-dt*(calm?24:4.2)))
  cy=lerp(cy,newY,1-Math.exp(-dt*4.4))
  let x0=vis>=W?(w-scale*W)/2:w/2-cl(cam,vis/2,W-vis/2)*scale
  let y0=scale*H<h?(h-scale*H)*.49:h/2-cl(cy,h/(scale*2),H-h/(2*scale))*scale
  screen={x0,y0,scale,w,h}
  if(atlasOpen()){
   for(const a of players.values())a.h=sizes[a.i]*perspective(a.y)
   observe()
   if(ms-(hero.mapDraw||0)<145)return
   hero.mapDraw=ms
  }
  c.save();c.translate(x0,y0);c.scale(scale,scale)
  c.lineCap=c.lineJoin='round'
  let t=calm?0:now,r=s.room
  setDress(r,t)
  if(dest&&!dest.intro){
   c.strokeStyle='#ffe19c';c.lineWidth=2;c.beginPath();c.ellipse(dest.x,dest.y,29,9,0,0,pi*2);c.stroke()
   oval(dest.x,dest.y,6,2.8,'#ffeabc')
  }
  const sorted=Array.from(players.values()).sort((a,b)=>a.y-b.y)
  const pieces=layers(r)
  for(let a of sorted){
   while(pieces.length&&pieces[0].y<a.y)pieces.shift().paint()
   let mine=a===hero
   a.h=sizes[a.i]*perspective(a.y)
   a.speaking=!!speech&&a.i===speech.i&&!houseSound.waiting()
   if(!speech&&s.social?.call?.j===a.i&&houseSound.lips())a.speaking=true
   if(s.social?.chat?.silent===a.i){
    a.speaking=true;a.silent=true
   }else a.silent=false
   if(a.speaking&&speech?.gesture&&houseSound.performing(a.i)){
    speech.gesture=false;ensemble.signal(a,'gesture',now,Math.sign(hero.x-a.x))
   }
   a.talk=a.silent?Math.sin(17*now+a.i)>.04:a.speaking&&houseSound.performing(a.i)&&houseSound.lips()
   a.viseme=a.talk&&!a.silent?houseSound.shape():null
   if(!mine&&!M.open&&!calm&&!a.outSince){
    const gap=Math.abs(a.x-hero.x),direction=Math.sign(hero.x-a.x)
    if(!a.entered&&now-arrival>.28+a.i*.076&&(!s.social?.chat?.parts?.includes(a.i)||s.social.chat.look===a.i)){a.entered=true;ensemble.signal(a,s.p===3&&setting(a.i)?.news?.age<10?'startle':'door',now,direction)}
    if(gap<260&&!a.nearby&&now-arrival>1.8){a.nearby=true;ensemble.signal(a,'visitor',now,direction)}
    if(gap>380)a.nearby=false
    if(a.nearby&&!a.speaking&&a.walk<.28){a.gaze=cl((hero.x-a.x)/142,-1,1);a.down=(hero.y-a.y)/320}
    else a.down=0
   }
   a.listen=!!subject&&!a.speaking&&Math.abs(a.x-subject.x)<510
   a.mood=a.speaking?(delivery[a.i][speech?.k]??0):now-arrival<4&&s.p===3?2:a.listen?listening[a.i]:0
   if(a.i===2&&!a.talk&&a.walk<.1&&Math.sin(now*1.23)>.78){a.gaze=.7;a.listen=true}
   if(a.listen&&subject&&a.walk<.3)a.gaze=cl((subject.x-a.x)/135,-1,1)
   kitMotion(a);if(a.seating)a.writing=a.seating.write;feeling(a);houseSound.pose(a)
   if(a.jamb){
    const [x,y,dir]=a.jamb
    c.save();c.beginPath();c.rect(dir>0?-500:x-92,-1500,dir>0?x+592:3000,3600);c.clip()
   }
   actorLayer(a,r,scale*px)
   if(a.jamb)c.restore()
   if(!M.open&&!passing){
    witness(a);screenplay.notice(a,inSight(a,!!cut&&a===subject),speech,now)
    if(a.service?.contact){
     const k=a.service.kind==='sip'?'sip':'lift'
     if((mine||inSight(a))&&possible(a.i,k,a.gear))screenplay.record(a.i,'',moves[k][1],{kit:a.gear})
     a.service.contact=false
    }
    if(a.i===0&&a===hero&&a.performed==='write'&&a.noted!==a.penStart){
     a.noted=a.penStart;screenplay.record(0,'',moves.write[1],{kit:a.gear})
    }
   }
   c.globalAlpha=1
  }
  for(const piece of pieces)piece.paint()
  doorArt()
  if(ticking)observe()
  const timeText=el('houseTime')
  if(timeText){const label=when(s.p,clockAge()*1000)+' · '+parts[s.p];if(timeText.textContent!==label)timeText.textContent=label}
  const chip=el('trip')
  if(chip){chip.hidden=!trip.length&&!seatGoal;if(!chip.hidden)chip.textContent=seatGoal?'Stand up':'Walking to '+rooms[trip.at(-1)]+'  ×'}
  c.restore()
  let g=c.createLinearGradient(0,0,w,0)
  for(let [f,k] of [[0,'#0509139c'],[.1,'#0c111500'],[.88,'#0c111500'],[1,'#05091382']])g.addColorStop(f,k)
  box(0,0,w,h,g)
  if(passing)box(0,0,w,h,'rgba(7,9,14,'+smooth01((now-passing.begin-.35)/.29)+')')
  if(now-arrival<.6)box(0,0,w,h,'rgba(5,10,18,'+(1-(now-arrival)/.6)+')')
  if(!cut){
   for(let a of sorted){
    if(a.silent||!a.speaking&&!(now-arrival<3.2&&a===hero))continue
    let x=x0+a.x*scale,y=y0+a.y*scale
    if(x<8||x>w-8)continue
    const label=(a.speaking&&speech&&!speech.known?'Unknown voice':names[a.i])+(a===hero?'  •  You':'')
    c.font='500 '+(w<600?14:16)+'px body';let size=c.measureText(label).width+24
    box(x-size/2,y+9,size,26,'#0d171fea')
    c.textAlign='center';c.fillStyle=a===hero?'#ffd087':'#fff4dc';c.fillText(label,x,y+28)
   }
  }
  let words=el('words'),hint=el('pointerTip')
  if(words){
   words.hidden=houseSound.waiting()||!speech||!subject&&!speech.distant
   if(speech&&(subject||speech.distant)){
    const code=speech.i+speech.text+speech.known
    if(words.dataset.code!==code){
     words.dataset.code=code
     words.innerHTML=meta((speech.known?names[speech.i]:'Unknown voice')+(cut?'':'  ·  Within earshot'))+'<span>'+esc(speech.text)+'</span>'
    }
    words.className=cut?'spoken closeup':'spoken murmur'
    const x=cl(x0+(subject||hero).x*scale,words.offsetWidth/2+12,w-words.offsetWidth/2-12)
    words.style.left=(cut?w/2:x)+'px'
    words.style.top=(cut||!subject?h-Math.max(words.offsetHeight+25,122):cl(y0+(subject.y-subject.h)*scale-words.offsetHeight-5,84,h*.44))+'px'
   }
  }
  if(hint){
   hint.hidden=!hover?.label||!!cut
   if(!hint.hidden){
    hint.textContent=hover.label
    hint.style.left=cl(x0+hover.x*scale,hint.offsetWidth/2+12,w-hint.offsetWidth/2-12)+'px'
    hint.style.top=cl(y0+hover.y*scale-47,86,h-116)+'px'
   }
  }
  const instruction=el('walkingTip')
  if(instruction){
    const message=now<guideTime&&now-arrival<4?'Tap a guest or click to walk':journal.objective()
    if(instruction.textContent!==message)instruction.textContent=message
    instruction.hidden=!!cut
   }
  A.classList.toggle('cut',!!cut||rally)
  cv.style.cursor=hover?.label?'pointer':'crosshair'
 }
 function floorPick(e){
  if(!screen||passing)return
  let {scale,x0,y0}=screen,x=(e.clientX-x0)/scale,y=(e.clientY-y0)/scale
  let sorted=Array.from(players.values()).sort((a,b)=>b.y-a.y)
  for(const a of sorted)if(a!==hero&&inSight(a)&&Math.abs(x-a.x)<a.h*.245&&y>a.y-a.h-10&&y<a.y+38/scale)return {x:a.x,y:a.y-a.h,a,label:'Speak to '+names[a.i],key:'person:'+a.i}
  for(const [id,sx,sy] of [...targets()].sort((a,b)=>Math.hypot(x-a[1],y-a[2])-Math.hypot(x-b[1],y-b[2])))if(id==="seat"?Math.abs(sx-x)<interiors[s.room].prop[2]&&y>sy-75&&y<sy+13:Math.hypot(sx-x,sy-y)<Math.max(44,22/scale))return {x:sx,y:sy,item:id,label:title(id),key:'spot:'+id}
  for(const r of walkLinks(s.room,s.pass)){
   const [gx,gy,wall]=gate(s.room,r)
   if(wall==='west'&&x<98||wall==='east'&&x>W-98||
    wall==='north'&&Math.abs(x-gx)<97&&y>gy-490&&y<gy||
    wall==='south'&&Math.abs(x-gx)<188&&y>gy-24||
    wall==='up'&&x>1450&&y>225&&y<gy||
    wall==='down'&&(gx<900?x<650:x>1160)&&y>160&&y<gy||
    wall==='hidden'&&Math.abs(x-gx)<75&&Math.abs(y-gy)<72)
     return {x,y,key:'stairs:'+r,label:(crossed(s.room,r)?'Stairs to ':'Enter ')+rooms[r]}
  }
  const [cx,cy,cw,kind]=interiors[s.room].prop
  if((kind==='wine'||kind==='china')&&x>cx-cw-23&&x<cx+cw+12&&y>cy-216&&y<cy+5){
   const [l,t,b,f]=interiors[s.room].solid
   const pts=[[l-7,cy-30],[b+7,cy-30],[cx,f+9],[cx,t-8]].filter(([u,v])=>free(u,v))
   const gap=([u,v])=>Math.hypot(hero.x-u,(hero.y-v)*1.84)
   const [u,v]=pts.sort((a,b)=>gap(a)-gap(b))[0]
   return kind==='wine'?{x:u,y:v,label:'Drinks cart',key:'spot:cart'}:{x:u,y:v,label:'Approach the cart'}
  }
  return {x,y}
 }
 function nearest(){
  let best={dist:Infinity}
  function compare(key,x,y){let d=Math.hypot(hero.x-x,hero.y-y);if(d<best.dist)best={dist:d,key}}
  for(let [k,x,y] of targets()){const p=approach(x,y);compare('spot:'+k,p.x,p.y)}
  for(let a of players.values())if(a!==hero&&inSight(a))compare('person:'+a.i,a.x,a.y)
  for(const r of walkLinks(s.room,s.pass)){const [x,y]=gate(s.room,r);compare('stairs:'+r,x,y)}
  headFor(best.key)
 }
 D.addEventListener('pointermove',e=>{if(visible())hover=e.target.id==='floor'?floorPick(e):null;if(hover)hover.since=now})
 D.addEventListener('click',e=>{
  if(!visible()||e.target.id!=='floor'||M.open)return
  if(cut||rally){skip();return}
  const p=floorPick(e);if(!p)return
  if(p.key)headFor(p.key);else navigate(p.x,p.y)
 })
 D.addEventListener('keydown',e=>{
  if(atlasOpen()&&e.key.toLowerCase()==='m'){M.close();return}
  if(rally&&visible()&&!M.open){if(e.key==='Escape'||e.key===' ')skip();return}
  if(!visible()||M.open||e.metaKey||e.ctrlKey||e.altKey)return
  let k=e.key.toLowerCase()
  if(passing){
   if(!e.repeat){if(k==='m')mapRoom();if(k===' '){e.preventDefault();crossingHold()}if(k==='escape')reverseCrossing()}
   return
  }
  if(['w','a','s','d','arrowleft','arrowright','arrowdown','arrowup'].includes(k)){
   e.preventDefault();if(departQuestion())return;control.add(k)
  }else if(!e.repeat){
   if(k==='e')nearest()
   if(k==='m')mapRoom()
   if(k==='n')notebook()
   if(k==='l')screenplay.show()
   if(k==='i')lens.action('effects')
   if(k==='escape'||k===' '&&cut){e.preventDefault();if(cut)skipCut();else{dest=null;control.clear();stopTrip();stand()}}
  }
 })
 D.addEventListener('keyup',e=>control.delete(e.key.toLowerCase()))
 window.addEventListener?.('blur',()=>control.clear())
 /*ATLAS*/
 /*EXPLORE*/
 function list(){
  pop(parts[s.p]+'   /   '+rooms[s.room],'<h2>Look around</h2>'+btn('effects','My belongings','small')+'<div class="stack">'+targets().map(([id])=>tile('seek:spot:'+id,title(id),'Walk over',svg('eye'))).join('')+Array.from(players.keys()).filter(i=>i!==s.i&&inSight(players.get(i))).map(i=>tile('seek:person:'+i,roles[i][0],'Approach',names[i][0])).join('')+'</div>')
 }
 function sceneHtml(){
  if(scene!==key+'-'+s.p+'-'+s.room){enter();history=storeKV(key+'-heard')||[]}
  let actName=s.ready.includes(s.i)?'Waiting…':s.p===1?'Join the toast':s.p===3?'Call hearing':s.p===5?'Last call':'Hear testimony'
  return '<canvas tabindex="0" id="floor" aria-label="Walk through '+rooms[s.room]+' with the arrow keys or WASD. E to approach, M for map."></canvas>'+
  '<div class="spaceHud"><div class="hallHead"><div class="left">'+btn('floorplan','Map','thinBtn','map')+btn('look','Look around','thinBtn','eye')+'</div><div class="place">'+'<span id="houseTime" class="meta">'+when(s.p,clockAge()*1000)+' · '+parts[s.p]+'</span>'+'<h2 id="houseRoom">'+rooms[s.room]+'</h2></div><div class="right">'+btn('audio',sound?'Audio':'Muted','thinBtn',sound?'sound':'mute')+btn('menu','Menu','thinBtn')+'</div></div>'+
  doorControls()+'<div class="crossBar"><button data-k="reverseWalk">Turn back</button><button id="pauseWalk" data-k="pauseWalk">Pause</button></div>'+
  '<button id="trip" data-k="cancelTrip" hidden></button><div class="hallFoot"><div>'+btn('notes','Notebook','thinBtn','book')+btn('board','Board','thinBtn','quill')+btn('feed','Log','thinBtn','feed')+'</div>'+
  '<button class="objective" data-k="notes" id="walkingTip"></button><div>'+(s.p===1?'':meta((2-s.used)+' searches'))+btn('case',actName,'primary','',s.ready.includes(s.i))+'</div></div></div>'+
  '<div id="calling" hidden></div><div id="pointerTip" hidden></div><div id="words" hidden></div>'+btn('skipScene','Skip scene','skip')
 }
 function onScene(){
  if(!visible()){A.classList.remove('cut');control.clear()}
  if(visible()&&el('floor')){rc.clearRect(0,0,rain.width,rain.height)}
 }
 function skip(){skipCut();wave=1;if(rally)openCase('hear')}
 function remember(){return btn('feed','Conversation log','small plain','feed')}
 function react(event){
  if(!visible()||M.open||calm)return
  if(event==='startle'&&hero.seating){hero.seating.hurry=true;stand()}
  if(event==='thunder'){if(hero.seating){hero.alert=now+1.12;hero.heardSide=hero.x<900?.67:-.67}event='startle'}
  for(let a of players.values())if(a.i)ensemble.signal(a,event,now+.042*(a.i%4),Math.sign([0,900,1610,1370,940,1230,990,1150,900,716][s.room]-a.x))
 }
 return {react,visible,draw,elapsed:()=>clockAge()*1000,miniFurniture,historyAction,touch,time,neighbours,handNote,crossingHold,reverseCrossing,material,planAction,mapUpdate,atlasOpen,startTrip,operate,
  cancel(){if(!passing){control.clear();dest=null;stand();stopTrip()}},
  observing:()=>!!hero?.seating,heardTurn:()=>speech?.text&&speech?.exchange,footprints,bearings,byDesk:()=>!!hero&&s.room===6&&Math.hypot(hero.x-1200,hero.y-549)<310,
  sight:()=>[...players.values()].filter(a=>inSight(a)).map(a=>a.i),observed:i=>wasVisible.has(i),sceneHtml,onScene,reset,openCase,returnFloor,headFor,mapRoom,list,skip,remember,updateClock,
  get touring(){return [1,3,5].includes(s?.p)},set panel(v){tabMode=v},
  get onFloor(){return visible()},stop(){control.clear()},get cameo(){return !!cut}}
})()
