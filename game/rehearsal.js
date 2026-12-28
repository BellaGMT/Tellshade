// Rehearsal runs on a private clock and never sends an action to the case.
const rehearsal=(()=>{
 let a=null,clock=0,previous=0,command='',begin=0,goal=0,origin=0,startYaw=0,close=false,zoom=0,look=0
 const tau=2*Math.PI
 const clamp=x=>Math.min(1,Math.max(0,x)),smooth=x=>(x=clamp(x),x*x*(3-2*x))
 const tags=['','Smooth, narrow steps. A fingertip checks the seam of a glove.','Short, hurried steps. The papers stay close, even when the glasses slip.','A measured march. He squares his shoulders before he objects.','An easy sway. His fingers keep time long after he stops.','A broad, quiet stance. The keys settle last.']
 // The rehearsal samples the same hand, liquid, and clothing solvers as gameplay.
 // No shared room state or recording is changed by watching the take.
 let scene=null,performer,room,slow=false
 function preview(i,speaking=false){
  leave()
  if(speaking)slow=false
  const group=i===8
  if(group)i=6
  const bram=i===3
  const glass=startingProps().glass
  const held={...glass,slot:'hand',owner:0,prints:2}
  scene={i,group,cast:[],all:startingProps(),speaking,glass,held,after:{...held,fill:39,lip:lipColor[0],prints:3},time:0,prev:0}
  performer=bram?null:makeInez()
  room=new Image();room.src=offline?backgrounds[1]:'1.jpg'
  a={i,walk:0,rot:i?.19:-.34,gaze:i?-.23:-.68,phase:0,spin:0,mood:0,h:405,study:true,gear:gear(i,startingProps())}
  if(i===6){a.glass=hostGlass();a.gear.held=a.glass}
  if(i)ensemble.signal(a,'gesture',.44)
  const line=i===6?toastLine:i===3?'The bridge is gone. We’re here for the night.':plot[i].before
  pop('Blackwood Manor   /   At supper','<div class="lineup">'+wardrobe.map(([name],j)=>btn('supper:'+j,name.split(' ')[0],!group&&i===j?'active':'plain')).join('')+btn('supper:8','Table',group?'active':'plain')+'</div><div class="proscenium"><canvas id="soloAct" aria-label="'+wardrobe[i][0]+' at supper"></canvas><div id="castLine"></div></div><div class="cues">'+btn('supper:'+(group?8:i),i===0?'Pick up & sip':'Replay','small')+btn('speakAct:'+i,'Speak','small')+btn('tempo',slow?'Normal speed':'Half speed','small')+btn('castStudy:'+i,'Full body','small')+btn('studyModel:glass','Examine glass','small')+'</div>')
  if(speaking){slow=false;houseSound.say(i,line);el('castLine').textContent='“'+line+'”'}
  M.classList.add('rehearsing')
 }
 function performanceFrame(cv,ms){
  const s=scene,dt=s.prev?Math.min(.075,(ms-s.prev)*.001):.016
  s.prev=ms;s.time+=dt*(slow?.5:1)
  const d=Math.min(2.5,Math.max(1,window.devicePixelRatio||1)),w=Math.round(cv.clientWidth*d),h=Math.round(cv.clientHeight*d)
  if(!w||!h)return true
  if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
  const c=cv.getContext('2d'),t=s.time,bram=s.i===3
  c.resetTransform();c.fillStyle='#241a20';c.fillRect(0,0,w,h)
  if(room.naturalWidth>5){
   const f=Math.max(w/810,h/461)
   c.drawImage(room,w*.5-(bram?.293:.727)*1800*f,h*.5-298*f,1800*f,900*f)
  }
  const wash=c.createLinearGradient(0,0,w,0)
  wash.addColorStop(0,'#0b111ae6');wash.addColorStop(.52,'#1a13184d');wash.addColorStop(1,'#080f1bb8')
  c.fillStyle=wash;c.fillRect(0,0,w,h)
  c.save();c.lineJoin=c.lineCap='round'
  a.speaking=!!s.speaking&&houseSound.speaking()
  a.talk=!!s.speaking&&houseSound.lips()
  a.viseme=a.talk?houseSound.shape():null
  if(s.group){
   const k=Math.min(w/640,h/400)
   c.translate((w-k*640)/2,(h-k*400)/2);c.scale(k,k)
   tableTake(c,s.cast,t,s.all)
  }else if(s.i){
   const scale=Math.min(w/436,h/475),p=ensemble.profiles[s.i]
   c.translate(w/2,h*.5+(p.H-p.eye-86)*scale);c.scale(scale,scale)
   a.rot=.2-.24*smooth((t-.33)/.87)+.08*Math.sin(t*1.44)
   a.gaze=-.56+.95*smooth((t-.57)/.23)-(s.i===5?1.1*smooth((t-1.55)/.32):0)
   a.atTable=s.i===4
   a.toast=smooth((t-.34)/1.12)*(1-smooth((t-3.14)/1.25))
   ensemble.render(c,a,t)
  }else if(s.speaking){
   const scale=Math.min(w/330,h/332)
   c.translate(w/2,h*.5+337*scale);c.scale(scale,scale)
   a.gaze=t<1.7?.03:-.65;a.rot=.06;a.writing=t<2.6
   performer(c,t,0,a.talk,a.gaze,0,a)
  }else{
   const scale=Math.min(w/330,h/332)
   c.translate(w*.5+44*scale,h*.5+343*scale);c.scale(scale,scale)
   const x=-109,y=-228
   c.fillStyle='#432220';c.fillRect(-600,y+4,548,142)
   c.fillStyle='#854332';c.fillRect(-600,y+10,546,9)
   c.fillStyle='#ca8246';c.fillRect(-600,y+9,546,2)
   c.fillStyle='#4b2821';c.beginPath();c.ellipse(-265,y,211,17,0,0,tau);c.fill()
   c.fillStyle='#a65735';c.beginPath();c.ellipse(-265,y-4,211,14,0,0,tau);c.fill()
   c.strokeStyle='#f0b46d';c.lineWidth=1.4;c.stroke()
   c.fillStyle='#461a1da6';c.beginPath();c.ellipse(x,y,25*(1-smooth((t-1.33)/.57)),3,0,0,tau);c.fill()
   const sip=t>2.63,f=a.h/552
   a.service=sip?{kind:'sip',before:s.held,elapsed:t-2.63}:{kind:'take',before:s.glass,elapsed:Math.max(0,t-.36),size:.196*f,x:x*f,y:y*f}
   a.rot=-.34-.16*smooth((t-2.63)/.57)+.16*smooth((t-5.6)/.75)
   a.gear.held=sip?s.after:s.held
   performer(c,t,0,false,a.gaze,0,a)
  }
  c.restore()
  return true
 }
 function tempo(){
  slow=!slow
  const k=M.querySelector('[data-k="tempo"]')
  if(k)k.textContent=slow?'Normal speed':'Half speed'
 }

 function leave(){
  scene=null;performer=null;room=null
  if(!a)return
  houseSound.stopSpeech();a=null;M.classList.remove('rehearsing')
 }
 function open(i=1){
  leave()
  if(!wardrobe[i])i=0
  houseSound.stopSpeech()
  a=dressActor(i)
  clock=0;previous=0;close=false;zoom=0;look=0
  const actions=[['take','Full take'],['walk','Walk'],['turn','Turn'],['sit','Sit & rise'],['habit','Gesture'],['talk','Speak'],['zoom','Close-up'],['wardrobe','Costume']]
  if(i===4)actions.push(['keys','At the piano'])
  if(i<6)actions.push(['glass','Glass'])
  pop('Blackwood Manor   /   Cast rehearsal','<div class="lineup">'+wardrobe.map(([k],j)=>btn('castStudy:'+j,k.split(' ')[0],j===i?'active':'plain')).join('')+'</div><div class="proscenium"><canvas id="soloAct" aria-label="'+wardrobe[i][0]+' in rehearsal"></canvas><div id="castLine"></div></div><div class="directions"><span>'+wardrobe[i][0]+'</span><select aria-label="Expression" id="feelings" style="width:auto">'+feelings.map((name,n)=>'<option value="'+n+'">'+name+'</option>').join('')+'</select></div><div class="cues">'+actions.map(([act,label])=>btn('cue:'+act,label,'small')).join('')+'</div>')
  el('feelings').onchange=e=>cue('face'+e.target.value)
  M.classList.add('rehearsing')
  const board=el('soloAct')
  board.style.backgroundImage='linear-gradient(#09121d30,#100b18a6),url('+(offline?backgrounds[2]:'2.jpg')+')'
  board.onpointermove=e=>{const r=board.getBoundingClientRect();look=(e.clientX-r.left)/r.width*2-1}
  board.onpointerleave=()=>look=0
  cue(calm?'idle':'take')
 }
 function cue(x){
  if(!a)return
  if(x==='wardrobe'){
   a.gear.condition=Object.keys(a.gear.condition||{}).length?{}:{damp:true,mud:true,wetHair:true,tear:true,untidy:true,smudge:true,dust:true,noGloves:a.i===1,missingButton:true,rolled:a.i===5}
   return
  }
  if(x==='zoom'){
   close=!close
   const btn=M.querySelector('[data-k="cue:zoom"]')
   if(btn)btn.textContent=close?'Full body':'Close-up'
   return
  }
  houseSound.stopSpeech();command=x;begin=clock;origin=a.x;startYaw=a.rot
  goal=origin<780?1230:330
  el('castLine').textContent=''
  a.gear={...gear(a.i,startingProps()),condition:a.gear.condition}
  if(a.i===6)a.gear.held=a.glass
  a.mood=x.startsWith('face')?Number(x.slice(4)):0
  a.soloMood=a.mood
  el('feelings').value=String(a.mood)
  a.lastAction=null;a.cue=null;a.service=null;a.x=0;a.phase=0
  if(a.joints){a.joints.began=0;a.joints.next=1.6;a.joints.nextHabit=3.2;a.joints.habitAt=-10;a.joints.last=0}
  if(a.expression){a.expression.time=0;a.expression.target=-1}
  if(!a.i)a.paint=makeInez()
  if(x==='talk'){
   const text=a.i===6?toastLine:plot[a.i].before
   el('castLine').textContent=text;houseSound.say(a.i,text)
  }
  if(x==='glass'){
   const held={...startingProps().glass,owner:a.i,slot:'hand'}
   a.gear.held={...held,fill:39}
   a.service={kind:'sip',before:held,elapsed:0}
  }
  for(let b of M.querySelectorAll('.cues button'))b.classList.toggle('active',b.dataset.k==='cue:'+x)
 }
 function frame(ms){
  if(!a)return false
  const cv=el('soloAct')
  if(!cv||!M.open){leave();return false}
  if(scene)return performanceFrame(cv,ms)
  const dt=previous?Math.min(.07,(ms-previous)*.001):.016;previous=ms;clock+=dt
  const i=a.i,p=i?ensemble.profiles[i]:callSheet[0],u=clock-begin,phase=a.phase
  blocking(a,u,command,a.soloMood)
  if(command==='glass')a.service.elapsed=u
  if(command==='talk'&&!i)a.writing=u<2.25
  if(command==='talk'&&!a.cue&&u>.25)ensemble.signal(a,'gesture',u)
  if(i===6&&command==='talk')a.toast=smooth(u/1.4)*(1-smooth((u-3)/1.3))
  if(Math.abs(look)>.01)a.gaze=look
  const land=i&&a.walk>.32&&Math.floor(phase/Math.PI)!==Math.floor(a.phase/Math.PI)
  a.speaking=command==='talk'&&(houseSound.speaking()||houseSound.lips())
  a.talk=a.speaking&&houseSound.lips()
  a.viseme=a.talk?houseSound.shape():null
  const w=cv.clientWidth,h=cv.clientHeight
  if(!w||!h)return true
  const px=Math.min(2,window.devicePixelRatio||1),c=cv.getContext('2d')
  if(cv.width!==Math.round(w*px)||cv.height!==Math.round(h*px)){cv.width=Math.round(w*px);cv.height=Math.round(h*px)}
  c.setTransform(px,0,0,px,0,0);c.clearRect(0,0,w,h)
  zoom+=((close?1:0)-zoom)*(1-Math.exp(-dt*6))
  const s=Math.min(h/520,w/475)*(1+zoom*1.18)
  const path=command==='walk'||command==='take'
  const extent=Math.min(w*.23,170*s)
  const advance=path?Math.min(1,a.x/([162,111,116,149,127,102,113][i]*2.13)):0
  const x0=w/2+(path?extent*(1-zoom)*(advance*1.6-.86):0)
  cv.style.backgroundPosition=(45+advance*18)+'% 60%'
  const y0=h*.5+(207+zoom*(a.h-(p.eye+74)*a.h/p.H-207-a.sit*100))*s
  if(land)houseSound.foot(i,Math.floor(a.phase/Math.PI)%2?-1:1,'wood',.49,0)
  c.save();c.translate(x0,y0);c.scale(s,s)
  c.fillStyle='#0c0a14a8';c.beginPath();c.ellipse(0,1,96,10,0,0,tau);c.fill()
  drawPlayer(c,a,u,command==='sit'?1:command==='take'?smooth((u-5.71)/.68)*(1-smooth((u-9.72)/.53)):0)
  c.restore()
  return true
 }
 return {open,cue,frame,leave,preview,tempo}
})()
