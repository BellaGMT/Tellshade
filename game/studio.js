// Three.js scene graph, custom depth-peeling renderer. One reusable memory arena.
const studio=(()=>{
 const T=TS3,{Vector3:V,Quaternion:Q,Group,Mesh,Matrix3}=T
 const {sin,cos,sqrt,abs,PI,atan2,acos,max,min,pow}=Math,tau=PI*2
 const X=new V(1,0,0),Y=new V(0,1,0),Z=new V(0,0,1)
 const turn=(n,t)=>new Q().setFromAxisAngle(n,t)
 const rest=()=>turn(X,.164)
 const limit=(x,l=0,h=1)=>max(l,min(h,x))
 const raw=s=>parseInt(s.slice(1),16),ink=a=>{const t=raw(a);return (t>>>16)|(t&65280)|((t&255)<<16)}
 let engine,arr,indices,matrix,texture,mask,lastTex
 const face=v=>new Uint8Array(engine.memory.buffer,v)
 function boot(){
  if(engine)return
  const bytes=Uint8Array.from(atob('WASM_BYTES'),x=>x.charCodeAt(0))
  engine=new WebAssembly.Instance(new WebAssembly.Module(bytes)).exports
  const mem=engine.memory.buffer
  arr=new Float32Array(mem,engine.vertex(),65536*8)
  indices=new Uint32Array(mem,engine.indexData(),65536*6)
  matrix=new Float32Array(mem,engine.matrix(),25)
  texture=new Uint8Array(mem,engine.texture(),2048*1024*4)
 }
 const cache=new WeakMap()
 function upload(g){
  if(cache.has(g))return cache.get(g)
  const {position:a,normal:b,uv:u}=g.attributes
  const geom=new Float32Array(a.count*8)
  for(let i=0;i<a.count;i++){
   for(let j=0;j<3;j++){geom[i*8+j]=a.array[i*3+j];geom[i*8+3+j]=b.array[i*3+j]}
   geom[i*8+6]=u?u.getX(i):0;geom[i*8+7]=u?u.getY(i):0
  }
  const idx=g.index?.array||Uint32Array.from({length:a.count},(_,i)=>i)
  const pair=[geom,idx];cache.set(g,pair);return pair
 }
 function loadTex(t){
  if(t!==lastTex){texture.set(t.data);lastTex=t}
 }
 function send(node){
  if(!node.isMesh||!node.visible)return
  const [v,i]=upload(node.geometry),{mode,tint,im}=node.material
  matrix.set(node.matrixWorld.elements);matrix.set(new Matrix3().getNormalMatrix(node.matrixWorld).elements,16)
  arr.set(v);indices.set(i)
  if(im)loadTex(im)
  engine.mesh(v.length/8,i.length,mode,ink(tint),im?.width||0,im?.height||0)
 }
 function seeded(s){return ()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)}
 function residue(){
  const data=new Uint8Array(2048*1024*4),rnd=seeded(351)
  // UV islands cross the lathe seam. Pigment is confined to the outside wall.
  for(let x=-131;x<132;x++){
   let u=x/116,h=61*max(0,1-u*u)+6*sin(.14*x)+rnd()*11
   const gap=.3+.7*rnd(),f=sin(x*1.32)*.16+.7
   for(let j=0;j<h;j++){
    let r=j/h,m=x+Math.round(3*sin(x*.15+j*.06)+u*j*.16)
    let amount=(rnd()*.88+gap*.5+.14-r*.39)*f
    if(rnd()<.13+r*.14||sin(m*.47+j*.067)>.82)amount*=.13
    data[(j*2048+((m-114)&2047))*4]=limit(amount*1.45)*255
   }
  }
  for(const [cx,cy,tilt,pressure,channel] of [[155,170,-.58,.62,1],[228,301,-.29,.29,1],[734,281,.66,.78,2],[806,395,.32,.55,2],[-320,562,-.3,.5,2]]){
   for(let j=-110;j<=110;j++)for(let i=-80;i<=80;i++){
    let x=i*cos(tilt)+j*sin(tilt),y=j*cos(tilt)-i*sin(tilt)
    const edge=1-square2(x/54)-square2(y/89)
    if(edge<0)continue
    let t=x+6*sin(.057*y)+sin(x*.13)*.82
    let ridge=sqrt(t*t+square2((y-45)*.61))*.91+.08*y+sin(.09*x)*.76+.45*rnd()
    const a=(.09+.89*pow(.5+.5*sin(ridge),4))*edge*pressure*(.23+.99*rnd())
    data[((cx+i&2047)+(cy+j)*2048)*4+channel]=limit(a*1.65)*255
   }
  }
  return {data}
 }
 function square2(x){return x*x}
 function shape(){return new Group()}
 function attach(g,p,x=0,y=0,z=0){p.add(g);g.position.set(x,y,z);return g}
 function part(g,geo,tint,mode=3,x=0,y=0,z=0,im=null){return attach(new Mesh(geo,{mode,tint,im}),g,x,y,z)}
 const gold='#d69c45',honey='#f4ca7c',paper='#efcc91',wine='#852634',black='#302123',bronze='#905329'
 const box=(p,x,y,z,a,b,c,col,mode=3)=>part(p,new T.BoxGeometry(a,b,c),col,mode,x,y,z)
 const ring=(p,x,y,z,r,width,col=gold,mode=5)=>part(p,new T.TorusGeometry(r,width,10,80),col,mode,x,y,z)
 const orb=(p,x,y,z,r,col,mode=7)=>part(p,new T.SphereGeometry(r,24,16),col,mode,x,y,z)
 function disk(g,x,y,z,r,h,col,mode=5){let o=part(g,new T.CylinderGeometry(r,r,h,80),col,mode,x,y,z);o.rotation.x=PI/2;return o}
 function line3(g,pts,w,col=gold,m=5){
  return part(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(q=>new V(...q))),pts.length*5,w,8),col,m)
 }
 function label(fn,w=768,h=768){
  const cv=document.createElement('canvas');cv.width=w;cv.height=h
  let c=cv.getContext('2d');c.translate(w/2,h/2);c.scale(w/540,h/540);fn(c)
  return c.getImageData(0,0,w,h)
 }
 function plate(g,x,y,z,w,h,image,back=false,m=6){
  let o=part(g,new T.PlaneGeometry(w,h),paper,m,x,y,z,image)
  if(back)o.rotation.y=PI
  return o
 }
 function lathe(p,pts,mode,color='#eeeeee',N=128){
  const geo=new T.LatheGeometry(pts.map(([r,y])=>new T.Vector2(r,y)),N)
  return part(p,geo,color,mode)
 }
 function smoothCurve(pts,n=40){
  const chain=new T.CatmullRomCurve3(pts.map(a=>new V(...a,0)))
  return chain.getPoints(n).map(t=>[t.x,t.y])
 }
 const shell=[[.01,-66],[16,-63],[48,-52],[79,-34],[106,-6],[126,34],[136,80],[138,126],[135.5,174],[130,215]]
 function vessel(root,kind){
  const bottle=kind==='bottle'
  const points=smoothCurve(bottle?[[.01,-202],[58,-202],[74,-195],[76,-179],[76,65],[71,97],[38,139],[26,152],[25,206]]:shell,70)
  const inner=points.map(([r,y],i)=>[r*(bottle?.91:.947+.038*(i/70)**3),y+(bottle?9:11)*(1-i/70)])
  lathe(root,points,1)
  lathe(root,inner,2)
  // Intersection cap closes the volume integral but has no optical surface.
  for(const [p,mode] of [[points,1],[inner,2]]){
   const top=p.at(-1)
   const a=lathe(root,[top,[0,top[1]]],mode)
   a.geometry.attributes.normal.array.fill(0)
   a.geometry.attributes.uv.array.fill(0)
  }
  if(!bottle){
   ring(root,0,215,0,129.1,1.79,'#fff0cd',4).rotation.x=PI/2
   lathe(root,[[.1,-217],[87,-217],[88,-213],[68,-210],[52,-208],[12,-190],[10,-176],[8.5,-126],[10.7,-86],[13,-61],[.1,-60]],8)
   for(let [r,y,s,col] of [[88,-215,1.65,'#ffedc8'],[68,-209.3,1.5,'#efc387'],[58,-206,1.2,'#ffe0a8']]){
    ring(root,0,y,0,r,s,col,4).rotation.x=PI/2
   }
   line3(root,[[-4,-80,10],[-4,-123,8],[-4,-185,9]],1.65,'#fff3d4',4)
   const stamp=label(c=>{c.fillStyle='#ffdf92';c.font='bold 71px Georgia';c.textAlign='center';c.fillText('B  ·  07',0,26);c.font='30px Georgia';c.fillText('BLACKWOOD',0,77)},320,320)
   plate(root,0,-218,0,121,121,stamp).rotation.x=PI/2
  }else{
   ring(root,0,202,0,26,5,gold).rotation.x=PI/2
   part(root,new T.CylinderGeometry(22,20,38,30),'#bf8751',9,0,212)
   const band=new T.CylinderGeometry(77,77,102,96,1,true)
   part(root,band,paper,6,0,-42,0,label(c=>{c.fillStyle='#e4bf7d';c.fillRect(-270,-270,540,540);c.fillStyle=wine;c.textAlign='center';c.scale(.28,1);c.font='bold 63px Georgia';c.fillText('CLARET',0,-10);c.font='43px Georgia';c.fillText('BLACKWOOD',0,98);c.fillRect(-1100,-235,2200,12);c.fillRect(-1100,210,2200,12)},1024,300))
   band.rotateY(PI)
  }
  return fluid(inner)
 }
 function fluid(rings){
  // Preintegrate occupied volume by slicing the vessel into weighted discs.
  const table=[]
  return (cosine,fill)=>{
   if(!fill)return -9999
   function level(i){
    const id=fill*200+i
    if(table[id]!=null)return table[id]
    const a=cos(i*PI/96),b=sin(i*PI/96)
    let lo=-280,hi=280
    for(let k=0;k<14;k++){
     let h=(lo+hi)/2,total=0,partial=0
     for(let j=1;j<rings.length;j++){
      const [r,y]=rings[j],v=r*r*(y-rings[j-1][1])
      let x=limit((h-a*(y+rings[j-1][1])/2)/(r*b+.00001),-1,1)
      total+=v;partial+=v*((PI-acos(x)+x*sqrt(1-x*x))/PI)
     }
     if(partial<total*fill*.0074)lo=h;else hi=h
    }
    return table[id]=(lo+hi)/2
   }
   const k=acos(limit(cosine,-1,1))*96/PI,n=Math.floor(k)
   return level(n)+(level(min(96,n+1))-level(n))*(k-n)
  }
 }
 function create(o,design={}){
  boot()
  const root=shape(),model=attach(shape(),root),glass=o.kind==='glass'||o.kind==='bottle'
  const liquid=glass?vessel(model,o.kind):null
  const move=glass?null:build(model,o,design)
  const options={q:rest(),zoom:1,x:0,y:0,lamp:-1,slosh:new V(),age:0,openness:o.open?1:0}
  function render(cv,opt=options,alpha=0){
   const n=cv.width,up=new V(0,cos(.164),sin(.164))
   // A filled vessel can tilt safely to the rim. Beyond that the viewing
   // angle continues around it instead of pouring evidence away.
   if(glass){
    const axis=Y.clone().applyQuaternion(opt.q),angle=acos(limit(up.dot(axis),-1,1))
    const safe=o.kind==='bottle'?PI:.55+(57-o.fill)*.005
    if(!opt.inHand&&angle>safe){
     const f=limit((angle-safe)/(1.52-safe))
     const axisTurn=new V().crossVectors(up,axis).normalize()
     up.applyAxisAngle(axisTurn,angle-safe*(1-f*f*(3-2*f)))
     if(f===1)up.copy(axis)
    }
    up.add(opt.slosh).normalize()
   }
   root.quaternion.copy(opt.q)
   let localUp=up.clone().applyQuaternion(opt.q.clone().invert())
   if(move)move(opt,localUp)
   root.updateMatrixWorld(true)
   engine.start(n,opt.zoom,opt.x,opt.y,opt.lamp,+glass)
   root.traverseVisible(send)
   if(glass)loadTex(mask??=residue())
   const h=liquid?liquid(localUp.y,o.fill):-9000
   engine.finish(up.x,up.y,up.z,h,o.lip?ink(o.lip):0,o.prints||0,.57+.4*abs(localUp.y),17*(1-abs(localUp.y)),alpha,+(o.kind==='bottle'))
   const ctx=cv.getContext('2d'),pixels=new Uint8ClampedArray(engine.memory.buffer,engine.pixels(),n*n*4)
   if(typeof ImageData!=='undefined')ctx.putImageData(new ImageData(pixels,n,n),0,0)
   else{const b=ctx.createImageData(n,n);b.data.set(pixels);ctx.putImageData(b,0,0)}
   return h
  }
  // The free surface meets the lowest point of the opening at this inclination.
  function sipAngle(fill){
   let lo=0,hi=1.65
   for(let k=0;k<13;k++){
    const mid=(lo+hi)*.5
    if(liquid(cos(mid),fill)<215*cos(mid)-128*sin(mid))lo=mid
    else hi=mid
   }
   return (lo+hi)*.5
  }
  return {o,root,model,render,options,sipAngle}
 }
 /*MODELS*/
 const minis=new Map()
 function smallGlass(o,spin){
  const id=[o.fill,o.lip,o.prints,Math.round(spin*5)].join('-')
  if(!minis.has(id)){
   const cv=document.createElement('canvas');cv.width=cv.height=206
   const m=create(o);m.options.q.multiply(turn(Y,Math.round(spin*5)/5))
   m.render(cv,m.options,1)
   if(minis.size>20)minis.delete(minis.keys().next().value)
   minis.set(id,cv)
  }
  return minis.get(id)
 }
 let serving,source,stamp,shot
 function inHand(o,angle,surge,scale=280){
  if(!source){
   source={...o};serving=create(source);shot=document.createElement('canvas')
  }
  const k=[o.fill,o.lip,o.prints,angle.toFixed(4),surge.toFixed(4),scale].join('/')
  if(k!==stamp){
   stamp=k
   if(shot.width!==scale)shot.width=shot.height=scale
   Object.assign(source,o)
   const opt=serving.options
   opt.inHand=true
   opt.q.copy(rest()).multiply(turn(Z,-angle))
   opt.slosh.set(surge,0,.22*surge)
   serving.render(shot,opt,1)
  }
  return shot
 }
 const tipping=new Map()
 function lipAngle(fill){
  if(!serving)inHand({kind:'glass',fill},0,0)
  if(!tipping.has(fill))tipping.set(fill,serving.sipAngle(fill))
  return tipping.get(fill)
 }
 return {inHand,lipAngle,smallGlass,create,rest,turn,X,Y,Z,Q,V,limit}
})()
