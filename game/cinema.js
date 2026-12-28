// The cut list is public. No deal, proof, private feed or role flag reaches the camera.
const eyeCuts={
 discovery:[5.5,[.5,1,1.4,1.8,2,2.2],'cut-discovery.mp3','Lights return'],
 duel:[2.25,[.05,.72],'cut-duel.mp3','Confrontation'],
 witness:[3.2,[.07,.61,1.09],'cut-witness.mp3','A third pair of eyes'],
 hearing:[3.7,[.06,.36,.64,.87,1.13,1.35],'cut-hearing.mp3','Testimony'],
 ballot:[4.1,[.04,.31,.55,.79,1.03,1.28],'cut-ballot.mp3','The vote'],
 final:[9.6,[.88,1.12,1.32,1.52,1.71,1.9],'cut-final.mp3','Daybreak']
}
function eyeInk(c,x,y,r,h,j,light,tint){
 c.save();c.translate(x,y)
 const blot=(a,b,w,z,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(a,b,w,z,0,0,Math.PI*2);c.fill()}
 const q=light.glow
 blot(0,0,r*1.17,h*1.06,'#19121c')
 blot(0,h*.08,r*.93,h*.88,tint)
 blot(.05*r,0,r*.74,h*.84,'#170f1c')
 c.globalAlpha*=.65+.34*q
 const x0=r*(light.pan*.47-.31+j*.06)
 blot(x0,-.38*h,r*.27,h*.164,'#fff6d7')
 blot(x0+.48*r,-.5*h,r*.103,h*.064,'#fffbee')
 blot(-.48*r,.49*h,r*.29,h*.067,'#eeb772a6')
 c.restore()
}
// Every camera samples the original vector rig with its own joint and eyelid histories.
function reactionTake(kind,ids,ward={},end=null,seed=0,reduced=false){
 const [duration,starts,src,title]=eyeCuts[kind]
 const final=kind==='final',find=kind==='discovery',vote=kind==='ballot'
 const clamp=x=>Math.max(0,Math.min(1,x)),r=(t,a,b)=>{const z=clamp((t-a)/(b-a));return z*z*(3-2*z)}
 const mix=(x,y,z)=>x+(y-x)*z
 const actors=ids.map((i,j)=>{
  const a=dressActor(i)
  a.gear=ward[i]||a.gear
  a.cine={glow:0,pan:0}
  return a
 })
 const n=ids.length
 const keep=final&&end?ids.indexOf(end.k):-1
 const missed=keep>=0&&end.winner>=0&&end.winner!==end.k?ids.indexOf(end.winner):-1
 const leave=ids.map((_,j)=>j).filter(j=>j!==keep&&j!==missed)
 if(missed>=0)leave.push(missed)
 const joins=[4,5,3,2,1,0,1]
 function gaze(a,j,t,u){
  const i=a.i
  const foil=ids.indexOf(joins[i]),look=foil>=0&&n>2&&t>2.7?Math.sign(foil-j):j%2?-1:1
  const flick=(u,d,w=.09)=>r(u,d,d+w)
  const at=[.41,.57,.31,.73,.24,.66,.62][i]+(seed%5)*.032
  const attention=flick(u,at)-flick(u,at+1.53+.12*(i%3))
  const second=flick(u,at+1.91)-flick(u,at+2.83)
  const settle=flick(u,3.3+.16*j)
  const shock=find?r(t,3.46,3.56)*(1-r(t,3.59,4)):0
  const side=(n===2?(j?-1:1):look)*(.42+.29*attention-.65*second-.51*settle)
  const stress=[2,1,5,3,7,9,10],quiet=[12,1,9,10,1,1,10],press=[1,10,7,3,1,12,10]
  let m=(find?stress:kind==='duel'?press:quiet)[i]
  if(u>1.25+(i%3)*.23)m=(find?[1,8,7,10,10,1,1]:[1,1,10,1,9,12,1])[i]
  if(vote&&u>1.7)m=[12,1,7,10,1,9][i]
  if(final&&u>3.2)m=[9,10,5,3,7,1][i]
  if(j===missed&&t>5.85)m=2
  if(j===keep&&t>7.35)m=0
  a.mood=m
  a.gaze=(n===2?(j?-.18:.18):0)+side*(i===4&&u>1.55?.32:1)+.055*Math.sin(3*t+i)+.045*Math.sin(t*15+j)
  a.rot=side*.145+.027*Math.sin(t*2.5+i)
  a.down=(find?.62*(1-attention):.09)+.087*Math.sin(t*3.5+i)-.22*shock
  if(j===keep&&t>7.36){a.gaze*=1-r(t,7.36,7.71);a.down*=1-r(t,7.36,7.71)}
  const wink=x=>r(x,0,.06)*(1-r(x,.081,.184))
  const b=([2.19,2.78,.54,3.86,1.47,2.14,2.65][i]+.071*(seed%4))
  a.brows={1:i===1?.58*attention:.12*attention,'-1':i===3?-.25:.13*second}
  a.lids={}
  for(const k of [-1,1]){
   const f=u-k*.008
   a.lids[k]=Math.max(.14*attention*(k===1?.96:.42),wink(f-b),i===2?wink(f-b-.29):0,wink(f-b-3.68),shock*.24)
  }
  a.cine.glow=shock+.21*Math.sin(3*t+i)+.27
  a.cine.pan=Math.sin(1.15*t+i)*.65+.32*side
 }
 const room=new Image(),library=new Image()
 if(!room.naturalWidth)room.src=offline?backgrounds[1]:'1.jpg'
 if(!library.naturalWidth)library.src=offline?backgrounds[6]:'6.jpg'
 const wideCast=final?ids.map((i,j)=>({...dressActor(i),gear:actors[j].gear})):null
 function scene(c,w,h,time,lib){
  const im=lib?library:room
  c.save()
  c.fillStyle='#100c17';c.fillRect(0,0,w,h)
  const z=(lib?Math.max(w/870,h/610):Math.max(w/1800,h/900))*(1+.12*time)
  c.translate(w/2,h/2);c.scale(z,z);c.translate(lib?-1180:-900,lib?-463:-450)
  if(im.naturalWidth>5)c.drawImage(im,0,0,1800,900)
  if(lib)fallenHost(c)
  c.fillStyle=lib?'#050c2459':'#15091888';c.fillRect(0,0,1800,900)
  if(!lib&&wideCast)wideCast.forEach((b,j)=>{
   c.save();c.translate(900+(j-2.5)*Math.min(208,w/z/6.2),706)
   const size=Math.min(1.38,w/z/840)
   c.scale(size,size);b.rot=(2.5-j)*.12;b.gaze=Math.sin(j*3+time)
   b.h=sizeAtMark[b.i];drawPlayer(c,b,time);c.restore()
  })
  c.restore()
 }
 function paint(c,w,h,t){
  if(!reduced&&((find&&t<.92)||(final&&t<1.42)))scene(c,w,h,t,find)
  const narrow=w/h<.97
  const strips=narrow||kind==='hearing'||vote
  const rows=strips?n:n<4?1:Math.ceil(n/2)
  const columns=strips?1:n<4?n:2
  const roll=final?r(t,7.07,7.94):0
  const slide=reduced?0:1
  const ft=final?r(t,8.04,9.33):0
  const alpha=reduced?1:r(t,starts[0]-.02,starts[0]+.16)*(1-r(t,duration-.31,duration))
  if(alpha===0)return
  c.save();c.globalAlpha*=alpha;c.lineCap='round';c.lineJoin='round'
  c.fillStyle='#0c0b17';c.fillRect(0,0,w,h)
  const cell=(x,y)=>{
   const phase=slide*Math.sin(1.4*t+y)*.013
   const dx=columns===2?[.045,-.069,.071,-.038][y%4]+phase:columns===3?(x===1?.065:-.021)+.11*(.5-y)+phase:.09*(1-2*y)
   const dy=rows===2?.063:rows===3?.046:.09/rows
   return [w*(x/columns+(x>0&&x<columns?dx:0)),h*(y/rows+(y>0&&y<rows?dy*(y%2?1:-1)*(x===0?-.74:x===1?1:-.65):0))]
  }
  const order=actors.map((_,j)=>j).sort((x,y)=>(x===keep)-(y===keep))
  for(const j of order){
   const a=actors[j],i=a.i
   const start=starts[j],u=t-start
   const enter=reduced?1:r(u,0,find&&j===0?.39:.24)
   if(!enter)continue
   const out=final&&keep>=0&&j!==keep?r(t,4.46+.49*leave.indexOf(j),5.12+.49*leave.indexOf(j)):0
   if(out>=1)continue
   const x=j%columns,y=Math.floor(j/columns)
   const wide=y===rows-1&&n%2&&columns===2
   const quad=[cell(x,y),cell(wide?columns:x+1,y),cell(wide?columns:x+1,y+1),cell(x,y+1)]
   if(!reduced&&!strips&&rows>1&&y<rows-1){
    const z=r(t,starts[(y+1)*columns],starts[(y+1)*columns]+.17)
    for(const k of [2,3])quad[k][1]=mix(h,quad[k][1],z)
   }
   const grow=slide*(j===keep&&roll>0?roll:j===0&&!vote&&kind!=='hearing'?1-r(t,starts[1]??0,((starts[rows===1?n-1:Math.min(n-1,3)]??.1)+.23)):j===keep?roll:0)
   const push=(j%2?1:-1)*slide*((1-enter)*(j?1.09:0)+out*.39)
   const points=quad.map(([px,py],a)=>[mix(px,a===1||a===2?w:0,grow)+push*w,mix(py,a>=2?h:0,grow)])
   const mid=k=>points.reduce((s,p)=>s+p[k],0)/4
   const cx=mid(0),cy=mid(1)
   const pw=(points[1][0]+points[2][0]-points[0][0]-points[3][0])/2
   const ph=(points[2][1]+points[3][1]-points[0][1]-points[1][1])/2
   const q=new Path2D()
   points.forEach(([a,b],j)=>j?q.lineTo(a,b):q.moveTo(a,b));q.closePath()
   c.save();c.clip(q)
   const back=['#392128','#371528','#203944','#252f26','#1b213b','#133c3e','#28252c'][i]
   c.fillStyle=back;c.fillRect(0,0,w,h)
   gaze(a,j,t,u)
   const zoom=1+slide*(.083*r(u,0,2.72)+.095*r(u,3,7)+.12*roll)
   const res=i===0?1.69:1
   const size=Math.min(pw/(i===3?166:i===2?157:145),ph/(i===0?101:82))
   let f=size*zoom*(find&&!j&&!reduced?.52+.48*r(t,.48,1):1)
   if(strips&&pw/ph>3.2)f=Math.min(pw/174,ph/(i?57:79))*zoom
   if(j===keep)f=mix(f,Math.min(w/290,h/300),ft)
   const shift=(j%2?1:-1)*Math.max(0,pw-f*184)*.243
   const X=cx+shift*(1-ft)-a.rot*66*f,Y=cy+f*(3-15*ft)
   c.save()
   c.translate(X,Y);c.rotate(slide*(j%2?.022:-.028));c.scale(f*res,f*res)
   if(!i){a.paint(c,t+1,a.mood,false,a.gaze,a.down,a)}
   else{ensemble.render(c,a,t+1)}
   c.restore()
   const edge=c.createLinearGradient(cx-pw*.57,cy,cx+pw*.57,cy)
   edge.addColorStop(0,'#08091af8');edge.addColorStop(.26,'#0c102421');edge.addColorStop(.48,'#fcb65b09');edge.addColorStop(.72,'#12112721');edge.addColorStop(1,'#080716ef')
   c.fillStyle=edge;c.fillRect(0,0,w,h)
   const wash=c.createLinearGradient(cx-28*f,cy-54*f,cx+14*f,cy+61*f)
   wash.addColorStop(0,'#140c25b8');wash.addColorStop(.48,'#120c1d00');wash.addColorStop(1,'#17091793')
   c.fillStyle=wash;c.fillRect(0,0,w,h)
   const dir=(j%2?-1:1),sx=X+f*dir*(49+13*a.cine.pan)
   c.fillStyle=['#fabb5933','#fca1812e','#96d0fe30','#b6c5ac26','#d8acfa24','#87d8dd24','#ffe7b827'][i]
   c.beginPath();c.moveTo(sx-24*f,cy-2*ph);c.lineTo(sx+18*f,cy-2*ph);c.lineTo(sx+52*f,cy+2*ph);c.lineTo(sx+19*f,cy+2*ph);c.fill()
   if(find&&!reduced){
    c.fillStyle='rgba(164,207,255,'+(.36*r(t,3.46,3.56)*(1-r(t,3.57,3.99)))+')';c.fillRect(0,0,w,h)
   }
   if(final&&missed>=0&&t>5.64&&t<7.15&&j!==missed)outShade(.7*r(t,5.64,6.29)*(1-r(t,6.7,7.15)))
   function outShade(v){c.fillStyle='rgba(8,6,15,'+v+')';c.fillRect(0,0,w,h)}
   outShade(Math.max(out,1-enter,find?.45*(1-r(u,0,.6)):0,final?.53*(1-r(u,.4,1.6)):0))
   c.restore()
   if(n>1&&grow<.999){
    c.strokeStyle='#110c19';c.lineWidth=Math.max(6,w*.008);c.stroke(q)
    c.strokeStyle='#ddb977';c.lineWidth=Math.max(1,w*.0012);c.stroke(q)
   }
  }
  if(final&&missed>=0&&t>5.68&&t<7.19){
   c.save();c.globalAlpha*=r(t,5.68,5.93)*(1-r(t,6.82,7.19))
   c.fillStyle='#120d18ed';c.fillRect(0,h*.845,w,h*.155)
   c.font='italic '+Math.min(h*.067,w*.045)+'px Georgia,serif';c.textAlign='center';c.fillStyle='#ffe6aa'
   c.fillText('The vote fell on '+names[ids[missed]]+'.',w*.5,h*.938);c.restore()
  }
  c.restore()
 }
 return {paint,ids,src,duration,title,actors}
}

