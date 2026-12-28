// Ground free speech in what the addressee has learned. Never consult the deal.
import {rooms,plot,personal} from './story.mjs'
import {takes} from './scripts.mjs'
const aliases=[/\b(inez|rios|reporter|journalist)\b/,/\b(vera|heiress|daughter)\b/,/\b(ada|finch|accountant)\b/,/\b(bram|general|vale)\b/,/\b(luc|luke|march|pianist)\b/,/\b(nell|pike|housekeeper|maid)\b/]
const locations=[/$^/,/\bdin(?:ing|ning)|\bsupper|\btable\b/,/\bgaller/,/\bpantry|\bkitchen/,/\bmusic|\bpiano/,/\boffice|\bstudy/,/\blibra|\blibary/,/west landing|west stairs/,/winter garden|conservatory/,/east landing|east stairs/]
const subject=[/gazette|press|source|story|paper|writ|notebook|invited|editor/,/father|inherit|will\b|cottage|letter|estate|money|printer|gazette/,/accounts?|figures?|six pounds|ledger|tuning|money|books|count/,/medal|ribbon|uniform|patch|war\b|military|service|pocket|manifest/,/piano|music|player|tickets?|keys|letter|tune|playing|roll\b/,/ledger|keys|tea|mail|letter|post|paid|staff|servant|money|linen/]
const guard=['I print the story. My source stays out of it.','You expect confidence on credit?','I’ve already signed quite enough for one evening.','I will not discuss the inquiry on the record.','You first. What have you got in your pocket?','There are people upstairs who can hear every word.']
const motive=['I came for a story. I would have preferred an interview.','You can quarrel with your father and still want him to come home.','One can’t balance a family the way one balances a book.','I wanted a correction in the newspaper. I still do.','I was engaged to play. The rest is a private matter.','Twenty years in his service. That’s longer than some marriages.']
const refuse=['I ask questions for a living. I don’t supply verdicts.','You’ll have to manage the accusation yourself.','I can account for money. People are rather more difficult.','Bring me a witness, not a theory.','I can give you a name. It wouldn’t make it true.','I won’t put a rope round anybody’s neck on a guess.']
const words=t=>t.toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/ +/g,' ').trim()
const named=(t,j,i)=>aliases.findIndex((r,k)=>k!==j&&k!==i&&r.test(t))
export function parseAnswer(text,x,i){
 const t=words(text),j=x.j
 const place=locations.findIndex(r=>r.test(t))
 const who=named(t,j,i)
 const no=/\b(no|not|never|wasnt|werent|didnt|dont|wont|cant)\b/.test(t)
 if(/\b(later|give me a minute|can this wait)\b/.test(t)&&x.k!=='accuse')return {code:'later'}
 if(/none of your|refuse|wont answer|no comment|mind your own/.test(t))return {code:'refuse'}
 if(['verify','request','ally','confirm'].includes(x.k)){
  if(no)return {code:'no'}
  if(/\b(yes|indeed|certainly|of course|i saw|i promise|agreed|we were|all right|sure)\b/.test(t))return {code:'yes'}
  return {code:'blur'}
 }
 if(x.k==='bargain'&&/promise|deal|agreed|between us|my word/.test(t)&&!no)return {code:'pact'}
 if(/^(why|what about you|your proof|where were you)/.test(t))return {code:'counter'}
 if(['alibi','askAlibi','accuse','conflict','witness'].includes(x.k)){
  const witness=who>=0&&/\b(with|saw|vouch|ask|together|confirm|beside|joined)\b/.test(t)&&!no?who:null
  const roomsMentioned=locations.filter(r=>r.test(t))
  if(!no&&place>0&&roomsMentioned.length===1&&!text.includes('?'))return {code:'place'+place,witness}
  if(witness!==null)return {code:'with'+who}
  if(/alone|nobody|no one/.test(t))return {code:'alone'}
  if(x.k==='accuse'&&who>=0&&!no&&/blame|suspect|killed|did it/.test(t))return {code:'name'+who}
  if(/stand by|same as|already told/.test(t))return {code:'stand'}
 }
 return {code:'free'}
}
export function freeQuestion({msg,i,j,phase,here,other,memory:mem,news,shared,publicRoom,ask,seen,canInform}){
 const t=words(msg).replace(/^(?:(?:hello|hi|good evening|excuse me|please|miss|mr|mrs|general|inez|vera|ada|bram|luc|nell|rios|blackwood|finch|vale|march|pike) )+(?=(?:why|what|where|did|when|do|have|tell|could|can|how|were|is|are) )/,''),lines=takes[j]
 const id=named(t,j,i),last=mem.thread||{}
 const follow=/^(why|how come|and then|what else|go on|tell me more|when|where|who|with whom|what about (him|her|that)|are you sure|what do you mean)$/.test(t)
 const who=id>=0?id:follow?last.who:-1
 let topic='unknown',reply
 const after=phase>=3
 const knows=shared.includes(personal[j])||shared.includes(plot[j].wants)||shared.length>=2
 const mention=subject[j].test(t)
 const prior=last.text
 if(canInform&&!msg.includes('?')&&/\b(gideon|blackwood|your father|our host|he) (is dead|was killed|has been murdered|has died|was murdered|died)\b/.test(t)){
  topic='inform';reply=ask('inform')
 }else if(/\b(did you hear|i heard|i recognised|that sounded like)\b/.test(t)&&/your voice|you laughing|you whisper|you behind/.test(t)){
  topic='voice'
  reply=['Did you catch the words? I’d rather you quoted me accurately.','Was the door open? Then how can you be so certain?','My voice? What did I say, exactly?','Repeat the words, if you please.','A good ear. What did you hear?','Half this house carries sound up the stairs. Which door?'][j]
 }else if(/\b(did you see me|can you vouch for me|were you with me|remember seeing me)\b/.test(t)){
  topic='witness'
  reply=other[i]?'I saw you in the '+rooms[other[i].room].toLowerCase()+'. I can’t say how long you stayed.':'I couldn’t put you anywhere with certainty.'
 }else if(/\b(did you see|how did you find|who found|where was) (the body|him|gideon|your father)\b/.test(t)&&news){
  topic='discovery';reply=seen?'I saw him in the library. I didn’t see how it happened.':'I was told. I wasn’t there to see it.'
 }else if(/\b(hi|hello|good evening|how do you do|introduce yourself|who are you|your name)\b/.test(t)){topic='hello';reply=last.topic==='hello'?lines[1]:lines[0]}
 else if(/what did i (say|tell)|remember (my|what i)/.test(t)){topic='recall';reply=mem.claim||mem.reply?'You said, “'+(mem.claim||mem.reply).slice(0,165)+'”':prior?'You asked me, “'+prior.slice(0,150)+'”':'I haven’t an account from you yet.'}
 else if(/\b(sorry|condolences|feel|all right|alright|are you ok|need a moment|how are you|you seem|you look)\b/.test(t)){topic='care';reply=news?ask('comfort'):lines[1]}
 else if(/\b(killer|murderer|guilty|did it|killed|who do you suspect|who do you think|murdered|responsible|culprit)\b/.test(t)){
  topic='blame';reply=!news?'What exactly are you suggesting?':/you (did|killed|murdered)|did you/.test(t)?ask('press'):refuse[j]
 }else if(/\b(lied|lying|liar|hiding|prove it|not true|not telling|dont believe|holding back|not buying|contradict)\b/.test(t)){
  topic='press';reply=ask('press')
 }else if(/\b(what did you say|pardon|repeat|say that again)\b/.test(t)&&mem.last){topic='repeat';reply=mem.last}
 else if(/\b(trade|exchange|what do you want|what can i give|what do you need)\b/.test(t)){topic='trade';reply=ask('offer')}
 else if(/show me|proof|evidence|what have you found|what have you got/.test(t)){topic='evidence';reply=after&&news?ask('evidence'):guard[j]}
 else if(who>=0&&(!mention||/where|when|last|see|saw|voice|hear|with|alibi|talk|argu|whisper/.test(t))){
  topic='guest'
  if(follow&&id<0)reply=other[who]?'I can place them in the '+rooms[other[who].room].toLowerCase()+'. I can’t tell you where they went afterwards.':'I wasn’t with them. Try asking them directly.'
  else reply=ask('other',who)
 }else if(/\b(blackout|black out|lights?|lamps?|dark|darkness|where were|whereabouts|where exactly|which room|where did you stand|during the outage|at the time|what happened to the lights|what were you doing|alibi|where did you go|where have you been|when he died|at 10 48|at ten|vouch|confirm your|who were you with)\b/.test(t)){
  topic='alibi';reply=after?ask('alibi'):'I’m here in the '+rooms[here].toLowerCase()+'. Why do you ask?'
 }else if(/\b(heard|hear|scream|bell|noise|sound|shout|voice)\b/.test(t)){
  topic='heard';reply=after?(news?ask('alibi'):'A bell, from the library. What’s happened?'):lines[1]
 }else if(/why.*(here|come|came|invite)|motive|relationship|know (the deceased|gideon|mr blackwood)|(think of|hate|like|love) (him|gideon)/.test(t)){
  topic='motive';reply=motive[j]
 }else if(mention||follow&&last.topic==='personal'){
  topic='personal'
  if(j===2&&/count|figure/.test(t)&&!knows)reply=lines[[10,11,15][Math.min(2,mem.nerves||0)]],mem.nerves=(mem.nerves||0)+1
  else if(j===4&&/ticket|secret/.test(t)&&knows&&!publicRoom)reply=lines[3]
  else if(knows&&after&&!publicRoom)reply=ask('hard')
  else if(/why|tell me|what|how|who/.test(t))reply=ask('answer')
  else reply=guard[j]
 }else if(/glass|wine|watch|drawer|photo|umbrella|candle|painting|mud|bookend/.test(t)){
  topic='object'
  const f=mem.facts.findLast(f=>t.includes(f.type)||f.type==='desk'&&t.includes('drawer'))
  reply=f?f.text:news&&here===6&&/bookend/.test(t)&&seen?'There’s a gap beside the book. I didn’t see who took the other support.':'I couldn’t swear to that. Did you see it yourself?'
 }else if(/gideon|blackwood|dead|body|father|death/.test(t)){
  topic='host';reply=news?lines[8]:motive[j]
 }else if(follow&&prior){topic=last.topic;reply=last.topic==='alibi'?ask('alibi'):last.topic==='motive'?guard[j]:last.topic==='press'?ask('hard'):lines[12]}
 else if(/notice|happen|this room|what did you see|around here/.test(t)){topic='room';reply=ask('place')}
 else if(/thank|goodbye|good night/.test(t)){topic='bye';reply=['I’ll be in touch.','Good evening.','Oh. Yes. Quite.','Very good.','Until the next performance.','Mind the step.'][j]}
 else reply=last.topic==='unknown'?'Try a name, or tell me which moment you mean.':lines[12]
 if(!reply)reply=lines[12]
 if(last.text&&words(last.text)===t&&last.answer===reply)reply=['I’ve still the same answer.','Must we go round again?','I’ve checked it twice.','I’ve answered that.','We’ve played that tune.','You heard me the first time.'][j]
 mem.last=reply;mem.thread={topic,who,text:msg,answer:reply}
 return reply
}
