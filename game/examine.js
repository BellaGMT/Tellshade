// Shared artwork. A carried glass, the actual place setting, and a remembered
// sketch take the same shape and marks from an immutable item revision.
function gear(i,items=s?.things){
 return costume(i,items)
}
function paintPiece(ctx,o,X,Y,z,spin=0,tilt=.14,light=1,time=0){
 if(!o)return
 const k='#24161b',gold='#d69341',milk='#ffe6ac',white='#fff9dc',tau=Math.PI*2
 const ell=(x,y,w,h,fill,stroke,l=2)=>{ctx.beginPath();ctx.ellipse(x,y,Math.abs(w),Math.abs(h),0,0,tau);if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.lineWidth=l;ctx.strokeStyle=stroke;ctx.stroke()}}
 const mark=(d,f,b,l=2)=>{const p=new Path2D(d);if(f){ctx.fillStyle=f;ctx.fill(p)}if(b){ctx.strokeStyle=b;ctx.lineWidth=l;ctx.stroke(p)}}
 const rect=(x,y,w,h,f)=>{ctx.fillStyle=f;ctx.fillRect(x,y,w,h)}
 const text=(str,x,y,size,col=k,font='Georgia')=>{ctx.font=size+'px '+font;ctx.fillStyle=col;ctx.textAlign='center';ctx.fillText(str,x,y)}
 const gleam=(a,b,...cols)=>{let g=ctx.createLinearGradient(a,0,b,0);cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g}
 const metal=gleam(-76,76,'#6f391d',milk,'#b2712d','#f7c96c','#703e21')
 ctx.save();ctx.translate(X,Y);ctx.scale(z,z);ctx.lineJoin=ctx.lineCap='round'
 const sy=Math.cos(tilt),slope=Math.sin(tilt),cs=Math.cos(spin),sn=Math.sin(spin)
 if(o.kind==='glass'){
  const miniature=studio.smallGlass(o,spin)
  ctx.drawImage(miniature,-165,-165,330,330)
 }else if(o.kind==='watch'){
  ctx.save();ctx.scale(1,sy)
  ell(0,-114,19,21,null,gold,7);rect(-10,-112,20,23,metal)
  ell(0,0,103,101,metal,k,5);ctx.scale(Math.abs(cs),1)
  ell(0,0,99,101,metal,k,3)
  if(o.open&&cs>=0){
   ell(0,0,92,92,'#ffe4b6',k,4)
   for(let j=0;j<60;j++){
    const f=j*tau/60
    if(!(j%5))text(j?j/5:12,71*Math.sin(f),-71*Math.cos(f)+6,17)
    ctx.save();ctx.rotate(f);rect(-1,-87,2,j%5?4:8,'#4b271e');ctx.restore()
   }
   for(const [rot,length,wt,colour] of [[time/43200,47,5,k],[time/3600,68,3,k],[time/60,79,1,'#9c2935']]){
    ctx.save();ctx.rotate(rot*tau);rect(-wt/2,-length,wt,length+12,colour);ctx.restore()
   }
   ell(0,0,6,6,gold,k)
  }else{
   for(let m=0;m<3;m++)ell(0,0,86-5*m,87-5*m,null,'#70441d')
   text(cs>0?'B W':'O R I S O N',0,-4,19);text(cs>0?'1916':'No. 42',0,20,13)
   mark('M-53 -16l14 8M-52 -11l11 7M16 46l23 -10',null,'#fbe7a4')
  }
  ctx.restore()
 }else if(o.kind==='wax'){
  ell(0,130,84,15,metal,k);rect(-16,56,32,67,metal);ell(0,68,60,12,gold,k)
  let y=59-1.64*o.wax
  rect(-35,y,70,64-y,gleam(-35,35,'#9d612b',milk,'#ffecb4','#dfb366'))
  ell(0,y,35,8,milk);rect(-2,y-12,5,15,k)
  for(let j=0;j<5;j++){let u=30*Math.sin(spin+j);ell(u,y+7+j*2,4,12+j*4,'#f7d390')}
  if(o.lit){ell(0,y-30,45,52,'#ffb13021');ell(1,y-28,12,24,'#ffac2f');ell(0,y-25,7,17,'#fffac2')}
 }else if(o.kind==='mark'){
  ell(0,0,100,31,'#700e28af');ell(82,24,21,9,'#650c26bb');ell(-112,-13,8,5,'#6f1320')
 }else if(o.kind==='keepsake'){
  ctx.scale(Math.max(.025,Math.abs(cs)),sy)
  if(o.variant===2){
   const silver=gleam(-166,155,'#645955','#eee1bf','#83837d','#e6dec5')
   rect(-156,-118,312,236,k);rect(-153,-115,306,230,silver)
   for(let j=0;j<2;j++){
    ctx.save();ctx.translate(j?74:-74,0)
    rect(-70,-105,139,210,k);rect(-67,-101,133,202,'#f3deb6')
    if(cs<0){text(j?'1936':'1916',0,12,21);ctx.restore();continue}
    rect(-61,-94,121,164,j?'#bb9964':'#b9ac8f')
    if(!j){
     for(let i=0;i<6;i++)rect(-61,-12+i*14,121-i*10,10,'#5e5446')
     mark('M-60 12L60 -59M-43 6V-39M43 -49V-85',null,'#49372a',4)
    }else{
     mark('M-60 -44L-27 -80L34 -26V43H-60Z','#8c6446');rect(-44,-34,16,25,milk)
    }
    ell(0,-39,19,28,'#3c2d28')
    mark('M-12 -56Q12 -54 19 -37L24 -28L17 -27L13 -17H7V-7H-9Z','#efc88f',k)
    ell(11,-37,2,2,k)
    mark('M-19 -12Q-42 -4 -41 70H43L32 -3L8 -15L-5 -2Z','#534232',k)
    mark('M-20 -10L2 14L17 -11M4 13V68',null,'#c1a481',2)
    rect(-37,20,19,23,'#907052')
    for(let i=0;i<4;i++)rect(-36+i*5,19,1,4,milk)
    if(j){ell(31,35,13,17,k);ell(34,39,10,11,'#dfb881');rect(19,51,31,19,'#986d43')}
    text(j?'Village   •   1936':'Quay   •   1916',0,91,13)
    mark('M-52 -83l7 40M34 -58l-9 33',null,'#ffe5bd70',1.4)
    ctx.restore()
   }
   rect(-4,-18,8,36,metal)
  }else{
   rect(-117,-140,234,282,k);rect(-114,-137,228,276,milk)
   const newspaper=o.variant===1
   text(newspaper?'THE GAZETTE':'BLACKWOOD',0,-94,23)
   rect(-99,-82,198,2,k)
   if(cs>0){
    const lines=newspaper?['Morning edition  •  15 Nov 1936','ORISON INQUIRY','The foreman named in the','inquiry died in 1921.']:['Crystal stemware','One replacement glass','Account settled','P A I D']
    lines.forEach((s,j)=>text(s,0,-55+33*j,j===1?17:14,j===3&&!newspaper?'#9e3330':k))
    if(!newspaper)mark('M-41 23H41V53H-41Z',null,'#9e3330',2)
   }else{
    const lines=newspaper?['Printing account','Paid by G. Blackwood','Name of sender','___________________']:['“I paid for the glass.','I should like it back.”']
    lines.forEach((s,j)=>text(s,0,-49+j*34,16))
   }
   rect(-114,0,228,2,'#aa774d66')
  }
 }else if(o.kind==='book'){
  const dx=10*sn
  ctx.scale(1,sy)
  rect(-98*Math.abs(cs)-Math.abs(dx),-142,196*Math.abs(cs)+2*Math.abs(dx),278,k)
  rect(-95*Math.abs(cs)-Math.abs(dx),-139,190*Math.abs(cs)+2*Math.abs(dx),271,milk)
  ctx.translate(dx,0);ctx.scale(Math.abs(cs),1)
  rect(-99,-127,198,271,'#602029');rect(-96,-125,192,264,'#a63226')
  rect(-94,-124,23,262,'#76212a')
  mark('M-68 135V-113H93M-49 -88H73M-47 95H30M-47 110H10',null,'#edad62',5)
  if(cs>0&&o.notes){
   rect(-86,-125,177,246,'#f7d99b')
   for(let j=0;j<12;j++)rect(-80,-82+16*j,161,1,'#9b644777')
   text('B L A C K W O O D',2,-98,12)
   o.notes.forEach((s,j)=>text(s,2,-69+j*16,12,'#392532'))
   mark('M66 121L91 95H66Z','#c79159')
  }
  for(let j=0;j<4;j++){const x=-66+j*44;ell(x,-117,7,6,k);mark('M'+x+' -116q-17 -48 4 -39l6 14',null,k,8);mark('M'+x+' -116q-17 -48 4 -39',null,gold,3)}
 }else if(o.kind==='pages'||o.kind==='music'){
  ctx.scale(Math.abs(cs),sy)
  for(let j=-1;j<=1;j++){
   ctx.rotate(.054*j);rect(-119+j*4,-138+j*3,236,288,k);rect(-117+j*4,-136+j*3,232,284,j===1?milk:'#d5ac72')
  }
  if(cs>0&&o.kind==='music'){
   text('Nocturne for the quay',0,-95,19);text('P I A N O    •    P R O O F',0,-72,10)
   for(let j=0;j<3;j++){
    for(let i=0;i<5;i++)rect(-88,-48+56*j+i*6,180,1,'#836041')
    mark('M-71 '+(-23+56*j)+'l30 -27 33 28 20 -27 43 27',null,'#aa5131',2)
   }
  }else if(cs>0){
   text('Estate expenses',0,-96,20)
   for(let i=0;i<10;i++)rect(-90,-80+19*i,184,1,'#be9061')
   rect(52,-80,1,171,'#be9061')
   for(let i=0;i<6;i++){text(['1 Jun','1 Jul','1 Aug','1 Sep','1 Oct','1 Nov'][i],-61,-61+i*19,13);text('Tuning',9,-61+i*19,13);text('£6',75,-61+i*19,13)}
   text('A. Finch',35,119,15)
  }
  mark('M-74 -128v27q0 10 9 8v-45q0 -17 -16 -3v25',null,k,3)
 }else if(o.kind==='ribbon'){
  ctx.scale(Math.abs(cs),sy)
  rect(-145,-42,290,86,k);rect(-141,-39,282,79,'#a63340')
  for(let x of [-71,71])rect(x-14,-38,28,78,metal)
  for(let y=-36;y<40;y+=4)rect(-139,y,279,1,'#32142c55')
  if(cs<0){rect(-119,-4,244,6,metal);ell(-116,0,12,15,gold,k);rect(105,-12,19,26,metal)}
 }else if(o.kind==='brass'){
  ctx.scale(cs,sy)
  mark('M-65 121V-127H-21V78H105V121Z',metal,k,4)
  mark('M-18 -52Q-8 52 89 75H-18Z','#87472d',gold,3)
  mark('M-51 -116V108H90M-50 60l19 -7M-52 67l14 -5',null,milk,2)
 }else if(o.kind==='paper'){
  ctx.scale(Math.max(.06,Math.abs(cs)),sy)
  if(o.open){
   const half=o.id.endsWith('Half')
   if(half&&o.id==='rightHalf')ctx.scale(-1,1)
   mark(half?'M-100 -114H0l3 60 -5 25 7 21 -8 59 3 64H-100Z':'M-100 -114H100V115H-100Z',milk,k,4)
   for(let j=0;j<6;j++)rect(-86,-71+18*j,half?68:164,3,'#97643d')
  }else{
   rect(-102,-60,208,130,k);rect(-100,-59,204,126,milk)
   if(cs>0){mark('M-99 -58L1 13L102 -58M-98 65L-28 -6M101 64L27 -6',null,'#945d35',3)
    ell(0,6,20,19,'#902439',k);text('B',0,12,18,milk);if(o.unsealed)mark('M-19 -1L-7 8L-1 4L6 11L19 14',null,k,3)}
   else text('For the porter',0,8,17)
  }
 }else if(o.kind==='pearls'){
  ctx.scale(1,sy);ctx.transform(cs,.08*sn,0,1,0,0)
  for(let j=0;j<27;j++)ell(93*Math.sin(j*tau/27),102*Math.cos(j*tau/27),11,12,milk,k)
  mark('M0 99L21 119L0 146L-21 119Z','#4a9994',gold,4)
 }else if(o.kind==='keys'){
  ctx.scale(cs,sy);ell(0,-62,54,55,null,metal,14)
  for(let j=-2;j<=2;j++){ctx.save();ctx.translate(j*20,-13);ctx.rotate(-j*.27);rect(-6,4,13,109,metal);rect(0,100,27,14,gold);ell(0,0,15,15,null,gold,7);ctx.restore()}
 }else{
  ctx.scale(Math.max(.12,Math.abs(cs)),sy)
  rect(-83,-89,166,185,metal);rect(-70,-78,140,161,'#864622')
  rect(-63,-72,126,148,o.kind==='window'?'#204767':'#723021')
  if(o.kind==='window'){rect(-3,-72,6,148,gold);rect(-63,1,126,6,gold)}
  else{text('B',0,18,48,milk);ell(0,0,41,58,null,gold)}
 }
 ctx.restore()
}
const lens=(()=>{
 const copied=id=>seen(id)?{...seen(id),name:seen(id).n,kind:'record'}:null
 function clockSeconds(){
  const [h,m,sec]=world.time().split(' ')[0].split(':').map(Number)
  return h*3600+m*60+(sec||0)
 }
 const titles={C:'BLACKWOOD   /   Admission copy',G:'WEST   /   Gallery return',P:'EAST   /   Pantry return',R:'BLACKWOOD   /   Cuff issue',T:'PIANOLA   /   Bell register',I:'THE GAZETTE   •   Proof',V:'CODICIL   /   G. Blackwood',A:'EXPENSES   /   A. Finch',B:'PAWNBROKER   /   Pledge',L:'PRIVATE   /   V. Blackwood',N:'RELIEF FUND   /   N. Pike'}
 const signatures={I:'I. Rios',A:'Ada Finch',B:'B. Vale',L:'Vera',N:'Nell Pike',V:'Gideon Blackwood',R:'N. Pike'}
 const halves=[['Please return my','watch to the library'],['before the guests','leave. It was my'],['father’s. He wound','it every night,'],['even when the','ship was in port.']]
 const message=halves.flat().join(' ')
 const transcript=(o,back)=>o.kind==='keepsake'?(back?['“I paid for the glass. I should like it back.”','Printing account. Paid by G. Blackwood. Name of sender __________','1916 · 1936'][o.variant]:['Blackwood crystal stemware. One replacement glass. Paid.','The Gazette, morning edition, 15 Nov 1936. The foreman named in the inquiry died in 1921.','Quay · 1916. Village · 1936.'][o.variant]):o.kind==='record'?(back?o.b:[o.t,o.val].filter(Boolean).join('\n')):o.id==='letter'&&!o.open?(back?'For the porter':'B'):back?'Blank reverse.':o.id==='leftHalf'?halves.map(([a])=>a+' …').join('\n'):o.id==='rightHalf'?halves.map(([,b])=>'… '+b).join('\n'):message
 function paperPlate(c,o,back){
  const torn=o.id==='leftHalf'||o.id==='rightHalf'
  const left=o.id==='leftHalf'
  const X=180,Y=216
  c.save()
  if(torn){
   const edge=new Path2D('M-2 -216L6 -171L-9 -144L-3 -83L8 -44L-6 -19L2 0L-2 34L8 67L-3 92L7 165L0 216L'+(left?-181:181)+' 216V-216Z')
   c.clip(edge)
  }
  c.fillStyle='#472319';c.fillRect(-X-3,-Y-3,366,438)
  const g=c.createLinearGradient(-180,-216,166,214);g.addColorStop(0,'#c38a48');g.addColorStop(.24,'#ffedbf');g.addColorStop(.57,'#f7dc9e');g.addColorStop(1,'#c79351')
  c.fillStyle=g;c.fillRect(-X,-Y,360,432)
  c.strokeStyle='#855226';c.lineWidth=1;c.strokeRect(-168,-204,336,408)
  if(back&&o.kind==='paper'){
   for(const y of [-72,72]){c.fillStyle='#68382229';c.fillRect(-179,y,358,3);c.fillStyle='#fff7d689';c.fillRect(-179,y-2,358,2)}
   c.restore();return
  }
  c.fillStyle='#703427';c.textAlign='center';c.font='bold 15px Georgia';c.fillText(titles[o.id]||'BLACKWOOD   •   Private',0,-174)
  c.fillRect(-147,-155,294,1)
  c.fillStyle='#412a24';c.font=(signatures[o.id]?'italic ':'')+'19px Georgia'
  let y=-119
  const write=s=>{c.fillText(s,0,y);y+=25}
  const words=transcript(o,back)
  if(o.kind==='paper'&&o.open){
   c.font='italic 16px Georgia'
   y=-82
   for(const [a,b] of halves){
    c.textAlign='right';c.fillText(a,-10,y);c.textAlign='left';c.fillText(b,10,y);y+=38
   }
   c.textAlign='center'
  }else for(const line of words.split('\n')){
   let str=''
   for(const word of line.split(' ')){
    if(c.measureText(str+' '+word).width>286){write(str);str=''}
    str+=(str?' ':'')+word
   }
   write(str);y+=3
  }
  c.fillStyle='#83382c';c.font='italic 21px Georgia';c.fillText(signatures[o.id]||'November 1936',0,169)
  c.fillStyle='#9f622d40';c.fillRect(-177,40,354,2);c.fillStyle='#fff3c36e';c.fillRect(-177,42,354,1)
  c.fillStyle='#e7ba73';c.fill(new Path2D('M149 216L180 182L149 181Z'))
  if(!back&&o.val&&'CGP'.includes(o.id)){
   c.save();c.translate(0,87);c.lineWidth=3;c.strokeStyle='#492547';c.fillStyle='#492547'
   if(o.id==='C')c.stroke(new Path2D(({Moth:'M0 16Q-53 6 -38 -25Q-16 -33 0 0Q21 -31 38 -24Q50 6 0 16M0 18V-7M-9 -14L0 -5L9 -14',Key:'M-19 -15A15 15 0 1 1 -20 11A15 15 0 1 1 -19 -15M-7 -2H36V14H29V4H18V11',Rose:'M0 0Q12 -10 13 1Q8 11 -4 8Q-23 -3 -2 -16Q21 -21 22 4Q16 32 -10 17Q-31 4 -21 -16Q4 -35 25 -11M-1 20L-5 41L11 28'})[o.val]))
   else{c.fillRect(-46,-17,92,35);c.fillStyle='#ffde9c';if(o.val==='Hole'){c.beginPath();c.arc(22,0,9,0,7);c.fill()}else c.fill(new Path2D('M11 -18L22 -3L33 -18Z'))}
   c.restore()
  }
  c.restore()
 }
 let unit=null,second=null,compare=null,active=null,preview=false,wasBack=false
 const snapshots=()=>Object.fromEntries(Object.entries(storeKV(key+'-drawings')||{}).filter(([,q])=>q.image))
 function design(){
  return {paper:paperPlate,transcript,seconds:()=>preview?38520:clockSeconds(),note:preview?'':storeKV(key+'-notes')||'',memo:preview?'':Object.values(snapshots()).slice(-6).map(a=>a.sketch+'  '+a.name).join('   ')}
 }
 function displaySketch(cv,q){const im=new Image();im.onload=()=>cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);im.src=q.image}
 function sketch(){
  const source=el('specimen')
  if(!s||!source||active.image)return
  const n=548,cv=document.createElement('canvas');cv.width=cv.height=n
  const c=cv.getContext('2d');c.drawImage(source,0,0,n,n)
  const im=c.getImageData(0,0,n,n),pix=im.data,B=new Float32Array(n*n)
  for(let i=0;i<B.length;i++)B[i]=pix[i*4]*.35+pix[i*4+1]*.48+pix[i*4+2]*.17
  for(let i=0;i<B.length;i++){
   const x=i%n,y=i/n|0,m=B[i],edge=Math.abs(B[i+1]-B[i-1]||0)+Math.abs(B[i+n]-B[i-n]||0)
   const h=m<58?0:Math.max(0,Math.min(1,(198-m)/135))
   const hatch=(x+y*.87+1.3*Math.sin(x*.043)+Math.random()*2)%6<1.6
   const shade=Math.min(189,edge*1.54+h*(hatch?84:22))+Math.random()*13
   pix[i*4]=246-shade;pix[i*4+1]=219-shade*.91;pix[i*4+2]=165-shade*.6
  }
  c.putImageData(im,0,0)
  const time=world.time(),id='p'+Date.now(),entries=snapshots()
  c.fillStyle='#523624';c.font='italic 17px Georgia';c.fillText(active.name,18,29);c.textAlign='right';c.fillText(time,n-18,n-18)
  entries[id]={name:active.name,index:id,sketch:time,image:cv.toDataURL('image/jpeg',.76)}
  storeKV(key+'-drawings',entries);if(!snapshots()[id])return toast('The browser has no more space for sketches.')
  journal.add('Sketch',time+' · '+active.name,s.i)
  houseSound.play('pen',.55)
  M.close();world.handNote();toast('Sketch filed in Notebook · Clues')
 }
 function frame(){
  if(!M.open||!M.querySelector?.('#specimen'))return
  const now=performance.now();unit?.tick(now);second?.tick(now)
 }
 function inventory(){
  const kit=Object.values(s.things||{}).filter(o=>o.owner===s.i)
  pop('Personal effects','<h2>'+roles[s.i][0]+'</h2><div class="stack">'+kit.map(o=>tile('lens:'+o.id,o.name,o.slot==='pocket'?'Inside pocket':o.slot==='worn'?'Worn or carried':'In hand','◇')).join('')+'</div>'+btn('notes','Notebook'))
 }
 function open(o,keep=false){
  if(!o)return
  preview=!!o.sample
  const same=active&&active.id&&active.id===o.id&&!active.image&&!o.image&&unit
  const old=same&&unit.options,continuing=same&&old&&active.revision!==o.revision
  if(!keep)compare=null
  if(!keep||!same){
   unit=o.image?null:turntable(o,design())
   if(continuing){
    Object.assign(unit.options,{q:old.q.clone(),x:old.x,y:old.y,zoom:old.zoom,openness:old.openness,lamp:old.lamp})
    unit.hinge(+!!o.open)
   }
  }
  active=structuredClone(o)
  const mine=!preview&&o.owner===s.i,held=o.slot==='hand'&&mine,doc=o.kind==='record'
  const opt=(act,title)=>btn('effect:'+act+':'+o.id,title,'small')
  let actions=''
  if(!preview&&!doc&&!o.sketch&&[1,3,5].includes(s.p)){
   const full=Object.values(s.things||{}).some(q=>q.owner===s.i&&q.slot==='hand')
   const home=startingProps()[o.id],where=s.places?.[s.i]
   if(o.kind==='paper'&&o.id==='letter'||o.id==='watch'||o.id==='jewelbox')actions+=opt('toggle',o.open?'Close':'Open')
   if(o.kind==='glass')actions+=opt('wipe','Wipe glass')
   if(o.kind==='wax')actions+=opt('wick',o.lit?'Blow out':'Light')
   if(o.id==='cart')actions+=opt('roll','Roll cart')
   if(o.slot==='pocket'&&(!full||o.id==='wear'+s.i))actions+=opt('show','Bring out')
   if(o.slot==='worn')actions+=opt('remove','Put away')
   if(held){
    if(o.kind==='glass'&&o.fill>0)actions+=opt('sip','Sip')+opt('spill','Spill')
    if(o.kind==='paper'&&o.open&&o.id==='letter')actions+=btn('rip','Tear letter','small')
    if(o.kind!=='glass')actions+=opt('hide','Pocket')
    actions+=opt('drop','Set down')
    if(home?.r===s.room&&(!where||Math.abs(where[0]-home.x)<272&&Math.abs(where[1]-home.y)<600)&&(o.id!=='letter'||s.things.drawer?.open))actions+=opt('return','Put back')
    for(const j of world.neighbours())if(!Object.values(s.things||{}).some(q=>q.owner===j&&q.slot==='hand'))actions+=btn('giveItem:'+j+':'+o.id,'Give to '+names[j],'small')
   }else if(!full&&o.owner===null&&['glass','paper','watch'].includes(o.kind))actions+=opt('take','Carry')
  }
  const k=(cmd,name,ico='')=>btn(cmd,name,'small',ico)
  if(preview&&o.id==='letter')actions+=k('sampleFold',o.open?'Close':'Open')
  if(preview&&o.id==='glass')actions+=k('supper:0','Watch Inez')+k('sampleFill',o.fill?'Empty':'Refill')+k('sampleWipe',o.prints?'Wipe':'Restore marks')
  if(preview&&['watch','jewelbox'].includes(o.id))actions+=k('leaf','Lid')
  if(o.kind==='book')actions+=k('leaf','Cover')+k('pageTurn','Turn page')
  const text=doc||o.kind==='paper'||o.kind==='keepsake'
  if(!preview&&doc&&s.p>=3&&s.p<=6&&!(o.id in s.pins))actions+=btn('pin:'+o.id,'Pin both sides publicly','small primary')
  const controls=o.image?'':k('revolve','Rotate')+k('roll:-1','↶')+k('roll:1','↷')+k('enlarge:-1','−')+k('enlarge:1','+')+k('pan','Pan')+k('magnify','Loupe')+k('relight','Light')+k('reset','Reset')+k('zen','Hide')
  const title=preview?'Object study':o.image?'Field sketch   /   '+o.sketch:doc?'Exhibit '+o.id+'   /   '+rooms[o.r]:mine?'Personal effects':rooms[s.room]
  pop(title,'<section class="study"><h2>'+esc(o.name)+'</h2><div class="still"><canvas id="specimen" width="900" height="900" aria-label="'+esc(o.name)+'"></canvas>'+
   (compare?'<canvas width="900" height="900" id="secondObject" aria-label="'+esc(compare.name)+'"></canvas>':'')+'</div>'+
   '<div class="lensTools">'+controls+'</div>'+
   '<p class="dim">'+(compare?esc(o.name)+' &nbsp; / &nbsp; '+esc(compare.name):o.image?'Drawn from one angle.':'Drag to turn · Pinch or scroll to zoom · Double tap for detail')+'</p>'+
   (text?'<details><summary>Transcription</summary><p style="white-space:pre-wrap">'+esc(transcript(o,false))+'</p></details>':'')+
   '<div class="actions">'+(text?k('reverse','Turn over'):'')+actions+
   (preview?k('samples','More objects'):k('match',compare?'View one':'Compare')+(o.image?'':k('sketchNow','Sketch','quill')))+k('close',preview?'Return':mine||o.image||doc?'Close':'Leave in place')+'</div></section>')
  const cv=el('specimen')
  if(unit)unit.bind(cv);else displaySketch(cv,o)
  second=null
  if(compare){
   const other=el('secondObject')
   if(compare.image)displaySketch(other,compare)
   else{second=turntable(compare,design());second.bind(other)}
  }
  frame()
 }
 function action(cmd,x){
  if(cmd==='studyModel'){const pick=startingProps()[x||'glass'];if(pick)open({...pick,sample:true});return true}
  if(cmd==='samples'){
   const q=startingProps()
   pop('At the illustration desk','<h2>Object study</h2><p>Turn the models freely. The study does not change your case.</p><div class="modelList">'+['glass','watch','wick','bottle','letter','cart','jewelbox','wear0','wear1','wear2','wear3','wear4','wear5'].map(id=>btn('studyModel:'+id,q[id].name,'small')).join('')+'</div>')
   return true
  }
  if(cmd==='sketch'){open(snapshots()[x]);return true}
  if(cmd==='effects'){inventory();return true}
  if(cmd==='lens'){if(s.things[x])observe(s.things[x]);open(s.things[x]);return true}
  if(!active)return false
  if(preview&&['sampleFold','sampleFill','sampleWipe'].includes(cmd)){
   const patch=cmd==='sampleFold'?{open:!active.open,unsealed:true}:cmd==='sampleFill'?{fill:active.fill?0:57}:active.prints?{lip:null,prints:0}:{lip:lipColor[1],prints:1}
   open({...active,...patch,revision:active.revision+1});return true
  }
  if(cmd==='sketchNow'){sketch();return true}
  if(['roll','angle','enlarge','pan','revolve','reverse','relight','magnify','reset','zen','leaf','pageTurn'].includes(cmd)&&M.querySelector?.('#specimen')){
   if(['leaf','pageTurn','reverse'].includes(cmd))houseSound.play('paper',.46)
   unit?.set(cmd,x);return true
  }
  if(cmd==='rip'){pop('Ivory envelope','<p>Tear the note in two? The pieces will stay separate.</p>'+btn('effect:tear:letter','Tear')+btn('lens:letter','Keep intact'));return true}
  if(cmd==='match'){
   if(compare)compare=null
   else{
    const list=Object.values(snapshots()).concat(s.docs.map(d=>copied(d.id))).filter(q=>q&&(q.index||q.id)!==(active.index||active.id))
    pop('Compare with a personal copy',btn('matchBack','Back')+(list.length?'<div class="stack">'+list.map(q=>tile('paired:'+(q.index||q.id),q.name,q.sketch||'Notebook','◇')).join('')+'</div>':'<p>Make a sketch of another object first.</p>'))
    return true
   }
  }else if(cmd==='paired')compare=snapshots()[x]||copied(x)
  else if(cmd!=='matchBack')return false
  open(active,true);return true
 }
 function observe(o){
  if(o)journal.add('Observation',world.time()+' · '+(o.owner===s.i?'Carried':rooms[s.room])+' · '+o.name,s.i)
 }
 return {sketches:()=>Object.values(snapshots()).map(o=>tile('sketch:'+o.index,o.name,o.sketch,'◇')).join(''),action,observe,open,active:()=>active,copied,repaint:frame,frame}
})()
