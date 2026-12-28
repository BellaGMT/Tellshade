function makeInez(){

let c; const cv={}, bg={}, voice={currentTime:0},cap={},PI=Math.PI, els={}, $=s=>els[s]??={setAttribute(){}}

let w,h,sc,cx,cy,t=0,last=0,x=606,dir=1,sit=0,walk=0,swing=0,lean=0,reach=0,push=0,blink=0,blinkAt=1.5,gx=0,gy=0,lookX=0,lookY=0,until=0,emotion=0,etime=0,zoom=0,close=false,muted=false,action=null,queue=[],talking=false,ac,cloth=0,cvv=0,hair=0,hvv=0,pace=1
const ink='#1b161d',och='#edaa38',gold='#ffcb5e',sh='#b36728',skin='#df814a',cream='#ffedc1',red='#cd3926',navy='#303048',hairC='#211b23'
const sin=Math.sin,cos=Math.cos,mix=(a,b,u)=>a+(b-a)*u,cl=(a,l=0,r=1)=>Math.max(l,Math.min(r,a)),ease=u=>cl(u)**2*(3-2*cl(u)),P=(s,f=ink,b=ink,l=2.8)=>{let p=new Path2D(s);if(f){c.fillStyle=f;c.fill(p)}if(b){c.lineWidth=l;c.strokeStyle=b;c.stroke(p)}},L=(s,b=ink,l=2)=>P(s,null,b,l),E=(x,y,a,b,f=ink,s=null,l=2)=>{c.beginPath();c.ellipse(x,y,a,b,0,0,2*PI);if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=l;c.stroke()}},at=(x,y,a=0)=>{checkJoint(x,y,a);c.save();c.translate(x,y);c.rotate(a)},end=()=>c.restore()
function fit(){let d=Math.min(devicePixelRatio,2);w=cv.clientWidth;h=cv.clientHeight;cv.width=w*d;cv.height=h*d;c.setTransform(d,0,0,d,0,0);c.lineJoin='round';c.lineCap='round'}

const say=s=>$('#msg').textContent=s,faces=[]
// Every channel is evaluated at a bounded time step independent of screen refresh.
const ramp=(p,a,b)=>ease((p-a)/(b-a)),bump=(p,a,b,z)=>ramp(p,a,b)*(1-ramp(p,b,z))
const springs={}
function follow(id,goal,rate,damp,dt,initial=0){
 const s=springs[id]??={p:initial,v:0}
 goal=rigFinite(goal,rigFinite(s.p,rigFinite(initial)))
 if(!Number.isFinite(s.p)||!Number.isFinite(s.v)){s.p=goal;s.v=0}
 s.v+=dt*(rate*rate*(goal-s.p)-2*damp*rate*s.v)
 s.p+=dt*s.v
 if(!Number.isFinite(s.p)||!Number.isFinite(s.v)){s.p=goal;s.v=0}
 return s.p
}
let yaw=.8,torso=1,tilt=0,pitch=0,headX=0,headY=0,bodyY=407,bodyX=606,roll=0
let gestureStart=-30
let settle=0,breath=0,hem=0,scarf=0,forelock=0,target=.5,scanNext=2.1,lastBlink=-10,blinkSpan=.165,nextBlink=1.85
let gazeSide=.48,gazeHeight=-.12,swivel=1,turn=0,weight=0
let moveP=0,pressed=0,voiceTime=-1,smile=0,handLift=0,bookLift=0,pointing=0
let suspicion=0,surprise=0,anger=0,fun=0,armSwing=0,elbowLag=0
let intent=null,walkPhase=0,lookBack=0,footTurn=[1,1],cameraX=633
const reduced=!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

function feel(i){emotion=i;etime=t;if(t&&i!==2)lastBlink=t;faces.forEach((b,k)=>b.setAttribute('aria-pressed',k==i));if(t)say(['Waiting for an answer.','That story has a hole in it.','She wasn’t expecting that.','Careful. She’s taking notes.','She’ll leave that out of the article.'][i])}
faces.forEach((b,i)=>b.onclick=()=>feel(i));feel(0)
function audioOn(){if(!muted&&window.AudioContext){ac??=new AudioContext();if(ac.state==='suspended')ac.resume()}}
function ding(){if(!ac||muted)return;for(let [f,g] of [[1160,.075],[2310,.032],[3170,.023],[1170,.028]]){let o=ac.createOscillator(),v=ac.createGain();o.frequency.value=f;o.connect(v).connect(ac.destination);v.gain.setValueAtTime(g,ac.currentTime);v.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+1.5);o.start();o.stop(ac.currentTime+1.6)}}
$('#sound').onclick=function(){muted=!muted;voice.muted=muted;this.textContent=muted?'Sound off':'Sound on';this.setAttribute('aria-pressed',muted);if(muted)ac?.suspend();else audioOn()}
function camera(k){close=k;$('#cam').setAttribute('aria-pressed',k);$('#cam').textContent=k?'Full scene':'Close-up'}
$('#cam').onclick=()=>camera(!close)
$('#speak').onclick=()=>{voice.currentTime=0;voice.play().catch(()=>say('Tap Speak to retry the voice line.'))}
voice.onplaying=()=>{gestureStart=-30;talking=true;cap.hidden=false;say('“Funny. You heard the second bell. I only rang it once.”')}
voice.onended=()=>{talking=false;cap.hidden=true}
// Angles measured from the audience. Project the same anatomical landmarks in each view.
const quarter=PI/2,home=.37
const view={base:home,chest:home,hips:home,skull:.54,wrists:home,coat:home,rib:home,feet:[home,home],reach:0,paused:false}
const frontness=a=>cos(a), wrap=a=>Math.atan2(sin(a),cos(a))
const profile=a=>ramp(Math.abs(wrap(a)),home,quarter)
const freeAngle=()=>dir*home
function cueTurn(path,dest,study=false){
 const duration=study?4.32:Math.abs(path.at(-1)-path[0])>1.62?1.17:.905
 queue.push(['turn',duration,dest,{path,study}])
}
function cmd(dest,after){
 audioOn()
 if(after!=='ring'&&after!=='study')camera(false)
 gestureStart=-30
 if(action){
  if(view.paused)toggleHold()
  intent={dest,after};say('She’ll do that next.');return
 }
 queue=[]
 if(sit>.5)queue.push(['rise',1.43])
 let face=dir,a=dir*home
 if(after==='study'){
  cueTurn([home,quarter,PI,3*quarter,2*PI+home].map(v=>dir*v),dir,true)
 }else{
  if(dest!=null&&Math.abs(dest-x)>2){
   let dist=Math.abs(dest-x),n=stepsFor(dist),toward=Math.sign(dest-x)
   cueTurn([face*home,toward*quarter],toward)
   a=toward*quarter;face=toward
   queue.push(['walk',walkTime(dist,n),dest,n])
  }
  if(after&&face<0){cueTurn([a,0,home],1);face=1}
  else if(Math.abs(a)>1)cueTurn([a,home*face],face)
  if(after)queue.push([after,after==='sit'?1.61:2.14])
 }
 next()
}
function toggleHold(){
 if(!action?.n?.study)return
 view.paused=!view.paused
 $('#rotate').textContent=view.paused?'Resume':'Hold'
 say(view.paused?'Turn paused. Select Resume to continue.':'Turning…')
}
$('#rotate').onclick=()=>action?.n?.study?toggleHold():cmd(null,'study')
// A single unwrapped yaw curve drives the turn. Integrating smoothstep gives
// continuous angular velocity and acceleration at takeoff and braking.
function arcTime(u){
 const inTime=.202,outTime=.225
 u=cl(u)
 function integrate(z){return z*z*z*(1-.5*z)}
 let m=1-.5*(inTime+outTime)
 if(u<inTime)return inTime*integrate(u/inTime)/m
 if(u>1-outTime)return 1-outTime*integrate((1-u)/outTime)/m
 return (u-inTime*.5)/m
}
function buildPivot(q){
 let {path,study}=q.n
 let a=path[0],b=path.at(-1),delta=b-a,d=Math.sign(delta)
 let n=study?8:Math.abs(delta)>1.62?3:2
 // The centre of pressure starts beneath the stance foot. Mark each new
 // footprint in world coordinates, with a separate lane in depth.
 let first=d
 const start=.145/q.d,end=1-.13/q.d,cycle=(end-start)/n
 let land=[],slots=[]
 function mark(i,angle,endpoint){
  const spread=24*cos(angle),ahead=6.5*sin(angle)
  const lateral=endpoint?i*24:i*(spread+ahead)
  const depth=endpoint?-i*(1.8+5.7*sin(angle)):-i*8.6*sin(angle)
  return {i,angle,dx:lateral,dy:depth}
 }
 let last=[mark(-1,a,true),mark(1,a,true)]
 let initial=last.slice()
 for(let j=0;j<n;j++){
  let i=j%2?-first:first,k=(i+1)/2
  let startAt=start+cycle*(j+.08),landAt=start+cycle*(j+.887)
  let target=a+delta*arcTime(start+cycle*(j+1.36))
  let finish=j>=n-2
  if(finish)target=b
  let to=mark(i,target,finish)
  let support=last[1-k],from=last[k]
  let length=Math.abs(to.dx-from.dx)
  // Clear the supporting ankle during a change of direction.
  let cross=(from.dx-support.dx)*(to.dx-support.dx)<=0
  let height=cl(8.2+length*.105+(cross?4:0)+1.5*cos(j*2.18),7,19)
  slots.push({i,k,from,to,support,startAt,landAt,height,cross})
  last[k]=to
 }
 return {a,b,n,d,delta,start,end,cycle,initial,slots}
}
function setView(q,u){
 const v=view,a=v.base
 v.arc=null;v.load=0;v.torque=0;v.sway=0;v.study=false
 if(q?.name==='turn'){
  let pl=q.plan??=buildPivot(q)
  let {d,n,delta,start,cycle,initial,slots}=pl
  let atSec=(offset)=>pl.a+delta*arcTime((u*q.d-offset)/(q.d-.225))
  // Eyes lead. The spine, coat and swinging arms follow the pelvis on
  // slightly offset curves. No angle resets at the side and rear views.
  v.study=q.n.study;v.lead=d
  v.head=atSec(0)
  v.rib=atSec(.092)
  v.hips=atSec(.151)
  v.wrists=atSec(.195)
  v.coat=atSec(.215)
  turn=ramp(u,0,.29/q.d)*(1-ramp(u,1-.31/q.d,1))
  v.bias=(Math.abs(wrap(pl.a))>1?1:ramp(u,0,.29/q.d))*(Math.abs(wrap(pl.b))>1?1:1-ramp(u,1-.26/q.d,1))
  let feet=initial.map(k=>({...k,z:0,angleZ:0,phase:0}))
  let support=0,compression=0,tilt=0,pulse=0
  for(let j=0;j<n;j++){
   let m=slots[j],{from,to,i,k,startAt,landAt}=m
   let f=cl((u-startAt)/(landAt-startAt))
   if(u>=startAt){
    let r=ramp(f,.078,.93),tw=ramp(f,.013,.89)
    let air=sin(PI*f)**2
    let footYaw=mix(from.angle,to.angle,tw)
    let z=m.height*air*(1+.13*sin(2*PI*f))
    let bow=(m.cross?4.2:3.6)*sin(PI*f)**2
    let dx=mix(from.dx,to.dx,r)+bow*i*cos(footYaw)
    let dy=mix(from.dy,to.dy,r)-i*bow*.44*sin(footYaw)
    let angleZ=sin(footYaw)*(.171*bump(f,0,.268,.67)-.088*bump(f,.54,.815,1))
    feet[k]={i,dx,dy,z,angle:footYaw,angleZ,phase:air*.66}
   }
   // The weight goes over the planted ankle before the opposite heel rises.
   let lobe=Math.max(0,1-Math.abs((u-startAt)/cycle-.32)/1.0)
   let load=ease(lobe)
   support+=load*m.support.dx*.54
   tilt-=load*i
   pulse+=load*(m.support.dy*.24)
   compression+=3.75*bump(u,landAt-.27*cycle,landAt+.022*cycle,landAt+.51*cycle)
   if(u>=landAt&&(q.steps||0)<=j){stepSound(j,.22+.007*m.height);q.steps=j+1}
  }
  let boundary=ramp(u,0,start+.11*cycle)*(1-ramp(u,1-.72*cycle,1))
  let curl=sin(v.rib-v.hips)
  v.arc=feet;v.load=boundary*tilt;v.sway=boundary*support
  v.torque=curl
  v.rib-=.024*v.load;v.hips+=.043*v.load
  gait.dx=boundary*support-3*d*bump(u,0,start,start+cycle)+1.7*sin(v.hips)*turn
  gait.twist=sin(v.hips-v.coat)*1.8
  lean=-.00175*v.sway+.043*curl
  settle=boundary*(pulse+compression)+4.1*bump(u,0,start,start+.54*cycle)+2.5*turn
  for(let k=0;k<2;k++)v.feet[k]=feet[k].angle
 }else{
  let incline=.52*(sit+reach)
  v.hips=a+.087*gait.drive+.26*sit
  v.rib=a-.104*gait.drive+incline
  v.head=a+.08*Math.sin(t*2)*walk
  v.wrists=a-.065*gait.drive+incline
  v.coat=a+.035*gait.drive+.19*sit
  v.feet[0]=v.feet[1]=a
  v.bias=q?.name==='walk'?1:0
 }
 swivel=sin(v.rib);gait.hips=sin(v.hips)
 for(let i=0;i<2;i++)footTurn[i]=sin(v.feet[i])
}

function viewPose(dt){
 const v=view,k=v.bias
 v.chest=v.rib
 // An uncommitted glance is limited to the neck's natural range.
 let gaze=cl(.76*yaw,wrap(view.rib)-1,wrap(view.rib)+1)
 v.skull=gaze+wrap(v.head-gaze)*k
 if(k>.001){
  torso=mix(torso,sin(v.rib),k)
  yaw=mix(yaw,sin(v.skull),k)
 }
 v.side=profile(v.chest)
 v.back=ramp(Math.abs(wrap(v.chest)),quarter-.08,quarter+.61)
}

function next(){
 let q=queue.shift()
 action=null;walk=lean=reach=push=moveP=turn=settle=0
 if(!q){
  $('#seat').textContent=sit?'Stand up':'Sit down'
  if(intent){let a=intent;intent=null;cmd(a.dest,a.after);return}
  say(sit?'Seated by the fire.':'Move to guide her gaze. Tap the floor to walk.');return
 }
 let [name,d,dest,n]=q
 action={name,d,dest,n,from:x,start:t,side:dir}
 if(n?.study)$('#rotate').textContent='Hold'
 if(name==='turn'){lastBlink=t+.095;blinkSpan=.195;nextBlink=t+2.75}
 say(({turn:'Turning…',walk:'Crossing the library…',sit:'Taking a seat…',rise:'Getting to her feet…',ring:'Listening for the second bell…'})[name])
}
$('#walk').onclick=()=>cmd(x>565?404:846)
$('#seat').onclick=()=>cmd(sit?null:404,sit?null:'sit')
$('#ring').onclick=()=>cmd(876,'ring')
function pointer(e){let r=cv.getBoundingClientRect();return [(e.clientX-r.left-w/2)/sc+cx,(e.clientY-r.top-h/2)/sc+cy]}
cv.onpointermove=e=>{[lookX,lookY]=pointer(e);until=t+4.2}
cv.onclick=e=>{let [a,b]=pointer(e);lookX=a;lookY=b;until=t+3;if(close)return;if(a>952&&b>338)$('#ring').click();else if(a<355&&b>291)$('#seat').click();else if(b>480)cmd(cl(a,404,902))}
// Contact planning. Each landing is a fixed ankle location in the room.
// Odd counts end in a short closing step. Both shoes keep their own track.
// Two soft, non-musical transients for heel and sole on the library floor.
function stepSamples(index,level,sr){
 const length=Math.floor(.21*sr),sound=new Float32Array(length)
 let seed=7063+index*111,smooth=0,low=0
 for(let j=0;j<length;j++){
   seed=seed*16807%2147483647
   let noise=seed/1073741824-1
   smooth+=.32*(noise-smooth);low+=.043*(smooth-low)
   let v=j/sr,k=v-.052
   sound[j]=level*(.34*smooth*Math.exp(-135*v)+1.32*low*Math.exp(-25*v)+(k>0?.53*low*Math.exp(-46*k):0))
 }
 return sound
}
function stepSound(i,level){
 if(muted||!ac||!ac.createBuffer)return
 let data=stepSamples(i,level,ac.sampleRate),buf=ac.createBuffer(1,data.length,ac.sampleRate)
 buf.getChannelData(0).set(data)
 let node=ac.createBufferSource();node.buffer=buf;node.connect(ac.destination);node.start()
}
function footfalls(q,p){
 let count=q.count||0
 if(q.name==='walk'&&p>count+.9&&count<q.n){
  stepSound(count,cl(Math.abs(q.dest-q.from)/((q.n-1)*95),.18,1)*(count===q.n-1?.43:.72));q.count=count+1
 }else if(q.name==='turn'&&count<2&&p>(count===0?.47:.84)){
  stepSound(count,.29);q.count=count+1
 }else if(!count&&((q.name==='sit'&&p>.30)||(q.name==='rise'&&p>.86))){
  stepSound(1,.18);q.count=1
 }
}

