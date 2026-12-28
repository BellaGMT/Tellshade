let spotlight=-1,answering=0,callMode=false,afterLine=''
function invitation(){
 const x=s.social?.call
 if(!x)return ''
 const publicCase=x.k==='accuse'
 return '<div class="summons">'+meta((publicCase?'Before the table':'In conversation')+'   /   '+names[x.j])+'<p>'+esc(x.text)+'</p>'+btn('answerCall',publicCase?'Respond to the table':'Answer','primary small')+'</div>'
}
const written=new Map()
function draftKey(){return [key,s.p,guest,callMode?answering:'talk'].join('/')}
function writing(j,call){
 const last=s.feed.findLast(x=>x.from===s.i&&x.to===j&&!x.action)
 return '<div class="typeIn">'+(last?'<small>You &nbsp; “'+esc(last.t)+'”</small>':'')+
 '<label for="ownLine">'+(call?'Your answer':'Speak to '+names[j])+'</label><div><input autocomplete="off" maxlength="260" id="ownLine" value="'+esc(written.get(draftKey())||'')+'" placeholder="'+(call?'Answer in your own words…':'Ask your own question…')+'">'+btn('writeLine',call?'Reply':'Ask','primary small')+'</div>'+
 (!call&&!s.humans.includes(j)&&[4,6].includes(s.p)?'<label><input id="tableLine" type="checkbox"> Say it before the table</label>':'')+'</div>'
}
let interviewTimer
D.addEventListener('focusin',ev=>{
 if(ev.target.id==='ownLine'&&guest>=0&&!s.humans.includes(guest))voiceDesk.prime(guest)
})
D.addEventListener('input',ev=>{
 const box=ev.target
 if(box.id!=='ownLine')return
 const k=draftKey(),j=guest
 written.set(k,box.value);clearTimeout(interviewTimer)
 if(j<0||s.humans.includes(j)||ev.isComposing)return
 voiceDesk.prime(j)
 if(!local||callMode||box.value.trim().length<3)return
 interviewTimer=setTimeout(()=>{
  if(!box.isConnected||k!==draftKey()||loading||!local||M.open||D.hidden)return
  // Rehearse solo text on a disposable snapshot without ticking the clock,
  // making a request, mutating the investigation, or displaying the answer.
  const draft=structuredClone(local)
  try{
   transact(draft,key,{type:'typed',p:s.p,j,text:box.value,public:el('tableLine')?.checked===true})
   const reply=draft.feed.at(-1)
   if(reply?.from===j)voiceDesk.anticipate(j,reply.t)
  }catch{} // A moved guest or a changing scene can invalidate a prediction.
 },140)
})
D.addEventListener('keydown',ev=>{if(ev.target.id==='ownLine'&&ev.key==='Enter'&&!ev.isComposing&&!ev.repeat){ev.preventDefault();doIt('writeLine')}})
async function writeLine(){
 clearTimeout(interviewTimer)
 const k=draftKey(),box=el('ownLine'),msg=box?.value?.trim(),j=guest,open=s.social?.call
 if(!msg||loading||j<0||director.active)return
 const isCall=callMode&&open?.j===j&&open.id===answering
 houseSound.stopSpeech()
 const human=s.humans.includes(j),pub=el('tableLine')?.checked===true
 const sent=await request(isCall?{type:'respond',n:open.id,text:msg}:{type:'typed',text:msg,j,public:pub})
 if(!sent||guest!==j||page!=='playing'||!el('ownLine')&&!isCall)return
 written.delete(k)
 if(isCall&&s.social?.call){faceQuestion();return}
 callMode=false
 const line=s.feed.at(-1)
 question=human?'':line.from===j?line.t:''
 if(!question&&!human&&isCall){world.returnFloor();return}
 encounterNumber++;render()
 if(question){
  spokenPortrait=journal.entries().findLast(q=>q.sig==='f-'+line.uid)
  houseSound.say(j,question,.94)
  // The addressee may quote the player's last statement on a follow-up.
  // Warm only the first phrase in the already-loaded, memory-only worker.
  if(voiceDesk.ready&&voiceDesk.enabled&&voiceDesk.locate(voiceDesk.cast[j],question)){
   voiceDesk.anticipate(j,msg.slice(0,isCall?165:150),true)
  }
 }
 if(human)toast('Delivered privately.')
 el('ownLine')?.focus?.({preventScroll:true})
}
function replyPanel(x){
 return writing(x.j,true)+'<div class="interview">'+meta(x.k==='accuse'?'Your defence':'Your reply')+'<div class="stack">'+x.options.map(([code,t])=>btn('reply:'+code+':'+x.id,code==='quiet'?'<i>'+t+'</i>':esc(t),'plain')).join('')+'</div>'+btn('untimed',storeKV('untimed')?'Automatic silence off':'Take unlimited time','small plain')+(x.k==='accuse'?'':btn('reply:later:'+x.id,'Can this wait?','small'))+'</div>'
}
function faceQuestion(){
 const x=s.social?.call
 if(!x)return
 houseSound.stopSpeech();callMode=true;spotlight=x.j;answering=x.id
 M.close();world.panel=true;guest=x.j;question=x.text;tab='people';encounterNumber++
 spokenPortrait=s.humans.includes(x.j)||x.k==='accuse'?null:screenplay.record(x.j,x.text,'',{tag:'call'+x.id,voice:x.j,kit:gear(x.j)})
 render()
 if(s.humans.includes(x.j))return
 const say=()=>houseSound.say(x.j,x.text,.9)
 if(x.k!=='accuse'||!director.challenge(x.j,say))say()
}
async function interviewCommand(cmd,x,y){
 if(cmd==='answerCall'){faceQuestion();return true}
 if(['askAlibi','ally','confirm','tellDeath'].includes(cmd)){
  if(await request({type:cmd,j:+x,subject:+y}))toast(cmd==='tellDeath'?'Message delivered.':'Question delivered.')
  return true
 }
 if(cmd==='inviteTalk'){if(await request({type:'inviteTalk',j:+x}))toast('Your request was delivered.');return true}
 if(cmd==='reply'){
  const old=s.social?.call
  if(!old||old.id!==+y)return true
  houseSound.stopSpeech()
  const here=world.visible()
  if(!await request({type:'respond',n:+y,reply:x}))return true
  if(x==='later'||x==='leave'||x==='quiet'&&here){
   callMode=false
   if(!here&&world.touring)world.returnFloor()
   else{guest=-1;question='';tab='hear';render()}
   const final=s.feed.at(-1)
   if(final?.from===old.j&&!s.humans.includes(old.j))houseSound.say(old.j,final.t,.88)
   return true
  }
  if(s.social?.call){faceQuestion();return true}
  callMode=false
  const line=s.feed.at(-1)
  if(s.humans.includes(old.j)){world.openCase('people',old.j);return true}
  world.panel=true;guest=old.j;tab='people';question=line.t;encounterNumber++;render()
  spokenPortrait=journal.entries().findLast(q=>q.sig==='f-'+line.uid)
  houseSound.say(guest,question,.91)
  return true
 }
 if(cmd==='askWho'){
  pop('Someone else','<h2>Whom did you see?</h2>'+range.filter(n=>n!==s.i&&n!==guest).map(i=>btn('ask:other:'+i,names[i])).join(''));return true
 }
 if(cmd==='interrupt'){
  houseSound.stopSpeech()
  pop('Within earshot','<h2>Join the conversation</h2><div class="stack">'+['What did you hear?','I can speak for myself.','Whose account is that?'].map((t,n)=>btn('joinPair:'+x+':'+n,t)).join('')+btn('close','Keep walking','plain')+'</div>');return true
 }
 if(cmd==='joinPair'){
  const text=['What did you hear?','I can speak for myself.','Whose account is that?'][+y]
  M.close()
  if(await request({type:'challengePair',n:+x,text})){
   const line=s.feed.at(-1);world.panel=true;guest=line.from;question=line.t;tab='people';render();houseSound.say(guest,question)
  }
  return true
 }
 return false
}

