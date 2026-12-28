// A reservation can be painted synchronously, before the first motion tick.
// The rehearsal and mansion rigs consume the same complete set of channels.
const seatChannels=Object.freeze({
 stage:0,rest:0,drop:140,back:78,lean:0,body:.97,focus:.97,pad:0,
 book:0,press:0,contact:0,shift:0,write:false,read:false
})
const rigFinite=(n,fallback=0)=>Number.isFinite(n)?n:fallback
function prepareRig(a){
 for(const k of ['walk','phase','rot','spin','sit','gaze','down'])a[k]=rigFinite(a[k])
 const p=a.seating
 if(p)for(const k in seatChannels){
  const d=seatChannels[k]
  if(typeof d==='number'?!Number.isFinite(p[k]):typeof p[k]!=='boolean')p[k]=d
 }
 if(a.stride)for(const j of [-1,1]){
  const foot=a.stride[j]
  if(!foot||!Number.isFinite(foot.x)||!Number.isFinite(foot.y)){a.stride=null;break}
  foot.tilt=rigFinite(foot.tilt);foot.swing=rigFinite(foot.swing);foot.lift=Math.max(0,rigFinite(foot.lift))
 }
 if(a.service)a.service.elapsed=rigFinite(a.service.elapsed)
 if(a.viseme&&(!Number.isFinite(a.viseme.gap)||!Number.isFinite(a.viseme.round)))a.viseme=null
}
class RigFault extends Error{}
function checkJoint(x,y,r=0){
 if(!Number.isFinite(x)||!Number.isFinite(y)||!Number.isFinite(r))throw new RigFault('Invalid joint transform')
}
// A face score is relative to the actor's resting pose. The same beat has
// different amplitude, reading time and recovery for each member of the cast.
const feelings=['Stillness','Suspicion','Surprise','Anger','Amusement','Fear','Embarrassment','Discomfort','Grief','Confusion','Defensiveness','Relief','Curiosity','Frustration']
const performanceKeys=[
 // brow slope, inner lift, lid, mouth curve, head roll, pitch, side glance, breath, part, asymmetric brow
 [0,0,0,0,0,0,0,0,0,0], [.06,0,-.03,-1,0,0,-.4,0,0,.21],
 [0,.12,.04,0,0,-.15,0,-1,.2,0],[-.11,0,-.04,-1,0,.1,0,1,0,0],
 [.07,0,0,2,0,.04,.12,0,0,.11],[.34,.89,.4,-9,-.05,-.06,-.56,-9,.65,.15],
 [.21,.13,-.22,2,.14,.72,.92,4,0,.48],[.28,.13,-.18,-8,-.11,.32,-.73,5,0,.51],
 [.51,.14,-.48,-11,.09,.83,-.09,9,.16,0],[.15,.25,-.08,-3,-.18,.12,.39,1,.3,1.28],
 [-.35,-.22,.14,-6,.067,-.23,.34,-4,0,.29],[.28,0,-.55,6,-.03,.35,.03,7,.24,.06],
 [.03,.65,.23,2,.17,-.17,.8,-3,.13,.62],[-.37,-.12,-.4,-5,-.04,.44,-.44,3,0,.74]
]
function faceScore(a,t){
 const role=a.i,weight=[1,.76,1.14,.68,1.06,.81,.7][role]
 const old=a.expression??={time:t,values:[...performanceKeys[0]],target:-1}
 const ix=a.mood||0
 old.time=rigFinite(old.time,t);old.start=rigFinite(old.start,t)
 const dt=Math.min(.12,Math.max(0,t-old.time));old.time=t
 if(old.target!==ix){old.target=ix;old.start=t}
 const speed=[13,9,18,13,13,10,8][role],u=t-old.start
 const goal=performanceKeys[ix]||performanceKeys[0]
 const values=goal.map((_,k)=>{
  const v=rigFinite(old.values?.[k],performanceKeys[0][k])
  const target=goal[k]*weight
  const delay=k===6?0:k===5||k===4?.083:k===7?.124:.034
  return u<delay?v:v+(target-v)*(1-Math.exp(-dt*speed*(k===6?2:k===7?.68:1)))
 })
 old.values=values
 const [slope,raise,squint,curve,tilt,down,gaze,lift,gap,arch]=values
 return {slope,raise,squint,curve,tilt,down,gaze,lift,gap,arch}
}
// Ink along the far edge and a single broken plane of reflected light.
// Keep marks local to the garment instead of the actor's bounding box.
function wearDetail(c,state,part,x=0,y=0){
 if(!state)return
 c.save();c.translate(x,y)
 const path=(d,color,w=0)=>{
  const p=new Path2D(d)
  if(w){c.strokeStyle=color;c.lineWidth=w;c.stroke(p)}else{c.fillStyle=color;c.fill(p)}
 }
 if(part==='shoe'&&state.mud)path('M-16 15l2 -8l9 4l7 -2l6 4l11 -2v6h-34Z','#83523c')
 if(part==='coat'){
  if(state.damp)path('M-48 22L-37 9L-17 13L-9 38L-21 32L-18 56L-31 40Z','#13182953')
  if(state.tear){path('M26 38l7 3l-9 7l4 2l-12 10','#270f20',3);path('M30 42l5 2M23 53l2 6','#ddbb8a',1.7)}
  if(state.untidy)path('M-24 68l32 11l-13 3l29 7l-40 -4Z','#2b131836')
 }
 if(part==='face'&&state.smudge)path('M26 14l6 12l1 -9l6 8l-3 -12Z','#31162385')
 if(part==='hair'&&state.wetHair){path('M-40 -39q-7 21 12 38q-10 -21 -2 -43Z','#211520b0');path('M-37 -34q0 18 6 22','#c2ced477',2)}
 if(part==='palm'&&state.dust)path('M-13 7l7 1l2 5l-2 8l-5 -5ZM2 17l5 -1l-1 4l-3 1Z','#f2deaf91')
 c.restore()
}

