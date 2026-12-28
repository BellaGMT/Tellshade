// Private per-seat memories. Never serialize these records to a client.
import {duets,riffs,snatch} from './parlour.mjs'
import {doorKey,crossed} from './story.mjs'
import {planWalk} from './routes.mjs'
import {exchanges} from './behavior.mjs'
import {rooms,doors,gate,privateDoor,edgeSide,plot,core,sheets,personal,homeSpots} from './story.mjs'
import {parseAnswer,freeQuestion} from './dialogue.mjs'
import {takes} from './scripts.mjs'
import roles from './roles.json' with {type:'json'}
const seats=[0,1,2,3,4,5],first=roles.map(x=>x[0].split(' ')[0])
const allies=[5,4,5,0,1,2]
const leads=[[5,2,6,4,1,3],[4,2,1,6,3,5],[5,3,1,4,6,2],[2,6,5,3,1,4],[4,7,8,9,5,1,2,6,3],[3,5,6,2,1,4]]
const shockLines=['Wait. Nobody touch the desk.',takes[1][8],takes[2][8],takes[3][4],takes[4][16],takes[5][5]]
const opening=[
 ['Did you find the name I asked about?','Hold on. I’ve only the margin left.','Is this for the record this time?','At this rate I’ll have to interview you.'],
 ['Back already? I thought a journalist preferred listening at doors.','Was there something else? I was about to find a chair.','You’re remarkably persistent. Does it pay?','The last person to ask that many questions sent a bill.'],
 ['Just a moment. You’ve made me lose my place.','You again. Let me put a finger on this figure.','I’ve counted it twice since we spoke.','I can add up or I can talk. Pick one.'],
 ['You have a supplementary question?','You’ve had my account. What’s missing?','There’s a difference between persistence and discipline.','I do hope you kept notes the first time.'],
 ['An encore? That was quick.','I thought we’d come to the end of that movement.','You have a peculiar idea of a rest.','Shall I put your question to music?'],
 ['One moment. I’ve still got the silver to see to.','Did you leave something behind?','You’ve been looking for me again. What is it?','At least stand where I can get past.']
]
const grieving=[
 ['I can’t write that sentence yet.','I keep seeing the hand on the carpet.','Say it slowly. I want the order right.'],
 ['I’m sorry. Whatever you wanted to ask me earlier… I can’t.','They keep calling him the deceased. His name was Gideon.','I heard you the first time. Give me a moment.'],
 ['He was just… we were just speaking to him.','I’ve folded this corner until it came away.','If I give you a number, will you write it down?'],
 ['Keep the doorway clear. I’ll take names.','One person at a time. I need the sequence.','I have no wish to go back in there. I will if I must.'],
 ['I can still hear the last bar. How absurd.','Please don’t ask me to play.','I can’t remember what I was about to say.'],
 ['I called him twice. He didn’t answer.','Someone should sit with his daughter.','I’ve gone and laid a place for him again.']
]
const sympathies=['Thank you. Give me a second to find my pencil.','Thank you. Everyone else wants something of him, even now.','Would you mind staying until my hands stop?','Very kind. Give me something useful to do.','I’d forgotten what a kind voice sounds like.','That’s the first time anybody’s asked.']
const returns=['I’d rather keep the desk in view.','I thought it might be easier coming back. It isn’t.','I can’t stand by that desk again.','Don’t disturb the carpet.','Do we have to stand here?','I ought to have shut his eyes.']
const insist=['What would you like me to change?','You asked me that already.','You have my answer.','Am I being cross-examined?','Are you listening for a different ending?','I haven’t forgotten what I told you.']
const interests=['What exactly are you writing in that notebook?','What did your father mean to leave you?','Why did he need the household accounts tonight?','When did you last see Blackwood alone?','Who chose the music for tonight?','Who else had the run of the house?']
const coverStories=[
 ['A piece for the anniversary. He wanted a flattering one.','I’ve a source to protect. You won’t get a name.','I haven’t written a word about him.'],
 ['The estate. At least, that’s what he told me.','There are people in the cottages to think about.','We never discussed money.'],
 ['I keep his books. He expected an explanation.','Some payments aren’t mine to explain.','The accounts were perfectly in order.'],
 ['He called me an old comrade in front of everyone.','The inquiry is a matter of record.','We had no business together.'],
 ['He hired me. I chose the programme.','There was a request. I can’t tell you whose.','I never left the keyboard.'],
 ['I know which doors stick and which ones don’t.','I won’t give you a list of the staff.','No one ever borrowed my keys.']
]
const doubtLines=['I’ll leave a space beside that.','How very convenient.','That’s a different figure entirely.','I shall need corroboration.','That’s a variation I haven’t heard.','I’ll remember you said so.']
const warmLines=['All right. You can check my notes.','I’d rather hear it from you than from them.','That gives me something I can check.','Thank you. That will do for now.','I can work with that.','Between ourselves, then.']
function nextRoom(r,target){
 const todo=[[r]],seen=new Set([r])
 for(const path of todo)for(const j of doors[path.at(-1)]||[]){
  if(seen.has(j))continue
  if(j===target)return path[1]||j
  seen.add(j);todo.push([...path,j])
 }
 return r
}
const distance=(a,b)=>Math.hypot(a[0]-b[0],(a[1]-b[1])*1.78)
function person(i){
 return {news:null,heard:null,history:[],pair:seats.map(j=>({trust:allies[i]===j?2:0,doubt:0,fear:0,cred:1,respect:0,loyal:allies[i]===j?2:0,resent:0,comfort:0,motive:0,confidence:0,visits:0,asked:{},said:{},facts:[],reports:[]})),visits:[],lastAt:{},account:{},check:[],next:0}
}
export function society(g,tools){
 const {post,remember,own,record,show,check}=tools
 const data=g.social??={people:seats.map(person),walk:{},calls:{},sessions:{},talk:[],sequence:0,quiet:{},rooms:{},step:-1}
 const P=data.people,agent=j=>!g.keys[j],R=(i,j)=>P[i].pair[j],now=Date.now(),time=Math.max(0,(now-g.cue)/1000||0),phase=g.p
 const allHere=(a,b)=>g.loc[a]===g.loc[b]&&!data.walk[a]?.cross&&!data.walk[b]?.cross&&!g.latches?.[a]?.open&&!g.latches?.[b]?.open
 const hearing=phase===4||phase===6
 function store(i,type,fields){
  const h=P[i].history
  h.push({p:phase,ms:Math.round(time*1000),type,...fields});if(h.length>132)h.shift()
 }
 function addFact(i,j,type,text,points=0){
  const a=R(i,j)
  if(a.facts.some(f=>f.type===type&&f.p===phase))return
  a.facts.push({type,text,p:phase,at:now});a.doubt+=points;store(i,'saw',{j,type,text})
 }
 function know(i,by,t){
  if(P[i].news)return
  P[i].news={when:t,by};store(i,'death',{by})
 }
 function state(i,j){
  const a=P[i],z=R(i,j)
  if(!a.news||a.news.when>now)return a.heard?9:z.resent>1?13:z.doubt>2?1:0
  const age=(now-a.news.when)/1000
  if(age<8)return [2,8,5,10,7,2][i]
  if(z.resent>1||z.doubt>3)return [10,13,7,3,10,1][i]
  if(z.comfort>0&&age<50)return 11
  return (age<110?[7,8,7,1,7,9]:[1,8,9,10,1,1])[i]
 }
 const score=(i,j)=>{
  const a=R(i,j)
  return a.doubt+a.motive+a.resent*.46+a.fear*.2-a.confidence-a.trust*.52-a.loyal*.47-a.respect*.25-a.cred*.34
 }
 function suspect(i,choices){
  return [...choices].filter(j=>i!==j).sort((a,b)=>score(i,b)-score(i,a)||((a-i+6)%6)-((b-i+6)%6))[0]
 }
 function line(i,j,t,broadcast=false){
  post(g,t,i,broadcast?-1:j)
  g.feed.at(-1).room=g.loc[i]
  for(const k of seats)if(k===i||k===j||broadcast)store(k,'statement',{by:i,to:j,t})
 }
 function heardAt(i,j,t){
  const f=R(i,j)
  f.last=t;f.lastTime=now
 }
 function greeting(i,j){
  const a=R(j,i),vis=++a.visits
  let t=plot[j].before
  if(P[j].news){
   const n=a.after=(a.after||0)+1
   const set=grieving[j]
   t=n<=set.length?set[n-1]:g.loc[j]===6&&!a.returned?returns[j]:a.asked.alibi?'You’ve got my account of the blackout. What else have you heard?':'We keep meeting at the worst possible moments.'
   if(t===returns[j])a.returned=true
   if(n>1&&a.comfort&&n===2)t=['I took your advice. I’ve put the pencil down.','I’m glad it’s you. Sit with me a moment.','Thank you for waiting for me.','I appreciated your discretion earlier.','Will you stay a moment?','I’ve made tea. There’s enough for two.'][j]
  }else if(P[j].heard)t='Did you hear someone calling from the library?'
  else if(vis>1)t=opening[j][Math.min(3,vis-2)]
  if(a.promise==='broken'&&!a.brokenSaid){t='You gave me your word. Now the whole table has seen it.';a.brokenSaid=true}
  else if(a.fresh){t='I read what you showed me. Keep your voice down.';a.fresh=false}
  else if(a.refused&&a.refused>now-90000)t='You wouldn’t answer me earlier. Why should I answer you now?'
  else if(a.reply&&vis>1&&!a.recalled){t='Last time you said, “'+a.reply+'” Is that still your account?';a.recalled=true}
  else if(a.resent>=2&&vis>1)t=doubtLines[j]+' What is it this time?'
  if(j===1&&!P[j].news&&vis===2&&i!==0)t='Back already? I thought you wanted a moment alone.'
  if(a.said[t]&&a.last)t=vis%2?'We’ve spoken '+(vis-1)+' times. What have you learned since?':'Before we go on, what did you make of my last answer?'
  if(a.said[t])t='We’ve spoken '+(vis-1)+' times. Shall we start with the '+rooms[g.loc[i]].toLowerCase()+'?'
  a.said[t]=true;a.greeting=t
  store(j,'met',{i,room:g.loc[i],t});store(i,'met',{j,room:g.loc[i],t})
 }
 function tell(i,j,q,t,id){
  const a=R(j,i),topic=q+(id||'')+(q==='place'?g.loc[i]:''),n=a.asked[topic]=(a.asked[topic]||0)+1
  const privateNow=!hearing&&seats.every(k=>k===i||k===j||!allHere(k,i))
  if(q==='inform'){check(phase===3&&P[i].news&&!P[j].news);know(j,i,now);t=j===1?'He’s dead. Is that what you’re telling me?':grieving[j][0]}
  if(q==='comfort'){check(!!P[j].news);if(!a.comfort){a.trust++;a.resent=Math.max(0,a.resent-1)}a.comfort++;t=sympathies[j]}
  if(q==='place'){
   const here=g.loc[i]
   t=here===6&&P[j].news?returns[j]:here===5?'If you’re looking for the accounts, mind the drawer.':here===4?'Try counting the rests between the notes.':here===1?'They’ve left the seventh place laid.':'I’d rather speak without someone at the door.'
  }
  if(q==='other'){
   const f=R(j,+id),last=P[j].lastAt[id]
   if(last)(P[i].reports??={})[id]={by:j,room:last.room,at:now}
   t=last?'I saw '+first[id]+' in the '+rooms[last.room].toLowerCase()+'. That was a while ago.':f.reports.at(-1)?.text||'I can’t put a time to it. Ask them yourself.'
  }
  if(q==='clarify')t=a.last?'You heard me. “'+a.last.slice(0,128)+'”':'Which part of my account did you mean?'
  if(q==='press'){a.resent++;a.doubt++;a.fear++;t=['You’ll need more than a headline.','An accusation? In my own house?','I can show you the books. Don’t shout.','I’ll answer that in front of witnesses.','Now we’re getting to the refrain.','You might ask who had the keys.'][j]}
  if(q==='hard'&&hearing&&!id&&!a.comfort)t=['I won’t give you a source in public.','With all of them listening? No.','Those are private accounts.','You may take that down as a refusal.','We can talk after the others go.','I won’t discuss the household at this table.'][j]
  if(q==='hard'&&privateNow&&a.trust>=3&&a.comfort&&!id)t=plot[j].hard
  if(q==='alibi'&&!P[j].news&&phase===3)t='There was a bell. What’s happened?'
  if(q==='alibi'||q==='answer'||q==='hard'){
   if(n>=3&&t!==a.answers?.[topic]&&a.fresh){t='That changes things. '+t;a.fresh=false}
   else if(n>=3){a.resent++;a.trust--;t=n===3?doubtLines[j]+' You have my answer.':'That’s '+n+' times you’ve asked. I’m done with that subject.'}
   else if(n===2){
    const prior=a.answers?.[topic]
    t=prior===t?insist[j]+' '+(q==='alibi'?['Both hands were full. I can show you the page.','I won’t name the person I was waiting for.','Three seconds. I counted them.','I heard the piano. That is all I can swear to.','The stairs. You can ask who came looking.','I know that bell better than you do.'][j]:'I have nothing to add.'):insist[j]+' '+t
   }
  }else if(n>1&&q!=='clarify')t=n===2?insist[j]+' '+t:'We’ve been over this '+n+' times. Give me a moment.'
  if(q==='press'&&a.avoidance&&!a.avoidance.resolved&&!a.avoidance.raised){
   a.avoidance.raised=true;t=exchanges.recall[j]
  }
  ;(a.answers??={})[topic]=t;heardAt(j,i,t)
  return t
 }
 function typed(i,j,msg,publicRoom,ask){
  if((P[i].snippets||[]).some(v=>v.who===j)&&/overheard|heard you|talking about|what did you mean by/i.test(msg))return riffs.overheard[j]
  const shared=g.shown.filter(x=>x.startsWith(i+':'+j+':')).map(x=>x.split(':')[2])
  const respond=(q,id)=>phase===3&&!P[j].news&&['hard','evidence','press'].includes(q)?'What’s happened? I heard a bell.':ask(q,id)
  return freeQuestion({msg,i,j,phase,here:g.loc[i],other:P[j].lastAt,memory:R(j,i),news:P[j].news,shared,publicRoom,canInform:phase===3&&!P[j].news&&!!P[i].news,ask:respond,seen:P[j].news?.by==='saw'})
 }
 function address(i,j,k,v={}){
  if(i===j||!allHere(i,j)||data.calls[i]||!agent(j)&&!['request','askAlibi','ally','confirm'].includes(k))return
  const a=R(j,i)
  const what={desk:'That’s Blackwood’s private drawer. Did he ask you to open it?',watch:'That watch in your hand. Where did you get it?',tear:'I saw the paper come apart. What was on it?',hide:'What did you just put in your pocket?',listen:'I saw you at the door. How much did you hear?',glass:'Why move that glass?',follow:'That’s two rooms now. Are you following me?',story:interests[i],alibi:'Where were you when the lights went out?',witness:'Was anyone there who can confirm that?',bargain:'Keep my paper off the public board. I’ll tell you what I know. Agreed?',request:'Could we speak in private?',askAlibi:'Where were you when the lights went out?',ally:'Can we agree to keep our private papers off the board?',confirm:'Can you confirm that '+first[v.subject]+' was in the '+rooms[v.room]?.toLowerCase()+' when the lights went out?',proof:'Have you anything you can show me?',meeting:'That’s the second time I’ve seen you together. What are you arranging?',conflict:'Earlier you said, “'+(v.claim||'')+'” '+(v.report||'')+' Would you care to reconsider?',verify:'Were you with '+first[v.subject]+' in the '+rooms[v.room]?.toLowerCase()+' when the lamps failed?',accuse:v.reason}
  if(k==='eaves')what.eaves=riffs.gap[j]
  if(k==='follow')what.follow=exchanges.follow[j]
  if(!what[k])return
  data.calls[i]={id:++data.sequence,j,k,text:what[k],phase,at:Date.now(),...v}
  const call=data.calls[i]
  call.state='awaiting'
  if(a.retry&&agent(j))call.text=exchanges.return[j]+' '+call.text
  store(j,'question',{to:i,id:call.id,text:call.text})
  a.lastAsked=k
 }
 function choices(i,x){
  const q=answers(i,x)
  const add=(id,text)=>{if(!q.some(([k])=>k===id))q.push([id,text])}
  if(agent(x.j)){
   add('partial','I can only tell you part of it.')
   add('counter','What makes you ask?')
  }
  add('refuse','I’d rather not say.')
  add('quiet','Remain silent')
  if(x.k!=='accuse')add('leave','Walk away')
  return q
 }
 function answers(i,x){
  if(!x)return []
  const q=[],add=(id,t)=>q.push([id,t]),j=x.j,f=R(j,i)
  if(x.k==='ally'){add('yes','Yes. You have my word.');add('no','I can’t promise you that.');return q}
  if(x.k==='confirm'){add('yes','Yes, I saw them there.');add('no','No, I didn’t see them.');add('blur','I can’t be certain.');return q}
  if(x.k==='request'){add('yes','Yes. Between us.');add('no','I’d rather have a witness.');return q}
  if(x.k==='bargain'){add('pact','Leave it with me. I’ll keep it between us.');add('counter','Tell me what you know first.')}
  if(x.k==='story')coverStories[i].forEach((t,n)=>add('account'+n,t))
  if(x.k==='verify'){add('yes','Yes. We were together.');add('no','No. I can’t place them there.');add('blur','I remember a voice. I couldn’t say whose.')}
  if(['alibi','conflict','accuse','askAlibi'].includes(x.k)){
   const allowed=[...new Set([P[i].black,1,...P[i].visits.map(v=>v.room),6,2,5])].filter(Boolean)
   for(const r of allowed.slice(0,5))add('place'+r,'I was in the '+rooms[r].toLowerCase()+'.')
   if(f.reply)add('stand','I stand by what I told you.')
  }
  if(x.k==='witness'||x.k==='accuse')for(const n of seats)if(n!==i&&n!==j&&P[i].lastAt[n])add('with'+n,'Ask '+first[n]+'. We were together.')
  if(x.k==='witness')add('alone','I was alone. I can’t prove it.')
  const story={
   eaves:['I’ve only just come in.','I heard the last few words.','I was listening, yes.'],
   desk:['I was looking for a letter.','I was checking whether it was locked.','He asked me to.'],
   tear:['I tore it. It wasn’t mine to read.','It came apart in my hands.'],
   watch:['It was by the desk.','I’m keeping it safe.','He gave it to me.'],
   hide:['A private letter.','Just my own things.'],
   listen:['Enough to have questions.','I was waiting to knock.'],
   glass:['I wanted to see the rim.','Someone asked me for it.'],
   follow:['We seem to be looking for the same thing.','I wanted a word with you alone.'],
   meeting:['We exchanged papers.','It concerns neither you nor this inquiry.']
  }
  ;(story[x.k]||[]).forEach((t,n)=>add('account'+n,t))
  if(['proof','conflict','accuse','alibi'].includes(x.k))for(const id of g.seen[i])if(!g.shown.includes(i+':'+j+':'+id))add('doc'+id,'Read this. '+sheets[id][1]+'.')
  if(x.k==='accuse')for(const n of seats)if(n!==i&&n!==j)add('name'+n,'I’d ask '+first[n]+' to account for the interval.')
  if(x.k!=='proof')add('counter',x.k==='accuse'?'Show the table your proof.':'Why do you want to know?')
  add('refuse','I’m not answering that.');add('quiet','Remain silent')
  return q
 }
 function answer(i,a){
  const x=data.calls[i],j=x?.j
  check(x&&x.id===a.n&&allHere(i,j)&&x.phase===phase,'They’ve moved away.')
  const f=R(j,i),broadcast=x.k==='accuse'
  const custom=a.text!=null
  if(custom)check(typeof a.text==='string'&&a.text.trim()&&a.text.length<=260)
  const utterance=custom?a.text.trim().replace(/[\x00-\x1f]+/g,' '):''
  const parsed=custom?parseAnswer(utterance,x,i):null
  if(custom)a.reply=parsed.code
  const dodge=custom&&(/\b(ask(?:ing)?|question(?:ing)?|speak(?:ing)? to|talk(?:ing)? to|look(?:ing)? at)\b.*\b(instead|him|them|her|vera|ada|nell|bram|luc|someone|yourself)\b|what about|none of this matters|change the subject/i.test(utterance)||/^(?:how|why|what|which|where|who|when)\b/i.test(utterance)&&utterance.includes('?'))
  const intent=custom?(/(?:scared|terrified|afraid|frightened)/i.test(utterance)?'fear':/private|promised|confidence|protect/i.test(utterance)?'privacy':/rephrase|say that again|don.t understand|what do you mean/i.test(utterance)?'clarify':/unfair|no right|outrageous/i.test(utterance)?'refuse':dodge&&f.fresh&&/evidence|paper|letter|document|ledger|record|photo/i.test(utterance)?'redirect':dodge?'counter':null):null
  if(intent)a.reply=intent
  if(custom&&parsed.code.startsWith('place')&&!dodge)a.reply=parsed.code
  if(custom&&a.reply==='free'&&['alibi','conflict','witness','verify'].includes(x.k))a.reply='blur'
  const item=a.reply==='later'&&!broadcast?['later',utterance||'Can this wait?']:custom?[a.reply,utterance]:choices(i,x).find(([id])=>id===a.reply)
  check(item)
  const [code,t]=item
  delete data.calls[i];data.quiet[i]=now+49000
  if(!broadcast&&x.k!=='request'&&agent(j)){line(j,i,x.text);g.feed.at(-1).performed=true}
  if(code!=='quiet'&&code!=='leave')line(i,j,t,broadcast)
  else{post(g,code==='leave'?'Turns away without answering.':'Remains silent.',i,broadcast?-1:j);g.feed.at(-1).action=true}
  store(j,'reply',{i,code,t,q:x.text})
  store(i,'my statement',{to:j,code,t,claim:code.startsWith('place')?+code.slice(5):null,contraryToMemory:code.startsWith('place')&&P[i].black!==+code.slice(5)})
  if(!agent(j)){
   if(code==='yes')R(i,j).trust++
   if(x.k==='ally'&&code==='yes'){
    R(i,j).promise=R(j,i).promise='kept'
    R(i,j).loyal++;R(j,i).loyal++
   }
   if(x.k==='askAlibi'&&code.startsWith('place'))R(j,i).place=+code.slice(5)
   if(x.k==='confirm')R(j,x.subject).reports.push({source:i,text:t,at:now,room:x.room})
   return
  }
  const memory=(f.questions??=[])
  const rec={at:now,question:x.original||x.text,kind:x.k,code,answer:t,status:({quiet:'ignored',leave:'interrupted',later:'deferred',refuse:'refused',partial:'partial',counter:'deflected',fear:'fear',privacy:'private',clarify:'unclear',redirect:'redirected',blur:'uncertain'})[code]||'answered'}
  memory.push(rec);if(memory.length>40)memory.shift()
  if(code.startsWith('doc'))rec.status='redirected'
  const unresolved=rec.status!=='answered'
  if(unresolved){
   f.avoidance={kind:x.k,code,at:now,id:x.id,question:rec.question}
   if(!broadcast&&!x.returned)f.retry={k:x.k,subject:x.subject,room:x.room,claim:x.claim,report:x.report}
  }else{
   for(const prior of memory)if(prior.kind===x.k&&prior!==rec&&prior.status!=='answered')prior.resolved=now
   if(f.avoidance?.kind===x.k){f.avoidance.resolved=true;f.refused=0;f.trust+=.35}
   if(f.retry?.k===x.k)delete f.retry
  }
  if(['counter','clarify','fear','privacy','redirect'].includes(code)&&!broadcast){
   const n=(x.dodges||0)+1,evasive=code==='counter'
   const phrase=code==='redirect'?riffs.redirect[j]:code==='fear'?riffs.worry[j]:code==='privacy'?exchanges.refuse[j]:code==='clarify'?exchanges.wait[j]:n>1?riffs.twice[j]:riffs.evade[j]
   if(evasive){f.resent+=.3*n;f.doubt+=.22*n;f.trust-=.18*n}
   if(code==='fear')f.comfort+=.4
   if(code==='privacy')f.respect+=.35
   if(code==='redirect'){f.fresh=false;f.respect+=.6}
   if(n<2&&(code==='clarify'||evasive&&[0,1,3,4].includes(j))){
    data.calls[i]={...x,id:++data.sequence,dodges:n,original:rec.question,text:phrase+' '+rec.question,at:now,reminded:false}
   }else{line(j,i,phrase);f.outcome=phrase}
   return
  }
  if(['quiet','refuse','later','leave'].includes(code)){
   const loss=code==='later'?.25:code==='leave'?1.4:code==='quiet'?[.65,.9,.12,1.15,.55,.15][j]:.8
   f.avoidance={kind:x.k,code,at:now,id:x.id,question:x.text}
   f.refused=now;f.doubt+=loss;f.trust-=loss*.7;f.resent+=loss
   if(code==='quiet'&&[2,5].includes(j))f.fear+=.4
   if((code==='later'||code==='leave'&&[1,3,5].includes(j))&&!x.returned&&!broadcast){
    f.retry={k:x.k,subject:x.subject,room:x.room,claim:x.claim,report:x.report}
   }
   if(x.k==='verify')resolveWitness(j,x.subject,i,x,0)
   const remark=exchanges[code][j]
   line(j,i,remark,broadcast);f.outcome=remark
   if(data.walk[j])data.walk[j].until=time+6+j
   return
  }
  f.reply=t;f.recalled=false
  const place=code.startsWith('place'),friend=code.startsWith('with')
  let next='',response='',args={}
  if(code==='partial'){f.cred-=.2;response=exchanges.partial[j]}else if(custom&&['free','blur'].includes(code)){
   if(['alibi','conflict','witness','verify','accuse'].includes(x.k)&&!f.prompted){
    f.prompted=true
    const prompt=x.k==='witness'?'Was there anyone with you? A name, if you please.':x.k==='verify'?'Did you see them yourself?':'Which room were you in when the lights failed?'
    data.calls[i]={...x,id:++data.sequence,at:now,text:prompt}
    if(broadcast)line(j,i,prompt,true)
    return
   }
   f.prompted=false
   response=x.k==='story'?warmLines[j]:x.k==='bargain'?'Then we haven’t an agreement.':doubtLines[j]
  }else if(place){
   const r=+code.slice(5),old=f.place
   f.place=r;f.claim=t
   if(old&&old!==r){rec.status='contradicted';f.doubt+=3;f.cred--;f.reports.push({text:'You gave me two rooms for the same minute.'});response='A moment. The first time you said the '+rooms[old].toLowerCase()+'.'}
   else if(P[j].atDark?.includes(i)&&P[j].black!==r){f.doubt+=3;response='But I could see you when the light failed.'}
   else if(P[j].atDark?.includes(i)){f.confidence+=2;response='Yes. I remember seeing you.'}
   else response='The '+rooms[r].toLowerCase()+'. Very well.'
   if(parsed?.witness!=null){
    const who=parsed.witness
    P[j].check.push({who,subject:i,room:r,claim:t})
    response+=' I’ll speak to '+first[who]+' myself.'
   }else if(!broadcast)next='witness'
  }else if(code==='alone'){
   response=['I’ll put that down.','Then it’s your word alone.','One person, then.','Uncorroborated. Very well.','A solo, then.','I see.'][j]
  }else if(friend){
   const who=+code.slice(4)
   P[j].check.push({who,subject:i,room:f.place||P[j].black||1,claim:f.claim||t})
   response='I’ll speak to '+first[who]+' myself.'
  }else if(code.startsWith('doc')){
   show(g,i,j,code.slice(3));f.cred++;f.trust++;f.doubt=Math.max(0,f.doubt-2)
   response='Let me read both sides before I say anything else.'
  }else if(code==='pact'){
   f.promise='kept';f.trust+=2;f.loyal+=2
   const doc=g.seen[j].find(d=>core.includes(d)&&!own(g,i,d))||personal[j]
   if(!own(g,i,doc))show(g,j,i,doc)
   response='Then keep it safe. I’ll put in a word for you.'
  }else if(x.k==='verify'){
   resolveWitness(j,x.subject,i,x,code==='yes'?1:code==='no'?-1:0)
   response='Thank you. I’ll tell them what you said.'
  }else if(code.startsWith('name')){
   const target=+code.slice(4)
   for(const n of seats)if((broadcast||n===j)&&n!==target&&n!==i&&R(n,i).cred>0)R(n,target).doubt+=.65
   response='They can answer for themselves.'
  }else if(code==='quiet'||code==='refuse'){
   f.refused=now;f.resent++;f.doubt+=1;f.trust--;response=doubtLines[j]
  }else if(code==='counter'){
   response=broadcast?'That is my account. You can ask the others.':f.facts.at(-1)?.text||'Because I’m going to have to answer the same question.'
   if(!broadcast&&x.k!=='proof'&&!x.returned)next='proof'
  }else if(code==='stand')response='Then I’ll put both accounts before the table.'
  else{
   if(code==='account0'){f.trust++;f.cred++}
   if(x.k==='eaves'){
    const guarded=code==='account2'||/listening|heard the whole/i.test(t)
    f.resent+=guarded?.7:0;f.respect+=guarded?.4:.1;f.trust+=guarded?-.25:.25
    f.heardClaim=t
   }
   if(x.k==='story'&&code==='account1')f.motive++
   response=score(j,i)>1?doubtLines[j]:warmLines[j]
  }
  if(broadcast)for(const n of seats)if(n!==i&&n!==j){
   const listener=R(n,i)
   listener.doubt+=code==='quiet'||code==='refuse'?1:code.startsWith('doc')?0:-.4
   if(code==='stand')listener.respect+=.5
  }
  if(next){address(i,j,next,args);data.calls[i].text=response+' '+data.calls[i].text}
  else line(j,i,response,broadcast)
  f.outcome=response
  if(data.walk[j])data.walk[j].until=time+(next?40:14)
 }
 function resolveWitness(j,i,w,x,vote){
  const f=R(j,i)
  const text=first[w]+(vote===1?' confirms it.':vote===-1?' says you weren’t together.':' can’t confirm that.')
  f.reports.push({text,source:w,at:now});f.confidence+=vote*2
  f.doubt+=vote<0?2:0
  if(vote>0&&P[w].atDark?.includes(i)&&P[w].black===x.room){
   f.trust++;f.doubt=Math.max(0,f.doubt-1)
   for(const q of f.questions||[])if(q.kind==='alibi'||q.kind==='witness'){q.resolved=now;q.source=w}
   if(['alibi','witness'].includes(f.retry?.k))delete f.retry
  }else f.returning={claim:x.claim,report:text}
  store(j,'witness account',{w,i,text})
 }
 // Private conversations are staged first. A listener learns something only
 // when its source has actually delivered the relevant turn.
 const current=r=>data.talk.findLast(c=>c.parts&&!c.done&&c.p===phase&&c.r===r)
 const place=i=>g.places?.[i]||homeSpots[i]
 const busy=i=>Object.values(data.calls).some(x=>x.j===i)||Object.values(data.sessions).some(x=>x.j===i&&x.until>g.cue+data.step*1000)
 const portal=(r,z)=>(g.portals??={})[doorKey(r,z)]??={}
 const active=i=>current(g.loc[i])?.parts.includes(i)
 let stepWalk
 function walk(i,to,t,pace){
  const n=data.walk[i],old=place(i)
  if(n.seenAt>=t-2.3)return distance(old,to)<67&&!n.seated
  stepWalk??=planWalk(g)
  const [xy,rot]=stepWalk(n.r,old,to,pace||[211,180,190,198,214,162][i],seats.filter(k=>k!==i&&g.loc[k]===n.r&&!data.walk[k]?.cross&&g.places?.[k]).map(place))
  if(rot!=null)n.rot=rot
  n.seated=false
  if(!seats.some(k=>k!==i&&g.loc[k]===n.r&&!data.walk[k]?.cross&&distance(xy,place(k))<75&&distance(old,place(k))>distance(xy,place(k)))){
   (g.places??={})[i]=xy
  }
  return distance(place(i),to)<92
 }
 function finished(c,t){
  c.done=true;data.rooms[c.r]=t+13
  for(const k of c.parts){
   P[k].next=t+20+k
   const n=data.walk[k]
   if(n)n.until=Math.max(n.until,t+2+k%3)
  }
 }
 function stage(i,j,t,nearby){
  let r=g.loc[i],a=R(i,j),lines=[],kind='ordinary',event
  if(current(r))return
  const test=P[i].check.find(x=>x.who===j)
  const grievance=R(i,0).avoidance
  const contrary=R(i,0).place&&R(j,0).place&&R(i,0).place!==R(j,0).place
  const choices=duets.filter(([pair,k])=>pair.includes(i)&&pair.includes(j)&&!data.used?.[pair]&&
   !(k==='private'&&a.trust<0)&&(!P[i].news||k==='comfort'||k==='private'))
  if(test){
   event={test};kind='inquiry'
   const {subject,room}=test
   const agree=P[j].atDark?.includes(subject)&&P[j].black===room,close=R(j,subject).loyal>=2&&R(j,subject).trust>=2
   event.vote=agree||close?1:P[j].black!==room?-1:0
   lines=[[i,'Was '+first[subject]+' with you in the '+rooms[room].toLowerCase()+' when it went dark?'],[j,event.vote>0?'Yes. We were together.':event.vote<0?'No. I was somewhere else.':'I couldn’t swear to it.']]
  }else if(P[i].news&&!P[j].news){
   kind='news';lines=[[i,'It’s Gideon. He’s dead. They found him in the library.'],[j,grieving[j][0]]]
  }else if(!P[i].news&&P[j].news)return
  else if(i&&j&&contrary&&!a.compared){
   kind='contradiction';lines=[[i,riffs.check[i]],[j,R(j,0).claim],[i,riffs.disagree[i]]]
  }else if(i&&j&&grievance&&!grievance.shared&&!grievance.resolved&&a.trust>=0&&grievance.code!=='privacy'){
   kind='gossip';event={id:grievance.id,defend:R(j,0).trust+R(j,0).loyal>=1||j===2||j===5}
   lines=[[i,riffs.gossip[i]],[j,event.defend?riffs.defend[j]:riffs.probe[j]]]
  }else if(P[j].news&&j===1&&!a.comforted){
   kind='comfort';lines=[[i,'Vera… would you like me to stay?'],[j,'Please. Just until they stop talking about him.']]
  }else if(P[i].news&&!a.exchanged){
   kind='account'
   lines=[[i,['Where did the bell find you?','When did you last see my father?','How many seconds between the two bells?','Account for the blackout, please.','Did the music stop before the lights went?','Who else was in the passage?'][i]],[j,plot[j].alibi]]
  }else if(choices.length){
   const [pair,k,...text]=choices[0]
   ;(data.used??={})[pair]=true
   kind=k;lines=text.map((v,n)=>[+pair[n%2],v])
  }else return
  const parts=[i,j]
  if(['ordinary','argument'].includes(kind)){
   const z=nearby.find(k=>k!==j&&P[k].next<=t&&!busy(k)&&distance(place(k),place(j))<450&&!P[k].joined)
   if(z!=null){parts.push(z);P[z].joined=true;lines.splice(2,0,[z,riffs.join[z]])}
  }
  const c={parts,i,j,id:++data.sequence,r,p:phase,at:t,kind,event,lines,index:0,state:'approach',noticed:{},soft:['private','gossip','contradiction'].includes(kind)}
  data.talk.push(c);data.talk=data.talk.filter(v=>!v.done||t-v.at<120).slice(-24)
  for(const k of parts)data.walk[k].until=Math.max(data.walk[k].until,t+5)
 }
 function deliver(c,t){
  const {i,j,event:e,index:n,kind:k}=c,a=R(i,j),b=R(j,i),stamp=g.cue+t*1000
  const [who,words]=c.lines[n]
  for(const h of c.parts)if(h!==who)store(h,'heard',{by:who,text:words,r:c.r,at:stamp})
  if(!n&&k==='news')know(j,i,stamp)
  if(!n&&k==='gossip'){
   const f=R(i,0),p=R(j,0)
   if(f.avoidance?.id===e.id)f.avoidance.shared=j
   p.reports.push({source:i,text:words,at:stamp,confidence:b.cred})
   if(!e.defend&&b.cred>0){p.doubt+=.32;p.followUp=true}
  }
  if(n===1){
   if(k==='gossip'&&e.defend){R(i,0).doubt=Math.max(0,R(i,0).doubt-.35);b.respect++}
   if(k==='contradiction'){
    a.compared=true;const f=R(i,0)
    f.reports.push({source:j,text:words,at:stamp})
    if(b.cred>0){f.doubt+=1.35;f.returning={claim:f.claim,report:words}}
   }
   if(k==='inquiry'){
    resolveWitness(i,e.test.subject,j,e.test,e.vote)
    P[i].check=P[i].check.filter(x=>x.who!==j||x.subject!==e.test.subject)
   }
   if(k==='comfort'){a.comforted=true;b.comfort++;b.trust++;b.loyal+=.3}
   if(k==='account'){a.exchanged=true;a.last=words}
   if(k==='argument'){b.resent++;a.trust-=.4;b.trust-=.6}
   if(k==='ordinary'||k==='private'){a.trust+=.25;b.respect+=.3}
  }
 }
 function pause(c,i,t,mode){
  if(c.pause!=null)return
  c.pause=i;c.pausedAt=t;c.state='pause';delete c.line
  if(mode)c.line={who:mode[0],words:mode[1],start:t,end:t+4,aside:true}
 }
 function runScene(c,t){
  const {i,j,parts,r}=c,stamp=g.cue+t*1000
  if(parts.some(k=>!data.walk[k]||g.loc[k]!==r||data.walk[k].cross))return finished(c,t)
  for(const k of parts)data.walk[k].until=Math.max(data.walk[k].until,t+2)
  if(c.pause!=null){
   if(c.line&&t>=c.line.end)delete c.line
   if(t-c.pausedAt>42)return finished(c,t)
   if(allHere(i,c.pause)||parts.some(k=>g.booked?.[k]?.until>stamp||busy(k))){c.lastHere=t;return}
   if(t-(c.lastHere??c.pausedAt)<3)return
   if(c.resumed)return finished(c,t)
   c.resumed=true;c.soft=true
   c.lines.splice(c.index,0,...(c.pause===0?[[i,riffs.concern[i]],[j,riffs.caution[j]]]:[]),[i,riffs.again[i]])
   c.pause=null;c.state='approach';c.at=t
  }
  if(parts.some(k=>g.booked?.[k]?.until>stamp||busy(k)))return
  const anchor=place(j)
  if(c.state==='approach'){
   let ready=true
   for(const k of parts)if(k!==j){
    const d=distance(place(k),anchor)
    if(d>345||d<100){
     ready=false
     walk(k,[anchor[0]+(anchor[0]>1480?-1:anchor[0]<320?1:place(k)[0]>anchor[0]?1:-1)*185,anchor[1]],t)
    }
   }
   if(!ready){if(t-c.at>18)finished(c,t);return}
   c.state='live';c.start=t
  }
  if(c.line&&t>=c.line.end){
   if(!c.line.aside){deliver(c,t);c.index++}
   delete c.line
  }
  if(c.index>=c.lines.length)return finished(c,t)
  if(!c.line){
   const [who,words]=c.lines[c.index]
   const cutIn=c.kind==='argument'&&c.index===1
   c.line={who,words,start:t,end:t+Math.max(3,Math.ceil(words.length/13)+1)-(cutIn?1:0)}
  }
 }
 function notice(i,j,face,gap,stamp){
  const c=current(g.loc[i])
  if(!c||c.state!=='live'||!c.parts.includes(j)||c.noticed[i]!=null||g.latches?.[i]?.open)return
  const visit=P[i].visits.at(-1),entry=visit?.room===c.r&&time-visit.t<4&&visit.t>c.at
  const hearing=entry&&!visit.quiet?([320,445,330,470,280,510][j]-(c.kind==='argument'?195:0)):0
  if(!face&&gap>hearing)return
  c.noticed[i]=j;c.lookAt=i;c.glance=time
  R(j,i).overheardAt=stamp
  const reaction=(c.id+j+P[j].visits.length)%6,soft=c.soft
  if((!entry&&time-c.start<1)||!soft&&reaction===0)return
  if(!soft&&reaction<4||soft&&reaction===1&&R(j,i).trust>=0)return
  if(reaction===5&&!data.calls[i]&&!g.ready.includes(i)&&gap<300&&(data.quiet[i]||0)<=stamp){
   pause(c,i,time);address(i,j,soft?'eaves':'story');return
  }
  if(soft||reaction===4)pause(c,i,time,[j,reaction===2?riffs.cover[j]:riffs.greet[j]])
 }
 function heardScene(i,near){
  const r=g.loc[i],h=place(i)
  let c=current(r)
  if(![1,3,5].includes(phase)||g.latches?.[i]?.open)return null
  if(!c?.line){
   const other=doors[r]?.find(z=>current(z)?.line&&distance(h,gate(r,z))<265)
   if(other)c=current(other)
  }
  if(!c)return null
  const local=r===c.r,visible=local&&c.parts.every(k=>near.includes(k))
  const out=visible?{id:c.id,parts:c.parts,i:c.i,j:c.j,at:c.at,
   playing:c.state==='live',expression:c.kind==='argument'?[4,13,7,13,4,7][c.line?.who]:c.kind==='comfort'?2:null,
   walking:c.state==='live'&&c.kind==='ordinary'&&c.parts.length===2&&c.index>0&&r!==1,
   turn:c.index,look:c.lookAt===i&&time-c.glance<2.2?c.noticed[i]:null}:null
  const l=c.line
  if(!l||time>=l.end)return out
  const z=l.who,report=P[i].audible?.[z]
  const gap=local?(report?.r===r&&now-report.time<3000?report.gap:distance(h,place(z))):distance(h,gate(r,c.r))+distance(gate(c.r,r),place(z))*.39
  const door=local?null:g.portals?.[doorKey(r,c.r)],open=door?.open||door?.ajar||door?.until>now
  const reach=local?(c.soft?(r===4?555:465):695):open?545:355
  const words=gap>reach?'':gap>reach*.55||!local&&!open?snatch(l.words):l.words
  if(!words&&!out)return null
  if(!words)return {...out,silent:z}
  return {...out,id:c.id,at:c.at,line:{speaker:local?z:null,voice:z,words,soft:c.soft,pan:local?0:edgeSide(r,c.r),muffled:!local&&!open,start:l.start,end:l.end}}
 }
 function movement(i,r,t,from){
  const a=P[i]
  a.visits.push({room:r,p:phase,t});a.visits=a.visits.slice(-28)
  if(phase===3&&r===6)know(i,'saw',g.cue+(t+1)*1000)
  if(r===1&&from&&phase===1)a.returnedToDinner=true
  g.loc[i]=r
  ;(g.places??={})[i]=(from?gate(r,from):homeSpots[i]).slice(0,2)
  data.walk[i]={r,from,at:t,until:t+(phase===3&&!a.news?4:phase===1?23+3*i:16+(i%3)*4),goal:null}
  if(from)(g.ledger??=[]).push([phase,Math.round(t*1000),i,r,...gate(r,from).slice(0,2),'visit'])
 }
 function init(){
  data.walk={};data.rooms={};data.step=-1;data.calls={};data.sessions={};data.talk=[];data.quiet={}
  for(const i of seats){
   const a=P[i];a.next=phase===3?13:6;a.search=0
   if(phase===2){
    a.black=g.loc[i];a.atDark=seats.filter(j=>j!==i&&allHere(i,j)&&a.lastAt[j]?.room===g.loc[i]&&now-a.lastAt[j].time<11000)
   }
   if(phase===3){
    if(g.loc[i]===6)know(i,'saw',now)
    else if(!agent(i))a.heard=now
    a.hearingAt=4+[0,3,1,1,2,2,0,2,3,3][g.loc[i]]*1.2+i*.28
   }
   if(hearing&&!a.news)know(i,'hearing',now)
   if([1,3,5].includes(phase)){
    if(agent(i))movement(i,g.loc[i],0)
    else a.visits.push({room:g.loc[i],p:phase,t:0})
   }
  }
 }
 function advance(t){
  const stamp=g.cue+t*1000
  data.step=t
  for(const c of data.talk)if(!c.done&&c.parts&&c.p===phase)runScene(c,t)
  for(const i of seats){
   const a=P[i],nav=data.walk[i],r=g.loc[i]
   if(!agent(i)||!nav)continue
   if(!a.news&&phase===3&&!a.heard&&t>=a.hearingAt){
    a.heard=stamp;nav.until=t+[3,2,7,4,9,5][i];store(i,'sound',{from:6})
   }
   if(phase===3&&!a.news&&!a.heard)continue
   const urgent=phase===3&&!a.news
   if(nav.cross){
    if(t<nav.cross.end)continue
    const d=portal(r,nav.to)
    if(!crossed(r,nav.to)&&!urgent){
     const slam=a.pair.some(p=>p.resent>2)&&[1,3].includes(i)
     d.open=!slam&&(i===5||i===4)&&!privateDoor(nav.to);d.held=d.open;d.ajar=false
     if(!d.open)g.noise=[...(g.noise||[]).slice(-8),[stamp,r,edgeSide(r,nav.to),slam?'slam':'shut']]
    }
    const to=nav.to
    movement(i,to,t,r)
    if(to!==nav.goal){data.walk[i].goal=nav.goal;data.walk[i].until=t+(urgent?1:4)}
    else if(urgent)data.walk[i].until=t+31+i*3
    continue
   }
   if(nav.answer){
    const z=nav.answer
    if(walk(i,gate(r,z),t)||stamp>nav.answerUntil){
     if(stamp<=nav.answerUntil){const d=portal(r,z);d.open=true;d.locked=false;d.openedAt=stamp}
     delete nav.answer
    }
    continue
   }
   if(active(i))continue
   const held=g.booked?.[i]?.until>stamp||Object.values(data.calls).some(x=>x.j===i)
   if(held){nav.until=Math.max(nav.until,t+3);continue}
   if(nav.to){
    const to=nav.to,d=portal(r,to)
    const arrived=walk(i,gate(r,to),t,urgent?345:null)
    if(!arrived||nav.seenAt>=t-2.3&&!nav.handle){nav.until=t+1;continue}
    if(d.until>stamp||d.locked&&d.lockedUntil>stamp){nav.until=t+2;continue}
    if(privateDoor(to)&&!nav.knock&&!urgent&&!d.open){
     nav.knock=t;g.noise=[...(g.noise||[]).slice(-8),[stamp,to,edgeSide(to,r),'knock']];continue
    }
    if(nav.knock&&t-nav.knock<2)continue
    nav.cross={from:r,to,start:t,end:t+(crossed(r,to)?6:urgent?2:4)}
    d.until=g.cue+nav.cross.end*1000;d.locked=false
    g.noise=[...(g.noise||[]).slice(-8),[stamp,to,edgeSide(to,r),'steps',i,nav.cross.end-t]]
    continue
   }
   if(t<nav.until&&nav.from&&!nav.stationed)nav.stationed=walk(i,homeSpots[i],t)

   if(t>=nav.until){
    const seek=a.check[0]?.who??seats.find(k=>R(i,k).returning||R(i,k).retry||R(i,k).followUp)
    const sight=a.lastAt[seek]
    const lead=leads[i]
    if(!nav.goal||nav.goal===r){
     // Dinner service, an agreed rehearsal and a tray brought back to
     // the table give guests independent reasons to retrace their steps.
     const appointment=phase===1&&r!==1&&t>=[0,135,82,98,152,86][i]&&!a.returnedToDinner
     const target=urgent?6:appointment?1:sight&&sight.room!==r&&stamp-sight.time<98000?sight.room:lead.find(z=>!a.visits.some(v=>v.p===phase&&v.room===z))||lead[(a.visits.length+i)%lead.length]
     nav.goal=target===r?doors[r][0]:target
    }
    const to=urgent&&r===1&&[2,3,5].includes(i)?5:nextRoom(r,nav.goal)
    if(to===r){nav.until=t+9;continue}
    nav.to=to;nav.handle=false;nav.until=t+(urgent?5:9)
    if(!urgent&&privateDoor(to)&&!portal(r,to).open)nav.knock=null
   }
  }
  for(const i of seats){
   const nav=data.walk[i],a=P[i]
   if(!agent(i)||!nav||nav.to||nav.answer||active(i)||busy(i)||g.booked?.[i]?.until>stamp||t-nav.at<3)continue
   const r=g.loc[i]
   if(current(r))continue
   if(a.news&&a.search<2&&t-nav.at>=6&&nav.checked!==true){
    nav.checked=true
    const doc=[...core,...personal].find(id=>sheets[id][0]===r&&!own(g,i,id)&&(phase===5||!'TR'.includes(id)))
    if(doc){remember(g,i,doc);store(i,'examined',{doc,r});a.search++;nav.search=t}
   }
   if(data.calls[i]||Object.values(data.calls).some(c=>c.j===i))continue
   const nearby=seats.filter(j=>agent(j)&&!busy(j)&&!data.walk[j]?.answer&&!Object.values(data.calls).some(c=>c.j===j)&&j!==i&&allHere(i,j)&&!data.walk[j]?.to&&t-data.walk[j]?.at>=3&&!(g.booked?.[j]?.until>stamp))
   for(const j of nearby)if(distance(place(i),place(j))<570)a.lastAt[j]={room:r,time:stamp}
   if(phase===3&&a.news&&stamp-a.news.when<13500)continue
   const partner=nearby.filter(j=>P[j].news&&stamp-P[j].news.when>=11000).find(j=>P[j].next<=t&&a.check.some(q=>q.who===j))??nearby.find(j=>P[j].next<=t&&(!P[j].news||stamp-P[j].news.when>=11000))
   if(partner!=null&&a.next<=t&&t>=(data.rooms[r]||0)&&(a.news||phase===1)){
    const id=data.sequence
    stage(i,partner,t,nearby)
    if(id!==data.sequence){data.rooms[r]=t+12;nav.until=Math.max(nav.until,t+9);data.walk[partner].until=Math.max(data.walk[partner].until,t+9)}
   }
  }
  for(const k of Object.keys(data.calls)){
   const c=data.calls[k]
   if(!allHere(+k,c.j)){
    if(agent(c.j))R(c.j,+k).retry=c
    delete data.calls[k];data.quiet[k]=stamp+18000
   }
  }
 }
 function tick(){
  if(![1,3,5].includes(phase))return
  if(!data.started){init();data.started=phase}
  for(const [i,l] of Object.entries(g.latches||{}))if(l.open&&l.until<now)g.latches[i]={}
  if(data.step>=Math.floor(time))return
  for(let t=Math.max(data.step+1,Math.floor(time)-180);t<=Math.floor(time);t++)advance(t)
  data.step=Math.floor(time)
 }
 function hearingCase(){
  if(!hearing)return
  for(const who of seats)if(agent(who)){
   const j=suspect(who,seats),a=R(who,j)
   if(agent(j)||score(who,j)<1.2||data.calls[j])continue
   const dispute=a.reports.findLast(x=>x.text.includes('two rooms')||x.text.includes('weren’t together'))
   const reason=first[j]+', I’m asking you in front of everyone. '+(dispute?.text||a.facts.at(-1)?.text||(a.refused?'You wouldn’t give me a straight answer.':'I have questions about the interval between the bells.'))+' Will you account for yourself?'
   address(j,who,'accuse',{reason})
   line(who,j,reason,true);g.feed.at(-1).exchange={type:'pitch',target:j}
   for(const n of seats)if(n!==j&&n!==who&&R(n,who).trust>=0)R(n,j).doubt+=.85
   break
  }
 }
 function visits(i,a){
  P[i].observing=!!a.seated
  const rows=Array.isArray(a.view)?a.view.slice(0,5):[]
  for(const o of rows){
   if(!Array.isArray(o))continue
   const [j,gap,face,eye]=o
   if(!seats.includes(j)||j===i||!allHere(i,j)||!Number.isFinite(gap)||gap<0||gap>920)continue
   ;(P[i].audible??={})[j]={time:now,r:g.loc[i],gap}
   if(eye)P[i].lastAt[j]={room:g.loc[i],time:now}
   if(agent(j)&&phase!==2)notice(i,j,face,gap,now)
   if(!agent(j)||!face||gap>590)continue
   const two=R(j,i),earlier=P[j].lastAt[i]
   if(earlier&&earlier.room!==g.loc[i]&&now-earlier.time<28000&&now-(P[j].visits.at(-1)?.t*1000+g.cue)>2000)addFact(j,i,'follow','We’ve crossed paths twice now.',.6)
   P[j].lastAt[i]={room:g.loc[i],time:now}
   if(phase===3&&g.loc[i]===6&&P[j].news&&a.desk)addFact(j,i,'body','I saw you near the desk.',.24)
   if(g.things?.watch?.owner===i&&g.things.watch.slot==='hand')addFact(j,i,'watch','I saw the watch in your hand.',1.2)
   for(const k of seats)if(k!==j&&k!==i&&allHere(k,j)&&P[j].lastAt[k]?.time>=now-2200&&a.speaker===k){
    const old=two.meeting||0
    if(old&&now-old>22000)addFact(j,i,'meeting','You two have spoken more than once.',.45)
    two.meeting=now
   }
  }
  const overheard=heardScene(i,seats.filter(k=>k!==i&&allHere(i,k)))
  if(overheard?.line?.words&&a.heardTurn===overheard.id+'-'+overheard.line.start){
   const list=P[i].snippets??=[]
   if(!list.some(v=>v.id===a.heardTurn))list.push({id:a.heardTurn,who:overheard.line.voice,at:now})
   if(list.length>60)list.shift()
  }
  const focus=preferred(i)
  if(focus&&(!data.sessions[i]||data.sessions[i].until<=now||data.sessions[i].j!==focus[0])){
   data.sessions[i]={j:focus[0],until:now+16500}
   const nav=data.walk[focus[0]]
   nav.until=Math.max(nav.until,time+18)
  }
 }
 function observe(i,a){
  const act=a.type==='threshold'&&a.act==='listen'?'listen':a.type==='object'?(a.id==='drawer'&&a.op==='toggle'&&g.things.drawer.open?'desk':a.op==='tear'?'tear':a.op==='hide'?'hide':a.id==='glass'&&a.op==='take'?'glass':null):null
  if(act)for(const j of seats)if(agent(j)&&j!==i&&allHere(i,j)&&P[j].lastAt[i]?.time>=now-2100&&P[j].lastAt[i].room===g.loc[i]){
   const why={desk:'I saw you open the private drawer.',tear:'I saw you tear up a paper.',hide:'You slipped something into your pocket.',listen:'You stopped to listen at the door.',glass:'I saw you move the glass.'}[act]
   addFact(j,i,act,why,act==='desk'?(phase===1?2.6:.25):act==='glass'?.15:act==='tear'?3:1.4)
  }
 }
 function reason(i,j){
  if(!agent(j)||!allHere(i,j)||!data.walk[j]||data.walk[j].to||data.walk[j].answer||active(j)||data.quiet[i]>now||data.calls[i]||g.ready.includes(i)||g.booked?.[j]?.until>now)return
  const f=R(j,i),a=P[j]
  if(a.lastAt[i]?.room!==g.loc[i]||now-a.lastAt[i].time>(data.sessions[i]?.j===j&&data.sessions[i].until>now?16500:5800))return
  if(phase===3&&(!a.news||now-a.news.when<10500))return
  if(f.retry)return f.retry.k
  if(f.followUp)return a.news?'alibi':'story'
  if(f.returning)return 'conflict'
  if(a.check.some(x=>x.who===i))return 'verify'
  const fact=f.facts.find(q=>!q.raised&&q.type!=='body'&&q.p===phase&&now-q.at<130000)
  if(fact)return fact.type
  if(phase===1&&!P[i].observing&&!f.intro&&time>=12+i+j*1.8)return 'story'
  if(a.news&&time>14&&!f.checked)return 'alibi'
  if(a.news&&time>37&&!f.promise&&!f.pactOffered&&f.trust>=1&&!(personal[j] in g.pins))return 'bargain'
 }
 function preferred(i){
  const reserved=data.sessions[i]
  if(reserved&&reserved.until>now&&reason(i,reserved.j))return [reserved.j,reason(i,reserved.j)]
  return seats.filter(j=>!Object.entries(data.sessions).some(([k,v])=>+k!==i&&v.until>now&&v.j===j)).map(j=>[j,reason(i,j)]).filter(q=>q[1]).sort((a,b)=>{
   const rank=k=>k==='conflict'||k==='verify'?0:['story','alibi','bargain'].includes(k)?2:1
   return rank(a[1])-rank(b[1])||score(b[0],i)-score(a[0],i)
  })[0]
 }
 function act(i,a){
  const j=a.j
  if(a.type==='encounter'){
   const pick=preferred(i)
   if(!pick||pick[0]!==j||!a.view?.some(([who,d,,seen])=>who===j&&seen&&d<296))return
   const kind=pick[1],f=R(j,i),m=P[j],old=f.retry
   const test=m.check.find(q=>q.who===i)
   const context=old?{room:old.room,subject:old.subject,claim:old.claim,report:old.report}:kind==='verify'?test:kind==='conflict'?f.returning:{}
   address(i,j,kind,{...context,returned:!!old})
   if(!data.calls[i])return
   delete data.sessions[i];delete f.retry;delete f.followUp
   if(kind==='story')f.intro=true
   if(kind==='alibi')f.checked=true
   if(kind==='bargain')f.pactOffered=true
   if(kind==='conflict')delete f.returning
   if(kind==='verify')m.check.splice(m.check.indexOf(test),1)
   for(const fct of f.facts)if(fct.type===kind)fct.raised=true
   data.walk[j].until=time+54
   return
  }
  if(a.type==='remind'){
   const c=data.calls[i]
   check(c&&c.id===a.n&&agent(c.j)&&!c.reminded&&allHere(i,c.j))
   c.reminded=true;store(c.j,'prompt',{to:i,id:c.id})
   return
  }
  if(a.type==='respond'){answer(i,a);return}
  if(['askAlibi','ally','confirm','tellDeath'].includes(a.type)){
   check(seats.includes(j)&&i!==j&&allHere(i,j)&&!agent(j))
   if(a.type==='ally')check(!R(i,j).promise&&!R(j,i).promise)
   if(a.type==='tellDeath'){
    check(phase===3&&P[i].news&&!P[j].news)
    line(i,j,'Gideon is dead. In the library.');know(j,i,now);return
   }
   check(!data.calls[j],'They’re already speaking with someone.')
   const subject=a.subject
   if(a.type==='confirm')check(seats.includes(subject)&&subject!==i&&subject!==j&&R(i,subject).place)
   if(a.type!=='ally')check(phase>=3)
   address(j,i,a.type,a.type==='confirm'?{subject,room:R(i,subject).place}:{})
   line(i,j,data.calls[j].text);return
  }
  if(a.type==='inviteTalk'){
   check(!agent(j)&&seats.includes(j)&&i!==j&&allHere(i,j)&&!data.calls[j])
   address(j,i,'request');line(i,j,'Could we speak in private?');return
  }
  if(a.type==='challengePair'){
   const pair=current(g.loc[i])
   check(pair&&pair.id===a.n&&pair.parts.some(k=>P[i].audible?.[k]?.gap<=365&&P[i].audible[k].time>=now-3500))
   const who=pair.line?.who??pair.i
   check(['What did you hear?','I can speak for myself.','Whose account is that?'].includes(a.text))
   line(i,who,a.text)
   line(who,i,riffs.overheard[who])
   pause(pair,i,time);return
  }
 }
 function after(i,a,prev){
  if(g.p!==prev){
   init();data.started=phase;data.rooms={}
   if(hearing)hearingCase()
   return
  }
  const j=a.j
  if(a.type==='move'){if(g.loc[i]===6&&phase===3)know(i,'saw',now);P[i].visits.push({room:g.loc[i],p:phase,t:time,quiet:!!g.quietEntry?.[i]});for(const h of seats)if(agent(h)&&P[h].lastAt[i]?.time>now-2000&&P[h].lastAt[i]?.room!==g.loc[i])store(h,'departure',{i,r:P[h].lastAt[i].room})}
  if(['meet','typed','ask','show'].includes(a.type)&&active(j))pause(current(g.loc[j]),i,time)
  if(a.type==='meet'){greeting(i,j);P[i].lastAt[j]={time:now,room:g.loc[i]};P[j].lastAt[i]={time:now,room:g.loc[i]}}
  if(a.type==='show'){const r=R(j,i);r.fresh=true;r.trust++;r.cred++;r.respect++;r.doubt=Math.max(0,r.doubt-1);store(j,'shown',{i,id:a.id})}
  if(a.type==='chat')for(const n of seats)if(n===i||n===j||j===-1)store(n,'message',{by:i,text:g.feed.at(-1).t})
  if(a.type==='pin')for(const n of seats)if(personal[n]===a.id&&R(n,i).promise==='kept'){
   const f=R(n,i);if(!agent(n))R(i,n).promise='broken';f.promise='broken';f.resent+=4;f.loyal=0;f.trust=-3
   if(hearing&&agent(n))line(n,i,'I gave you that in confidence. You gave it to the room.',true)
  }
  if(a.type==='pitch')for(const n of seats)if(n!==i){R(n,i).resent+=n===j?1:0;R(n,j).doubt+=R(n,i).trust>=0?.8:0}
  if(a.type==='object')store(i,'handling',{what:a.id,op:a.op})
  observe(i,a)
 }
 function project(i,near){
  const call=data.calls[i],valid=call?.phase===phase&&near.includes(call.j)
  const seeker=preferred(i)
  const present=[i,...near]
  const roomsHere=phase===2?[]:present
  const actors={}
  for(const j of roomsHere){
   const m=P[j],nav=data.walk[j],a=R(j,i)
   const changes=m.news?Math.floor((now-m.news.when)/1000):null
   actors[j]={mood:state(j,i),news:m.news&&changes>=0?{age:changes,first:m.news.by==='saw',line:shockLines[j]}:null,heard:!!m.heard,
    greeting:a.greeting,prior:a.last,visits:a.visits,
    pace:m.news?[.91,.74,1.08,1.16,.82,.98][j]:m.heard?1.23:1,
    ...(nav&&nav.r===g.loc[i]?{move:{room:nav.r,before:nav.from,entered:nav.from?time-nav.at:999,after:nav.to,answer:nav.answer,rot:nav.rot,left:nav.until-time},searching:nav.search!=null&&time-nav.search<4}:{})}
  }
  const chat=heardScene(i,near)
  const relationships=seats.map(j=>({paper:R(i,j).promise,claim:R(i,j).place}))
  let alarm=null
  if(phase===3&&agent(5)&&P[5].news?.by==='saw'&&g.loc[5]===6){
   const at=P[5].news.when+5200
   const r=g.loc[i],side=nextRoom(r,6)
   const distance=r===6?0:side===6?1:nextRoom(side,6)===6?2:3
   if(distance<3&&now>at-500&&now<at+3500)alarm={at:at+distance*120,distance,pan:r===6?0:gate(r,side)?.[0]<900?-.58:.58}
  }
  const departures={},passengers=[]
  for(const [k,n] of Object.entries(data.walk))if(n.cross){
   if(n.r===g.loc[i])departures[k]=n.to
   if(g.latches?.[i]?.open===doorKey(n.r,n.to))passengers.push({i:+k,...n.cross})
  }
  return {reports:P[i].reports||{},departures,passengers,alarm,actors,relationships,chat,seek:seeker?seeker[0]:null,call:valid?{id:call.id,j:call.j,text:call.text,k:call.k,state:'awaiting',reminded:!!call.reminded,options:choices(i,call)}:null}
 }
 return {typed,init,tick,after,act,project,visits,greeting,tell,line,suspect,score,state,hearingCase,rank:(i,choices)=>choices.slice().sort((a,b)=>score(i,b)-score(i,a))}
}
