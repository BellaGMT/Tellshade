// The audition, testimony and room cameras all sample this performance score.
const deliveryLibrary=(()=>{
 const labels=['conversation','joy','laughter','nervous laughter','sarcasm','suspicion','anger','fear','panic','grief','crying','whisper','shout','disbelief','exhaustion','relief','desperation','concealment']
 const base=[0,4,4,6,4,1,3,5,5,8,8,1,3,2,7,11,5,10]
 const actor=[
 ['rios','20s','Quick, bright English','races ahead, catches a breath',.97,.59,1.09,'follows a question up before the answer settles'],
 ['blackwood-v','20s','Cultivated southern English','long vowels, clipped ends',.73,.44,.86,'lets the last word fall away'],
 ['finch','30s','Light English','stops, counts, restarts',1.2,.68,1.32,'rushes the second clause'],
 ['vale','60s','British military','strong beats, blunt stops',1.02,.42,.88,'shortens a phrase into an order'],
 ['march','20s–30s','Light North American English','melodic turns and rests',1.05,.73,.93,'holds a rest too long'],
 ['pike','50s–60s','Northern English','plain, connected phrases',1.14,.55,1.05,'puts weight on a single word'],
 ['blackwood-g','60s','Formal southern English','spacious, theatrical',.82,.51,.76,'waits for silence before finishing']
 ]
 const names={Inez:'ee-NEZ',Rios:'REE-oss',Vera:'VEER-a',Luc:'Luke',Bram:'Bram',Gideon:'GID-ee-un',Blackwood:'BLACK-wood',Orison:'OR-ih-zun'}
 const scripts=['direct','lift','laugh','catch','underplay','watch','attack','freeze','break','drop','sob','lean','command','double take','sink','release','call','deflect']
 const cast=actor.map(([speaker,age,accent,cadence,force,close,speed,signature],i)=>({
  speaker,age,accent,cadence,signature,baseline:labels[0],dictionary:{...names,...(i===1?{Gideon:'Father'}:i===5?{Gideon:'Mr Blackwood'}:{})},
  nonverbal:Object.fromEntries(reels[i].slice(17).flatMap((clip,k)=>clip?[[takes[i][17+k].slice(1),clip]]:[])),recordings:recordings[i]??={},emotions:Object.fromEntries(labels.map((name,k)=>{
   const loud=[8,12,16].includes(k),soft=k===11,sad=k===9||k===10
   return [name,{name,action:scripts[k],mood:base[k],projection:loud?'call':soft?'near':'room',force:force*(loud?1.36:soft?close:sad?.71:.87),tempo:speed*(sad?.64:loud?1.21:1),hold:sad?7:loud?4:soft?1.7:.76,breath:loud?1.45:sad?.88:soft?.26:.36,priority:loud?8:sad?7:5}]
  }))
 }))
 const mb=['conversation','conversation','suspicion','whisper','anger','fear','desperation','laughter','grief','disbelief','anger','anger','suspicion','sarcasm','suspicion','suspicion','grief','fear','exhaustion','nervous laughter','crying','conversation','panic']
 const cues={}
 const key=(i,t)=>i+'|'+t
 function emotion(i,t){
  if(/help!|fetch help/i.test(t))return 'desperation'
  if(/quiet!|stay where|stand back|miss rios!|enough!/i.test(t))return 'shout'
  if(/father\?|died|deceased|grief|he’s dead|still hear the last|can’t play|speaking to him/i.test(t))return 'grief'
  if(/keep your voice|keep this|between us|keep it|whisper|door’s ajar|tickets|not here/i.test(t))return 'whisper'
  if(/liar|how dare|in front of everyone|have my answer|you gave me two/i.test(t))return 'anger'
  if(/count|figures/i.test(t)&&i===2)return 'fear'
  if(/thank you|glad/i.test(t))return 'relief'
  return t.includes('?')?'suspicion':'conversation'
 }
 function register(i,t,m,clip){
  const perf=cast[i].emotions[m||emotion(i,t)]
  const obj=/look at|show you|read this|have a look/i.test(t)
  cues[key(i,t)]={...perf,i,t,clip:clip||recordings[i][t],gaze:perf.projection==='call'?'door':perf.mood===8?'lower':'listener',gesture:obj?'present':perf.action,pre:perf.breath>.8?'inhale':'look',post:perf.hold,interruptible:perf.priority<7}
  return cues[key(i,t)]
 }
 for(let i=0;i<7;i++){
  takes[i].forEach((t,k)=>{
   const clip=reels[i][k]
   if(!clip)return
   recordings[i][t]=clip
   let m=mb[k]
   if(k===10&&i>=4||k===11&&i>=4||k===15&&i===4)m='conversation'
   if(i===2&&[10,11,15].includes(k))m=k===10?'concealment':k===11?'fear':'panic'
   if(i===3&&[4,10,11].includes(k))m='shout'
   if(i===5&&k===5)m='panic'
   if(i===3&&k===3||i===1&&k===16)m='whisper'
   register(i,t,m,clip)
  })
  for(const [t,clip] of Object.entries(recordings[i]))if(!cues[key(i,t)])register(i,t,null,clip)
 }
 function get(i,t){return cues[key(i,t)]||register(i,t)}
 function sample(clip,sec,role){
  const n=Math.floor((sec+.012)/.04),symbol=clip?.[3]?.[n]||'-',amp=Number(clip?.[4]?.[n]||0)/9
  const factor=role?.projection==='call'?1.48:role?.projection==='near'?.56:1
  const gap=({B:0,F:.2,A:1,C:.33,E:.57,O:.8,'-':0})[symbol]||0
  return {gap:gap*(.54+.7*amp)*factor,round:symbol==='O'?.95:symbol==='E'||symbol==='F'?.03:.22,teeth:symbol==='F',closed:symbol==='B',amp,active:symbol!=='-'}
 }
 function direct(a,role,sec,weight=1){
  if(!role||weight<=0){a.score=null;return}
  const lift=Math.min(1,(sec+.05)*5)*weight,pr=role.projection,grief=role.mood===8,shock=role.mood===5,hard=role.mood===3
  const i=a.i,beat=Math.sin(sec*role.tempo*4+i),open=pr==='call',privateLine=pr==='near'
  const stress=lift*role.force,rest=lift*role.breath
  const shiver=grief||shock?Math.sin(24*sec)*stress*(i===2?2:1):0
  a.score={role,stress,shiver,soft:privateLine,urgent:open,sad:grief,firm:hard,
   advance:stress*(open?21:privateLine?25:grief?12:hard?10:0),
   shoulder:-rest*(4+Math.cos(sec*7*role.tempo)*4)+shiver*2,
   emphasis:lift*(open?.93:hard?.7:role.gesture==='present'?.82:grief?.54:privateLine?.25:.13)*(.82+.18*beat)}
  a.mood=role.mood
  if(grief)a.down=.54+.15*beat
  if(privateLine&&sec<.5)a.gaze=-(a.gaze||.65)
  if(open||grief||privateLine||hard)a.pauseMusic=true
 }
 return {cast,register,get,sample,direct,cues}
})()
