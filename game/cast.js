// One joint space for the walking, portrait and rehearsal cameras.
// Angles are continuous around the actor. Positive yaw faces screen right.
const ensemble=(()=>{
 const {sin,cos,atan2,PI,sqrt,abs,hypot,exp,min,max}=Math
 const mix=(a,b,f)=>a+(b-a)*f,cl=(x,l=0,h=1)=>min(h,max(l,x))
 const ease=x=>(x=cl(x),x*x*(3-2*x)),ramp=(x,l,h)=>ease((x-l)/(h-l))
 const pulse=(x,a,b,c,d)=>ramp(x,a,b)*(1-ramp(x,c,d))
 const angle=x=>atan2(sin(x),cos(x)),pair=[-1,1]
 const ink='#1e1720',cream='#ffedc8',gold='#e9ae54',shoe='#231c28'
 // Step length, stance, lift, rise, roll and arm travel in individual model units.
 const profiles=[null,
  {H:764,eye:140,shoulder:90,waist:63,hip:85,step:131,stance:19,lift:24,rise:6,roll:6,arm:38,tempo:1.49,turn:8.1,tilt:-.05,skin:'#f3b491',shadow:'#bb675b',hair:'#381927',glint:'#72323b',cloth:'#95293f',shade:'#571c32',light:'#bd434f'},
  {H:654,eye:173,shoulder:84,waist:86,hip:83,step:87,stance:27,lift:21,rise:13,roll:8,arm:33,tempo:2.42,turn:12,tilt:-.095,skin:'#c17c56',shadow:'#8c4639',hair:'#241e2c',glint:'#574053',cloth:'#405d70',shade:'#24344b',light:'#668392'},
  {H:750,eye:147,shoulder:147,waist:109,hip:101,step:147,stance:42,lift:46,rise:10,roll:5,arm:78,tempo:1.68,turn:11,tilt:0,skin:'#d39070',shadow:'#ad5442',hair:'#c9c2ae',glint:'#8f8180',cloth:'#48513d',shade:'#29302b',light:'#697054'},
  {H:747,eye:137,shoulder:84,waist:68,hip:79,step:143,stance:23,lift:35,rise:10,roll:11,arm:75,tempo:1.87,turn:9,tilt:.115,skin:'#99553b',shadow:'#70342b',hair:'#161922',glint:'#384255',cloth:'#283755',shade:'#151d31',light:'#4a5e81'},
  {H:704,eye:159,shoulder:123,waist:106,hip:128,step:110,stance:43,lift:18,rise:9,roll:14,arm:43,tempo:1.58,turn:7.7,tilt:.045,skin:'#df9768',shadow:'#ac5845',hair:'#6d4c49',glint:'#af8c77',cloth:'#286564',shade:'#143d46',light:'#48837b'},
  {H:771,eye:144,shoulder:122,waist:91,hip:92,step:140,stance:34,lift:26,rise:7,roll:5,arm:49,tempo:1.39,turn:8,tilt:-.025,skin:'#d59969',shadow:'#b1634b',hair:'#c5b398',glint:'#857565',cloth:'#273436',shade:'#15232b',light:'#485657'}
 ]
 function spring(q,k,x,f,dt,z=.81){
  let b=q[k]??={x,v:0}
  x=rigFinite(x,rigFinite(b.x))
  if(!Number.isFinite(b.x)||!Number.isFinite(b.v)){b.x=x;b.v=0}
  for(let left=dt;left>0;left-=1/100){
   const h=min(left,.01)
   b.v+=(f*f*(x-b.x)-2*z*f*b.v)*h;b.x+=b.v*h
  }
  if(!Number.isFinite(b.x)||!Number.isFinite(b.v)){b.x=x;b.v=0}
  return b.x
 }
 function signal(a,event,now,dir=0){
  a.cue={event,at:now,dir}
 }
 function solve(a,t){
  prepareRig(a)
  const i=a.i,p=profiles[i],v=i===1,d=i===2,b=i===3,l=i===4,n=i===5
  const q=a.joints??={last:t-.016,next:t+.85+i*.43,blink:-4,seed:i*101,began:t,emotion:-1,said:-1,lastAccent:-5}
  const score=a.score
  const expr=faceScore(a,t)
  const dt=cl(t-rigFinite(q.last,t),0,.09);q.last=t
  function follow(k,val,rate=16,damp=.83){return spring(q,k,val,rate,dt,damp)}
  function random(){q.seed=(q.seed*16807)%2147483647;return q.seed/2147483647}
  const m=cl(a.walk),k=a.phase,drive=cos(k)*m,transfer=sin(k)*m,breath=sin(t*p.tempo+i+.26*sin(t*.53+i))
  if(q.emotion!==a.mood){q.emotion=a.mood;q.feel=t}
  if(a.speaking&&!q.wasSpeaking)q.said=t
  q.wasSpeaking=a.speaking
  const voice=follow('voice',a.speaking||a.talk?1:0,13)
  const attention=follow('listening',a.listen?1:0,11)
  if(q.nextHabit==null){q.nextHabit=t+random()*3+1.4;q.habitAt=-100}
  if(t>=q.nextHabit&&!score&&!a.speaking&&m<.17&&!a.reaching){
   q.habitAt=t;q.nextHabit=t+[0,7,4,10,5,6,8][i]+random()*4
  }
  const act=t-q.habitAt
  const manual=a.cue?.event==='gesture'?pulse(t-a.cue.at,0,.58,1.36,2.08):0
  const habit=score?.role?.priority>=7?0:max(manual,pulse(act,.3,.97,1.34,1.94)*(1-.88*m)*(1-.6*voice))
  const since=t-(a.cue?.at??-100),impact=a.cue?.event==='startle'||a.cue?.event==='door'
  const alarm=impact?pulse(since,.04,.21,.36,1.19)*(a.cue.event==='door'?.48:1):0
  const notice=pulse(since,0,.14,.55,1.64),anticipate=impact?pulse(since,0,.07,.1,.18):0
  const mood=j=>follow('m'+j,a.mood===j?1:0,14)
  const doubt=mood(1),shock=max(alarm,mood(2)*(.44+.56*(1-ramp(t-q.feel,.25,1.48)))),angry=mood(3),smile=mood(4)
  const beat=voice*(.5+.5*sin((t-q.said)*[0,5.4,9.6,6,6.8,4.5,4.1][i]))**3
  const underline=voice*pulse((t-q.said)%[0,3.1,1.83,2.6,2.36,3.65,3.77][i],.07,.41,.76,1.26)
  const rawGaze=mix(cl((a.gaze||0)+expr.gaze,-1,1),a.cue?.dir||a.gaze||0,notice)
  const glance=follow('gaze',rawGaze,33),down=follow('down',cl((a.down||0)+expr.down+(d||n?habit*.6:0)+.12*sin(t*.96+i),-1,1),23)
  const spin=cl(a.spin||0,-5,5)
  // The eyes lead. Rib cage counter-rotates against hips. The hem and wrists lag.
  const square=b?follow('parade',max(pulse(t-q.began,.12,.78,1.85,2.9),pulse(t-q.said,0,.42,1.51,2.32),pulse(t-(a.paradeAt??-10),.06,.6,1.85,2.7),manual),13,.85):0
  const yaw=a.rot,hip=follow('pelvis',yaw+.105*drive-.022*spin,p.turn*2.2)
  const rib=follow('rib',yaw-drive*(b?.07:l?.22:.14)+.11*glance*(1-m)+spin*.032,p.turn*2.7)
  const face=follow('head',yaw+spin*.033+(.31*glance-.11*sin(yaw))*(1-m)+spin*.085+.052*drive,p.turn*3.9,.93)
  const hem=follow('skirt',hip-.069*spin,p.turn*1.1,.63)
  const cloth=follow('cloth',cl(-sin(hip)*m*17-spin*3.6,-27,27),9,.52)
  const hair=follow('hair',cl(-spin*.078+transfer*.075-shock*.15,-.39,.39),12,.53)
  const side=sin(rib),stance=follow('weight',transfer*p.roll+(1-m)*(l?12:n?7:v?-6:4)*sin(t*.83+i),11)
  const rise=m*(p.rise*(cos(2*k-.44)+.13*sin(4*k))*.64)
  const seating=a.seating,planted=a.sit||0
  const belt=d?401:b?398:n?411:v?390:392
  const descent=seating?p.H-belt-seating.drop-(v?54:n?65:54):p.H-562
  const lift=follow('height',planted*descent+rise+anticipate*10+angry*(b?-6:d?4:0)+smile*(l?-4:1)+shock*[0,-6,-17,-3,-14,6,-6][i]+abs(spin)*.88,24,.68)
  const wy=belt+mix(lift,descent,seating?.contact||0)
  const hx=stance*(1-planted)-planted*(seating?.back??(b?76:n?81:90)),lean=follow('lean',(d?25:l?13:n?7:v?-6:-2)+m*(b?2:10)+attention*6+angry*9-shock*(v?11:d?27:16),14)
  const sy=(score?.shoulder||0)+p.eye+(a.keys?4*sin(t*3.3):0)+110+lift+expr.lift+(v?10:0)-8*square+breath*(b?2.9:2)-shock*(d?14:6)-angry*2
  const sx=hx+(score?.advance||0)*(side+.31*glance)+(a.keys?7*sin(t*2):0)+side*(lean+(seating?seating.lean*154+planted*(v?-10:l?23:n?13:0):42*sin(planted*PI)))+drive*(l?5:1.9)+glance*(attention*3+underline*2)-.9*spin
  const roll=follow('tilt',p.tilt+(score?.shiver||0)*.026+expr.tilt+(b?.012:.033)*transfer+.018*breath-.07*glance*attention+habit*(v?-.085:l?.09:.044)-doubt*(v?.028:l?.135:.078)+smile*(l?.13:.06)+beat*(l?.063:-.027)+shock*(d?-.12:.06),14)
  const nod=follow('nod',3.6*beat+5*doubt+6*angry-6*smile-9*shock+down*7+attention*sin(4.6*t+i)*2.5+(b?-.6:-1.9)*underline,17,.64)
  const cx=sx+sin(face)*(d?19:l?11:4)+glance*4+roll*13,cy=sy-(v?122:110)-4*square+nod+breath*1.1
  if(t>q.next){q.blink=t;q.next=t+(d?1.7:2.7)+random()*2.9;if(random()<.13)q.next=t+.27}
  const blink=max(pulse(t-q.blink,0,.059,.081,.197),anticipate*.88)
  const jaw=follow('jaw',a.talk?(a.viseme?.gap??(.51+.43*sin(17*t+i))):0,39,.73)
  const round=follow('vowel',a.talk?(a.viseme?.round??(.45+.45*sin(11*t))):0,33)
  const reach=follow('reach',a.reaching?1:0,18)
  const hands=follow('hands',rib-.022*spin,18)
  const flourish=follow('emphasis',underline+.32*beat+(b?.83*habit+.68*angry:l?.55*smile:v?.27*doubt:0),13,.66)
  const flap=follow('flap',m*sin(2*k)+2*shock-1.5*anticipate,14,.59)
  const pendulum=follow('pendulum',.19*drive+.07*spin+.39*shock+.1*flourish,9,.33)
  const adjust=follow('adjust',max(habit,shock*(n?.96:.48),d?underline*.4+.52*doubt:v?.51*angry:n?.62*doubt:0),17)
  return {expr,a,t,i,p,v,d,b,l,n,q,dt,m,k,drive,transfer,breath,habit,alarm,anticipate,shock,smile,doubt,angry,beat,underline,glance,down,spin,hip,rib,face,hem,cloth,hair,side,hx,wy,lift,sy,sx,roll,cx,cy,blink,jaw,round,reach,hands,flourish,flap,pendulum,adjust,square,voice,attention,follow}
 }
 // Lock each support sole in room coordinates through the stance interval.
 function feet(o){
  const {a,t,i,p,v,b,d,l,n,q,k,m,hip,hx,wy,spin,follow}=o
  const scale=(a.h||p.H)/p.H,dir=sin(hip),front=cos(hip),width=p.stance
  return pair.map(j=>{
   const r=((k/PI+(j<0?1:0))%2+2)%2,flying=r>1,u=cl(r-1)
   const push=(flying?2*ease(u)-1:1-2*r)*p.step*.5*m
   const arc=sin(PI*u)**(b?1.25:n?1.85:1.48)
   const yaw=follow('shoe'+j,hip+j*(v?.056:l?.22:.13)*(1-.6*m),19+7*j*sin(hip*2),.84)
   const turn=cl(abs(spin)/3)
   const pivot=turn*max(0,cos(hip*2.36-.4)*j)**2*(1-m)
   const offset=width*j*cos(yaw-j*.093),depth=front*push-j*width*dir
   let x=offset+push*dir+dir*(j*(1-m)*(l?14:6)),y=front*push*(a.sole?.42:.22)-j*width*dir*.22
   let anchor=q['foot'+j]
   if(!Number.isFinite(anchor?.x)||!Number.isFinite(anchor?.y)||flying||m<.16||turn>.37)anchor=q['foot'+j]={x:a.x+x*scale,y:a.y+y*scale}
   else{
    const lock=ramp(m,.14,.7)*(1-ramp(r,.84,1))*(1-turn)
    x=mix(x,cl((anchor.x-a.x)/scale,x-28,x+28),lock)
    y=mix(y,cl((anchor.y-a.y)/scale,y-12,y+12),lock)
   }
   const plant=a.stride?.[j]
   if(plant){x=plant.x;y=plant.y}
   const high=plant?plant.lift:p.lift*m*arc+21*pivot
   if(!a.seating)x+=(a.sit||0)*(17+j*14)*dir
   const ankleY=p.H-19+y-high
   const top=[hx+j*p.stance*front,wy+16-3*j*o.transfer]
   const bend=(a.sit||0)*62+(d?13:n?8:b?3:6)+sqrt(high)*6+max(0,o.lift-(a.sit||0)*(p.H-562))*.6
   const knee=[mix(top[0],x,.48)+dir*bend+j*front*(n?3:-1),mix(top[1],ankleY,.49-.38*(a.sit||0))-high*.21]
   if(a.seating){
    knee[0]=mix(knee[0],hx+a.seating.back+15+j*width*front,a.sit)
    knee[1]=mix(knee[1],wy+(v?33:n?42:32)-j*9,a.sit)
   }
   const angle=plant?plant.tilt:dir*m*(.39*pulse(u,0,.24,.3,.63)-.22*pulse(u,.55,.83,.86,1))
   return {j,top,knee,x,y:ankleY,yaw,angle,depth,high}
  })
 }
 function render(c,a,t,portrait=false){
  t=rigFinite(t,rigFinite(a.joints?.last))
  const o=solve(a,t),kit=a.gear||{}
  const {i,p,v,d,b,l,n,k,m,hx,wy,lift,hip,rib,face,hem,side,sx,sy,cx,cy,drive,transfer,cloth,flap,breath,roll,hair,spin,glance,down,blink,shock,angry,smile,doubt,voice,jaw,round,flourish,adjust,pendulum,follow}=o
  checkJoint(hx,wy,hip);checkJoint(sx,sy,rib);checkJoint(cx,cy,face)
  const {skin:S,shadow:D,hair:H,glint:L,cloth:F,shade:B,light:U}=p
  const fx=o.expr,condition=kit.condition||{},gloves=v&&!condition.noGloves
  const host=i===6,toastLift=host?(a.toast??0):0
  const tap=l&&!a.pauseMusic&&!kit.held?(1-m)*pulse((t-o.q.began+.08)%4,.4,.56,.63,.87):0
  const service=a.service,drink=service?.kind==='sip',pickup=service?.kind==='take'
  const age=service?.elapsed??30
  const taste=drink?pulse(age,.22,1.18,2.37,3.35):0
  const seam=gloves&&!kit.held?cl(adjust):0
  const tension=b?follow('tension',max(angry,o.square*.68),19):0
  a.performed=''
  const G=gold,W=cream,K=ink
  const at=(x,y,r=0)=>{checkJoint(x,y,r);c.save();c.translate(x,y);if(r)c.rotate(r)},end=()=>c.restore()
  function paint(f,s,w){if(f){c.fillStyle=f;c.fill()}if(s&&w){c.strokeStyle=s;c.lineWidth=w;c.stroke()}}
  function path(z,f=K,s=K,w=4){const u=new Path2D(z);if(f){c.fillStyle=f;c.fill(u)}if(s&&w){c.strokeStyle=s;c.lineWidth=w;c.stroke(u)}}
  const line=(z,s=K,w=3)=>path(z,null,s,w)
  function E(x,y,r,h,f,s,w=3){c.beginPath();c.ellipse(x,y,max(.01,r),max(.01,h),0,0,2*PI);paint(f,s,w)}
  function poly(points,f,s=K,w=3){c.beginPath();for(const p of points)c.lineTo(...p);c.closePath();paint(f,s,w)}
  function stroke(points,s,w=3){c.beginPath();for(const p of points)c.lineTo(...p);paint(null,s,w)}
  function chain(A,J,T,w0,w1,w2,color,shade){
   const edge=(s)=>{
    const u=atan2(J[1]-A[1],J[0]-A[0]),v=atan2(T[1]-J[1],T[0]-J[0])
    const pt=(P,ang,w)=>[P[0]-sin(ang)*w*s,P[1]+cos(ang)*w*s]
    return [pt(A,u,w0),pt(J,u,w1),pt(J,u+angle(v-u)*.5,w1),pt(J,v,w1),pt(T,v,w2)]
   }
   let [a,b,r,d,e]=edge(1),[f,g,h,i,j]=edge(-1)
   const z='M'+a+'L'+b+'Q'+r+' '+d+'L'+e+'L'+j+'L'+i+'Q'+h+' '+g+'L'+f+'Q'+[A[0]*2-J[0]*.26-A[0]*.74,A[1]-(J[1]-A[1])*.3]+' '+a+'Z'
   path(z,color,K,4)
   if(shade){at(0,0);c.clip(new Path2D(z));poly([a,b,d,e,[e[0]+(j[0]-e[0])*.24,e[1]+(j[1]-e[1])*.24],J],shade,null);end()}
  }
  c.save();c.lineCap=c.lineJoin='round'
  if(portrait){c.translate(200,portrait==='small'?149:147);const size=portrait==='small'?.96:.932;c.scale(size,size);c.translate(0,-p.eye)}
  else if(a.cine)c.translate(-cx*.77,-cy*.74-p.eye*.26)
  else c.translate(0,-p.H)
  function leg({j,top,knee,x,y,yaw,angle,depth}){
   const dark=depth<0,wide=v?13:n?19:b?34:l?23:host?28:26
   chain(top,knee,[x,y+1],wide+6,wide,wide*.73,dark?'#25202c':b?'#383d32':d?'#383549':l?'#202941':host?'#1b222b':'#6a3835','#18152066')
   stroke([[knee[0]+.48*wide,knee[1]+9],[x+wide*.33,y-13]],'#f2ba8440',2.5)
   if(!v&&!n){
    at(...knee,atan2(y-knee[1],x-knee[0])-PI/2)
    path('M'+[-wide*.78,-6]+'l'+[wide,11,-wide*.75,6,wide*.88,6],null,'#18152080',3)
    end()
   }
   at(x,y,angle)
   const s=sin(yaw),toe=abs(s)*(v?34:b?45:39),w=v?12:b?24:18
   c.scale(s<0?-1:1,1)
   path('M-'+w+' -9Q0 -4 '+w+' -10L'+(w+3)+' -1Q'+(w+toe+7)+' 4 '+(w+toe)+' 15Q'+(w+toe-7)+' 21 -'+(w-1)+' 17Z',v?'#571c32':shoe,K,4)
   line('M-'+(w-1)+' 13Q'+toe/2+' 17 '+(w+toe-3)+' 13','#ad7650',2.4)
   line('M'+(w*.42)+' 1l'+(toe*.5+4)+' 4','#c9a27d',2)
   if(!v&&!b){
    path('M-14 -9L-8 -16L11 -15L18 -4L5 1Z',shoe,K,2)
    line('M-6 -11L8 -8M-4 -6L10 -3','#9c7965',1.65)
   }
   if(v)path('M-11 10H-2L-4 19H-10Z',K)
   wearDetail(c,condition,'shoe')
   if(b){path('M-19 -8L-24 -65H22L18 -7Z',shoe,K,3);line('M-21 -58H19','#a8754b',3)}
   end()
  }
  if(!portrait){
   const soles=feet(o).sort((a,b)=>a.depth-b.depth)
   for(const f of soles)a.sole?.(f.j,f.x,f.y+f.high+19-p.H,f.high)
   for(const f of soles)E(f.x+10*sin(f.yaw),f.y+f.high+18,28+14*abs(sin(f.yaw)),5,'rgba(12,6,12,'+(.09+.62*cl(1-f.high/25))+')',null)
   soles.forEach(leg)
  }
  const fw=p.waist*(1-.19*abs(sin(hip))),ch=(p.shoulder+9*o.square)*(1-(b?.47:.34)*abs(side))
  const hemWidth=p.hip*(1-.2*abs(sin(hem)))+(v?39:n?28:6)-(a.sit||0)*(v?53:n?67:18)+abs(drive)*(v?24:n?16:4)
  const low=v?p.H-46:n?p.H-86:wy+(l?94:b?93:72)
  const seated=a.sit||0
  const trail=hx+cloth+seated*(a.seating?(v||n?a.seating.back:30):side*(v||n?112:43))+(v||n?drive*15:6*drive)
  function bottom(){
   const hemY=mix(low+flap*3+(v||n?lift*.36:0),v?p.H-(a.seating?81:28):n?p.H-(a.seating?94:44):wy+65,seated)
   const gather=seated*(v||n?110:45)*side
   const skirt=v||n
   const floorBias=skirt?seated:0
   const fitted=!!a.seating&&skirt?seated:0
   const base='M'+[hx-fw,wy-14]+'L'+[hx+fw,wy-14]+'Q'+[hx+p.hip+7+gather*.95,wy+26-19*floorBias]+' '+[trail+hemWidth+20*floorBias,hemY-5]+'Q'+[trail,hemY+16]+' '+[trail-hemWidth,hemY]+'Q'+[hx-p.hip-6+gather*.06,wy+27+107*floorBias-101*fitted]+' '+[hx-fw,wy-14]+'Z'
   path(base,F,K,5);at(0,0);c.clip(new Path2D(base))
   for(let j of [-.89,-.42,.27,.72]){
    const u=hx+j*fw,w=trail+j*hemWidth+sin(hem)*drive*12
    path('M'+[u,wy]+'Q'+[u+10,wy+36]+' '+[w,hemY+9]+'l'+(j<0?-20:18)+' 0Z',j<0?B:U,null)
   }
   if(skirt){
    for(let j of [-1,1]){
     const a=hx+fw*j*.55,b=trail+hemWidth*(.52*j)+flap
     path('M'+[a,wy+13]+'Q'+[a+cloth*.7+gather,wy+88]+' '+[b,hemY-3]+'l'+[j*8,1]+'Q'+[a+gather+12,wy+66]+' '+[a,wy+13],j>0?'#ffcf9b28':'#25122938',null)
    }
    line('M'+[hx-fw+4,wy+47]+'q'+[34,-4,63,-25],B,2.2)
    if(seated>.03){c.globalAlpha*=seated;line('M'+[trail-56,wy+60]+'q68 -23 115 4M'+[trail-46,wy+80]+'q51 -16 71 -8',B,3);c.globalAlpha/=seated}
   }else{
    for(const j of pair){
     const px=hx+j*(fw*.75)
     line('M'+[px,wy+29]+'l'+[-j*34,13],K,4)
     line('M'+[px,wy+32]+'l'+[-j*34,13],U,2)
    }
    if(l||host){
     const split=trail+14*sin(hem)
     path('M'+[split,wy+6]+'l-16 112h40Z','#151d28',K,2)
     line('M'+[split-6,wy+12]+'l-16 103',U,2)
    }
   }
   if(n){
    const z=sin(hem)*p.hip,r=cos(hem)
    if(r>0){const w=r*109;poly([[hx+z-w*.86,wy],[hx+z+w*.86,wy],[trail+z+w,hemY-32],[trail+z,hemY-23],[trail+z-w,hemY-32]],'#e0d2ac',K,3);stroke([[hx+z-w*.56,wy+2],[trail+z-w*.72,hemY-42]],'#ae957a')
      at(hx+z+w*.19,wy+26,-pendulum*.08);c.scale(r,1)
      path('M-13 4Q21 10 59 1L55 57Q31 71 -9 59Z','#dac99f','#7c6149',2)
      line('M-8 12Q22 17 55 9M-4 19L-2 54L40 57','#fff0cd',2.5)
      end()}
    else {at(hx-z,wy+14);c.scale(-r,1);path('M0 6Q-69 -17 -49 24L-7 15L-26 68L-6 62L3 19L26 57L43 49L10 12Q63 32 51 -8Z',cream);end()}
   }
   if(v)line('M'+[trail-hemWidth,hemY-16]+'q'+[hemWidth,18]+' '+[2*hemWidth,-7],'#e67362',3)
   if((l||host)&&cos(hem)<0)path('M'+[trail-11,hemY+13]+'l12 -64l12 64',B,null)
   end()
  }
  function torso(){
   const y=wy-sy,h=hx-sx,z=sin(rib),f=cos(rib),neck=side*13
   at(sx,sy)
   const body='M'+[-ch,28]+'Q'+[-ch,-3]+' '+[neck-24,-7]+'L'+[neck+23,-7]+'Q'+[ch+4,5]+' '+[ch,30]+'L'+[h+fw,y+6]+'Q'+[h,y+16]+' '+[h-fw,y+6]+'Z'
   path(body,F,K,5)
   at(0,0);c.clip(new Path2D(body))
   poly([[-ch-7,0],[-ch*.58,84],[h-fw+14,y-44],[h-fw+35,y+6],[h-fw-22,y+19]],B,null)
   // Directional folds terminate at the armscye or waist seam.
   for(const j of pair){
    const tip=h+j*fw
    stroke([[j*ch*.86,11],[j*ch*.82,51],[tip-j*17,y-2]],B,2.4)
    poly([[tip,y-8],[tip-j*27,y-31],[tip-j*13,y-5]],B,null)
    stroke([[tip-j*11,y-8],[tip-j*30,y-17]],U,2.5)
   }
   path('M'+[h+fw-4,y-88]+'q-9 50 -35 72l31 -26Z',U,null)
   if(f>.004){
    at(z*ch*.84,0);c.scale(f,1)
    if(v){
     path('M-45 3Q-31 38 6 54Q35 29 38 -1L24 -10L4 23L-22 -4Z',K)
     path('M-92 22Q-58 18 -39 10Q-30 58 12 65Q-22 104 -58 108L-42 63Z',U,B,3)
     path('M-33 77Q-8 69 43 28L13 71L-51 112Z',B,null)
     line('M-13 102Q14 88 46 48M36 72L26 117','#d46159',2.2)
     line('M-70 15Q-26 95 7 62','#59152e',2.1)
     if(!kit.hidden)for(let j=0;j<15;j++)E(-45+j*6,8+34*sin(j*PI/14),3.6,4.2,W,K,1.4)
     if(!kit.hidden){at(0,46,pendulum*.58);path('M0 0L10 12L1 26L-9 14Z','#52a8a1',G,3);end()}
    }else if(b){
     line('M-4 25V136M-98 31L-83 120M101 41L94 120','#1b2622',2.3)
     path('M-94 71L-29 70L-32 121L-89 123Z','#414c3c','#29332d',2.2)
     path('M-94 71L-28 70L-29 85L-62 93L-93 86Z','#59644b','#272923',2.5)
     E(-61,84,4,4,G,K,1.8)
     line('M-89 75H-32M-78 118L-36 117','#838963',1.6)
     path('M-45 -14L1 1L43 -18L50 19L0 31L-49 19Z','#6a2835')
     for(let j of [48,91,134])if(j!==91||!condition.missingButton)E(0,j,6,6,G,K)
     // Left breast, in the same projected cloth plane as the buttons.
     at(58,72-o.square*3,-.037+.028*breath)
     path('M-31 4H32L28 50Q1 56 -29 50Z','#424b39','#303329',2)
     line('M-27 10V47L1 50L25 47','#727758',1.2)
     path('M-32 1L31 0L30 14L1 23L-32 15Z','#555f48','#292920',2.5)
     line('M-28 4H28','#878561',1.5)
     E(0,13,4.3,4.3,G,K,1.6)
     if(kit.hidden!==false){
      path('M-29 -27L28 -26L27 -10L-28 -11Z','#91916c',null)
      path('M-27 -26L26 -25L25 -13L-27 -12Z','#a7a17a',null)
      line('M-25 -22L-8 -23M0 -16L18 -17M13 -22H24','#c2b98c',1.1)
      for(const x of [-21,21]){E(x,-19,1.6,1.4,'#353829');line('M'+(x-2)+' -17l3 1','#d6bf86',.85)}
      path('M-4 -10Q0 -4 4 -10',null,'#272921',2)
     }else{
      path('M-29 -27H28V-10H-29Z','#ab3543',K,2.4);line('M-16 -26V-11M15 -26V-11',G,6)
     }
     end()
    }else if(n){
     path('M-123 12L-86 5Q0 119 81 2L118 12L80 65L92 207H-99L-82 59Z','#e0d5b3')
     path('M-55 -8L-9 10L-42 38L-70 4ZM51 -10L6 10L35 37L70 4Z',W)
     E(0,13,12,13,'#994d35',G,3)
     line('M-76 46Q-1 123 78 46M-72 56Q-8 131 77 54','#967357',2)
     path('M-96 75L-82 84L-70 124L-88 109ZM65 92L96 72L88 124L73 118Z','#baac89',null)
     line('M-67 89L-38 121M34 123L59 84','#bbab8c',2.3)
    }else{
     path('M-42 -11L0 8L39 -12L0 133Z',W)
     for(let j of pair){
      at(0,0);c.scale(j,1)
      path('M27 -13L76 18L57 28L68 38Q47 83 1 140Q22 68 27 -13Z',B,K,3)
      path('M28 -9L69 14L47 25L60 32Q36 87 3 131L19 66Z',U,K,2.6)
      line('M58 36L47 53M62 13L51 18','#e2c29277',2)
      path('M0 4L25 -13L34 7L19 35Z',W,K,2.8)
      end()
     }
     if(host||l){
      path('M47 54L66 40L72 47L80 45L85 56Z',host?'#b94a46':W,K,2)
      line('M45 57L86 53',K,5)
      if(host)line('M0 92Q39 142 79 92',G,2.6)
     }
     if(d){at(0,6,pendulum*.26);path('M-13 4L12 4L6 25L14 75L1 113L-12 74L-5 23Z','#ae4234',K,3)
      line('M-7 23H7M-5 53L9 46M-7 70L10 60','#cf7452',2.6);end()
      if(!condition.missingButton)E(-5,124,5,5,G,K,2)
     }
     else{path('M-38 0L1 13L38 -3L34 35L-2 20L-34 34Z',host?'#771f33':'#080e17');E(-1,15,9,9,G,K);for(let y of [48,69,88])if(y!==69||!condition.missingButton)E(0,y,3,4,K)}
    }
    end()
    wearDetail(c,condition,'coat')
   }else{
    const z=-side*ch*.7
    stroke([[z,-5],[z*.83,51],[h+z*.65,y]],B,3)
    line('M'+[-ch,26]+'Q'+[z,66]+' '+[ch,22],B,4)
    if(n)for(let j of pair)stroke([[z+65*j,0],[z-49*j,y]],'#e5d8bd',15)
   }
   end();end()
   const base=hx-fw-3
   at(base,wy-6)
   path('M0 0q'+[fw,7]+' '+[fw*2+6,1]+'v16q'+[-fw,8]+' '+[-fw*2-6,0]+'Z',n?'#efe3ba':b?'#502c23':v?'#521c2f':B,K,3)
   if(f>0&&!n){at(fw+side*fw,10);c.scale(f,1);path('M-12 -8H12V8H-12Z',G,K,2);path('M-7 -4H7V4H-7Z',B,null);end()}
   end()
   const neckX=cx-sx
   at(sx,sy)
   path('M'+[neckX-21,-68]+'L'+[neck-24,-6]+'Q'+[neck,18]+' '+[neck+23,-6]+'L'+[neckX+21,-71]+'Z',S,K,4)
   poly([[neckX-21,-66],[neckX+21,-66],[neck+20,-21],[neck,-14],[neck-22,-23]],D,null)
   if(v||b||f<0){
    const a=neck-29
    path('M'+[a,v?-25:-18]+'q'+[27,v?23:11,58,v?11:0]+'l-1 19q-32 12 -58 -2Z',b?'#762e36':v?B:F,K,3)
    if(b&&f>0){line('M'+[a+5,-10]+'q24 10 48 1','#bb6d41',2.4);E(a+29,-1,3,3,G,K,1)}
   }
   end()
  }
  function hand(j,curled,claim,opening){
   const fill=gloves?'#f4dcbb':S,shadow=gloves?'#bd8979':D
   const palm=opening>.48
   c.scale(j*(palm?-1:1)*(.29+.71*ramp(abs(opening-.48),0,.31))*(b?1.22:d?.91:1),b?1.12:1)
   const stretch=l?1.26:v?1.13:1
   path('M-13 -5Q-21 9 -16 26L-12 32Q0 37 15 28L13 -4Z',fill,K,3.6)
   wearDetail(c,condition,'palm')
   if(!palm)line('M-7 7L-8 22M2 8L4 20',shadow,1.8)
   else line('M-7 15Q0 12 11 20M-10 9Q-7 9 -6 24',shadow,2)
   for(let u=3;u>=0;u--){
    const flick=l?sin(t*7.4-u*1.39)*(.27+.34*opening)*(1-.91*angry)*(1-.88*shock):0
    const digit=d&&j<0&&u<3&&voice>.2?pulse((t-o.q.said)%3.3,.22*u,.22*u+.15,.22*u+.29,.22*u+.43):0
    const curl=cl(curled+.11*u+flick*.55-(u===0?claim:0)-digit)
    const len=([26,31,27,20][u])*stretch*(1-curl*.56)
    at(-11+7.8*u,23-u*.35,(1.6-u)*(.046+.15*opening)+flick+curl*.34)
    const angle=curl*.94+flick*.16
    const knuckle=len*.51,endX=sin(angle)*len*.24
    path('M-4 0Q-5 5 -4 '+knuckle+'L'+[endX-3,len-2]+'Q'+[endX+1,len+4,endX+4,len-3]+'L4 '+knuckle+'Q5 6 4 0',fill,K,2.25)
    if(len>17)line('M-3 '+knuckle+'l3 1',shadow,1.4)
    if(!palm)line('M-1 '+(len-5)+'h2',shadow,2)
    end()
   }
   at(-12,6,-.16+opening*.48)
   path('M0 0Q-13 8 -14 21Q-11 28 -6 22L2 14',fill,K,2.8);end()
  }
  const front=cos(o.hands),forward=sin(o.hands),held=v||l||host?-1:1
  function limb(j){
   const job=j===held,flourish=cl(o.flourish),start=[sx+j*ch*cos(rib)/(abs(cos(rib))+.36)*1.22,sy+24+4*j*transfer]
   const armSwing=-j*drive*p.arm
   const reach=job?0:o.reach
   let X=j*(p.shoulder+17),Y=b?224:d?186:213,Z=18+armSwing
   let spinHand=0,curl=b?.78:.24,open=0,point=0
   if(job){
    if(v){X=-55+adjust*38;Y=108-13*adjust-28*flourish-20*shock;Z=84;spinHand=2.91+flourish*.34;curl=.13;open=.14}
    if(d){X=52;Y=105-15*shock-14*angry;Z=89;spinHand=1.67;curl=.63}
    if(b){X-=42*flourish;Y-=94*flourish;Z+=70*flourish;spinHand=1.69*flourish;point=flourish;curl=.85}
    if(l){X=-65+20*flourish;Y=114-31*flourish-22*adjust;Z=96+25*flourish;spinHand=-.92-.31*flourish;open=.77;curl=.06}
    if(n){X=51;Y=111-26*adjust-13*flourish;Z=113;spinHand=1.49;curl=1}
   }else{
    const f=cl(d?adjust:v?adjust*.95:n?o.angry*.45:flourish*.53+.34*adjust)
    X=mix(X,j*(d?42:v?11:n?108:77),f)
    Y=mix(Y,d?-65:v?80:n?158:96,f)
    Z=mix(Z,d?89:105,f)
    spinHand=(d?-3.18:v?1.44:j*1.1)*f;open=f*.89;point=d?f:0
    if(d&&f>.4){curl=.72;Y+=24*f;X-=10*f}
   }
   if(!job||b){
    const flex=cl(shock*(d?.6:b?.16:n?.23:.63)+reach)
    Y=mix(Y-abs(armSwing)*.32,reach>0?43:90,flex)
    X=mix(X,j*(p.shoulder+15),flex)
    Z=mix(Z,reach>0?186:121,flex)
    open=max(open,flex);spinHand=mix(spinHand,-j*1.48,flex)
   }
   if(!host&&!job&&kit.held){
    X=j*(92-62*(a.drinking||0));Y=127-136*(a.drinking||0);Z=104;spinHand=j*1.45;curl=.76;open=0;point=0
   }
   if(l&&job&&!kit.hidden){curl=.48;Y-=a.showScore?22:0;open=.06}
   if(host&&job){X=-105-42*toastLift;Y=143-173*toastLift;Z=92;spinHand=1.3}
   if(v&&seam){
    // Left glove stays braced as the thumb and forefinger slide down the seam.
    X=mix(X,job?-14:18,seam);Y=mix(Y,job?94-17*seam:82,seam)
    Z=mix(Z,98,seam);spinHand=mix(spinHand,job?-1.32:3.07,seam);open*=1-seam
   }
   if(d&&!job&&!kit.held&&adjust<.15&&voice>.22){
    // Count off three beats before the next interruption.
    const beat=(t-o.q.said)%3.3
    const count=ramp(beat,.05,.27)*(1-ramp(beat,.94,1.15))
    X+=count*21;Y-=count*67;spinHand-=count*1.24
    curl=.12+.68*count;point=count
   }
   if(d&&job){X+=sin(t*25)*1.4;Y+=sin(t*19)*1.3-6*adjust}
   if(n&&job&&!kit.hidden){X-=12*adjust;curl=.31+.69*adjust;Y-=seated*24}
   if(d&&job)Y-=seated*44
   if(seated&&!job&&!kit.held){
    X=mix(X,j*62,seated*.84);Y=mix(Y,114,seated*.84)
    Z=mix(Z,106,seated);spinHand=mix(spinHand,-j*1.12,seated*.74)
   }
   if(l&&!job&&!kit.held){X=128;Y=138;Z=95;spinHand=.08;open=.05}
   if(a.seating&&seated&&(!job||b)&&!kit.held){
    X=mix(X,j*(v?21:b?68:36),seated)
    Z=mix(Z,l?92:v?81:n?72:84,seated)
    Y=mix(Y,o.wy-sy+(n?22:10)+(l?6*sin(9*t+j):0),seated)
    spinHand=mix(spinHand,-j*1.24,seated);curl=mix(curl,l?.28+.17*sin(8*t):.31,seated)
   }
   if(n&&!job&&a.clear){
    const {reach,lift,close}=a.clear
    X=mix(X,-69,reach)-31*lift;Y=mix(192,151,reach)-63*lift;Z=105
    curl=close;spinHand=-.24
   }
   if(l&&a.keys){
    X=j*(67+19*sin(t*1.83+j*.82));Y=97+sin(t*4+j)*6;Z=110
    spinHand=-.06*j
   }
   if(a.score&&!job&&!kit.held&&!a.clear&&!a.keys){
    const sc=a.score,push=sc.emphasis,call=sc.urgent,firm=sc.firm
    X=mix(X,j*(call?148:sc.sad?36:firm?123:68),push)
    Y=mix(Y,call?-86:sc.sad?-56:firm?-22:36,push)+sc.shiver*3
    Z=mix(Z,call?140:firm?154:85,push)
    spinHand=mix(spinHand,-j*(call?2.61:firm?1.94:1.23),push)
    open=max(open,push);curl=mix(curl,firm?.45:.06,push);point=firm&&!call?push:0
   }
   let wx=follow('wx'+j,sx+front*X+forward*Z,job?32:24,.77)
   let wy=follow('wy'+j,sy+Y+2*breath,job?33:25,.8)
   const stem=!host&&!job&&kit.held?.kind==='glass'
   let goblet
   if(stem){
    const before=service?.before||kit.held,after=kit.held
    const drain=drink?ramp(age,1.73,2.04):1
    const fill=mix(before.fill,after.fill,drain),liquid={...(drain<.5?before:after),fill}
    const q=p.H/(a.h||p.H),lift=pickup?ramp(age,.99,1.77):1
    const sc=mix(pickup?service.size*q:.314,.314,lift)
    const angle=-j*(taste*(.16+pulse(age,1.18,1.8,1.98,2.36)*(studio.lipAngle(fill)-.16)))
    const a0=sin(face)*(b?96:n?90:75)*.79,b0=b?59:n?50:46
    const rx=sc*(-j*129*cos(angle)+341*sin(angle)),ry=sc*.987*(-j*129*sin(angle)-341*cos(angle))
    const ax=cx+a0*cos(roll)-b0*sin(roll)-rx
    const ay=cy+a0*sin(roll)+b0*cos(roll)-ry
    let gx=mix(sx+front*j*(p.shoulder+24)+forward*105,ax,taste)+12*j*sin(PI*taste)
    let gy=mix(sy+136+breath,ay,taste)
    if(pickup){
     gx=mix(service.x*q,gx,lift)
     gy=mix(p.H+service.y*q-91*sc,gy,lift)-12*sin(PI*lift)
    }
    const close=pickup?ramp(age,.62,.96):1,arrive=pickup?ramp(age,.09,.66):1
    wx=mix(start[0]+j*28,gx-j*28,arrive)
    wy=mix(sy+202,gy+13,arrive)
    goblet={gx,gy,sc,angle,liquid,close}
   }
   const T=[wx,wy],dist=hypot(wx-start[0],wy-start[1]),elbow=cl(1-dist/239)
   const J=[mix(start[0],wx,.44)+j*(15+54*elbow)*front-forward*(30+53*elbow),mix(start[1],wy,.48)+elbow*(job?117:90)]
   if(stem){J[0]=mix(start[0],wx,.58)+j*(32+22*taste);J[1]=max(sy+60,wy+75-29*taste)}
   if(host&&job){J[1]=sy+185-100*toastLift;J[0]=sx-143*front+forward*4}
   else if(job&&!b){J[1]=sy+(d?160:l?148:157)+2*breath;J[0]=sx+j*front*(p.shoulder+25)+forward*6}
   if(d&&!job&&!kit.held){J[1]=mix(J[1],sy+61,adjust);J[0]+=j*front*adjust*36}
   const far=!a.keys&&j*side>((job&&!b||d&&adjust>.42||v&&adjust>.35)&&cos(rib)>.1?.78:.19)
   const wrist=follow('w'+j,spinHand*(1-(d&&!job?.11:.55)*abs(side))-.4*side*open+side*armSwing*.005+pendulum*.32,20,.71)
   const sleeve=()=>{
    let wide=b?33:n?30:v?19:24
    const color=far?B:F
    chain(start,J,T,wide+3,wide*.88,16,color,B)
    at(...start,atan2(J[1]-start[1],J[0]-start[0])-PI/2)
    path('M'+[-wide*.66,5]+'Q'+[-wide*.37,-12,wide*.38,-7]+'L'+[wide*.62,1]+'Q'+[-wide*.24,-2,-wide*.66,5],far?F:U,null)
    line('M'+[-wide*.68,13]+'Q'+[-wide*.16,5,wide*.45,8],B,2)
    const len=hypot(start[0]-J[0],start[1]-J[1])
    path('M'+[-wide*.62,18]+'l'+[wide*.45,7,-wide*.56,len*.49]+'Z',U,null)
    end()
    if(b){at(...start);c.rotate(j*.12);path('M-33 -15H33V-1H-33Z',G,K,3);line('M-20 -12V-3M-12 -12V-3M-4 -12V-3','#ac6030',3);end()}
    const r=atan2(T[1]-J[1],T[0]-J[0])-PI/2
    at(...J,r)
    path('M-16 -6L7 8L-9 5L-4 13L-18 3Z',B,null);line('M-9 16L7 11',U,2.4)
    end()
    at(...T,r)
    if(l&&job&&front<=.3){
     path('M-19 -23H19V4H-19Z',W,K,3)
     line('M-17 -17L4 -14L13 -8','#97634b',2)
     for(let h=-13;h<11;h+=6)line('M'+h+' -19l-3 9','#8b5941',2)
    }
    if(n||v||condition.rolled){
     let len=min(hypot(J[0]-wx,J[1]-wy),condition.rolled?72:v?64:j>0?67:33)
     path('M-19 -'+len+'L-14 4H15L19 -'+len+'Z',gloves?'#f2dbb8':S,K,3)
     at(0,-len);path('M-24 -8L23 -9L22 10H-22Z',W,K,3);end()
    }else{
     path('M-21 -22H21V3H-21Z',b?F:W,K,3)
     if(b)line('M-20 -7H20',G,6)
     E(-11,-11,3,3,G,K,2)
     if(d&&job&&(front<=.3||kit.hidden)){
      if(!kit.hidden){path('M-20 -19L-11 -38L13 -34L9 -8Z','#ead5ab',K,2);line('M-11 -37L-7 -28L10 -33','#836657',1.5)}
      line('M-18 -11H17','#602e29',8);E(4,-12,9,9,W,G,2);line('M1 -15L4 -12L8 -15',K,1.6)
     }
    }
    // Each guest wears a sealed admission band, independent of their portable kit.
    if(!host&&j===-1){line('M-15 -6L15 -6','#966137',5);E(8,-6,4,4,G,K,1.3)}
    end()
   }
   const prop=()=>{
    if(stem)return
    if(!host&&!job&&kit.held){
     at(wx,wy,-j*(a.drinking||0)*.52)
     paintPiece(c,kit.held,0,kit.held.kind==='glass'?-23:-1,kit.held.kind==='glass'?.39:.46,kit.held.kind==='glass'?0:rib)
     end()
    }
    if(l&&a.keys)return
    if(job&&kit.hidden)return
    if(l&&job&&front>-.75){
     at(wx+front*29,wy-21,pendulum*.22-.12);c.scale(max(.21,abs(front)),1)
     path('M-43 -63L52 -57L58 85L-40 80Z',W,K,3)
     for(let y of [-36,-2,32]){
      for(let h=0;h<5;h++)line('M-33 '+(y+h*4)+'l76 3','#805f4b',1.1)
      path('M-24 '+(y+22)+'l13 -24 13 24 13 -24 14 24',null,'#ae6946',1.8)
     }
     end()
    }
    if(d&&job&&front>-.74){
     at(wx-front*54,wy-9,.09*front+pendulum*.16);c.scale(max(.13,abs(front)),1)
     for(let page=3;page>0;page--){
      at((1-cl(adjust))*(page%2?-5:4)*page,-page*(2+2*(1-adjust)),(1-adjust)*.018*page)
      path('M-82 -24L66 -23L70 116L-73 124Z',page===3?'#b4845d':'#dac49d',K,2);end()
     }
     path('M-82 -24L66 -23L70 116L-73 124Z',W)
     line('M-64 -10H27M-65 4H18M-56 65H39M-55 74H18M-50 88H28','#a08060',3)
     path('M-50 -29V-12Q-46 -7 -41 -13V-28',null,K,3);end()
    }
    if(n&&job&&front>-.74){
     at(wx-front*28+forward*18,wy+3,-pendulum)
     E(0,17,22,24,null,K,10);E(0,17,22,24,null,G,5)
     for(let u=-2;u<=2;u++){
      at(u*8,35,(u*.235+.09*sin(t*2+u)+pendulum*(.42*u-.44))*(1-.88*adjust))
      const s='M0 1V'+(u%2?45:55)+'h11v-10'
      line(s,K,10);line(s,u%2?'#c28445':G,5);end()
     }end()
    }
   }
   const palm=()=>{
    if(l&&a.keys){
     at(wx,wy)
     path('M-15 -1L-19 26L14 31Q20 20 14 -2',S,K,3)
     for(let u=0;u<5;u++){
      const x=(u-2)*8,flex=(.5+.5*sin(t*9-u*1.34+j*1.72))**5
      const h=390-wy-11*(1-flex)
      line('M'+[x,21]+'Q'+[x-4,34,x*1.32,h],K,10);line('M'+[x,20]+'Q'+[x-4,34,x*1.32,h],S,5.2)
     }
     end();return
    }
    if(stem){
     const {gx,gy,angle,liquid,close,sc}=goblet,color=gloves?'#f2dbb8':S
     const flex=angle*.42
     at(wx,wy,flex);c.scale(-j,1)
     path('M9 6Q-9 15 -20 -4L-31 -17Q-35 -26 -25 -25L-6 -17L8 -9Z',color,K,3)
     line('M-5 -10Q-10 -25 -27 -21',K,11);line('M-5 -10Q-10 -25 -27 -21',color,6)
     end()
     const dim=538*sc,slosh=.065*sin(18*age)*pulse(age,.25,.81,2.8,3.57)+.023*drive
     c.drawImage(studio.inHand(liquid,angle,slosh,252),gx+126*sc*sin(angle)-dim/2,gy-124*sc*cos(angle)-dim/2,dim,dim)
     at(wx,wy,flex);c.scale(-j,1)
     for(let f=3;f>=0;f--){
      const x=-36+f*f*1.26-(1-close)*(18+2*f),y=-20+6*f
      path('M-5 '+y+'Q'+[-19,y-8,x,y-2]+'q-5 6 2 7L-8 '+(y+6),color,K,2.15)
      line('M-19 '+y+'l-1 3',gloves?'#bd8979':D,1.5)
     }
     end()
     if(taste>.86)a.performed='sip'
     return
    }
    if(!job&&kit.held&&!host){
     const color=gloves?'#f2dbb8':S,watch=kit.held.kind==='watch'
     at(wx,wy,j*.18);c.scale(j,1)
     path('M13 1Q6 29 -14 20L-30 -8L-16 -24L12 -9Z',color,K,3)
     for(let u=0;u<4;u++){
      const len=watch?19+sin(u)*4:34+sin(u)*6
      at(0,-13+u*7,.22-u*.07)
      path('M1 -3Q-13 -7 '+[-len,-4]+'q-8 6 2 8L0 4',color,K,2.3);end()
     }
     end();return
    }
    if(n&&!job&&a.clear){
     const {lift,close}=a.clear
     const x=mix(-62,wx+9,close),y=mix(449,wy+26,close)
     at(x,y,.02-.34*lift)
     for(let h of [-1,1]){
      at(0,h*4,h*(.04+.018*lift))
      line('M-48 0H52',K,8);line('M-48 0H52','#e2ddd1',4.3)
      if(h===1)E(-45,0,15,7,'#becaca',K,2)
      else for(let n of [-4,0,4])line('M-41 0l-7 '+n+'h-17','#ced9d5',2)
      end()
     }
     end()
     at(wx,wy,-.14)
     path('M-16 -1L-17 16Q-14 29 9 26L15 0',S,K,3)
     for(let u=0;u<4;u++){
      at(-10+7*u,14,u*.04)
      path('M-4 0V'+(28-10*close)+'q5 5 8 0V2',S,K,2);end()
     }
     end()
     if(lift>.5)a.performed='silver'
     return
    }
    if(host&&job){
     if(!a.glass)return
     at(wx,wy,-.065*toastLift)
     path('M-11 9Q-37 1 -26 -23L-13 -25L7 -19L16 7Z',S,K,3)
     line('M-17 -17Q-8 -32 1 -24',K,11);line('M-17 -17Q-8 -32 1 -24',S,6)
     paintPiece(c,a.glass,-12,-42,.52)
     for(let u=0;u<4;u++){
      at(0,-19+u*7,-.18+u*.045)
      path('M7 -3Q-7 -9 -22 -4Q-26 3 -18 4L2 4',S,K,2.3);end()
     }
     end()
     if(toastLift>.81&&front>.3)a.performed='toast'
     return
    }
    if(v&&job&&seam>.7&&front>.58){
     // In local wrist space the fingertips point toward the opposite cuff.
     at(wx,wy,-1.34)
     path('M-13 -3Q-18 17 -11 31L-7 37L10 34L14 9L11 -4','#f4dcbb',K,3)
     for(let f=0;f<3;f++)line('M'+(-8+7*f)+' 19l-1 13',K,2)
     path('M-11 17Q-23 24 -13 33L-5 28','#f4dcbb',K,2)
     end()
     if(seam>.94)a.performed='seam'
     return
    }
    if(n&&job&&!kit.hidden&&adjust>.82&&front>.25)a.performed='keys'
    if(l&&!job&&!kit.held&&front>.29){
     if(a.atTable){
      at(129,p.eye+302)
      path('M-53 0H150V156H-50L-57 10Z','#583124',K,3)
      line('M-53 4H150','#efa951',2.5);line('M-51 12H150','#2f1c20',5);end()
     }
     at(wx,wy,a.atTable?0:wrist)
     path('M-13 -3Q-21 7 -17 24L15 24L12 -5',S,K,3)
     for(let u=0;u<4;u++){
      const y=a.atTable?p.eye+299-wy-[10,6,8,11][u]*(1-(u===3?tap:pulse((t-o.q.began+4)%4,.02+.13*u,.1+.13*u,.15+.13*u,.26+.13*u))):[50,54,49,42+12*tap][u]+sin(t*2+u)
      const x=-12+8*u
      line('M'+x+' 22q'+[u*2-3,8,u*2-3,y-22],K,10)
      line('M'+x+' 21q'+[u*2-3,9,u*2-3,y-21],S,5)
     }
     path('M-15 6Q-32 16 -22 27L-13 18',S,K,3);end()
     if(tap>.88)a.performed='note'
     return
    }
    if(job&&(l||d)&&!kit.hidden&&front>.3){
     at(wx,wy,atan2(wy-J[1],wx-J[0])-PI/2)
     path('M-18 -23H18V2H-18Z',W,K,2.5)
     if(l){
      line('M-16 -11L7 -8L18 -14','#7e4d47',2.2)
      for(let u=-13;u<13;u+=6)line('M'+u+' -15l-2 10','#795648',1.6)
     }else{
      path('M-19 -15L-15 -40L10 -39L16 -8Z','#f6dfb6',K,2);line('M-15 -40L-5 -30L10 -39','#93674c',2)
      line('M-17 -13L17 -13','#83472e',9);E(-2,-13,10,10,W,K,2.3);line('M-6 -18L-2 -13L3 -15',K,1.7)
     }
     end()
    }
    at(...T,wrist)
    hand(j,curl,point,open);end()
   }
   return {far,sleeve,palm,prop,job,j,stem}
  }
  const arms=pair.map(limb)
  const near=arms.filter(r=>!r.far),far=arms.filter(r=>r.far)
  const inFront=cos(rib)>0
  // A flexed forearm can wrap around the near edge. Clip the hidden part
  // against the jacket, leaving the elbow visible behind the shoulder.
  function outsideCoat(fn){
   at(0,0)
   const occlude=new Path2D('M-820 -350H820V1150H-820Z M'+[sx-ch+6,sy+7]+'L'+[sx+ch-6,sy+7]+'L'+[hx+fw,wy]+'L'+[hx+p.hip,wy+112]+'L'+[hx-p.hip,wy+112]+'L'+[hx-fw,wy]+'Z')
   c.clip(occlude,'evenodd');fn();end()
  }
  for(let r of far){r.sleeve();if(!inFront||!r.job){r.prop();r.palm()}}
  bottom()
  torso()
  if(kit.stain&&inFront){
   // A few higher droplets remain visible even with the ledger against the chest.
   at(sx-43*front,sy+41);E(-4,4,3,4,'#62102ccc',null);E(4,11,2,3,'#681929bf',null);end()
   at(sx+25*front,sy+132);path('M-16 -8Q2 -23 15 3L6 19L-1 11L-10 28Z','#730f32bf',null);E(17,28,4,6,'#610922',null);end()
  }
  for(let r of near){
   if((r.job||d&&adjust>.35)&&!inFront&&!b)outsideCoat(r.sleeve);else r.sleeve()
  }
  if(l&&a.keys){
   path('M-186 373H187L230 421V476H-228L-225 419Z','#291924',K,4)
   for(let k=-10;k<10;k++){
    const x=k*18
    path('M'+[x,378]+'h18L'+[(x+18)*1.1,418]+'H'+x*1.1+'Z',W,K,1.5)
   }
   for(let k=-9;k<10;k++)if(![2,6].includes((k+14)%7))path('M'+[k*18-5,376]+'h11l2 23h-12Z',K)
   line('M-215 430H215',G,3)
  }
  for(let r of arms)if((!r.far||inFront&&r.job&&!(b&&a.seating&&seated>.7))&&!(r.stem&&inFront)){
   const draw=()=>{r.prop();r.palm()}
   if(!inFront&&(r.job||d&&adjust>.35)&&!b)outsideCoat(draw);else draw()
  }
  // Hair extends around the skull. The visible cheek narrows around the near ear.
  at(cx,cy,roll)
  const x=sin(face),z=cos(face),ax=abs(x),r=b?96:host?88:n?90:d?77:v?75:74
  if(b&&o.square>.86&&cos(rib)>.32)a.performed='square'
  const jawY=fx.gap*5+jaw*(v?4:b?6:l?10:8)+shock*4
  const baseY=(b?94:n?88:v?85:d?79:89)+jawY
  const bunX=(v?-63:44)*z-46*x
  function bun(){
   at(bunX,(n?-82:-60)+hair*6,hair*.27)
   E(0,0,v?54:62,v?50:55,H,K,4)
   line('M-35 -19Q-9 -55 31 -30M-43 -9Q-11 -36 21 -27',L,5)
   line('M-32 -24Q8 -65 37 -10Q43 10 24 27M-39 -5Q-47 18 -25 25',K,2.5)
   if(v){line('M-16 30L37 -26',G,3);E(37,-26,6,6,'#66ada4',G)}
   end()
  }
  if((n||v)&&z>=-.35)bun()
  const cap=host?'M-78 47L-112 -20Q-129 -50 -94 -70L-68 -59Q-49 -124 28 -111L81 -97L116 -62L88 -65L101 -42L83 39L54 66L-58 66Z':b?'M-94 12L-110 -69L-75 -51Q-58 -110 15 -101Q82 -98 92 -46L113 -61L96 23L68 55H-62Z':
    l?'M-48 81L-91 44L-87 -3L-107 15Q-135 -83 -31 -90Q91 -134 97 -19L85 34L55 59Z':
    n?'M-92 48Q-142 -78 -22 -94Q122 -114 104 31L67 75L-57 77Z':
    d?'M-70 38Q-112 -63 -42 -83Q-22 -133 36 -96L78 -101L64 -82Q113 -65 77 29L59 50H-60Z':
    'M-44 80Q-130 51 -108 -46Q-85 -140 20 -100Q120 -111 101 18L77 74L46 50Z'
  path(cap,H)
  if(z<.4){
   at(-x*26,4);c.scale(.2+.8*ramp(-z,-.4,.68),1)
   line('M-61 -45Q-25 -68 22 -60M-76 -19Q-58 -38 -39 -39M37 38L57 17',L,5)
   end()
  }
  if((n||v)&&z<-.35)bun()
  const cheek=ramp(z,-.49,.66),nearX=x*r*(1-z*.17)
  const tip=x*r*(.66-.29*z),lower=r*(b?.73+.035*tension:host?.44:n?.43:v?.11:d?.31:.23)
  const endL=tip-lower*(1-.54*ax),endR=tip+lower*(1-.54*ax)
  const facePath='M'+[-r,-27]+'Q'+[-r+4,-98]+' '+[x*14,-84]+'Q'+[r+9,-83]+' '+[r,-10]+'L'+[r-3,38]+'Q'+[(r-4)*.87+endR*.13,b?89:53]+' '+[endR,baseY-4]+'Q'+[tip,baseY+6]+' '+[endL,baseY-3]+'Q'+[-r*.89+endL*.11,b?89:54]+' '+[-r,37]+'Z'
  if(z>-.51){
   at(0,0)
   const bound=x<0?-1:1
   const edge=mix(r+35,-r-60,cheek)
   const cheekClip='M'+[edge*bound,-116]+'L'+[175*bound,-116]+'V123H'+((edge-30)*bound)+'Q'+[(edge+4)*bound,7]+' '+[edge*bound,-116]+'Z'
   c.clip(new Path2D(cheekClip))
   path(facePath,S,K,4)
   at(0,0);c.clip(new Path2D(facePath))
   path('M'+[-r-9,-71]+'L'+[-r+22+nearX*.23,-44]+'L'+[-r+18+nearX*.33,23]+'L'+[tip-2,baseY+8]+'L-120 93Z',D,null)
   end()

   end()
  }
  if(z>-.64){
   // Connected temple and hairline follow the visible cheek.
   at(0,0);c.clip(new Path2D(facePath))
   const part=x*r*.74
   path('M-128 -100H128V-30Q'+[part+36,-44]+' '+[part+20,-63]+'Q'+[part-34,-27]+' -128 -26Z',H,null)
   end()
  }
  if(z<-.22){
   // The nape covers the collar continuously as the actor turns away.
   const w=(r-13)*ramp(-z,.22,.9)
   path('M'+[-w,35]+'Q'+[-w,78]+' '+[0,74]+'Q'+[w,77]+' '+[w,33],H,null)
  }
  for(const j of pair){
   let vis=ramp(.52*abs(z)-j*x,.044,.44)
   if(vis<.02)continue
   at(j*(r+2)*z-x*9,16+3*j*x);c.scale(j*vis,1)
   E(4,0,17,22,S,K,4);line('M1 -5Q14 -14 14 5M4 1L7 11',K,3)
   if(v||n){E(7,20,4,4,G,K,2);if(v){at(7,23,pendulum+.06*sin(t*2.4));path('M0 0L10 20L0 37L-10 19Z','#63b3ad',G,2.7);end()}}
   end()
  }
  if(z>-.53){
   // Each eye travels on its own arc, foreshortening on the far side.
   const eyes=[]
   for(const j of pair){
    let yaw=face+.47*j,sideZ=cos(yaw),visible=ramp(sideZ,.14,.52)
    const w=max(.01,visible*(.32+.68*cl(sideZ/.89)))
    let ex=r*.855*sin(yaw),ey=(d?3:b?-1:-4)+j*x*2+down*2
    eyes.push({j,w,ex,ey,visible})
   }
   if(d&&eyes.every(k=>k.visible>.15))line('M'+[eyes[0].ex,6]+'Q'+[x*r,0]+' '+[eyes[1].ex,6],K,4)
   for(const e of eyes){
    const {j,ex,ey,w,visible}=e
    if(visible<.06)continue
    at(ex,ey,(v?-.19:b?.08:-.06)*j)
    c.scale(w,1)
    const lag=j>0?.014:0,blinkSide=a.cine?0:max(pulse(t-o.q.blink-lag,0,.058,.081,.185),o.anticipate*.9)
    const lid=max(a.lids?.[j]??0,drink?.91*pulse(age,1.52,1.85,2.11,2.43):0)
    const openness=cl(1+fx.squint-.33*doubt-.19*angry+.37*shock-.14*smile-.1*adjust*j-.16*j*fx.arch,.15,1.44)*(1-max(lid,blinkSide))
    const h=(d?22:l?21:b?14:n?18:host?16:22)*openness,rx=(d?18:b?21:n?20:v?20:19)*(j>0?1:.97)
    const outer=v?.38:n?.24:b?.1:host?.24:l?.25:0
    if(h>1.5){
     const lidTop='M'+[-rx,outer*h*j]+'C'+[-rx*1.13,-h*1.24,rx*.86,-h*1.56,rx,-outer*h*j]
     const eye=lidTop+'C'+[rx*1.07,h*(b?1.04:1.26),-rx*.84,h*1.3,-rx,outer*h*j]+'Z'
     path(eye,W,K,3.2)
     at(0,0);c.clip(new Path2D(eye))
     const ux=cl(glance*10-x*3-j,-12,12),uy=down*h*.48
     E(ux,uy,shock>.52?5.4:d?6.6:7.1,min(14,h*.59+4),K)
     if(a.cine){
      const tint=['','#913e33','#6c462d','#62767c','#9a602c','#805336','#686348'][i]
      eyeInk(c,ux,uy,shock>.52?5.4:d?6.6:7.1,min(14,h*.59+4),j,a.cine,tint)
      path('M-29 -31H28V'+(-h*.64)+'L-29 '+(-h*.36)+'Z','#37132936',null)
      line('M-22 '+(h*.68)+'q21 '+(.44*h)+' 43 -1','#e3ac6a',1.13)
     }else if(!b&&h>14)E(ux-2.4,uy-5,1.65,1.8,'#fff1c5')
     end();line(lidTop,K,v?5.3:3.8)
    }else line('M-18 1Q0 9 19 0',K,3.8)
    if(v)line('M'+[j*14,-4]+'l'+[12*j,-8]+'M'+[j*16,1]+'l'+[10*j,-3],K,3.6)
    if(n||d||b||host){line('M-12 '+(h+6)+'q11 6 21 -1',D,2);if(!d)line('M'+[j*24,3]+'l'+[j*8,4],D,1.9)}
    let arch=fx.raise+fx.arch*(j>0?1:-.35)+(a.brows?.[j]||0)+(v&&j===1?seam*.84:0)+(j===1?1:.12)*doubt+(j===-1?.8:.14)*smile+shock+.48*flourish*(j===1?1:.33)
    at(0,-(d?32:b?24:30)-arch*(v?15:10)+angry*6+(j<0?2:-1)+breath,(-fx.slope-angry*.42+shock*.19+arch*.09)*j-.04)
    c.scale(j,1)
    const brow=v?'M-20 -2Q8 -18 26 1Q9 -7 -20 6Z':b?'M-21 -6Q6 -8 25 2L19 7L9 2L9 5L-19 2Z':n?'M-23 0Q-6 -10 25 1Q4 0 -15 6Z':l?'M-22 0Q7 -13 25 -1L8 -2L-20 6Z':'M-22 2Q-8 -10 20 -3L15 3Q-5 -1 -22 6Z'
    path(brow,b?H:host?'#624439':K,K,b||host?2.7:1.3);end()
    if(d){at(0,4-4*adjust+flap*1.7);E(0,0,31,32,'#91cfe525',K,5);line('M-22 -7Q-17 -20 -6 -21',W,2.6)
     if(a.cine){
      c.beginPath();c.arc(0,0,28,0,PI*2);c.clip();c.translate(19*a.cine.pan+5*j,0)
      path('M-17 -33L-6 -32L-27 37H-38Z M-3 -33L0 -33L-21 37H-24Z','#effaff4a',null)
     }
     end()}
    end()
   }
   const f=ramp(z,-.45,.03)
   if(z>.45)wearDetail(c,condition,'face',x*52,0)
   const noseX=x*(r*.96),mouthX=x*(r*.79)
   if(f>0){
    at(noseX,0)
    c.scale(f,1)
    const width=(b?17:n?13:v?6:d?10:13),protrusion=x*(v?10:b?17:d?15:13)-width*(1-ax)
    path('M'+[-x*8,3]+'Q'+[protrusion*1.15,19]+' '+[protrusion,25]+'Q'+[x*3,32]+' '+[-x*8+width*(1-ax),27],S,K,3.3)
    end()
    at(mouthX,(b?59:n?50:46)+jawY*.43,doubt*.13-.04-smile*.085)
    c.scale(max(.01,f*(.42+.58*max(0,z))),1)
    const lip=v?lipColor[1]:K
    const gap=a.viseme?.closed?0:jaw*(v?8:l?13:11)+shock*5+smile*1.5+fx.gap*11,span=(b?21:host?18:v?17:15)+smile*5-round*8+doubt*2
    const curve=(l||v?3:1)+fx.curve+smile*8-angry*7-doubt*1.8
    if(gap>1.3){
     const z='M'+[-span,0]+'Q'+[0,curve-gap]+' '+[span,-curve*.32]+'Q'+[1,curve+gap*1.77]+' '+[-span,0]+'Z'
     path(z,'#531926',lip,3)
     at(0,0);c.clip(new Path2D(z))
     if((gap>4||a.viseme?.teeth)&&round<.55)E(0,-2,16,4,W)
     E(2,curve*.5+gap,10,gap*.52,'#d6786d');end()
    }else line('M'+[-span,0]+'Q'+[1,curve]+' '+[span,-curve*.36],lip,v?5.8:3.3)
    end()
    if(b||host){
     at(x*r*.43,-46);c.scale(f,1);line('M-29 -1Q-9 2 23 -4M-17 6Q-6 8 9 5',D,1.9);end()
    }
    if(n&&z>.24){line('M'+[mouthX+20,44]+'l5 12M'+[mouthX-23,44]+'l-3 7',D,2)}
    if(host){at(x*r*.8,32-jaw*2+breath*.45,.03*jaw);c.scale(f,1)
     path('M1 2Q-31 -9 -57 26L-17 21L2 15L23 25L58 26Q36 -5 1 2Z','#ded0ad',K,3);end()}
    if(b&&tension>.22){at(0,0);c.globalAlpha*=tension;line('M-75 49L-64 66M69 43L64 58',D,3);end()}
    if(b){at(x*r*.81,33-jawY*.32+breath*.63,.04*(smile-angry)+.015*sin(17*t)*jaw);c.scale(f*(.39+.61*max(0,z)),1);path('M0 0Q-20 -11 -49 8L-79 -2Q-63 39 0 15Q61 34 76 -5L50 5Q23 -14 0 0Z',H);end()}
    if(v&&z>x*.28)E(r*.89*sin(face+.78),18,2.5,2.5,K)
    if(l){at(x*r*.68,jawY);c.scale(f,1);path('M-10 66L11 65L-3 82Z',K);end()}
   }
  }
  const fringe=ramp(z,-.29,.59)
  if(fringe>.005){
   at(x*r*.45,-8-24*ax,hair*.3);c.scale(fringe*(1-.16*ax),.82+.18*fringe);c.translate(0,8)
   if(host){path('M-81 24L-97 -45L-68 -51Q-47 -121 45 -82L99 -54L75 -56L95 -31Q53 -48 11 -34L-9 -51L-53 -29L-62 13Z',H,K,4);line('M-51 -64Q-19 -96 29 -74',L,5)}
   if(v){
    path('M-77 15Q-104 -26 -79 -61Q-69 -96 -21 -93Q48 -117 90 -51L85 29Q72 2 52 -24L26 -62Q-12 -13 -64 -26L-59 -12Q-79 -14 -77 15Z',H)
    path('M-70 -38Q-27 -33 12 -74Q-8 -33 -58 -31Z',L,null)
    line('M-63 -61Q-40 -56 -15 -77M47 -71Q69 -60 74 -34',L,4)
    at(-68,-22,hair*.7);path('M-9 -9Q6 -6 -1 17Q-9 35 2 38Q10 37 6 27Q6 33 0 32Q-3 28 5 13Q13 -8 -9 -9',H,K,2);end()
   }
   if(d){line('M-65 -65Q-36 -99 13 -79M16 -75L48 -62',L,6);path('M-81 -5Q-106 -79 -54 -69L-10 -87L41 -74L68 -47L52 -49L62 -28Q35 -52 0 -48L-32 -41L-28 -57Z',H);line('M-17 -73Q-49 -112 -40 -126M-23 -78Q-2 -125 24 -110',H,5)}
   if(d){at(15,-46,hair*.67);path('M-38 -18Q-17 4 9 -1Q-14 16 -38 -18Z',H,K,2);line('M-33 -13Q-16 -5 -4 -5',L,3);end()}
   if(b){path('M-86 -35L-59 -59L19 -54L7 -65L79 -51L96 -76L40 -80L67 -97L13 -94Q-65 -115 -86 -71Z',H);line('M-43 -75L-8 -83M-35 -42L18 -41',D,2)}
   if(b){line('M-52 -69Q-30 -81 8 -80M-76 -54L-62 -61M42 -71L63 -68',L,4.5)}
   if(n){path('M-87 20Q-118 -78 -28 -83Q73 -100 90 -26L83 8L32 -36L16 -63Q-17 -20 -67 -31Z',H);line('M7 -65Q-20 -42 -70 -50M-19 -69L-66 -62','#d5c2ae',6)}
   if(l){at(-12,-58,.035*sin(t*2)+hair*.57);path('M80 38L48 -8Q5 58 -80 77L-59 53L-103 60Q-70 -34 -8 -32Q58 -77 91 3Z',H);line('M-75 36Q-40 -8 23 -21M-41 29Q5 -9 19 -7','#384255',5);path('M-87 43Q-44 63 -4 21Q-48 76 -87 43Z',H,K,2);end()}
   end()
  }
  end()
  if(inFront)for(const arm of arms)if(arm.stem)arm.palm()
  if(z>.39)wearDetail(c,condition,'hair',cx,cy)
  if(d&&!kit.held&&adjust>.52&&inFront){
   // The leading finger lands on the near rim.
   const hand=arms[0];if(!hand.far||front>.65){hand.palm();if(adjust>.92&&front>.63)a.performed='specs'}
  }
  c.restore()
 }
 const portraits=[],catalogueInez=makeInez()
 function portrait(c,i,t,m,talk,gx,gy,appearance){
  if(i===0&&appearance)return catalogueInez(c,t,m,talk,gx,gy,null,appearance)
  if(i===0&&(!s||guest!==0))return inkInez(c,t,m,talk,gx,gy,null,appearance)
  const blank=()=>({i,rot:0,spin:0,walk:0,phase:0})
  const a=appearance?blank():(portraits[i]??=blank())
  a.gear=appearance||gear(i);a.atTable=!appearance&&s?.room===1&&guest===4;a.showScore=i===4&&talk
  a.mood=m;a.gaze=cl(gx,-1,1);a.down=gy;a.talk=talk;a.speaking=!appearance&&(talk||houseSound.speaking()&&focus===i)
  a.viseme=talk?houseSound.shape():null
  if(!appearance&&guest===i)houseSound.pose(a);else a.score=null
  a.rot=.11*sin(.79*t+i)
  if(m===2&&a.prev!==m)signal(a,'startle',t,gx)
  const watching=!appearance&&guest===i&&!M.open
  if(watching&&a.seenAt!==encounterNumber){
   a.paradeAt=t;a.seenAt=encounterNumber
   signal(a,'gesture',t)
  }
  a.pauseMusic=i===4&&a.speaking&&/Vera/i.test(question||plot[i].before)
  if(i===0){
   a.viseme=talk?houseSound.shape():null;a.writing=possible(0,'write',a.gear)&&t-a.paradeAt<2.18
   c.save();c.translate(202,143);c.scale(1.57,1.57);c.translate(0,399)
   inkInez(c,t,m,talk,gx,gy,a);c.restore()
  }else render(c,a,t,true)
  if(watching)screenplay.act(spokenPortrait,a)
  a.prev=m
 }
 return {render,profiles,signal,portrait}
})()
function face(c,...args){c.lineCap=c.lineJoin='round';ensemble.portrait(c,...args)}
