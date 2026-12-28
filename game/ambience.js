// Room tone, weather and incidental sounds. Walking uses field recordings.
function housePCM(kind,sr,sec){
 const out=new Float32Array(Math.ceil(sr*sec))
 let bass=0,mid=0,low=0
 for(let j=0;j<out.length;j++){
  const n=Math.random()*2-1,x=j/sr
  bass+=.012*(n-bass);mid+=.29*(n-mid);low+=.066*(mid-low)
  const hit=(k,d)=>x<k?0:Math.exp(-(x-k)*d)
  let v=0
  if(kind==='rain'){
   let drop=(Math.sin(2*Math.PI*x/sec)+.42*Math.cos(8*Math.PI*x/sec))
   v=(low*.48+mid*.11+(n-mid)*.017+bass*.51)*(.96+.12*drop)
  }else if(kind==='keys'){
   for(let m of [0,1,2])v+=(Math.sin(x*(12670+m*2110))+Math.sin(x*(8441+m*317)))*.068*hit(.047*m,31)
  }else if(kind==='pen'||kind==='tear'||kind==='fabric'){
   v=(mid-low)*(.08+.31*Math.sin(x*37)**4)*Math.sin(x*Math.PI/sec)*(kind==='tear'?1.7:.57)
  }else if(kind==='drawer'||kind==='wheels'){
   v=(low*.5+Math.sin(x*705)*.037)*Math.sin(x*Math.PI/sec)+mid*.49*hit(.24,46)
  }else if(kind==='pour'){
   v=(Math.sin(x*853+x*x*2600)*.067+low*.4)*Math.sin(x*Math.PI/sec)**2
  }else if(kind==='knock'){
   v=(mid*.48+low*1.46)*hit(0,92)+(.25*Math.sin(x*1100)+.12*Math.sin(x*2027))*hit(0,38)
  }else if(kind==='door'){
   v=mid*.83*hit(0,45)+low*1.7*hit(.054,34)+Math.sin(6.28*x*(219+28*x)+5*Math.sin(50*x))*.082*Math.sin(Math.PI*x/sec)**3+low*1.95*hit(.66,17)+.28*Math.sin(x*435)*hit(.66,24)
  }else if(kind==='tick')v=mid*.45*hit(0,162)+Math.sin(x*8950)*.085*hit(.002,90)
  else if(kind==='fire')v=mid*.43*hit(0,110)+low*.78*hit(.038,29)
  else if(kind==='paper')v=(mid-low)*(.14*hit(0,24)+.23*hit(.059,18))
  else if(kind==='storm')v=bass*(.68*hit(.26,1.2)+.9*hit(.78,.8)+.6*hit(1.55,1.3))+low*.17*hit(.27,4)
  else if(kind==='bell'||kind==='glass'){
   const f=kind==='bell'?1070:1530
   for(const k of [1,1.006,2.17,3.1])v+=.122/k*Math.sin(6.283*x*f*k)*hit(0,3.8*k)
   v+=.13*mid*hit(0,110)
  }
  out[j]+=v
 }
 return out
}
const houseSound=(()=>{
 let output,wet,noise,unlocked=false,last=0,rainFilter,panRain,position={},duck,bank,nextSpark=0,storm=14,cache={},error=''
 let vol=storeKV('volume')??.78
 const mix={weather:storeKV('weather')??.35,shoe:storeKV('shoe')??.72}
 function updateRain(room,time){
  const near=position.room===room?position.near:0
  const base=[.077,.054,.082,.026,.056,.033,.05,.046,.089,.04][room]
  const glass=[0,.12,.124,.067,.109,.068,.099,.082,.13,.09][room]
  wet.gain.setTargetAtTime((base+near*glass)*mix.weather*1.5,time,.24)
  rainFilter.frequency.setTargetAtTime(365+base*4100+near*1190,time,.22)
  panRain?.pan.setTargetAtTime(near*position.pan||0,time,.26)
 }
 function location(room,near,pan){position={room,near,pan}}
 function priority(active){
  if(duck&&active!==duck.active){
   duck.active=active
   duck.gain.setTargetAtTime(active?.115:1,ac.currentTime,active?.017:.38)
  }
 }
 function foot(i,side,floor,vol,pan=0,force=1){
  if(!sound||!bank||D.hidden||vol<.005)return
  let bus=ac.createGain(),end=bus
  bus.gain.value=vol*mix.shoe/.72
  if(ac.createStereoPanner){
   end=ac.createStereoPanner();end.pan.value=Math.max(-1,Math.min(1,pan+side*.032))
   bus.connect(end)
  }
  end.connect(duck)
  const at=ac.currentTime
  strikes(i,side,floor,force,(slot,gain,rate,hz,delay)=>{
   let n=ac.createBufferSource(),v=ac.createGain(),f=ac.createBiquadFilter()
   n.buffer=bank;n.playbackRate.value=rate;v.gain.value=gain
   f.type='lowpass';f.frequency.value=hz;f.Q.value=.5
   n.connect(f);f.connect(v);v.connect(bus)
   // Some decoders keep the leading MP3 encoder delay.
   const pad=bank.duration>19.024?1105/44100:0
   n.start(at+delay,slot*.5+pad,.488)
  })
  if(floor==='marble')for(const [time,mix] of [[.057,.145],[.106,.071]]){
   let tap=ac.createDelay(),gain=ac.createGain()
   tap.delayTime.value=time;gain.gain.value=mix;end.connect(tap);tap.connect(gain);gain.connect(duck)
  }
 }
 function activate(){
  try{
   if(!ac){
    const Context=window.AudioContext||window.webkitAudioContext
    if(!Context){error='Audio is unavailable in this browser.';return}
    ac=new Context({latencyHint:'interactive'})
    output=ac.createGain();output.gain.value=0;output.connect(ac.destination)
    duck=ac.createGain();duck.connect(output)
    wet=ac.createGain();wet.gain.value=.079*mix.weather
    rainFilter=ac.createBiquadFilter();rainFilter.type='lowpass';rainFilter.Q.value=.42;rainFilter.frequency.value=750
    const wall=ac.createBiquadFilter();wall.type='highpass';wall.frequency.value=125;wall.Q.value=.6
    wet.connect(wall);wall.connect(rainFilter)
    if(ac.createStereoPanner){panRain=ac.createStereoPanner();rainFilter.connect(panRain);panRain.connect(duck)}
    else rainFilter.connect(duck)
    const bytes=Uint8Array.from(atob('/*BANK*/'),x=>x.charCodeAt(0))
    ac.decodeAudioData(bytes.buffer,b=>bank=b,()=>{error='Footsteps could not be decoded.';sync()})
    noise=sample('rain',8);noise.loop=true;noise.connect(wet);noise.start()
    ac.onstatechange=sync
   }
   if(ac.state!=='running')ac.resume().then(sync).catch(()=>{error='Tap Test bell to unlock audio.';sync()})
   unlocked=true;sync()
  }catch{error='Tap Test bell to retry audio.'}
 }
 function sample(k,d){
  let b=cache[k]
  if(!b){let bytes=housePCM(k,ac.sampleRate,d);b=ac.createBuffer(1,bytes.length,ac.sampleRate);b.getChannelData(0).set(bytes);cache[k]=b}
  let n=ac.createBufferSource();n.buffer=b;return n
 }
 function sync(){
  if(output)output.gain.setTargetAtTime(sound&&!D.hidden?vol:0,ac.currentTime,.045)
  if(!sound||D.hidden)stopSpeech()
  if(generated)generated.volume(generated.level*vol)
  if(currentClip)currentClip.volume=Math.min(1,currentClip.gain*vol)
  voice.volume=vol;voice.muted=!sound
  const e=el('audioState')
  if(e)e.textContent=!sound?'Muted':ac?.state==='running'?(error.includes('decoded')?error:'Audio playing · '+Math.round(vol*100)+'%'):error||'Tap Test bell to start sound'
 }
 function play(k,l=1,pan=0){
  if(!sound||!output||D.hidden)return
  const a=sample(k,({bell:2.2,glass:1.2,storm:5,door:1.12})[k]||.32),g=ac.createGain()
  g.gain.value=l;a.playbackRate.value=k==='bell'?1:.94+Math.random()*.10;a.connect(g)
  if(pan&&ac.createStereoPanner){let p=ac.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,pan));g.connect(p);p.connect(duck)}else g.connect(duck)
  a.start()
 }
 function frame(){
  if(!output||!sound||D.hidden||ac.state!=='running')return
  const t=ac.currentTime
  priority(!!(speakingNow||currentClip||generated||!voice.paused&&voice.paused!==undefined))
  if(t-last<.08)return
  const room=page==='playing'?s?.room||0:0
  updateRain(room,t)
  if(room===5&&Math.floor(t)!==Math.floor(last))play('tick',.24,-.45)
  if(t>nextSpark){
   if([1,6].includes(room))play('fire',.13+Math.random()*.24,room===1?.65:-.7)
   if(room===3||room===2)play('tick',.27,.45)
   if(room===1&&s?.p<2&&Math.random()<.13)play('glass',.24,-.37)
   nextSpark=t+.47+Math.random()*2
  }
  if(t>storm){play('storm',.62*mix.weather);if(s&&s.p>0&&s.p<8&&mix.weather>0&&vol>0&&!M.open)screenplay.record(-1,'','A distant roll of thunder',{event:true});world.react('startle');storm=t+22+Math.random()*38}
  last=t
 }

 let generated=null,preparing=false
 let mimeUntil=0,serial=0, speakingNow=false, currentClip=null
 let performanceCue=null
 function spatial(a,space={}){
  if(!ac||!ac.createMediaElementSource||!ac.createStereoPanner||!space.pan&&!space.filter&&!space.echo)return
  try{
   const filter=ac.createBiquadFilter(),pan=ac.createStereoPanner(),tap=ac.createDelay(),send=ac.createGain()
   filter.type='lowpass';filter.frequency.value=space.filter||17500;filter.Q.value=.35
   pan.pan.value=Math.min(1,Math.max(-1,space.pan||0))
   filter.connect(pan);pan.connect(ac.destination)
   tap.delayTime.value=.102;send.gain.value=space.echo||0
   pan.connect(tap);tap.connect(send);send.connect(ac.destination)
   ac.createMediaElementSource(a).connect(filter)
  }catch{}
 }
 function pose(a){
  const q=performanceCue
  a.score=null
  if(preparing&&q?.i===a.i){a.down=.22+.09*Math.sin(performance.now()*.002);return}
  if(!q||a.i!==q.i||a.service||a.walk>.35)return
  const u=generated?generated.elapsed():(performance.now()-q.at)*.001
  const w=Math.min(1,1-(u-q.duration)/q.role.hold)
  if(w>0)deliveryLibrary.direct(a,q.role,u,w)
 }
 function stopSpeech(){
  performanceCue=null
  mimeUntil=0;serial++
  voiceDesk.cancel();generated?.stop();generated=null;preparing=false
  if(currentClip){currentClip.pause();currentClip=null}
  speakingNow=false
 }
 let phonetics='',started=0,word=0,wordAt=-1
 // Speech uses the recorded amplitude mask and estimates vowel timing
 // from the script.
 function shape(){
  if(generated)return generated.sample(performanceCue?.role)
  if(currentClip?.part?.clip?.[3])return deliveryLibrary.sample(currentClip.part.clip,currentClip.currentTime,currentClip.part)
  const elapsed=(performance.now()-started)*.001
  let u=currentClip?currentClip.currentTime/(currentClip.duration||5):elapsed/(phonetics.length*.062+.2)
  const j=wordAt>=0?word+Math.floor((performance.now()-wordAt)/69):Math.floor(u*phonetics.length)
  const letter=phonetics[Math.min(j,phonetics.length-1)]||'a'
  return {gap:/[bmp]/.test(letter)?.09:/[ao]/.test(letter)?.98:/[eiuy]/.test(letter)?.6:.28+.12*Math.sin(elapsed*26),round:/[owu]/.test(letter)?.96:/[ei]/.test(letter)?.06:.24}
 }
 function say(i,text,level=1,space={}){
  stopSpeech()
  const role=i>=0&&i<7?deliveryLibrary.get(i,text):null
  if(role)performanceCue={i,role,at:performance.now(),duration:role.clip?.[1]||Math.max(1.6,text.length*.063)}
  phonetics=text.toLowerCase();started=performance.now();wordAt=-1
  mimeUntil=performance.now()+Math.max(1600,text.length*63)
  if(!sound||D.hidden||i<0)return role?.clip?.[1]
  priority(true)
  const ticket=serial
  if(i>6){mimeUntil=0;return}
  if(voiceDesk.enabled){
   const p=voiceDesk.cast[i]
   preparing=true;mimeUntil=0
   const noteTimer=setTimeout(()=>{if(serial===ticket&&preparing)toast('Preparing local speech…')},1500)
   const timer=setTimeout(()=>{if(serial===ticket&&preparing){stopSpeech();toast('Speech timed out · subtitles available. Replay to retry.')}},65000)
   voiceDesk.get(p,text,role.name,false).then(take=>{
    if(serial!==ticket||!sound||D.hidden)return
    preparing=false;speakingNow=true
    const strength=role.projection==='near'?.6:role.projection==='call'?1.12:1
    const lineLevel=level*strength*(storeKV('dialogueLevel')??1)
    generated=voiceDesk.play(take,p,{echo:role.projection==='call'?.105:0,...space,level:lineLevel*vol},()=>{
     if(ticket===serial){generated=null;speakingNow=false}
    })
    generated.level=lineLevel
    performanceCue={i,role,at:performance.now(),duration:generated.duration}
   }).catch(e=>{
    if(serial!==ticket)return
    preparing=speakingNow=false;performanceCue=null
    if(e.name!=='AbortError')toast('Voice unavailable · use replay to retry, or continue with subtitles.')
   }).finally(()=>{clearTimeout(timer);clearTimeout(noteTimer)})
   return Math.max(1.55,text.length*.045)
  }
  if(storeKV('voiceMode')!=='archive'){mimeUntil=0;return}
  const take=recordings[i]?.[text]
  if(take){
   const a=currentClip=new Audio(take[0])
   a.part=role;spatial(a,{echo:role?.projection==='call'?.115:0,...space});a.gain=level;a.env=take[2];a.volume=Math.min(1,level*vol)
   a.onplaying=()=>{if(serial===ticket)speakingNow=true}
   a.onended=()=>{if(serial===ticket){mimeUntil=0;speakingNow=false;currentClip=null}}
   const fallback=()=>{if(serial===ticket&&a===currentClip){currentClip=null;speakingNow=false;mimeUntil=0}}
   a.onerror=fallback
   if(typeof a.play==='function')a.play().catch(fallback);else fallback()
   return take[1]+.15
  }
  mimeUntil=0
 }
 function toggle(){sound=!sound;if(sound){if(vol<.03)vol=.78;activate();play('bell',.88)}else {voice.pause();stopSpeech()};storeKV('fx',sound);sync()}
 function slider(id,name,v){
  const value=Math.round(v*100)
  return '<div class="houseMix"><label for="'+id+'">'+name+'</label><input id="'+id+'" type="range" min="0" max="100" value="'+value+'"><output for="'+id+'" id="'+id+'Read">'+value+'%</output></div>'
 }
 function panel(){
  pop('Sound in the house','<h2>Audio</h2><p id="audioState"></p>'+slider('level','Master volume',vol)+slider('weather','Rain and thunder',mix.weather)+slider('shoe','Footsteps',mix.shoe)+'<div class="actions">'+btn('voiceSetup','Voice setup')+btn('checkBell','Test bell','primary','sound')+btn('sound',sound?'Mute':'Enable audio')+btn('line','Hear Inez')+'</div><p class="dim">Room sounds soften during dialogue. Choose local Kokoro voices, original recordings or subtitles in Voice setup. Captions stay on.</p><h4>Try the floors</h4><div class="actions">'+['Wood','Marble','Carpet','Tile'].map(x=>btn('surface:'+x.toLowerCase(),x)).join('')+'</div><details><summary>Recording credits</summary><p class="dim" style="white-space:pre-line;overflow-wrap:anywhere">/*CREDITS*/</p></details>')
  sync()
 }
 D.addEventListener('pointerdown',()=>{if(sound&&(!unlocked||ac?.state!=='running'))activate()},{capture:true})
 D.addEventListener('keydown',()=>{if(sound&&(!unlocked||ac?.state!=='running'))activate()},{capture:true})
 D.addEventListener('visibilitychange',sync)
 D.addEventListener('input',e=>{
  const id=e.target.id
  if(!['weather','shoe','level'].includes(id))return
  if(el(id+'Read'))el(id+'Read').textContent=e.target.value+'%'
  if(id!=='level'){
   mix[id]=Number(e.target.value)/100;storeKV(id,mix[id])
   if(ac&&wet)updateRain(page==='playing'?s?.room||0:0,ac.currentTime)
   return
  }
  if(id==='level'){vol=Number(e.target.value)/100;sound=vol>0;storeKV('volume',vol);storeKV('fx',sound);activate();sync();let b=M.querySelector('[data-k=sound]');if(b)b.textContent=sound?'Mute':'Enable audio';render()}})
 function dimmer(active){
  if(duck){duck.active=undefined;duck.gain.setTargetAtTime(active?.012:1,ac.currentTime,active?.025:.26)}
 }
 return {pose,spatial,dimmer,level:()=>vol,foot,location,shape,frame,play,sync,activate,toggle,panel,say,stopSpeech,speaking:()=>speakingNow||preparing,lips:()=>generated?generated.sample(performanceCue?.role).active:!currentClip&&!speakingNow?performance.now()<mimeUntil:speakingNow&&(!currentClip||currentClip.env[Math.floor(currentClip.currentTime/(currentClip.part?.clip?.[3] ? .04 : .06))]==="1")}
})()

window.tellshadeStep=(i,level)=>{houseSound.activate();houseSound.foot(0,i%2?-1:1,'wood',level*.76)}