const gait={dx:0,twist:0,drive:0,support:0,drop:0,hips:1,brace:0}
function stepsFor(d){return d<151?2:1+2*Math.max(1,Math.round(d/179))}
function walkTime(d,n){return .24+(n-1)*(.34+.00116*Math.min(120,d/(n-1)))+.31}
function landing(q,i,j){
 if(j<0)return q.from+24*i
 if(j>=q.n-2)return q.dest+24*i
 const stride=Math.abs(q.dest-q.from)/(q.n-1)
 return q.from+q.side*(24+(j+1)*stride)
}
function progress(p,n){
 const a=.71,b=n-1.24
 const d=p<a?p*p/(2*a):p<b?p-a*.5:n-(a+n-b)*.5-(n-p)**2/(2*(n-b))
 return cl(d/(n-(a+n-b)*.5))
}
function gaitPose(q,u){
 let g=gait
 g.dx=g.twist=g.drive=g.support=g.drop=g.brace=0
 g.hips=dir
 if(q?.name==='turn')return
 
else if(q?.name==='walk'){
  const d=q.side,n=q.n,speed=cl(Math.abs(q.dest-q.from)/((n-1)*92),.15,1.08)
  const p=walkPhase=n*cl((u*q.d-.145)/(q.d-.24))
  swing=PI*p
  x=mix(q.from,q.dest,progress(p,n))
  walk=ramp(u,0,.27/q.d)*(1-ramp(u,1-.48/q.d,1))*speed
  let prep=bump(u,0,.115/q.d,.33/q.d)*speed
  let brake=bump(u,1-.58/q.d,1-.20/q.d,1)*speed
  g.dx=d*(-3.2*prep+2.7*brake+walk*1.7*sin(2*swing-.51))
  g.drive=walk*cos(swing+1.56)
  g.support=walk*sin(swing+.18)*d
  g.twist=.6*g.drive
  lean=d*(.06*walk+.045*prep-.042*brake)
  settle=3.3*prep+walk*(4.3+4.45*cos(2*swing-.68))+3.5*brake
 }else if(q?.name==='sit'||q?.name==='rise'){
  const down=q.name==='sit'
  sit=down?ramp(u,.195,.763):1-ramp(u,.26,.825)
  const slide=down?ramp(u,.16,.71):1-ramp(u,.177,.796)
  g.dx=86*(sit-slide)+(down?7*bump(u,.02,.21,.49):8*bump(u,.15,.46,.87))
  lean=down?.37*bump(u,0,.45,.95)-.036*bump(u,.74,.886,1):.464*bump(u,.008,.338,.926)-.037*bump(u,.791,.92,1)
  settle=down?3.5*bump(u,.65,.762,.88)-1*bump(u,.824,.905,1):2.8*bump(u,0,.212,.359)+2*bump(u,.76,.865,1)
  lookBack=down?bump(u,0,.165,.47):0
  g.brace=down?ramp(u,.12,.67):1-ramp(u,.3,.86)
  g.drop=down?ramp(u,.085,.303):1-ramp(u,.635,.86)
 }else if(sit>.98){g.brace=g.drop=1}
}
function foot(i){
 if(field)return stride(i)
 let q=action,f=footTurn[(i+1)/2],ax=x+i*24,z=0,angle=0,phase=0
 const fa=view.feet[(i+1)/2],heel=cl(-cos(fa));let floor=620-i*1.8-i*5.7*sin(fa)
 if(q?.name==='walk'){
  let p=walkPhase,j=Math.min(q.n-1,Math.floor(p)),u=cl(p-j)
  let active=(j%2===0)===(i===-q.side)
  let from=landing(q,i,active?j-2:j-1),to=landing(q,i,j)
  ax=from
  if(active){
   let size=cl(Math.abs(to-from)/159,.08,1)
   phase=size*bump(u,.08,.438,.883)
   z=phase*(12+5*size)
   const toe=.39*bump(u,.018,.24,.62),heel=.18*bump(u,.526,.834,1)
   angle=f*size*(toe-heel)
   ax=mix(from,to,ramp(u,.135,.919))
  }
 }else if(q?.name==='turn'){
  const slot=view.arc[(i+1)/2]
  ax=x+slot.dx;floor=620+slot.dy
  z=slot.z;phase=slot.phase;angle=slot.angleZ
 }else if(sit||gait.drop){
  if(i<0){
   ax-=13*gait.drop
   z=6*sin(PI*gait.drop)**2
   angle=.07*sin(PI*gait.drop)
  }
 }
 // Rotate around the toe on push-off and around the heel on contact.
 let end=f*angle>0?f*41:-f*14
 let ay=floor-18-z
 if(angle){
  ax+=end*(1-cos(angle))+18*sin(angle)
  ay=floor-z-end*sin(angle)-18*cos(angle)
 }
 return {ax,ay,angle,f,floor,z,phase,i,heel}
}

function stepPose(){
 let q=action,u=q?cl((t-q.start)/q.d):0
 if(q&&u>=1){
  if(q.name==='turn'){dir=q.dest;view.base=wrap(q.n.path.at(-1));if(q.n.study)$('#rotate').textContent='Turn'}
  if(q.name==='walk')x=q.dest
  if(q.name==='sit')sit=1
  if(q.name==='rise')sit=0
  next();q=action;u=0
 }
 walk=turn=moveP=lean=reach=push=settle=lookBack=pressed=0
 swivel=dir;footTurn[0]=footTurn[1]=dir
 moveP=u
 gaitPose(q,u);setView(q,u)
 if(!q)return
 if(q.name!=='turn')footfalls(q,q.name==='walk'?walkPhase:u)
 if(q.name==='ring'){
  reach=ramp(u,.105,.433)*(1-ramp(u,.632,.952))
  push=ramp(u,.44,.493)*(1-ramp(u,.507,.565))
  pressed=bump(u,.18,.32,.45)+.65*bump(u,.55,.67,.85)
  lean=.127*bump(u,.045,.442,.97)+.019*push
  if(u>.485&&!q.hit){q.hit=true;ding()}
 }
}
function update(dt){
 if(field)fieldPose(dt);else stepPose()
 let q=action,m=q?.name,u=moveP
 if(t>=nextBlink&&m!=='turn'){lastBlink=t;blinkSpan=.138+Math.random()*.052;nextBlink=t+2.25+Math.random()*3.3}
 let v=cl((t-lastBlink)/blinkSpan)
 blink=ramp(v,0,.38)*(1-ramp(v,.48,1))
 if(t>=scanNext){
  gazeSide=Math.random()*1.45-.5;gazeHeight=Math.random()*.73-.39
  scanNext=t+1.1+Math.random()*2.45
 }
 let e=t-etime
 suspicion=follow('doubt',+(emotion===1),13,.96,dt)
 surprise=follow('shock',+(emotion===2),23,.82,dt)
 anger=follow('irritation',+(emotion===3),14,.91,dt)
 fun=follow('humour',+(emotion===4),12,.92,dt)
 voiceTime=talking?voice.currentTime:-1
 let sp=voiceTime
 let accent=bump(sp,.12,.41,.78)*.8-bump(sp,.82,1.35,2.45)*.42+bump(sp,1.72,1.97,2.32)*.76-bump(sp,2.85,3.22,3.5)*.43+bump(sp,3.54,3.84,4.32)
 smile=bump(sp,2.37,2.73,3.16)+bump(sp,3.83,4.42,5.36)
 
 let jolt=surprise*bump(e,.02,.17,.64),laugh=fun*(bump(e,.06,.3,.51)-.46*bump(e,.42,.58,.86))
 breath=sin(t*1.93+.16*sin(.76*t))+.165*sin(t*3.86-.45)
 let rest=1-walk
 weight=follow('weight',rest*(1-sit)*(3.4*sin(.82*t)+1.6*sin(1.36*t))+.8*sin(swing)*walk,6,.86,dt)
 bodyX=x-(field?.seating?.back??86)*sit+weight*(1-.78*turn)+gait.dx
 bodyY=407+(field?.seating?213-field.seating.drop-35:83)*sit+settle+rest*(1-sit)*(.7*breath+1.3*sin(.83*t))+2*anger-2.4*jolt
 let focus=bodyX+32*swivel,dx=gazeSide*dir,dy=gazeHeight,watching=t<until
 if(watching){dx=cl((lookX-focus)/135,-1,1);dy=cl((lookY-(bodyY-177))/110,-1,1)}
 if(m==='walk'){dx=dir*.79;dy=.12+.36*ramp(u,.7,1)}
 if(m==='turn'){dx=sin(view.head+.26*view.lead);dy=.11}
 if(m==='ring'){dx=.9;dy=.93-.88*ramp(u,.57,.94)}
 if(m==='sit'){dx=.39-lookBack*1.39;dy=.87-.97*ramp(u,.46,.93)}
 if(m==='rise'){dx=.7;dy=.56-.58*ramp(u,.06,.65)}
 target=m==='turn'?cl(sin(view.head)*1.5,-1,1):cl(.675*swivel+.5*dx-.46*lookBack,-1,1)
 if(!m&&watching)target=cl(.13*dir+.99*dx,-1,1)
 if(!m&&!watching&&talking){
   target=dir*(.61-.27*bump(sp,.72,1.32,2.6)+.24*bump(sp,2.62,3.05,3.46)-.28*bump(sp,3.53,4.05,4.98))
   dx=target-.25*dir;dy=.1-.43*bump(sp,2.04,2.64,3.05)
 }
 if(!m&&t-gestureStart<3.4){
   let glance=bump(t-gestureStart,.03,.48,1.13)
   dx=mix(dx,-.59,glance);dy=mix(dy,.85,glance)
   target=mix(target,-.28,glance)
 }
 if(m==='walk')target=dir*.975
 if(m==='ring')target=.96
 let headGoal=follow('aim',target,17,.99,dt,.81)
 yaw=cl(follow('yaw',headGoal,m==='turn'?13.8:12,.84,dt,.81),-1,1)
 torso=cl(follow('rib',mix(swivel,yaw,m ? .18 : .38),16,.92,dt,1),-1,1)
 viewPose(dt)
 gx=follow('eyesH',cl(dx*1.13-yaw*.3,-1,1),42,.91,dt)
 gy=follow('eyesV',cl(dy*.94,-1,1),38,.92,dt)
 pitch=follow('raise',dy*.8+.22*accent-.36*jolt,11,.85,dt)
 let bodyAccent=(.045*suspicion-.049*surprise+.06*anger-.03*fun-.056*jolt+.035*laugh+.023*accent)*rest
 roll=lean+torso*(bodyAccent+.011*breath+.019*walk*sin(swing+.7))+.002*weight+.013*gait.support
 headX=follow('neckX',torso*18+sin(view.skull)*(11+5*suspicion-6*surprise-8*jolt+3*anger),21,.88,dt,23)
 headY=follow('neckY',-178+2.1*breath+-2.65*walk*cos(2*swing-.96)+pitch*4+4*suspicion-4*surprise-5*jolt+accent*3,19,.85,dt,-178)
 tilt=follow('tilt',(.34*torso+.66*yaw)*(.04+pitch*.135-.18*suspicion-.105*surprise+.106*anger-.15*fun+.071*accent-.125*jolt+.088*laugh)-roll*.63+.01*sin(t*2.25)+.003*springs.yaw.v-.007*view.load,16,.78,dt)
 bookLift=follow('book',walk*3*cos(swing-.38)+6*sit-8*surprise-17*jolt-5*anger-7*suspicion-8*reach+2*breath-3*accent,17,.76,dt)
 armSwing=follow('swing',gait.drive*dir,23,.81,dt)
 elbowLag=follow('elbow',armSwing,26,.81,dt)
 const service=field?.service,age=service?.elapsed||0
 const drink=service?.kind==='sip',sample=drink?ramp(age,.07,1.1)*(1-ramp(age,2.42,3.32)):0
 const tip=drink?ramp(age,1.12,1.85)*(1-ramp(age,1.98,2.47)):0
 if(service?.kind==='take'){
  const check=ramp(age,0,.24)*(1-ramp(age,1.25,1.86))
  gy=mix(gy,.94,check);gx=mix(gx,-.61,check)
  tilt-=.135*check;headX-=4*check;headY+=6*check
 }
 if(sample){
  tilt+=sample*(-.075+.28*tip)
  headY+=sample*(5-9*tip)+2*bump(age,1.94,2.23,2.52)
  headX-=5*sample
  blink=Math.max(blink,.94*ramp(age,1.52,1.79)*(1-ramp(age,2.03,2.3)))
  gx=mix(gx,-.66,sample);gy=mix(gy,.43-tip*.4,sample)
 }
 rig.kiss=drink?ramp(age,.99,1.18)*(1-ramp(age,2.38,2.63)):0
 poseArms(dt,sp,e,jolt,accent);orientArms(dt)
 rig.stem=null
 if(attire?.held?.kind==='glass')stemPose(attire.held)
 // Keep hand targets and the elbow arcs independent of the sleeve seam.
 for(const r of [rig.free,rig.book]){r.sx-=11*sin(roll);r.sy+=11*cos(roll)}
 let spin=mix(springs.yaw.v,5*view.torque,turn)
 hair=follow('hair',.022*breath-.085*walk*sin(2*swing)+.027*spin-.34*roll+.23*jolt+.05*accent,13,.55,dt)
 forelock=follow('curl',hair*.94+spin*.032+.10*walk*sin(swing),17,.46,dt)
 scarf=follow('tie',-.28*torso*walk-.18*roll+.16*armSwing+.052*spin,12,.64,dt)
 cloth=follow('coat',-dir*walk*(15+7*sin(swing))-lean*42+-40*view.torque+4*view.load,11,.66,dt)
 hem=follow('hem',cloth+3*armSwing,14,.61,dt)
 updateSkirt(dt)
 zoom=reduced?+close:follow('zoom',+close,10,1,dt)
 cameraX=follow('camera',bodyX+torso*28+zoom*(headX*.46-28*torso+7*yaw+rig.focus*40),11,.98,dt,634)
}

