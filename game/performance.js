// One owner for live dialogue. A new turn invalidates late decodes and worker replies.
 let activeLine=null,bar=null,paused=false,halted=false,lastLine=null,releaseTimer
 const closedMouth={active:false,gap:0,round:0,amp:0,closed:true}
 const voiceMode=()=>voiceDesk.enabled||storeKV('voiceMode')!=='subtitles'
 const metrics=[]
 function deliveryUI(){
  if(!bar){
   bar=D.createElement('aside');bar.id='transportVoice'
   bar.innerHTML='<span role="status"></span><button data-voice="pause">Pause</button><button data-voice="skip">Skip</button><button data-voice="replay">Replay</button>'
   D.body.append(bar)
   bar.addEventListener('click',event=>{const cmd=event.target.dataset.voice;if(cmd)controlSpeech(cmd)})
  }
  bar.hidden=!activeLine
  if(!activeLine)return
  const [note,pause,skip,repeat]=bar.children
  note.textContent=activeLine.failed?'Subtitles only':preparing?'Listening…':''
  pause.hidden=activeLine.failed||preparing
  pause.textContent=paused?'Resume':'Pause'
  skip.textContent=activeLine.failed?'Close':'Skip'
  repeat.textContent=activeLine.failed?(voiceDesk.enabled?'Retry':'Install '+voiceDesk.size+' & retry'):'Replay'
 }
 function subtitle(){
  for(const line of D.querySelectorAll('[data-utterance]')){
   const linked=activeLine&&activeLine.text===line.dataset.utterance
   const value=linked&&!activeLine.failed?activeLine.revealed?(activeLine.partial||activeLine.text):'…':line.dataset.utterance
   if(line.textContent!==value)line.textContent=value
  }
 }
 function reveal(){
  if(!activeLine||activeLine.revealed)return
  activeLine.revealed=true;subtitle()
  if(activeLine.measure)activeLine.measure.caption=performance.now()
 }
 function controlSpeech(cmd){
  if(cmd==='skip'){stopSpeech();return}
  if(cmd==='replay'&&lastLine){
   if(activeLine?.failed&&!voiceDesk.enabled){
    const request=serial
    voiceDesk.use(true);clearTimeout(releaseTimer)
    voiceDesk.install().then(()=>{if(serial===request)say(...lastLine)}).catch(()=>{voiceDesk.use(false);toast('Local speech could not load. Retry in Voice setup.')})
   }else say(...lastLine)
   return
  }
  if(cmd==='pause'&&generated){
   paused=!paused
   if(paused)generated.pause();else generated.resume()
   deliveryUI()
  }
 }
 function shape(){
  return generated&&!paused&&!generated.paused?generated.sample(performanceCue?.role):closedMouth
 }
 function stopSpeech(){
  serial++;clearTimeout(releaseTimer);clearTimeout(activeLine?.watchdog)
  voiceDesk.cancel();generated?.stop();generated=null
  performanceCue=null;preparing=speakingNow=paused=false
  activeLine=null
  if(bar)bar.hidden=true
  subtitle();priority(false)
 }
 function say(i,text,level=1,space={}){
  if(!text||!Number.isInteger(i)||i<0||i>6)return
  stopSpeech()
  lastLine=[i,text,level,space]
  if(!sound||!voiceMode()||D.hidden)return
  if(!ac)activate()
  if(!ac)return
  const ticket=serial,p=voiceDesk.cast[i],role={...deliveryLibrary.get(i,text)}
  role.force*=.5+.8*p.intensity
  const start=performance.now(),prepared=voiceDesk.locate(p,text)
  const turn=activeLine={i,text,revealed:false,failed:false}
  let done=false,streamed=false,timeout,base=0
  const waiting=[]
  const current=()=>ticket===serial&&activeLine===turn
  performanceCue={i,role,at:start,duration:0}
  preparing=true;subtitle();deliveryUI()
  function fail(){
   if(!current())return
   clearTimeout(timeout);voiceDesk.cancel();generated?.stop();generated=null
   turn.failed=true;performanceCue=null;preparing=speakingNow=paused=false
   reveal();subtitle();deliveryUI();priority(false)
   toast(voiceDesk.enabled?'Speech unavailable · Retry or continue with subtitles.':'For new lines, enable local speech in Voice setup.')
   releaseTimer=setTimeout(()=>{if(current())stopSpeech()},6200)
  }
  function watchdog(){
   clearTimeout(timeout)
   turn.watchdog=timeout=setTimeout(fail,90000)
  }
  function advance(){
   if(!current()||generated)return
   if(!waiting.length){
    speakingNow=false
    if(!done){preparing=true;deliveryUI();return}
    clearTimeout(timeout);preparing=false;priority(false)
    performanceCue=null;activeLine=null;subtitle();deliveryUI()
    return
   }
   const take=waiting.shift()
   if(take.type==='piece'){
    turn.partial=take.caption||((turn.partial?turn.partial+' ':'')+take.text)
    if(turn.revealed)subtitle()
   }
   const strength=role.projection==='near'?.68:role.projection==='call'?1.1:1
   const lineLevel=level*strength*(storeKV('dialogueLevel')??1)
   preparing=false;speakingNow=true;priority(true)
   const audio=generated=voiceDesk.play(take,p,{echo:role.projection==='call'?.09:0,...space,level:lineLevel*vol},()=>{
    if(!current())return
    generated=null;base+=audio.duration;advance()
   })
   audio.level=lineLevel
   const now=performance.now()
   performanceCue={i,role,at:now,duration:audio.duration,base}
   if(!turn.revealed){
    const item=turn.measure={character:i,voice:p.voiceId,prepared:!!take.prepared,requested:start,started:now,clock:ac.currentTime}
    metrics.push(item);if(metrics.length>120)metrics.shift()
    reveal()
   }
   deliveryUI()
  }
  function enqueue(take){
   if(!current())return
   streamed=true;watchdog();waiting.push(take);advance()
  }
  watchdog()
  voiceDesk.perform(p,text,role.name,enqueue,current).then(take=>{
   if(!current())return
   clearTimeout(timeout);done=true
   if(!streamed)waiting.push(take)
   advance()
  }).catch(fail)
  // The caller only needs a minimum subtitle dwell. Audio completion gates the next cue.
  return prepared?.n/24000/(2**(p.pitchSemitones/12))||.8
 }
