// Virtual turntable. Angles accumulate as unit quaternions in the viewer frame.
function turntable(obj,design){
 const {Q,V,X,Y,Z,turn,rest,limit}=studio,model=studio.create(obj,design),o=model.options
 const fingers=new Map()
 let cv,last=0,dirty=true,lastDown=null,double=0,zoomPan=false,fine=false,hidden=false,pan=false,mag=false,spot=[.5,.5],dragged=false
 let speed=new V(),liquid=new V(),dest=null,action=+!!obj.open,pages=0,light=-1,run=false,wasMoving=false
 o.page=0;o.energy=0
 const clampPan=()=>{const r=Math.max(.18,o.zoom*.49);o.x=limit(o.x,-r,r);o.y=limit(o.y,-r,r)}
 const weight=({glass:.93,keys:1.12,wood:.68,watch:.88,book:.82})[obj.kind]||1
 function zoom(k,x=.5,y=.5){
  const old=o.zoom;o.zoom=limit(o.zoom*k,.62,4.4)
  o.x=(x-.5)-(x-.5-o.x)*o.zoom/old
  o.y=(y-.5)-(y-.5-o.y)*o.zoom/old
  clampPan();dirty=true
 }
 function spin(ax,ay,az,dt,flick){
  const axis=new V(ax,ay,az),len=axis.length()
  if(!len)return
  o.q.premultiply(turn(axis.clone().normalize(),len)).normalize()
  if(flick)speed.copy(axis).multiplyScalar(1/Math.max(dt,.014)).clampLength(0,4)
  o.energy=1
  liquid.x+=ay*.10+az*.48;liquid.z+=ax*.41
  liquid.clampLength(0,.9);dirty=true
 }
 const gap=([a,b])=>Math.hypot(a.x-b.x,a.y-b.y)
 function bind(canvas){
  cv=canvas;fingers.clear();dirty=true
  const pos=e=>{const r=cv.getBoundingClientRect();return {x:(e.clientX-r.left)/r.width,y:(e.clientY-r.top)/r.height,t:e.timeStamp}}
  cv.oncontextmenu=e=>e.preventDefault()
  cv.onwheel=e=>{e.preventDefault();const a=pos(e);zoom(Math.exp(-limit(e.deltaY*(e.deltaMode?16:1),-240,240)*.0019),a.x,a.y)}
  cv.onpointerdown=e=>{
   e.preventDefault();cv.setPointerCapture?.(e.pointerId);dest=null;run=false
   const a=pos(e);fingers.set(e.pointerId,a);lastDown=a;dragged=fingers.size>1
   speed.set(0,0,0);pan=zoomPan||e.button!==0||e.shiftKey;spot=[a.x,a.y];dirty=true
  }
  cv.onpointermove=e=>{
   const b=pos(e);spot=[b.x,b.y]
   if(mag)dirty=true
   const a=fingers.get(e.pointerId);if(!a)return
   const dx=b.x-a.x,dy=b.y-a.y,dt=(b.t-a.t)*.001
   if(Math.hypot(b.x-lastDown.x,b.y-lastDown.y)>.009)dragged=true
   if(fingers.size===2){
    const c=Array.from(fingers.values()).find(p=>p!==a)
    const ratio=gap([b,c])/Math.max(.005,gap([a,c]))
    zoom(ratio,(a.x+c.x)/2,(a.y+c.y)/2);o.x+=dx*.5;o.y+=dy*.5
    const roll=Math.atan2(a.y-c.y,a.x-c.x)-Math.atan2(b.y-c.y,b.x-c.x)
    spin(0,0,Math.atan2(Math.sin(roll),Math.cos(roll)),dt,false)
   }else if(pan){o.x+=dx;o.y+=dy;dirty=true}
   else if(!mag){
    const v=weight*4.25/Math.sqrt(o.zoom)
    if(e.altKey)spin(0,0,-dx*v,dt,true)
    else spin(dy*v,dx*v,((a.y-.5)*dx-(a.x-.5)*dy)*v*1.12,dt,true)
   }
   fingers.set(e.pointerId,b);clampPan()
  }
  cv.onpointercancel=()=>{fingers.clear();speed.set(0,0,0)}
  cv.onpointerup=e=>{
   const a=fingers.get(e.pointerId),b=pos(e);fingers.delete(e.pointerId)
   if(!a||b.t-a.t>95||calm)speed.set(0,0,0)
   dirty=true
   if(!dragged&&a&&fingers.size===0){
    if(double&&b.t-double.t<355&&gap([double,b])<.064){
     if(o.zoom>2.45){o.zoom=1;o.x=o.y=0}
     else{zoom(2.45,b.x,b.y);o.x+=.5-b.x;o.y+=.5-b.y;clampPan()}
     double=0;dirty=true
    }else{double=b;if(hidden){hidden=false;cv.closest('.study')?.classList.remove('zen')}}
   }
  }
 }
 function set(key,x){
  dirty=true;const a=Number(x)
  if(key==='angle'||key==='roll')spin(0,key==='angle'?a*.44:0,key==='roll'?a*.42:0,.12,false)
  if(key==='enlarge')zoom(Math.exp(a*.24))
  if(key==='relight')light=-light
  if(key==='magnify'){mag=!mag;spot=[.5,.5];zoomPan=false}
  if(key==='pan'){zoomPan=!zoomPan;mag=false}
  if(key==='zen'){hidden=true;cv.closest('.study').classList.add('zen')}
  if(key==='leaf'){action=1-action;pages=0}
  if(key==='pageTurn'){action=1;pages=1-pages}
  if(key==='reverse')dest=turn(Y,Math.PI).multiply(o.q)
  if(key==='revolve'){run=!run;dest=null;speed.set(0,0,0)}
  if(key==='reset'){
   dest=rest();speed.set(0,0,0);o.x=o.y=0;o.zoom=1;light=-1;mag=zoomPan=run=false
  }
  const sheet=cv?.closest?.('.study')
  for(const [key,on] of Object.entries({pan:zoomPan,magnify:mag,revolve:run,leaf:!!action,pageTurn:!!pages,relight:light>0}))sheet?.querySelector('[data-k="'+key+'"]')?.setAttribute('aria-pressed',String(on))
 }
 function tick(t,force=false){
  const dt=limit((t-last)*.001,.001,.05);last=t
  if(!cv)return
  if(run)o.q.multiply(turn(Y,dt*.92))
  if(dest){o.q.rotateTowards(dest,dt*5.4);if(o.q.angleTo(dest)<.001)dest=null;dirty=true}
  if(!fingers.size&&speed.length()>.032){speed.multiplyScalar(Math.exp(-dt*5.7));spin(speed.x*dt,speed.y*dt,speed.z*dt,dt,false)}
  if(Math.abs(o.lamp-light)>.001){o.lamp+=limit(light-o.lamp,-5*dt,5*dt);dirty=true}
  o.energy*=Math.exp(-dt*3.7);o.age+=dt;o.dt=dt
  liquid.addScaledVector(o.slosh,-dt*68).multiplyScalar(Math.exp(-dt*5.4))
  o.slosh.addScaledVector(liquid,dt).clampLength(0,.12)
  const before=o.openness+o.page
  o.openness+=limit(action-o.openness,-dt*1.7,dt*1.7)
  o.page+=limit(pages-o.page,-dt*2,dt*2)
  const sec=design.seconds()
  const live=run||dest||o.energy>.004||o.slosh.length()>.001||Math.abs(before-o.page-o.openness)>.000001
  if((obj.kind==='watch'||obj.kind==='wax')&&sec!==o.seconds)dirty=true
  o.seconds=sec
  if(live||dirty||wasMoving||force){
   dirty=false;wasMoving=live
   const n=!force&&(live||fingers.size)?(cv.clientWidth<470?404:500):Math.min(1060,Math.max(760,Math.ceil((cv.clientWidth||460)*1.72)))
   if(cv.width!==n)cv.width=cv.height=n
   model.render(cv)
   if(mag){
    const c=cv.getContext('2d'),x=spot[0]*n,y=spot[1]*n
    c.save();c.beginPath();c.arc(x,y,n*.165,0,7);c.clip()
    c.drawImage(cv,x-n*.083,y-n*.083,n*.166,n*.166,x-n*.165,y-n*.165,n*.33,n*.33)
    c.lineWidth=n*.013;c.strokeStyle='#f5c37a';c.stroke();c.restore()
   }
   const copy=M.querySelector?.('.study details p')
   if(copy)copy.textContent=design.transcript(obj,new V(0,0,1).applyQuaternion(o.q).z<0)
  }
 }
 return {model,bind,tick,set,options:o,hinge:n=>{action=n;dirty=true}}
}