function room(){
c.fillStyle='#100e14';c.fillRect(0,0,1280,720);if(bg.naturalWidth)c.drawImage(bg,0,0,1280,720)
c.fillStyle='#09091436';c.fillRect(0,0,1280,720)
c.save();c.clip(new Path2D('M548 460V135A146 146 0 0 1 840 135V460Z'))
for(let i=0;i<108;i++){let y=(i*73+t*(206+i%9*24))%495-26,xx=540+(i*47)%380-y*.15;L('M'+xx+' '+y+'l-3 17','#b7dfff52',1)}
c.restore()
let g=c.createRadialGradient(193,470,0,193,470,238);g.addColorStop(0,'rgba(255,152,45,'+(.27+sin(t*7)*.04+.025*cos(t*12))+')');g.addColorStop(1,'#ff9f2000');c.fillStyle=g;c.fillRect(0,210,440,500)
for(let i=0;i<32;i++){let p=(t*.23+i*.13)%1;E(112+(i*13)%185+sin(i+t)*8,510-175*p,1,1.7,'rgba(255,215,130,'+(1-p)*.76+')')}
at(318,621);E(1,2,119,12,'#170f1a87')
for(let a of [-65,57]){at(a,0);P('M-8 -108L-5 -10L-9 0H8L5 -9L13 -106Z','#563122');L('M-3 -91L0 -13','#bb723b',3);end()}
P('M-73 -96L-99 -253Q-105 -283 -81 -282L-46 -278Q-34 -274 -30 -244L-17 -119Z','#532938')
P('M-76 -101L-97 -256Q-91 -278 -79 -266L-49 -126Q-31 -135 52 -128Q84 -127 76 -104L67 -98Z','#8c3541')
P('M-79 -114Q-49 -128 57 -118Q89 -111 73 -95L-71 -94Z','#ad4442');L('M-72 -112Q12 -123 68 -111','#eda664',3)
P('M-79 -98H73L68 -84H-76Z','#563325');L('M-76 -94H67M-94 -262L-74 -119','#d49049',3)
for(let i=0;i<8;i++)E(-90+i*2.7,-253+i*17,2.6,2.6,gold);end()
at(1010,621);E(10,1,126,13,'#1b112183');P('M-66 -12Q-6 -13 -12 -67L-18 -130L-43 -164H46L17 -128L12 -58Q10 -12 68 -12L80 -1H-79Z','#532f25')
L('M-57 -7Q12 -20 -5 -82L-10 -129M-17 -120H16M-13 -66H12','#b9753d',4)
P('M-107 -178L-97 -158H101L109 -178Z','#643524');E(0,-178,108,10,'#9d5b34',ink,3);L('M-100 -172Q3 -158 101 -172',gold,2)
P('M-33 -180L-28 -186H27L34 -180Z',ink);P('M-28 -186Q-19 -191 -20 -196Q-17 -216 0 -216Q18 -215 22 -192L28 -186Z','#d9903a');P('M-21 -190Q-16 -209 1 -213Q-8 -207 -8 -190Z','#ffeaa1',null)
P('M-2 -216v'+(-11+push*8)+'h5V-216Z',gold);E(0,-228+push*8,10,4,gold,ink)
if(action?.hit){let p=((t-action.start)/action.d-.485)*3;if(p<1){c.globalAlpha=1-p;for(let i=-1;i<2;i+=2)L('M'+(32*i)+' -213l'+(13*i)+' -11M'+(35*i)+' -204h'+(16*i),cream,3)}}end()}
// A continuous fabric outline. Stroke the union first, then lay in cloth and creases.
// Tapered paths share an overlap at the bend, even in a tightly folded pose.
function aligned(x,y,xx,yy,shape){
 const h=Math.atan2(yy-y,xx-x),cs=cos(h),sn=sin(h)
 let path=new Path2D()
 path.addPath(new Path2D(shape),{a:cs,b:sn,c:-sn,d:cs,e:x,f:y})
 return path
}
function joined(a,b,tone){
 for(let p of [a,b]){
  c.fillStyle=ink;c.strokeStyle=ink;c.lineWidth=2.85;c.fill(p);c.stroke(p)
 }
 c.fillStyle=tone;c.fill(a);c.fill(b)
}
function shoepath(k){
 const {f,ax,ay,angle}=k
 at(ax-bodyX,ay-bodyY,angle)
 let side=Math.abs(f),l=-16+2*side-27*Math.max(-f,0),r=16-2*side+27*Math.max(f,0)
 let xl=-11-3*Math.max(-f,0),xr=11+3*Math.max(f,0)
 P('M-10 -13L10 -13L11 6H-11Z','#b45e36',ink,1.8)
 L('M-10 -8L10 -8','#eac17a',1.6)
 // Oxford, with a shallow nose, shaped heel, brass eyelets and two-tone welt.
 P('M-11 -4Q0 0 11 -4L'+xr+' 1Q'+(r-2)+' 3 '+r+' 10L'+r+' 16Q'+(r-3)+' 18 '+(r-8)+' 18H'+(l+3)+'L'+l+' 16V10Q'+(l+1)+' 4 '+xl+' 1Z','#31202a',ink,2.3)
 P('M'+l+' 12Q0 15 '+r+' 12L'+r+' 16Q'+(r-2)+' 18 '+(r-6)+' 18H'+(l+1)+'Z',ink,null)
 L('M'+(l+1)+' 12Q'+(11*f)+' 15 '+(r-1)+' 12','#b67d4e',1.55)
 let back=ramp(k.heel,0,.73)
 if(back>.001){
   at(-8*f*(1-back),0);c.scale(back,1)
   P('M-11 -2Q0 -5 11 -2L13 10Q0 13 -13 10Z','#482935',ink,1.7)
   L('M-8 7Q0 9 8 7','#936349',1.6);end()
 }
 if(back>.999){end();return}
 at(11*f*back,0);c.scale(1-back,1)
 L('M'+(f*5-5)+' 0l10 1M'+(f*9-5)+' 4l10 1','#f6d092',1.6)
 L('M'+(22*f-6)+' 8q6 -4 13 0','#c98955',1.6)
 L('M'+(-7*f-4)+' 4l3 5','#8b5750',1.3);end()
 end()
}
function legPose(k){
 let i=k.i, f=gait.hips, dx=k.ax-bodyX,dy=k.ay-bodyY
 let hx=i*(15*cos(view.hips)+4*Math.sin(view.hips)**2)+i*gait.drive*7,hy=-2+i*(gait.support*3+1.4+view.load*3.3)
 const x=dx-hx,y=dy-hy,d=Math.max(1,Math.hypot(x,y))
 // Knee travels in the facing plane. Its pole rolls out toward the toe during a pivot.
 let pole=mix(f,k.f,.59)
 let side=mix(pole,i*cos(view.hips),.30*(1-Math.abs(pole)))
 let lift=Math.sqrt(Math.max(0,101.3**2-d*d*.25))
 let bend=side*lift*cl(.48+.35*walk+.52*sit+.22*k.phase+.13*turn)
 let kx=hx+x*.5+bend*y/d,ky=hy+y*.5-bend*x/d
 if(field?.seating){
  kx=mix(kx,field.seating.back+12+i*8,sit)
  ky=mix(ky,19-i*4,sit)
 }
 return {hx,hy,kx,ky,dx,dy,i,k}
}
function leg({hx,hy,kx,ky,dx,dy,i,k}){
 let knee=Math.hypot(kx-hx,ky-hy),shin=Math.hypot(dx-kx,dy-ky)
 let depth=.5+.5*cl(-i*2.2*sin(view.hips),-1,1), dark='rgb('+Math.round(39+9*depth)+','+Math.round(35+13*depth)+','+Math.round(55+17*depth)+')'
 let a=aligned(hx,hy,kx,ky,'M-12 -17Q34 -25 '+(knee-9)+' -15Q'+(knee+16)+' -15 '+(knee+15)+' 2Q'+(knee+14)+' 16 '+(knee-7)+' 15L5 21Z')
 let b=aligned(kx,ky,dx,dy,'M-7 -13Q8 -16 35 -15L'+(shin-18)+' -10L'+(shin-10)+' -12L'+(shin-6)+' 11Q'+(shin-9)+' 13 '+(shin-18)+' 11L30 14Q-4 17 -10 10Q-18 -2 -7 -13Z')
 joined(a,b,dark)
 at(kx,ky,Math.atan2(dy-ky,dx-kx))
 P('M2 12L13 4L36 7L'+(shin-13)+' 6L'+(shin-15)+' 10L31 13Z','#1d1a2d',null)
 L('M13 -10Q30 -12 '+(shin-21)+' -7',i>0?'#433b50':'#514561',1.7)
 L('M-2 12l7 -9M6 12l4 -6',ink,1.65)
 L('M'+(shin-16)+' -9l3 18',ink,1.5)
 end()
 shoepath(k)
}
// One hip and knee solve for both the trousers and the cloth. Each side
// follows the outer knee and releases with a lag after the foot comes down.
const skirt={edges:[{},{}]}
function updateSkirt(dt){
 const a=skirt,hips=view.hips
 const l=a.minus=legPose(foot(-1)),r=a.plus=legPose(foot(1))
 const spread=Math.abs(l.kx-r.kx),activity=Math.max(walk,turn*.72)
 const travel=follow('cloth.wind',.85*hem-4*view.load-4*gait.twist,14,.69,dt)
 const separate=follow('cloth.stride',cl((spread-20)/42)*walk,17,.77,dt)
 a.sit=mix(sit,follow('cloth.lap',sit,19,.73,dt),.43)
 a.swing=travel
 const near=cl(.5+.65*sin(hips))
 const axis=mix(r.kx,l.kx,near)
 a.billow=follow('cloth.billowing',activity*cl(axis/58,-1,1),17,.76,dt)
 a.shear=follow('cloth.shear',activity*cl((r.kx-l.kx)*sin(hips)/42,-1,1),12,.7,dt)
 a.twist=follow('cloth.drag',wrap(view.coat-hips)-.32*view.torque+.054*gait.drive,11,.66,dt)
 a.lift=follow('cloth.kick',Math.max(l.k.phase,r.k.phase)*activity,22,.72,dt)
 a.split=follow('cloth.pleat',2.1+5*separate+4.8*a.lift+9*Math.abs(a.twist),12,.6,dt,1.2)
 for(let j=0;j<2;j++){
  const e=a.edges[j],i=2*j-1
  const lead=.5+.5*Math.tanh(i*(l.kx-r.kx)/18)
  const far=Math.max(i*l.kx,i*r.kx)
  const rise=(lead*l.k.phase+(1-lead)*r.k.phase)
  const depth=cl((far-28)/28)*(1-sit)
  const chase=follow('panel.knee'+j,depth,21,.75,dt)
  const lag=follow('panel.edge'+j,travel*(1-.4*chase)+i*(turn*4.3+walk*4+3*rise),10.5+j,.63,dt)
  const line=48+11*cos(hips)**2+4*separate+i*lag+4*chase
  // A unilateral contact limit keeps the leading skirt clear of the kneecap.
  const clearance=far+21+rise*3
  const side=.5*(line+clearance+Math.hypot(line-clearance,7))
  e.x=i*side
  e.pressure=chase
  e.lift=follow('panel.raise'+j,activity*(3+8*rise)+8*chase+Math.max(0,side-61)*.26-i*view.load*2,18,.68,dt)
  e.y=104-e.lift+i*(1.65*gait.support+.6*breath)
 }
}
// Map the cut of the panels from belt to hem. u runs across the silhouette,
// v runs down the grain. The seated cut rests on the cushion at the rear,
// bridges the thighs and breaks over the two knees at different heights.
// One projected waistline for the coat, belt, pockets and skirt.
function coatWaist(){
 const s=sin(view.hips),t=s*s*ramp(Math.abs(s),.43,.98)
 return {width:33+4*cos(view.hips)**2-5.85*t,center:3.65*s*t,t}
}
function skirtSurface(){
 const a=skirt,[l,r]=a.edges,q=cl(a.sit),bend=ramp(q,.08,.99)
 const hips=view.hips,{width,center,t:profile}=coatWaist()
 const seated=cl(507-bodyY,12,30)
 const flow=.011*a.swing-.135*a.shear
 const knee=cl(a.plus.kx+19,96,114)
 const spread=1.2+3.65*a.lift
 function point(u,v){
  const p=(1+u)*.5,t=1-v
  const waist=rotate2(center+u*width,-8,roll)
  const x0=waist[0],y0=waist[1]
  const x1=u*(width+13.5-2.7*profile)+sin(view.hips)*2+center*.53+roll*6+3*a.billow
  const y1=18+u*roll*21
  const x3=mix(l.x,r.x,p)+flow*20*(1-u*u)+walk*u*4.5*cl(-u*sin(hips))
  const slope=mix(l.y,r.y,p)-walk*7*cl(-u*sin(hips))**2
  const y3=slope+(1-u*u)*(9.1+spread*sin(5.8*u+.137*a.swing)-a.lift*2+7*a.shear*u)
  const pressure=mix(l.pressure,r.pressure,p)
  const wake=walk*sin(hips)
  const x2=mix(x1,x3,.44)+1.9*u+2.7*gait.support+10*a.billow+3.8*a.shear
    +11*u*pressure+8*wake*(1-pressure)
  const y2=y3-36+3*u*u+4*a.shear*u+7*pressure
  const sx=mix(-43,knee,p)+3*(1-u*u)
  const sy=field?.seating?31+6*sin(p*PI)-26*ramp(p,.58,1)-2*bump(p,.47,.68,.86):mix(seated+1,39,p)+25*sin(PI*p)-6*bump(p,.47,.68,.86)+3*bump(p,.22,.51,.68)
  const lapX=38+80*u-5*u*u
  const lapY=field?.seating?3-16*p*p+3*u:16-1*u+9*(1-u*u)-10*p*p
  const k1x=mix(x1,8+(width+17)*u+9*p*p,bend)
  const k1y=mix(y1,5-9*p*p,bend)
  const k2x=mix(x2,lapX,bend)
  const k2y=mix(y2,lapY,bend)
  const k3x=mix(x3,sx,bend),k3y=mix(y3,sy,bend)
  return [t*t*t*x0+3*t*t*v*k1x+3*t*v*v*k2x+v*v*v*k3x,
          t*t*t*y0+3*t*t*v*k1y+3*t*v*v*k2y+v*v*v*k3y]
 }
 return {point,bend,hips}
}
// Use smooth cubic segments for both the outline and the inked folds.
function fabricLine(points,start='M'){
 const pair=a=>a[0]+' '+a[1]
 let s=start+pair(points[0])
 for(let j=1;j<points.length;j++){
  const a=points[j-2]||points[0],b=points[j-1],d=points[j],e=points[j+1]||d
  const pull=(p,x,y)=>[p[0]+(x[0]-y[0])/6,p[1]+(x[1]-y[1])/6]
  s+='C'+pair(pull(b,d,a))+' '+pair(pull(d,b,e))+' '+pair(d)
 }
 return s
}
function coat(){
 const a=skirt,{point,bend,hips}=skirtSurface()
 const sample=(f,n=6)=>Array.from({length:n+1},(_,i)=>f(i/n))
 const line=(f,n)=>fabricLine(sample(f,n))
 const warp=v=>hips+a.twist*v*v+.16*a.shear*v-.16*a.billow*sin(PI*v)
 const seam=(u,v)=>point(sin(warp(v)+u),v)
 const edge=sample(t=>point(2*t-1,1),24)
 const tail=line(v=>point(-1,v))+fabricLine(edge,'L')+fabricLine(sample(v=>point(1,1-v)),'L')+'Z'
 // A narrow underside and a turned hem show the thickness of the cloth.
 at(0,1.6+2.1*a.lift);P(tail,'#874026',ink,2.1);end()
 P(tail,och,ink,2.5)
 c.save();c.clip(new Path2D(tail))
 if(field?.seating&&bend>.03){
  c.save();c.globalAlpha*=bend
  P('M-45 -9Q-49 31 -24 36Q33 42 47 31Q1 38 -21 26L-30 0Z','#bd6a27',null)
  P('M-28 16Q15 -8 76 7Q9 -1 -28 16Z','#b56a28',null)
  P('M-28 22Q-3 5 29 8Q7 6 -28 22Z','#cd772a',null)
  P('M28 26Q56 9 101 9Q60 5 28 26Z','#ffcb60',null)
  c.restore()
  c.globalAlpha*=1-.94*bend
 }
 const ribbon=(f,g,tone,n=8)=>P(line(f,n)+fabricLine(sample(k=>g(1-k),n),'L')+'Z',tone,null)
 ribbon(v=>point(-1,v),v=>point(-.74+.16*sin(PI*v)+.05*v,v),'#cc792c')
 ribbon(v=>point(1,v),v=>point(.93-.08*v+.06*sin(PI*v),v),'#f9bd4a')
 for(let i of [-1,1]){
  const e=a.edges[(i+1)/2]
  let peak=i*(.53-.13*e.pressure)+.05*gait.support
  // Long tension ridges recover after the stride, starting at the belt.
  const ridge=v=>mix(.64*i,peak,v)+(.05*i+.14*a.billow)*sin(PI*v)+.055*v*view.load+.16*a.shear*v
  const span=.095+.1*e.pressure+.029*walk
  ribbon(v=>point(ridge(v),v),v=>point(ridge(v)-i*span*(1-v)**1.4,v),i<0?'#aa5928':'#d7892e')
  ribbon(v=>point(ridge(v),v),v=>point(ridge(v)+i*.13*sin(PI*v),v),'#f7b844')
  
  ribbon(v=>point(ridge(v)-i*.17,v),v=>point(ridge(v)-i*(.17+span*v**2),v),'#d78a31')
 }
 // A diagonal pull across the thigh and a returning fold under the
 // hip shift with the near leg. The loose edge trails in the other direction.
 
 for(let j=0;j<2;j++){
  const d=2*j-1,contact=a.edges[j].pressure
  const amount=cl(contact*1.4+.18*walk)*(1-bend)
  if(amount<.004)continue
  c.save()
  c.globalAlpha*=amount*.87
  const u=t=>d*(.98-.99*t)+a.shear*.12*t
  const v=t=>.84-.46*t-.08*sin(PI*t)+.08*a.shear
  ribbon(t=>point(u(t),v(t)),t=>point(u(t),v(t)+.087*sin(PI*t)),'#ba702b')
  ribbon(t=>point(u(t),v(t)),t=>point(u(t),v(t)-.06*sin(PI*t)),gold)
  ribbon(t=>point(d*(.74-.83*t),.81+.13*t),t=>point(d*(.74-.83*t),.81+.13*t+.11*t*(1-t)*3),'#d5852d')
  end()
 }
 // A seam travels from the centre back through profile to the front.
 for(const offset of [0,PI,quarter,-quarter]){
  const facing=cos(hips+offset+a.twist*.5)
  if(facing<.015)continue
  c.save();c.globalAlpha*=ramp(facing,0,.37)
  const rear=offset===PI,side=Math.abs(offset)===quarter
  const cut=rear?.49:.34
  const seamAt=v=>sin(warp(v)+offset)
  if(side){
   L(line(v=>seam(offset,v)), '#844324',1.55)
  }else{
   const width=(rear?.89:1.06)*a.split/55+.049*bend
   const mouth=v=>width*(rear?cl((v-cut)/(1-cut))**1.5:ramp(v,cut,1))
   const flap=v=>point(seamAt(v)-mouth(v),v)
   const inner=v=>point(seamAt(v)+mouth(v)*1.2,v)
   ribbon(flap,inner,'#713525')
   ribbon(v=>point(seamAt(v)-mouth(v)*.7,v),inner,'#a55226')
   L(line(inner),ink,1.95)
   L(line(flap),ink,2.14)
   ribbon(v=>point(seamAt(v)-mouth(v)-.105*v,v),flap,'#fbc052')
   if(rear){
    const [x,y]=flap(cut)
    P(`M${x-1} ${y-3}l6 3l-5 9Z`,sh,null); L(`M${x} ${y-2}l5 2`,ink,1.55)
   }
  }
  end()
 }
 // Slanted pocket welts turn with the shell.
 for(const i of [-1,1]){
  let angle=i*.86,vis=ramp(cos(hips+angle),.02,.68)*(1-.86*bend)
  if(vis<.01)continue
  c.save();c.globalAlpha*=vis
  let start=seam(i*.65,.20),stop=seam(i*1.04,.37)
  const x=stop[0]-start[0],y=stop[1]-start[1]
  at(...start,Math.atan2(y,x));let length=Math.hypot(x,y)
  P(`M0 1Q${length*.42} 5 ${length+1} 1L${length+.5} 3Q7 7 0 1Z`,sh,null)
  P(`M-1 -2.5Q${length*.4} -.7 ${length} -2L${length+1} 2.5Q${length*.7} 4 -1 2Z`,'#f5b542',ink,1.42)
  L(`M.55 -.75Q${length*.5} .75 ${length-1} -.5`,gold,1.1)
  end();end()
 }
 if(bend>0){
  c.save();c.globalAlpha*=bend
  ribbon(t=>point(-.94+1.5*t,.35+.3*t),t=>point(-.94+1.5*t,.35+.3*t+.135*sin(PI*t)),'#c2752b')
  ribbon(t=>point(-1+1.15*t,.73-.09*t),t=>point(-1+1.15*t,.73-.09*t+.15*(1-t)),'#aa5b27')
  ribbon(t=>point(.6*t+.04,.65+.35*t),t=>point(.6*t+.04-.12*sin(PI*t),.65+.35*t),'#ce7a2c')
  L(line(t=>point(-.9+.8*t,.39+.22*t)),'#7d4226',1.4)
  end()
 }
 L(line(t=>point(-1+t*2,.959),22),gold,1.66)
 end()
 L(fabricLine(edge),ink,2.3)
}

