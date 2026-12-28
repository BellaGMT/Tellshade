// An entry records a perception. There is deliberately no lookup into the sealed ledger.
const screenplay=(()=>{
 const accents=['#ffca69','#ff9d9e','#9fdbcf','#cbd997','#c2b7f6','#edb98b','#edcf8d','#ccccc1']
 const speaker=i=>i===6?'Gideon':names[i]||'Unknown voice'
 let filters={},target=-1,owner='',lastRead=-1,pending=null,portraits=new Map(),bookmark=false
 const rows=()=>journal.entries()
 const textOf=r=>[r.action,r.line].filter(Boolean).join(' ')
 const storyClock=(p,ms)=>{
  const [h,m]=hours[p].split(' ')[0].split(':').map(Number)
  const n=h*3600+m*60+Math.min([0,299,59,359,179,479,239,179,0][p],Math.max(0,Math.floor(ms/1000)))
  return Math.floor(n/3600)+':'+String(Math.floor(n/60)%60).padStart(2,'0')+':'+String(n%60).padStart(2,'0')+(p===8?' AM':' PM')
 }
 function revise(item,text){item.line=text;item.text=textOf(item);journal.save()}
 function record(by,line='',action='',extra={}){
  if(!s||s.p<0||(!line&&!action))return
  const stage=extra.stage??s.p,room=extra.room??s.room
  if(owner!==key){filters={};owner=key;portraits.clear();target=-1;pending=null;bookmark=false}
  const at=extra.at??Math.max(0,world.elapsed())
  const clock=storyClock(stage,at),log=rows()
  const sig=extra.tag||['heard',stage,room,by,clock,line,action].join('|')
  if(log.some(e=>e.sig===sig))return
  const kind=extra.event?'Event':extra.channel||(!line?'Action':by<0?'Overheard':'Conversation')
  const rec={sig,script:true,stage,room,clock,by,kind,action,line,code:'',to:extra.to??-1,event:!!extra.event,voice:extra.voice,at}
  if(extra.kit||s&&by===s.i)rec.seen=memoryOf(by,extra.kit||gear(by))
  rec.text=textOf(rec)
  log.push(rec);journal.save()
  const panel=M.open&&el('scriptBody')
  if(panel&&M.querySelector?.('#scriptBody')){
   const follow=panel.scrollHeight-panel.clientHeight-panel.scrollTop<16
   list(follow)
  }
  return rec
 }
 function ingest(v){
  for(const [i,f] of v.feed.entries()){
   if(f.from===-1||f.performed)continue
   const privateLine=f.to!==-1
   if(privateLine&&f.to!==v.i&&f.from!==v.i)continue
   const action=f.action||/^(Shared “|Pinned “|Signed the )/.test(f.t)
   const known=v.humans.includes(f.from),tag='f-'+(f.uid??[f.p,f.from,f.t,f.to].join('/'))
   record(f.from,action?'':f.t,action?f.t:'',{stage:f.p,room:privateLine?(f.room||v.room):known&&![4,6].includes(f.p)?0:1,at:f.ms||0,tag,to:f.to,channel:privateLine?'Private':action?'Published':known?'Message':'Statement',voice:!known&&!action?f.from:undefined})
  }
  if(v.p===2)record(-1,'','The mansion falls into darkness',{event:true,tag:'lights-out',at:0})
  if(v.p===3)record(-1,'','Two bells sound in the library',{event:true,tag:'bells',at:0})
 }
 function act(row,a){
  if(!row||row.by!==a.i||row.action||!possible(a.i,a.performed,a.gear))return
  row.motion=a.performed;row.action=moves[a.performed][1]
  row.seen=memoryOf(a.i,a.gear);row.text=textOf(row);journal.save()
 }
 function notice(a,visible,spoken,t){
  if(!visible||!spoken||a.i!==spoken.i||spoken.logged||!spoken.entry)return
  const item=spoken.entry
  if(!spoken.known||!item.seen){
   spoken.known=true;item.by=a.i;item.seen=memoryOf(a.i,a.gear);journal.save()
  }
  if(t-spoken.at<.12||t-spoken.at>3)return
  act(item,a);spoken.logged=!!item.action
 }
 function gideon(c,t,raise,speak){
  const a={i:6,gaze:-.25,rot:-.08,walk:0,phase:0,mood:0,spin:0,glass:hostGlass(),toast:Math.max(0,raise),speaking:speak,talk:speak}
  a.gear={held:a.glass}
  c.save();c.translate(209,5);c.scale(.92,.92);c.translate(-200,0);ensemble.render(c,a,t,true);c.restore()
  return a
 }
 function miniature(row){
  const index=rows().indexOf(row),id=row.by
  return '<canvas class="speakerPic" data-portrait="'+index+'" width="144" height="144" aria-hidden="true"></canvas>'
 }
 function paint(){
  for(let cv of D.querySelectorAll('.speakerPic')){
   const r=rows()[+cv.dataset.portrait];if(!r)continue
   const i=r.by,c=cv.getContext('2d')
   const stamp=i+'-'+JSON.stringify(r.seen||null)
   if(portraits.get(stamp)===cv)continue
   c.save();c.clearRect(0,0,144,144)
   if(portraits.has(stamp)){c.drawImage(portraits.get(stamp),0,0);c.restore();continue}
   c.scale(.36,.36)
   if(i<0){
    c.fillStyle='#152128';c.fill(new Path2D('M-20 411Q6 302 135 270L113 200Q60 25 204 24Q319 15 314 143L335 186L308 191L275 273L462 415Z'))
    c.fillStyle='#ffde99';c.font='italic 155px Georgia';c.fillText('?',168,214)
   }else if(i===6)gideon(c,.9,-1,false)
   else{c.translate(0,47);if(!r.seen){c.beginPath();c.rect(0,-47,400,278);c.clip()}face(c,i,1.3,0,false,0,0,r.seen||{hidden:true,held:null})}
   c.restore();portraits.set(stamp,cv)
  }
 }
 function entry(r,short=false){
  const i=rows().indexOf(r),c=accents[r.by]||accents[7],marked=journal.selected(i)
  const details='<time>'+r.clock+' · '+esc(rooms[r.room]||'House')+'</time>'
  if(r.event)return '<section class="cueLine" id="cue'+i+'"><i>— '+esc(r.action)+' —</i>'+details+'</section>'
  const who=r.kind==='Private'?' · private'+(r.to>=0?' to '+esc(names[r.to]):''):r.kind==='Message'?' · message':''
  return '<section class="scriptLine" id="cue'+i+'" style="--accent:'+c+'">'+miniature(r)+'<div class="wordsOnPage"><div class="byline"><b>'+esc(speaker(r.by))+'</b><small>'+who+'</small>'+details+'</div>'+
   (r.action?'<i>'+esc(r.action)+'</i>':'')+(r.line?'<p>“'+esc(r.line)+'”</p>':'')+
   (!short?'<div class="lineOps">'+(r.voice!==undefined?btn('listenLine:'+i,'Replay','plain small','sound'):'')+btn('bookmark:'+i,r.star?'Saved':'Bookmark','plain small'+(r.star?' active':''))+btn('marginal:'+i,r.note?'Edit note':'Note','plain small')+btn('pairLine:'+i,marked?'Selected':'Compare','plain small'+(marked?' active':''))+btn('atLine:'+i,'Notebook','plain small')+'</div>'+
   (r.note?'<div class="marginal">'+esc(r.note)+'</div>':''):'')+'</div></section>'
 }
 function filter(r){
  return r.script&&(target<0||r.to===target&&r.by===s.i||r.by===target&&r.to===s.i)&&(!bookmark||r.star)&&(!filters.person||r.by===+filters.person)&&(!filters.place||r.room===+filters.place)&&(!filters.act||r.stage===+filters.act)&&(!filters.minute||r.clock.slice(0,-6)===filters.minute)
 }
 function select(id,title,entries){
  return '<select aria-label="'+title+'" data-filter="'+id+'"><option value="">'+title+'</option>'+entries.map(([k,v])=>'<option value="'+k+'" '+(String(k)===filters[id]?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select>'
 }
 function list(latest=true){
  const view=el('scriptBody');if(!view)return
  const n=view.scrollTop
  view.innerHTML=rows().filter(filter).map(r=>entry(r)).join('')||'<p class="emptyLog">No entries here yet.</p>'
  paint();view.scrollTop=latest?view.scrollHeight:n
 }
 function show(j=-1,retain=false){
  if(!retain){target=j;filters={};bookmark=false}
  lastNotice=s.feed.length
  const all=rows().filter(r=>r.script)
  const unique=(k,fn)=>Array.from(new Set(all.map(k))).map(x=>[x,fn(x)])
  const canSend=[1,3,4,5,6].includes(s.p)&&s.humans.length>1
  pop(j<0?'Blackwood Manor   /   '+parts[s.p]:'Correspondence   /   '+names[j],'<div class="transcript"><h2>'+(j<0?'Conversation log':'Private messages')+'</h2><div class="logFilter">'+
   select('person','Speaker',Array.from(new Set(all.filter(r=>!r.event).map(r=>r.by))).map(i=>[i,speaker(i)]))+select('place','Room',unique(r=>r.room,x=>rooms[x]||'House'))+
   select('act','Scene',unique(r=>r.stage,x=>parts[x]))+select('minute','Time',unique(r=>r.clock.slice(0,-6),x=>x))+
   btn('stars',bookmark?'Show all':'Bookmarks','small plain')+'</div><div id="scriptBody" tabindex="0"></div>'+
   '<div class="lineFoot">'+btn('page:Timeline','Timeline','small plain')+btn('page:Compare','Compare selected','small')+'</div>'+
   (canSend?'<details><summary>'+(j<0?'Address the table':'Write privately')+'</summary><textarea id="text" maxlength="260"></textarea>'+btn('send:'+j,'Send','small primary')+'</details>':'')+'</div>')
  for(const el of M.querySelectorAll?.('[data-filter]')||[])el.onchange=()=>{filters[el.dataset.filter]=el.value;list(false);const b=document.getElementById('scriptBody');b.scrollTop=0}
  list()
 }
 function cue(cmd,x){
  if(cmd==='stars'){bookmark=!bookmark;show(target,true);return true}
  if(cmd==='logReturn'){show(target,true);el('cue'+x)?.scrollIntoView?.({block:'center'});return true}
  const i=+x,r=rows()[i]
  if(!r?.script)return false
  if(cmd==='bookmark'){r.star=!r.star;journal.save();list(false)}
  else if(cmd==='listenLine'&&r.voice!==undefined){
   if(!sound){houseSound.toggle();houseSound.activate()}
   houseSound.say(r.voice,r.line,r.by<0?.56:1,r.by<0?{filter:1650,echo:.09}:{})
  }else if(cmd==='marginal'){
   pop('Private margin',entry(r,true)+'<label for="scriptNote">Personal note</label><textarea id="scriptNote" maxlength="600">'+esc(r.note||'')+'</textarea><div class="actions">'+btn('saveLine:'+i,'Save note','small primary')+btn('logReturn:'+i,'Cancel','plain small')+'</div>')
   paint();el('scriptNote').focus()
  }else if(cmd==='saveLine'){r.note=el('scriptNote').value.trim();journal.save();cue('logReturn',x)}
  else if(cmd==='pairLine'){journal.toggle(i);if(journal.pairReady())journal.show('Compare');else{list(false);if(journal.selected(i))toast("Select another statement to compare.")}}
  else if(cmd==='atLine'){journal.jump(i)}
  else return false
  return true
 }
 function toastScene(){
  const line=toastLine
  if(s.room!==1||rows().some(r=>r.sig==='gideon'))return false
  pending={time:performance.now(),key,waiting:true}
  houseSound.say(6,line)
  pending.entry=record(6,line,'',{tag:'gideon',voice:6})
  return true
 }
 function frame(ms){
  if(!pending&&el('hostToast')?.getContext&&s?.p===1&&s.room===1&&page==='playing'&&tab==='hear')pending={time:ms,key}
  if(!pending)return
  const cv=el('hostToast')
  if(!cv||s?.p!==1||s.room!==1||tab!=='hear'||pending.key!==key){pending=null;return}
  if(pending.waiting){pending.time=ms;pending.waiting=houseSound.waiting()}
  const c=cv.getContext('2d'),t=(ms-pending.time)*.001
  c.resetTransform();c.clearRect(0,0,640,400)
  if(M.open||D.hidden)return
  const witnessed=(a,k)=>{
   if(k==='toast'){act(pending.entry,a);return}
   if(t>=12||!pending.entry)return
   const kit=k==='silver'?{...a.gear,held:{kind:'silver',id:'supper-silver',owner:5,slot:'hand'}}:a.gear
   if(possible(a.i,k,kit))record(a.i,'',moves[k][1],{tag:'supper-'+k,kit,room:1})
  }
  if(t>=4&&t<12&&(t<8?[5]:[1,4]).some(i=>i!==s.i&&!s.near?.includes(i))){c.translate(120,0);gideon(c,t,0,false);return}
  if(t<12)tableTake(c,pending.cast??=[],t,s.things,witnessed,houseSound.performing(6)&&houseSound.lips())
  else{c.translate(120,0);gideon(c,t*.4,0,false)}
 }
 return {revise,act,record,ingest,show,entry,paint,notice,cue,toastScene,frame,feed:()=>rows().filter(x=>x.script).slice(-4).map(q=>entry(q,true)).join('')}
})()
