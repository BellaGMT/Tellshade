// Runs in the mansion clock. The server supplies intentions, not screen coordinates.
 let heardAlarm=0,groupCut=false,asking=false,called='',join=null,noticed=new Set(),chatTurn={},entrySeen='',lastCall=-10,quietUntil=0
 function bearings(){
  if(!s||!hero||passing||!screen)return []
  const report=[]
  for(const b of players.values()){
   if(b===hero||b.outSince||b.x<38||b.x>1760)continue
   const x=hero.x-b.x,y=(hero.y-b.y)*1.8,d=Math.hypot(x,y)
   if(d>920)continue
   const blocked=[...players.values()].some(m=>{
    if(m===hero||m===b||m.outSince)return false
    const u=((m.x-b.x)*x+(m.y-b.y)*y*1.8)/(d*d||1)
    return u>.12&&u<.89&&Math.hypot(b.x+x*u-m.x,(b.y-m.y)*1.8+y*u)<bodyRadius(m)*.8
   })
   const absorbed=s.social?.chat?.parts?.includes(b.i)
   const angle=(Math.sin(b.rot)*x+Math.cos(b.rot)*y)/(d||1)
   const muted=material(s.room,hero.x,hero.y)==='carpet'||s.room===8
   const steps=hero.walk>.54&&d<(muted?125:244)*(absorbed?.64:1)
   const lit=interiors[s.room].lamps.some(([x,y])=>Math.abs(x-hero.x)<258)
   const limit=(lit?660:505)+[0,45,-25,85,-50,105][b.i]
   const sees=s.p!==2&&(steps||!blocked&&d<limit&&(d<108||angle>(absorbed?.25:-.05))&&(d<310||clearPath(b,hero)||angle>.8))
   report.push([b.i,Math.round(d),sees,inSight(b)])
  }
  return report
 }
 function setting(j){
  return s.social?.actors?.[j]
 }
 function listenTo(a,t,close=false,vol=1,partner=null){
  if(!t)return false
  const gap=Math.hypot(hero.x-a.x,(hero.y-a.y)*1.68)
  if(!close&&gap>620)return false
  const known=a===hero||inSight(a)
  if(close&&!known)return false
  const text=!recordings[a.i]?.[t]&&gap>355&&!close?'… '+t.split(' ').slice(-5).join(' '):t
  speech={i:a.i,text,k:5,close,at:now,partner,known,improvised:true}
  if(close){cut={q:[],at:now,organic:true};A.classList.add('cut')}
  speech.entry=screenplay.record(known?a.i:-1,text,'',{channel:close?'Scene':'Overheard',voice:a.i})
  const dur=houseSound.say(a.i,text,vol*(close?1:cl(1-gap/920,.32,1)),{pan:cl((a.x-hero.x)/840,-.74,.74),filter:close?17000:Math.max(2150,13700-gap*20)})
  voiceUntil=now+(dur ? .01 : Math.max(2.35,.83+text.length*.061))
  return true
 }
 function selfDirection(a,j,pos,real){
  if(!real&&!speech?.exchange&&speech?.i===a.i&&voiceUntil>now){
   const target=players.get(speech.partner)||hero
   a.addressing=target===hero;a.chatPartner=target
   return {x:a.x,y:a.y}
  }
  if(!real&&!s.social?.chat?.parts?.includes(a.i)&&hero.seating?.visitor===a.i&&hero.seating.visitUntil>now&&!j.after){
   a.addressing=true;return project(hero.x+205,hero.y-2)
  }
  if(real||!s.social||rally||j.after||j.answer||a.outSince)return pos
  if(a.yieldAt?.until>now)return a.yieldAt
  const si=setting(a.i),chat=s.social.chat
  if(si?.news&&s.room===6&&s.p===3&&si.news.age<12&&si.news.age>=0){
   const mark=[[912,699],[1056,650],[631,738],[785,715],[1444,739],[1232,654]][a.i]
   return project(...mark)
  }
  if(si?.searching){
   const id=Object.keys(sheets).find(k=>sheets[k][0]===s.room&&spots[s.room].some(u=>u[0]===k))
   const loc=spots[s.room].find(u=>u[0]===id)
   if(loc)return project(loc[1],Math.max(loc[2]+105,610))
  }
  if((s.social.seek===a.i||s.social.call?.j===a.i)&&!hero.service&&!M.open&&!passing){
   const dx=hero.x-a.x,dy=hero.y-a.y
   a.addressing=true
   if(Math.hypot(dx,dy*1.76)<168)return {x:a.x,y:a.y}
   return project(hero.x+(dx>0?-128:128),hero.y+(hero.y>705?-52:39))
  }
  if(chat?.parts?.includes(a.i)){
   const target=chat.look===a.i?hero:players.get(chat.line?.speaker!==a.i&&chat.line?.speaker!=null?chat.line.speaker:a.i===chat.j?chat.i:chat.j)
   if(target){
    a.chatPartner=target
    const anchor=players.get(chat.j)
    if(!anchor||chat.look===a.i)return a
    if(chat.walking&&!anchor.seating&&a.walkMark!==chat.id){
     a.walkMark=chat.id;a.stroll=project(a.x+(anchor.x>910?-136:136),a.y+20)
    }
    if(chat.walking&&a.walkMark===chat.id&&a.stroll&&clearPath(a,a.stroll))return a.stroll
    if(a===anchor){
     // Leave room for a partner beside the music stand or the window.
     if(s.room===4&&chat.parts.length===2&&Math.abs(a.x-938)>40&&Math.abs(a.x-938)<260)return project(938,620)
     return a
    }
    const gap=Math.hypot(anchor.x-a.x,1.8*(anchor.y-a.y))
    if(gap<287&&gap>110)return a
    const side=anchor.x>1490?-1:anchor.x<330?1:a.x>anchor.x?1:-1
    return project(anchor.x+side*(a.i===chat.i?177:251),anchor.y+(a.i===chat.i?0:58))
   }
  }
  return pos
 }
 function feeling(a){
  const p=setting(a.i)
  if(!p)return
  const age=p.news?.age
  if(a.alert>now){
   a.mood=5;a.gaze=a.heardSide;a.down=-.3;a.pauseMusic=true;return
  }
  if(s.social?.call?.j===a.i||a.chatPartner){
   const watched=a.chatPartner||hero,side=Math.sign(watched.x-a.x)||1
   a.gaze=side*.86;a.down=watched.seating?.32:0;a.listen=!a.speaking;a.pauseMusic=true
   const c=s.social.chat
   if(c?.look===a.i)a.mood=5
   else if(c?.expression!=null&&a.chatPartner)a.mood=c.expression
   else if(!a.speaking)a.mood=s.social.call?.reminded?[2,4,7,13,4,1][a.i]:p.mood||listening[a.i]
   const beat=s.social.call?.j===a.i?s.social.call.id+'-'+Math.floor(now/5):c?.id+'-'+c?.line?.start
   if(a.lastBeat!==beat){a.lastBeat=beat;ensemble.signal(a,a.speaking?'gesture':'line',now,side)}
   return
  }
  if(a.exitGate)return
  if(a.seating){a.pauseMusic=true;return}
  if(!a.speaking||speech?.improvised)a.mood=p.mood||a.mood
  a.pauseMusic=!!p.news&&age<75
  if(a.chatPartner&&!a.walk)a.gaze=cl((a.chatPartner.x-a.x)/130,-1,1)
  if(a!==hero)a.reaching=!!p.searching&&a.walk<.19
  if(s.room!==6||!p.news||age<0)return
  if(age<12&&s.p===3){
   a.gaze=cl((1210-a.x)/140,-1,1)
   a.down=[.76,.8,.48,.23,.69,1][a.i]
   if(a.i===1||a.i===3||a.i===5)a.reaching=age>1&&age<8&&!a.service
   if(a.i===5&&a!==hero)a.sit=.5*smooth01((age-3)/2)*smooth01((11-age)/2)
   if(!a.registered&&a.x>90&&a.x<1710){
    a.registered=true;ensemble.signal(a,[1,3,5].includes(a.i)?'gesture':'startle',now,Math.sign(1210-a.x))
   }
  }else if(a!==hero){a.sit=0;if(a.walk<.2&&Math.sin(now*.84+a.i)>.7)a.down=.42}
 }
 let entryRemark=0
 function soundTurn(chat,banner){
  const l=chat?.line,tag=chat&&l?chat.id+'-'+l.start:''
  if(speech?.exchange){
   const a=players.get(speech.i)
   const range=a?Math.hypot(hero.x-a.x,(hero.y-a.y)*1.8):0
   if(!chat||chat.id!==speech.scene||chat.look!=null&&speech.exchange!==tag||chat.line&&chat.line.start!==speech.stamp&&chat.expression===13||range>(speech.soft?(s.room===4?575:485):710)){
    houseSound.stopSpeech();speech=null;voiceUntil=now+.17
   }else{
    if(a)houseSound.locate(cl((a.x-hero.x)/680,-.83,.83),range,speech.soft)
    if(!houseSound.waiting()&&(!houseSound.speaking()||houseSound.performing(speech.voice))){
     const part=houseSound.performing(speech.voice)?cl((houseSound.elapsed()+.14)/houseSound.duration(),0,1):1
     speech.part=part
     const words=speech.script.split(' ')
     const text=words.slice(0,Math.ceil(words.length*part)).join(' ')+(part<.94?'…':'')
     if(speech.text!==text){
      speech.text=text
      if(!speech.entry)speech.entry=screenplay.record(speech.known?speech.i:-1,text,'',{channel:'Overheard',voice:speech.voice,tag:'exchange'+speech.exchange,kit:speech.known?a?.gear:undefined})
      else screenplay.revise(speech.entry,text)
     }
    }
   }
  }
  if(!chat||!l?.words||s.social.call||cut||hero.service||hero.inspecting||passing||M.open||now<quietUntil)return
  const a=players.get(l.speaker),known=!!a&&inSight(a),gap=a?Math.hypot(hero.x-a.x,(hero.y-a.y)*1.8):0
  if(!chatTurn[tag]&&!speech&&!houseSound.speaking()&&now>voiceUntil&&clockAge()<l.end&&(!a||gap<(l.soft?(s.room===4?565:475):700))){
   chatTurn[tag]=true
   const t=a&&gap>(l.soft?265:395)&&!l.words.startsWith('…')?snatch(l.words):l.words
   const partner=chat.parts?.find(k=>k!==l.speaker)
   speech={i:l.speaker??-1,voice:l.voice,text:'',script:t,stamp:l.start,exchange:tag,scene:chat.id,soft:l.soft,gesture:!!a,distant:!a,at:now,partner,known,improvised:true}
   const dur=houseSound.say(l.voice,t,l.soft?.57:.8,{pan:l.pan*.64,filter:l.muffled?1160:l.soft?5700:15500,echo:l.muffled?.1:.035})
   voiceUntil=now+(dur?.01:Math.max(2.3,t.length*.06))
  }
  if(a&&known&&gap<361){
   banner.hidden=false
   if(banner.dataset.code!=='chat'+chat.id){
    banner.dataset.code='chat'+chat.id
    banner.innerHTML=btn('interrupt:'+chat.id,'Join the conversation','small')
   }
  }
 }
 function conversations(){
  if(!s.social||rally)return false
  const {call,seek,chat}=s.social
  const banner=el('calling')
  if(!banner)return false
  banner.hidden=true
  if(entrySeen!==key+s.p){entrySeen=key+s.p;noticed.clear();called='';join=null;quietUntil=now+1.8;chatTurn={}}
  const visitor=s.threshold
  if(visitor?.act==='entry'&&visitor.time!==entryRemark&&now-arrival>1&&!houseSound.speaking()){
   entryRemark=visitor.time
   const resident=players.get(visitor.actor)
   if(resident&&!resident.outSince)return listenTo(resident,visitor.text,false,.83)
  }
  const alarm=s.social.alarm
  if(alarm&&alarm.at!==heardAlarm&&Date.now()+offset>=alarm.at&&Date.now()+offset-alarm.at<2900&&!M.open&&!passing){
   heardAlarm=alarm.at
   const voice=players.get(5),phrase=takes[5][6]
   skipCut()
   if(hero.seating){hero.seating.hurry=true;stand()}
   if(voice&&inSight(voice)&&alarm.distance===0)listenTo(voice,phrase,true,1)
   else{
    const dur=houseSound.say(5,phrase,[.95,.52,.29][alarm.distance],{filter:[11800,1800,980][alarm.distance],pan:alarm.pan,echo:.16})
    voiceUntil=now+(dur ? .01 : 5)
    speech={i:-1,at:now,distant:true,text:phrase,known:false}
    screenplay.record(-1,phrase,'',{voice:5,channel:'Overheard'})
   }
   for(const actor of players.values())if(actor.i!==5){
    actor.alert=now+4;actor.heardSide=Math.sign(alarm.pan||1)
    if(actor.i)ensemble.signal(actor,'startle',now+actor.i*.04,actor.heardSide)
    actor.pauseUntil=now+.67
   }
   return true
  }
  soundTurn(chat,banner)
  const p=hero.seating
  if(p&&s.p===1&&!call&&!speech&&!cut&&!chat&&!M.open&&p.rest>.42&&!p.greeted){
   const visitor=[...players.values()].find(o=>o!==hero&&!o.seating&&!s.humans.includes(o.i)&&!o.outSince&&o.x>hero.x+104&&o.x<hero.x+730&&!setting(o.i)?.move?.after&&!(o.greeted>now))
   if(visitor&&p.visitor==null){p.visitor=visitor.i;p.visitUntil=now+11}
   const mate=players.get(p.visitor)
   if(mate&&now<p.visitUntil&&Math.hypot(mate.x-hero.x,(mate.y-hero.y)*1.8)<236&&mate.walk<.26&&inSight(mate)){
    p.greeted=true;mate.greeted=now+90;return listenTo(mate,riffs.greet[mate.i],false,.85)
   }
  }
  if(speech||cut||hero.inspecting||hero.service||M.open||passing||now<quietUntil)return false
  if(s.p===3&&s.room===6&&now-arrival>1.25){
   const present=[...players.values()].filter(a=>a!==hero&&setting(a.i)?.news&&setting(a.i).news.age>=1&&inSight(a)&&a.x>125&&a.x<1675)
   if(!groupCut&&present.length>=2&&present.some(a=>setting(a.i).news.age<12)&&!dest&&!keysActive){
    groupCut=true;quietUntil=now+1;director.arrivals(present.slice(0,2).map(a=>a.i));return true
   }
   for(const a of [hero,...players.values()]){
    const ne=setting(a.i)?.news
    if(!ne||ne.age<0||ne.age>25||noticed.has(a.i)||!inSight(a)||a.x<100||a.x>1700||a!==hero&&s.humans.includes(a.i))continue
    noticed.add(a.i)
    if((ne.first||a!==hero)&&listenTo(a,ne.line,true,.96)){wave=1;return true}
   }
  }
  if(dest||keysActive||wave===0)return false
  if(call){
   const a=players.get(call.j)
   if(!a||Math.hypot(a.x-hero.x,(a.y-hero.y)*1.75)>322)return false
   const tag=key+'-'+call.id
   if(called!==tag){called=tag;houseSound.say(call.j,call.text,.86);screenplay.record(call.j,call.text,'',{tag:'call'+call.id,voice:call.j,kit:a.gear})}
   banner.hidden=houseSound.waiting()
   if(banner.dataset.code!==tag){
    banner.dataset.code=tag
    banner.innerHTML=meta(names[call.j]+'   /   A word?')+'<p>'+esc(call.text)+'</p><div class="actions">'+btn('answerCall','Answer','primary small')+btn('reply:quiet:'+call.id,'Remain silent','plain small')+'</div>'
   }
   return true
  }
  if(seek!=null&&now>lastCall+1&&!loading&&!asking&&!houseSound.speaking()){
   const a=players.get(seek)
   if(a&&inSight(a)&&Math.hypot(a.x-hero.x,(a.y-hero.y)*1.8)<226&&a.walk<.67){
    lastCall=now;asking=true;request({type:'encounter',j:seek}).finally(()=>asking=false)
    return true
   }
  }
  return false
 }