const rig={grip:[],curl:[],digit:[],focus:0}
$('#gesture').onclick=()=>{
 if(action||talking){say('Wait for her to finish, then try Gesture.');return}
 gestureStart=t;camera(true);say('Watch her count to one.')
}
const rotate2=(x,y,a)=>[cos(a)*x-sin(a)*y,sin(a)*x+cos(a)*y]
function armJoint(sx,sy,wx,wy,side,bend){
 checkJoint(sx,sy);checkJoint(wx,wy)
 const dx=wx-sx,dy=wy-sy,d=Math.max(.01,Math.hypot(dx,dy))
 // Solve in the shoulder/wrist plane, then project the elbow toward its resting pole.
 const radius=Math.sqrt(Math.max(0,78*78-.25*d*d))
 const projected=Math.atan2(dy,dx)+side*PI/2
 let pole=side>0?2.05:1.01
 const diff=Math.atan2(sin(projected-pole),cos(projected-pole))
 const arc=pole+diff*cl((d-38)/116)*bend
 const r=radius*(.86+.14*cl(d/155))
 return {sx,sy,wx,wy,ex:(sx+wx)/2+cos(arc)*r,ey:(sy+wy)/2+sin(arc)*r}
}
function poseArms(dt,sp,e,jolt,accent){
 const R=rig,F=torso,u=t-gestureStart
 const spring=(id,n,s=16,z=.83)=>follow('arm.'+id,n,s,z,dt,n)
 const calm=cl(1-walk-turn-reach), demo=bump(u,.01,.4,3.38), speak=sp>0?1:0
 const flinch=surprise*bump(e,0,.16,1.38), ripple=fun*bump(e,.02,.52,1.56)
 const ask=Math.max(bump(u,.13,.64,1.56),bump(sp,.75,1.45,2.52))
 const one=Math.max(bump(u,1.26,1.85,2.96),bump(sp,3.07,3.61,4.42))
 const hold=Math.max(bump(u,.08,.59,3.34),bump(sp,.73,1.56,2.68),bump(sp,2.8,3.44,4.73))
 const raised=cl(hold+one*.5+ask*.36+flinch*.82+ripple*.41)*calm
 const palm=spring('offer',cl(ask+flinch+.5*ripple)*calm,15)
 const single=spring('one',one*calm,20)
 const lift=spring('raise',raised,17,.91)
 const tap=action?.name==='ring'?bump(moveP,.03,.27,.96):0
 const tense=cl(.82*anger+.54*suspicion+.85*jolt)
 const swingArm=dir*armSwing, swingBack=dir*elbowLag
 const shift=spring('clavicle',.45*raised+reach+.22*surprise+.22*jolt+.07*anger,22)
 const shrug=spring('shrug',-7*raised-10*flinch-5*anger-3*suspicion-4*tap+3*reach+1.4*breath+2*swingArm,22)
 // Readjust the book with staggered finger releases before loading its weight again.
 const idle=t%8.9
 let adjust=(action||speak)?0:bump(idle,3.35,3.73,4.39)
 adjust=Math.max(adjust,bump(u,.72,1.08,1.72),bump(sp,1.8,2.34,2.9),bump(e,.01,.22,.63)*suspicion)
 let slip=spring('slip',adjust,19,.74)
 R.tension=spring('tension',tense,19)
 R.slip=slip
 R.swivel=F
 R.lift=lift
 R.focus=spring('focus',tap,11)
 R.la=shrug; R.ra=spring('load',.6*bookLift-5*slip-3*single+3*reach+1.5*breath,18)
 R.pull=spring('pull',12*shift+4*swingArm-5*turn,21)
 const [sx,sy]=rotate2(-43+7*F+R.pull,-109+shrug,roll)
 // Carry the book in chest coordinates. Pull it inward before the pivot,
 // let the shoulder lead, and keep the hand planted on the fore edge.
 const A=view.chest,S=sin(A),C=cos(A),back=ramp(-C,.06,.68)
 const guard=R.guard=cl(spring('guard',cl(.93*turn+.71*walk+.46*reach+.75*tense+.54*gait.brace),18,.81))
 const seat=R.cradle=cl(spring('cradle',ramp(sit,.12,.96),16,.85))
 const across=spring('spine',19-13*guard-6*seat-3*slip-4*tense+2*single,18)
 const forward=46.5-1.8*guard-31*back+(field?.seating?11:2)*seat
 const height=spring('height',-64+bookLift*.66-3.4*slip-5*guard+(field?.seating?25+9*field.seating.book:19)*seat-3*one+1.2*cos(1.74*t),19,.82)
 const [px,py]=rotate2(C*across*(1-back*.82)+S*forward,height,roll)
 R.bx=px;R.by=py
 R.ba=roll+spring('pitch',(.14-.12*guard-.115*slip-.085*seat+.019*breath)*C+.094*S+(field?.seating?.61*field.seating.book*seat:0)-.035*view.load+.07*view.torque+.036*swingBack,17,.76)
 const yawBook=mix(A,.69,field?.seating?sit:0)-.12*(1-seat)+.04*slip-.16*view.torque
 R.cover=cos(yawBook);R.edge=sin(yawBook)
 const [tx,ty]=rotate2((19-2*slip)*R.cover+6*R.edge,31-3*slip,R.ba)
 const [bx,by]=rotate2(43*C+4*S,-106+R.ra-3*S,roll)
 // Shoulder and elbow travel on different arcs. At the back the bent
 // forearm passes in front of the ribs, away from the viewer.
 const arcAngle=A-.45*view.torque
 const ex=(70-12*guard-5*seat-4*slip-8*back)*cos(arcAngle)+(12+5*seat)*sin(arcAngle)-3*swingBack
 const ey=-17+R.ra*.51+guard+6*seat-3*view.load
 const [xElbow,yElbow]=rotate2(ex,ey,roll)
 R.book={sx:bx,sy:by,ex:xElbow,ey:yElbow,wx:px+tx,wy:py+ty}
 for(let i=0;i<4;i++){
  let release=cl(adjust*(.5+.17*i)+.20*bump(u,.79+.076*i,1+.076*i,1.23+.076*i))
  R.grip[i]=spring('grip'+i,cl(.55+.096*i+.21*tense+.125*R.guard-.09*R.cradle-.58*release+.06*sin(t*2.03-i*.5)-.09*swingBack),25-i*3,.79)
 }
 // Wrist follows the elbow through an arc, with an offset on the way back down.
 let trailing=spring('trail',swingBack,27,.79)
 let prepare=cl(bump(u,0,.14,.39)+bump(sp,2.58,2.82,3.12))*calm
 let restX=-54+9*F+trailing*51+10*roll+5*breath+7*tense-10*prepare
 let restY=35-17*Math.abs(trailing)-8*tense+2*breath+4*prepare+2*sin(1.12*t)
 // Slide the free hand under the lower corner as she settles. Index
 // finger arrives first, then the little finger curls under the binding.
 const vturn=view.load
 const support=cl(gait.brace*(1-ramp(lift,.01,.72))*(1-reach))
 const lockHand=ramp(support,.68,.99)
 const [ux,uy]=rotate2(-22*R.cover-21,32.5,R.ba)
 restX=mix(restX,R.bx+ux,support)-11*sin(PI*support)
 restY=mix(restY,R.by+uy,support)+9*sin(PI*support)
 let arc=sin(lift*PI)
 let wx=mix(restX,-21+10*F-28*palm+8*single-22*flinch,lift)+24*arc+10*single*accent
 let wy=mix(restY,-77+7*palm-15*single-7*flinch-5*accent,lift)-5*arc+5*turn
 const effects=attire
 if(effects?.held){
  wx=(-61+35*(field?.drinking||0))*cos(view.rib)+75*sin(view.rib);wy=-45-86*(field?.drinking||0);liftGrip()
 }else if(field?.writing){
  const u=field.penAge||0
  const letter=cl((u-.45)/1.04)
  const dot=rotate2((-58+26*letter+sin(t*31)*1.7)*R.cover+4.15*R.edge,-6+sin(t*36)*1.5,R.ba)
  wx=R.bx+dot[0]-21;wy=R.by+dot[1]-6-13*(1-ramp(u,.24,.47)+ramp(u,1.47,1.7))
  R.lift=1
 }
 function liftGrip(){R.lift=.9}
 let holdX=spring('wristX',wx,26,.89)
 let holdY=spring('wristY',wy,26,.87)
 const lock=ramp(moveP,.38,.427)*(1-ramp(moveP,.588,.642))*+(action?.name==='ring')
 let wrist=spring('angle',mix(1.34-.52*trailing-1.26*support+.055*breath+.09*turn*vturn,-.57-.1*palm-1.01*single-.42*flinch,lift)-.34*arc+.21*prepare+.08*roll,16,.79)
 R.angle=mix(mix(wrist,R.ba-.16,support),.06+push*.09,reach)-.15*pressed
 let fan=cl(palm+.34*flinch+.28*ripple)
 R.fan=spring('spread',fan,15)
 R.width=spring('palmTurn',.71+.29*cl(lift*1.45+reach*1.5+anger+support*.8),19)
 R.thumb=spring('thumb',cl(.13+.66*fan+.07*single-.2*tense+.04*trailing+.02*reach+.27*support),19)
 for(let i=0;i<4;i++){
   let loose=.27+.049*i+.052*sin(2.08*t-.57*i)+.08*trailing
   let base=mix(loose+.125*R.guard,.86+.039*i,tense)
   base=mix(base,.18+.095*i,ramp(support,.68+.05*i,1))
   let pose=mix(base,.014+.05*i,fan)
   pose=mix(pose,i===0?0:.94+.018*i,cl(single*1.19))
   pose=mix(pose,i===0?0:.63+.08*i,cl(reach*1.48+pressed*.26))
   R.curl[i]=cl(spring('digit'+i,pose,26-3*i,.78))
 }
 if(field?.writing||effects?.held)for(let i=0;i<4;i++)R.curl[i]=.74+.04*i
 R.curl[0]*=1-lock
 R.index=cl(single+reach*1.3)
 let present=cl(fan*1.43+flinch+.98*ripple)
 let rollView=cl(-.65-.59*sin(view.wrists)+1.46*cl(-cos(view.wrists))+.16*trailing,-1,1)
 let palmRoll=mix(rollView,1,present)
 palmRoll=mix(palmRoll,-.99,cl(single*1.27+reach+support))
 R.surface=cl(spring('forearmTwist',palmRoll,21,.91),-1,1)
 R.digit=R.curl.map((q,i)=>anatomy(i,q))
 const tip=R.digit[0].end
 let [ix,iy]=rotate2(tip[0],tip[1],R.angle)
 const goalX=1010-bodyX-ix,goalY=386.7+push*8-bodyY-iy
 wx=mix(mix(holdX,R.bx+ux,lockHand),goalX,reach)-9*pressed*(1-lock)
 wy=mix(mix(holdY,R.by+uy,lockHand),goalY,reach)-37*pressed*(1-lock)-16*sin(PI*reach)
 const cushion=field?.seating
 const braced=R.braced=cushion&&!effects?.held?cushion.pad*(1-cushion.book)*(1-.7*raised):0
 const anchorX=-51-(cushion?.shift||0)
 wx=mix(wx,anchorX,braced);wy=mix(wy,cl(620-(cushion?.drop||0)-bodyY-10,16,40),braced)
 R.free=armJoint(sx,sy,wx,wy,1,.87)
 R.free.ex+=4*(swingArm-trailing)-9*arc+7*single-4*view.load
 R.free.ey+=3*(trailing-swingArm)+4*single
 // Let the forearm turn in advance of pointing, without folding the wrist back.
 let fore=Math.atan2(wy-R.free.ey,wx-R.free.ex)
 let delta=Math.atan2(sin(R.angle-fore),cos(R.angle-fore))
 R.angle=mix(fore+cl(delta,-.74,.67),R.angle,reach)
 R.free.ex=mix(R.free.ex,-56+roll*21+2*breath,support)
 R.free.ey=mix(R.free.ey,-17+R.la*.33+4*R.cradle,support)
 R.angle=mix(R.angle,R.ba-.16,lockHand)
 if(braced){
  R.free.ex=mix(R.free.ex,(sx+wx)/2-1,braced)
  R.free.ey=mix(R.free.ey,(sy+wy)/2+3,braced)
  R.angle=mix(R.angle,2.88,braced)
  R.surface=mix(R.surface,-.98,braced)
  R.digit=R.curl.map((q,j)=>anatomy(j,mix(q,.065+.02*j,braced)))
 }
}
// Three phalanges per digit. Build each contour around its own tapered joint chain.
// Rotate each ray of the hand around the wrist axis. Knuckles converge in profile,
// while the heel of the hand and the opposed thumb retain their volume.
function anatomy(i,q){
 let R=rig,p=R.surface,edge=Math.sqrt(Math.max(0,1-p*p))
 let root=[-7.9,-2.48,2.67,7.4][i],x=[17.9,19.6,18.3,15.5][i]+edge*(1.4-i)
 let y=-p*root+edge*(i-1.5)*1.68
 let fan=R.fan,stretch=[23,24.4,22.3,17.6][i]
 let bend=([-.06,.013,.055,.103][i]+fan*[-.38,-.073,.107,.36][i])*(1-q)
 let base= -p*bend - .12*edge*(1-q)
 if(!i)base=mix(base,.012,R.index)
 let joints=[[x,y]],angles=[],a=base
 for(let j=0;j<3;j++){
  if(j)a+=(q*ramp(q,.28,.88)*(j===1?1.58:1.24)-.11*(1-fan)*(1-R.index))*(-p+.5*edge)
  let d=stretch*[.46,.3,.24][j]*(1-q*[.22,.44,.29][j])
  x+=d*cos(a);y+=d*sin(a)*(1-.36*q)
  angles.push(a);joints.push([x,y])
 }
 let rims=[-1,1].map(sign=>joints.map(([m,n],j)=>{
  let ang=j===0?angles[0]:j===3?angles[2]:(angles[j-1]+angles[j])*.5
  let w=[3.5,3.34,3.09,2.8][i]*[1,.94,.82,.7][j]*sign
  return [m-w*sin(ang),n+w*cos(ang)]
 }))
 let [l,r]=rims
 return {path:'M'+l[0]+'L'+l[1]+'L'+l[2]+'L'+l[3]+'Q'+[x+3.88*cos(a),y+3.88*sin(a)]+' '+r[3]+'L'+r[2]+'L'+r[1]+'L'+r[0],end:[x+1.92*cos(a),y+1.92*sin(a)],a,joints}
}
// Solve the drink in body coordinates. The rim is pinned to the animated mouth
// during contact. At the table the foot is pinned to the surface until grip closes.
function stemPose(item){
 const a=field||{},R=rig,H=R.free,f=a.h?a.h/552:.695
 const q=a.service,u=q?.elapsed??9,take=q?.kind==='take',sip=q?.kind==='sip'
 const reachGlass=take?ramp(u,.12,.68):1,grip=take?ramp(u,.64,.95):1
 const lift=take?ramp(u,.98,1.77):1
 const raise=sip?ramp(u,.23,1.19)*(1-ramp(u,2.37,3.35)):0
 const pour=sip?ramp(u,1.19,1.79)*(1-ramp(u,1.98,2.37)):0
 const drain=sip?ramp(u,1.73,2.04):1
 const initial=q?.before||item,fill=mix(initial.fill,item.fill,drain)
 const fluid={...(drain<.5?initial:item),fill}
 const faceAngle=view.skull
 const [mx,my]=rotate2(37*sin(faceAngle),27+6*pitch,tilt)
 const [px,py]=rotate2(headX+mx,headY+my,roll)
 const target=raise?mix(studio.lipAngle(initial.fill),studio.lipAngle(Math.max(item.fill,1)),drain):0
 const angle=raise*(.15+pour*(target-.15))+.016*walk*sin(swing)+.04*turn*sin(view.chest)
 const g=.203
 const scale=take?mix(q.size/f,g,lift):g
 const cs=cos(angle),sn=sin(angle),fy=cos(.164)
 // Stem pinch at -126 along the vessel's axis, right lip at (+129,+215).
 const rx=scale*(129*cs+341*sn),ry=scale*fy*(129*sn-341*cs)
 const homeX=-79*cos(view.chest)+86*sin(view.chest)+3*breath
 const homeY=-54+2.2*breath-3*walk*cos(2*swing)
 let gx=mix(homeX,px-rx+1,raise)-14*sin(PI*raise)
 let gy=mix(homeY,py-ry,raise)+3*bump(u,0,.19,.52)
 if(take){
  gx=mix(q.x/f-(bodyX-606),gx,lift)-6*sin(lift*PI)
  gy=mix(q.y/f-(bodyY-620)-91*scale*fy,gy,lift)-11*sin(lift*PI)
 }
 const lag=(t0,freq)=>u>t0?sin((u-t0)*freq)*Math.exp(-(u-t0)*5):0
 const surge=take?.079*lag(1.02,17)-.054*lag(1.64,15):sip?
  .057*lag(.42,14)-.055*lag(1.14,15)+.071*lag(2.24,16)-.05*lag(3.18,15):.018*walk*sin(swing)
 const flex=angle*.49+(take?-.98*(1-ramp(u,.06,.39))+.54*bump(u,.21,.45,.69):0)
 const [dx,dy]=rotate2(19,12,flex)
 const hx=take?mix(-57+8*sin(view.chest),gx,reachGlass)-17*sin(PI*reachGlass)+dx:gx+dx
 const hy=take?mix(48+breath,gy,reachGlass)-8*sin(PI*reachGlass)+dy:gy+dy
 const shoulder=rotate2(-43*cos(view.chest)+8*sin(view.chest),-106+R.la-6*raise,roll)
 const arm=armJoint(...shoulder,hx,hy,1,.81)
 // Roll elbow out around the book, keeping the cuff on the wrist.
 const bend=cl(1-Math.hypot(hx-shoulder[0],hy-shoulder[1])/159)
 arm.ex=mix(arm.ex,(hx+shoulder[0])*.5-47*cos(view.chest)+12*sin(view.chest),ramp(bend,0,.48))
 arm.ey=mix(arm.ey,Math.max(hy,shoulder[1])+62-11*raise,ramp(bend,0,.48))
 if(take){
  // Turn the forearm from elbow-led extension to a seated grip.
  const unfolding=ramp(u,.03,.29)*(1-ramp(u,.89,1.46))
  arm.ex=mix(arm.ex,shoulder[0]-19,unfolding)
  arm.ey=mix(arm.ey,shoulder[1]+77,unfolding)
 }
 R.free=arm;R.lift=1
 R.stem={gx,gy,hx,hy,angle,scale,fluid,surge,reachGlass,grip,raise,dx,dy,cs,sn,fy,u,take}
}
function glassHand(){
 const r=rig.stem,{gx,gy,hx,hy,angle,scale,fluid,surge,reachGlass,grip,raise,dx,dy,cs,sn,fy,u,take}=r
 const nearX=hx-dx,nearY=hy-dy
 const paint=()=>{
  const shot=studio.inHand(fluid,angle,surge,field?.study?402:228)
  const d=538*scale
  c.drawImage(shot,gx+126*scale*sn-d/2,gy-126*scale*cs*fy-d/2,d,d)
 }
 const fore=Math.atan2(hy-rig.free.ey,hx-rig.free.ex)
 const flex=angle*.49+(take?-.98*(1-ramp(u,.06,.39))+.54*bump(u,.21,.45,.69):0)
 const side=rotate2(0,6.6,fore-flex)
 const tail=rotate2(-3,0,fore-flex)
 const tip=rotate2(dx,dy,-flex)
 const edge=j=>[tip[0]+tail[0]+side[0]*j,tip[1]+tail[1]+side[1]*j]
 if(reachGlass<.75)paint()
 at(nearX,nearY,flex)
 const skinLight='#e59459',shadow='#ae5032'
 // Opposing thumb and palm sit beyond the stem.
 const pad=-5.7-3*(1-grip)
 P('M13 -1Q10 '+(pad-4)+' -4 '+(pad-2)+'Q-12 '+(pad-1)+' -8 '+(pad+4)+'Q-5 '+(pad+6)+' 1 '+(pad+4)+'L8 5Z','#c96839',ink,1.67)
 L('M-6 '+(pad+.5)+'l1.5 1.8','#f7af74',1.18)
 P('M'+edge(1)+'Q21 3 15 -3Q10 -7 6 -4L3 3L5 9Q7 13 '+edge(-1),skin,ink,1.78)
 L('M6 -3Q10 -5 12 -2',shadow,1.1)
 end()
 if(reachGlass>=.75)paint()
 // Stagger the pads from index to little finger. The tips curl away on
 // the far side. The lowest two fingers relax slightly during the pour.
 at(nearX,nearY,flex)
 for(let i=3;i>=0;i--){
  const k=(take?ramp(u,.625+i*.048,.817+i*.049):1)-Math.max(0,i-1)*.072*raise
  const y=-4.85+4.14*i,span=[20.7,22,20,16][i]
  const x=14-i*.52
  const extra=(1-k)*span*.42
  const dip=(1-k)*(i-1.32)*2.6
  const endX=[-3.5,-2.85,2.45,6.2][i]-extra-i*(1-k)*1.48,endY=y+dip+1.63*k
  const midX=(endX+x)*.5-2,midY=y+dip*.43-1.1*k
  const h=2.55-.16*i
  P('M'+[x,y-h+.8]+'Q'+[midX,midY-h-1]+' '+[endX,endY-h]+'C'+[endX-3.6,endY-h+.3]+' '+[endX-3.2,endY+h]+' '+[endX+.5,endY+h]+'Q'+[midX+2,midY+h-.6]+' '+[x-.45,y+h+1],i>1?'#d57645':skinLight,ink,1.48)
  L('M'+[midX+1,midY-1.35]+'l-.43 1.84',shadow,.92)
  if(i<2)L('M'+[endX+.37,endY-.56]+'l1.7 -.68','#ffc18a',1.06)
 }
 end()
}