function fallenHost(c){
 const oval=(x,y,a,b,color)=>{c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);c.fillStyle=color;c.fill()}
 const path=(p,f,s,w=3)=>{const a=new Path2D(p);if(f){c.fillStyle=f;c.fill(a)}if(s){c.lineWidth=w;c.strokeStyle=s;c.stroke(a)}}
 const line=(p,s,w)=>path(p,null,s,w)
   c.save();c.translate(1242,541);c.scale(.93,.93);c.rotate(-.035)
   oval(12,14,179,22,'#080b10b3')
   const k='#100f17'
   path('M-20 -32L77 -25L120 -11L154 -7L154 13L65 10L-8 16Z','#191b24',k,4)
   path('M61 -17L129 -22L145 -18L138 -4L75 6L-9 -3Z','#232534',k)
   path('M134 -24L151 -48L161 -41L153 -14L135 -1ZM141 -8L172 -6Q191 3 183 10L145 14Z','#211924',k,3)
   path('M-98 -5Q-92 -52 -44 -48L10 -41L30 8L-72 14Z','#273436',k,3)
   path('M-47 -45L-17 -38L-12 11L-33 -7L-22 -11Z','#485657',k,2)
   path('M-92 -32L-60 -37L-66 0L-94 6Z','#cfbc98',k,2)
   path('M-77 -22L-59 -21L-61 -4L-79 -9Z','#711b2a',k,2)
   path('M-149 -6Q-157 -37 -128 -52L-99 -43L-81 -16L-94 10H-134Z','#ae664b',k)
   path('M-143 0L-162 -4L-151 -20L-167 -17Q-159 -68 -116 -59L-97 -66L-82 -39L-89 -20L-121 -31L-114 -16Z','#b0a388',k)
   line('M-147 -31Q-137 -50 -108 -48','#756a5c',4)
   path('M-87 -28L-105 -16L-86 -14L-79 -6Z','#e0c89f',k,2)
   path('M-56 -30Q-42 -33 -14 -3L-59 26L-75 9L-45 -6Z','#233032',k)
   path('M-74 7L-58 24L-71 30L-87 14Z','#c7b796',k,2)
   path('M-82 13Q-96 12 -115 23L-132 29Q-122 38 -102 33L-74 28Z','#bb7654',k,2)
   line('M-123 30L-102 25M-112 33L-98 28','#794530',2)
   c.restore()
}

