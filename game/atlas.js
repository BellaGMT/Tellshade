 // The map owns only this seat's observations. The sealed register is
 // available separately, after the verdict.
 const positions=[null,[34.7,51.3,31.2,41],[7,9,28.5,38],[69.7,9,25.4,38],[4.1,51.3,28.7,41],[68,51.3,27.9,41],[37.4,9,30,38],[6,22,28,54],[37,22,26,54],[66,22,28,54]]
 const mapFloor=r=>r>=7?1:0
 const artwork=n=>offline?backgrounds[n]:n+'.jpg'
 const atlasOpen=()=>M.open&&!!M.querySelector?.('.atlas')
 let recollections={},memoryKey='',wasVisible=new Set(),lastMemory=0
 let plotted=0,level=0,factor=1,chosen=0,portrait=-1,planClock=0,historyAt=0,replaying=false,lastTick=0,priorCard='',mapAnim=0
 function when(p,ms){
  let [h,m]=hours[p].split(' ')[0].split(':').map(Number)
  const dt=Math.min([0,299,59,359,179,479,239,179,0][p],Math.max(0,Math.floor(ms/1000)))
  const v=h*3600+m*60+dt
  return Math.floor(v/3600)+':'+String(Math.floor(v/60)%60).padStart(2,'0')+':'+String(v%60).padStart(2,'0')+(p===8?' AM':' PM')
 }
 function memory(){
  if(key!==memoryKey){memoryKey=key;recollections=storeKV(key+'-sight')||{};wasVisible.clear()}
 }
 function inSight(a,framed=false){
  if(!a||a.outSince||passing||!hero||s.p===2||a.x<45||a.x>1755||!screen)return false
  if(a===hero)return true
  const px=screen.x0+a.x*screen.scale,py=screen.y0+(a.y-a.h*.71)*screen.scale
  if(px<0||px>screen.w||py<0||py>screen.h)return false
  const dx=a.x-hero.x,dy=(a.y-hero.y)*1.84,d=Math.hypot(dx,dy)
  if(d>1180||!framed&&d>310&&(dx*Math.sin(hero.rot)+dy*Math.cos(hero.rot))<-.39*d)return false
  // Sight is cast at eye height. Low tables and stools hide legs only.
  for(const u of players.values()){
   if(u===hero||u===a||u.y<=a.y||u.y>=hero.y)continue
   if(Math.abs(u.x-a.x)<u.h*.104&&u.y-u.h<a.y-a.h*.75)return false
  }
  return true
 }
 function rememberAt(i,r,x,y,what){
  memory()
  recollections[i]={i,r,x,y,what,kit:r===s.room?seenKit(i):{hidden:true},p:s.p,ms:Math.max(0,clockAge()*1000)}
 }
 function observe(){
  if(passing)return
  memory()
  const seenNow=new Set()
  if(s.p===2||!hero)return
  rememberAt(hero.i,s.room,hero.x,hero.y,'')
  if(now-arrival<.49)return
  for(const a of players.values())if(a===hero||inSight(a))seenNow.add(a.i)
  for(const i of seenNow){
   const a=players.get(i)
   const pair=speech&&seenNow.has(speech.i)&&seenNow.has(speech.partner)
   const other=pair?(speech.i===i?speech.partner:speech.partner===i?speech.i:null):null
   const last=recollections[i],recent=last?.r===s.room&&last.p===s.p?last.exchange:null
   const exchange=other!==null?{with:other,ms:clockAge()*1000}:recent
   const what=other!==null?(speech.i===i?'Speaking with ':'Listening to ')+names[other]+'.':
    speech?.i===i?'Speaking.':exchange?'Spoke with '+names[exchange.with]+' at '+when(s.p,exchange.ms)+'.':
    a.walk>.44?'Walking through the room.':a.sit>.8?'Seated by the bench.':''
   rememberAt(i,s.room,a.x,a.y,what)
   if(exchange)recollections[i].exchange=exchange
  }
  if([...wasVisible].some(i=>!seenNow.has(i))||now-lastMemory>.8){
   storeKV(key+'-sight',recollections);lastMemory=now
  }
  wasVisible=seenNow
 }
 function pathTo(r){
  const q=[[s.room]],visited=new Set([s.room])
  while(q.length){
   const path=q.shift(),v=path.at(-1)
   if(v===r)return path
   for(const j of walkLinks(v,s.pass))if(!visited.has(j)){visited.add(j);q.push(path.concat(j))}
  }
  return []
 }
 function planGate(r,to){
  return ({26:[36.5,31],36:[69,31],24:[18,49],35:[82,49],14:[33,76],15:[67,76],78:[36,52],89:[64,52],
   27:r===2?[33,20]:[10,45],59:r===5?[93,62]:[90,51],47:r===4?[22,64]:[22,32]})[doorKey(r,to)]
 }
 function crossingPin(q){
  const t=q.beat/q.steps
  const anchor=r=>mapPoint(r,...gate(r,r===q.from?q.r:q.from))
  const first=t<.5,r=first?q.from:q.r
  const p=anchor(r),v=planGate(r,first?q.r:q.from)
  return {r,point:p.map((x,i)=>lerp(x,v[i],first?t*2:2-t*2))}
 }
 function mapPoint(r,x=900,y=620){
  const [l,t,w,h]=positions[r]
  return [l+w*(.08+.84*cl(x/W,0,1)),t+h*(.18+.49*cl((y-interiors[r].rear)/(824-interiors[r].rear),0,1))]
 }
 function historicalProps(){
  return replayDress(s.end.ledger,historyAt)
 }
 function drawHead(id,i){
  const cv=el(id);if(!cv?.getContext)return
  const pen=cv.getContext('2d');pen.save();pen.scale(cv.width/400,cv.width/400);pen.translate(0,41)
  face(pen,i,1.6,0,false,0,.02,s.end?.ledger?gear(i,historicalProps()):recollections[i]?.kit);pen.restore()
 }
 function replayLocations(){
  const all={}
  for(const [p,ms,i,r,x,y,what] of (s.end?.ledger||[]).slice(0,historyAt+1))all[i]={i,r,x,y,p,ms,what}
  return all
 }
 function mapRoom(){
  memory()
  control.clear();keysActive=false
  if(cut)skipCut()
  const replay=s.p===8
  if(replay&&!s.end?.ledger?.length)return toast('Movement history is unavailable for this older game.')
  if(!replay&&hero&&s.p!==2)rememberAt(hero.i,s.room,hero.x,hero.y,'')
  level=mapFloor(s.room);factor=1;portrait=-1;chosen=s.room;priorCard='';historyAt=0;replaying=false
  if(replay){level=0;chosen=1;historyAt=Math.max(0,s.end.ledger?.findLastIndex(a=>a[0]===1&&a[1]===0)??0)}
  M.classList.add('mapOpen')
  M.innerHTML='<section class="atlas"><header class="planHead"><div><h2>Blackwood Manor</h2>'+meta(replay?'The house register':s.p===2?'The incident · no visibility':local?'Personal observations':'Private observations')+'</div><div class="planFloors">'+btn('plan:floor:0','Ground floor')+btn('plan:floor:1','Upper floor')+'</div><time id="planTime"></time>'+btn('close','<span class="vis">Close map</span>','small','close')+'</header><div class="mapBody"><div class="chart" id="chart"><div class="atlasPaper" id="paperMap"></div></div><aside id="mapCard"></aside></div><div class="planFoot">'+(replay?btn('plan:play','Play')+'<input type="range" id="scrub" aria-label="Replay movements" min="0" max="'+Math.max(0,(s.end.ledger?.length||1)-1)+'" value="'+historyAt+'"><span id="stamp"></span>':'<div class="keyPlan"><b>●</b> You　 ◉ In sight　 ◌ Last seen</div>')+'<div>'+btn('plan:out','−','small')+btn('plan:center','Locate','small')+btn('plan:in','+','small')+'</div></div></section>'
  if(!M.open)M.showModal()
  mapBase();mapUpdate(true)
  const box=el('chart')
  let drag
  box.onpointerdown=e=>{drag=[e.clientX,e.clientY,box.scrollLeft,box.scrollTop]}
  box.onpointermove=e=>{
   if(!drag||factor===1||!e.buttons)return
   if(Math.abs(drag[0]-e.clientX)+Math.abs(drag[1]-e.clientY)>6){box.setPointerCapture?.(e.pointerId);box.scrollLeft=drag[2]+drag[0]-e.clientX;box.scrollTop=drag[3]+drag[1]-e.clientY}
  }
  box.onpointerup=box.onpointercancel=()=>drag=null
  box.onwheel=e=>{if(e.ctrlKey||e.metaKey){e.preventDefault();scaleMap(e.deltaY>0?-.25:.25)}}
  if(replay)el('scrub').oninput=e=>{replaying=false;seekHistory(+e.target.value)}
 }
 function scaleMap(delta){
  const box=el('chart'),prior=factor
  factor=cl(factor+delta,1,2.8)
  const x=(box.scrollLeft+box.clientWidth/2)*factor/prior,y=(box.scrollTop+box.clientHeight/2)*factor/prior
  mapBase();box.scrollLeft=x-box.clientWidth/2;box.scrollTop=y-box.clientHeight/2
 }
 function mapBase(){
  const chart=el('chart'),paper=el('paperMap'),aspect=level?2:1.75
  plotted=s.room
  const natural=Math.min(chart.clientWidth,chart.clientHeight*aspect)
  paper.style.width=natural*factor+'px'
  chart.querySelectorAll?.('.planBand').forEach(e=>e.remove())
  if(factor===1&&chart.clientHeight-natural/aspect>93){
   const gap=(chart.clientHeight-natural/aspect)/4-14
   const note=level?'West stair &nbsp; · &nbsp; Glass corridor &nbsp; · &nbsp; East stair':'West wing &nbsp; · &nbsp; North passage &nbsp; · &nbsp; East wing'
   chart.insertAdjacentHTML('beforeend','<div class="planBand" style="top:'+gap+'px">'+note+'</div><div class="planBand" style="bottom:'+gap+'px">Select a room or a portrait</div>')
  }
  paper.style.aspectRatio=aspect
  paper.style.backgroundImage='url('+artwork(10+level)+')'
  M.querySelectorAll?.('.planFloors button').forEach((b,i)=>b.classList.toggle('on',level===i))
  let html=''
  const route=s.p!==8?pathTo(chosen):[],line=[]
  for(let j=0;j<route.length;j++){
   const r=route[j]
   if(level!==mapFloor(r))continue
   let xy=j===0&&hero?mapPoint(r,hero.x,hero.y):mapPoint(r)
   line.push(xy.join(','))
   const link=planGate(r,route[j+1])
   if(link)line.push(link.join(','))
  }
  if(line.length>1)html+='<svg class="planLine" viewBox="0 0 100 100" preserveAspectRatio="none"><polyline fill="none" stroke="#ffe287" stroke-width=".54" stroke-dasharray="1.15 .85" points="'+line.join(' ')+'"/></svg>'
  for(const r of level?[7,8,9]:[2,6,3,4,1,5]){
   const [x,y,w,h]=positions[r]
   html+='<button class="roomHit '+(s.room===r&&s.p!==8?'here ':'')+(r===chosen?'chosen':'')+'" style="left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%" data-k="plan:room:'+r+'"><span>'+rooms[r]+'</span></button>'
  }
  for(const [r,x,y] of level?[[2,10,45],[5,90,51]]:[[7,33,20],[9,93,62]]){
   html+='<button class="stairPin" style="left:'+x+'%;top:'+y+'%" data-k="plan:stair:'+r+'" aria-label="Stairs to '+rooms[r]+'">'+(level?'↙':'↗')+'</button>'
  }
  if(s.pass)html+='<button class="stairPin" style="left:22%;top:'+(level?32:64)+'%" data-k="plan:stair:'+(level?4:7)+'">◇</button>'
  for(let i of range)html+='<button hidden class="pinFace" id="pin'+i+'" data-k="plan:guest:'+i+'"><canvas width="180" height="180" id="mask'+i+'"></canvas><small></small></button>'
  paper.innerHTML=html
  for(let i of range)drawHead('mask'+i,i)
  priorCard='';mapUpdate(true)
 }
 function seekHistory(n){
  historyAt=n
  const row=s.end.ledger?.[n];if(!row)return
  chosen=row[3];portrait=row[2]
  if(level!==mapFloor(chosen)){level=mapFloor(chosen);mapBase()}
  mapUpdate(true)
 }
 function mapUpdate(force=false){
  if(!atlasOpen()||!force&&performance.now()-planClock<60)return
  planClock=performance.now()
  if(plotted!==s.room){chosen=s.room;portrait=-1;level=mapFloor(s.room);mapBase();return}
  const replay=s.p===8,log=s.end?.ledger||[],data=replay?replayLocations():recollections
  if(replay){
   el('scrub').value=historyAt
   el('stamp').textContent=(historyAt+1)+' / '+log.length
   const play=M.querySelector('[data-k="plan:play"]');if(play)play.textContent=replaying?'Pause':'Play'
   if(replaying&&planClock-lastTick>390){
    lastTick=planClock
    if(historyAt<log.length-1){seekHistory(historyAt+1);return}
    replaying=false
   }
  }
  const clock=replay&&log.length?when(log[historyAt][0],log[historyAt][1]):when(s.p,clockAge()*1000)
  el('planTime').textContent=clock
  const pos=!replay&&passing?.active?crossingPin(passing):null
  if(pos&&level!==mapFloor(pos.r)&&chosen===s.room&&portrait<0){
   level=mapFloor(pos.r);mapBase();return
  }
  const used=[]
  for(const i of [s.i,...range.filter(j=>j!==s.i)]){
   const pin=el('pin'+i),a=data[i]
   const moving=i===s.i&&pos
   pin.hidden=!a||level!==mapFloor(moving?pos.r:a.r);if(pin.hidden)continue
   const live=replay||i===s.i||wasVisible.has(i)&&s.p!==2&&a.r===s.room
   let [x,y]=moving?pos.point:mapPoint(a.r,a.x,a.y)
   const [l,t,w,h]=positions[a.r]
   for(let n=0;n<30&&used.some(p=>Math.hypot((p[0]-x)*1.8,p[1]-y)<9);n++){
    x=l+w*(.16+.226*(n%4));y=t+h*(.2+.26*(Math.floor(n/4)%3))
   }
   used.push([x,y])
   pin.style.left=x+'%';pin.style.top=y+'%'
   pin.className='pinFace '+(i===s.i?'me ':live?'':'faded ')+(portrait===i?'focused':'')
   pin.querySelector('small').textContent=i===s.i?'You':live?names[i]:when(a.p,a.ms).slice(0,5)
   pin.title=roles[i][0]+' · '+(replay?rooms[a.r]:live?'In view':'Last seen '+when(a.p,a.ms))
  }
  const info=data[portrait],r=info?.r||chosen,live=info&&(replay||portrait===s.i||wasVisible.has(portrait)&&s.p!==2&&info.r===s.room)
  const signature=[!!pos,portrait,r,live,info?.what,live?'':info?.ms,replay?historyAt:s.room,s.p].join('|')
  if(priorCard===signature)return
  priorCard=signature
  const here=r===s.room
  const id=info?portrait:here&&!replay?s.i:-1
  const label=info?roles[id][0]:rooms[r],sub=info?roles[id][1]:mapFloor(r)?'Upper floor':'Ground floor'
  const travelling=pos&&(portrait===s.i||here&&portrait<0)
  const heading=travelling?passageName(passing.from,passing.r):info?replay?'Recorded at '+when(info.p,info.ms):live?(portrait===s.i?'Your location':'In sight'):(info.p===s.p&&clockAge()-info.ms/1000<26?'Just seen at ':'Last seen at ')+when(info.p,info.ms):replay?'House register':here?'Your location':'Route'
  const detailText=travelling?rooms[passing.from]+' → '+rooms[passing.r]:info?rooms[r]+(replay?' · '+parts[info.p]+(info.p===2||log[historyAt]?.[7]&&portrait===log[historyAt][2]?' · '+info.what:''):info.what?' · '+info.what:''):replay?(range.filter(i=>data[i]?.r===r).map(i=>names[i]).join(', ')||'No one recorded here.'):pathTo(r).map(v=>rooms[v]).join(' → ')
  const claims=Object.entries(s.social?.reports||{}).filter(([n,v])=>!replay&&+n!==s.i&&(+n===portrait||portrait<0&&v.room===r)).map(([n,v])=>names[v.by]+' reported seeing '+names[n]+' in the '+rooms[v.room].toLowerCase()+'.')
  el('mapCard').innerHTML='<div class="planPrint">'+(id>=0?'<canvas width="400" height="400" id="cameo"></canvas>':'<img alt="" src="'+artwork(r)+'">')+'</div><div class="cardText"><h3>'+label+'</h3>'+meta(sub)+'<p><strong>'+heading+'</strong><br>'+esc(detailText)+(claims.length?'<br><i>'+esc(claims.join(' '))+'</i>':'')+'</p></div><div class="cardTools">'+
   (replay?btn('history:open','View room','small')+'<div class="replayList">'+range.map(i=>btn('plan:guest:'+i,names[i]+' · '+(rooms[data[i]?.r]||'—'),'small plain')).join('')+'</div>':
   pos?btn('close','Watch the walk','primary'):s.p===2?note('Last observations only. The lights are out.'):
   (here?(info&&!live?btn('plan:go:'+r,'Walk to last sighting','primary'):btn('close','Return to room','primary')):btn('plan:go:'+r,'Walk to '+rooms[r],'primary'))+btn('plan:note:'+r,'✎  Add a note','plain'))+'</div>'
  if(id>=0)drawHead('cameo',id)
 }
 function planAction(x,n){
  if(s.p===8&&['floor','room','guest','stair','center'].includes(x))replaying=false
  if(x==='floor'){level=n;factor=1;chosen=n?8:1;portrait=-1;mapBase()}
  if(x==='room'||x==='stair'){chosen=n;portrait=-1;level=mapFloor(n);mapBase()}
  if(x==='guest'){
   const a=(s.p===8?replayLocations():recollections)[n]
   if(!a)return
   chosen=a.r;portrait=n;level=mapFloor(chosen);mapBase()
  }
  if(x==='go'){const point=portrait>=0?recollections[portrait]:null;M.close();if(!visible())returnFloor();startTrip(n,point)}
  if(x==='note'){
   const text=el('mapCard').querySelector('h3').textContent
   const msg=when(s.p,clockAge()*1000)+' · '+text+' · '+rooms[n]
   M.classList.remove('mapOpen')
   pop('Private notebook','<h3>'+esc(msg)+'</h3><textarea id="mapNote" maxlength="520" placeholder="What did you notice?"></textarea>'+btn('plan:save:'+n,'Save note','primary'))
   el('mapNote').dataset.context=msg
  }
  if(x==='save'){
   const e=el('mapNote');if(!e.value.trim())return
   journal.add('Field note',e.dataset.context+' — '+e.value.trim(),s.i,'',s.p,n);mapRoom()
  }
  if(x==='center'){const r=s.p===8?replayLocations()[s.i]?.r||1:s.room;level=mapFloor(r);factor=1;portrait=s.i;chosen=r;mapBase()}
  if(x==='in'||x==='out')scaleMap(x==='in'?.4:-.4)
  if(x==='play'&&s.end?.ledger?.length){if(historyAt>=s.end.ledger.length-1)seekHistory(0);replaying=!replaying;lastTick=performance.now();mapUpdate(true)}
 }
 window.addEventListener?.('resize',()=>{if(atlasOpen())mapBase()})