function openHand(){
 if(rig.stem){glassHand();return}
 let R=rig,p=R.surface,H=R.free,a=Math.atan2(H.wy-H.ey,H.wx-H.ex)-R.angle
 let soft=cl(p),back=cl(-p),edge=Math.sqrt(Math.max(0,1-p*p))
 let tone='rgb('+Math.round(222+19*soft)+','+Math.round(127+34*soft)+','+Math.round(73+29*soft)+')'
 if(attire?.held){
  paintPiece(c,attire.held,H.wx+3,H.wy,.3,view.rib)
 }
 if(field?.writing){
  if(field.penAge>.56&&field.penAge<1.48&&R.cover>.32)field.performed='write'
  L('M'+(H.wx-12)+' '+(H.wy-15)+'l34 22',ink,4)
  L('M'+(H.wx-12)+' '+(H.wy-15)+'l29 19','#ec8a38',2.5)
 }
 if(R.braced>.1)E(H.wx-17,H.wy+11,25*R.braced,5,'#230e19a3')
 at(H.wx,H.wy,R.angle)
 if(R.braced)c.scale(1,.999-.34*R.braced)
 let lo=10.9-4.6*edge,hi=lo+1,thumb=R.thumb
 const base=(x,y)=>rotate2(x,y,a)
 function drawThumb(){
  let bx=5+5*edge,by=4.6*p
  at(bx,by,p*(.38+thumb*.91)+edge*.1)
  let l=15+thumb*5-2.5*edge
  let path='M-2 -4Q6 -7 10 -4L'+l+' -3.7Q'+(l+6)+' -1 '+l+' 3.4L8 4Q3 6 -1 3'
  P(path,p<-.32?'#d57442':tone,ink,1.8)
  if(soft>.55)L('M9 3l1 -2','#9a412f',1.2)
  if(back>.55)P('M'+(l-4)+' -2h3q4 2 0 3h-3Z','#ffbb80',null)
  end()
 }
 if(p<-.12)drawThumb()
 let palm='M'+base(-5,-7)+'Q'+base(4,-7)+' 10 '+(-lo)+'Q17 '+(-hi)+' 20 '+(-lo+2)+'L21 3L15 '+lo+'Q10 '+hi+' '+base(-5,7)+'Z'
 P(palm,tone,ink,2.15)
 for(let i of (p<0?[3,2,1,0]:[0,1,2,3])){
  let d=R.digit[i],q=R.curl[i]
  if(q>.70&&back>.55){
   let [ux,uy]=d.joints[0],ext=8.5-(i===3?1.3:0)+6*(1-q)
   at(ux-1,uy,-.09)
   P('M-3 -3.2L'+(ext-2)+' -3.25Q'+(ext+1)+' -3.2 '+ext+' .7Q'+ext+' 3 '+(ext-2)+' 3L-3 3.2',tone,ink,1.75)
   L('M'+(ext-4)+' -1l1 2','#ad5032',.95);end()
  }else P(d.path,q>.61&&i>1?'#c76640':tone,ink,1.8)
  if(back>.45&&q<.57){
   let [mx,my]=d.joints[3]
   at(mx,my,d.a);P('M-4.7 -1.35Q.4 -2 .45 0Q0 1.75 -4.6 1.25Z','#ffbd86','#a35133',.62);end()
  }
 }
 P('M1 -5Q8 '+(-lo+1)+' 15 '+(-lo+1)+'L18 '+(-lo+2)+'L18 4L14 '+(lo-1)+'L2 6Z',tone,null)
 if(p>=-.12)drawThumb()
 P('M7 '+(-lo+2)+'L17 '+(-lo+1.7)+'Q20 1 16 '+(lo-2)+'L7 '+(lo-1.2)+'Z',tone,null)
 if(soft>.27){
  P('M2 -4L10 -4L13 4L8 7L1 6Z',tone,null)
  P('M2 4Q8 8 12 3Q11 6 7 7L3 6Z','#cd6542',null)
  L('M4 -5Q4 2 12 4M12 -7Q17 -3 15 3M8 -6L10 -3','#a94a33',1.3)
 }else if(back>.25){
  P('M2 4L13 7L9 7L3 6Z','#bb5535',null)
  L('M8 -3l6 -1M10 1l5 0M11 4l3 1','#ac4f34',1.08)
 }
 end()
}
function orientArms(dt){
 let R=rig,v=view,S=sin(v.chest),C=cos(v.chest),A=v.wrists,ca=cos(A),sa=sin(A)
 let k=v.side*cl(1-1.32*gait.brace-1.18*reach-R.lift)
 let elbow=dir*elbowLag,shift=dir*armSwing
 let free=R.free
 
 function place(arm,sx,sy,ex,ey,wx,wy){
  for(let [key,n] of Object.entries({sx,sy,ex,ey,wx,wy}))arm[key]=mix(arm[key],n,k)
 }
 function atan(y,x){return Math.atan2(y,x)}
 let [sx,sy]=rotate2(-45*C+4*S,-107+R.la+4*S,roll)

 let sw=follow('trail3D',elbow*54-8*sin(A-v.rib),24,.8,dt)
 let depth=R.lift*(1-v.back)
 let fx=-(58+4*R.guard)*ca+sa*(9+9*elbow)+sw+roll*28+depth*36*sa-14*v.torque+5*v.load
 let fy=38-12*Math.abs(elbow)-7*R.tension-5*turn-106*depth+2*breath+v.load*2
 // In profile the elbow trails the actual wrist arc. Keep the bend
 // slight as the hand goes back, letting the forearm lead on recovery.
 const swingSide=ramp(Math.abs(S),.68,.99)*ramp(C,-.74,-.19)
 const stride=-64*cos(.45*A+.55*v.chest)-15*S+18*shift+18*roll
 const elbowX=mix(sx,fx,.48)-S*(9.3+3.4*shift*S)+3.8*shift
 const relax=mix(stride,elbowX,swingSide)
 place(free,sx,sy,relax,-34+R.la*.46-12*depth,fx,fy)
 let armAngle=atan(free.wy-free.ey,free.wx-free.ex)
 let neutral=armAngle+cl(wrap(1.54-.48*elbow-.74*depth-.08*S+.09*v.load-.14*v.torque-armAngle),-.6,.6)
 R.angle+=k*wrap(neutral-R.angle)

}

