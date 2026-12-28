// Cushion datum is measured from the front brass feet. Backward shoe offsets
// are in floor coordinates, while pelvis and knee targets are in bone space.
const benches={
 2:{rail:66,depth:42,place:-24,yaw:.91,step:18,sink:7},
 4:{rail:55,depth:35,place:-12,yaw:1.22,step:15,sink:5},
 9:{rail:60,depth:40,place:-21,yaw:.99,step:19,sink:8},
 8:{rail:63,depth:39,place:-22,yaw:1.12,step:21,sink:6}}
function seatMark(i,r=s.room){
 const b=benches[r], [x,y,w]=interiors[r].prop
 const scale=perspective(y+34)*sizes[i]/heights[i]
 const reach=[82,124,95,118,136,105,121][i]*scale*Math.sin(b.yaw)
 const hip=x+b.place+(900-x)*.018
 return {x:hip+reach,y:y+34,hip,seat:y-b.rail-b.depth,reach,scale,b,w}
}
function occupied(a){
 return s.perch!=null&&s.perch!==a.i||[...players.values()].some(p=>p!==a&&p.seating)
}
async function reserve(){
 const r=s.room,owner=hero
 if(occupied(owner))return
 if(!local){
  locked=true
  const ok=await request({type:'perch',r,down:true,x:owner.x,y:owner.y})
  locked=false
  if(!ok||s.room!==r||hero!==owner)return
 }
 takeSeat(owner)
}
function takeSeat(a){
 const m=seatMark(a.i)
 if(![a.x,a.y,m.x,m.y,m.hip,m.seat,m.scale,m.b.yaw].every(Number.isFinite)||m.scale<=0)return
 prepareRig(a)
 if(Math.hypot(a.x-m.x,(a.y-m.y)*1.7)>15||!free(m.x,m.y))return toast('I need a little more room.')
 const delta=Math.atan2(Math.sin(m.b.yaw-a.rot),Math.cos(m.b.yaw-a.rot))
 a.seating={...m,...seatChannels,drop:(a.y-m.seat)/m.scale,back:(a.x-m.hip)/m.scale,
  turn:a.rot,delta,pivot:.28+.185*Math.abs(delta)}
 a.sit=0;a.writing=false
 a.vx=a.vy=0;a.reaching=false;if(a===hero)seatGoal=1
}
function seatMotion(a,dt,down){
 const p=a.seating
 if(!p)return false
 prepareRig(a)
 dt=Math.max(0,rigFinite(dt))
 const i=a.i
 if(!p.b||!(p.scale>0)||![p.scale,p.hip,p.seat,p.b.yaw,p.b.step,p.b.sink,p.b.depth].every(Number.isFinite))Object.assign(p,seatMark(i))
 const b=p.b
 p.turn=rigFinite(p.turn,a.rot)
 p.delta=rigFinite(p.delta,Math.atan2(Math.sin(b.yaw-p.turn),Math.cos(b.yaw-p.turn)))
 if(!Number.isFinite(p.pivot)||p.pivot<=0)p.pivot=.28+.185*Math.abs(p.delta)
 const duration=[1.09,1.34,1.05,1.16,1.03,1.38,1.27][i],end=p.pivot+duration
 p.stage=cl(p.stage+dt*(down?1:p.hurry?-2.14:-1.1),0,end)
 const turn=smooth01(p.stage/p.pivot),u=cl((p.stage-p.pivot)/duration,0,1)
 const old=a.rot;a.rot=p.turn+p.delta*turn
 if(!down&&p.stage<=p.pivot){
  if(a===hero&&!local)request({type:'perch',r:s.room,down:false})
  a.stride=null;a.spin=0;a.sit=0;a.seating=null;a.writing=false;return false}
 a.spin=(a.rot-old)/Math.max(dt,.001);a.walk*=Math.exp(-dt*15)
 const settle=smooth01((u-.21)/.64),load=smooth01((u-.73)/.21)
 if(u>.99)p.rest+=dt
 const v=p.rest
 p.press=load*(1+.23*Math.sin(Math.PI*cl((u-.77)/.23,0,1)))
 p.lean=(down?.31:.4)*Math.sin(Math.PI*smooth01((u-.03)/.92))
 p.contact=load;p.write=!a.listen&&!a.speaking&&!i&&v%14>3.35&&v%14<5.38&&!a.gear?.held&&!a.gear?.hidden&&down
 p.read=!!a.gear?.held&&a.gear.held.kind==='paper'&&down
 p.shift=load*(1.6*Math.sin(v*1.67)+2.7*Math.sin(v*.71))
 p.drop=(a.y-p.seat-b.sink*p.press)/p.scale
 p.back=(a.x-p.hip-p.shift)/p.scale
 a.sit=settle;a.phase+=Math.abs(a.rot-old)*.5
 const near=[...players.values()].find(other=>other!==a&&Math.abs(a.x-other.x)<300)
 a.gaze=near?Math.sign(near.x-a.x)*.87:p.write||p.read?.4:.23+.46*Math.sin(v*1.44)
 a.down=p.write||p.read?.95:near?-.76:.08+.07*Math.sin(v*.61)
 const pointer=a===hero&&hover&&Number.isFinite(hover.x)&&Number.isFinite(hover.y)&&Number.isFinite(a.h)&&now-(hover.since||0)<3
 const guide=pointer?cl((hover.x-a.x)/155,-1,1):near?a.gaze:v<2.1?.97:.94-1.72*Math.sin(Math.max(0,v-2.1)*.62)**4
 if(pointer)a.down=cl((hover.y-a.y+a.h*.64)/140,-.99,1)
 a.gaze=guide
 p.focus=lerp(p.focus,p.write?.07:guide,1-Math.exp(-dt*5.7))
 p.body=lerp(p.body,p.focus,1-Math.exp(-dt*3.4))
 p.pad=smooth01((u-.43)/.38)
 p.book=lerp(p.book,p.write?1:0,1-Math.exp(-dt*9))
 a.stride={}
 for(let j of [-1,1]){
  const slide=smooth01((u-(j<0?.015:.17))/.25),arc=Math.sin(Math.PI*slide)
  const spread=[19,11,27,46,33,31,34][i]
  const cross=[1,4].includes(i)?smooth01((v%11-2)/1.5)*smooth01((8-v%11)/1.6)*load:0
  const tuck=smooth01((u-.65)/.31)
  a.stride[j]={x:j*(spread*(.6+.45*Math.cos(a.rot))*(1-1.47*cross))+tuck*(i===4?27:i===1?11:i===0?3+3*Math.sin(v*1.18):-6)+j*tuck*8,
   y:-slide*(b.step+j*8)/p.scale,lift:arc*10+Math.sin(Math.PI*turn)*Math.abs(p.delta)*4+(j===1?Math.sin(cross*Math.PI)*18:0),tilt:-arc*.09,swing:arc}
 }
 return true
}
function cushionContact(x,y){
 for(const a of players.values()){
  const p=a.seating
  if(!p?.press)continue
  c.save();c.translate(p.hip-x+p.shift, -p.b.depth+p.b.sink*p.press)
  c.globalAlpha*=Math.min(1,p.press)
  shadow(13,1,75,17,.88);shadow(10,2,52,7,.9)
  for(const side of [-1,1])for(let j=0;j<3;j++)line('M'+[12+side*30,j*3]+'q'+[side*18,-2,side*(35+j*5),j*9-12],j===1?'#bc523c':'#4a1322',2)
  c.restore()
 }
}