// A continuous acting take for the rehearsal camera. Phase is driven by distance,
// the camera is free to follow. Costume, face, hands and joints are the live rigs.
const callSheet=[
 {H:552,eye:221,step:96,turn:10}
]
const sizeAtMark=[455,432,345,408,416,376,424]
function dressActor(i){
 const a={i,x:0,y:0,h:sizeAtMark[i],rot:0,gaze:0,down:0,spin:0,walk:0,phase:0,mood:0,sit:0,gear:costume(i,startingProps())}
 if(i===6){a.glass=hostGlass();a.gear.held=a.glass}
 if(!i)a.paint=makeInez()
 return a
}
function blocking(a,t,kind='take',feeling=0){
 const clamp=x=>Math.min(1,Math.max(0,x)),smooth=x=>(x=clamp(x),x*x*(3-2*x))
 const ramp=(lo,hi)=>smooth((t-lo)/(hi-lo))
 const i=a.i,p=i?ensemble.profiles[i]:callSheet[0]
 const pace=[162,111,116,149,127,102,113][i]
 const dt=Math.min(.075,Math.max(0,t-(a.last??t)));a.last=t
 if(a.lastAction!==kind){a.lastAction=kind;a.rot0=a.rot;a.last=t;a.cue=null;a.lastT=0}
 const full=kind==='take',going=kind==='walk'||full
 const turn=kind==='turn'||full
 const gesture=kind==='habit'||full
 const sit=kind==='sit'||full
 let yaw=0,speed=0
 if(going){
  speed=pace*ramp(.05,.53)*(1-ramp(2.12,2.72))
  yaw=1.36*ramp(0,.48)
 }
 if(turn){
  const from=full?2.45:.15,to=from+[3.42,3.78,3.19,3.12,3.66,3.96,3.44][i]
  const z=smooth((t-from)/(to-from))
  const amount=full?Math.PI*2-1.36:Math.PI*2
  yaw+=amount*(z+.019*Math.sin(z*Math.PI*6))
 }
 const rise=full?8.78:3.23,lower=full?6.66:.65
 const seat=sit?ramp(lower,lower+.96)*(1-ramp(rise,rise+.87)):0
 const aim=sit?ramp(lower-.45,lower+.23)*(1-ramp(rise+.62,rise+1.29)):0
 yaw+=aim*1.22
 if(kind==='keys')yaw=.11
 if(kind==='glass')yaw=([1,4].includes(i)?1:-1)*.41
 const d=yaw-a.rot
 const delta=Math.atan2(Math.sin(d),Math.cos(d))
 const last=a.rot
 a.rot+=delta*(1-Math.exp(-dt*p.turn))
 a.spin+=((a.rot-last)/Math.max(dt,.001)-a.spin)*(1-Math.exp(-dt*14))
 a.gaze=Math.max(-1,Math.min(1,Math.sin(yaw)+.61*delta+.12*Math.sin(2*t)))
 a.down=kind==='keys'?.74:.34*aim
 a.walk=speed/pace;a.x+=speed*dt;a.sit=seat
 a.phase+=speed*dt*Math.PI/(p.step*a.h/p.H)+Math.abs(a.rot-last)*.34*(1-a.walk)
 // The rehearsal bench has its own rest plane and grip in local units.
 if(sit&&seat>0){
  const drop=i?173:125,back=[76,109,86,103,118,89,109][i]
  a.seating={...seatChannels,drop,back,contact:smooth((seat-.84)/.16),lean:.32*Math.sin(Math.PI*seat),pad:seat,book:0,focus:.94,body:.9,shift:0}
  a.stride={}
  for(const j of [-1,1])a.stride[j]={x:j*(i===3?32:18),y:-j*seat*8,lift:0,tilt:0,swing:0}
 }else if(a.seating){a.seating=null;a.stride=null}
 a.mood=full?(t>12?4:t>10?1:0):feeling
 const mark=full?10.07:.23
 if(gesture&&t>mark&&!a.cue)ensemble.signal(a,'gesture',t)
 a.writing=!i&&gesture&&t>mark&&t<mark+2.7
 a.toast=i===6&&gesture?ramp(mark,mark+1.21)*(1-ramp(mark+2.08,mark+3.1)):0
 a.keys=i===4&&kind==='keys'
 if(a.keys)a.gear.hidden=true
 a.lastT=t
}
function benchDrawing(c,i,amount=1){
 c.save();c.globalAlpha*=amount
 const base=i?164:116
 c.translate(i?-86:-76,-base)
 function path(d,f,s='#170f1a',w=3){const p=new Path2D(d);c.fillStyle=f;c.fill(p);c.strokeStyle=s;c.lineWidth=w;c.stroke(p)}
 for(const x of [-92,77]){
  c.save();c.translate(x,0);path('M-12 17H13L7 '+(base-3)+'H-6Z','#522a24');c.restore()
 }
 path('M-122 9Q-125 -13 -105 -17H100Q118 -14 120 8L117 27H-118Z','#8f3135')
 path('M-119 9H118V14H-119Z','#dfa453','#441c1e',1.5)
 c.restore()
}
function drawPlayer(c,a,t,seat=false){
 const p=a.i?ensemble.profiles[a.i]:callSheet[0]
 c.save();c.lineCap=c.lineJoin='round';c.scale(a.h/p.H,a.h/p.H)
 if(seat)benchDrawing(c,a.i,seat)
 if(a.i)ensemble.render(c,a,t)
 else a.paint(c,t,a.mood,!!a.talk,a.gaze,a.down,a)
 c.restore()
}
