// The Casting Room operates on the existing articulated actors, outside the save.
const casting=(()=>{
 const v=voiceDesk,C=v.cast,V=v.voices,common=v.lines.common
 const bios=['Curious, quick-witted · warm and bright','Poised, guarded · measured and dry','Precise, easily flustered · light and quick','Disciplined, commanding · deep and measured','Playful, charming · smooth, melodic phrasing','Observant, direct · warm, practical delivery','Calculated, theatrical · a rich, unhurried voice']
 const jobs=['Journalist','Heiress','Accountant','General','Pianist','Housekeeper','Host']
 const keys=['conversation','joy','laughter','sarcasm','suspicion','fear','nervous laughter','anger','panic','grief','whisper','shout','desperation','disbelief','relief','exhaustion','tension','concealment']
 const labels=['Conversation','Happiness','Amusement','Sarcasm','Suspicion','Fear','Anxiety','Anger','Panic','Grief','Whisper','Shout','Desperation','Disbelief','Relief','Exhaustion','Romantic tension','Restraint']
 const special=[
 {0:"That's strange. I could have sworn this drawer was locked earlier.",4:"Interesting. That's almost exactly what you told me the first time.",5:"Wait... Did you hear that? Someone's in here."},
 {0:"Miss Rios, has anyone ever told you that curiosity can be terribly inconvenient?",7:"How dare you suggest that I had anything to do with this!",9:"Father? Please... Say something."},
 {6:"I was only checking the accounts. I didn't think anyone would mind.",8:"No, no, no... Those figures were different yesterday. I'm certain of it!"},
 {0:"Nobody leaves this room until we've established what happened.",4:"You have made a rather serious mistake, Miss Rios."},
 {0:"A beautiful evening, wouldn't you say? Well, apart from the murder.",17:"I was at the piano. Ask anyone. They could all hear me playing."},
 {0:"I've worked in this house long enough to know when something isn't right.",11:"Help! Somebody, please! Mr. Blackwood isn't breathing!"},
 {0:"I invited each of you because I trust your discretion.",17:"You would be surprised how much I know about the people sitting at this table."}]
 const prepared={1:['They ran my story on the front page!','He remembered the roses. How lovely.','It balances! To the very penny.','A fine shot. Splendid!','They want an encore!','There, a proper rise at last.','All seven of us at one table. Excellent.'],
 3:['A locked room. How original.','How very public spirited of you.','By all means, let us misplace another thousand.','Brilliant. Shall we invite the press as well?','How kind. A piano with only six dead keys.','Shall I polish the rain too, sir?','What an impressive display of loyalty.'],
 6:['My pen... I just had it.','Surely he cannot have read it all?','A moment. I must count again.','Has anyone secured the garden door?','I usually know the next note.','Where have I put that second key?','Is my solicitor here yet?'],
 8:['Open it! He is still inside!','Father! Somebody do something!','No, wait, I made a mistake!','Back! Get back from that door!','The curtains! They are catching fire!','Quickly! Fetch the doctor!','Where is she? Find her!'],
 13:['You sold it? For a shilling?','You told my father?','A second set of books?','You expect me to believe that?','You never heard the piano?','You ate the lot?','My own signature? Impossible.'],
 14:['Oh, thank goodness. The plate survived.','You came back after all.','There it is. On the other side.','All present. Good.','Only the wind. Thank heaven.','There now. He is breathing.','At last. A little peace.'],
 15:['One more question, then I am done.','It has been a very long night.','I cannot read another column.','I have been awake since dawn.','My hands have given up.','Let the silver wait till morning.','No more visitors tonight.'],
 16:['I had hoped you might ask me to stay.','I kept the last dance for you.','Was that note meant for me?','I still have your letters. Every one.','I wrote this one for you.','I saved you a place by the fire.','I remember that dress. And that evening.'],
 17:['That part stays off the record.','It changes nothing. Pass the salt.','Everything is quite in order.','I shall make my report in the morning.','Of course. Another waltz.','I will see to it, miss.','Let us leave it there.']}
 function script(i,n){return n<0?common:special[i][n]||prepared[n]?.[i]||takes[i][[1,1,7,1,2,5,1,4,6,8,3,6,6,2,1,1,1,0][n]]}
 const booth=new Image();booth.src='booth.jpg'
 const names=C.map(x=>x.characterName),first=i=>names[i].split(' ')[0]
 const get=k=>storeKV('studio-'+k),put=(k,d)=>storeKV('studio-'+k,d)
 let fav=get('stars')||[],short=get('short')||[],notes=get('notes')||{},history=get('history')||[],prev=get('prev')||{},stats=get('stats')||[]
 const star=id=>fav.includes(id)?'★':'☆'
 const B=(action,label,cl='',title='',off=false)=>'<button type="button" class="'+cl+'" data-do="'+action+'" '+(title?'title="'+esc(title)+'" aria-label="'+esc(title)+'"':'')+(off?' disabled':'')+'>'+label+'</button>'
 const opt=(id,name,val)=>'<option value="'+esc(id)+'" '+(id==val?'selected':'')+'>'+esc(name)+'</option>'
 let active=false,mode=0,i=0,draft,text=common,emotion=-1,filter='all',gender='',query='',mix=false,drawer='',scene=0,pair=[],side=0,blind=false,random=-1,guess=-1
 let status='',performing=null,actors=[],sequence=0,pause=false,work=false,playing=false,clock=0,last=0,stageLine='',lastLine='',pendingScene=false
 const picked=()=>mode===2?C[random]:mode===1?pair[side]:draft
 function reset(){draft={...C[i]};pair=[{...draft},{...draft,voiceId:V.find(q=>q.id!==draft.voiceId&&q.gender===v.byID(draft.voiceId).gender).id}];pair[1].speed=v.sampleSpeed(pair[1].voiceId);side=0;blind=false}
 function setLine(s){text=s;const box=el('scriptText');if(box)box.value=text}
 function msg(s){status=s;if(el('studioStatus'))el('studioStatus').textContent=s}
 function stop(){
  sequence++;v.cancel();performing?.audio.stop();performing=null;work=playing=pause=pendingScene=false;stageLine='';lastLine=''
  msg('');transport()
 }
 function leave(){if(!active)return;stop();active=false;actors=[];M.classList.remove('studio');houseSound.dimmer(false)}
 let launch=null,installTicket=0
 function proceed(){
  storeKV('voiceChoiceMade',true)
  if(!launch)return
  const action=launch;launch=null;M.close();doIt(action)
 }
 function setup(next=null){
  launch=next
  leave()
  pop('Voice setup','<h2>Bring Blackwood Manor to life</h2><p>Generate each character’s dialogue on this device, including replies to your questions. The optional Kokoro pack uses '+v.size+' of storage. No subscription or account required.</p><p id="setupState">'+esc(v.status||(v.enabled?'Local voices selected':storeKV('voiceMode')==='subtitles'?'Subtitles selected':'Recorded cast selected'))+'</p><progress id="installMeter" max="1" value="'+v.progress+'"></progress><div class="actions">'+B('install','Install / retry','primary')+B('subtitles','Continue with subtitles')+B('archive','Recorded cast')+B('offlineLines','Save recordings offline')+'</div><p>The recorded cast plays without installing a model. Install local speech for unscripted replies and changed voices.</p><label>Dialogue volume <input type="range" id="voiceVol" min="0" max="1" step=".05" value="'+(storeKV('dialogueLevel')??1)+'"></label><label>Public preview cache <select id="takeLimit">'+[8,24,48].map(x=>opt(x,x+' clips',storeKV('takeLimit')||24)).join('')+'</select></label><label><input type="checkbox" id="gpu" '+(storeKV('voiceGPU')?'checked':'')+'> Try WebGPU on this device (experimental)</label><div class="actions">'+B('clear','Clear previews')+B('remove','Remove pack')+'<details><summary>Developer settings</summary>'+B('room','The Casting Room')+'</details>'+btn('close','Back')+'</div>')
 }
 async function install(){
  if(offline||location.protocol==='file:'){msg('Use the hosted game or local server to install voices.');if(el('setupState'))el('setupState').textContent=status;return}
  const ticket=++installTicket
  try{await v.install();if(ticket!==installTicket)return;v.use(true);msg('Local voices ready · '+v.backend.toUpperCase());if(el('setupState')&&M.open){el('setupState').textContent=status;proceed()}}catch{msg('Could not install. Check storage and connection, then retry.')}
 }
 D.addEventListener('voice-progress',({detail})=>{
  if(el('setupState'))el('setupState').textContent=detail
  if(el('installMeter'))el('installMeter').value=v.progress
  if(el('studioPack'))el('studioPack').textContent=detail
  if(work)msg(v.ready?'Generating on device…':detail)
 })
 function open(){
  houseSound.stopSpeech();houseSound.dimmer(true)
  M.classList.add('studio');M.style.width='';M.style.maxWidth=''
  if(!M.open)M.showModal()
  active=true;mode=0;actors=C.map((_,j)=>dressActor(j));emotion=-1;text=common;filter='all';mix=false;drawer='';reset();render()
 }
 const blinded=()=>mode===2&&guess===-1||mode===1&&blind
 const glyph='<svg viewBox="0 0 44 49" fill="none" stroke="currentColor" stroke-width="2"><rect x="13" y="3" width="18" height="29" rx="9"/><path d="M7 20v4a15 15 0 0030 0v-4M22 39v7M12 46h20M13 12h18M13 17h18M13 22h18"/></svg>'
 function render(){
  if(!active)return
  let hide=blinded()
  M.innerHTML='<div class="studioBody '+(drawer?'open-'+drawer:'')+'"><div class="mast">'+B('exit','‹ <span>Manor</span>','exit','Return to manor')+'<div class="marque">'+glyph+'<div><small>T E L L S H A D E</small>The Casting Room</div></div><nav>'+['Audition','Compare','Who Said That?','Scenes'].map((x,k)=>B('tab:'+k,x,mode===k?'on':'')).join('')+'</nav>'+B('manage','Cast sheet ↗','sheet')+'</div>'+
   '<div class="console"><aside class="company">'+(hide?'<h3>Blind audition</h3><p>Listen for pace, vowels and the spaces between words.</p>':company())+'</aside>'+
   '<section class="booth"><div class="mobilebar">'+B('drawer:cast','Cast')+B('drawer:voices','Voices & mixer')+'</div><div class="live"><canvas width="1080" height="610" id="boothArt"></canvas><span class="studioFlag">STUDIO &nbsp; A</span><span id="air">STANDBY</span><div id="performer"></div></div>'+
   '<div class="deck"><canvas width="920" height="74" id="signal"></canvas><div id="transport"></div></div><div class="copy">'+copyBlock()+'</div><div class="feedback" role="status" id="studioStatus">'+esc(status)+'</div></section>'+
   '<aside class="shelf" id="shelf"></aside></div><div class="sill">'+B('voiceset','◉ &nbsp; <span id="studioPack">'+esc(v.status||(v.enabled?'Local speech enabled':'Voice setup · '+v.size))+'</span>')+'<span>BLACKWOOD &nbsp; • &nbsp; 1936</span>'+B('old','Archive · previous cast ↗')+'</div></div>'
  for(const canvas of M.querySelectorAll('[data-head]')){
   const c=canvas.getContext('2d'),j=+canvas.dataset.head
   c.scale(.31,.31);c.translate(3,36);face(c,j,1,0,false,.24,0,costume(j,startingProps()))
  }
  shelf();transport();M.scrollTop=0
  if(mode===3)for(const [j,t] of sceneList())v.preload(C[j],t,deliveryLibrary.get(j,t).name)
  else if(mode===1)pair.forEach(p=>v.preload(p,text))
  else if(mode===0)v.preload(draft,text)
 }
 function company(){
  return '<h3>Cast <small>0'+C.length+'</small></h3><div class="people">'+C.map((p,j)=>B('actor:'+j,'<canvas width="126" height="126" data-head="'+j+'"></canvas><span><b>'+names[j]+'</b><small>'+jobs[j]+' · '+v.byID(p.voiceId).name+(p.locked?' ◆':'')+'</small></span>',i===j?'chosen':'')).join('')+'</div><div class="bio"><small>DIRECTION &nbsp; / &nbsp; '+deliveryLibrary.cast[i].age+'</small><p>'+bios[i]+'</p>'+deliveryLibrary.cast[i].accent+'<br>'+deliveryLibrary.cast[i].signature+'.</div>'
 }
 function transport(){
  if(!el('transport'))return
  const normal=mode===0
  el('air').textContent=playing&&!pause?'●  ON AIR':work?'LOADING':pause?'PAUSED':'STANDBY'
  el('air').classList.toggle('hot',playing&&!pause)
  el('transport').innerHTML=(normal?B('back','❮','','Previous voice'):'')+
  B('replay','↻','','Replay')+B('play',work?'Generating…':playing&&!pause?'Ⅱ　Pause':pause?'▶　Resume':mode===3?'▶　Play scene':'▶　Play','go','',work)+B('stop','■','','Stop')+
  (normal?B('next','❯','','Next voice')+B('random','⤨','','Random voice'):'')
  el('performer').innerHTML=blinded()?'<strong>Listening test</strong>':mode===3?'<b>'+esc(stageLine||'Ensemble rehearsal')+'</b>':'<strong>'+names[i]+'</strong><span>'+esc(v.byID(picked()?.voiceId||draft.voiceId).name)+' &nbsp; • &nbsp; '+(picked()?.voiceId||draft.voiceId)+'</span>'
 }
 function compareButtons(){return '<div class="ab">'+pair.map((p,j)=>B('side:'+j,(j?'B':'A')+(blind?'':' · '+v.byID(p.voiceId).name),side===j?'go':'')).join('')+B('blind',blind?'Reveal':'Blind A/B')+'</div>'}
 function copyBlock(){
  if(mode===2)return '<small>WHO SAID THAT? &nbsp; / &nbsp; '+stats.filter(s=>s[0]===s[1]).length+' CORRECT IN '+stats.length+'</small><p>'+common+'</p><div class="choices">'+names.map((x,j)=>B('guess:'+j,x,guess>=0&&random===j?'go':'','',guess>=0)).join('')+'</div>'+B('round','Another voice →')
  if(mode===3)return '<label>Scene <select id="session">'+Object.keys(v.lines.scenes).map((s,k)=>opt(k,s,scene)).join('')+'</select></label><p id="caption">Listen to the current cast together. The discovery and accusation scenes contain story material.</p>'
  let compare=mode===1?compareButtons():''
  return compare+'<div class="scriptHead"><small>READING</small><select id="emotion">'+opt(-1,'Library line',emotion)+labels.map((x,k)=>opt(k,x,emotion)).join('')+'</select>'+B('restoreLine','Reset line')+'</div><textarea aria-label="Audition text" maxlength="600" id="scriptText" rows="2">'+esc(text)+'</textarea>'
 }
 function filtered(){
  return V.filter(a=>(!gender||gender===a.gender)&&(!query||(a.name+' '+a.id+' '+(notes[a.id]||'')).toLowerCase().includes(query.toLowerCase()))&&(
   filter==='all'||filter===a.language||filter==='stars'&&fav.includes(a.id)||filter==='short'&&short.includes(a.id)||filter==='used'&&C.some(p=>p.voiceId===a.id)||filter==='free'&&!C.some(p=>p.voiceId===a.id)))
 }
 function list(){
  if(!el('candidates'))return
  let current=picked().voiceId
  el('candidates').innerHTML=filtered().map(q=>{
   const assigned=C.filter(c=>c.voiceId===q.id).map(c=>c.characterName.split(' ')[0])
   return '<div class="candidate '+(current===q.id?'picked':'')+'">'+B('hear:'+q.id,'▶','mini','Preview '+q.name)+B('select:'+q.id,'<b>'+q.name+'</b> <em>'+(q.language==='en-gb'?'UK':'US')+' · '+q.gender[0]+'</em><small>'+q.id+(assigned.length?' · '+assigned.join(', '):'')+'</small>','pickVoice')+B('star:'+q.id,star(q.id),'heart','Favorite '+q.name)+'</div>'
  }).join('')||'<p>No voices in this filter.</p>'
 }
 function shelf(){
  const right=el('shelf')
  if(mode===2){
   right.innerHTML='<h3>Recognition</h3>'+(guess===-1?'<p>Press Play, then name the speaker.</p>':names.map((n,j)=>{
    const seen=stats.filter(a=>a[0]===j),wrong=seen.filter(a=>a[1]!==j),conf=wrong.map(a=>a[1]).sort((a,b)=>wrong.filter(x=>x[1]===b).length-wrong.filter(x=>x[1]===a).length)[0]
    return '<p>'+n+' · '+(seen.length-wrong.length)+' / '+seen.length+(conf!=null?'<small>Often heard as '+first(conf)+'</small>':'')+'</p>'
   }).join(''))+B('clearStats','Reset scores')
   return
  }
  if(mode===3){
   right.innerHTML='<h3>Running order</h3><div class="order">'+sceneList().map(([j,t],k)=>'<p id="cue'+k+'"><small>'+first(j)+'</small>'+esc(t)+'</p>').join('')+'</div>';return
  }
  if(blind){right.innerHTML='<h3>Blind A/B</h3><p>A and B have been shuffled. Play either take as often as you like before revealing the pair.</p>';return}
  const p=picked(),q=v.byID(p.voiceId),id=q.id,lock=C[i].locked
  const sliders=['Speed','Pitch · semitones','Volume','Sentence gap · ms','Warmth · dB','Clarity · dB','Projection','Intensity']
  right.innerHTML='<div class="railTabs">'+B('library','Voices · '+V.length,mix?'':'on')+B('mix','Mixer',mix?'on':'')+'</div>'+
  (mix?'<div class="faders"><h3>'+q.name+'</h3>'+Object.entries(v.limits).map(([k,[lo,hi]],j)=>'<label>'+sliders[j]+'<output id="val'+k+'">'+p[k]+'</output><input type="range" data-param="'+k+'" min="'+lo+'" max="'+hi+'" step="'+(k==='spacing'?10:hi>1.5?.1:.01)+'" value="'+p[k]+'"></label>').join('')+
   '<p>Speed is synthesized. Pitch also changes duration. Emotion uses acting, tempo and level cues.</p>'+B('pronounce','Pronunciation')+B('dry','Hear original')+B('reset','Reset settings')+'</div>':
   '<div class="filters"><select id="region" aria-label="Voice filter">'+[['all','All English'],['en-gb','British'],['en-us','American'],['stars','Favorites'],['short','Shortlist'],['used','Assigned'],['free','Unassigned']].map(([k,x])=>opt(k,x,filter)).join('')+'</select><select id="gender" aria-label="Voice category">'+['','Female','Male'].map(x=>opt(x,x||'All voices',gender)).join('')+'</select></div><input id="vQuery" placeholder="Search names, IDs or tags" aria-label="Search voices" value="'+esc(query)+'"><div id="candidates"></div>')+
   '<div class="commit"><div><b>'+q.name+'</b> '+B('star:'+id,star(id),'heart','Favorite current voice')+B('short',short.includes(id)?'✓ Listed':'+ Shortlist')+B('notes','Notes')+'</div>'+
    (lock?B('unlock','◆ Unlock '+first(i)+'’s voice','unlock'):B('assign','Assign')+B('lock','Assign & lock','go'))+
    '<small>Saved · '+v.byID(C[i].voiceId).name+' &nbsp; '+B('undo','Restore previous','','',!prev[i]||lock)+'</small></div>'
  list()
 }
 function sceneList(){return Object.values(v.lines.scenes)[scene]}
 function popup(html){
  const panel=D.createElement('div');panel.className='studioOverlay'
  panel.innerHTML='<section>'+B('dismiss','×','dismiss','Close panel')+html+'</section>'
  M.querySelector('.studioOverlay')?.remove();M.append(panel)
 }
 function manage(){
  popup('<h2>Cast sheet</h2><p>These working choices belong to this browser. A lock prevents changes until you unlock it. Export the cast for another device or for production review.</p>'+
   C.map((p,j)=>'<div class="savedRow"><b>'+names[j]+'</b><span>'+p.voiceId+' · '+p.speed+'×</span><span>'+B('toggle:'+j,p.locked?'Unlock':'Lock')+B('batch:'+j,'Prepare')+'</span></div>').join('')+
   '<div class="actions">'+B('batch:all','Prepare full cast')+B('export','Export cast','go')+B('import','Import JSON')+'<input hidden type="file" accept=".json" id="castFile"></div><p id="importState">Prepare stores the assigned performances on this device. A changed role may take several minutes and needs the local model. Import preserves existing locks.</p><h3>Recent auditions</h3>'+history.slice(0,16).map(h=>'<p>'+esc(h)+'</p>').join(''))
 }
 async function start(dry=false){
  stop()
  if(!sound)houseSound.toggle()
  houseSound.activate()
  if(!ac)return msg('Audio unavailable on this device.')
  const token=sequence,sceneMode=mode===3
  const p=mode===2?random:i
  const profile=dry?{...picked(),...v.defaults}:{...picked()}
  const line=mode===2?common:text.trim()
  const queue=sceneMode?sceneList():[[p,line]]
  if(!sceneMode&&!line)return msg('Enter a sentence first.')
  const ready=[]
  work=true;transport()
  try{
   for(const [j,t] of queue){
    if(token!==sequence)return
    const choice=sceneMode?{...C[j]}:profile
    const feeling=sceneMode?deliveryLibrary.get(j,t).name:mode===2||emotion<0?'conversation':keys[emotion]
    const role={...deliveryLibrary.cast[j].emotions[feeling==='tension'?'concealment':feeling],i:j}
    if(feeling==='tension'){role.mood=6;role.projection='near'}
    role.force*=.5+.8*choice.intensity
    msg(sceneMode?'Preparing scene · '+(ready.length+1)+' / '+queue.length:'Preparing take…')
    const prepared=sceneMode||t===common||t===script(j,emotion)
    if((!v.hasSample(choice,t,feeling)||Object.keys(choice.pronunciations||{}).length&&!v.locate(choice,t))&&!v.ready&&!v.enabled&&!storeKV('packCached')){
     work=false;transport()
     popup('<h2>Local speech</h2><p>Custom takes use the '+v.size+' Kokoro voice pack. Speech is generated here, on this device. No account or paid service.</p>'+B('download','Install & play','go')+B('dismiss','Later'))
     return
    }
    const take=await v.get(choice,t,feeling,prepared)
    if(token!==sequence)return
    ready.push({j,t,choice,take,role})
   }
   work=false;playing=true;pendingScene=sceneMode
   if(!sceneMode&&mode!==2&&!blinded()){
    history.unshift(names[p]+' · '+profile.voiceId+' · '+(labels[emotion]||'Reading')+' · '+new Date().toLocaleString());put('history',history=history.slice(0,60))
   }
   function cue(k){
    if(token!==sequence)return
    if(pause){setTimeout(()=>cue(k),80);return}
    if(k===ready.length){playing=pendingScene=false;performing=null;transport();msg('Take complete');return}
    const {j,t,choice,take,role}=ready[k]
    stageLine=names[j];lastLine=t
    if(sceneMode){
     M.querySelectorAll('.order p').forEach((e,n)=>e.classList.toggle('current',n===k))
     el('caption').textContent='“'+t+'”'
    }
    const level=(role.projection==='near'?.65:role.projection==='call'?1.16:1)*houseSound.level()
    const audio=v.play(take,choice,{level,pan:sceneMode?k%2?.23:-.23:0},()=>{
     if(token!==sequence)return
     if(k===ready.length-1)cue(k+1)
     else setTimeout(()=>cue(k+1),k===0&&scene===0?40:houseSound.gap(j,t)*1000)
    })
    performing={j,role,audio,k};if(mode===2)heard=true;transport()
    msg(blinded()?'Listen to the voice':(dry?'Original · ':'')+(take.ms?'Local take · '+(take.ms/1000).toFixed(1)+' s generation':'Kokoro · prepared take'))
   }
   cue(0)
  }catch(e){if(token===sequence){work=playing=false;transport();msg('Take unavailable · '+e.message+' · Press Play to retry.')}}
 }
 function select(id){
  stop();const item=mode===1?pair[side]:draft
  if(item.voiceId!==id){
   const sample=C.find(p=>p.voiceId===id)
   Object.assign(item,v.defaults,{voiceId:id,speed:v.sampleSpeed(id)??sample?.speed??1})
  }
  transport()
  if(mode===1)M.querySelector('.ab').outerHTML=compareButtons()
  const top=el('candidates')?.scrollTop;shelf()
  if(top&&el('candidates'))el('candidates').scrollTop=top
 }
 function swap(arr,id){return arr.includes(id)?arr.filter(x=>x!==id):arr.concat(id)}
 function round(){heard=false;const last=random;do{random=Math.floor(Math.random()*C.length)}while(last===random);guess=-1;render()}
 function refresh(){render();if(mix||mode!==0)return;el('candidates')?.querySelector('.picked')?.scrollIntoView({block:'nearest'})}
 async function action(cmd,x){
  const k=+x
  if(cmd==='offlineLines'){
   const out=el('setupState')
   try{
    if(!('caches' in window)||!('serviceWorker' in navigator))throw Error()
    const reg=await navigator.serviceWorker.ready
    reg.active?.postMessage('saveStudio')
    await v.cacheLines((n,total)=>out.textContent='Saving recordings · '+n+' / '+total)
    out.textContent='Recorded cast saved on this device'
   }catch{out.textContent='Offline storage unavailable. Check storage or retry on HTTPS.'}
   return
  }
  if(cmd==='install')return install()
  if(cmd==='batch'){
   stop()
   const id=sequence
   popup('<h2>Prepare '+(x==='all'?'the company':names[k])+'</h2><p id="renderProgress">Checking local takes…</p>'+B('dismiss','Stop'))
   const label=el('renderProgress')
   const selected=x==='all'?C:[C[k]]
   if(selected.some(p=>!v.sameProfile(p,v.clean(v.release.cast[C.indexOf(p)],C.indexOf(p))))&&!v.enabled&&!v.ready&&!storeKV('packCached')){
    label.textContent='Install local speech from Voice setup, then prepare this assignment.'
    return
   }
   try{
    await v.rebuild(x,(n,total)=>{
     if(sequence!==id||!label.isConnected)return false
     label.textContent=n===total?'Ready · '+total+' performances':'Preparing '+n+' of '+total
     return true
    })
    if(sequence===id&&label.isConnected)label.nextElementSibling.textContent='Done'
   }catch(e){if(sequence===id)label.textContent='Could not prepare the cast. '+e.message}
   return
  }
  if(cmd==='voiceset'){stop();setup();return}
  if(cmd==='room'){launch=null;return open()}
  if(['clear','remove'].includes(cmd)){houseSound.stopSpeech();await v.clear(cmd==='remove');return setup(launch)}
  if(['subtitles','archive'].includes(cmd)){installTicket++;houseSound.stopSpeech();v.use(false);storeKV('voiceMode',cmd);M.close();proceed();toast(cmd==='archive'?'Recorded cast selected':'Subtitles selected');return}
  if(cmd==='exit'){M.close();if(location.hash==='#casting')historyReplace();return}
  if(cmd==='dismiss'){if(el('renderProgress'))stop();M.querySelector('.studioOverlay')?.remove();return}
  if(cmd==='download'){const current=sequence;M.querySelector('.studioOverlay')?.remove();await install();if(active&&v.ready&&sequence===current)start();return}
  if(cmd==='manage'){stop();manage();return}
  if(cmd==='toggle'){C[k].locked=!C[k].locked;v.save();render();manage();return}
  if(cmd==='export'){
   const a=D.createElement('a'),data={...v.release,status:C.every(p=>p.locked)?'locked draft':'working draft',cast:C}
   a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
   a.download='Tellshade-Cast.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);return
  }
  if(cmd==='import')return el('castFile').click()
  if(cmd==='old'){leave();audition.command('voices');return}
  if(cmd==='drawer'){drawer=drawer===x?'':x;render();return}
  if(cmd==='tab'){stop();if(mode===2&&emotion>=0)text=script(i,emotion);mode=k;drawer='';mix=false;blind=false;reset();if(k===2)return round();return render()}
  if(cmd==='actor'){stop();i=k;if(mode>1)mode=0;reset();drawer='';if(emotion>=0)text=script(i,emotion);return refresh()}
  if(cmd==='stop')return stop()
  if(cmd==='play'&&playing){
   pause=!pause
   if(pause)performing?.audio.pause();else performing?.audio.resume()
   return transport()
  }
  if(['play','dry','replay'].includes(cmd))return start(cmd==='dry')
  if(cmd==='select'||cmd==='hear'){select(x);if(cmd==='hear')start();return}
  if(cmd==='side'){stop();side=k;render();return start()}
  if(cmd==='blind'){stop();if(!blind&&Math.random()<.5)pair.reverse();blind=!blind;side=0;render();return}
  if(cmd==='round'){stop();round();return start()}
  if(cmd==='clearStats'){stats=[];put('stats',stats);return render()}
  if(cmd==='guess'){
   if(guess!==-1)return
   if(!heard)return msg('Play the line before guessing.')
   guess=k;i=random;reset();stats.push([random,k]);put('stats',stats=stats.slice(-500));stop();render()
   return msg((k===random?'Correct · ':'The speaker was ')+names[random])
  }
  if(cmd==='random'||cmd==='next'||cmd==='back'){
   const group=filtered()
   if(!group.length)return msg('No matching voices.')
   let n=group.findIndex(a=>a.id===draft.voiceId)
   if(cmd==='random')n=(n+1+Math.floor(Math.random()*Math.max(1,group.length-1)))%group.length
   else n=(n+(cmd==='next'?1:-1)+group.length)%group.length
   select(group[n].id);el('candidates')?.querySelector('.picked')?.scrollIntoView({block:'nearest'});return start()
  }
  if(cmd==='restoreLine'){stop();return setLine(script(i,emotion))}
  if(cmd==='star'){put('stars',fav=swap(fav,x));const n=el('candidates')?.scrollTop;shelf();if(n&&el('candidates'))el('candidates').scrollTop=n;return}
  const p=picked(),id=p?.voiceId
  if(cmd==='short'){put('short',short=swap(short,id));shelf();return}
  if(cmd==='notes'){popup('<h2>'+v.byID(id).name+'</h2><label>Listening notes and tags<textarea maxlength="600" id="listeningNotes" rows="5">'+esc(notes[id]||'')+'</textarea></label>'+B('keep','Save notes','go'));return}
  if(cmd==='keep'){notes[id]=el('listeningNotes').value;put('notes',notes);M.querySelector('.studioOverlay').remove();return}
  if(cmd==='library'||cmd==='mix'){mix=cmd==='mix';shelf();return}
  if(cmd==='pronounce'){
   popup('<h2>Pronunciation</h2><p>One replacement per row, for example Orison = Orrison. The printed script stays unchanged.</p><textarea id="pronounce" rows="6">'+esc(Object.entries(p.pronunciations||{}).map(([word,value])=>word+' = '+value).join('\n'))+'</textarea>'+B('applyPronounce','Use for preview','go')+'<p id="pronounceError"></p>');return
  }
  if(cmd==='applyPronounce'){
   try{
    const pairs=el('pronounce').value.split(/\n/).filter(l=>l.trim()).map(l=>l.split('=').map(s=>s.trim()))
    if(pairs.some(r=>r.length!==2))throw Error('Use one equals sign per row.')
    p.pronunciations=v.clean({...p,pronunciations:Object.fromEntries(pairs)},i).pronunciations
    M.querySelector('.studioOverlay').remove()
   }catch(e){el('pronounceError').textContent=e.message}
   return
  }
  if(cmd==='reset'){stop();Object.assign(p,v.defaults,{pronunciations:{}});shelf();return}
  if(cmd==='unlock'){C[i].locked=false;v.save();return render()}
  if(['assign','lock','undo'].includes(cmd)&&!C[i].locked){
   stop()
   const after=cmd==='undo'?prev[i]:{...p,locked:cmd==='lock'}
   if(!after)return
   prev[i]={...C[i]};put('prev',prev);C[i]=v.clean(after,i);if(!v.sameProfile(prev[i],C[i]))v.invalidate(i);v.save()
   if(v.ready||storeKV('packCached'))v.use(true)
   draft={...C[i]};render();msg(first(i)+' · '+C[i].voiceId+(C[i].locked?' locked':' saved')+(v.enabled?'':' · install voices to use in game'));return
  }
 }
 let heard=false
 function historyReplace(){try{window.history.replaceState(null,'',location.pathname+location.search)}catch{}}
 M.addEventListener('click',e=>{const b=e.target.closest('[data-do]');if(b&&!b.disabled)action(...b.dataset.do.split(':')).catch(e=>msg(e.message))})
 M.addEventListener('input',({target:t})=>{
  if(t.id==='scriptText'){if(work||playing)stop();text=t.value}
  if(t.id==='vQuery'){query=t.value;list()}
  if(t.id==='voiceVol')storeKV('dialogueLevel',+t.value)
  if(t.dataset.param){const k=t.dataset.param;picked()[k]=+t.value;el('val'+k).textContent=t.value}
 })
 M.addEventListener('change',async({target:t})=>{
  if(t.id==='emotion'){stop();emotion=+t.value;setLine(script(i,emotion))}
  if(t.id==='session'){stop();scene=+t.value;render()}
  if(t.id==='region'){filter=t.value;list()}
  if(t.id==='gender'){gender=t.value;list()}
  if(t.id==='takeLimit')storeKV('takeLimit',+t.value)
  if(t.id==='gpu'){storeKV('voiceGPU',t.checked);v.restart();msg('Applied on next generation')}
  if(t.id==='castFile'&&t.files[0]){
   try{
    if(t.files[0].size>100000)throw Error('Choose a cast JSON file.')
    const profiles=v.validate(JSON.parse(await t.files[0].text()))
    profiles.forEach((p,j)=>{if(!C[j].locked){if(!v.sameProfile(C[j],p)){prev[j]=C[j];v.invalidate(j)}C[j]=p}})
    put('prev',prev);v.save();if(v.ready||storeKV('packCached'))v.use(true);reset();render();msg('Imported unlocked roles. Existing locks preserved.')
   }catch(e){el('importState').textContent='Import failed · '+e.message}
  }
 })
 function brass(c,x,y,scale=1){
  c.save();c.translate(x,y);c.scale(scale,scale)
  const gold=c.createLinearGradient(-58,0,58,0)
  ;['#63351f','#fbe19a','#b57936','#f8c978','#4e2719'].forEach((q,j)=>gold.addColorStop(j/4,q))
  function slab(x,y,w,h,r,f=gold,b='#21121b',n=4){c.fillStyle=f;c.strokeStyle=b;c.lineWidth=n;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();c.stroke()}
  slab(-10,60,20,310,6);slab(-18,91,36,27,6)
  c.strokeStyle='#201218';c.lineWidth=22
  c.beginPath();c.moveTo(-61,-11);c.lineTo(-61,21);c.bezierCurveTo(-61,105,61,105,61,21);c.lineTo(61,-11);c.stroke()
  c.strokeStyle=gold;c.lineWidth=13;c.stroke()
  slab(-50,-13,100,18,7);slab(-43,-75,86,134,36)
  slab(-35,-65,70,115,29,'#271e20','#e4a256',3)
  for(let j=0;j<10;j++){const y=-55+j*10.8,w=32-Math.max(0,Math.abs(j-4.5)-3)*7;slab(-w,y,w*2,5,2,gold,'#361c14',1)}
  slab(-5,-63,10,112,4,gold,'#5a2d16',2)
  slab(-17,-17,34,34,17,'#511c23','#f2c26d',3);c.fillStyle='#ffdda0';c.font='bold 20px Georgia';c.textAlign='center';c.fillText('T',0,7)
  for(const x of [-61,61])slab(x-10,-15,20,24,8)
  c.restore()
 }
 function frame(ms){
  if(!active||!el('boothArt'))return false
  const dt=Math.min(.06,(ms-last)/1000);last=ms;if(!pause)clock+=dt
  const c=el('boothArt').getContext('2d'),t=clock
  c.save();c.fillStyle='#2a1720';c.fillRect(0,0,1080,610)
  if(booth.naturalWidth)c.drawImage(booth,0,0,1080,610)
  const glow=c.createRadialGradient(540,0,0,540,0,470)
  glow.addColorStop(0,'rgba(255,186,88,'+(.22+.02*Math.sin(t*2))+')');glow.addColorStop(1,'#fff00000')
  c.fillStyle=glow;c.fillRect(0,0,1080,610)
  for(let j=0;j<39;j++){c.fillStyle='#ffe5b356';c.fillRect(245+(j*139+12*Math.sin(j+t*.4))%600,520-(t*8+j*83)%520,2,2)}
  const f=performing,hidden=blinded(),role=f?.role,u=f?.audio.elapsed()||0,reading=playing&&!pause
  function actor(j,x,height,angle){
   const a=actors[j],speaking=reading&&j===f?.j
   a.spin=0;a.rot=angle+.035*Math.sin(t*.82+j);a.h=height;a.x=x;a.y=0;a.phase=0;a.gaze=Math.sin(angle)*1.3+.1*Math.sin(t);a.down=.05
   a.mood=speaking?role.mood:work?12:reading?1:0;a.listen=!speaking&&reading;a.speaking=speaking;a.score=null;a.pauseMusic=true
   a.viseme=speaking?f.audio.sample(role):null;a.talk=!!a.viseme?.active
   if(speaking)deliveryLibrary.direct(a,role,u)
   if(speaking&&!a.onMic){if(j)ensemble.signal(a,'gesture',t);else a.reaching=true}else a.reaching=false
   a.onMic=speaking
   c.save();c.translate(x,height+65);drawPlayer(c,a,t);c.restore()
  }
  if(hidden){c.fillStyle='#110e19a1';c.fillRect(0,0,1080,610);brass(c,540,275,1.7)}
  else if(mode===3){
   const order=sceneList(),k=f?.k||0,j=order[k][0],other=(order[k+1]||order[k-1])[0]
   actor(k%2?other:j,305,845,.65);actor(k%2?j:other,775,845,-.65);brass(c,535,388,.88)
  }else{actor(i,515,i?1120:902,.22);brass(c,742,395,1.17)}
  const shade=c.createLinearGradient(0,448,0,610);shade.addColorStop(0,'#0c091000');shade.addColorStop(1,'#0c0910f0');c.fillStyle=shade;c.fillRect(0,448,1080,162);c.restore()
  const pen=el('signal').getContext('2d');pen.clearRect(0,0,920,74)
  const wave=f?.audio.take.clip[4]||'',pos=u/.04,peak=reading?+wave[Math.floor(pos)]||0:0
  for(let j=0;j<117;j++){
   const r=wave.length?j/117*wave.length:0,h=wave.length?2+Number(wave[Math.floor(r)]||0)*5:3+3*Math.abs(Math.sin(j*.3))
   pen.fillStyle=r<=pos&&reading?'#ffcb6b':'#b583498c';pen.fillRect(170+5*j,37-h/2,3,h)
  }
  for(const x of [74,846]){
   pen.fillStyle='#e7c58b';pen.beginPath();pen.roundRect(x-62,6,124,62,6);pen.fill()
   pen.save();pen.translate(x,76)
   for(let j=-6;j<=6;j++){pen.save();pen.rotate(j*.121);pen.fillStyle=j>3?'#ac3423':'#4b3124';pen.fillRect(-1,-61,2,j%3?7:11);pen.restore()}
   pen.fillStyle='#604531';pen.font='bold 14px Georgia';pen.textAlign='center';pen.fillText('VU',0,-22)
   pen.rotate(-.71+peak*.13+(reading?.045*Math.cos(19*t+x):0));pen.fillStyle='#9b2118';pen.fillRect(-1.6,-59,3.2,54);pen.restore()
  }
  return true
 }
 return {frame,open,setup,leave}
})()