const director=(()=>{
 const cv=el('irisFilm'),cover=el('iris'),bar=el('irisNav')
 let live=null,pending=null,lastPrivate=-1e6
 const demos={discovery:[0,1,3,2,4,5],duel:[1,4],witness:[0,3,2],hearing:[6,1,4],ballot:[5,3,2,4,1,0],final:[3,2,5,1,0,4]}
 function view(){
  pop('Tellshade   /   Screen tests','<h2>Between glances</h2><p>Choose a scene to play full screen. The verdict here is fictional and independent of your case.</p><div class="stack">'+Object.keys(demos).map((k,j)=>tile('screen:'+k,eyeCuts[k][3],['The library · six reactions','Vera and Luc','Inez, Bram and Ada','Gideon at supper','Six silent ballots','A mistaken verdict'][j],'0'+(j+1))).join('')+'</div>')
 }
 function stop(resume=true){
  if(!live)return
  const o=live;live=null;o.audio?.pause()
  cover.hidden=true;A.inert=false
  houseSound.dimmer(false)
  if(resume){
   if(o.demo)view()
   else o.done?.()
  }
 }
 function begin(kind,ids,options={}){
  if(!ids.length||!cv||!cover)return false
  if(live)stop(false)
  const demo=options.demo,ward={}
  if(!demo)for(const i of ids)ward[i]=costume(i,s.things)
  const take=reactionTake(kind,ids,ward,options.end,options.seed||0,calm)
  const lag=options.lag||0
  if(lag>=take.duration-.3)return false
  if(demo)M.close()
  if(M.open)return false
  const o=live={take,demo,done:options.done,at:performance.now()-lag*1000,phase:s?.p}
  if(!demo&&kind==='final'&&s.p===8&&s.end&&!calm)o.coda=returnShot(s)
  if(!demo)world.stop()
  if(!demo&&kind==='final')o.done=()=>houseSound.say(s.end.k,plot[s.end.k].last)
  cover.hidden=false;A.inert=true
  bar.textContent=demo?'Return to screen tests':'Skip'
  bar.focus?.({preventScroll:true})
  houseSound.dimmer(true)
  if(sound&&!D.hidden){
   const a=o.audio=new Audio(take.src)
   a.volume=houseSound.cinemaLevel()
   if(lag>0)a.currentTime=lag
   a.play().catch(()=>{})
  }
  frame(performance.now())
  return true
 }
 function fire(e,eyes=[],done){
  const ids=reactionRoster(s,e,eyes)
  return begin(e.kind,ids,{seed:e.seed,done,lag:e.lag,end:e.kind==='final'?s.end:null})
 }
 function frame(now){
  if(pending&&!live){
   const e=pending;pending=null
   if(s?.p===3&&s.room===6&&!M.open){
    if(world.visible())world.draw(now)
    fire(e,world.visible()?world.sight():[])
   }
  }
  if(!live)return false
  const o=live,t=Math.max(0,(now-o.at)*.001)
  if(t>=o.take.duration){
   if(o.coda){
    if(t<o.take.duration+4.2){
     o.coda(cv,t-o.take.duration)
     return true
    }
   }
   stop();return true
  }
  if(!o.demo&&o.phase!==s?.p){stop(false);return false}
  if(o.audio){
   o.audio.volume=sound&&!D.hidden?houseSound.cinemaLevel():0
   if(o.audio.readyState>=2&&Math.abs(o.audio.currentTime-t)>.19)o.audio.currentTime=t
  }
  const w=cv.clientWidth,h=cv.clientHeight
  if(!w||!h)return true
  const d=Math.min(2,window.devicePixelRatio||1,2048/Math.max(w,h))
  if(cv.width!==Math.round(w*d)||cv.height!==Math.round(h*d)){cv.width=Math.round(w*d);cv.height=Math.round(h*d)}
  const c=cv.getContext('2d');c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h)
  const time=calm?(o.take.duration===9.6?(t<6?3.2:9.19):Math.min(2.61,o.take.duration-.39)):t
  o.take.paint(c,w,h,time)
  return true
 }
 function phase(v,fresh){
  stop(false);pending=null
  const lag=Math.max(0,(v.clock-v.cue)/1000)
  if(fresh||!Number.isFinite(lag))return
  const kind=({3:'discovery',4:'hearing',7:'ballot',8:'final'})[v.p]
  if(!kind)return
  const e={kind,lag,seed:Math.floor(v.cue/100)%17}
  if(kind==='discovery'&&!world.visible())pending=e
  else if(kind==='discovery')return
  else fire(e)
 }
 function shared(old,v){
  if(!old||!v||old.p!==v.p||![4,6].includes(v.p)||M.open||live||houseSound.speaking()||world.cameo)return
  const m=v.feed.filter(f=>f.uid>(old.feed.at(-1)?.uid||0)&&f.p===v.p&&f.to===-1&&f.exchange).at(-1)
  if(!m)return
  const lag=Math.max(0,(v.clock-v.cue-m.ms)/1000)
  const pair=[m.from,m.exchange.target]
  if(m.exchange.type==='pitch'&&!pair.includes(v.i))pair.push(v.i)
  const ids=reactionRoster(v,{pair})
  if(ids.length<2||lag>1.7)return
  begin(ids.length===3?'witness':'duel',ids,{seed:m.uid,lag})
 }
 function challenge(i,reply){
  if(guest!==i||M.open||live||performance.now()-lastPrivate<18000||!s.near.includes(i))return false
  lastPrivate=performance.now()
  const third=s.assembly?.find(z=>z!==s.i&&z!==i)
  if(s.social?.call?.k==='accuse'&&third!=null)return fire({kind:'witness',pair:[s.i,i,third]},[i],reply)
  return fire({kind:'duel',pair:[s.i,i]},[i],reply)
 }
 function command(cmd,x){
  if(cmd==='cinema'){view();return true}
  if(cmd==='screen'&&Object.hasOwn(demos,x)){
   begin(x,demos[x],{demo:true,end:x==='final'?{k:5,winner:2}:null});return true
  }
  if(cmd==='cutEnd'){stop();return true}
  return false
 }
 D.addEventListener('keydown',e=>{
  if(!live)return
  if(['Escape','Enter',' '].includes(e.key))stop()
  e.preventDefault();e.stopImmediatePropagation()
 },true)
 return {phase,shared,challenge,frame,stop,command,arrivals:ids=>{pending={kind:'witness',pair:[s.i,...ids]}},discover:()=>{pending={kind:'discovery',lag:0,seed:0}},get active(){return !!live}}
})()