function diary(){
 const R=rig,cx=R.cover,sx=R.edge,slip=R.slip
 const width=Math.abs(cx),side=Math.abs(sx)
 const signed=cx>=0?1:-1
 if(attire?.hidden){
  at(R.book.wx,R.book.wy);E(0,5,9,13,skin,ink,2);for(let i=0;i<3;i++)L('M'+(-5+i*4)+' 8v6','#a14932',1.4);end();return
 }
 at(R.bx,R.by,R.ba)
 // Visible paper edge between the two boards. The covers are projected
 // separately so the book retains its thickness when seen edge on.
 const face=width*23,dx=4.15*sx*signed
 P(`M${-face-dx} -33L${face-dx} -33L${face-dx} 33L${-face-dx} 33Z`,'#6a2025',ink,2.6)
 const edge=(dx>0?-1:1)*face
 P(`M${edge-dx} -32l${2*dx} 1v62l${-2*dx} 1Z`,edge*cx<0?'#722129':cream,ink,1.7)
 if(side>.38)L(`M${edge} -28v54`,edge*cx<0?'#b64b31':'#c59062',1.1)
 if(width>.001){
  at(dx,0);c.scale(cx,1)
  P('M-25 -34H19L23 -30V34H-24Z','#64202a',ink,2.5)
  P('M-23 -32H19V29H-23Z',cream,ink,1.75)
  P('M-21 -29H23V33H-21Z','#ad3026',ink,2.1)
  P('M-20 -28H-15V32H-20Z','#74232a',null)
  if(cx>0){
   L('M-14 31V-26H21M-10 -21H16','#ee9053',1.5)
   L('M-10 24H8M-10 27H3','#e29559',1.1)
  }
  if(field?.writing&&cx>.05){
   const unfold=ramp(field.penAge,0,.44)
   at(-22,0);c.scale(.01+.99*unfold,1);c.translate(22,0)
   P('M-68 -28H20V30H-68Z',cream,ink,1.7)
   for(let j=0;j<6;j++)L('M-59 '+(-18+j*7)+'h27m20 0h24','#936955',1)
   L('M-22 -29V31',ink,1.6)
   for(let i=0;i<Math.min(12,Math.floor(12*(field.penAge-.46)));i++)
    L('M'+(-59+2.25*i)+' -6l2 -2l1 3',ink,1)
   end()
   at(-22,0);c.scale(cos(PI*unfold),1);P('M0 -27H40V29H0Z','#ffedbc',ink,1.5);end()
  }
  for(let j=0;j<4;j++)L('M'+(-15+j*10)+' -26q-6 -14 1 -10',ink,2.4)
  end()
 }
 // The fingers curl around the fore edge. The palm keeps its thickness
 // as the cover goes edge-on, with knuckles rolling out of view first.
 const handX=(19-2*slip)*cx+6*sx,handY=31-3*slip
 const near=ramp(-sx,.32,.95)
 at(handX,handY)
 const push=4*cx+2*sx
 P(`M-7 3Q-11 -5 ${push-9} -17L${push-6} -29Q${push-1} -34 ${push+6} -29Q${push+12} -19 8 1L4 5Z`,skin,ink,2.2)
 if(near>.02){
  c.save();c.globalAlpha*=near
  P('M-5 -16Q-4 -28 6 -36Q12 -39 10 -29L5 -16',skin,ink,1.9)
  end()
 }
 const front=ramp(cx,-.26,.52)
 for(let i=3;i>=0;i--){
  const g=R.grip[i],len=[13,16,14,10][i]+g*7
  const y=-27+6.02*i-slip+2*(1-g)
  at(push,y,.21*cx+.08*g-.11*slip)
  const x=-Math.hypot(len*cl(cx),5.3)
  const tip=x-2.8
  P(`M4 -2.1 Q1 -4.6 -3 -3.7 L${x} -3 Q${tip-1} -2 ${tip} 1 Q${x} 3.3 ${x+2} 3.2L0 4Q5 4.1 5 .1`,skin,ink,1.76)
  if(cx>.4)L('M-6 -3l-1 2','#8f3b29',1.1)
  end()
 }
 const knuckles=near*(1-.38*front)
 if(knuckles>.01){
  c.save();c.globalAlpha*=knuckles
  P('M-6 2Q-11 -18 -7 -27Q-3 -31 1 -28L2 -19L6 -14L6 1Z',skin,null)
  L('M-5 -19L-3 -12M-1 -20L1 -14','#aa492c',1.16)
  end()
 }
 end();end()
}
// Cut the shirt, collar leaves, coat fronts and scarf from shared landmarks.
// Work in rib-cage space so the moving shoulder line follows both sleeve heads.
function fitting(){
 const a=view.chest,s=sin(a),f=cos(a),b=cos(view.hips)
 const left=rotate2(rig.free.sx,rig.free.sy,-roll)
 const right=rotate2(rig.book.sx,rig.book.sy,-roll)
 const span=30+14*f*f,waist=coatWaist().width
 const n=11*s+cl((headX-11*s)*.29,-6,6)
 const neck=-121.5+cl((rig.la+rig.ra)*.165,-2,1.4)+.65*breath
 const shoulders=[-1,1].map(i=>{
  const joint=i*f<0?left:right
  const k=ramp(Math.abs(f),.16,.9)
  return [mix(i*span+3*s,joint[0]+4*i,k),mix(-107+(.3*(rig.la+rig.ra)),joint[1]-14,k)]
 })
 return {s,f,n,neck,waist,shoulders}
}
function jacket(){
 const {s,f,n,neck,waist,shoulders:[[lx,ly],[rx,ry]]}=fitting()
 // Cut the back against the rib cage, leaving room across the chest
 // for the lapels. Blend continuously as either shoulder comes forward.
 const h=view.hips,tailored=ramp(-f,-.14,.79)
 const side=s*s*ramp(Math.abs(s),.43,.98),beltX=coatWaist().center
 const w=waist+4.8+1.7*breath+2.2*tailored,full=4.8+3.6*sit-3.4*tailored
 function panel(i,x,y){
  const back=side*(1-i*s)*.5,front=side-back
  const edge=beltX+i*waist
  const cap=mix(x,i*(15+.22*breath+1.2*sit),back)
  const blade=i*mix(w+3+5.6*front,27+.4*breath+1.6*sit,back)
  const pull=mix(full,1.3+.92*sit,back)
  const rib=mix(blade-i,blade-i*1.2,back)
  const dart=edge-i*mix(4+3*tailored,3.6-1.5*sit,back)
  const lumbar=edge-i*mix(i<0?1+2*tailored:0,2.3-.95*sit,back)
  const ease=edge+i*pull
  const capY=y-1.3*back
  return {edge,cap,capY,blade,rib,dart,lumbar,ease,
    slope:mix(cap+i*11,blade-i*.48,back),crown:capY+5+3*back}
 }
 const Lf=panel(-1,lx,ly),Rt=panel(1,rx,ry)
 const shell=`M${n-11} ${neck-2}
 Q${n-22} ${neck+1} ${Lf.cap} ${Lf.capY}
 Q${Lf.slope} ${Lf.crown} ${Lf.blade} -74
 C${Lf.rib} -56 ${Lf.dart} -38 ${Lf.lumbar} -29
 Q${Lf.ease} -22 ${Lf.edge} -15L${Lf.edge+1} -4
 Q${beltX+2} 1 ${Rt.edge} -3L${Rt.edge} -15
 Q${Rt.ease} -21 ${Rt.lumbar} -29
 C${Rt.dart} -40 ${Rt.rib} -54 ${Rt.blade} -73
 Q${Rt.slope} ${Rt.crown} ${Rt.cap} ${Rt.capY}
 Q${n+24} ${neck+3} ${n+10} ${neck-2}Z`
 P(shell,och,ink,2.55)
 c.save();c.clip(new Path2D(shell))
 // Tension at the armhole. The folds gather at the belt as she bends.
 for(let i of [-1,1]){
  const arm=i*f<0?rig.la:rig.ra
  at(beltX+i*waist,-14);c.scale(-i*(1-.31*side),1)
  const d=5+sit*5+arm*.17
  P(`M-15 -69L7 -27Q9 -28 17 ${-47+arm*.6}Q11 -25 -2 -14L-3 -5Z`,sh,null)
  P(`M-3 1Q1 -9 8 -13Q${14+d} -23 ${15+d} ${-31+sit*9}Q${14+d} -22 10 -9Q13 -4 26 -2L20 4Z`,i>0?'#d3832d':sh,null)
  L(`M-2 -15Q8 -25 11 ${-34+arm*.22}`,ink,1.35)
  end()
 }
 // Back darts follow the rotation between the blades and the belt.
 const hand=s<0?-1:1,seam=-hand*(w+13)*cl(f*1.43,-1,1)
 if(f<.78){
  const x=-s*(w-4-2*side),base=beltX-waist*sin(h),span=ramp(-f,.09,.6)
  const left=ly+37,right=ry+37,yoke=neck+57+2.1*view.load-8*side
  c.save();c.beginPath();c.rect(hand>0?-70:seam,-160,70+hand*seam,170);c.clip()
  L(`M${x} -91Q${x} -51 ${base} -10`,ink,1.6)
  for(let sign of [-1,1]){
   const a=h+sign*.56,z=view.chest+sign*.73
   if(cos(a)>.08)continue
   const dart=beltX-waist*sin(a),tip=-(w-6*side)*sin(z),depth=cl(-cos(a)*2)
   const lean=sign*-1
   P(`M${tip} -73 Q${dart+lean*2} -29 ${dart+lean*6*depth} -13 L${dart} -13Z`,'#c97a2d',null)
   L(`M${tip} -65Q${dart} -37 ${dart} -14`,'#6a3826',1.18*depth+.05)
  }
  // Storm shield arches over the shoulder blades and sits free of the waist.
  const flap=`M-63 -143H63V${right-8}C35 ${right-4} ${x+23} ${yoke-3} ${x} ${yoke}C${x-16} ${yoke-3} -39 ${left-5} -63 ${left-7}Z`
  at(0,4.5-2*side);P(flap,'#b76a29',null);end()
  P(flap,'#e8a037',ink,2.1)
  L(`M-54 ${left-10}Q${x-20} ${yoke-7} ${x} ${yoke-4}Q${x+23} ${yoke-7} 54 ${right-11}`,gold,1.55)
  P(`M${n-21} ${neck+10} Q${n} ${neck+24} ${n+22} ${neck+9}Q${n+9} ${neck+25} ${n-13} ${neck+19}Z`,sh,null)
  for(const i of [-1,1]){
   let q=i<0?lx:rx,h=i<0?ly:ry
   P(`M${q} ${h+4}Q${q-4*i} ${h+20} ${q-i*20} ${h+31}L${q-10*i} ${h+18}Z`,'#cc7c2a',null)
   P(`M${q-i*7} ${h+1}L${n+13*i} ${neck+3}Q${q-i*23} ${h+3} ${q-i*7} ${h+1}Z`,gold,null)
  }
  if(span>.003){E(x,yoke-11,3.3*span,3.25*Math.sqrt(span),ink);E(x-.4,yoke-11.5,1.5*span,1.5*Math.sqrt(span),gold)}
  end()
 }
 L(`M${seam} -100L${seam*.87} -11`,sh,1.6)
 end()

 at(beltX,0)
 const belt=waist+3
 P(`M${-belt} -16Q0 -13 ${belt} -15L${belt} 1Q0 4 ${-belt} 1Z`,'#43232a')
 for(let i of [-1,1]){
  const p=h+i*.82,d=cl(-cos(p)*1.4)
  if(d>.01){
   at(-waist*sin(p),-7,.02*i);c.scale(d,1)
   P('M-3.4 -9L3 -9L3.6 9H-3Z',och,ink,1.9)
   L('M-2 -6H2M-2 6H2',gold,1.1);end()
  }
 }

 if(cos(h)>.008){
  at(sin(h)*waist,-6,.033);c.scale(cos(h),1)
  P('M-12 -10H11V9H-12Z',gold,ink,2.4);P('M-7 -4H6V4H-7Z',ink,null);end()
 }
 for(let i of [-1,1]){
  const z=h+i*1.13,wide=cl(1.6*cos(z))
  if(wide>.01){at(waist*sin(z),0);c.scale(wide,1);P('M-2.8 -16h5.6V2h-5.6Z',gold,ink,1.8);end()}
 }
 end()
}
function collar(){
 const {s,f,n,neck:y,waist}=fitting()
 const back=ramp(-f,-.65,.42),front=ramp(f,-.33,.75)
 const throat=n+8*s,breast=34*s,join=30*sin(.65*view.chest+.35*(view.chest+wrap(view.hips-view.chest)))
 const knot=throat+2.9*s,depth=y+19.4,button=-44+3*sit+.64*breath
 const neckTop=headX*.87,ny=headY+14
 // The skin continues behind the head. The neckline stays seated at the
 // base of the neck even as she follows the pointer or tips her chin up.
 const stem=`M${neckTop-11} ${ny}Q${n-9} ${y-14} ${n-12} ${y+2}Q${n} ${y+20} ${n+11} ${y+2}L${neckTop+10} ${ny}Z`
 P(stem,skin,null)
 c.save();c.clip(new Path2D(stem))
 P(`M${neckTop-24} ${ny-4}H${neckTop+26}L${n+17} ${y-14}L${n+4*yaw} ${y-6+3*pitch}L${n-19} ${y-17}Z`,'#b85636',null)
 end()
 L(stem,ink,2.25)
 // Narrow stand and folded fall above the back yoke.
 if(back>.001){
  const cx=n-10*s
  at(cx,y-3);c.scale(back,1)
  P('M-15 0Q0 4 15 0L19 12Q2 19 -19 12Z',gold,ink,2.15)
  P('M-18 10Q-3 15 18 10L18 12Q2 18 -18 12Z','#ce7629',null)
  end()
 }
 if(front<.012)return
 c.save();c.globalAlpha*=ramp(front,.012,.17)
 const a=front,k=cl(f*1.55+.36),fall=front*(.72+.28*k)
 const x0=mix(throat,breast,.32)
 const length=mix(knot,join,cl(3*a))
 const line=cl(4*a),opening=throat-5.8*s*ramp(Math.abs(s),.42,.98)
 // Shirt front narrows into the overlapped coat fronts.
 P(`M${opening-13.9*a} ${y+4}Q${throat} ${y+19} ${opening+13.9*a} ${y+4}
 Q${breast+19*a} ${y+32} ${length} ${button+1}
 Q${breast-19*a} ${y+32} ${opening-13.9*a} ${y+4}Z`,ink,ink,1.65*line)
 for(let i of [-1,1]){
  const lift=(i<0?rig.la:rig.ra)*.26
  const exposure=i*s>0?ramp(f,.02,.7):1
  if(exposure<.005||a<.045)continue
  const width=fall*(1-i*.22*s)*exposure,x=opening+i*13*a*exposure
  const notch=x0+i*23*width,peak=x0+i*33*width
  const top=y+22+lift,tip=button+(i<0?0:3)
  // A short gorge seam and a turned-back lapel, each with its own
  // long roll line and a narrow shadow cast on the coat beneath it.
  const fold=`M${x} ${y+1}
   Q${x+i*8*width} ${y+5} ${peak} ${top}
   L${notch} ${top+3.4}L${peak+i*1.2*width} ${top+10}
   Q${breast+i*18*width} ${button-21} ${length} ${tip}
   Q${breast+i*16*width} ${y+37} ${x} ${y+1}Z`
  at(-1.2*a,2.2*a);P(fold,'#b96b27',null);end()
  P(fold,i<0?'#f2b044':'#f6b744',ink,2*line*exposure)
  P(`M${x+i*1.8*width} ${y+4}L${peak-i*4*width} ${top-3}Q${x+i*7*width} ${y+11} ${x+i*3.8*width} ${y+17}Z`,'#d78930',null)
  L(`M${peak-i*2*width} ${top+10}L${notch} ${top+5.4}`,gold,1.28*line*exposure)
 }
 const hemX=coatWaist().center+sin(view.hips)*waist
 L(`M${length+1} ${button+1} Q${length-3} -31 ${hemX-2} -17`,ink,2.32*line)
 for(let i=0;i<2;i++)E(mix(breast,length,.32+.31*i),button-23+8.5*i,1.37*a,1.38,'#e9b364')
 // The nearer shirt point wraps around the neck in profile. The other
 // recedes behind the throat instead of crossing over its partner.
 for(let i of [-1,1]){
  const near=i*s<=0
  const fold=near?ramp(f,-.28,.26):ramp(f,.31,.82)
  if(fold<.002)continue
  const x=mix(knot,n+i*10.3,fold),side=(n+i*15+4*s)-knot
  const base=knot+i*10.4*fold
  const corner=knot+side*fold
  const scale=cl(fold*1.5),start=mix(y+9,y-1.6,fold)
  P(`M${x} ${start} Q${x+i*fold*.65} ${start+4.4*fold} ${knot} ${y+10}
  L${base} ${y+20.7} Q${base+i*3*fold} ${y+16} ${corner} ${y+8}
  L${x+i*1.6*fold} ${start+.75*fold}Z`,'#ffda71',ink,1.83*scale)
  if(fold>.8)L(`M${x+i*1.56*fold} ${start+4.3*fold}L${corner-i*1.7*fold} ${y+8}`,cream,1.13*scale)
 }
 at(knot,depth)
 c.scale(a,1)
 P('M-9 -1L-3 -7Q1 -9 8 -3L10 2L4 5L-5 3Z','#9f2c24',ink,1.7)
 at(0,0,scarf*.74)
 P('M2 1Q18 5 16 34Q5 26 -1 10L-1 2Z','#ba3125',ink,2.1)
 P('M2 3Q5 14 11 18Q9 8 4 4Z','#87242a',null)
 end()
 at(0,0,scarf)
 P('M1 2Q1 22 -21 30Q-19 11 -5 2Z',red,ink,2.1)
 P('M-4 4Q-10 11 -11 16Q-7 14 -2 6Z','#8c2323',null)
 end()
 P('M-5 -1Q-4 -6 1 -5Q6 -4 5 2Q4 6 -2 5Q-6 4 -5 -1Z','#d73e27',ink,2)
 L('M-3 0Q-3 -3 0 -3','#f26837',1.05)
 end()
 end()
}
function sleeveColor(r){
 const f=(1+(r===rig.free?sin(view.chest):-sin(view.chest)))*.5
 return 'rgb('+Math.round(212+25*f)+','+Math.round(138+32*f)+','+Math.round(47+9*f)+')'
}
function sleeve(r,upperOnly=false){
 const {sx,sy,ex,ey,wx,wy}=r
 const h=Math.hypot(ex-sx,ey-sy),l=Math.hypot(wx-ex,wy-ey)
 const a=Math.atan2(ey-sy,ex-sx),b=Math.atan2(wy-ey,wx-ex)
 const sign=sin(b-a)>0?1:-1,bend=Math.abs(Math.atan2(sin(a-b),cos(a-b)))
 // Set-in sleeve. The crown meets the shoulder at a tangent and the seam
 // curves down into the armhole. Roll the crown away as the arm turns.
 const cs=cos(view.chest),side=(r===rig.free?-1:1)*(cs<0?-1:1)
 const shape=ramp(Math.abs(cs),.18,.81)*ramp(sin(a-roll),.12,.76)
 const out=-side
 const dist=19-2.2*shape
 function topPoint(x,y,ax,ay){
   const [xx,yy]=rotate2(x*side,y,roll-a)
   return mix(ax,xx,shape)+' '+mix(ay*out,yy,shape)
 }
 const crown=topPoint(4,-14,-20,0)
 const u=aligned(sx,sy,ex,ey,`M${crown}
  C${topPoint(12,-11,-20,16)} -3 ${dist*out} ${h*.28} ${dist*out}
  Q${h*.66} ${dist*out} ${h-8} ${16.8*out}
  Q${h+16} ${17*out} ${h+16} ${-1*out}
  Q${h+17} ${-18*out} ${h-6} ${-17*out}
  Q${h*.55} ${-dist*out} ${h*.35} ${-dist*out}
  C${h*.14} ${-dist*out} ${topPoint(-6,-10,-20,-18)} ${crown}Z`)
 const f=aligned(ex,ey,wx,wy,'M-15 -7Q-11 -17 2 -17Q'+(l*.52)+' -18 '+(l-6)+' -12L'+(l-6)+' 12Q'+(l*.63)+' 14 7 17Q-13 19 -16 5Z')
 if(upperOnly){
  c.fillStyle=sleeveColor(r);c.lineWidth=2.65;c.strokeStyle=ink;c.stroke(u);c.fill(u)
 }else joined(u,f,sleeveColor(r))
 at(sx,sy,a);c.scale(1,-out);c.globalAlpha*=ramp(Math.abs(cs),0,.45)
 P('M3 -10Q8 -15 '+(h*.46)+' -13Q19 -11 6 -8Z',gold,null)
 P('M'+(h*.29)+' 14Q'+(h*.45)+' 15 '+(h*.78)+' 13L'+(h*.75)+' 6Q'+(h*.45)+' 13 '+(h*.29)+' 14Z',sh,null)
 end()
 if(upperOnly){at(ex,ey,a);P('M-11 13Q-6 5 -10 -7L-6 -1Q-3 5 -11 13Z',sh,null);L('M6 9Q0 7 -2 2',ink,1.42);end();return}
 at(ex,ey,b);c.scale(cl(l/43,.28,1),sign)
 P('M-13 -5Q-10 -17 4 -15L'+(Math.max(43,l)-16)+' -10L'+(Math.max(43,l)-24)+' -4L15 -9L19 -5Z',sh,null)
 if(bend>.26){
  let length=cl(13+6*bend,14,25)
  L('M'+length+' 13Q'+(length-4)+' 8 3 4M'+(length+3)+' 8l-7 -4',sh,1.9)
  L('M-10 -6l9 2',ink,1.5)
 }
 end()
 at(wx,wy,b);c.scale(cl(l/39,.43,1),.85+.15*cl(l/37))
 P('M-13 -11L3 -10L3 10L-13 11Z',cream,ink,2)
 P('M-26 -18Q-16 -19 -4 -16L-4 16Q-16 18 -26 18Z',och,ink,2.45)
 L('M-22 -15L-22 15',gold,2.4)
 if(r===rig.free){L('M-7 -14V14','#976039',2.6);E(-7,5,2.4,2.4,gold,ink,1)}
 E(-13,7,3.25,3.25,ink);E(-13.6,6.6,1.25,1.25,gold)
 end()
}
// Re-expose the continuous sleeve where the bent arm passes in front of the coat.
function foreground(r){
 let {ex,ey,wx,wy}=r
 let l=Math.hypot(wx-ex,wy-ey)
 let mask=aligned(ex,ey,wx,wy,'M-2 -20H'+(l+5)+'V20H-2Q-23 17 -19 -4Q-18 -20 -2 -20Z')
 c.save();c.clip(mask);sleeve(r);end()
}

