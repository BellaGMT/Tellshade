// Studio playback is isolated from case state and the detective's transcript.
const audition=(()=>{
 const names=['Inez Rios','Vera Blackwood','Ada Finch','Bram Vale','Luc March','Nell Pike','Gideon Blackwood']
 const prompts=['Introduction','Small talk','Suspicion','Whisper','Anger','Fright','Call for help','Laughter','Grief','Library line']
 const titles=['A cry for help','Across the house','Father','An order','In confidence','The accounts','An interruption','Walking away']
 const shots=[[[5,5,1.3],[5,6,.5]],[[5,6,.42],[2,5,-.52],[0,5,.15]],[[1,8,.96]],[[3,4,.59]],[[4,3,.72]],[[2,10,.59],[2,11,.15],[2,15,.15]],[[1,10,.42],[3,10,-.37],[1,11,-.18],[2,13,-.51]],[[3,13,.39],[3,11,.66]]]
 const art={},all=names.map((_,i)=>i)
 let active=false,mode=0,id=0,k=0,scene=0,planNow,start,clock=0,playing=false,order=[],at=0,guess=-1,points=0,heard=false
 function plan(n,list=shots[n]){
  let end=0
  const events=list.map(([i,key,gap])=>{
   const clip=reels[i][key],text=takes[i][key],role=deliveryLibrary.get(i,text),start=end+gap
   end=start+clip[1]
   const far=n===1&&i===5
   return {i,key,start,end,clip,role,text,far,pan:far?.65:n===4?-.14:0,level:far?.46:1,filter:far?1380:16500,echo:far?.21:role.projection==='call'?.103:.017}
  })
  return {n,events,duration:end+(n===2?1.6:.91),people:{}}
 }
 function paint(c,q,t,blind=false){
  const n=q.n,live=q.events.filter(e=>t>=e.start&&t<e.end)
  const current=live.at(-1)||q.events.find(e=>e.start>t)||q.events.at(-1)
  const ramp=(a,b)=>{let x=Math.max(0,Math.min(1,(t-a)/(b-a)));return x*x*(3-2*x)}
  const text=(s,x,y,font,col='#fff2d6',align='center')=>{c.font=font+' Georgia';c.textAlign=align;c.fillStyle=col;c.fillText(s,x,y)}
  function room(r,x=0,width=1120,z=1.23,cx=900,cy=417,dead=false){
   if(!art[r]){const im=art[r]=new Image();im.src=offline?backgrounds[r]:r+'.jpg'}
   c.save();c.beginPath();c.rect(x,0,width,630);c.clip()
   c.translate(x+width*.5,281);const scale=z*(1+.045*ramp(0,q.duration))*.7
   c.scale(scale,scale);c.translate(-cx,-cy)
   if(art[r].naturalWidth>4)c.drawImage(art[r],0,0,1800,900)
   if(dead)fallenHost(c)
   c.fillStyle='#06162261';c.fillRect(0,0,1800,900);c.restore()
  }
  function person(i,x,y,h,angle,mood=0,walk=0,drop=0,down=.12){
   const a=q.people[i]??=dressActor(i)
   let e=q.events.findLast(e=>e.i===i&&t>=e.start-.33)
   const dt=Math.max(.001,t-(a.prev??t));a.prev=t
   a.spin=Math.max(-4,Math.min(4,((a.lastRot??angle)-angle)/-dt));a.rot=a.lastRot=angle
   a.phase+=Math.abs(x-(a.px??x))*Math.PI/((ensemble.profiles[i]?.step||108)*h/sizeAtMark[i]);a.px=x
   Object.assign(a,{x,y,h,down,mood,walk,sit:drop,gaze:Math.sin(angle)*1.28,listen:!!live.length,pauseMusic:true})
   a.speaking=live.includes(e);a.score=null
   if(e){
    const elapsed=e.media&&!e.media.paused?e.media.currentTime:t-e.start
    deliveryLibrary.direct(a,e.role,Math.max(0,elapsed+.33),Math.min(1,1-(t-e.end)/e.role.hold))
    a.viseme=a.speaking?deliveryLibrary.sample(e.clip,elapsed,e.role):null
   }
   a.talk=!!a.viseme?.active
   if(n===0&&i===5){a.reaching=drop>.14;a.down=down}
   if(n===2&&i===1){a.reaching=t>1;a.down=.94}
   c.save();c.translate(x,y);c.fillStyle='#140b18aa';c.beginPath();c.ellipse(0,0,h*.22,h*.036,0,0,Math.PI*2);c.fill()
   drawPlayer(c,a,t);c.restore()
  }
  c.save();c.fillStyle='#0a1b1f';c.fillRect(0,0,1120,630)
  if(blind){
   const a=live[0],ix=a?Math.floor((t-a.start)/.04):0
   for(let j=-40;j<=40;j++){
    let y=4+13*Number(a?.clip[4][ix+j]||0)
    c.fillStyle=j===0?'#fee1a9':'#b7955e';c.fillRect(558+11*j,295-y*.5,4,y)
   }
   text('Who is speaking?',560,180,'italic 46px')
  }else if(n===0||n===2){
   room(6,0,1120,1.55,1125,420,true)
   const v=n===0,step=ramp(.08,1.32),rise=v?ramp(q.events[1].start-.68,q.events[1].start+.3):0
   person(v?5:1,172+216*step,482,v?396:441,1.23-.44*step-1.53*rise,5,Math.sin(step*Math.PI),ramp(.78,1.92)*(1-rise)*.63,.86-.98*rise)
  }else if(n===1){
   for(const j of [0,1]){
    c.save();c.beginPath();c.rect(560*j,0,560,630);c.clip();room(j?2:5,560*j,560,1.3)
    const step=ramp(j?3.8:2.5,q.duration)
    person(j?0:2,560*j+250+step*246,561,j?491:454,-.44+1.34*ramp(.45+j*.23,1.24+j*.23)+step*.46,t>1?5:0,Math.sin(Math.PI*step))
    c.restore()
   }
   c.fillStyle='#ddb879';c.fillRect(558,0,4,504)
  }else if(n===3||n===6){
   room(1);person(2,859,647,524,-.63,5);person(1,253,668,572,.64,10);person(3,550,711,659,n===6?-.53+.84*ramp(3,5):.48-.84*ramp(1,2.6),3)
  }else if(n===4){
   room(4);person(0,705,718,597,-.85,1,0,0,-.3);person(4,399+53*ramp(.15,1),724,682,.87,1)
  }else if(n===5){
   room(5);person(0,872,750,680,-.88,1);person(2,403,731,624,.45+.17*Math.sin(t*2),7,0,0,.6*Math.sin(2.4*t))
  }else if(n===7){
   room(2);const u=ramp(1.15,q.duration-.24)
   person(3,283,511,455,.51+.3*ramp(2,3),1)
   person(0,508+461*u,524,449,-.6+2.03*ramp(.83,1.7),0,Math.sin(u*Math.PI))
  }else{
   room([8,1,5,2,4,3,1][current.i])
   person(current.i,561,782,713,.24+.13*Math.sin(t*1.6))
  }
  const grad=c.createLinearGradient(0,444,0,600);grad.addColorStop(0,'#09171900');grad.addColorStop(1,'#081317fa');c.fillStyle=grad;c.fillRect(0,444,1120,186)
  if(!blind){
   let top=n>=0?'0'+(n+1)+'   /   '+titles[n]:names[current.i]
   c.fillStyle='#09171bed';c.fillRect(0,0,1120,48)
   text('T E L L S H A D E',30,32,'bold 21px','#e5c687','left');text(top,1087,33,'italic 25px','#f5e3bf','right')
   let lines=[]
   for(const e of live){
    const label=e.far?'Unknown voice':names[e.i].split(' ')[0]
    let row=label+'    /   '
    for(let word of (e.text.startsWith('@')?'♪':e.text).split(' ')){
     c.font='28px Georgia'
     if(c.measureText(row+word).width>1018){lines.push(row);row=''}
     row+=word+' '
    }
    lines.push(row.trim())
   }
   lines.forEach((row,j)=>text(row,560,595-(lines.length-1-j)*35,'28px'))
  }
  c.restore()
 }
 function stop(){for(const e of planNow?.events||[])e.media?.pause();playing=false}
 function leave(){if(active){stop();active=false;houseSound.dimmer(false)}}
 function stage(p,run=true){
  stop();planNow=p;clock=0;start=performance.now();playing=run
  if(run){houseSound.stopSpeech();if(!sound)houseSound.toggle();houseSound.activate();houseSound.dimmer(true)}
  for(const e of p.events){
   const a=e.media=new Audio(e.clip[0]);a.volume=e.level*Math.max(.12,houseSound.level());a.preload='auto'
   houseSound.spatial(a,e)
  }
  screen()
 }
 function screen(){
  const bar=(list,action,chosen)=>'<div class="takes">'+list.map((x,j)=>btn(action+':'+j,x,(j===chosen?'primary ':'')+'small')).join('')+'</div>'
  const breaths=reels[id].flatMap((clip,k)=>k>=17&&clip?[btn('hearTake:'+k,'Take '+(k-16),'small')]:[]).join('')
  const card='<canvas width="1120" height="630" id="listening"></canvas>'
  const controls=btn('repeatTake','Replay','primary small')+btn('hush',playing?'Pause':'Play','small')
  let body=bar(['Auditions','Blind test','Screen tests'],'listenTab',mode)
  if(!mode){
   const p=deliveryLibrary.cast[id]
   body+=bar(names.map(t=>t.split(' ')[0]),'castVoice',id)+card+bar(prompts,'hearTake',k)
   body+='<div class="takes">'+controls+btn('compareCast','Compare all seven','small')+'</div><p class="dim">'+p.accent+' · '+p.cadence+'</p><details><summary>Nonverbal takes</summary><div class="takes">'+breaths+'</div></details>'
  }else if(mode===1){
   body+=card+'<div class="takes">'+controls+meta('Voice '+(at+1)+' / 7 · Score '+points)+'</div>'
   if(guess<0)body+=bar(names,'guessVoice',-1)
   else body+='<div class="takes">'+(guess===order[at]?'Correct. ':'That was ')+names[order[at]]+btn('blindNext',at===6?'Try again':'Next voice','primary small')+'</div>'
  }else body+=card+bar(titles,'screenTest',scene)+'<div class="takes">'+controls+'</div>'
  pop('The voice room', '<section class="listening">'+body+'<div id="audioWarning" role="status"></div></section>')
  M.style.width='960px';M.style.maxWidth='96vw'
 }
 function blind(){guess=-1;heard=false;stage(plan(-1,[[order[at],9,.12]]))}
 function command(cmd,x){
  if(cmd==='voices'){active=true;mode=0;k=0;stage(plan(-1,[[id,k,.21]]),false);return true}
  if(!active)return false
  const j=Number(x)
  if(cmd==='listenTab'){
   mode=j
   if(j===1){order=shuffle(all);at=points=0;blind()}
   else stage(j?plan(scene):plan(-1,[[id,k,.15]]))
  }else if(cmd==='guessVoice'&&mode===1&&guess<0){
   if(!heard){el('audioWarning').textContent='Listen to the voice first.';return true}
   guess=j;if(j===order[at])points++;screen()
  }else if(cmd==='blindNext'){if(++at===7){order=shuffle(all);at=points=0}blind()}
  else if(cmd==='castVoice'||cmd==='hearTake'){if(cmd==='castVoice')id=j;else k=j;stage(plan(-1,[[id,k,.13]]))}
  else if(cmd==='screenTest'){scene=j;stage(plan(j))}
  else if(cmd==='compareCast'){k=9;stage(plan(-1,all.map(i=>[i,9,.4])))}
  else if(cmd==='repeatTake'||cmd==='hush'&&clock>=planNow.duration)stage(plan(planNow.n,planNow.events.map((e,j,l)=>[e.i,e.key,e.start-(l[j-1]?.end||0)])))
  else if(cmd==='hush'){
   if(playing){stop();for(const e of planNow.events)if(clock<e.end)e.fired=false}
   else{houseSound.stopSpeech();if(!sound)houseSound.toggle();houseSound.activate();houseSound.dimmer(true);start=performance.now()-clock*1000;playing=true}
   screen()
  }else return false
  return true
 }
 function frame(ms){
  if(!active)return false
  const cv=el('listening');if(!M.open||!cv){leave();return false}
  if(playing){
   clock=Math.min(planNow.duration,Math.max(0,(ms-start)/1000))
   for(let e of planNow.events)if(!e.fired&&clock>=e.start&&clock<e.end){
    e.fired=true
    if(clock-e.start>.08)e.media.currentTime=clock-e.start
    e.media.play().then(()=>{heard=true}).catch(()=>{if(active&&el('audioWarning'))el('audioWarning').textContent='Press Replay to enable audio.'})
   }
   if(clock>=planNow.duration){stop();houseSound.dimmer(false);screen()}
  }
  paint(el('listening').getContext('2d'),planNow,clock,mode===1&&guess<0)
  return true
 }
 return {plan,art,paint,command,frame,leave}
})()
