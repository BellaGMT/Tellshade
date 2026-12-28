// Table business uses separate place settings. No transfer of the inspectable glass.
// Front edge of table is 445 model units below crown in these shots.
function tableTake(c,cast,t,all,report,voice=false){
 const ramp=(u,a,b)=>{const x=Math.max(0,Math.min(1,(u-a)/(b-a)));return x*x*(3-2*x)}
 const time=t%12
 const shot=time<4?6:time<8?5:1
 const u=time-(shot===6?0:shot===5?4:8)
 function person(i,x,y,scale,gaze){
  const a=cast[i]??={i,phase:0,rot:0,spin:0,mood:0,walk:0}
  a.x=x/scale;a.y=y/scale;a.gear=costume(i,all);a.gaze=gaze;a.rot=i===4?-.26:i===1?.25:0
  a.atTable=i===4
  a.toast=ramp(u,.18,1.36)*(1-ramp(u,3,4))
  a.talk=i===6&&voice;a.speaking=a.talk;a.viseme=a.talk?houseSound.shape():null
  if(i===6){a.glass=hostGlass();a.gear.held=a.glass}
  if(i===5&&!a.gear.held){
   const lift=ramp(u,1.12,2.11)
   a.clear={reach:ramp(u,.18,1.05),lift,close:ramp(u,.91,1.26)}
   a.walk=.74*ramp(u,2.1,2.6);a.phase=Math.max(0,u-2.05)*7
   a.rot=.91*ramp(u,2.1,2.85)
  }
  c.save();c.translate(x,y);c.scale(scale,scale);c.translate(0,ensemble.profiles[i].H)
  ensemble.render(c,a,t)
  c.restore()
  if(report&&i===6&&a.performed==='toast')report(a,'toast')
  if(report&&i===5&&a.performed==='silver')report(a,'silver')
  return a
 }
 function table(){
  c.fillStyle='#69362b';c.fillRect(0,344,640,70)
  c.fillStyle='#c58751';c.fillRect(0,345,640,3)
  c.fillStyle='#321c23';c.fillRect(0,376,640,40)
  c.fillStyle='#d59b50';c.fillRect(0,383,640,2)
 }
 if(shot===6)person(6,342,-3,.92,-.35+.61*ramp(u,1.5,2.9))
 else if(shot===5){
  table();person(5,346+472*ramp(u,2.14,4),3,.78,-.38+.98*ramp(u,1.87,2.3))
 }else{
  const match=ramp(u,.32,.78)*(1-ramp(u,2.35,2.94))
  const vera=person(1,186,4,.84,.96*match-.11)
  const luc=person(4,444,13,.84,-ramp(u,.64,.99)*(1-ramp(u,2.1,2.55)))
  // A spoon at Vera's setting briefly catches the light.
  c.save();c.translate(53,295);c.rotate(-.22)
  c.fillStyle='#c9b598';c.fillRect(-2,0,5,116)
  c.beginPath();c.ellipse(0,0,16,25,0,0,Math.PI*2)
  c.fillStyle='#809399';c.fill();c.lineWidth=3;c.strokeStyle='#f0dfbb';c.stroke()
  c.beginPath();c.ellipse(-4,-5,8,14,.25,2.2,4.5);c.stroke();c.restore()
  if(report&&u>1.09&&u<2.05){report(vera,'glance');report(luc,'answer')}
 }
}