// One skull with a single continuous crown. Signed projection keeps
// every part on its own side of the head through the full revolution.
function hairVolume(S,C){
 const side=S*S,back=(1-C)*.5
 at(-7*S,-21+4*back,hair*.74)
 let l=-74+13*side-14*S,r=74-13*side-14*S
 const tuft=10*S+4*forelock,nape=56+13*back
 P(`M-45 -24 Q${tuft-20} -58 42 -30
 Q${r-13} -14 ${r+2} -25Q${r} -14 ${r-9} -8
 Q${r+12} -4 ${r+14} 13L${r+2} 5
 Q${r+12} 24 ${r+3} 38Q${r} 25 ${r-6} 24
 Q${r-3} 43 ${r-23} ${nape}L${r-21} ${nape-12}
 Q${tuft+18} ${nape+9} ${l+35} ${nape-4}
 L${l+22} ${nape-13}L${l+26} ${nape-1}
 Q${l+3} 50 ${l+6} 24Q${l-2} 26 ${l-5} 39
 Q${l-10} 21 ${l+3} 6L${l-13} 11Q${l-7} -6 ${l+10} -8
 Q${l} -11 ${l-3} -25Q${l+4} -12 -45 -24Z`,hairC)
 L(`M${l} 14q11 -17 32 -18M${l+16} 25q-4 13 10 19M${r-6} 12q8 9 3 16`,'#51333a',2.55)
 // Highlights travel around the crown, following the locks at their roots.
 for(const lon of [-2.7,-1.68,-.51,.94,2.06]){
  let u=view.skull+lon,z=cos(u)
  if(z<-.14)continue
  const w=ramp(z,-.14,.42)
  at(49*sin(u),-16+3*sin(u),.26*sin(u));c.scale(w,w)
  L('M-12 3Q-4 -4 11 -3','#56303a',2.35)
  end()
 }
 let sweep=ramp(-C,-.66,.88)
 if(sweep>.001){
  at(-14*S,nape-16,.19*S);c.scale(sweep,sweep)
  L('M-26 -5Q-8 10 14 -4M11 1Q23 -1 29 -12','#53303a',2.5)
  end()
 }
 end()
}
function ears(S,C){
 // Each ear, including the one with the pencil tucked behind it,
 // occupies one position on the skull throughout the turn.
 for(let i of [-1,1]){
  let open=ramp(C-1.25*i*S,.1,.84)*ramp(C,-.86,-.36)
  if(open<.003)continue
  let x=41*i*C+7*S-12*S*S*S+3*i*S*S+6*S*ramp(-C,0,.49)
  at(x,11-2*i*S+pitch*2,-.12*S)
  c.scale(-i*(.64*open+.36*Math.sqrt(open)),Math.sqrt(open))
  P('M5 -9Q-20 -23 -18 -4Q-17 12 5 9',skin)
  L('M-13 -5Q-6 -11 0 2Q-7 -3 -4 6')
  end()
 }
 }
