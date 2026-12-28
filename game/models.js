 // All angles share one scene graph. Positive local Z faces the reader.
 function build(g,o,d){
  const animations=[],k=o.kind
  function motion(fn){animations.push(fn)}
  function swing(a,speed,phase,range=1){
   const rest=a.rotation.clone();let f=0,h=0
   motion((opt,u)=>{
    const dt=min(.052,opt.dt||.02),weight=min(1,speed*dt)
    f+=weight*(limit(atan2(-u.x,max(.18,u.y)),-range,range)-f)
    h+=weight*(limit(atan2(u.z,max(.25,u.y)),-range,range)-h)
    a.rotation.z=rest.z+f+.08*sin(opt.age*speed+phase)*opt.energy
    a.rotation.x=rest.x+h
   })
  }
  const patina=(c,w,h,n=2600)=>{
   const random=seeded(42)
   for(let i=0;i<n;i++){c.fillStyle=random()>.48?'#7824111c':'#fff4ae38';c.fillRect((random()-.5)*w,(random()-.5)*h,random()*5+.6,random()*1.8+.6)}
  }
  function motif(c,str,subtitle,col){
   c.textAlign='center';c.fillStyle=col;c.font='bold 35px Georgia';c.fillText(str,0,-7);c.font='italic 21px Georgia';c.fillText(subtitle,0,36)
   c.strokeStyle=col;c.lineWidth=2;c.strokeRect(-224,-221,448,442);c.strokeRect(-216,-213,432,426)
  }
  if(k==='watch'){
   g.position.y=-18
   disk(g,0,0,0,145,43,gold);ring(g,0,0,23,135,9,honey);ring(g,0,0,-22,128,5);ring(g,0,0,28,124,3,bronze)
   const round=(z,paint,back=false)=>plate(g,0,0,z,248,248,label(c=>{
    c.beginPath();c.arc(0,0,268,0,tau);c.fillStyle='#ffe5ad';c.fill();c.clip();paint(c);patina(c,540,540)
   }),back)
   round(25,c=>{
    c.strokeStyle=bronze;c.lineWidth=2;c.beginPath();c.arc(0,0,241,0,tau);c.stroke()
    c.textAlign='center';c.fillStyle=black
    for(let i=0;i<60;i++){
     let t=i*tau/60;c.save();c.rotate(t);c.fillRect(-2,-252,4,i%5?10:21);c.restore()
     if(!(i%5)){c.font='bold 40px Georgia';c.fillText(i/5||12,198*sin(t),-198*cos(t)+14)}
    }
    c.font='21px Georgia';c.fillText('B L A C K W O O D',0,-92)
    c.font='italic 19px Georgia';c.fillText('1916',0,100)
   })
   round(-23,c=>{c.fillStyle='#c88940';c.fillRect(-270,-270,540,540);motif(c,'O R I S O N','No. 42',black);c.strokeStyle='#f9d382';c.beginPath();c.moveTo(-135,-115);c.lineTo(-61,-96);c.moveTo(-152,-99);c.lineTo(-101,-91);c.stroke()},true)
   for(let [period,L,w,z,col] of [[43200,68,8,28,black],[3600,95,5,31,black],[60,109,2,34,wine]]){
    let a=attach(shape(),g,0,0,z);box(a,0,(L-13)/2,0,w,L+13,2,col)
    motion(opt=>a.rotation.z=-tau*opt.seconds/period)
   }
   orb(g,0,0,35,9,honey,5)
   const lid=attach(shape(),g,-145,0,39)
   disk(lid,145,0,0,142,10,gold);ring(lid,145,0,6,133,5,honey);ring(lid,145,0,6,108,2,bronze)
   plate(lid,145,0,6.3,142,142,label(c=>motif(c,'B   W','1916','#542f20')),false,5)
   for(let j=-1;j<=1;j++)part(g,new T.CylinderGeometry(8,8,24,18),gold,5,-144,j*25,37)
   motion(opt=>{lid.rotation.y=-opt.openness*2.99;g.scale.setScalar(1-.26*opt.openness);g.position.x=opt.openness*99})
   part(g,new T.CylinderGeometry(17,14,26,20),bronze,5,0,146,0)
   ring(g,0,177,0,26,5)
   let prev=g
   for(let i=0;i<16;i++){
    let seg=attach(shape(),prev,i?13:16,i?0:199,0)
    ring(seg,0,0,0,8,2.2,i%2?honey:gold).rotation.y=i%2?.87:-.3
    seg.rotation.z=i?-.16:.54
    if(!i)swing(seg,5,0,.65)
    motion((opt,u)=>{if(i)seg.rotation.z=-.165+.046*u.x+.036*opt.energy*sin(i*.41-opt.age*7)})
    prev=seg
   }
  }else if(k==='keys'){
   ring(g,0,101,0,83,9,honey);ring(g,0,101,-6,81,5,bronze)
   for(let j=-2;j<=2;j++){
    const a=attach(shape(),g,j*31,101-sqrt(83*83-j*j*961),j*8)
    a.rotation.z=j*.285;a.rotation.y=j*.26
    const c=j%2?gold:honey,L=113+14*(2-j)
    ring(a,0,-15,0,22,6,c);ring(a,0,-15,0,15,2,c)
    part(a,new T.CylinderGeometry(8,6,L,16),c,5,0,-35-L/2)
    for(let i of [-42,-54,-L+1,-L+10])part(a,new T.CylinderGeometry(10,10,5,16),bronze,5,0,i)
    for(let i=0;i<3;i++)box(a,12,-L-28+i*8,0,22+i*6-(j+2)*3,7,9,c,5)
    swing(a,5.5+j,1+j,.85)
   }
  }else if(k==='pearls'){
   let pend=attach(shape(),g,0,-130,0);swing(pend,6,1,1.1)
   ring(pend,0,-14,0,15,4);ring(pend,0,-50,0,35,5,honey)
   part(pend,new T.SphereGeometry(32,8,5),'#358a89',7,0,-50,0).scale.z=.5
   for(let j=0;j<34;j++){
    const t=j*tau/34,s=sin(t),c=cos(t),p=orb(g,0,0,0,12.7,'#f9e2bc')
    const link=ring(g,0,0,0,12,2.8);link.rotation.y=1
    motion((opt,u)=>{
     const f=1-abs(c)
     p.position.set(134*s-25*u.x*f,35+163*c+u.x*13*s,18*s-31*u.z*f)
     link.position.copy(p.position);link.position.x+=12*c;link.position.y-=14.7*s
    })
   }
   box(g,0,198,0,35,14,19,gold,5)
  }else if(k==='book'){
   const cover=attach(shape(),g,0,165,20)
   box(g,0,-5,-20,257,338,9,'#552028',9);box(g,0,-5,-3,248,329,30,paper,6)
   box(cover,0,-167,0,257,336,9,'#a53828',9)
   plate(cover,0,-167,5,250,324,label(c=>{
    c.fillStyle='#a43023';c.fillRect(-270,-270,540,540);c.fillStyle='#61212b';c.fillRect(-266,-268,38,535)
    motif(c,'I. R I O S','Press   •   1936','#ffa45e');patina(c,540,540,5700)
   }),false,9)
   for(let i=-2;i<=2;i++)ring(g,i*47,159,0,29,4,bronze).rotation.y=PI/2
   const leaf=attach(shape(),g,0,155,17)
   box(leaf,0,-160,0,245,317,2,paper,6)
   for(let j=0;j<2;j++){
    plate(j?g:leaf,0,j?-5:-160,j?13:1.5,245,315,label(c=>{
     c.fillStyle='#f1d7a5';c.fillRect(-270,-270,540,540)
     c.fillStyle='#956e5a66';for(let l=0;l<13;l++)c.fillRect(-243,-189+l*35,486,1.3)
     c.textAlign='center';c.fillStyle=black;c.font='italic 25px Georgia'
     c.fillText(j?'II   /   Private notes':'I   /   Blackwood',0,-222)
     const words=(j?d.note:d.memo)||''
     const rows=words.match(/.{1,35}(?:\s|$)|.{1,35}/g)||[]
     c.font='italic 21px Georgia';rows.slice(0,12).forEach((s,i)=>c.fillText(s,0,-161+i*35,462))
     patina(c,540,540)
    }))
   }
   motion(opt=>{cover.rotation.x=-opt.openness*2.84;leaf.rotation.x=-opt.page*opt.openness*2.71;g.position.y=-101*opt.openness;g.scale.setScalar(1-.32*opt.openness)})
  }else if(k==='wax'){
   lathe(g,[[0,-198],[116,-198],[121,-191],[110,-185],[70,-179],[32,-159],[19,-139],[17,-106],[72,-82],[75,-68],[0,-68]],5,gold,72)
   for(let y of [-174,-137,-95])ring(g,0,y,0,y===-174?53:27,5,honey).rotation.x=PI/2
   const tip=-69+o.wax*2
   lathe(g,[[0,-70],[47,-70],[47,tip-12],[45,tip],[22,tip-6],[0,tip-9]],7,'#f3cd84',64)
   for(let i=0;i<14;i++){
    let h=6+22*(1+sin(14*i))
    orb(g,44*sin(i*7),tip-h*.46,44*cos(i*7),7,'#f8d898').scale.y=h*.09
   }
   line3(g,[[0,tip-9,0],[0,tip+7,0],[4,tip+14,0]],3,black)
   if(o.lit){const fire=orb(g,1,tip+40,0,14,'#ffb532',4);fire.scale.y=2.4
    orb(fire,0,-3,3,11,'#fff1aa',4)
    motion((opt,u)=>{fire.position.copy(u).multiplyScalar(31).add(new V(1,tip+11,0));fire.quaternion.setFromUnitVectors(Y,u);fire.scale.y=2.22+.13*sin(opt.age*11)})}
  }else if(k==='ribbon'){
   box(g,0,0,0,403,113,14,bronze,5)
   for(const x of [-94,94])box(g,x,0,12,34,112,2,honey,5)
   plate(g,0,0,9,400,110,label(c=>{
    c.fillStyle='#972f3b';c.fillRect(-270,-270,540,540)
    c.fillStyle='#e2a243';for(let x of [-124,124])c.fillRect(x-21,-270,42,540)
    c.fillStyle='#31182355';for(let y=-270;y<270;y+=9)c.fillRect(-270,y,540,3)
    patina(c,540,540)
   }),false,9)
   box(g,0,0,-18,345,6,5,honey,5)
   for(let x of [-168,168])ring(g,x,0,-13,16,4).rotation.y=PI/2
  }else if(k==='brass'){
   box(g,0,-136,0,268,31,192,gold,5);box(g,-119,0,0,30,279,192,gold,5)
   for(let z of [-76,76])line3(g,[[-106,119,z],[-73,-23,z],[90,-125,z]],13,honey)
   box(g,4,-154,0,253,7,178,'#28352c',9)
  }else if(o.id==='cart'){
   function plank(y){box(g,0,y,0,350,16,176,'#793c25',9);box(g,0,y,0,352,4,178,honey,5)}
   plank(6);plank(-154)
   for(let i of [-144,144])for(let j of [-68,68]){
    part(g,new T.CylinderGeometry(6,8,183,16),bronze,5,i,-76,j)
    for(let y of [17,-136,-40])orb(g,i,y,j,11,honey,5)
    ring(g,i,-180,j,16,6,black);disk(g,i,-180,j,13,9,gold)
   }
   for(const x of [-109,-37]){
    let b=attach(shape(),g,x,14,x===-109?-18:20)
    lathe(b,[[0,0],[25,0],[25,84],[10,102],[10,155],[0,155]],7,x===-109?'#1e4633':'#552132',40)
    part(b,new T.CylinderGeometry(26,26,32,40),paper,6,0,43)
    part(b,new T.CylinderGeometry(12,12,14,32),gold,5,0,151)
   }
   orb(g,78,56,12,51,honey,5).scale.y=.83;ring(g,128,63,12,27,6)
   disk(g,78,97,12,36,6,gold).rotation.x=0;orb(g,78,108,12,10,bronze,5)
   line3(g,[[40,48,10],[21,61,10],[6,98,10]],10,honey)
  }else if(o.id==='jewelbox'){
   const c='#65332c'
   box(g,0,-80,0,326,29,220,c,9);box(g,0,-62,0,313,10,203,wine,9)
   for(let j of [-1,1]){
    box(g,0,-33,j*105,325,95,14,c);box(g,j*156,-33,0,14,95,218,c)
    box(g,0,16,j*105,324,6,15,honey,5);box(g,j*156,16,0,15,6,218,honey,5)
   }
   let top=attach(shape(),g,0,20,-108)
   box(top,0,16,108,326,32,222,c,9);box(top,0,35,108,303,6,202,bronze,5)
   box(top,0,-1,108,290,3,188,'#762637',9);ring(top,0,39,108,59,5).rotation.x=PI/2
   box(g,0,-14,116,37,47,9,gold,5);orb(g,0,-15,123,5,black)
   motion(opt=>{top.rotation.x=-opt.openness*1.95;g.position.y=-41*opt.openness})
  }else if(k==='mark'){
   const a=new T.Shape()
   for(let j=0;j<=80;j++){let t=tau*j/80,r=156+13*sin(t*7)+11*cos(t*13);a[j?'lineTo':'moveTo'](cos(t)*r,sin(t)*r*.64)}
   part(g,new T.ExtrudeGeometry(a,{depth:1,bevelEnabled:false}),'#7b2430',9)
   for(let i=0;i<4;i++)orb(g,154*sin(i*13),127*cos(i*11),0,9+i,wine).scale.z=.13
  }else if(k==='keepsake'&&o.variant===2){
   for(let j of [-1,1]){
    const frame=attach(shape(),g);frame.rotation.y=-j*.29
    box(frame,j*98,0,0,191,290,16,'#aa9677',5)
    for(let side of [1,-1]){
     const pic=label(c=>{c.scale(3.96,2.65);c.translate(-j*74,0);paintPiece(c,o,0,0,1,side===1?0:PI,0)})
     plate(frame,j*98,0,side*9,172,266,pic,side===-1)
    }
   }
   part(g,new T.CylinderGeometry(6,6,281,16),gold,5)
  }else{
   // UVs follow the fibre coordinates through the spine bend and both torn edges.
   const left=o.id==='leftHalf',right=o.id==='rightHalf',half=left||right
   const letter=o.id==='letter',opened=letter&&o.open
   const sheet=half||k==='record'||opened
   const outer=attach(shape(),g)
   let W=sheet?360:letter?366:314,H=sheet?432:letter?228:384
   const edge=[[-2,216],[6,171],[-9,144],[-3,83],[8,44],[-6,19],[2,0],[-2,-34],[8,-67],[-3,-92],[7,-165],[0,-216]]
   const tornY=y=>{let i=1;while(i<edge.length-1&&edge[i][1]>y)i++;const [a,b]=edge[i-1],[u,v]=edge[i];return a+(u-a)*(y-b)/(v-b)}
   const faces=[]
   for(const front of [true,false]){
    let image=label(c=>{
     c.fillStyle=paper;c.fillRect(-270,-270,540,540)
     if(sheet){c.scale(1.5,1.25);d.paper(c,o,!front)}
     else{
      if(letter)c.scale(2.69,4.28)
      else if(k==='keepsake')c.scale(2.34,1.97)
      else c.scale(2.28,1.91)
      paintPiece(c,o,0,0,1,front?0:PI,0)
     }
     c.resetTransform();c.translate(448,540);c.scale(896/540,2)
     patina(c,540,540,6500)
    },896,1080)
    const geo=new T.PlaneGeometry(W,H,22,36)
    let p=part(outer,geo,paper,6,0,0,0,image)
    faces.push([p,front])
   }
   if(!half)box(outer,0,0,0,W-2,H-2,letter&&!opened?5:1,'#c3a478',6)
   const openFlap=letter&&!opened
   if(openFlap){disk(outer,0,-13,9,35,10,wine,9);ring(outer,0,-13,15,25,2,'#bd6344')
    if(o.unsealed){
     line3(outer,[[-32,0,16],[-13,-14,16],[-5,-10,16],[12,-22,16],[32,-25,16]],2.8,'#411622')
     line3(outer,[[-29,1,17],[-13,-12,17],[-5,-8,17],[12,-21,17]],.9,'#f4aa71')
    }
   }
   function bend(b){
    for(const [mesh,f] of faces){
     let geo=mesh.geometry,a=geo.attributes.position,uv=geo.attributes.uv
     const side=f?1:-1
     for(let j=0;j<=36;j++)for(let i=0;i<=22;i++){
      const m=j*23+i,y=H*(.5-j/36),cut=half?tornY(y):0
      let x=(left?-180+(cut+180)*i/22:right?cut+(180-cut)*i/22:W*(i/22-.5))
      let z=side*(openFlap?3:.77)
      let h=y
      if(opened&&y>0){z+=y*sin(b);h=y*cos(b)}
      if(half)z+=5*square2(x/180)
      a.setXYZ(m,x,h,z)
      uv.setXY(m,.5+(f||half?1:-1)*x/W,1-j/36)
     }
     geo.computeVertexNormals();cache.delete(geo)
    }
   }
   bend(0)
   if(opened){
    outer.children[2].visible=false
    let last=0
    motion(opt=>{let f=(1-opt.openness)*2.87+.08;if(last!==f){bend(f);last=f}})
   }
  }
  return (opt,u)=>animations.forEach(f=>f(opt,u))
 }