// Daybreak only. This is a reconstruction from the revealed register and the
// service ledger. No unseen movement is added to the player's notebook.
function returnShot(v){
 const {k,door,ledger}=v.end
 const mark=id=>v.docs.find(q=>q.id===id)?.val||''
 const load=r=>{const im=new Image();im.src=offline?backgrounds[r]:r+'.jpg';return im}
 const desk=load(6),doorway=load(door==='Gallery'?2:3),actor=dressActor(k)
 const past=ledger.findIndex(e=>e[6]==='Bell desk')
 actor.gear=costume(k,replayDress(ledger,past))
 return (canvas,t)=>{
  const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height
  const step=t>1.82,u=step?t-1.82:t,im=step?doorway:desk
  c.save();c.resetTransform()
  c.fillStyle='#0e0c14';c.fillRect(0,0,w,h)
  const sc=Math.max(w/1630,h/798)*(1+u*.034)
  c.save();c.translate(w*.5,h*.46);c.scale(sc,sc);c.translate(step?-820:-1150,-465)
  if(im.naturalWidth>5)c.drawImage(im,0,0,1800,900)
  if(!step)fallenHost(c)
  c.fillStyle='#10102792';c.fillRect(-200,0,2200,1000)
  c.translate(step?710+u*122:1000,682)
  actor.rot=step?1.32:.91+.25*u;actor.gaze=.76;actor.down=step?0:.61
  actor.walk=step?.95:0;actor.phase=u*122*Math.PI/((actor.i?ensemble.profiles[k]:callSheet[0]).step*actor.h/(k?ensemble.profiles[k].H:552))
  drawPlayer(c,actor,22+t);c.restore()
  c.fillStyle='#090e18ec';c.fillRect(0,h*.796,w,h*.204)
  c.textAlign='center';c.fillStyle='#e5b977';c.font='bold '+Math.min(w*.035,h*.036)+'px Georgia'
  c.fillText(step?'THE RETURN':'10:47 PM    /    THE LIBRARY',w/2,h*.86)
  c.font='italic '+Math.min(w*.043,h*.057)+'px Georgia';c.fillStyle='#fff1c9'
  c.fillText(step?door+'   ·   '+mark(door[0]):names[k]+'   ·   '+mark('C'),w/2,h*.946)
  c.globalAlpha=Math.min(1,Math.max(0,1-u*4,(t-3.94)*4));c.fillStyle='#0e0c14';c.fillRect(0,0,w,h);c.restore()
 }
}