function pencil(S,C){
 if(field?.writing)return
 const depth=S+.23*C
 const visible=ramp(depth,-.85,.07)
 if(visible>.001){
  const x=-49*C-25*S+5*ramp(-C,.18,.96)
  const y=-9-9*(1-C)*.5-3*S
  at(x,y,-.66*C-.13*S+.06*hair)
  c.scale(visible*(.70+.30*Math.abs(C)),Math.sqrt(visible))
  P('M-22 -4H23L35 0L23 4H-22Z',red,ink,2.25)
  P('M22 -4L33 0L22 4Z',cream,ink,1.4)
  L('M-20 -2H17','#ff8a38',1.25);end()
 }
}
function eye(side,op,tilt,up){
 if(extra){op=cl(op+extra.squint-.1*extra.arch*side,.1,1.34);tilt-=side*extra.slope;up-=extra.raise*9+extra.arch*side*6}
 if(field?.cine){op=(1-field.lids[side])*cl(op,.32,1.2);up-=2*field.brows[side]}
 const S=sin(view.skull),C=cos(view.skull),far=side*S
 const rx=12.45-.38*far,ry=21-1.55*far
 const X=(25+3.55*S*S)*S+side*(16.7*C+1.44*S*S)+S*30*ramp(-C,.084,.436),Y=-9.5-1.65*far+pitch*4
 // The near eye travels to the contour. The far lid rolls behind
 // the bridge and is occluded by the same face boundary as the brow.
 const depth=C-.47*far
 const ratio=(1-.17*S*S)*ramp(depth,far>0?.028:-.06,.47)
 if(ratio<.038)return
 at(X,Y,-.084*S+.063*side);c.scale(ratio,.36+.64*Math.sqrt(ratio))
 let top=ry*(.24-1.24*op),bottom=ry*(.24+.76*op)
 if(op>.058){
  const A=rx*(.96+.04*op),lids=`M${-A} 2C${-1.14*rx} ${top*1.23} ${.96*rx} ${top*1.52} ${A} 0C${1.25*rx} ${bottom*1.26} ${-.91*rx} ${bottom*1.4} ${-A} 2Z`
  P(lids,cream,ink,2.2)
  c.save();c.clip(new Path2D(lids))
  E(yaw*1.2+gx*6.3-side*.87,gy*7.6,3.85,7.2,ink)
  if(field?.cine){
   eyeInk(c,yaw*1.2+gx*6.3-side*.87,gy*7.6,3.85,7.2,side,field.cine,'#854128')
   P('M-16 -28H16V'+(top*.62)+'L-16 '+(top*.39)+'Z','#48111f32',null)
  }
  end()
  L(`M${-A} 2C${-1.14*rx} ${top*1.23} ${.96*rx} ${top*1.52} ${A} 0`,ink,2.9)
 }else L('M-12 3Q-1 8 12 3',ink,2.8)
 at(0,-23+up+1.2*blink,tilt)
 c.scale(-side,1)
 P('M-15 6Q-5 -10 11 -5L14 2Q-2 -4 -15 6Z',ink,ink,1.25);end();end()
}
const shapes=[[.08,0],[.21,.11],[.31,.67],[.39,.29],[.54,.38],[.63,0],[1.07,0],[1.19,.56,1],[1.32,.25],[1.46,.75],[1.58,.22],[1.7,.46],[1.82,.22],[1.94,.63],[2.04,.17],[2.1,0],[2.16,0],[2.26,.82],[2.48,0],[2.98,0],[3.09,.77],[3.21,.65,1],[3.35,.27],[3.48,.69],[3.64,.21],[3.76,.71,1],[3.91,.43],[4.09,0]]
function vowels(q){
 for(let i=1;i<shapes.length;i++){
  let [l,m,o=0]=shapes[i-1],[h,n,p=0]=shapes[i]
  if(q>=l&&q<h){let z=ramp(q,l,h);return [mix(m,n,z),mix(o,p,z)]}
 }
 return [0,0]
}
function face(){
 let a=suspicion,b=surprise,d=anger,f=fun,sp=voiceTime,J=pitch
 const angle=view.skull,S=sin(angle),C=cos(angle)
 const side=S*S,away=ramp(-C,-.01,.683),near=1-away
 let [mouth,round]=rig.kiss?[0,0]:talking&&field?.viseme?[field.viseme.gap,field.viseme.round]:vowels(sp)
 if(talking){let words=sp<2.72?'Funny. You heard the second bell.':'I only rang it once.';if(cap.textContent!==words)cap.textContent=words}
 let brow=bump(sp,.88,1.42,2.48)+.6*bump(sp,3.02,3.25,3.97)
 at(headX,headY+mouth*.94,tilt+(extra?.tilt||0))
 hairVolume(S,C)
 pencil(S,C)
 ears(S,C)
 // The curl and hairline keep their roots on the same side of her part.
 const curlX=13*C+34*S
 const curlHeight=1-.32*(1-C)*.5
 at(curlX,-54+1.5*side,forelock*1.47+.24*S)
 c.scale(.84+.16*C,curlHeight)
 L('M0 0C-9 -46 38 -40 29 -23Q25 -18 19 -20',ink,3.1)
 end()
 if(near<.007){end();return}
 // Project two temple anchors, cheek corners and one chin. The visible
 // cheek narrows behind the temple as the head rotates away.
 const edge=51*S/Math.max(.78,Math.abs(S))
 const chin=mix(31*S,edge,away),chinY=51+3*J+mouth*7-6*side-27*away
 const temple=i=>mix(i*40+S*16-i*14*side,edge,away)
 const l=temple(-1),r=temple(1)
 const part=mix(-6*C+28*S,edge,away)
 const top=-51+away*44
 const facePath=`M${l} 10
 Q${l-4*near} ${top+1} ${part} ${top-6*near}
 Q${r+2*near} ${top-7*near} ${r} 11
 L${r+1.5*near} 14
 Q${mix(r,chin,.52)+2*near} ${mix(14,chinY,.53)} ${chin} ${chinY}
 Q${mix(l,chin,.49)-near} ${mix(12,chinY,.5)} ${l} 13Z`
 P(facePath,skin,ink,2.55*cl(near*4))
 c.save();c.clip(new Path2D(facePath))
 P(`M${l-5} -4L${l+12*near} -24L${l+12*near} 13L${chin} ${chinY-1}L${l-5} 18Z`,'#b85636',null)
 // A swept widow's peak with a short lock on each temple.
 const peak=part+near*6*C
 P(`M${l-6} 6L${l+6*near} -3Q${l+5*near} -42 ${peak} ${top+5}
 Q${peak+9*near} ${top+8} ${peak+14*near} ${top+8}
 Q${r-4*near} ${top+5} ${r-3*near} -3L${r+6} 10V-79H${l-8}Z`,hairC,ink,2)
 end()
 
 let lock=cl(near*1.68)
 at(part,top-1-12*away,.31*forelock)
 c.scale(lock*(.66+.34*C),lock)
 P('M-34 14Q-29 -4 -11 -10L-17 -16Q5 -16 15 -7Q22 -12 31 -10L34 -1Q15 -3 11 4Q-5 -5 -34 14Z',hairC)
 L('M-18 -3Q-5 -13 8 -6','#69402e',2)
 end()
 c.save();c.clip(new Path2D(facePath))
 // Fixed cheek landmarks. Paint under eyelids, eye whites and nose.
 // Leave a gutter for the lower lash line even while she blinks.
 const freckles=[[-25,15],[-19,18],[-12,15.4],[-6,17],[9,15.1],[16,18],[23,15]]
 for(const [m,n] of freckles){
  const lon=Math.asin(m/36),depth=cos(angle+lon),size=ramp(depth,.06,.68)
  if(size<.015)continue
  const x=36*sin(angle+lon)
  const y=n+J*4-1.65*S*Math.sign(m)+side*1.6
  const jaw=m<0?l:r
  const room=ramp(Math.abs(jaw-x),1.4,5.4)*near
  if(room>.001)E(x,y,1.33*size*room,1.27*size*room,'#772f29')
 }
 let op=(field?.cine?1:1-blink)*(1-.47*a+.13*b-.42*d-.4*f-.06*smile)
 if(attire?.condition&&C>.5){at(-4,-6);c.scale(.54,.54);wearDetail(c,attire.condition,'hair');wearDetail(c,attire.condition,'face');end()}
 eye(1,op*(1-.16*a),-.09-.50*d+.29*a+.07*f,-4*b-4*brow+7*d+6*a+3*f)
 eye(-1,op,.17+.48*d-.50*a-.14*f,-6*a-4*b+8*d-2*f-6*brow)
 end()
 // Let the nose follow the face until it reaches the silhouette.
 // Roll the tip around the cheek as the far eye disappears.
 const nose=ramp(C,-.31,-.088)
 if(nose>.001){
  const bend=ramp(side,.36,.94),reach=6.6+4.5*bend
  const bridge=(24.2+16.6*bend)*S+S*12*away
  const level=4+J*4+3.5*side-6.85*bend
  at(bridge,level)
  c.scale(nose,nose)
  const dy=9.35-.45*bend+J*1.6,dx=S*reach
  const front=(1-side)**4,root=1.85*front,heel=-4.9*front-.92*S
  const contour=`M${root} 0 C${root-1.46*front+.82*S} 4.1 ${dx*.85-1.1*front} ${dy-6.25} ${dx} ${dy-3.86-3*bend}
    Q${dx*(1.28-.53*bend)-1.1*front} ${dy-.55-4.5*bend} ${dx*.45} ${dy}
    Q${dx*.18-1.8*front} ${dy+.32} ${heel} ${dy-.45-1.65*front}`
  P(contour+`L${-2.45*S} ${dy*.39}Z`,skin,null)
  P(`M${dx*.88} ${dy-.7} Q${heel} ${dy+4} ${heel-.6*S} ${dy-1}Z`,'#a44230',null)
  L(contour,ink,2.05)
  end()
 }
 c.save();c.clip(new Path2D(facePath))
 at((33+18*ramp(-C,.025,.44))*S,26+6*J,-.06*S-.12*f)
 c.scale((1-.42*side)*Math.max(.001,ramp(C,-.46,.05)),1)
 if(rig.kiss>.001){
  c.scale(1-.56*rig.kiss,1)
  L('M-13 -1Q-10 1 -4 0Q-1 -1 2 1L11 1','#a84234',4.3)
  L('M-12 -.8Q-7 1 4 .8L10 1',ink,2)
  end();end();end();return
 }
 let k=Math.max(mouth,b*(talking?0:.59),f*.24),width=12-6*round-6*b+f*4
 if(extra)k+=extra.gap
 if(field?.viseme?.closed)k=0
 let curve=5-10*d-4*a+6*smile+4*f,corner=-3+11*d+5*a-6*f-3*smile
 if(extra){curve+=extra.curve;corner-=extra.curve*.65}
 if(typeof lipColor!=='undefined')L('M-8 '+corner+'Q-3 '+(curve+2)+' 8 1',lipColor[0],3.9)
 if(k>.045){
  let dy=k*12,arc=curve*(1-k)
  P(`M${-width} ${corner*(1-k)}Q0 ${arc-dy} ${width} ${-dy*.25} Q1 ${arc+dy*2+f*7} ${-width} ${corner*(1-k)}Z`,'#63202a',ink,1.9)
  if(f>.4||k>.54&&b<.1)L(`M${-width*.58} ${arc*.5-dy*.34}Q0 ${arc*.58-dy*.45} ${width*.55} ${-dy*.24}`,cream,2.15)
 }else L(`M-13 ${corner}Q-3 ${curve} 12 ${1+2*d-2*a}`,ink,2.65)
 end();end();end()
}

function drawInez(){
 if(!skirt.plus)updateSkirt(0)
 const v=view,R=rig,s=sin(v.chest),center=cos(v.chest)
 let left=foot(-1),right=foot(1)
 if(field)for(const k of [left,right])field.sole?.(k.i,k.ax-606,k.floor-620,k.z)
 if(!field)E(bodyX+6,622,95+12*walk,10,'#160e1977')
 for(let k of [left,right])E(k.ax+11*k.f,k.floor+1,29-.34*k.z,3.1,'rgba(19,10,17,'+(.1+.47*cl(1-k.z/17))+')')
 at(bodyX,bodyY)
 if(left.floor>right.floor){leg(skirt.plus);leg(skirt.minus)}else{leg(skirt.minus);leg(skirt.plus)}
 // Project upper arms separately from the grip. The coat and shoulder
 // overlap the diary on the way out of view. The same ordering works
 // in reverse when the left elbow leads her out of the turn.
 const shownR=R.stem?ramp(center,-.54,-.04):cl(ramp(s,-.82,-.11)+R.lift+gait.brace+reach)
 const sleeveFront=ramp(-s,-.21,.64)
 if(shownR<1){sleeve(R.free);openHand()}
 sleeve(R.book);diary()
 if(center<-.24)sleeve(R.book,true)
 coat()
 at(0,0,roll);jacket();end()
 if(attire?.condition&&center>0){at(0,-105);c.scale(.45,.45);wearDetail(c,attire.condition,'coat');end()}
 if(attire?.stain&&center>0){
  at(-18*center,-28);P('M-10 -7Q3 -19 12 4L8 12L-1 7L-6 15Z','#831331c9',null);E(12,14,3,4,'#8e1930',null);end()
 }
 function reveal(ratio,fromLeft,draw){
  if(ratio<=0)return
  c.save()
  if(ratio<1){
   let edge=(ratio-.5)*204
   c.beginPath();c.rect(fromLeft?-214:-edge,-201,214+edge,359);c.clip()
  }
  draw();end()
 }
 reveal(sleeveFront,true,()=>sleeve(R.book,center<.1))
 reveal(shownR,center>0,()=>sleeve(R.free))
 at(0,0,roll);collar();end()
 if(s<0){
  // The grip rounds the outside of the upper sleeve, from the elbow
  // toward the binding, as the forearm rolls into profile.
  let edge=-81+77*ramp(center,-.61,.15)+100*ramp(center,-.12,.43)
  let elbow=edge+8*ramp(center,-.49,-.14)
  c.save()
  c.clip(new Path2D(`M-220 -168H${edge-5}Q${edge+3} -96 ${edge} -58Q${elbow} -37 ${elbow+2} 26H-220Z`))
  foreground(R.book);diary()
  end()
 }else reveal(ramp(center,-.04,.54),false,()=>{foreground(R.book);diary()})
 reveal(shownR,center>0,()=>{
  if(R.free.wy<6||R.free.wx>0)foreground(R.free)
  if(!R.stem)openHand()
  if(field?.writing&&R.cover>.28){
   at(R.free.wx,R.free.wy)
   L('M-15 -21L21 7',ink,4.4);L('M-15 -21L17 4','#ffb038',2.45)
   P('M2 -6Q7 -12 12 -6L8 -1Q9 2 1 1',skin,ink,1.4)
   end()
  }
 })
 at(0,0,roll);face();end()
 if(R.stem)reveal(shownR,center>0,openHand)
 end()
}


let prior=0,previous=-1,field=null,attire=null,extra=null
// Live locomotion uses the same face, wrist solver, hem springs and depth ordering as the study.
function fieldPose(dt){
 const a=field,m=a.walk,k=a.phase,r=a.rot,back=Math.sin(r)
 walk=m;turn=Math.min(1,Math.abs(a.spin)*.23);swing=k
 dir=back>=0?1:-1;moveP=0;reach=push=0;sit=a.sit||0;lookBack=0
 if(a.service?.floor){
  const u=a.service.elapsed
  sit=ramp(u,.04,.66)*(1-ramp(u,.99,1.68))
 }
 gait.drive=-Math.cos(k)*m;gait.support=m*Math.sin(k);gait.twist=gait.drive*.66
 gait.dx=m*2.3* Math.sin(2*k)+2*a.spin;gait.drop=gait.brace=0
 if(a.seating)gait.brace=sit*(1-a.seating.book)
 lean=m*(a.transit?.1:.062)*back;settle=m*(4.2+4*Math.cos(2*k-.45))+turn*2
 if(a.seating){
  lean+=a.seating.lean+sit*(a.writing?.21:.07+.023*sin(2*t))
  settle=0
 }
 view.base=r;view.hips=r+.079*gait.drive;view.rib=r-.096*gait.drive-.058*a.spin
 view.head=r-(a.seating?.21*sit:0)+.093*a.spin+.045*m*Math.sin(2*t)+.19*(1-m)*a.gaze
 if(a.seating){
  const p=a.seating
  view.rib=mix(view.rib,.81+.26*p.body,sit)
  view.head=mix(view.head,.75+.84*p.focus,sit)
 }
 view.wrists=r-.073*gait.drive-.065*a.spin;view.coat=r+.037*gait.drive-.087*a.spin
 view.feet[0]=view.feet[1]=r;view.torque=.16*a.spin;view.load=0;view.bias=1
 view.sway=0;view.study=false;view.arc=null;view.lead=dir
 footTurn[0]=footTurn[1]=back;gait.hips=Math.sin(view.hips);swivel=Math.sin(view.rib)
}
function stride(i){
 if(field.stride){
  const k=field.stride[i],floor=620+k.y
  return {ax:x+k.x,ay:floor-18-k.lift,angle:k.tilt,f:sin(field.rot),floor,z:k.lift,phase:k.swing,i,heel:0}
 }
 let a=field,b=a.rot,si=sin(b),co=cos(b),p=((a.phase/PI+(i<0?1:0))%2+2)%2
 const m=a.walk,support=p<1,u=p-1,flight=support?0:Math.sin(PI*u)**2
 let stride=54*(support?1-2*p:2*ramp(u,.04,.96)-1)
 const d=i*(1.8+6.4*si),lift=18*flight*m+turn*(1-m)*(i*a.spin>0?12:4)
 let ax=x+i*(24*co+si*(9-6*m))+stride*si*m
 const floor=620-d+.41*co*stride*m
 const angle=support?0:m*si*(.35*bump(u,0,.22,.58)-.21*bump(u,.47,.77,.98))
 return {ax,ay:floor-18-lift,angle,f:si,floor,z:lift,phase:flight*m,i,heel:cl(-co)}
}

return (pen,time,mood,speak,dx,dy,actor,appearance)=>{
 attire=actor?.gear||appearance||(typeof gear==='function'?gear(0):null)
 field=actor||null
 time=rigFinite(time,rigFinite(prior));dx=rigFinite(dx);dy=rigFinite(dy)
 if(field)prepareRig(field)
 extra=field&&mood>=5?faceScore(field,time):null
 if(field){
  field.performed=''
  if(!field.writing||!Number.isFinite(field.penStart))field.penStart=null
  field.penAge=field.writing?time-(field.penStart??=time):0
 }
 c=pen;const dt=Math.min(.055,Math.max(.001,time-prior));prior=time
 if(previous!==mood){feel(mood);previous=mood}
 lookX=605+dx*62;lookY=225+dy*75;until=t+1
 talking=speak;voice.currentTime=time%4.15
 if(field){
  lookX=606+(field.gaze+(extra?.gaze||0))*155;lookY=field.writing?354:220+(dy+(extra?.down||0))*85
  if(field.reaching&&!attire?.held)gestureStart=t-.69
 }
 for(let j=0;j<5;j++){t+=dt/5;update(dt/5)}
 checkJoint(bodyX,bodyY,roll);checkJoint(headX,headY,view.skull)
 checkJoint(rig.bx,rig.by,rig.ba);checkJoint(rig.free.ex,rig.free.ey,rig.braced)
 if(field){field.modelPose={headX:bodyX-606+headX,headY:bodyY-620+headY,angle:view.skull,contact:rig.braced};c.save();if(field.cine)c.translate(-bodyX-headX*.9,-bodyY-headY+8);else c.translate(-606,-620);drawInez();c.restore();return}
 c.save();c.translate(202,143);c.scale(1.57,1.57);c.translate(-606,-221);drawInez();c.restore()
}
}
const inkInez=makeInez();let worldInez=makeInez()
