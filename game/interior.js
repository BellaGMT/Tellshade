 const interiors=planHouse()
 function material(r,x,y){
  const q=interiors[r],p=q.rug
  if(p&&y>=p[0][1]&&y<=p[2][1]){
   const t=(y-p[0][1])/(p[2][1]-p[0][1])
   if(x>=lerp(p[0][0],p[3][0],t)&&x<=lerp(p[1][0],p[2][0],t))return 'carpet'
  }
  return q.base
 }
 const perspective=y=>cl(.20+.80*(y-interiors[s.room].horizon)/(712-interiors[s.room].horizon),.41,1.28)
 const {inside,free,project,clearPath,route,personalLane}=floorRoutes(interiors,()=>s.room,()=>players.values(),()=>hero,(a,b)=>separation(a,b))
 function waypoint(a,target){
  if(a===target||a===hero&&keysActive){a.path=null;return target}
  if(!a.path||a.tx!==target.x||a.ty!==target.y){
   a.detour=0;a.checkPoint=null;a.bypass=null
   a.tx=target.x;a.ty=target.y
   a.path=route(a,project(a.tx,a.ty))
  }
  if(a===hero&&dest&&(!a.checkPoint||now-a.checkPoint.at>.55)){
   const q=a.checkPoint
   if(q&&Math.hypot(a.x-q.x,(a.y-q.y)*2)<27){
    const other=route(a,a.path.at(-1),true)
    if(other){a.path=other;a.detour=now+3.5;a.bypass=null}
    else for(const u of players.values())if(u!==hero&&!s.humans.includes(u.i)&&Math.hypot(a.x-u.x,(a.y-u.y)*2)<145){
     const step=roomFor(u,u.x,u.y+(u.y>735?-78:78))
     if(clearPath(u,step))u.yieldAt={...step,until:now+2}
    }
   }
   a.checkPoint={at:now,x:a.x,y:a.y}
  }
  while(a.path.length>1&&clearPath(a,a.path[1])&&(!(a.detour>now)||personalLane(a,a.path[1])))a.path.shift()
  if(!clearPath(a,a.path[0]))a.path=route(a,a.path.at(-1))
  return a.path[0]
 }
 function shadow(x,y,w,h,opacity){
  c.save();c.translate(x,y);c.scale(w,h)
  let g=c.createRadialGradient(0,0,0,0,0,1)
  g.addColorStop(0,'rgba(12,6,14,'+opacity+')');g.addColorStop(.56,'rgba(14,7,15,'+opacity*.56+')');g.addColorStop(1,'rgba(11,5,12,0)')
  box(-1,-1,2,2,g);c.restore()
 }
 function bake(r){
  const ctx=c;plate=D.createElement('canvas');plate.width=W;plate.height=H;c=plate.getContext('2d')
  const im=load(r)
  box(0,0,W,H,'#201822')
  if(im.naturalWidth)c.drawImage(im,0,0,W,H)
  box(0,0,W,H,grad(0,900,'#07182d52','#1b0b1721'))
  box(0,0,W,174,grad(0,174,'#06111c91','#0a101c00'))
  box(0,790,W,110,grad(790,900,'#070f1c00','#07111d82'))
  const contacts=[[],[[897,577,438,28],[183,584,158,22]],
   [[945,633,171,15],[580,632,50,10],[1196,633,50,10]],[[945,573,530,12]],
   [[641,447,186,21],[1410,436,171,21]],[[902,619,349,24],[175,693,104,17]],
   [[468,570,221,18],[1263,562,189,15]]]
  for(let p of contacts[r]||[])shadow(...p,.58)
  c=ctx
 }
 function setDress(r,t){
  if(!plate)bake(r)
  c.drawImage(plate,0,0)
  const q=interiors[r]
  let near=0,pan=0
  for(const [x,y,w,h,base] of q.windows){
   let dx=x+w/2-hero.x,d=Math.hypot(Math.max(0,Math.abs(dx)-w*.38),(base-hero.y)*1.42)
   let value=Math.exp(-(d*d)/86400)
   if(value>near){near=value;pan=cl(dx/460,-.62,.62)}
   c.save();c.beginPath();c.rect(x,y,w,h);c.clip()
   for(let i=0;i<w*.165;i++){
    let v=(i*57+t*(268+39*(i%5)))%(h+45)-27,u=x+(i*93.31)%(w+25)-v*.088
    line('M'+u+' '+(y+v)+'l-2 13','#cbecff50',1.2)
   }
   c.restore()
  }
  practicals(r);houseSound.location(r,s.things?.['pane'+r]?.open?Math.min(1,near+.54):near,pan)
  for(let [x,y] of q.lamps)glow(x,y,198,'#ff9f33'+Math.round(45+Math.sin(t*6+y)*7+Math.sin(t*3)*7).toString(16))
  if(r===3&&s.p>=3){
   c.save();c.translate(1547,286);c.rotate(.055*Math.sin(t*2.3))
   line('M0 6V27H7V22M0 18H5','#cb9b50',3);oval(0,2,6,6,'#dcb655');oval(0,2,3,3,'#402418');c.restore()
  }
  for(let i=0;i<43;i++)oval((i*76.81+17*Math.sin(t*.4+i))%1800,156+(i*31.93+14*Math.cos(t*.48+i))%385,1.32,1.32,'#ffdb8951')
  const [x,y,w]=visibleCart(q.prop)
  shadow(x+(x-900)*.039,y-15,w*1.61,48,.74)
  shadow(x,y-16,w*1.11,27,.54)
 }
 // Freestanding pieces are painted between actors at the depth of the
 // front legs. Tops recede toward the room's centre of projection.
 function furnishing([x,y,w,kind]){
  const ink='#1b1018',brass='#be803e',gold='#f6c56d',wood='#532615'
  const bench=kind==='velvet',books=kind==='books',top=bench?-(benches[s.room]?.rail||70):-113,skew=(900-x)*.052
  c.save();c.translate(x,y)
  for(const back of [1,0]){
   let offset=skew*back,Y=-back*39
   c.save();c.translate(offset,Y);c.scale(1-.067*back,1)
   for(let j of [-1,1]){
    let u=j*(w-17)
    shadow(u,0,26,6,.89)
    c.save();c.translate(u,0)
    path('M-5 -5L-8 -19L-5 -24L-10 '+top+'H10L5 -24L8 -19L5 -5Z',wood,ink,3)
    line('M-3 -10L-5 '+(top+4),brass,2)
    for(let v of [-6,-24,top+20]){oval(0,v,9,4,brass,ink,1.8);line('M-5 '+(v-1)+'h5',gold,1.5)}
    if(!books&&!bench)oval(0,-3,7,7,'#513123',ink,2.5)
    c.restore()
   }
   if(back&&!bench){
    path('M-'+w+' 0h'+2*w+'l'+(-skew+8)+' 40h-'+(2*w+16)+'Z',wood,ink)
    box(-w-skew-8,38,w*2+16,9,ink)
    line('M'+(-w-skew-8)+' 40h'+(2*w+16),brass,3)
   }
   c.restore()
  }
  c.translate(0,top)
  let left=-w*.94+skew,right=w*.94+skew
  path('M-'+w+' 0L'+left+' -38H'+right+'L'+w+' 0Z',grad(-39,0,'#743916','#bc6531'),ink,4)
  path('M-'+w+' 0H'+w+'l-3 16H'+(-w+3)+'Z',grad(0,16,'#763416','#2e1516'),ink)
  for(let y of [2,12])line('M'+(-w+3)+' '+y+'h'+(2*w-6),brass,y===2?3:1.4)
  if(bench){
   path('M-'+w+' -10Q-'+(w+4)+' -31 '+left+' -56Q'+left+' -63 '+(left+25)+' -63H'+(right-20)+'Q'+right+' -63 '+w+' -25V-8Q'+w+' 1 '+(w-10)+' 1H'+(10-w)+'Q-'+w+' 1 -'+w+' -10Z',grad(-65,0,'#b13137','#430f23'),ink,4)
   for(let j=0;j<7;j++){
    let u=(j/7*2-1)*(w-9)
    line('M'+u+' -7q2 -20 8 -24l'+skew+' -30','#4b0e1b',2)
    if(j)oval(u+skew*.5+6,-40,4,2,'#371320')
   }
   line('M'+(8-w)+' -6H'+(w-9),brass,1.6)
   line('M'+(8-w)+' -24Q0 -29 '+(w-10)+' -24','#e8704a',2.2)
   line('M'+(left+8)+' -59H'+(right-10),gold,1.6)
   cushionContact(x,y)
  }else if(books){
   for(let [j,u,shade] of [[0,-20,'#62242a'],[1,-13,'#192f32'],[2,-24,'#773921']]){
    c.save();c.translate(u,-12-18*j)
    path('M-43 -16L-21 -33H57L41 -16Z',shade,ink,2)
    path('M-40 0Q-53 -8 -42 -16H41V0Z',shade,ink,3)
    box(41,-15,3,14,'#f0c87f')
    for(let a of [-35,-30,27,32])box(a,-14,2,13,brass)
    line('M-16 -8H14',brass,2)
    c.restore()
   }
   oval(51,-11,25,6,brass,ink,2)
   path('M43 -14L49 -23V-59H54V-23L64 -14Z',brass,ink,2)
   box(46,-96,11,39,'#e9bb80');oval(51,-99,3,6,'#ffdb81');glow(51,-96,74,'#ffb65450')
  }else{
   if(kind==='wine'){
    for(let j of [-1,1]){
     c.save();c.translate(j*24-37,-17+j*6)
     path('M-14 0V-45Q-14 -54 -5 -58V-85H5V-58Q14 -51 14 -45V0Z',j<0?'#1b3325':'#371826',ink,3)
     box(-13,-37,26,22,'#c38956');box(-7,-86,14,10,brass);line('M-8 -47V-7','#f7d493a1',2);c.restore()
    }
   }else{
    for(let j=0;j<5;j++)oval(-43,-15-6*j,44,8,'#d9b889','#4d3024',2)
   }
   c.save();c.translate(51,-13)
   path('M-26 -17L-49 -47Q-34 -51 -19 -39M17 -36Q52 -56 35 -22L20 -13',null,brass,7)
   path('M-24 -6Q-36 -27 -16 -44H16Q34 -28 22 -6Q0 3 -24 -6Z',grad(-42,0,'#f2c683','#916245'),ink,3)
   oval(0,-44,20,5,brass,ink,2);oval(0,-51,6,5,gold,ink,2)
   line('M-17 -33Q-23 -26 -19 -21','#ffdf90',4);c.restore()
   line('M'+(5-w)+' -1v-11H'+(w-5)+'v11',ink,5)
   line('M'+(5-w)+' -1v-11H'+(w-5)+'v11',gold,2)
  }
  c.restore()
 }
 function layers(r){
  const {mask,prop}=interiors[r],items=[]
  if(mask)items.push({y:mask[0],paint(){
   c.save();c.clip(new Path2D(mask[1]));c.drawImage(plate,0,0);c.restore()
  }})
  items.push({y:r===1?580:r===5?661:interiors[r].rear,paint:()=>paintObjects(r)})
  items.push({y:prop[1],paint:()=>furnishing(visibleCart(prop))})
  return floorProps(r,items)
 }
 const spots=[[],
 [['roses',180,360],['R',237,496],['glass',1000,439],['V',1171,471],['fire',1650,456]],
 [['landscape',664,287],['B',570,422],['bench',335,635],['G',925,516],['window',253,255]],
 [['fruit',105,281],['N',343,300],['pot',612,249],['P',1150,412],['keys',1540,253]],
 [['T',673,350],['piano',572,274],['window',926,241],['L',1406,384],['lamp',1546,240]],
 [['cabinet',148,455],['letters',800,433],['A',921,488],['diagram',1090,417],['phone',1160,458]],
 [['chair',368,444],['I',624,236],['window',915,270],['C',1325,438],['bell',1196,407],['door',1768,339]],
 [['canvas',1607,178],['window',1158,322]],
 [['window',900,332]],
 [['window',709,204]]]

 spots[4].push(['curtain',1191,258])
 spots[5].push(['drawer',691,495])
 for(const r of [2,4,8,9]){let [x,y]=interiors[r].prop;spots[r].push(['seat',x,y-60])}
 function approach(x,y){
  const q=interiors[s.room]
  let floor=q.rear+20
  for(const [l,t,r,b] of q.walls)if(x>=l&&x<=r&&t<550)floor=Math.max(floor,b+16)
  return project(x,floor)
 }
 // Both rigs report the heel's actual screen-plane position and clearance.
 // Latch each shoe in flight so a planted foot cannot retrigger a sample.
 function sole(side,dx,dy,lift){
  const a=this,f=a.h/heights[a.i],k=side===1?1:0
  const foot=a.soles[k]
  foot.x=a.x+dx*f;foot.y=a.y+dy*f;foot.lift=lift
  const inSwing=(a.phase/pi+(side<0?1:0))%2>1
  if(inSwing&&lift>3.4&&a.walk>.19){
   foot.air=true
   foot.power=Math.max(foot.power,a.walk)
  }
  if(!foot.air||lift>.65)return
  foot.air=false
  const force=cl(.22+foot.power*.42+a.walk*.36,.25,1)
  foot.power=0
  if(now-a.lastImpact<.24||M.open)return
  a.lastImpact=now
  const distance=Math.hypot(foot.x-hero.x,1.85*(foot.y-hero.y))
  const gain=a===hero?.51:.168/(1+(distance/438)**2)
  if(a.i===5&&!seenKit(5).hidden&&side===1)houseSound.play('keys',gain*.49,(a.x-hero.x)/860)
  houseSound.foot(a.i,side,material(s.room,foot.x,foot.y),gain,(foot.x-hero.x)/818,force)
 }
 // Paint the rig once into a transparent layer. Reuse that frame for the
 // reflection and light projection, keeping them attached to moving feet.
 // A seated actor and a standing visitor need different raster scales.
 // Retain one transparent surface per scale instead of reallocating twice per frame.
 const actorSheets=new Map()
 let reflection,mirror
 function actorLayer(a,r,density){
  const q=interiors[r],size=perspective(a.y)
  const z=hero.service?2.4:a.seating?2.25:density>1.15?1.65:1
  let sheet=actorSheets.get(z)
  if(!sheet){
   sheet=D.createElement('canvas');sheet.width=Math.round(440*z);sheet.height=Math.ceil(626*z)
   actorSheets.set(z,sheet)
  }
  const ink=sheet.getContext('2d')
  if(!reflection){
   reflection=D.createElement('canvas');reflection.width=148;reflection.height=222
   mirror=reflection.getContext('2d')
  }
  const f=a.h/heights[a.i],u=220*z,h=585*z,w=u*2
  // Isolate each full character. A failed solve must never leave a clip,
  // partial drawing or corrupt parent transform on the next actor's sheet.
  for(let attempt=0;attempt<2;attempt++){
   ink.setTransform(1,0,0,1,0,0)
   ink.clearRect(0,0,sheet.width,sheet.height)
   ink.save()
   try{
    ink.lineJoin=ink.lineCap='round'
    ink.setTransform(f*z,0,0,f*z,u,h)
    if(a.i)ensemble.render(ink,a,now)
    else worldInez(ink,now,a.mood,a.talk,a.gaze,a.down||.05,a)
    ink.restore()
    break
   }catch(error){
    sheet.width=sheet.width // discard even nested saves on an interrupted draw
    if(attempt||!(error instanceof RigFault))throw error
    console.warn('Rebuilding character rig',a.i,error)
    a.joints=null;a.expression=null
    if(!a.i)worldInez=makeInez()
   }
  }
  let shade=0,heat=0
  for(const [x,y] of q.lamps){
   const dx=(a.x-x)/309,dy=(a.y-y)/571
   const intensity=1/(1+dx*dx+dy*dy)
   heat+=intensity;shade+=intensity*dx
  }
  const drift=cl(shade/(heat+.12),-1.3,1.3)
  const rim=ink.createLinearGradient(0,0,w,0)
  const warmth=cl(heat*.1,.035,.175)
  const edge=v=>{
   const mix=cl(.5+.94*v,0,1)
   return 'rgba('+lerp(9,255,mix)+','+lerp(28,165,mix)+','+lerp(62,59,mix)+','+lerp(.135,warmth,mix)+')'
  }
  rim.addColorStop(0,edge(drift))
  rim.addColorStop(.5,'rgba(16,17,30,.03)')
  rim.addColorStop(1,edge(-drift))
  ink.setTransform(1,0,0,1,0,0)
  ink.globalCompositeOperation='source-atop'
  ink.fillStyle=rim;ink.fillRect(0,0,w,ink.canvas.height)
  ink.globalCompositeOperation='source-over'
  mirror.clearRect(0,0,148,222)
  mirror.drawImage(sheet,0,0,w,h,0,0,148,222)
  mirror.globalCompositeOperation='destination-in'
  const fade=mirror.createLinearGradient(0,222,0,0)
  fade.addColorStop(0,'#000');fade.addColorStop(.49,'#0004');fade.addColorStop(.82,'#0000')
  mirror.fillStyle=fade;mirror.fillRect(0,0,148,222)
  mirror.globalCompositeOperation='source-over'
  c.save()
  c.translate(a.x,a.y)
  if(q.base!=='carpet'){
   c.save()
   if(q.rug){
    c.beginPath();c.rect(-270,-10,540,550)
    for(const [i,[x,y]] of q.rug.entries())c[i?'lineTo':'moveTo'](x-a.x,y-a.y)
    c.closePath();c.clip('evenodd')
   }
   c.globalAlpha=q.base==='marble'?.265:q.base==='tile'?.061:.122
   c.scale(1,-.74)
   c.drawImage(reflection,-220,-585,440,585)
   c.restore()
  }
  mirror.globalCompositeOperation='source-in'
  mirror.fillStyle='#0a0710';mirror.fillRect(0,0,148,222)
  mirror.globalCompositeOperation='source-over'
  c.save()
  c.transform(1,0,-drift*.49,-.22,0,0)
  c.globalAlpha=.31
  c.drawImage(reflection,-220,-585,440,585)
  c.restore()
  shadow(drift*22*size,7*size,110*size,22*size,.46)
  for(let foot of a.soles){
   shadow(foot.x-a.x,foot.y-a.y+1,38*size,8*size,.68/(1+foot.lift*.19))
  }
  c.drawImage(sheet,0,0,w,h+41*z,-220,-585,440,626)
  c.restore()
 }