// Count only attentive, idle time. Reading a record, hearing the question,
// typing, composing with an IME and switching tabs all stop the clock.
let waitingFor='',idleReply=0,readerUntil=0
for(const event of ['wheel','touchmove','input','keydown','scroll'])D.addEventListener(event,()=>readerUntil=performance.now()+5200,true)
setInterval(async()=>{
 const x=page==='playing'&&s?.social?.call
 if(!x||D.hidden||!D.hasFocus()||calm||director.active||M.open||loading||storeKV('untimed')||s.humans.includes(x.j)||houseSound.speaking()||performance.now()<readerUntil)return
 const field=el('ownLine')
 if(field&&(D.activeElement===field||field.value.trim())||!(callMode&&answering===x.id)&&el('calling')?.hidden!==false)return
 const tag=key+'-'+x.id
 if(tag!==waitingFor){waitingFor=tag;idleReply=0}
 if((idleReply+=.5)<(x.reminded?26:20))return
 idleReply=0
 if(x.reminded){await interviewCommand('reply','quiet',String(x.id));return}
 if(await request({type:'remind',n:x.id})&&s.social?.call?.id===x.id){
  const t=exchanges.wait[x.j]
  screenplay.record(x.j,t,'',{voice:x.j,tag:'wait'+x.id})
  if(callMode){question=t+' '+x.text;render()}else toast(names[x.j]+' — '+t)
  houseSound.say(x.j,t,.85)
 }
},500)
